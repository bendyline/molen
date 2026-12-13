/**
 * Clip files: a recorded clip (`molen/earth-clip@1`, clip.ts) written to bytes and read back, so
 * a take recorded once can be played and filmed again later, in another page or process (a host
 * keeps the clip of a scripted flight beside its videos and cuts it again with another camera,
 * with no new flight).
 *
 * `encodeEarthClip(clip)` takes a clip a recorder made (`recorder.snapshot()`, a span's
 * `snapshot()`); `decodeEarthClip(bytes)` gives back a clip that answers every question the same
 * (`apply`, `get`, `camera`, `figures`, `wildlife`, `environment`, `events`, `cuts`).
 *
 * The format (`molen/earth-clip-file@1`): the magic `MOLENCLP`, a version, then a JSON header and
 * binary blobs. The header is a **node table**: every object and array of the clip (the world
 * tape's recorded component objects, the frames, the ambient blocks) is one node, written once
 * however many times it is referred to, so a component that did not change for a minute (or a
 * vehicle's `spec`, shared by every one of its states) costs one node. A value is a JSON primitive,
 * `{ "#": n }` (node n), `{ "~": "Infinity" | "-Infinity" | "NaN" }`, or `{ "b": n }` (blob n: a
 * typed array, the ambient agents' packed poses, stored raw). Blobs follow the header, each at an
 * 8-byte boundary, little-endian as the platform writes them.
 *
 * Sizes: a minute over a city is a few megabytes, most of it traffic poses.
 *
 * Related: clip.ts (the clip), clip-recorder.ts (makes them), packages/kernel/src/tape.ts
 * (`toData`, `worldTapeSliceFromData`), docs-src/guide/earth-replay.md ("Clip files").
 */

import { type WorldTapeData, worldTapeSliceFromData } from '@bendyline/molen-kernel/world';
import {
  EARTH_CLIP_FORMAT,
  type EarthClip,
  type EarthClipFrame,
  type RecordedFrame,
  recordedClip,
  recordedSpanOf,
} from './clip';
import type { AmbientBlock } from './clip-ambient';

/** The clip file's format tag. */
export const EARTH_CLIP_FILE_FORMAT = 'molen/earth-clip-file@1';
const MAGIC = 'MOLENCLP';
const VERSION = 1;

/** The typed arrays a clip file stores raw, by name. */
const TYPED = {
  Float64Array,
  Float32Array,
  Int32Array,
  Uint32Array,
  Int16Array,
  Uint16Array,
  Int8Array,
  Uint8Array,
} as const;
type TypedName = keyof typeof TYPED;
type Typed = InstanceType<(typeof TYPED)[TypedName]>;

type Encoded = null | boolean | number | string | { '#': number } | { '~': string } | { b: number };
type Node = Encoded[] | { [key: string]: Encoded };

interface Header {
  format: typeof EARTH_CLIP_FILE_FORMAT;
  clip: typeof EARTH_CLIP_FORMAT;
  /** The root: node of the span. */
  root: number;
  nodes: Node[];
  blobs: { type: TypedName; offset: number; length: number }[];
}

/** Writes a value graph as a node table, each object once. */
class GraphWriter {
  readonly nodes: Node[] = [];
  readonly blobs: Typed[] = [];
  private readonly seen = new Map<object, number>();
  private readonly blobOf = new Map<object, number>();

  value(value: unknown): Encoded {
    if (value === null || value === undefined) return null;
    switch (typeof value) {
      case 'boolean':
      case 'string':
        return value;
      case 'number':
        return Number.isFinite(value) ? value : { '~': String(value) };
      case 'object':
        break;
      default:
        // Functions and symbols are not data: a clip holds none.
        return null;
    }
    if (ArrayBuffer.isView(value)) {
      const known = this.blobOf.get(value);
      if (known !== undefined) return { b: known };
      const index = this.blobs.length;
      this.blobs.push(value as Typed);
      this.blobOf.set(value, index);
      return { b: index };
    }
    return { '#': this.node(value as object) };
  }

  private node(object: object): number {
    const known = this.seen.get(object);
    if (known !== undefined) return known;
    const index = this.nodes.length;
    this.seen.set(object, index);
    // Reserve the slot first: the node's own children are numbered after it.
    this.nodes.push([]);
    if (Array.isArray(object)) {
      this.nodes[index] = object.map((item) => this.value(item));
    } else {
      const out: { [key: string]: Encoded } = {};
      for (const [key, item] of Object.entries(object)) {
        if (item === undefined || typeof item === 'function') continue;
        out[key] = this.value(item);
      }
      this.nodes[index] = out;
    }
    return index;
  }
}

/** Reads a node table back, each node once (shared objects stay shared). */
class GraphReader {
  private readonly made = new Map<number, unknown>();

  constructor(
    private readonly nodes: readonly Node[],
    private readonly blobs: readonly Typed[],
  ) {}

  value(encoded: Encoded): unknown {
    if (encoded === null || typeof encoded !== 'object') return encoded;
    if ('#' in encoded) return this.node(encoded['#']);
    if ('~' in encoded) return Number(encoded['~']);
    if ('b' in encoded) return this.blobs[encoded.b];
    throw new Error('A clip file holds a value it cannot read');
  }

  private node(index: number): unknown {
    if (this.made.has(index)) return this.made.get(index);
    const node = this.nodes[index];
    if (node === undefined) throw new Error(`A clip file refers to node ${index}, which it lacks`);
    if (Array.isArray(node)) {
      const out: unknown[] = [];
      this.made.set(index, out);
      for (const item of node) out.push(this.value(item));
      return out;
    }
    const out: Record<string, unknown> = {};
    this.made.set(index, out);
    for (const [key, item] of Object.entries(node)) out[key] = this.value(item);
    return out;
  }
}

/** The span a clip file stores. */
interface StoredSpan {
  frame: EarthClipFrame;
  tickRate: number;
  stride: number;
  first: number;
  last: number;
  tape: WorldTapeData;
  ambient: AmbientBlock[];
  frames: RecordedFrame[];
  ambientBytes: number;
}

/**
 * A recorded clip as bytes: see the file comment. Throws for a clip that is not a recording
 * (made by `recorder.snapshot()` or a span's `snapshot()`).
 */
export function encodeEarthClip(clip: EarthClip): Uint8Array {
  const span = recordedSpanOf(clip);
  if (span === undefined) throw new TypeError('Only a recorded clip can be written to a file');
  const stored: StoredSpan = {
    frame: span.frame,
    tickRate: span.tickRate,
    stride: span.stride,
    first: span.first,
    last: span.last,
    tape: span.tape.toData(),
    ambient: [...span.ambient],
    frames: [...span.frames],
    ambientBytes: span.ambientBytes,
  };
  const writer = new GraphWriter();
  const root = writer.value(stored) as { '#': number };
  let offset = 0;
  const blobs = writer.blobs.map((blob) => {
    const entry = {
      type: blob.constructor.name as TypedName,
      offset,
      length: blob.byteLength,
    };
    offset += Math.ceil(blob.byteLength / 8) * 8;
    return entry;
  });
  const header: Header = {
    format: EARTH_CLIP_FILE_FORMAT,
    clip: EARTH_CLIP_FORMAT,
    root: root['#'],
    nodes: writer.nodes,
    blobs,
  };
  const json = new TextEncoder().encode(JSON.stringify(header));
  const start = Math.ceil((16 + json.byteLength) / 8) * 8;
  const out = new Uint8Array(start + offset);
  out.set(new TextEncoder().encode(MAGIC), 0);
  const view = new DataView(out.buffer);
  view.setUint32(8, VERSION, true);
  view.setUint32(12, json.byteLength, true);
  out.set(json, 16);
  writer.blobs.forEach((blob, index) => {
    const entry = blobs[index] as { offset: number };
    out.set(new Uint8Array(blob.buffer, blob.byteOffset, blob.byteLength), start + entry.offset);
  });
  return out;
}

/** A clip from bytes `encodeEarthClip` wrote: see the file comment. */
export function decodeEarthClip(bytes: Uint8Array | ArrayBuffer): EarthClip {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (data.byteLength < 16 || new TextDecoder().decode(data.subarray(0, 8)) !== MAGIC) {
    throw new Error('Not a molen clip file');
  }
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const version = view.getUint32(8, true);
  if (version !== VERSION)
    throw new Error(`A clip file of version ${version}; this molen reads ${VERSION}`);
  const length = view.getUint32(12, true);
  const header = JSON.parse(new TextDecoder().decode(data.subarray(16, 16 + length))) as Header;
  if (header.format !== EARTH_CLIP_FILE_FORMAT)
    throw new Error(`Not a clip file: ${String(header.format)}`);
  const start = Math.ceil((16 + length) / 8) * 8;
  const blobs = header.blobs.map((entry) => {
    const Type = TYPED[entry.type];
    if (Type === undefined)
      throw new Error(`A clip file holds an unknown array type ${entry.type}`);
    // Copied out: the file's bytes need not be aligned for the type.
    const copy = data.slice(start + entry.offset, start + entry.offset + entry.length);
    return new Type(copy.buffer, 0, entry.length / Type.BYTES_PER_ELEMENT);
  });
  const stored = new GraphReader(header.nodes, blobs).value({ '#': header.root }) as StoredSpan;
  return recordedClip({
    frame: stored.frame,
    tickRate: stored.tickRate,
    stride: stored.stride,
    first: stored.first,
    last: stored.last,
    tape: worldTapeSliceFromData(stored.tape),
    ambient: stored.ambient,
    frames: stored.frames,
    ambientBytes: stored.ambientBytes,
  });
}

/**
 * The text form of a record of feature lists (a semantic tile, or an edit of one): how
 * semantic-packet.ts writes a tile to cross threads and to be kept while it shows.
 *
 * A decoded town tile is thousands of small records with the same few keys, and a hundred
 * thousand points. Written out as JSON a building was 120 characters, most of them its keys, and
 * one name in Japanese made two bytes of every character of the tile: a megabyte and more a tile,
 * for each of the hundred or so a city view keeps. So:
 *
 * - every point goes to one `Float64Array`, in the order it is met, and the text says only how
 *   many each line takes: whoever reads the text in the same order knows where each begins;
 * - a list of records is written by shape: the keys once, with whatever the records that share a
 *   shape have in common (their class, that they are one-way), and for each record the rest;
 * - the text is UTF-8 bytes, which a thread keeps outside its JavaScript heap.
 *
 * Reading gives back every point, number and string exactly, and an object held in two places is
 * held in two places again. Records are read-only once decoded, but none shares a part with
 * another that did not before (an edit is refused when it would lose sharing: see
 * `deriveTerrainSemanticTilePacket`).
 *
 * Gotchas: the text means nothing without its points, and nothing outside this module reads it.
 * It is a format between threads of one page, never stored.
 */
import { packBridgeProfile, SAMPLE_STRIDE, unpackBridgeProfile } from './kept-features';
import type { TerrainBridgeProfileSample } from './semantic-types';

/** A line of `n` points: the next in the buffer. */
const LINE = '~line';
/** A road's `bridgeApproachProfile`: the next `n` samples, as `packBridgeProfile` puts them. */
const PROFILE = '~profile';
/**
 * An object or line held in more than one place (two features sharing a polygon list): its first
 * appearance defines it, `{ '~def': k, v }`, and later ones refer back, `{ '~ref': k }`, so the
 * reader gets one object again, as a structured clone would give it. Points inside a line are not
 * tracked.
 */
const DEF = '~def';
const REF = '~ref';
/**
 * A number JSON would lose (NaN, an infinity, -0), as `{ '~num': String(value) }`. Without it one
 * such number (a place at -0) sent the whole tile as an object, without a packet or a content
 * hash: cloned whole to every worker and serialized whole for cache keys.
 */
const NUM = '~num';
/**
 * A list of records by shape, `{ '~rows': rows, as: shapes }`. A row is a shape's index and then
 * the record's own values; or `RUN`, a number and a count, for that many whole numbers in turn
 * (an edit's kept features); or `OTHER` and any value.
 */
const ROWS = '~rows';
const RUN = -1;
const OTHER = -2;

/** What each of a shape's keys holds, a character each in `Shape.t`. */
const VALUE = 'v';
/** The same for every record of the shape: in `Shape.c`, in turn. */
const CONSTANT = 'c';
/** One point, in the buffer. */
const POINT = 'p';
/** A list of lines, in the buffer: a point count for one line, or a list of counts. */
const LINES = 'l';
/** A list of polygons, in the buffer: a count for one outline, or for each a count or its rings'. */
const POLYGONS = 'g';

interface Shape {
  k: string[];
  t: string;
  c: unknown[];
}

/** Text values a list's records share by the hundred, worth a shape of their own. */
const CLASSIFYING = new Set(['class', 'subclass', 'surface', 'service', 'network']);

export function isLine(value: readonly unknown[]): boolean {
  if (value.length === 0) return false;
  for (const point of value)
    if (
      !Array.isArray(point) ||
      point.length !== 2 ||
      typeof point[0] !== 'number' ||
      typeof point[1] !== 'number'
    )
      return false;
  return true;
}

function isPoint(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number'
  );
}

const SAMPLE_KEYS = new Set([
  'point',
  'elevation',
  'flatness',
  'ground',
  'anchor',
  'bankX',
  'bankZ',
  'anchorX',
  'anchorZ',
]);
/** Whether an array is a bridge profile that `packBridgeProfile` carries exactly. */
function isProfile(value: readonly unknown[]): value is TerrainBridgeProfileSample[] {
  if (value.length === 0) return false;
  for (const entry of value) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return false;
    const { point, elevation, flatness } = entry as Partial<TerrainBridgeProfileSample>;
    if (!isPoint(point) || typeof elevation !== 'number' || typeof flatness !== 'number')
      return false;
    for (const key in entry) {
      if (!SAMPLE_KEYS.has(key)) return false;
      const part = (entry as Record<string, unknown>)[key];
      // What a sample leaves out crosses as NaN, so a value that is NaN cannot.
      if (key !== 'point' && (typeof part !== 'number' || Number.isNaN(part))) return false;
    }
  }
  return true;
}

function isPlainObject(value: object): boolean {
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** A list of features, which packing can stop within: not a line, nor a profile. */
function isCollection(value: unknown): value is readonly unknown[] {
  return Array.isArray(value) && value.length > 0 && !isLine(value) && !isProfile(value);
}

/** A record as text and points; or, holding what JSON cannot (see below), as an object. */
export interface PackedRecord {
  json?: Uint8Array;
  tile?: unknown;
  points: Float64Array;
}

/** Records packed, or looked over, between two yields. */
const PACK_STEP = 128;

export function finishSteps<T>(steps: Generator<void, T, void>): T {
  for (;;) {
    const step = steps.next();
    if (step.done === true) return step.value;
  }
}

/** A branch of the tree a record's keys are followed down to its shape (see `Packer.shapeOf`). */
interface Branch {
  next: Map<unknown, Branch>;
  shape: number;
}
const branch = (): Branch => ({ next: new Map(), shape: -1 });

/** One packing: the points so far, and what is held in more than one place. */
class Packer {
  readonly values: number[] = [];
  private readonly seen = new Set<object>();
  private readonly shared = new Map<object, number>();
  private definitions = 0;
  /** False once the record held what text cannot say: an undefined list entry, a class's object. */
  plain = true;

  /** Note what `value` holds, for `pack`, which must know beforehand what appears again. */
  visit(value: unknown): void {
    if (value === null || typeof value !== 'object') return;
    if (this.again(value)) return;
    if (Array.isArray(value)) {
      if (!isLine(value) && !isProfile(value)) for (const entry of value) this.visit(entry);
    } else if (isPlainObject(value))
      for (const key of Object.keys(value)) this.visit((value as Record<string, unknown>)[key]);
  }

  /** Whether an object was met before; it is noted either way. */
  again(value: object): boolean {
    if (!this.seen.has(value)) {
      this.seen.add(value);
      return false;
    }
    if (!this.shared.has(value)) this.shared.set(value, -1);
    return true;
  }

  isShared(value: object): boolean {
    return this.shared.has(value);
  }

  pack(value: unknown): unknown {
    if (typeof value === 'number') {
      if (!Number.isFinite(value) || Object.is(value, -0))
        return { [NUM]: Object.is(value, -0) ? '-0' : String(value) };
      return value;
    }
    if (value === undefined) this.plain = false;
    if (value === null || typeof value !== 'object') return value;
    const id = this.shared.get(value);
    if (id === undefined) return this.packObject(value);
    if (id >= 0) return { [REF]: id };
    const k = this.definitions++;
    this.shared.set(value, k);
    return { [DEF]: k, v: this.packObject(value) };
  }

  private packObject(value: object): unknown {
    if (Array.isArray(value)) {
      if (isLine(value)) return { [LINE]: this.line(value as [number, number][]) };
      if (isProfile(value)) {
        packBridgeProfile(value, this.values, this.values.length);
        return { [PROFILE]: value.length };
      }
      return Array.from(value, (entry) => this.pack(entry));
    }
    if (!isPlainObject(value)) {
      this.plain = false;
      return value;
    }
    const copy: Record<string, unknown> = {};
    // An absent optional property is the same with or without its undefined key.
    for (const key of Object.keys(value)) {
      const entry = (value as Record<string, unknown>)[key];
      if (entry !== undefined) copy[key] = this.pack(entry);
    }
    return copy;
  }

  private line(points: readonly (readonly [number, number])[]): number {
    for (const point of points) this.values.push(point[0], point[1]);
    return points.length;
  }

  /** `LINES` for a list of lines of its own; undefined for anything else. */
  private linesOf(value: unknown): number | number[] | undefined {
    if (!Array.isArray(value) || value.length === 0 || this.shared.has(value)) return undefined;
    for (const line of value)
      if (!Array.isArray(line) || this.shared.has(line) || !isLine(line)) return undefined;
    if (value.length === 1) return this.line(value[0]);
    return value.map((line) => this.line(line));
  }

  /** `POLYGONS` for a list of outlines with their holes, all its own; undefined for anything else. */
  private polygonsOf(value: unknown): number | (number | number[])[] | undefined {
    if (!Array.isArray(value) || value.length === 0 || this.shared.has(value)) return undefined;
    const own = (ring: unknown): boolean =>
      Array.isArray(ring) && !this.shared.has(ring) && isLine(ring);
    for (const polygon of value) {
      if (polygon === null || typeof polygon !== 'object' || Array.isArray(polygon))
        return undefined;
      if (this.shared.has(polygon)) return undefined;
      for (const key in polygon) if (key !== 'outer' && key !== 'holes') return undefined;
      const { outer, holes } = polygon as { outer?: unknown; holes?: unknown };
      if (!own(outer)) return undefined;
      if (holes === undefined) continue;
      if (!Array.isArray(holes) || this.shared.has(holes) || !holes.every(own)) return undefined;
    }
    const counts = value.map(({ outer, holes }) => {
      const first = this.line(outer);
      return holes === undefined
        ? first
        : [first, ...holes.map((hole: [number, number][]) => this.line(hole))];
    });
    return counts.length === 1 && typeof counts[0] === 'number' ? counts[0] : counts;
  }

  /** A stretch of a list as rows, its records' shapes found in, or added to, `shapes`. */
  rows(list: readonly unknown[], shapes: ShapeTable): unknown[] {
    const rows: unknown[] = [];
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (typeof entry === 'number' && Number.isInteger(entry) && !Object.is(entry, -0)) {
        let count = 1;
        while (i + count < list.length && list[i + count] === entry + count) count++;
        rows.push([RUN, entry, count]);
        i += count - 1;
      } else if (
        entry !== null &&
        typeof entry === 'object' &&
        !Array.isArray(entry) &&
        isPlainObject(entry) &&
        !this.shared.has(entry)
      )
        rows.push(this.row(entry as Record<string, unknown>, shapes));
      else rows.push([OTHER, this.pack(entry)]);
    }
    return rows;
  }

  private row(record: Record<string, unknown>, shapes: ShapeTable): unknown[] {
    const row: unknown[] = [0];
    let at = shapes.root;
    const { kinds, constants } = shapes;
    kinds.length = 0;
    constants.length = 0;
    const step = (key: unknown): void => {
      let next = at.next.get(key);
      if (next === undefined) {
        next = branch();
        at.next.set(key, next);
      }
      at = next;
    };
    const keys = Object.keys(record);
    for (const key of keys) {
      const value = record[key];
      if (value === undefined) continue;
      let kind = VALUE;
      let constant: unknown;
      if (typeof value === 'boolean' || (typeof value === 'string' && CLASSIFYING.has(key))) {
        kind = CONSTANT;
        constant = value;
      } else if (typeof value === 'object' && value !== null) {
        if (key === 'polygons') {
          const counts = this.polygonsOf(value);
          if (counts !== undefined) {
            kind = POLYGONS;
            row.push(counts);
          }
        } else if (key === 'lines') {
          const counts = this.linesOf(value);
          if (counts !== undefined) {
            kind = LINES;
            row.push(counts);
          }
        } else if (key === 'point') {
          if (isPoint(value) && !this.shared.has(value)) {
            kind = POINT;
            this.values.push(value[0], value[1]);
          }
        } else if (key === 'tags' && !this.shared.has(value)) {
          // Said once for all that have the same: most of a town's are one note on heights.
          constant = shapes.repeated(value);
          if (constant !== undefined) kind = CONSTANT;
        }
        if (kind === VALUE) row.push(this.pack(value));
      } else row.push(this.pack(value));
      step(key);
      step(kind);
      if (kind === CONSTANT) {
        constants.push(value);
        step(constant);
      }
      kinds.push(kind);
    }
    if (at.shape < 0) {
      at.shape = shapes.list.length;
      shapes.list.push({
        k: keys.filter((key) => record[key] !== undefined),
        t: kinds.join(''),
        c: [...constants],
      });
    }
    row[0] = at.shape;
    return row;
  }
}

/** The shapes of one list's records. */
class ShapeTable {
  readonly root: Branch = branch();
  readonly list: Shape[] = [];
  /** The record in hand: what each of its keys holds, and its constants. */
  readonly kinds: string[] = [];
  readonly constants: unknown[] = [];
  private readonly texts = new Set<string>();

  /** The text of a flat object of strings and numbers met before in this list. */
  repeated(value: object): string | undefined {
    if (!isPlainObject(value)) return undefined;
    for (const key in value) {
      const part = (value as Record<string, unknown>)[key];
      if (typeof part !== 'string' && !(typeof part === 'number' && Number.isFinite(part)))
        return undefined;
      if (Object.is(part, -0)) return undefined;
    }
    const text = JSON.stringify(value);
    if (this.texts.has(text)) return text;
    this.texts.add(text);
    return undefined;
  }
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * A plain record as text and points, in steps: it yields every hundred or so features, a fraction
 * of a millisecond of work each time. A record with an undefined list entry or an object of some
 * class, neither of which survives JSON, comes as an object with its points taken out instead.
 */
export function* packRecordSteps(root: object): Generator<void, PackedRecord, void> {
  const packer = new Packer();
  // The record itself is taken apart here, so its lists can be stopped within: what lies below
  // them is gone through in one piece.
  const entries = Object.entries(root).filter(([, value]) => value !== undefined);
  let handled = 0;
  for (const [, value] of entries) {
    if (!isCollection(value)) {
      packer.visit(value);
      continue;
    }
    if (packer.again(value)) continue;
    for (const entry of value) {
      packer.visit(entry);
      if (++handled % PACK_STEP === 0) yield;
    }
  }
  const texts: string[] = [];
  for (const [key, value] of entries) {
    if (!isCollection(value) || packer.isShared(value)) {
      const packed = packer.pack(value);
      if (packer.plain) texts.push(`${JSON.stringify(key)}:${JSON.stringify(packed)}`);
    } else {
      const shapes = new ShapeTable();
      const rows: string[] = [];
      for (let i = 0; i < value.length && packer.plain; i += PACK_STEP) {
        const stretch = packer.rows(value.slice(i, i + PACK_STEP), shapes);
        if (packer.plain) rows.push(JSON.stringify(stretch).slice(1, -1));
        yield;
      }
      texts.push(
        `${JSON.stringify(key)}:{"${ROWS}":[${rows.join(',')}],"as":${JSON.stringify(shapes.list)}}`,
      );
    }
    if (!packer.plain) return asObject(root);
  }
  return {
    json: encoder.encode(`{${texts.join(',')}}`),
    points: Float64Array.from(packer.values),
  };
}

/** A record text cannot carry, its lines moved into the point buffer all the same. */
function asObject(root: object): PackedRecord {
  const packer = new Packer();
  packer.visit(root);
  const tile = packer.pack(root);
  return { tile, points: Float64Array.from(packer.values) };
}

/**
 * The record `packRecordSteps` packed, from its text, or from its object, which is taken apart in
 * place (it is the receiver's own copy).
 */
export function unpackRecord(packed: unknown, points: Float64Array): unknown {
  return new Unpacker(points).unpack(
    packed instanceof Uint8Array ? JSON.parse(decoder.decode(packed)) : packed,
  );
}

class Unpacker {
  private readonly defined: unknown[] = [];
  /** The next number to take from the points: they were put there in the order they are read. */
  private at = 0;
  constructor(private readonly points: Float64Array) {}

  unpack(value: unknown): unknown {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) value[i] = this.unpack(value[i]);
      return value;
    }
    if (!isPlainObject(value)) return value;
    const record = value as Record<string, unknown>;
    if (typeof record[LINE] === 'number') return this.line(record[LINE]);
    if (Array.isArray(record[ROWS])) return this.list(record[ROWS], record.as as Shape[]);
    if (typeof record[NUM] === 'string') return Number(record[NUM]);
    // Definitions come before their references in packing order, which unpacking follows.
    if (typeof record[REF] === 'number') return this.defined[record[REF]];
    if (typeof record[DEF] === 'number') {
      const object = this.unpack(record.v);
      this.defined[record[DEF]] = object;
      return object;
    }
    if (typeof record[PROFILE] === 'number') {
      const samples = unpackBridgeProfile(this.points, this.at, record[PROFILE]);
      this.at += record[PROFILE] * SAMPLE_STRIDE;
      return samples;
    }
    for (const key of Object.keys(record)) record[key] = this.unpack(record[key]);
    return record;
  }

  private line(count: number): [number, number][] {
    const { points } = this;
    const line: [number, number][] = new Array(count);
    let at = this.at;
    for (let i = 0; i < count; i++) {
      line[i] = [points[at] as number, points[at + 1] as number];
      at += 2;
    }
    this.at = at;
    return line;
  }

  private list(rows: readonly unknown[][], shapes: readonly Shape[]): unknown[] {
    const list: unknown[] = [];
    for (const row of rows) {
      const kind = row[0] as number;
      if (kind === RUN)
        for (let i = 0; i < (row[2] as number); i++) list.push((row[1] as number) + i);
      else if (kind === OTHER) list.push(this.unpack(row[1]));
      else list.push(this.record(row, shapes[kind] as Shape));
    }
    return list;
  }

  private record(row: readonly unknown[], { k, t, c }: Shape): Record<string, unknown> {
    const record: Record<string, unknown> = {};
    let next = 1,
      constant = 0;
    for (let i = 0; i < k.length; i++) {
      const key = k[i] as string;
      const kind = t[i];
      if (kind === VALUE) {
        const value = row[next++];
        record[key] = typeof value === 'object' ? this.unpack(value) : value;
      } else if (kind === CONSTANT) {
        const value = c[constant++];
        // Each record its own copy: none held a part of another.
        record[key] = typeof value === 'object' ? { ...value } : value;
      } else if (kind === POINT) {
        record[key] = [this.points[this.at], this.points[this.at + 1]];
        this.at += 2;
      } else if (kind === LINES) {
        const counts = row[next++] as number | number[];
        record[key] =
          typeof counts === 'number'
            ? [this.line(counts)]
            : counts.map((count) => this.line(count));
      } else {
        const counts = row[next++] as number | (number | number[])[];
        record[key] =
          typeof counts === 'number'
            ? [{ outer: this.line(counts) }]
            : counts.map((rings) => this.polygon(rings));
      }
    }
    return record;
  }

  private polygon(rings: number | number[]): object {
    if (typeof rings === 'number') return { outer: this.line(rings) };
    const outer = this.line(rings[0] as number);
    return { outer, holes: rings.slice(1).map((count) => this.line(count)) };
  }
}

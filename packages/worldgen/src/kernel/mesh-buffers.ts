/**
 * Growable mesh builder keyed by material. Faces are emitted with explicit normals and the
 * winding is fixed to face the normal, so callers list corners in any order. Vertices are never
 * shared across faces with different normals (hard architectural edges), except inside caps.
 */

import { type Triangulation, triangulatePolygon } from './triangulate';
import {
  MATERIAL_SLOTS,
  type MaterialSlot,
  type MeshBuffers,
  type MeshGroup,
  type RGB,
  type Vec2,
  type Vec3,
} from './types';

interface Part {
  slot: MaterialSlot;
  ref: string;
  /** Divides emitted UVs (meters per texture repeat); undefined = 1:1. */
  uvScale: [number, number] | undefined;
  positions: number[];
  normals: number[];
  uvs: number[];
  colors: number[];
  /** Each vertex's night row (`setNightRow`). */
  rows: number[];
  /** Each vertex's night seed (`setNightSeed`). */
  seeds: number[];
  indices: number[];
  /**
   * The part's whole content once other builders' geometry is appended to it (`append`); the
   * arrays above are then empty. See `MergedPart`.
   */
  merged: MergedPart | undefined;
}

type TypedNumbers = Float64Array | Uint32Array | Uint16Array | Uint8Array;

/** A typed array that grows by doubling, read through `view()`. */
class GrowableNumbers<T extends TypedNumbers> {
  private data: T;
  length: number;

  /** `initial` is the content to start from, used in place until it grows. */
  constructor(
    private readonly create: (length: number) => T,
    initial?: T,
  ) {
    this.data = initial ?? create(0);
    this.length = initial?.length ?? 0;
  }

  private reserve(count: number): void {
    const needed = this.length + count;
    if (needed <= this.data.length) return;
    const next = this.create(Math.max(needed, this.data.length * 2, 1024));
    next.set(this.data.subarray(0, this.length));
    this.data = next;
  }

  /** Append `values`, each plus `add`. */
  addAll(values: ArrayLike<number>, add = 0): void {
    this.reserve(values.length);
    if (add === 0) this.data.set(values, this.length);
    else {
      const data = this.data;
      const start = this.length;
      for (let i = 0; i < values.length; i++) data[start + i] = (values[i] as number) + add;
    }
    this.length += values.length;
  }

  view(): T {
    return this.data.subarray(0, this.length) as T;
  }
}

type PartArrays<T> = Record<
  'positions' | 'normals' | 'uvs' | 'colors' | 'rows' | 'seeds' | 'indices',
  T
>;

const float64 = (length: number): Float64Array => new Float64Array(length);
const uint8 = (length: number): Uint8Array => new Uint8Array(length);
const uint16 = (length: number): Uint16Array => new Uint16Array(length);
const uint32 = (length: number): Uint32Array => new Uint32Array(length);

/**
 * A part kept in typed arrays: one that other builders' geometry is merged into (`append`: every
 * building of a batch, one at a time), or one kept while many more are built (`compact`). In
 * plain arrays a batch's merged parts grew to millions of numbers inside the JavaScript heap,
 * every outgrown copy of them old-generation garbage, and its kept buildings outlived the young
 * generation to become more of it. A browser page's isolates (its main thread and every worker)
 * share one 4 GiB pointer-compression cage, which five generation workers' garbage helped fill
 * until the page ran out of memory ("Out of Memory" after ten minutes over Rome). Typed arrays
 * keep their contents outside it. Positions, normals and UVs stay doubles, so every value is the
 * one the plain arrays held; colors, night rows, night seeds and indices are small integers.
 */
class MergedPart {
  readonly positions: GrowableNumbers<Float64Array>;
  readonly normals: GrowableNumbers<Float64Array>;
  readonly uvs: GrowableNumbers<Float64Array>;
  readonly colors: GrowableNumbers<Uint8Array>;
  readonly rows: GrowableNumbers<Uint8Array>;
  readonly seeds: GrowableNumbers<Uint16Array>;
  readonly indices: GrowableNumbers<Uint32Array>;

  constructor(initial?: {
    positions: Float64Array;
    normals: Float64Array;
    uvs: Float64Array;
    colors: Uint8Array;
    rows: Uint8Array;
    seeds: Uint16Array;
    indices: Uint32Array;
  }) {
    this.positions = new GrowableNumbers(float64, initial?.positions);
    this.normals = new GrowableNumbers(float64, initial?.normals);
    this.uvs = new GrowableNumbers(float64, initial?.uvs);
    this.colors = new GrowableNumbers(uint8, initial?.colors);
    this.rows = new GrowableNumbers(uint8, initial?.rows);
    this.seeds = new GrowableNumbers(uint16, initial?.seeds);
    this.indices = new GrowableNumbers(uint32, initial?.indices);
  }

  /** Append one part's content, its indices moved past the vertices already here. */
  add(source: Readonly<PartArrays<ArrayLike<number>>>): void {
    const offset = this.positions.length / 3;
    this.positions.addAll(source.positions);
    this.normals.addAll(source.normals);
    this.uvs.addAll(source.uvs);
    this.colors.addAll(source.colors);
    this.rows.addAll(source.rows);
    this.seeds.addAll(source.seeds);
    this.indices.addAll(source.indices, offset);
  }

  content(): PartArrays<TypedNumbers> {
    return {
      positions: this.positions.view(),
      normals: this.normals.view(),
      uvs: this.uvs.view(),
      colors: this.colors.view(),
      rows: this.rows.view(),
      seeds: this.seeds.view(),
      indices: this.indices.view(),
    };
  }
}

/** A part's arrays, wherever it keeps them. */
function contentOf(part: Part): PartArrays<ArrayLike<number>> {
  return part.merged?.content() ?? part;
}

function positionCount(part: Part): number {
  return part.merged?.positions.length ?? part.positions.length;
}

function indexCount(part: Part): number {
  return part.merged?.indices.length ?? part.indices.length;
}

export interface BuilderMark {
  lengths: Map<string, [vertices: number, indices: number]>;
}

export function materialKey(slot: MaterialSlot, ref: string): string {
  return `${slot}:${ref}`;
}

function toByte(value: number): number {
  const clamped = value < 0 ? 0 : value > 1 ? 1 : value;
  return Math.round(clamped * 255);
}

function facesNormal(a: Vec3, b: Vec3, c: Vec3, n: Vec3): boolean {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const acx = c[0] - a[0];
  const acy = c[1] - a[1];
  const acz = c[2] - a[2];
  const cx = aby * acz - abz * acy;
  const cy = abz * acx - abx * acz;
  const cz = abx * acy - aby * acx;
  return cx * n[0] + cy * n[1] + cz * n[2] >= 0;
}

export function normalize3(v: Vec3): Vec3 {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}

export class MeshBufferBuilder {
  private readonly parts = new Map<string, Part>();
  /** The night row every vertex emitted from now on carries (0 by default). */
  private nightRow = 0;
  /** The night seed every vertex emitted from now on carries (0, none, by default). */
  private nightSeed = 0;

  /**
   * Who lives behind the windows of what is emitted next, as a night row 0-15 (a renderer's
   * occupancy schedule: homes, offices, shops, late hours). 0 by default; a buffer whose
   * vertices are all 0 carries no rows at all.
   */
  setNightRow(row: number): void {
    this.nightRow = Math.max(0, Math.min(15, Math.round(row)));
  }

  /**
   * Whose lit windows the glass emitted next shows, as a 16-bit seed (1-65535; 0, the default,
   * is none): a renderer lights each window cell by a hash of its pane's seed and the cell. A
   * facade gives each wall's floor of windows its own, from the building and the wall alone, so
   * the same windows light alike whatever else was built beside them and in whatever order (a
   * renderer without a seed derives one from where the pane sits in the buffer). A buffer whose
   * vertices are all 0 carries no seeds at all.
   */
  setNightSeed(seed: number): void {
    this.nightSeed = Number.isFinite(seed) ? Math.round(seed) & 0xffff : 0;
  }

  private slotPart(slot: MaterialSlot, ref: string): Part {
    const key = materialKey(slot, ref);
    let part = this.parts.get(key);
    if (part === undefined) {
      part = {
        slot,
        ref,
        uvScale: undefined,
        positions: [],
        normals: [],
        uvs: [],
        colors: [],
        rows: [],
        seeds: [],
        indices: [],
        merged: undefined,
      };
      this.parts.set(key, part);
    }
    return part;
  }

  /** A part to emit faces into: plain arrays, taken back from a merge if it had one. */
  private part(slot: MaterialSlot, ref: string): Part {
    const part = this.slotPart(slot, ref);
    if (part.merged !== undefined) this.unmerge(part);
    return part;
  }

  /** Return a merged part's content to its plain arrays, for editing (no builder does today). */
  private unmerge(part: Part): void {
    const merged = part.merged;
    if (merged === undefined) return;
    const content = merged.content();
    part.positions = Array.from(content.positions);
    part.normals = Array.from(content.normals);
    part.uvs = Array.from(content.uvs);
    part.colors = Array.from(content.colors);
    part.rows = Array.from(content.rows);
    part.seeds = Array.from(content.seeds);
    part.indices = Array.from(content.indices);
    part.merged = undefined;
  }

  /** Every part in plain arrays, before reading or rewriting what was emitted. */
  private editable(): void {
    for (const part of this.parts.values()) if (part.merged !== undefined) this.unmerge(part);
  }

  private pushVertex(part: Part, p: Vec3, n: Vec3, uv: Vec2, color: RGB): number {
    const index = part.positions.length / 3;
    part.positions.push(p[0], p[1], p[2]);
    part.normals.push(n[0], n[1], n[2]);
    const scale = part.uvScale;
    if (scale === undefined) part.uvs.push(uv[0], uv[1]);
    else part.uvs.push(uv[0] / scale[0], uv[1] / scale[1]);
    part.colors.push(toByte(color[0]), toByte(color[1]), toByte(color[2]));
    part.rows.push(this.nightRow);
    part.seeds.push(this.nightSeed);
    return index;
  }

  /**
   * Meters per texture repeat applied to every UV emitted for (slot, ref) from now on; set it
   * before emitting a building's faces so each texture repeats at its authored scale.
   */
  setUvScale(slot: MaterialSlot, ref: string, scale: [number, number] | undefined): void {
    this.slotPart(slot, ref).uvScale = scale;
  }

  addTriangle(
    slot: MaterialSlot,
    ref: string,
    p: readonly [Vec3, Vec3, Vec3],
    n: Vec3,
    uv: readonly [Vec2, Vec2, Vec2],
    color: RGB,
  ): void {
    const part = this.part(slot, ref);
    const a = this.pushVertex(part, p[0], n, uv[0], color);
    const b = this.pushVertex(part, p[1], n, uv[1], color);
    const c = this.pushVertex(part, p[2], n, uv[2], color);
    if (facesNormal(p[0], p[1], p[2], n)) part.indices.push(a, b, c);
    else part.indices.push(a, c, b);
  }

  addQuad(
    slot: MaterialSlot,
    ref: string,
    p: readonly [Vec3, Vec3, Vec3, Vec3],
    n: Vec3,
    uv: readonly [Vec2, Vec2, Vec2, Vec2],
    color: RGB,
    topColor: RGB = color,
  ): void {
    const part = this.part(slot, ref);
    const a = this.pushVertex(part, p[0], n, uv[0], color);
    const b = this.pushVertex(part, p[1], n, uv[1], color);
    const c = this.pushVertex(part, p[2], n, uv[2], topColor);
    const d = this.pushVertex(part, p[3], n, uv[3], topColor);
    if (facesNormal(p[0], p[1], p[2], n)) part.indices.push(a, b, c, a, c, d);
    else part.indices.push(a, c, b, a, d, c);
  }

  /**
   * A flat indexed mesh (glyph outlines: x, y, 0 triples) laid in the plane z = origin[2] at
   * origin's x, y. Vertices are shared as the source shares them, so each is emitted once
   * rather than once per triangle; each triangle is wound to face `n`.
   */
  addFlatMesh(
    slot: MaterialSlot,
    ref: string,
    positions: ArrayLike<number>,
    indices: ArrayLike<number>,
    origin: Vec3,
    n: Vec3,
    color: RGB,
  ): void {
    const part = this.part(slot, ref);
    const base = part.positions.length / 3;
    const [ox, oy, oz] = origin;
    const r = toByte(color[0]);
    const g = toByte(color[1]);
    const b = toByte(color[2]);
    for (let i = 0; i + 2 < positions.length; i += 3) {
      part.positions.push(ox + (positions[i] as number), oy + (positions[i + 1] as number), oz);
      part.normals.push(n[0], n[1], n[2]);
      part.uvs.push(0, 0);
      part.colors.push(r, g, b);
      part.rows.push(this.nightRow);
      part.seeds.push(this.nightSeed);
    }
    for (let i = 0; i + 2 < indices.length; i += 3) {
      const ia = indices[i] as number;
      const ib = indices[i + 1] as number;
      const ic = indices[i + 2] as number;
      const ax = positions[ia * 3] as number;
      const ay = positions[ia * 3 + 1] as number;
      const cross =
        ((positions[ib * 3] as number) - ax) * ((positions[ic * 3 + 1] as number) - ay) -
        ((positions[ib * 3 + 1] as number) - ay) * ((positions[ic * 3] as number) - ax);
      if (cross * n[2] >= 0) part.indices.push(base + ia, base + ib, base + ic);
      else part.indices.push(base + ia, base + ic, base + ib);
    }
  }

  /** Fan-triangulate a convex polygon (used for gable pentagons). */
  addConvexPolygon(
    slot: MaterialSlot,
    ref: string,
    points: readonly Vec3[],
    n: Vec3,
    uvOf: (p: Vec3) => Vec2,
    color: RGB,
  ): void {
    if (points.length < 3) return;
    const part = this.part(slot, ref);
    const indices = points.map((point) => this.pushVertex(part, point, n, uvOf(point), color));
    const first = points[0] as Vec3;
    for (let index = 1; index + 1 < points.length; index++) {
      const b = points[index] as Vec3;
      const c = points[index + 1] as Vec3;
      const ia = indices[0] as number;
      const ib = indices[index] as number;
      const ic = indices[index + 1] as number;
      if (facesNormal(first, b, c, n)) part.indices.push(ia, ib, ic);
      else part.indices.push(ia, ic, ib);
    }
  }

  /**
   * Triangulated cap over a ring with holes. `heightOf` gives each 2D vertex its y so caps can
   * lie on sloped planes; `n` is the shared face normal. Returns false when triangulation fails.
   */
  addCap(
    slot: MaterialSlot,
    ref: string,
    outer: readonly Vec2[],
    holes: readonly (readonly Vec2[])[],
    heightOf: (p: Vec2) => number,
    n: Vec3,
    uvOf: (p: Vec2) => Vec2,
    color: RGB,
  ): boolean {
    const triangulation: Triangulation | undefined = triangulatePolygon(outer, holes);
    if (triangulation === undefined) return false;
    const part = this.part(slot, ref);
    const points: Vec3[] = triangulation.vertices.map((point) => [
      point[0],
      heightOf(point),
      point[1],
    ]);
    const base = points.map((point, index) =>
      this.pushVertex(part, point, n, uvOf(triangulation.vertices[index] as Vec2), color),
    );
    for (let index = 0; index + 2 < triangulation.indices.length; index += 3) {
      const ia = triangulation.indices[index] as number;
      const ib = triangulation.indices[index + 1] as number;
      const ic = triangulation.indices[index + 2] as number;
      const a = points[ia] as Vec3;
      const b = points[ib] as Vec3;
      const c = points[ic] as Vec3;
      if (facesNormal(a, b, c, n)) {
        part.indices.push(base[ia] as number, base[ib] as number, base[ic] as number);
      } else {
        part.indices.push(base[ia] as number, base[ic] as number, base[ib] as number);
      }
    }
    return true;
  }

  /**
   * Merge already generated geometry, preserving per-building UVs and vertex colors. The parts
   * it lands in keep their content in typed arrays from then on (see `MergedPart`).
   */
  append(source: MeshBufferBuilder): void {
    for (const sourcePart of source.parts.values()) {
      if (indexCount(sourcePart) === 0) continue;
      const target = this.slotPart(sourcePart.slot, sourcePart.ref);
      let merged = target.merged;
      if (merged === undefined) {
        merged = new MergedPart();
        // Faces emitted here before stay first, as they were.
        if (target.positions.length > 0 || target.indices.length > 0) {
          merged.add(target);
          target.positions = [];
          target.normals = [];
          target.uvs = [];
          target.colors = [];
          target.rows = [];
          target.seeds = [];
          target.indices = [];
        }
        target.merged = merged;
      }
      merged.add(contentOf(sourcePart));
    }
  }

  /**
   * Move what was emitted into typed arrays (see `MergedPart`), one buffer of each kind for the
   * whole builder: for a builder held while many more are built, as a batch holds every
   * building's simplified form until it chooses the detailed one. Emitting into a part again
   * returns it to plain arrays first.
   */
  compact(): void {
    let floats = 0;
    let bytes = 0;
    let shorts = 0;
    let ints = 0;
    for (const part of this.parts.values()) {
      if (part.merged !== undefined) continue;
      floats += part.positions.length + part.normals.length + part.uvs.length;
      bytes += part.colors.length + part.rows.length;
      shorts += part.seeds.length;
      ints += part.indices.length;
    }
    if (floats + bytes + shorts + ints === 0) return;
    const floatData = new Float64Array(floats);
    const byteData = new Uint8Array(bytes);
    const shortData = new Uint16Array(shorts);
    const intData = new Uint32Array(ints);
    let floatAt = 0;
    let byteAt = 0;
    let shortAt = 0;
    let intAt = 0;
    const takeFloats = (values: readonly number[]): Float64Array => {
      floatData.set(values, floatAt);
      floatAt += values.length;
      return floatData.subarray(floatAt - values.length, floatAt);
    };
    const takeBytes = (values: readonly number[]): Uint8Array => {
      byteData.set(values, byteAt);
      byteAt += values.length;
      return byteData.subarray(byteAt - values.length, byteAt);
    };
    const takeShorts = (values: readonly number[]): Uint16Array => {
      shortData.set(values, shortAt);
      shortAt += values.length;
      return shortData.subarray(shortAt - values.length, shortAt);
    };
    for (const part of this.parts.values()) {
      if (part.merged !== undefined) continue;
      if (part.positions.length === 0 && part.indices.length === 0) continue;
      intData.set(part.indices, intAt);
      intAt += part.indices.length;
      part.merged = new MergedPart({
        positions: takeFloats(part.positions),
        normals: takeFloats(part.normals),
        uvs: takeFloats(part.uvs),
        colors: takeBytes(part.colors),
        rows: takeBytes(part.rows),
        seeds: takeShorts(part.seeds),
        indices: intData.subarray(intAt - part.indices.length, intAt),
      });
      part.positions = [];
      part.normals = [];
      part.uvs = [];
      part.colors = [];
      part.rows = [];
      part.seeds = [];
      part.indices = [];
    }
  }

  materialKeys(): string[] {
    return [...this.parts.entries()].filter(([, part]) => indexCount(part) > 0).map(([key]) => key);
  }

  mark(): BuilderMark {
    const lengths = new Map<string, [number, number]>();
    for (const [key, part] of this.parts) {
      lengths.set(key, [positionCount(part), indexCount(part)]);
    }
    return { lengths };
  }

  /** Highest vertex emitted since a mark, without inspecting earlier buildings. */
  maxYSince(mark: BuilderMark): number {
    this.editable();
    let max = Number.NEGATIVE_INFINITY;
    for (const [key, part] of this.parts) {
      for (let i = (mark.lengths.get(key)?.[0] ?? 0) + 1; i < part.positions.length; i += 3)
        max = Math.max(max, part.positions[i] as number);
    }
    return max;
  }

  /** Fit recently emitted geometry vertically; normals use the inverse scale. */
  transformYSince(mark: BuilderMark, origin: number, target: number, scale: number): void {
    this.editable();
    for (const [key, part] of this.parts) {
      for (let i = mark.lengths.get(key)?.[0] ?? 0; i < part.positions.length; i += 3) {
        part.positions[i + 1] = target + ((part.positions[i + 1] as number) - origin) * scale;
        const n = normalize3([
          part.normals[i] as number,
          (part.normals[i + 1] as number) / scale,
          part.normals[i + 2] as number,
        ]);
        part.normals[i] = n[0];
        part.normals[i + 1] = n[1];
        part.normals[i + 2] = n[2];
      }
    }
  }

  rollback(mark: BuilderMark): void {
    this.editable();
    for (const [key, part] of this.parts) {
      const saved = mark.lengths.get(key);
      const [positions, indices] = saved ?? [0, 0];
      part.positions.length = positions;
      part.normals.length = positions;
      part.uvs.length = (positions / 3) * 2;
      part.colors.length = positions;
      part.rows.length = positions / 3;
      part.seeds.length = positions / 3;
      part.indices.length = indices;
    }
  }

  vertexCount(): number {
    let count = 0;
    for (const part of this.parts.values()) count += positionCount(part) / 3;
    return count;
  }

  triangleCount(): number {
    let count = 0;
    for (const part of this.parts.values()) count += indexCount(part) / 3;
    return count;
  }

  /** Approximate GPU bytes for the current content. */
  bytes(): number {
    const vertices = this.vertexCount();
    let indices = 0;
    for (const part of this.parts.values()) indices += indexCount(part);
    return vertices * (12 + 12 + 8 + 3) + indices * 4;
  }

  groupCount(): number {
    let count = 0;
    for (const part of this.parts.values()) if (indexCount(part) > 0) count++;
    return count;
  }

  isEmpty(): boolean {
    return this.triangleCount() === 0;
  }

  finalize(): MeshBuffers {
    const ordered = [...this.parts.values()]
      .filter((part) => indexCount(part) > 0)
      .sort(
        (a, b) =>
          MATERIAL_SLOTS.indexOf(a.slot) - MATERIAL_SLOTS.indexOf(b.slot) ||
          (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0),
      );
    let vertexTotal = 0;
    let indexTotal = 0;
    for (const part of ordered) {
      vertexTotal += positionCount(part) / 3;
      indexTotal += indexCount(part);
    }
    const positions = new Float32Array(vertexTotal * 3);
    const normals = new Float32Array(vertexTotal * 3);
    const uvs = new Float32Array(vertexTotal * 2);
    const colors = new Uint8Array(vertexTotal * 3);
    const rows = new Uint8Array(vertexTotal);
    let anyRow = false;
    const seeds = new Uint16Array(vertexTotal);
    let anySeed = false;
    const indices = new Uint32Array(indexTotal);
    const groups: MeshGroup[] = [];
    let vertexOffset = 0;
    let indexOffset = 0;
    for (const part of ordered) {
      const content = contentOf(part);
      positions.set(content.positions, vertexOffset * 3);
      normals.set(content.normals, vertexOffset * 3);
      uvs.set(content.uvs, vertexOffset * 2);
      colors.set(content.colors, vertexOffset * 3);
      const partRows = content.rows;
      for (let v = 0; v < partRows.length; v++) {
        const row = partRows[v] as number;
        if (row !== 0) {
          rows[vertexOffset + v] = row;
          anyRow = true;
        }
      }
      const partSeeds = content.seeds;
      for (let v = 0; v < partSeeds.length; v++) {
        const seed = partSeeds[v] as number;
        if (seed !== 0) {
          seeds[vertexOffset + v] = seed;
          anySeed = true;
        }
      }
      const partIndices = content.indices;
      for (let index = 0; index < partIndices.length; index++) {
        indices[indexOffset + index] = (partIndices[index] as number) + vertexOffset;
      }
      groups.push({
        start: indexOffset,
        count: partIndices.length,
        slot: part.slot,
        materialRef: part.ref,
      });
      vertexOffset += content.positions.length / 3;
      indexOffset += partIndices.length;
    }
    return {
      positions,
      normals,
      uvs,
      colors,
      ...(anyRow ? { rows } : {}),
      ...(anySeed ? { nightSeeds: seeds } : {}),
      indices,
      groups,
      vertexCount: vertexTotal,
      triangleCount: indexTotal / 3,
      bytes:
        positions.byteLength +
        normals.byteLength +
        uvs.byteLength +
        colors.byteLength +
        indices.byteLength,
    };
  }
}

/** Shared, metric line construction for roads, tracks, fences and utility corridors. */
import { InstanceBatch } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { createFixtureMaterial } from './fixture-material';
import { markTerrainGroundSurface, markTerrainPavementSurface } from './ground-cutout';
import { hypot2, hypot3 } from './hypot';
import {
  joinTerrainLines,
  sampleTerrainLine,
  sampleTerrainLinePoint,
  type TerrainLinePath,
  terrainLinePath,
} from './line-path';
import { TERRAIN_PAVING_FRESH } from './paving-tone';
import { normalizeRing } from './polygon';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { renderedGroundSampler } from './rendered-ground';
import { releaseScratch, takeScratch } from './scratch';
import type {
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
} from './semantic-types';
import { clipTerrainSurfacePolygon, terrainSurfaceDraper } from './terrain-drape';
import { weldVertices } from './weld-vertices';

export {
  joinTerrainLines,
  lineSegmentIndex,
  pathBounds,
  sampleTerrainLine,
  type TerrainLinePath,
  type TerrainLineSample,
  terrainLinePath,
} from './line-path';

/**
 * Surface kinds for draped bands and areas, read by the pavement material through the
 * `surfaceDetail` attribute (x: meters along the band, y: meters across it from its edge,
 * z: `kind * 128 + width`, w: a road's lane width and wear grade (`TERRAIN_ROAD_WEAR_STEP`),
 * paint's surface beneath (`TerrainLineBand.beneath`), otherwise its fraying edges; see
 * `TerrainLineBand.fray`).
 */
export const TERRAIN_SURFACE_KIND: {
  readonly plain: 0;
  readonly road: 1;
  readonly sidewalk: 2;
  readonly curb: 3;
  readonly paint: 4;
  readonly parking: 5;
  readonly plaza: 6;
  readonly dirt: 7;
  readonly shoulder: 8;
  readonly ballast: 9;
  /**
   * Ballasted track: sleepers and a pair of rails drawn across the band's middle, by gauge and
   * sleeper type from `TerrainLineBand.variant` (see `terrainRailVariant`).
   */
  readonly track: 10;
  /**
   * Rails modeled in 3D: steel, polished on top where `variant` is 1. The pavement material
   * drops them where they would be thinner than a pixel, leaving the track's drawn rails.
   */
  readonly rail: 11;
} = {
  plain: 0,
  road: 1,
  sidewalk: 2,
  curb: 3,
  paint: 4,
  parking: 5,
  plaza: 6,
  dirt: 7,
  shoulder: 8,
  ballast: 9,
  track: 10,
  rail: 11,
};
export type TerrainSurfaceKind = (typeof TERRAIN_SURFACE_KIND)[keyof typeof TERRAIN_SURFACE_KIND];

/** Asphalt condition grades; see `TerrainLineBand.wear`. */
export type TerrainRoadWear = 0 | 1 | 2 | 3;
/**
 * A road band's `surfaceDetail.w` packs its lane width (0.5–12 m) with its wear grade as
 * `laneWidth + TERRAIN_ROAD_WEAR_STEP * wear`; the pavement material splits them with a floor.
 */
export const TERRAIN_ROAD_WEAR_STEP = 16;
/** Added to that `w` where the road has no curb (see `TerrainLineBand.uncurbed`). */
const ROAD_UNCURBED = 64;

/** The surface paint lies on; see `TerrainLineBand.beneath`. */
export interface TerrainPaintBeneath {
  color: string;
  /**
   * Its kind, a road by default. Paint fading into a parking lot (`TERRAIN_SURFACE_KIND.parking`)
   * takes on the lot's oil stains; any other surface is shaded as plain asphalt.
   */
  surface?: TerrainSurfaceKind;
}

/**
 * Paint's `surfaceDetail.w` packs the surface beneath it: that surface's color as 6-bit sRGB
 * channels, `r * 4096 + g * 64 + b`, plus this flag over a parking lot. The sum stays under 2^19,
 * where an interpolated varying still rounds back to the whole number every vertex wrote.
 */
export const TERRAIN_PAINT_ON_PARKING = 262_144;

/** The modern style's road; paint with nothing said about its surface lies on that. */
const DEFAULT_PAINT_BENEATH: TerrainPaintBeneath = { color: '#7b7c7b' };
let defaultPaintBeneath: number | undefined;

/**
 * Pack the surface beneath paint for `surfaceDetail.w` (see `TERRAIN_PAINT_ON_PARKING`). `tone`
 * scales that surface's color in linear light, for paint on a stretch or lot drawn lighter or
 * darker than its style's color (see `paving-tone.ts`), so the paint fades into what it lies on.
 */
export function terrainPaintBeneath(beneath?: TerrainPaintBeneath, tone = 1): number {
  if (beneath === undefined) {
    if (tone !== 1) return terrainPaintBeneath(DEFAULT_PAINT_BENEATH, tone);
    defaultPaintBeneath ??= terrainPaintBeneath(DEFAULT_PAINT_BENEATH);
    return defaultPaintBeneath;
  }
  // getHex reads the color back in sRGB, the space its 6 bits are spent evenly in.
  const color = new THREE.Color(beneath.color);
  if (tone !== 1 && Number.isFinite(tone) && tone > 0) color.multiplyScalar(tone);
  const hex = color.getHex();
  const channel = (shift: number): number => Math.round((((hex >> shift) & 255) * 63) / 255);
  return (
    channel(16) * 4096 +
    channel(8) * 64 +
    channel(0) +
    (beneath.surface === TERRAIN_SURFACE_KIND.parking ? TERRAIN_PAINT_ON_PARKING : 0)
  );
}

/** `userData` flag on draped pavement meshes that a host pavement material may replace. */
export const TERRAIN_PAVEMENT: 'terrainPavement' = 'terrainPavement';

export interface TerrainLineBand {
  width: number;
  offset?: number;
  color: string;
  /** Write `surfaceDetail` for the pavement material: the kind, and a road's lane count. */
  surface?: TerrainSurfaceKind;
  lanes?: number;
  /**
   * How worn a road's asphalt is, for the pavement material's cracks, patches and potholes: 0
   * well kept (no potholes), 1 fair, 2 worn, 3 poor. Roads with lanes only; default 0.
   */
  wear?: TerrainRoadWear;
  /**
   * Whether the road has no curbs where it is this far along: no storm drains at its edges or
   * manholes in its lanes. Curbed everywhere by default.
   */
  uncurbed?: (distance: number) => boolean;
  /**
   * Edges the pavement material frays into the ground beneath, for a band that meets bare
   * ground: the one away from the line (`outer`), toward it (`inner`) or both. Not for roads.
   */
  fray?: 'outer' | 'inner' | 'both';
  /**
   * A small whole number (0-63) a non-road surface kind reads beside its fray mask, packed as
   * `surfaceDetail.w = fray + 4 * variant`: a track band's gauge and sleepers.
   */
  variant?: number;
  /**
   * Paint only: the surface it lies on (default the modern style's road). Where the line narrows
   * under a pixel the pavement material fades it into that surface, so distant markings melt
   * into the asphalt instead of breaking into dashes that beat into moiré.
   */
  beneath?: TerrainPaintBeneath;
  /**
   * Height of a vertical face dropping from the band's inner edge (the one toward the line), as
   * a curb's face drops to the road beside it. Draped bands only; 0 or absent for none.
   */
  riser?: number;
  /** Distance above terrain, or absolute Y when elevationMode is absolute. */
  elevation?: number;
  elevationMode?: 'terrain' | 'absolute';
  /** Painted/repeated length and gap, in world units. */
  dash?: readonly [length: number, gap: number];
  phase?: number;
}

export interface TerrainLineRepeater {
  spacing: number;
  offset?: number;
  elevation?: number;
  /** Width across the line, height, length along the line. */
  size: readonly [number, number, number];
  color: string;
}

export interface TerrainLineProfile {
  bands: readonly TerrainLineBand[];
  repeaters?: readonly TerrainLineRepeater[];
  /** Upper bound on terrain sampling distance (world units, default 6). */
  sampleSpacing?: number;
  /** Per-object detail budget, default 20,000 band segments and repeaters. */
  maxElements?: number;
}

const SURFACE_MATERIAL = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.96,
  side: THREE.DoubleSide,
});

/**
 * A growing list of 32-bit floats. A dense tile's roads and bridges run to millions of values:
 * held as `number[]` they took 8–16 bytes each inside the worker's JavaScript heap, which the page
 * and every worker share (about 4 GB a tab), and Bellevue's interchanges and floating bridges ran a
 * tab out of memory. Here they take 4 bytes each, outside that heap.
 *
 * Its storage is scratch (see scratch.ts): growing takes a larger array from the pool and gives
 * the outgrown one back, where it used to leave three times the final size behind as garbage.
 * `toArray` copies the values out at their exact size; `release` gives the storage back once the
 * list is finished with.
 */
export class GrowableFloats {
  private data: Float32Array;
  length = 0;
  constructor(capacity = 1024) {
    this.data = takeScratch(Float32Array, capacity);
  }
  private reserve(extra: number): void {
    const needed = this.length + extra;
    if (needed <= this.data.length) return;
    const grown = takeScratch(Float32Array, Math.max(needed, Math.ceil(this.data.length * 1.5)));
    grown.set(this.data.subarray(0, this.length));
    releaseScratch(this.data);
    this.data = grown;
  }
  push(value: number): void {
    this.reserve(1);
    this.data[this.length++] = value;
  }
  push3(a: number, b: number, c: number): void {
    this.reserve(3);
    const at = this.length;
    this.data[at] = a;
    this.data[at + 1] = b;
    this.data[at + 2] = c;
    this.length = at + 3;
  }
  push4(a: number, b: number, c: number, d: number): void {
    this.reserve(4);
    const at = this.length;
    this.data[at] = a;
    this.data[at + 1] = b;
    this.data[at + 2] = c;
    this.data[at + 3] = d;
    this.length = at + 4;
  }
  get(index: number): number {
    return index < this.length ? (this.data[index] as number) : 0;
  }
  set(index: number, value: number): void {
    if (index < this.length) this.data[index] = value;
  }
  /** Zeros up to `length` values. */
  padTo(length: number): void {
    if (length <= this.length) return;
    this.reserve(length - this.length);
    this.data.fill(0, this.length, length);
    this.length = length;
  }
  /** The values, as an array of exactly `length` (its own buffer, transferable on its own). */
  toArray(): Float32Array {
    return this.data.slice(0, this.length);
  }
  /**
   * The values in place, with no copy: a view over the list's storage. It is valid until the list
   * grows or is released, and its buffer must not be transferred.
   */
  view(): Float32Array {
    return this.data.subarray(0, this.length);
  }
  /** Give the storage back. The list is empty afterwards, and its views are dead. */
  release(): void {
    releaseScratch(this.data);
    this.data = new Float32Array(0);
    this.length = 0;
  }
}

/** Batched, tile-clipped triangles sharing the rendered ground grid. */
export class TerrainSurfaceMeshBuilder {
  private readonly positions = new GrowableFloats();
  private readonly colors = new GrowableFloats();
  private readonly normals = new GrowableFloats();
  private readonly attributes = new Map<string, { size: number; values: GrowableFloats }>();
  private groundAt?: (x: number, z: number) => number;
  get vertexCount(): number {
    return this.positions.length / 3;
  }

  /** Emit `name` on the finished mesh even if nothing wrote it (zeros). */
  ensureAttribute(name: string, size: number): void {
    if (!this.attributes.has(name))
      this.attributes.set(name, { size, values: new GrowableFloats() });
  }

  /**
   * Tag everything appended since `start` with a surface kind and band coordinates. `fray` marks
   * the band edges that fray into the ground: 1 at across 0, 2 at the full width, 3 both. Paint
   * never frays; there it is `terrainPaintBeneath`'s code instead (0 for the modern road), and
   * `width` is the stroke the pavement material fades it by.
   */
  surfaceSince(
    start: number,
    kind: TerrainSurfaceKind,
    sample: (x: number, z: number) => readonly [along: number, across: number] = () => [0, 0],
    width = 0,
    laneWidth = 0,
    fray = 0,
  ): void {
    if (this.vertexCount <= start) return;
    const code = kind * 128 + Math.min(127, Math.max(0, width));
    const w =
      kind === TERRAIN_SURFACE_KIND.road
        ? laneWidth
        : kind === TERRAIN_SURFACE_KIND.paint && fray === 0
          ? terrainPaintBeneath()
          : fray;
    const entry = this.attributes.get('surfaceDetail') ?? {
      size: 4,
      values: new GrowableFloats(),
    };
    entry.values.padTo(start * 4);
    for (let i = start; i < this.vertexCount; i++) {
      // Read by index: destructuring made an iterator for every vertex before code optimized.
      const at = sample(this.positions.get(i * 3), this.positions.get(i * 3 + 2));
      entry.values.push4(at[0], at[1], code, w);
    }
    this.attributes.set('surfaceDetail', entry);
  }

  /**
   * Stop everything appended since `start` fraying wherever `ground` rejects a vertex: there the
   * band's edge lies over other paving, not bare ground, and a ragged margin would show a seam.
   * Whole triangles at a time: the fray flag is interpolated, and a triangle blending two flags
   * would decode a third (2 and 0 pass through 1, the other edge) and cut holes in the band.
   */
  unfraySince(start: number, ground: (x: number, z: number) => boolean): void {
    const entry = this.attributes.get('surfaceDetail');
    if (entry === undefined) return;
    for (let t = start; t + 2 < this.vertexCount; t += 3) {
      let paved = false;
      for (let i = t; i < t + 3 && !paved; i++)
        paved = !ground(this.positions.get(i * 3), this.positions.get(i * 3 + 2));
      if (paved) for (let i = t; i < t + 3; i++) entry.values.set(i * 4 + 3, 0);
    }
  }

  /** Decorate a just-appended feature without coupling the draper to its semantic meaning. */
  attributeSince(
    name: string,
    size: number,
    start: number,
    sample: (x: number, z: number) => number[],
  ): void {
    const entry = this.attributes.get(name) ?? { size, values: new GrowableFloats() };
    entry.values.padTo(start * size);
    for (let i = start; i < this.vertexCount; i++) {
      const values = sample(this.positions.get(i * 3), this.positions.get(i * 3 + 2));
      for (let k = 0; k < values.length; k++) entry.values.push(values[k] as number);
    }
    this.attributes.set(name, entry);
  }

  /**
   * `attributeSince` with the same `values` at every vertex, without a call for each: most land
   * cover is not a field, and asked per vertex, its crop rows and soil were the same numbers each
   * time, through a call that boxed both coordinates.
   */
  fillAttributeSince(name: string, size: number, start: number, values: readonly number[]): void {
    const entry = this.attributes.get(name) ?? { size, values: new GrowableFloats() };
    entry.values.padTo(start * size);
    for (let i = start; i < this.vertexCount; i++)
      for (let k = 0; k < values.length; k++) entry.values.push(values[k] as number);
    this.attributes.set(name, entry);
  }
  constructor(readonly context: TerrainPyramidTileLayerContext) {}

  /** Height of the rendered ground (the grid draped bands follow) at a tile-local point. */
  groundHeight(x: number, z: number): number {
    const { heightfield, origin, tileSize, surfaceResolution } = this.context;
    this.groundAt ??= renderedGroundSampler(heightfield, origin, tileSize, surfaceResolution);
    return this.groundAt(origin[0] + x, origin[1] + z);
  }

  /** Clip a convex 3D face to this tile, interpolating heights at its boundaries. */
  face(points: readonly (readonly [number, number, number])[], color: THREE.Color): void {
    // Most faces lie inside the tile: append them as they are. Clipping copied every corner of
    // every face (a bridge's barriers, piers and signs are thousands of them a tile).
    const size = this.context.tileSize;
    let inside = true;
    for (let i = 0; i < points.length && inside; i++) {
      const p = points[i] as readonly [number, number, number];
      inside = p[0] >= 0 && p[0] <= size && p[2] >= 0 && p[2] <= size;
    }
    if (inside) {
      this.appendFan(points, color);
      return;
    }
    let clipped = points.map((p) => [...p] as [number, number, number]);
    for (const [axis, limit, sign] of [
      [0, 0, 1],
      [0, this.context.tileSize, -1],
      [2, 0, 1],
      [2, this.context.tileSize, -1],
    ] as const) {
      const input = clipped;
      clipped = [];
      for (let i = 0; i < input.length; i++) {
        const a = input[i] as [number, number, number];
        const b = input[(i + 1) % input.length] as [number, number, number];
        const da = (a[axis] - limit) * sign;
        const db = (b[axis] - limit) * sign;
        if (da >= 0) clipped.push(a);
        if (da >= 0 !== db >= 0) {
          const t = da / (da - db);
          const cut: [number, number, number] = [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t,
          ];
          cut[axis] = limit;
          clipped.push(cut);
        }
      }
    }
    this.appendFan(clipped, color);
  }

  /**
   * `face` of the triangle (a, b, c), from its coordinates: a sign's lettering is thousands of
   * triangles a tile, and each was arrays of corners made only to be read here.
   */
  triangle(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
    color: THREE.Color,
  ): void {
    const size = this.context.tileSize;
    if (
      ax >= 0 &&
      ax <= size &&
      az >= 0 &&
      az <= size &&
      bx >= 0 &&
      bx <= size &&
      bz >= 0 &&
      bz <= size &&
      cx >= 0 &&
      cx <= size &&
      cz >= 0 &&
      cz <= size
    )
      this.appendTriangle(ax, ay, az, bx, by, bz, cx, cy, cz, color);
    else
      this.face(
        [
          [ax, ay, az],
          [bx, by, bz],
          [cx, cy, cz],
        ],
        color,
      );
  }

  /** `face` of the quad (a, b, c, d), from its coordinates: see `triangle`. */
  quad(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
    dx: number,
    dy: number,
    dz: number,
    color: THREE.Color,
  ): void {
    const size = this.context.tileSize;
    if (
      ax >= 0 &&
      ax <= size &&
      az >= 0 &&
      az <= size &&
      bx >= 0 &&
      bx <= size &&
      bz >= 0 &&
      bz <= size &&
      cx >= 0 &&
      cx <= size &&
      cz >= 0 &&
      cz <= size &&
      dx >= 0 &&
      dx <= size &&
      dz >= 0 &&
      dz <= size
    ) {
      this.appendTriangle(ax, ay, az, bx, by, bz, cx, cy, cz, color);
      this.appendTriangle(ax, ay, az, cx, cy, cz, dx, dy, dz, color);
    } else
      this.face(
        [
          [ax, ay, az],
          [bx, by, bz],
          [cx, cy, cz],
          [dx, dy, dz],
        ],
        color,
      );
  }

  /** Triangulate a convex polygon as a fan from its first corner, with one flat normal each. */
  private appendFan(
    points: readonly (readonly [number, number, number])[],
    color: THREE.Color,
  ): void {
    const a = points[0] as readonly [number, number, number];
    for (let i = 1; i + 1 < points.length; i++) {
      const b = points[i] as readonly [number, number, number],
        c = points[i + 1] as readonly [number, number, number];
      this.appendTriangle(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], color);
    }
  }

  /** One triangle with its flat normal. */
  private appendTriangle(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
    color: THREE.Color,
  ): void {
    // (b - a) x (c - a), normalized (a degenerate triangle keeps a zero normal).
    const ux = bx - ax,
      uy = by - ay,
      uz = bz - az;
    const vx = cx - ax,
      vy = cy - ay,
      vz = cz - az;
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const length = hypot3(nx, ny, nz) || 1;
    nx /= length;
    ny /= length;
    nz /= length;
    this.positions.push3(ax, ay, az);
    this.normals.push3(nx, ny, nz);
    this.colors.push3(color.r, color.g, color.b);
    this.positions.push3(bx, by, bz);
    this.normals.push3(nx, ny, nz);
    this.colors.push3(color.r, color.g, color.b);
    this.positions.push3(cx, cy, cz);
    this.normals.push3(nx, ny, nz);
    this.colors.push3(color.r, color.g, color.b);
  }

  /**
   * A profiled corner at `at` of the draper's `vertices`, at height `y`: the ground's normal
   * tilted by the profile's slope (px, pz) less the ground's own (gx, gz).
   */
  private profiledCorner(
    vertices: Float64Array,
    at: number,
    y: number,
    px: number,
    pz: number,
    gx: number,
    gz: number,
    color: THREE.Color,
  ): void {
    this.positions.push3(vertices[at] as number, y, vertices[at + 2] as number);
    const ny = vertices[at + 4] as number;
    const sx = -(vertices[at + 3] as number) / ny + px - gx,
      sz = -(vertices[at + 5] as number) / ny + pz - gz;
    const length = hypot3(sx, 1, sz);
    this.normals.push3(-sx / length, 1 / length, -sz / length);
    this.colors.push3(color.r, color.g, color.b);
  }

  /** A draped corner at `at` of the draper's `vertices`, lifted by `elevation`. */
  private drapedCorner(
    vertices: Float64Array,
    at: number,
    elevation: number,
    color: THREE.Color | ((x: number, z: number) => THREE.Color),
  ): void {
    const x = vertices[at] as number,
      z = vertices[at + 2] as number;
    this.positions.push3(x, (vertices[at + 1] as number) + elevation, z);
    this.normals.push3(
      vertices[at + 3] as number,
      vertices[at + 4] as number,
      vertices[at + 5] as number,
    );
    const tint = typeof color === 'function' ? color(x, z) : color;
    this.colors.push3(tint.r, tint.g, tint.b);
  }

  polygon(
    points: readonly TerrainSemanticPoint[],
    color: THREE.Color | ((x: number, z: number) => THREE.Color),
    elevation: number,
    absolute = false,
  ): void {
    if (!absolute) {
      terrainSurfaceDraper(this.context).polygon(points, (vertices, a, b, c) => {
        this.drapedCorner(vertices, a, elevation, color);
        this.drapedCorner(vertices, b, elevation, color);
        this.drapedCorner(vertices, c, elevation, color);
      });
      return;
    }
    const clipped = clipTerrainSurfacePolygon(points, this.context.tileSize);
    for (let i = 1; i + 1 < clipped.length; i++) {
      for (const p of [clipped[0], clipped[i], clipped[i + 1]] as TerrainSemanticPoint[]) {
        this.positions.push3(p[0], elevation, p[1]);
        this.normals.push3(0, 1, 0);
        const tint = typeof color === 'function' ? color(p[0], p[1]) : color;
        this.colors.push3(tint.r, tint.g, tint.b);
      }
    }
  }

  /**
   * `polygon` cut along the rendered ground grid like any draped band, at absolute heights from
   * `heightAt` instead of a fixed lift. A profile sampled only at a band's corners spanned the
   * grid's bends with flat quads, and ground draped on the grid rose through the road wherever the
   * terrain crested between them. Normals keep the ground's smooth shading, tilted by the slope
   * the profile adds to it, so a profile that follows the ground shades like a draped band.
   */
  profiledPolygon(
    points: readonly TerrainSemanticPoint[],
    color: THREE.Color,
    heightAt: (x: number, z: number) => number,
  ): void {
    const heights = new Map<string, number>();
    const height = (x: number, z: number): number => {
      const key = `${x},${z}`;
      let y = heights.get(key);
      if (y === undefined) {
        y = heightAt(x, z);
        heights.set(key, y);
      }
      return y;
    };
    terrainSurfaceDraper(this.context).polygon(points, (v, a, b, c) => {
      const a0 = v[a] as number,
        a1 = v[a + 1] as number,
        a2 = v[a + 2] as number;
      const b0 = v[b] as number,
        b1 = v[b + 1] as number,
        b2 = v[b + 2] as number;
      const c0 = v[c] as number,
        c1 = v[c + 1] as number,
        c2 = v[c + 2] as number;
      const ya = height(a0, a2),
        yb = height(b0, b2),
        yc = height(c0, c2);
      // A plane's slope from the cross product (b - a) x (c - a); its Y term is the same for the
      // ground and the profile, which share X/Z, and positive in the draper's winding.
      const ux = b0 - a0,
        uz = b2 - a2,
        vx = c0 - a0,
        vz = c2 - a2;
      const ny = uz * vx - ux * vz;
      // A sliver's slope is rounding noise; it keeps the ground's normals.
      const sliver = Math.abs(ny) < 1e-4 * (ux * ux + uz * uz + vx * vx + vz * vz);
      let px = 0,
        pz = 0,
        gx = 0,
        gz = 0;
      if (!sliver) {
        // The slope of heights (da, db, dc) at the corners: -(uy vz - uz vy) / ny, -(ux vy - uy vx) / ny.
        let uy = yb - ya,
          vy = yc - ya;
        px = -(uy * vz - uz * vy) / ny;
        pz = -(ux * vy - uy * vx) / ny;
        uy = b1 - a1;
        vy = c1 - a1;
        gx = -(uy * vz - uz * vy) / ny;
        gz = -(ux * vy - uy * vx) / ny;
      }
      this.profiledCorner(v, a, ya, px, pz, gx, gz, color);
      this.profiledCorner(v, b, yb, px, pz, gx, gz, color);
      this.profiledCorner(v, c, yc, px, pz, gx, gz, color);
    });
  }

  /**
   * The finished mesh, its attribute arrays copied out at their exact size (each with its own
   * buffer, transferable). The builder's storage is given back: a builder makes one mesh.
   */
  mesh(
    name: string,
    material: THREE.Material = SURFACE_MATERIAL,
    groundSurface = true,
    shoreline = false,
  ): THREE.Mesh | undefined {
    const mesh = this.meshOver(name, material, groundSurface, shoreline, (values) =>
      values.toArray(),
    );
    this.release();
    return mesh;
  }

  /**
   * The finished mesh, its geometry made by `finish` from the builder's own storage: `finish` is
   * given a geometry whose attributes are views over that storage, and returns the geometry to
   * keep, which must own its arrays (a weld's result does). Welding this way skips the exact-size
   * copy of every unwelded attribute that `mesh` makes only for the weld to discard.
   */
  meshThrough(
    name: string,
    material: THREE.Material,
    groundSurface: boolean,
    shoreline: boolean,
    finish: (scratch: THREE.BufferGeometry) => THREE.BufferGeometry,
  ): THREE.Mesh | undefined {
    const mesh = this.meshOver(name, material, groundSurface, shoreline, (values) => values.view());
    if (mesh !== undefined) {
      const scratch = mesh.geometry;
      mesh.geometry = finish(scratch);
      scratch.dispose();
    }
    this.release();
    return mesh;
  }

  /** `mesh`, with vertices its triangles share welded into one (see `weldTerrainSurfaceMesh`). */
  weldedMesh(
    name: string,
    material: THREE.Material = SURFACE_MATERIAL,
    groundSurface = true,
    shoreline = false,
    tolerance = 1e-4,
  ): THREE.Mesh | undefined {
    return this.meshThrough(name, material, groundSurface, shoreline, (scratch) =>
      weldVertices(scratch, tolerance),
    );
  }

  private meshOver(
    name: string,
    material: THREE.Material,
    groundSurface: boolean,
    shoreline: boolean,
    arrayOf: (values: GrowableFloats) => Float32Array,
  ): THREE.Mesh | undefined {
    if (this.positions.length === 0) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(arrayOf(this.positions), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(arrayOf(this.colors), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(arrayOf(this.normals), 3));
    for (const [name, entry] of this.attributes) {
      entry.values.padTo(this.vertexCount * entry.size);
      geometry.setAttribute(name, new THREE.BufferAttribute(arrayOf(entry.values), entry.size));
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.userData.terrainOwnedGeometry = true;
    if (groundSurface) {
      if (shoreline) markTerrainGroundSurface(mesh);
      else markTerrainPavementSurface(mesh);
    }
    return mesh;
  }

  /** Give the builder's storage back. It is empty afterwards. */
  private release(): void {
    this.positions.release();
    this.colors.release();
    this.normals.release();
    for (const entry of this.attributes.values()) entry.values.release();
  }
}

/**
 * Share the vertices a built surface mesh's triangles have in common. The builder writes every
 * triangle's corners on their own, while a band draped over the ground grid shares most corners
 * with its neighbors: the same triangles, drawn from a fraction of the vertices. Land cover welds
 * itself, after blending over the builder's vertex ranges.
 */
export function weldTerrainSurfaceMesh(mesh: THREE.Mesh | undefined): THREE.Mesh | undefined {
  if (mesh === undefined) return undefined;
  const source = mesh.geometry;
  mesh.geometry = weldVertices(source, 1e-4);
  source.dispose();
  return mesh;
}

/** Triangulate semantic footprints with holes, then conform every triangle to the ground grid. */
export function appendTerrainSurfaceArea(
  builder: TerrainSurfaceMeshBuilder,
  polygon: TerrainSemanticPolygon,
  color: THREE.Color | ((x: number, z: number) => THREE.Color),
  elevation: number,
): void {
  const rings = [polygon.outer, ...(polygon.holes ?? [])].map((ring) =>
    normalizeRing(ring).map(
      (p) => new THREE.Vector2(p[0] * builder.context.tileSize, p[1] * builder.context.tileSize),
    ),
  );
  const outer = rings[0];
  if (!outer || outer.length < 3) return;
  const triangles = THREE.ShapeUtils.triangulateShape(outer, rings.slice(1));
  const points = rings.flat().map((p): TerrainSemanticPoint => [p.x, p.y]);
  for (const face of triangles) {
    builder.polygon(
      face.map((i) => points[i] as TerrainSemanticPoint),
      color,
      elevation,
    );
  }
}

export type TerrainLineBandFilter = (
  points: readonly TerrainSemanticPoint[],
  distance: number,
) => boolean;

/**
 * A vertical face along `offset` from `from` to `to` on the path, from `top` above the rendered
 * ground down by `height`, facing the side `toward` (+1: increasing offset). Split every few
 * meters, finer than the ground grid it rests on, so its edges follow the draped ground within
 * millimeters; tagged like the band above it, so a curb face carries the curb's slab joints.
 */
function appendRiser(
  builder: TerrainSurfaceMeshBuilder,
  path: TerrainLinePath,
  from: number,
  to: number,
  offset: number,
  face: { top: number; height: number; toward: number; color: THREE.Color },
): void {
  const pieces = Math.max(1, Math.ceil((to - from) / 3));
  for (let i = 0; i < pieces; i++) {
    const d0 = from + ((to - from) * i) / pieces,
      d1 = from + ((to - from) * (i + 1)) / pieces;
    const a = sampleTerrainLine(path, d0, offset),
      b = sampleTerrainLine(path, d1, offset);
    const ya = builder.groundHeight(a.x, a.z) + face.top,
      yb = builder.groundHeight(b.x, b.z) + face.top;
    const quad: [number, number, number][] = [
      [a.x, ya - face.height, a.z],
      [b.x, yb - face.height, b.z],
      [b.x, yb, b.z],
      [a.x, ya, a.z],
    ];
    // Wind it to face `toward`: as listed, its normal is (b - a) x up.
    const side = sampleTerrainLine(path, d0, offset + 1);
    const nx = side.x - a.x,
      nz = side.z - a.z;
    const rightX = -(b.z - a.z),
      rightZ = b.x - a.x;
    if ((rightX * nx + rightZ * nz) * face.toward < 0) quad.reverse();
    builder.face(quad, face.color);
  }
}

/** Offsets of a band quad's four lines in its `lines` array (six numbers each, `insideLine`). */
const FROM_MINUS = 0;
const FROM_PLUS = 6;
const FROM_START = 12;
const FROM_END = 18;

/**
 * The line through `a` and `b`, oriented positive toward the middle of `quad`, into `lines` at
 * `at`: a's x and z, the direction, the orientation and the length.
 */
function insideLine(
  lines: Float64Array,
  at: number,
  a: TerrainSemanticPoint,
  b: TerrainSemanticPoint,
  quad: readonly TerrainSemanticPoint[],
): void {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = hypot2(dx, dz) || 1;
  let cx = 0,
    cz = 0;
  for (let i = 0; i < quad.length; i++) {
    const point = quad[i] as TerrainSemanticPoint;
    cx += point[0] / quad.length;
    cz += point[1] / quad.length;
  }
  const sign = Math.sign((cx - a[0]) * dz - (cz - a[1]) * dx) || 1;
  lines[at] = a[0];
  lines[at + 1] = a[1];
  lines[at + 2] = dx;
  lines[at + 3] = dz;
  lines[at + 4] = sign;
  lines[at + 5] = length;
}

/** Distance of (x, z) from the line at `at` of `lines`, positive toward its quad's middle. */
function insideAt(lines: Float64Array, at: number, x: number, z: number): number {
  return (
    ((lines[at + 4] as number) *
      ((x - (lines[at] as number)) * (lines[at + 3] as number) -
        (z - (lines[at + 1] as number)) * (lines[at + 2] as number))) /
    (lines[at + 5] as number)
  );
}

/** How far a point lies from one line toward another, 0 to 1, by its distances from the two. */
function shareOf(from: number, to: number): number {
  const sum = from + to;
  return sum > 1e-6 ? Math.max(0, Math.min(1, from / sum)) : 0.5;
}

/**
 * Append one profile band, preserving source bends and arc-length dash spacing. Returns the
 * number of quads drawn: dash gaps and spans the filter or clip removes cost nothing.
 */
export function appendTerrainLineBand(
  builder: TerrainSurfaceMeshBuilder,
  path: TerrainLinePath,
  band: TerrainLineBand,
  options: {
    spacing?: number;
    /** Quads to draw at most (default 20 000). */
    maxElements?: number;
    filter?: TerrainLineBandFilter;
    /** Subtract footprints before terrain sampling; returned pieces must be convex. */
    clip?: (points: readonly TerrainSemanticPoint[]) => readonly TerrainSemanticPoint[][];
    start?: number;
    end?: number;
    /** Absolute deck profile; evaluated before clipping so neighboring pieces meet. */
    heightAt?: (x: number, z: number) => number;
    /**
     * Cut a `heightAt` band along the rendered ground grid, evaluating the profile at every cut
     * (see `TerrainSurfaceMeshBuilder.profiledPolygon`): for a road on the ground whose profile
     * only lifts it toward a bridge, which ground draped beside it must never overtop. A deck
     * leaves it off and stays straight between its samples over whatever lies beneath.
     */
    followGrid?: boolean;
    /**
     * Tone of the paving under each quad, a linear-light factor read at the line's centre (offset
     * 0, tile-local X/Z) halfway along the quad (see `terrainPavingTone`): it scales the band's
     * color, or for paint the color of the surface beneath it. A road quad toned at or under
     * `TERRAIN_PAVING_FRESH` is fresh asphalt, one wear grade better kept.
     */
    tone?: (x: number, z: number) => number;
  } = {},
): number {
  if (!Number.isFinite(band.width) || band.width <= 0 || path.length <= 0) return 0;
  const spacing = Math.max(0.25, options.spacing ?? 6);
  const dash = band.dash;
  if (dash && (!Number.isFinite(dash[0] + dash[1]) || dash[0] <= 0 || dash[1] < 0)) {
    throw new Error('Line dash length must be positive and gap nonnegative');
  }
  const period = dash ? dash[0] + dash[1] : 0;
  const baseColor = new THREE.Color(band.color);
  const toned = new THREE.Color();
  // surfaceDetail.w: paint's surface beneath, else the fray mask and variant (below).
  const packed =
    band.surface === TERRAIN_SURFACE_KIND.paint ? terrainPaintBeneath(band.beneath) : undefined;
  // Across runs from the band's edge on the line's negative side (0) to its positive side.
  const offset = band.offset ?? 0;
  const outerEnd = offset > 0;
  const innerSide = outerEnd ? -1 : 1;
  const riser =
    offset !== 0 &&
    band.riser !== undefined &&
    band.riser > 0 &&
    !options.heightAt &&
    band.elevationMode !== 'absolute'
      ? band.riser
      : 0;
  const fray =
    band.fray === undefined
      ? 0
      : band.fray === 'both' || offset === 0
        ? 3
        : (band.fray === 'outer') === outerEnd
          ? 2
          : 1;
  let count = 0;
  let distance = Math.max(0, options.start ?? 0);
  const end = Math.min(path.length, options.end ?? path.length);
  // The quad being tagged, and the four lines its band coordinates are measured from (see
  // `insideLine`): one array and one sampler for the band, refilled for each quad.
  const lines = new Float64Array(24);
  let quadStart = 0,
    quadEnd = 0;
  const at: [number, number] = [0, 0];
  const coordinates = (x: number, z: number): readonly [number, number] => {
    const a = insideAt(lines, FROM_MINUS, x, z),
      b = insideAt(lines, FROM_PLUS, x, z),
      s = insideAt(lines, FROM_START, x, z),
      e = insideAt(lines, FROM_END, x, z);
    // One pair for the band, refilled for each vertex: surfaceSince reads it at once. A share is
    // of the way through the quad: where a tight bend crosses its rungs or its sides, their
    // distances cancel, and the coordinates ran to hundreds of thousands of kilometers.
    at[0] = quadStart + (quadEnd - quadStart) * shareOf(s, e);
    at[1] = band.width * shareOf(a, b);
    return at;
  };
  let vertex = 1;
  while (distance < end - 0.0001 && count < (options.maxElements ?? 20_000)) {
    while ((path.distances[vertex] ?? Infinity) <= distance + 0.0001) vertex++;
    const phase = period ? (((distance + (band.phase ?? 0)) % period) + period) % period : 0;
    const painted = !dash || phase < dash[0] - 0.0001;
    const dashEnd = dash ? distance + (painted ? dash[0] - phase : period - phase) : Infinity;
    const next = Math.min(
      end,
      distance + spacing,
      path.distances[vertex] ?? end,
      Math.max(distance + 0.0001, dashEnd),
    );
    const points: TerrainSemanticPoint[] = [
      sampleTerrainLinePoint(path, distance, (band.offset ?? 0) + (1 * band.width) / 2),
      sampleTerrainLinePoint(path, next, (band.offset ?? 0) + (1 * band.width) / 2),
      sampleTerrainLinePoint(path, next, (band.offset ?? 0) + (-1 * band.width) / 2),
      sampleTerrainLinePoint(path, distance, (band.offset ?? 0) + (-1 * band.width) / 2),
    ];
    if (painted && (!options.filter || options.filter(points, (distance + next) / 2))) {
      const start = builder.vertexCount;
      let tone = 1;
      if (options.tone) {
        const middle = sampleTerrainLine(path, (distance + next) / 2, 0);
        tone = options.tone(middle.x, middle.z);
        if (!(tone > 0) || !Number.isFinite(tone)) tone = 1;
      }
      const color =
        tone === 1 || packed !== undefined ? baseColor : toned.copy(baseColor).multiplyScalar(tone);
      for (const piece of options.clip ? options.clip(points) : [points]) {
        const heightAt = options.heightAt;
        if (heightAt && options.followGrid)
          builder.profiledPolygon(piece, color, (x, z) => heightAt(x, z) + (band.elevation ?? 0));
        else if (heightAt)
          builder.face(
            piece.map(([x, z]) => [x, heightAt(x, z) + (band.elevation ?? 0), z]),
            color,
          );
        else
          builder.polygon(piece, color, band.elevation ?? 0.25, band.elevationMode === 'absolute');
      }
      if (riser > 0 && builder.vertexCount > start)
        appendRiser(builder, path, distance, next, offset + innerSide * (band.width / 2), {
          top: band.elevation ?? 0.25,
          height: riser,
          toward: innerSide,
          color,
        });
      if (band.surface !== undefined && builder.vertexCount > start) {
        // Band coordinates from the quad's own corners: across is the share of the way from its
        // negative-side edge to its positive-side edge, along the share from its start rung to
        // its end rung. Both are exact on the quad's sides, which its neighbors share, so the
        // coordinates (and the joints and frayed edges drawn from them) run on through a bend
        // instead of stepping at every quad.
        const plus0 = points[0] as TerrainSemanticPoint,
          plus1 = points[1] as TerrainSemanticPoint,
          minus1 = points[2] as TerrainSemanticPoint,
          minus0 = points[3] as TerrainSemanticPoint;
        insideLine(lines, FROM_MINUS, minus0, minus1, points);
        insideLine(lines, FROM_PLUS, plus0, plus1, points);
        insideLine(lines, FROM_START, minus0, plus0, points);
        insideLine(lines, FROM_END, minus1, plus1, points);
        quadStart = distance;
        quadEnd = next;
        builder.surfaceSince(
          start,
          band.surface,
          coordinates,
          band.width,
          band.lanes !== undefined && band.lanes > 0
            ? Math.min(12, band.width / band.lanes) +
                TERRAIN_ROAD_WEAR_STEP *
                  Math.max(0, (band.wear ?? 0) - (tone <= TERRAIN_PAVING_FRESH ? 1 : 0)) +
                (band.uncurbed?.((distance + next) / 2) ? ROAD_UNCURBED : 0)
            : 0,
          packed === undefined
            ? fray + 4 * Math.max(0, Math.min(63, Math.round(band.variant ?? 0)))
            : tone === 1
              ? packed
              : terrainPaintBeneath(band.beneath, tone),
        );
      }
      if (builder.vertexCount > start) count++;
    }
    distance = next;
  }
  return count;
}

export interface TerrainBoxPlacement {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Tilt of the box's length (its local Z) about its local X, after the yaw; radians, default 0. */
  pitch?: number;
  size: readonly [number, number, number];
  color: string;
}

/** Boxes in a sagging span, for the street and railway fixture budgets. */
export const WIRE_PIECES = 4;

/** Drop below the straight span at a fraction of its length, greatest at the midpoint. */
export function terrainWireDip(sag: number, t: number): number {
  return 4 * sag * t * (1 - t);
}

/** A wire anchored at both ends, with an optional parabolic dip between them. */
export function appendTerrainWire(
  list: TerrainBoxPlacement[],
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  thickness: number,
  color: string,
  sag = 0,
): void {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const pieces = sag ? WIRE_PIECES : 1;
  const horizontal = hypot2(dx, dz) / pieces;
  if (horizontal < 0.01) return;
  const yaw = Math.atan2(dx, dz);
  let y = a[1];
  for (let i = 1; i <= pieces; i++) {
    const t = i / pieces;
    const next = a[1] + dy * t - terrainWireDip(sag, t);
    const middle = (i - 0.5) / pieces;
    list.push({
      x: a[0] + dx * middle,
      y: (y + next) / 2,
      z: a[2] + dz * middle,
      yaw,
      pitch: -Math.atan2(next - y, horizontal),
      size: [thickness, thickness, hypot2(horizontal, next - y)],
      color,
    });
    y = next;
  }
}

const BOX = new THREE.BoxGeometry(1, 1, 1);
const FIXTURE_MATERIAL = createFixtureMaterial();

/** One draw for a collection of colored fixture parts; geometry/material are shared. */
export function createTerrainBoxInstances(
  placements: readonly TerrainBoxPlacement[],
  name: string,
): THREE.InstancedMesh | undefined {
  if (!placements.length) return undefined;
  const mesh = new InstanceBatch(BOX, FIXTURE_MATERIAL, placements.length);
  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i] as TerrainBoxPlacement;
    if (p.pitch) rotation.setFromEuler(euler.set(p.pitch, p.yaw, 0, 'YXZ'));
    else rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw);
    matrix.compose(new THREE.Vector3(p.x, p.y, p.z), rotation, new THREE.Vector3(...p.size));
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, new THREE.Color(p.color));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.terrainOwnedInstances = true;
  return mesh;
}

/** A reusable line renderer: tracks can combine ballast, rail bands and repeated sleepers;
 * utilities can combine elevated bands and repeated poles, without road semantics. */
export function createTerrainLinearObject(
  lines: readonly TerrainSemanticLine[],
  context: TerrainPyramidTileLayerContext,
  profile: TerrainLineProfile,
): THREE.Group {
  if (
    profile.sampleSpacing !== undefined &&
    (!Number.isFinite(profile.sampleSpacing) || profile.sampleSpacing <= 0)
  )
    throw new Error('Line sampleSpacing must be positive and finite');
  if (
    profile.maxElements !== undefined &&
    (!Number.isSafeInteger(profile.maxElements) || profile.maxElements < 0)
  )
    throw new Error('Line maxElements must be a nonnegative safe integer');
  for (const band of profile.bands)
    if (
      !Number.isFinite(band.width) ||
      band.width <= 0 ||
      !Number.isFinite(band.offset ?? 0) ||
      !Number.isFinite(band.elevation ?? 0) ||
      !Number.isFinite(band.phase ?? 0)
    )
      throw new Error('Line band dimensions must be finite; width positive');
  for (const repeater of profile.repeaters ?? [])
    if (
      repeater.size.some((n) => !Number.isFinite(n) || n <= 0) ||
      !Number.isFinite(repeater.offset ?? 0) ||
      !Number.isFinite(repeater.elevation ?? 0)
    )
      throw new Error('Line repeater dimensions must be finite; size positive');
  const group = new THREE.Group();
  group.name = 'terrain:linear-features';
  const builder = new TerrainSurfaceMeshBuilder(context);
  const parts: TerrainBoxPlacement[] = [];
  let remaining = Math.max(0, profile.maxElements ?? 20_000);
  for (const line of joinTerrainLines(lines)) {
    const path = terrainLinePath(line, context.tileSize);
    for (const band of profile.bands) {
      remaining -= appendTerrainLineBand(builder, path, band, {
        spacing: profile.sampleSpacing,
        maxElements: remaining,
      });
    }
    for (const repeater of profile.repeaters ?? []) {
      if (!Number.isFinite(repeater.spacing) || repeater.spacing <= 0) {
        throw new Error('Line repeater spacing must be positive and finite');
      }
      for (let d = repeater.spacing / 2; d < path.length && remaining > 0; d += repeater.spacing) {
        remaining--;
        const p = sampleTerrainLine(path, d, repeater.offset ?? 0);
        if (p.x < 0 || p.z < 0 || p.x >= context.tileSize || p.z >= context.tileSize) continue;
        parts.push({
          x: p.x,
          z: p.z,
          y:
            context.heightfield.sampleHeight(context.origin[0] + p.x, context.origin[1] + p.z) +
            (repeater.elevation ?? 0) +
            repeater.size[1] / 2,
          yaw: Math.atan2(p.dx, p.dz),
          size: repeater.size,
          color: repeater.color,
        });
      }
    }
  }
  const mesh = builder.mesh('linear:bands');
  if (mesh) group.add(mesh);
  const instances = createTerrainBoxInstances(parts, 'linear:repeaters');
  if (instances) group.add(instances);
  return group;
}

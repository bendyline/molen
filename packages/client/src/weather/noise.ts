// Tileable noise for the cloud renderer, generated once per page on the CPU. Every field repeats
// exactly across its edges, so the textures wrap without seams. Seeds pick offsets into these
// fields (see clouds.ts) rather than regenerating them; no simulation random numbers are used.
// The whole set is about a quarter of a second of work, so it is built a slice at a time within
// a per-frame budget (`CloudNoise.build`), never in one frame.

import { convectionField } from '@bendyline/molen-schema';

function hash(x: number, y: number, z: number, seed: number): number {
  let h = Math.imul(x ^ seed, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
const wrap = (i: number, period: number): number => ((i % period) + period) % period;
const remap = (v: number, a: number, b: number): number =>
  Math.max(0, Math.min(1, (v - a) / (b - a)));

/** Random values on a `px` by `py` by `pz` lattice that wraps on every axis. */
interface Lattice {
  values: Float32Array;
  px: number;
  py: number;
  pz: number;
}

function lattice(px: number, py: number, pz: number, seed: number): Lattice {
  const values = new Float32Array(px * py * pz);
  for (let z = 0; z < pz; z++)
    for (let y = 0; y < py; y++)
      for (let x = 0; x < px; x++) values[(z * py + y) * px + x] = hash(x, y, z, seed);
  return { values, px, py, pz };
}

function bilinear(
  v: Float32Array,
  plane: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  fx: number,
  fy: number,
): number {
  const a = v[plane + y0 + x0] as number,
    b = v[plane + y0 + x1] as number,
    c = v[plane + y1 + x0] as number,
    d = v[plane + y1 + x1] as number;
  const top = a + (b - a) * fx;
  return top + (c + (d - c) * fx - top) * fy;
}

/** Value noise in 0–1 at (x, y, z) lattice units; z is ignored on a flat lattice. */
function value(l: Lattice, x: number, y: number, z: number): number {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = fade(x - ix),
    fy = fade(y - iy);
  const x0 = wrap(ix, l.px),
    x1 = wrap(ix + 1, l.px),
    y0 = wrap(iy, l.py) * l.px,
    y1 = wrap(iy + 1, l.py) * l.px;
  if (l.pz === 1) return bilinear(l.values, 0, x0, x1, y0, y1, fx, fy);
  const iz = Math.floor(z);
  const area = l.px * l.py;
  const near = bilinear(l.values, wrap(iz, l.pz) * area, x0, x1, y0, y1, fx, fy);
  const far = bilinear(l.values, wrap(iz + 1, l.pz) * area, x0, x1, y0, y1, fx, fy);
  return near + (far - near) * fade(z - iz);
}

/** fBm of value noise, octave `o` on a lattice `2^o` times finer, normalized to 0–1. */
function octaves(base: number, count: number, seed: number, flat: boolean): Lattice[] {
  return Array.from({ length: count }, (_, o) => {
    const p = base * 2 ** o;
    return lattice(p, p, flat ? 1 : p, seed + o * 17);
  });
}

function fbm(layers: readonly Lattice[], u: number, v: number, w: number): number {
  let sum = 0,
    total = 0,
    amplitude = 1;
  for (const l of layers) {
    sum += value(l, u * l.px, v * l.py, w * l.pz) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
  }
  return sum / total;
}

/** Jittered feature points, one per cell of a wrapping `cells`-per-axis grid. */
interface Cells {
  points: Float32Array;
  cells: number;
  flat: boolean;
  /** Candidate points around the current cell (27, or 9 when flat), in cell units. */
  near: Float32Array;
  count: number;
  key: number;
}

function cells(count: number, seed: number, flat: boolean): Cells {
  const depth = flat ? 1 : count;
  const points = new Float32Array(count * count * depth * 3);
  for (let z = 0; z < depth; z++)
    for (let y = 0; y < count; y++)
      for (let x = 0; x < count; x++) {
        const i = ((z * count + y) * count + x) * 3;
        points[i] = x + hash(x, y, z, seed);
        points[i + 1] = y + hash(x, y, z, seed + 1);
        points[i + 2] = flat ? 0 : z + hash(x, y, z, seed + 2);
      }
  return { points, cells: count, flat, near: new Float32Array(27 * 3), count: 0, key: -1 };
}

/**
 * Inverted Worley distance at (u, v, w) in 0–1 texture units: 1 on a feature point, 0 a cell
 * away. Candidates are cached per cell, and fields are visited in texel order, so each cell's
 * 27 neighbours are gathered once per row rather than per texel.
 */
function worley(c: Cells, u: number, v: number, w: number): number {
  const n = c.cells;
  const px = u * n,
    py = v * n,
    pz = c.flat ? 0 : w * n;
  const cx = Math.floor(px),
    cy = Math.floor(py),
    cz = c.flat ? 0 : Math.floor(pz);
  const key = (cz * n + cy) * n + cx;
  if (key !== c.key) {
    c.key = key;
    let k = 0;
    const zr = c.flat ? 0 : 1;
    for (let dz = -zr; dz <= zr; dz++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx,
            ny = cy + dy,
            nz = cz + dz;
          const wx = wrap(nx, n),
            wy = wrap(ny, n),
            wz = c.flat ? 0 : wrap(nz, n);
          const i = ((wz * n + wy) * n + wx) * 3;
          c.near[k++] = (c.points[i] as number) + (nx - wx);
          c.near[k++] = (c.points[i + 1] as number) + (ny - wy);
          c.near[k++] = (c.points[i + 2] as number) + (nz - wz);
        }
    c.count = k;
  }
  let best = 9;
  const near = c.near;
  for (let k = 0; k < c.count; k += 3) {
    const ox = (near[k] as number) - px,
      oy = (near[k + 1] as number) - py,
      oz = (near[k + 2] as number) - pz;
    const d = ox * ox + oy * oy + oz * oz;
    if (d < best) best = d;
  }
  return 1 - Math.min(1, Math.sqrt(best));
}

/** Feature points with a sphere about each, for `puffs`: the same jittered grid as `Cells`. */
interface Puffs {
  cells: Cells;
  /** Radius of each point's sphere, cells: 0.8–1.25, so that neighbours always overlap. */
  radii: Float32Array;
  /** Candidate spheres around the current cell, x, y, z (cell units) and radius. */
  near: Float32Array;
  key: number;
}

function puffCells(count: number, seed: number): Puffs {
  const c = cells(count, seed, false);
  const radii = new Float32Array(count ** 3);
  for (let i = 0; i < radii.length; i++) radii[i] = 0.8 + 0.45 * hash(i, 0, 0, seed + 3);
  return { cells: c, radii, near: new Float32Array(27 * 4), key: -1 };
}

/**
 * Rounded puffs at (u, v, w) in 0–1 texture units: the union of spheres around the feature points,
 * as the height of the highest sphere cap over the point, smoothly joined to the next highest so
 * the creases between them are rounded (0–1). Used as a displacement, it raises round bulges with
 * creases between them, as cumulus billows are. Candidates are cached per cell, as in `worley`.
 */
function puffs(p: Puffs, u: number, v: number, w: number): number {
  const c = p.cells;
  const n = c.cells;
  const px = u * n,
    py = v * n,
    pz = w * n;
  const cx = Math.floor(px),
    cy = Math.floor(py),
    cz = Math.floor(pz);
  const key = (cz * n + cy) * n + cx;
  const near = p.near;
  if (key !== p.key) {
    p.key = key;
    let k = 0;
    for (let dz = -1; dz <= 1; dz++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx,
            ny = cy + dy,
            nz = cz + dz;
          const wx = wrap(nx, n),
            wy = wrap(ny, n),
            wz = wrap(nz, n);
          const cell = (wz * n + wy) * n + wx;
          near[k++] = (c.points[cell * 3] as number) + (nx - wx);
          near[k++] = (c.points[cell * 3 + 1] as number) + (ny - wy);
          near[k++] = (c.points[cell * 3 + 2] as number) + (nz - wz);
          near[k++] = p.radii[cell] as number;
        }
  }
  let best = 0;
  let second = 0;
  for (let k = 0; k < 27 * 4; k += 4) {
    const ox = (near[k] as number) - px,
      oy = (near[k + 1] as number) - py,
      oz = (near[k + 2] as number) - pz,
      r = near[k + 3] as number;
    const square = r * r - (ox * ox + oy * oy + oz * oz);
    if (square <= second * second) continue;
    const cap = Math.sqrt(square);
    if (cap > best) {
      second = best;
      best = cap;
    } else second = cap;
  }
  // Polynomial smooth maximum of the two highest caps: a crease rounded over a fifth of a cell.
  const k = 0.2;
  const h = Math.max(k - (best - second), 0) / k;
  return Math.min(1, (best + (h * h * k) / 4) / 1.25);
}

/** Texels per side of the 3D shape noise. */
export const CLOUD_SHAPE_SIZE = 64;
/** Texels per side of the 3D erosion noise. */
export const CLOUD_DETAIL_SIZE = 32;
/** Texels per side of the 2D weather map. */
export const CLOUD_WEATHER_SIZE = 256;
/** Texels per side of the cirrus streak texture. */
export const CIRRUS_SIZE = 256;

/**
 * Cloud body noise, two channels. R: value-noise fBm eroded by inverted Worley cells, the
 * "Perlin-Worley" shape the v1 deck carves its billows from. G: rounded puffs at three scales,
 * each scale's caps sitting on the larger ones (see `puffs`), that the v2 volume displaces its
 * surface by: a cauliflower of round bulges with creases between them.
 */
function* shapeNoise(out: Uint8Array): Generator<void> {
  const n = CLOUD_SHAPE_SIZE;
  const base = octaves(4, 3, 11, false);
  const w = [cells(4, 23, false), cells(8, 29, false), cells(16, 31, false)] as const;
  const p = [puffCells(3, 163), puffCells(6, 167), puffCells(12, 173)] as const;
  for (let z = 0; z < n; z++) {
    const sw = (z + 0.5) / n;
    for (let y = 0; y < n; y++) {
      const sv = (y + 0.5) / n;
      for (let x = 0; x < n; x++) {
        const su = (x + 0.5) / n;
        const cellular =
          worley(w[0], su, sv, sw) * 0.625 +
          worley(w[1], su, sv, sw) * 0.25 +
          worley(w[2], su, sv, sw) * 0.125;
        const i = ((z * n + y) * n + x) * 2;
        out[i] = Math.round(remap(fbm(base, su, sv, sw), cellular - 1, 1) ** 1.2 * 255);
        const puff =
          puffs(p[0], su, sv, sw) * 0.58 +
          puffs(p[1], su, sv, sw) * 0.28 +
          puffs(p[2], su, sv, sw) * 0.14;
        // Overlapping spheres never leave the field low: stretch what it spans to 0–1.
        out[i + 1] = Math.round(remap(puff, 0.56, 0.9) * 255);
      }
      // A slice is several milliseconds of work: yield within it, so a frame's budget holds.
      if (y % 16 === 15) yield;
    }
  }
}

/** Finer Worley fBm, one channel, that wears wisps out of cloud edges. */
function* detailNoise(out: Uint8Array): Generator<void> {
  const n = CLOUD_DETAIL_SIZE;
  const w = [cells(4, 41, false), cells(8, 43, false), cells(16, 47, false)] as const;
  for (let z = 0; z < n; z++) {
    const sw = (z + 0.5) / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const su = (x + 0.5) / n,
          sv = (y + 0.5) / n;
        out[(z * n + y) * n + x] = Math.round(
          (worley(w[0], su, sv, sw) * 0.625 +
            worley(w[1], su, sv, sw) * 0.25 +
            worley(w[2], su, sv, sw) * 0.125) *
            255,
        );
      }
    if (z % 8 === 7) yield;
  }
}

/**
 * The 2D weather map, RGBA: R where fair-weather cumulus form (separate cells), G how tall each
 * column grows, B a tighter cellular field for stratocumulus, A broad storm cells.
 */
function* weatherMap(out: Uint8Array): Generator<void> {
  const n = CLOUD_WEATHER_SIZE;
  const cumulus = octaves(6, 5, 53, true);
  const cumulusCells = cells(12, 59, true);
  const height = octaves(4, 3, 61, true);
  const strato = cells(24, 67, true);
  const stratoBase = octaves(8, 4, 71, true);
  const storms = cells(3, 73, true);
  const stormBase = octaves(4, 4, 79, true);
  for (let y = 0; y < n; y++) {
    const v = (y + 0.5) / n;
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const i = (y * n + x) * 4;
      out[i] = Math.round(
        remap(fbm(cumulus, u, v, 0), 1 - worley(cumulusCells, u, v, 0) * 1.1, 1) * 255,
      );
      out[i + 1] = Math.round(fbm(height, u, v, 0) * 255);
      out[i + 2] = Math.round(
        (worley(strato, u, v, 0) * 0.55 + fbm(stratoBase, u, v, 0) * 0.45) * 255,
      );
      out[i + 3] = Math.round(
        remap(fbm(stormBase, u, v, 0), 1.05 - worley(storms, u, v, 0), 1) * 255,
      );
    }
    if (y % 16 === 15) yield;
  }
  // Equalize each channel, so that a fraction c of the map lies above 1 - c: `clouds.coverage`
  // is then the share of the sky the layer covers, whatever shape each field has.
  for (let channel = 0; channel < 4; channel++) equalize(out, channel, n * n);
}

/** Equalize one channel of an RGBA8 map in place (see weatherMap). */
function equalize(out: Uint8Array, channel: number, texels: number): void {
  const counts = new Float64Array(256);
  for (let i = channel; i < out.length; i += 4) {
    const v = out[i] as number;
    counts[v] = (counts[v] as number) + 1;
  }
  const level = new Uint8Array(256);
  let below = 0;
  for (let v = 0; v < 256; v++) {
    const count = counts[v] as number;
    level[v] = Math.round(((below + count / 2) / texels) * 255);
    below += count;
  }
  for (let i = channel; i < out.length; i += 4) out[i] = level[out[i] as number] as number;
}

/** Texels per side of the middle and high layers' pattern. */
export const CLOUD_SHEET_SIZE = 256;

/**
 * The pattern of the middle and high layers, RGBA, each channel equalized like the weather map:
 * R wind-combed fibres (cirrus), G small rounded cells (altocumulus, cirrocumulus), B rolls lying
 * across the wind that line the cells up, A a soft veil (altostratus, cirrostratus).
 */
function* sheetPattern(out: Uint8Array, fibres: Uint8Array): Generator<void> {
  const n = CLOUD_SHEET_SIZE;
  const cellField = cells(64, 131, true);
  const cellBreak = octaves(8, 3, 137, true);
  const rolls = [lattice(16, 2, 1, 139), lattice(32, 4, 1, 149)] as const;
  const veil = octaves(3, 4, 151, true);
  for (let y = 0; y < n; y++) {
    const v = (y + 0.5) / n;
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const i = (y * n + x) * 4;
      out[i] = fibres[y * n + x] as number;
      // Puffs: inverted Worley, broken up so cells come and go in patches.
      out[i + 1] = Math.round(
        remap(worley(cellField, u, v, 0) * 0.75 + fbm(cellBreak, u, v, 0) * 0.25, 0.1, 1) * 255,
      );
      out[i + 2] = Math.round(
        (value(rolls[0], u * 16, v * 2, 0) * 0.65 + value(rolls[1], u * 32, v * 4, 0) * 0.35) * 255,
      );
      out[i + 3] = Math.round(fbm(veil, u, v, 0) * 255);
    }
    if (y % 16 === 15) yield;
  }
  for (let channel = 0; channel < 4; channel++) equalize(out, channel, n * n);
}

/** Wispy, wind-combed cirrus, one channel: fBm stretched eight to one along +X. */
function* cirrusNoise(out: Uint8Array): Generator<void> {
  const n = CIRRUS_SIZE;
  // Per-axis periods keep the stretched lattices tileable: 4 by 32 cells is eight to one.
  const patches = [lattice(4, 4, 1, 83), lattice(8, 8, 1, 89)] as const;
  const strands = [lattice(4, 32, 1, 97), lattice(8, 64, 1, 101)] as const;
  const warp = lattice(8, 8, 1, 103);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n;
      // Bend the strands a little, as jet-stream shear does.
      const v = y / n + (value(warp, u * 8, (y / n) * 8, 0) * 2 - 1) * 0.04;
      // Broad patches decide where cirrus are; fine strands run along the stretched axis.
      const patch =
        value(patches[0], u * 4, v * 4, 0) * 0.65 + value(patches[1], u * 8, v * 8, 0) * 0.35;
      const strand =
        value(strands[0], u * 4, v * 32, 0) * 0.6 + value(strands[1], u * 8, v * 64, 0) * 0.4;
      out[y * n + x] = Math.round(remap(patch * 0.6 + strand * 0.55, 0.42, 0.95) * 255);
    }
    if (y % 32 === 31) yield;
  }
}

/**
 * The convective cell field (`convectionField` in the schema package) for `cells` cells across
 * the tile, at the weather map's resolution, RGBA floats: R the signed distance into the
 * footprints (cell widths), G how tall the column grows, B left for the stratiform field, A the
 * cell's stage. Bilinear filtering of a distance is a distance.
 */
function* cellMap(cells: number, out: Float32Array): Generator<void> {
  const n = CLOUD_WEATHER_SIZE;
  for (let y = 0; y < n; y++) {
    const v = ((y + 0.5) / n) * cells;
    for (let x = 0; x < n; x++) {
      const sample = convectionField(cells, ((x + 0.5) / n) * cells, v);
      const i = (y * n + x) * 4;
      out[i] = sample.distance;
      out[i + 1] = sample.top;
      out[i + 3] = sample.maturity;
    }
    if (y % 16 === 15) yield;
  }
}

type NoiseName = 'weather' | 'shape' | 'detail' | 'cirrus' | 'sheets' | `cells:${number}`;

/** The page's cloud noise, filled in as `build` is given time. */
export class CloudNoise {
  /** The v1 weather map: R cumulus cells, G column height, B stratocumulus, A storm cells. */
  readonly weather: Uint8Array = new Uint8Array(CLOUD_WEATHER_SIZE ** 2 * 4);
  /** RG: the v1 body noise and the v2 puffs (see shapeNoise). */
  readonly shape: Uint8Array = new Uint8Array(CLOUD_SHAPE_SIZE ** 3 * 2);
  readonly detail: Uint8Array = new Uint8Array(CLOUD_DETAIL_SIZE ** 3);
  readonly cirrus: Uint8Array = new Uint8Array(CIRRUS_SIZE ** 2);
  /** The middle and high layers' pattern (see sheetPattern); built after `cirrus`. */
  readonly sheets: Uint8Array = new Uint8Array(CLOUD_SHEET_SIZE ** 2 * 4);
  private readonly cellMaps = new Map<number, Float32Array>();
  private readonly ready = new Set<NoiseName>();
  private readonly jobs = new Map<NoiseName, Generator<void>>();

  has(name: NoiseName): boolean {
    return this.ready.has(name);
  }

  /** The convective cell map for `count` cells per tile (see cellMap), once `cells:<count>` is built. */
  cells(count: number): Float32Array | undefined {
    return this.ready.has(`cells:${count}`) ? this.cellMaps.get(count) : undefined;
  }

  private job(name: NoiseName): Generator<void> {
    if (name === 'weather') return weatherMap(this.weather);
    if (name === 'shape') return shapeNoise(this.shape);
    if (name === 'detail') return detailNoise(this.detail);
    if (name === 'cirrus') return cirrusNoise(this.cirrus);
    if (name === 'sheets') return sheetPattern(this.sheets, this.cirrus);
    const count = Number(name.slice('cells:'.length));
    const out = new Float32Array(CLOUD_WEATHER_SIZE ** 2 * 4);
    this.cellMaps.set(count, out);
    return cellMap(count, out);
  }

  /**
   * Work on `wanted`, in order, for about `budgetMs` (Infinity finishes them). Returns whether all
   * of them are ready.
   */
  build(wanted: readonly NoiseName[], budgetMs: number): boolean {
    const start = performance.now();
    for (const name of wanted) {
      if (this.ready.has(name)) continue;
      let job = this.jobs.get(name);
      if (!job) {
        job = this.job(name);
        this.jobs.set(name, job);
      }
      while (true) {
        if (job.next().done) {
          this.ready.add(name);
          this.jobs.delete(name);
          break;
        }
        if (performance.now() - start >= budgetMs) return false;
      }
    }
    return true;
  }
}

let shared: CloudNoise | undefined;

/** One set per page: the fields depend on nothing but these constants. */
export function cloudNoise(): CloudNoise {
  shared ??= new CloudNoise();
  return shared;
}

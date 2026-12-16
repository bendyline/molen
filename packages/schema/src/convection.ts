// Convective cloud cells: where cumulus and cumulonimbus stand, shared by the renderer, which
// draws them, and the flight model, which feels the air under and inside them.
//
// A tile of `cells` × `cells` jittered cells repeats every `clouds.scale / frequency` meters. Each
// cell holds a disc of its own radius with two smaller lobes beside it; the field is the signed
// distance into their union, in cell widths, positive inside. `coverage` dilates or shrinks every
// footprint alike, by a threshold chosen so that `coverage` is the share of the sky covered.
// Three long triangle waves vary the coverage a little across tens of kilometers, so the repeat
// of the tile does not read from altitude.
//
// Only + - × /, Math.sqrt, Math.imul and Math.floor: every platform computes the same bits, as the
// kernel's state hash needs.

import type { CloudType, ResolvedWeather } from './weather';

/** One point of the field. */
export interface ConvectionSample {
  /**
   * Signed distance into the nearest footprint before any threshold, in cell widths: positive
   * inside a disc. Outside, the magnitude never overstates the distance to the nearest cloud.
   */
  distance: number;
  /** How tall the column grows here, 0–1, blended smoothly between neighbouring cells. */
  top: number;
  /** The cell's stage, 0–1: 0 young and growing, 1 mature (raining, for storms). */
  maturity: number;
}

/** Convective cells across one tile of the pattern, by cloud type; 0 for layer clouds. */
export function convectionCells(type: CloudType): number {
  return type === 'cumulus' ? 12 : type === 'cumulonimbus' ? 3 : 0;
}

/**
 * The farthest a footprint reaches beyond its own cell, in cell widths: a cell's centre lies in
 * [0.2, 0.8] of it, a lobe's centre up to 0.5 beyond that and its radius up to 0.39. Points more
 * than this from a cell are never in it, so the 3 × 3 neighbourhood of a point decides it.
 */
const REACH = 0.69;
/** Outside, the nearest disc of a farther cell is at least this far (1 - REACH), cell widths. */
const FAR_DISTANCE = 1 - REACH;

function hash(x: number, y: number, salt: number): number {
  let h = Math.imul(x ^ Math.imul(salt, 0x27d4eb2d), 0x2c1b3c6d) ^ Math.imul(y, 0x297a2d39);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const wrap = (i: number, n: number): number => ((i % n) + n) % n;

/** Rotation of the second lobe's direction from the first: 130°, as a fixed cosine and sine. */
const LOBE_COS = -0.6427876;
const LOBE_SIN = 0.7660444;

/**
 * The field at cell coordinates (`x`, `y`) of a tile of `cells` cells per side (any real values:
 * the tile wraps). Cell (i, j) spans [i, i + 1) × [j, j + 1).
 */
export function convectionField(cells: number, x: number, y: number): ConvectionSample {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let best = -FAR_DISTANCE;
  let topSum = 0;
  let weightSum = 0;
  let bestTop = 0;
  let bestMaturity = 0;
  let bestDisc = -1e9;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const wx = wrap(cx, cells);
      const wy = wrap(cy, cells);
      const ox = cx + 0.2 + 0.6 * hash(wx, wy, 1);
      const oy = cy + 0.2 + 0.6 * hash(wx, wy, 2);
      const size = hash(wx, wy, 3);
      // Mostly small cells, a few large: radius 0.14 to 0.56 cell widths.
      const radius = 0.14 + 0.42 * size * size;
      const top = hash(wx, wy, 4);
      const maturity = hash(wx, wy, 5);
      // The first lobe's direction, from a hashed vector (no trigonometry).
      let ux = hash(wx, wy, 6) * 2 - 1;
      let uy = hash(wx, wy, 7) * 2 - 1;
      const length = Math.sqrt(ux * ux + uy * uy);
      if (length < 1e-3) {
        ux = 1;
        uy = 0;
      } else {
        ux /= length;
        uy /= length;
      }
      let cell = -1e9;
      for (let lobe = 0; lobe < 3; lobe++) {
        let px = ox;
        let py = oy;
        let r = radius;
        if (lobe > 0) {
          const vx = lobe === 1 ? ux : ux * LOBE_COS - uy * LOBE_SIN;
          const vy = lobe === 1 ? uy : ux * LOBE_SIN + uy * LOBE_COS;
          const along = radius * (0.6 + 0.3 * hash(wx, wy, 7 + lobe * 2));
          px += vx * along;
          py += vy * along;
          r = radius * (0.45 + 0.25 * hash(wx, wy, 8 + lobe * 2));
        }
        const ex = x - px;
        const ey = y - py;
        const d = r - Math.sqrt(ex * ex + ey * ey);
        if (d > cell) cell = d;
      }
      if (cell > best) best = cell;
      if (cell > bestDisc) {
        bestDisc = cell;
        bestTop = top;
        bestMaturity = maturity;
      }
      // Tops blend across a quarter cell around each footprint, so merged cells have no cliffs.
      const w = cell + 0.25;
      if (w > 0) {
        topSum += w * w * top;
        weightSum += w * w;
      }
    }
  return {
    distance: best,
    top: weightSum > 0 ? topSum / weightSum : bestTop,
    maturity: bestMaturity,
  };
}

/** Sorted field distances over a tile, per cell count: the coverage threshold's sample. */
const samples = new Map<number, Float64Array>();
/** Samples along each axis of a tile: at least 8 per cell width. */
const SAMPLES = 96;

function distances(cells: number): Float64Array {
  let sorted = samples.get(cells);
  if (sorted === undefined) {
    const n = Math.max(SAMPLES, cells * 8);
    const step = cells / n;
    sorted = new Float64Array(n * n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++)
        sorted[j * n + i] = convectionField(cells, (i + 0.5) * step, (j + 0.5) * step).distance;
    sorted.sort();
    samples.set(cells, sorted);
  }
  return sorted;
}

/**
 * The field distance above which a point is cloud, for `coverage` (0–1) to be the share of the
 * tile covered. Coverage 0 lies above every distance, 1 below every one.
 */
export function convectionThreshold(cells: number, coverage: number): number {
  if (!(cells > 0)) throw new RangeError('A convective field needs at least one cell');
  const sorted = distances(cells);
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage;
  if (c <= 0) return 1;
  if (c >= 1) return -1;
  // The (1 - c) quantile, interpolated between the samples either side.
  const at = (1 - c) * (sorted.length - 1);
  const i = Math.floor(at);
  const lo = sorted[i] as number;
  const hi = sorted[Math.min(i + 1, sorted.length - 1)] as number;
  return lo + (hi - lo) * (at - i);
}

/**
 * How the threshold moves per unit of coverage around `coverage`: what a local change of
 * coverage does to the footprints.
 */
export function convectionThresholdSlope(cells: number, coverage: number): number {
  const lo = Math.max(0.02, coverage - 0.05);
  const hi = Math.min(0.98, coverage + 0.05);
  if (hi <= lo) return 0;
  return (convectionThreshold(cells, hi) - convectionThreshold(cells, lo)) / (hi - lo);
}

/** Periods (meters) and directions of the three waves that vary coverage across a region. */
export const CONVECTION_WAVES: readonly (readonly [number, number, number])[] = [
  [37_000, 0.8, 0.6],
  [53_000, -0.28, 0.96],
  [71_000, 0.96, -0.28],
];
/** How far the waves move coverage either way, at most. */
export const CONVECTION_MODULATION = 0.12;

/** Triangle wave of period 1: 0 at integers, 1 halfway. */
const triangle = (t: number): number => {
  const f = t - Math.floor(t);
  return f < 0.5 ? f * 2 : 2 - f * 2;
};

/**
 * The slow variation of coverage at pattern position (`x`, `z`) meters (the world position less
 * the wind's drift, plus the seed's offset), -1 to 1, mean 0.
 */
export function convectionModulation(x: number, z: number): number {
  let sum = 0;
  for (const [period, dx, dz] of CONVECTION_WAVES) sum += triangle((x * dx + z * dz) / period);
  return (sum - 1.5) / 1.5;
}

function seedHash(seed: number, salt: number): number {
  let h = Math.imul(seed ^ salt, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/**
 * The pattern position the weather's clouds are drawn at for world X/Z at `seconds`: the seed's
 * offset, less the mean wind's drift. The renderer's cloud textures use the same offsets.
 *
 * `drift` is how far the wind has carried the pattern by then, meters along world X and Z. Its
 * default, the mean wind times `seconds`, holds while the wind does. A renderer whose weather's
 * wind changes carries the pattern on from where it was (the client's `CloudDrift`) and passes
 * that instead: the default would move every cloud by the change of wind times all the time
 * elapsed, at once.
 */
export function cloudPatternOffset(
  weather: ResolvedWeather,
  seconds: number,
  drift?: readonly [number, number],
): [number, number] {
  const wind = weather.atmosphere.windVelocity;
  return [
    seedHash(weather.seed, 1) * 1e5 - (drift ? drift[0] : wind[0] * seconds),
    seedHash(weather.seed, 3) * 1e5 - (drift ? drift[1] : wind[2] * seconds),
  ];
}

/** A convective column at one place. */
export interface ConvectionColumn {
  /** Meters inside the footprint at the cloud base; negative outside, the distance to it. */
  inside: number;
  /** Cloud base, absolute world Y in meters. */
  base: number;
  /** Top of this column, absolute world Y in meters. */
  top: number;
  /** The cell's stage, 0 young to 1 mature. */
  maturity: number;
  /** Width of one cell, meters. */
  cell: number;
}

/** One convective cell's main disc, in world meters. */
export interface ConvectionCell {
  /** Centre, absolute world X and Z at the given time. */
  x: number;
  z: number;
  /** Radius of the cell's main disc before coverage dilates or shrinks it, meters. */
  radius: number;
  /** How tall it grows, 0–1, and its stage, 0 young to 1 mature. */
  top: number;
  maturity: number;
}

/**
 * The convective cells whose centres lie within `range` meters of world X/Z at `seconds`, for
 * effects that stand under clouds (rain shafts, virga). Empty when the main layer is not
 * convective. `drift` as `cloudPatternOffset`'s.
 */
export function convectionCellsNear(
  weather: ResolvedWeather,
  x: number,
  z: number,
  seconds: number,
  range: number,
  drift?: readonly [number, number],
): ConvectionCell[] {
  const cells = convectionCells(weather.clouds.type);
  if (cells === 0) return [];
  const tile = weather.clouds.scale;
  const cell = tile / cells;
  const [ox, oz] = cloudPatternOffset(weather, seconds, drift);
  const cx = Math.floor(((x + ox) / tile) * cells);
  const cz = Math.floor(((z + oz) / tile) * cells);
  const reach = Math.ceil(range / cell) + 1;
  const out: ConvectionCell[] = [];
  for (let j = cz - reach; j <= cz + reach; j++)
    for (let i = cx - reach; i <= cx + reach; i++) {
      const wi = wrap(i, cells);
      const wj = wrap(j, cells);
      const px = ((i + 0.2 + 0.6 * hash(wi, wj, 1)) / cells) * tile - ox;
      const pz = ((j + 0.2 + 0.6 * hash(wi, wj, 2)) / cells) * tile - oz;
      const dx = px - x;
      const dz = pz - z;
      if (dx * dx + dz * dz > range * range) continue;
      const size = hash(wi, wj, 3);
      out.push({
        x: px,
        z: pz,
        radius: (0.14 + 0.42 * size * size) * cell,
        top: hash(wi, wj, 4),
        maturity: hash(wi, wj, 5),
      });
    }
  return out;
}

/** Shortest column of a convective type, as a share of the layer's thickness. */
export function convectionTopMin(type: CloudType): number {
  return type === 'cumulonimbus' ? 0.6 : 0.45;
}

/**
 * The convective cloud column over world X/Z (meters, absolute) at `seconds` of weather time, or
 * undefined when the main layer is not convective or has no cover. The renderer draws its
 * cumulus and cumulonimbus from the same footprints and tops. `drift` as `cloudPatternOffset`'s.
 */
export function convectionAt(
  weather: ResolvedWeather,
  x: number,
  z: number,
  seconds: number,
  drift?: readonly [number, number],
): ConvectionColumn | undefined {
  const { clouds } = weather;
  const cells = convectionCells(clouds.type);
  if (cells === 0 || !(clouds.coverage > 0) || !(clouds.density > 0)) return undefined;
  const tile = clouds.scale;
  const cell = tile / cells;
  const [ox, oz] = cloudPatternOffset(weather, seconds, drift);
  const px = x + ox;
  const pz = z + oz;
  const sample = convectionField(cells, (px / tile) * cells, (pz / tile) * cells);
  const threshold =
    convectionThreshold(cells, clouds.coverage) +
    convectionThresholdSlope(cells, clouds.coverage) *
      CONVECTION_MODULATION *
      convectionModulation(px, pz);
  const topMin = convectionTopMin(clouds.type);
  return {
    inside: (sample.distance - threshold) * cell,
    base: clouds.baseAltitude,
    top: clouds.baseAltitude + clouds.thickness * (topMin + (1 - topMin) * sample.top),
    maturity: sample.maturity,
    cell,
  };
}

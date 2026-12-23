// The noise primitives of noise.ts over a whole field of coordinates at once. Bakes spend most of
// their time here: neighboring pixels share lattice points, so each point's hash (and gradient
// direction) is worked out once per field instead of once per pixel, corner and octave.

import { hashUnit } from './noise';

const TURN = Math.PI * 2;

/** Coordinates of a field: `x[i * step]`, with step 0 when one value covers the whole field. */
export interface FieldCoordinates {
  x: Float64Array;
  y: Float64Array;
  step: 0 | 1;
  length: number;
  /**
   * How far the coordinates travel over one repeat of the texture, when they do so evenly. A
   * noise that crosses a whole number of cells in that distance wraps, so its texture has no seam
   * where it repeats.
   */
  repeat?: number | undefined;
}

/** Number of lattice cells per repeat, or 0 when the noise cannot wrap. */
function wrapCells(coordinates: FieldCoordinates, scale: number): number {
  const cells = Math.abs((coordinates.repeat ?? 0) * scale);
  return Number.isInteger(cells) ? cells : 0;
}

function wrap(i: number, cells: number): number {
  return cells === 0 ? i : i - Math.floor(i / cells) * cells;
}

interface Lattice {
  x0: number;
  y0: number;
  width: number;
}

/**
 * The lattice points a field touches, `border` points beyond the cells its coordinates fall in,
 * or undefined when they outnumber the pixels (a table would then cost more than it saves).
 */
function latticeOf(
  { x, y, step, length }: FieldCoordinates,
  scale: number,
  border: number,
): (Lattice & { height: number }) | undefined {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  const samples = step === 0 ? 1 : length;
  for (let i = 0; i < samples; i++) {
    const px = x[i] as number;
    const py = y[i] as number;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const x0 = Math.floor(minX * scale) - border;
  const y0 = Math.floor(minY * scale) - border;
  // One more than the last cell: every cell reads its far corner too.
  const width = Math.floor(maxX * scale) + 2 + border - x0;
  const height = Math.floor(maxY * scale) + 2 + border - y0;
  return width * height <= Math.max(4096, length * 2) ? { x0, y0, width, height } : undefined;
}

/** Adds `amplitude` times one octave of value noise to `sum`. */
function addValue(
  sum: Float64Array,
  coordinates: FieldCoordinates,
  scale: number,
  frequency: number,
  seed: number,
  amplitude: number,
): void {
  const { x, y, step, length } = coordinates;
  const cells = wrapCells(coordinates, scale * frequency);
  const lattice = latticeOf(coordinates, scale * frequency, 1);
  const unit = (ix: number, iy: number): number => hashUnit(wrap(ix, cells), wrap(iy, cells), seed);
  let table: Float64Array | undefined;
  if (lattice !== undefined) {
    table = new Float64Array(lattice.width * lattice.height);
    for (let row = 0, at = 0; row < lattice.height; row++)
      for (let column = 0; column < lattice.width; column++)
        table[at++] = unit(lattice.x0 + column, lattice.y0 + row);
  }
  for (let i = 0; i < length; i++) {
    const px = (x[i * step] as number) * scale * frequency;
    const py = (y[i * step] as number) * scale * frequency;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const dx = px - ix;
    const dy = py - iy;
    const u = dx * dx * (3 - 2 * dx);
    const v = dy * dy * (3 - 2 * dy);
    let v00: number;
    let v10: number;
    let v01: number;
    let v11: number;
    if (table !== undefined) {
      const { x0, y0, width } = lattice as Lattice;
      const at = (iy - y0) * width + ix - x0;
      v00 = table[at] as number;
      v10 = table[at + 1] as number;
      v01 = table[at + width] as number;
      v11 = table[at + width + 1] as number;
    } else {
      v00 = unit(ix, iy);
      v10 = unit(ix + 1, iy);
      v01 = unit(ix, iy + 1);
      v11 = unit(ix + 1, iy + 1);
    }
    const near = v00 + (v10 - v00) * u;
    const far = v01 + (v11 - v01) * u;
    sum[i] = (sum[i] as number) + amplitude * (near + (far - near) * v);
  }
}

/** Adds `amplitude` times one octave of gradient noise to `sum`. */
function addGradient(
  sum: Float64Array,
  coordinates: FieldCoordinates,
  scale: number,
  frequency: number,
  seed: number,
  amplitude: number,
): void {
  const { x, y, step, length } = coordinates;
  const cells = wrapCells(coordinates, scale * frequency);
  const lattice = latticeOf(coordinates, scale * frequency, 1);
  const angle = (ix: number, iy: number): number =>
    hashUnit(wrap(ix, cells), wrap(iy, cells), seed) * TURN;
  // Direction of each lattice point as cos, sin pairs.
  let table: Float64Array | undefined;
  if (lattice !== undefined) {
    table = new Float64Array(lattice.width * lattice.height * 2);
    for (let row = 0, at = 0; row < lattice.height; row++)
      for (let column = 0; column < lattice.width; column++) {
        const a = angle(lattice.x0 + column, lattice.y0 + row);
        table[at++] = Math.cos(a);
        table[at++] = Math.sin(a);
      }
  }
  const slope = (ix: number, iy: number, dx: number, dy: number): number => {
    const a = angle(ix, iy);
    return Math.cos(a) * dx + Math.sin(a) * dy;
  };
  for (let i = 0; i < length; i++) {
    const px = (x[i * step] as number) * scale * frequency;
    const py = (y[i * step] as number) * scale * frequency;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const dx = px - ix;
    const dy = py - iy;
    const u = dx * dx * (3 - 2 * dx);
    const v = dy * dy * (3 - 2 * dy);
    let g00: number;
    let g10: number;
    let g01: number;
    let g11: number;
    if (table !== undefined) {
      const { x0, y0, width } = lattice as Lattice;
      const at = ((iy - y0) * width + ix - x0) * 2;
      const below = at + width * 2;
      g00 = (table[at] as number) * dx + (table[at + 1] as number) * dy;
      g10 = (table[at + 2] as number) * (dx - 1) + (table[at + 3] as number) * dy;
      g01 = (table[below] as number) * dx + (table[below + 1] as number) * (dy - 1);
      g11 = (table[below + 2] as number) * (dx - 1) + (table[below + 3] as number) * (dy - 1);
    } else {
      g00 = slope(ix, iy, dx, dy);
      g10 = slope(ix + 1, iy, dx - 1, dy);
      g01 = slope(ix, iy + 1, dx, dy - 1);
      g11 = slope(ix + 1, iy + 1, dx - 1, dy - 1);
    }
    const near = g00 + (g10 - g00) * u;
    const far = g01 + (g11 - g01) * u;
    const n = near + (far - near) * v;
    sum[i] = (sum[i] as number) + amplitude * (n * 0.5 + 0.5);
  }
}

/** `fbm` of noise.ts over a field, clamped to [0,1]. */
export function fillFbm(
  out: Float64Array,
  coordinates: FieldCoordinates,
  params: {
    kind: 'simplex' | 'value';
    octaves: number;
    lacunarity: number;
    gain: number;
    scale: number;
  },
  seed: number,
): void {
  const add = params.kind === 'value' ? addValue : addGradient;
  const { length } = coordinates;
  out.fill(0, 0, length);
  let amplitude = 1;
  let frequency = 1;
  let norm = 0;
  for (let octave = 0; octave < params.octaves; octave++) {
    add(out, coordinates, params.scale, frequency, seed + octave * 1013, amplitude);
    norm += amplitude;
    amplitude *= params.gain;
    frequency *= params.lacunarity;
  }
  for (let i = 0; i < length; i++) {
    const n = norm > 0 ? (out[i] as number) / norm : 0;
    out[i] = n < 0 ? 0 : n > 1 ? 1 : n;
  }
}

/** `worley` of noise.ts over a field. */
export function fillWorley(
  out: Float64Array,
  coordinates: FieldCoordinates,
  params: { scale: number; jitter: number; output: 'f1' | 'f2' | 'f2-f1' },
  seed: number,
): void {
  const { x, y, step, length } = coordinates;
  const { scale, jitter, output } = params;
  const cells = wrapCells(coordinates, scale);
  const lattice = latticeOf(coordinates, scale, 1);
  const offset = (cx: number, cy: number, axis: number): number =>
    jitter * hashUnit(wrap(cx, cells), wrap(cy, cells), seed + axis);
  // Each cell's feature point: x and y in lattice units.
  let table: Float64Array | undefined;
  if (lattice !== undefined) {
    table = new Float64Array(lattice.width * lattice.height * 2);
    for (let row = 0, at = 0; row < lattice.height; row++)
      for (let column = 0; column < lattice.width; column++) {
        const cx = lattice.x0 + column;
        const cy = lattice.y0 + row;
        table[at++] = cx + offset(cx, cy, 0);
        table[at++] = cy + offset(cx, cy, 7919);
      }
  }
  for (let i = 0; i < length; i++) {
    const px = (x[i * step] as number) * scale;
    const py = (y[i * step] as number) * scale;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    // Squared distances: the order is the same, and only the nearest two need their root.
    let f1 = Number.POSITIVE_INFINITY;
    let f2 = Number.POSITIVE_INFINITY;
    for (let oy = -1; oy <= 1; oy++) {
      let at = 0;
      if (table !== undefined) {
        const { x0, y0, width } = lattice as Lattice;
        at = ((iy + oy - y0) * width + ix - 1 - x0) * 2;
      }
      for (let ox = -1; ox <= 1; ox++) {
        let fx: number;
        let fy: number;
        if (table !== undefined) {
          fx = table[at++] as number;
          fy = table[at++] as number;
        } else {
          fx = ix + ox + offset(ix + ox, iy + oy, 0);
          fy = iy + oy + offset(ix + ox, iy + oy, 7919);
        }
        const dx = fx - px;
        const dy = fy - py;
        const d = dx * dx + dy * dy;
        if (d < f1) {
          f2 = f1;
          f1 = d;
        } else if (d < f2) {
          f2 = d;
        }
      }
    }
    const v =
      output === 'f1'
        ? Math.sqrt(f1)
        : output === 'f2'
          ? Math.sqrt(f2)
          : Math.sqrt(f2) - Math.sqrt(f1);
    out[i] = Math.min(1, v);
  }
}

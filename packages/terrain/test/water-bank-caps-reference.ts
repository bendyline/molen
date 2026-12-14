/**
 * Road grading's caps beside filled water bodies as `correctReferenceGround` computed them before
 * 2026-12-13: every body rasterized and distance-transformed over the whole lattice. Kept as the
 * reference `terrainWaterBankCaps` (which reads each body only in its own window) must match value
 * for value; copied from water-stages.ts at that date.
 */

export interface ReferenceLattice {
  x0: number;
  z0: number;
  step: number;
  zStep?: number;
  cols: number;
  rows: number;
}

export interface ReferencePolygon {
  rings: Float64Array[];
  bounds: [number, number, number, number];
}

export interface ReferenceBody {
  stage: { level: number; sea: boolean; bank?: number };
  polygons: readonly ReferencePolygon[];
}

const INSIDE = 1;
const BANK_SLOPE = 0.5;

/** The lattice `correctReferenceGround` laid over a box. */
export function referenceLatticeOver(
  bounds: readonly number[],
  step: number,
  pad: number,
): ReferenceLattice {
  const x0 = (Math.floor((bounds[0] as number) / step) - pad) * step;
  const z0 = (Math.floor((bounds[1] as number) / step) - pad) * step;
  return {
    x0,
    z0,
    step,
    cols: Math.ceil(((bounds[2] as number) - x0) / step) + pad + 1,
    rows: Math.ceil(((bounds[3] as number) - z0) / step) + pad + 1,
  };
}

/** The caps at every point of the lattice, row by row (Infinity: uncapped). */
export function referenceBankCaps(
  lattice: ReferenceLattice,
  near: readonly ReferenceBody[],
  spill: number,
  rise: number,
): Float32Array {
  const { cols, rows, step } = lattice;
  const reach = spill + rise;
  const caps = new Float32Array(cols * rows).fill(Infinity);
  for (const { stage, polygons } of near) {
    const inside = new Uint8Array(cols * rows);
    rasterize(lattice, polygons, inside, INSIDE);
    const distance = distanceFrom(inside, cols, rows, step, step);
    for (let i = 0; i < caps.length; i++) {
      const d = distance[i] as number;
      const cap =
        d === 0
          ? stage.level
          : d <= reach + step && stage.bank !== undefined
            ? bankHeight(stage.bank, d - step, spill, rise)
            : Infinity;
      if (cap < (caps[i] as number)) caps[i] = cap;
    }
  }
  return caps;
}

function rowCrossings(polygon: ReferencePolygon, z: number, out: number[]): number[] {
  out.length = 0;
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const az = ring[j * 2 + 1] as number,
        bz = ring[i * 2 + 1] as number;
      if (az > z === bz > z) continue;
      const ax = ring[j * 2] as number,
        bx = ring[i * 2] as number;
      out.push(ax + ((z - az) * (bx - ax)) / (bz - az));
    }
  }
  return out.sort((a, b) => a - b);
}

function rasterize(
  lattice: ReferenceLattice,
  polygons: readonly ReferencePolygon[],
  cells: Uint8Array,
  mark: number,
): void {
  const { x0, z0, step, cols, rows } = lattice;
  const zStep = lattice.zStep ?? step;
  const crossings: number[] = [];
  for (const polygon of polygons) {
    const [minX, minZ, maxX, maxZ] = polygon.bounds;
    if (maxX < x0 || maxZ < z0 || minX > x0 + cols * step || minZ > z0 + rows * zStep) continue;
    const r0 = Math.max(0, Math.ceil((minZ - z0) / zStep));
    const r1 = Math.min(rows - 1, Math.floor((maxZ - z0) / zStep));
    for (let r = r0; r <= r1; r++) {
      rowCrossings(polygon, z0 + r * zStep, crossings);
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        const c0 = Math.max(0, Math.ceil(((crossings[k] as number) - x0) / step));
        const c1 = Math.min(cols - 1, Math.floor(((crossings[k + 1] as number) - x0) / step));
        for (let c = c0; c <= c1; c++) cells[r * cols + c] = mark;
      }
    }
  }
}

function distanceFrom(
  inside: Uint8Array,
  cols: number,
  rows: number,
  xStep: number,
  zStep: number,
): Float32Array {
  const distance = new Float32Array(cols * rows);
  for (let i = 0; i < distance.length; i++) distance[i] = inside[i] === INSIDE ? 0 : Infinity;
  const diagonal = Math.hypot(xStep, zStep);
  const relax = (i: number, j: number, step: number): void => {
    const via = (distance[j] as number) + step;
    if (via < (distance[i] as number)) distance[i] = via;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c > 0) relax(i, i - 1, xStep);
      if (r > 0) {
        relax(i, i - cols, zStep);
        if (c > 0) relax(i, i - cols - 1, diagonal);
        if (c < cols - 1) relax(i, i - cols + 1, diagonal);
      }
    }
  for (let r = rows - 1; r >= 0; r--)
    for (let c = cols - 1; c >= 0; c--) {
      const i = r * cols + c;
      if (c < cols - 1) relax(i, i + 1, xStep);
      if (r < rows - 1) {
        relax(i, i + cols, zStep);
        if (c < cols - 1) relax(i, i + cols + 1, diagonal);
        if (c > 0) relax(i, i + cols - 1, diagonal);
      }
    }
  return distance;
}

function bankHeight(bank: number, out: number, spill: number, rise: number): number {
  const past = Math.max(0, out) - spill;
  if (past <= 0) return bank;
  if (past >= rise) return Infinity;
  return bank + (BANK_SLOPE * past) / (1 - past / rise);
}

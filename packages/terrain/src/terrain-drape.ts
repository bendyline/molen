/** Clip ground overlays to the rendered terrain grid, including its cell diagonals.
 * Boundary-only draping spans valleys; independently sampled meshes can intersect each other. */
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { terrainCellSplitNwSe } from './rendered-ground';
import type { TerrainSemanticPoint } from './semantic-types';

/**
 * One draped triangle: its corners are at offsets `a`, `b` and `c` of `vertices`, six numbers
 * each (x, y, z, nx, ny, nz, tile-local). The array is the draper's scratch, valid only during
 * the call.
 */
export type TerrainDrapeEmit = (vertices: Float64Array, a: number, b: number, c: number) => void;

/** How a clip plane measures a point's signed distance (see `clipFlat`). */
const ABOVE = 0; // p[axis] - k
const BELOW = 1; // k - p[axis]
const DIAGONAL = 2; // s * (p[0] - x - (p[1] - z))
const ANTIDIAGONAL = 3; // s * (k - p[0] - p[1]), k = x + z + 1

/**
 * `clip` over flat x, z pairs: `count` points of `source` into `target`, returning how many
 * there are. Each plane's distance is the same arithmetic, in the same order, as the closures the
 * draper used to pass `clip`, and each cut is the same expression, so every point is the one
 * `clip` made; but nothing is allocated. `target` must hold `4 * count` numbers: each point
 * yields at most two, itself and a cut (`roomFor`).
 */
function clipFlat(
  source: Float64Array,
  count: number,
  target: Float64Array,
  plane: number,
  axis: 0 | 1,
  k: number,
  s: number,
  x: number,
  z: number,
): number {
  let out = 0;
  for (let i = 0; i < count; i++) {
    const j = i + 1 === count ? 0 : i + 1;
    const a0 = source[i * 2] as number,
      a1 = source[i * 2 + 1] as number;
    const b0 = source[j * 2] as number,
      b1 = source[j * 2 + 1] as number;
    let da: number, db: number;
    if (plane === ABOVE) {
      da = (axis === 0 ? a0 : a1) - k;
      db = (axis === 0 ? b0 : b1) - k;
    } else if (plane === BELOW) {
      da = k - (axis === 0 ? a0 : a1);
      db = k - (axis === 0 ? b0 : b1);
    } else if (plane === DIAGONAL) {
      da = s * (a0 - x - (a1 - z));
      db = s * (b0 - x - (b1 - z));
    } else {
      da = s * (k - a0 - a1);
      db = s * (k - b0 - b1);
    }
    if (da >= 0) {
      target[out++] = a0;
      target[out++] = a1;
    }
    if (da >= 0 !== db >= 0) {
      // As in `clip`: cut from the edge's lower endpoint whichever way the polygon walks it.
      const forward = a0 < b0 || (a0 === b0 && a1 <= b1);
      const p0 = forward ? a0 : b0,
        p1 = forward ? a1 : b1;
      const q0 = forward ? b0 : a0,
        q1 = forward ? b1 : a1;
      const t = forward ? da / (da - db) : db / (db - da);
      target[out++] = p0 + (q0 - p0) * t;
      target[out++] = p1 + (q1 - p1) * t;
    }
  }
  return out / 2;
}

/**
 * A buffer holding a clip of `count` points (each point yields at most two, itself and a cut):
 * `buffer` itself, or a larger one to keep in its place.
 */
function roomFor(buffer: Float64Array<ArrayBuffer>, count: number): Float64Array<ArrayBuffer> {
  return buffer.length >= count * 4
    ? buffer
    : new Float64Array(Math.max(count * 4, buffer.length * 2));
}

/**
 * The draper's working arrays, reused from polygon to polygon: every row, cell and triangle of a
 * draped band used to be a fresh array of fresh points, hundreds of megabytes a busy tile.
 */
class DrapeScratch {
  a = new Float64Array(64);
  b = new Float64Array(64);
  grid = new Float64Array(64);
  row = new Float64Array(64);
  cell = new Float64Array(64);
  face = new Float64Array(64);
  /** Mapped corners, six numbers each. */
  mapped = new Float64Array(192);
}

function clip(
  points: readonly TerrainSemanticPoint[],
  distance: (point: TerrainSemanticPoint) => number,
): TerrainSemanticPoint[] {
  const result: TerrainSemanticPoint[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i] as TerrainSemanticPoint;
    const b = points[(i + 1) % points.length] as TerrainSemanticPoint;
    const da = distance(a),
      db = distance(b);
    if (da >= 0) result.push(a);
    if (da >= 0 !== db >= 0) {
      // Cut from the edge's lower endpoint whichever way this polygon walks it, so a neighbor
      // walking the shared edge the other way gets the bit-identical point. Otherwise the two
      // meshes differ in the last bit there and the gap sparkles as a dotted line.
      const forward = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]);
      const p = forward ? a : b,
        q = forward ? b : a;
      const t = forward ? da / (da - db) : db / (db - da);
      result.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return result;
}

export function clipTerrainSurfacePolygon(
  points: readonly TerrainSemanticPoint[],
  size: number,
): TerrainSemanticPoint[] {
  let result = clip(points, (p) => p[0]);
  result = clip(result, (p) => size - p[0]);
  result = clip(result, (p) => p[1]);
  return clip(result, (p) => size - p[1]);
}

const cache = new WeakMap<TerrainPyramidTileLayerContext, TerrainSurfaceDraper>();
export function terrainSurfaceDraper(
  context: TerrainPyramidTileLayerContext,
): TerrainSurfaceDraper {
  let draper = cache.get(context);
  if (!draper) {
    draper = new TerrainSurfaceDraper(context);
    cache.set(context, draper);
  }
  return draper;
}

class TerrainSurfaceDraper {
  private readonly cells: number;
  private readonly spacing: number;
  /**
   * Grid corners already sampled, six numbers each (x, y, z, nx, ny, nz) at `6 * key`, and
   * `known[key]` once they are filled: one array for the tile, where each corner was an array of
   * its own in a map, kept for the whole tile and so promoted to the old generation.
   */
  private corners: Float64Array | undefined;
  private known: Uint8Array | undefined;
  private scratch = new DrapeScratch();
  private draping = false;

  constructor(private readonly context: TerrainPyramidTileLayerContext) {
    this.cells = Math.max(1, (context.surfaceResolution ?? context.heightfield.cols) - 1);
    this.spacing = context.tileSize / this.cells;
  }

  /** Grid corner (x, z), sampled once: its offset in `corners`. */
  private vertex(x: number, z: number): number {
    const key = z * (this.cells + 1) + x;
    const count = (this.cells + 1) * (this.cells + 1);
    this.corners ??= new Float64Array(count * 6);
    this.known ??= new Uint8Array(count);
    const at = key * 6;
    if (this.known[key] === 0) {
      const localX = x * this.spacing,
        localZ = z * this.spacing;
      const wx = this.context.origin[0] + localX,
        wz = this.context.origin[1] + localZ;
      const normal = this.context.heightfield.normalAt(wx, wz);
      const corners = this.corners;
      corners[at] = localX;
      corners[at + 1] = this.context.heightfield.sampleHeight(wx, wz);
      corners[at + 2] = localZ;
      corners[at + 3] = normal[0];
      corners[at + 4] = normal[1];
      corners[at + 5] = normal[2];
      this.known[key] = 1;
    }
    return at;
  }

  /** Input is convex, tile-local X/Z. Work visits only intersected grid rows and columns. */
  polygon(points: readonly TerrainSemanticPoint[], emit: TerrainDrapeEmit): void {
    // A polygon draped from inside an emit (no caller does) gets scratch of its own.
    const scratch = this.draping ? new DrapeScratch() : this.scratch;
    this.draping = true;
    try {
      this.drape(points, emit, scratch);
    } finally {
      if (scratch === this.scratch) this.draping = false;
    }
  }

  private drape(
    points: readonly TerrainSemanticPoint[],
    emit: TerrainDrapeEmit,
    scratch: DrapeScratch,
  ): void {
    const size = this.context.tileSize;
    scratch.a = roomFor(scratch.a, points.length);
    for (let i = 0; i < points.length; i++) {
      const p = points[i] as TerrainSemanticPoint;
      scratch.a[i * 2] = p[0];
      scratch.a[i * 2 + 1] = p[1];
    }
    // clipTerrainSurfacePolygon: x >= 0, x <= size, z >= 0, z <= size.
    let count = points.length;
    scratch.b = roomFor(scratch.b, count);
    count = clipFlat(scratch.a, count, scratch.b, ABOVE, 0, 0, 1, 0, 0);
    scratch.a = roomFor(scratch.a, count);
    count = clipFlat(scratch.b, count, scratch.a, BELOW, 0, size, 1, 0, 0);
    scratch.b = roomFor(scratch.b, count);
    count = clipFlat(scratch.a, count, scratch.b, ABOVE, 1, 0, 1, 0, 0);
    scratch.a = roomFor(scratch.a, count);
    count = clipFlat(scratch.b, count, scratch.a, BELOW, 1, size, 1, 0, 0);
    if (count < 3) return;
    const spacing = this.spacing;
    const bounded = scratch.a;
    scratch.grid = roomFor(scratch.grid, count);
    const grid = scratch.grid;
    let lowZ = Number.POSITIVE_INFINITY,
      highZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < count; i++) {
      grid[i * 2] = (bounded[i * 2] as number) / spacing;
      const gz = (bounded[i * 2 + 1] as number) / spacing;
      grid[i * 2 + 1] = gz;
      lowZ = Math.min(lowZ, gz);
      highZ = Math.max(highZ, gz);
    }
    const gridCount = count;
    const minZ = Math.max(0, Math.floor(lowZ));
    const maxZ = Math.min(this.cells - 1, Math.floor(highZ));
    for (let z = minZ; z <= maxZ; z++) {
      scratch.b = roomFor(scratch.b, gridCount);
      const half = scratch.b;
      let rowCount = clipFlat(grid, gridCount, half, ABOVE, 1, z, 1, 0, 0);
      scratch.row = roomFor(scratch.row, rowCount);
      const row = scratch.row;
      rowCount = clipFlat(half, rowCount, row, BELOW, 1, z + 1, 1, 0, 0);
      if (rowCount < 3) continue;
      let lowX = Number.POSITIVE_INFINITY,
        highX = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < rowCount; i++) {
        lowX = Math.min(lowX, row[i * 2] as number);
        highX = Math.max(highX, row[i * 2] as number);
      }
      const minX = Math.max(0, Math.floor(lowX));
      const maxX = Math.min(this.cells - 1, Math.floor(highX));
      for (let x = minX; x <= maxX; x++) {
        scratch.b = roomFor(scratch.b, rowCount);
        const strip = scratch.b;
        let cellCount = clipFlat(row, rowCount, strip, ABOVE, 0, x, 1, 0, 0);
        scratch.cell = roomFor(scratch.cell, cellCount);
        const cell = scratch.cell;
        cellCount = clipFlat(strip, cellCount, cell, BELOW, 0, x + 1, 1, 0, 0);
        if (cellCount < 3) continue;
        // The cell's two triangles as buildChunkGeometry splits it: (NW, SW, NE) and
        // (NE, SW, SE), or (NW, SE, NE) and (NW, SW, SE) where the heights turn the diagonal.
        const nw = this.vertex(x, z),
          ne = this.vertex(x + 1, z);
        const sw = this.vertex(x, z + 1),
          se = this.vertex(x + 1, z + 1);
        const corners = this.corners as Float64Array;
        const turned = terrainCellSplitNwSe(
          corners[nw + 1] as number,
          corners[ne + 1] as number,
          corners[sw + 1] as number,
          corners[se + 1] as number,
        );
        for (let side = 0; side < 2; side++) {
          const upper = side === 0;
          const s = upper ? 1 : -1;
          scratch.face = roomFor(scratch.face, cellCount);
          const face = scratch.face;
          const faceCount = turned
            ? clipFlat(cell, cellCount, face, DIAGONAL, 0, 0, s, x, z)
            : clipFlat(cell, cellCount, face, ANTIDIAGONAL, 0, x + z + 1, s, x, z);
          if (scratch.mapped.length < faceCount * 6)
            scratch.mapped = new Float64Array(Math.max(faceCount * 6, scratch.mapped.length * 2));
          const mapped = scratch.mapped;
          // Corners and barycentric weights of the triangle each point lies in.
          const ca = turned ? nw : upper ? nw : se,
            cb = turned ? (upper ? ne : sw) : ne,
            cc = turned ? se : sw;
          for (let i = 0; i < faceCount; i++) {
            const p0 = face[i * 2] as number,
              p1 = face[i * 2 + 1] as number;
            const u = p0 - x,
              v = p1 - z;
            const wa = turned ? (upper ? 1 - u : 1 - v) : upper ? 1 - u - v : u + v - 1;
            const wb = turned ? (upper ? u - v : v - u) : upper ? u : 1 - v,
              wc = turned ? (upper ? v : u) : upper ? v : 1 - u;
            const at = i * 6;
            mapped[at] = p0 * spacing;
            mapped[at + 1] =
              (corners[ca + 1] as number) * wa +
              (corners[cb + 1] as number) * wb +
              (corners[cc + 1] as number) * wc;
            mapped[at + 2] = p1 * spacing;
            mapped[at + 3] =
              (corners[ca + 3] as number) * wa +
              (corners[cb + 3] as number) * wb +
              (corners[cc + 3] as number) * wc;
            mapped[at + 4] =
              (corners[ca + 4] as number) * wa +
              (corners[cb + 4] as number) * wb +
              (corners[cc + 4] as number) * wc;
            mapped[at + 5] =
              (corners[ca + 5] as number) * wa +
              (corners[cb + 5] as number) * wb +
              (corners[cc + 5] as number) * wc;
          }
          for (let i = 1; i + 1 < faceCount; i++) {
            const ib = i * 6,
              ic = (i + 1) * 6;
            const area =
              ((mapped[ib] as number) - (mapped[0] as number)) *
                ((mapped[ic + 2] as number) - (mapped[2] as number)) -
              ((mapped[ib + 2] as number) - (mapped[2] as number)) *
                ((mapped[ic] as number) - (mapped[0] as number));
            if (Math.abs(area) < 1e-10) continue;
            if (area < 0) emit(mapped, 0, ib, ic);
            else emit(mapped, 0, ic, ib);
          }
        }
      }
    }
  }
}

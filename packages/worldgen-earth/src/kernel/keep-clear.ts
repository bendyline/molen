/**
 * The roads each building of a map tile keeps its additions out of (molen-worldgen's
 * `BuildingRequest.keepClear`).
 *
 * A style builds things out from a building's walls: a veranda on posts, awnings, a porch and its
 * steps, balconies, the eaves. Streets are fitted to the walls (molen-terrain's street-fit.ts
 * draws a street's asphalt 0.6 m short of the nearer wall), so in a tight street those additions
 * stood in the carriageway: on Lakpazee Road in Monrovia the tropical masonry houses' verandas put
 * their posts half a meter inside the asphalt, and a car stopped at them, since vehicles collide
 * with what is drawn. molen-worldgen cuts each wall's additions to the room in front of it
 * (wall-room.ts) when told which roads pass close; this module tells it.
 *
 * Once per tile, `roadsideIndex` grids the tile's road and track segments by their bounds widened
 * by half their width. Per footprint, `keepClearFor` reads the cells round the footprint's bounds
 * and keeps the segments whose carriageway comes within `KEEP_CLEAR_REACH` of those bounds, sent
 * as stretches in the request's local meters, at most `MAX_STRETCHES`, the nearest first. Which
 * wall a stretch faces, and how much room it leaves, molen-worldgen measures on the outline it
 * builds (a snapped outline's walls move, so this side measures nothing per wall).
 *
 * What counts: streets, service roads, motorways and aeroways at the width the painter draws them
 * (`transportWidth`, so a fitted street at its fitted width), railways and tramways at a train's
 * half width. Not paths (people walk between a veranda's posts), and not tunnels, bridges or ways
 * on another layer, which pass under or over what stands beside them.
 *
 * Cost: building the grid is one pass over the tile's segments, and a footprint reads a few cells
 * and tests the handful of segments in them against its bounds, with no square roots. It runs
 * where the adapter runs (the worldgen worker, where the host gives it one), and the index is kept
 * per tile (by its road list). Measured on a synthetic zoom-15 town tile (1,222 m, 5,400 houses lining streets every
 * 40 m, 15,128 road segments of 5 m; Node 24, M-series): the grid 3.9 ms, every footprint's
 * stretches 5.3 ms (6.7 a house), molen-worldgen's wall rooms for all of them 6.8 ms, against
 * 57 ms for the adapter's whole pass and about 400 ms to generate the tile.
 *
 * Related: semantic-adapter.ts (sets `keepClear` on each footprint's request), molen-worldgen's
 * wall-room.ts, facade-details.ts and building.ts, molen-terrain's street-fit.ts.
 */
import {
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  transportKind,
  transportWidth,
} from '@bendyline/molen-terrain/kernel';
import type { KeepClearStretch } from '@bendyline/molen-worldgen/kernel';

/**
 * World units past a footprint's bounds within which a road's near edge is sent. The deepest
 * addition a style draws is a 2.2 m veranda (a railway station's); with the 0.25 m margin
 * molen-worldgen keeps, 3 m covers it.
 */
export const KEEP_CLEAR_REACH = 3;
/** The same for a car park, whose ramp from the street up to its door can be 20 m long. */
export const GARAGE_CLEAR_REACH = 20;
/** Half the width a train needs over its track: a loading gauge of about 3.4 m. */
const RAIL_HALF_WIDTH = 1.7;
/** At most this many stretches go with one building: the nearest. */
const MAX_STRETCHES = 24;
/** Edge of a grid cell, world units (doubled until the grid has few enough cells). */
const CELL = 24;
const MAX_CELLS = 1 << 20;
/** Values per segment in `RoadsideIndex.segments`. */
const STRIDE = 5;

/** A tile's roads and tracks as segments, gridded for the footprints that look them up. */
export interface RoadsideIndex {
  /** Per segment: ax, az, bx, bz in tile units, then half the width kept clear, world units. */
  readonly segments: Float64Array;
  /** Widest half width of any segment, world units. */
  readonly widest: number;
  readonly x0: number;
  readonly z0: number;
  /** Cell edge, tile units. */
  readonly cell: number;
  readonly cols: number;
  readonly rows: number;
  /** Compressed rows: the segments of cell `k` are `items[start[k]]` to `items[start[k + 1]]`. */
  readonly start: Int32Array;
  readonly items: Int32Array;
  /** World units per tile unit the index was built for. */
  readonly size: number;
  /** Per segment, the last query that met it. */
  readonly seen: Uint32Array;
  stamp: number;
}

const indexes = new WeakMap<
  TerrainSemanticTile['transportation'],
  { size: number; index: RoadsideIndex | undefined }
>();

/** Half the width a way keeps clear, world units, or undefined for one that does not count. */
function clearHalfWidth(feature: TerrainTransportationFeature): number | undefined {
  if (feature.tunnel === true || feature.bridge === true || (feature.layer ?? 0) !== 0)
    return undefined;
  const kind = transportKind(feature);
  if (kind === 'path') return undefined;
  return kind === 'rail' ? RAIL_HALF_WIDTH : transportWidth(feature, kind) / 2;
}

/**
 * The roads and tracks of `tile` that buildings keep clear, gridded, or undefined where it has
 * none. `size` is the tile's edge in world units. Kept per tile: a second call is a lookup.
 */
export function roadsideIndex(tile: TerrainSemanticTile, size: number): RoadsideIndex | undefined {
  const roads = tile.transportation;
  const known = indexes.get(roads);
  if (known !== undefined && known.size === size) return known.index;
  const index = buildIndex(roads, size);
  indexes.set(roads, { size, index });
  return index;
}

function buildIndex(
  roads: TerrainSemanticTile['transportation'],
  size: number,
): RoadsideIndex | undefined {
  if (!(size > 0)) return undefined;
  let count = 0;
  for (const road of roads)
    if (clearHalfWidth(road) !== undefined)
      for (const line of road.lines) count += Math.max(0, line.length - 1);
  if (count === 0) return undefined;
  const segments = new Float64Array(count * STRIDE);
  let at = 0;
  let widest = 0;
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (const road of roads) {
    const half = clearHalfWidth(road);
    if (half === undefined) continue;
    if (half > widest) widest = half;
    const pad = half / size;
    for (const line of road.lines)
      for (let j = 1; j < line.length; j++) {
        const a = line[j - 1] as [number, number],
          b = line[j] as [number, number];
        segments[at] = a[0];
        segments[at + 1] = a[1];
        segments[at + 2] = b[0];
        segments[at + 3] = b[1];
        segments[at + 4] = half;
        at += STRIDE;
        minX = Math.min(minX, a[0] - pad, b[0] - pad);
        minZ = Math.min(minZ, a[1] - pad, b[1] - pad);
        maxX = Math.max(maxX, a[0] + pad, b[0] + pad);
        maxZ = Math.max(maxZ, a[1] + pad, b[1] + pad);
      }
  }
  let cell = CELL / size;
  while (
    (Math.floor((maxX - minX) / cell) + 1) * (Math.floor((maxZ - minZ) / cell) + 1) >
    MAX_CELLS
  )
    cell *= 2;
  const cols = Math.floor((maxX - minX) / cell) + 1;
  const rows = Math.floor((maxZ - minZ) / cell) + 1;
  const start = new Int32Array(cols * rows + 1);
  let items = new Int32Array(0);
  const fill = new Int32Array(cols * rows);
  // Twice over the segments: count each cell's, then place them.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < count; i++) {
      const k = i * STRIDE;
      const ax = segments[k] as number,
        az = segments[k + 1] as number,
        bx = segments[k + 2] as number,
        bz = segments[k + 3] as number;
      const pad = (segments[k + 4] as number) / size;
      const c0 = Math.floor((Math.min(ax, bx) - pad - minX) / cell);
      const c1 = Math.floor((Math.max(ax, bx) + pad - minX) / cell);
      const r0 = Math.floor((Math.min(az, bz) - pad - minZ) / cell);
      const r1 = Math.floor((Math.max(az, bz) + pad - minZ) / cell);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const slot = r * cols + c;
          if (pass === 0) start[slot + 1] = (start[slot + 1] as number) + 1;
          else {
            items[fill[slot] as number] = i;
            fill[slot] = (fill[slot] as number) + 1;
          }
        }
    }
    if (pass === 0) {
      for (let k = 1; k < start.length; k++)
        start[k] = (start[k] as number) + (start[k - 1] as number);
      items = new Int32Array(start[start.length - 1] as number);
      fill.set(start.subarray(0, -1));
    }
  }
  return {
    segments,
    widest,
    x0: minX,
    z0: minZ,
    cell,
    cols,
    rows,
    start,
    items,
    size,
    seen: new Uint32Array(count),
    stamp: 0,
  };
}

/**
 * Whether the segment from (ax, az) to (bx, bz) has any part within the box: Liang-Barsky
 * clipping, no square roots.
 */
function segmentMeetsBox(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  minX: number,
  minZ: number,
  maxX: number,
  maxZ: number,
): boolean {
  // Either end inside: the common case for a street along a house front.
  if (ax >= minX && ax <= maxX && az >= minZ && az <= maxZ) return true;
  if (bx >= minX && bx <= maxX && bz >= minZ && bz <= maxZ) return true;
  const dx = bx - ax,
    dz = bz - az;
  let lo = 0,
    hi = 1;
  // Each side of the box in turn: p < 0 enters across it, p > 0 leaves; q is the room inside it.
  for (let side = 0; side < 4; side++) {
    const p = side === 0 ? -dx : side === 1 ? dx : side === 2 ? -dz : dz;
    const q = side === 0 ? ax - minX : side === 1 ? maxX - ax : side === 2 ? az - minZ : maxZ - az;
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > hi) return false;
      if (t > lo) lo = t;
    } else {
      if (t < lo) return false;
      if (t < hi) hi = t;
    }
  }
  return lo <= hi;
}

/** Squared distance from (x, z) to the segment from (ax, az) to (bx, bz). */
function distanceSquared(
  x: number,
  z: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax,
    dz = bz - az;
  const length = dx * dx + dz * dz;
  const t = length > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
  const px = ax + dx * t - x,
    pz = az + dz * t - z;
  return px * px + pz * pz;
}

/**
 * The stretches of road and track whose carriageway comes within `reach` meters of the bounds
 * of `polygon` (tile units), in the local meters `toMeters` gives its outline (tile units times
 * `index.size`); undefined for none.
 */
export function keepClearFor(
  index: RoadsideIndex,
  polygon: TerrainSemanticPolygon,
  reach: number = KEEP_CLEAR_REACH,
): KeepClearStretch[] | undefined {
  const ring = polygon.outer;
  if (ring.length === 0) return undefined;
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (const [x, z] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const { segments, size, cell, cols, rows, start, items, seen } = index;
  const outer = (reach + index.widest) / size;
  const c0 = Math.max(0, Math.floor((minX - outer - index.x0) / cell));
  const c1 = Math.min(cols - 1, Math.floor((maxX + outer - index.x0) / cell));
  const r0 = Math.max(0, Math.floor((minZ - outer - index.z0) / cell));
  const r1 = Math.min(rows - 1, Math.floor((maxZ + outer - index.z0) / cell));
  if (c0 > c1 || r0 > r1) return undefined;
  index.stamp = (index.stamp + 1) >>> 0;
  if (index.stamp === 0) {
    seen.fill(0);
    index.stamp = 1;
  }
  const stamp = index.stamp;
  let near: number[] | undefined;
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const slot = r * cols + c;
      for (let k = start[slot] as number, end = start[slot + 1] as number; k < end; k++) {
        const i = items[k] as number;
        if (seen[i] === stamp) continue;
        seen[i] = stamp;
        const at = i * STRIDE;
        const pad = (reach + (segments[at + 4] as number)) / size;
        if (
          segmentMeetsBox(
            segments[at] as number,
            segments[at + 1] as number,
            segments[at + 2] as number,
            segments[at + 3] as number,
            minX - pad,
            minZ - pad,
            maxX + pad,
            maxZ + pad,
          )
        ) {
          near ??= [];
          near.push(i);
        }
      }
    }
  if (near === undefined) return undefined;
  if (near.length > MAX_STRETCHES) {
    const cx = (minX + maxX) / 2,
      cz = (minZ + maxZ) / 2;
    const away = (i: number): number => {
      const at = i * STRIDE;
      return distanceSquared(
        cx,
        cz,
        segments[at] as number,
        segments[at + 1] as number,
        segments[at + 2] as number,
        segments[at + 3] as number,
      );
    };
    near = near
      .map((i) => ({ i, d: away(i) }))
      .sort((p, q) => p.d - q.d || p.i - q.i)
      .slice(0, MAX_STRETCHES)
      .map((entry) => entry.i);
  }
  return near.map((i): KeepClearStretch => {
    const at = i * STRIDE;
    return {
      a: [(segments[at] as number) * size, (segments[at + 1] as number) * size],
      b: [(segments[at + 2] as number) * size, (segments[at + 3] as number) * size],
      halfWidth: segments[at + 4] as number,
    };
  });
}

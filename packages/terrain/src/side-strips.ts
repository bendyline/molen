/**
 * Strips of ground beside a line: the geometry roadsides.ts (a road's mown verge) and riversides.ts
 * (the rough bank of a river) share.
 *
 * A strip starts at the edge of the asphalt or the water and runs out over open country, which a
 * basemap leaves in three states. Where a field is mapped, the strip takes its width out of it.
 * Where the map has nothing beside the road, it usually has a field a little farther on, drawn to
 * its own hedge or ditch: the strip then runs out to it (`FILL` at most), for that gap is the
 * verge. And it stops at ground that is somebody's or kept already: a lawn, a yard, a car park, a
 * beach.
 *
 * Pure (no three.js). `countryGround` reads the tile's land once for both, as a raster.
 */
import { landcoverAppearance, orderLandcover } from './landcover-appearance';
import { rasterizeLandcoverFeatures } from './landcover-cells';
import { sampleTerrainLinePoint, type TerrainLinePath } from './line-path';
import { terrainBuiltShare } from './road-setting';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
} from './semantic-types';
import { forEachRun, settleRuns } from './street-frontage';

/** World units between the points a strip's side is read at. */
export const SIDE_STATION = 12;
/** World units from the edge to the first point the land is read at, clear of the edge itself. */
const LOOK = 2;
/** How far past a strip's width it looks for the mapped field it should meet, world units. */
const FILL = 12;
/** How much of its width a strip's outer edge wanders by over ground nothing maps. */
const RAGGED = 0.5;
/** Cells across the land raster: about 2 m on a zoom-15 tile. */
const LAND_CELLS = 512;
/** Share of the tile the raster reaches past its edge: lines are buffered past it. */
const LAND_MARGIN = 0.05;
/** Built share of the country round from which unmapped ground is a town's (road-setting.ts). */
const TOWN_SHARE = 0.3;

/** What lies at a point: ground a strip keeps off, ground nothing maps, or mapped open country. */
export const SIDE_CLOSED = 0;
export const SIDE_UNMAPPED = 1;
export const SIDE_COUNTRY = 2;
export type SideGround = typeof SIDE_CLOSED | typeof SIDE_UNMAPPED | typeof SIDE_COUNTRY;

/** Reads a tile's land at tile-local points (world units). */
export type SideGroundReader = (x: number, z: number) => SideGround;

interface LandRaster {
  land: readonly TerrainLandcoverFeature[];
  cells: Int16Array;
}

/** One raster a tile's land, shared by its roads and rivers. */
const rasters = new WeakMap<readonly TerrainLandcoverFeature[], LandRaster>();

/**
 * A reader of `tile`'s land for strips that cross the appearances in `country`. Unmapped ground is
 * open where the country round is not a town, or everywhere with `towns` (a motorway's corridor).
 */
export function countryGround(
  tile: TerrainSemanticTile,
  tileSize: number,
  country: ReadonlySet<string>,
): (towns: boolean) => SideGroundReader {
  let raster = rasters.get(tile.landcover);
  if (raster === undefined) {
    const land = orderLandcover(tile.landcover);
    raster = { land, cells: rasterizeLandcoverFeatures(land, LAND_CELLS, LAND_MARGIN) };
    rasters.set(tile.landcover, raster);
  }
  const { land, cells } = raster;
  const kinds = land.map(
    (feature): SideGround =>
      !country.has(landcoverAppearance(feature))
        ? SIDE_CLOSED
        : feature.evidence === 'classified' || feature.class === 'open_ground'
          ? SIDE_UNMAPPED
          : SIDE_COUNTRY,
  );
  const scale = LAND_CELLS / (tileSize * (1 + 2 * LAND_MARGIN));
  const margin = tileSize * LAND_MARGIN;
  const share = terrainBuiltShare(tile.builtUp, tileSize);
  return (towns) => (x, z) => {
    const column = Math.floor((x + margin) * scale);
    const row = Math.floor((z + margin) * scale);
    if (column < 0 || row < 0 || column >= LAND_CELLS || row >= LAND_CELLS) return SIDE_CLOSED;
    const index = cells[row * LAND_CELLS + column] as number;
    const kind = index < 0 ? SIDE_UNMAPPED : (kinds[index] as SideGround);
    return kind === SIDE_UNMAPPED && !towns && share !== undefined && share(x, z) >= TOWN_SHARE
      ? SIDE_CLOSED
      : kind;
  };
}

/**
 * How far from `edge` a strip `width` wide runs at one point of a line's side: its width, farther to
 * meet a field the map starts beyond it, less where other ground begins, 0 where that is at once.
 */
export function sideReach(
  at: SideGroundReader,
  path: TerrainLinePath,
  distance: number,
  side: number,
  edge: number,
  width: number,
): number {
  let last: SideGround = SIDE_CLOSED;
  const step = Math.min(2, width / 2);
  for (let offset = Math.min(LOOK, width * 0.75); offset <= width + FILL; offset += step) {
    const [x, z] = sampleTerrainLinePoint(path, distance, side * (edge + offset));
    const here = at(x, z);
    if (here === SIDE_CLOSED) return last === SIDE_CLOSED ? 0 : Math.min(width, offset - step / 2);
    if (offset > width) {
      if (last === SIDE_COUNTRY) return width;
      // A little into the field: the raster's cells are coarser than its edge.
      if (here === SIDE_COUNTRY) return offset + step / 2;
    }
    last = here;
  }
  // Nothing mapped beyond either: no fence or furrow draws the edge, so it wanders.
  const [x, z] = sampleTerrainLinePoint(path, distance, side * edge);
  return width * (1 - RAGGED / 2 + RAGGED * scattered(x, z));
}

/** 0 to 1 by place. */
export function scattered(x: number, z: number): number {
  const s = Math.sin(Math.round(x) * 12.9898 + Math.round(z) * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export interface SideStripOptions {
  /** From the line to the edge of the asphalt or the water, world units. */
  edge: number;
  /** How far from the edge the strip runs at a distance along the line; 0 for none. */
  reach: (distance: number, side: number) => number;
  /** Sides to lay a strip on: 1 right of the line, -1 left. Default both. */
  sides?: readonly number[];
}

/** The strips along one line, as rings normalized to the tile (see `TerrainSemanticPolygon`). */
export function sideStrips(
  path: TerrainLinePath,
  tileSize: number,
  { edge, reach, sides = [-1, 1] }: SideStripOptions,
): TerrainSemanticPolygon[] {
  if (path.length < SIDE_STATION / 2) return [];
  const count = Math.max(1, Math.round(path.length / SIDE_STATION));
  const step = path.length / count;
  const polygons: TerrainSemanticPolygon[] = [];
  for (const side of sides) {
    const flags = new Uint8Array(count);
    const read = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      read[i] = reach((i + 0.5) * step, side);
      flags[i] = (read[i] as number) > 0 ? 1 : 0;
    }
    settleRuns(flags, 0, 1, 2);
    const width = settledReach(read);
    forEachRun(flags, 1, (start, end) => {
      const ring = strip(path, side, start * step, end * step, step, (distance) => {
        const at = Math.max(start, Math.min(end - 1, Math.floor(distance / step)));
        return edge + (width[at] as number);
      });
      if (ring.length >= 3)
        polygons.push({ outer: ring.map(([x, z]) => [x / tileSize, z / tileSize]) });
    });
  }
  return polygons;
}

/** Each station's reach as the middle of its neighbours', so one reading makes no tooth. */
function settledReach(read: Float32Array): Float32Array {
  return read.map((value, i) => {
    const before = read[i - 1] || value;
    const after = read[i + 1] || value;
    const here = value || before || after;
    return (before + here * 2 + after) / 4;
  });
}

/** One side's strip from `from` to `to` along a line: the line itself, and `reach` out from it. */
function strip(
  path: TerrainLinePath,
  side: number,
  from: number,
  to: number,
  step: number,
  reach: (distance: number) => number,
): TerrainSemanticPoint[] {
  const stations = [from];
  const corner = new Set<number>();
  for (const distance of path.distances)
    if (distance > from + 0.5 && distance < to - 0.5) {
      stations.push(distance);
      corner.add(distance);
    }
  // A strip that widens does so station by station; an even one needs only the line's corners.
  for (let distance = from + step; distance < to - 0.5; distance += step)
    if (Math.abs(reach(distance - step / 2) - reach(distance + step / 2)) > 0.25)
      stations.push(distance);
  stations.push(to);
  stations.sort((a, b) => a - b);
  const middle: TerrainSemanticPoint[] = [];
  const outer: TerrainSemanticPoint[] = [];
  const offsets: number[] = [];
  for (const distance of stations) {
    const offset = (reach(distance - step / 4) + reach(distance + step / 4)) / 2;
    if (distance === from || distance === to || corner.has(distance))
      middle.push(sampleTerrainLinePoint(path, distance));
    outer.push(sampleTerrainLinePoint(path, distance, side * offset));
    offsets.push(offset);
  }
  return [...middle, ...unfolded(outer, offsets, path).reverse()];
}

/** Drop outer points a tight bend folds back nearer the line than the strip is wide. */
function unfolded(
  points: TerrainSemanticPoint[],
  offsets: readonly number[],
  path: TerrainLinePath,
): TerrainSemanticPoint[] {
  const line = path.points;
  return points.filter((point, index) => {
    const offset = (offsets[index] as number) * 0.9;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1] as TerrainSemanticPoint;
      const b = line[i] as TerrainSemanticPoint;
      if (
        Math.min(a[0], b[0]) - offset > point[0] ||
        Math.max(a[0], b[0]) + offset < point[0] ||
        Math.min(a[1], b[1]) - offset > point[1] ||
        Math.max(a[1], b[1]) + offset < point[1]
      )
        continue;
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      const along = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / (dx * dx + dz * dz || 1);
      const t = Math.max(0, Math.min(1, along));
      const ex = point[0] - a[0] - dx * t,
        ez = point[1] - a[1] - dz * t;
      if (ex * ex + ez * ez < offset * offset) return false;
    }
    return true;
  });
}

/** A short name for a set of strips, for a content hash: some of what shapes them is not the tile. */
export function stripsKey(polygons: readonly TerrainSemanticPolygon[]): string {
  let hash = 0x811c9dc5;
  for (const { outer } of polygons)
    for (const [u, v] of outer) {
      hash = Math.imul(hash ^ Math.round(u * 1e6), 0x01000193);
      hash = Math.imul(hash ^ Math.round(v * 1e6), 0x01000193);
    }
  return (hash >>> 0).toString(36);
}

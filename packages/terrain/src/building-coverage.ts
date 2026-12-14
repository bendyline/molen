/**
 * Built-up density from a semantic tile's own footprints, for ground and height priors, and the
 * coverage urban ground paves by: those footprints raised to the tile's built-up evidence
 * (`terrainUrbanGroundCoverage`).
 */
import { pointInPolygon, polygonArea, polygonBounds } from './polygon';
import type { TerrainSemanticPolygon, TerrainSemanticTile } from './semantic-types';

/** Share of ground under building footprints in `size` x `size` cells across a tile. */
export interface TerrainBuildingCoverage {
  size: number;
  cells: Float32Array;
}

/** The default grid of terrainBuildingCoverage, and of the coverage a tile carries. */
export const TERRAIN_BUILDING_COVERAGE_SIZE = 16;

/**
 * Building coverage on a coarse grid (default 16 x 16), each footprint counted in the cell
 * holding its outline's mean point, then box-blurred over neighboring cells so a block's
 * coverage reaches the streets around it. A tile whose `buildings` are a selection carries the
 * coverage of all of them (`buildingCoverage`); that is the answer when its grid is `size`.
 */
export function terrainBuildingCoverage(
  tile: Pick<TerrainSemanticTile, 'buildings' | 'buildingCoverage'>,
  size: number = TERRAIN_BUILDING_COVERAGE_SIZE,
): TerrainBuildingCoverage {
  // A copy, never the tile's own cells: callers raise them in place (terrainUrbanGroundCoverage),
  // and a page's shared worker hands one decoded tile to every role (createTerrainSemanticReader),
  // whose typed arrays its `freeze` cannot protect.
  if (tile.buildingCoverage?.size === size)
    return { size, cells: Float32Array.from(tile.buildingCoverage.cells) };
  const sums = new Float32Array(size * size);
  for (const feature of tile.buildings)
    for (const polygon of feature.polygons) {
      const ring = polygon.outer;
      if (ring.length < 3) continue;
      let u = 0,
        v = 0;
      for (const point of ring) {
        u += point[0];
        v += point[1];
      }
      const col = Math.floor((u / ring.length) * size);
      const row = Math.floor((v / ring.length) * size);
      if (col < 0 || row < 0 || col >= size || row >= size) continue;
      sums[row * size + col] =
        (sums[row * size + col] as number) + polygonArea(polygon) * size * size;
    }
  return { size, cells: blurTerrainBuildingCoverage(sums, size) };
}

/**
 * Coverage cells from per-cell footprint sums (footprint area in cells): the 3 x 3 box blur and
 * the cap at 1 that terrainBuildingCoverage applies. For a caller that sums footprints itself.
 */
export function blurTerrainBuildingCoverage(sums: Float32Array, size: number): Float32Array {
  const cells = new Float32Array(size * size);
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      let total = 0,
        count = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const r = row + dr,
            c = col + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          total += sums[r * size + c] as number;
          count++;
        }
      cells[row * size + col] = Math.min(1, total / count);
    }
  return cells;
}

/** Bilinear coverage at normalized tile coordinates, between cell centers. */
export function sampleTerrainBuildingCoverage(
  coverage: TerrainBuildingCoverage,
  u: number,
  v: number,
): number {
  const { size, cells } = coverage;
  const x = Math.max(0, Math.min(size - 1, u * size - 0.5));
  const y = Math.max(0, Math.min(size - 1, v * size - 0.5));
  const x0 = Math.floor(x),
    y0 = Math.floor(y);
  const x1 = Math.min(size - 1, x0 + 1),
    y1 = Math.min(size - 1, y0 + 1);
  const fx = x - x0,
    fy = y - y0;
  const at = (c: number, r: number): number => cells[r * size + c] as number;
  return (
    (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) +
    (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy
  );
}

/**
 * Land-cover appearances whose ground paves over as building coverage rises (the default of
 * `TerrainUrbanGround.classes`): unmapped ground and broad urban uses.
 */
export const TERRAIN_URBAN_GROUND_CLASSES: readonly string[] = [
  'open_ground',
  'urban_area',
  'residential',
  'commercial',
  'retail',
  'industrial',
  'civic',
  'school',
  'hospital',
  'university',
];

/**
 * Classified cover (`evidence: 'classified'`) that paves over as building coverage rises, like
 * unmapped ground: woodland. A zoom-7 land-cover classification calls a city in a wooded region
 * forest (all of Seattle, downtown included), and the cover reaches finer tiles only where nothing
 * mapped names the ground: the margin between a sidewalk and a building line, an unmapped lot.
 * Woodland has no ground detail or turf, so paving it changes only the color. Classified scrub
 * and grassland stay as they are: the scatter's shrub crowns and the turf mask read a polygon's
 * class alone and would keep planting what the ground no longer paints.
 */
export const TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES: readonly string[] = ['forest', 'wood'];

/**
 * The coverage urban ground paves by (`TerrainUrbanGround.coverage`'s default): the footprints'
 * (`terrainBuildingCoverage`), raised cell by cell to the built-up evidence the tile carries
 * (`TerrainSemanticTile.builtUp`, built-up-grid.ts) wherever that says more of the ground is
 * built. Both measure the same thing, the share of the ground under buildings, so one paving
 * ramp (`TERRAIN_URBAN_GROUND_COVERAGE`) serves them; where the evidence says less, or there is
 * none, the footprints stand.
 *
 * A map's footprints miss what a satellite settlement layer sees: unmapped buildings, and a
 * port's or a freight yard's stacked containers, sheds and trailers. Drawn from footprints alone,
 * a container terminal with a few mapped sheds and no land use (Shinagawa, Tokyo: 40-50% built in
 * GHSL, about a tenth under footprints) stayed the region's lawn with its wild trees on it. Keep
 * height priors on `terrainBuildingCoverage`: the evidence says how much is built, not how tall.
 *
 * An evidence cell is a share of all of its area, water included, so a cell across a shore
 * (a quay, a waterfront block) reads built over a fraction of the land it holds: Shinagawa's
 * quayside cells, about a quarter water, read 20-31% where the land behind them reads 41-51%.
 * Each cell's share is read over its land, from the tile's mapped water (polygons only), and a
 * cell under `BUILT_UP_LAND_FLOOR` land is scaled as though it held that much.
 */
export function terrainUrbanGroundCoverage(
  tile: Pick<TerrainSemanticTile, 'buildings' | 'buildingCoverage' | 'builtUp' | 'water'>,
  size: number = TERRAIN_BUILDING_COVERAGE_SIZE,
): TerrainBuildingCoverage {
  const coverage = terrainBuildingCoverage(tile, size);
  const evidence = tile.builtUp;
  if (evidence === undefined) return coverage;
  const { cells } = coverage;
  const { columns, rows, values } = evidence;
  const [u0, v0, u1, v1] = evidence.box;
  const water = waterPolygons(tile);
  const onLand = new Map<number, number>();
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const u = (col + 0.5) / size,
        v = (row + 0.5) / size;
      const column = Math.min(
        columns - 1,
        Math.max(0, Math.floor(((u - u0) / (u1 - u0)) * columns)),
      );
      const line = Math.min(rows - 1, Math.max(0, Math.floor(((v - v0) / (v1 - v0)) * rows)));
      const index = line * columns + column;
      let share = onLand.get(index);
      if (share === undefined) {
        const built = values[index] ?? 0;
        const land =
          built > 0 && water.length > 0
            ? landShare(
                water,
                u0 + ((u1 - u0) * column) / columns,
                v0 + ((v1 - v0) * line) / rows,
                (u1 - u0) / columns,
                (v1 - v0) / rows,
              )
            : 1;
        share = Math.min(1, built / Math.max(BUILT_UP_LAND_FLOOR, land));
        onLand.set(index, share);
      }
      if (share > (cells[row * size + col] as number)) cells[row * size + col] = share;
    }
  return coverage;
}

/** Least land share a built-up evidence cell is read over (see `terrainUrbanGroundCoverage`). */
export const BUILT_UP_LAND_FLOOR = 0.25;

/** Points per side sampled for an evidence cell's land share. */
const LAND_SAMPLES = 4;

interface WaterArea {
  polygon: TerrainSemanticPolygon;
  bounds: [number, number, number, number];
}

function waterPolygons(tile: Pick<TerrainSemanticTile, 'water'>): WaterArea[] {
  const areas: WaterArea[] = [];
  for (const feature of tile.water ?? [])
    for (const polygon of feature.polygons ?? [])
      if (polygon.outer.length >= 3) areas.push({ polygon, bounds: polygonBounds(polygon) });
  return areas;
}

/**
 * Share of an evidence cell's sample points, within the tile, that no water polygon holds; 1
 * when none of them lies in the tile (the tile cannot say).
 */
function landShare(
  water: readonly WaterArea[],
  left: number,
  top: number,
  width: number,
  height: number,
): number {
  let land = 0,
    counted = 0;
  for (let j = 0; j < LAND_SAMPLES; j++)
    for (let i = 0; i < LAND_SAMPLES; i++) {
      const u = left + ((i + 0.5) / LAND_SAMPLES) * width;
      const v = top + ((j + 0.5) / LAND_SAMPLES) * height;
      if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      counted++;
      const wet = water.some(
        ({ polygon, bounds: b }) =>
          u >= b[0] && u <= b[2] && v >= b[1] && v <= b[3] && pointInPolygon([u, v], polygon),
      );
      if (!wet) land++;
    }
  return counted === 0 ? 1 : land / counted;
}

/** Building coverage at which urban ground starts to pave over, and is paved (the defaults). */
export const TERRAIN_URBAN_GROUND_COVERAGE = { from: 0.15, full: 0.45 } as const;

/** Paved share of urban ground at this building coverage: a smoothstep from `from` to `full`. */
export function terrainUrbanGroundPaved(
  coverage: number,
  from: number = TERRAIN_URBAN_GROUND_COVERAGE.from,
  full: number = TERRAIN_URBAN_GROUND_COVERAGE.full,
): number {
  const t = Math.max(0, Math.min(1, (coverage - from) / (Math.max(from + 0.01, full) - from)));
  return t * t * (3 - 2 * t);
}

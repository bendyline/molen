/**
 * Built-up density from a semantic tile's own footprints, for ground and height priors, and the
 * coverage urban ground paves by: those footprints raised to the tile's built-up evidence, read
 * against them (`terrainUrbanGroundCoverage`, `terrainBuiltUpFloor`).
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
  // Barracks and depots stand in yards; the ranges round them have nothing built to pave by.
  'military',
];

/**
 * The share of a place under tree crowns (`TerrainSemanticTile.canopy`) from which ground that
 * would pave stays unpaved, and by which it all does: nobody paves under a closed canopy, and a
 * cell half under crowns is a street with its trees as often as a garden.
 */
export const TERRAIN_SHADED_GROUND: Readonly<TerrainUrbanGroundRamp> = { from: 0.5, full: 0.85 };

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
 *
 * The evidence is then read against the footprints (`terrainBuiltUpFloor`): where the map's
 * footprints account for most of what it sees, its surplus is the layer's own reading of a
 * low-rise neighbourhood (eaves, sheds, drives, mixed pixels), not missing buildings, and only
 * part of it stands; where they account for little, it stands in full. Pass
 * `{ calibrated: false }` for the evidence as measured (container-yards.ts compares it with
 * the footprints itself).
 */
export function terrainUrbanGroundCoverage(
  tile: Pick<TerrainSemanticTile, 'buildings' | 'buildingCoverage' | 'builtUp' | 'water'>,
  size: number = TERRAIN_BUILDING_COVERAGE_SIZE,
  options: { calibrated?: boolean } = {},
): TerrainBuildingCoverage {
  const calibrated = options.calibrated ?? true;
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
      const footprints = cells[row * size + col] as number;
      cells[row * size + col] = calibrated
        ? terrainBuiltUpFloor(footprints, share)
        : Math.max(footprints, share);
    }
  return coverage;
}

/** Least land share a built-up evidence cell is read over (see `terrainUrbanGroundCoverage`). */
export const BUILT_UP_LAND_FLOOR = 0.25;

/**
 * How built-up evidence is read against a tile's footprints (`terrainBuiltUpFloor`): the share
 * of the evidence that stands where the footprints account for `complete` or more of it
 * (`scale`), and the footprint share of the evidence at or below which it stands in full
 * (`missing`), with a straight blend between.
 *
 * A 10 m settlement layer (GHSL BUILT-S) reads a low-rise neighbourhood as more built than its
 * footprints: a pixel at a roof's edge counts part built, and eaves, sheds, carports and drives
 * read as roof. Where the map's footprints are complete, the median 76 m coverage cell of
 * zoom-15 tiles measured (December 2026; hd tier 20261127 with Overture's buildings, GHSL
 * BUILT-S 2020 at level 10):
 *
 * | Tile | Footprints | Evidence | Ratio |
 * | --- | --- | --- | --- |
 * | Cupertino suburbs (3 tiles) | 22-28% | 30-35% | 0.70-0.84 |
 * | Phoenix suburb | 22% | 35% | 0.66 |
 * | London, terraced houses | 24% | 34% | 0.78 |
 * | Seattle, Wallingford | 26% | 31% | 0.87 |
 * | San Francisco, Outer Sunset | 35% | 37% | 0.95 |
 * | Monrovia, Lakpazee (houses ~70 m²) | 29% | 43% | 0.70 |
 *
 * Raised to the evidence, those suburbs paved 30-58% of their ground grey on the residential
 * ramp, against 3-29% on their footprints alone, and their yards turned into one grey wash with
 * green threads where the evidence crossed the ramp (most visible from the air). Read with this
 * calibration they pave 6-38%. Where the footprints account for little (a port's container
 * stacks: Oakland, 0.05; unmapped buildings) the evidence stands as before: Oakland's port
 * paves 56%, Seattle's SoDo freight yards 52% (55% raw), Shinagawa's terminal 36% (44% raw).
 * Dense centres, where footprints exceed the evidence, are unchanged.
 */
export const TERRAIN_BUILT_UP_CALIBRATION = {
  scale: 0.75,
  missing: 0.4,
  complete: 0.6,
} as const;

/**
 * Coverage of a cell whose footprints cover `footprints` of it and whose built-up evidence says
 * `evidence`: the footprints, raised to the share of the evidence that `calibration` (default
 * `TERRAIN_BUILT_UP_CALIBRATION`) lets stand. Never below the footprints.
 */
export function terrainBuiltUpFloor(
  footprints: number,
  evidence: number,
  calibration: { scale: number; missing: number; complete: number } = TERRAIN_BUILT_UP_CALIBRATION,
): number {
  if (!(evidence > footprints)) return footprints;
  const { scale, missing, complete } = calibration;
  const known = footprints / evidence;
  const absent = Math.max(0, Math.min(1, (complete - known) / Math.max(1e-6, complete - missing)));
  return Math.max(footprints, evidence * (scale + (1 - scale) * absent));
}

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

/**
 * Building coverage at which urban ground starts to pave over, and is paved: the default ramp,
 * for every paving appearance without one of its own in `TERRAIN_URBAN_GROUND_RAMPS`.
 */
export const TERRAIN_URBAN_GROUND_COVERAGE = { from: 0.15, full: 0.45 } as const;

/** Where a paving ramp starts and where it is fully paved, as shares of building coverage. */
export interface TerrainUrbanGroundRamp {
  from: number;
  full: number;
}

/**
 * Land-cover appearances that pave over on a ramp of their own rather than the default
 * (`TERRAIN_URBAN_GROUND_COVERAGE`); the default of `TerrainUrbanGround.ramps`.
 *
 * Residential land paves later, so a street of detached houses keeps its yards and a street of
 * row houses still paves over. The coverage grid counts the streets with the blocks, so the two
 * lie close together. Measured on zoom-15 tiles (December 2026; the tile's mean paved share, on
 * the default ramp, then this one):
 *
 * | Tile | Median cell | Default | Residential |
 * | --- | --- | --- | --- |
 * | Cupertino suburbs (4 tiles, houses ~230 m²) | 21-26% | 16-30% | 4-8% |
 * | Seattle, Wallingford (older houses) | 25% | 35% | 15% |
 * | San Francisco, Outer Sunset (row houses) | 35% | 63% | 42% |
 * | San Francisco, Mission (row houses) | 44% | 90% | 82% |
 *
 * On the default ramp the suburbs drew a grey wash round every house. A later, wider ramp (30%
 * to 60%) kept their yards but turned the row houses' blocks green too (Sunset 13%, Mission 47%).
 * Downtowns are commercial, retail or unmapped ground, on the default ramp.
 */
export const TERRAIN_URBAN_GROUND_RAMPS: Readonly<Record<string, TerrainUrbanGroundRamp>> = {
  residential: { from: 0.27, full: 0.45 },
};

/**
 * The worn ground round houses (`TerrainUrbanGround.yards`): for each land-cover appearance that
 * has it, the building coverage from which it shows and by which it covers what it ever will
 * (`ramps`), and how much of the ground that is (`share`; the rest stays lawn). Yards are not
 * paving: a drive, a patio, a trodden path and thin grass between them are a little lighter than
 * the lawn and a warm neutral, where a palette's paving is much paler, so they take a color of
 * their own.
 *
 * Fitted to satellites (December 2026): the share ESA WorldCover 2021 calls built of the ground
 * that no tree, building or road covers, against this coverage (`terrainUrbanGroundCoverage`), on
 * 1,401 zoom-15 tiles in and round the towns of every ecoregion group (about 25 each):
 *
 * | Coverage | Residential | Unmapped | Industrial* | Commercial* | School* |
 * | --- | --- | --- | --- | --- | --- |
 * | 0-2% | 1% | 1% | 27% | 21% | 7% |
 * | 2-5% | 7% | 5% | 35% | 21% | 14% |
 * | 5-10% | 22% | 13% | 50% | 48% | 20% |
 * | 10-15% | 46% | 29% | 63% | 63% | 33% |
 * | 15-20% | 67% | 51% | 70% | 77% | 51% |
 * | 20-25% | 81% | 70% | 80% | 89% | 64% |
 * | 25-30% | 90% | 84% | 89% | 92% | 77% |
 * | 30-40% | 94% | 93% | 94% | 97% | 84% |
 *
 * (*) Built or bare: a gravel yard, a quarry's floor, an earthen playground.
 *
 * The towns differ little: at 10-15%, residential ground is 39-60% built from Illinois to France,
 * Java and Peru, and only the Sahel's earthen towns (10%) and Madagascar's south (22%) stay well
 * under. Copernicus Sentinel-2 sees that ground neutral wherever it lies (CIELAB a -4 to 2, b 4 to
 * 10 in the growing season; the lawns and gardens beside it a -14 to -4, b 8 to 18). On the paving
 * ramp alone (`TERRAIN_URBAN_GROUND_RAMPS`, from 27%) most of these towns stood in lawn.
 *
 * `share` is half of what the table says on purpose. A satellite's cell is 10 m across, and one it
 * calls built is a roof's edge, a drive and a good part of a garden together; regional lawn colors
 * read from the same cells hold some of that already. At the full share a Danish churchyard and the
 * gardens round it, seen from a roof's height, stood in brown dead grass.
 */
export const TERRAIN_YARD_GROUND: Readonly<{
  ramps: Readonly<Record<string, Readonly<TerrainUrbanGroundRamp>>>;
  share: number;
}> = {
  ramps: { residential: { from: 0, full: 0.28 }, open_ground: { from: 0.02, full: 0.33 } },
  share: 0.45,
};

/**
 * Working land (`TerrainUrbanGround.working`): how much of the open ground of a mapped works,
 * shopping center, campus or base is a hard surface. `least` of it is with nothing built near (a
 * quarry's floor, a storage yard), rising to all of it at a building coverage of `full`; the rest
 * is a town's ground (the palette's `residential`). From the table at `TERRAIN_YARD_GROUND`. A
 * palette gives these classes a paving color, which is their yards': drawn whole, a radio observatory's valley or a
 * refinery's fields were one slab of concrete.
 */
export const TERRAIN_WORKING_GROUND: Readonly<
  Record<string, Readonly<{ least: number; full: number }>>
> = {
  industrial: { least: 0.25, full: 0.3 },
  commercial: { least: 0.15, full: 0.27 },
  retail: { least: 0.15, full: 0.27 },
  civic: { least: 0.15, full: 0.27 },
  hospital: { least: 0.15, full: 0.27 },
  university: { least: 0.15, full: 0.27 },
  school: { least: 0.05, full: 0.36 },
  military: { least: 0, full: 0.28 },
};

/** The hard share of working land's open ground at this building coverage; 1 for other land. */
export function terrainWorkingGround(appearance: string, coverage: number): number {
  if (!Object.hasOwn(TERRAIN_WORKING_GROUND, appearance)) return 1;
  const { least, full } = TERRAIN_WORKING_GROUND[appearance] as { least: number; full: number };
  return least + (1 - least) * terrainUrbanGroundPaved(coverage, 0, full);
}

/**
 * The paving ramp of land-cover appearance `appearance` (as `landcoverAppearance` names it):
 * its own in `options.ramps` (default `TERRAIN_URBAN_GROUND_RAMPS`), else `options.from` and
 * `options.full` (default `TERRAIN_URBAN_GROUND_COVERAGE`). Undefined is unmapped ground. Every
 * reader of the paved share asks here, so the paint, the plants and the wheels agree.
 */
export function terrainUrbanGroundRamp(
  appearance: string | undefined,
  options: {
    from?: number;
    full?: number;
    ramps?: Readonly<Record<string, TerrainUrbanGroundRamp>>;
  } = {},
): TerrainUrbanGroundRamp {
  const ramps = options.ramps ?? TERRAIN_URBAN_GROUND_RAMPS;
  const own =
    appearance !== undefined && Object.hasOwn(ramps, appearance) ? ramps[appearance] : undefined;
  if (own !== undefined) return own;
  return {
    from: options.from ?? TERRAIN_URBAN_GROUND_COVERAGE.from,
    full: options.full ?? TERRAIN_URBAN_GROUND_COVERAGE.full,
  };
}

/** Paved share of urban ground at this building coverage: a smoothstep from `from` to `full`. */
export function terrainUrbanGroundPaved(
  coverage: number,
  from: number = TERRAIN_URBAN_GROUND_COVERAGE.from,
  full: number = TERRAIN_URBAN_GROUND_COVERAGE.full,
): number {
  const t = Math.max(0, Math.min(1, (coverage - from) / (Math.max(from + 0.01, full) - from)));
  return t * t * (3 - 2 * t);
}

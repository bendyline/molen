/**
 * Dry riverbeds and sandbars: mapped rivers drawn wet only where a land-cover grid does not see
 * land in them.
 *
 * A map draws a river's banks and says nothing of its water. In monsoon and dry country the
 * outline is a bed that carries water for weeks of the year: the Falgu at Bodh Gaya is 400 m of
 * sand from November to June, the Mahanadi below Hirakud a field of rock, tussock and channels,
 * and both were drawn bank to bank as a deep brown river. Even a perennial river has bars its
 * outline leaves out. An image classification of a whole year (cover-grid.ts) says which parts of
 * the outline were land most of that time, and tells the two apart plainly: it finds land in half
 * to nine tenths of the Falgu's and the Mahanadi's cells, and in none to a hundredth of the
 * Mississippi's at St. Louis or the Potomac's at Washington.
 *
 * So the land it sees inside a mapped river is taken out of the water, along the same wandering
 * outline the classified cover is drawn with, and the ground stands there as the elevation has it.
 * Bare ground and dry-season crops in the bed are `sand`; grass, brush and trees show the
 * classified cover beneath. What stays water is the channels between.
 *
 * Gotchas:
 * - Only cells wholly inside the outline say there is land in the river: one across a bank is
 *   mostly bank. Their neighbours of land, bank cells included, are then taken with them, or a
 *   dry bed would keep a moat of water along each side.
 * - Rivers narrower than `SURE_SPAN` (75 m at the equator, 45 m in Wales) or a cell of a coarser
 *   grid stay wet, however fine the document: from orbit their banks' crowns meet over the water,
 *   and at 30 m a cell the River Dee under Pontcysyllte Aqueduct was carved away as woods.
 * - Woods count (an island nobody mapped); wetland and snow do not, which lie on water.
 * - A river's own line runs down its outline too, and drew as a straight canal over the sand: in a
 *   bed with bars it is kept only outside the outline.
 * - Lakes are left alone. A reservoir's year swings too, but its outline is one body with one
 *   level (water-stages.ts), and a shore moved here would stand off that level.
 * - It runs on the tile that carries both the map's water and its land cover, before anything
 *   reads either (package-semantic-client.ts), so the water, the ground cut beneath it, bridges
 *   and plants agree. A tile coarser than the grid keeps its rivers as mapped.
 *
 * Related: cover-grid.ts (the grid and its outlines), cover-client.ts (`createDryBedTileEnricher`).
 */
import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import {
  type TerrainCoverGrid,
  type TerrainCoverWindow,
  terrainCoverCellsFor,
  terrainCoverCode,
  terrainCoverOutline,
  terrainCoverWindow,
} from './cover-grid';
import { polygonBounds, polygonPointTest } from './polygon';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { deriveTerrainSemanticTileContentHash } from './semantic-packet';
import {
  markTerrainSemanticTileChecked,
  type TerrainLandcoverFeature,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  type TerrainWaterFeature,
  terrainSemanticTileChecked,
} from './semantic-types';

/** Flowing water whose outline is a bed: by class or finer class. */
const BEDS = new Set(['river', 'riverbank', 'stream', 'wadi', 'wash']);
/** Codes that are land in a river: woods, scrub, grass, crops, bare ground (TERRAIN_COVER_CLASSES). */
const LAND = new Set([1, 2, 3, 4, 5]);
/** Those that are the bed itself, drawn as sand. */
const BARE = new Set([4, 5]);
/** Outlines clip on the map's own lattice: nearly coincident corners stop polygon-clipping. */
const STEPS = 4096;
/** Pieces of water or sand smaller than this (tile units squared, about 100 m² at zoom 13) are dropped. */
const MIN_AREA = 5e-6;
const BUFFER = 1 / 64;
/** Side of the square of bed that must lie round land for it to count, in worlds: a cell of 256 a tile at level 11. */
const SURE_SPAN = 1 / (256 * 2 ** 11);
/** The outline's noise: its own, so a bar does not echo the woods beside it. */
const SALT = 11;

const isBed = (feature: TerrainWaterFeature): boolean =>
  BEDS.has(feature.class ?? '') || BEDS.has(feature.subclass ?? '');

const snapped = (ring: TerrainSemanticRing): [number, number][] =>
  ring.map(([u, v]) => [Math.round(u * STEPS) / STEPS, Math.round(v * STEPS) / STEPS]);
const clippable = ({ outer, holes }: TerrainSemanticPolygon): Polygon =>
  [outer, ...(holes ?? [])].map(snapped);

const area = (ring: readonly (readonly [number, number])[]): number => {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j] as readonly [number, number];
    const b = ring[i] as readonly [number, number];
    sum += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(sum) / 2;
};

/** polygon-clipping closes its rings; a tile's rings are open. */
const opened = (pieces: MultiPolygon): TerrainSemanticPolygon[] =>
  pieces.flatMap((rings) => {
    const [outer, ...holes] = rings.map((ring) => ring.slice(0, -1) as TerrainSemanticRing);
    if (outer === undefined || outer.length < 3 || area(outer) < MIN_AREA) return [];
    const kept = holes.filter((hole) => hole.length >= 3 && area(hole) >= MIN_AREA);
    return [kept.length > 0 ? { outer, holes: kept } : { outer }];
  });

/** A cell's place in the document; those past its edge are the nearest, as their codes are. */
const cellKey = (resolution: number, x: number, z: number): number =>
  Math.max(0, Math.min(resolution - 1, z)) * resolution + Math.max(0, Math.min(resolution - 1, x));

/**
 * The cells read that are land in the bed: seen well inside it (`cellsSure` cells of bed across,
 * about its middle), or land beside one that is.
 */
function landInBeds(
  { resolution, cx, cz, across, x0, z0, x1, z1 }: TerrainCoverWindow,
  cells: Uint8Array,
  beds: readonly TerrainSemanticPolygon[],
  cellsSure: number,
): Set<number> | undefined {
  // Just inside its corners: a bank may run along a cell's side.
  const corner = Math.max(1, cellsSure) / 2 - 0.02;
  const beside = Math.max(1, Math.ceil(cellsSure));
  const tests = beds.map((polygon) => ({
    bounds: polygonBounds(polygon),
    test: polygonPointTest(polygon),
  }));
  const holds = (x: number, z: number): boolean => {
    // Past the tile the outline is not known: what stands at its edge goes on.
    const u = Math.max(-BUFFER, Math.min(1 + BUFFER, (x - cx) / across));
    const v = Math.max(-BUFFER, Math.min(1 + BUFFER, (z - cz) / across));
    return tests.some(
      ({ bounds, test }) =>
        u >= bounds[0] && v >= bounds[1] && u <= bounds[2] && v <= bounds[3] && test([u, v]),
    );
  };
  const land = (x: number, z: number): boolean =>
    LAND.has(terrainCoverCode(cells, resolution, x, z));
  const inside: [number, number][] = [];
  for (let z = z0; z < z1; z++)
    for (let x = x0; x < x1; x++)
      if (
        land(x, z) &&
        holds(x + 0.5, z + 0.5) &&
        [-corner, corner].every((i) =>
          [-corner, corner].every((j) => holds(x + 0.5 + i, z + 0.5 + j)),
        )
      )
        inside.push([x, z]);
  if (inside.length === 0) return undefined;
  const taken = new Set<number>();
  for (const [x, z] of inside)
    for (let j = -beside; j <= beside; j++)
      for (let i = -beside; i <= beside; i++)
        if (land(x + i, z + j)) taken.add(cellKey(resolution, x + i, z + j));
  return taken;
}

/** The parts of lines that run outside the beds: a segment within one is the outline's to draw. */
function linesOutside(
  lines: readonly TerrainSemanticLine[],
  beds: readonly TerrainSemanticPolygon[],
): TerrainSemanticLine[] {
  const tests = beds.map((polygon) => polygonPointTest(polygon));
  return lines.flatMap((line) => {
    const within = line.map((point) => tests.some((test) => test(point)));
    if (!within.includes(true)) return [line];
    const kept: TerrainSemanticLine[] = [];
    let run: TerrainSemanticPoint[] = [];
    for (let i = 1; i < line.length; i++) {
      if (within[i - 1] && within[i]) {
        if (run.length > 1) kept.push(run);
        run = [];
        continue;
      }
      if (run.length === 0) run.push(line[i - 1] as TerrainSemanticPoint);
      run.push(line[i] as TerrainSemanticPoint);
    }
    if (run.length > 1) kept.push(run);
    return kept;
  });
}

/**
 * `tile` with its mapped rivers' dry ground taken out of the water and laid as sand, by the grid
 * over it (`wholeCells` is `decodeCoverGrid(whole)`); `tile` itself where the grid sees none.
 */
export function withTerrainDryBeds(
  tile: TerrainSemanticTile,
  address: TerrainPyramidTileAddress,
  whole: TerrainCoverGrid,
  wholeCells: Uint8Array,
): TerrainSemanticTile {
  const beds = tile.water.filter(isBed).flatMap(({ polygons }) => polygons ?? []);
  if (beds.length === 0) return tile;
  const { grid, cells } = terrainCoverCellsFor(address, { grid: whole, cells: wholeCells });
  const window = terrainCoverWindow(address, grid);
  if (window === undefined) return tile;
  const taken = landInBeds(window, cells, beds, SURE_SPAN * grid.resolution * 2 ** grid.level);
  if (taken === undefined) return tile;
  const { resolution } = window;
  const outline = (codes: ReadonlySet<number>): MultiPolygon =>
    terrainCoverOutline(
      window,
      (x, z) =>
        taken.has(cellKey(resolution, x, z)) &&
        codes.has(terrainCoverCode(cells, resolution, x, z)),
      SALT,
      2 * BUFFER,
    ).map(clippable);
  const dry = outline(LAND);
  if (dry.length === 0) return tile;
  const bare = outline(BARE);
  const sand: TerrainSemanticPolygon[] = [];
  let changed = false;
  const water = tile.water.flatMap((feature): TerrainWaterFeature[] => {
    if (!isBed(feature) || !feature.polygons?.length) return [feature];
    const polygons = feature.polygons.flatMap((polygon) => {
      try {
        const bed = clippable(polygon);
        const wet = opened(polygonClipping.difference([bed], dry));
        const bars = bare.length > 0 ? opened(polygonClipping.intersection([bed], bare)) : [];
        changed = true;
        sand.push(...bars);
        return wet;
      } catch {
        // polygon-clipping gives up on some nearly coincident edges: the river as mapped.
        return [polygon];
      }
    });
    const { polygons: _, ...rest } = feature;
    if (polygons.length > 0) return [{ ...feature, polygons }];
    return feature.lines?.length ? [rest] : [];
  });
  if (!changed) return tile;
  const courses = water.flatMap((feature): TerrainWaterFeature[] => {
    if (!isBed(feature) || !feature.lines?.length) return [feature];
    const { lines, ...rest } = feature;
    const kept = linesOutside(lines, beds);
    if (kept.length > 0) return [{ ...rest, lines: kept }];
    return rest.polygons?.length ? [rest] : [];
  });
  const bars: TerrainLandcoverFeature[] =
    sand.length > 0 ? [{ id: 'dry-bed', class: 'sand', polygons: sand }] : [];
  const carved: TerrainSemanticTile = {
    ...tile,
    water: courses,
    landcover: [...tile.landcover, ...bars],
  };
  deriveTerrainSemanticTileContentHash(
    tile,
    carved,
    `dry-beds:${grid.source}@${grid.year}>${address.level}/${address.x}/${address.z}`,
  );
  if (terrainSemanticTileChecked(tile)) markTerrainSemanticTileChecked(carved);
  return carved;
}

/**
 * One level for each body of standing water the map holds, the same in every tile that draws it,
 * and the ground under it brought down to that level.
 *
 * A lake's level used to be the lower quartile of the elevation inside its outline, read by each
 * tile on its own. That holds where the elevation data is hydro-flattened (Lake Washington reads
 * 5.1 m at every sample inside it), but much of Mapzen's Terrarium is not: where the radar survey
 * had no return from calm water the hole was filled from the hills around it, and a coastal
 * lagoon took the sea's bathymetry. Lagoa Rodrigo de Freitas in Rio reads -30 m in its west half
 * and climbs to +96 m in its east: its tiles drew it at 2.2, 12.8, 27.9 and 55.6 m, walled off
 * from one another at every tile seam, and between its shore and the hill under its middle the
 * ground rose in cliffs with the shore road stretched down them. Even a lake the data holds flat
 * came out at a different level in each tile (Lago de Sanabria, 998.5 to 1006.6 m), and the
 * sea's rule (water whose floor reaches within 2 m of sea level is the sea) put the Dead Sea's
 * surface 414 m above its shores.
 *
 * So a body's level is worked out once, from the whole body, whichever tile asks:
 * - The body is the polygon's connected piece of its feature (the map's id), read from the
 *   finest feature tiles: from the tile holding it, then across each tile edge one of its pieces
 *   reaches, so a pond costs one tile and a lake the tiles it covers. Past nine tiles it is read
 *   a level up, at most three. Whichever tile of a lake asks, the walk reaches the same tiles, so
 *   every tile reads the same outline, at the same lattice points, on one elevation level.
 * - The level is the interior's lower quartile, as before, where the interior is level (a spread
 *   of 2 m or less between its quartiles). Where it is not, no lake stands above its own shore:
 *   the level is at most the lowest tenth of the dry ground around it, read four elevation cells
 *   out (past what a fill spills over the mapped shore).
 * - A tile coarser than the finest feature tiles takes the level worked out at the finest where a
 *   nearer tile has asked, and otherwise walks the body at its own level: what it needs is mostly
 *   on screen beside it, where the finest tiles of a lake across the view are ground nothing would
 *   draw. A lake the data holds flat reads the same either way.
 * - Where a body mostly borders a larger one, water against water, the two are one surface mapped
 *   in pieces, and it takes the larger one's level (`JOINED_SHORE`). Reservoirs are mapped so: the
 *   pool, and the strip it floods in the wet season as water of its own. Lake Manantali's strip,
 *   between the pool and its islands and shores, read 208.6 to 211.7 m beside a pool at 206.7, and
 *   stood in the lake as sheets of water on walls of earth. (Lake Mead's and Lake Powell's too.)
 *   The larger one may be staged by the host (`authored`): the strip then stands at that level.
 *   Two reservoirs that meet at a dam share little of their shores, and keep their own levels.
 * - At or below the sea's level it is the sea's, unless its shores lie below the sea as well (a
 *   basin like the Dead Sea's, the Caspian's or the Salton Sea's), which keeps its own.
 *
 * The level is kept for each polygon of the tiles this stages (`terrainWaterStageOf`), and
 * `terrainWaterSurfaceHeight` draws it, so the water layer, harbors and wildlife agree. Ground
 * under a staged polygon that stands above its level is brought down to it (`transformHeightfield`,
 * composed before any road grading, in terrain tiles from the feature tiles' finest level on), as
 * hydro-flattened elevation would hold it: the ground drawn up to the shoreline no longer climbs
 * toward a hill or a hole in the middle of the lake. Road grading reads the same leveled ground
 * (`correctReferenceGround`), or its roads would climb the fill again.
 *
 * A fill does not stop at the mapped shore: Lagoa's +91 m fill begins 6 m on the land side of it,
 * reaches three cells (about 50 m) past it along most of the shore and five in a corner, and the
 * ground drawn from it rose 78 m in the last 17 m before the water. So where a body's interior is
 * not level its stage also carries a `bank`, the height of the dry ground around it (the lower quartile of its shore):
 * ground within six elevation cells of the shore stands no higher than that, and for six cells
 * more no higher than a slope rising from it at one in two and steepening to the vertical, so the
 * leveled strip meets the hills behind it without a step. Real ground in that strip is leveled too: beside a body the data
 * holds no surface for, it is no better known. The band is
 * read from the body's pieces in the tile and the eight around it, so tiles that share an edge
 * level it alike.
 *
 * The sea (`ocean`/`sea`) needs no level worked out: it stands at `seaLevel`. The data under it
 * is often a fill all the same. Where the survey of the land stops at the coast, Terrarium fills
 * the sea from a far coarser grid, whose cells beside a high island take in its hills: off
 * Lanikai, Oʻahu, the ground read 1 m on the beach and 48 m at the first sample inside the mapped
 * sea, falling only to 11 m 400 m out, and every ground triangle across the shore climbed those
 * 47 m within one cell, a wall of sand along the beach. At level 12, 3% of the samples inside
 * Oʻahu's mapped sea stood more than 3 m above it (up to 142 m), 7% of Seattle's (up to 53 m),
 * and Sydney's reached 174 m. So ground under mapped sea that stands above `seaLevel` is brought
 * down, in every tile, not only from the finest level on: coarser tiles read the sea from the tile
 * as decoded, unstaged (whether a lake there was staged yet would be timing), and only where their
 * ground reaches within `SEA_BAND` of the sea's level (a tile that never does holds no sea worth
 * waiting for).
 *
 * The map's shore and the survey's do not agree, either way. Along Lanikai the survey ended up to
 * 60 m inside the mapped shore and the fill spilled onto the beach between them; along Ulupaʻu
 * Head the mapped sea reached over the foot of an 85 m cliff. The sea has no one bank to bring
 * them down to, and its shores are cliffs as often as beaches, so both are read against the dry
 * ground just behind the shore (`SEA_SPILL_CELLS` past the last sample in the sea): the sea within
 * `SEA_SHELF_CELLS` of it stands no higher than the highest of that ground nearby, and further out
 * at the sea's level; and beside a sea whose own samples there are a fill, the ground on the
 * spill stands no higher than it either. A fill comes down to the beach it lies on, and a cliff,
 * whose ground behind stands as high, keeps its height. Each tile reads the sea and that ground
 * from the tiles beside it as well, so the two sides of a seam cap it alike.
 *
 * In a low, flat town the host names (`levelGround`, level-ground.ts) none of that is read: every
 * canal, pond and river there stands at the town's one level, whatever its class and in every tile,
 * coarse ones too. Its water cannot be read from the data. Terrarium holds the roofs beside
 * Amsterdam's canals and not the canals, the map mostly tags them as canals (flowing water, below),
 * and it merges a tile's water under one of its ids, a different one in the next tile, so no walk
 * by id leaves the tile it starts in: reaches of one canal stood 2 m apart at each bridge. The
 * ground stands at street height up to a quay's edge, where the shoreline cuts it and the bank
 * closes the drop, and only the bed `QUAY_CELLS` out is brought down. Brought down from the edge
 * itself, the ground drawn across it fell from street to bed within one cell, and pavements and
 * lamps sagged into the canal along every quay.
 *
 * What it leaves as it was: flowing water (a river falls along its length, and a tile's own level
 * suits it), pools and fountains, standing water a host stages itself (`exclude`: an authored
 * level; not the sea, whose ground is leveled whatever it is drawn at), and small ponds wholly
 * inside one tile (a few elevation samples across).
 * Bodies too large to read within nine tiles three levels up (large lakes, which the data holds
 * level, and a city's canals joined to its harbour and river) take a level read the same way from
 * their pieces in one coarse tile, the coarsest they were too large at, so every tile inside it
 * agrees (`windowed`): read from each tile's own piece, Amsterdam's canals stood anywhere from 3 to
 * 10 m, stepping at every tile seam. Every body in tiles more than two levels coarser than the
 * finest feature tiles (a distant view) takes a level read from the tile's own piece.
 *
 * Related files: semantic-client.ts (`terrainWaterSurfaceHeight`, the water mesh),
 * package-semantic-client.ts (wires this into the feature tiles), road-grading.ts (the same
 * one-level reading of the ground for roads), water-shore.ts and water-shoreline.ts (shores and
 * banks).
 *
 * Gotchas:
 * - Bodies are worked out in the package's pyramid frame; the stream's fields may be placed in
 *   another (an Earth view rebases them on a floating origin), so ground is read by its place
 *   within a tile's field, never by absolute position. `transformHeightfield` works in the
 *   stream's frame (its context's origin and tile size) throughout.
 * - Levels live in a WeakMap keyed by polygon object. A transform that rebuilds a staged tile's
 *   water polygons drops their levels, and those polygons fall back to the per-tile reading.
 * - A tile is answered only once its water is staged: it waits for the elevation the body's level
 *   is read from, a few tiles at one level, shared with the tiles around it.
 * - Feature ids are not unique to one body (a multipolygon can hold several lakes), so a body is
 *   the polygons whose bounds touch, not the id.
 */
import {
  type TerrainGroundCapWindow,
  terrainGroundCapsCorrection,
  terrainGroundCapsReader,
} from './ground-caps';
import { Heightfield } from './heightfield';
import {
  type TerrainLevelGround,
  terrainLevelGroundAt,
  terrainLevelGroundCircles,
  terrainLevelGroundNear,
} from './level-ground';
import type { TerrainPackageSemanticSource } from './package-client';
import type { TerrainPyramidHeightSource, TerrainPyramidTileLayerContext } from './pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidTileCount,
  terrainPyramidTileKey,
  terrainPyramidTileSize,
} from './pyramid-types';
import type { TerrainRoadGroundCorrection, TerrainRoadGroundPreparation } from './road-grading';
import { breathe } from './road-separation';
import type {
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainWaterFeature,
} from './semantic-types';

/** A body of standing water's level, resolved for every tile that draws it alike. */
export interface TerrainWaterStage {
  /**
   * The level the water stands at, in metres: where hydro-flattened elevation would hold its
   * ground. Its surface is drawn the renderer's water offset above it. For water at the sea's
   * level, the sea level itself.
   */
  level: number;
  /** At the sea's level: drawn at the sea's datum, as the sea is. */
  sea: boolean;
  /**
   * Where the data under the body is not level (a fill, not a surface): the height of the dry
   * ground around it (the lower quartile of its shore). Ground just past its shore, where a fill
   * spills, is no higher than this.
   */
  bank?: number;
  /** The surface's own height, where it continues water a host stages (`authored`). */
  surface?: number;
  /**
   * How far the whole body reaches, bank to bank along its longer side, in metres, where it was
   * read whole: a tile that cuts a pond in two cannot tell it from the corner of a lake
   * (`waterPond`, water-shore.ts).
   */
  span?: number;
}

/** Heights read inside a body of water and on the dry ground just outside it. */
export interface TerrainWaterStageSamples {
  interior: readonly number[];
  shore: readonly number[];
}

export interface TerrainWaterStagesOptions {
  /**
   * The feature tiles at their own levels (not overzoomed): a body's outline is read from them,
   * from its tile and the tiles across the edges it reaches.
   */
  native: TerrainPackageSemanticSource;
  /** The tiles to stage, at every level the layers read (overzoomed past `sourceMaxLevel`). */
  tiles: TerrainPackageSemanticSource;
  /**
   * The same tiles before anything slow joins them (another archive's streets), for
   * `transformHeightfield`: a terrain tile waits for its water and nothing else (default `tiles`).
   * Their water polygons are staged like `tiles`'.
   */
  ground?: TerrainPackageSemanticSource;
  pyramid: TerrainPyramidDescriptor;
  /** Coarsest and finest levels `native` holds. */
  sourceMinLevel: number;
  sourceMaxLevel: number;
  /**
   * The elevation levels are read from until `transformHeightfield` is first called, whose source
   * is used from then on. Optional: without it, staging waits for that call.
   */
  heights?: TerrainPyramidHeightSource;
  /**
   * Height of the sea, for projected-Earth terrain (see `TerrainSemanticMeshOptions.seaLevel`).
   * Ground under mapped sea that stands above it is brought down to it.
   */
  seaLevel?: number;
  /**
   * Low, flat towns whose water all stands at one level (level-ground.ts); the elevation source is
   * given the same ones. Read as places on the Web Mercator square, which `pyramid` must tile.
   */
  levelGround?: readonly TerrainLevelGround[];
  /** Water the host stages itself (an authored level): left as the tile has it. */
  exclude?: (feature: TerrainWaterFeature) => boolean;
  /**
   * The height a host draws an excluded polygon's surface at, in the tile its `origin` and
   * `tileSize` place: what water mapped beside it as a piece of the same body is drawn at too.
   */
  authored?: (
    feature: TerrainWaterFeature,
    polygon: TerrainSemanticPolygon,
    tile: Pick<TerrainPyramidTileLayerContext, 'origin' | 'tileSize' | 'pyramid'>,
  ) => number | undefined;
  /** Scale of the tiles, fields and levels kept for neighbors (default 1). */
  cacheScale?: number;
}

export interface TerrainWaterStages {
  /** `tiles`, each answered once its standing water is staged (`terrainWaterStageOf`). */
  readonly source: TerrainPackageSemanticSource;
  /**
   * The stream's `transformHeightfield`: ground under staged water brought down to its level,
   * and ground under the sea down to `seaLevel`. Compose it before road and site grading.
   */
  transformHeightfield(
    context: TerrainPyramidTileLayerContext,
    source: TerrainPyramidHeightSource,
  ): Promise<Heightfield>;
  /**
   * Road grading's `correctReferenceGround` (see `TerrainRoadGradingOptions`): the ground under
   * and beside the filled bodies staged so far, leveled as `transformHeightfield` levels it, so
   * roads beside them are graded on that ground rather than on the fill. Undefined over ground no
   * filled body reaches, where road grading keeps its own source.
   */
  correctReferenceGround: TerrainRoadGroundCorrection;
  /**
   * Road grading's `prepareReferenceGround`: works out the caps `correctReferenceGround` hands
   * out over the same box a slice of the thread at a time, so asking for them holds no frame.
   */
  prepareReferenceGround: TerrainRoadGroundPreparation;
  dispose(): void;
}

const stages = new WeakMap<TerrainSemanticPolygon, TerrainWaterStage>();

/** The level staged for a polygon of a tile a `TerrainWaterStages` source answered, if any. */
export function terrainWaterStageOf(
  polygon: TerrainSemanticPolygon,
): TerrainWaterStage | undefined {
  return stages.get(polygon);
}

/** An interior whose quartiles lie this close (metres) is level: the data holds it flat. */
const LEVEL_SPREAD = 2;
/** Water whose level reaches within this of sea level (metres) is at the sea's. */
const SEA_BAND = 2;
/** Ground this little (metres) above a body's level is at it, and left as it is. */
const LEVEL_TOLERANCE = 0.05;
/**
 * How far a fill spills past a mapped shore, in finest elevation cells. Along most of Lagoa's
 * shore it reaches three (ground one to three cells out still read 96 m in places; four out, 44 m
 * at most), and in its north-east corner five.
 */
const SPILL_CELLS = 6;
/**
 * Dry ground is read this many finest elevation cells from a body: past most of a fill's spill,
 * and near enough to be the shore's (its quantiles ignore a corner's spill).
 */
const SHORE_CELLS = 4;
/**
 * Past the spill, ground beside a filled body may rise from its bank this steeply (metres a
 * metre) at first, steepening to the vertical this many cells on (see `bankHeight`), so the
 * leveled strip meets the hills behind it in a slope and never a wall.
 */
const BANK_SLOPE = 0.5;
const BANK_RISE_CELLS = 6;
/**
 * How far the sea's fill may spill onto the land past its mapped shore, in finest elevation
 * cells, past the last sample in the sea. The fill begins where the survey of the land ends, and
 * that shore is not the map's: along Lanikai the survey's last samples (a line at 0 m) lay four to
 * seven of its 9 m cells inside the mapped shore, and between them the fill stood 33 to 56 m on
 * the beach, a cell past which the land read 1 m.
 */
const SEA_SPILL_CELLS = 15;
/** The dry ground behind a spill, this deep in finest cells, that the spill comes down to. */
const SEA_BANK_CELLS = 3;
/**
 * The sea beside a shore whose samples nearby stand this far (metres) above its level is a fill,
 * and so may be the shore. Where the sea's samples hold the sea's level or its bathymetry, the
 * land beside it is the survey's, and a dune higher than the polder behind it keeps its height.
 */
const SEA_FILL = 5;
/**
 * How far inside the mapped sea, in finest cells, the land's own ground may still stand. Where the
 * map's shore lies landward of the survey's, the foot of a cliff is mapped as sea: Ulupaʻu Head's
 * north face, 50 to 85 m, reached three of its 9 m cells inside the mapped shore, and leveled to
 * the sea's it was notched along its whole length. The sea within this of the shore stands no
 * higher than the dry ground behind the shore; further out, at the sea's level.
 */
const SEA_SHELF_CELLS = 8;
/** Fewer dry shore samples than this say nothing about the shore. */
const MIN_SHORE_SAMPLES = 8;

function quantile(sorted: readonly number[], q: number): number {
  return sorted[Math.floor((sorted.length - 1) * q)] as number;
}

/**
 * A body's level from heights read inside it and on the dry ground just outside it (see the
 * module comment). Undefined without any interior height.
 */
export function terrainWaterStageFromSamples(
  samples: TerrainWaterStageSamples,
  seaLevel?: number,
): TerrainWaterStage | undefined {
  const interior = samples.interior.filter(Number.isFinite).sort((a, b) => a - b);
  if (interior.length === 0) return undefined;
  const shore = samples.shore.filter(Number.isFinite).sort((a, b) => a - b);
  const low = quantile(interior, 0.25);
  const spread = quantile(interior, 0.75) - low;
  const shores = shore.length >= MIN_SHORE_SAMPLES;
  // Level in the data: its own. Not level (a fill): no higher than its lowest shores.
  const filled = shores && spread > LEVEL_SPREAD;
  let level = filled ? Math.min(low, quantile(shore, 0.1)) : low;
  let sea = false;
  // At or below the sea: the sea's, unless its shores lie below the sea too (a basin).
  if (
    seaLevel !== undefined &&
    level < seaLevel + SEA_BAND &&
    !(shores && quantile(shore, 0.5) < seaLevel - SEA_BAND)
  ) {
    level = seaLevel;
    sea = true;
  }
  // The bank: the lower quartile of the shore, as near the ground as elevation that measured
  // rooftops and treetops (SRTM's, in a city) comes.
  return filled ? { level, sea, bank: Math.max(level, quantile(shore, 0.25)) } : { level, sea };
}

/** Classes and finer classes of water that is not still: rivers fall along their length. */
const FLOWING: ReadonlySet<string> = new Set([
  'river',
  'riverbank',
  'stream',
  'canal',
  'ditch',
  'drain',
  'brook',
  'rapids',
  'waterfall',
  'tidal_channel',
  'fish_pass',
]);
/** The sea draws at its datum already; pools and fountains stand on what they are built on. */
const UNSTAGED: ReadonlySet<string> = new Set([
  'ocean',
  'sea',
  'swimming_pool',
  'fountain',
  'reflecting_pool',
]);

/** Whether `feature` is standing water this stages (a lake, pond, reservoir, lagoon, basin). */
export function isTerrainStandingWater(feature: TerrainWaterFeature): boolean {
  for (const kind of [feature.class, feature.subclass])
    if (kind !== undefined && (FLOWING.has(kind) || UNSTAGED.has(kind))) return false;
  return true;
}

/** Whether `feature` is the sea, as `terrainWaterSurfaceHeight` draws it at the sea's datum. */
function isSea(feature: TerrainWaterFeature): boolean {
  return feature.class === 'ocean' || feature.class === 'sea';
}

/** A polygon in world X/Z: flat rings (x, z, x, z, ...) and their bounds. */
interface WorldPolygon {
  rings: Float64Array[];
  bounds: [number, number, number, number];
  /** The height a host draws its surface at (`authored`). */
  surface?: number;
}

interface WorldFeature {
  id: string | number | undefined;
  polygons: WorldPolygon[];
  /** Standing water this stages, whose level a smaller body beside it may take. */
  still: boolean;
}

/** How many levels up a body is looked for before it counts as too large to stage whole. */
const MAX_CLIMB = 3;
/** A body is looked for at a level across at most this many of its tiles before going up one. */
const MAX_BODY_TILES = 9;
/**
 * A tile more than this many levels coarser than the finest feature tiles reads each body from its
 * own piece: a distant view would otherwise read tiles it never shows.
 */
const COARSE_GAP = 2;
/** Bodies remembered for one feature id (a map can give a chain of lakes one id). */
const WHOLE_BODIES = 8;
/**
 * A body this much of whose shore is the water of a larger one is a piece of that water (a
 * reservoir's seasonal strip: 0.6 of Lake Manantali's), and stands at its level. A dam between two
 * reservoirs that touch is a small part of either's shore.
 */
const JOINED_SHORE = 0.25;
/** The ground under water that continues an authored surface lies this far (metres) below it. */
const AUTHORED_DEPTH = 0.65;
/** Lattice points across a body's larger side. */
const LATTICE = 48;
/** A pond within one tile narrower than this many finest-level elevation cells is left be. */
const MIN_BODY_CELLS = 4;

const NEVER = new AbortController().signal;

function remember<K, T>(cache: Map<K, T>, key: K, value: T, limit: number): T {
  cache.delete(key);
  cache.set(key, value);
  while (cache.size > limit) cache.delete(cache.keys().next().value as K);
  return value;
}

/** Whether a polygon holds `point`. */
const holds =
  (point: readonly [number, number]) =>
  (polygon: WorldPolygon): boolean =>
    containsPoint(polygon, point[0], point[1]);

function toWorld(
  polygon: TerrainSemanticPolygon,
  origin: readonly [number, number],
  size: number,
): WorldPolygon {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity;
  const rings = [polygon.outer, ...(polygon.holes ?? [])].map((ring) => {
    const flat = new Float64Array(ring.length * 2);
    for (let i = 0; i < ring.length; i++) {
      const [u, v] = ring[i] as [number, number];
      const x = origin[0] + u * size;
      const z = origin[1] + v * size;
      flat[i * 2] = x;
      flat[i * 2 + 1] = z;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    return flat;
  });
  return { rings, bounds: [minX, minZ, maxX, maxZ] };
}

/** Sorted X of every ring edge crossing the row at `z` (even-odd: holes come out as gaps). */
function rowCrossings(polygon: WorldPolygon, z: number, out: number[]): number[] {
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

/**
 * The polygon's edges that reach rows `top`..`bottom` (world Z), four numbers an edge (its ends'
 * X and Z, in the order `rowCrossings` reads them): an edge crosses a row when one end is below it
 * and the other not, so an edge wholly past either end of the band crosses none of its rows.
 */
function bandOf(polygon: WorldPolygon, top: number, bottom: number): Float64Array {
  const outside = (az: number, bz: number): boolean =>
    (az > bottom && bz > bottom) || (az <= top && bz <= top);
  let edges = 0;
  for (const ring of polygon.rings) {
    const count = ring.length / 2;
    for (let i = 0, j = count - 1; i < count; j = i++)
      if (!outside(ring[j * 2 + 1] as number, ring[i * 2 + 1] as number)) edges++;
  }
  const band = new Float64Array(edges * 4);
  let n = 0;
  for (const ring of polygon.rings) {
    const count = ring.length / 2;
    for (let i = 0, j = count - 1; i < count; j = i++) {
      const az = ring[j * 2 + 1] as number,
        bz = ring[i * 2 + 1] as number;
      if (outside(az, bz)) continue;
      band[n++] = ring[j * 2] as number;
      band[n++] = az;
      band[n++] = ring[i * 2] as number;
      band[n++] = bz;
    }
  }
  return band;
}

/** `rowCrossings` over a band of edges (`bandOf`). */
function bandCrossings(band: Float64Array, z: number, out: number[]): number[] {
  out.length = 0;
  for (let k = 0; k < band.length; k += 4) {
    const az = band[k + 1] as number,
      bz = band[k + 3] as number;
    if (az > z === bz > z) continue;
    const ax = band[k] as number,
      bx = band[k + 2] as number;
    out.push(ax + ((z - az) * (bx - ax)) / (bz - az));
  }
  return out.sort((a, b) => a - b);
}

function containsPoint(polygon: WorldPolygon, x: number, z: number): boolean {
  const [minX, minZ, maxX, maxZ] = polygon.bounds;
  if (x < minX || x > maxX || z < minZ || z > maxZ) return false;
  let inside = false;
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const az = ring[j * 2 + 1] as number,
        bz = ring[i * 2 + 1] as number;
      if (az > z === bz > z) continue;
      const ax = ring[j * 2] as number,
        bx = ring[i * 2] as number;
      if (x < ax + ((z - az) * (bx - ax)) / (bz - az)) inside = !inside;
    }
  }
  return inside;
}

/** A point inside the polygon: the middle of the widest span across its middle row. */
function interiorPoint(polygon: WorldPolygon): [number, number] | undefined {
  const z = (polygon.bounds[1] + polygon.bounds[3]) / 2;
  const crossings = rowCrossings(polygon, z, []);
  let best: [number, number] | undefined;
  let width = 0;
  for (let k = 0; k + 1 < crossings.length; k += 2) {
    const span = (crossings[k + 1] as number) - (crossings[k] as number);
    if (span > width) {
      width = span;
      best = [((crossings[k] as number) + (crossings[k + 1] as number)) / 2, z];
    }
  }
  return best;
}

/** A grid of points from (`x0`, `z0`), `step` apart across and `zStep` (default `step`) down. */
interface Lattice {
  x0: number;
  z0: number;
  step: number;
  zStep?: number;
  cols: number;
  rows: number;
}

/** A lattice over `bounds` and `pad` points past them, anchored to multiples of `step`. */
function latticeOver(bounds: readonly number[], step: number, pad: number): Lattice {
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

/** A part of a lattice: `cols` x `rows` of its points from its column `c0` and row `r0`. */
interface LatticeWindow {
  c0: number;
  r0: number;
  cols: number;
  rows: number;
}

/**
 * Mark the lattice points inside any of `polygons` with `mark`. Given a `window`, only its points,
 * into `cells` the window's size: each point is placed as the whole lattice places it, so it is
 * marked exactly as it would be there.
 */
function rasterize(
  lattice: Lattice,
  polygons: readonly WorldPolygon[],
  cells: Uint8Array,
  mark: number,
  window?: LatticeWindow,
): void {
  const { x0, z0, step, cols, rows } = lattice;
  const zStep = lattice.zStep ?? step;
  const left = window?.c0 ?? 0,
    top = window?.r0 ?? 0,
    across = window?.cols ?? cols,
    down = window?.rows ?? rows;
  const crossings: number[] = [];
  for (const polygon of polygons) {
    const [minX, minZ, maxX, maxZ] = polygon.bounds;
    if (maxX < x0 || maxZ < z0 || minX > x0 + cols * step || minZ > z0 + rows * zStep) continue;
    const r0 = Math.max(top, Math.ceil((minZ - z0) / zStep));
    const r1 = Math.min(top + down - 1, Math.floor((maxZ - z0) / zStep));
    if (r0 > r1) continue;
    // Only the edges across the rows drawn: a harbour's outline is thousands of edges, and a
    // block of bank caps beside it is a few hundred rows of one corner of it.
    const band = bandOf(polygon, z0 + r0 * zStep, z0 + r1 * zStep);
    for (let r = r0; r <= r1; r++) {
      bandCrossings(band, z0 + r * zStep, crossings);
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        const c0 = Math.max(left, Math.ceil(((crossings[k] as number) - x0) / step));
        const c1 = Math.min(
          left + across - 1,
          Math.floor(((crossings[k + 1] as number) - x0) / step),
        );
        for (let c = c0; c <= c1; c++) cells[(r - top) * across + c - left] = mark;
      }
    }
  }
}

const INSIDE = 1;
const WET = 2;

/**
 * Lattice points inside the body (`polygons`), and the dry ground around it: points `out` steps
 * from it (counted diagonally too), outside every other water (`others`), and within `shoreClip`
 * when given (a tile's own piece: past its edges the water goes on).
 */
function latticeSamples(
  lattice: Lattice,
  polygons: readonly WorldPolygon[],
  others: readonly WorldPolygon[],
  out: number,
  shoreClip?: readonly number[],
): { interior: [number, number][]; shore: [number, number][] } {
  const { x0, z0, step, cols, rows } = lattice;
  const cells = new Uint8Array(cols * rows);
  rasterize(lattice, others, cells, WET);
  rasterize(lattice, polygons, cells, INSIDE);
  const interior: [number, number][] = [];
  // Steps from the body, out to the ring read as its shore.
  const reach = new Uint8Array(cols * rows);
  let front: number[] = [];
  for (let i = 0; i < cells.length; i++)
    if (cells[i] === INSIDE) {
      interior.push([x0 + (i % cols) * step, z0 + Math.floor(i / cols) * step]);
      reach[i] = 1;
      front.push(i);
    }
  for (let ring = 2; ring <= out + 1 && front.length > 0; ring++) {
    const next: number[] = [];
    for (const i of front) {
      const r = Math.floor(i / cols),
        c = i % cols;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr,
            cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
          const j = rr * cols + cc;
          if (reach[j] !== 0) continue;
          reach[j] = ring;
          next.push(j);
        }
    }
    front = next;
  }
  const shore: [number, number][] = [];
  for (const i of front) {
    if (cells[i] === WET) continue;
    const x = x0 + (i % cols) * step,
      z = z0 + Math.floor(i / cols) * step;
    if (
      shoreClip !== undefined &&
      (x <= (shoreClip[0] as number) ||
        z <= (shoreClip[1] as number) ||
        x >= (shoreClip[2] as number) ||
        z >= (shoreClip[3] as number))
    )
      continue;
    shore.push([x, z]);
  }
  return { interior, shore };
}

function boundsTouch(a: readonly number[], b: readonly number[], margin: number): boolean {
  return (
    (a[0] as number) <= (b[2] as number) + margin &&
    (b[0] as number) <= (a[2] as number) + margin &&
    (a[1] as number) <= (b[3] as number) + margin &&
    (b[1] as number) <= (a[3] as number) + margin
  );
}

/** A body's pieces in one feature tile, and the other standing water there. */
interface ShoreTile {
  /** The tile's square: an edge along or past it is a clip, not a shore. */
  bounds: readonly [number, number, number, number];
  pieces: WorldPolygon[];
  beside: { id: string | number; polygon: WorldPolygon }[];
}

/**
 * The larger standing water a body is a piece of: the one most of its shared shore borders, where
 * that is at least `JOINED_SHORE` of its shore and the other's shore, as far as the body's tiles
 * hold it, is the longer. A feature's separate waters are counted together there, so two adjoining
 * bodies may each find the other the longer: `leadsRing` says which of them keeps its own level. A shore is shared where the map
 * draws both polygons along the same edge, as `coLevelWaterEdges` reads it.
 */
function joinedWater(tiles: readonly ShoreTile[]): Body['joined'] {
  let shore = 0;
  // By feature, and by authored height: one relation may hold the water on both sides of a dam.
  const beside = new Map<
    string,
    {
      id: string | number;
      shared: number;
      shore: number;
      most: number;
      polygon: WorldPolygon;
    }
  >();
  for (const { bounds, pieces, beside: others } of tiles) {
    const clip = (a: number, b: number, low: number, high: number): boolean =>
      (a <= low && b <= low) || (a >= high && b >= high);
    const walk = (polygon: WorldPolygon, each: (key: string, length: number) => void): void => {
      for (const ring of polygon.rings) {
        const n = ring.length / 2;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const ax = ring[j * 2] as number,
            az = ring[j * 2 + 1] as number,
            bx = ring[i * 2] as number,
            bz = ring[i * 2 + 1] as number;
          if (clip(ax, bx, bounds[0], bounds[2]) || clip(az, bz, bounds[1], bounds[3])) continue;
          const forward = ax < bx || (ax === bx && az < bz);
          each(
            forward ? `${ax},${az},${bx},${bz}` : `${bx},${bz},${ax},${az}`,
            Math.hypot(bx - ax, bz - az),
          );
        }
      }
    };
    const edges = new Set<string>();
    for (const piece of pieces)
      walk(piece, (key, length) => {
        edges.add(key);
        shore += length;
      });
    for (const { id, polygon } of others) {
      let shared = 0;
      let length = 0;
      walk(polygon, (key, side) => {
        length += side;
        if (edges.has(key)) shared += side;
      });
      const key = `${id}/${polygon.surface ?? ''}`;
      const known = beside.get(key);
      if (known === undefined)
        beside.set(key, { id, shared, shore: length, most: shared, polygon });
      else {
        known.shared += shared;
        known.shore += length;
        if (shared > known.most) {
          known.most = shared;
          known.polygon = polygon;
        }
      }
    }
  }
  let found: Body['joined'];
  let most = shore * JOINED_SHORE;
  for (const other of beside.values()) {
    if (other.shared === 0 || other.shared < most || other.shore <= shore) continue;
    const seed = interiorPoint(other.polygon);
    if (seed === undefined) continue;
    most = other.shared;
    const { surface } = other.polygon;
    found = { id: other.id, seed, ...(surface === undefined ? {} : { surface }) };
  }
  return found;
}

interface Body {
  polygons: WorldPolygon[];
  /** Every other water polygon of the body's tiles, this body's feature's other pieces too. */
  others: WorldPolygon[];
  /** The larger body of standing water this one is a piece of (`joinedWater`). */
  joined?: { id: string | number; seed: [number, number]; surface?: number };
  bounds: [number, number, number, number];
}

/** A body whose ground is a fill, for the caps road grading reads its ground under. */
interface FilledBody {
  stage: TerrainWaterStage;
  polygons: WorldPolygon[];
  bounds: readonly number[];
  /** Read by a tile coarser than the finest, as this feature: gives way to the finest reading. */
  coarse?: string | number;
}

/** Share one water staging between the feature tiles and the terrain stream. */
export function createTerrainWaterStages(options: TerrainWaterStagesOptions): TerrainWaterStages {
  const { pyramid, sourceMinLevel, sourceMaxLevel, seaLevel } = options;
  const cacheScale = options.cacheScale ?? 1;
  if (!(cacheScale > 0) || !Number.isFinite(cacheScale))
    throw new RangeError('water staging cacheScale must be a positive number');
  const kept = (size: number): number => Math.max(12, Math.round(size * cacheScale));
  let disposed = false;
  const towns = terrainLevelGroundCircles(options.levelGround ?? []);
  /** The stages `townStage` gave: water between quays. */
  const townStages = new WeakSet<TerrainWaterStage>();
  /**
   * The stage of a polygon in one of `levelGround`'s towns: its town's level, whatever the water's
   * class. Not the sea's, which stands at its own, nor a pool's or a fountain's.
   */
  const townStage = (
    feature: TerrainWaterFeature,
    polygon: WorldPolygon,
    origin: readonly [number, number],
    size: number,
    address: TerrainPyramidTileAddress,
  ): TerrainWaterStage | undefined => {
    for (const kind of [feature.class, feature.subclass])
      if (kind !== undefined && UNSTAGED.has(kind)) return undefined;
    if (options.exclude?.(feature)) return undefined;
    const inside = interiorPoint(polygon);
    if (inside === undefined) return undefined;
    const count = terrainPyramidTileCount(address.level);
    const town = terrainLevelGroundAt(
      towns,
      (address.x + (inside[0] - origin[0]) / size) / count,
      (address.z + (inside[1] - origin[1]) / size) / count,
    );
    if (town === undefined) return undefined;
    const stage =
      town.water !== undefined
        ? { level: town.water, sea: false }
        : { level: seaLevel ?? 0, sea: seaLevel !== undefined };
    townStages.add(stage);
    return stage;
  };
  /**
   * The stream's own source, as `transformHeightfield` is handed it. A host's `heights` is often
   * a stand-in that loads only once the stream exists (an Earth view's), and a stream's first
   * tiles are transformed before it does: their ground waited for their water, their water for
   * the stand-in, and the view never opened.
   */
  let streamSource: TerrainPyramidHeightSource | undefined;
  let provideStream!: (source: TerrainPyramidHeightSource) => void;
  const streamReady = new Promise<TerrainPyramidHeightSource>((resolve) => {
    provideStream = resolve;
  });
  /** Each native tile's water in world X/Z, kept for the tiles around it. */
  const waters = new Map<string, Promise<WorldFeature[] | undefined>>();
  const fields = new Map<string, Promise<Heightfield | undefined>>();
  /** Levels of whole bodies, by feature, the level they were read at, and outline. */
  const levels = new Map<string, Promise<TerrainWaterStage | undefined>>();
  /** Bodies staged from the finest feature tiles, by feature, for the coarser tiles beside them. */
  const wholeBodies = new Map<
    string | number,
    { body: Body; stage: Promise<TerrainWaterStage | undefined> }[]
  >();
  /** Filled bodies staged whole, for road grading's ground (`correctReferenceGround`). */
  const filled = new Map<string, FilledBody>();
  /** Coarse bodies that gave way to the finest tiles (`yieldCoarse`), kept out from then on. */
  const yielded = new Map<string, FilledBody>();
  const staged = new WeakMap<TerrainSemanticTile, Promise<void>>();
  /** The finest elevation cell, in world units: the smallest thing levels are read at. */
  const finestCell = terrainPyramidTileSize(pyramid, sourceMaxLevel) / 256;
  /**
   * The caps beside filled bodies that road grading reads its ground under, half a finest cell
   * apart, kept by block (`correctReferenceGround`).
   */
  const capStep = finestCell / 2;
  const capBlocks = createTerrainWaterCapBlocks(
    capStep,
    SPILL_CELLS * finestCell,
    BANK_RISE_CELLS * finestCell,
    kept(512),
  );
  /**
   * The caps' lattice over a box of the stream's (`correctReferenceGround`): over the box and as
   * far past it as a body's reach, read at the nearest point.
   */
  const capFrame = (streamPyramid: TerrainPyramidDescriptor, bounds: readonly number[]) => {
    // The stream's frame to this pyramid's: both tile the same world.
    const scale = pyramid.rootSize / streamPyramid.rootSize;
    const from = streamPyramid.origin;
    const toX = (x: number): number => pyramid.origin[0] + (x - from[0]) * scale;
    const toZ = (z: number): number => pyramid.origin[1] + (z - from[1]) * scale;
    // Only the part the bodies reach is kept: elsewhere the ground stands as it is.
    const reach = (SPILL_CELLS + BANK_RISE_CELLS) * finestCell;
    const pad = Math.ceil(reach / capStep) + 1;
    return {
      origin: [pyramid.origin[0], pyramid.origin[1]] as const,
      from: [from[0], from[1]] as const,
      scale,
      step: capStep,
      i0: Math.floor(toX(bounds[0] as number) / capStep) - pad,
      j0: Math.floor(toZ(bounds[1] as number) / capStep) - pad,
      i1: Math.ceil(toX(bounds[2] as number) / capStep) + pad,
      j1: Math.ceil(toZ(bounds[3] as number) / capStep) + pad,
      block: CAP_BLOCK,
    };
  };
  /** A filled body staged: the caps near it, and near any it pushes out, are worked out again. */
  const fill = (key: string, body: FilledBody): void => {
    if (body.coarse !== undefined && yielded.has(key)) return;
    const gone = [filled.get(key), body];
    filled.delete(key);
    // The finest tiles' outline takes over from the rougher one a distant tile read the body by.
    if (body.coarse === undefined)
      for (const [other, rough] of filled) {
        if (rough.coarse === undefined || !key.startsWith(`${rough.coarse}@`)) continue;
        if (!boundsTouch(rough.bounds, body.bounds, 0)) continue;
        filled.delete(other);
        gone.push(rough);
      }
    filled.set(key, body);
    while (filled.size > kept(64)) {
      const [oldest, value] = filled.entries().next().value as [string, FilledBody];
      filled.delete(oldest);
      gone.push(value);
    }
    for (const changed of gone) if (changed) capBlocks.forget(changed.bounds);
  };

  /**
   * The rough outlines distant tiles read their bodies by give way where the finest tiles stage
   * water inside them, whatever its id there: a map that merges a tile's water names it anew in
   * each. Kept, they went on capping the ground roads are graded on beside water the finest tiles
   * had read otherwise, and a view that came to Amsterdam from afar cut its quays 5 m into the
   * ground they stand on, where one that opened there drew them level.
   */
  const yieldCoarse = (bounds: readonly number[], points: readonly [number, number][]): void => {
    for (const [key, body] of filled) {
      if (body.coarse === undefined || !boundsTouch(body.bounds, bounds, 0)) continue;
      if (!points.some((point) => body.polygons.some(holds(point)))) continue;
      filled.delete(key);
      remember(yielded, key, body, kept(256));
      capBlocks.forget(body.bounds);
    }
  };
  /** A body kept under `key` for a coarse tile is what the finest tiles read as well. */
  const confirm = (key: string): void => {
    const body = filled.get(key) ?? yielded.get(key);
    if (body?.coarse === undefined) return;
    const { coarse: _, ...own } = body;
    yielded.delete(key);
    fill(key, own);
  };

  const waterOf = (level: number, x: number, z: number): Promise<WorldFeature[] | undefined> => {
    const count = terrainPyramidTileCount(level);
    if (x < 0 || z < 0 || x >= count || z >= count) return Promise.resolve(undefined);
    const key = `${level}/${x}/${z}`;
    const known = waters.get(key);
    if (known) return remember(waters, key, known, kept(96));
    const size = terrainPyramidTileSize(pyramid, level);
    const origin: [number, number] = [pyramid.origin[0] + x * size, pyramid.origin[1] + z * size];
    // Never cancelled with the tile that asked: the tiles around it ask for the same.
    const pending = options.native
      .load({ level, x, z }, NEVER)
      .then((tile) =>
        tile?.water.map((feature) => ({
          id: feature.id,
          still: isTerrainStandingWater(feature),
          polygons: (feature.polygons ?? []).map((polygon) => {
            const placed = toWorld(polygon, origin, size);
            if (options.exclude?.(feature) !== true) return placed;
            const surface = options.authored?.(feature, polygon, {
              origin,
              tileSize: size,
              pyramid,
            });
            return { ...placed, surface: surface ?? Number.NaN };
          }),
        })),
      )
      .catch(() => undefined);
    void pending.then((value) => {
      if (value === undefined && waters.get(key) === pending) waters.delete(key);
    });
    return remember(waters, key, pending, kept(96));
  };

  /** Walks in flight or done, by feature, level and the seed's tile and polygon there. */
  const walks = new Map<string, Promise<Body | 'large' | undefined>>();

  /**
   * The body of feature `id` holding `seed`, read at `level`: from the seed's tile, and from the
   * tile across each edge one of its pieces reaches (a tile's pieces run to its buffer there), so
   * a pond costs its one tile and a lake the tiles it covers, the same tiles whichever of them it
   * starts from. Its pieces are joined where their bounds touch (clipped pieces overlap by the
   * buffer). `large` past MAX_BODY_TILES; undefined when no piece of it holds the seed there.
   */
  const bodyFrom = async (
    id: string | number,
    level: number,
    seed: readonly [number, number],
  ): Promise<Body | 'large' | undefined> => {
    const size = terrainPyramidTileSize(pyramid, level);
    const sx = Math.floor((seed[0] - pyramid.origin[0]) / size);
    const sz = Math.floor((seed[1] - pyramid.origin[1]) / size);
    const first = await waterOf(level, sx, sz);
    const pieces = (first ?? []).filter((feature) => feature.id === id).flatMap((f) => f.polygons);
    const startIndex = pieces.findIndex((polygon) => containsPoint(polygon, seed[0], seed[1]));
    if (startIndex < 0) return undefined;
    const key = `${id}@${level}/${sx}/${sz}#${startIndex}`;
    const known = walks.get(key);
    if (known) return remember(walks, key, known, kept(256));
    const walk = (async (): Promise<Body | 'large'> => {
      const reach = size / 64 + size / 512;
      const tiles = new Map<string, WorldFeature[]>([[`${sx}/${sz}`, first ?? []]]);
      const body: { polygon: WorldPolygon; x: number; z: number }[] = [
        { polygon: pieces[startIndex] as WorldPolygon, x: sx, z: sz },
      ];
      const join = size / 512;
      let grown = 0;
      for (;;) {
        // Tiles across the edges the body's pieces reach.
        const wanted = new Set<string>();
        for (const { polygon, x, z } of body) {
          const west = pyramid.origin[0] + x * size;
          const north = pyramid.origin[1] + z * size;
          const [minX, minZ, maxX, maxZ] = polygon.bounds;
          const dx = [minX <= west + reach ? -1 : 0, maxX >= west + size - reach ? 1 : 0];
          const dz = [minZ <= north + reach ? -1 : 0, maxZ >= north + size - reach ? 1 : 0];
          for (const ox of new Set([0, ...dx]))
            for (const oz of new Set([0, ...dz])) {
              const next = `${x + ox}/${z + oz}`;
              if (!tiles.has(next)) wanted.add(next);
            }
        }
        if (wanted.size === 0) break;
        if (tiles.size + wanted.size > MAX_BODY_TILES) return 'large';
        const loaded = await Promise.all(
          [...wanted].map(async (next) => {
            const [x, z] = next.split('/').map(Number) as [number, number];
            return { next, water: (await waterOf(level, x, z)) ?? [] };
          }),
        );
        for (const { next, water } of loaded) tiles.set(next, water);
        // Grow the body over every piece of the feature now read.
        const candidates: { polygon: WorldPolygon; x: number; z: number }[] = [];
        for (const [next, water] of tiles) {
          const [x, z] = next.split('/').map(Number) as [number, number];
          for (const feature of water)
            if (feature.id === id)
              for (const polygon of feature.polygons)
                if (!body.some((member) => member.polygon === polygon))
                  candidates.push({ polygon, x, z });
        }
        for (let grew = true; grew; ) {
          grew = false;
          for (let i = candidates.length - 1; i >= 0; i--) {
            const candidate = candidates[i] as (typeof candidates)[number];
            if (!body.some((m) => boundsTouch(m.polygon.bounds, candidate.polygon.bounds, join)))
              continue;
            body.push(candidate);
            candidates.splice(i, 1);
            grew = true;
          }
        }
        if (++grown > MAX_BODY_TILES) return 'large';
      }
      const polygons = body.map((member) => member.polygon);
      const others: WorldPolygon[] = [];
      for (const water of tiles.values())
        for (const feature of water)
          for (const polygon of feature.polygons)
            if (!polygons.includes(polygon)) others.push(polygon);
      const bounds: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const { bounds: b } of polygons) {
        bounds[0] = Math.min(bounds[0], b[0]);
        bounds[1] = Math.min(bounds[1], b[1]);
        bounds[2] = Math.max(bounds[2], b[2]);
        bounds[3] = Math.max(bounds[3], b[3]);
      }
      const shores: ShoreTile[] = [];
      for (const [next, water] of tiles) {
        const [x, z] = next.split('/').map(Number) as [number, number];
        const pieces = body.filter((m) => m.x === x && m.z === z).map((m) => m.polygon);
        if (pieces.length === 0) continue;
        const west = pyramid.origin[0] + x * size,
          north = pyramid.origin[1] + z * size;
        shores.push({
          bounds: [west, north, west + size, north + size],
          pieces,
          beside: water.flatMap((feature) =>
            feature.still && feature.id !== undefined && feature.id !== id
              ? feature.polygons
                  // Staged by the host at a height it does not say.
                  .filter(({ surface }) => !Number.isNaN(surface))
                  .map((polygon) => ({ id: feature.id as string | number, polygon }))
              : [],
          ),
        });
      }
      const joined = joinedWater(shores);
      return { polygons, others, bounds, ...(joined ? { joined } : {}) };
    })();
    void walk.catch(() => walks.delete(key));
    return remember(walks, key, walk, kept(256));
  };

  /** An elevation field: from the stream's source once known, until then whichever answers. */
  const fieldOf = (address: TerrainPyramidTileAddress): Promise<Heightfield | undefined> => {
    const key = terrainPyramidTileKey(address);
    const known = fields.get(key);
    if (known) return remember(fields, key, known, kept(48));
    const fromStream = (): Promise<Heightfield | undefined> =>
      streamReady.then((source) => source.load(address, NEVER));
    const pending = (
      streamSource !== undefined
        ? streamSource.load(address, NEVER)
        : options.heights !== undefined
          ? Promise.race([fromStream(), options.heights.load(address, NEVER)])
          : fromStream()
    ).catch(() => undefined);
    void pending.then((value) => {
      if (value === undefined && fields.get(key) === pending) fields.delete(key);
    });
    return remember(fields, key, pending, kept(48));
  };

  /**
   * The ground over `bounds` (this pyramid's frame) on one elevation level. Each point is read at
   * the same place within its tile's field, whatever frame the source's fields are placed in: an
   * Earth view's stream rebases its fields on a floating origin, and positions taken from the
   * package's pyramid read the ground somewhere else. Undefined when that level has nothing there.
   */
  const groundOver = async (
    bounds: readonly number[],
    level: number,
  ): Promise<((x: number, z: number) => number) | undefined> => {
    const size = terrainPyramidTileSize(pyramid, level);
    const count = terrainPyramidTileCount(level);
    const column = (x: number): number =>
      Math.max(0, Math.min(count - 1, Math.floor((x - pyramid.origin[0]) / size)));
    const row = (z: number): number =>
      Math.max(0, Math.min(count - 1, Math.floor((z - pyramid.origin[1]) / size)));
    const tiles = new Map<number, Heightfield>();
    const wanted: Promise<void>[] = [];
    for (let z = row(bounds[1] as number); z <= row(bounds[3] as number); z++)
      for (let x = column(bounds[0] as number); x <= column(bounds[2] as number); x++)
        wanted.push(
          fieldOf({ level, x, z }).then((field) => {
            if (field) tiles.set(z * count + x, field);
          }),
        );
    await Promise.all(wanted);
    if (tiles.size === 0) return undefined;
    const fallback = tiles.values().next().value as Heightfield;
    return (x, z) => {
      const cx = column(x),
        cz = row(z);
      const field = tiles.get(cz * count + cx) ?? fallback;
      const u = (x - pyramid.origin[0]) / size - cx;
      const v = (z - pyramid.origin[1]) / size - cz;
      return field.sampleHeight(
        field.origin[0] + u * field.worldSize[0],
        field.origin[1] + v * field.worldSize[1],
      );
    };
  };

  /** A body's level from the lattice over it, on the elevation level for `level`'s tiles. */
  const measure = async (
    polygons: readonly WorldPolygon[],
    others: readonly WorldPolygon[],
    bounds: readonly number[],
    level: number,
    shoreClip?: readonly number[],
  ): Promise<TerrainWaterStage | undefined> => {
    const side = Math.max(
      (bounds[2] as number) - (bounds[0] as number),
      (bounds[3] as number) - (bounds[1] as number),
    );
    const step = Math.max(side / LATTICE, finestCell / 2);
    // Dry ground two elevation cells out, or one lattice step on a larger body.
    const out = Math.max(1, Math.ceil((SHORE_CELLS * finestCell) / step));
    const lattice = latticeOver(bounds, step, out + 2);
    const { interior, shore } = latticeSamples(lattice, polygons, others, out, shoreClip);
    if (interior.length === 0) return undefined;
    // One elevation level for the body, whichever tile asks: as road grading reads its ground.
    const elevation = Math.max(pyramid.minLevel, Math.min(level, pyramid.maxLevel - 2));
    const ground = await groundOver(
      [lattice.x0, lattice.z0, lattice.x0 + lattice.cols * step, lattice.z0 + lattice.rows * step],
      elevation,
    );
    if (ground === undefined) return undefined;
    return terrainWaterStageFromSamples(
      {
        interior: interior.map(([x, z]) => ground(x, z)),
        shore: shore.map(([x, z]) => ground(x, z)),
      },
      seaLevel,
    );
  };

  /**
   * The level of the body `polygon` (feature `feature`) belongs to, for the tile at `address`:
   * read from the whole body where it can be found, else from the tile's own piece.
   */
  const resolve = async (
    feature: TerrainWaterFeature,
    polygon: WorldPolygon,
    tileWater: readonly WorldPolygon[],
    address: TerrainPyramidTileAddress,
    tileBounds: readonly number[],
  ): Promise<TerrainWaterStage | undefined> => {
    const seed = interiorPoint(polygon);
    if (seed === undefined) return undefined;
    const own = (): Promise<TerrainWaterStage | undefined> => {
      const size = terrainPyramidTileSize(pyramid, address.level);
      const inset = size / 64;
      return measure(
        [polygon],
        tileWater.filter((other) => other !== polygon),
        [
          Math.max(polygon.bounds[0], tileBounds[0] as number),
          Math.max(polygon.bounds[1], tileBounds[1] as number),
          Math.min(polygon.bounds[2], tileBounds[2] as number),
          Math.min(polygon.bounds[3], tileBounds[3] as number),
        ],
        address.level,
        [
          (tileBounds[0] as number) + inset,
          (tileBounds[1] as number) + inset,
          (tileBounds[2] as number) - inset,
          (tileBounds[3] as number) - inset,
        ],
      );
    };
    const id = feature.id;
    // A tile far coarser than the feature tiles' finest reads its own piece: walking the body
    // there would read tiles a distant view never shows.
    if (id === undefined || address.level < sourceMaxLevel - COARSE_GAP) return own();
    return (await bodyStage(id, seed, address.level)) ?? own();
  };

  /**
   * The whole body of feature `id` holding `seed`, for a tile at `asked`, the level it was read at
   * and the key its stage is kept under; or the coarsest level it was too large at.
   */
  const wholeBody = async (
    id: string | number,
    seed: readonly [number, number],
    asked: number,
  ): Promise<
    { body: Body; level: number; key: string } | { body?: undefined; largeAt?: number }
  > => {
    // The body as the tile's own level has it (the finest feature tiles', for a tile at least as
    // fine), or a level up while it spans too many. A coarser tile used to walk the finest tiles
    // too, ground far past the view that nothing would draw: a first view of Seattle read about a
    // hundred of them, 8 to 50 km away, for Lake Washington, Lake Sammamish and the Sound's bays.
    let found: Body | undefined;
    let largeAt: number | undefined;
    const start = Math.min(asked, sourceMaxLevel);
    let level = start;
    for (; level >= Math.max(sourceMinLevel, start - MAX_CLIMB); level--) {
      const body = await bodyFrom(id, level, seed);
      if (body === undefined) break;
      if (body === 'large') {
        largeAt = level;
        continue;
      }
      found = body;
      break;
    }
    if (found === undefined) return largeAt === undefined ? {} : { largeAt };
    const key = `${id}@${level}:${found.bounds.map((v) => Math.round(v)).join(',')}`;
    return { body: found, level, key };
  };

  /**
   * Whether the body kept under `key` stands at its own level though it borders larger water. Two
   * bodies that share a bank can each find the other the longer (`joinedWater`), and a ring of them
   * each the next. Every body waits for the one it joins: over
   * Caracas two did, for ever, and no ground beside them loaded. The first of such a ring by key is
   * the one the rest take their level from, whichever of them is asked for first.
   */
  const leadsRing = async (key: string, body: Body, asked: number): Promise<boolean> => {
    const ring = [key];
    for (let next = body.joined; next !== undefined && next.surface === undefined; ) {
      const at = await wholeBody(next.id, next.seed, asked);
      if (at.body === undefined) return false;
      if (at.key === key) return ring.every((other) => key <= other);
      // A ring further on, that this body only hangs from: its own leader breaks it.
      if (ring.includes(at.key)) return false;
      ring.push(at.key);
      next = at.body.joined;
    }
    return false;
  };

  /** The level of the body of feature `id` holding `seed`, for a tile at `asked`. */
  const bodyStage = async (
    id: string | number,
    seed: readonly [number, number],
    asked: number,
  ): Promise<TerrainWaterStage | undefined> => {
    // A coarser tile draws the level already worked out at the finest for the body, if a tile
    // nearer the camera has asked: the two meet at a seam.
    const coarse = asked < sourceMaxLevel;
    if (coarse) {
      const near = wholeBodies.get(id)?.find(({ body }) => body.polygons.some(holds(seed)));
      if (near !== undefined) return near.stage;
    }
    const at = await wholeBody(id, seed, asked);
    if (at.body === undefined)
      return at.largeAt === undefined ? undefined : windowed(id, seed, at.largeAt, coarse);
    const { body: whole, level, key } = at;
    const known = levels.get(key);
    if (known) return remember(levels, key, known, kept(512));
    const [minX, minZ, maxX, maxZ] = whole.bounds as [number, number, number, number];
    const span = Math.max(maxX - minX, maxZ - minZ);
    const pending = (async (): Promise<TerrainWaterStage | undefined> => {
      const read = measure(whole.polygons, whole.others, whole.bounds, level).then(
        (stage) => stage && { ...stage, span },
      );
      if (whole.joined === undefined || (await leadsRing(key, whole, asked))) return read;
      // A piece of a larger body: that body's level, over the bank its own shores read.
      const { id: larger, seed: inside, surface } = whole.joined;
      const [own, joined]: (TerrainWaterStage | undefined)[] = await Promise.all([
        read,
        surface === undefined
          ? bodyStage(larger, inside, asked)
          : { level: surface - AUTHORED_DEPTH, sea: false, surface },
      ]);
      if (joined === undefined || joined.bank !== undefined || own?.bank === undefined)
        return joined ?? own;
      return { ...joined, bank: Math.max(joined.level, own.bank) };
    })();
    if (!coarse) {
      const bodies = wholeBodies.get(id) ?? [];
      bodies.push({ body: whole, stage: pending });
      if (bodies.length > WHOLE_BODIES) bodies.shift();
      remember(wholeBodies, id, bodies, kept(256));
    }
    void pending.then((stage) => {
      if (stage?.bank !== undefined && !disposed)
        fill(key, {
          stage,
          polygons: whole.polygons,
          bounds: whole.bounds,
          ...(coarse ? { coarse: id } : {}),
        });
    });
    void pending.then((value) => {
      if (value === undefined && levels.get(key) === pending) levels.delete(key);
    });
    return remember(levels, key, pending, kept(512));
  };

  /**
   * A body too large to stage whole (a city's canals joined to its harbour and river, a delta's
   * waterways), read from its pieces in one coarse tile: the tile at `level` holding `seed`, the
   * coarsest level the walk found the body too large at (its water read already). Every tile of
   * the body inside that coarse tile reads the same level, from far more of it than one tile
   * holds. Read from each tile's own piece instead, Amsterdam's canals, which Terrarium holds at
   * anything from 3 to 10 m, stood at a different level in every tile near the camera: strips of
   * water stepping up and down at each tile seam along and across them. Undefined when the coarse
   * tile holds none of it.
   */
  const windowed = async (
    id: string | number,
    seed: readonly [number, number],
    level: number,
    coarse: boolean,
  ): Promise<TerrainWaterStage | undefined> => {
    const size = terrainPyramidTileSize(pyramid, level);
    const sx = Math.floor((seed[0] - pyramid.origin[0]) / size);
    const sz = Math.floor((seed[1] - pyramid.origin[1]) / size);
    const key = `${id}@${level}/${sx}/${sz}:window`;
    const known = levels.get(key);
    if (known) {
      if (!coarse)
        void known.then(() => {
          if (!disposed) confirm(key);
        });
      return remember(levels, key, known, kept(512));
    }
    const water = (await waterOf(level, sx, sz)) ?? [];
    const polygons = water.filter((feature) => feature.id === id).flatMap((f) => f.polygons);
    if (polygons.length === 0) return undefined;
    const others = water.filter((feature) => feature.id !== id).flatMap((f) => f.polygons);
    const west = pyramid.origin[0] + sx * size,
      north = pyramid.origin[1] + sz * size;
    const bounds: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const { bounds: b } of polygons) {
      bounds[0] = Math.min(bounds[0], b[0]);
      bounds[1] = Math.min(bounds[1], b[1]);
      bounds[2] = Math.max(bounds[2], b[2]);
      bounds[3] = Math.max(bounds[3], b[3]);
    }
    bounds[0] = Math.max(bounds[0], west);
    bounds[1] = Math.max(bounds[1], north);
    bounds[2] = Math.min(bounds[2], west + size);
    bounds[3] = Math.min(bounds[3], north + size);
    const inset = size / 64;
    const pending = measure(polygons, others, bounds, level, [
      west + inset,
      north + inset,
      west + size - inset,
      north + size - inset,
    ]);
    void pending.then((stage) => {
      if (stage?.bank !== undefined && !disposed)
        fill(key, { stage, polygons, bounds, ...(coarse ? { coarse: id } : {}) });
    });
    void pending.then((value) => {
      if (value === undefined && levels.get(key) === pending) levels.delete(key);
    });
    return remember(levels, key, pending, kept(512));
  };

  /** Stage a tile's standing water, once per tile object. */
  const stage = (tile: TerrainSemanticTile, address: TerrainPyramidTileAddress): Promise<void> => {
    const known = staged.get(tile);
    if (known) return known;
    const work = (async (): Promise<void> => {
      const size = terrainPyramidTileSize(pyramid, address.level);
      const origin: [number, number] = [
        pyramid.origin[0] + address.x * size,
        pyramid.origin[1] + address.z * size,
      ];
      const tileBounds = [origin[0], origin[1], origin[0] + size, origin[1] + size];
      const world = tile.water.map((feature) =>
        (feature.polygons ?? []).map((polygon) => toWorld(polygon, origin, size)),
      );
      const tileWater = world.flat();
      const edge = size / 256;
      const pending: Promise<void>[] = [];
      const inTown = terrainLevelGroundNear(towns, address).length > 0;
      for (const [f, feature] of tile.water.entries()) {
        if (inTown)
          for (const [p, polygon] of (feature.polygons ?? []).entries()) {
            const shape = world[f]?.[p] as WorldPolygon;
            const level = townStage(feature, shape, origin, size, address);
            if (level !== undefined) stages.set(polygon, level);
          }
        if (!feature.polygons?.length || !isTerrainStandingWater(feature)) continue;
        if (options.exclude?.(feature)) continue;
        for (const [p, polygon] of feature.polygons.entries()) {
          if (stages.has(polygon)) continue;
          const shape = world[f]?.[p] as WorldPolygon;
          const [minX, minZ, maxX, maxZ] = shape.bounds;
          // A pond within the tile a few elevation cells across: too small to read a level for.
          const clipped =
            minX <= origin[0] + edge ||
            minZ <= origin[1] + edge ||
            maxX >= origin[0] + size - edge ||
            maxZ >= origin[1] + size - edge;
          if (!clipped && Math.max(maxX - minX, maxZ - minZ) < finestCell * MIN_BODY_CELLS)
            continue;
          pending.push(
            resolve(feature, shape, tileWater, address, tileBounds).then(
              (level) => {
                if (level !== undefined && !disposed) stages.set(polygon, level);
              },
              () => undefined,
            ),
          );
        }
      }
      await Promise.all(pending);
      if (disposed || address.level < sourceMaxLevel) return;
      const wet = tile.water.flatMap((feature, f) =>
        isSea(feature)
          ? []
          : (world[f] ?? []).flatMap((shape) => {
              const inside = interiorPoint(shape);
              return inside === undefined ? [] : [inside];
            }),
      );
      if (wet.length > 0) yieldCoarse(tileBounds, wet);
    })();
    staged.set(tile, work);
    return work;
  };

  const staging = (tiles: TerrainPackageSemanticSource): TerrainPackageSemanticSource => ({
    async load(address, signal) {
      const tile = await tiles.load(address, signal);
      if (tile === undefined || disposed || tile.water.length === 0) return tile;
      // Shared with every reader of the tile: never cancelled with the one that asked.
      await stage(tile, address);
      return tile;
    },
  });
  const source = staging(options.tiles);
  const ground = options.ground === undefined ? source : staging(options.ground);
  // The same tiles unstaged, for the sea in tiles coarser than the finest.
  const unstaged = options.ground ?? options.tiles;
  const sea: TerrainWaterStage | undefined =
    seaLevel === undefined ? undefined : { level: seaLevel, sea: true };

  return {
    source,
    async transformHeightfield(context, heightSource) {
      if (streamSource === undefined) {
        streamSource = heightSource;
        provideStream(heightSource);
      }
      const { heightfield, address, origin, tileSize, signal } = context;
      if (disposed || signal.aborted) return heightfield;
      // From the feature tiles' finest level on, a terrain tile waits here for its feature tile
      // staged. Coarser ones, a city's dense tiles a view loads first, waited up to 2.7 s each
      // over Seattle and held its arrival 10 s: they level only the sea, read from the tile as
      // decoded, and wait for it only where their ground reaches the sea's level.
      const fine = address.level >= sourceMaxLevel;
      if (!fine && (sea === undefined || heightfield.heightExtent().min > sea.level + SEA_BAND))
        return heightfield;
      const tile = await (fine ? ground : unstaged).load(address, signal);
      if (tile === undefined || signal.aborted) return heightfield;
      const pieces: LeveledPiece[] = [];
      const seaPolygons: WorldPolygon[] = [];
      for (const feature of tile.water) {
        // Whatever a host draws the sea at, its ground belongs at or below the sea's level. And
        // `exclude` is read by feature, which the whole sea shares: Protomaps' ocean is feature 1
        // everywhere, and the Earth pack's stage for the Saint Petersburg flood barrier, keyed 1,
        // excluded the sea around Oʻahu.
        if (sea !== undefined && isSea(feature)) {
          for (const polygon of feature.polygons ?? [])
            seaPolygons.push(toWorld(polygon, origin, tileSize));
          continue;
        }
        // A coarser tile's lakes are left be: whether one was staged yet would be timing.
        if (!fine) continue;
        for (const polygon of feature.polygons ?? []) {
          const stage = stages.get(polygon);
          if (stage !== undefined)
            pieces.push({
              polygon: toWorld(polygon, origin, tileSize),
              stage,
              quay: townStages.has(stage),
            });
        }
      }
      if (pieces.length === 0 && seaPolygons.length === 0) return heightfield;
      // A filled body's shore band, read from its pieces in this tile and the eight around it,
      // so tiles that share an edge band it alike. Pieces are matched by their stage's values: a
      // body measured again after its level left the cache is the same body.
      const banks = new Map<string, { stage: TerrainWaterStage; polygons: WorldPolygon[] }>();
      for (const { stage } of pieces)
        if (stage.bank !== undefined) banks.set(stageKey(stage), { stage, polygons: [] });
      if (banks.size > 0) {
        const count = terrainPyramidTileCount(address.level);
        const around: Promise<void>[] = [];
        for (let dz = -1; dz <= 1; dz++)
          for (let dx = -1; dx <= 1; dx++) {
            const x = address.x + dx,
              z = address.z + dz;
            if (x < 0 || z < 0 || x >= count || z >= count) continue;
            const corner: [number, number] = [origin[0] + dx * tileSize, origin[1] + dz * tileSize];
            around.push(
              (dx === 0 && dz === 0
                ? Promise.resolve(tile)
                : ground.load({ level: address.level, x, z }, signal)
              ).then((neighbor) => {
                for (const feature of neighbor?.water ?? [])
                  for (const polygon of feature.polygons ?? []) {
                    const stage = stages.get(polygon);
                    if (stage?.bank === undefined) continue;
                    banks.get(stageKey(stage))?.polygons.push(toWorld(polygon, corner, tileSize));
                  }
              }),
            );
          }
        await Promise.all(around);
        if (signal.aborted) return heightfield;
      }
      // The finest elevation cell, in this tile's frame.
      const cell = (finestCell * tileSize) / terrainPyramidTileSize(pyramid, address.level);
      // The sea and its shore (see `levelGround`): its polygons here and in each tile beside this
      // one they come near, and those tiles' ground as the stream's source holds it, so the tiles
      // on either side of a seam cap its samples alike.
      let shore: SeaShore | undefined;
      // Ground nowhere above the sea's level (the open sea, as a package holds it) has nothing to
      // bring down.
      if (
        sea !== undefined &&
        seaPolygons.length > 0 &&
        heightfield.heightExtent().max > sea.level + LEVEL_TOLERANCE
      ) {
        const { pad } = seaShoreReach(heightfield, cell);
        const margin = pad * Math.max(heightfield.cellSize[0], heightfield.cellSize[1]);
        const count = terrainPyramidTileCount(address.level);
        const polygons = [...seaPolygons];
        const fields = new Map<number, Heightfield>([[4, heightfield]]);
        const around: Promise<void>[] = [];
        for (let dz = -1; dz <= 1; dz++)
          for (let dx = -1; dx <= 1; dx++) {
            const x = address.x + dx,
              z = address.z + dz;
            if ((dx === 0 && dz === 0) || x < 0 || z < 0 || x >= count || z >= count) continue;
            const corner: [number, number] = [origin[0] + dx * tileSize, origin[1] + dz * tileSize];
            const square = [corner[0], corner[1], corner[0] + tileSize, corner[1] + tileSize];
            if (!seaPolygons.some((polygon) => boundsTouch(polygon.bounds, square, margin)))
              continue;
            const neighbor = { level: address.level, x, z };
            // A neighbor that cannot be read leaves its side of the band to this tile's own data.
            around.push(
              unstaged.load(neighbor, signal).then(
                (next) => {
                  for (const feature of next?.water ?? [])
                    if (isSea(feature))
                      for (const polygon of feature.polygons ?? [])
                        polygons.push(toWorld(polygon, corner, tileSize));
                },
                () => undefined,
              ),
              fieldOf(neighbor).then((field) => {
                if (field) fields.set((dz + 1) * 3 + dx + 1, field);
              }),
            );
          }
        await Promise.all(around);
        if (signal.aborted) return heightfield;
        shore = { level: sea.level, polygons, fields };
      }
      return levelGround(heightfield, pieces, [...banks.values()], cell, shore);
    },
    async prepareReferenceGround(streamPyramid, bounds, signal) {
      if (filled.size === 0 || disposed || signal?.aborted) return;
      const { i0, j0, i1, j1 } = capFrame(streamPyramid, bounds);
      await capBlocks.prepare(
        i0,
        j0,
        i1,
        j1,
        () => filled.values(),
        () => disposed || signal?.aborted === true,
      );
    },
    correctReferenceGround(streamPyramid, bounds, read) {
      if (filled.size === 0) return undefined;
      const frame = capFrame(streamPyramid, bounds);
      const { i0, j0, i1, j1 } = frame;
      // Read here only, at a few places (a tunnel's approaches over a box 1.5 km across): each
      // block is worked out when a point in it is first read. The same blocks, read the same way.
      if (read?.readOnly === true) {
        const windowAt = capBlocks.reader(i0, j0, i1, j1, filled.values());
        return windowAt && terrainGroundCapsReader(frame, windowAt);
      }
      const windows = capBlocks.over(i0, j0, i1, j1, filled.values());
      if (windows === undefined) return undefined;
      // As data, so road grading can hand the correction to the elevation worker (ground-caps.ts).
      return terrainGroundCapsCorrection({ ...frame, windows });
    },
    dispose() {
      disposed = true;
      waters.clear();
      fields.clear();
      levels.clear();
      filled.clear();
      yielded.clear();
      capBlocks.clear();
    },
  };
}

/**
 * Distances (world units) from the cells marked INSIDE, by a chamfer transform: 0 inside them,
 * and within 8% of the true distance outside.
 */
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

/**
 * The greatest of each value and those within `radius` of it along its line: `lines` lines of
 * `length` values, `stride` apart along a line and `lineStep` apart from line to line. Van Herk
 * and Gil-Werman's: three comparisons a value whatever the radius (a sea's shore band on a
 * tile three levels finer than its elevation looks some 70 samples each way). Values are mostly
 * nothing (-Infinity) away from a shore, and only the stretch of each line within `radius` of
 * something is worked: over a coastal tile's whole padded lattice, four passes held 6 ms a tile.
 * @internal Exported for its reference test.
 */
export function slidingMax(
  values: Float32Array,
  lines: number,
  length: number,
  lineStep: number,
  stride: number,
  radius: number,
): Float32Array {
  const none = Number.NEGATIVE_INFINITY;
  const out = new Float32Array(values.length).fill(none);
  const size = 2 * radius + 1;
  // Each line with `radius` of nothing at either end, so every window is whole (value i is at
  // k = i + radius, and output i's window is k = i to i + 2 radius): block maxima from each
  // block's start (`ahead`) and to its end (`back`), blocks `size` long from k = 0.
  const span = length + 2 * radius;
  const ahead = new Float32Array(span);
  const back = new Float32Array(span);
  for (let line = 0; line < lines; line++) {
    const base = line * lineStep;
    let first = -1,
      last = -1;
    for (let i = 0; i < length; i++)
      if ((values[base + i * stride] as number) !== none) {
        if (first < 0) first = i;
        last = i;
      }
    if (first < 0) continue;
    const from = Math.max(0, first - radius),
      to = Math.min(length - 1, last + radius);
    // Whole blocks around the windows of outputs `from` to `to`.
    const start = from - (from % size);
    const end = Math.min(span - 1, to + 2 * radius - ((to + 2 * radius) % size) + size - 1);
    for (let k = start; k <= end; k++) {
      const i = k - radius;
      const value = i < 0 || i >= length ? none : (values[base + i * stride] as number);
      ahead[k] = k === start ? value : Math.max(ahead[k - 1] as number, value);
      if (k % size === 0) ahead[k] = value;
    }
    for (let k = end; k >= start; k--) {
      const i = k - radius;
      const value = i < 0 || i >= length ? none : (values[base + i * stride] as number);
      back[k] = k === end || (k + 1) % size === 0 ? value : Math.max(back[k + 1] as number, value);
    }
    for (let i = from; i <= to; i++)
      out[base + i * stride] = Math.max(back[i] as number, ahead[i + 2 * radius] as number);
  }
  return out;
}

/**
 * The most ground may stand `out` from a filled body's shore: its bank across the spill, then a
 * slope of BANK_SLOPE steepening to the vertical `rise` further on. A cap that stopped at a
 * finite height there stood the hill behind it on a wall wherever the hill was higher (Lagoa's
 * Cantagalo); this one meets any ground before it ends.
 */
function bankHeight(bank: number, out: number, spill: number, rise: number): number {
  const past = Math.max(0, out) - spill;
  if (past <= 0) return bank;
  if (past >= rise) return Infinity;
  return bank + (BANK_SLOPE * past) / (1 - past / rise);
}

/** Where road grading's ground stands capped beside filled bodies (`terrainWaterBankCaps`). */
interface BankCaps {
  /** The window of the lattice the bodies reach; every point outside it is uncapped. */
  c0: number;
  r0: number;
  cols: number;
  rows: number;
  /** The highest the ground may stand at each point of the window, row by row (Infinity: any). */
  caps: Float32Array;
}

/**
 * The most the ground may stand at the points of `lattice` beside `bodies`: a body's level inside
 * it, and its `bankHeight` within `spill + rise` of its shore (distances by `distanceFrom`, from
 * the points inside it), the lowest where bodies meet. Undefined when no body reaches the lattice.
 *
 * Each body is read only in its own window of the lattice: its outline, with `spill + rise` and
 * two points more around it. This is the whole lattice's answer, not an approximation of it. A
 * point outside the window is farther from every point inside the body than its reach, so it is
 * uncapped either way. A point inside it takes its distance from a shortest path, and the
 * transform's shortest paths run within the box of their two ends, which the window holds: a path
 * that leaves it is longer by most of a step, far beyond the transform's rounding. Read whole, a
 * tile's box was 1-4 M points for each pond or canal near it, and road grading asks for one in each
 * of several boxes around every tile: half the main thread of a flight over Amsterdam.
 * @internal Exported for its reference test.
 */
export function terrainWaterBankCaps(
  lattice: Lattice,
  bodies: readonly { stage: TerrainWaterStage; polygons: readonly WorldPolygon[] }[],
  spill: number,
  rise: number,
): BankCaps | undefined {
  const { x0, z0, step, cols, rows } = lattice;
  const reach = spill + rise;
  const margin = reach + 2 * step;
  const windows: {
    stage: TerrainWaterStage;
    polygons: readonly WorldPolygon[];
    window: LatticeWindow;
  }[] = [];
  let c0 = cols,
    r0 = rows,
    c1 = -1,
    r1 = -1;
  for (const { stage, polygons } of bodies) {
    let minX = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxZ = -Infinity;
    for (const { bounds } of polygons) {
      if (bounds[0] < minX) minX = bounds[0];
      if (bounds[1] < minZ) minZ = bounds[1];
      if (bounds[2] > maxX) maxX = bounds[2];
      if (bounds[3] > maxZ) maxZ = bounds[3];
    }
    const left = Math.max(0, Math.floor((minX - margin - x0) / step));
    const top = Math.max(0, Math.floor((minZ - margin - z0) / step));
    const right = Math.min(cols - 1, Math.ceil((maxX + margin - x0) / step));
    const bottom = Math.min(rows - 1, Math.ceil((maxZ + margin - z0) / step));
    if (!(left <= right && top <= bottom)) continue;
    windows.push({
      stage,
      polygons,
      window: { c0: left, r0: top, cols: right - left + 1, rows: bottom - top + 1 },
    });
    c0 = Math.min(c0, left);
    r0 = Math.min(r0, top);
    c1 = Math.max(c1, right);
    r1 = Math.max(r1, bottom);
  }
  if (windows.length === 0) return undefined;
  const across = c1 - c0 + 1;
  const caps = new Float32Array(across * (r1 - r0 + 1)).fill(Infinity);
  for (const { stage, polygons, window } of windows) {
    const inside = new Uint8Array(window.cols * window.rows);
    rasterize(lattice, polygons, inside, INSIDE, window);
    const distance = distanceFrom(inside, window.cols, window.rows, step, step);
    for (let r = 0; r < window.rows; r++) {
      const row = (r + window.r0 - r0) * across + window.c0 - c0;
      for (let c = 0; c < window.cols; c++) {
        const d = distance[r * window.cols + c] as number;
        const cap =
          d === 0
            ? stage.level
            : d <= reach + step && stage.bank !== undefined
              ? bankHeight(stage.bank, d - step, spill, rise)
              : Infinity;
        if (cap < (caps[row + c] as number)) caps[row + c] = cap;
      }
    }
  }
  return { c0, r0, cols: across, rows: r1 - r0 + 1, caps };
}

/** Points along a side of a block of bank caps (`createTerrainWaterCapBlocks`). */
const CAP_BLOCK = 128;
/** Main-thread time (ms) bank caps are worked out for before letting a frame through. */
const CAP_SLICE_MS = 2;

/** A filled body as the caps read it. */
interface CapBody {
  stage: TerrainWaterStage;
  polygons: readonly WorldPolygon[];
  bounds: readonly number[];
}

/** Bank caps on the global lattice, worked out a block at a time and kept. */
export interface TerrainWaterCapBlocks {
  /**
   * The caps beside `bodies` in the blocks over the lattice's columns `i0`..`i1` and rows
   * `j0`..`j1` (both ends included): the capped part of each block (`CAP_BLOCK` points square, the
   * first at the lattice's origin), the arrays kept, not copies. Undefined where none is capped.
   * `bodies` must be those the blocks were worked out from, but for any `forget` was told of.
   */
  over(
    i0: number,
    j0: number,
    i1: number,
    j1: number,
    bodies: Iterable<CapBody>,
  ): TerrainGroundCapWindow[] | undefined;
  /**
   * The blocks over the same points as `over` would hand them out, each worked out when first
   * asked for (its column and row of blocks; null where nothing in it is capped), for a correction
   * read at a few places only. Undefined where no body reaches the points.
   */
  reader(
    i0: number,
    j0: number,
    i1: number,
    j1: number,
    bodies: Iterable<CapBody>,
  ): ((bi: number, bj: number) => TerrainGroundCapWindow | null) | undefined;
  /**
   * Work out the blocks `over` would hand out for the same points, a slice of the thread at a
   * time, so `over` then finds them kept. `bodies` is read again after each pause (a body staged
   * meanwhile is in the blocks worked out after it); stops when `stopped` answers true.
   */
  prepare(
    i0: number,
    j0: number,
    i1: number,
    j1: number,
    bodies: () => Iterable<CapBody>,
    stopped: () => boolean,
  ): Promise<void>;
  /** Work out again the blocks a body within `bounds` caps: one staged, or one let go. */
  forget(bounds: readonly number[]): void;
  clear(): void;
}

/**
 * Bank caps beside filled bodies (`terrainWaterBankCaps`) on the global lattice, whose point
 * (i, j) stands at (i * step, j * step), worked out `CAP_BLOCK` points square at a time and kept:
 * at most `limit` blocks with caps (64 KiB each at most), and sixteen times as many without, which
 * hold nothing (a flight over Amsterdam read 275 blocks with caps, 13 MiB). Road grading asks for
 * the caps over three boxes around each tile it grades (for its earthworks, its bridges and its
 * tunnel cuttings, each reaching a different way past the tile), and over the tiles around it;
 * worked out again for every box, they were 25 ms of each second of a flight over Amsterdam.
 *
 * Each block is worked out with every body within reach of it, over the block and `pad` points
 * around it. A cap is finite only within `spill + rise + step` of a body, so the points that make
 * it lie within the pad, and the transform's shortest paths to them within the box of their ends:
 * every point's cap is the whole lattice's, and each point is read in its own block alone, so
 * every box that asks is given the same. Worked out over each box, they were not quite: a body
 * just beyond a box's reach was left out, a body cut at the lattice's edge read the points near
 * that edge as farther from it than they are, and a shore that runs along a row of the lattice
 * (map outlines lie on a grid an eighth of a step across) was read in or out by where the box's
 * lattice began.
 * @internal Exported for its test.
 */
export function createTerrainWaterCapBlocks(
  step: number,
  spill: number,
  rise: number,
  limit: number,
): TerrainWaterCapBlocks {
  const reach = spill + rise;
  const pad = Math.ceil(reach / step) + 1;
  /** The blocks with caps, at most `limit`, and those without, which hold nothing, many more. */
  const blocks = new Map<string, { bi: number; bj: number; caps: TerrainGroundCapWindow }>();
  const empty = new Map<string, { bi: number; bj: number }>();
  /** Counts `forget` and `clear`: a reader's blocks are read again after either. */
  let generation = 0;
  /** The world bounds of a block's own points. */
  const coreOf = (bi: number, bj: number): number[] => [
    bi * CAP_BLOCK * step,
    bj * CAP_BLOCK * step,
    (bi * CAP_BLOCK + CAP_BLOCK - 1) * step,
    (bj * CAP_BLOCK + CAP_BLOCK - 1) * step,
  ];
  const blockOf = (
    bi: number,
    bj: number,
    bodies: readonly CapBody[],
  ): TerrainGroundCapWindow | null => {
    const key = `${bi},${bj}`;
    const known = blocks.get(key);
    if (known) return remember(blocks, key, known, limit).caps;
    const none = empty.get(key);
    if (none) {
      remember(empty, key, none, limit * 16);
      return null;
    }
    const core = coreOf(bi, bj);
    const near = bodies.filter((body) => boundsTouch(body.bounds, core, reach + step));
    let caps: TerrainGroundCapWindow | null = null;
    if (near.length > 0) {
      const first = bi * CAP_BLOCK - pad,
        top = bj * CAP_BLOCK - pad;
      const side = CAP_BLOCK + 2 * pad;
      const lattice: Lattice = { x0: first * step, z0: top * step, step, cols: side, rows: side };
      const capped = terrainWaterBankCaps(lattice, near, spill, rise);
      if (capped) {
        // The block's own points of what the bodies reach.
        const c0 = Math.max(capped.c0, pad),
          r0 = Math.max(capped.r0, pad),
          c1 = Math.min(capped.c0 + capped.cols, pad + CAP_BLOCK),
          r1 = Math.min(capped.r0 + capped.rows, pad + CAP_BLOCK);
        const cols = c1 - c0,
          rows = r1 - r0;
        if (cols > 0 && rows > 0) {
          const kept = new Float32Array(cols * rows);
          for (let r = 0; r < rows; r++) {
            const from = (r + r0 - capped.r0) * capped.cols + c0 - capped.c0;
            kept.set(capped.caps.subarray(from, from + cols), r * cols);
          }
          if (kept.some((cap) => cap !== Number.POSITIVE_INFINITY))
            caps = { i0: first + c0, j0: top + r0, cols, rows, caps: kept };
        }
      }
    }
    if (caps) remember(blocks, key, { bi, bj, caps }, limit);
    else remember(empty, key, { bi, bj }, limit * 16);
    return caps;
  };
  return {
    over(i0, j0, i1, j1, bodies) {
      const all = [...bodies];
      const range = [i0 * step, j0 * step, i1 * step, j1 * step];
      if (!all.some((body) => boundsTouch(body.bounds, range, reach + step))) return undefined;
      const windows: TerrainGroundCapWindow[] = [];
      for (let bj = Math.floor(j0 / CAP_BLOCK); bj <= Math.floor(j1 / CAP_BLOCK); bj++)
        for (let bi = Math.floor(i0 / CAP_BLOCK); bi <= Math.floor(i1 / CAP_BLOCK); bi++) {
          const block = blockOf(bi, bj, all);
          if (block) windows.push(block);
        }
      return windows.length > 0 ? windows : undefined;
    },
    reader(i0, j0, i1, j1, bodies) {
      const all = [...bodies];
      const range = [i0 * step, j0 * step, i1 * step, j1 * step];
      if (!all.some((body) => boundsTouch(body.bounds, range, reach + step))) return undefined;
      // A bore's profile reads thousands of points, a few blocks' worth: each block is taken
      // from the kept ones once. Through them every time, the kept lists' upkeep (thousands of
      // blocks without caps among them) was most of what reading the ground cost.
      const seen = new Map<number, TerrainGroundCapWindow | null>();
      let read = generation;
      return (bi, bj) => {
        if (read !== generation) {
          seen.clear();
          read = generation;
        }
        // Blocks are hundreds of meters across: their columns and rows stay far within 2^20.
        const key = bi * 0x200000 + bj;
        let caps = seen.get(key);
        if (caps === undefined) {
          caps = blockOf(bi, bj, all);
          seen.set(key, caps);
        }
        return caps;
      };
    },
    async prepare(i0, j0, i1, j1, bodies, stopped) {
      const range = [i0 * step, j0 * step, i1 * step, j1 * step];
      let all = [...bodies()];
      if (!all.some((body) => boundsTouch(body.bounds, range, reach + step))) return;
      let slice = performance.now();
      for (let bj = Math.floor(j0 / CAP_BLOCK); bj <= Math.floor(j1 / CAP_BLOCK); bj++)
        for (let bi = Math.floor(i0 / CAP_BLOCK); bi <= Math.floor(i1 / CAP_BLOCK); bi++) {
          const key = `${bi},${bj}`;
          if (blocks.has(key) || empty.has(key)) continue;
          // A block is a few to tens of milliseconds by itself (a harbour's outline beside it):
          // one at a time, each in a task of its own once the slice is spent.
          if (performance.now() - slice >= CAP_SLICE_MS) {
            await breathe();
            if (stopped()) return;
            all = [...bodies()];
            slice = performance.now();
          }
          blockOf(bi, bj, all);
        }
    },
    forget(bounds) {
      generation++;
      for (const kept of [blocks, empty])
        for (const [key, { bi, bj }] of kept)
          if (boundsTouch(coreOf(bi, bj), bounds, reach + step)) kept.delete(key);
    },
    clear() {
      generation++;
      blocks.clear();
      empty.clear();
    },
  };
}

const stageKey = (stage: TerrainWaterStage): string => `${stage.level}/${stage.bank}/${stage.sea}`;

/** The sea around a tile, for its shore band (see `levelGround`). */
interface SeaShore {
  level: number;
  /** The sea's polygons in the tile and the tiles beside it, in the tile's frame. */
  polygons: readonly WorldPolygon[];
  /** The ground of the tile (4) and those beside it, unleveled, by (dz + 1) * 3 + dx + 1. */
  fields: ReadonlyMap<number, Heightfield>;
}

/**
 * The sea's shore in a field's samples: the spill reaches `spill` from the last sample in the sea,
 * the dry ground behind it `reach`; a sample in the sea or on the spill looks `window` samples
 * around it for that ground (from the sea, past the shelf), which is classed on a lattice padded
 * `pad` samples past the field.
 */
function seaShoreReach(
  heightfield: Heightfield,
  cell: number,
): { spill: number; reach: number; window: number; pad: number } {
  const step = Math.max(heightfield.cellSize[0], heightfield.cellSize[1]);
  const fine = Math.min(heightfield.cellSize[0], heightfield.cellSize[1]);
  const spill = SEA_SPILL_CELLS * cell + step;
  const reach = spill + Math.max(SEA_BANK_CELLS * cell, 2 * step);
  const window = Math.ceil((reach + SEA_SHELF_CELLS * cell) / fine);
  return { spill, reach, window, pad: window + Math.ceil(reach / fine) };
}

/** A staged polygon in world X/Z whose ground is leveled. */
interface LeveledPiece {
  polygon: WorldPolygon;
  stage: TerrainWaterStage;
  /** Water in a `levelGround` town: its shores are quays, and its bed starts out from them. */
  quay: boolean;
}

/**
 * How far from its shore the bed of a town's water starts, in finest elevation cells: over the
 * diagonal of a cell of ground as drawn at the middle quality tier, so none reaches from a quay to
 * the bed.
 */
const QUAY_CELLS = 6;

/**
 * The field with every sample inside a staged piece brought down to its level (between quays, from
 * `QUAY_CELLS` out), and the ground
 * around a filled body down to its bank within the spill (`SPILL_CELLS` of `cell`), then no
 * higher than a slope rising from it, where they stand above them; the field itself when nothing
 * moved. The sea (`shore`) stands no higher than the highest dry ground behind its shore nearby,
 * past the spill, and further out at its level; and beside a sea whose own samples nearby are a
 * fill (`SEA_FILL`), ground on the spill stands no higher than that ground either. A fill comes
 * down to the beach it lies on, and a cliff, whose ground behind stands as high, keeps its height
 * where the map has its foot in the sea.
 */
function levelGround(
  heightfield: Heightfield,
  pieces: readonly LeveledPiece[],
  banks: readonly { stage: TerrainWaterStage; polygons: readonly WorldPolygon[] }[],
  cell: number,
  shore?: SeaShore,
): Heightfield {
  const { cols, rows, origin, worldSize, heightRange } = heightfield;
  const span = heightRange.max - heightRange.min;
  const xStep = worldSize[0] / (cols - 1);
  const zStep = worldSize[1] / (rows - 1);
  const normalized = (height: number): number =>
    Math.max(0, Math.min(1, (height - heightRange.min) / span));
  // Samples within this of a level are at it: the data holds the lake level, and a field rebuilt
  // for the rounding of its 16-bit samples would be meshed again for nothing.
  const tolerance = LEVEL_TOLERANCE / span;
  const grid = heightfield.copySamples();
  let moved = false;
  const lower = (i: number, cap: number): void => {
    if ((grid[i] as number) <= cap + tolerance) return;
    grid[i] = cap;
    moved = true;
  };
  const field: Lattice = { x0: origin[0], z0: origin[1], step: xStep, zStep, cols, rows };
  // How far each sample between quays is from the tile's nearest dry one. A shore in the next tile
  // is not seen: the bed then starts beside the seam, under water and cut away there.
  let fromQuay: Float32Array | undefined;
  const quays = pieces.filter(({ quay }) => quay).map(({ polygon }) => polygon);
  if (quays.length > 0) {
    const wet = new Uint8Array(cols * rows);
    rasterize(field, quays, wet, INSIDE);
    fromQuay = distanceFrom(
      wet.map((mark) => (mark === INSIDE ? 0 : INSIDE)),
      cols,
      rows,
      xStep,
      zStep,
    );
  }
  for (const { polygon, stage, quay } of pieces) {
    const inside = new Uint8Array(cols * rows);
    rasterize(field, [polygon], inside, INSIDE);
    const cap = normalized(stage.level);
    for (let i = 0; i < inside.length; i++) {
      if (inside[i] !== INSIDE) continue;
      if (quay && (fromQuay?.[i] ?? 0) <= QUAY_CELLS * cell) continue;
      lower(i, cap);
    }
  }
  // Around a filled body: each sample's distance from it (a chamfer transform, within 8% of the
  // true distance), on a grid reaching past the field so a shore just beyond its edge counts.
  // Distances run from the body's last samples, and its shore lies up to a sample on from them.
  const spill = SPILL_CELLS * cell;
  const rise = BANK_RISE_CELLS * cell;
  const reach = spill + rise + Math.max(xStep, zStep);
  const pad = Math.ceil(reach / Math.min(xStep, zStep));
  for (const { stage, polygons } of banks) {
    if (polygons.length === 0 || stage.bank === undefined) continue;
    const wide = cols + 2 * pad,
      deep = rows + 2 * pad;
    const inside = new Uint8Array(wide * deep);
    rasterize(
      {
        x0: origin[0] - pad * xStep,
        z0: origin[1] - pad * zStep,
        step: xStep,
        zStep,
        cols: wide,
        rows: deep,
      },
      polygons,
      inside,
      INSIDE,
    );
    const distance = distanceFrom(inside, wide, deep, xStep, zStep);
    const shoreLag = Math.max(xStep, zStep);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const d = distance[(r + pad) * wide + c + pad] as number;
        if (d === 0 || d > reach) continue;
        const height = bankHeight(stage.bank, d - shoreLag, spill, rise);
        if (height !== Infinity) lower(r * cols + c, normalized(height));
      }
  }
  if (shore !== undefined) {
    const { spill, reach, window, pad } = seaShoreReach(heightfield, cell);
    const wide = cols + 2 * pad,
      deep = rows + 2 * pad;
    const inside = new Uint8Array(wide * deep);
    rasterize(
      {
        x0: origin[0] - pad * xStep,
        z0: origin[1] - pad * zStep,
        step: xStep,
        zStep,
        cols: wide,
        rows: deep,
      },
      shore.polygons,
      inside,
      INSIDE,
    );
    const distance = distanceFrom(inside, wide, deep, xStep, zStep);
    // Unleveled ground, each sample from the field of the tile that holds it, at its place within
    // that tile: the sea's own along its edge, and the dry ground behind the spill. Elsewhere, or
    // where that tile could not be read, nothing.
    const ground = (c: number, r: number): number => {
      const fc = c - pad,
        fr = r - pad;
      const dx = fc < 0 ? -1 : fc > cols - 1 ? 1 : 0,
        dz = fr < 0 ? -1 : fr > rows - 1 ? 1 : 0;
      const field = shore.fields.get((dz + 1) * 3 + dx + 1);
      return field === undefined
        ? Number.NEGATIVE_INFINITY
        : field.sampleHeight(
            field.origin[0] + ((fc - dx * (cols - 1)) / (cols - 1)) * field.worldSize[0],
            field.origin[1] + ((fr - dz * (rows - 1)) / (rows - 1)) * field.worldSize[1],
          );
    };
    // The dry ground behind the spill, and the sea's own samples along its edge.
    const edge = new Float32Array(wide * deep).fill(Number.NEGATIVE_INFINITY);
    const dry = new Float32Array(wide * deep).fill(Number.NEGATIVE_INFINITY);
    let fill = Number.NEGATIVE_INFINITY;
    let land = false;
    for (let r = 0; r < deep; r++)
      for (let c = 0; c < wide; c++) {
        const i = r * wide + c;
        const d = distance[i] as number;
        if (d > spill && d <= reach) {
          dry[i] = ground(c, r);
          land = true;
        } else if (
          d === 0 &&
          ((c > 0 && distance[i - 1] !== 0) ||
            (c < wide - 1 && distance[i + 1] !== 0) ||
            (r > 0 && distance[i - wide] !== 0) ||
            (r < deep - 1 && distance[i + wide] !== 0))
        ) {
          const height = ground(c, r);
          edge[i] = height;
          if (height > fill) fill = height;
        }
      }
    // The highest of each within `window` samples of every sample, across and then down: the dry
    // ground behind the shore, and (only where some of it is a fill) the sea's edge.
    const most = (values: Float32Array): Float32Array =>
      slidingMax(slidingMax(values, deep, wide, wide, 1, window), wide, deep, 1, wide, window);
    const highest = land ? most(dry) : undefined;
    const filled = fill > shore.level + SEA_FILL ? most(edge) : undefined;
    const level = normalized(shore.level);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = (r + pad) * wide + c + pad;
        const d = distance[i] as number;
        if (d > spill) continue;
        const behind = highest === undefined ? Number.NEGATIVE_INFINITY : (highest[i] as number);
        const cap =
          behind === Number.NEGATIVE_INFINITY ? level : normalized(Math.max(shore.level, behind));
        // The sea: no higher than the land behind its shore, and out of its reach at its level.
        if (d === 0) lower(r * cols + c, cap);
        // The spill, beside a sea filled there: no higher than the land behind it. Beside a sea
        // the data holds at its level (the survey's own shore), or with nothing dry behind it (a
        // spit, a stack), the land is left as it is.
        else if (
          filled !== undefined &&
          (filled[i] as number) > shore.level + SEA_FILL &&
          behind !== Number.NEGATIVE_INFINITY
        )
          lower(r * cols + c, cap);
      }
  }
  return moved
    ? new Heightfield(grid, cols, rows, {
        origin: heightfield.origin,
        worldSize: heightfield.worldSize,
        height: heightfield.heightRange,
        validated: true,
      })
    : heightfield;
}

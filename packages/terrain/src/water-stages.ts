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
 * - A reef in the sea (one that overlaps or borders the tile's mapped sea) is the sea's, whatever
 *   the ground under it reads. The map gives reefs as water, and staged like lakes from the
 *   elevation over them (bathymetry, or a fill from the island's hills) Tahiti's barrier reef and
 *   Bora Bora's stood in the open sea in pieces at 3.5 to 20 m, walls of earth round each. A reef
 *   the sea is mapped over is drawn as part of it, as a faint outline under the waves
 *   (`terrainReefInSea`). A reef in a lake (rocks just under its surface, as Finland's lakes map
 *   them) is staged like the lake.
 * - At or below the sea's level it is the sea's, unless its shores lie below the sea as well: a
 *   basin like the Dead Sea's or the Salton Sea's keeps its own, and water among land a little
 *   under the sea (a polder's) stands within a metre of that land. Low land does not make a basin
 *   of water that opens onto the sea: Venice's lagoon lies among reclaimed fields at -1.5 m.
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
 * and Sydney's reached 174 m. (A sea with no way to the ocean, the Caspian, the map has as the
 * ocean too; the host names it and its level, `inlandSeas`.) So ground under mapped sea that stands above `seaLevel` is brought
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
 * Flowing water falls along its length, so its stage is a surface and not a level (`flow`,
 * water-flow.ts), worked out for all of a finest feature tile's rivers together from the ground
 * along them and the water they meet. A pond a few elevation cells across is read from the ground
 * in it and its banks, in its own tile (`smallStage`).
 *
 * The ground is raised to the water as well as lowered to it, where the data holds it under the
 * water at the very shore, and the water would stand on a wall:
 * - Under a harbour or an estuary the data is often its soundings, and the ground drawn between the
 *   last sample on land and the first in the water has fallen half the way at the shore. The bed is
 *   made to shelve from the shore (`shelveBeds`).
 * - A reservoir filled since the survey lies over its dry valley, its mapped shore a little low on
 *   the valley's side. Ground between water a host holds at a height of its own and the hillside at
 *   that height is raised to close the gap (`meetHillsides`). The valley below a dam has no such
 *   hillside beyond it and stays, as does the foot of a dam in a gorge, whose sides are within
 *   reach (`DAM_REACHES`), so an authored level past its dam still stands on a wall: bound the
 *   entry instead.
 * Ground raised so carries floors (ground-floors.ts), which road grading keeps to: a road graded
 * over the soundings cut a trench through a breakwater at Papeete.
 *
 * What it leaves as it was: pools and fountains, and the level of water a host stages itself
 * (`exclude`: an authored level).
 * Bodies too large to read within nine tiles three levels up (large lakes, which the data holds
 * level, and a city's canals joined to its harbour and river) take a level read the same way from
 * their pieces in one coarse tile, the coarsest they were too large at, so every tile inside it
 * agrees (`windowed`): read from each tile's own piece, Amsterdam's canals stood anywhere from 3 to
 * 10 m, stepping at every tile seam. Every body in tiles more than two levels coarser than the
 * finest feature tiles (a distant view) takes a level read from the tile's own piece.
 *
 * Related files: semantic-client.ts (`terrainWaterSurfaceHeight`, the water mesh),
 * package-semantic-client.ts (wires this into the feature tiles), water-flow.ts (rivers),
 * ground-floors.ts and road-grading.ts (the same one-level reading of the ground for roads),
 * water-shore.ts and water-shoreline.ts (shores and banks).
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
  type TerrainGroundCorrection,
  terrainGroundCapsCorrection,
  terrainGroundCapsReader,
} from './ground-caps';
import { groundFloorsOf, setGroundFloors } from './ground-floors';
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
import {
  TERRAIN_BASIN_DEPTH,
  TERRAIN_SEA_BAND,
  TERRAIN_SEA_MARGIN,
  TERRAIN_WATER_ABOVE_BANK,
  type TerrainWaterFlow,
  type TerrainWaterFlowOther,
  terrainWaterFlows,
} from './water-flow';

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
  /** At the sea's level because the map has it open onto the sea: a cove, a lagoon with an inlet. */
  open?: boolean;
  /**
   * Where the data under the body is not level (a fill, not a surface): the height of the dry
   * ground around it (the lower quartile of its shore). Ground just past its shore, where a fill
   * spills, is no higher than this.
   */
  bank?: number;
  /** The surface's own height, where it continues water a host stages (`authored`). */
  surface?: number;
  /**
   * Where flowing water falls along its course (water-flow.ts): `level` at a point of the polygon's
   * tile (0-1 across it), which `level` itself holds only at the middle of the polygon.
   */
  flow?: (u: number, v: number) => number;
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
  /** Whether it opens onto the sea anywhere. */
  inlet?: boolean;
}

/** A sea with no way to the ocean, which the map has as part of it. */
export interface TerrainInlandSea {
  /** What holds all of it and no other sea: west, north, east and south, in `pyramid`'s frame. */
  bounds: readonly [minX: number, minZ: number, maxX: number, maxZ: number];
  /** Its height, as `seaLevel` is the ocean's. */
  level: number;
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
   * Seas the map draws as the ocean that stand at a level of their own (the Caspian, 29 m below
   * it). A tile's sea is one of these where the tile's middle lies in it.
   */
  inlandSeas?: readonly TerrainInlandSea[];
  /**
   * Low, flat towns whose water all stands at one level (level-ground.ts); the elevation source is
   * given the same ones. Read as places on the Web Mercator square, which `pyramid` must tile.
   */
  levelGround?: readonly TerrainLevelGround[];
  /** Water the host stages itself (an authored level): left as the tile has it. */
  exclude?: (feature: TerrainWaterFeature) => boolean;
  /**
   * The height a host draws a polygon's surface at, in the tile its `origin` and `tileSize` place:
   * what the ground under and beside it is shaped to and, where its feature is excluded, what water
   * mapped beside it as a piece of the same body is drawn at too.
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
  correctReferenceGround(
    ...asked: Parameters<TerrainRoadGroundCorrection>
  ): TerrainGroundCorrection | undefined;
  /**
   * Road grading's `prepareReferenceGround`: works out the caps `correctReferenceGround` hands
   * out over the same box a slice of the thread at a time, so asking for them holds no frame.
   */
  prepareReferenceGround: TerrainRoadGroundPreparation;
  dispose(): void;
}

const stages = new WeakMap<TerrainSemanticPolygon, TerrainWaterStage>();
/** The reefs a tile's sea lies over (`terrainReefInSea`). */
const seaReefs = new WeakSet<TerrainSemanticPolygon>();

/** The level staged for a polygon of a tile a `TerrainWaterStages` source answered, if any. */
export function terrainWaterStageOf(
  polygon: TerrainSemanticPolygon,
): TerrainWaterStage | undefined {
  return stages.get(polygon);
}

/**
 * Give a polygon cut from a staged one (by a host's own outline, in the same tile) its stage. A
 * polygon rebuilt without it falls back to a level read from the tile alone.
 */
export function inheritTerrainWaterStage(
  from: TerrainSemanticPolygon,
  to: TerrainSemanticPolygon,
): void {
  const stage = stages.get(from);
  if (stage !== undefined && !stages.has(to)) stages.set(to, stage);
}

/**
 * Whether a polygon is a reef under the tile's mapped sea: the sea's surface lies over it, so it is
 * drawn as a paler shoal in that surface and has none of its own.
 */
export function terrainReefInSea(polygon: TerrainSemanticPolygon): boolean {
  return seaReefs.has(polygon);
}

/** An interior whose quartiles lie this close (metres) is level: the data holds it flat. */
const LEVEL_SPREAD = 2;
/** Water whose level reaches within this of sea level (metres) is at the sea's. */
const SEA_BAND = TERRAIN_SEA_BAND;
/**
 * Standing water with this share of its shore on the mapped sea, or this share of itself over it,
 * is the sea: nothing on the map lies between the two.
 */
const SEA_SHORE = 0.25;
const SEA_WITHIN = 0.5;
/**
 * And at the sea's level where this much of its shore is the sea's own, whatever the ground in it
 * reads: a marina, a dock, a lagoon with an inlet. Eilat's marina read 5 m up, from the hotels round
 * it. Less is a great lake that comes down to the sea at a lock (Mälaren, in Stockholm).
 */
const SEA_MOUTH = 1 / 300;
/** How near the two outlines of a mouth lie: this part of an elevation cell (2 to 3 m). */
const MOUTH_GAP = 6;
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
/** Data this far (metres) under a body's lowest shores holds no survey of it: a hole in the data. */
const HOLE_DEPTH = 100;
/**
 * Ground this far (metres) under the water beside it is a bed as sounded, not a shore. Between the
 * last sample of the land and the first in the water the ground drawn falls to it within one cell,
 * and the water stood over a trench along its own edge.
 */
const BED_DEPTH = 4;
/** A bed starts this far (metres) under the water, and falls this steeply (metres a metre). */
const BED_LIP = 0.5;
const BED_SLOPE = 0.1;
/**
 * How far past a mapped shore, in finest elevation cells, soundings may lie on the land: a shore
 * built out since the survey. Only beside water about as low as the sea, or lower: ground far under
 * a lake in the hills is the valley below its dam.
 */
const BED_SPILL_CELLS = 3;
/** On that land, ground this far (metres) under the water or more is sounded, all of it. */
const BED_SOUNDED = 6;
/**
 * How far a mapped shore may lie down the hillside from the height a host draws the water at, in
 * finest elevation cells: a gap of up to this between the water and ground at its height is closed
 * (`meetHillsides`), the last part of it less and less.
 */
const HILLSIDE_CELLS = 5;
const HILLSIDE_FADE = 0.4;
/** Ground this many times that reach from lower held water is a dam's, not a hillside's gap. */
const DAM_REACHES = 2;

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
  // Level in the data: its own. Not level (a fill): no higher than its lowest shores, and at them
  // over a hole in the data (a pond in Cairo read -950 m).
  const filled = shores && spread > LEVEL_SPREAD;
  const lowest = shores ? quantile(shore, 0.1) : low;
  let level = filled ? (low < lowest - HOLE_DEPTH ? lowest : Math.min(low, lowest)) : low;
  let sea = false;
  // At or below the sea: the sea's, unless its shores lie below the sea too (a basin).
  if (seaLevel !== undefined && level < seaLevel + SEA_BAND) {
    const land = shores ? quantile(shore, 0.5) : Infinity;
    if (land >= seaLevel - TERRAIN_BASIN_DEPTH) {
      level = seaLevel;
      sea = true;
    } else if (samples.inlet === true && land >= seaLevel - SEA_BAND) {
      // Low land around it, but it opens onto the sea: Venice's lagoon, among reclaimed fields. A
      // polder's water meets the sea nowhere.
      level = seaLevel;
      sea = true;
    } else if (land >= seaLevel - SEA_BAND) {
      // A shallow one (a polder, a delta behind its dikes): near its land, whatever bed was sounded.
      const bank = quantile(shore, 0.25);
      level = Math.min(Math.max(level, bank - 1), bank + TERRAIN_WATER_ABOVE_BANK);
    }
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

/** Whether `feature` is water that falls along its length: a river, a canal, a ditch. */
function isFlowingWater(feature: TerrainWaterFeature): boolean {
  let flowing = false;
  for (const kind of [feature.class, feature.subclass]) {
    if (kind === undefined) continue;
    if (UNSTAGED.has(kind)) return false;
    flowing ||= FLOWING.has(kind);
  }
  return flowing;
}

/** Whether `feature` is a reef: the sea's where it meets the sea (`reefMeetsSea`), else a lake's. */
function isReef(feature: TerrainWaterFeature): boolean {
  return feature.class === 'reef' || feature.subclass === 'reef';
}

/**
 * Whether a reef lies in the sea: its middle inside a sea polygon (a reef mapped over the sea), or
 * the ground just past its edge (`reach` away, either side) in one (a reef cut out of the sea, or
 * at its edge). Up to 16 of its edges are tried.
 */
function reefMeetsSea(reef: WorldPolygon, seas: readonly WorldPolygon[], reach: number): boolean {
  const near = seas.filter((sea) => boundsTouch(sea.bounds, reef.bounds, reach));
  if (near.length === 0) return false;
  const inSea = (x: number, z: number): boolean => near.some((sea) => containsPoint(sea, x, z));
  const middle = interiorPoint(reef);
  if (middle !== undefined && inSea(middle[0], middle[1])) return true;
  const ring = reef.rings[0] as Float64Array;
  const count = ring.length / 2;
  const step = Math.max(1, Math.floor(count / 16));
  for (let i = 0; i < count; i += step) {
    const j = (i + 1) % count;
    const ax = ring[i * 2] as number,
      az = ring[i * 2 + 1] as number;
    const dx = (ring[j * 2] as number) - ax,
      dz = (ring[j * 2 + 1] as number) - az;
    const length = Math.hypot(dx, dz);
    if (length === 0) continue;
    const mx = ax + dx / 2,
      mz = az + dz / 2;
    const nx = (-dz / length) * reach,
      nz = (dx / length) * reach;
    if (inSea(mx + nx, mz + nz) || inSea(mx - nx, mz - nz)) return true;
  }
  return false;
}

/** Whether the sea lies over a reef: over half of it is inside the tile's sea polygons. */
function reefUnderSea(reef: WorldPolygon, seas: readonly WorldPolygon[]): boolean {
  const near = seas.filter((sea) => boundsTouch(sea.bounds, reef.bounds, 0));
  if (near.length === 0) return false;
  const points = pointsInside(reef);
  const under = points.filter(([x, z]) => near.some((sea) => containsPoint(sea, x, z)));
  return under.length * 2 > points.length;
}

/** Whether `feature` is the sea, as `terrainWaterSurfaceHeight` draws it at the sea's datum. */
function isSea(feature: TerrainWaterFeature): boolean {
  return feature.class === 'ocean' || feature.class === 'sea';
}

/**
 * A tile's sea in a frame (`origin`, `size`): its sea polygons and the reefs in it, whose ground is
 * the sea's too. Leveled as a lake's, a fringing reef's shore kept the fill the sea's own shore is
 * cut back from (see `levelGround`), and Bora Bora's beaches stood over the reefs in jagged banks.
 */
function seaOfTile(
  water: readonly TerrainWaterFeature[],
  origin: readonly [number, number],
  size: number,
): WorldPolygon[] {
  const seas = water.flatMap((feature) =>
    isSea(feature) ? (feature.polygons ?? []).map((polygon) => toWorld(polygon, origin, size)) : [],
  );
  if (seas.length === 0) return seas;
  const reefs = water
    .flatMap((feature) =>
      isReef(feature)
        ? (feature.polygons ?? []).map((polygon) => toWorld(polygon, origin, size))
        : [],
    )
    .filter((reef) => reefMeetsSea(reef, seas, size / 256));
  return reefs.length === 0 ? seas : [...seas, ...reefs];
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
  /** The sea, whose level water open to it takes. */
  sea: boolean;
  feature: TerrainWaterFeature;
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
/** Lattice points across a body's larger side, and the most across a narrow one's. */
const LATTICE = 48;
const LATTICE_NARROW = 192;
/** Steps across a feature tile its flowing water is read at: the finest tiles', then coarser ones'. */
const FLOW_STEPS = 512;
const FLOW_STEPS_COARSE = 256;
/** Main-thread time (ms) flowing water is worked out for before letting a frame through. */
const FLOW_SLICE_MS = 3;
/**
 * Water the map does not call a river that falls like one: a channel narrower than this many
 * metres and this many times as long, whose shores fall this far along it and mostly that way.
 * Funchal's ravines and Kassel's cascade are mapped so.
 */
const RAVINE_WIDTH = 60;
const RAVINE_LENGTH = 8;
const RAVINE_FALL = 6;
const RAVINE_FIT = 0.6;
/** A pond within one tile narrower than this many finest-level elevation cells is left be. */
const MIN_BODY_CELLS = 4;
/** The most pieces of a body too thin for its lattice whose ground is read (`measure`). */
const MOST_THREADS = 16;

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

/** Points inside a polygon: of a 5 x 5 grid over its bounds, else the middle of its widest span. */
function pointsInside(polygon: WorldPolygon): [number, number][] {
  const [minX, minZ, maxX, maxZ] = polygon.bounds;
  const found: [number, number][] = [];
  for (let r = 0; r < 5; r++) {
    const z = minZ + ((maxZ - minZ) * (r + 0.5)) / 5;
    const crossings = rowCrossings(polygon, z, []);
    for (let c = 0; c < 5; c++) {
      const x = minX + ((maxX - minX) * (c + 0.5)) / 5;
      if (crossings.filter((at) => at < x).length % 2 === 1) found.push([x, z]);
    }
  }
  if (found.length > 0) return found;
  const middle = interiorPoint(polygon);
  return middle === undefined ? [] : [middle];
}

/** Places along a polygon's outline whose ground is read, on both sides of it (`shoreBeside`). */
const SHORE_PLACES = 16;

/**
 * Points `out` metres past a polygon's outline, at places spread evenly along it, in none of
 * `waters` (its own polygon among them, or the inner side counts).
 */
function shoreBeside(
  polygon: WorldPolygon,
  out: number,
  waters: readonly WorldPolygon[],
): [number, number][] {
  const near = waters.filter((water) => boundsTouch(water.bounds, polygon.bounds, out));
  const ring = polygon.rings[0] as Float64Array;
  const count = ring.length / 2;
  const edge = (i: number): [ax: number, az: number, dx: number, dz: number, length: number] => {
    const j = (i + 1) % count;
    const ax = ring[i * 2] as number,
      az = ring[i * 2 + 1] as number;
    const dx = (ring[j * 2] as number) - ax,
      dz = (ring[j * 2 + 1] as number) - az;
    return [ax, az, dx, dz, Math.hypot(dx, dz)];
  };
  let around = 0;
  for (let i = 0; i < count; i++) around += edge(i)[4];
  const shore: [number, number][] = [];
  const every = around / SHORE_PLACES;
  let next = every / 2;
  for (let i = 0; i < count && every > 0; i++) {
    const [ax, az, dx, dz, length] = edge(i);
    for (; next < length; next += every) {
      const t = next / length;
      for (const side of [out / length, -out / length]) {
        const x = ax + dx * t - dz * side,
          z = az + dz * t + dx * side;
        if (!near.some((water) => containsPoint(water, x, z))) shore.push([x, z]);
      }
    }
    next -= length;
  }
  return shore;
}

/** A polygon's area and about how wide it is: a channel's width, half a round lake's. */
function extentOf(polygon: WorldPolygon): { area: number; width: number } {
  let area = 0,
    length = 0;
  for (const [r, ring] of polygon.rings.entries()) {
    let twice = 0;
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = ring[j * 2] as number,
        az = ring[j * 2 + 1] as number,
        bx = ring[i * 2] as number,
        bz = ring[i * 2 + 1] as number;
      twice += ax * bz - bx * az;
      length += Math.hypot(bx - ax, bz - az);
    }
    area += ((r === 0 ? 1 : -1) * Math.abs(twice)) / 2;
  }
  return { area: Math.max(0, area), width: length > 0 ? (2 * Math.max(0, area)) / length : 0 };
}

/** Where a polygon's outline crosses the line x = `at` (or z = `at`): the spans inside it. */
function spansAlong(polygon: WorldPolygon, at: number, vertical: boolean): [number, number][] {
  const along = vertical ? 0 : 1;
  const crossings: number[] = [];
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = ring[j * 2 + along] as number,
        b = ring[i * 2 + along] as number;
      if (a > at === b > at) continue;
      const from = ring[j * 2 + 1 - along] as number,
        to = ring[i * 2 + 1 - along] as number;
      crossings.push(from + ((at - a) * (to - from)) / (b - a));
    }
  }
  crossings.sort((a, b) => a - b);
  const spans: [number, number][] = [];
  for (let k = 0; k + 1 < crossings.length; k += 2)
    spans.push([crossings[k] as number, crossings[k + 1] as number]);
  return spans;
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
  cells: Uint8Array | Uint16Array,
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
const SEA = 3;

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
  seas: readonly WorldPolygon[] = [],
): { interior: [number, number][]; shore: [number, number][]; sea: boolean; inlet: boolean } {
  const { x0, z0, step, cols, rows } = lattice;
  const cells = new Uint8Array(cols * rows);
  rasterize(lattice, others, cells, WET);
  rasterize(lattice, seas, cells, SEA);
  const over = seas.length > 0 ? cells.slice() : undefined;
  rasterize(lattice, polygons, cells, INSIDE);
  const clipped = (x: number, z: number): boolean =>
    shoreClip !== undefined &&
    (x <= (shoreClip[0] as number) ||
      z <= (shoreClip[1] as number) ||
      x >= (shoreClip[2] as number) ||
      z >= (shoreClip[3] as number));
  const interior: [number, number][] = [];
  // Steps from the body, out to the ring read as its shore.
  let open = 0,
    beyond = 0;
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
    // Just past its shore: how much of that is the sea.
    if (ring === 2 && over !== undefined)
      for (const i of next) {
        if (clipped(x0 + (i % cols) * step, z0 + Math.floor(i / cols) * step)) continue;
        beyond++;
        if (cells[i] === SEA) open++;
      }
  }
  const shore: [number, number][] = [];
  for (const i of front) {
    if (cells[i] === WET || cells[i] === SEA) continue;
    const x = x0 + (i % cols) * step,
      z = z0 + Math.floor(i / cols) * step;
    if (!clipped(x, z)) shore.push([x, z]);
  }
  const under = over?.reduce(
    (count, mark, i) => count + (mark === SEA && cells[i] === INSIDE ? 1 : 0),
    0,
  );
  return {
    interior,
    shore,
    inlet: open > 0,
    sea:
      under !== undefined &&
      (under > interior.length * SEA_WITHIN || (beyond > 0 && open >= beyond * SEA_SHORE)),
  };
}

/** Each point of a grid inside a polygon, by its place in the grid. */
function eachPoint(grid: Lattice, polygon: WorldPolygon, visit: (index: number) => void): void {
  const { x0, z0, step, cols, rows } = grid;
  // Each edge's crossings with the rows it spans: a harbour's outline is thousands of edges.
  const across = new Map<number, number[]>();
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const az = ((ring[j * 2 + 1] as number) - z0) / step,
        bz = ((ring[i * 2 + 1] as number) - z0) / step;
      const r1 = Math.min(rows - 1, Math.ceil(Math.max(az, bz)) - 1);
      for (let r = Math.max(0, Math.ceil(Math.min(az, bz))); r <= r1; r++) {
        const ax = ring[j * 2] as number,
          bx = ring[i * 2] as number;
        const at = ax + ((r - az) * (bx - ax)) / (bz - az);
        const row = across.get(r);
        if (row === undefined) across.set(r, [at]);
        else row.push(at);
      }
    }
  }
  for (const [r, crossings] of across) {
    crossings.sort((a, b) => a - b);
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const c0 = Math.max(0, Math.ceil(((crossings[k] as number) - x0) / step)),
        c1 = Math.min(cols - 1, Math.floor(((crossings[k + 1] as number) - x0) / step));
      for (let c = c0; c <= c1; c++) visit(r * cols + c);
    }
  }
}

/** Each point of a grid nearest a polygon's outline, followed half a step at a time. */
function eachEdgePoint(grid: Lattice, polygon: WorldPolygon, visit: (index: number) => void): void {
  const { x0, z0, step, cols, rows } = grid;
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = ((ring[j * 2] as number) - x0) / step,
        az = ((ring[j * 2 + 1] as number) - z0) / step,
        bx = ((ring[i * 2] as number) - x0) / step,
        bz = ((ring[i * 2 + 1] as number) - z0) / step;
      const pieces = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) * 2));
      for (let k = 0; k < pieces; k++) {
        const c = Math.round(ax + ((bx - ax) * k) / pieces),
          r = Math.round(az + ((bz - az) * k) / pieces);
        if (c >= 0 && r >= 0 && c < cols && r < rows) visit(r * cols + c);
      }
    }
  }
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
 * Each edge of a polygon's outline by its two ends, whichever way it runs, and its length; without
 * those along the sides of the tile it was cut to (`bounds`), or past them.
 */
function eachShoreEdge(
  polygon: WorldPolygon,
  bounds: readonly [number, number, number, number],
  each: (key: string, length: number) => void,
): void {
  const clip = (a: number, b: number, low: number, high: number): boolean =>
    (a <= low && b <= low) || (a >= high && b >= high);
  const [west, north, east, south] = bounds;
  for (const ring of polygon.rings) {
    const n = ring.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = ring[j * 2] as number,
        az = ring[j * 2 + 1] as number,
        bx = ring[i * 2] as number,
        bz = ring[i * 2 + 1] as number;
      if (clip(ax, bx, west, east) || clip(az, bz, north, south)) continue;
      const forward = ax < bx || (ax === bx && az < bz);
      each(
        forward ? `${ax},${az},${bx},${bz}` : `${bx},${bz},${ax},${az}`,
        Math.hypot(bx - ax, bz - az),
      );
    }
  }
}

/**
 * The share of a body's shore the sea comes up to, with no land, quay or dam between them: that lies
 * within `gap` of a sea's outline. The map draws a mouth once for each of the two, and thins the
 * points of one line without the other's, so the edges seldom match exactly.
 */
function mouthOf(
  polygons: readonly WorldPolygon[],
  seas: readonly WorldPolygon[],
  gap: number,
): number {
  const [west, north, east, south] = polygons.reduce(
    ([a, b, c, d], { bounds }) => [
      Math.min(a, bounds[0]),
      Math.min(b, bounds[1]),
      Math.max(c, bounds[2]),
      Math.max(d, bounds[3]),
    ],
    [Infinity, Infinity, -Infinity, -Infinity],
  );
  const around = [west - gap, north - gap, east + gap, south + gap] as const;
  // The sea's edges near the body, by the squares they cross: an outline is thousands of edges.
  const side = Math.max(gap * 16, Math.max(east - west, south - north) / 512);
  const squares = new Map<number, number[]>();
  const square = (x: number, z: number): number =>
    Math.floor((z - around[1]) / side) * 1024 + Math.floor((x - around[0]) / side);
  for (const { bounds, rings } of seas) {
    if (!boundsTouch(bounds, around, 0)) continue;
    for (const ring of rings) {
      const n = ring.length / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = ring[j * 2] as number,
          az = ring[j * 2 + 1] as number,
          bx = ring[i * 2] as number,
          bz = ring[i * 2 + 1] as number;
        const x0 = Math.max(around[0], Math.min(ax, bx) - gap),
          x1 = Math.min(around[2], Math.max(ax, bx) + gap),
          z0 = Math.max(around[1], Math.min(az, bz) - gap),
          z1 = Math.min(around[3], Math.max(az, bz) + gap);
        if (x0 > x1 || z0 > z1) continue;
        for (let z = z0; ; z = Math.min(z1, z + side)) {
          for (let x = x0; ; x = Math.min(x1, x + side)) {
            const key = square(x, z);
            const held = squares.get(key);
            if (held === undefined) squares.set(key, [ax, az, bx, bz]);
            else held.push(ax, az, bx, bz);
            if (x >= x1) break;
          }
          if (z >= z1) break;
        }
      }
    }
  }
  if (squares.size === 0) return 0;
  const bySea = (x: number, z: number): boolean => {
    const edges = squares.get(square(x, z));
    if (edges === undefined) return false;
    for (let k = 0; k < edges.length; k += 4) {
      const ax = edges[k] as number,
        az = edges[k + 1] as number;
      const dx = (edges[k + 2] as number) - ax,
        dz = (edges[k + 3] as number) - az;
      const along = dx * dx + dz * dz;
      const t = along === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / along));
      if (Math.hypot(ax + t * dx - x, az + t * dz - z) <= gap) return true;
    }
    return false;
  };
  let shore = 0,
    open = 0;
  for (const { rings } of polygons)
    for (const ring of rings) {
      const n = ring.length / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = ring[j * 2] as number,
          az = ring[j * 2 + 1] as number;
        const dx = (ring[i * 2] as number) - ax,
          dz = (ring[i * 2 + 1] as number) - az;
        const length = Math.hypot(dx, dz);
        const pieces = Math.max(1, Math.ceil(length / (gap * 4)));
        shore += length;
        for (let k = 0; k < pieces; k++) {
          const t = (k + 0.5) / pieces;
          if (bySea(ax + dx * t, az + dz * t)) open += length / pieces;
        }
      }
    }
  return shore > 0 ? open / shore : 0;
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
    const edges = new Set<string>();
    for (const piece of pieces)
      eachShoreEdge(piece, bounds, (key, length) => {
        edges.add(key);
        shore += length;
      });
    for (const { id, polygon } of others) {
      let shared = 0;
      let length = 0;
      eachShoreEdge(polygon, bounds, (key, side) => {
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
  /** Those of them that are the sea. */
  seas: WorldPolygon[];
  /** The larger body of standing water this one is a piece of (`joinedWater`). */
  joined?: { id: string | number; seed: [number, number]; surface?: number };
  bounds: [number, number, number, number];
}

/** A piece of a body, in the feature tile at column `x` and row `z`. */
interface BodyPiece {
  polygon: WorldPolygon;
  x: number;
  z: number;
}

/** A feature tile's water as its stages are worked out. */
interface TileWater {
  address: TerrainPyramidTileAddress;
  origin: [number, number];
  size: number;
  bounds: readonly number[];
  /** Every water polygon of the tile but the sea's. */
  water: readonly WorldPolygon[];
  seas: readonly WorldPolygon[];
  /** The stage of the sea there (`seaOver`), whether or not the tile has any of it. */
  sea: TerrainWaterStage | undefined;
  /** The ground the tile's own levels are read from, once asked for. */
  ground?: Promise<((x: number, z: number) => number) | undefined>;
}

/** The flowing water of a feature tile and its surfaces. */
interface TileFlows {
  polygons: readonly WorldPolygon[];
  flows: readonly (TerrainWaterFlow | undefined)[];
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
  /** The sea's stage: reefs in the sea take it, and ground under the sea is leveled to it. */
  const sea: TerrainWaterStage | undefined =
    seaLevel === undefined ? undefined : { level: seaLevel, sea: true };
  const inlandSeas = (options.inlandSeas ?? []).map(({ bounds, level }) => {
    if (!bounds.every(Number.isFinite) || !Number.isFinite(level))
      throw new RangeError('an inland sea needs finite bounds and a finite level');
    return { bounds, stage: { level, sea: true } satisfies TerrainWaterStage };
  });
  /** The stage of the sea that holds all of `bounds`: an inland one's, else the ocean's. */
  const seaIn = ([minX, minZ, maxX, maxZ]: readonly number[]): TerrainWaterStage | undefined => {
    if (sea === undefined) return undefined;
    const inland = inlandSeas.find(
      ({ bounds: [west, north, east, south] }) =>
        (minX as number) >= west &&
        (minZ as number) >= north &&
        (maxX as number) <= east &&
        (maxZ as number) <= south,
    );
    return inland?.stage ?? sea;
  };
  /** A tile's place in `pyramid`'s frame, which a stream's own may shift and scale. */
  const placeOf = ({ level, x, z }: TerrainPyramidTileAddress) => {
    const size = terrainPyramidTileSize(pyramid, level);
    const origin: [number, number] = [pyramid.origin[0] + x * size, pyramid.origin[1] + z * size];
    return { origin, size };
  };
  /** The sea of a tile, by its middle: one on an inland sea's edge reaches past its bounds. */
  const seaOver = (address: TerrainPyramidTileAddress): TerrainWaterStage | undefined => {
    const { origin, size } = placeOf(address);
    const [x, z] = [origin[0] + size / 2, origin[1] + size / 2];
    return seaIn([x, z, x, z]);
  };
  /** A tile's water without what it has of any sea but `its`: a coarse tile reaches over two. */
  const waterOfSea = (
    water: readonly TerrainWaterFeature[],
    address: TerrainPyramidTileAddress,
    its: TerrainWaterStage | undefined,
  ): readonly TerrainWaterFeature[] => {
    if (inlandSeas.length === 0) return water;
    const { origin, size } = placeOf(address);
    return water.map((feature) =>
      isSea(feature) && feature.polygons !== undefined
        ? {
            ...feature,
            polygons: feature.polygons.filter(
              (polygon) => seaIn(toWorld(polygon, origin, size).bounds) === its,
            ),
          }
        : feature,
    );
  };
  if (!(cacheScale > 0) || !Number.isFinite(cacheScale))
    throw new RangeError('water staging cacheScale must be a positive number');
  const kept = (size: number): number => Math.max(12, Math.round(size * cacheScale));
  let disposed = false;
  const towns = terrainLevelGroundCircles(options.levelGround ?? []);
  /** The stages `townStage` gave: water between quays. */
  const townStages = new WeakSet<TerrainWaterStage>();
  /** Stages whose ground is left as it is: flowing water's, and pools' and small ponds'. */
  const surfaceOnly = new WeakSet<TerrainWaterStage>();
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
  /** Each native tile's flowing water, for the finer tiles cropped from it. */
  const tileFlows = new Map<string, Promise<TileFlows | undefined>>();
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
          sea: isSea(feature),
          feature,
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
   * starts from. Its pieces are joined where they cross a tile edge at the same place. `large` past
   * MAX_BODY_TILES; undefined when no piece of it holds the seed there.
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
      const body: BodyPiece[] = [{ polygon: pieces[startIndex] as WorldPolygon, x: sx, z: sz }];
      const join = size / 512;
      // Whether one piece goes on as another in the tile beside it: they cross the edge between
      // the two at the same place. Two polygons of one tile never are one water, whatever their
      // id: Protomaps files a tile's lakes of a kind under one, and joined by it, a lake 18 m up
      // the hill lent its level to the one at its foot (Tampere's Näsijärvi and Pyhäjärvi).
      const continues = (a: BodyPiece, b: BodyPiece): boolean => {
        const dx = b.x - a.x,
          dz = b.z - a.z;
        if (Math.abs(dx) + Math.abs(dz) !== 1) return false;
        if (!boundsTouch(a.polygon.bounds, b.polygon.bounds, join)) return false;
        const edge =
          dx !== 0
            ? pyramid.origin[0] + Math.max(a.x, b.x) * size
            : pyramid.origin[1] + Math.max(a.z, b.z) * size;
        const spans = spansAlong(b.polygon, edge, dx !== 0);
        return spansAlong(a.polygon, edge, dx !== 0).some(([from, to]) =>
          spans.some(([start, end]) => start <= to && end >= from),
        );
      };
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
        const candidates: BodyPiece[] = [];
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
            if (!body.some((member) => continues(member, candidate))) continue;
            body.push(candidate);
            candidates.splice(i, 1);
            grew = true;
          }
        }
        if (++grown > MAX_BODY_TILES) return 'large';
      }
      const polygons = body.map((member) => member.polygon);
      const others: WorldPolygon[] = [];
      const seas: WorldPolygon[] = [];
      for (const water of tiles.values())
        for (const feature of water)
          for (const polygon of feature.polygons)
            if (feature.sea) seas.push(polygon);
            else if (!polygons.includes(polygon)) others.push(polygon);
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
      return { polygons, others, seas, bounds, ...(joined ? { joined } : {}) };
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
    seas: readonly WorldPolygon[],
    bounds: readonly number[],
    level: number,
    shoreClip?: readonly number[],
  ): Promise<TerrainWaterStage | undefined> => {
    const side = Math.max(
      (bounds[2] as number) - (bounds[0] as number),
      (bounds[3] as number) - (bounds[1] as number),
    );
    // A long, narrow body (a canal, a drowned valley) is read finer, or no point falls in it.
    const narrow = polygons.reduce((width, polygon) => Math.max(width, extentOf(polygon).width), 0);
    const step = Math.max(
      Math.min(side / LATTICE, 0.7 * narrow),
      side / LATTICE_NARROW,
      finestCell / 2,
    );
    // Dry ground two elevation cells out, or one lattice step on a larger body.
    const out = Math.max(1, Math.ceil((SHORE_CELLS * finestCell) / step));
    const lattice = latticeOver(bounds, step, out + 2);
    const samples = latticeSamples(lattice, polygons, others, out, shoreClip, seas);
    const { interior, shore } = samples;
    const mouth = mouthOf(polygons, seas, finestCell / MOUTH_GAP);
    const inlet = samples.inlet || mouth > 0;
    // A ditch kilometres long and a few metres wide falls between the points: read along it.
    // Without a level it was drawn at the sea's, 8 m over the polders south of Rotterdam.
    if (interior.length === 0)
      for (const polygon of polygons.slice(0, MOST_THREADS)) {
        interior.push(...pointsInside(polygon));
        shore.push(
          ...shoreBeside(polygon, SHORE_CELLS * finestCell, [...polygons, ...others, ...seas]),
        );
      }
    if (interior.length === 0) return undefined;
    // One elevation level for the body, whichever tile asks: as road grading reads its ground.
    const elevation = Math.max(pyramid.minLevel, Math.min(level, pyramid.maxLevel - 2));
    const ground = await groundOver(
      [lattice.x0, lattice.z0, lattice.x0 + lattice.cols * step, lattice.z0 + lattice.rows * step],
      elevation,
    );
    if (ground === undefined) return undefined;
    const its = seaIn(bounds);
    const stage = terrainWaterStageFromSamples(
      {
        interior: interior.map(([x, z]) => ground(x, z)),
        shore: shore.map(([x, z]) => ground(x, z)),
        inlet,
      },
      its?.level,
    );
    if (stage === undefined || its === undefined) return stage;
    // Open to the sea: a cove, a dock, a lagoon with no bar the map knows.
    if (!stage.sea && !samples.sea && mouth < SEA_MOUTH) return stage;
    const { bank } = stage;
    return {
      ...its,
      ...(bank === undefined ? {} : { bank: Math.max(its.level, bank) }),
      ...(inlet ? { open: true } : {}),
    };
  };

  /**
   * The level of the body `polygon` (feature `feature`) belongs to, for the tile at `address`:
   * read from the whole body where it can be found, else from the tile's own piece.
   */
  const resolve = async (
    feature: TerrainWaterFeature,
    polygon: WorldPolygon,
    { water: tileWater, seas, address, bounds: tileBounds }: TileWater,
  ): Promise<TerrainWaterStage | undefined> => {
    const seed = interiorPoint(polygon);
    if (seed === undefined) return undefined;
    const own = (): Promise<TerrainWaterStage | undefined> => {
      const size = terrainPyramidTileSize(pyramid, address.level);
      const inset = size / 64;
      return measure(
        [polygon],
        tileWater.filter((other) => other !== polygon),
        seas,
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
      const read = measure(whole.polygons, whole.others, whole.seas, whole.bounds, level).then(
        (stage) => stage && { ...stage, span },
      );
      if (whole.joined === undefined || (await leadsRing(key, whole, asked))) return read;
      if ((await read)?.sea) return read;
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
    // The piece holding the seed: a tile's lakes of a kind share an id.
    const water = (await waterOf(level, sx, sz)) ?? [];
    const pieces = water.filter((feature) => feature.id === id).flatMap((f) => f.polygons);
    const piece = pieces.findIndex(holds(seed));
    if (piece < 0) return undefined;
    const polygons = [pieces[piece] as WorldPolygon];
    const key = `${id}@${level}/${sx}/${sz}#${piece}:window`;
    const known = levels.get(key);
    if (known) {
      if (!coarse)
        void known.then(() => {
          if (!disposed) confirm(key);
        });
      return remember(levels, key, known, kept(512));
    }
    const others = water
      .filter((feature) => !feature.sea)
      .flatMap((feature) => feature.polygons)
      .filter((polygon) => polygon !== polygons[0]);
    const seas = water.filter((feature) => feature.sea).flatMap((feature) => feature.polygons);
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
    const pending = measure(polygons, others, seas, bounds, level, [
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

  /** A feature tile's square and its water, for reading levels in it. */
  const tileWaterOf = (
    address: TerrainPyramidTileAddress,
    water: readonly { sea: boolean; polygons: readonly WorldPolygon[] }[],
  ): TileWater => {
    const { origin, size } = placeOf(address);
    return {
      address,
      origin,
      size,
      bounds: [origin[0], origin[1], origin[0] + size, origin[1] + size],
      water: water.filter((feature) => !feature.sea).flatMap((feature) => feature.polygons),
      seas: water.filter((feature) => feature.sea).flatMap((feature) => feature.polygons),
      sea: seaOver(address),
    };
  };

  /**
   * The ground of a feature tile, from the one elevation tile that holds it: a point past the
   * tile's edge, in the buffer its water is carried across, reads the edge.
   */
  const tileGround = (tile: TileWater): NonNullable<TileWater['ground']> => {
    if (tile.ground !== undefined) return tile.ground;
    const [west, north, east, south] = tile.bounds as [number, number, number, number];
    const inset = tile.size / 4096;
    const level = Math.max(pyramid.minLevel, Math.min(tile.address.level, pyramid.maxLevel - 2));
    tile.ground = groundOver(
      [west + inset, north + inset, east - inset, south - inset],
      level,
    ).then(
      (ground) =>
        ground &&
        ((x, z) =>
          ground(
            Math.max(west + inset, Math.min(east - inset, x)),
            Math.max(north + inset, Math.min(south - inset, z)),
          )),
    );
    return tile.ground;
  };

  /**
   * The level of water a few elevation cells across (a pond, a pool, a fountain): that of the
   * ground in it, no higher than its banks, and the sea's where it lies in the sea. Undefined
   * without ground.
   */
  const smallStage = async (
    polygon: WorldPolygon,
    tile: TileWater,
  ): Promise<TerrainWaterStage | undefined> => {
    const inside = pointsInside(polygon);
    const [seed] = inside;
    if (seed === undefined) return undefined;
    const { sea } = tile;
    if (
      sea !== undefined &&
      (tile.seas.some((other) => containsPoint(other, ...seed)) ||
        mouthOf([polygon], tile.seas, finestCell / MOUTH_GAP) >= SEA_MOUTH)
    )
      return { ...sea };
    const ground = await tileGround(tile);
    if (ground === undefined) return undefined;
    const shore = shoreBeside(polygon, 1.5 * finestCell, [...tile.water, ...tile.seas]).map(
      ([x, z]) => ground(x, z),
    );
    const own = inside.map(([x, z]) => ground(x, z)).sort((a, b) => a - b);
    shore.sort((a, b) => a - b);
    let level = quantile(own, 0.25);
    const bank = shore.length > 0 ? quantile(shore, 0.25) : undefined;
    if (bank !== undefined) level = Math.min(level, bank + TERRAIN_WATER_ABOVE_BANK);
    if (sea !== undefined && level < sea.level + SEA_BAND) {
      if (shore.length === 0 || quantile(shore, 0.5) >= sea.level - TERRAIN_BASIN_DEPTH)
        return { ...sea };
      if (bank !== undefined) level = Math.max(level, bank - 1);
    }
    return { level, sea: false };
  };

  /** Whether water within one tile is too small to read a body's level for. */
  const small = (
    feature: TerrainWaterFeature,
    [minX, minZ, maxX, maxZ]: WorldPolygon['bounds'],
    { origin, size }: TileWater,
  ): boolean => {
    if (!isTerrainStandingWater(feature)) return true;
    const edge = size / 256;
    const clipped =
      minX <= origin[0] + edge ||
      minZ <= origin[1] + edge ||
      maxX >= origin[0] + size - edge ||
      maxZ >= origin[1] + size - edge;
    return !clipped && Math.max(maxX - minX, maxZ - minZ) < finestCell * MIN_BODY_CELLS;
  };

  /**
   * The stage of a tile's standing water, a pool or a pond too: all but the sea and what flows.
   * Undefined where it is left to the tile's own reading.
   */
  const stillStage = async (
    feature: TerrainWaterFeature,
    shape: WorldPolygon,
    tile: TileWater,
  ): Promise<TerrainWaterStage | undefined> => {
    if (small(feature, shape.bounds, tile)) {
      if (tile.address.level < sourceMaxLevel) return undefined;
      const stage = await smallStage(shape, tile);
      if (stage !== undefined) surfaceOnly.add(stage);
      return stage;
    }
    const { sea } = tile;
    if (sea === undefined || !isReef(feature)) return resolve(feature, shape, tile);
    // A reef in the sea: the sea's level. One the sea does not lie over keeps the bank its own
    // shore reads where the ground under it is a fill: the land beside a fringing reef is capped
    // as a lake's shore is (see `levelGround`). Without it Bora Bora's lagoon shores stood in
    // banks over 3 m along 18.5 km of its reefs, where the reefs staged as lakes had left 4.9 km.
    const meets = reefMeetsSea(shape, tile.seas, tile.size / 256);
    const own = await resolve(feature, shape, tile).catch(() => undefined);
    if (!meets) return own;
    return own?.bank === undefined ? sea : { ...sea, bank: Math.max(sea.level, own.bank) };
  };

  /** Whether a narrow piece of water the map calls still falls along its length like a river. */
  const falls = (polygon: WorldPolygon, ground: (x: number, z: number) => number): boolean => {
    const { area, width } = extentOf(polygon);
    if (width > RAVINE_WIDTH || area < RAVINE_LENGTH * width * width) return false;
    const ring = polygon.rings[0] as Float64Array;
    const every = 2 * Math.max(1, Math.floor(ring.length / 2 / 96));
    const points: [number, number, number][] = [];
    for (let k = 0; k + 1 < ring.length; k += every) {
      const x = ring[k] as number,
        z = ring[k + 1] as number;
      points.push([x, z, ground(x, z)]);
    }
    if (points.length < 6) return false;
    // A plane by least squares: how far the shores fall along it, and how much of them it says.
    const n = points.length;
    const mean = (k: 0 | 1 | 2): number => points.reduce((sum, p) => sum + p[k], 0) / n;
    const [mx, mz, mh] = [mean(0), mean(1), mean(2)];
    let xx = 1,
      zz = 1,
      xz = 0,
      xh = 0,
      zh = 0,
      hh = 0;
    for (const [x, z, h] of points) {
      xx += (x - mx) ** 2;
      zz += (z - mz) ** 2;
      xz += (x - mx) * (z - mz);
      xh += (x - mx) * (h - mh);
      zh += (z - mz) * (h - mh);
      hh += (h - mh) ** 2;
    }
    const determinant = xx * zz - xz * xz;
    if (determinant <= 0 || hh === 0) return false;
    const gx = (xh * zz - zh * xz) / determinant,
      gz = (zh * xx - xh * xz) / determinant;
    const along = points.map(([x, z]) => gx * (x - mx) + gz * (z - mz));
    const fall = Math.max(...along) - Math.min(...along);
    return fall >= RAVINE_FALL && (gx * xh + gz * zh) / hh >= RAVINE_FIT;
  };

  /** Run a job's steps, letting a frame through each time a slice of the thread is spent. */
  const inSlices = async <T>(steps: Generator<void, T>): Promise<T | undefined> => {
    let slice = performance.now();
    for (;;) {
      const step = steps.next();
      if (step.done) return step.value;
      if (performance.now() - slice < FLOW_SLICE_MS) continue;
      await breathe();
      if (disposed) return undefined;
      slice = performance.now();
    }
  };

  /**
   * The flowing water of the native tile at `level`/`x`/`z` and the surface of each piece, worked
   * out once for every finer tile cropped from it. A piece a host stages whole has none.
   */
  const flowsOf = (level: number, x: number, z: number): Promise<TileFlows | undefined> => {
    const key = `${level}/${x}/${z}`;
    const known = tileFlows.get(key);
    if (known) return remember(tileFlows, key, known, kept(96));
    const pending = (async (): Promise<TileFlows | undefined> => {
      const features = await waterOf(level, x, z);
      if (features === undefined || disposed) return undefined;
      const address = { level, x, z };
      const tile = tileWaterOf(address, features);
      const { origin, size, sea } = tile;
      const flowing: { polygon: WorldPolygon; feature: TerrainWaterFeature }[] = [];
      const still: { polygon: WorldPolygon; feature: TerrainWaterFeature }[] = [];
      const inTown = terrainLevelGroundNear(towns, address).length > 0;
      const others: TerrainWaterFlowOther[] = [];
      /** What lies beside flowing water, by its place in `others`. */
      const settled: { polygon: WorldPolygon; index: number }[] = [];
      for (const { feature, polygons } of features) {
        if (isSea(feature)) continue;
        for (const polygon of polygons) {
          const town = inTown ? townStage(feature, polygon, origin, size, address) : undefined;
          if (town !== undefined) {
            others.push({ surface: town.sea ? town.level + TERRAIN_SEA_MARGIN : town.level });
            settled.push({ polygon, index: others.length });
          } else if (isFlowingWater(feature)) flowing.push({ polygon, feature });
          else {
            const { width, area } = extentOf(polygon);
            const narrow = width <= RAVINE_WIDTH && area >= RAVINE_LENGTH * width * width;
            const ground =
              narrow && !isReef(feature) && !UNSTAGED.has(feature.class ?? '')
                ? await tileGround(tile)
                : undefined;
            if (ground !== undefined && falls(polygon, ground)) flowing.push({ polygon, feature });
            else still.push({ polygon, feature });
          }
        }
      }
      if (flowing.length === 0 || disposed) return undefined;
      const ground = await tileGround(tile);
      if (ground === undefined || disposed) return undefined;

      const across = level >= sourceMaxLevel ? FLOW_STEPS : FLOW_STEPS_COARSE;
      const step = size / across;
      const margin = across / 64 + 1;
      const cols = across + 2 * margin + 1;
      const grid = {
        x0: origin[0] - margin * step,
        z0: origin[1] - margin * step,
        step,
        cols,
        rows: cols,
      };
      const flow = new Uint16Array(cols * cols);
      const beside = new Uint16Array(cols * cols);
      const extents = flowing.map(({ polygon }) => extentOf(polygon));
      // The narrow over the wide: a tributary mapped on into its river is its own up to there.
      const order = flowing
        .map((_, i) => i)
        .sort((a, b) => (extents[b]?.area ?? 0) - (extents[a]?.area ?? 0));
      const drawn = flowing.map(() => 0);
      const over = new Map<number, Map<number, number>>();
      for (const i of order) {
        const { polygon } = flowing[i] as (typeof flowing)[number];
        const mark = (j: number): void => {
          const was = flow[j] as number;
          if (was === i + 1) return;
          if (was !== 0) {
            const by = over.get(was - 1) ?? new Map<number, number>();
            by.set(i, (by.get(i) ?? 0) + 1);
            over.set(was - 1, by);
          }
          flow[j] = i + 1;
          drawn[i] = (drawn[i] ?? 0) + 1;
        };
        eachPoint(grid, polygon, mark);
        // A channel no wider than the grid's own step is followed along its banks.
        if ((extents[i]?.width ?? 0) < 3 * step) eachEdgePoint(grid, polygon, mark);
      }
      if (sea !== undefined && tile.seas.length > 0) {
        others.push({ surface: sea.level + TERRAIN_SEA_MARGIN, open: true });
        for (const polygon of tile.seas) settled.push({ polygon, index: others.length });
      }
      for (const { polygon, index } of settled) rasterize(grid, [polygon], beside, index);
      const standing = still.flatMap(({ polygon, feature }) => {
        if (!flowing.some((other) => boundsTouch(other.polygon.bounds, polygon.bounds, step)))
          return [];
        const other: TerrainWaterFlowOther = { surface: Number.NaN };
        others.push(other);
        rasterize(grid, [polygon], beside, others.length);
        return [{ polygon, feature, other, index: others.length }];
      });
      // Only the lakes a river touches are read: each is a body to walk.
      const touched = new Set<number>();
      for (let i = cols; i < flow.length - cols; i++) {
        if (flow[i] === 0) continue;
        for (const j of [i, i - 1, i + 1, i - cols, i + cols]) touched.add(beside[j] as number);
      }
      // A stretch of a river whose level the host sets.
      const authoredAt = new Map<number, number>();
      for (const [i, { feature, polygon }] of flowing.entries()) {
        if (options.authored === undefined || options.exclude?.(feature) !== true) continue;
        const place = { origin, tileSize: size, pyramid };
        eachPoint(grid, polygon, (j) => {
          if (flow[j] !== i + 1) return;
          const u = (grid.x0 + (j % cols) * step - origin[0]) / size,
            v = (grid.z0 + Math.floor(j / cols) * step - origin[1]) / size;
          const height = options.authored?.(feature, { outer: [[u, v]] }, place);
          if (height === undefined || !Number.isFinite(height)) return;
          let index = authoredAt.get(height);
          if (index === undefined) {
            others.push({ surface: height - AUTHORED_DEPTH, same: true });
            index = others.length;
            authoredAt.set(height, index);
          }
          beside[j] = index;
          flow[j] = 0;
          drawn[i] = (drawn[i] ?? 0) - 1;
        });
      }
      await Promise.all(
        standing.map(async ({ polygon, feature, other, index }) => {
          if (!touched.has(index)) return;
          if (options.exclude?.(feature) === true) {
            if (polygon.surface !== undefined) other.surface = polygon.surface - AUTHORED_DEPTH;
            return;
          }
          const stage = await stillStage(feature, polygon, tile).catch(() => undefined);
          if (stage === undefined) return;
          other.surface = stage.sea ? stage.level + TERRAIN_SEA_MARGIN : stage.level;
          if (stage.open === true) other.open = true;
        }),
      );
      if (disposed) return undefined;
      const flows = await inSlices(
        terrainWaterFlows({
          grid,
          flowing: flow,
          beside,
          others: others.map((other) => (Number.isNaN(other.surface) ? undefined : other)),
          waters: flowing.map(({ polygon }, i) => ({
            outline: polygon.rings[0] as Float64Array,
            width: extents[i]?.width ?? 0,
          })),
          cell: finestCell,
          ground,
          ...(sea === undefined ? {} : { seaLevel: sea.level }),
        }),
      );
      if (flows === undefined) return undefined;
      const surfaces: (TerrainWaterFlow | undefined)[] = flowing.map(({ feature, polygon }, i) => {
        // All of it the host's.
        if (
          (drawn[i] ?? 0) <= 0 &&
          options.exclude?.(feature) === true &&
          polygon.surface !== undefined &&
          !Number.isNaN(polygon.surface)
        )
          return undefined;
        // Mapped twice: at the surface of the one that lies over it.
        const covered = [...(over.get(i) ?? [])].sort((a, b) => b[1] - a[1])[0];
        return covered !== undefined && covered[1] * 2 > (drawn[i] ?? 0)
          ? flows[covered[0]]
          : flows[i];
      });
      return { polygons: flowing.map(({ polygon }) => polygon), flows: surfaces };
    })().catch(() => undefined);
    return remember(tileFlows, key, pending, kept(96));
  };

  /** The stage of a polygon of flowing water in a tile, from its native tile's flows. */
  const flowStage = (
    shape: WorldPolygon,
    { origin, size, sea }: TileWater,
    { polygons, flows }: TileFlows,
  ): TerrainWaterStage | undefined => {
    const inside = interiorPoint(shape);
    if (inside === undefined) return undefined;
    // The last that holds it: a channel mapped over another is the narrower.
    const found = polygons
      .map((polygon, i) => ({ polygon, flow: flows[i] }))
      .filter(({ polygon }) => containsPoint(polygon, ...inside));
    const flow = found[found.length - 1]?.flow;
    if (flow === undefined) return undefined;
    const level = flow.at(...inside);
    const flat = (x: number, z: number): boolean => Math.abs(flow.at(x, z) - level) < 1e-6;
    const ring = shape.rings[0] as Float64Array;
    const every = 2 * Math.max(1, Math.floor(ring.length / 2 / 256));
    let even = pointsInside(shape).every((point) => flat(...point));
    for (let k = 0; even && k + 1 < ring.length; k += every)
      even = flat(ring[k] as number, ring[k + 1] as number);
    let stage: TerrainWaterStage;
    if (!even)
      stage = {
        level,
        sea: false,
        flow: (u, v) => flow.at(origin[0] + u * size, origin[1] + v * size),
      };
    else if (sea !== undefined && Math.abs(level - sea.level - TERRAIN_SEA_MARGIN) < 1e-6)
      stage = { ...sea };
    else stage = { level, sea: false };
    surfaceOnly.add(stage);
    return stage;
  };

  /** Stage a tile's water, once per tile object. */
  const stage = (tile: TerrainSemanticTile, address: TerrainPyramidTileAddress): Promise<void> => {
    const known = staged.get(tile);
    if (known) return known;
    const work = (async (): Promise<void> => {
      const { origin, size } = placeOf(address);
      const world = tile.water.map((feature) => ({
        sea: isSea(feature),
        polygons: (feature.polygons ?? []).map((polygon) => toWorld(polygon, origin, size)),
      }));
      const own = tileWaterOf(address, world);
      const pending: Promise<void>[] = [];
      const inTown = terrainLevelGroundNear(towns, address).length > 0;
      // The native tile this one is cropped from, or is.
      const crop = Math.max(0, address.level - sourceMaxLevel);
      const falling = world.some((feature) => !feature.sea && feature.polygons.length > 0)
        ? await flowsOf(address.level - crop, address.x >> crop, address.z >> crop)
        : undefined;
      if (disposed) return;
      for (const [f, feature] of tile.water.entries()) {
        for (const [p, polygon] of (feature.polygons ?? []).entries()) {
          const shape = world[f]?.polygons[p] as WorldPolygon;
          const town = inTown ? townStage(feature, shape, origin, size, address) : undefined;
          if (town !== undefined) {
            stages.set(polygon, town);
            continue;
          }
          if (isSea(feature)) {
            // The ocean's needs no stage: every reader knows its level.
            const its = seaIn(shape.bounds);
            if (its !== undefined && its !== sea) stages.set(polygon, its);
            continue;
          }
          // Flowing water a host stages in part keeps its own level past that part.
          const flow = falling && flowStage(shape, own, falling);
          if (flow !== undefined) {
            stages.set(polygon, flow);
            continue;
          }
          if (isFlowingWater(feature) || options.exclude?.(feature)) continue;
          if (own.sea !== undefined && isReef(feature) && reefUnderSea(shape, own.seas)) {
            seaReefs.add(polygon);
            stages.set(polygon, own.sea);
            continue;
          }
          pending.push(
            stillStage(feature, shape, own).then(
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
      const wet = own.water.flatMap((shape) => {
        const inside = interiorPoint(shape);
        return inside === undefined ? [] : [inside];
      });
      if (wet.length > 0) yieldCoarse(own.bounds, wet);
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

  /** Whether a host draws any of a feature's water in a tile at a height of its own. */
  const heldHere = (feature: TerrainWaterFeature, address: TerrainPyramidTileAddress): boolean => {
    if (options.authored === undefined) return false;
    const { origin, size } = placeOf(address);
    return (feature.polygons ?? []).some(
      (polygon) =>
        options.authored?.(feature, polygon, { origin, tileSize: size, pyramid }) !== undefined,
    );
  };

  /** The ground at the height a host draws a polygon at, where it draws it at one of its own. */
  const heldLevel = (
    feature: TerrainWaterFeature,
    polygon: TerrainSemanticPolygon,
    address: TerrainPyramidTileAddress,
  ): number | undefined => {
    // Whether or not the rest of its map feature is staged here: a host may hold one basin of it.
    if (options.authored === undefined || isSea(feature)) return undefined;
    const { origin, size } = placeOf(address);
    return options.authored(feature, polygon, { origin, tileSize: size, pyramid });
  };

  /**
   * The unleveled ground of a stream's tile (4) and of each tile beside it that `polygons` come
   * within `pad` samples of, by (dz + 1) * 3 + dx + 1, their water handed to `visit` with the
   * corner the tile stands at. One that cannot be read leaves its side to this tile's own data.
   */
  const beside = async (
    { address, heightfield, origin, tileSize, signal }: TerrainPyramidTileLayerContext,
    polygons: readonly WorldPolygon[],
    pad: number,
    visit: (
      water: readonly TerrainWaterFeature[],
      neighbor: TerrainPyramidTileAddress,
      corner: [number, number],
    ) => void,
  ): Promise<Map<number, Heightfield>> => {
    const margin = pad * Math.max(heightfield.cellSize[0], heightfield.cellSize[1]);
    const count = terrainPyramidTileCount(address.level);
    const fields = new Map<number, Heightfield>([[4, heightfield]]);
    const around: Promise<void>[] = [];
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const x = address.x + dx,
          z = address.z + dz;
        if ((dx === 0 && dz === 0) || x < 0 || z < 0 || x >= count || z >= count) continue;
        const corner: [number, number] = [origin[0] + dx * tileSize, origin[1] + dz * tileSize];
        const square = [corner[0], corner[1], corner[0] + tileSize, corner[1] + tileSize];
        if (!polygons.some((polygon) => boundsTouch(polygon.bounds, square, margin))) continue;
        const neighbor = { level: address.level, x, z };
        around.push(
          unstaged.load(neighbor, signal).then(
            (next) => visit(next?.water ?? [], neighbor, corner),
            () => undefined,
          ),
          fieldOf(neighbor).then((field) => {
            if (field) fields.set((dz + 1) * 3 + dx + 1, field);
          }),
        );
      }
    await Promise.all(around);
    return fields;
  };

  return {
    source,
    async transformHeightfield(context, heightSource) {
      if (streamSource === undefined) {
        streamSource = heightSource;
        provideStream(heightSource);
      }
      const { heightfield, address, origin, tileSize, signal } = context;
      if (disposed || signal.aborted) return heightfield;
      const sea = seaOver(address);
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
      // Whatever a host draws the sea at, its ground belongs at or below the sea's level. And
      // `exclude` is read by feature, which the whole sea shares: Protomaps' ocean is feature 1
      // everywhere, and the Earth pack's stage for the Saint Petersburg flood barrier, keyed 1,
      // excluded the sea around Oʻahu. The reefs in the sea are leveled with it.
      const seaPolygons =
        sea === undefined ? [] : seaOfTile(waterOfSea(tile.water, address, sea), origin, tileSize);
      const beds: WaterBed[] =
        sea === undefined
          ? []
          : seaPolygons.map((polygon) => ({
              polygon,
              level: () => sea.level,
              low: true,
              held: tile.water.some((feature) => isSea(feature) && heldHere(feature, address)),
            }));
      const held: HeldWater[] = [];
      for (const feature of tile.water) {
        if (sea !== undefined && isSea(feature)) continue;
        // A coarser tile's lakes are left be: whether one was staged yet would be timing.
        if (!fine) continue;
        for (const polygon of feature.polygons ?? []) {
          // The height a host draws it at, over one worked out here: a river held for a reach of its
          // course is staged along all of it, and below the Baihetan dam that course, 100 m over
          // the tailwater the host holds, raised the valley floor over the dam's foot.
          const level = heldLevel(feature, polygon, address);
          const stage = stages.get(polygon);
          if (level !== undefined) {
            const shape = toWorld(polygon, origin, tileSize);
            held.push({ polygon: shape, level });
            // One basin of a feature staged here: the ground's fill is leveled as in the others.
            if (stage && !options.exclude?.(feature) && !surfaceOnly.has(stage))
              if (!townStages.has(stage)) pieces.push({ polygon: shape, stage, quay: false });
            continue;
          }
          if (stage === undefined || seaReefs.has(polygon)) continue;
          const shape = toWorld(polygon, origin, tileSize);
          const quay = townStages.has(stage);
          if (!surfaceOnly.has(stage)) pieces.push({ polygon: shape, stage, quay });
          if (quay) continue;
          const { flow } = stage;
          beds.push({
            polygon: shape,
            level: flow
              ? (x, z) => flow((x - origin[0]) / tileSize, (z - origin[1]) / tileSize)
              : () => stage.level,
            low: sea !== undefined && stage.level < sea.level + SEA_BAND,
          });
        }
      }
      if (pieces.length === 0 && beds.length === 0 && held.length === 0) return heightfield;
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
        const polygons = [...seaPolygons];
        const fields = await beside(context, seaPolygons, pad, (water, neighbor, corner) => {
          polygons.push(...seaOfTile(waterOfSea(water, neighbor, sea), corner, tileSize));
        });
        if (signal.aborted) return heightfield;
        shore = { level: sea.level, polygons, fields };
      }
      const leveled =
        pieces.length === 0 && shore === undefined
          ? heightfield
          : levelGround(heightfield, pieces, [...banks.values()], cell, shore);
      const lowest = heightfield.heightExtent().min;
      let met = leveled;
      if (held.some(({ level }) => lowest < level - LEVEL_TOLERANCE)) {
        // The water a host draws at a height of its own, here and in the tiles beside this one.
        const pad = hillsidePad(heightfield, cell);
        const waters = [...held];
        const fields = await beside(
          context,
          held.map(({ polygon }) => polygon),
          pad,
          (water, neighbor, corner) => {
            for (const feature of water)
              for (const polygon of feature.polygons ?? []) {
                const level = heldLevel(feature, polygon, neighbor);
                if (level !== undefined)
                  waters.push({ polygon: toWorld(polygon, corner, tileSize), level });
              }
          },
        );
        if (signal.aborted) return heightfield;
        met = meetHillsides(leveled, waters, fields, cell);
      }
      return shelveBeds(met, beds, cell);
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
      tileFlows.clear();
      fields.clear();
      levels.clear();
      filled.clear();
      yielded.clear();
      capBlocks.clear();
    },
  };
}

/** The part of `lattice` over the bounds of `polygons`, with `pad` points more around it. */
function windowOver(
  { x0, z0, step, zStep = step, cols, rows }: Lattice,
  polygons: readonly WorldPolygon[],
  pad: number,
): LatticeWindow | undefined {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity;
  for (const { bounds } of polygons) {
    minX = Math.min(minX, bounds[0]);
    minZ = Math.min(minZ, bounds[1]);
    maxX = Math.max(maxX, bounds[2]);
    maxZ = Math.max(maxZ, bounds[3]);
  }
  const c0 = Math.max(0, Math.floor((minX - x0) / step) - pad),
    r0 = Math.max(0, Math.floor((minZ - z0) / zStep) - pad),
    c1 = Math.min(cols - 1, Math.ceil((maxX - x0) / step) + pad),
    r1 = Math.min(rows - 1, Math.ceil((maxZ - z0) / zStep) + pad);
  return c1 < c0 || r1 < r0 ? undefined : { c0, r0, cols: c1 - c0 + 1, rows: r1 - r0 + 1 };
}

/** Water a host draws at a height of its own (`authored`), which its ground is brought up to. */
interface HeldWater {
  polygon: WorldPolygon;
  level: number;
}

/** Samples past a field's edges `meetHillsides` reads. */
function hillsidePad(heightfield: Heightfield, cell: number): number {
  const [x, z] = heightfield.cellSize;
  return Math.ceil((DAM_REACHES * (HILLSIDE_CELLS * cell + Math.max(x, z))) / Math.min(x, z)) + 1;
}

/**
 * Close the gap between water a host draws at a height of its own and the hillside at that height.
 *
 * A reservoir filled since the elevation was surveyed lies over its dry valley, and its mapped shore
 * comes down a little low on the valley's side: on a slope of 1 in 2, a shore 40 m out stood its
 * water on a wall 20 m high, along most of the Three Gorges. Ground between the two, with the water
 * on one side of it and ground as high as the water within reach on the other, is raised to the
 * water; and the bed under the water there starts at the shore and slopes down, as a sounded one
 * does. The valley below a dam has no such ground beyond it, only to its sides, and stays. In a
 * gorge its sides are within reach of the dam's foot too, so nothing is raised between two waters
 * held at different heights (`DAM_REACHES`): the dam stands there.
 */
function meetHillsides(
  heightfield: Heightfield,
  waters: readonly HeldWater[],
  fields: ReadonlyMap<number, Heightfield>,
  cell: number,
): Heightfield {
  const { cols, rows, origin, worldSize, heightRange } = heightfield;
  const xStep = worldSize[0] / (cols - 1);
  const zStep = worldSize[1] / (rows - 1);
  const step = Math.max(xStep, zStep);
  const pad = hillsidePad(heightfield, cell);
  const wide = cols + 2 * pad,
    deep = rows + 2 * pad;
  const size = wide * deep;
  const lattice: Lattice = {
    x0: origin[0] - pad * xStep,
    z0: origin[1] - pad * zStep,
    step: xStep,
    zStep,
    cols: wide,
    rows: deep,
  };
  const levels = new Float32Array(size).fill(Number.NEGATIVE_INFINITY);
  const wet = new Uint8Array(size);
  for (const { polygon, level } of waters) {
    const window = windowOver(lattice, [polygon], 0);
    if (window === undefined) continue;
    const { c0, r0, cols: across, rows: down } = window;
    const inside = new Uint8Array(across * down);
    rasterize(lattice, [polygon], inside, INSIDE, window);
    for (let r = 0; r < down; r++)
      for (let c = 0; c < across; c++) {
        if (inside[r * across + c] !== INSIDE) continue;
        const i = (r + r0) * wide + c + c0;
        wet[i] = INSIDE;
        if (level > (levels[i] as number)) levels[i] = level;
      }
  }
  const index = (): Float32Array => {
    const carried = new Float32Array(size);
    for (let i = 0; i < size; i++) carried[i] = i;
    return carried;
  };
  const reach = HILLSIDE_CELLS * cell + step;
  const water = index();
  const toWater = distanceFrom(wet, wide, deep, xStep, zStep, water);
  // The dry ground within reach of the water, and where it stands as high.
  const ground = new Float32Array(size).fill(Number.NEGATIVE_INFINITY);
  const high = new Uint8Array(size);
  for (let r = 0; r < deep; r++)
    for (let c = 0; c < wide; c++) {
      const i = r * wide + c;
      if (wet[i] !== 0 || (toWater[i] as number) > reach) continue;
      ground[i] = groundAround(fields, cols, rows, c - pad, r - pad);
      if ((ground[i] as number) >= (levels[water[i] as number] as number) - BED_LIP)
        high[i] = INSIDE;
    }
  // How far lower water is held, where the tile and its surroundings hold any.
  let top = Number.NEGATIVE_INFINITY;
  for (const { level } of waters) top = Math.max(top, level);
  const low = levels.map((level) => (level < top - BED_SOUNDED ? level : Number.NEGATIVE_INFINITY));
  const foot = low.some((level) => level !== Number.NEGATIVE_INFINITY) ? index() : undefined;
  const toFoot = foot
    ? distanceFrom(
        Uint8Array.from(low, (level) => (level === Number.NEGATIVE_INFINITY ? 0 : INSIDE)),
        wide,
        deep,
        xStep,
        zStep,
        foot,
      )
    : undefined;
  const hill = index();
  const toHigh = distanceFrom(high, wide, deep, xStep, zStep, hill);
  // The shore as it stands, or is brought up: how far each sample of the gap is raised.
  const shares = new Float32Array(size);
  const shore = high.slice();
  for (let i = 0; i < size; i++) {
    const from = toWater[i] as number;
    if (wet[i] !== 0 || from > reach || high[i] !== 0) continue;
    const gap = from + (toHigh[i] as number);
    if (gap >= reach) continue;
    if (
      toFoot !== undefined &&
      (toFoot[i] as number) < DAM_REACHES * reach &&
      (low[(foot as Float32Array)[i] as number] as number) <
        (levels[water[i] as number] as number) - BED_SOUNDED
    )
      continue;
    // The hillside lies beyond the ground from the water, not along the shore from it.
    const w = water[i] as number,
      h = hill[i] as number;
    const c = i % wide,
      r = (i - c) / wide;
    const wx = ((w % wide) - c) * xStep,
      wz = (Math.floor(w / wide) - r) * zStep;
    const hx = ((h % wide) - c) * xStep,
      hz = (Math.floor(h / wide) - r) * zStep;
    if (wx * hx + wz * hz >= 0) continue;
    shares[i] = Math.min(1, (reach - gap) / (HILLSIDE_FADE * reach));
    if (shares[i] === 1) shore[i] = INSIDE;
  }
  const toShore = distanceFrom(shore, wide, deep, xStep, zStep);
  const toLand = distanceFrom(
    wet.map((mark) => (mark === 0 ? INSIDE : 0)),
    wide,
    deep,
    xStep,
    zStep,
  );
  const span = heightRange.max - heightRange.min;
  const grid = heightfield.copySamples();
  const floors = new Float32Array(cols * rows).fill(Number.NEGATIVE_INFINITY);
  let moved = false;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = (r + pad) * wide + c + pad;
      const at = r * cols + c;
      const height = heightRange.min + (grid[at] as number) * span;
      let target: number;
      if (wet[i] !== 0) {
        // Under the water, out from a shore that is ground: not from a dam's face.
        const out = toShore[i] as number;
        if (out > (toLand[i] as number) + step) continue;
        target = (levels[i] as number) - BED_LIP - BED_SLOPE * Math.max(0, out - step);
        // And the bed as the data has it, further out.
        if (out > reach) target -= out - reach;
      } else {
        const level = levels[water[i] as number] as number;
        if (high[i] !== 0) floors[at] = Math.min(height, level);
        const share = shares[i] as number;
        if (share === 0) continue;
        target = height + (level - height) * share;
      }
      if (target <= height + LEVEL_TOLERANCE) continue;
      floors[at] = target;
      grid[at] = Math.min(1, (target - heightRange.min) / span);
      moved = true;
    }
  if (!moved) return heightfield;
  const met = new Heightfield(grid, cols, rows, {
    origin: heightfield.origin,
    worldSize: heightfield.worldSize,
    height: heightfield.heightRange,
    validated: true,
  });
  setGroundFloors(met, floors);
  return met;
}

/** Water whose bed is shaped (`shelveBeds`), and the height of the ground at its surface. */
interface WaterBed {
  polygon: WorldPolygon;
  level(x: number, z: number): number;
  /** About as low as the sea, or lower: soundings may lie on the land beside it. */
  low: boolean;
  /** Drawn at a host's own height, whose edge does not come down to a bed a little way under it. */
  held?: boolean;
}

/**
 * Raise the ground at the edge of water that lies far under it, so the shore is met by a shelving
 * bed. The data under a harbour, a lagoon or an estuary is often its soundings, and the ground
 * drawn between the last sample on land (3 m) and the first in the water (-30 m) had fallen half
 * the way at the shore itself: the water stood on a wall over a trench along 30 km of Shenzhen's
 * shores, 25 m deep. The bed is under the water and cut away with the ground there; what shows is
 * the land drawn to the edge. Beside water about as low as the sea the first cells of land may hold
 * soundings too (land built out since the survey), and are brought up to the shore the same.
 */
function shelveBeds(
  heightfield: Heightfield,
  beds: readonly WaterBed[],
  cell: number,
): Heightfield {
  const { cols, rows, origin, worldSize, heightRange } = heightfield;
  if (beds.length === 0) return heightfield;
  const xStep = worldSize[0] / (cols - 1);
  const zStep = worldSize[1] / (rows - 1);
  const field: Lattice = { x0: origin[0], z0: origin[1], step: xStep, zStep, cols, rows };
  const span = heightRange.max - heightRange.min;
  const lowest = heightfield.heightExtent().min;
  const size = cols * rows;
  // The water's own ground height at each sample in it, and which samples are in water.
  let levels: Float32Array | undefined;
  const wet = new Uint8Array(size);
  const LOW = 2;
  // The edge of water whose level is staged comes down to a bed this far under it (water-shore.ts).
  const [deep, sunk] = beds.some((bed) => bed.held)
    ? [BED_LIP, 2 * BED_LIP]
    : [BED_DEPTH, BED_SOUNDED];
  for (const { polygon, level, low } of beds) {
    const middle = interiorPoint(polygon);
    // Mostly nothing in the tile lies that far under its water.
    if (middle === undefined || lowest >= level(...middle) - deep) continue;
    const window = windowOver(field, [polygon], 0);
    if (window === undefined) continue;
    const { c0, r0, cols: across, rows: down } = window;
    const inside = new Uint8Array(across * down);
    rasterize(field, [polygon], inside, INSIDE, window);
    levels ??= new Float32Array(size).fill(Number.NEGATIVE_INFINITY);
    for (let r = 0; r < down; r++)
      for (let c = 0; c < across; c++) {
        if (inside[r * across + c] !== INSIDE) continue;
        const i = (r + r0) * cols + c + c0;
        const height = level(origin[0] + (c + c0) * xStep, origin[1] + (r + r0) * zStep);
        if (height > (levels[i] as number)) levels[i] = height;
        wet[i] = Math.max(wet[i] as number, low ? LOW : INSIDE);
      }
  }
  if (levels === undefined) return heightfield;
  const grid = heightfield.copySamples();
  const heightOf = (i: number): number => heightRange.min + (grid[i] as number) * span;
  // Which water lies over soundings, and whether anything does.
  const sounded = new Uint8Array(size);
  let any = false;
  for (let i = 0; i < size; i++) {
    if (wet[i] === LOW) any = true;
    if (wet[i] !== 0 && heightOf(i) < (levels[i] as number) - deep) sounded[i] = 1;
    if (sounded[i] === 1) any = true;
  }
  if (!any) return heightfield;
  const nearest = new Float32Array(size);
  for (let i = 0; i < size; i++) nearest[i] = i;
  const toWater = distanceFrom(
    wet.map((mark) => (mark === 0 ? 0 : INSIDE)),
    cols,
    rows,
    xStep,
    zStep,
    nearest,
  );
  const toLand = distanceFrom(
    wet.map((mark) => (mark === 0 ? INSIDE : 0)),
    cols,
    rows,
    xStep,
    zStep,
  );
  const step = Math.max(xStep, zStep);
  const raised = grid.slice();
  // How low a road's grading may leave the ground here: it reads the soundings themselves.
  const floors =
    groundFloorsOf(heightfield)?.slice() ?? new Float32Array(size).fill(Number.NEGATIVE_INFINITY);
  let moved = false;
  for (let i = 0; i < size; i++) {
    const height = heightOf(i);
    let target: number;
    if (wet[i] !== 0) {
      if (sounded[i] === 0) continue;
      const past = Math.max(0, (toLand[i] as number) - step);
      target = (levels[i] as number) - BED_LIP - BED_SLOPE * past;
      floors[i] = Math.max(floors[i] as number, height, target);
    } else {
      const from = toWater[i] as number;
      if (from === Infinity) continue;
      const water = nearest[i] as number;
      const level = levels[water] as number;
      const low = wet[water] === LOW;
      if (!low && sounded[water] === 0) continue;
      const reach = (low ? BED_SPILL_CELLS : 1) * cell + step;
      const shelf = level - BED_LIP - Math.max(0, from - reach);
      const under = level - height;
      if (under <= deep) {
        floors[i] = Math.max(floors[i] as number, Math.min(height, shelf));
        continue;
      }
      const share = Math.min(1, (under - deep) / (sunk - deep));
      target = height + (shelf - height) * share;
      floors[i] = Math.max(floors[i] as number, height, target);
    }
    if (target <= height + LEVEL_TOLERANCE) continue;
    raised[i] = Math.min(1, (target - heightRange.min) / span);
    moved = true;
  }
  if (!moved) return heightfield;
  const shelved = new Heightfield(raised, cols, rows, {
    origin: heightfield.origin,
    worldSize: heightfield.worldSize,
    height: heightfield.heightRange,
    validated: true,
  });
  setGroundFloors(shelved, floors);
  return shelved;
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
  /** Where given: a value held by each marked cell, handed on to the cells nearest to it. */
  carried?: Float32Array,
): Float32Array {
  const distance = new Float32Array(cols * rows);
  for (let i = 0; i < distance.length; i++) distance[i] = inside[i] === INSIDE ? 0 : Infinity;
  const diagonal = Math.hypot(xStep, zStep);
  const relax = (i: number, j: number, step: number): void => {
    const via = (distance[j] as number) + step;
    if (via >= (distance[i] as number)) return;
    distance[i] = via;
    if (carried !== undefined) carried[i] = carried[j] as number;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (distance[i] === 0) continue;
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
      if (distance[i] === 0) continue;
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

/**
 * The unleveled ground at a sample of a tile's lattice, which runs on past its edges into the
 * tiles beside it: from the field of the tile that holds it, at its place within that tile.
 * -Infinity where that tile could not be read.
 */
function groundAround(
  fields: ReadonlyMap<number, Heightfield>,
  cols: number,
  rows: number,
  c: number,
  r: number,
): number {
  const dx = c < 0 ? -1 : c > cols - 1 ? 1 : 0,
    dz = r < 0 ? -1 : r > rows - 1 ? 1 : 0;
  const field = fields.get((dz + 1) * 3 + dx + 1);
  return field === undefined
    ? Number.NEGATIVE_INFINITY
    : field.sampleHeight(
        field.origin[0] + ((c - dx * (cols - 1)) / (cols - 1)) * field.worldSize[0],
        field.origin[1] + ((r - dz * (rows - 1)) / (rows - 1)) * field.worldSize[1],
      );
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
  // Each in its own window of the field: a tile of fish ponds holds hundreds.
  for (const { polygon, stage, quay } of pieces) {
    const window = windowOver(field, [polygon], 0);
    if (window === undefined) continue;
    const inside = new Uint8Array(window.cols * window.rows);
    rasterize(field, [polygon], inside, INSIDE, window);
    const cap = normalized(stage.level);
    for (let r = 0; r < window.rows; r++)
      for (let c = 0; c < window.cols; c++) {
        if (inside[r * window.cols + c] !== INSIDE) continue;
        const i = (r + window.r0) * cols + c + window.c0;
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
  const around: Lattice = {
    x0: origin[0] - pad * xStep,
    z0: origin[1] - pad * zStep,
    step: xStep,
    zStep,
    cols: cols + 2 * pad,
    rows: rows + 2 * pad,
  };
  const shoreLag = Math.max(xStep, zStep);
  for (const { stage, polygons } of banks) {
    if (polygons.length === 0 || stage.bank === undefined) continue;
    // Read in its own window, with its reach around it: the whole grid's answer (see
    // `terrainWaterBankCaps`).
    const window = windowOver(around, polygons, pad + 1);
    if (window === undefined) continue;
    const { c0, r0, cols: wide, rows: deep } = window;
    const inside = new Uint8Array(wide * deep);
    rasterize(around, polygons, inside, INSIDE, window);
    const distance = distanceFrom(inside, wide, deep, xStep, zStep);
    for (let r = Math.max(0, r0 - pad); r < Math.min(rows, r0 + deep - pad); r++)
      for (let c = Math.max(0, c0 - pad); c < Math.min(cols, c0 + wide - pad); c++) {
        const d = distance[(r + pad - r0) * wide + c + pad - c0] as number;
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
    const ground = (c: number, r: number): number =>
      groundAround(shore.fields, cols, rows, c - pad, r - pad);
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

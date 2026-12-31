/**
 * Plain-data contracts of the world-agnostic worldgen core.
 *
 * Everything is local-space meters (+x right, +z down/south, +y up), opaque labels, and typed
 * arrays. Nothing here knows about map projections or any particular map vocabulary: a
 * geographic adapter and a dungeon generator hand the same shapes to the same functions.
 */

import type { ArchRoofType } from './archstyle-types';
import type { InteriorSite } from './interior-types';
import type { ScatterRule } from './scatter-types';
import type { SignEffect, SignHours, SignLight } from './sign-night';

export type Vec2 = [x: number, z: number];
export type Vec3 = [x: number, y: number, z: number];
/** Linear RGB, each channel 0..1. */
export type RGB = [r: number, g: number, b: number];

/** Ground queries in local meters. A terrain `Heightfield` satisfies it structurally. */
export interface HeightSampler {
  sampleHeight(x: number, z: number): number;
  /** Slope 0..1 (0 = flat, 1 = vertical). */
  slopeAt(x: number, z: number): number;
  normalAt(x: number, z: number): Vec3;
}

/** A perfectly flat ground plane at y = 0. */
export const FLAT_GROUND: HeightSampler = Object.freeze({
  sampleHeight: (): number => 0,
  slopeAt: (): number => 0,
  normalAt: (): Vec3 => [0, 1, 0],
});

export type MaterialSlot = 'wall' | 'roof' | 'trim' | 'foundation' | 'window' | 'door';

/** Fixed slot order used when concatenating mesh groups. */
export const MATERIAL_SLOTS: readonly MaterialSlot[] = [
  'wall',
  'roof',
  'trim',
  'foundation',
  'window',
  'door',
];

export interface MeshGroup {
  /** Offset into `indices` of the group's first index. */
  start: number;
  /** Number of indices in the group. */
  count: number;
  slot: MaterialSlot;
  /** materialRef string (`palette:#rrggbb`, `matgraph:<id>`, `pixelgrid:<id>`). */
  materialRef: string;
}

export interface MeshBuffers {
  positions: Float32Array;
  normals: Float32Array;
  /** Per-slot UV convention: walls in meters or (bay, floor) cells, roofs in meters. */
  uvs: Float32Array;
  /** 8-bit linear RGB triplets. */
  colors: Uint8Array;
  /**
   * Each vertex's night row (`MeshBufferBuilder.setNightRow`): who lives behind its windows, for a
   * renderer's lit-window schedule. Absent when every vertex is 0.
   */
  rows?: Uint8Array;
  /**
   * Each vertex's night seed (`MeshBufferBuilder.setNightSeed`): which windows of its glass are
   * lit, by a hash of the seed and the window's cell, the same however the buffer was built
   * around it. 0 is none (a renderer derives one); absent when every vertex is 0.
   */
  nightSeeds?: Uint16Array;
  indices: Uint32Array;
  groups: MeshGroup[];
  vertexCount: number;
  triangleCount: number;
  bytes: number;
}

/** Floats per instance in `PlacementSet.data`: x, y, z, yaw, sx, sy, sz, r, g, b. */
export const PLACEMENT_STRIDE: number = 10;

export interface PlacementSet {
  setId: string;
  /** Asset id or `builtin:<name>`. */
  modelRef: string;
  count: number;
  /** `PLACEMENT_STRIDE` floats per instance; x/z local meters, y absolute, yaw in radians. */
  data: Float32Array;
  /**
   * Per instance, its width at the next finer detail tier as a share of its width here (at most
   * 1; its height takes the square root): a coarser tier thins its stands and widens the crowns
   * it keeps to hold their cover (`ScatterLod.coverGrowth`), and the finer tier that replaces it
   * widens them less. A host can ease each plant to that size as the batch nears its handover,
   * so a crown the finer batch keeps does not shrink as it changes hands. Absent when none
   * widens.
   */
  finer?: Float32Array;
}

/**
 * Placements a host draws only around its camera, and there every one: the plants `crowns` rules
 * stand on the shrub crowns the ground paints. Farther out the ground's paint carries them, so a
 * batch keeps them all (a few square kilometers of scrub paint tens of thousands of crowns) while
 * a host draws the few hundred within reach (`createNearPlacements` in the client half). They are
 * bucketed into square cells of `cell` meters, so the ones near a point are found without a scan.
 */
export interface NearPlacements {
  /** Model refs, indexed by `model`. */
  models: string[];
  count: number;
  /** `PLACEMENT_STRIDE` floats per instance, as `PlacementSet.data`. */
  data: Float32Array;
  /** Each instance's index into `models`. */
  model: Uint16Array;
  /**
   * Each instance's place in a host's thinning band, as a byte (0 the band's near edge, 255 its
   * far one): its crown's own value (`ScatterGroundCrowns.crown`), so a ground that paints the
   * crowns can hand each one back exactly where its plant stops. Absent, a host thins by its own.
   */
  reach?: Uint8Array;
  /** Cell edge, local meters. */
  cell: number;
  /** Local corner of cell (0, 0), and the cells across and down from it. */
  originX: number;
  originZ: number;
  columns: number;
  rows: number;
  /**
   * The instances of the cell in column `c` and row `r` are `[start[k], start[k + 1])`, with
   * `k = r * columns + c`: they are stored cell by cell, `columns * rows + 1` offsets.
   */
  start: Uint32Array;
}

/** A sward: the low grass a host stands as tufts on one kind of ground (see `TurfCover`). */
export interface TurfSward {
  /** Opaque ground label a host colors the tufts by: the appearance of the ground they stand on. */
  label: string;
  /** Typical height of a tuft, meters. */
  height: number;
  /** Tufts per square meter where every one stands. */
  density: number;
}

/**
 * Where grass grows over a batch, for a host to stand tufts on around its camera only
 * (`createTurf` in the client half). A lawn or a meadow holds a tuft or two a square meter, a
 * few hundred thousand a batch, so the batch keeps no placements for them: it keeps this mask of
 * the ground they grow on, clear of roads, buildings and water, and the host places the tufts
 * within reach of the camera from it. Rows run along x from `originZ`; each is stored as runs of
 * one sward.
 */
export interface TurfCover {
  swards: TurfSward[];
  /** Cell edge, local meters. */
  cell: number;
  /** Local corner of cell (0, 0), and the cells across and down from it. */
  originX: number;
  originZ: number;
  columns: number;
  rows: number;
  /** Row `r`'s runs are `[rowStart[r], rowStart[r + 1])`: `rows + 1` offsets. */
  rowStart: Uint32Array;
  /** Each run's sward: 0 for none, else 1 + its index in `swards`. */
  runSward: Uint8Array;
  /** The column each run ends before; a row's last run ends at `columns`. */
  runEnd: Uint16Array;
}

/** What a batch's turf cover is drawn from (see `ScatterRequest.turf`). */
export interface TurfRequest {
  swards: TurfSward[];
  /**
   * The ground's own polygons in the order it paints them, later over earlier, each with the
   * sward it grows (an index into `swards`) or none. Apart from `ScatterRequest.polygons`: those
   * are what scatter rules match, in their own order and with polygons the ground never draws.
   */
  ground: Array<{ ring: Vec2[]; holes?: Vec2[][]; sward?: number }>;
  /**
   * What no grass grows on, whatever the ground under it: paving, buildings, water. Each is
   * cleared with its own `radius` round it (`kind` is not read). Apart from the request's
   * `exclusions`, whose clearances are the scatter rules': a tree keeps meters from a road, and
   * grass grows to the edge of its paving.
   */
  clear: ScatterExclusion[];
}

/** What a surface of one real building is known to be (`BuildingAppearance.known`). */
export interface KnownSurface {
  /** The color it shows, `#rrggbb`: its texture is allowed for, unlike a style's tints. */
  color?: string;
  /** A material reference (`matgraph:<id>`) in place of the style's choices. */
  material?: string;
  /** Meters per repeat of `material` (default the style's own). */
  uvScale?: [number, number];
}

export interface BuildingAppearance {
  wall?: string;
  trim?: string;
  /**
   * The roof the building is known to have: drawn whatever its style would choose, at the style's
   * pitch where it has one. A plan too wide for a ridge takes slopes up to a deck.
   */
  roofType?: ArchRoofType;
  /** What its walls and roof are known to be made of, or their color. */
  known?: { wall?: KnownSurface; roof?: KnownSurface };
}
/**
 * A name set on a storefront's sign from a glyph atlas, in place of its sign model's own text.
 * Used only when the batch has a glyph atlas set (`WorldgenBatchInput.glyphs`) that holds every
 * character; otherwise the storefront shows `signModel` as before.
 */
export interface StorefrontSign {
  /** The name as shown; without a `second` line the layout may break it over two lines. */
  text: string;
  /** Plate and letter colors, `#rrggbb`. */
  plate: string;
  ink: string;
  /** Accent band along the lower edge of a `plate` or `cabinet`. */
  stripe?: string;
  /** Glyph atlas role or face id; default the set's default face. */
  font?: string;
  /** Extra advance between letters, em. */
  letterSpacing?: number;
  /** How the sign is built; default `plate`. */
  style?: StorefrontSignStyle;
  /**
   * The line of a `framed` board, the case of a `cabinet`, the shadow behind mounted `letters`
   * and the edges of a projecting sign. Default the letter color for a frame, otherwise a dark
   * shade of the plate.
   */
  trim?: string;
  /** A second, smaller line: a word set apart from the name (KITCHEN under Lee's). */
  second?: StorefrontSignLine;
  /** A pictogram beside the name, from the glyph atlas set's icons; one it lacks is left out. */
  icon?: {
    name: string;
    /** Default `left`. */
    side?: 'left' | 'right' | 'both';
    /** Default the letter color. */
    color?: string;
  };
  /**
   * A projecting sign at the end of the bay, edge-on to the wall, where the frontage has room for
   * one: an icon on both faces, or `text` (default the name), in `color` (default the letter
   * color). A `vertical` one is a tall narrow board running up the wall above the fascia, its
   * name set one letter under another (or turned, for a long name in Latin letters), where the
   * wall has a floor above the shop for it; elsewhere it falls back to the square one.
   */
  blade?: { icon?: string; text?: string; color?: string; form?: 'square' | 'vertical' };
  /** How it lights at night (sign-night.ts); default by its style and mount. */
  light?: SignLight;
  /**
   * How a neon sign moves (sign-night.ts `SignEffect`): steady, blinking or pulsing; default a
   * share of neon signs by the identity's hash. Signs that are not neon ignore it.
   */
  effect?: SignEffect;
  /**
   * When its business is open (sign-night.ts `SIGN_HOURS`); default whenever it is dark. A share
   * of name signs go dark at closing; the rest stay lit.
   */
  hours?: SignHours;
}
/**
 * How a storefront sign is built. `plate` is a flat board; `framed` a board with a painted line
 * inside its edge; `cabinet` a deeper box with a dark case round its face; `pill` a board with
 * round ends; `letters` no board at all: the letters stand on the fascia over their own shadow;
 * `marquee` a cabinet whose wide case carries a border of bulbs that chase round it at night.
 */
export type StorefrontSignStyle = 'plate' | 'framed' | 'cabinet' | 'pill' | 'letters' | 'marquee';
export interface StorefrontSignLine {
  text: string;
  /** Above the name rather than under it. */
  above?: boolean;
  /** Glyph atlas role or face id; default the set's default face. */
  font?: string;
  letterSpacing?: number;
  /** Default the sign's letter color. */
  ink?: string;
  /** Thin rules either side of the line, out to the name's width. */
  rules?: boolean;
}
export interface StorefrontRequest {
  identity: string;
  /** Desired frontage anchor in local meters, projected onto an exterior edge. */
  at: Vec2;
  signModel: string;
  /** Native sign width/height; default 4 x 1.35 meters, base Y=0, front +Z. */
  signSize?: Vec2;
  accent: string;
  width?: number;
  sign?: StorefrontSign;
  /**
   * Order among the building's storefronts when an edge has more than `signage.baysPerEdge`: the
   * lowest ranks take the bays and the rest stack up the wall (default 0, then by identity).
   */
  rank?: number;
  /**
   * A neon sign in the window beside the door (an OPEN sign): its text, lit while the business
   * is open by `hours`, in `ink` (default red).
   */
  open?: { text: string; hours: SignHours; ink?: string };
}
/**
 * How a building carries the signs of its storefronts beyond one bay each, where the place it
 * stands in does so. Without it every storefront takes a bay of its edge, as before.
 */
export interface BuildingSignage {
  /**
   * Bays a crowded edge holds: where an edge is too short for every storefront to have a bay a
   * sign fits (3.6 m), the best-ranked take up to this many and the rest (by `rank`) none of
   * their own. Without it every storefront shares the edge, and bays too narrow for a sign show
   * none.
   */
  baysPerEdge?: number;
  /**
   * Storefronts past the bays hang their names in a column of projecting boards, one a floor,
   * up the wall at the start of their edge: the tenants of the floors above.
   */
  stack?: boolean;
  /**
   * An outline edge (an index into `outline`) whose wall carries a large sign naming the first
   * storefront, high on the wall. The wall takes no windows at any detail tier.
   */
  wallEdge?: number;
  /** A sign on posts on the flat roof, naming the first storefront, over its frontage. */
  roof?: boolean;
}
/**
 * How a free-standing sign stands: high on one mast (`pole`), on two legs (`posts`), as a tall
 * slab on a plinth listing the stores behind it (`pylon`), or low in a frame on two short feet
 * (`stand`). `wall` is no structure at all: a thin panel with one face, hung at its clearance for
 * a caller that puts it flat against a wall it knows (the panel's back at the wall, its face
 * looking away from it).
 */
export type BoardMount = 'pole' | 'posts' | 'pylon' | 'stand' | 'wall';
/**
 * A host's picture for a board face: filled polygons in a unit box (x and y 0..1, y up) whose
 * width over height is `aspect`, painted in order, each even-odd with its holes. The same shape as
 * a livery graphic (`LiveryGraphic` in molen-schema), so one logo serves a sign and a vehicle.
 */
export interface BoardGraphic {
  /** Width over height of the box the points fill; the picture is fitted, never stretched. */
  aspect: number;
  shapes: { color: string; points: Vec2[]; holes?: Vec2[][] }[];
}
/** What one face of a free-standing sign shows. */
export interface BoardFace {
  /** Panel and letter colors, `#rrggbb`. */
  plate: string;
  ink: string;
  /** The headline; absent on a blank panel or one with a picture only. */
  text?: string;
  /** Glyph atlas role or face id; default the set's default face. */
  font?: string;
  letterSpacing?: number;
  /** A smaller line above or under the headline. */
  second?: StorefrontSignLine;
  /** A pictogram beside the headline. */
  icon?: { name: string; side?: 'left' | 'right' | 'both'; color?: string };
  /** A strip across the panel's foot in its own colors: directions, or a telephone number. */
  foot?: { text: string; plate: string; ink: string; font?: string };
  /** A band across the panel's top in this color. */
  accent?: string;
  /** A picture-only panel: one large pictogram, in the letter color. */
  art?: string;
  /**
   * A host's picture filling the panel between its accent band and its foot strip, in place of
   * the headline and pictogram: drawn as colored triangles in the sign mesh, sharp up close.
   */
  graphic?: BoardGraphic;
}
/** A free-standing sign: a structure on the ground holding one panel with a face each way. */
export interface BoardRequest {
  /** Caller-owned stable identity; boards are built in identity order. */
  identity: string;
  /** Where the structure stands, local meters, and the way the first face looks (+Z at 0). */
  at: Vec2;
  yaw: number;
  mount: BoardMount;
  /** The panel's width and height, meters, and its lower edge's height above the ground. */
  width: number;
  height: number;
  clearance: number;
  /** The structure's color, `#rrggbb`. */
  frame: string;
  /** The first face, and the second (the other way; default the first). A `wall` board shows only the first. */
  faces: [BoardFace] | [BoardFace, BoardFace];
  /** A pylon's tenant panels under the first face's, top to bottom, the same both ways. */
  rows?: BoardFace[];
  /**
   * How the board is lit at night (sign-night.ts): by lamps on it (`front`: bulletins, posters,
   * wall boards), from inside (`back`: pylons, poster boxes), or a `screen` that shows `slides` in
   * turn. Default by mount: `pylon` and `stand` back, the rest front.
   */
  light?: 'none' | 'front' | 'back' | 'screen';
  /** A screen's further faces (up to two), shown in turn after its first, the same both ways. */
  slides?: BoardFace[];
}
export interface ModelPlacementRequest {
  identity: string;
  model: string;
  at: Vec2;
  yaw?: number;
  scale?: Vec3;
  /** Instance tint as sRGB-encoded red, green and blue in 0..1; default white (the model's own). */
  color?: Vec3;
  /**
   * World units the model's base stands above the ground sampled at `at` (default 0): a beam of
   * a crane or a gantry drawn as a `builtin:box`, a sign on a pole. The ground is sampled at `at`
   * alone, so a lifted part spanning a slope or a shore keeps one height.
   */
  lift?: number;
}
export type YardFenceKind = 'timber' | 'masonry' | 'rail';
export interface BuildingApproach {
  from: Vec2;
  to: Vec2;
  width: number;
  /** Paving lift above sampled terrain, in meters (default 0.045); clears ground overlays. */
  lift?: number;
}
export interface BuildingYard {
  /** Separate parking approach for a home without an attached garage. */
  driveway?: BuildingApproach;
  /** Open segments: the caller reserves gaps at paths, driveways and public corridors. */
  fence?: { kind: YardFenceKind; height: number; segments: Array<[Vec2, Vec2]> };
}
/** A footprint that is a multi-storey car park rather than an occupied building. */
export interface BuildingParkingRequest {
  /** Storeys below the roof deck, which is parked on too. */
  levels: number;
  /** Mapped vehicle entrances near the footprint, in local meters, strongest first. */
  entrances?: Vec2[];
}
/**
 * A tall feature a building is known by from a distance, built in the style's own wall and roof
 * materials: a square tower under a spire (`spire`) or a low cap (`belfry`), a dome on a drum, a
 * slender round tower with a gallery (`minaret`), or a stepped, tapering tower (`shikhara`).
 */
export type BuildingCrown = 'spire' | 'belfry' | 'dome' | 'minaret' | 'shikhara';

export const BUILDING_CROWNS: readonly BuildingCrown[] = [
  'spire',
  'belfry',
  'dome',
  'minaret',
  'shikhara',
];

/**
 * A straight stretch of road or track a building keeps clear (`BuildingRequest.keepClear`): its
 * centreline from `a` to `b`, in the outline's local meters, and half the width that must stay
 * clear of it (half a carriageway, or a train's half width over a track).
 */
export interface KeepClearStretch {
  a: Vec2;
  b: Vec2;
  halfWidth: number;
}

export interface BuildingRequest {
  /** Optional lot decoration, owned once by the main house rather than by each building part. */
  yard?: BuildingYard;
  /** Reserved approach from a public boundary to an entrance, in local meters. */
  access?: BuildingApproach & { garage?: boolean };
  /** Admission/detail priority before footprint area (default 0); inferred scenery can use -1. */
  priority?: number;
  /** Caller-owned stable identity, e.g. `f:123456` or `room:hall-1`; seeds every look choice. */
  identity: string;
  /** Shared construction choices within one style. Dimensions and finishes remain individual. */
  streetIdentity?: string;
  /** Opaque category labels, most specific first (e.g. `['house', 'building']`). */
  labels: string[];
  /** Opaque surrounding label (e.g. the land class the outline sits in). */
  context?: string;
  /**
   * How built-up the surroundings are, for a rule's `setting`: `core` in a dense town centre,
   * `downtown` in the middle of a listed city.
   * Kept apart from `context`, which is the land the building stands on.
   */
  setting?: string;
  /** Local meters, any orientation; the analysis canonicalizes it. */
  outline: Vec2[];
  holes?: Vec2[][];
  /** Shared ground-fitting footprint for related parts, in local meters. */
  groundOutline?: Vec2[];
  /** Known total height above the base, in meters. */
  height?: number;
  /** Known floor count. */
  levels?: number;
  /** Height of the lowest floor above the base (skyways, cantilevers). */
  minHeight?: number;
  /**
   * The building floats (a floating home, a houseboat): the height of the water surface it rides
   * on. The ground under its outline is not read. It stands on a float in the style's foundation
   * material whose deck is the style's foundation height above the water and reaches a little
   * past its walls, and what it carries (access, yard, props, interior) stands on that deck.
   */
  waterline?: number;
  /** The outline is a cut piece of a larger shape: flat roof, seam walls, no ownership choices. */
  clipped?: boolean;
  /** Outline edge indices that lie on a cut boundary. */
  seamEdges?: number[];
  /**
   * Outline edge indices shared with a neighbouring building: party walls. The wall is still
   * built, since neighbours differ in height, but it takes no windows, doors, trim or
   * storefronts, and a pitched roof turns its ridge to the row (the style's `roof.partyRidge`).
   */
  partyEdges?: number[];
  /**
   * Ground the building keeps clear: the carriageways and tracks that pass close to it (see
   * `KeepClearStretch`). Nothing the style builds out from the walls reaches into them: a
   * veranda and its posts, awnings, a porch, door steps, balconies, the eaves. Each wall's
   * additions are cut to the room in front of it and left off where too little is left for them
   * to read (wall-room.ts). The walls themselves stay where the outline puts them.
   */
  keepClear?: KeepClearStretch[];
  /**
   * Outline edges that face a street, for a building with neighbours against its walls. Its door
   * is on one of them, and its style's ornament (`ArchOrnament`) stands on them alone: the walls
   * behind keep plain windows and their cornice. Without it every free outer wall is a front.
   */
  streetEdges?: number[];
  /**
   * The most storeys the style may guess where neither `height` nor `levels` is supplied: what
   * the buildings around it justify. A use says what a building is for, not how tall it is.
   */
  fallbackLevelsMax?: number;
  /** Towers and domes the building carries (a place of worship's, say), in the style's materials. */
  crown?: BuildingCrown[];
  /**
   * Seeds the materials and their tints in place of `identity` and `streetIdentity`: buildings
   * that give the same value are built of the same brick, stone and roofing (a tower's stages,
   * the parts of one church). Everything else stays the building's own.
   */
  materialIdentity?: string;
  /** Where the building stands among mapped parts stacked on one another (see `BuildingStack`). */
  stack?: BuildingStack;
  /** Bypass style rules with an explicit style id. */
  style?: string;
  /** Optional identity palette; explicit structural measurements still win. */
  appearance?: BuildingAppearance;
  storefronts?: StorefrontRequest[];
  /** How the storefronts' signs go beyond one bay each (see `BuildingSignage`). */
  signage?: BuildingSignage;
  /** Confirmed ground-floor use, independent of the exterior building classification. */
  interiorLabels?: string[];
  /** Model decks, ramps and bays instead of rooms. */
  parking?: BuildingParkingRequest;
  /**
   * Who lives behind its windows, for how many are lit by the hour (`NIGHT_ROWS`): homes (the
   * default), offices, shops, or places that keep late hours (hotels, casinos, hospitals).
   */
  night?: { row: NightRow };
}

/**
 * A building drawn as one of a stack of mapped parts, each standing on the one below (a bell
 * tower's shaft and the stages on it), or as a tower of one piece. A map gives each stage its
 * outline and heights alone; these say what a stage is to the ones around it.
 */
export interface BuildingStack {
  /**
   * Another stage stands on this one over much of its roof: the roof is a plain flat deck under
   * that stage, with no pitched roof inside it and no finished top.
   */
  capped?: boolean;
  /**
   * A stage of a tower: its openings come in tiers (one to each of `levels`) of small plain
   * windows, never a hall's tall lights or a block's rows of them.
   */
  tower?: boolean;
  /**
   * The top stage of a tower ends in a pointed roof over its whole outline: a spire whose tip is
   * the stage's top, rising this share of the stage's height (0 to 0.9). A low share is the
   * shallow pyramid of a belfry.
   */
  spire?: number;
}

/**
 * Night rows, in a renderer's schedule order (molen-client `NIGHT_SCHEDULE_CLASSES`): append,
 * never reorder.
 */
export const NIGHT_ROWS: readonly NightRow[] = ['home', 'work', 'shop', 'late', 'always'];
export type NightRow = 'home' | 'work' | 'shop' | 'late' | 'always';

export interface ScatterPolygon {
  label: string;
  ring: Vec2[];
  holes?: Vec2[][];
  /** Density multiplier for this polygon (default 1). */
  density?: number;
  /**
   * A further multiplier for the rules of one layer (default 1): ground that holds its trees and
   * few garden plants, as between the houses of a town nobody mapped the land of.
   */
  layers?: { readonly [layer in NonNullable<ScatterRule['layer']>]?: number };
  /** Optional owner seed for acceptance and appearance; the shared placement grid stays fixed. */
  seed?: number;
  /**
   * The ground's appearance class here: the key a `crowns` rule (and `surface.detail`) looks its
   * brush up by. Defaults to `label`.
   */
  appearance?: string;
  /**
   * False for a polygon scatter alone sees and the ground does not draw (an inferred yard):
   * `crowns` rules look through it to the polygon beneath, whose crowns the ground paints.
   */
  ground?: boolean;
}

export interface ScatterExclusion {
  ring?: Vec2[];
  holes?: Vec2[][];
  polyline?: Vec2[];
  /** Source category, used by habitat proximity rules (e.g. river, lake, ocean). */
  label?: string;
  /** Polyline width in meters (the exclusion covers `width / 2 + radius` on each side). */
  width?: number;
  /** Extra clearance in meters around the ring or polyline. */
  radius: number;
  /**
   * Which avoidance radius from the scatter rules applies (`roads`, `buildings`, `water`);
   * `paths` take the roads', at most `SCATTER_PATH_CLEARANCE`, and `landmarks` the buildings',
   * `SCATTER_LANDMARK_CLEARANCE` times over.
   */
  kind?: 'roads' | 'paths' | 'buildings' | 'landmarks' | 'water';
}

export interface ScatterFrame {
  /** Local coordinate of the global anchor origin; cells are laid out relative to it. */
  originX: number;
  originZ: number;
  /** Frame units per meter (1 for metric frames). */
  unitsPerMeter: number;
  /**
   * Frame units a rule's meters take when its cells and patches are laid out; `unitsPerMeter` when
   * omitted. Give it where `unitsPerMeter` depends on where the host's world is anchored, a value
   * of the place alone: cells are counted from the anchor origin, which may be thousands of
   * kilometers off, so a spacing a millionth longer already moves every plant.
   */
  layoutUnitsPerMeter?: number;
  /**
   * Edge of the cells closed woods are laid out on (`ScatterRule.stand`), frame units; the same for
   * every batch of a world, whatever its tier, and best a fraction of a batch's edge, so that each
   * batch's patches end where it does. Omitted, rules with a `stand` plant single trees.
   */
  cell?: number;
}

export interface ScatterRequest {
  polygons: ScatterPolygon[];
  exclusions: ScatterExclusion[];
  /** Only candidates inside this local rectangle are emitted. */
  emitBounds: [minX: number, minZ: number, maxX: number, maxZ: number];
  frame: ScatterFrame;
  /** Detail keep fraction in (0, 1]; smaller values yield nested subsets. */
  keep: number;
  /**
   * The grass the ground grows, for `WorldgenBatchOutput.turf`. Omitted, or with a batch whose
   * `maxTurfCells` is zero, no turf cover is made.
   */
  turf?: TurfRequest;
}

export interface WorldgenBudgets {
  /** Buildings a batch gives real geometry (walls and a roof at least), largest first. */
  maxBuildings: number;
  /**
   * Buildings past `maxBuildings` still drawn, as stand-ins (instanced boxes; gabled for pitched
   * roofs): default 0, which leaves them out. A stand-in costs no mesh and a few dozen bytes, so
   * a dense batch can keep every footprint visible where the count budget once cut it off.
   */
  maxStandIns?: number;
  maxBuildingVertices: number;
  /** Buildings eligible for extra detail after reserving simplified roofs and facades for the batch. */
  detailedCount: number;
  /** Instances one scatter rule may emit per batch. */
  maxInstancesPerRule: number;
  /**
   * What one rule may emit in each of the four batches of the next finer level over this one's
   * ground, so a plant here knows how wide it will stand there; omitted at the finest.
   */
  finerInstancesPerRule?: number;
  /** Non-building instances per batch: signs, mapped props, roof props, then scatter; 0 disables them. */
  maxInstances: number;
  /**
   * Named storefront signs per batch (see `StorefrontRequest.sign`); default 1,000. They count
   * against `maxInstances` first, as sign models do.
   */
  maxSigns?: number;
  /**
   * Free-standing signs per batch (`WorldgenBatchInput.boards`); default 64. They count against
   * `maxInstances` after the storefront signs.
   */
  maxBoards?: number;
  /** Model varieties admitted by procedural scatter (authored identity models are separate). */
  maxPropModels: number;
  /**
   * Instances scatter rules on the `groundcover` layer may emit per batch: knee-high near detail
   * with its own budget, so it never thins the canopy. 0 disables ground cover.
   */
  maxGroundCoverInstances: number;
  /** Model varieties admitted for ground cover, on top of `maxPropModels`. */
  maxGroundCoverModels: number;
  /** Separate shoulder-height brush pool; omitted or zero disables it. */
  maxUnderstoryInstances?: number;
  maxUnderstoryModels?: number;
  maxAgricultureInstances?: number;
  maxAgricultureModels?: number;
  /** Planted ornamental vegetation (the `garden` layer); omitted or zero disables it. */
  maxGardenInstances?: number;
  maxGardenModels?: number;
  /**
   * Plants `crowns` rules may stand on the ground's painted crowns per batch, for
   * `WorldgenBatchOutput.near` (default: every one). A host bounds it to the memory a batch may
   * hold; past it, a uniform subset by acceptance draw stays.
   */
  maxNearInstances?: number;
  /**
   * Cells the batch's turf cover (`WorldgenBatchOutput.turf`) may hold: its cells are a meter
   * across, or wider where the batch is too large to fit. Omitted or zero, no cover is made.
   */
  maxTurfCells?: number;
  /**
   * Patches of closed wood the batch may place for `WorldgenBatchOutput.stands`
   * (`ScatterRule.stand`): a patch is one cell of the lattice, four where a batch has more cells
   * than this, or sixteen. Omitted or zero, such rules plant single trees.
   */
  maxStands?: number;
  maxMaterialGroups: number;
}

export interface BuildingRecord {
  identity: string;
  styleId: string;
  footprintKind: string;
  roof: string;
  base: number;
  height: number;
  area: number;
  centroid: Vec2;
  bounds: [minX: number, minZ: number, maxX: number, maxZ: number];
  tier: number;
  /** Structural access metadata only; plans and furnishings are generated on demand. */
  interior?: InteriorSite;
  /**
   * The request's confirmed uses, most specific first (`BuildingRequest.interiorLabels`): what
   * the building is for, as the adapter argued it, for a host that asks what stands where.
   */
  interiorLabels?: string[];
  /**
   * The request's surrounding label (`BuildingRequest.context`): the land the building stands
   * on, for a host that asks what stands where.
   */
  context?: string;
}

export interface WorldgenStats {
  buildingsIn: number;
  buildingsRendered: number;
  buildingsBoxed: number;
  buildingsSkipped: number;
  buildingsDropped: number;
  vertices: number;
  triangles: number;
  meshBytes: number;
  /** Bytes of every placement, `near` included. */
  instanceBytes: number;
  placementsByModel: Record<string, number>;
  /** Plants in `WorldgenBatchOutput.near`, which `placementsByModel` does not count. */
  nearPlacements: number;
  /** Square meters of `WorldgenBatchOutput.turf` that grow grass; 0 without a cover. */
  turfArea: number;
  styles: Record<string, number>;
  footprintKinds: Record<string, number>;
  roofs: Record<string, number>;
  capFailures: number;
  /**
   * Buildings with a textured surface drawn in its vertex color instead, to satisfy geometry or
   * material budgets: all of them at a small `maxMaterialGroups`, otherwise only the surfaces
   * whose material group the batch has no room for.
   */
  materialsCollapsed: number;
}

export interface WorldgenProgress {
  done: number;
  total: number;
}

export function emptyWorldgenStats(): WorldgenStats {
  return {
    buildingsIn: 0,
    buildingsRendered: 0,
    buildingsBoxed: 0,
    buildingsSkipped: 0,
    buildingsDropped: 0,
    vertices: 0,
    triangles: 0,
    meshBytes: 0,
    instanceBytes: 0,
    placementsByModel: {},
    nearPlacements: 0,
    turfArea: 0,
    styles: {},
    footprintKinds: {},
    roofs: {},
    capFailures: 0,
    materialsCollapsed: 0,
  };
}

export function countKey(record: Record<string, number>, key: string): void {
  record[key] = (record[key] ?? 0) + 1;
}

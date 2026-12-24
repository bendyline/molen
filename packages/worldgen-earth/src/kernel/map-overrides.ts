/**
 * Map overrides: a host's replacement for part of the mapped world. An override names a
 * rectangle, or the ground along a line, what to clear from it (mapped buildings, landmarks,
 * plants, street furniture, parking, optionally roads) and what stands there instead: buildings
 * generated from an outline, placed models and props. This module is the declaration, its validation and the registry a
 * view keeps them in; map-override-tile.ts applies them to a semantic tile.
 *
 * An override is geographic and data only. Everything inside it is laid out in the override's own
 * frame: meters from the area's center, +x east and +z south, turned by the area's heading. All
 * headings are compass sense, radians clockwise seen from above.
 */

import { dmath, hashJson } from '@bendyline/molen-kernel/determinism';
import type { JsonValue } from '@bendyline/molen-schema';
import { clipRoadLine } from '@bendyline/molen-terrain/kernel';
import {
  type BoardFace,
  type BoardMount,
  boardFaceSchema,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import polygonClipping, {
  type MultiPolygon as ClipMultiPolygon,
  type Polygon as ClipPolygon,
} from 'polygon-clipping';
import { validGroundOutline } from './ground-cutout';
import { type CorridorPiece, corridorPieces, corridorShape } from './map-override-corridor';
import { MAP_OVERRIDE_PROP_CLASS, mapOverrideFeatureId } from './map-override-tags';
import { MERCATOR_MAX_LATITUDE, projectWgs84, unprojectMercator } from './projection';
import type { TileGeometry } from './semantic-adapter';
import { PROTOMAPS_TILE_BUFFER } from './tile-edges';

/** A point in an override's frame: meters from the area's center, +x east and +z south at heading 0. */
export type MapOverridePoint = [x: number, z: number];

/** The ground an override replaces: a rectangle, or the ground along a line. */
export type MapOverrideArea =
  | {
      /** `[longitude, latitude]` of the rectangle's center, the origin of the override's frame. */
      center: [longitude: number, latitude: number];
      /** `[width, depth]` in meters along the frame's x and z; each 1 to 2000. */
      size: [width: number, depth: number];
      /** Compass heading the frame's -z side faces, radians (default 0, north). */
      heading?: number;
    }
  | {
      /** WGS84 `[west, south, east, north]`, at most 2000 m a side; the frame is north up. */
      bounds: [west: number, south: number, east: number, north: number];
    }
  | {
      /**
       * A corridor: the ground within `width / 2` of a line, for a course, a run or a route.
       * `[longitude, latitude]` points, 2 to 256, at most 5000 m from one side of the line's
       * bounds to the other; a line that ends where it starts is a loop, and leaves what is
       * inside it alone. The frame is north up with its origin in the middle of those bounds.
       * `features.corridors` says a view takes it.
       */
      line: readonly (readonly [longitude: number, latitude: number])[];
      /** Meters from edge to edge, 1 to 200. */
      width: number;
    };

/** What an override removes from its rectangle. */
export interface MapOverrideClear {
  /**
   * Mapped building footprints (default true): one at least half inside the rectangle goes whole,
   * and one cut by a tile's edge or merged with its neighbors on a coarse tile is trimmed at the
   * rectangle. `'clip'` trims every footprint at the rectangle instead.
   */
  buildings?: boolean | 'clip';
  /** Catalogued landmark models anchored in the rectangle (default true). */
  landmarks?: boolean;
  /** Land cover, scattered plants and mapped trees (default true). */
  vegetation?: boolean;
  /** Mapped street furniture: lamps, benches, bicycle racks, chargers (default true). */
  props?: boolean;
  /** Parking lots, their aisles and driveways, and the cars parked on them (default true). */
  parking?: boolean;
  /**
   * Roads and paths whose center line is in the rectangle (default false). Bridges, tunnels,
   * graded approaches, railways and runways are never cut, and the ground keeps the grading the
   * removed road gave it.
   */
  roads?: boolean;
}

/** The ground of a cleared rectangle. */
export type MapOverrideSurface =
  | 'ground'
  | 'grass'
  | 'paved'
  | 'plaza'
  | 'gravel'
  | 'bare'
  | 'sand'
  /**
   * A sports pitch: turf, court or blacktop with the line markings of the game its shape gives
   * away, as molen draws a mapped pitch (a court 20 to 45 m long: tennis or basketball; a field
   * from 45 m: football; a quarter-circle fan with two straight foul lines: a ball diamond).
   * `features.pitches` says a view takes it.
   */
  | 'pitch';

/** A building generated where the override stands, by the same generator as the mapped city. */
export interface MapOverrideBuilding {
  /** Unique among the override's buildings. */
  id: string;
  /** Footprint ring in the override's frame: 3 to 256 points, not self-crossing. Give this or `rect`. */
  outline?: MapOverridePoint[];
  /** A rectangular footprint instead of `outline`. */
  rect?: {
    /** Its center (default the area's). */
    center?: MapOverridePoint;
    /** `[width, depth]` in meters, each 1 to 1000. */
    size: [width: number, depth: number];
    /** Compass heading added to the area's, radians (default 0). */
    heading?: number;
  };
  /** Meters from the ground to its top (above any `minHeight`), up to 1000. */
  height?: number;
  /** Floors, 1 to 200 (default 1 when there is no height). */
  levels?: number;
  /** Meters its base stands above the ground (default 0). */
  minHeight?: number;
  /** What it is, as map data names buildings (`warehouse`, `school`, `house`): picks a default look. */
  use?: string;
  /** An architecture style id of the style pack; ignored when the pack has none by that id. */
  style?: string;
  /** Wall color, `#rrggbb`. */
  wall?: string;
  /** Trim color, `#rrggbb`. */
  trim?: string;
  name?: string;
}

/** A model placed whole where the override stands: a landmark of the content packs, or the host's own. */
export interface MapOverrideModel {
  /** Unique among the override's models. */
  id: string;
  /** A structure asset id of the style pack, or any ref the view's override assets load. */
  asset: string;
  /** Where the model's origin stands, in the override's frame. */
  position: MapOverridePoint;
  /** Compass heading added to the area's, radians (default 0: the model's +Z front faces the frame's +z). */
  heading?: number;
  /** One factor or `[x, y, z]`, each 0.01 to 100 (default 1). */
  scale?: number | [x: number, y: number, z: number];
  /** Meters above the ground at `position` (default 0). */
  elevation?: number;
  /** Coarsest tile level it is drawn at (default the override's, and 13 for the host's own models). */
  minLevel?: number;
  /**
   * What it stands on (default `'origin'`: the ground at `position`). A footprint stands it on the
   * highest (`max`), mean or lowest (`min`) of nine ground samples over that rectangle (its
   * corners, edge centers and center, turned with the model), so a model on sloping ground does
   * not float or sink at one end: with `max`, author a buried plinth to close the low side.
   */
  ground?: 'origin' | MapOverrideModelGround;
  /**
   * Openings cut in the ground under it while it is drawn, in its own frame (meters along its x
   * and z from its origin, turned and scaled with it): a pool or a sunken bowl the model draws
   * below its origin, which the terrain would otherwise cover. 1 to 64 rings of 3 to 256 points,
   * none self-crossing. A view that takes it says `features.modelGroundCutout`.
   */
  groundCutout?: MapOverridePoint[][];
}

/** The ground under a placed model's footprint: see {@link MapOverrideModel.ground}. */
export interface MapOverrideModelGround {
  /** `[width, depth]` in meters along the model's own x and z, centered on its origin; each 0.1 to 2000. */
  footprint: [width: number, depth: number];
  /** Which of the nine samples it stands on: the highest, their mean, or the lowest. */
  fit: 'max' | 'mean' | 'min';
}

/**
 * A patch of another ground inside the cleared rectangle: a sandpit, a lawn, a plaza. It is cut
 * at the rectangle's edge; a patch declared later lies over an earlier one.
 */
export interface MapOverrideGround {
  /** Unique among the override's ground patches. */
  id: string;
  surface: MapOverrideSurface;
  /** Its ring in the override's frame: 3 to 256 points, not self-crossing. Give this or `rect`. */
  outline?: MapOverridePoint[];
  /** A rectangle instead of `outline`. */
  rect?: {
    /** Its center (default the area's). */
    center?: MapOverridePoint;
    /** `[width, depth]` in meters, each 0.1 to 2000. */
    size: [width: number, depth: number];
    /** Compass heading added to the area's, radians (default 0). */
    heading?: number;
  };
}

/** What a laid path is, as map data names it. */
export type MapOverridePathKind = 'footway' | 'path' | 'cycleway' | 'service';

/**
 * A path laid in the rectangle: it is drawn as mapped ones are, and walkers (ambient people and
 * actors that wander) walk the footways and paths. It is cut at the rectangle's edge.
 */
export interface MapOverridePath {
  /** Unique among the override's paths. */
  id: string;
  kind: MapOverridePathKind;
  /** Its center line in the override's frame: 2 to 256 points. */
  points: MapOverridePoint[];
  /** Meters, above 0 and at most 30 (default by kind: 2.4 for a path, 4.5 for a service road). */
  width?: number;
}

/** A small object drawn many at a time with the tile: street furniture, a tree, or a named model. */
export type MapOverrideProp = {
  /** Unique among the override's props. */
  id: string;
  position: MapOverridePoint;
  /** Compass heading added to the area's, radians (default 0). */
  heading?: number;
} & (
  | {
      kind: 'tree';
      /** Meters. */
      height?: number;
      /** Meters. */
      crownDiameter?: number;
      leafType?: 'broadleaved' | 'needleleaved';
      species?: string;
    }
  | {
      kind: 'street_lamp';
      /** Meters. */
      height?: number;
    }
  | { kind: 'bench' | 'bike_rack' | 'charger' }
  | {
      /** A prop model ref: a `builtin:` model, a regional plant, or any ref the view's assets load. */
      model: string;
      /** One factor or `[x, y, z]`, each 0.01 to 100 (default 1). */
      scale?: number | [x: number, y: number, z: number];
      /** A tint, `#rrggbb`. */
      color?: string;
    }
);

/**
 * A free-standing sign a host stands in its rectangle: a panel with a face each way on a low frame
 * (`stand`, the default), two legs, a mast or a plinth, drawn like the map's roadside boards with
 * their lettering, pictograms and, here, a host picture (`BoardFace.graphic`). It needs the view's
 * sign lettering (the Earth pack's glyph atlas); without it no board is drawn.
 */
export interface MapOverrideBoard {
  /** Unique among the override's boards. */
  id: string;
  position: MapOverridePoint;
  /**
   * Compass heading added to the area's, radians: where the first face looks, as a prop's front
   * faces (default 0, toward +z in the frame).
   */
  heading?: number;
  /**
   * Default `'stand'`. `'wall'` is a thin panel with one face and no structure, for a sign flat on
   * a wall: place it a few centimeters out from the wall of one of the override's buildings, its
   * heading looking away from the wall.
   */
  mount?: BoardMount;
  /** The panel's width and height, meters: each 0.2 to 12. */
  size: [width: number, height: number];
  /** The panel's lower edge above the ground, meters, 0 to 10 (default by mount). */
  clearance?: number;
  /** The structure's color, `#rrggbb` (default a dark grey). */
  frame?: string;
  /** The first face, and the one looking the other way (default the first). */
  faces: [BoardFace] | [BoardFace, BoardFace];
}

/** A host's replacement for one rectangle, or the ground along one line, of the mapped world. */
export interface MapOverride {
  /** Stable id, lowercase: letters, digits, `.`, `_` and `-`; names the features it generates. */
  id: string;
  area: MapOverrideArea;
  /** What is removed from the rectangle (see each flag's default). */
  clear?: MapOverrideClear;
  /** The ground of the cleared rectangle (default `'ground'`); unused when vegetation is kept. */
  surface?: MapOverrideSurface;
  /** At most 64. */
  buildings?: readonly MapOverrideBuilding[];
  /** At most 16. */
  models?: readonly MapOverrideModel[];
  /** At most 1024. */
  props?: readonly MapOverrideProp[];
  /** Free-standing signs, at most 16. */
  boards?: readonly MapOverrideBoard[];
  /** Patches of other ground inside the cleared rectangle, at most 64. */
  ground?: readonly MapOverrideGround[];
  /** Footways, paths, cycleways and service roads laid in the rectangle, at most 64. */
  paths?: readonly MapOverridePath[];
  /** Coarsest tile level the map is edited at, 0 to 26 (default 11); landmarks hide at every level. */
  minLevel?: number;
}

/** Limits a map override is validated against. */
export const MAP_OVERRIDE_LIMITS: {
  readonly areaSide: readonly [number, number];
  readonly corridorPoints: number;
  readonly corridorSide: number;
  readonly corridorWidth: readonly [number, number];
  readonly buildings: number;
  readonly models: number;
  readonly props: number;
  readonly boards: number;
  readonly ground: number;
  readonly paths: number;
  readonly outlinePoints: number;
  readonly pathPoints: number;
  readonly buildingSide: number;
} = {
  areaSide: [1, 2000],
  corridorPoints: 256,
  corridorSide: 5000,
  corridorWidth: [1, 200],
  buildings: 64,
  models: 16,
  props: 1024,
  boards: 16,
  ground: 64,
  paths: 64,
  outlinePoints: 256,
  pathPoints: 256,
  buildingSide: 1000,
};

/** How each kind of laid path travels in the tile: its transportation class and subclass. */
const PATH_CLASS: Readonly<Record<MapOverridePathKind, { class: string; subclass: string }>> = {
  footway: { class: 'path', subclass: 'footway' },
  path: { class: 'path', subclass: 'path' },
  cycleway: { class: 'path', subclass: 'cycleway' },
  service: { class: 'minor_road', subclass: 'service' },
};

/** Coarsest tile level an override edits by default, as landmarks appear. */
export const MAP_OVERRIDE_MIN_LEVEL = 11;
/** Coarsest tile level a host's own model is drawn at by default: it has one detail level. */
export const MAP_OVERRIDE_HOST_MODEL_MIN_LEVEL = 13;

const SURFACE_COVER: Readonly<Record<MapOverrideSurface, string>> = {
  ground: 'open_ground',
  grass: 'grass',
  paved: 'pavement',
  plaza: 'pedestrian',
  gravel: 'gravel',
  bare: 'barren',
  sand: 'sand',
  pitch: 'pitch',
};

const PROP_CLASS: Readonly<Record<string, string>> = {
  tree: 'tree',
  street_lamp: 'street_lamp',
  bench: 'bench',
  bike_rack: 'bicycle_parking',
  charger: 'charging_station',
};

type Box = [minX: number, minZ: number, maxX: number, maxZ: number];

/** A host building as the tile edit injects it. Coordinates are Web Mercator meters. */
export interface ResolvedMapOverrideBuilding {
  readonly featureId: string;
  /** Footprint ring, open, with positive shoelace area in (x, z). */
  readonly ring: readonly Vec2[];
  readonly bounds: Readonly<Box>;
  readonly height?: number;
  readonly levels?: number;
  readonly minHeight?: number;
  readonly use?: string;
  readonly style?: string;
  readonly wall?: string;
  readonly trim?: string;
  readonly name?: string;
}

/** A host prop as the tile edit injects it. */
export interface ResolvedMapOverrideProp {
  readonly featureId: string;
  /** Web Mercator meters. */
  readonly point: Vec2;
  /** Rotation about +Y, radians: the model's +Z front as placed. */
  readonly rotation: number;
  /** The POI class it travels as. */
  readonly poiClass: string;
  readonly height?: number;
  readonly crownDiameter?: number;
  readonly leafType?: string;
  readonly species?: string;
  /** With `poiClass` the override prop class: the model ref, scale `"sx,sy,sz"` and tint. */
  readonly model?: string;
  readonly scale?: string;
  readonly color?: string;
}

/** A host board as the tile edit injects it. */
export interface ResolvedMapOverrideBoard {
  readonly featureId: string;
  /** Web Mercator meters. */
  readonly point: Vec2;
  /** Rotation about +Y, radians, as a prop's: the way the first face looks. */
  readonly rotation: number;
  /** The sign as `MAP_OVERRIDE_BOARD_TAG` carries it: mount, size, clearance, frame and faces. */
  readonly spec: string;
}

/** Clearance of a board's panel by mount when the host gives none, meters. */
const BOARD_CLEARANCE: Readonly<Record<BoardMount, number>> = {
  stand: 0.35,
  posts: 1.2,
  pole: 4,
  pylon: 0.8,
  wall: 2.4,
};
const BOARD_FRAME = '#3a3f45';

/** A host model as the structure index offers it. */
export interface ResolvedMapOverrideModel {
  /** Placement id, `override.<override id>.<model id>`. */
  readonly id: string;
  readonly localId: string;
  readonly asset: string;
  readonly anchor: readonly [longitude: number, latitude: number];
  /** Rotation about +Y, radians, as `StructurePlacement.heading`. */
  readonly rotation: number;
  readonly scale?: readonly [number, number, number];
  readonly elevation: number;
  /** Set by the declaration; the index applies the defaults, which depend on where the asset comes from. */
  readonly minLevel?: number;
  /** The footprint it stands on, when it does not stand at its origin. */
  readonly ground?: Readonly<MapOverrideModelGround>;
  /** Ground openings in the model's own frame, meters (see {@link MapOverrideModel.groundCutout}). */
  readonly groundCutout?: readonly (readonly [number, number])[][];
}

/** A polygon of a resolved override, in Web Mercator meters. */
export interface ResolvedMapOverridePolygon {
  readonly outer: readonly Vec2[];
  readonly holes?: readonly (readonly Vec2[])[];
}

/** A ground patch as the tile edit lays it. */
export interface ResolvedMapOverrideGround {
  readonly featureId: string;
  /** Land cover subclass of its surface. */
  readonly cover: string;
  /** Its footprint inside the rectangle, as simple rings: what it cuts from the mapped cover. */
  readonly footprint: readonly (readonly Vec2[])[];
  /** What it covers: the footprint less the patches declared after it. */
  readonly polygons: readonly ResolvedMapOverridePolygon[];
}

/** A laid path as the tile edit injects it. */
export interface ResolvedMapOverridePath {
  readonly featureId: string;
  /** Its transportation class and subclass, as map data names them. */
  readonly class: string;
  readonly subclass: string;
  readonly width?: number;
  /** Its pieces inside the rectangle, in Web Mercator meters. */
  readonly lines: readonly (readonly Vec2[])[];
}

/**
 * A piece of the ground an override replaces: the rectangle itself, or one segment of a corridor
 * (a strip with rounded ends; neighbors overlap). Web Mercator meters.
 */
export interface ResolvedMapOverridePart {
  /** Its middle and its own axes: mercator = origin + axis * meters. */
  readonly origin: Vec2;
  readonly axisX: Vec2;
  readonly axisZ: Vec2;
  /** Half its extents along those axes, meters. */
  readonly half: Vec2;
  readonly ring: readonly Vec2[];
  readonly bounds: Readonly<Box>;
}

/** An override validated and laid out on the map. Planar coordinates are Web Mercator meters. */
export interface ResolvedMapOverride {
  readonly id: string;
  /** Content hash of the fields the map edit reads; equal hashes edit a tile identically. */
  readonly hash: string;
  readonly minLevel: number;
  readonly clear: {
    readonly buildings: boolean | 'clip';
    readonly landmarks: boolean;
    readonly vegetation: boolean;
    readonly props: boolean;
    readonly parking: boolean;
    readonly roads: boolean;
  };
  /** Land cover subclass of the cleared ground. */
  readonly cover: string;
  /** The frame's origin, `[longitude, latitude]`, and compass heading, radians. */
  readonly center: readonly [longitude: number, latitude: number];
  readonly heading: number;
  /** The origin in Web Mercator meters, and the frame's axes there: mercator = origin + axis * meters. */
  readonly origin: Vec2;
  readonly axisX: Vec2;
  readonly axisZ: Vec2;
  /** Half the rectangle's width and depth, meters in the frame; a corridor's bounds. */
  readonly half: Vec2;
  /** The rectangle's four corners; a corridor's bounds, of which `parts` are what it replaces. */
  readonly ring: readonly Vec2[];
  /** The ground it replaces: one part for a rectangle, one for each segment of a corridor. */
  readonly parts: readonly ResolvedMapOverridePart[];
  /** Bounds of the rectangle or corridor alone. */
  readonly areaBounds: Readonly<Box>;
  /** Bounds of everything the override clears or draws. */
  readonly bounds: Readonly<Box>;
  /** The same as WGS84 `[west, south, east, north]`. */
  readonly geoBounds: readonly [number, number, number, number];
  /** Boxes that together hold everything it clears or draws: `bounds`, or a few along a corridor. */
  readonly reach: readonly Readonly<Box>[];
  readonly buildings: readonly ResolvedMapOverrideBuilding[];
  readonly props: readonly ResolvedMapOverrideProp[];
  /** Free-standing signs (empty without any). */
  readonly boards: readonly ResolvedMapOverrideBoard[];
  readonly models: readonly ResolvedMapOverrideModel[];
  /** Ground patches, in declaration order (empty without any). */
  readonly ground: readonly ResolvedMapOverrideGround[];
  /**
   * The cleared ground the patches leave: the area less every patch. Present for a corridor and
   * for an override with patches (otherwise the rectangle itself, `ring`, is the cleared ground).
   */
  readonly clearedCover?: readonly ResolvedMapOverridePolygon[];
  /** Laid paths (empty without any). */
  readonly paths: readonly ResolvedMapOverridePath[];
}

/** Where an override's frame sits: its origin and compass heading. */
export interface MapOverrideFrame {
  center: [longitude: number, latitude: number];
  /** Radians. */
  heading: number;
}

const ID = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const COLOR = /^#[0-9a-fA-F]{6}$/;
const STYLE = /^[a-z][a-z0-9_.-]*$/;
const REF = /^[A-Za-z0-9][A-Za-z0-9_./:@-]{0,255}$/;

interface Frame {
  center: [number, number];
  heading: number;
  origin: Vec2;
  axisX: Vec2;
  axisZ: Vec2;
  half: Vec2;
  /** The segments of a corridor, in the frame. */
  pieces?: CorridorPiece[];
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPair(value: unknown): value is [number, number] {
  return Array.isArray(value) && value.length === 2 && finite(value[0]) && finite(value[1]);
}

function geographic(point: unknown): point is [number, number] {
  return (
    isPair(point) &&
    point[0] >= -180 &&
    point[0] <= 180 &&
    dmath.abs(point[1]) <= MERCATOR_MAX_LATITUDE
  );
}

/** The frame of an area, or a message saying what is wrong with it. */
function frameOf(area: MapOverrideArea): Frame | string {
  if (area === null || typeof area !== 'object') return 'area must be an object';
  const [minSide, maxSide] = MAP_OVERRIDE_LIMITS.areaSide;
  if ('bounds' in area) {
    const b = area.bounds;
    if (
      !Array.isArray(b) ||
      b.length !== 4 ||
      !geographic([b[0], b[1]]) ||
      !geographic([b[2], b[3]])
    )
      return 'area.bounds must be WGS84 [west, south, east, north]';
    if (!(b[0] < b[2] && b[1] < b[3]))
      return 'area.bounds must be ordered west < east, south < north';
    const [x0, z1] = projectWgs84(b[0], b[1]);
    const [x1, z0] = projectWgs84(b[2], b[3]);
    const origin: Vec2 = [(x0 + x1) / 2, (z0 + z1) / 2];
    const center = unprojectMercator(origin[0], origin[1]);
    const k = 1 / dmath.cos((center[1] * dmath.PI) / 180);
    const half: Vec2 = [(x1 - x0) / 2 / k, (z1 - z0) / 2 / k];
    if (
      half[0] * 2 < minSide ||
      half[1] * 2 < minSide ||
      half[0] * 2 > maxSide ||
      half[1] * 2 > maxSide
    )
      return `area must be ${minSide} to ${maxSide} m a side`;
    return {
      center: [center[0], center[1]],
      heading: 0,
      origin,
      axisX: [k, 0],
      axisZ: [0, k],
      half,
    };
  }
  if ('line' in area) {
    const { line, width } = area;
    const { corridorPoints, corridorSide, corridorWidth } = MAP_OVERRIDE_LIMITS;
    if (
      !Array.isArray(line) ||
      line.length < 2 ||
      line.length > corridorPoints ||
      !line.every(geographic)
    )
      return `area.line must be 2 to ${corridorPoints} points [longitude, latitude]`;
    if (!finite(width) || width < corridorWidth[0] || width > corridorWidth[1])
      return `area.width must be ${corridorWidth[0]} to ${corridorWidth[1]} m`;
    const points = line.map(([longitude, latitude]) => projectWgs84(longitude, latitude));
    const box = boundsOf(points);
    const origin: Vec2 = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
    const center = unprojectMercator(origin[0], origin[1]);
    const k = 1 / dmath.cos((center[1] * dmath.PI) / 180);
    const extent: Vec2 = [(box[2] - box[0]) / k, (box[3] - box[1]) / k];
    if (extent[0] > corridorSide || extent[1] > corridorSide)
      return `area.line must be at most ${corridorSide} m across`;
    const pieces = corridorPieces(
      points.map(([x, z]): Vec2 => [(x - origin[0]) / k, (z - origin[1]) / k]),
      width,
    );
    if (pieces.length === 0) return 'area.line has no length';
    return {
      center: [center[0], center[1]],
      heading: 0,
      origin,
      axisX: [k, 0],
      axisZ: [0, k],
      half: [(extent[0] + width) / 2, (extent[1] + width) / 2],
      pieces,
    };
  }
  if (!geographic(area.center)) return 'area.center must be [longitude, latitude]';
  if (!isPair(area.size) || area.size.some((side) => side < minSide || side > maxSide))
    return `area.size must be [width, depth], each ${minSide} to ${maxSide} m`;
  if (area.heading !== undefined && !finite(area.heading)) return 'area.heading must be a number';
  const heading = area.heading ?? 0;
  const k = 1 / dmath.cos((area.center[1] * dmath.PI) / 180);
  const c = dmath.cos(heading) * k;
  const s = dmath.sin(heading) * k;
  return {
    center: [area.center[0], area.center[1]],
    heading,
    origin: projectWgs84(area.center[0], area.center[1]),
    // Clockwise seen from above with +z south: the frame's -z side turns from north toward east.
    axisX: [c, s],
    axisZ: [-s, c],
    half: [area.size[0] / 2, area.size[1] / 2],
  };
}

function place(frame: Frame, [x, z]: readonly [number, number]): Vec2 {
  return [
    frame.origin[0] + frame.axisX[0] * x + frame.axisZ[0] * z,
    frame.origin[1] + frame.axisX[1] * x + frame.axisZ[1] * z,
  ];
}

/** The frame an area lays its contents out in. Throws for an invalid area. */
export function mapOverrideFrame(area: MapOverrideArea): MapOverrideFrame {
  const frame = frameOf(area);
  if (typeof frame === 'string') throw new Error(`map override: ${frame}`);
  return { center: frame.center, heading: frame.heading };
}

/**
 * A point of an override's frame as `[longitude, latitude]`: the one conversion its buildings,
 * props, models and whatever a host stands beside them (people, vehicles) all go through, so
 * they line up. Meters are true at the frame's origin.
 */
export function mapOverridePoint(
  frame: MapOverrideFrame,
  local: readonly [number, number],
): [longitude: number, latitude: number] {
  const resolved = frameOf({ center: frame.center, size: [1, 1], heading: frame.heading });
  if (typeof resolved === 'string') throw new Error(`map override: ${resolved}`);
  const [x, z] = place(resolved, local);
  const [longitude, latitude] = unprojectMercator(x, z);
  return [longitude, latitude];
}

function boundsOf(points: readonly Vec2[]): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of points) {
    if (x < box[0]) box[0] = x;
    if (z < box[1]) box[1] = z;
    if (x > box[2]) box[2] = x;
    if (z > box[3]) box[3] = z;
  }
  return box;
}

function grow(box: Box, other: Readonly<Box>): void {
  if (other[0] < box[0]) box[0] = other[0];
  if (other[1] < box[1]) box[1] = other[1];
  if (other[2] > box[2]) box[2] = other[2];
  if (other[3] > box[3]) box[3] = other[3];
}

/** The most boxes a corridor's reach is told in: each is ground a view builds again. */
const REACH_BOXES = 24;

/** `boxes`, in order along a corridor, joined with their neighbors until there are few enough. */
function joinBoxes(boxes: readonly Readonly<Box>[]): Box[] {
  const run = Math.ceil(boxes.length / REACH_BOXES);
  const joined: Box[] = [];
  boxes.forEach((box, index) => {
    if (index % run === 0) joined.push([box[0], box[1], box[2], box[3]]);
    else grow(joined.at(-1) as Box, box);
  });
  return joined;
}

function scaleOf(value: unknown): [number, number, number] | undefined | string {
  if (value === undefined) return undefined;
  const scale = typeof value === 'number' ? [value, value, value] : value;
  if (
    !Array.isArray(scale) ||
    scale.length !== 3 ||
    scale.some((factor) => !finite(factor) || factor < 0.01 || factor > 100)
  )
    return 'scale must be a factor or [x, y, z], each 0.01 to 100';
  return [scale[0], scale[1], scale[2]];
}

/** Plan area of a clipper polygon: its outer ring less its holes. */
function clipArea(polygon: ClipPolygon): number {
  let area = 0;
  polygon.forEach((ring, index) => {
    let twice = 0;
    for (let i = 0; i + 1 < ring.length; i++) {
      const a = ring[i] as [number, number];
      const b = ring[i + 1] as [number, number];
      twice += a[0] * b[1] - b[0] * a[1];
    }
    area += (index === 0 ? 1 : -1) * dmath.abs(twice / 2);
  });
  return area;
}

/** `value` without undefined members, as JSON hashes it. */
function plain(value: unknown): JsonValue {
  if (Array.isArray(value)) return value.map(plain);
  if (value !== null && typeof value === 'object') {
    const copy: Record<string, JsonValue> = {};
    for (const [key, member] of Object.entries(value))
      if (member !== undefined) copy[key] = plain(member);
    return copy;
  }
  return value as JsonValue;
}

/**
 * Validate an override and lay it out on the map. Throws an `Error` naming the override and what
 * is wrong; fields this module does not know (a host's own bundles) are ignored.
 */
export function resolveMapOverride(override: MapOverride): ResolvedMapOverride {
  if (override === null || typeof override !== 'object')
    throw new Error('map override must be an object');
  // Typed on the binding: only then does a call to it end the control flow for narrowing.
  const fail: (message: string) => never = (message) => {
    throw new Error(`map override "${String(override.id)}": ${message}`);
  };
  if (typeof override.id !== 'string' || !ID.test(override.id))
    fail('id must be lowercase letters, digits, ".", "_" or "-" (at most 64)');
  const frame = frameOf(override.area);
  if (typeof frame === 'string') return fail(frame);
  const clear = override.clear ?? {};
  for (const [flag, value] of Object.entries(clear))
    if (
      !['buildings', 'landmarks', 'vegetation', 'props', 'parking', 'roads'].includes(flag) ||
      !(typeof value === 'boolean' || (flag === 'buildings' && value === 'clip'))
    )
      fail(`clear.${flag} is not a flag this override understands`);
  const surface = override.surface ?? 'ground';
  if (!Object.hasOwn(SURFACE_COVER, surface)) fail(`unknown surface "${String(surface)}"`);
  const minLevel = override.minLevel ?? MAP_OVERRIDE_MIN_LEVEL;
  if (!Number.isInteger(minLevel) || minLevel < 0 || minLevel > 26)
    fail('minLevel must be an integer from 0 to 26');
  const { half } = frame;
  const ring = (
    [
      [-half[0], -half[1]],
      [half[0], -half[1]],
      [half[0], half[1]],
      [-half[0], half[1]],
    ] as const
  ).map((corner) => place(frame, corner));
  const areaBounds = boundsOf(ring);
  const bounds: Box = [...areaBounds];
  const parts: ResolvedMapOverridePart[] =
    frame.pieces === undefined
      ? [
          {
            origin: frame.origin,
            axisX: frame.axisX,
            axisZ: frame.axisZ,
            half: frame.half,
            ring,
            bounds: areaBounds,
          },
        ]
      : frame.pieces.map((piece) => {
          const outline = piece.ring.map((point) => place(frame, point));
          const [ax, az] = piece.along;
          const k = frame.axisX[0];
          return {
            origin: place(frame, piece.center),
            axisX: [az * k, -ax * k],
            axisZ: [ax * k, az * k],
            half: piece.half,
            ring: outline,
            bounds: boundsOf(outline),
          };
        });
  // What stands beside a corridor is told apart from the ground along it.
  const reach: Box[] =
    frame.pieces === undefined ? [bounds] : joinBoxes(parts.map((p) => p.bounds));
  const stands = (box: Box): void => {
    grow(bounds, box);
    if (
      frame.pieces !== undefined &&
      !reach.some(
        (held) => held[0] <= box[0] && held[1] <= box[1] && held[2] >= box[2] && held[3] >= box[3],
      )
    )
      reach.push([...box]);
  };

  const unique = (kind: string, items: readonly { id: string }[], limit: number): void => {
    if (!Array.isArray(items)) fail(`${kind} must be an array`);
    if (items.length > limit) fail(`at most ${limit} ${kind}`);
    const ids = new Set<string>();
    for (const item of items) {
      if (
        item === null ||
        typeof item !== 'object' ||
        typeof item.id !== 'string' ||
        !ID.test(item.id)
      )
        fail(`every one of its ${kind} needs an id of lowercase letters, digits, ".", "_" or "-"`);
      if (ids.has(item.id)) fail(`duplicate id "${item.id}" among its ${kind}`);
      ids.add(item.id);
    }
  };
  const color = (value: unknown, what: string): void => {
    if (value !== undefined && (typeof value !== 'string' || !COLOR.test(value)))
      fail(`${what} must be a #rrggbb color`);
  };
  const heading = (value: unknown, what: string): number => {
    if (value !== undefined && !finite(value)) fail(`${what} heading must be a number`);
    return (value as number | undefined) ?? 0;
  };
  const position = (value: unknown, what: string): [number, number] => {
    if (!isPair(value)) fail(`${what} needs a position [x, z] in meters`);
    return value as [number, number];
  };

  const sourceBuildings = override.buildings ?? [];
  unique('buildings', sourceBuildings, MAP_OVERRIDE_LIMITS.buildings);
  const buildings = sourceBuildings.map((building): ResolvedMapOverrideBuilding => {
    const what = `building "${building.id}"`;
    if ((building.outline === undefined) === (building.rect === undefined))
      fail(`${what} needs an outline or a rect, not both`);
    let local: [number, number][];
    if (building.rect !== undefined) {
      const rect = building.rect;
      const side = MAP_OVERRIDE_LIMITS.buildingSide;
      if (!isPair(rect.size) || rect.size.some((length) => length < 1 || length > side))
        fail(`${what} rect.size must be [width, depth], each 1 to ${side} m`);
      const at = rect.center === undefined ? [0, 0] : position(rect.center, `${what} rect.center:`);
      const turn = heading(rect.heading, `${what} rect`);
      const c = dmath.cos(turn);
      const s = dmath.sin(turn);
      const [w, d] = [rect.size[0] / 2, rect.size[1] / 2];
      local = (
        [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ] as const
      ).map(([x, z]): [number, number] => [
        (at[0] as number) + x * c - z * s,
        (at[1] as number) + x * s + z * c,
      ]);
    } else {
      const outline = building.outline as MapOverridePoint[];
      if (
        !Array.isArray(outline) ||
        outline.length < 3 ||
        outline.length > MAP_OVERRIDE_LIMITS.outlinePoints ||
        !outline.every(isPair) ||
        !validGroundOutline(outline)
      )
        fail(
          `${what} outline must be 3 to ${MAP_OVERRIDE_LIMITS.outlinePoints} points [x, z] that do not cross`,
        );
      local = outline.map(([x, z]): [number, number] => [x, z]);
      const first = local[0] as [number, number];
      const last = local.at(-1) as [number, number];
      if (local.length > 3 && first[0] === last[0] && first[1] === last[1]) local.pop();
      const extent = boundsOf(local);
      if (
        extent[2] - extent[0] > MAP_OVERRIDE_LIMITS.buildingSide ||
        extent[3] - extent[1] > MAP_OVERRIDE_LIMITS.buildingSide
      )
        fail(`${what} is more than ${MAP_OVERRIDE_LIMITS.buildingSide} m across`);
    }
    if (
      building.height !== undefined &&
      !(finite(building.height) && building.height > 0 && building.height <= 1000)
    )
      fail(`${what} height must be above 0, at most 1000 m`);
    if (
      building.levels !== undefined &&
      !(Number.isInteger(building.levels) && building.levels >= 1 && building.levels <= 200)
    )
      fail(`${what} levels must be an integer from 1 to 200`);
    if (
      building.minHeight !== undefined &&
      !(finite(building.minHeight) && building.minHeight >= 0 && building.minHeight <= 500)
    )
      fail(`${what} minHeight must be 0 to 500 m`);
    if (
      building.height !== undefined &&
      building.minHeight !== undefined &&
      building.height <= building.minHeight
    )
      fail(`${what} height must be above its minHeight`);
    for (const [field, max] of [
      ['use', 64],
      ['name', 120],
    ] as const) {
      const value = building[field];
      if (value !== undefined && (typeof value !== 'string' || !value.trim() || value.length > max))
        fail(`${what} ${field} must be a non-empty string of at most ${max} characters`);
    }
    if (
      building.style !== undefined &&
      (typeof building.style !== 'string' || !STYLE.test(building.style))
    )
      fail(`${what} style must be an architecture style id`);
    color(building.wall, `${what} wall`);
    color(building.trim, `${what} trim`);
    let placed = local.map((point) => place(frame, point));
    let area = 0;
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i] as Vec2;
      const b = placed[(i + 1) % placed.length] as Vec2;
      area += a[0] * b[1] - b[0] * a[1];
    }
    if (area < 0) placed = placed.reverse();
    const footprint = boundsOf(placed);
    stands(footprint);
    return {
      featureId: mapOverrideFeatureId(override.id, building.id),
      ring: placed,
      bounds: footprint,
      ...(building.height !== undefined ? { height: building.height } : {}),
      // A footprint with neither would have its floors guessed from its neighbors.
      ...(building.levels !== undefined
        ? { levels: building.levels }
        : building.height === undefined
          ? { levels: 1 }
          : {}),
      ...(building.minHeight !== undefined ? { minHeight: building.minHeight } : {}),
      ...(building.use !== undefined ? { use: building.use.trim().toLowerCase() } : {}),
      ...(building.style !== undefined ? { style: building.style } : {}),
      ...(building.wall !== undefined ? { wall: building.wall.toLowerCase() } : {}),
      ...(building.trim !== undefined ? { trim: building.trim.toLowerCase() } : {}),
      ...(building.name !== undefined ? { name: building.name.trim() } : {}),
    };
  });

  const sourceProps = override.props ?? [];
  unique('props', sourceProps, MAP_OVERRIDE_LIMITS.props);
  const props = sourceProps.map((prop): ResolvedMapOverrideProp => {
    const what = `prop "${prop.id}"`;
    const point = place(frame, position(prop.position, what));
    stands([point[0], point[1], point[0], point[1]]);
    // Never -0: it reads as a different value to equality checks and to JSON.
    const rotation = -(frame.heading + heading(prop.heading, what)) || 0;
    const base = { featureId: mapOverrideFeatureId(override.id, prop.id), point, rotation };
    if ('model' in prop) {
      // A plain box (`builtin:box`, given its size) is a prop: a fence panel, a post, site
      // hoarding, thinner than a generated building may be. The other box stand-ins are not.
      const box = prop.model === 'builtin:box';
      if (
        typeof prop.model !== 'string' ||
        !REF.test(prop.model) ||
        (prop.model.startsWith('builtin:box') && !box)
      )
        fail(`${what} model must be a prop model ref (not a building stand-in)`);
      if (box && !Array.isArray(prop.scale))
        fail(`${what} builtin:box needs its size as scale [width, height, depth]`);
      const scale = scaleOf(prop.scale);
      if (typeof scale === 'string') fail(`${what} ${scale}`);
      color(prop.color, `${what} color`);
      return {
        ...base,
        poiClass: MAP_OVERRIDE_PROP_CLASS,
        model: prop.model,
        ...(scale !== undefined ? { scale: (scale as number[]).join(',') } : {}),
        ...(prop.color !== undefined ? { color: prop.color.toLowerCase() } : {}),
      };
    }
    const poiClass = PROP_CLASS[prop.kind as string];
    if (poiClass === undefined || !Object.hasOwn(PROP_CLASS, prop.kind))
      fail(`${what} kind must be tree, street_lamp, bench, bike_rack or charger, or give a model`);
    const measure = (value: unknown, name: string, max: number): number | undefined => {
      if (value !== undefined && !(finite(value) && value > 0 && value <= max))
        fail(`${what} ${name} must be above 0, at most ${max} m`);
      return value as number | undefined;
    };
    const sized = prop as {
      height?: number;
      crownDiameter?: number;
      leafType?: string;
      species?: string;
    };
    const height = measure(sized.height, 'height', 80);
    const crownDiameter = measure(sized.crownDiameter, 'crownDiameter', 40);
    if (sized.leafType !== undefined && !['broadleaved', 'needleleaved'].includes(sized.leafType))
      fail(`${what} leafType must be broadleaved or needleleaved`);
    if (sized.species !== undefined && (typeof sized.species !== 'string' || !sized.species.trim()))
      fail(`${what} species must be a non-empty string`);
    return {
      ...base,
      poiClass: poiClass as string,
      ...(height !== undefined ? { height } : {}),
      ...(prop.kind === 'tree' && crownDiameter !== undefined ? { crownDiameter } : {}),
      ...(prop.kind === 'tree' && sized.leafType !== undefined ? { leafType: sized.leafType } : {}),
      ...(prop.kind === 'tree' && sized.species !== undefined
        ? { species: sized.species.trim() }
        : {}),
    };
  });

  const sourceBoards = override.boards ?? [];
  unique('boards', sourceBoards, MAP_OVERRIDE_LIMITS.boards);
  const boards = sourceBoards.map((board): ResolvedMapOverrideBoard => {
    const what = `board "${board.id}"`;
    const point = place(frame, position(board.position, what));
    stands([point[0], point[1], point[0], point[1]]);
    const mount = board.mount ?? 'stand';
    if (!Object.hasOwn(BOARD_CLEARANCE, mount))
      fail(`${what} mount must be stand, posts, pole, pylon or wall`);
    if (!isPair(board.size) || board.size.some((side) => side < 0.2 || side > 12))
      fail(`${what} size must be [width, height], each 0.2 to 12 m`);
    if (
      board.clearance !== undefined &&
      !(finite(board.clearance) && board.clearance >= 0 && board.clearance <= 10)
    )
      fail(`${what} clearance must be 0 to 10 m`);
    color(board.frame, `${what} frame`);
    if (!Array.isArray(board.faces) || board.faces.length < 1 || board.faces.length > 2)
      fail(`${what} needs one or two faces`);
    const faces = board.faces.map((face, index) => {
      const parsed = boardFaceSchema.safeParse(face);
      if (!parsed.success)
        fail(
          `${what} face ${index + 1}: ${parsed.error.issues[0]?.message ?? 'is not a sign face'}`,
        );
      return parsed.data as BoardFace;
    });
    return {
      featureId: mapOverrideFeatureId(override.id, `board.${board.id}`),
      point,
      rotation: -(frame.heading + heading(board.heading, what)) || 0,
      spec: JSON.stringify({
        mount,
        width: board.size[0],
        height: board.size[1],
        clearance: board.clearance ?? BOARD_CLEARANCE[mount as BoardMount],
        frame: (board.frame ?? BOARD_FRAME).toLowerCase(),
        faces,
      }),
    };
  });

  const sourceModels = override.models ?? [];
  unique('models', sourceModels, MAP_OVERRIDE_LIMITS.models);
  const models = sourceModels.map((model): ResolvedMapOverrideModel => {
    const what = `model "${model.id}"`;
    if (typeof model.asset !== 'string' || !REF.test(model.asset))
      fail(`${what} needs an asset ref`);
    const point = place(frame, position(model.position, what));
    stands([point[0], point[1], point[0], point[1]]);
    const scale = scaleOf(model.scale);
    if (typeof scale === 'string') fail(`${what} ${scale}`);
    if (
      model.elevation !== undefined &&
      !(finite(model.elevation) && model.elevation >= -100 && model.elevation <= 1000)
    )
      fail(`${what} elevation must be -100 to 1000 m`);
    if (
      model.minLevel !== undefined &&
      !(Number.isInteger(model.minLevel) && model.minLevel >= 0 && model.minLevel <= 26)
    )
      fail(`${what} minLevel must be an integer from 0 to 26`);
    let ground: MapOverrideModelGround | undefined;
    if (model.ground !== undefined && model.ground !== 'origin') {
      const given = model.ground as Partial<MapOverrideModelGround> | null;
      if (
        given === null ||
        typeof given !== 'object' ||
        !isPair(given.footprint) ||
        given.footprint.some((side) => side < 0.1 || side > 2000) ||
        !['max', 'mean', 'min'].includes(given.fit as string)
      )
        fail(
          `${what} ground must be "origin" or { footprint: [width, depth] (each 0.1 to 2000 m), fit: "max" | "mean" | "min" }`,
        );
      const fitted = given as MapOverrideModelGround;
      ground = { footprint: [fitted.footprint[0], fitted.footprint[1]], fit: fitted.fit };
    }
    let groundCutout: [number, number][][] | undefined;
    if (model.groundCutout !== undefined) {
      const rings = model.groundCutout as unknown;
      if (
        !Array.isArray(rings) ||
        rings.length < 1 ||
        rings.length > 64 ||
        rings.some(
          (ring) =>
            !Array.isArray(ring) ||
            ring.length < 3 ||
            ring.length > MAP_OVERRIDE_LIMITS.outlinePoints ||
            ring.some((p) => !isPair(p) || Math.abs(p[0]) > 2000 || Math.abs(p[1]) > 2000),
        )
      )
        fail(
          `${what} groundCutout must be 1 to 64 rings of 3 to ${MAP_OVERRIDE_LIMITS.outlinePoints} [x, z] points`,
        );
      groundCutout = (rings as [number, number][][]).map((ring) =>
        ring.map(([x, z]) => [x, z] as [number, number]),
      );
      if (!groundCutout.every((ring) => validGroundOutline(ring)))
        fail(`${what} groundCutout rings must not cross themselves`);
    }
    const [longitude, latitude] = unprojectMercator(point[0], point[1]);
    return {
      id: `override.${override.id}.${model.id}`,
      localId: model.id,
      asset: model.asset,
      anchor: [longitude, latitude],
      rotation: -(frame.heading + heading(model.heading, what)) || 0,
      ...(scale !== undefined ? { scale: scale as [number, number, number] } : {}),
      elevation: model.elevation ?? 0,
      ...(model.minLevel !== undefined ? { minLevel: model.minLevel } : {}),
      ...(ground !== undefined ? { ground } : {}),
      ...(groundCutout !== undefined ? { groundCutout } : {}),
    };
  });

  // Ground patches: cut at the area's edge, a later one over an earlier one. Clipped in the frame,
  // where a rectangle is an axis-aligned box, then laid out on the map.
  const sourceGround = override.ground ?? [];
  unique('ground patches', sourceGround, MAP_OVERRIDE_LIMITS.ground);
  const areaShape: ClipPolygon | ClipMultiPolygon =
    frame.pieces !== undefined
      ? corridorShape(frame.pieces)
      : [
          [
            [-half[0], -half[1]],
            [half[0], -half[1]],
            [half[0], half[1]],
            [-half[0], half[1]],
            [-half[0], -half[1]],
          ],
        ];
  const footprints = sourceGround.map((patch): ClipMultiPolygon => {
    const what = `ground "${patch.id}"`;
    if (typeof patch.surface !== 'string' || !Object.hasOwn(SURFACE_COVER, patch.surface))
      fail(`${what} has an unknown surface "${String(patch.surface)}"`);
    if ((patch.outline === undefined) === (patch.rect === undefined))
      fail(`${what} needs an outline or a rect, not both`);
    let local: [number, number][];
    if (patch.rect !== undefined) {
      const rect = patch.rect;
      if (!isPair(rect.size) || rect.size.some((length) => length < 0.1 || length > 2000))
        fail(`${what} rect.size must be [width, depth], each 0.1 to 2000 m`);
      const at = rect.center === undefined ? [0, 0] : position(rect.center, `${what} rect.center:`);
      const turn = heading(rect.heading, `${what} rect`);
      const c = dmath.cos(turn);
      const s = dmath.sin(turn);
      const [w, d] = [rect.size[0] / 2, rect.size[1] / 2];
      local = (
        [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ] as const
      ).map(([x, z]): [number, number] => [
        (at[0] as number) + x * c - z * s,
        (at[1] as number) + x * s + z * c,
      ]);
    } else {
      const outline = patch.outline as MapOverridePoint[];
      if (
        !Array.isArray(outline) ||
        outline.length < 3 ||
        outline.length > MAP_OVERRIDE_LIMITS.outlinePoints ||
        !outline.every(isPair) ||
        !validGroundOutline(outline)
      )
        fail(
          `${what} outline must be 3 to ${MAP_OVERRIDE_LIMITS.outlinePoints} points [x, z] that do not cross`,
        );
      local = outline.map(([x, z]): [number, number] => [x, z]);
    }
    let inside: ClipMultiPolygon = [];
    try {
      inside = polygonClipping.intersection([[...local, local[0] as [number, number]]], areaShape);
    } catch {
      fail(`${what} cannot be laid out`);
    }
    if (inside.reduce((sum, polygon) => sum + clipArea(polygon), 0) < 1e-4)
      fail(`${what} lies outside the area`);
    return inside;
  });
  const layOut = (polygons: ClipMultiPolygon): ResolvedMapOverridePolygon[] =>
    polygons.flatMap((polygon) => {
      const rings = polygon
        .map((ring) => ring.slice(0, -1).map((point) => place(frame, [point[0], point[1]])))
        .filter((ring) => ring.length >= 3);
      const [outer, ...holes] = rings;
      if (outer === undefined) return [];
      return [holes.length > 0 ? { outer, holes } : { outer }];
    });
  const ground = sourceGround.map((patch, index): ResolvedMapOverrideGround => {
    const own = footprints[index] as ClipMultiPolygon;
    const later = footprints.slice(index + 1).filter((pieces) => pieces.length > 0);
    let covered: ClipMultiPolygon = own;
    try {
      if (later.length > 0) covered = polygonClipping.difference(own, ...later);
    } catch {
      fail(`ground "${patch.id}" cannot be laid out over the patches after it`);
    }
    return {
      featureId: mapOverrideFeatureId(override.id, `ground.${patch.id}`),
      cover: SURFACE_COVER[patch.surface],
      footprint: own.map((polygon) =>
        (polygon[0] ?? []).slice(0, -1).map((point) => place(frame, [point[0], point[1]])),
      ),
      polygons: layOut(covered),
    };
  });
  let clearedCover: ResolvedMapOverridePolygon[] | undefined;
  if (footprints.length > 0) {
    try {
      clearedCover = layOut(polygonClipping.difference(areaShape, ...footprints));
    } catch {
      fail('its ground patches cannot be cut from the area');
    }
  } else if (frame.pieces !== undefined) clearedCover = layOut(areaShape as ClipMultiPolygon);

  // Paths: center lines cut at the rectangle; along a corridor, at its bounds.
  const sourcePaths = override.paths ?? [];
  unique('paths', sourcePaths, MAP_OVERRIDE_LIMITS.paths);
  const paths = sourcePaths.map((path): ResolvedMapOverridePath => {
    const what = `path "${path.id}"`;
    const kind = PATH_CLASS[path.kind as MapOverridePathKind];
    if (kind === undefined || !Object.hasOwn(PATH_CLASS, path.kind))
      fail(`${what} kind must be footway, path, cycleway or service`);
    if (
      !Array.isArray(path.points) ||
      path.points.length < 2 ||
      path.points.length > MAP_OVERRIDE_LIMITS.pathPoints ||
      !path.points.every(isPair)
    )
      fail(`${what} needs 2 to ${MAP_OVERRIDE_LIMITS.pathPoints} points [x, z] in meters`);
    if (path.width !== undefined && !(finite(path.width) && path.width > 0 && path.width <= 30))
      fail(`${what} width must be above 0, at most 30 m`);
    const pieces = clipRoadLine(
      path.points.map(([x, z]): [number, number] => [x, z]),
      [-half[0], -half[1], half[0], half[1]],
    ).filter((piece) => piece.length >= 2);
    if (pieces.length === 0) fail(`${what} lies outside the area`);
    return {
      featureId: mapOverrideFeatureId(override.id, `path.${path.id}`),
      class: (kind as { class: string }).class,
      subclass: (kind as { subclass: string }).subclass,
      ...(path.width !== undefined ? { width: path.width } : {}),
      lines: pieces.map((piece) => piece.map((point) => place(frame, point))),
    };
  });

  const resolvedClear = {
    buildings: clear.buildings ?? true,
    landmarks: clear.landmarks ?? true,
    vegetation: clear.vegetation ?? true,
    props: clear.props ?? true,
    parking: clear.parking ?? true,
    roads: clear.roads ?? false,
  };
  return {
    id: override.id,
    hash: hashJson(
      plain({
        area: override.area,
        clear: resolvedClear,
        surface,
        minLevel,
        buildings: sourceBuildings,
        models: sourceModels,
        props: sourceProps,
        // Left out when absent (plain drops undefined), so older overrides hash as they did.
        ground: override.ground,
        paths: override.paths,
        boards: sourceBoards.length > 0 ? sourceBoards : undefined,
      }),
    ),
    minLevel,
    clear: resolvedClear,
    cover: SURFACE_COVER[surface],
    center: frame.center,
    heading: frame.heading,
    origin: frame.origin,
    axisX: frame.axisX,
    axisZ: frame.axisZ,
    half: frame.half,
    ring,
    parts,
    areaBounds,
    bounds,
    geoBounds: geoBox(bounds),
    reach,
    buildings,
    props,
    boards,
    models,
    ground,
    ...(clearedCover !== undefined ? { clearedCover } : {}),
    paths,
  };
}

/** Whether a Web Mercator point is on the ground an override replaces, grown by `margin` meters. */
export function mapOverrideContains(
  override: ResolvedMapOverride,
  x: number,
  z: number,
  margin = 0,
): boolean {
  return override.parts.some((part) => mapOverridePartContains(part, x, z, margin));
}

/** Whether a Web Mercator point is in one part of an override, grown by `margin` meters. */
export function mapOverridePartContains(
  part: ResolvedMapOverridePart,
  x: number,
  z: number,
  margin = 0,
): boolean {
  const dx = x - part.origin[0];
  const dz = z - part.origin[1];
  // The axes are orthogonal with one length (mercator meters per frame meter).
  const k2 = part.axisX[0] * part.axisX[0] + part.axisX[1] * part.axisX[1];
  const u = (dx * part.axisX[0] + dz * part.axisX[1]) / k2;
  const v = (dx * part.axisZ[0] + dz * part.axisZ[1]) / k2;
  return dmath.abs(u) <= part.half[0] + margin && dmath.abs(v) <= part.half[1] + margin;
}

function geoBox(box: Readonly<Box>): [number, number, number, number] {
  const [west, north] = unprojectMercator(box[0], box[1]);
  const [east, south] = unprojectMercator(box[2], box[3]);
  return [west, south, east, north];
}

/** What changed in a {@link MapOverrideSet}. */
export interface MapOverrideChange {
  /** The set's revision after the change. */
  revision: number;
  /** Overrides added, replaced or removed. */
  ids: readonly string[];
  /**
   * WGS84 `[west, south, east, north]` of everything those overrides clear or draw, as they were
   * and as they are: the ground to build again.
   */
  bounds: readonly (readonly [number, number, number, number])[];
  /** The map itself changed; false when only fields this module ignores did (a host's bundles). */
  tiles: boolean;
}

/**
 * The overrides of one view. It keeps what it is given by reference (a host's own fields on an
 * override, functions included, survive), so treat an override as immutable once set and `set` a
 * new object to change it.
 */
export interface MapOverrideSet<T extends MapOverride = MapOverride> {
  /** Bumped by every change. */
  readonly revision: number;
  list(): readonly T[];
  get(id: string): T | undefined;
  /** Add an override, or replace the one with its id. Throws, changing nothing, when it is invalid. */
  set(override: T): void;
  /** Remove one; false when there was none by that id. */
  delete(id: string): boolean;
  /** Make the set exactly these, as one change. Throws, changing nothing, when any is invalid. */
  replace(overrides: readonly T[]): void;
  /** Called after each change, in the same task. Returns the call that stops it. */
  subscribe(listener: (change: MapOverrideChange) => void): () => void;
  /** An override as laid out on the map. */
  resolved(id: string): ResolvedMapOverride | undefined;
  /**
   * The overrides that edit a tile: at or above their `minLevel`, reaching its square grown by
   * `buffer` of its size (default the map tiles' own clip buffer). Ordered by id.
   */
  forTile(geom: TileGeometry, buffer?: number): readonly ResolvedMapOverride[];
  /** The overrides reaching a WGS84 `[west, south, east, north]` rectangle. Ordered by id. */
  query(bounds: readonly [number, number, number, number]): readonly ResolvedMapOverride[];
}

/** An empty set of map overrides, or one holding `initial`. Throws when any of those is invalid. */
export function createMapOverrideSet<T extends MapOverride = MapOverride>(
  initial: readonly T[] = [],
): MapOverrideSet<T> {
  let entries = new Map<string, { override: T; resolved: ResolvedMapOverride }>();
  const listeners = new Set<(change: MapOverrideChange) => void>();
  let revision = 0;
  let ordered: ResolvedMapOverride[] | undefined;
  const resolveAll = (
    overrides: readonly T[],
  ): Map<string, { override: T; resolved: ResolvedMapOverride }> => {
    const next = new Map<string, { override: T; resolved: ResolvedMapOverride }>();
    for (const override of overrides) {
      const resolved = resolveMapOverride(override);
      if (next.has(resolved.id)) throw new Error(`duplicate map override "${resolved.id}"`);
      next.set(resolved.id, { override, resolved });
    }
    return next;
  };
  const sorted = (): ResolvedMapOverride[] => {
    ordered ??= [...entries.values()]
      .map((entry) => entry.resolved)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return ordered;
  };
  const reaching = (box: Readonly<Box>): ResolvedMapOverride[] =>
    sorted().filter(
      (item) =>
        item.bounds[0] <= box[2] &&
        item.bounds[2] >= box[0] &&
        item.bounds[1] <= box[3] &&
        item.bounds[3] >= box[1] &&
        item.reach.some(
          (held) =>
            held[0] <= box[2] && held[2] >= box[0] && held[1] <= box[3] && held[3] >= box[1],
        ),
    );
  const publish = (
    changes: ReadonlyArray<{
      id: string;
      before?: ResolvedMapOverride;
      after?: ResolvedMapOverride;
    }>,
  ): void => {
    if (changes.length === 0) return;
    revision++;
    ordered = undefined;
    const change: MapOverrideChange = {
      revision,
      ids: changes.map((item) => item.id),
      bounds: changes.flatMap(({ before, after }) => [
        ...(before !== undefined ? before.reach.map(geoBox) : []),
        ...(after !== undefined && after.hash !== before?.hash ? after.reach.map(geoBox) : []),
      ]),
      tiles: changes.some(({ before, after }) => before?.hash !== after?.hash),
    };
    for (const listener of [...listeners]) listener(change);
  };
  entries = resolveAll(initial);
  return {
    get revision(): number {
      return revision;
    },
    list: () => [...entries.values()].map((entry) => entry.override),
    get: (id) => entries.get(id)?.override,
    resolved: (id) => entries.get(id)?.resolved,
    set(override) {
      const resolved = resolveMapOverride(override);
      const before = entries.get(resolved.id)?.resolved;
      entries.set(resolved.id, { override, resolved });
      publish([{ id: resolved.id, ...(before !== undefined ? { before } : {}), after: resolved }]);
    },
    delete(id) {
      const before = entries.get(id)?.resolved;
      if (before === undefined) return false;
      entries.delete(id);
      publish([{ id, before }]);
      return true;
    },
    replace(overrides) {
      const next = resolveAll(overrides);
      const changes: Array<{
        id: string;
        before?: ResolvedMapOverride;
        after?: ResolvedMapOverride;
      }> = [];
      for (const [id, { override, resolved }] of entries) {
        const after = next.get(id);
        if (after === undefined) changes.push({ id, before: resolved });
        else if (after.override !== override)
          changes.push({ id, before: resolved, after: after.resolved });
      }
      for (const [id, { resolved }] of next)
        if (!entries.has(id)) changes.push({ id, after: resolved });
      entries = next;
      publish(changes);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    forTile(geom, buffer = PROTOMAPS_TILE_BUFFER) {
      if (entries.size === 0) return [];
      const scale = 1 / geom.metersPerUnit;
      const margin = buffer * geom.size;
      return reaching([
        (geom.originX - margin) * scale,
        (geom.originZ - margin) * scale,
        (geom.originX + geom.size + margin) * scale,
        (geom.originZ + geom.size + margin) * scale,
      ]).filter((item) => geom.level >= item.minLevel);
    },
    query(bounds) {
      if (entries.size === 0) return [];
      const [x0, z1] = projectWgs84(bounds[0], bounds[1]);
      const [x1, z0] = projectWgs84(bounds[2], bounds[3]);
      // A rectangle across the antimeridian is two; overrides are far too small to straddle it.
      return x0 <= x1
        ? reaching([x0, z0, x1, z1])
        : [...new Set([...reaching([x0, z0, Infinity, z1]), ...reaching([-Infinity, z0, x1, z1])])];
    },
  };
}

/**
 * Water that meets its shore. Mapped water is drawn flat over ground cut away beneath it, so
 * wherever the shore was lower than the water its edge hung in the air over that hole: the sea is
 * drawn 1.5 m above its datum to clear coastal elevation noise, and from Waikiki's sand, a metre
 * above the datum, the sky showed white under the water's edge. Near a shore the surface is now
 * laid on a grid and lowered to meet low ground, and every vertex records how far the waterline is,
 * which way it lies and how exposed it is, for the shallows, foam and surf the water shaders draw.
 */
import * as THREE from 'three';
import { pointInPolygon, polygonBounds, polygonPointTest, ringSignedArea } from './polygon';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { renderedGroundSampler } from './rendered-ground';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
} from './semantic-types';
import {
  TERRAIN_WATER_SHORE_BEACH,
  TERRAIN_WATER_SHORE_WET,
  type TerrainWaterShores,
} from './water-depth';
import { WATER_REEF_ATTRIBUTE, WaterReefs } from './water-reef';

/**
 * The water's shore attribute, four floats a vertex: closeness to the waterline
 * (`1 - distance / WATER_SHORE_RANGE`, 0 in open water and on geometry without the attribute),
 * surf (how exposed the shore is: 1 on a sea beach), and the unit direction away from the shore.
 */
export const WATER_SHORE_ATTRIBUTE = 'waterShore';
/** Metres from the waterline at which the shore attribute reads 0. */
export const WATER_SHORE_RANGE = 256;
/** Shallows, foam and surf all end within this many metres of the waterline. */
export const WATER_SHORE_DETAIL = 40;
/**
 * Water within this distance of a shore is laid on the grid; beyond it, whole runs of grid cells
 * are one polygon at the water's level. Wider than the detail and the longest taper, so all of
 * them end inside the band and its edge is flat, plain water on both sides.
 */
const SHORE_BAND = 48;
/** The most water is lowered at its edge to meet low ground; any rest is a bank down to it. */
export const WATER_SHORE_MAX_DROP = 6;
/** A lowered edge rises back to the water's level over this many metres per metre of drop. */
const TAPER_RUN = 14;
const TAPER_MIN = 6;
const TAPER_MAX = 36;
/** Land-cover classes whose shores are beaches: sloped faces, surf and a swash on the sand. */
export const WATER_BEACH_CLASSES: ReadonlySet<string> = new Set(['beach', 'sand']);
/** How far into the water a dry beach's face runs, per metre it stands above the water. */
const BEACH_RUN = 7;
/**
 * Surf by shore: a sea beach breaks hardest, a lake's beach and quay only lap. Waves break only on
 * shores with the open sea's surf or more (see water-surf.ts).
 */
export const WATER_SHORE_SURF = { seaBeach: 1, sea: 0.5, beach: 0.4, shore: 0.22 } as const;
/**
 * The open sea's classes: the ocean the map's coastline closes (Protomaps and OpenMapTiles
 * `ocean`), a sea, and a reef in it, where waves break too. Anything else at the sea's level is
 * inland water: Protomaps files every mapped `natural=water` as `water`, which in Amsterdam is
 * nearly every canal and ditch, and lowland ground at the datum put all of them at the sea's level.
 */
const OPEN_SEA_WATER: ReadonlySet<string> = new Set(['ocean', 'sea', 'reef']);
/**
 * Finer classes that are never the open sea, whatever the class: a coastal lake, pond or lagoon,
 * a river's mouth, a harbor's basin or dock. Their shores lap like a lake's.
 */
const SHELTERED_WATER: ReadonlySet<string> = new Set([
  'lake',
  'pond',
  'reservoir',
  'lagoon',
  'oxbow',
  'river',
  'riverbank',
  'stream',
  'canal',
  'ditch',
  'drain',
  'basin',
  'dock',
  'lock',
  'swimming_pool',
  'fountain',
  'reflecting_pool',
  'wastewater',
]);
/**
 * Still water by class or finer class: channels and basins that carry no swell, no surf and no
 * lapping at their banks, however wide (see WATER_CALM_ATTRIBUTE).
 */
const STILL_WATER: ReadonlySet<string> = new Set([
  'canal',
  'ditch',
  'drain',
  'river',
  'riverbank',
  'stream',
  'basin',
  'dock',
  'lock',
  'moat',
  'swimming_pool',
  'fountain',
  'reflecting_pool',
  'wastewater',
]);
/** Ponds by class or finer class, whatever their size (see waterPond). */
const POND_WATER: ReadonlySet<string> = new Set([
  'pond',
  'basin',
  'moat',
  'reflecting_pool',
  'wastewater',
]);
/** Standing water no wider than this, in metres, is a pond whatever the map calls it. */
const POND_SPAN = 500;
/**
 * Metres from bank to bank: water this narrow is still whatever its class, and from this wide it
 * is as exposed as its class makes it.
 */
const CALM_WIDTH = [25, 60] as const;
/** Two waters within this many metres of one height are one surface. */
const CO_LEVEL = 0.1;
/**
 * Still water, one float a vertex: 1 where water carries no swell, no surf and no lapping (a
 * canal, river or dock, or water narrower than CALM_WIDTH bank to bank), 0 where it is as exposed
 * as its class. Geometry without the attribute reads 0: open water, as before. A pond (see
 * waterPond) is still too, too small for the sea's swell, and reads -1 so its color can be its own.
 * Water mapped as a line reads WATER_CALM_LINE: as still as a canal, and lifted with distance.
 */
export const WATER_CALM_ATTRIBUTE = 'waterCalm';
/**
 * The calm of water mapped as a line (a stream, a ditch, a narrow canal), laid on the ground as a
 * ribbon. The shaders clamp stillness to 1, so it is still; past 1 it also marks what the vertex
 * shader lifts with distance (WATERWAY_DISTANCE_LIFT in water-surf.ts).
 */
export const WATER_CALM_LINE = 2;

/**
 * Whether a body's shores face the open sea's surf, not a lake's ripples: water at the sea's
 * level of an open sea class (see OPEN_SEA_WATER), or untyped (an invented world's sea).
 */
export function waterShoreOpenSea(
  body: Pick<WaterShoreBody, 'sea' | 'class' | 'subclass'>,
): boolean {
  if (body.sea !== true || SHELTERED_WATER.has(body.subclass ?? '')) return false;
  return body.class === undefined ? body.subclass === undefined : OPEN_SEA_WATER.has(body.class);
}

/** Whether a body is still by its class or finer class, however wide (see STILL_WATER). */
export function waterStill(body: Pick<WaterShoreBody, 'class' | 'subclass'>): boolean {
  return STILL_WATER.has(body.class ?? '') || STILL_WATER.has(body.subclass ?? '');
}

/**
 * Whether a body is a pond: by its class, or standing water no wider than POND_SPAN. Ponds are
 * neither the river's silt nor the lake's depth: a village tank is dark green beside a brown
 * river. How wide it is comes from the whole body where it was read whole (`span`), else from the
 * tile's piece where the tile holds all of it: the corner of a great lake is small in the tile it
 * crosses into, and without a span water running past the tile is judged by its class alone.
 */
export function waterPond(
  body: Pick<WaterShoreBody, 'polygon' | 'class' | 'subclass' | 'span'>,
  tileSize: number,
): boolean {
  if (POND_WATER.has(body.class ?? '') || POND_WATER.has(body.subclass ?? '')) return true;
  if (body.class === undefined || OPEN_SEA_WATER.has(body.class) || waterStill(body)) return false;
  if (body.span !== undefined) return body.span <= POND_SPAN;
  const [minX, minZ, maxX, maxZ] = polygonBounds(body.polygon);
  if (minX <= 0 || minZ <= 0 || maxX >= 1 || maxZ >= 1) return false;
  return Math.max(maxX - minX, maxZ - minZ) * tileSize <= POND_SPAN;
}

/** How still water this wide from bank to bank is: 1 when narrow, 0 when wide (CALM_WIDTH). */
export function waterCalmByWidth(width: number): number {
  const t = Math.max(0, Math.min(1, (width - CALM_WIDTH[0]) / (CALM_WIDTH[1] - CALM_WIDTH[0])));
  return 1 - t * t * (3 - 2 * t);
}
/** Water past the tile's edge it keeps, so neighbouring tiles' surfaces overlap, not crack. */
const EDGE = 0.25;
/**
 * Wet sand, where the waves have lapped: how far up the dry beach it reaches past the mapped edge,
 * its color, its opacity at the waterline, and its opacity at the top of a dry beach's face
 * (it fades from there to nothing at its upper edge).
 */
const WET_SAND_WIDTH = 6;
// Cooler, compact sand at the waterline. Leave the dry regional palette alone.
const WET_SAND = new THREE.Color('#655b4b');
const WET_ALPHA = 0.72;
const WET_FACE_TOP = 0.39;
/** Tiles with shore cells wider than this are seen from too far for wet sand to show. */
const WET_SAND_MAX_CELL = 40;
/**
 * The bare strip along a natural shore with no beach: waves, ice and floods keep plants off it, and
 * what is left is rock, shingle or silt. How far up the shore it reaches on average (open water,
 * then a river's bank), its color wet at the water and dry above, and its opacity there.
 */
const BARE_SHORE_WIDTH = { open: 7, river: 3.5 } as const;
const BARE_SHORE = { wet: new THREE.Color('#5a564c'), dry: new THREE.Color('#8f897b') } as const;
const BARE_SHORE_ALPHA = 0.88;
/** Meters between the stations its ragged edge is drawn from. */
const BARE_SHORE_STEP = 5;
/** A river narrower than this keeps its banks green to the water. */
const BARE_SHORE_RIVER = 60;
/** Land somebody keeps, or that is wet itself: no bare strip on its shore. */
const KEPT_SHORE: ReadonlySet<string> = new Set([
  'park',
  'garden',
  'grass',
  'golf_course',
  'pitch',
  'cemetery',
  'village_green',
  'recreation_ground',
  'playground',
  'zoo',
  'residential',
  'commercial',
  'retail',
  'civic',
  'industrial',
  'urban_area',
  'pedestrian',
  'pavement',
  'parking',
  'pier',
  'dock',
  'harbour',
  'aerodrome',
  'airport',
  'apron',
  'wetland',
  'marsh',
  'mangrove',
  'glacier',
  'snow',
]);
/** A shore is tested for water on its land side in at most this many pieces (see `shores`). */
const SHORE_WET_PIECES = 16;
/** Cells along a side of the grid a tile's waters are found in for its shores (`shores`). */
const WET_GRID = 32;

/** A water body as the tile draws it: its outline (tile units) and level. */
export interface WaterShoreBody {
  polygon: TerrainSemanticPolygon;
  height: number;
  /**
   * Its height at a point of the tile (metres from its corner), where it falls along its course
   * (`TerrainWaterStage.flow`); `height` is then only the middle's.
   */
  heightAt?: (x: number, z: number) => number;
  /** An authored stage: drawn at its level to its edge, banked down to lower ground. */
  fixedStage?: boolean;
  /** At sea level: exposed to the open sea's surf. */
  sea?: boolean;
  /** The mapped feature's class and finer class (`TerrainWaterFeature`), for its depth. */
  class?: string;
  subclass?: string;
  /** How far the whole body reaches, in meters, where it was read whole (`TerrainWaterStage`). */
  span?: number;
}

/** The height a body's surface is drawn at, at a point of the tile in metres. */
export const waterHeightAt = (
  body: Pick<WaterShoreBody, 'height' | 'heightAt'>,
  x: number,
  z: number,
): number => (body.heightAt === undefined ? body.height : body.heightAt(x, z));

/**
 * Waters whose levels part by less than this, in metres, along an edge they share run on into each
 * other (see `waterJoins`). A river read from the elevation meets a lake, or the level a host set
 * for the next reach of it, up to a metre or two off: a riffle or a low weir. Further apart it is a
 * dam or a lock, whose wall is the ground there.
 */
const JOINED = 2;

/**
 * The edges of a tile's waters across which another lies at about the same height: no shore and no
 * ground between them. By body, ring and edge, the body across, which may stand up to `JOINED`
 * higher or lower (`buildTerrainWaterBanks` closes that step); undefined at a shore. Taken for a
 * shore, such an edge was closed with a bank up to the ground the elevation has under the water: a
 * wall across the river, 40 m tall in the gorge below the Baihetan dam.
 */
export function waterJoins(
  waters: readonly Pick<WaterShoreBody, 'polygon' | 'height' | 'heightAt'>[],
  size: number,
): (body: number, ring: number, edge: number) => number | undefined {
  const levels = [...new Set(waters.map(({ height }) => height))].sort((a, b) => a - b);
  // Flat waters, each at a level of its own or at exactly another's: no step to look for.
  if (
    !waters.some(({ heightAt }) => heightAt !== undefined) &&
    levels.every((level, i) => i === 0 || level - (levels[i - 1] as number) >= JOINED)
  ) {
    const joined = coLevelWaterEdges(waters);
    return (body, ringIndex, edge) => {
      const { polygon, height } = waters[body] as (typeof waters)[number];
      const edges = joined.get(height);
      if (edges === undefined) return undefined;
      const ring = [polygon.outer, ...(polygon.holes ?? [])][ringIndex] as TerrainSemanticPoint[];
      const waterOnLeft = ringSignedArea(ring) > 0 === (ringIndex === 0);
      const a = ring[edge] as TerrainSemanticPoint,
        b = ring[(edge + 1) % ring.length] as TerrainSemanticPoint;
      return edges.has(waterOnLeft ? waterEdgeKey(b, a) : waterEdgeKey(a, b)) ? body : undefined;
    };
  }
  // The bodies with water on the left of each directed edge.
  const sides = new Map<string, number[]>();
  const keys = waters.map(({ polygon }, body) =>
    [polygon.outer, ...(polygon.holes ?? [])].map((ring, ringIndex) => {
      const waterOnLeft = ringSignedArea(ring) > 0 === (ringIndex === 0);
      return ring.map((a, i) => {
        const b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
        const [own, facing] = waterOnLeft
          ? [waterEdgeKey(a, b), waterEdgeKey(b, a)]
          : [waterEdgeKey(b, a), waterEdgeKey(a, b)];
        const known = sides.get(own);
        if (known === undefined) sides.set(own, [body]);
        else known.push(body);
        return facing;
      });
    }),
  );
  return (body, ringIndex, edge) => {
    const across = sides.get(keys[body]?.[ringIndex]?.[edge] ?? '');
    if (across === undefined) return undefined;
    const water = waters[body] as (typeof waters)[number];
    const ring = [water.polygon.outer, ...(water.polygon.holes ?? [])][
      ringIndex
    ] as TerrainSemanticPoint[];
    const a = ring[edge] as TerrainSemanticPoint,
      b = ring[(edge + 1) % ring.length] as TerrainSemanticPoint;
    return across.find((index) => {
      const other = waters[index] as (typeof waters)[number];
      return [a, b].every(
        ([u, v]) =>
          Math.abs(
            waterHeightAt(water, u * size, v * size) - waterHeightAt(other, u * size, v * size),
          ) < JOINED,
      );
    });
  };
}

export const waterEdgeKey = (a: readonly [number, number], b: readonly [number, number]): string =>
  `${a[0]},${a[1]}|${b[0]},${b[1]}`;

/** Interior joins between co-level map polygons, such as a canal meeting a river. */
export function coLevelWaterEdges(
  waters: readonly Pick<WaterShoreBody, 'polygon' | 'height'>[],
): Map<number, Set<string>> {
  const counts = new Map<number, number>();
  for (const { height } of waters) counts.set(height, (counts.get(height) ?? 0) + 1);
  const levels = new Map<number, Set<string>>();
  for (const { polygon, height } of waters) {
    if ((counts.get(height) ?? 0) < 2) continue;
    let edges = levels.get(height);
    if (!edges) {
      edges = new Set();
      levels.set(height, edges);
    }
    for (const [ringIndex, ring] of [polygon.outer, ...(polygon.holes ?? [])].entries()) {
      const waterOnLeft = ringSignedArea(ring) > 0 === (ringIndex === 0);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i] as TerrainSemanticPoint;
        const b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
        edges.add(waterOnLeft ? waterEdgeKey(a, b) : waterEdgeKey(b, a));
      }
    }
  }
  return levels;
}

/**
 * Per ring vertex, the miter of its two edges' unit normals into the water (x, z pairs), scaled
 * so an offset along it keeps that distance from both edges (at most 1.4 times as far at a sharp
 * corner, where a beach face foot would otherwise spike out).
 */
export function ringMiters(
  ring: readonly (readonly [number, number])[],
  waterOnLeft: boolean,
): number[] {
  const n = ring.length;
  const normals: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = ring[i] as readonly [number, number],
      b = ring[(i + 1) % n] as readonly [number, number];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz) || 1;
    const side = waterOnLeft ? 1 : -1;
    normals.push((side * -dz) / length, (side * dx) / length);
  }
  const miters: number[] = [];
  for (let i = 0; i < n; i++) {
    const before = (i + n - 1) % n;
    const ex = normals[i * 2] as number,
      ez = normals[i * 2 + 1] as number;
    const mx = (normals[before * 2] as number) + ex,
      mz = (normals[before * 2 + 1] as number) + ez;
    const length = Math.hypot(mx, mz);
    if (length < 1e-6) {
      miters.push(ex, ez);
      continue;
    }
    const scale = 1 / Math.max(0.7, (mx * ex + mz * ez) / length) / length;
    miters.push(mx * scale, mz * scale);
  }
  return miters;
}

/**
 * How far a dry beach's face runs into the water from the mapped edge, for ground (with its
 * offset) `rise` metres above the water. Narrow water keeps short faces: a creek's sand bars
 * would otherwise meet in midstream.
 */
export function waterBeachRun(rise: number, sea: boolean): number {
  return rise <= 0 ? 0 : Math.min(sea ? 14 : 4, rise * BEACH_RUN);
}

/** One mapped shoreline edge: tile metres, the unit normal into the water, and its shore. */
interface ShoreSegment {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  length2: number;
  nx: number;
  nz: number;
  /** The miters (see ringMiters) at its two ends, blended between them along the edge. */
  mx0: number;
  mz0: number;
  mx1: number;
  mz1: number;
  body: number;
  beach: boolean;
  surf: number;
  /** Open to waves or floods, with land nobody keeps behind it (see `bareShore`). */
  bare: boolean;
}

/**
 * The tile's shorelines and the grid water is laid on near them. Edges that are not shores are
 * left out: where the tile (or the buffer decoded tiles carry past it) clipped a polygon, and
 * joins between two waters at the same level.
 */
export class WaterShore {
  readonly size: number;
  /** The tile's corner in world X/Z: a shore's raggedness is the same in both tiles it crosses. */
  private readonly origin: readonly [number, number];
  /** Rendered ground plus the land cover's lift, at tile metres. */
  readonly ground: (x: number, z: number) => number;
  private readonly segments: ShoreSegment[] = [];
  /** Segment per body, ring and edge; -1 where the edge is not a shore. */
  private readonly edges: number[][][];
  private readonly cells: number;
  private readonly cell: number;
  private readonly stride: number;
  /** Segments that can be nearest to a point in each cell (cells -1..cells on both axes). */
  private readonly lists: (number[] | undefined)[];
  /** Cells within the shore band of some shore. */
  private readonly near: Uint8Array;
  /** Per body: -1 a pond (see waterPond), 1 still by its class (see waterStill), else 0. */
  private readonly still: readonly number[];
  /** Per body still by its class: the open waters it may lie in (see `calmAt`). */
  private readonly openAround: readonly (readonly number[])[];
  /** Each water's point test, made when it is first asked (see `inBody`). */
  private readonly tests: ((point: [number, number]) => boolean)[] = [];
  private readonly hit = { d: 0, segment: -1, t: 0, x: 0, z: 0 };
  /** The reefs under the tile's sea, where it has any (see water-reef.ts). */
  readonly reefs?: WaterReefs;

  constructor(
    readonly bodies: readonly WaterShoreBody[],
    context: TerrainPyramidTileLayerContext,
    groundOffset: number,
    landcover: readonly TerrainLandcoverFeature[] = [],
    /** The share of the ground built at a point of the tile, where the host knows it. */
    built: (u: number, v: number) => number = () => 0,
    reefs: readonly TerrainSemanticPolygon[] = [],
  ) {
    const size = context.tileSize;
    this.size = size;
    this.origin = context.origin;
    const [ox, oz] = context.origin;
    const sample = renderedGroundSampler(
      context.heightfield,
      context.origin,
      size,
      context.surfaceResolution,
    );
    this.ground = (x, z) => sample(ox + x, oz + z) + groundOffset;
    // About the rendered ground's own spacing, no finer than 12 m: the taper and foam band need
    // a few vertices across them, not one per ground cell.
    let cells = Math.max(1, (context.surfaceResolution ?? context.heightfield.cols) - 1);
    while (cells > 8 && cells % 2 === 0 && size / cells < 12) cells /= 2;
    // A distant tile's cells are wider than the shore band already: half as many still show
    // the taper and foam, and lay half the triangles along each shore (z13: 20k to about 10k).
    while (cells > 32 && cells % 2 === 0 && size / cells > SHORE_BAND) cells /= 2;
    // Never so few that a small pool has no vertex off its shore (a coarse or tiny heightfield).
    cells = Math.max(cells, Math.min(16, Math.ceil(size / 24)));
    this.cells = cells;
    this.cell = size / cells;
    if (reefs.length > 0) this.reefs = new WaterReefs(reefs, size, cells);
    this.stride = cells + 2;
    this.lists = new Array(this.stride * this.stride);
    this.near = new Uint8Array(this.stride * this.stride);
    this.still = bodies.map((body) => (waterPond(body, size) ? -1 : waterStill(body) ? 1 : 0));
    const boxes = bodies.map(({ polygon }) => polygonBounds(polygon));
    this.openAround = bodies.map((_, body) => {
      if (this.still[body] !== 1) return [];
      const a = boxes[body] as readonly number[];
      return boxes.flatMap((b, other) =>
        this.still[other] === 0 &&
        (a[0] as number) < b[2] &&
        (a[2] as number) > b[0] &&
        (a[1] as number) < b[3] &&
        (a[3] as number) > b[1]
          ? [other]
          : [],
      );
    });
    const stillIn: number[][] = bodies.map(() => []);
    for (const [body, open] of this.openAround.entries())
      for (const other of open) (stillIn[other] as number[]).push(body);
    // Whether open water and a channel mapped through it are both wet beyond this edge of one of
    // them: a dredged canal's side in the middle of a lagoon, or the lagoon's shore across the
    // canal's mouth. Neither is a shore.
    const wetBeyond = (body: number, a: Point, b: Point, nx: number, nz: number): boolean =>
      [...(this.openAround[body] as readonly number[]), ...(stillIn[body] as number[])].some(
        (other) =>
          Math.abs(
            waterHeightAt(bodies[other] as WaterShoreBody, a[0] * size, a[1] * size) -
              waterHeightAt(bodies[body] as WaterShoreBody, a[0] * size, a[1] * size),
          ) < CO_LEVEL &&
          [0.1, 0.5, 0.9].every((t) =>
            this.inBody(
              other,
              a[0] + (b[0] - a[0]) * t - nx / size,
              a[1] + (b[1] - a[1]) * t - nz / size,
            ),
          ),
      );
    const beaches = landcover
      .filter((feature) => WATER_BEACH_CLASSES.has(feature.class))
      .flatMap((feature) =>
        feature.polygons.map((polygon) => ({ polygon, bounds: polygonBounds(polygon) })),
      );
    const onBeach = (u: number, v: number): boolean =>
      beaches.some(
        ({ polygon, bounds }) =>
          u >= bounds[0] &&
          u <= bounds[2] &&
          v >= bounds[1] &&
          v <= bounds[3] &&
          pointInPolygon([u, v], polygon),
      );
    const kept = landcover
      .filter((feature) => KEPT_SHORE.has(feature.class))
      .flatMap((feature) =>
        feature.polygons.map((polygon) => ({ polygon, bounds: polygonBounds(polygon) })),
      );
    const isKept = (u: number, v: number): boolean =>
      built(u, v) > 0.12 ||
      kept.some(
        ({ polygon, bounds }) =>
          u >= bounds[0] &&
          u <= bounds[2] &&
          v >= bounds[1] &&
          v <= bounds[3] &&
          pointInPolygon([u, v], polygon),
      );
    // Ponds, canals, docks and pools have made edges.
    const wild = bodies.map(
      (body, i) =>
        this.still[i] === 0 ||
        ((body.class === 'river' || body.subclass === 'river') && this.still[i] === 1),
    );
    const joined = waterJoins(bodies, size);
    const outside = (value: number): boolean => value <= 1e-7 || value >= 1 - 1e-7;
    this.edges = bodies.map((water, body) => {
      const { polygon } = water;
      // An open sea's shores break; every other water's lap (beaches a little more).
      const surf = waterShoreOpenSea(water)
        ? [WATER_SHORE_SURF.sea, WATER_SHORE_SURF.seaBeach]
        : [WATER_SHORE_SURF.shore, WATER_SHORE_SURF.beach];
      return [polygon.outer, ...(polygon.holes ?? [])].map((ring, ringIndex) => {
        const waterOnLeft = ringSignedArea(ring) > 0 === (ringIndex === 0);
        const miters = ringMiters(ring, waterOnLeft);
        return ring.map((a, i) => {
          const b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
          // The tile's (or its buffer's) clip, which the neighbour's water continues.
          if (
            (Math.abs(a[0] - b[0]) < 1e-9 && outside(a[0])) ||
            (Math.abs(a[1] - b[1]) < 1e-9 && outside(a[1]))
          )
            return -1;
          // Wet on both sides at this level (see waterJoins).
          if (joined(body, ringIndex, i) !== undefined) return -1;
          const dx = (b[0] - a[0]) * size,
            dz = (b[1] - a[1]) * size;
          const length2 = dx * dx + dz * dz;
          if (length2 < 1e-8) return -1;
          const length = Math.sqrt(length2);
          // Into the water: the edge's left, (-dz, dx), where the water lies on its left.
          const side = waterOnLeft ? 1 : -1;
          const nx = (side * -dz) / length,
            nz = (side * dx) / length;
          if (wetBeyond(body, a, b, nx, nz)) return -1;
          // Sand on the dry side, a few metres up the shore or further, makes it a beach.
          const mu = (a[0] + b[0]) / 2,
            mv = (a[1] + b[1]) / 2;
          const beach = [2.5, 8].some((metres) =>
            onBeach(mu - (nx * metres) / size, mv - (nz * metres) / size),
          );
          const j = (i + 1) % ring.length;
          this.segments.push({
            ax: a[0] * size,
            az: a[1] * size,
            dx,
            dz,
            length2,
            nx,
            nz,
            mx0: miters[i * 2] as number,
            mz0: miters[i * 2 + 1] as number,
            mx1: miters[j * 2] as number,
            mz1: miters[j * 2 + 1] as number,
            body,
            beach,
            surf: surf[beach ? 1 : 0] as number,
            bare:
              !beach && wild[body] === true && !isKept(mu - (nx * 6) / size, mv - (nz * 6) / size),
          });
          return this.segments.length - 1;
        });
      });
    });
    this.index();
  }

  /** Register segments with the cells they can be nearest in, and mark the shore band. */
  private index(): void {
    const reach = SHORE_BAND + 1.5 * this.cell;
    const clampCell = (value: number): number =>
      Math.max(-1, Math.min(this.cells, Math.floor(value / this.cell)));
    for (const [index, s] of this.segments.entries()) {
      const minX = Math.min(s.ax, s.ax + s.dx),
        maxX = Math.max(s.ax, s.ax + s.dx),
        minZ = Math.min(s.az, s.az + s.dz),
        maxZ = Math.max(s.az, s.az + s.dz);
      for (let iz = clampCell(minZ - reach); iz <= clampCell(maxZ + reach); iz++)
        for (let ix = clampCell(minX - reach); ix <= clampCell(maxX + reach); ix++) {
          const key = (iz + 1) * this.stride + ix + 1;
          let list = this.lists[key];
          if (!list) {
            list = [];
            this.lists[key] = list;
          }
          list.push(index);
        }
      for (let iz = clampCell(minZ - SHORE_BAND); iz <= clampCell(maxZ + SHORE_BAND); iz++)
        for (let ix = clampCell(minX - SHORE_BAND); ix <= clampCell(maxX + SHORE_BAND); ix++)
          this.near[(iz + 1) * this.stride + ix + 1] = 1;
    }
  }

  /** The shore segment of a body's ring edge, or undefined where that edge is no shore. */
  shoreEdge(
    body: number,
    ring: number,
    edge: number,
  ): { beach: boolean; nx: number; nz: number } | undefined {
    const index = this.edges[body]?.[ring]?.[edge] ?? -1;
    return index < 0 ? undefined : this.segments[index];
  }

  /** Whether any cell holds a shore: water with none is a flat polygon as before. */
  get hasShores(): boolean {
    return this.segments.length > 0;
  }

  isNear(ix: number, iz: number): boolean {
    if (ix < -1 || iz < -1 || ix > this.cells || iz > this.cells) return false;
    return this.near[(iz + 1) * this.stride + ix + 1] === 1;
  }

  get cellSize(): number {
    return this.cell;
  }

  /** The reefs under a body's surface: the sea's, or none. */
  reefsUnder(body: number): WaterReefs | undefined {
    return this.bodies[body]?.sea === true ? this.reefs : undefined;
  }

  /**
   * The tile's shores as a compact record a walker's depth is read from (see water-depth.ts), kept
   * with the water mesh once this and the decoded polygons are gone. Each shore carries how far a
   * dry beach's face runs into the water at its two ends, and is marked wet where the land side of
   * it lies inside another of the tile's waters (overlapping map polygons: a river's mouth drawn
   * over the sea), which is no shore to wade out from.
   */
  shores(): TerrainWaterShores {
    const size = this.size;
    const bounds = this.bodies.map(({ polygon }) => polygonBounds(polygon));
    const segments: number[] = [];
    const faces: number[] = [];
    const body: number[] = [];
    const flags: number[] = [];
    // The waters whose bounds reach each cell of a grid over the tile, in order: a shore's point
    // asks only those of its cell. Asked of every water, a tile of canals (hundreds of them, each
    // shore tested at up to sixteen points) held a frame for up to 18 ms.
    const grid = WET_GRID;
    const cellOf = (value: number): number =>
      Math.max(0, Math.min(grid - 1, Math.floor(value * grid)));
    const waters: number[][] = Array.from({ length: grid * grid }, () => []);
    for (let other = 0; other < this.bodies.length; other++) {
      const box = bounds[other] as readonly number[];
      for (let j = cellOf(box[1] as number); j <= cellOf(box[3] as number); j++)
        for (let i = cellOf(box[0] as number); i <= cellOf(box[2] as number); i++)
          (waters[j * grid + i] as number[]).push(other);
    }
    // Whether the land side of a shore's point at t lies in another of the tile's waters.
    const wetAt = (s: ShoreSegment, t: number): boolean => {
      // A metre onto the land side.
      const u = (s.ax + s.dx * t - s.nx) / size,
        v = (s.az + s.dz * t - s.nz) / size;
      // In no water's bounds, as every comparison with it fails.
      if (Number.isNaN(u) || Number.isNaN(v)) return false;
      for (const other of waters[cellOf(v) * grid + cellOf(u)] as number[]) {
        const box = bounds[other] as readonly number[];
        if (
          other !== s.body &&
          u >= (box[0] as number) &&
          u <= (box[2] as number) &&
          v >= (box[1] as number) &&
          v <= (box[3] as number) &&
          this.inBody(other, u, v)
        )
          return true;
      }
      return false;
    };
    for (const s of this.segments) {
      const owner = this.bodies[s.body] as WaterShoreBody;
      const sea = owner.sea === true;
      const faceAt = (x: number, z: number): number =>
        s.beach ? waterBeachRun(this.ground(x, z) - waterHeightAt(owner, x, z), sea) : 0;
      const face0 = faceAt(s.ax, s.az);
      const face1 = faceAt(s.ax + s.dx, s.az + s.dz);
      const emit = (t0: number, t1: number, wet: boolean): void => {
        segments.push(s.ax + s.dx * t0, s.az + s.dz * t0, s.dx * (t1 - t0), s.dz * (t1 - t0));
        faces.push(face0 + (face1 - face0) * t0, face0 + (face1 - face0) * t1);
        body.push(s.body);
        flags.push((s.beach ? TERRAIN_WATER_SHORE_BEACH : 0) | (wet ? TERRAIN_WATER_SHORE_WET : 0));
      };
      if (this.bodies.length < 2) {
        emit(0, 1, false);
        continue;
      }
      // Tested along its length, a coarse tile's long edge can run from a bank into the sea.
      const pieces = Math.max(1, Math.min(SHORE_WET_PIECES, Math.ceil(Math.sqrt(s.length2) / 24)));
      let start = 0;
      let wet = wetAt(s, 0.5 / pieces);
      for (let k = 1; k < pieces; k++) {
        const next = wetAt(s, (k + 0.5) / pieces);
        if (next === wet) continue;
        emit(start, k / pieces, wet);
        start = k / pieces;
        wet = next;
      }
      emit(start, 1, wet);
    }
    return {
      size,
      segments: new Float32Array(segments),
      faces: new Float32Array(faces),
      body: new Uint16Array(body),
      flags: new Uint8Array(flags),
      bodies: this.bodies.map((water, index) => {
        const box = bounds[index] as readonly number[];
        return {
          ...(water.class !== undefined ? { class: water.class } : {}),
          ...(water.subclass !== undefined ? { subclass: water.subclass } : {}),
          sea: water.sea === true,
          bounds: [
            (box[0] as number) * size,
            (box[1] as number) * size,
            (box[2] as number) * size,
            (box[3] as number) * size,
          ],
        };
      }),
    };
  }

  /** The segments that can be nearest to (x, z): every shore within the band's reach of it. */
  private listAt(x: number, z: number): number[] | undefined {
    const ix = Math.max(-1, Math.min(this.cells, Math.floor(x / this.cell)));
    const iz = Math.max(-1, Math.min(this.cells, Math.floor(z / this.cell)));
    return this.lists[(iz + 1) * this.stride + ix + 1];
  }

  /**
   * How far from (x, z) the nearest shore across the water lies: ahead along `away` (the unit
   * direction away from the nearest shore, segment `from`), facing back. Infinity when none is
   * within the band's reach, which is wider than CALM_WIDTH reads.
   */
  private across(x: number, z: number, from: number, ax: number, az: number): number {
    let best = Number.POSITIVE_INFINITY;
    for (const index of this.listAt(x, z) ?? []) {
      if (index === from) continue;
      const s = this.segments[index] as ShoreSegment;
      // A bank facing this one: its water side turns back toward the point.
      if (s.nx * ax + s.nz * az >= 0) continue;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.length2));
      const px = s.ax + s.dx * t - x,
        pz = s.az + s.dz * t - z;
      const d = Math.hypot(px, pz);
      // Within 60 degrees of straight across: not the same bank running on past a bend.
      if (d < best && px * ax + pz * az > 0.5 * d) best = d;
    }
    return best;
  }

  /** The nearest shore point within the band's reach of (x, z), or undefined. */
  private nearest(x: number, z: number): typeof this.hit | undefined {
    const list = this.listAt(x, z);
    if (!list) return undefined;
    let best = Number.POSITIVE_INFINITY;
    for (const index of list) {
      const s = this.segments[index] as ShoreSegment;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.length2));
      const px = s.ax + s.dx * t,
        pz = s.az + s.dz * t;
      const d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (d2 >= best) continue;
      best = d2;
      this.hit.segment = index;
      this.hit.t = t;
      this.hit.x = px;
      this.hit.z = pz;
    }
    if (best === Number.POSITIVE_INFINITY) return undefined;
    this.hit.d = Math.sqrt(best);
    return this.hit;
  }

  /**
   * Wet sand along the tile's beaches: a band that darkens the sand from the waterline (down a
   * dry beach's face, see buildTerrainWaterBanks, to where it meets the water) a few metres up
   * the beach, fading out there. RGBA vertex colors for a transparent overlay `lift` metres above
   * the ground and land cover.
   */
  wetSand(lift = 0.06): THREE.BufferGeometry | undefined {
    // A band a few metres wide is lost on tiles seen from this far.
    if (this.cell > WET_SAND_MAX_CELL) return undefined;
    const positions: number[] = [];
    const colors: number[] = [];
    const size = this.size;
    const step = Math.min(8, this.cell / 2);
    const span = new Float64Array(2);
    let previous: number[] | undefined;
    let previousInset = 0;
    const vertex = (point: readonly number[], alpha: number): void => {
      positions.push(point[0] as number, point[1] as number, point[2] as number);
      colors.push(WET_SAND.r, WET_SAND.g, WET_SAND.b, alpha);
    };
    // a, b along the lower edge and c, d along the upper, with each corner's opacity.
    const quad = (
      a: number[],
      b: number[],
      c: number[],
      d: number[],
      alpha: readonly [number, number, number, number],
    ): void => {
      vertex(a, alpha[0]);
      vertex(b, alpha[1]);
      vertex(c, alpha[2]);
      vertex(c, alpha[2]);
      vertex(b, alpha[1]);
      vertex(d, alpha[3]);
    };
    for (const s of this.segments) {
      if (!s.beach) continue;
      const owner = this.bodies[s.body] as WaterShoreBody;
      span[0] = 0;
      span[1] = 1;
      if (!clipSpan(s, size, span)) continue;
      const t0 = span[0] as number,
        t1 = span[1] as number;
      const steps = Math.max(1, Math.ceil((Math.sqrt(s.length2) * (t1 - t0)) / step));
      previous = undefined;
      previousInset = 0;
      for (let k = 0; k <= steps; k++) {
        const t = t0 + ((t1 - t0) * k) / steps;
        const px = s.ax + s.dx * t,
          pz = s.az + s.dz * t;
        const ground = this.ground(px, pz);
        const height = waterHeightAt(owner, px, pz);
        const rise = ground - height;
        // Where a dry beach's face meets the water (it runs down to just under it).
        const inset =
          rise > 0 ? (waterBeachRun(rise, owner.sea === true) * rise) / (rise + 0.05) : 0;
        // Along the corners' miters, as the beach faces run, so neighbouring edges' bands meet.
        const mx = s.mx0 + (s.mx1 - s.mx0) * t,
          mz = s.mz0 + (s.mz1 - s.mz0) * t;
        const tx = px - mx * WET_SAND_WIDTH,
          tz = pz - mz * WET_SAND_WIDTH;
        const section = [
          px + mx * inset,
          (rise > 0 ? height : ground) + lift,
          pz + mz * inset,
          px,
          ground + lift,
          pz,
          tx,
          this.ground(tx, tz) + lift,
          tz,
        ];
        if (previous) {
          const at = (cut: number[], i: number): number[] => cut.slice(i * 3, i * 3 + 3);
          // Down a dry beach's face it is wettest at the water; on low sand, at the mapped edge.
          const wetAt = (faceRun: number): number => (faceRun > 0 ? WET_FACE_TOP : WET_ALPHA);
          const edge = [wetAt(previousInset), wetAt(inset)] as const;
          if (inset > 0 || previousInset > 0)
            quad(at(previous, 0), at(section, 0), at(previous, 1), at(section, 1), [
              WET_ALPHA,
              WET_ALPHA,
              edge[0],
              edge[1],
            ]);
          quad(at(previous, 1), at(section, 1), at(previous, 2), at(section, 2), [
            edge[0],
            edge[1],
            0,
            0,
          ]);
        }
        previous = section;
        previousInset = inset;
      }
    }
    if (positions.length === 0) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    geometry.computeVertexNormals();
    return geometry;
  }

  /**
   * The bare strip along the tile's natural shores that are not beaches: rock and shingle on the
   * sea and lakes, silt on a wide river's bank, wet at the water and ragged where plants take
   * over. RGBA vertex colors for a transparent overlay, as `wetSand`. Its raggedness is the
   * world's, so two tiles' strips meet. Where `wooded` says a river's shore is a wood's there is
   * none: the trees stand to the water and hang over it.
   */
  bareShore(
    lift = 0.05,
    wooded?: (x: number, z: number) => boolean,
  ): THREE.BufferGeometry | undefined {
    if (this.cell > WET_SAND_MAX_CELL) return undefined;
    const positions: number[] = [];
    const colors: number[] = [];
    const span = new Float64Array(2);
    const [ox, oz] = this.origin;
    // Two waves of noise: coves and points some 40 m long, and the boulders on them.
    const rough = (x: number, z: number): number =>
      0.65 * shoreNoise((ox + x) / 21, (oz + z) / 21) +
      0.35 * shoreNoise((ox + x) / 6, (oz + z) / 6);
    const vertex = (at: readonly number[]): void => {
      positions.push(at[0] as number, at[1] as number, at[2] as number);
      colors.push(at[3] as number, at[4] as number, at[5] as number, at[6] as number);
    };
    for (const [index, s] of this.segments.entries()) {
      if (!s.bare) continue;
      const river = this.still[s.body] === 1;
      span[0] = 0;
      span[1] = 1;
      if (!clipSpan(s, this.size, span)) continue;
      const [t0, t1] = [span[0] as number, span[1] as number];
      const length = Math.sqrt(s.length2) * (t1 - t0);
      if (river) {
        const [mx, mz] = [s.ax + s.dx / 2, s.az + s.dz / 2];
        if (this.across(mx, mz, index, s.nx, s.nz) < BARE_SHORE_RIVER) continue;
      }
      const steps = Math.max(1, Math.ceil(length / BARE_SHORE_STEP));
      let previous: number[][] | undefined;
      for (let k = 0; k <= steps; k++) {
        const t = t0 + ((t1 - t0) * k) / steps;
        const px = s.ax + s.dx * t,
          pz = s.az + s.dz * t;
        if (river && wooded?.(px, pz) === true) {
          previous = undefined;
          continue;
        }
        const mx = s.mx0 + (s.mx1 - s.mx0) * t,
          mz = s.mz0 + (s.mz1 - s.mz0) * t;
        const n = rough(px, pz);
        const width = (river ? BARE_SHORE_WIDTH.river : BARE_SHORE_WIDTH.open) * (0.25 + 1.5 * n);
        const tone = 0.8 + 0.4 * shoreNoise((ox + px) / 4 + 31, (oz + pz) / 4);
        const section = [0, 0.3, 0.7, 1].map((share) => {
          const x = px - mx * width * share,
            z = pz - mz * width * share;
          const dry = Math.min(1, share / 0.3);
          const channel = (key: 'r' | 'g' | 'b'): number =>
            (BARE_SHORE.wet[key] + (BARE_SHORE.dry[key] - BARE_SHORE.wet[key]) * dry) * tone;
          return [
            x,
            this.ground(x, z) + lift,
            z,
            channel('r'),
            channel('g'),
            channel('b'),
            share === 1 ? 0 : BARE_SHORE_ALPHA,
          ];
        });
        if (previous)
          for (let i = 0; i + 1 < section.length; i++) {
            const [a, b] = [previous[i] as number[], section[i] as number[]];
            const [c, d] = [previous[i + 1] as number[], section[i + 1] as number[]];
            for (const corner of [a, b, c, c, b, d]) vertex(corner);
          }
        previous = section;
      }
    }
    if (positions.length === 0) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    geometry.computeVertexNormals();
    return geometry;
  }

  /**
   * Whether a body holds a point of the tile, 0–1. Its test is made when it is first asked: a
   * canal network is one polygon of thousands of points (polygonPointTest).
   */
  private inBody(body: number, u: number, v: number): boolean {
    let test = this.tests[body];
    if (test === undefined) {
      test = polygonPointTest((this.bodies[body] as WaterShoreBody).polygon);
      this.tests[body] = test;
    }
    return test([u, v]);
  }

  /**
   * The calm attribute of body `body` at tile metres (x, z) where no shore is in reach: by its
   * class and size alone, but a channel is as open as the water it is mapped through. Venice's
   * dredged canals are drawn over its lagoon: still, they lay as gray strips on green water,
   * their edges flickering where the two surfaces are one height.
   */
  calmAt(body: number, x: number, z: number): number {
    const still = this.still[body] ?? 0;
    if (still !== 1) return still;
    const [u, v] = [x / this.size, z / this.size];
    return (this.openAround[body] as readonly number[]).some((other) => this.inBody(other, u, v))
      ? 0
      : 1;
  }

  /** Whether a body's open water needs a vertex to each cell: `calmAt` or its height may differ. */
  varies(body: number): boolean {
    return (this.openAround[body]?.length ?? 0) > 0 || this.bodies[body]?.heightAt !== undefined;
  }

  /** The height of a body's open water at a point of the tile in metres. */
  heightAt(body: number, x: number, z: number): number {
    return waterHeightAt(this.bodies[body] as WaterShoreBody, x, z);
  }

  /**
   * The surface height, shore attribute and calm of a vertex of body `body` at tile metres (x, z),
   * written to `out` as [y, closeness, surf, away X, away Z, calm].
   */
  vertex(x: number, z: number, body: number, out: number[]): void {
    const water = this.bodies[body] as WaterShoreBody;
    const height = waterHeightAt(water, x, z);
    out[0] = height;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = this.calmAt(body, x, z);
    const hit = this.nearest(x, z);
    if (!hit) return;
    const s = this.segments[hit.segment] as ShoreSegment;
    const ground = this.ground(hit.x, hit.z);
    // Water lowered to meet ground lower than it, back to its level over the taper.
    const drop = water.fixedStage
      ? 0
      : Math.max(0, Math.min(WATER_SHORE_MAX_DROP, waterHeightAt(water, hit.x, hit.z) - ground));
    if (drop > 0) {
      const run = Math.max(TAPER_MIN, Math.min(TAPER_MAX, drop * TAPER_RUN));
      out[0] = height - drop * Math.max(0, 1 - hit.d / run);
    }
    // A dry beach's face runs into the water: its waterline is that far out from the edge.
    const owner = this.bodies[s.body] as WaterShoreBody;
    const face = s.beach
      ? waterBeachRun(ground - waterHeightAt(owner, hit.x, hit.z), owner.sea === true)
      : 0;
    const d = Math.max(0, hit.d - face);
    out[1] = 1 - Math.min(d, WATER_SHORE_RANGE) / WATER_SHORE_RANGE;
    out[2] = s.surf;
    if (hit.d > 1e-4) {
      out[3] = (x - hit.x) / hit.d;
      out[4] = (z - hit.z) / hit.d;
    } else {
      out[3] = s.nx;
      out[4] = s.nz;
    }
    // Still by the class of the shore's water, as the surf is, so two co-level waters agree on a
    // vertex they share; and still where the far bank is near, whatever the class.
    const still = this.calmAt(s.body, x, z);
    out[5] =
      still !== 0
        ? still
        : waterCalmByWidth(
            hit.d + this.across(x, z, hit.segment, out[3] as number, out[4] as number),
          );
  }
}

/**
 * Liang–Barsky: narrow `span` (from [0, 1]) to the part of a segment over the tile square
 * [0, size]². False when it misses the tile.
 */
function clipSpan(
  s: { ax: number; az: number; dx: number; dz: number },
  size: number,
  span: Float64Array,
): boolean {
  const side = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) span[0] = Math.max(span[0] as number, r);
    else span[1] = Math.min(span[1] as number, r);
    return true;
  };
  return (
    side(-s.dx, s.ax) &&
    side(s.dx, size - s.ax) &&
    side(-s.dz, s.az) &&
    side(s.dz, size - s.az) &&
    (span[1] as number) > (span[0] as number)
  );
}

/** Smooth noise in [0, 1] over a unit lattice. */
function shoreNoise(x: number, z: number): number {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [fx, fz] = [x - i, z - j];
  const [sx, sz] = [fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)];
  const at = (a: number, b: number): number => {
    let h = Math.imul(a, 0x27d4eb2d) ^ Math.imul(b, 0x165667b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
  return (
    (at(i, j) * (1 - sx) + at(i + 1, j) * sx) * (1 - sz) +
    (at(i, j + 1) * (1 - sx) + at(i + 1, j + 1) * sx) * sz
  );
}

type Point = readonly [number, number];

/**
 * The part of a polygon where `distance` is not negative. Cut from each edge's lower endpoint
 * whichever way the polygon walks it, so a neighbour sharing the edge gets the identical point.
 */
function clip(points: readonly Point[], distance: (point: Point) => number): Point[] {
  const result: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i] as Point;
    const b = points[(i + 1) % points.length] as Point;
    const da = distance(a),
      db = distance(b);
    if (da >= 0) result.push(a);
    if (da >= 0 !== db >= 0) {
      const forward = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]);
      const p = forward ? a : b,
        q = forward ? b : a;
      const t = forward ? da / (da - db) : db / (db - da);
      result.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return result;
}

/**
 * Water surfaces laid on the shore grid: whole runs of open-water cells as one polygon a row, each
 * cell in the shore band on its own with every vertex placed by `WaterShore.vertex`. Pieces are
 * convex (see convexTrianglePieces), in tile metres.
 */
export class WaterShoreSurfaceBuilder {
  private positions = new Float32Array(3 * 1024);
  private shore = new Float32Array(4 * 1024);
  private calm = new Float32Array(1024);
  /** Written only over a tile with reefs. */
  private reef: Float32Array | undefined;
  private count = 0;
  /** The lowest surface each body reaches. */
  readonly lowest: number[];
  /** And each piece added, in order: a river falls meters from one end of a tile to the other. */
  readonly lowestOfPiece: number[] = [];
  private readonly scratch: number[] = [0, 0, 0, 0, 0, 0, 0];

  constructor(private readonly water: WaterShore) {
    this.lowest = water.bodies.map(({ height }) => height);
    if (water.reefs !== undefined) this.reef = new Float32Array(1024);
  }

  /** Add one convex piece of body `body`'s polygon. */
  addPiece(points: readonly Point[], body: number): void {
    this.lowestOfPiece.push(
      points.reduce((low, [x, z]) => Math.min(low, this.water.heightAt(body, x, z)), Infinity),
    );
    const { size, cellSize: c } = this.water;
    let polygon = clip(points, (p) => p[0] + EDGE);
    polygon = clip(polygon, (p) => size + EDGE - p[0]);
    polygon = clip(polygon, (p) => p[1] + EDGE);
    polygon = clip(polygon, (p) => size + EDGE - p[1]);
    if (polygon.length < 3) return;
    let minZ = Number.POSITIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (const p of polygon) {
      minZ = Math.min(minZ, p[1]);
      maxZ = Math.max(maxZ, p[1]);
    }
    for (let iz = Math.floor(minZ / c); iz <= Math.floor(maxZ / c); iz++) {
      const row = clip(
        clip(polygon, (p) => p[1] - iz * c),
        (p) => (iz + 1) * c - p[1],
      );
      if (row.length < 3) continue;
      let minX = Number.POSITIVE_INFINITY,
        maxX = Number.NEGATIVE_INFINITY;
      for (const p of row) {
        minX = Math.min(minX, p[0]);
        maxX = Math.max(maxX, p[0]);
      }
      const first = Math.floor(minX / c),
        last = Math.floor(maxX / c);
      const reefs = this.water.reefsUnder(body);
      const varies = this.water.varies(body);
      const plain = (ix: number): boolean =>
        !varies && !this.water.isNear(ix, iz) && reefs?.isNear(ix, iz) !== true;
      for (let ix = first; ix <= last; ) {
        if (this.water.isNear(ix, iz)) {
          this.emit(
            clip(
              clip(row, (p) => p[0] - ix * c),
              (p) => (ix + 1) * c - p[0],
            ),
            body,
            true,
          );
          ix++;
          continue;
        }
        let end = ix;
        while (plain(ix) && end < last && plain(end + 1)) end++;
        const span =
          ix === first && end === last
            ? row
            : clip(
                clip(row, (p) => p[0] - ix * c),
                (p) => (end + 1) * c - p[0],
              );
        this.emit(span, body, false);
        ix = end + 1;
      }
    }
  }

  private emit(polygon: readonly Point[], body: number, near: boolean): void {
    const n = polygon.length;
    if (n < 3) return;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = polygon[i] as Point,
        b = polygon[(i + 1) % n] as Point;
      area += a[0] * b[1] - b[0] * a[1];
    }
    if (Math.abs(area) < 1e-9) return;
    const reefs = this.water.reefsUnder(body);
    const values: number[][] = polygon.map(([x, z]) => {
      const out = this.scratch.slice();
      if (reefs !== undefined) out[6] = reefs.at(x, z);
      if (near) this.water.vertex(x, z, body, out);
      else {
        out[0] = this.water.heightAt(body, x, z);
        out[5] = this.water.calmAt(body, x, z);
      }
      if ((out[0] as number) < (this.lowest[body] as number)) this.lowest[body] = out[0] as number;
      const piece = this.lowestOfPiece.length - 1;
      if ((out[0] as number) < (this.lowestOfPiece[piece] as number))
        this.lowestOfPiece[piece] = out[0] as number;
      return out;
    });
    // Up-facing triangles turn clockwise in (x, z): reverse a counter-clockwise polygon's fan.
    const flip = area > 0;
    for (let i = 1; i + 1 < n; i++) {
      const order = flip ? [0, i + 1, i] : [0, i, i + 1];
      for (const k of order) this.push(polygon[k] as Point, values[k] as number[]);
    }
  }

  private push(point: Point, value: readonly number[]): void {
    if (this.count * 3 + 3 > this.positions.length) {
      const positions = new Float32Array(this.positions.length * 2);
      positions.set(this.positions);
      this.positions = positions;
      const shore = new Float32Array(this.shore.length * 2);
      shore.set(this.shore);
      this.shore = shore;
      const calm = new Float32Array(this.calm.length * 2);
      calm.set(this.calm);
      this.calm = calm;
      if (this.reef !== undefined) {
        const reef = new Float32Array(this.reef.length * 2);
        reef.set(this.reef);
        this.reef = reef;
      }
    }
    const i = this.count++;
    this.positions[i * 3] = point[0];
    this.positions[i * 3 + 1] = value[0] as number;
    this.positions[i * 3 + 2] = point[1];
    this.shore[i * 4] = value[1] as number;
    this.shore[i * 4 + 1] = value[2] as number;
    this.shore[i * 4 + 2] = value[3] as number;
    this.shore[i * 4 + 3] = value[4] as number;
    this.calm[i] = value[5] as number;
    if (this.reef !== undefined) this.reef[i] = value[6] as number;
  }

  /** The surface as one geometry, or undefined when nothing was added. */
  geometry(): THREE.BufferGeometry | undefined {
    if (this.count === 0) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions.slice(0, this.count * 3), 3),
    );
    // The shaders build their own normals from ripples and surf; the surface's are up.
    const normals = new Float32Array(this.count * 3);
    for (let i = 0; i < this.count; i++) normals[i * 3 + 1] = 1;
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute(
      WATER_SHORE_ATTRIBUTE,
      new THREE.BufferAttribute(this.shore.slice(0, this.count * 4), 4),
    );
    geometry.setAttribute(
      WATER_CALM_ATTRIBUTE,
      new THREE.BufferAttribute(this.calm.slice(0, this.count), 1),
    );
    if (this.reef !== undefined)
      geometry.setAttribute(
        WATER_REEF_ATTRIBUTE,
        new THREE.BufferAttribute(this.reef.slice(0, this.count), 1),
      );
    return geometry;
  }
}

/** A shore attribute for water drawn without shores (river ribbons): open water everywhere. */
export function openWaterShoreAttribute(count: number): THREE.BufferAttribute {
  return new THREE.BufferAttribute(new Float32Array(count * 4), 4);
}

/** A calm attribute of one value for every vertex: WATER_CALM_LINE for a waterway's ribbon. */
export function waterCalmAttribute(count: number, calm: number): THREE.BufferAttribute {
  return new THREE.BufferAttribute(new Float32Array(count).fill(calm), 1);
}

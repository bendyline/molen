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
/**
 * Metres from bank to bank: water this narrow is still whatever its class, and from this wide it
 * is as exposed as its class makes it.
 */
const CALM_WIDTH = [25, 60] as const;
/**
 * Still water, one float a vertex: 1 where water carries no swell, no surf and no lapping (a
 * canal, river or dock, or water narrower than CALM_WIDTH bank to bank), 0 where it is as exposed
 * as its class. Geometry without the attribute reads 0: open water, as before.
 */
export const WATER_CALM_ATTRIBUTE = 'waterCalm';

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
/** A shore is tested for water on its land side in at most this many pieces (see `shores`). */
const SHORE_WET_PIECES = 16;
/** Cells along a side of the grid a tile's waters are found in for its shores (`shores`). */
const WET_GRID = 32;

/** A water body as the tile draws it: its outline (tile units) and flat level. */
export interface WaterShoreBody {
  polygon: TerrainSemanticPolygon;
  height: number;
  /** An authored stage: drawn at its level to its edge, banked down to lower ground. */
  fixedStage?: boolean;
  /** At sea level: exposed to the open sea's surf. */
  sea?: boolean;
  /** The mapped feature's class and finer class (`TerrainWaterFeature`), for its depth. */
  class?: string;
  subclass?: string;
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
}

/**
 * The tile's shorelines and the grid water is laid on near them. Edges that are not shores are
 * left out: where the tile (or the buffer decoded tiles carry past it) clipped a polygon, and
 * joins between two waters at the same level.
 */
export class WaterShore {
  readonly size: number;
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
  /** Per body, 1 where it is still by its class (see waterStill), else 0. */
  private readonly still: readonly number[];
  private readonly hit = { d: 0, segment: -1, t: 0, x: 0, z: 0 };

  constructor(
    readonly bodies: readonly WaterShoreBody[],
    context: TerrainPyramidTileLayerContext,
    groundOffset: number,
    landcover: readonly TerrainLandcoverFeature[] = [],
  ) {
    const size = context.tileSize;
    this.size = size;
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
    this.stride = cells + 2;
    this.lists = new Array(this.stride * this.stride);
    this.near = new Uint8Array(this.stride * this.stride);
    this.still = bodies.map((body) => (waterStill(body) ? 1 : 0));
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
    const joined = coLevelWaterEdges(bodies);
    const outside = (value: number): boolean => value <= 1e-7 || value >= 1 - 1e-7;
    this.edges = bodies.map((water, body) => {
      const { polygon, height } = water;
      // An open sea's shores break; every other water's lap (beaches a little more).
      const surf = waterShoreOpenSea(water)
        ? [WATER_SHORE_SURF.sea, WATER_SHORE_SURF.seaBeach]
        : [WATER_SHORE_SURF.shore, WATER_SHORE_SURF.beach];
      const sameStage = joined.get(height);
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
          // Wet on both sides at this level (see coLevelWaterEdges).
          if (sameStage?.has(waterOnLeft ? waterEdgeKey(b, a) : waterEdgeKey(a, b))) return -1;
          const dx = (b[0] - a[0]) * size,
            dz = (b[1] - a[1]) * size;
          const length2 = dx * dx + dz * dz;
          if (length2 < 1e-8) return -1;
          const length = Math.sqrt(length2);
          // Into the water: the edge's left, (-dz, dx), where the water lies on its left.
          const side = waterOnLeft ? 1 : -1;
          const nx = (side * -dz) / length,
            nz = (side * dx) / length;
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
    // Each water's point test, made when it is first asked (polygonPointTest: a canal network is
    // one polygon of thousands of points).
    const tests: ((point: [number, number]) => boolean)[] = [];
    const inside = (other: number, u: number, v: number): boolean => {
      let test = tests[other];
      if (test === undefined) {
        test = polygonPointTest((this.bodies[other] as WaterShoreBody).polygon);
        tests[other] = test;
      }
      return test([u, v]);
    };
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
          inside(other, u, v)
        )
          return true;
      }
      return false;
    };
    for (const s of this.segments) {
      const owner = this.bodies[s.body] as WaterShoreBody;
      const sea = owner.sea === true;
      const face0 = s.beach ? waterBeachRun(this.ground(s.ax, s.az) - owner.height, sea) : 0;
      const face1 = s.beach
        ? waterBeachRun(this.ground(s.ax + s.dx, s.az + s.dz) - owner.height, sea)
        : 0;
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
        const rise = ground - owner.height;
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
          (rise > 0 ? owner.height : ground) + lift,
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

  /** How still a vertex of body `body` is where no shore is in reach: by its class alone. */
  calmOf(body: number): number {
    return this.still[body] ?? 0;
  }

  /**
   * The surface height, shore attribute and calm of a vertex of body `body` at tile metres (x, z),
   * written to `out` as [y, closeness, surf, away X, away Z, calm].
   */
  vertex(x: number, z: number, body: number, out: number[]): void {
    const water = this.bodies[body] as WaterShoreBody;
    out[0] = water.height;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = this.calmOf(body);
    const hit = this.nearest(x, z);
    if (!hit) return;
    const s = this.segments[hit.segment] as ShoreSegment;
    const ground = this.ground(hit.x, hit.z);
    // Water lowered to meet ground lower than it, back to its level over the taper.
    const drop = water.fixedStage
      ? 0
      : Math.max(0, Math.min(WATER_SHORE_MAX_DROP, water.height - ground));
    if (drop > 0) {
      const run = Math.max(TAPER_MIN, Math.min(TAPER_MAX, drop * TAPER_RUN));
      out[0] = water.height - drop * Math.max(0, 1 - hit.d / run);
    }
    // A dry beach's face runs into the water: its waterline is that far out from the edge.
    const owner = this.bodies[s.body] as WaterShoreBody;
    const face = s.beach ? waterBeachRun(ground - owner.height, owner.sea === true) : 0;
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
    const still = this.calmOf(s.body);
    out[5] =
      still >= 1
        ? still
        : Math.max(
            still,
            waterCalmByWidth(
              hit.d + this.across(x, z, hit.segment, out[3] as number, out[4] as number),
            ),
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
  private count = 0;
  /** The lowest surface each body reaches. */
  readonly lowest: number[];
  private readonly scratch: number[] = [0, 0, 0, 0, 0, 0];

  constructor(private readonly water: WaterShore) {
    this.lowest = water.bodies.map(({ height }) => height);
  }

  /** Add one convex piece of body `body`'s polygon. */
  addPiece(points: readonly Point[], body: number): void {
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
        while (end < last && !this.water.isNear(end + 1, iz)) end++;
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
    const values: number[][] = polygon.map(([x, z]) => {
      const out = this.scratch.slice();
      if (near) this.water.vertex(x, z, body, out);
      else {
        out[0] = (this.water.bodies[body] as WaterShoreBody).height;
        out[5] = this.water.calmOf(body);
      }
      if ((out[0] as number) < (this.lowest[body] as number)) this.lowest[body] = out[0] as number;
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
    return geometry;
  }
}

/** A shore attribute for water drawn without shores (river ribbons): open water everywhere. */
export function openWaterShoreAttribute(count: number): THREE.BufferAttribute {
  return new THREE.BufferAttribute(new Float32Array(count * 4), 4);
}

/** A calm attribute of one value for every vertex: 1 for still water (river ribbons). */
export function waterCalmAttribute(count: number, calm: number): THREE.BufferAttribute {
  return new THREE.BufferAttribute(new Float32Array(count).fill(calm), 1);
}

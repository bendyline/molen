/** Spatially indexed road corridors and same-grade junctions, in tile-local world units. */
import { hypot2 } from './hypot';
import { terrainLineMiter } from './line-path';
import {
  joinTerrainLines,
  sampleTerrainLine,
  type TerrainLinePath,
  terrainLinePath,
} from './linear-features';
import { polygonBounds, ringSignedArea, type TerrainSemanticBounds } from './polygon';
import type {
  TerrainSemanticPoint,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import { terrainWalkReach } from './street-frontage';
import { findSurfaceAlleys, sliceSurfacePath } from './surface-alleys';
import type { TerrainSurfaceStyle } from './surface-styles';
import {
  groupTransportationFeatures,
  isPaintedTransport,
  isTransportLink,
  isUnpavedTransport,
  type TransportKind,
  transportKind,
  transportSurfaceLift,
  transportWidth,
} from './transport-features';

/**
 * Meters between the stacked paving of overlapping roads: far above the depth error between
 * coplanar triangles at street distances, far below a visible step. The deepest level still
 * clears the layer under it by 2 mm (a plaza, under a footway's shoulder), and a road's layers
 * (shoulder, turning circle, asphalt, wheel tracks, tram rails, paint, junction marks) lie a
 * centimeter or more apart, so one road's never meets another's however the two are stacked.
 */
const STACK_STEP = 0.002;
/**
 * Levels roads stack on. With more overlapping neighbors than this, a road shares the level whose
 * neighbors lie beside the least of its length (see `SurfaceNetwork.stackRoads`). Four were too
 * few where a link joins a road mapped in pieces (five overlapping at Myers Way, Seattle), or a
 * long street crosses others at every level along its length: the last road placed shared a
 * plane with one it crossed, and their wear and wheel tracks flickered across the junction.
 */
const STACK_LEVELS = 5;
/**
 * Meters the deepest stacking level lies under a road's nominal heights: anything meant to lie
 * under every overlapping road's paving (or rail's bed) must lie at least this much deeper.
 */
export const SURFACE_STACK_DEPTH: number = STACK_STEP * (STACK_LEVELS - 1);
/**
 * Least angle, radians, between a way and a deck's edge for the way to join across it
 * (`SurfaceNetwork.joinsAcross`): a mapped sidewalk beside a bridge runs well inside it.
 */
const JOIN_ANGLE = (25 * Math.PI) / 180;
/** Meters between two roads' surfaces under which they are one pavement. */
const LEVEL_HEIGHT = 0.35;
/** Meters within which a way joining a deck's edge stands at the deck's height. */
const JOIN_HEIGHT = 0.6;

export interface SurfaceRoad {
  feature: TerrainTransportationFeature;
  path: TerrainLinePath;
  width: number;
  kind: TransportKind;
  unpaved: boolean;
  /** A stretch of residential back alley drawn unpaved (`TerrainSurfaceStyle.unpavedAlleys`). */
  alley?: true;
  elevation: number;
  /** Meters (zero or less) all of this road's paving sits under its nominal heights; see
   * `SurfaceNetwork.stackRoads`. */
  stack: number;
  /**
   * Overlapping roads placed before this one on its own level, where every level was held: its
   * paving is cut away beneath theirs (`SurfaceNetwork.clipUnder`) rather than sharing a plane.
   */
  under?: SurfaceRoad[];
  /**
   * Overlapping roads a step or more above this one. Where both lie on the ground its paving is
   * cut away beneath theirs too: the steps part the two only in the mesh as built. Its coarser
   * versions, drawn from about 100 m up (mesh-levels.ts), stray a centimeter in height, and there
   * corners of a side street stood out of the main road it meets.
   */
  beneath?: SurfaceRoad[];
}
interface Segment {
  road: SurfaceRoad;
  a: TerrainSemanticPoint;
  b: TerrainSemanticPoint;
  start: number;
  length: number;
  /** The last `subtractRoads` scan that met this segment (see `SurfaceNetwork.visit`). */
  seen?: number;
}
export interface SurfaceJunction {
  x: number;
  z: number;
  radius: number;
  layer: number;
  cores: { x: number; z: number; radius: number }[];
  arms: {
    road: SurfaceRoad;
    x: number;
    z: number;
    dx: number;
    dz: number;
    distance: number;
    width: number;
  }[];
}

/** An asphalt turning circle at a dead end, inside its mapped footway ring. */
export interface SurfaceTurningCircle {
  road: SurfaceRoad;
  center: TerrainSemanticPoint;
  radius: number;
  /** Convex outline, counterclockwise. */
  outline: TerrainSemanticPoint[];
}

export function isSurfaceLink(road: SurfaceRoad): boolean {
  return isTransportLink(road.feature);
}

const ARTERIAL_RANKS = ['trunk', 'primary', 'secondary', 'tertiary'];

/** Freeways 0, then trunk to tertiary roads, other streets, service roads, and the rest. */
export function surfaceRoadImportance(road: SurfaceRoad): number {
  if (road.kind === 'motorway') return 0;
  const category = road.feature.subclass ?? road.feature.class;
  const rank = ARTERIAL_RANKS.findIndex((name) => category.startsWith(name));
  if (rank >= 0) return rank + 1;
  return road.kind === 'street' ? 5 : road.kind === 'service' ? 6 : 7;
}

/** A stable value in [0, 1) for a world position (decimeter resolution), shared by tile neighbors. */
export function surfaceHash(x: number, z: number): number {
  let value = Math.imul(Math.round(x * 10), 73856093) ^ Math.imul(Math.round(z * 10), 19349663);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

type SurfaceJunctionArm = SurfaceJunction['arms'][number];

/** A street corner: where the outer sidewalk edges of two neighboring arms meet. */
export interface SurfaceJunctionCorner {
  /** The arm before the corner, counterclockwise, and its index in the sorted arms. */
  a: SurfaceJunctionArm;
  index: number;
  /** The arm after the corner. */
  b: SurfaceJunctionArm;
  x: number;
  z: number;
  /** Bisector angle between the two arms (away from the junction center). */
  direction: number;
}

/** Meters a post may be moved to stand clear of a cycle track. */
const POST_SHIFT = 4;

/** A junction's arms in angle order, the order `surfaceJunctionCorners` expects. */
export function sortedJunctionArms(node: SurfaceJunction): SurfaceJunctionArm[] {
  return [...node.arms].sort((a, b) => Math.atan2(a.dz, a.dx) - Math.atan2(b.dz, b.dx));
}

/**
 * The corners between neighboring arms (`arms` from `sortedJunctionArms`). Reflex angles and slivers
 * have none; the straight side of a T-junction, whose curb runs on uninterrupted, gets a point on
 * that curb opposite the side street.
 */
export function surfaceJunctionCorners(
  node: SurfaceJunction,
  arms: readonly SurfaceJunctionArm[],
): SurfaceJunctionCorner[] {
  const corners: SurfaceJunctionCorner[] = [];
  for (let i = 0; i < arms.length; i++) {
    const a = arms[i],
      b = arms[(i + 1) % arms.length];
    if (!a || !b) continue;
    const angle = (Math.atan2(b.dz, b.dx) - Math.atan2(a.dz, a.dx) + Math.PI * 2) % (Math.PI * 2);
    if (angle > Math.PI + 0.1 || angle < 0.3) continue;
    const direction = Math.atan2(a.dz, a.dx) + angle / 2;
    // Intersect the two outer sidewalk edges, including divided carriageway widths.
    const ax = a.x - a.dz * (a.width / 2 + 1.5);
    const az = a.z + a.dx * (a.width / 2 + 1.5);
    const bx = b.x + b.dz * (b.width / 2 + 1.5);
    const bz = b.z - b.dx * (b.width / 2 + 1.5);
    const cross = a.dx * b.dz - a.dz * b.dx;
    let x: number, z: number;
    if (Math.abs(cross) < 0.15) {
      // Nearly opposite arms: a straight curb, unless the angle is only just short of straight.
      if (angle < 3) continue;
      const distance = Math.max(a.width, b.width) / 2 + 1.5;
      x = node.x + Math.cos(direction) * distance;
      z = node.z + Math.sin(direction) * distance;
    } else {
      const along = ((bx - ax) * b.dz - (bz - az) * b.dx) / cross;
      x = ax + a.dx * along;
      z = az + a.dz * along;
    }
    if (hypot2(x - node.x, z - node.z) > node.radius + 15) continue;
    corners.push({ a, index: i, b, x, z, direction });
  }
  return corners;
}

/** Subtract a convex footprint, retaining convex pieces for the terrain draper. */
function subtractFootprint(
  subject: TerrainSemanticPoint[],
  cut: readonly TerrainSemanticPoint[],
): TerrainSemanticPoint[][] {
  const orientation = Math.sign(ringSignedArea(cut));
  if (!orientation) return [subject];
  const result: TerrainSemanticPoint[][] = [];
  let inside = subject;
  for (let i = 0; i < cut.length && inside.length >= 3; i++) {
    const a = cut[i] as TerrainSemanticPoint,
      b = cut[(i + 1) % cut.length] as TerrainSemanticPoint;
    const distance = (p: TerrainSemanticPoint): number =>
      orientation * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const split = (sign: number): TerrainSemanticPoint[] => {
      const points: TerrainSemanticPoint[] = [];
      for (let j = 0; j < inside.length; j++) {
        const p = inside[j] as TerrainSemanticPoint,
          q = inside[(j + 1) % inside.length] as TerrainSemanticPoint;
        const dp = distance(p) * sign,
          dq = distance(q) * sign;
        if (dp >= 0) points.push(p);
        if (dp >= 0 !== dq >= 0) {
          const t = dp / (dp - dq);
          points.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      }
      return points;
    };
    const outside = split(-1);
    if (outside.length >= 3 && Math.abs(ringSignedArea(outside)) > 1e-8) result.push(outside);
    inside = split(1);
  }
  return result;
}

/**
 * A grid cell's key, from its integer coordinates: unique while |z| < 2^14 cells (hundreds of
 * kilometers at 16 m), and a small integer (no heap number) while |x| < 2^15. The index was keyed
 * by "x/z" strings, and every lookup made its key again: the network's queries made more garbage
 * than anything else a surface tile does.
 */
function cellKey(x: number, z: number): number {
  return x * 32_768 + z;
}

/** `polygonBounds` of every point of `pieces` in turn, without first copying them into one list. */
function piecesBounds(pieces: readonly (readonly TerrainSemanticPoint[])[]): TerrainSemanticBounds {
  let minU = Number.POSITIVE_INFINITY;
  let minV = Number.POSITIVE_INFINITY;
  let maxU = Number.NEGATIVE_INFINITY;
  let maxV = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i] as readonly TerrainSemanticPoint[];
    for (let j = 0; j < piece.length; j++) {
      const point = piece[j] as TerrainSemanticPoint;
      minU = Math.min(minU, point[0]);
      minV = Math.min(minV, point[1]);
      maxU = Math.max(maxU, point[0]);
      maxV = Math.max(maxV, point[1]);
    }
  }
  return [minU, minV, maxU, maxV];
}

/** A cell with no segments, for lookups that only read (a `[]` each miss was one more array). */
const NO_SEGMENTS: readonly Segment[] = [];

export class SurfaceNetwork {
  readonly roads: SurfaceRoad[] = [];
  readonly junctions: SurfaceJunction[] = [];
  readonly turningCircles: SurfaceTurningCircle[] = [];
  private readonly cells = new Map<number, Segment[]>();
  private readonly cellSize = 32;
  private readonly footprints = new Map<
    number,
    WeakMap<Segment, { points: TerrainSemanticPoint[]; bounds: TerrainSemanticBounds }>
  >();
  /** `subtractRoads`' scan count, stamped on the segments it meets (`Segment.seen`). */
  private visit = 0;
  /** `subtractRoads`' candidates, emptied and refilled on each call. */
  private readonly candidates: Segment[] = [];
  private readonly tileSize: number;

  constructor(tile: TerrainSemanticTile, tileSize: number, style: TerrainSurfaceStyle) {
    this.tileSize = tileSize;
    const roads: SurfaceRoad[] = [];
    for (const feature of groupTransportationFeatures(tile.transportation)) {
      if (!isPaintedTransport(feature, style)) continue;
      const kind = transportKind(feature);
      const paths = joinTerrainLines(feature.lines, feature.oneway === true).flatMap((line) =>
        roadPieces(terrainLinePath(line, tileSize)),
      );
      for (const path of paths) {
        if (path.length <= 0) continue;
        roads.push({
          feature,
          path,
          width: transportWidth(feature, kind, style.roadWidthScale),
          kind,
          // Tagged dirt, gravel and the like, and tracks unless tagged paved.
          unpaved: style.unpavedRoads || isUnpavedTransport(feature),
          // Parking sits at 0.30 and pedestrian polygons at 0.38–0.40. Keep mapped
          // paths (and their shoulders, 0.04 lower) clear of the parking sheet.
          elevation: transportSurfaceLift(kind, feature.bridge === true),
          stack: 0,
        });
      }
    }
    // Tiles rarely tag an alley as one, let alone its surface: recognized from where it runs,
    // and its dirt stretches split from the paved rest (aprons, stretches behind shops), which
    // `joinContinuations` then miters together again.
    const alleys =
      style.unpavedAlleys && !style.unpavedRoads
        ? findSurfaceAlleys(roads, tile, tileSize)
        : undefined;
    for (const road of roads) {
      const runs = alleys?.get(road);
      if (!runs) {
        this.add(road);
        continue;
      }
      let at = 0;
      for (const [from, to] of runs) {
        if (from - at > 0.5) this.add({ ...road, path: sliceSurfacePath(road.path, at, from) });
        this.add({
          ...road,
          path: sliceSurfacePath(road.path, from, to),
          unpaved: true,
          alley: true,
        });
        at = to;
      }
      if (road.path.length - at > 0.5)
        this.add({ ...road, path: sliceSurfacePath(road.path, at, road.path.length) });
    }
    this.joinContinuations();
  }

  /** The segments indexed in the cell under (x, z). */
  private cellAt(x: number, z: number): readonly Segment[] | undefined {
    return this.cells.get(cellKey(Math.floor(x / this.cellSize), Math.floor(z / this.cellSize)));
  }

  /** Add a road and index its segments in the cells around them. */
  private add(road: SurfaceRoad): void {
    this.roads.push(road);
    const { path } = road;
    for (let i = 1; i < path.points.length; i++) {
      const a = path.points[i - 1] as TerrainSemanticPoint;
      const b = path.points[i] as TerrainSemanticPoint;
      const segment: Segment = {
        road,
        a,
        b,
        start: path.distances[i - 1] ?? 0,
        length: (path.distances[i] ?? 0) - (path.distances[i - 1] ?? 0),
        seen: 0,
      };
      // Ignore remote buffered segments and cap indexing to the tile neighborhood.
      const pad = road.width / 2 + 4;
      const minX = Math.floor(Math.max(-pad, Math.min(a[0], b[0]) - pad) / this.cellSize);
      const maxX = Math.floor(
        Math.min(this.tileSize + pad, Math.max(a[0], b[0]) + pad) / this.cellSize,
      );
      const minZ = Math.floor(Math.max(-pad, Math.min(a[1], b[1]) - pad) / this.cellSize);
      const maxZ = Math.floor(
        Math.min(this.tileSize + pad, Math.max(a[1], b[1]) + pad) / this.cellSize,
      );
      // Keep only cells near the segment; buffered geometry is bounded above.
      for (let x = minX; x <= maxX; x++)
        for (let z = minZ; z <= maxZ; z++) {
          if (
            distanceToSegment((x + 0.5) * this.cellSize, (z + 0.5) * this.cellSize, segment) >
            this.cellSize * 0.72 + pad
          )
            continue;
          const key = cellKey(x, z);
          const cell = this.cells.get(key) ?? [];
          cell.push(segment);
          this.cells.set(key, cell);
        }
    }
  }

  /**
   * Miter the ends where one carriageway carries straight on into another. A road whose tags
   * change part way (a bridge and its approach, a lane count, a name) arrives as two features,
   * each drawn with square ends, so wherever the two met at an angle their bands left a wedge
   * of bare ground on the outside of the bend: a few degrees on a 16 m ramp opened nearly a
   * meter at its edge, enough for a car's wheels to drop into. Only two ends meeting alone and
   * turning less than 60° are joined; anything more is a junction or a deliberate cut.
   */
  private joinContinuations(): void {
    const ends = new Map<string, { road: SurfaceRoad; start: boolean }[]>();
    const at = (road: SurfaceRoad, start: boolean): TerrainSemanticPoint =>
      (start ? road.path.points[0] : road.path.points.at(-1)) as TerrainSemanticPoint;
    for (const road of this.roads) {
      if (road.kind === 'path' || road.kind === 'rail' || road.path.points.length < 2) continue;
      for (const start of [true, false]) {
        const [x, z] = at(road, start);
        const key = `${Math.round(x * 20)}/${Math.round(z * 20)}`;
        const list = ends.get(key) ?? [];
        list.push({ road, start });
        ends.set(key, list);
      }
    }
    // The unit direction of travel along `road` at one end, pointing into that end.
    const arriving = (road: SurfaceRoad, start: boolean): TerrainSemanticPoint => {
      const points = road.path.points;
      const [ax, az] = (start ? points[1] : points.at(-2)) as TerrainSemanticPoint;
      const [bx, bz] = at(road, start);
      const length = hypot2(bx - ax, bz - az) || 1;
      return [(bx - ax) / length, (bz - az) / length];
    };
    for (const list of ends.values()) {
      if (list.length !== 2) continue;
      const [a, b] = list as [(typeof list)[number], (typeof list)[number]];
      if (a.road === b.road) continue;
      const [x, z] = at(a.road, a.start);
      const through = (this.cellAt(x, z) ?? NO_SEGMENTS).some(
        (s) =>
          s.road !== a.road &&
          s.road !== b.road &&
          s.road.kind !== 'path' &&
          s.road.kind !== 'rail' &&
          distanceToSegment(x, z, s) < 0.5,
      );
      if (through) continue;
      // Travel from a into b: arriving along a, leaving along b.
      const incoming = arriving(a.road, a.start);
      const reverse = arriving(b.road, b.start);
      const outgoing: TerrainSemanticPoint = [-reverse[0], -reverse[1]];
      if (incoming[0] * outgoing[0] + incoming[1] * outgoing[1] < 0.5) continue;
      const miter = terrainLineMiter(incoming, outgoing);
      const flipped: TerrainSemanticPoint = [-miter[0], -miter[1]];
      // A path's offsets lie to the right of its own direction: an end its line leaves from
      // runs against the a-to-b travel, so its normal turns over.
      if (a.start) a.road.path.startJoin = flipped;
      else a.road.path.endJoin = miter;
      if (b.start) b.road.path.startJoin = miter;
      else b.road.path.endJoin = flipped;
    }
  }

  /** Whether a road's paving reaches within `padding` of a point; mapped paths only if `paths`. */
  occupied(x: number, z: number, padding = 0, except?: SurfaceRoad, paths = false): boolean {
    for (const s of this.cellAt(x, z) ?? NO_SEGMENTS)
      if (
        s.road !== except &&
        (paths || s.road.kind !== 'path') &&
        s.road.kind !== 'rail' &&
        !s.road.feature.bridge &&
        distanceToSegment(x, z, s) < s.road.width / 2 + padding
      )
        return true;
    for (const c of this.turningCircles)
      if (c.road !== except && hypot2(x - c.center[0], z - c.center[1]) < c.radius + padding)
        return true;
    return false;
  }

  /**
   * Where a post put at (x, z) can stand clear of the mapped cycle tracks: there, or up to
   * {@link POST_SHIFT} m on in `direction` (radians, as a corner's: away from its junction). A
   * track beside a street runs over the very corners that signals and name posts stand on, and
   * a mast in the middle of one stops every rider. Where nothing is clear the post stays put.
   */
  offCycleways(x: number, z: number, direction: number, padding = 0.6): TerrainSemanticPoint {
    for (let shift = 0; shift <= POST_SHIFT; shift += 0.4) {
      const px = x + Math.cos(direction) * shift,
        pz = z + Math.sin(direction) * shift;
      if (!this.onCycleway(px, pz, padding)) return [px, pz];
    }
    return [x, z];
  }

  /** Whether a mapped cycle track's paving reaches within `padding` of a point. */
  onCycleway(x: number, z: number, padding = 0): boolean {
    return (this.cellAt(x, z) ?? NO_SEGMENTS).some(
      (s) =>
        s.road.kind === 'path' &&
        s.road.feature.subclass === 'cycleway' &&
        !s.road.feature.bridge &&
        distanceToSegment(x, z, s) < s.road.width / 2 + padding,
    );
  }

  /**
   * Whether a mapped footway is a street's sidewalk on one side of a point of its centerline: one
   * that runs within about 30° of parallel to the street and crosses the normal (nx, nz) there
   * past the curb, `curb` meters out, and within its reach of it (`terrainWalkReach`). One wholly
   * under the drawn carriageway is clipped away (`clipPath`), so it stands for nothing.
   */
  sidewalkMapped(
    x: number,
    z: number,
    nx: number,
    nz: number,
    curb: number,
    sidewalkWidth: number,
  ): boolean {
    const cx = Math.floor((x + nx * curb) / this.cellSize),
      cz = Math.floor((z + nz * curb) / this.cellSize);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const s of this.cells.get(cellKey(cx + i, cz + j)) ?? NO_SEGMENTS) {
          if (s.road.kind !== 'path' || s.road.feature.bridge || s.length < 0.5) continue;
          const sx = s.b[0] - s.a[0],
            sz = s.b[1] - s.a[1];
          // Across the normal: the sine of its angle to the way is the cosine of the street's.
          const across = nx * sz - nz * sx;
          if (Math.abs(across) < 0.86 * s.length) continue;
          const qx = s.a[0] - x,
            qz = s.a[1] - z;
          const along = (qx * nz - qz * nx) / across;
          if (along < 0 || along > 1) continue;
          const gap = (qx * sz - qz * sx) / across - curb,
            half = s.road.width / 2;
          if (gap > -half && gap - half < terrainWalkReach(s.road.feature.subclass, sidewalkWidth))
            return true;
        }
    return false;
  }

  /** True where another carriageway occupies the same elevation (merge openings and paint). */
  overlappingPavement(
    x: number,
    z: number,
    road: SurfaceRoad,
    heightAt: (road: SurfaceRoad, x: number, z: number) => number,
  ): boolean {
    for (const s of this.cellAt(x, z) ?? NO_SEGMENTS)
      if (
        s.road !== road &&
        s.road.kind !== 'path' &&
        s.road.kind !== 'rail' &&
        distanceToSegment(x, z, s) < s.road.width / 2 + 0.15 &&
        Math.abs(heightAt(s.road, x, z) - heightAt(road, x, z)) < LEVEL_HEIGHT
      )
        return true;
    return false;
  }

  /**
   * Whether another way meets `road` across its edge at a point (`dx`, `dz`: the road's direction
   * there), at the height `road` has there: a footpath or stair landing on a footbridge from the
   * side, a walkway ending on a deck, a street joining one. A deck's barrier opens there. A way
   * running alongside (a sidewalk mapped beside a bridge, at under JOIN_ANGLE to it) does not
   * count, nor one passing above or below. `overlappingPavement` leaves footpaths out for those
   * sidewalks, and so every walkway meeting a footbridge at the Overlook Walk on Seattle's
   * waterfront ran into a rail.
   */
  joinsAcross(
    x: number,
    z: number,
    road: SurfaceRoad,
    dx: number,
    dz: number,
    heightAt: (road: SurfaceRoad, x: number, z: number) => number,
  ): boolean {
    const candidates = this.cellAt(x, z) ?? NO_SEGMENTS;
    let here: number | undefined;
    return candidates.some((s) => {
      if (s.road === road || s.road.kind === 'rail') return false;
      const away = distanceToSegment(x, z, s);
      if (away >= s.road.width / 2 + 0.3) return false;
      const across = ((s.b[0] - s.a[0]) * dz - (s.b[1] - s.a[1]) * dx) / (s.length || 1);
      // Alongside, only a footway beside a footway whose paving covers the rail: two walkways
      // mapped side by side are one wide one (the Overlook Walk's plaza is several).
      if (
        Math.abs(across) < Math.sin(JOIN_ANGLE) &&
        !(road.kind === 'path' && s.road.kind === 'path' && away < s.road.width / 2 + 0.15)
      )
        return false;
      here ??= heightAt(road, x, z);
      return Math.abs(heightAt(s.road, x, z) - here) < JOIN_HEIGHT;
    });
  }

  /**
   * Roads of any kind, decks and rails included, whose line passes within `reach(road)` of a
   * point. `reach` may be at most the road's half width plus 4 m, the padding its segments are
   * indexed with.
   */
  roadsWithin(x: number, z: number, reach: (road: SurfaceRoad) => number): Set<SurfaceRoad> {
    const found = new Set<SurfaceRoad>();
    for (const s of this.cellAt(x, z) ?? NO_SEGMENTS)
      if (!found.has(s.road) && distanceToSegment(x, z, s) < reach(s.road)) found.add(s.road);
    return found;
  }

  /** Keep inferred supports out of the usable corridor of a lower road. */
  pavementBelow(
    x: number,
    z: number,
    road: SurfaceRoad,
    heightAt: (road: SurfaceRoad, x: number, z: number) => number,
  ): boolean {
    for (const s of this.cellAt(x, z) ?? NO_SEGMENTS)
      if (
        s.road !== road &&
        distanceToSegment(x, z, s) < s.road.width / 2 + 2 &&
        heightAt(s.road, x, z) < heightAt(road, x, z) - 2
      )
        return true;
    return false;
  }

  /**
   * Sink each road whose paving overlaps another road's a step or more under it. Every road
   * draws its asphalt, shoulders, sidewalks, curbs and paint at the same heights over the one
   * draped ground, so where two overlapped (a junction, the corners of their sidewalks, a narrow
   * median between carriageways) their triangles were exactly coplanar, and which one drew on
   * top changed pixel by pixel as the camera moved: joints, wear and paint flickered. The most
   * important roads are placed first (`surfaceRoadImportance`, slip roads after the roads of their
   * class, then the widest), each on the highest level that no overlapping neighbor holds and that
   * lies under every more important one, so a through road stays on top and a road that overlaps
   * nothing keeps its nominal heights. By width alone, a side street fitted wider than the main
   * road it meets (street-fit.ts) was laid across it and ended in a blunt edge at its middle, as did
   * a slip road beside the lower of two carriageways, which took the free level above it. `reach` is how far a road's paving extends past its
   * carriageway edge.
   *
   * Where every level is held, a road takes the one whose neighbors lie beside the fewest meters
   * of it, not the fewest neighbors: a busway mapped down an avenue's median lane (Belém's BRT)
   * shares 1.5 km with the avenue and a few meters with each side street. Counted by neighbors,
   * three side streets on the other levels tied it onto the avenue's, and the lane fought from
   * end to end.
   */
  stackRoads(reach: (road: SurfaceRoad) => number): void {
    // Paths draw a separate set of heights from streets, rails and their sidewalks, and decks
    // follow their own profiles, so only roads in the same family can share a plane.
    const family = (road: SurfaceRoad): number =>
      (road.kind === 'path' ? 2 : 0) + (road.feature.bridge === true ? 1 : 0);
    const cellSize = 16;
    const cells = new Map<number, { segment: Segment; extent: number; id: number }[]>();
    let segments = 0;
    for (const road of this.roads) {
      road.stack = 0;
      const extent = road.width / 2 + reach(road);
      const points = road.path.points;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1] as TerrainSemanticPoint,
          b = points[i] as TerrainSemanticPoint;
        const minX = Math.max(-extent, Math.min(a[0], b[0]) - extent),
          maxX = Math.min(this.tileSize + extent, Math.max(a[0], b[0]) + extent),
          minZ = Math.max(-extent, Math.min(a[1], b[1]) - extent),
          maxZ = Math.min(this.tileSize + extent, Math.max(a[1], b[1]) + extent);
        if (minX > maxX || minZ > maxZ) continue;
        const segment: Segment = {
          road,
          a,
          b,
          start: road.path.distances[i - 1] ?? 0,
          length: (road.path.distances[i] ?? 0) - (road.path.distances[i - 1] ?? 0),
          seen: 0,
        };
        const id = segments++;
        for (let x = Math.floor(minX / cellSize); x <= Math.floor(maxX / cellSize); x++)
          for (let z = Math.floor(minZ / cellSize); z <= Math.floor(maxZ / cellSize); z++) {
            const key = cellKey(x, z);
            const cell = cells.get(key) ?? [];
            cell.push({ segment, extent, id });
            cells.set(key, cell);
          }
      }
    }
    // Per segment and neighboring road, the stretches of the segment within reach of that road;
    // merged below, so a neighbor drawn in many short segments is not counted over and over.
    const beside = new Map<Segment, Map<SurfaceRoad, [number, number][]>>();
    const note = (s: Segment, t: Segment, within: number): void => {
      const stretch = stretchBeside(s, t, within);
      if (stretch === undefined) return;
      const byRoad = beside.get(s) ?? new Map<SurfaceRoad, [number, number][]>();
      beside.set(s, byRoad);
      const list = byRoad.get(t.road) ?? [];
      list.push(stretch);
      byRoad.set(t.road, list);
    };
    // Segments meet in every cell both cover; each pair is measured once.
    const measured = new Set<number>();
    for (const cell of cells.values())
      for (let i = 0; i < cell.length; i++) {
        const { segment: s, extent: e, id: m } = cell[i] as (typeof cell)[number];
        for (let j = i + 1; j < cell.length; j++) {
          const { segment: t, extent: f, id: n } = cell[j] as (typeof cell)[number];
          if (s.road === t.road || family(s.road) !== family(t.road)) continue;
          const pair = m < n ? m * segments + n : n * segments + m;
          if (measured.has(pair)) continue;
          measured.add(pair);
          if (segmentGap(s, t) >= e + f) continue;
          note(s, t, e + f);
          note(t, s, e + f);
        }
      }
    // Meters of each road within reach of each neighbor (at least a meter for any that touch).
    const shared = new Map<SurfaceRoad, Map<SurfaceRoad, number>>();
    for (const [segment, byRoad] of beside) {
      const near = shared.get(segment.road) ?? new Map<SurfaceRoad, number>();
      shared.set(segment.road, near);
      for (const [other, stretches] of byRoad)
        near.set(other, (near.get(other) ?? 0) + mergedLength(stretches));
    }
    const levels = new Map<SurfaceRoad, number>();
    const ranks = new Map(
      this.roads.map((road) => [
        road,
        surfaceRoadImportance(road) + (isSurfaceLink(road) ? 0.5 : 0),
      ]),
    );
    const rankOf = (road: SurfaceRoad): number => ranks.get(road) as number;
    const order = this.roads.map((road, i) => ({ road, i }));
    order.sort(
      (p, q) => rankOf(p.road) - rankOf(q.road) || q.road.width - p.road.width || p.i - q.i,
    );
    for (const { road } of order) {
      // Meters of this road beside the placed neighbors on each level. It takes the first empty
      // level under the more important of them, else, of those levels, the one it would share
      // least of itself on, where it is cut away beneath them (below): on a free level above, it
      // would lie across them. A track's rails show above any road's asphalt whatever its level.
      const held = new Array<number>(STACK_LEVELS).fill(0);
      let highest = 0;
      for (const [other, meters] of shared.get(road) ?? []) {
        const level = levels.get(other);
        if (level === undefined) continue;
        held[level] = (held[level] ?? 0) + Math.max(1, meters);
        if (road.kind !== 'rail' && rankOf(other) < rankOf(road))
          highest = Math.max(highest, level + 1);
      }
      const from = Math.min(highest, STACK_LEVELS - 1);
      const level = held.indexOf(Math.min(...held.slice(from)), from);
      levels.set(road, level);
      road.stack = -level * STACK_STEP;
      // Every level held: the neighbors it now shares a plane with draw over it, and it is cut
      // away beneath them. A boulevard mapped as two carriageways, each a lane wider than drawn,
      // with a busway and two tram tracks down its median overlaps itself more times than there
      // are levels (Amsterdam's Wibautstraat).
      const placed = [...(shared.get(road)?.keys() ?? [])].filter((other) => other !== road);
      const under = placed.filter((other) => levels.get(other) === level);
      if (under.length > 0) road.under = under;
      else delete road.under;
      const beneath = placed.filter((other) => (levels.get(other) ?? STACK_LEVELS) < level);
      if (beneath.length > 0) road.beneath = beneath;
      else delete road.beneath;
    }
  }

  /**
   * Convex `points` of `road`'s paving less the carriageways of `over`, the roads it lies under
   * (`SurfaceRoad.under` by default), as convex pieces for the draper. Unchanged when it lies
   * under none.
   */
  clipUnder(
    points: readonly TerrainSemanticPoint[],
    road: SurfaceRoad,
    over: readonly SurfaceRoad[] | undefined = road.under,
  ): TerrainSemanticPoint[][] {
    if (over === undefined || over.length === 0) return [[...points]];
    return this.subtractRoads([[...points]], (other) => over.includes(other));
  }

  /**
   * Convex `points` of what `road` draws less the carriageways, of those `accept` takes, that lie
   * at its own height there: where roads up on bridges and their approaches meet, as convex
   * pieces. Roads on the ground are draped on the same ground and need only stack; two decks are
   * planes of their own that agree to a few centimeters, enough for the shoulder of one to stand
   * out of the other's lanes. What is left reaches `overlap` meters into those carriageways: cut
   * at their very edge, the same few centimeters were a crack to see through.
   */
  clipLevel(
    points: readonly TerrainSemanticPoint[],
    road: SurfaceRoad,
    heightAt: (road: SurfaceRoad, x: number, z: number) => number,
    accept: (road: SurfaceRoad) => boolean,
    overlap = 0,
  ): TerrainSemanticPoint[][] {
    let x = 0,
      z = 0;
    for (const p of points) {
      x += p[0] / points.length;
      z += p[1] / points.length;
    }
    let own: number | undefined;
    return this.subtractRoads(
      [[...points]],
      (other) => other !== road && other.kind !== 'path' && other.kind !== 'rail' && accept(other),
      undefined,
      (other) => {
        own ??= heightAt(road, x, z);
        return Math.abs(heightAt(other, x, z) - own) < LEVEL_HEIGHT;
      },
      overlap,
    );
  }

  /**
   * `pieces` less the carriageway footprint of every nearby segment of a road `accept` takes, and
   * `level` too, which is asked only of those whose footprint is within `bounds`.
   */
  private subtractRoads(
    pieces: TerrainSemanticPoint[][],
    accept: (road: SurfaceRoad) => boolean,
    bounds = piecesBounds(pieces),
    level?: (road: SurfaceRoad) => boolean,
    inset = 0,
  ): TerrainSemanticPoint[][] {
    // Each nearby segment once, in the order the cells first list it (as a set kept them). The
    // paths and sidewalks of a tile ask this for every quad: a set of a few hundred segments
    // made and dropped each time was the largest garbage a surface tile made.
    const stamp = ++this.visit;
    const candidates = this.candidates;
    candidates.length = 0;
    // Two extra cells include the bounded miter extensions beyond the centerline index.
    for (
      let x = Math.floor(bounds[0] / this.cellSize) - 2;
      x <= Math.floor(bounds[2] / this.cellSize) + 2;
      x++
    )
      for (
        let z = Math.floor(bounds[1] / this.cellSize) - 2;
        z <= Math.floor(bounds[3] / this.cellSize) + 2;
        z++
      ) {
        const cell = this.cells.get(cellKey(x, z));
        if (cell === undefined) continue;
        for (let i = 0; i < cell.length; i++) {
          const segment = cell[i] as Segment;
          if (segment.seen === stamp) continue;
          segment.seen = stamp;
          if (accept(segment.road)) candidates.push(segment);
        }
      }
    for (let i = 0; i < candidates.length; i++) {
      const segment = candidates[i] as Segment;
      const { points: footprint, bounds: other } = this.footprint(segment, inset);
      if (
        other[0] >= bounds[2] ||
        other[2] <= bounds[0] ||
        other[1] >= bounds[3] ||
        other[3] <= bounds[1]
      )
        continue;
      if (level !== undefined && !level(segment.road)) continue;
      pieces = pieces.flatMap((piece) => subtractFootprint(piece, footprint));
      if (!pieces.length) break;
    }
    return pieces;
  }

  /**
   * A segment's carriageway, as a quad, and its bounds (cached), short of the road's edges and
   * ends by `inset` meters.
   */
  private footprint(
    segment: Segment,
    inset = 0,
  ): {
    points: TerrainSemanticPoint[];
    bounds: TerrainSemanticBounds;
  } {
    let footprints = this.footprints.get(inset);
    if (!footprints) {
      footprints = new WeakMap();
      this.footprints.set(inset, footprints);
    }
    let footprint = footprints.get(segment);
    if (!footprint) {
      const road = segment.road;
      const half = Math.max(0, road.width / 2 - inset);
      const start = Math.max(segment.start, Math.min(inset, road.path.length / 2));
      const end = Math.max(
        start,
        Math.min(segment.start + segment.length, road.path.length - inset),
      );
      const edge = (distance: number, side: number): TerrainSemanticPoint => {
        const p = sampleTerrainLine(road.path, distance, side * half);
        return [p.x, p.z];
      };
      const points = [edge(start, 1), edge(end, 1), edge(end, -1), edge(start, -1)];
      footprint = { points, bounds: polygonBounds({ outer: points }) };
      footprints.set(segment, footprint);
    }
    return footprint;
  }

  /**
   * Turning circles. Maps often end a cul-de-sac street at the bulb's near edge, or simply stop
   * it, and trace only the sidewalk wrapping round the end, which left the street stopping on a
   * ruled line before a notch of lawn and a concrete pad. Where a street dead-ends and a mapped
   * footway rings most of a circle about its end (all but the mouth the street enters by), the
   * circle inside that ring is asphalt: a bulb, or for a tight wrap a rounded end. A ring is
   * required, so a disc never spills past the footway onto lawns.
   */
  findTurningCircles(maximum = 64): void {
    this.turningCircles.length = 0;
    const near = (x: number, z: number, reach: number, test: (s: Segment) => boolean): boolean => {
      for (
        let cx = Math.floor((x - reach) / this.cellSize);
        cx <= Math.floor((x + reach) / this.cellSize);
        cx++
      )
        for (
          let cz = Math.floor((z - reach) / this.cellSize);
          cz <= Math.floor((z + reach) / this.cellSize);
          cz++
        )
          for (const s of this.cells.get(cellKey(cx, cz)) ?? NO_SEGMENTS)
            if (test(s) && (reach <= 0 || distanceToSegment(x, z, s) < reach)) return true;
      return false;
    };
    for (const road of this.roads) {
      if (this.turningCircles.length >= maximum) break;
      if (road.kind !== 'street' || road.feature.bridge || road.unpaved) continue;
      const points = road.path.points;
      if (points.length < 2) continue;
      for (const [end, previous] of [
        [points[0], points[1]],
        [points.at(-1), points.at(-2)],
      ] as [TerrainSemanticPoint, TerrainSemanticPoint][]) {
        const [ex, ez] = end;
        const length = hypot2(ex - previous[0], ez - previous[1]) || 1;
        const dx = (ex - previous[0]) / length;
        const dz = (ez - previous[1]) / length;
        // A dead end: no other carriageway within a few meters of the end.
        if (
          near(
            ex,
            ez,
            3,
            (s) => s.road !== road && s.road.kind !== 'path' && s.road.kind !== 'rail',
          )
        )
          continue;
        // Rays from candidate centers beyond the end: each stops where it meets a footway's inner
        // edge. Most must hit, at similar distances (a ring, not a lone path), and the circle
        // ends at the nearest hit, so it never runs under the footway or past it.
        let found: { center: TerrainSemanticPoint; radius: number; spread: number } | undefined;
        for (let reach = -2; reach <= 12; reach++) {
          const center: TerrainSemanticPoint = [ex + dx * reach, ez + dz * reach];
          const hits: number[] = [];
          let rays = 0;
          for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            const ux = Math.cos(angle);
            const uz = Math.sin(angle);
            // The mouth, where the street comes in.
            if (ux * dx + uz * dz < -0.5) continue;
            rays++;
            for (let t = 1; t <= 16; t += 0.5)
              if (
                this.ringFootwayAt(
                  center[0] + ux * t,
                  center[1] + uz * t,
                  ex,
                  ez,
                  road.width / 2 + 0.5,
                )
              ) {
                hits.push(t);
                break;
              }
          }
          if (rays === 0 || hits.length / rays < 0.75) continue;
          const nearest = Math.min(...hits);
          const spread = Math.max(...hits) - nearest;
          if (spread > 4 || nearest < Math.max(1.6, road.width * 0.25)) continue;
          if (!found || spread < found.spread) found = { center, radius: nearest - 0.1, spread };
        }
        if (!found) continue;
        const outline = Array.from({ length: 20 }, (_, i): TerrainSemanticPoint => {
          const angle = (i * Math.PI) / 10;
          return [
            found.center[0] + Math.cos(angle) * found.radius,
            found.center[1] + Math.sin(angle) * found.radius,
          ];
        });
        this.turningCircles.push({ road, center: found.center, radius: found.radius, outline });
      }
    }
  }

  /**
   * Whether a footway's paving covers (x, z), leaving out footways that come within `connect` of
   * the street end (ex, ez): those connect to the street, and are not a turning circle's ring.
   * The ray probes of `findTurningCircles` (thousands for each dead end), without a closure for
   * each step.
   */
  private ringFootwayAt(x: number, z: number, ex: number, ez: number, connect: number): boolean {
    const segments = this.cells.get(
      cellKey(Math.floor(x / this.cellSize), Math.floor(z / this.cellSize)),
    );
    if (segments === undefined) return false;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i] as Segment;
      if (s.road.kind !== 'path' || distanceToSegment(ex, ez, s) < connect) continue;
      if (distanceToSegment(x, z, s) < s.road.width / 2) return true;
    }
    return false;
  }

  /** Mapped paths stop at the exact carriageway edge, including mitered curves.
   * Coplanar path/asphalt triangles otherwise fight even with a high-precision depth buffer. */
  clipPath(points: readonly TerrainSemanticPoint[], path: SurfaceRoad): TerrainSemanticPoint[][] {
    if (path.kind !== 'path') return [[...points]];
    let pieces: TerrainSemanticPoint[][] = [[...points]];
    const bounds = polygonBounds({ outer: points as TerrainSemanticPoint[] });
    for (const circle of this.turningCircles) {
      if (
        circle.center[0] - circle.radius >= bounds[2] ||
        circle.center[0] + circle.radius <= bounds[0] ||
        circle.center[1] - circle.radius >= bounds[3] ||
        circle.center[1] + circle.radius <= bounds[1]
      )
        continue;
      pieces = pieces.flatMap((piece) => subtractFootprint(piece, circle.outline));
      if (!pieces.length) return pieces;
    }
    return this.subtractRoads(
      pieces,
      (road) =>
        road.kind !== 'path' &&
        road.kind !== 'rail' &&
        (road.feature.layer ?? 0) === (path.feature.layer ?? 0) &&
        !!road.feature.bridge === !!path.feature.bridge,
      bounds,
    );
  }

  findJunctions(maximum = 256): void {
    this.junctions.length = 0;
    const visited = new Map<Segment, Set<Segment>>();
    type Node = {
      x: number;
      z: number;
      radius: number;
      layer: number;
      refs: Map<SurfaceRoad, number[]>;
    };
    const nodes = new Map<string, Node>();
    let comparisons = 0;
    search: for (const cell of this.cells.values())
      for (let i = 0; i < cell.length; i++) {
        const a = cell[i] as Segment;
        if (a.road.kind !== 'street' || isSurfaceLink(a.road)) continue;
        const seen = visited.get(a) ?? new Set<Segment>();
        visited.set(a, seen);
        for (let j = i + 1; j < cell.length; j++) {
          const b = cell[j] as Segment;
          if (a.road === b.road || b.road.kind !== 'street' || isSurfaceLink(b.road) || seen.has(b))
            continue;
          seen.add(b);
          if (++comparisons > 100_000) break search;
          if (
            a.road.feature.bridge ||
            b.road.feature.bridge ||
            (a.road.feature.layer ?? 0) !== (b.road.feature.layer ?? 0)
          )
            continue;
          const ax = a.b[0] - a.a[0],
            az = a.b[1] - a.a[1];
          const bx = b.b[0] - b.a[0],
            bz = b.b[1] - b.a[1];
          const cross = ax * bz - az * bx;
          if (Math.abs(cross) < a.length * b.length * 0.3) continue;
          const qx = b.a[0] - a.a[0],
            qz = b.a[1] - a.a[1];
          const t = (qx * bz - qz * bx) / cross;
          const u = (qx * az - qz * ax) / cross;
          if (t < -0.001 || t > 1.001 || u < -0.001 || u > 1.001) continue;
          const x = a.a[0] + ax * t,
            z = a.a[1] + az * t;
          const layer = a.road.feature.layer ?? 0;
          const key = `${Math.round(x * 2)}/${Math.round(z * 2)}/${layer}`;
          let node = nodes.get(key);
          if (!node) {
            if (nodes.size >= maximum * 4) continue;
            node = { x, z, layer, radius: 0, refs: new Map() };
            nodes.set(key, node);
          }
          node.radius = Math.max(node.radius, a.road.width / 2 + 1.5, b.road.width / 2 + 1.5);
          for (const [s, fraction] of [
            [a, t],
            [b, u],
          ] as const) {
            const distance = s.start + Math.max(0, Math.min(1, fraction)) * s.length;
            const distances = node.refs.get(s.road) ?? [];
            if (!distances.some((d) => Math.abs(d - distance) < 0.5)) distances.push(distance);
            node.refs.set(s.road, distances);
          }
        }
      }
    // A divided crossing has several centerline nodes but only one set of outside approaches.
    // Require shared topology and bound the whole cluster, so nearby independent streets stay separate.
    const clusters: Node[][] = [];
    for (const node of nodes.values()) {
      const cluster = clusters.find(
        (c) =>
          c.every((n) => n.layer === node.layer && hypot2(n.x - node.x, n.z - node.z) < 32) &&
          c.some(
            (n) =>
              hypot2(n.x - node.x, n.z - node.z) < Math.min(28, n.radius + node.radius + 5) &&
              [...node.refs.keys()].some((road) => n.refs.has(road)),
          ),
      );
      if (cluster) cluster.push(node);
      else clusters.push([node]);
    }
    for (const cluster of clusters) {
      if (this.junctions.length >= maximum) break;
      const x = cluster.reduce((s, n) => s + n.x, 0) / cluster.length;
      const z = cluster.reduce((s, n) => s + n.z, 0) / cluster.length;
      const junction: SurfaceJunction = {
        x,
        z,
        layer: cluster[0]?.layer ?? 0,
        radius: Math.max(...cluster.map((n) => hypot2(n.x - x, n.z - z) + n.radius)),
        cores: cluster.map((n) => ({ x: n.x, z: n.z, radius: n.radius })),
        arms: [],
      };
      const inside = (px: number, pz: number): boolean =>
        cluster.some((n) => hypot2(px - n.x, pz - n.z) < n.radius + 3);
      for (const node of cluster)
        for (const [road, distances] of node.refs) {
          for (const distance of distances)
            for (const sign of [-1, 1]) {
              let d = distance;
              let p = sampleTerrainLine(road.path, d);
              // Follow the actual centerline past the complete junction, not the tangent of a tiny connector.
              for (let step = 0; step < 80 && inside(p.x, p.z); step++) {
                d += sign;
                if (d < 0 || d > road.path.length) break;
                p = sampleTerrainLine(road.path, d);
              }
              if (d < 4 || d > road.path.length - 4 || inside(p.x, p.z)) continue;
              const beyond = sampleTerrainLine(road.path, d + sign * 4);
              if (inside(beyond.x, beyond.z)) continue;
              const length = hypot2(beyond.x - p.x, beyond.z - p.z);
              if (length < 1) continue;
              const dx = (beyond.x - p.x) / length,
                dz = (beyond.z - p.z) / length;
              // A short internal link can meet the same approach several times.
              if (
                junction.arms.some(
                  (arm) =>
                    arm.road === road &&
                    arm.dx * dx + arm.dz * dz > 0.95 &&
                    hypot2(arm.x - p.x, arm.z - p.z) < 8,
                )
              )
                continue;
              junction.arms.push({ road, x: p.x, z: p.z, dx, dz, distance: d, width: road.width });
            }
        }
      // Combine parallel carriageways into one crossing, including the median between them.
      for (let i = 0; i < junction.arms.length; i++) {
        const a = junction.arms[i] as SurfaceJunction['arms'][number];
        for (let j = junction.arms.length - 1; j > i; j--) {
          const b = junction.arms[j] as SurfaceJunction['arms'][number];
          const along = (b.x - a.x) * a.dx + (b.z - a.z) * a.dz;
          const across = -(b.x - a.x) * a.dz + (b.z - a.z) * a.dx;
          if (
            a.dx * b.dx + a.dz * b.dz < 0.985 ||
            Math.abs(along) > 10 ||
            Math.abs(across) > (a.width + b.width) / 2 + 8
          )
            continue;
          const low = Math.min(-a.width / 2, across - b.width / 2);
          const high = Math.max(a.width / 2, across + b.width / 2);
          a.x += a.dx * Math.max(0, along) - (a.dz * (low + high)) / 2;
          a.z += a.dz * Math.max(0, along) + (a.dx * (low + high)) / 2;
          a.width = high - low;
          junction.arms.splice(j, 1);
        }
      }
      if (junction.arms.length >= 3) this.junctions.push(junction);
    }
  }
}

/**
 * Cut a path where its bands would lie on each other, which as one road could not be stacked
 * apart (see `SurfaceNetwork.stackRoads`):
 * - where it doubles back more sharply than a band can miter (past 120°, where
 *   `sampleTerrainLine` caps the join): two one-way carriageways joined end to end where a
 *   divided road narrows put their median-side sidewalks in one plane;
 * - at the vertex its own end returns to: a cul-de-sac mapped as one way up the street, round a
 *   loop and back to its own middle laid the loop's last stretch, sidewalks and all, over the
 *   street's mouth. Cut there, the loop closes on itself and keeps a mitered join.
 */
function roadPieces(path: TerrainLinePath): TerrainLinePath[] {
  const { points, distances } = path;
  const cuts = new Set<number>();
  for (let i = 1; i + 1 < points.length; i++) {
    const [ax, az] = points[i - 1] as TerrainSemanticPoint,
      [bx, bz] = points[i] as TerrainSemanticPoint,
      [cx, cz] = points[i + 1] as TerrainSemanticPoint;
    const turn =
      ((bx - ax) * (cx - bx) + (bz - az) * (cz - bz)) /
      (hypot2(bx - ax, bz - az) * hypot2(cx - bx, cz - bz));
    if (turn < -0.5) cuts.add(i);
  }
  for (const [end, at] of [
    [points[0], 0],
    [points.at(-1), path.length],
  ] as [TerrainSemanticPoint, number][])
    for (let i = 1; i + 1 < points.length; i++) {
      const [x, z] = points[i] as TerrainSemanticPoint;
      if (Math.abs((distances[i] ?? 0) - at) > 10 && hypot2(x - end[0], z - end[1]) < 0.5) {
        cuts.add(i);
        break;
      }
    }
  if (cuts.size === 0) return [path];
  const pieces: TerrainLinePath[] = [];
  let start = 0;
  for (const end of [...[...cuts].sort((a, b) => a - b), points.length - 1]) {
    const from = distances[start] ?? 0;
    pieces.push({
      points: points.slice(start, end + 1),
      distances: distances.slice(start, end + 1).map((d) => d - from),
      length: (distances[end] ?? 0) - from,
    });
    start = end;
  }
  return pieces;
}

/** Least distance between two segments: zero where they cross. */
function segmentGap(s: Segment, t: Segment): number {
  const side = (a: TerrainSemanticPoint, b: TerrainSemanticPoint, p: TerrainSemanticPoint) =>
    (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  if (
    side(s.a, s.b, t.a) * side(s.a, s.b, t.b) < 0 &&
    side(t.a, t.b, s.a) * side(t.a, t.b, s.b) < 0
  )
    return 0;
  return Math.min(
    distanceToSegment(t.a[0], t.a[1], s),
    distanceToSegment(t.b[0], t.b[1], s),
    distanceToSegment(s.a[0], s.a[1], t),
    distanceToSegment(s.b[0], s.b[1], t),
  );
}

/**
 * The stretch of `s`, in meters along it, lying within `within` of segment `t`, or undefined where
 * none does: where its line crosses the capsule around `t` (the band along `t` and the discs round
 * its ends), clipped to `s`. The capsule is convex, so that is one stretch.
 */
function stretchBeside(s: Segment, t: Segment, within: number): [number, number] | undefined {
  const sx = s.b[0] - s.a[0],
    sz = s.b[1] - s.a[1];
  const length = hypot2(sx, sz);
  if (length <= 0) return undefined;
  const dx = sx / length,
    dz = sz / length;
  let low = Infinity,
    high = -Infinity;
  const take = (from: number, to: number): void => {
    if (from > to) return;
    low = Math.min(low, from);
    high = Math.max(high, to);
  };
  for (const end of [t.a, t.b]) {
    const wx = s.a[0] - end[0],
      wz = s.a[1] - end[1];
    const along = dx * wx + dz * wz;
    const disc = along * along - (wx * wx + wz * wz - within * within);
    if (disc >= 0) take(-along - Math.sqrt(disc), -along + Math.sqrt(disc));
  }
  const tx = t.b[0] - t.a[0],
    tz = t.b[1] - t.a[1];
  const span = hypot2(tx, tz);
  if (span > 0) {
    const ex = tx / span,
      ez = tz / span;
    const ox = s.a[0] - t.a[0],
      oz = s.a[1] - t.a[1];
    // In t's frame, s runs from (x0, y0) at a rate (kx, ky) a meter: keep 0 <= x <= span and
    // |y| <= within.
    let from = -Infinity,
      to = Infinity;
    const keep = (start: number, rate: number, min: number, max: number): void => {
      if (Math.abs(rate) < 1e-12) {
        if (start < min || start > max) {
          from = Infinity;
          to = -Infinity;
        }
        return;
      }
      const u = (min - start) / rate,
        v = (max - start) / rate;
      from = Math.max(from, Math.min(u, v));
      to = Math.min(to, Math.max(u, v));
    };
    keep(ox * ex + oz * ez, dx * ex + dz * ez, 0, span);
    keep(oz * ex - ox * ez, dz * ex - dx * ez, -within, within);
    take(from, to);
  }
  low = Math.max(0, low);
  high = Math.min(length, high);
  return low < high ? [low, high] : undefined;
}

/** The length a set of stretches covers, overlaps counted once. */
function mergedLength(stretches: [number, number][]): number {
  stretches.sort((p, q) => p[0] - q[0]);
  let total = 0,
    start = -Infinity,
    end = -Infinity;
  for (const [from, to] of stretches) {
    if (from > end) {
      if (end > start) total += end - start;
      start = from;
      end = to;
    } else end = Math.max(end, to);
  }
  if (end > start) total += end - start;
  return total;
}

function distanceToSegment(x: number, z: number, s: Segment): number {
  const dx = s.b[0] - s.a[0],
    dz = s.b[1] - s.a[1];
  const t = Math.max(
    0,
    Math.min(1, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (s.length * s.length || 1)),
  );
  return hypot2(x - s.a[0] - dx * t, z - s.a[1] - dz * t);
}

/**
 * Positions along lanes. A lane's `s` runs from 0 at its (trimmed) start to `length` at its end;
 * negative `s` lies on the connector curve that led onto the lane from the previous lane, so an
 * agent turning through a junction core follows a smooth arc instead of jumping between lanes.
 *
 * A mapped road is a polyline, and a lane that followed it exactly would turn by the whole angle
 * of a bend at the instant it passed the vertex. A lane rounds each bend instead: see
 * {@link bendReach}.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  lineSegmentIndex,
  sampleTerrainLine,
  type TerrainLinePath,
} from '@bendyline/molen-terrain/kernel';
import type {
  LaneMovement,
  LaneSample,
  TransportClass,
  TransportEdge,
  TransportLane,
} from './types';

/**
 * How a class's lanes round a bend: `reach` is the most path either side of the vertex the curve
 * may take up, and `drift` how far inside the mapped corner it may pass, measured on the edge's
 * own line (a lane on the outside of the bend passes a little further in, one on the inside a
 * little less). The painted road keeps its sharp corner, so drift is what holds a car on the
 * pavement and a train on its rails through a tight bend; a gentle one is bounded by reach and
 * turns over many metres.
 */
interface BendRounding {
  readonly reach: number;
  readonly drift: number;
}

const BEND_ROUNDING: Readonly<Partial<Record<TransportClass, BendRounding>>> = {
  road: { reach: 8, drift: 0.4 },
  rail: { reach: 12, drift: 0.1 },
  walk: { reach: 1.2, drift: 0.15 },
  water: { reach: 24, drift: 2 },
};

/** Shorter than this, a rounded bend is not worth the three samples it costs. */
const MIN_BEND_REACH = 0.05;

/** A turn whose half-angle has a sine under this (0.01°) is the line running straight on. */
const STRAIGHT = 1e-4;

/**
 * The bends of a path. An edge's path carries extra vertices along its straight runs (it is cut
 * into short pieces so its heights follow the ground), and those are not bends: a bend's room is
 * measured to the next vertex the line really turns at.
 */
interface PathBends {
  /** Sine of half the turn at each vertex; 0 where the path runs straight on, and at its ends. */
  readonly sharpness: Float64Array;
  /** Half the straight path from a bend to the nearer of its neighbours (a bend or a path end). */
  readonly room: Float64Array;
  /** The bend at or before each vertex, and the one at or after it; -1 where there is none. */
  readonly before: Int32Array;
  readonly after: Int32Array;
}

const pathBends = new WeakMap<TerrainLinePath, PathBends>();

function bendsOf(path: TerrainLinePath): PathBends {
  const cached = pathBends.get(path);
  if (cached !== undefined) return cached;
  const points = path.points;
  const count = points.length;
  const sharpness = new Float64Array(count);
  const room = new Float64Array(count);
  const before = new Int32Array(count).fill(-1);
  const after = new Int32Array(count).fill(-1);
  for (let j = 1; j < count - 1; j++) {
    const a = points[j - 1] as readonly [number, number];
    const v = points[j] as readonly [number, number];
    const b = points[j + 1] as readonly [number, number];
    const arriving = dmath.hypot(v[0] - a[0], v[1] - a[1]);
    const leaving = dmath.hypot(b[0] - v[0], b[1] - v[1]);
    if (arriving < 1e-6 || leaving < 1e-6) continue;
    const cos = dmath.clamp(
      ((v[0] - a[0]) * (b[0] - v[0]) + (v[1] - a[1]) * (b[1] - v[1])) / (arriving * leaving),
      -1,
      1,
    );
    const sine = dmath.sqrt((1 - cos) / 2);
    if (sine >= STRAIGHT) sharpness[j] = sine;
  }
  for (let j = 1; j < count; j++)
    before[j] = (sharpness[j] as number) > 0 ? j : (before[j - 1] as number);
  for (let j = count - 2; j >= 0; j--)
    after[j] = (sharpness[j] as number) > 0 ? j : (after[j + 1] as number);
  for (let j = 1; j < count - 1; j++) {
    if (sharpness[j] === 0) continue;
    const from = dmath.max(0, before[j - 1] as number);
    const next = after[j + 1] as number;
    const to = next < 0 ? count - 1 : next;
    const at = path.distances[j] ?? 0;
    room[j] = dmath.min(at - (path.distances[from] ?? 0), (path.distances[to] ?? at) - at) / 2;
  }
  const bends = { sharpness, room, before, after };
  pathBends.set(path, bends);
  return bends;
}

/**
 * The straight path an edge has at one of its ends before its first bend: its whole length when
 * it has none.
 */
export function straightRun(path: TerrainLinePath, atStart: boolean): number {
  const last = path.points.length - 1;
  if (last < 1) return 0;
  const bends = bendsOf(path);
  const bend = (atStart ? bends.after[0] : bends.before[last]) ?? -1;
  if (bend < 0) return path.length;
  const at = path.distances[bend] ?? 0;
  return atStart ? at : path.length - at;
}

/**
 * How far either side of a bend a lane of class `cls` leaves the mapped line to round it, given
 * the sine of half the turn angle and the straight path there is on each side (`room`). The curve
 * is a quadratic through the points `reach` before and after the vertex, tangent to the line at
 * both, so it passes `reach * sharpness / 2` inside the corner. 0 where the lane keeps the line.
 */
export function bendReach(cls: TransportClass, sharpness: number, room: number): number {
  const rounding = BEND_ROUNDING[cls];
  if (rounding === undefined || sharpness < STRAIGHT) return 0;
  const reach = dmath.min(dmath.min(rounding.reach, room), (2 * rounding.drift) / sharpness);
  return reach < MIN_BEND_REACH ? 0 : reach;
}

/** Edge-path distance of lane coordinate `s` (clamped to the lane). */
export function laneEdgeDistance(lane: TransportLane, edge: TransportEdge, s: number): number {
  const clamped = dmath.clamp(s, 0, lane.length);
  return lane.dir === 1 ? lane.trimStart + clamped : edge.path.length - lane.trimStart - clamped;
}

/** Lane coordinate of edge-path distance `d`. */
export function laneCoordinate(lane: TransportLane, edge: TransportEdge, d: number): number {
  return lane.dir === 1 ? d - lane.trimStart : edge.path.length - d - lane.trimStart;
}

/** Height of the edge surface at an edge-path distance. */
export function edgeHeight(edge: TransportEdge, d: number): number {
  const path = edge.path;
  const i = lineSegmentIndex(path, d);
  const d0 = path.distances[i] ?? 0;
  const d1 = path.distances[i + 1] ?? d0;
  const y0 = edge.ys[i] ?? 0;
  const y1 = edge.ys[i + 1] ?? y0;
  const t = d1 > d0 ? dmath.clamp((d - d0) / (d1 - d0), 0, 1) : 0;
  return y0 + (y1 - y0) * t;
}

/** Height of a lane's own surface at an edge-path distance (see `TransportLane.ys`). */
export function laneHeight(lane: TransportLane, edge: TransportEdge, d: number): number {
  const ys = lane.ys;
  if (ys === undefined) return edgeHeight(edge, d);
  const path = edge.path;
  const i = lineSegmentIndex(path, d);
  const d0 = path.distances[i] ?? 0;
  const d1 = path.distances[i + 1] ?? d0;
  const y0 = ys[i] ?? 0;
  const y1 = ys[i + 1] ?? y0;
  const t = d1 > d0 ? dmath.clamp((d - d0) / (d1 - d0), 0, 1) : 0;
  return y0 + (y1 - y0) * t;
}

/**
 * The rounded bend, if any, that covers edge-path distance `d` on this lane: position and travel
 * direction into `out`. False where the lane is on the mapped line (most of every lane).
 */
function sampleBend(lane: TransportLane, edge: TransportEdge, d: number, out: LaneSample): boolean {
  const path = edge.path;
  const last = path.points.length - 1;
  if (last < 2 || BEND_ROUNDING[lane.class] === undefined) return false;
  const bends = bendsOf(path);
  const segment = lineSegmentIndex(path, d);
  // The bend behind this point and the one ahead of it. Bends never overlap (each keeps to half
  // the straight path between it and its neighbours), so at most one of them reaches `d`.
  for (let side = 0; side < 2; side++) {
    const j = (side === 0 ? bends.before[segment] : bends.after[segment + 1]) ?? -1;
    if (j < 1 || j >= last) continue;
    const reach = bendReach(lane.class, bends.sharpness[j] ?? 0, bends.room[j] ?? 0);
    const at = path.distances[j] ?? 0;
    if (reach === 0 || dmath.abs(d - at) >= reach) continue;
    const offset = lane.dir * lane.offset;
    const a = sampleTerrainLine(path, at - reach, offset);
    const v = sampleTerrainLine(path, at, offset);
    const c = sampleTerrainLine(path, at + reach, offset);
    const inX = v.x - a.x;
    const inZ = v.z - a.z;
    const outX = c.x - v.x;
    const outZ = c.z - v.z;
    // A lane far inside a tight bend folds back on itself; leave that to the mapped line.
    if (inX * a.dx + inZ * a.dz <= 0 || outX * c.dx + outZ * c.dz <= 0) return false;
    const u = (d - at + reach) / (2 * reach);
    const tx = (1 - u) * inX + u * outX;
    const tz = (1 - u) * inZ + u * outZ;
    const length = dmath.hypot(tx, tz);
    if (length < 1e-9) return false;
    out.x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * v.x + u * u * c.x;
    out.z = (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * v.z + u * u * c.z;
    out.dx = (tx / length) * lane.dir;
    out.dz = (tz / length) * lane.dir;
    return true;
  }
  return false;
}

/**
 * How much of a lane sample a caller reads. Heights cost a search of the path each, and a grade
 * two more: `plan` leaves `y` and `grade` at 0 (a direction ahead, to slow for a curve), `point`
 * leaves `grade` at 0 (one of the two points a body rides on, which takes its pitch from both).
 */
export type LaneSampleDetail = 'plan' | 'point' | 'full';

/** Sample a lane at `s` within [0, length], writing into `out`. */
export function sampleLaneBody(
  lane: TransportLane,
  edge: TransportEdge,
  s: number,
  out: LaneSample,
  detail: LaneSampleDetail = 'full',
): LaneSample {
  const d = laneEdgeDistance(lane, edge, s);
  if (!sampleBend(lane, edge, d, out)) {
    const p = sampleTerrainLine(edge.path, d, lane.dir * lane.offset);
    out.x = p.x;
    out.z = p.z;
    out.dx = p.dx * lane.dir;
    out.dz = p.dz * lane.dir;
  }
  out.y = detail === 'plan' ? 0 : laneHeight(lane, edge, d) + lane.lift;
  if (detail !== 'full') {
    out.grade = 0;
    return out;
  }
  const ahead = laneHeight(lane, edge, dmath.clamp(d + lane.dir * 2, 0, edge.path.length));
  const behind = laneHeight(lane, edge, dmath.clamp(d - lane.dir * 2, 0, edge.path.length));
  out.grade = (ahead - behind) / 4;
  return out;
}

/** Point and tangent on a movement's connector at arc-length fraction `t` in [0, 1]. */
export function sampleConnector(move: LaneMovement, t: number, out: LaneSample): LaneSample {
  const u = dmath.clamp(t, 0, 1);
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  out.x = a * move.p0[0] + b * move.p1[0] + c * move.p2[0];
  out.y = a * move.p0[1] + b * move.p1[1] + c * move.p2[1];
  out.z = a * move.p0[2] + b * move.p1[2] + c * move.p2[2];
  let dx = 2 * (1 - u) * (move.p1[0] - move.p0[0]) + 2 * u * (move.p2[0] - move.p1[0]);
  let dz = 2 * (1 - u) * (move.p1[2] - move.p0[2]) + 2 * u * (move.p2[2] - move.p1[2]);
  const dy = 2 * (1 - u) * (move.p1[1] - move.p0[1]) + 2 * u * (move.p2[1] - move.p1[1]);
  const length = dmath.hypot(dx, dz);
  if (length > 1e-9) {
    dx /= length;
    dz /= length;
    out.grade = dy / length;
  } else {
    dx = move.p2[0] - move.p0[0];
    dz = move.p2[2] - move.p0[2];
    const l = dmath.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    out.grade = 0;
  }
  out.dx = dx;
  out.dz = dz;
  return out;
}

/** Arc length of a quadratic Bezier (8-chord approximation). */
export function connectorLength(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
): number {
  let total = 0;
  let px = p0[0];
  let pz = p0[2];
  for (let i = 1; i <= 8; i++) {
    const u = i / 8;
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    const x = a * p0[0] + b * p1[0] + c * p2[0];
    const z = a * p0[2] + b * p1[2] + c * p2[2];
    total += dmath.hypot(x - px, z - pz);
    px = x;
    pz = z;
  }
  return total;
}

/** A fresh sample record. */
export function laneSample(): LaneSample {
  return { x: 0, y: 0, z: 0, dx: 0, dz: 1, grade: 0 };
}

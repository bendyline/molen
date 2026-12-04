/**
 * Node groups â†’ junctions and movements. A node group is a node plus the node it is stitched to
 * across a tile border. For every lane arriving at the group this computes its outgoing
 * movements (turn class, target lane, connector curve), trims lanes back from junction cores, and
 * builds the junction record: arms in angular order, a conflict matrix between arm-pair
 * movements, a control type and signal phase groups.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import { isArterialRoad } from '@bendyline/molen-terrain/kernel';
import { bendReach, connectorLength, laneSample, sampleLaneBody, straightRun } from './sample';
import type {
  JunctionArm,
  JunctionControl,
  LaneMovement,
  LaneSample,
  TransportClass,
  TransportEdge,
  TransportJunction,
  TransportLane,
  TransportNode,
  TurnKind,
} from './types';

/** What the builder reads from and writes to the network. */
export interface GraphStore {
  readonly traffic: 'right' | 'left';
  node(id: string): TransportNode | undefined;
  edge(id: string): TransportEdge | undefined;
  lane(id: string): TransportLane | undefined;
  junction(id: string): TransportJunction | undefined;
  setJunction(junction: TransportJunction): void;
  deleteJunction(id: string): void;
  /** Whether a mapped traffic-signal point lies within `radius` of a point. */
  signalNear(x: number, z: number, radius: number, layer?: number): boolean;
  /** Stop and yield signs within `radius` of a point. */
  giveWayNear(
    x: number,
    z: number,
    radius: number,
    layer?: number,
  ): readonly { x: number; z: number; allWay?: boolean }[];
}

interface Arm {
  edge: TransportEdge;
  node: TransportNode;
  /** True when the arm leaves the node at the edge path's start. */
  atStart: boolean;
  dx: number;
  dz: number;
}

/** Monotone stand-in for atan2 in [0, 4): orders directions without transcendental math. */
export function pseudoAngle(dx: number, dz: number): number {
  const sum = dmath.abs(dx) + dmath.abs(dz);
  if (sum === 0) return 0;
  const p = dx / sum;
  return dz >= 0 ? 1 - p : 3 + p;
}

function armDirection(edge: TransportEdge, atStart: boolean): [number, number] {
  const path = edge.path;
  const reach = dmath.min(8, path.length / 2);
  const points = path.points;
  const origin = (atStart ? points[0] : points[points.length - 1]) as [number, number];
  // Walk to the point `reach` metres into the edge from this end.
  let target = origin;
  if (atStart) {
    for (let i = 1; i < points.length; i++) {
      target = points[i] as [number, number];
      if ((path.distances[i] as number) >= reach) break;
    }
  } else {
    for (let i = points.length - 2; i >= 0; i--) {
      target = points[i] as [number, number];
      if (path.length - (path.distances[i] as number) >= reach) break;
    }
  }
  const dx = target[0] - origin[0];
  const dz = target[1] - origin[1];
  const length = dmath.hypot(dx, dz) || 1;
  return [dx / length, dz / length];
}

function armsOf(store: GraphStore, group: readonly TransportNode[], cls: TransportClass): Arm[] {
  const arms: Arm[] = [];
  for (const node of group) {
    for (const edgeId of node.edges) {
      const edge = store.edge(edgeId);
      if (edge === undefined) continue;
      let hasClass = false;
      for (const laneId of edge.lanes)
        if (store.lane(laneId)?.class === cls) {
          hasClass = true;
          break;
        }
      if (!hasClass) continue;
      for (const atStart of [true, false]) {
        if ((atStart ? edge.from : edge.to) !== node.id) continue;
        if (arms.some((a) => a.edge === edge && a.atStart === atStart)) continue;
        const [dx, dz] = armDirection(edge, atStart);
        arms.push({ edge, node, atStart, dx, dz });
      }
    }
  }
  arms.sort(
    (a, b) =>
      pseudoAngle(a.dx, a.dz) - pseudoAngle(b.dx, b.dz) ||
      (a.edge.id < b.edge.id ? -1 : a.edge.id > b.edge.id ? 1 : 0) ||
      Number(a.atStart) - Number(b.atStart),
  );
  return arms;
}

function lanesAt(
  store: GraphStore,
  arm: Arm,
  cls: TransportClass,
  incoming: boolean,
): TransportLane[] {
  const out: TransportLane[] = [];
  for (const id of arm.edge.lanes) {
    const lane = store.lane(id);
    if (lane === undefined || lane.class !== cls) continue;
    // An arm at the path start receives backward lanes and emits forward lanes.
    const arriving = arm.atStart ? lane.dir === -1 : lane.dir === 1;
    if (arriving === incoming) out.push(lane);
  }
  out.sort((a, b) => a.index - b.index || (a.id < b.id ? -1 : 1));
  return out;
}

function classifyTurn(inDx: number, inDz: number, outDx: number, outDz: number): TurnKind {
  const dot = inDx * outDx + inDz * outDz;
  // +X east, +Z south: a positive cross product turns toward the travel's right.
  const cross = inDx * outDz - inDz * outDx;
  if (dot > 0.7) return 'straight';
  if (dot < -0.9) return 'uturn';
  return cross > 0 ? 'right' : 'left';
}

function segmentsCross(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number,
): boolean {
  const rx = bx - ax;
  const rz = bz - az;
  const sx = dx - cx;
  const sz = dz - cz;
  const denom = rx * sz - rz * sx;
  if (dmath.abs(denom) < 1e-12) return false;
  const wx = cx - ax;
  const wz = cz - az;
  const t = (wx * sz - wz * sx) / denom;
  const u = (wx * rz - wz * rx) / denom;
  return t > 0 && t < 1 && u > 0 && u < 1;
}

interface EndPoint {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
}

/** Lane end/start samples for one rebuild (every connector at a node reuses them). */
class EndCache {
  private readonly ends = new Map<string, EndPoint>();
  private readonly starts = new Map<string, EndPoint>();
  private readonly scratch: LaneSample = laneSample();
  constructor(private readonly store: GraphStore) {}

  private take(lane: TransportLane, s: number): EndPoint | undefined {
    const edge = this.store.edge(lane.edge);
    if (edge === undefined) return undefined;
    const p = sampleLaneBody(lane, edge, s, this.scratch);
    return { x: p.x, y: p.y, z: p.z, dx: p.dx, dz: p.dz };
  }

  end(lane: TransportLane): EndPoint | undefined {
    let p = this.ends.get(lane.id);
    if (p === undefined) {
      p = this.take(lane, lane.length);
      if (p !== undefined) this.ends.set(lane.id, p);
    }
    return p;
  }

  start(lane: TransportLane): EndPoint | undefined {
    let p = this.starts.get(lane.id);
    if (p === undefined) {
      p = this.take(lane, 0);
      if (p !== undefined) this.starts.set(lane.id, p);
    }
    return p;
  }
}

function roadWeight(turn: TurnKind, target: TransportEdge, drivingSide: 'right' | 'left'): number {
  const base =
    turn === 'straight'
      ? 3
      : turn === drivingSide
        ? 2
        : turn === 'left' || turn === 'right'
          ? 1.5
          : turn === 'merge'
            ? 2
            : 0.05;
  const kind =
    target.kind === 'service' || target.kind === 'living' ? 0.25 : target.speed >= 15 ? 1.4 : 1;
  return base * kind;
}

const MAX_CONFLICT_ARMS = 8;

/**
 * A node where two road edges meet end to end at an angle (a way whose tags change on a curve):
 * the road bends there as it does at a vertex inside an edge, but each edge's lanes end square to
 * their own edge. Left at that, on the inside of the bend the next lane starts behind the point
 * the last one ended at and the connector between them runs backwards, so each driving lane is
 * trimmed back from its own corner instead (see {@link bendTrim}).
 */
interface ThroughBend {
  /** Sine of half the turn angle. */
  readonly sharpness: number;
  /** Tangent of half the turn: how far a lane's corner shifts along the road per metre of offset. */
  readonly shift: number;
  /** Which way travel from arm 0 to arm 1 turns: 1 toward its right, -1 toward its left. */
  readonly sense: 1 | -1;
  /** Half the shorter of the two straight runs that meet at the node. */
  readonly room: number;
}

/** A turn under about 3° is taken as it comes; one over about 150° doubles back like a dead end. */
const MIN_BEND_SHARPNESS = 0.026;
const MIN_BEND_FLATNESS = 0.26;

/** The segment an edge leaves a node along: unit direction away from the node, and its length. */
function endSegment(edge: TransportEdge, atStart: boolean): [number, number, number] {
  const points = edge.path.points;
  const last = points.length - 1;
  const origin = (atStart ? points[0] : points[last]) as [number, number];
  const toward = (atStart ? points[1] : points[last - 1]) ?? origin;
  const dx = toward[0] - origin[0];
  const dz = toward[1] - origin[1];
  const length = dmath.hypot(dx, dz);
  return length > 1e-6 ? [dx / length, dz / length, length] : [0, 0, 0];
}

function throughBend(arms: readonly Arm[]): ThroughBend | undefined {
  const [first, second] = arms;
  if (arms.length !== 2 || first === undefined || second === undefined) return undefined;
  const a = endSegment(first.edge, first.atStart);
  const b = endSegment(second.edge, second.atStart);
  if (a[2] === 0 || b[2] === 0) return undefined;
  // Travel from the first arm to the second arrives against `a` and leaves along `b`.
  const cos = dmath.clamp(-(a[0] * b[0] + a[1] * b[1]), -1, 1);
  const sharpness = dmath.sqrt((1 - cos) / 2);
  const flatness = dmath.sqrt((1 + cos) / 2);
  if (sharpness < MIN_BEND_SHARPNESS || flatness < MIN_BEND_FLATNESS) return undefined;
  return {
    sharpness,
    shift: sharpness / flatness,
    sense: a[0] * b[1] - a[1] * b[0] < 0 ? 1 : -1,
    room:
      dmath.min(
        straightRun(first.edge.path, first.atStart),
        straightRun(second.edge.path, second.atStart),
      ) / 2,
  };
}

/**
 * How far a lane stops short of (or starts beyond) a through bend, so the connector between the
 * two edges' lanes is the same rounded corner a bend inside an edge gets: {@link bendReach} back
 * from the lane's own corner, which lies before the node on the inside of the bend and past it on
 * the outside.
 */
function bendTrim(
  bend: ThroughBend,
  arms: readonly Arm[],
  edge: TransportEdge,
  lane: TransportLane,
  arriving: boolean,
): number {
  // A forward lane ends at the edge's `to` and starts at its `from`.
  const atStart = arriving ? lane.dir === -1 : lane.dir === 1;
  const arm = arms.findIndex((x) => x.edge === edge && x.atStart === atStart);
  if (arm < 0) return 0;
  const sense = (arm === 0) === arriving ? bend.sense : -bend.sense;
  const reach = bendReach(lane.class, bend.sharpness, bend.room);
  return dmath.clamp(reach + lane.offset * sense * bend.shift, 0, edge.path.length * 0.45);
}

/**
 * Rebuild trims, movements and the junction record for a node group. Call it for every group
 * whose incident edges or stitching changed.
 */
export function rebuildNodeGroup(store: GraphStore, nodeIds: readonly string[]): void {
  const group = nodeIds
    .map((id) => store.node(id))
    .filter((n): n is TransportNode => n !== undefined);
  if (group.length === 0) return;
  const groupIds = new Set(group.map((n) => n.id));
  const junctionId = [...groupIds].sort()[0] as string;
  for (const id of groupIds) if (id !== junctionId) store.deleteJunction(id);

  const roadArms = armsOf(store, group, 'road');
  const isJunction = roadArms.length >= 3;
  let maxWidth = 0;
  for (const arm of roadArms) maxWidth = dmath.max(maxWidth, arm.edge.width);
  const radius = isJunction ? dmath.min(18, maxWidth / 2 + 1.5) : 0;

  // Trim lanes on road edges back from the core (sidewalks included, so crossings form), and
  // driving lanes back from a bend between two edges.
  const bend = throughBend(roadArms);
  const touched = new Set<TransportEdge>();
  for (const node of group)
    for (const edgeId of node.edges) {
      const edge = store.edge(edgeId);
      if (edge !== undefined) touched.add(edge);
    }
  for (const edge of touched) {
    const trim = edge.class === 'road' ? dmath.min(radius, edge.path.length * 0.45) : 0;
    for (const laneId of edge.lanes) {
      const lane = store.lane(laneId);
      if (lane === undefined) continue;
      // Forward lanes start at `from`; the lane end at this group gets the trim.
      const startHere = groupIds.has(lane.dir === 1 ? edge.from : edge.to);
      const endHere = groupIds.has(lane.dir === 1 ? edge.to : edge.from);
      const bends = bend !== undefined && lane.class === 'road';
      if (startHere) lane.trimStart = bends ? bendTrim(bend, roadArms, edge, lane, false) : trim;
      if (endHere) lane.trimEnd = bends ? bendTrim(bend, roadArms, edge, lane, true) : trim;
      lane.length = dmath.max(0.1, edge.path.length - lane.trimStart - lane.trimEnd);
    }
  }

  // Junction record.
  let junction: TransportJunction | undefined;
  if (isJunction) {
    junction = buildJunction(store, junctionId, group, roadArms, radius);
    store.setJunction(junction);
  } else {
    store.deleteJunction(junctionId);
  }

  const cache = new EndCache(store);
  buildRoadMovements(store, cache, roadArms, junction);
  buildRailMovements(store, cache, armsOf(store, group, 'rail'));
  buildWaterMovements(store, cache, armsOf(store, group, 'water'));
  buildWalkMovements(store, cache, armsOf(store, group, 'walk'), roadArms, junction, maxWidth);
}

function buildJunction(
  store: GraphStore,
  id: string,
  group: readonly TransportNode[],
  arms: readonly Arm[],
  radius: number,
): TransportJunction {
  let cx = 0;
  let cz = 0;
  for (const node of group) {
    cx += node.x;
    cz += node.z;
  }
  cx /= group.length;
  cz /= group.length;
  const n = arms.length;
  // Each arm has an entry and an exit point on the core's rim; movements are chords between
  // them and two movements conflict when their chords cross.
  const rim: { angle: number; arm: number; exit: boolean }[] = [];
  arms.forEach((arm, k) => {
    const side = arm.edge.drivingSide === 'right' ? 1 : -1;
    const bx = arm.node.x + arm.dx * radius - cx;
    const bz = arm.node.z + arm.dz * radius - cz;
    const q = arm.edge.width / 4;
    // Right of the inbound travel (-dir) is (dz, -dx); right of outbound (dir) is (-dz, dx).
    rim.push({
      angle: pseudoAngle(bx + side * arm.dz * q, bz - side * arm.dx * q),
      arm: k,
      exit: false,
    });
    rim.push({
      angle: pseudoAngle(bx - side * arm.dz * q, bz + side * arm.dx * q),
      arm: k,
      exit: true,
    });
  });
  rim.sort((a, b) => a.angle - b.angle || a.arm - b.arm || Number(a.exit) - Number(b.exit));
  const entryPos = new Array<number>(n).fill(0);
  const exitPos = new Array<number>(n).fill(0);
  rim.forEach((p, i) => {
    if (p.exit) exitPos[p.arm] = i;
    else entryPos[p.arm] = i;
  });
  const m = rim.length;
  const between = (x: number, a: number, b: number): boolean =>
    x !== a && (x - a + m) % m < (b - a + m) % m;
  const keys = n * n;
  const conflicts = new Uint8Array(keys * keys);
  const capped = n > MAX_CONFLICT_ARMS;
  for (let i1 = 0; i1 < n; i1++)
    for (let o1 = 0; o1 < n; o1++)
      for (let i2 = 0; i2 < n; i2++)
        for (let o2 = 0; o2 < n; o2++) {
          const a = i1 * n + o1;
          const b = i2 * n + o2;
          let conflict: boolean;
          if (i1 === i2) conflict = false;
          else if (capped || o1 === o2 || i1 === o1 || i2 === o2) conflict = true;
          else {
            const p = entryPos[i1] as number;
            const q = exitPos[o1] as number;
            conflict =
              between(entryPos[i2] as number, p, q) !== between(exitPos[o2] as number, p, q);
          }
          conflicts[a * keys + b] = conflict ? 1 : 0;
        }

  // Opposing arms share a signal phase.
  const junctionArms: JunctionArm[] = arms.map((arm) => ({
    edge: arm.edge.id,
    node: arm.node.id,
    dx: arm.dx,
    dz: arm.dz,
    width: arm.edge.width,
    kind: arm.edge.kind,
    link: arm.edge.link,
    group: -1,
  }));
  let groups = 0;
  for (let i = 0; i < n; i++) {
    const arm = junctionArms[i] as JunctionArm;
    if (arm.group >= 0) continue;
    arm.group = groups;
    let best = -1;
    let bestDot = -0.7;
    for (let j = i + 1; j < n; j++) {
      const other = junctionArms[j] as JunctionArm;
      if (other.group >= 0) continue;
      const dot = arm.dx * other.dx + arm.dz * other.dz;
      if (dot < bestDot) {
        bestDot = dot;
        best = j;
      }
    }
    if (best >= 0) (junctionArms[best] as JunctionArm).group = groups;
    groups++;
  }

  const major = arms.filter((a) => isArterialRoad(a.edge.kind, a.edge.width)).length;
  const minor = arms.filter(
    (a) => a.edge.kind === 'service' || a.edge.kind === 'living' || a.edge.link,
  ).length;
  // A stop or yield sign makes the arm it stands on give way.
  let signed = 0;
  for (const sign of store.giveWayNear(cx, cz, radius + 20, group[0]?.layer)) {
    const sx = sign.x - cx;
    const sz = sign.z - cz;
    const length = dmath.hypot(sx, sz);
    if (sign.allWay && length <= 4) {
      for (const arm of junctionArms) {
        if (!arm.yields) signed++;
        arm.yields = true;
      }
      continue;
    }
    let best: JunctionArm | undefined;
    let bestDot = Number.NEGATIVE_INFINITY;
    for (const arm of junctionArms) {
      const dot = length > 1e-6 ? (arm.dx * sx + arm.dz * sz) / length : 0;
      if (dot > bestDot) {
        bestDot = dot;
        best = arm;
      }
    }
    if (best !== undefined && best.yields !== true) {
      best.yields = true;
      signed++;
    }
  }
  let control: JunctionControl = 'none';
  if (
    groups >= 2 &&
    (store.signalNear(cx, cz, radius + 20, group[0]?.layer) ||
      (n >= 4 && major >= 4 && signed === 0))
  )
    control = 'signal';
  else if ((minor > 0 && minor < n) || signed > 0) control = 'yield';
  return {
    id,
    x: cx,
    z: cz,
    nodes: group.map((node) => node.id),
    arms: junctionArms,
    control,
    radius,
    conflicts,
    groups,
  };
}

/**
 * A turn that doubles back with no corner to round: a dead end's turnaround onto the lane beside
 * it (their tangents never meet), or a junction turn so sharp that its two lanes overlap and the
 * chord between them runs backwards. Such a connector bows out past the lane end and back.
 *
 * The control point lies `TURNBACK_BOW` of the gap between the two lanes past their midpoint, and
 * at least `MIN_TURNBACK_BOW` metres; the loop itself reaches half that. A shallow loop is the
 * gentle one: it takes the square corners off the path a car's axles follow, where a deep one
 * tightens into a hairpin at its far end and carries the car off the end of the road.
 */
const TURNBACK_BOW = 0.5;
const MIN_TURNBACK_BOW = 1.5;
/** Cosine of the turn (about 100°) past which a turn with no corner is bowed, not left a chord. */
const TURNBACK_COS = -0.2;

function movement(
  cache: EndCache,
  from: TransportLane,
  to: TransportLane,
  turn: TurnKind,
  weight: number,
  junction: TransportJunction | undefined,
  key: number,
  crosses?: number[],
): LaneMovement | undefined {
  const a = cache.end(from);
  const b = cache.start(to);
  if (a === undefined || b === undefined) return undefined;
  const wx = b.x - a.x;
  const wz = b.z - a.z;
  const span = dmath.hypot(wx, wz);
  const cross = a.dx * b.dz - a.dz * b.dx;
  let p1: [number, number, number] = [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2];
  // Where the two tangents meet: `t` ahead of the lane end, `u` short of the next lane's start.
  // It makes a corner only between the two. Behind the lane end, or past the start (two lanes
  // nearly in line but a little to one side of each other), the curve through it would overshoot
  // and double back, so those keep the straight chord.
  const t = dmath.abs(cross) > 0.05 ? (wx * b.dz - wz * b.dx) / cross : -1;
  const u = dmath.abs(cross) > 0.05 ? (wz * a.dx - wx * a.dz) / cross : -1;
  const corner = span > 0.01 && t > 0 && t < span * 2 && u > 0 && u < span * 2;
  const back = a.dx * b.dx + a.dz * b.dz < TURNBACK_COS;
  if (from.class === 'road' && span > 0.01 && (turn === 'uturn' || (back && !corner))) {
    // Out along the way both lanes point away from: straight on, at a dead end.
    const ox = a.dx - b.dx;
    const oz = a.dz - b.dz;
    const bow = dmath.max(span * TURNBACK_BOW, MIN_TURNBACK_BOW) / (dmath.hypot(ox, oz) || 1);
    p1[0] += ox * bow;
    p1[2] += oz * bow;
  } else if (corner) {
    p1 = [a.x + a.dx * t, (a.y + b.y) / 2, a.z + a.dz * t];
  }
  const p0: [number, number, number] = [a.x, a.y, a.z];
  const p2: [number, number, number] = [b.x, b.y, b.z];
  const move: Mutable<LaneMovement> = {
    to: to.id,
    turn,
    key,
    weight,
    p0,
    p1,
    p2,
    length: span < 1e-4 ? 0 : connectorLength(p0, p1, p2),
  };
  if (junction !== undefined) move.junction = junction.id;
  if (crosses !== undefined && crosses.length > 0) move.crosses = crosses;
  return move;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

function buildRoadMovements(
  store: GraphStore,
  cache: EndCache,
  arms: readonly Arm[],
  junction: TransportJunction | undefined,
): void {
  const n = arms.length;
  arms.forEach((inArm, i) => {
    const left = inArm.edge.drivingSide === 'left';
    const incoming = lanesAt(store, inArm, 'road', true);
    const nIn = incoming.length;
    for (const lane of incoming) {
      const moves: LaneMovement[] = [];
      const inDx = -inArm.dx;
      const inDz = -inArm.dz;
      const fallback: { lane: TransportLane; turn: TurnKind; o: number }[] = [];
      arms.forEach((outArm, o) => {
        if (outArm === inArm) return;
        const outgoing = lanesAt(store, outArm, 'road', false);
        const k = outgoing.length;
        if (k === 0) return;
        let turn = classifyTurn(inDx, inDz, outArm.dx, outArm.dz);
        if (turn === 'uturn') return;
        if (n === 2) turn = 'straight';
        const nearest = outgoing[dmath.min(lane.index, k - 1)] as TransportLane;
        fallback.push({ lane: nearest, turn, o });
        const outer = lane.index === nIn - 1;
        const inner = lane.index === 0;
        const nearSide = left ? 'left' : 'right';
        let target: TransportLane | undefined;
        if (turn === 'straight') target = nearest;
        else if (turn === nearSide && outer) target = outgoing[k - 1];
        else if (turn !== nearSide && inner) target = outgoing[0];
        if (target === undefined) return;
        const moveTurn: TurnKind = inArm.edge.link && turn === 'straight' ? 'merge' : turn;
        const move = movement(
          cache,
          lane,
          target,
          moveTurn,
          roadWeight(moveTurn, outArm.edge, inArm.edge.drivingSide),
          n >= 3 ? junction : undefined,
          i * n + o,
        );
        if (move !== undefined) moves.push(move);
      });
      if (moves.length === 0)
        for (const f of fallback) {
          const move = movement(
            cache,
            lane,
            f.lane,
            f.turn,
            roadWeight(f.turn, store.edge(f.lane.edge) ?? inArm.edge, inArm.edge.drivingSide),
            n >= 3 ? junction : undefined,
            i * n + f.o,
          );
          if (move !== undefined) moves.push(move);
        }
      if (moves.length === 0) {
        // Dead end: turn around onto the innermost lane back along the same edge.
        const back = lanesAt(store, inArm, 'road', false)[0];
        if (back !== undefined) {
          const move = movement(cache, lane, back, 'uturn', 0.05, undefined, i * n + i);
          if (move !== undefined) moves.push(move);
        }
      }
      lane.next = moves;
    }
  });
}

/** Keep ferry services separate from navigation channels even where their lines intersect. */
function buildWaterMovements(store: GraphStore, cache: EndCache, arms: readonly Arm[]): void {
  for (const inArm of arms) {
    for (const lane of lanesAt(store, inArm, 'water', true)) {
      const moves: LaneMovement[] = [];
      for (const outArm of arms) {
        if (outArm === inArm || outArm.edge.kind !== inArm.edge.kind) continue;
        for (const target of lanesAt(store, outArm, 'water', false)) {
          const move = movement(cache, lane, target, 'straight', 1, undefined, 0);
          if (move !== undefined) moves.push(move);
        }
      }
      if (moves.length === 0) {
        const back = lanesAt(store, inArm, 'water', false)[0];
        if (back !== undefined) {
          const move = movement(cache, lane, back, 'uturn', 1, undefined, 0);
          if (move !== undefined) moves.push(move);
        }
      }
      lane.next = moves;
    }
  }
}

function buildRailMovements(store: GraphStore, cache: EndCache, arms: readonly Arm[]): void {
  for (const inArm of arms) {
    for (const lane of lanesAt(store, inArm, 'rail', true)) {
      const moves: LaneMovement[] = [];
      for (const outArm of arms) {
        if (outArm === inArm) continue;
        const dot = -inArm.dx * outArm.dx + -inArm.dz * outArm.dz;
        if (dot < 0.3) continue;
        for (const target of lanesAt(store, outArm, 'rail', false)) {
          const move = movement(cache, lane, target, 'straight', dot > 0.9 ? 1 : 0.5, undefined, 0);
          if (move !== undefined) moves.push(move);
        }
      }
      if (moves.length === 0) {
        const back = lanesAt(store, inArm, 'rail', false)[0];
        if (back !== undefined) {
          const move = movement(cache, lane, back, 'uturn', 1, undefined, 0);
          if (move !== undefined) moves.push(move);
        }
      }
      lane.next = moves;
    }
  }
}

function buildWalkMovements(
  store: GraphStore,
  cache: EndCache,
  arms: readonly Arm[],
  roadArms: readonly Arm[],
  junction: TransportJunction | undefined,
  maxRoadWidth: number,
): void {
  const reach = junction !== undefined ? maxRoadWidth + 6 : 3.5;
  const radius = junction?.radius ?? 0;
  const outgoing = new Map<Arm, TransportLane[]>();
  for (const arm of arms) outgoing.set(arm, lanesAt(store, arm, 'walk', false));
  for (const inArm of arms) {
    for (const lane of lanesAt(store, inArm, 'walk', true)) {
      const edge = store.edge(lane.edge);
      const end = cache.end(lane);
      if (edge === undefined || end === undefined) continue;
      const ex = end.x;
      const ez = end.z;
      const moves: LaneMovement[] = [];
      let reverse: TransportLane | undefined;
      let reverseDistance = Number.POSITIVE_INFINITY;
      for (const outArm of arms) {
        for (const target of outgoing.get(outArm) ?? []) {
          const start = cache.start(target);
          if (start === undefined) continue;
          const distance = dmath.hypot(start.x - ex, start.z - ez);
          const sameSide =
            edge.class !== 'road' ||
            dmath.sign(target.dir * target.offset) === dmath.sign(lane.dir * lane.offset);
          if (outArm === inArm && sameSide) {
            // Back along the same footway: only as a last resort.
            if (distance < reverseDistance) {
              reverseDistance = distance;
              reverse = target;
            }
            continue;
          }
          if (distance > reach) continue;
          const crosses: number[] = [];
          roadArms.forEach((roadArm, k) => {
            const tip = radius + roadArm.edge.width + 2;
            if (
              segmentsCross(
                ex,
                ez,
                start.x,
                start.z,
                roadArm.node.x,
                roadArm.node.z,
                roadArm.node.x + roadArm.dx * tip,
                roadArm.node.z + roadArm.dz * tip,
              )
            )
              crosses.push(k);
          });
          if (crosses.length > 1) continue;
          if (crosses.length > 0 && junction === undefined) continue;
          const turn = classifyTurn(-inArm.dx, -inArm.dz, outArm.dx, outArm.dz);
          const move = movement(
            cache,
            lane,
            target,
            turn,
            crosses.length > 0 ? 0.6 : 1,
            crosses.length > 0 ? junction : undefined,
            crosses[0] ?? 0,
            crosses,
          );
          if (move !== undefined) moves.push(move);
        }
      }
      if (moves.length === 0 && reverse !== undefined) {
        const move = movement(cache, lane, reverse, 'uturn', 0.05, undefined, 0);
        if (move !== undefined) moves.push(move);
      }
      lane.next = moves;
    }
  }
}

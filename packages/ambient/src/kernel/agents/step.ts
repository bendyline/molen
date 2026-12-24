/**
 * The per-tick agent step. Everything it needs is rebuilt from components each tick (lane
 * occupancy, junction grants, armed crossings), so world state plus the network fully determine
 * the next tick and a keyframe restores exactly.
 *
 * Order: gather → occupancy → armed crossings → junction grants → cars → pedestrians → trains
 * (leads, then their cars) → vessels → aircraft → write changed agents and transforms.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import { Transform, type TransformData, type World } from '@bendyline/molen-kernel/world';
import { type SnowCoverData, snowCoverAt, snowWalkingPace } from '@bendyline/molen-schema';
import { AmbientAgent, type AmbientAgentData } from '../components';
import type { Closures } from '../graph/closures';
import type { TransportNetwork } from '../graph/network';
import { laneCoordinate, laneEdgeDistance, laneSample } from '../graph/sample';
import type {
  LaneMovement,
  LaneSample,
  TransportEdge,
  TransportJunction,
  TransportLane,
} from '../graph/types';
import { fnv1a, q4, unit01 } from '../ids';
import type { AmbientPolicy } from '../spawn/policy';
import { idmAcceleration, stoppingDistance } from './idm';
import {
  agentPose,
  agentRotation,
  agentSample,
  chooseNext,
  chooseVesselNext,
  consistOffset,
  routeSample,
  sampleOnLane,
} from './pose';
import { allRed, type SignalTiming, signalColor, signalTiming } from './signals';

export { agentRotation, agentSample, chooseNext, chooseVesselNext } from './pose';

/** A solid thing agents must not drive into (the player's car, a parked aircraft). */
export interface AmbientSolid {
  x: number;
  z: number;
  radius: number;
  /**
   * It is a rail car (a circle of its width, one of a row along it): trains stop for it too. They
   * pass any other solid, which keeps off the rails.
   */
  rail?: boolean;
  /** Height, meters: a train passes over or under a rail car 4 m or more above or below it. */
  y?: number;
  /** Velocity on the ground, m/s, for a train to follow a moving one. Default standing. */
  velocity?: readonly [number, number];
}

export interface AgentEnv {
  net: TransportNetwork;
  policy: AmbientPolicy;
  tick: number;
  tickRate: number;
  dt: number;
  /** Solids cars yield to (queried from the world by the caller). */
  solids: readonly AmbientSolid[];
  /** The weather's lying snow: pedestrians wade through it more slowly. */
  snowCover?: SnowCoverData;
  /** Ground closed to traffic: drivers and walkers stop at its edge. */
  closures?: Closures;
}

/** Share of lying snow left on a footway: trodden down, but not ploughed like a road. */
const FOOTWAY_SNOW = 0.5;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

interface Ref {
  id: string;
  a: Readonly<AmbientAgentData>;
  w: Mutable<AmbientAgentData>;
  lane: TransportLane | undefined;
  edge: TransportEdge | undefined;
  slot: number;
  teleport: boolean;
}

/** Lanes behind it a road vehicle remembers: enough for a long bus across a run of short ones. */
const CAR_TRAIL = 3;

const TURN_SPEED: Readonly<Record<string, number>> = {
  left: 7,
  right: 5.5,
  uturn: 3,
  merge: 12,
  straight: 99,
};

const timings = new WeakMap<TransportJunction, SignalTiming>();
function timingOf(junction: TransportJunction, tickRate: number): SignalTiming {
  let timing = timings.get(junction);
  if (timing === undefined) {
    timing = signalTiming(junction, tickRate);
    timings.set(junction, timing);
  }
  return timing;
}

/** Advance every ambient agent one tick. */
export function stepAgents(world: World, env: AgentEnv): void {
  const { net } = env;
  const refs: Ref[] = [];
  for (const [id, a] of world.query(AmbientAgent)) {
    const lane = a.air === undefined ? net.lane(a.lane) : undefined;
    refs.push({
      id,
      a,
      w: { ...a },
      lane,
      edge: lane !== undefined ? net.edge(lane.edge) : undefined,
      slot: 0,
      teleport: false,
    });
  }

  // Lane occupancy, sorted by position along the lane.
  const occupancy = new Map<string, Ref[]>();
  for (const ref of refs) {
    if (ref.lane === undefined) continue;
    const list = occupancy.get(ref.lane.id);
    if (list === undefined) occupancy.set(ref.lane.id, [ref]);
    else list.push(ref);
  }
  for (const list of occupancy.values()) {
    list.sort((x, y) => x.a.s - y.a.s || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
    list.forEach((ref, i) => {
      ref.slot = i;
    });
  }

  // Pedestrians on crossings and trains near level crossings arm road stops; pedestrians on
  // junction crossings block car movements into and out of the crossed arm.
  const armed = new Set<string>();
  const crossingArms = new Map<string, Set<number>>();
  for (const ref of refs) {
    const { a, lane, edge } = ref;
    if (lane === undefined || edge === undefined) continue;
    if (a.kind === 'pedestrian') {
      if (a.s < 0) {
        const move = net.movement(a.prev, a.lane);
        if (move?.junction !== undefined && move.crosses !== undefined) {
          let arms = crossingArms.get(move.junction);
          if (arms === undefined) {
            arms = new Set();
            crossingArms.set(move.junction, arms);
          }
          for (const k of move.crosses) arms.add(k);
        }
      }
      if (edge.kind === 'crossing') for (const c of net.crossingsOf(edge.id)) armed.add(c.id);
    } else if (a.kind === 'train') {
      const d = laneEdgeDistance(lane, edge, a.s);
      for (const c of net.crossingsOf(edge.id))
        if (c.kind === 'level-crossing' && dmath.abs(d - c.otherS) < 90) armed.add(c.id);
    }
  }

  const granted = junctionGrants(refs, crossingArms, env);
  const rails = railBodies(refs, env);
  const consistSize = new Map<string, number>();
  for (const ref of refs)
    if (ref.a.consist !== undefined)
      consistSize.set(ref.a.consist, (consistSize.get(ref.a.consist) ?? 0) + 1);

  for (const ref of refs) {
    if (ref.lane === undefined || ref.edge === undefined) continue;
    if (ref.a.kind === 'car') stepRoad(ref, occupancy, granted, armed, env);
    else if (ref.a.kind === 'boat') stepVessel(ref, occupancy, env);
    else if (ref.a.kind === 'pedestrian') stepWalker(ref, occupancy, env);
    else if (ref.a.kind === 'train' && ref.a.consist === undefined)
      stepTrainLead(ref, occupancy, env, consistSize.get(ref.id) ?? 0, rails);
  }
  // Train cars follow their (already moved) lead.
  const byId = new Map<string, Ref>();
  for (const ref of refs) byId.set(ref.id, ref);
  for (const ref of refs) {
    if (ref.a.kind !== 'train' || ref.a.consist === undefined) continue;
    const lead = byId.get(ref.a.consist);
    if (lead !== undefined) placeTrainCar(ref, lead, env);
  }
  for (const ref of refs) if (ref.a.air !== undefined) stepAircraft(ref, env);

  // Write back what changed.
  const sample = laneSample();
  for (const ref of refs) {
    const { a, w } = ref;
    w.s = q4(w.s);
    w.speed = q4(w.speed);
    if (!agentChanged(a, w) && !ref.teleport) continue;
    world.set(ref.id, AmbientAgent, w);
    const lead = w.consist !== undefined ? byId.get(w.consist)?.w : undefined;
    if (agentPose(net, w, sample, lead) === undefined) continue;
    const current = world.get(ref.id, Transform);
    const pos: [number, number, number] = [q4(sample.x), q4(sample.y), q4(sample.z)];
    const rot = agentRotation(sample, w.kind !== 'pedestrian');
    const next: TransformData = {
      pos,
      rot: [q4(rot[0]), q4(rot[1]), q4(rot[2]), q4(rot[3])],
      ...(current?.scale !== undefined ? { scale: current.scale } : {}),
      ...(ref.teleport ? { teleport: true } : {}),
    };
    world.set(ref.id, Transform, next);
  }
}

function agentChanged(a: Readonly<AmbientAgentData>, w: AmbientAgentData): boolean {
  return (
    a.s !== w.s ||
    a.speed !== w.speed ||
    a.lane !== w.lane ||
    a.state !== w.state ||
    a.next !== w.next ||
    a.prev !== w.prev ||
    a.served !== w.served ||
    a.hidden !== w.hidden ||
    a.trail !== w.trail
  );
}

function setState(
  w: Mutable<AmbientAgentData>,
  state: AmbientAgentData['state'],
  tick: number,
): void {
  if (w.state !== state) {
    w.state = state;
    w.since = tick;
  }
}

/** Move to the next lane(s) while `s` runs past the lane end. */
function advanceLanes(ref: Ref, env: AgentEnv): void {
  const { net } = env;
  const w = ref.w;
  let lane = ref.lane as TransportLane;
  for (let guard = 0; guard < 8 && w.s >= lane.length; guard++) {
    if (w.next === undefined) {
      w.s = lane.length;
      w.speed = 0;
      return;
    }
    const move = net.movement(lane.id, w.next);
    const nextLane = net.lane(w.next);
    if (move === undefined || nextLane === undefined) {
      delete w.next;
      w.s = lane.length;
      w.speed = 0;
      return;
    }
    w.s = w.s - lane.length - move.length;
    // The lanes behind: a train's cars ride them, and a road vehicle's rear axle does where the
    // lane it has just left is shorter than its wheelbase (the gap in a dual carriageway).
    if (w.kind === 'train' ? w.consist === undefined : w.kind === 'car')
      w.trail = [lane.id, ...(w.trail ?? [])].slice(0, w.kind === 'train' ? 6 : CAR_TRAIL);
    w.prev = lane.id;
    w.lane = nextLane.id;
    w.hops += 1;
    const chosen =
      w.kind === 'boat'
        ? chooseVesselNext(net, nextLane, w.seed, w.hops, w.width, w.length)
        : chooseNext(env.closures?.open(w.kind, nextLane) ?? nextLane, w.seed, w.hops);
    if (w.kind === 'boat') delete w.served;
    if (chosen === undefined) delete w.next;
    else w.next = chosen;
    lane = nextLane;
    ref.lane = nextLane;
    ref.edge = net.edge(nextLane.edge);
    if (ref.edge !== undefined) {
      if (ref.edge.tunnel && ref.edge.bored !== true) w.hidden = true;
      else delete w.hidden;
    }
  }
}

interface Approach {
  ref: Ref;
  move: LaneMovement;
  distance: number;
  committed: boolean;
  minor: boolean;
}

function junctionGrants(
  refs: readonly Ref[],
  crossingArms: ReadonlyMap<string, Set<number>>,
  env: AgentEnv,
): Set<string> {
  const { net, policy } = env;
  const occupied = new Map<string, number[]>();
  const approaches = new Map<string, Approach[]>();
  for (const ref of refs) {
    const { a, lane } = ref;
    if (a.kind !== 'car' || lane === undefined) continue;
    if (a.s < 0) {
      const inMove = net.movement(a.prev, a.lane);
      if (inMove?.junction !== undefined) {
        const list = occupied.get(inMove.junction);
        if (list === undefined) occupied.set(inMove.junction, [inMove.key]);
        else list.push(inMove.key);
      }
    }
    if (a.next === undefined) continue;
    const move = net.movement(a.lane, a.next);
    if (move?.junction === undefined || env.closures?.blocks('car', move)) continue;
    const distance = lane.length - a.s - a.length / 2;
    const horizon = stoppingDistance(a.speed, policy.driver.brake) + a.speed * 2 + 6;
    if (distance > horizon) continue;
    const committed = distance < stoppingDistance(a.speed, policy.driver.brake * 1.6) - 0.2;
    const inEdge = ref.edge;
    const minor =
      inEdge !== undefined &&
      (inEdge.kind === 'service' || inEdge.kind === 'living' || inEdge.link);
    const list = approaches.get(move.junction);
    const entry = { ref, move, distance, committed, minor };
    if (list === undefined) approaches.set(move.junction, [entry]);
    else list.push(entry);
  }
  const granted = new Set<string>();
  const deadlockTicks = policy.deadlockSeconds * env.tickRate;
  for (const id of [...approaches.keys()].sort()) {
    const junction = net.junction(id);
    const list = approaches.get(id) as Approach[];
    if (junction === undefined) {
      for (const entry of list) granted.add(entry.ref.id);
      continue;
    }
    const n = junction.arms.length;
    const keys = n * n;
    const inside = occupied.get(id) ?? [];
    const taken = [...inside];
    const walkers = crossingArms.get(id);
    const timing = junction.control === 'signal' ? timingOf(junction, env.tickRate) : undefined;
    const penalty = junction.control === 'yield' ? 25 : 0;
    const gives = (x: Approach): number =>
      x.minor || junction.arms[dmath.floor(x.move.key / n)]?.yields === true ? penalty : 0;
    list.sort(
      (x, y) =>
        Number(y.committed) - Number(x.committed) ||
        x.distance + gives(x) - (y.distance + gives(y)) ||
        (x.ref.id < y.ref.id ? -1 : 1),
    );
    const conflictsWith = (set: readonly number[], key: number): boolean => {
      for (const other of set) if (junction.conflicts[other * keys + key] === 1) return true;
      return false;
    };
    for (const entry of list) {
      const key = entry.move.key;
      const inArm = dmath.floor(key / n);
      const outArm = key % n;
      if (entry.committed) {
        granted.add(entry.ref.id);
        taken.push(key);
        continue;
      }
      let signalOk = true;
      if (timing !== undefined) {
        const arm = junction.arms[inArm];
        signalOk =
          arm !== undefined &&
          signalColor(junction, arm.group, env.tick, env.tickRate, timing) === 'green';
      }
      const blocked = walkers !== undefined && (walkers.has(outArm) || walkers.has(inArm));
      let ok = signalOk && !blocked && !conflictsWith(taken, key);
      if (
        !ok &&
        signalOk &&
        !blocked &&
        entry.ref.a.state === 'wait' &&
        env.tick - entry.ref.a.since > deadlockTicks &&
        !conflictsWith(inside, key)
      )
        ok = true;
      if (ok) {
        granted.add(entry.ref.id);
        taken.push(key);
      }
    }
  }
  return granted;
}

function leaderOnLane(ref: Ref, occupancy: ReadonlyMap<string, Ref[]>): Ref | undefined {
  const list = occupancy.get(ref.a.lane);
  if (list === undefined) return undefined;
  return list[ref.slot + 1];
}

function firstOnLane(laneId: string, occupancy: ReadonlyMap<string, Ref[]>): Ref | undefined {
  return occupancy.get(laneId)?.[0];
}

/** Whether a movement is the road simply continuing: no junction to cross, no turning back. */
function carriesOn(move: LaneMovement | undefined): boolean {
  return move !== undefined && move.junction === undefined && move.turn !== 'uturn';
}

function stepRoad(
  ref: Ref,
  occupancy: ReadonlyMap<string, Ref[]>,
  granted: ReadonlySet<string>,
  armed: ReadonlySet<string>,
  env: AgentEnv,
): void {
  const { net, policy, dt } = env;
  const { a, w } = ref;
  const lane = ref.lane as TransportLane;
  const edge = ref.edge as TransportEdge;
  const p = policy.driver;
  const factor = 0.88 + 0.24 * unit01(a.seed, 1);
  let v0 = edge.speed * factor;
  const remaining = lane.length - a.s;
  const move = a.next !== undefined ? net.movement(a.lane, a.next) : undefined;
  if (move !== undefined && remaining < 35)
    v0 = dmath.min(v0, (TURN_SPEED[move.turn] ?? 99) + dmath.max(0, remaining - 8) * 0.3);
  const inMove = a.s < 0 ? net.movement(a.prev, a.lane) : undefined;
  if (inMove !== undefined) v0 = dmath.min(v0, TURN_SPEED[inMove.turn] ?? 99);
  // Curvature ahead: along the lane body and, where the road carries on into another edge with
  // no junction between them, round the bend the two meet at. Junction turns have their own speeds.
  const onward = carriesOn(move);
  if (a.s >= 0 ? remaining > 4 || onward : carriesOn(inMove)) {
    const here = routeSample(net, a, a.s, scratchA, 'plan');
    const reach = onward ? 12 : dmath.min(12, remaining);
    const ahead = routeSample(net, a, a.s + reach, scratchB, 'plan');
    if (here !== undefined && ahead !== undefined) {
      const dot = dmath.clamp(here.dx * ahead.dx + here.dz * ahead.dz, -1, 1);
      if (dot < 0.995) {
        const angle = dmath.acos(dot);
        const radius = 12 / dmath.max(angle, 1e-3);
        v0 = dmath.min(v0, dmath.sqrt(2.5 * radius));
      }
    }
  }

  let gap = Number.POSITIVE_INFINITY;
  let leaderSpeed = 0;
  let hardLimit = Number.POSITIVE_INFINITY;
  const leader = leaderOnLane(ref, occupancy);
  if (leader !== undefined) {
    gap = leader.a.s - a.s - (leader.a.length + a.length) / 2;
    leaderSpeed = leader.a.speed;
    hardLimit = leader.a.s - (leader.a.length + a.length) / 2 - 0.3;
  } else if (a.next === undefined || move === undefined) {
    gap = remaining - a.length / 2;
    hardLimit = lane.length;
  } else if (
    (move.junction !== undefined && !granted.has(ref.id)) ||
    env.closures?.blocks('car', move)
  ) {
    gap = remaining - a.length / 2 - 0.5;
    hardLimit = dmath.max(a.s, lane.length - a.length / 2 - 0.2);
  } else {
    const next = firstOnLane(a.next, occupancy);
    if (next !== undefined) {
      gap = remaining + move.length + next.a.s - (next.a.length + a.length) / 2;
      leaderSpeed = next.a.speed;
    }
  }
  // Armed crossings (pedestrians on a crossing, a train at a level crossing) ahead on this lane.
  for (const stop of lane.stops) {
    if (!armed.has(stop.id)) continue;
    const at = laneCoordinate(lane, edge, stop.d);
    const ahead = at - a.s - a.length / 2;
    if (ahead < -0.5 || ahead > 60) continue;
    const g = ahead - 3;
    if (g < gap) {
      gap = g;
      leaderSpeed = 0;
    }
  }
  // Ground closed to traffic, stopped short of like a red light.
  if (env.closures !== undefined) {
    const brink = env.closures.ahead('car', lane, a.s);
    const g = brink - a.s - a.length / 2 - 1;
    if (g < gap) {
      gap = g;
      leaderSpeed = 0;
      hardLimit = dmath.min(hardLimit, dmath.max(a.s, brink - a.length / 2 - 0.3));
    }
  }
  // Solids (the player's car) near the lane ahead.
  if (env.solids.length > 0) {
    const here = agentSample(net, a, scratchA);
    if (here !== undefined)
      for (const solid of env.solids) {
        const rx = solid.x - here.x;
        const rz = solid.z - here.z;
        const forward = rx * here.dx + rz * here.dz;
        if (forward <= 0 || forward > 40) continue;
        const lateral = dmath.abs(rx * here.dz - rz * here.dx);
        if (lateral > a.width / 2 + solid.radius + 0.3) continue;
        const g = forward - a.length / 2 - solid.radius;
        if (g < gap) {
          gap = g;
          leaderSpeed = 0;
        }
      }
  }

  const accel = idmAcceleration(a.speed, v0, gap, a.speed - leaderSpeed, p);
  let v = dmath.max(0, a.speed + accel * dt);
  let s = a.s + v * dt;
  if (s > hardLimit) {
    s = dmath.max(a.s, hardLimit);
    v = dmath.min(v, leaderSpeed);
  }
  w.s = s;
  w.speed = v;
  advanceLanes(ref, env);
  setState(w, w.speed < 0.1 ? 'wait' : 'move', env.tick);
}

const scratchA: LaneSample = laneSample();
const scratchB: LaneSample = laneSample();

/** Whether a pedestrian may start across a crossing movement or a mapped crossing. */
function crossingClear(
  move: LaneMovement,
  occupancy: ReadonlyMap<string, Ref[]>,
  env: AgentEnv,
  walkerSpeed: number,
): boolean {
  const { net } = env;
  const nextLane = net.lane(move.to);
  const nextEdge = nextLane !== undefined ? net.edge(nextLane.edge) : undefined;
  if (nextEdge?.kind === 'crossing') {
    for (const c of net.crossingsOf(nextEdge.id)) {
      if (c.kind !== 'crossing') continue;
      const road = net.edge(c.road);
      if (road === undefined) continue;
      const reach = 15 + (road.speed * 1.5 * walkerSpeed) / 1.4;
      for (const laneId of road.lanes) {
        const lane = net.lane(laneId);
        if (lane === undefined || lane.class !== 'road') continue;
        for (const car of occupancy.get(laneId) ?? []) {
          const d = laneEdgeDistance(lane, road, car.a.s);
          const ahead = lane.dir === 1 ? c.roadS - d : d - c.roadS;
          if (ahead > -3 && ahead < reach && (car.a.speed > 0.5 || ahead < 4)) return false;
        }
      }
    }
    return true;
  }
  if (move.crosses === undefined || move.junction === undefined) return true;
  const junction = net.junction(move.junction);
  if (junction === undefined) return true;
  if (junction.control === 'signal') {
    const timing = timingOf(junction, env.tickRate);
    if (allRed(junction, env.tick, env.tickRate, timing)) return false;
    for (const k of move.crosses) {
      const arm = junction.arms[k];
      if (arm === undefined) continue;
      if (signalColor(junction, arm.group, env.tick, env.tickRate, timing) !== 'red') return false;
    }
  }
  // Unsignalised (or as a safety net): no car approaching on, or turning into, a crossed arm.
  for (const k of move.crosses) {
    const arm = junction.arms[k];
    if (arm === undefined) continue;
    const edge = net.edge(arm.edge);
    if (edge === undefined) continue;
    for (const laneId of edge.lanes) {
      const lane = net.lane(laneId);
      if (lane === undefined || lane.class !== 'road') continue;
      for (const car of occupancy.get(laneId) ?? []) {
        if (lane.end === arm.node) {
          const remaining = lane.length - car.a.s;
          if (remaining < 15 + car.a.speed * 1.5 && (car.a.speed > 0.5 || remaining < 3))
            return false;
        } else if (lane.start === arm.node && car.a.s < 2) return false;
      }
    }
  }
  return true;
}

function stepWalker(ref: Ref, occupancy: ReadonlyMap<string, Ref[]>, env: AgentEnv): void {
  const { net, dt, tick, tickRate } = env;
  const { a, w } = ref;
  const lane = ref.lane as TransportLane;
  const edge = ref.edge as TransportEdge;
  // The height where the footway starts stands in for the walker's: a block is nearly level.
  const snow =
    env.snowCover === undefined
      ? 1
      : snowWalkingPace(snowCoverAt(env.snowCover, edge.ys[0] ?? 0).depth * FOOTWAY_SNOW);
  const pace = (1.15 + 0.5 * unit01(a.seed, 2)) * snow;
  const lively = env.policy.pedestrian.preferJunctions === true;
  const lookout = q4(lane.length - 1.2);
  if (a.state === 'idle') {
    const delay = unit01(a.seed, 3000 + a.hops);
    const idleTicks = (lively && a.s === lookout ? 0.55 + delay : 3 + 15 * delay) * tickRate;
    if (tick - a.since < idleTicks) {
      w.speed = 0;
      return;
    }
    setState(w, 'move', tick);
  }
  let v = pace;
  const leader = leaderOnLane(ref, occupancy);
  if (leader !== undefined) {
    const gap = leader.a.s - a.s;
    if (gap < 0.6) v = 0;
    else if (gap < 1.4) v = dmath.min(v, leader.a.speed);
  }
  const s = a.s + v * dt;
  // Ground closed to traffic: stand at its edge.
  if (env.closures !== undefined) {
    const brink = env.closures.ahead('pedestrian', lane, a.s);
    const onward = a.next !== undefined ? net.movement(a.lane, a.next) : undefined;
    const held =
      s > brink
        ? dmath.max(a.s, brink)
        : s >= lane.length && onward !== undefined && env.closures.blocks('pedestrian', onward)
          ? dmath.max(a.s, lane.length)
          : undefined;
    if (held !== undefined) {
      w.s = held;
      w.speed = 0;
      setState(w, 'wait', tick);
      return;
    }
  }
  // Bus stops: sometimes wait a while.
  for (const stop of lane.stops) {
    if (stop.kind !== 'bus' || a.served === stop.id) continue;
    const at = laneCoordinate(lane, edge, stop.d);
    if (a.s <= at && s >= at) {
      w.served = stop.id;
      if (unit01(a.seed, fnv1a(stop.id)) < 0.35) {
        w.s = at;
        w.speed = 0;
        setState(w, 'idle', tick);
        return;
      }
    }
  }
  // Stop briefly to look before crossing, still on the pavement. Crossing
  // permission is checked afresh at the kerb, including after this pause.
  if (
    lively &&
    edge.class === 'road' &&
    a.next !== undefined &&
    a.s < lookout &&
    s >= lookout &&
    unit01(a.seed, 5000 + a.hops) < 0.42
  ) {
    const move = net.movement(a.lane, a.next);
    if (move?.crosses?.length) {
      w.s = lookout;
      w.speed = 0;
      setState(w, 'idle', tick);
      return;
    }
  }
  if (s >= lane.length && a.next !== undefined) {
    const move = net.movement(a.lane, a.next);
    if (move !== undefined && !crossingClear(move, occupancy, env, pace)) {
      w.s = dmath.max(a.s, lane.length);
      w.speed = 0;
      setState(w, 'wait', tick);
      return;
    }
  }
  w.s = s;
  w.speed = v;
  const hops = w.hops;
  advanceLanes(ref, env);
  if (!lively && w.hops !== hops && unit01(a.seed, 5000 + w.hops) < 0.05) {
    setState(w, 'idle', tick);
    w.speed = 0;
    return;
  }
  setState(w, v < 0.05 ? 'wait' : 'move', tick);
}

/** Something on the rails a train may not run through: a rail car's middle, axis and reach. */
interface RailBody {
  /** The ambient train it belongs to; undefined for a host's rail car. */
  train?: string;
  x: number;
  y: number | undefined;
  z: number;
  /** Direction it faces, and half its length along that (0 for one circle of a host's car). */
  dx: number;
  dz: number;
  half: number;
  vx: number;
  vz: number;
}

/** A train's route comes this near a rail car's axis, or a host circle's middle: it is in the way. */
const RAIL_CLEAR = 1.8;
const RAIL_CLEAR_CIRCLE = 2.4;
/** Seconds a train waits for one coming the other way, or for standing cars, before it backs out. */
const RAIL_STANDOFF = 45;

/** Every rail car a train might meet; empty with no train to meet them. */
function railBodies(refs: readonly Ref[], env: AgentEnv): RailBody[] {
  const bodies: RailBody[] = [];
  for (const { id, a, lane } of refs) {
    if (a.kind !== 'train' || lane === undefined || a.hidden === true) continue;
    const at = agentSample(env.net, a, scratchA);
    if (at === undefined) continue;
    bodies.push({
      train: a.consist ?? id,
      x: at.x,
      y: at.y,
      z: at.z,
      dx: at.dx,
      dz: at.dz,
      half: a.length / 2,
      vx: at.dx * a.speed,
      vz: at.dz * a.speed,
    });
  }
  if (bodies.length === 0) return bodies;
  for (const solid of env.solids)
    if (solid.rail === true)
      bodies.push({
        x: solid.x,
        y: solid.y,
        z: solid.z,
        dx: 0,
        dz: 0,
        half: 0,
        vx: solid.velocity?.[0] ?? 0,
        vz: solid.velocity?.[1] ?? 0,
      });
  return bodies;
}

/**
 * The first rail car on a train's route within `horizon` meters of its nose: how far off, and how
 * fast it moves the way the train is going (negative when it is coming). `facing` when it is a
 * train headed the other way.
 */
function railAhead(
  ref: Ref,
  rails: readonly RailBody[],
  env: AgentEnv,
  horizon: number,
): { gap: number; speed: number; train?: string; facing?: boolean } | undefined {
  const { net } = env;
  const { a } = ref;
  let lane = ref.lane as TransportLane;
  let edge = ref.edge as TransportEdge;
  const from = agentSample(net, a, scratchA);
  if (from === undefined) return undefined;
  const reach = horizon + a.length;
  const near = rails.filter(
    (body) =>
      body.train !== ref.id &&
      dmath.abs(body.x - from.x) < reach + body.half &&
      dmath.abs(body.z - from.z) < reach + body.half,
  );
  if (near.length === 0) return undefined;
  let move = net.movement(a.prev, a.lane);
  let next = a.next;
  let hops = a.hops;
  let at = a.s + a.length / 2;
  let walked = 0;
  for (let guard = 0; walked <= horizon && guard < 1000; guard++) {
    while (at > lane.length) {
      const onward = next !== undefined ? net.lane(next) : undefined;
      const onwardEdge = onward !== undefined ? net.edge(onward.edge) : undefined;
      move = next !== undefined ? net.movement(lane.id, next) : undefined;
      if (
        onward === undefined ||
        onwardEdge === undefined ||
        move === undefined ||
        move.turn === 'uturn'
      )
        return undefined;
      at -= lane.length + move.length;
      lane = onward;
      edge = onwardEdge;
      hops += 1;
      next = chooseNext(lane, a.seed, hops);
    }
    const here = sampleOnLane(lane, edge, move, at, scratchA, 'point');
    for (const body of near) {
      if (body.y !== undefined && dmath.abs(body.y - here.y) > 4) continue;
      const rx = here.x - body.x,
        rz = here.z - body.z;
      const along = dmath.clamp(rx * body.dx + rz * body.dz, -body.half, body.half);
      const away = dmath.hypot(rx - body.dx * along, rz - body.dz * along);
      if (away > (body.half > 0 ? RAIL_CLEAR : RAIL_CLEAR_CIRCLE)) continue;
      const ahead = sampleOnLane(lane, edge, move, at, scratchA);
      return {
        gap: walked,
        speed: body.vx * ahead.dx + body.vz * ahead.dz,
        ...(body.train !== undefined
          ? { train: body.train, facing: body.dx * ahead.dx + body.dz * ahead.dz < -0.5 }
          : {}),
      };
    }
    // Finer close by, where it decides where the train stands.
    const step = walked < 60 ? 2 : 8;
    walked += step;
    at += step;
  }
  return undefined;
}

function stepTrainLead(
  ref: Ref,
  occupancy: ReadonlyMap<string, Ref[]>,
  env: AgentEnv,
  cars: number,
  rails: readonly RailBody[],
): void {
  const { net, policy, dt, tick, tickRate } = env;
  const { a, w } = ref;
  const lane = ref.lane as TransportLane;
  const edge = ref.edge as TransportEdge;
  const p = policy.rail;
  if (a.state === 'dwell') {
    const terminus = a.served === `terminus:${a.lane}`;
    const station = terminus ? undefined : lane.stops.find((stop) => stop.id === a.served);
    const dwellTicks =
      (terminus ? 30 : (station?.dwell ?? 20 + 20 * unit01(a.seed, 7000 + a.hops))) * tickRate;
    if (tick - a.since < dwellTicks) {
      w.speed = 0;
      return;
    }
    setState(w, 'move', tick);
    if (terminus) {
      ref.teleport = true;
      reverseConsist(ref, env, cars);
      return;
    }
  }
  const v0 = edge.speed * (0.92 + 0.08 * unit01(a.seed, 1));
  const remaining = lane.length - a.s;
  let gap = Number.POSITIVE_INFINITY;
  let leaderSpeed = 0;
  const leader = leaderOnLane(ref, occupancy);
  if (leader !== undefined) {
    gap = leader.a.s - a.s - (leader.a.length + a.length) / 2;
    leaderSpeed = leader.a.speed;
  } else if (a.next !== undefined) {
    const next = firstOnLane(a.next, occupancy);
    const move = net.movement(a.lane, a.next);
    if (next !== undefined && move !== undefined) {
      gap = remaining + move.length + next.a.s - (next.a.length + a.length) / 2;
      leaderSpeed = next.a.speed;
    }
  }
  // Opposing traffic on the same track.
  for (const laneId of edge.lanes) {
    if (laneId === lane.id) continue;
    for (const other of occupancy.get(laneId) ?? []) {
      const theirs = laneCoordinate(
        lane,
        edge,
        laneEdgeDistance(net.lane(laneId) as TransportLane, edge, other.a.s),
      );
      const g = theirs - a.s - (other.a.length + a.length) / 2 - 20;
      if (g > -a.length && g < gap) {
        gap = dmath.max(0.01, g);
        leaderSpeed = 0;
      }
    }
  }
  // Whatever else stands or runs on the way ahead, however many lanes on: another train, or a
  // host's rail cars.
  const obstacle =
    a.hidden === true
      ? undefined
      : railAhead(ref, rails, env, 60 + (a.speed * a.speed) / dmath.max(0.1, p.brake));
  if (obstacle !== undefined && obstacle.gap < gap) {
    gap = dmath.max(0.01, obstacle.gap);
    leaderSpeed = obstacle.speed;
  }
  // Nose to nose, or against a host's standing cars: one of them has to back out. Of two trains it
  // is the one whose id comes later, so they never both do.
  if (
    obstacle !== undefined &&
    obstacle.speed < 0.1 &&
    a.speed < 0.1 &&
    a.state === 'wait' &&
    tick - a.since > RAIL_STANDOFF * tickRate &&
    (obstacle.train === undefined || (obstacle.facing === true && obstacle.train < ref.id))
  ) {
    ref.teleport = true;
    reverseConsist(ref, env, cars);
    w.speed = 0;
    w.state = 'move';
    w.since = tick;
    return;
  }
  // Stations: stop at the next unserved one.
  let stationAt: { at: number; id: string } | undefined;
  for (const stop of lane.stops) {
    if (stop.kind !== 'station' || stop.id === a.served) continue;
    const at = laneCoordinate(lane, edge, stop.d);
    if (at < a.s - 1) continue;
    if (stationAt === undefined || at < stationAt.at) stationAt = { at, id: stop.id };
  }
  if (stationAt !== undefined) {
    const g = stationAt.at - a.s + p.gap;
    if (g < gap) {
      gap = g;
      leaderSpeed = 0;
    }
  }
  const terminus = a.next === undefined || net.movement(a.lane, a.next)?.turn === 'uturn';
  if (terminus) {
    const g = remaining - a.length / 2 - 1 + p.gap;
    if (g < gap) {
      gap = g;
      leaderSpeed = 0;
    }
  }
  const accel = idmAcceleration(a.speed, v0, gap, a.speed - leaderSpeed, p);
  const v = dmath.max(0, a.speed + accel * dt);
  w.speed = v;
  w.s = a.s + v * dt;
  if (stationAt !== undefined && dmath.abs(stationAt.at - w.s) < 1.5 && v < 0.4) {
    w.speed = 0;
    w.served = stationAt.id;
    setState(w, 'dwell', tick);
    return;
  }
  if (terminus && remaining - a.length / 2 < 3 && v < 0.3) {
    w.speed = 0;
    w.served = `terminus:${a.lane}`;
    setState(w, 'dwell', tick);
    return;
  }
  if (terminus) w.s = dmath.min(w.s, lane.length - a.length / 2);
  advanceLanes(ref, env);
  setState(w, w.speed < 0.1 ? 'wait' : 'move', tick);
}

/** Step back `distance` metres from a lane position along the lead's trail. */
export function walkBack(
  net: TransportNetwork,
  laneId: string,
  s: number,
  prev: string | undefined,
  trail: readonly string[],
  distance: number,
): { lane: string; s: number; prev?: string } {
  let current = laneId;
  let pos = s;
  let before = prev;
  let index = 0;
  let remaining = distance;
  for (let guard = 0; guard < 12; guard++) {
    const move = net.movement(before, current);
    const floor = -(move?.length ?? 0);
    if (pos - remaining >= floor || before === undefined || move === undefined)
      return {
        lane: current,
        s: dmath.max(floor, pos - remaining),
        ...(before !== undefined ? { prev: before } : {}),
      };
    remaining -= pos - floor;
    const back = net.lane(before);
    if (back === undefined) return { lane: current, s: floor, prev: before };
    current = before;
    pos = back.length;
    index++;
    before = trail[index];
  }
  return { lane: current, s: pos, ...(before !== undefined ? { prev: before } : {}) };
}

function placeTrainCar(ref: Ref, lead: Ref, env: AgentEnv): void {
  const { w } = ref;
  const back = walkBack(
    env.net,
    lead.w.lane,
    lead.w.s,
    lead.w.prev,
    lead.w.trail ?? [],
    consistOffset(ref.a, lead.w),
  );
  w.lane = back.lane;
  w.s = back.s;
  if (back.prev !== undefined) w.prev = back.prev;
  else delete w.prev;
  w.speed = lead.w.speed;
  w.state = lead.w.state;
  w.since = lead.w.since;
  if (lead.teleport) ref.teleport = true;
  const lane = env.net.lane(back.lane);
  const edge = lane !== undefined ? env.net.edge(lane.edge) : undefined;
  if (edge?.tunnel === true && edge.bored !== true) w.hidden = true;
  else delete w.hidden;
}

function reverseLane(net: TransportNetwork, laneId: string): TransportLane | undefined {
  const lane = net.lane(laneId);
  if (lane === undefined) return undefined;
  const edge = net.edge(lane.edge);
  if (edge === undefined) return undefined;
  for (const id of edge.lanes) {
    const other = net.lane(id);
    if (other !== undefined && other.class === lane.class && other.dir !== lane.dir) return other;
  }
  return undefined;
}

/** Turn a consist around at a terminus: the tail becomes the head, travelling back. */
function reverseConsist(ref: Ref, env: AgentEnv, cars: number): void {
  const { net } = env;
  const w = ref.w;
  // The consist covers the lead's lane and the lanes in its trail; find where its tail is.
  const chain = [w.lane, ...(w.trail ?? [])];
  const tail = walkBack(net, w.lane, w.s, w.prev, w.trail ?? [], cars * (w.length + 1));
  const tailIndex = dmath.max(0, chain.indexOf(tail.lane));
  const headLane = reverseLane(net, tail.lane);
  if (headLane === undefined) return;
  // Lanes from the tail back toward the old head, reversed, are the new head's trail.
  const trail: string[] = [];
  for (let i = tailIndex - 1; i >= 0; i--) {
    const reversed = reverseLane(net, chain[i] as string);
    if (reversed !== undefined) trail.push(reversed.id);
  }
  w.lane = headLane.id;
  w.s = headLane.length - dmath.max(0, tail.s);
  w.trail = trail;
  if (trail[0] !== undefined) w.prev = trail[0];
  else delete w.prev;
  w.hops += 1;
  const chosen = chooseNext(headLane, w.seed, w.hops);
  if (chosen === undefined) delete w.next;
  else w.next = chosen;
  ref.lane = headLane;
  ref.edge = net.edge(headLane.edge);
  delete w.served;
}

/** Kinematic water navigation: slow acceleration, following gaps and scheduled dock dwell. */
function stepVessel(ref: Ref, occupancy: ReadonlyMap<string, Ref[]>, env: AgentEnv): void {
  const { a, w } = ref;
  const { net, dt, tick, tickRate } = env;
  const lane = ref.lane as TransportLane;
  const edge = ref.edge as TransportEdge;
  const p = env.policy.marine;
  if (a.state === 'dwell') {
    const stop = lane.stops.find((s) => s.id === a.served);
    if (tick - a.since < (stop?.dwell ?? 30) * tickRate) {
      w.speed = 0;
      return;
    }
  }
  const move = net.movement(a.lane, a.next ?? '');
  let v0 = dmath.min(edge.speed, a.cruise ?? edge.speed);
  // Navigation routes supply safe curves; slow down through endpoint turns.
  if (move?.turn === 'uturn' && lane.length - a.s < a.length + 20) v0 = dmath.min(v0, 1.5);
  if (a.s < 0) v0 = dmath.min(v0, 2.5);
  let limit = Number.POSITIVE_INFINITY;
  let gap = Number.POSITIVE_INFINITY;
  let leaderSpeed = 0;
  const leader = leaderOnLane(ref, occupancy);
  if (leader !== undefined) {
    gap = leader.a.s - a.s - (a.length + leader.a.length) / 2;
    limit = leader.a.s - (a.length + leader.a.length) / 2 - p.gap;
    leaderSpeed = leader.a.speed;
  } else if (a.next !== undefined && move !== undefined) {
    const next = firstOnLane(a.next, occupancy);
    if (next !== undefined) {
      gap = lane.length - a.s + move.length + next.a.s - (a.length + next.a.length) / 2;
      limit = a.s + gap - p.gap;
      leaderSpeed = next.a.speed;
    }
  } else {
    limit = lane.length - a.length / 2;
    gap = limit - a.s + p.gap;
  }
  let dock: { at: number; id: string } | undefined;
  if (edge.kind === 'ferry') {
    for (const stop of lane.stops) {
      if (stop.kind !== 'ferry' || stop.id === a.served) continue;
      const at = laneCoordinate(lane, edge, stop.d);
      if (at >= a.s - 0.1 && (dock === undefined || at < dock.at)) dock = { at, id: stop.id };
    }
    // A double-ended service waits before returning even without mapped terminal POIs.
    if (dock === undefined && move?.turn === 'uturn' && a.served !== `end:${lane.id}`)
      dock = { at: lane.length, id: `end:${lane.id}` };
  }
  if (dock !== undefined && dock.at - a.s + p.gap < gap) {
    gap = dock.at - a.s + p.gap;
    leaderSpeed = 0;
    limit = dmath.min(limit, dock.at);
  }
  const accel = idmAcceleration(a.speed, v0, gap, a.speed - leaderSpeed, p);
  w.speed = dmath.max(0, a.speed + accel * dt);
  w.s = dmath.min(a.s + w.speed * dt, dmath.max(a.s, limit));
  if (w.s >= limit) w.speed = dmath.min(w.speed, leaderSpeed);
  if (dock !== undefined && dmath.abs(w.s - dock.at) < 0.5 && w.speed < 0.3) {
    w.s = dock.at;
    w.speed = 0;
    w.served = dock.id;
    setState(w, 'dwell', tick);
    return;
  }
  advanceLanes(ref, env);
  setState(w, w.speed < 0.05 ? 'wait' : 'move', tick);
}

function stepAircraft(ref: Ref, env: AgentEnv): void {
  const { w } = ref;
  w.s = ref.a.s + ref.a.speed * env.dt;
  setState(w, 'move', env.tick);
}

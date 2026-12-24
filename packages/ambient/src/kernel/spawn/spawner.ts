/**
 * Observer-driven spawning and cleanup. Agents appear on lanes in a ring around the observer
 * (outside a near radius and, close by, outside the view cone) until each class reaches its
 * density target, and are removed once they are beyond the keep radius, stuck out of sight, or
 * their lane's tile has gone.
 */

import type { FigureDescriptor } from '@bendyline/molen-figures/look';
import {
  createRng,
  dmath,
  quatRotateVec3,
  type Rng,
  seedToInt,
} from '@bendyline/molen-kernel/determinism';
import { Transform, type TransformData, type World } from '@bendyline/molen-kernel/world';
import type { ComponentMap } from '@bendyline/molen-schema';
import { agentPose, agentRotation, chooseNext, chooseVesselNext } from '../agents/pose';
import { walkBack } from '../agents/step';
import {
  AMBIENT_KINDS,
  AmbientAgent,
  type AmbientAgentData,
  type AmbientKind,
  AmbientObserver,
  type AmbientStateData,
} from '../components';
import type { Closures } from '../graph/closures';
import type { TransportNetwork } from '../graph/network';
import { laneCoordinate, laneSample, sampleLaneBody } from '../graph/sample';
import type { EdgeSpan } from '../graph/spatial';
import type { TransportClass, TransportEdge, TransportLane } from '../graph/types';
import { fmix32, q4, unit01 } from '../ids';
import {
  type AmbientPedestrianType,
  type AmbientTemplate,
  type AmbientTypes,
  type AmbientVehicleType,
  CAR_COLORS,
  pickWeighted,
} from '../templates';
import type { AmbientClassPolicy, AmbientPolicy } from './policy';

export interface ObserverView {
  x: number;
  y: number;
  z: number;
  /** Unit horizontal view direction, when known. */
  fx?: number;
  fz?: number;
  /** Density factor from the observer entity's `ambientObserver`. */
  density: number;
  /** Car spawn radius from the observer entity's `ambientObserver`. */
  radius?: number;
  /** Car despawn radius from the observer entity's `ambientObserver`. */
  keep?: number;
}

export interface SpawnEnv {
  net: TransportNetwork;
  policy: AmbientPolicy;
  tick: number;
  tickRate: number;
  types: AmbientTypes;
  carsAt?: (x: number, z: number) => readonly AmbientVehicleType[];
  templates: Readonly<Record<AmbientKind, AmbientTemplate | null>>;
  seed: number;
  ground: (x: number, z: number) => number;
  /** Ground closed to traffic: nobody starts there. */
  closures?: Closures;
}

const SPAWN_WEIGHT: Readonly<Partial<Record<string, number>>> = {
  motorway: 0.45,
  trunk: 0.7,
  service: 0.2,
  living: 0.3,
};

const LANE_CLASS: Readonly<Record<Exclude<AmbientKind, 'aircraft'>, TransportClass>> = {
  car: 'road',
  pedestrian: 'walk',
  train: 'rail',
  boat: 'water',
};

/** Resolve the observer from state, an entity, or the first `ambientObserver` entity. */
export function resolveObserver(
  world: World,
  state: Readonly<AmbientStateData> | undefined,
): ObserverView | undefined {
  const fromEntity = (id: string): ObserverView | undefined => {
    const t = world.get(id, Transform);
    if (t === undefined) return undefined;
    const f = quatRotateVec3(t.rot, [0, 0, 1]);
    const length = dmath.hypot(f[0], f[2]);
    const settings = world.get(id, AmbientObserver);
    return {
      x: t.pos[0],
      y: t.pos[1],
      z: t.pos[2],
      ...(length > 1e-6 ? { fx: f[0] / length, fz: f[2] / length } : {}),
      density: settings?.density ?? 1,
      ...(settings?.radius !== undefined ? { radius: settings.radius } : {}),
      ...(settings?.despawnRadius !== undefined ? { keep: settings.despawnRadius } : {}),
    };
  };
  const observer = state?.observer;
  if (observer?.entity !== undefined) return fromEntity(observer.entity);
  if (observer?.pos !== undefined)
    return {
      x: observer.pos[0],
      y: observer.pos[1],
      z: observer.pos[2],
      ...(observer.forward !== undefined
        ? { fx: observer.forward[0], fz: observer.forward[1] }
        : {}),
      density: 1,
    };
  const first = world.query(AmbientObserver, Transform).first();
  return first !== undefined ? fromEntity(first[0]) : undefined;
}

/** The policy with an observer entity's car radius overrides applied. */
export function observerPolicy(
  policy: AmbientPolicy,
  observer: ObserverView | undefined,
): AmbientPolicy {
  if (observer?.radius === undefined && observer?.keep === undefined) return policy;
  const far = observer.radius ?? policy.car.far;
  const keep = dmath.max(
    far,
    observer.keep ?? (observer.radius !== undefined ? far * 1.3 : policy.car.keep),
  );
  return {
    ...policy,
    car: { ...policy.car, near: dmath.min(policy.car.near, far * 0.2), far, keep },
  };
}

function classPolicy(policy: AmbientPolicy, kind: AmbientKind): AmbientClassPolicy {
  return policy[kind];
}

/**
 * Ground has just been closed to traffic: take away the agents standing on it, and have the rest
 * choose their next turn again, around it. Returns how many went.
 */
export function clearClosures(world: World, env: SpawnEnv): number {
  const { net, closures } = env;
  if (closures === undefined) return 0;
  const doomed: string[] = [];
  const turned: [string, AmbientAgentData][] = [];
  for (const [id, a] of world.query(AmbientAgent)) {
    if (a.air !== undefined || (a.kind !== 'car' && a.kind !== 'pedestrian')) continue;
    const lane = net.lane(a.lane);
    if (lane === undefined) continue;
    const from = a.s < 0 ? net.movement(a.prev, a.lane) : undefined;
    if (
      closures.holds(a.kind, lane, a.s) ||
      (from !== undefined && closures.blocks(a.kind, from))
    ) {
      doomed.push(id);
      continue;
    }
    const next = chooseNext(closures.open(a.kind, lane), a.seed, a.hops);
    if (next !== undefined && next !== a.next) turned.push([id, { ...a, next }]);
  }
  for (const id of doomed.sort()) world.destroy(id);
  for (const [id, a] of turned) world.set(id, AmbientAgent, a);
  return doomed.length;
}

/** Remove agents that left the ring, lost their lane, or finished their corridor. */
export function despawnAgents(
  world: World,
  env: SpawnEnv,
  observer: ObserverView | undefined,
): number {
  const { net, policy, tick, tickRate } = env;
  const leads = new Set<string>();
  const doomed = new Set<string>();
  for (const [id, a] of world.query(AmbientAgent)) if (a.consist === undefined) leads.add(id);
  // Over a (lowered) cap: the farthest agents beyond the near radius go first, a few per tick.
  const over: Record<AmbientKind, { id: string; distance: number }[]> = {
    car: [],
    pedestrian: [],
    train: [],
    aircraft: [],
    boat: [],
  };
  for (const [id, a, t] of world.query(AmbientAgent, Transform)) {
    if (a.consist !== undefined) {
      if (!leads.has(a.consist)) doomed.add(id);
      continue;
    }
    if (observer !== undefined)
      over[a.kind].push({
        id,
        distance: dmath.hypot(t.pos[0] - observer.x, t.pos[2] - observer.z),
      });
    if (a.air !== undefined) {
      if (a.s >= a.air.length) doomed.add(id);
    } else {
      const lane = net.lane(a.lane);
      if (lane === undefined) {
        doomed.add(id);
        continue;
      }
    }
    if (observer === undefined) continue;
    const c = classPolicy(policy, a.kind);
    const distance = dmath.hypot(t.pos[0] - observer.x, t.pos[2] - observer.z);
    if (distance > c.keep) {
      doomed.add(id);
      continue;
    }
    if (distance <= c.near) continue;
    const stuck = a.state === 'wait' && tick - a.since > policy.stuckSeconds * tickRate;
    const lane = net.lane(a.lane);
    const deadEnd =
      a.air === undefined &&
      a.kind !== 'train' &&
      a.next === undefined &&
      lane !== undefined &&
      a.s >= lane.length - 0.6;
    if (stuck || deadEnd) doomed.add(id);
  }
  for (const kind of AMBIENT_KINDS) {
    const c = classPolicy(policy, kind);
    const cap = c.enabled ? c.max : 0;
    const live = over[kind].filter((x) => !doomed.has(x.id));
    if (live.length <= cap) continue;
    live.sort((x, y) => y.distance - x.distance || (x.id < y.id ? -1 : 1));
    let trim = dmath.min(4, live.length - cap);
    for (const x of live) {
      if (trim <= 0) break;
      if (x.distance <= c.near && c.enabled) continue;
      doomed.add(x.id);
      trim--;
    }
  }
  // Take whole consists with their lead.
  for (const [id, a] of world.query(AmbientAgent))
    if (a.consist !== undefined && doomed.has(a.consist)) doomed.add(id);
  for (const id of [...doomed].sort()) world.destroy(id);
  return doomed.size;
}

interface SpawnContext {
  world: World;
  env: SpawnEnv;
  observer: ObserverView;
  rng: Rng;
  occupancy: Map<string, { s: number; length: number }[]>;
  state: { nextSeq: number; spawned: number };
  /** Each kind's weighted spawn spans, gathered once per run: the ring does not move within it. */
  candidates: Map<LaneKind, SpawnCandidates>;
  /** A possible second walker on the last pavement, only within this spawn run. */
  companion?: { index: number; lane: TransportLane; s: number };
}

type LaneKind = Exclude<AmbientKind, 'aircraft'>;

/** What making one agent needs: a spawn run's context, or a host adding a single agent. */
type MakeContext = Pick<SpawnContext, 'world' | 'env' | 'occupancy' | 'state'>;

interface SpawnCandidates {
  spans: EdgeSpan[];
  edges: TransportEdge[];
  weights: number[];
  total: number;
}

/** Spawn toward each class's density target, within the per-run budget. */
export function spawnAgents(
  world: World,
  env: SpawnEnv,
  observer: ObserverView,
  state: { nextSeq: number; spawned: number },
): void {
  const { policy, tick } = env;
  const rng = createRng(`${env.seed}:ambient:${tick}`);
  const counts: Record<AmbientKind, number> = {
    car: 0,
    pedestrian: 0,
    train: 0,
    aircraft: 0,
    boat: 0,
  };
  const occupancy = new Map<string, { s: number; length: number }[]>();
  for (const [, a] of world.query(AmbientAgent)) {
    if (a.consist === undefined) counts[a.kind]++;
    if (a.air !== undefined) continue;
    const list = occupancy.get(a.lane);
    if (list === undefined) occupancy.set(a.lane, [{ s: a.s, length: a.length }]);
    else list.push({ s: a.s, length: a.length });
  }
  const ctx: SpawnContext = {
    world,
    env,
    observer,
    rng,
    occupancy,
    state,
    candidates: new Map(),
  };
  const targets = {} as Record<AmbientKind, number>;
  for (const kind of AMBIENT_KINDS) targets[kind] = target(ctx, kind);
  let budget = policy.spawnBudget;
  for (let round = 0; round < policy.spawnBudget && budget > 0; round++) {
    let any = false;
    for (const kind of AMBIENT_KINDS) {
      if (budget <= 0) break;
      if (counts[kind] >= targets[kind]) continue;
      any = true;
      if (spawnOne(ctx, kind)) {
        counts[kind]++;
        budget--;
      }
    }
    if (!any) break;
  }
}

function target(ctx: SpawnContext, kind: AmbientKind): number {
  const c = classPolicy(ctx.env.policy, kind);
  if (!c.enabled || c.max <= 0) return 0;
  if (kind === 'aircraft') return c.max;
  const meters = ctx.env.net.grid.laneMeters(
    ctx.observer.x,
    ctx.observer.z,
    c.far,
    LANE_CLASS[kind],
  );
  const wanted = (meters / 1000) * c.perLaneKm * ctx.observer.density;
  if (kind === 'train' && meters > 400) return dmath.min(c.max, dmath.max(1, dmath.round(wanted)));
  return dmath.min(c.max, dmath.round(wanted));
}

function spawnCandidates(ctx: SpawnContext, kind: LaneKind): SpawnCandidates {
  const cached = ctx.candidates.get(kind);
  if (cached !== undefined) return cached;
  const { env, observer } = ctx;
  const { net } = env;
  const c = classPolicy(env.policy, kind);
  const cls = LANE_CLASS[kind];
  const spans = net.grid.spansWithin(observer.x, observer.z, c.near, c.far);
  const weights: number[] = [];
  const edges: TransportEdge[] = [];
  let total = 0;
  for (const span of spans) {
    const edge = span.ref;
    let w = span.lanes[cls] * (span.d1 - span.d0);
    // Spread traffic onto city streets: wide motorways would otherwise take most spawns.
    if (kind === 'car') w *= SPAWN_WEIGHT[edge.kind] ?? 1;
    if (c.preferJunctions && (kind === 'car' || kind === 'pedestrian')) {
      // Only reweight existing spans. Keep density, legal lanes, gaps and the
      // observer's no-spawn cone unchanged. A tile seam is not a junction.
      const dx = span.x - observer.x;
      const dz = span.z - observer.z;
      const radius = c.near + (c.far - c.near) * 0.35;
      if (dx * dx + dz * dz < radius * radius) {
        const approach = kind === 'car' ? 45 : 20;
        const junction =
          (span.d0 < approach && (net.node(edge.from)?.edges.length ?? 0) >= 3) ||
          (edge.path.length - span.d1 < approach && (net.node(edge.to)?.edges.length ?? 0) >= 3);
        w *= junction ? 6 : 2;
      }
    }
    weights.push(w);
    edges.push(edge);
    total += w;
  }
  const candidates = { spans, edges, weights, total };
  ctx.candidates.set(kind, candidates);
  return candidates;
}

function spawnOne(ctx: SpawnContext, kind: AmbientKind): boolean {
  if (kind === 'aircraft') return spawnAircraft(ctx);
  const { env, observer, rng } = ctx;
  const { net } = env;
  const c = classPolicy(env.policy, kind);
  const cls = LANE_CLASS[kind];
  const { spans, edges, weights, total } = spawnCandidates(ctx, kind);
  if (total <= 0) return false;
  const types = env.types[kind === 'pedestrian' ? 'pedestrian' : kind];
  const companion = kind === 'pedestrian' ? ctx.companion : undefined;
  if (companion) delete ctx.companion;
  for (let attempt = 0; attempt < 6; attempt++) {
    let pick = rng.next() * total;
    let index = 0;
    while (index < weights.length - 1 && pick >= (weights[index] as number)) {
      pick -= weights[index] as number;
      index++;
    }
    // Spend the next ordinary spawn opportunity on a companion. Keep the same
    // ring, gaps, visibility checks, legal lane and budget. Retry alone if blocked.
    const pair = attempt === 0 ? companion : undefined;
    if (pair) index = pair.index;
    const span = spans[index];
    const edge = edges[index];
    if (span === undefined || edge === undefined) continue;
    const candidates = edge.lanes
      .map((id) => net.lane(id))
      .filter((l): l is TransportLane => l !== undefined && l.class === cls);
    const lane = pair?.lane ?? candidates[rng.int(candidates.length)];
    if (lane === undefined) continue;
    const seq = ctx.state.nextSeq;
    const seed = fmix32(seq ^ env.seed);
    const d = span.d0 + rng.next() * (span.d1 - span.d0);
    const s = pair?.s ?? laneCoordinate(lane, edge, d);
    if (env.closures?.holds(kind, lane, s)) continue;
    const sample = sampleLaneBody(lane, edge, s, laneSample());
    const available =
      kind === 'car' && env.carsAt
        ? env.carsAt(sample.x, sample.z)
        : kind === 'boat'
          ? (types as readonly AmbientVehicleType[]).filter(
              (t) =>
                (t.waterway ?? 'channel') === edge.kind &&
                t.width <= edge.width / (edge.oneway ? 1 : 2) &&
                t.length + 2 < lane.length,
            )
          : kind === 'train'
            ? trainTypes(types as readonly AmbientVehicleType[], edge)
            : types;
    if ((kind === 'boat' || kind === 'car') && available.length === 0) continue;
    const vehicle =
      kind === 'pedestrian'
        ? undefined
        : pickWeighted(available as readonly AmbientVehicleType[], unit01(seed, 10));
    const length = kind === 'pedestrian' ? 0.5 : (vehicle?.length ?? 4.5);
    const width = kind === 'pedestrian' ? 0.5 : (vehicle?.width ?? 1.8);
    const makeUp = kind === 'train' ? trainMakeUp(vehicle, length, width, seed) : undefined;
    const behind = makeUp?.at(-1)?.offset ?? 0;
    if (s < behind + length / 2 + 1 || s > lane.length - length / 2 - 1) continue;
    const dx = sample.x - observer.x;
    const dz = sample.z - observer.z;
    const distance = dmath.hypot(dx, dz);
    if (distance < c.near || distance > c.far) continue;
    const coneReach = Math.min(c.far * 0.6, env.policy.forwardConeReach);
    if (observer.fx !== undefined && observer.fz !== undefined && distance < coneReach) {
      const facing = (dx * observer.fx + dz * observer.fz) / dmath.max(distance, 1e-6);
      if (facing > env.policy.forwardConeCos) continue;
    }
    const minGap =
      kind === 'train'
        ? 250
        : kind === 'boat'
          ? length + env.policy.marine.gap + 30
          : kind === 'pedestrian'
            ? 2.5
            : length + env.policy.driver.gap + 8;
    const clearLanes = kind === 'train' ? edge.lanes : [lane.id];
    let clear = true;
    for (const id of clearLanes)
      for (const other of ctx.occupancy.get(id) ?? [])
        if (
          dmath.abs(other.s - s) <
          (kind === 'boat'
            ? (length + other.length) / 2 + env.policy.marine.gap + 30
            : minGap + behind)
        )
          clear = false;
    if (!clear) continue;
    createLaneAgent(ctx, kind, lane, edge, s, seed, vehicle, length, width, makeUp);
    if (
      kind === 'pedestrian' &&
      c.preferJunctions &&
      !pair &&
      edge.class === 'road' &&
      s > 4 &&
      unit01(seed, 319) < 0.45
    )
      ctx.companion = { index, lane, s: s - 2.65 };
    return true;
  }
  return false;
}

/** One car of a train being made up: its type, size, paint and distance behind the lead. */
interface TrainCar {
  type: string;
  length: number;
  width: number;
  color?: string;
  offset: number;
}

/** Gap between the bodies of coupled cars (couplers and diaphragms), metres. */
const COUPLER_GAP = 1;

/**
 * Rail types for an edge: light types on tram and light-rail lines, heavy ones elsewhere, any
 * type without a preference on either. All of them when none match, so a pack with only one kind
 * of train still runs it everywhere.
 */
function trainTypes(
  types: readonly AmbientVehicleType[],
  edge: TransportEdge,
): readonly AmbientVehicleType[] {
  const light = edge.kind === 'tram';
  const matching = types.filter((t) => t.track === undefined || (t.track === 'light') === light);
  return matching.length > 0 ? matching : types;
}

/** Draw an inclusive integer range with a seeded unit value. */
function between(
  range: readonly [number, number] | undefined,
  u: number,
  fallback: number,
): number {
  if (range === undefined) return fallback;
  const lo = dmath.min(range[0], range[1]);
  const hi = dmath.max(range[0], range[1]);
  return lo + dmath.min(hi - lo, dmath.floor(u * (hi - lo + 1)));
}

/**
 * The cars of a train led by `vehicle`, front to back with their offsets behind the lead's centre:
 * its consist's units and drawn cars, or `cars` copies of it.
 */
function trainMakeUp(
  vehicle: AmbientVehicleType | undefined,
  length: number,
  width: number,
  seed: number,
): TrainCar[] {
  const lead = { type: vehicle?.id ?? 'proxy', length, width };
  const consist = vehicle?.consist;
  const cars: Omit<TrainCar, 'offset'>[] = [];
  if (consist === undefined || consist.cars.length === 0) {
    const count = dmath.max(1, vehicle?.cars ?? 2);
    for (let k = 0; k < count; k++) cars.push(lead);
  } else {
    const units = dmath.max(1, between(consist.units, unit01(seed, 20), 1));
    for (let k = 0; k < units; k++) cars.push(lead);
    const wanted = between(consist.length, unit01(seed, 21), 0);
    const total = consist.cars.reduce((sum, car) => sum + (car.weight ?? 1), 0);
    let draw = 22;
    while (cars.length < units + wanted && total > 0) {
      let pick = unit01(seed, draw++) * total;
      let chosen = consist.cars[consist.cars.length - 1] as (typeof consist.cars)[number];
      for (const car of consist.cars) {
        pick -= car.weight ?? 1;
        if (pick < 0) {
          chosen = car;
          break;
        }
      }
      const palette = chosen.colors;
      const color =
        palette !== undefined && palette.length > 0
          ? palette[dmath.floor(unit01(seed, draw++) * palette.length)]
          : undefined;
      const block = between(consist.block, unit01(seed, draw++), 1);
      for (let k = 0; k < block && cars.length < units + wanted; k++)
        cars.push({
          type: chosen.id,
          length: chosen.length,
          width: chosen.width,
          ...(color !== undefined ? { color } : {}),
        });
    }
  }
  let offset = 0;
  return cars.map((car, k) => {
    if (k > 0) offset += ((cars[k - 1]?.length ?? 0) + car.length) / 2 + COUPLER_GAP;
    return { ...car, offset };
  });
}

function nextSeqId(ctx: MakeContext, kind: AmbientKind): { id: string; seq: number } {
  for (;;) {
    const seq = ctx.state.nextSeq++;
    const id = `ambient:${kind}:${seq}`;
    if (!ctx.world.exists(id)) return { id, seq };
  }
}

function createLaneAgent(
  ctx: MakeContext,
  kind: AmbientKind,
  lane: TransportLane,
  edge: TransportEdge,
  s: number,
  seed: number,
  vehicle: AmbientVehicleType | undefined,
  length: number,
  width: number,
  makeUp: readonly TrainCar[] | undefined,
  /** A host's own choices for one agent: its type, and components over its template's. */
  given?: { type?: string; components?: ComponentMap },
): string {
  const { env } = ctx;
  const { id } = nextSeqId(ctx, kind);
  const type =
    given?.type ??
    (kind === 'pedestrian'
      ? (pickWeighted(env.types.pedestrian, unit01(seed, 10))?.preset ?? 'human.adult')
      : (vehicle?.id ?? 'proxy'));
  const palette = vehicle?.colors ?? (kind === 'car' ? CAR_COLORS : undefined);
  const color =
    palette !== undefined && palette.length > 0
      ? palette[dmath.floor(unit01(seed, 11) * palette.length)]
      : undefined;
  const speed =
    kind === 'pedestrian'
      ? 1.15 + 0.5 * unit01(seed, 2)
      : kind === 'train'
        ? edge.speed * 0.5
        : dmath.min(edge.speed * 0.7, vehicle?.cruise ?? edge.speed);
  const next =
    kind === 'boat'
      ? chooseVesselNext(env.net, lane, seed, 0, width, length)
      : chooseNext(env.closures?.open(kind, lane) ?? lane, seed, 0);
  const agent: AmbientAgentData = {
    kind,
    type,
    ...(color !== undefined ? { color } : {}),
    lane: lane.id,
    s: q4(s),
    speed: q4(kind === 'boat' ? dmath.min(speed, vehicle?.max ?? speed) : speed),
    ...(kind === 'boat'
      ? { cruise: dmath.min(vehicle?.cruise ?? edge.speed, vehicle?.max ?? 99) }
      : {}),
    ...(next !== undefined ? { next } : {}),
    seed,
    length,
    width,
    state: 'move',
    since: env.tick,
    hops: 0,
    ...(edge.tunnel && edge.bored !== true ? { hidden: true } : {}),
    ...(kind === 'train' ? { trail: [] } : {}),
    spawnedTick: env.tick,
  };
  spawnWithTemplate(ctx, id, agent, undefined, given?.components);
  if (makeUp !== undefined)
    for (let k = 1; k < makeUp.length; k++) {
      const car = makeUp[k] as TrainCar;
      const back = walkBack(env.net, lane.id, s, undefined, [], car.offset);
      const { id: carId } = nextSeqId(ctx, kind);
      const { color: _lead, ...rest } = agent;
      const carColor = car.color ?? (car.type === agent.type ? color : undefined);
      spawnWithTemplate(
        ctx,
        carId,
        {
          ...rest,
          ...(carColor !== undefined ? { color: carColor } : {}),
          type: car.type,
          length: car.length,
          width: car.width,
          lane: back.lane,
          s: q4(back.s),
          consist: id,
          carIndex: k,
          offset: q4(car.offset),
          seed: fmix32(seed + k),
        },
        agent,
      );
    }
  ctx.occupancy.set(lane.id, [...(ctx.occupancy.get(lane.id) ?? []), { s, length }]);
  return id;
}

function spawnWithTemplate(
  ctx: MakeContext,
  id: string,
  agent: AmbientAgentData,
  lead?: AmbientAgentData,
  components?: ComponentMap,
): void {
  const { env, world } = ctx;
  const sample = agentPose(env.net, agent, laneSample(), lead);
  if (sample === undefined) return;
  const rot = agentRotation(sample, agent.kind !== 'pedestrian');
  const transform: TransformData = {
    pos: [q4(sample.x), q4(sample.y), q4(sample.z)],
    rot: [q4(rot[0]), q4(rot[1]), q4(rot[2]), q4(rot[3])],
    teleport: true,
  };
  const template = env.templates[agent.kind];
  const extra = template?.({
    id,
    kind: agent.kind,
    type: agent.type,
    seed: agent.seed,
    ...(agent.color !== undefined ? { color: agent.color } : {}),
  });
  // A template's transform contributes its scale (a prefab sized to the agent); pose is ours.
  const scale = (extra?.transform as { scale?: [number, number, number] } | undefined)?.scale;
  if (scale !== undefined) transform.scale = scale;
  world.spawnRaw({ ...(extra ?? {}), ...(components ?? {}), ambientAgent: agent, transform }, id);
  ctx.state.spawned++;
}

/** A walker a host adds itself (see `AmbientHandle.addPedestrian`). */
export interface AmbientPedestrianSpec {
  /** The walk lane they start on, e.g. from `laneAt(x, z, { class: 'walk' })`. */
  lane: string;
  /** Meters along that lane (held within it). */
  s: number;
  /** Their age (default `human.adult`). */
  type?: AmbientPedestrianType['preset'];
  /** Seed of their pace, route and look (default: the one the next spawned agent would get). */
  seed?: number;
  /** Their look, in place of the one their template picks for `type` and `seed`. */
  figure?: FigureDescriptor;
}

/**
 * Put one pedestrian on a walk lane, as the spawner would have: the next id in sequence, the pace
 * and first turn of its seed, its template's components. Undefined when `lane` is not a walk lane
 * of the network. It walks on, and leaves, like any other.
 */
export function addPedestrian(
  world: World,
  env: SpawnEnv,
  state: { nextSeq: number; spawned: number },
  spec: AmbientPedestrianSpec,
): string | undefined {
  const lane = env.net.lane(spec.lane);
  const edge = lane !== undefined ? env.net.edge(lane.edge) : undefined;
  if (lane === undefined || edge === undefined || lane.class !== 'walk') return undefined;
  const seed = spec.seed ?? fmix32(state.nextSeq ^ env.seed);
  const s = dmath.max(0, dmath.min(lane.length, spec.s));
  const id = createLaneAgent(
    { world, env, occupancy: new Map(), state },
    'pedestrian',
    lane,
    edge,
    s,
    seed,
    undefined,
    0.5,
    0.5,
    undefined,
    {
      type: spec.type ?? 'human.adult',
      ...(spec.figure !== undefined
        ? {
            components: {
              figure: { ...spec.figure, facing: 'manual', speedSource: 'transform' },
              renderable: { kind: 'figure', ref: 'procedural' },
            },
          }
        : {}),
    },
  );
  return world.exists(id) ? id : undefined;
}

function spawnAircraft(ctx: SpawnContext): boolean {
  const { env, observer, rng } = ctx;
  const c = env.policy.aircraft;
  const types = env.types.aircraft;
  const seed = fmix32(ctx.state.nextSeq ^ env.seed ^ 0x5a5a5a5a);
  const vehicle = pickWeighted(types, unit01(seed, 10));
  const length = vehicle?.length ?? 38;
  const width = vehicle?.width ?? 36;
  let corridor: AmbientAgentData['air'];
  let speed = vehicle?.cruise ?? 75 + 55 * rng.next();
  const runways = env.net
    .runways()
    .filter(
      (r) =>
        dmath.hypot((r.ax + r.bx) / 2 - observer.x, (r.az + r.bz) / 2 - observer.z) < 6000 &&
        dmath.hypot(r.bx - r.ax, r.bz - r.az) >= dmath.max(350, length * 35),
    );
  if (runways.length > 0 && rng.next() < 0.85) {
    const runway = runways[rng.int(runways.length)] as (typeof runways)[number];
    const flip = rng.next() < 0.5;
    const ax = flip ? runway.bx : runway.ax;
    const az = flip ? runway.bz : runway.az;
    const bx = flip ? runway.ax : runway.bx;
    const bz = flip ? runway.az : runway.bz;
    const len = dmath.hypot(bx - ax, bz - az) || 1;
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    if (rng.next() < 0.5) {
      // Approach: 3° glide slope over 10 km to the touchdown zone.
      const tx = ax + dx * 300;
      const tz = az + dz * 300;
      corridor = {
        x: tx - dx * 10000,
        z: tz - dz * 10000,
        dx,
        dz,
        y0: runway.y + 524,
        y1: runway.y + 4,
        length: 10000,
      };
      speed = 70;
    } else {
      corridor = {
        x: ax + dx * 900,
        z: az + dz * 900,
        dx,
        dz,
        y0: runway.y + 25,
        y1: runway.y + 1400,
        length: 12000,
      };
      speed = 80;
    }
  } else {
    const heading = rng.next() * dmath.TAU;
    const dx = dmath.sin(heading);
    const dz = dmath.cos(heading);
    const offset = (rng.next() - 0.5) * c.far;
    const cx = observer.x - dz * offset;
    const cz = observer.z + dx * offset;
    const altitude = env.ground(cx, cz) + 450 * (1 + rng.int(3));
    corridor = {
      x: cx - dx * c.far,
      z: cz - dz * c.far,
      dx,
      dz,
      y0: altitude,
      y1: altitude,
      length: c.far * 2,
    };
  }
  const { id } = nextSeqId(ctx, 'aircraft');
  const agent: AmbientAgentData = {
    kind: 'aircraft',
    type: vehicle?.id ?? 'proxy.airliner',
    ...(vehicle?.colors?.[0] !== undefined ? { color: vehicle.colors[0] } : {}),
    lane: '',
    s: 0,
    speed: q4(speed),
    seed,
    length,
    width,
    state: 'move',
    since: env.tick,
    hops: 0,
    air: {
      x: q4(corridor.x),
      z: q4(corridor.z),
      dx: q4(corridor.dx),
      dz: q4(corridor.dz),
      y0: q4(corridor.y0),
      y1: q4(corridor.y1),
      length: corridor.length,
    },
    spawnedTick: env.tick,
  };
  spawnWithTemplate(ctx, id, agent);
  return true;
}

/** Seed integer for a world seed plus an optional salt. */
export function ambientSeed(seed: string | number, salt?: string): number {
  return seedToInt(salt !== undefined ? `${seed}:${salt}` : `${seed}:ambient`);
}

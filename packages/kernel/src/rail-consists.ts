/**
 * Rail cars that meet: coupling, pushing, collisions and derailment, for the track-guided
 * vehicles of rail-vehicles.ts.
 *
 * Every tick, after the trains have run, each moving train's leading coupler is checked against
 * the other rail cars in the world, standing ones included. Touched gently ({@link
 * RAIL_COUPLING_SPEED}) the two couple into one consist; harder, they strike and share their
 * momentum; from {@link RAIL_DERAIL_SPEED} up, the cars at the collision leave the rails
 * (rail-derailment.ts) and what is left of both trains brakes in emergency. A car also leaves them
 * on a curve taken faster than it can stand ({@link railCurveSpeed}) and past the end of the track
 * from {@link RAIL_END_SPEED} up. Couplers opened by
 * {@link uncoupleRail} stay open until the cars have drawn apart, so cars can be pushed and let
 * go: a cut nobody drives rolls on until its hand brakes stop it.
 */
import { boostSpeedMultiplier, type VehicleData, type VehicleSpec } from '@bendyline/molen-schema';
import { type ComponentType, defineComponent, Transform, type TransformData } from './component';
import { dmath as m } from './dmath';
import { derailedMoving, railBody, railOverlap, stepDerailed } from './rail-derailment';
import {
  type ConsistCar,
  Coupled,
  type CoupledData,
  consistTrailLength,
  cutTrail,
  extendTrail,
  RAIL_END_SPEED,
  type RailStepInput,
  railHeight,
  railTrackState,
  refreshTrailHeights,
  runsOff,
  runTrail,
  stepRailVehicle,
  type TrackGuide,
  type TrackPose,
  trailAt,
  trailLength,
  trailSpeed,
  trailYaw,
} from './rail-vehicles';
import { vehicleRotation } from './vehicle-rotation';
import type { VehicleEnvironment, VehicleStateData } from './vehicles';
import type { World } from './world';

const Vehicle: ComponentType<VehicleData> = defineComponent<VehicleData>('vehicle');
const VehicleState: ComponentType<VehicleStateData> =
  defineComponent<VehicleStateData>('vehicleState');

/**
 * Fastest closing speed at which couplers catch, m/s (about 7 mph). Railways ask for 4 mph; this
 * leaves a driver at a keyboard some room.
 */
export const RAIL_COUPLING_SPEED = 3;
/** Closing speed from which a collision throws cars off the rails, m/s (about 18 mph). */
export const RAIL_DERAIL_SPEED = 8;
/**
 * The same against something that cannot roll away along the track (a car fouling a switch), and
 * onto track that a wreck has torn up.
 */
const SIDE_DERAIL_SPEED = 5;
/** Track is torn up this far around a derailed car, meters. */
const TORN = 2.5;
/** Share of its closing speed a train loses with each car it leaves in a wreck. */
const PILE_UP = 0.35;
/** Share of its speed a train loses with each car that tips over in a curve. */
const CURVE_LOSS = 0.12;
/**
 * How far the outer rail of a curve is taken to be raised, as the sideways acceleration it leaves
 * a car to stand, m/s² (6 inches, the most main lines have).
 */
const CANT = 1;
/**
 * A curve is measured between points this far ahead of and behind a car, meters: mapped track is
 * drawn in straight pieces, and over less the corners between them pass for tight curves.
 */
const CURVE_REACH = 35;
/** A curve begins where a train could take it at no more than this many times its speed. */
const BEND = 1.3;
/**
 * A track that turns tighter than this share of the distance between a car's trucks is a fault in
 * the map (a line that doubles back on itself, a turntable's rim), not a curve the car goes round.
 */
const TIGHTEST = 0.75;
/** Share of the closing speed a hard bump gives back. */
const BUMP_RESTITUTION = 0.2;
/** Another car's centreline within this of a train's coupler is in its way, meters. */
const IN_THE_WAY = 1.6;
/** The same for a car standing on the train's own track, where couplers can meet, meters. */
const IN_LINE = 0.8;
/** Opened couplers may catch again once the cars stand this far apart, meters. */
const APART = 1.5;
/** Most cars of one train thrown off by one collision. */
const MOST_THROWN = 6;
/** Longest train couplers will make up, meters: what a leader's trail can carry. */
const LONGEST_TRAIN = 1900;
/** Most couplings and derailments worked out in one tick; the rest follow on the next. */
const MAX_CHANGES = 12;
/** A re-railed car is set down at most this far along the track from where it lay, meters. */
const RERAIL_REACH = 600;

/** What the rail steps read of the host. */
export type RailEnvironment = Pick<VehicleEnvironment, 'groundHeight' | 'boostMode'> & {
  track: TrackGuide;
  /** Share of dry rail adhesion left, default 1. */
  adhesion?: number;
};

const G = 9.81;
const HELD: RailStepInput = { throttle: 0, steering: 0, brake: true };

/** A rail car in a consist, in trail order. */
interface Unit {
  id: string;
  spec: VehicleSpec;
  /** Its front faces the rear of the train. */
  turned: boolean;
  /** Its centre's distance behind the leader's, meters. */
  offset: number;
}
interface Consist {
  units: Unit[];
  mass: number;
}

/**
 * Couplings dropped this tick. A removal made inside a system waits for its end, and one collision
 * parts and joins the same cars several times over; every write installs a new object, so one that
 * was dropped stays dropped.
 */
const dropped = new WeakSet<CoupledData>();

/** How a car is coupled, as of this moment (see {@link dropped}). */
function couplingOf(world: World, id: string): CoupledData | undefined {
  const coupled = world.get(id, Coupled);
  return coupled && !dropped.has(coupled) ? coupled : undefined;
}

function drop(world: World, id: string): void {
  const coupled = world.get(id, Coupled);
  if (!coupled) return;
  dropped.add(coupled);
  world.remove(id, Coupled);
}

function couplerLength(spec: VehicleSpec): number {
  return spec.rail?.couplerLength ?? spec.length;
}

/** Units as the rail step takes them: the cars behind the leader. */
function carsOf(units: readonly Unit[]): ConsistCar[] {
  return units.slice(1).map(({ id, spec, offset, turned }) => ({
    id,
    spec,
    offset,
    ...(turned ? { turned: true } : {}),
  }));
}

function consist(units: Unit[]): Consist {
  units.sort((a, b) => a.offset - b.offset || (a.id < b.id ? -1 : 1));
  return { units, mass: units.reduce((sum, unit) => sum + unit.spec.mass, 0) };
}

function leaderUnit(world: World, id: string): Unit | undefined {
  const spec = world.get(id, Vehicle)?.spec;
  const state = world.get(id, VehicleState);
  return spec && state ? { id, spec, turned: state.track?.turned === true, offset: 0 } : undefined;
}

/** The consist a rail car is in. */
function consistWith(world: World, id: string): Consist {
  const leader = couplingOf(world, id)?.leader ?? id;
  const first = leaderUnit(world, leader);
  const units = first ? [first] : [];
  for (const [car, coupled] of world.query(Coupled)) {
    if (coupled.leader !== leader || dropped.has(coupled)) continue;
    const spec = world.get(car, Vehicle)?.spec;
    if (spec)
      units.push({ id: car, spec, turned: coupled.turned === true, offset: coupled.offset });
  }
  return consist(units);
}

/**
 * Entity ids of the cars coupled to a rail car, itself included, from the head of the train to its
 * tail (the first leads). A car on its own is a train of one.
 */
export function railConsist(world: World, id: string): string[] {
  return consistWith(world, id).units.map((unit) => unit.id);
}

/** Whether a car of a consist faces the rear of the train (see `coupled.turned`). */
export function railCarTurned(world: World, id: string): boolean {
  const coupled = couplingOf(world, id);
  return (coupled ?? world.get(id, VehicleState)?.track)?.turned === true;
}

/** Every consist among `rails` that is on its wheels, by leader. */
function readConsists(world: World, rails: readonly string[]): Map<string, Consist> {
  const units = new Map<string, Unit[]>();
  for (const id of rails) {
    const spec = world.get(id, Vehicle)?.spec;
    const state = world.get(id, VehicleState);
    if (!spec || !state || state.derailed !== undefined) continue;
    let coupled = couplingOf(world, id);
    if (coupled && !world.has(coupled.leader, VehicleState)) {
      // Its leader was taken out of the world: it stands on its own.
      drop(world, id);
      coupled = undefined;
    }
    const leader = coupled?.leader ?? id;
    const list = units.get(leader) ?? [];
    list.push({
      id,
      spec,
      turned: coupled ? coupled.turned === true : state.track?.turned === true,
      offset: coupled?.offset ?? 0,
    });
    units.set(leader, list);
  }
  const out = new Map<string, Consist>();
  for (const [leader, list] of units) out.set(leader, consist(list));
  return out;
}

// ---- running a consist ----

/** One rail step for a consist's leader: writes the leader and every coupled car. */
export function stepConsist(
  world: World,
  id: string,
  t: TransformData,
  state: VehicleStateData,
  input: RailStepInput,
  spec: VehicleSpec,
  dt: number,
  env: RailEnvironment,
  cars: readonly ConsistCar[],
): void {
  const result = stepRailVehicle(t, state, input, spec, dt, env, cars);
  world.set(id, Transform, result.transform);
  world.set(id, VehicleState, {
    ...result.state,
    steer: 0,
    roll: 0,
    vy: 0,
    grounded: true,
    waitingForTerrain: result.state.waitingForTerrain,
  });
  // The leader's wheel turn this step, unwrapped across the revolution, as a car facing the head
  // of the train turns.
  let turned = result.state.wheelAngle - state.wheelAngle;
  if (turned > m.PI) turned -= m.TAU;
  else if (turned < -m.PI) turned += m.TAU;
  if (result.state.track?.turned) turned = -turned;
  const speed = trailSpeed(result.state);
  for (const car of result.cars) {
    const carState = world.get(car.id, VehicleState);
    const carSpec = world.get(car.id, Vehicle)?.spec;
    world.set(car.id, Transform, car.transform);
    // A turned car runs backward along its own front: its speed and wheels the other way.
    const sense = car.turned ? -1 : 1;
    if (carState && carSpec)
      world.set(car.id, VehicleState, {
        ...carState,
        speed: speed * sense,
        boosted: result.state.boosted ?? false,
        yaw: car.yaw,
        pitch: car.pitch,
        roll: 0,
        grounded: true,
        waitingForTerrain: result.state.waitingForTerrain,
        wheelAngle:
          (carState.wheelAngle + sense * turned * (spec.wheelRadius / carSpec.wheelRadius)) % m.TAU,
      });
  }
  if (result.impact >= 1.5) emitHit(world, id, result.impact);
}

function emitHit(world: World, entity: string, speed: number): void {
  world.emit(speed >= 5 ? 'vehicle-impact' : 'vehicle-bump', { entity, speed });
}

/** Stand a consist's cars where its leader's trail puts them, keeping its speed. */
function placeConsist(world: World, units: readonly Unit[], env: RailEnvironment): void {
  const lead = units[0];
  if (!lead) return;
  const t = world.get(lead.id, Transform);
  const state = world.get(lead.id, VehicleState);
  if (!t || !state) return;
  const boostMode = state.boosted === true;
  stepConsist(world, lead.id, t, state, HELD, lead.spec, 0, { ...env, boostMode }, carsOf(units));
}

/**
 * Put a track-guided leader and its coupled cars on the rails: snap the leader to the track
 * under it, lay its trail and stand each car at its offset. Call after spawning a consist (or
 * moving one); returns false when the environment has no track guide or no track is there.
 *
 * `path` gives the way the train came as X/Z points from the leader's centre back, for a train
 * whose cars already stand somewhere (past a switch, say); the track behind it is walked on from
 * its last point. Without one the trail follows the straightest route behind the leader.
 */
export function settleRailConsist(
  world: World,
  leader: string,
  env: VehicleEnvironment,
  path?: readonly (readonly [number, number])[],
): boolean {
  const track = env.track;
  const t = world.get(leader, Transform);
  const state = world.get(leader, VehicleState);
  const { units } = consistWith(world, leader);
  const lead = units[0];
  if (!track || !t || !state || !lead?.spec.rail) return false;
  const rail: RailEnvironment = { track, groundHeight: env.groundHeight.bind(env) };
  const cars = carsOf(units);
  const yaw = trailYaw(state);
  const laid = railTrackState(t.pos, yaw, lead.spec, cars, rail, state.track?.prefer ?? 0);
  if (!laid) return false;
  if (path && path.length > 1) {
    const heightAt = railHeight(rail);
    const trail: number[] = laid.trail.slice(0, 3);
    for (const [x, z] of path.slice(1))
      push(trail, [x, heightAt(x, z, trail[trail.length - 2] as number), z]);
    extendTrail(trail, consistTrailLength(lead.spec, cars), track, heightAt, 0, yaw);
    if (trail.length >= 6) laid.trail = trail;
  }
  if (state.track?.turned) laid.turned = true;
  // Along its track, whichever way it was set down; then a zero step stands the leader's trucks
  // and every car in their places.
  const turn = laid.trail.length >= 6 ? trailAt(laid.trail, 0).yaw - yaw : 0;
  world.set(leader, VehicleState, {
    ...state,
    speed: 0,
    yaw: state.yaw + m.atan2(m.sin(turn), m.cos(turn)),
    track: laid,
  });
  placeConsist(world, units, rail);
  return true;
}

/**
 * Read the rail heights under a consist again and stand its cars on them: map heights refine as
 * finer terrain streams in, and a trail laid on coarse heights leaves cars floating or sunk.
 * Returns whether anything moved.
 */
export function refreshRailHeights(world: World, leader: string, env: VehicleEnvironment): boolean {
  const track = env.track;
  const state = world.get(leader, VehicleState);
  if (!track || !state?.track || !world.get(leader, Vehicle)?.spec.rail) return false;
  const rail: RailEnvironment = { track, groundHeight: env.groundHeight.bind(env) };
  const trail = refreshTrailHeights(state.track.trail, rail);
  if (!trail) return false;
  world.set(leader, VehicleState, { ...state, track: { ...state.track, trail } });
  placeConsist(world, consistWith(world, leader).units, rail);
  return true;
}

/** Speed of a consist along its trail without its travel boost, m/s: what its cars' hits weigh. */
function paceOf(state: Readonly<VehicleStateData>): number {
  return trailSpeed(state) / boostSpeedMultiplier(state.boosted);
}

/** Give a consist a speed along its trail, before its travel boost. */
function setPace(world: World, units: readonly Unit[], pace: number): void {
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  if (lead && state)
    world.set(lead.id, VehicleState, {
      ...state,
      speed: (lead.turned ? -pace : pace) * boostSpeedMultiplier(state.boosted),
    });
}

/** Put a consist's brakes on in emergency: they stay on until it stands. */
function dump(world: World, units: readonly Unit[]): void {
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  if (lead && state?.track)
    world.set(lead.id, VehicleState, { ...state, track: { ...state.track, emergency: true } });
}

/** Move a consist `distance` meters along its track (toward its head when positive). */
function shift(world: World, units: readonly Unit[], distance: number, env: RailEnvironment): void {
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  if (!lead || !state?.track || m.abs(distance) < 1e-3) return;
  const { trail, prefer, ref } = state.track;
  const needed = consistTrailLength(lead.spec, carsOf(units));
  const run = runTrail(
    { trail, prefer, yaw: trailYaw(state), ...(ref !== undefined ? { ref } : {}) },
    distance,
    needed,
    couplerLength(lead.spec) / 2,
    env,
  );
  if (!run) return;
  const { ref: _old, ...track } = state.track;
  world.set(lead.id, VehicleState, {
    ...state,
    yaw: lead.turned ? run.yaw + m.PI : run.yaw,
    track: { ...track, trail: run.trail, ...(run.ref !== undefined ? { ref: run.ref } : {}) },
  });
  placeConsist(world, units, env);
}

// ---- where a consist reaches ----

/** The head of a consist as a pose on its track. */
function headPose(state: Readonly<VehicleStateData>): (TrackPose & { y: number }) | undefined {
  if (!state.track) return undefined;
  const head = trailAt(state.track.trail, 0);
  const { ref } = state.track;
  return {
    x: head.x,
    y: head.y,
    z: head.z,
    yaw: trailYaw(state),
    ...(ref !== undefined ? { ref } : {}),
  };
}

/** A point `distance` meters up the track from a consist's head. */
function aheadOf(
  state: Readonly<VehicleStateData>,
  distance: number,
  track: TrackGuide,
): (TrackPose & { y: number }) | undefined {
  const head = headPose(state);
  if (!head) return undefined;
  const { y, ...from } = head;
  const step = track.advance(from, distance, state.track?.prefer ?? 0);
  const pose = step?.pose ?? from;
  // Past the end of the track the train's nose stands out straight.
  const rest = distance - (step?.moved ?? 0);
  return {
    x: pose.x + m.sin(pose.yaw) * rest,
    y,
    z: pose.z + m.cos(pose.yaw) * rest,
    yaw: pose.yaw,
  };
}

/** Distance from a consist's head to its rear coupler, meters. */
function rearReach(units: readonly Unit[]): number {
  const last = units[units.length - 1] as Unit;
  return last.offset + couplerLength(last.spec) / 2;
}

/**
 * Where a consist's coupler is at one end, looking out from the train: its head (`sense` 1) or
 * its tail (-1). Undefined for one that is not on a track.
 */
export function railEnd(
  world: World,
  id: string,
  sense: 1 | -1,
  track: TrackGuide,
): TrackPose | undefined {
  return endOf(world, consistWith(world, id).units, sense, track);
}

function endOf(
  world: World,
  units: readonly Unit[],
  sense: 1 | -1,
  track: TrackGuide,
): (TrackPose & { y: number }) | undefined {
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  if (!lead || !state?.track) return undefined;
  if (sense > 0) return aheadOf(state, couplerLength(lead.spec) / 2, track);
  const tail = trailAt(state.track.trail, rearReach(units));
  return { x: tail.x, y: tail.y, z: tail.z, yaw: tail.yaw + m.PI };
}

// ---- coupling ----

/** Append a point to a flat trail, unless it lies on the last one. */
function push(trail: number[], point: readonly [number, number, number]): void {
  const n = trail.length;
  if (
    n >= 3 &&
    m.hypot(point[0] - (trail[n - 3] as number), point[2] - (trail[n - 1] as number)) < 0.05
  )
    return;
  trail.push(point[0], point[1], point[2]);
}

/** The track a consist stands on, from its front coupler to its rear, as points. */
function pathUnder(
  world: World,
  units: readonly Unit[],
  track: TrackGuide,
): [number, number, number][] {
  const lead = units[0] as Unit;
  const state = world.get(lead.id, VehicleState);
  const trail = state?.track?.trail;
  if (!state || !trail) return [];
  const path: [number, number, number][] = [];
  const nose = couplerLength(lead.spec) / 2;
  for (let d = nose; d > 0.5; d -= 2) {
    const at = aheadOf(state, d, track);
    if (at) path.push([at.x, at.y, at.z]);
  }
  const reach = rearReach(units);
  let walked = 0;
  for (let i = 0; i + 2 < trail.length; i += 3) {
    if (i > 0)
      walked += m.hypot(
        (trail[i] as number) - (trail[i - 3] as number),
        (trail[i + 2] as number) - (trail[i - 1] as number),
      );
    if (walked >= reach) break;
    path.push([trail[i] as number, trail[i + 1] as number, trail[i + 2] as number]);
  }
  const tail = trailAt(trail, reach);
  path.push([tail.x, tail.y, tail.z]);
  return path;
}

/** Drop the points of a path within a meter of one of its ends (where another path joins it). */
function trimEnd(path: [number, number, number][], atStart: boolean): [number, number, number][] {
  const end = path[atStart ? 0 : path.length - 1];
  if (!end) return path;
  return path.filter((p) => m.hypot(p[0] - end[0], p[2] - end[2]) > 1);
}

/**
 * Couple `other` to the end of `train` that ran into it (`sense`: 1 its head, -1 its tail). The
 * train keeps the way its trail runs; whichever car is then foremost leads.
 */
function join(
  world: World,
  train: Consist,
  other: Consist,
  sense: 1 | -1,
  /** Both trails run the same way. */
  same: boolean,
  env: RailEnvironment,
): string {
  const trainState = world.get((train.units[0] as Unit).id, VehicleState) as VehicleStateData;
  const otherState = world.get((other.units[0] as Unit).id, VehicleState) as VehicleStateData;
  const boosted = trainState.boosted === true;
  const speed =
    (boostSpeedMultiplier(boosted) *
      (train.mass * paceOf(trainState) + other.mass * paceOf(otherState) * (same ? 1 : -1))) /
    (train.mass + other.mass);
  const theirPath = pathUnder(world, other.units, env.track);
  const added = other.units.map((unit) => ({ ...unit, turned: unit.turned === same }));
  if (!same) {
    theirPath.reverse();
    added.reverse();
  }
  const ourPath = pathUnder(world, train.units, env.track);
  const order = sense > 0 ? [...added, ...train.units] : [...train.units, ...added];
  const path =
    sense > 0
      ? [...trimEnd(theirPath, false), ...trimEnd(ourPath, true)]
      : [...trimEnd(ourPath, false), ...trimEnd(theirPath, true)];
  const points: number[] = [];
  for (const point of path) push(points, point);
  // The track behind the last car, where its own trail still remembers it.
  const last = sense > 0 ? train : same ? other : undefined;
  if (last) {
    const lastTrail = (last === train ? trainState : otherState).track?.trail ?? [];
    const behind = cutTrail(lastTrail, rearReach(last.units));
    for (let i = 3; i + 2 < behind.length; i += 3)
      push(points, [behind[i] as number, behind[i + 1] as number, behind[i + 2] as number]);
  }

  const units: Unit[] = [];
  let at = 0;
  for (const [i, unit] of order.entries()) {
    if (i > 0) at += (couplerLength((order[i - 1] as Unit).spec) + couplerLength(unit.spec)) / 2;
    units.push({ ...unit, offset: at });
  }
  const lead = units[0] as Unit;
  const trail = cutTrail(points, couplerLength(lead.spec) / 2);
  const needed = consistTrailLength(lead.spec, carsOf(units));
  if (trailLength(trail) < needed)
    extendTrail(trail, needed, env.track, railHeight(env), 0, trailAt(trail, 0).yaw);

  // The track reference under the head is still good where that car led before, facing this way.
  const ref =
    lead.id === train.units[0]?.id
      ? trainState.track?.ref
      : same && lead.id === other.units[0]?.id
        ? otherState.track?.ref
        : undefined;
  const emergency = trainState.track?.emergency === true || otherState.track?.emergency === true;
  for (const unit of units) {
    const state = world.get(unit.id, VehicleState);
    if (!state) continue;
    const { track: _track, ...rest } = state;
    const next: VehicleStateData = { ...rest, speed: unit.turned ? -speed : speed, boosted };
    if (unit === lead) {
      next.track = {
        trail,
        prefer: trainState.track?.prefer ?? 0,
        ...(ref !== undefined ? { ref } : {}),
        ...(unit.turned ? { turned: true } : {}),
        ...(emergency ? { emergency: true } : {}),
      };
      drop(world, unit.id);
    } else
      world.set(unit.id, Coupled, {
        leader: lead.id,
        offset: unit.offset,
        ...(unit.turned ? { turned: true } : {}),
      });
    world.set(unit.id, VehicleState, next);
  }
  placeConsist(world, units, env);
  return lead.id;
}

/**
 * Part a consist in front of its `index`th car, which then leads the cars behind it. Both parts
 * keep their speed.
 */
function part(world: World, units: readonly Unit[], index: number): void {
  const lead = units[0] as Unit;
  const first = units[index] as Unit;
  const leadState = world.get(lead.id, VehicleState);
  const state = world.get(first.id, VehicleState);
  if (!leadState || !state) return;
  drop(world, first.id);
  const speed = trailSpeed(leadState);
  if (leadState.track)
    world.set(first.id, VehicleState, {
      ...state,
      speed: first.turned ? -speed : speed,
      boosted: leadState.boosted ?? false,
      track: {
        trail: cutTrail(leadState.track.trail, first.offset),
        prefer: 0,
        ...(first.turned ? { turned: true } : {}),
        ...(leadState.track.emergency ? { emergency: true } : {}),
      },
    });
  for (const unit of units.slice(index + 1))
    world.set(unit.id, Coupled, {
      leader: first.id,
      offset: unit.offset - first.offset,
      ...(unit.turned ? { turned: true } : {}),
    });
}

/**
 * Open the coupler at one end of a rail car, by the car's own front and rear, standing or moving.
 * Both parts keep their speed: a part with no locomotive rolls until its hand brakes stop it, and
 * one with a locomotive but nobody driving brakes. The couplers stay open until the cars have
 * drawn apart, so the cars can still be pushed and let go. Emits `rail-uncoupled` with the car
 * that now leads the rear part. Returns that car's id, or undefined when nothing is coupled there.
 */
export function uncoupleRail(world: World, id: string, end: 'front' | 'rear'): string | undefined {
  const { units } = consistWith(world, id);
  const at = units.findIndex((unit) => unit.id === id);
  const unit = units[at];
  if (!unit) return undefined;
  const index = (end === 'front') !== unit.turned ? at : at + 1;
  const ahead = units[index - 1];
  const behind = units[index];
  if (!ahead || !behind) return undefined;
  part(world, units, index);
  world.patch(behind.id, VehicleState, { uncoupledFrom: ahead.id });
  world.emit('rail-uncoupled', { entity: behind.id, from: ahead.id });
  return behind.id;
}

/** Close the opened couplers of cars that have drawn apart since. */
function closeCouplers(world: World, rails: readonly string[]): void {
  for (const id of rails) {
    const state = world.get(id, VehicleState);
    const other = state?.uncoupledFrom;
    if (state === undefined || other === undefined) continue;
    const a = world.get(id, Transform)?.pos,
      b = world.get(other, Transform)?.pos;
    const sa = world.get(id, Vehicle)?.spec,
      sb = world.get(other, Vehicle)?.spec;
    const near =
      a &&
      b &&
      sa &&
      sb &&
      m.hypot(a[0] - b[0], a[2] - b[2]) < (couplerLength(sa) + couplerLength(sb)) / 2 + APART;
    if (near) continue;
    const { uncoupledFrom: _open, ...rest } = state;
    world.set(id, VehicleState, rest);
  }
}

// ---- collisions ----

/** Throw a rail car off the rails, out of whatever train it was in. */
function derail(
  world: World,
  id: string,
  velocity: readonly [number, number],
  yawRate: number,
  lean: number,
): void {
  const { units } = consistWith(world, id);
  const at = units.findIndex((unit) => unit.id === id);
  if (at >= 0 && at + 1 < units.length) part(world, units, at + 1);
  if (at > 0) part(world, units.slice(0, at + 1), at);
  const state = world.get(id, VehicleState);
  if (!state) return;
  const { track: _track, uncoupledFrom: _open, boosted: _boosted, ...rest } = state;
  const fx = m.sin(state.yaw),
    fz = m.cos(state.yaw);
  world.set(id, VehicleState, {
    ...rest,
    speed: velocity[0] * fx + velocity[1] * fz,
    lateralSpeed: velocity[0] * fz - velocity[1] * fx,
    yawRate,
    derailed: { lean },
  });
  world.emit('rail-derailed', { entity: id, speed: m.hypot(velocity[0], velocity[1]) });
}

/** -1 or 1 from two ids: which way a wreck starts to fold, the same on every machine. */
function foldSide(a: string, b: string): 1 | -1 {
  let hash = 7;
  for (const char of `${a}|${b}`) hash = (hash * 31 + char.charCodeAt(0)) & 0xffff;
  return hash & 4 ? 1 : -1;
}

/**
 * Throw the cars nearest a collision off the rails, folding to alternate sides, slower and
 * straighter the farther they are from it.
 */
function wreck(
  world: World,
  ids: readonly string[],
  /** Direction the wreck is carried in, and how fast, m/s. */
  along: readonly [number, number],
  speed: number,
  /** Closing speed past what the rails could take, m/s. */
  severity: number,
  side: 1 | -1,
): void {
  for (const [i, id] of ids.entries()) {
    const fade = 1 / (1 + 0.45 * i);
    const out = (i % 2 === 0 ? side : -side) * fade;
    const sideways = out * m.min(5, 1 + 0.35 * severity);
    const state = world.get(id, VehicleState);
    if (!state) continue;
    // Its left (+X facing +Z) from the direction of travel.
    const vx = along[0] * speed + along[1] * sideways,
      vz = along[1] * speed - along[0] * sideways;
    // Over onto its side in a bad one; else it leans out over the wheels it dug in. Right side
    // down is positive, and it leans the way it is thrown.
    const own = vx * m.cos(state.yaw) - vz * m.sin(state.yaw);
    const lean = severity * fade > 5 ? 1.4 : 0.08 + 0.03 * severity * fade;
    derail(world, id, [vx, vz], out * m.min(1.3, 0.35 + 0.08 * severity), own > 0 ? -lean : lean);
  }
}

// ---- curves and the end of the track ----

/**
 * Speed from which a rail car tips over on a curve of `radius` meters, m/s. The higher its centre of
 * mass for its gauge, the sooner: an autorack goes before the locomotive that pulls it.
 */
export function railCurveSpeed(spec: VehicleSpec, radius: number): number {
  const lean = (spec.rail?.gauge ?? 1.435) / 2 / m.max(0.3, spec.centerOfMass[1]);
  return m.sqrt((G * lean + CANT) * radius);
}

/** Change of direction from a-b to b-c, radians, positive to the left. */
function turnAt(
  a: readonly [number, number],
  b: readonly [number, number],
  c: readonly [number, number],
): number {
  const ux = b[0] - a[0],
    uz = b[1] - a[1],
    vx = c[0] - b[0],
    vz = c[1] - b[1];
  // Facing +Z, +X is on the left.
  return m.atan2(uz * vx - ux * vz, ux * vx + uz * vz);
}

/** Speed at which a car leaves a track that turns by `turn` over {@link CURVE_REACH}. */
function speedRound(spec: VehicleSpec, turn: number): number {
  const radius = CURVE_REACH / m.max(m.abs(turn), 1e-6);
  return radius < TIGHTEST * (spec.rail?.truckCenters ?? spec.wheelbase)
    ? Number.POSITIVE_INFINITY
    : railCurveSpeed(spec, radius);
}

/** X/Z of points at distances back along a trail, for many of them. */
function trailReader(trail: readonly number[]): (s: number) => [number, number] {
  const n = trail.length / 3;
  const cum = [0];
  for (let i = 1; i < n; i++)
    cum.push(
      (cum[i - 1] as number) +
        m.hypot(
          (trail[i * 3] as number) - (trail[i * 3 - 3] as number),
          (trail[i * 3 + 2] as number) - (trail[i * 3 - 1] as number),
        ),
    );
  return (s) => {
    let lo = 0,
      hi = n - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((cum[mid] as number) <= s) lo = mid;
      else hi = mid - 1;
    }
    // Past the tail the last piece's line continues.
    const span = (cum[lo + 1] as number) - (cum[lo] as number);
    const f = span > 1e-9 ? (s - (cum[lo] as number)) / span : 0;
    const x = trail[lo * 3] as number,
      z = trail[lo * 3 + 2] as number;
    return [
      x + ((trail[lo * 3 + 3] as number) - x) * f,
      z + ((trail[lo * 3 + 5] as number) - z) * f,
    ];
  };
}

/**
 * The speed at which each car of a consist would tip over on the track it is on now, and which way
 * that track turns toward the consist's head (radians, positive to the left).
 */
function* curveSpeeds(
  state: Readonly<VehicleStateData>,
  units: readonly Unit[],
  track: TrackGuide,
): Generator<{ unit: Unit; speed: number; turn: number }> {
  const trail = state.track?.trail;
  if (!trail || trail.length < 6) return;
  const behind = trailReader(trail);
  const at = (s: number): [number, number] => {
    if (s >= 0) return behind(s);
    const pose = aheadOf(state, -s, track);
    return pose ? [pose.x, pose.z] : behind(s);
  };
  for (const unit of units) {
    const turn = turnAt(
      at(unit.offset + CURVE_REACH),
      at(unit.offset),
      at(unit.offset - CURVE_REACH),
    );
    yield { unit, speed: speedRound(unit.spec, turn), turn };
  }
}

/**
 * Speed from which the first car of the train `id` is in would tip over on the track the train is
 * on now, m/s: infinite on the straight, and on track that holds its cars.
 */
export function railSpeedLimit(world: World, id: string, track: TrackGuide): number {
  const { units } = consistWith(world, id);
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  const at = lead && world.get(lead.id, Transform)?.pos;
  let limit = Number.POSITIVE_INFINITY;
  if (!state || !at || track.captive?.(at[0], at[2])) return limit;
  for (const { speed } of curveSpeeds(state, units, track)) limit = m.min(limit, speed);
  return limit;
}

/** Where a train leaves the rails if it runs on as fast as it does (see {@link railHazard}). */
export interface RailHazard {
  kind: 'curve' | 'end';
  /**
   * How far it is from the train's leading coupler (a curve, to where it begins), meters: 0 when
   * some of the train is there already.
   */
  distance: number;
  /**
   * The speed from which it throws the train off (a curve, where it is tightest), m/s, before any
   * travel boost.
   */
  speed: number;
}

/**
 * The first curve or end of track that a moving train would leave the rails at, at the speed it
 * has now, within `reach` meters of its leading coupler: a warning to its driver, in time to brake.
 */
export function railHazard(
  world: World,
  id: string,
  track: TrackGuide,
  reach: number,
): RailHazard | undefined {
  const { units } = consistWith(world, id);
  const lead = units[0];
  const state = lead && world.get(lead.id, VehicleState);
  if (!state?.track || state.derailed !== undefined) return undefined;
  const pace = m.abs(paceOf(state));
  if (pace < RAIL_END_SPEED) return undefined;
  const sense = trailSpeed(state) > 0 ? 1 : -1;
  const from = endOf(world, units, sense, track);
  if (!from || track.captive?.(from.x, from.z)) return undefined;
  let under = Number.POSITIVE_INFINITY;
  for (const { speed } of curveSpeeds(state, units, track)) under = m.min(under, speed);
  if (under <= pace) return { kind: 'curve', distance: 0, speed: under };
  // On from the leading coupler, half a measure at a time.
  const step = CURVE_REACH / 2;
  const { y: _y, ...start } = from;
  const points: [number, number][] = [[from.x, from.z]];
  let pose: TrackPose = start;
  let prefer = state.track.prefer;
  // The curve being walked round: where it began, and the speed it can be taken at.
  let bend: { distance: number; speed: number } | undefined;
  for (let walked = 0; walked < reach + CURVE_REACH; ) {
    const next = track.advance(pose, step, prefer);
    if (!next) break;
    walked += next.moved;
    pose = next.pose;
    if (next.junction) prefer = 0;
    if (next.moved < step - 1e-6 && bend !== undefined && bend.speed <= pace) break;
    if (next.moved < step - 1e-6)
      return walked <= reach && runsOff(track, pose)
        ? { kind: 'end', distance: walked, speed: RAIL_END_SPEED }
        : undefined;
    points.push([pose.x, pose.z]);
    const n = points.length;
    if (n < 5) continue;
    const turn = turnAt(
      points[n - 5] as [number, number],
      points[n - 3] as [number, number],
      points[n - 1] as [number, number],
    );
    let speed = Number.POSITIVE_INFINITY;
    for (const { spec } of units) speed = m.min(speed, speedRound(spec, turn));
    if (speed < pace * BEND) {
      bend ??= { distance: m.max(0, walked - CURVE_REACH), speed };
      bend.speed = m.min(bend.speed, speed);
    } else {
      if (bend !== undefined && bend.speed <= pace) break;
      bend = undefined;
    }
  }
  return bend !== undefined && bend.speed <= pace ? { kind: 'curve', ...bend } : undefined;
}

/**
 * Throw the leading car of a train off the end of its track, or the first of its cars that takes
 * the curve it is in too fast to stand. One at a time: the rest, slowed by the loss, come to it on
 * their own.
 */
function leaveRails(world: World, train: Consist, env: RailEnvironment): void {
  const lead = train.units[0] as Unit;
  const state = world.get(lead.id, VehicleState) as VehicleStateData;
  const pace = m.abs(paceOf(state));
  if (pace < RAIL_END_SPEED) return;
  const sense = trailSpeed(state) > 0 ? 1 : -1;
  if (state.track?.ended) {
    // The step leaves a train its speed at the end of the track only when it runs off it.
    const nose = train.units[sense > 0 ? 0 : train.units.length - 1] as Unit;
    const end = endOf(world, train.units, sense, env.track);
    if (!end) return;
    emitHit(world, nose.id, pace);
    setPace(world, train.units, sense * pace * (1 - PILE_UP));
    dump(world, train.units);
    const along = [m.sin(end.yaw), m.cos(end.yaw)] as const;
    wreck(world, [nose.id], along, pace, pace - RAIL_END_SPEED, foldSide(nose.id, 'end'));
    dumpRest(world, train.units, [nose.id]);
    return;
  }
  const at = world.get(lead.id, Transform)?.pos;
  if (!at || env.track.captive?.(at[0], at[2])) return;
  let tipped: { unit: Unit; turn: number } | undefined;
  for (const { unit, speed, turn } of curveSpeeds(state, train.units, env.track)) {
    if (speed > pace) continue;
    tipped = { unit, turn };
    // The first to come to the curve goes first.
    if (sense > 0) break;
  }
  if (!tipped) return;
  const { unit, turn } = tipped;
  const yaw = (world.get(unit.id, VehicleState) as VehicleStateData).yaw;
  // The way it runs: along its own front, unless it is turned or the train backs.
  const ahead = unit.turned === sense > 0 ? -1 : 1;
  setPace(world, train.units, sense * pace * (1 - CURVE_LOSS));
  dump(world, train.units);
  // It goes over outward, onto its side unless it was slow. Backing, the turn runs the other way.
  wreck(
    world,
    [unit.id],
    [m.sin(yaw) * ahead, m.cos(yaw) * ahead],
    pace,
    0.3 * pace,
    turn * sense > 0 ? -1 : 1,
  );
  dumpRest(world, train.units, [unit.id]);
}

/** A rail car in the way of a train's leading coupler. */
interface Obstruction {
  id: string;
  /** How far the coupler has run past the near end of the car, meters. */
  depth: number;
  /** Cosine of the angle between the train's way and the car's front. */
  facing: number;
  /** Sideways distance of the coupler from the car's centreline, meters. */
  lateral: number;
  derailed: boolean;
  /** Only the track beside a derailed car is reached, not the car. */
  torn?: boolean;
}

function obstruction(
  world: World,
  rails: readonly string[],
  train: Consist,
  sense: 1 | -1,
  end: TrackPose & { y: number },
): Obstruction | undefined {
  const own = new Set(train.units.map((unit) => unit.id));
  const hx = m.sin(end.yaw),
    hz = m.cos(end.yaw);
  const nose = train.units[sense > 0 ? 0 : train.units.length - 1] as Unit;
  let best: Obstruction | undefined;
  for (const id of rails) {
    if (own.has(id)) continue;
    const t = world.get(id, Transform);
    const spec = world.get(id, Vehicle)?.spec;
    if (!t || !spec) continue;
    const half = couplerLength(spec) / 2;
    const dx = end.x - t.pos[0],
      dz = end.z - t.pos[2];
    if (m.abs(dx) > half + 4 || m.abs(dz) > half + 4 || m.abs(end.y - t.pos[1]) > 3) continue;
    const state = world.get(id, VehicleState);
    if (!state) continue;
    const fx = m.sin(state.yaw),
      fz = m.cos(state.yaw);
    const facing = hx * fx + hz * fz;
    if (state.derailed !== undefined) {
      // It lies at any angle: the train's nose against its footprint.
      const noseAt = world.get(nose.id, Transform);
      const noseState = world.get(nose.id, VehicleState);
      if (!noseAt || !noseState) continue;
      const ours = railBody(nose.id, noseAt, noseState, nose.spec);
      const body = railBody(id, t, state, spec);
      if ((t.pos[0] - ours.x) * hx + (t.pos[2] - ours.z) * hz <= 0) continue;
      const contact = railOverlap(ours, body);
      if (contact) {
        const { nx, nz, depth } = contact;
        if (nx * hx + nz * hz > 0.3 && (!best || best.torn || depth < best.depth))
          best = { id, depth, facing, lateral: 0, derailed: true };
        if (best?.id === id) continue;
      }
      body.halfLength += TORN;
      body.halfWidth += TORN;
      const near = best ? undefined : railOverlap(ours, body);
      if (near) best = { id, depth: near.depth, facing, lateral: 0, derailed: true, torn: true };
      continue;
    }
    const along = dx * fx + dz * fz;
    const lateral = m.abs(dx * fz - dz * fx);
    if (lateral > IN_THE_WAY || m.abs(along) > half) continue;
    const depth = facing > 0 ? along + half : half - along;
    if (!best || best.torn || depth < best.depth)
      best = { id, depth, facing, lateral, derailed: false };
  }
  return best;
}

/**
 * Work out what a moving train has run into this tick, if anything. Returns true when consists
 * changed (coupled or derailed), so the others must be read again.
 */
function meet(
  world: World,
  rails: readonly string[],
  consists: ReadonlyMap<string, Consist>,
  train: Consist,
  dt: number,
  env: RailEnvironment,
): boolean {
  const lead = train.units[0] as Unit;
  const state = world.get(lead.id, VehicleState) as VehicleStateData;
  const sense = trailSpeed(state) > 0 ? 1 : -1;
  const end = endOf(world, train.units, sense, env.track);
  if (!end) return false;
  const hit = obstruction(world, rails, train, sense, end);
  if (!hit) return false;
  const nose = train.units[sense > 0 ? 0 : train.units.length - 1] as Unit;
  const hx = m.sin(end.yaw),
    hz = m.cos(end.yaw);
  // A boosted train covers more ground than its speed; its hits weigh what they would without.
  const ground = m.abs(trailSpeed(state));
  const pace = m.abs(paceOf(state));
  // On a monorail's beam cars only ever bump.
  const held = env.track.captive?.(end.x, end.z) === true;

  if (hit.derailed) {
    const struck = world.get(hit.id, VehicleState) as VehicleStateData;
    const spec = world.get(hit.id, Vehicle)?.spec as VehicleSpec;
    const body = railBody(hit.id, world.get(hit.id, Transform) as TransformData, struck, spec);
    const theirs = body.vx * hx + body.vz * hz;
    const closing = pace - theirs;
    if (closing <= 1e-6 || (hit.torn && closing < SIDE_DERAIL_SPEED)) return false;
    let shared = pace;
    if (!hit.torn) {
      shared = (train.mass * pace + spec.mass * theirs) / (train.mass + spec.mass);
      const vx = body.vx + hx * (shared - theirs),
        vz = body.vz + hz * (shared - theirs);
      const fx = m.sin(struck.yaw),
        fz = m.cos(struck.yaw);
      world.set(hit.id, VehicleState, {
        ...struck,
        speed: vx * fx + vz * fz,
        lateralSpeed: vx * fz - vz * fx,
      });
      setPace(world, train.units, sense * shared);
      if (closing >= 1.5) emitHit(world, nose.id, closing);
      if (closing < SIDE_DERAIL_SPEED) return false;
    }
    // Into the wreck with it: the cars behind pile up against it.
    setPace(world, train.units, sense * m.max(0, shared - PILE_UP * closing));
    dump(world, train.units);
    const side = foldSide(nose.id, hit.id);
    wreck(world, [nose.id], [hx, hz], shared, closing - SIDE_DERAIL_SPEED, side);
    dumpRest(world, train.units, [nose.id]);
    return true;
  }

  let other = consists.get(couplingOf(world, hit.id)?.leader ?? hit.id);
  if (!other) return false;
  const at = other.units.findIndex((unit) => unit.id === hit.id);
  const struck = other.units[at] as Unit;
  // Which way the struck train's trail runs against this one's travel.
  const way = struck.turned ? -hit.facing : hit.facing;
  const exposed = way > 0 ? at === other.units.length - 1 : at === 0;
  let onLine =
    exposed && m.abs(hit.facing) > 0.8 && hit.lateral < IN_LINE && hit.depth <= 2 + 2 * ground * dt;
  const otherLead = other.units[0] as Unit;
  if (onLine && world.get(otherLead.id, VehicleState)?.track === undefined) {
    // Cars that have stood where the map put them: give them the track they stand on.
    onLine = settleRailConsist(world, otherLead.id, env);
    other = consistWith(world, struck.id);
  }

  if (!onLine) {
    // Fouling the track from beside it (at a switch, or across it): it does not roll away.
    if (pace >= SIDE_DERAIL_SPEED && !held) {
      const severity = pace - SIDE_DERAIL_SPEED;
      const side = foldSide(nose.id, struck.id);
      emitHit(world, nose.id, pace);
      dump(world, train.units);
      setPace(world, train.units, sense * pace * 0.6);
      wreck(world, [struck.id], [hx, hz], pace * 0.4, severity, side);
      wreck(world, [nose.id], [hx, hz], pace * 0.6, severity, side === 1 ? -1 : 1);
      dumpRest(world, train.units, [nose.id]);
      dumpRest(world, other.units, [struck.id]);
      return true;
    }
    setPace(world, train.units, 0);
    shift(world, train.units, -sense * m.min(hit.depth, ground * dt), env);
    if (pace >= 1.5) emitHit(world, nose.id, pace);
    return false;
  }

  const along = way > 0 ? 1 : -1;
  const theirs = paceOf(world.get(otherLead.id, VehicleState) as VehicleStateData) * along;
  const closing = pace - theirs;
  if (closing <= 1e-6) {
    // Already moving together, but a boost carried this one into the other.
    const ahead = trailSpeed(world.get(otherLead.id, VehicleState) as VehicleStateData) * along;
    if (ground > ahead) shift(world, train.units, -sense * hit.depth, env);
    return false;
  }
  const total = train.mass + other.mass;
  const shared = (train.mass * pace + other.mass * theirs) / total;

  if (closing >= RAIL_DERAIL_SPEED && !held) {
    const severity = closing - RAIL_DERAIL_SPEED;
    const side = foldSide(nose.id, struck.id);
    // Cars of each train from the collision outward.
    const ours = train.units.map((unit) => unit.id);
    if (sense < 0) ours.reverse();
    const others = other.units.map((unit) => unit.id);
    if (way > 0) others.reverse();
    const thrown = others.slice(0, m.min(MOST_THROWN, 1 + m.floor(severity / 4)));
    const wrecked = ours.slice(0, m.min(MOST_THROWN, m.floor(severity / 4)));
    emitHit(world, struck.id, closing);
    setPace(world, train.units, sense * shared);
    setPace(world, other.units, along * shared);
    dump(world, train.units);
    dump(world, other.units);
    wreck(world, thrown, [hx, hz], shared + 0.15 * closing, severity, side);
    wreck(world, wrecked, [hx, hz], shared, severity, side === 1 ? -1 : 1);
    dumpRest(world, train.units, wrecked);
    dumpRest(world, other.units, thrown);
    return true;
  }

  // Couplers just opened push without catching, and so does a train already as long as a trail.
  const open =
    world.get(nose.id, VehicleState)?.uncoupledFrom === struck.id ||
    world.get(struck.id, VehicleState)?.uncoupledFrom === nose.id;
  const long = rearReach(train.units) + rearReach(other.units) > LONGEST_TRAIN;
  shift(world, train.units, -sense * hit.depth, env);
  if (!open && !long && closing <= RAIL_COUPLING_SPEED) {
    const leader = join(world, train, other, sense, sense * along > 0, env);
    world.emit('rail-coupled', { entity: struck.id, to: nose.id, leader, speed: closing });
    return true;
  }
  const bounce = open ? 0 : BUMP_RESTITUTION * closing;
  setPace(world, train.units, sense * (shared - (bounce * other.mass) / total));
  setPace(world, other.units, along * (shared + (bounce * train.mass) / total));
  // Set rolling at however gentle a push: a host drawing it as part of its yard must know.
  if (closing > 0.3 || theirs === 0) {
    world.emit('rail-struck', { entity: struck.id, by: nose.id, speed: closing });
    if (closing >= 1.5) emitHit(world, struck.id, closing);
  }
  return false;
}

/** Emergency brakes on whatever is left on the rails of a train that lost cars. */
function dumpRest(world: World, units: readonly Unit[], lost: readonly string[]): void {
  const leaders = new Set<string>();
  for (const unit of units)
    if (!lost.includes(unit.id)) leaders.add(couplingOf(world, unit.id)?.leader ?? unit.id);
  for (const leader of leaders) dump(world, consistWith(world, leader).units);
}

/**
 * Work out what the rail cars `rails` (every rail vehicle in the world) did to each other this
 * tick, after their trains have run: leave the rails in a curve or at the end of the track,
 * couple, push, collide and derail, and slide the derailed.
 */
export function stepRailContacts(
  world: World,
  rails: readonly string[],
  dt: number,
  env: RailEnvironment,
): void {
  let rolling = false;
  let sliding = false;
  let open = false;
  for (const id of rails) {
    const state = world.get(id, VehicleState);
    if (!state) continue;
    open ||= state.uncoupledFrom !== undefined;
    if (state.derailed !== undefined) sliding ||= derailedMoving(state);
    else rolling ||= state.speed !== 0;
  }
  if (open) closeCouplers(world, rails);
  if (!rolling && !sliding) return;
  if (rolling) {
    for (const [leader, train] of [...readConsists(world, rails)].sort(([a], [b]) =>
      a < b ? -1 : 1,
    ))
      if (world.get(leader, VehicleState)?.track) leaveRails(world, train, env);
    for (let changes = 0; changes < MAX_CHANGES; changes++) {
      const consists = readConsists(world, rails);
      let changed = false;
      for (const leader of [...consists.keys()].sort()) {
        const train = consists.get(leader) as Consist;
        const state = world.get(leader, VehicleState);
        if (!state?.track || m.abs(state.speed) < 1e-4) continue;
        if (meet(world, rails, consists, train, dt, env)) {
          changed = true;
          break;
        }
      }
      if (!changed) break;
    }
  }
  stepDerailed(world, rails, dt, env.groundHeight.bind(env));
}

// ---- clearing up ----

/** Whether a car of half length `half` fits on the track at `pose`, all of it on the rails. */
function onRails(pose: TrackPose, half: number, track: TrackGuide): boolean {
  return [pose.yaw, pose.yaw + m.PI].every(
    (yaw) => (track.advance({ ...pose, yaw }, half, 0)?.moved ?? 0) >= half - 0.1,
  );
}

/** Whether a car of half length `half` stands on the track at `pose` clear of every other. */
function roomAt(
  pose: TrackPose,
  half: number,
  others: readonly { x: number; z: number; fx: number; fz: number; half: number }[],
  track: TrackGuide,
): boolean {
  const near = others.filter((o) => m.hypot(o.x - pose.x, o.z - pose.z) < o.half + half + 4);
  if (near.length === 0) return true;
  for (const yaw of [pose.yaw, pose.yaw + m.PI])
    for (let d = 0; d <= half + 1; d += 2) {
      const at = track.advance({ ...pose, yaw }, d, 0)?.pose;
      if (!at) return false;
      for (const o of near) {
        const dx = at.x - o.x,
          dz = at.z - o.z;
        const along = m.clamp(dx * o.fx + dz * o.fz, -o.half, o.half);
        if (m.hypot(dx - o.fx * along, dz - o.fz * along) < 2.6) return false;
      }
    }
  return true;
}

/**
 * Lift derailed cars that have come to rest back onto the nearest free track, in the order given,
 * upright and uncoupled. Cars still sliding, on their rails, or with no track within `radius`
 * meters (default 60) are left. Returns the ids that were re-railed.
 */
export function rerailVehicles(
  world: World,
  ids: readonly string[],
  env: VehicleEnvironment,
  radius = 60,
): string[] {
  const track = env.track;
  if (!track) return [];
  const lying = ids.filter((id) => {
    const state = world.get(id, VehicleState);
    return state?.derailed !== undefined && !derailedMoving(state);
  });
  // The ones to be lifted are out of each other's way.
  const waiting = new Set(lying);
  const done: string[] = [];
  for (const id of lying) {
    const t = world.get(id, Transform);
    const state = world.get(id, VehicleState);
    const spec = world.get(id, Vehicle)?.spec;
    if (!t || !state || !spec) continue;
    const others: { x: number; z: number; fx: number; fz: number; half: number }[] = [];
    for (const [other, at, vehicle, theirs] of world.query(Transform, Vehicle, VehicleState))
      if (vehicle.spec.rail && other !== id && !waiting.has(other))
        others.push({
          x: at.pos[0],
          z: at.pos[2],
          fx: m.sin(theirs.yaw),
          fz: m.cos(theirs.yaw),
          half: couplerLength(vehicle.spec) / 2,
        });
    // It may lie across the track: look for one running any way, nearest first.
    let start: TrackPose | undefined;
    let nearest = Number.POSITIVE_INFINITY;
    for (const turn of [0, m.PI / 4, -m.PI / 4, m.PI / 2]) {
      const pose = track.snap({ x: t.pos[0], z: t.pos[2], yaw: state.yaw + turn }, radius);
      const away = pose ? m.hypot(pose.x - t.pos[0], pose.z - t.pos[2]) : nearest;
      if (pose && away < nearest - 0.1) {
        nearest = away;
        start = pose;
      }
    }
    if (!start) continue;
    const half = couplerLength(spec) / 2;
    let found: TrackPose | undefined;
    let over: TrackPose | undefined;
    for (let d = 0; d <= RERAIL_REACH && !found; d += 4)
      for (const back of [false, true]) {
        const from = back ? { ...start, yaw: start.yaw + m.PI } : start;
        const at = track.advance(from, d, 0);
        if (!at || at.moved < d - 0.5) continue;
        const pose = back ? { ...at.pose, yaw: at.pose.yaw + m.PI } : at.pose;
        if (!roomAt(pose, half, others, track)) continue;
        if (onRails(pose, half, track)) {
          found = pose;
          break;
        }
        // On a piece of track shorter than itself it hangs over the end.
        over ??= pose;
      }
    found ??= over;
    if (!found) continue;
    const { derailed: _off, uncoupledFrom: _open, track: _track, ...rest } = state;
    world.set(id, Transform, {
      ...t,
      pos: [found.x, t.pos[1], found.z],
      rot: vehicleRotation(found.yaw),
    });
    world.set(id, VehicleState, {
      ...rest,
      speed: 0,
      lateralSpeed: 0,
      yawRate: 0,
      vy: 0,
      yaw: found.yaw,
      pitch: 0,
      roll: 0,
      grounded: true,
    });
    waiting.delete(id);
    if (!settleRailConsist(world, id, env)) continue;
    done.push(id);
    world.emit('rail-rerailed', { entity: id });
  }
  return done;
}

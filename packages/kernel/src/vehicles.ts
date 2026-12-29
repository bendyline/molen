import {
  type ActuatorInputs,
  type ActuatorPositions,
  type AircraftCollisionProbe,
  type AircraftContact,
  type AircraftStateData,
  type BoatData,
  type BoatStateData,
  boostSpeedMultiplier,
  type JsonObject,
  resolveWeather,
  snowCoverAt,
  type VehicleDamageState,
  type VehicleData,
  type VehicleSpec,
  type WeatherData,
} from '@bendyline/molen-schema';
import { actuatorsSettled, stepActuators } from './actuators';

export { actuatorsSettled, stepActuators } from './actuators';

import { stepPartDebris } from './aircraft-collision';
import { BoostMode } from './boost';
import {
  resolveVehiclePartContacts,
  vehiclePartAuthority,
  vehiclePartProbes,
} from './vehicle-damage';

export { vehiclePartProbes } from './vehicle-damage';

import { type ComponentType, defineComponent, Transform, type TransformData } from './component';
import { dmath as m } from './dmath';
import { looseStiffness, tirePeakAngle } from './dynamics/wheel';
import { applyGlassCrash, type GlassCrashLoad, installGlass } from './glass';
import { approach, quatNormalize, quatRotateVec3, yawOf } from './math3d';
import { type RailEnvironment, stepConsist, stepRailContacts } from './rail-consists';
import {
  type ConsistCar,
  Coupled,
  consistsOf,
  type RailStepInput,
  type TrackGuide,
  type VehicleTrackState,
} from './rail-vehicles';

export {
  RAIL_COUPLING_SPEED,
  RAIL_DERAIL_SPEED,
  type RailHazard,
  railCarTurned,
  railConsist,
  railCurveSpeed,
  railEnd,
  railHazard,
  railSpeedLimit,
  refreshRailHeights,
  rerailVehicles,
  settleRailConsist,
  uncoupleRail,
} from './rail-consists';

export {
  type ConsistCar,
  Coupled,
  type CoupledData,
  carOnTrail,
  consistOffsets,
  consistTrailLength,
  RAIL_END_SPEED,
  railTrackState,
  stepRailVehicle,
  TRAIL_STEP,
  type TrackAdvance,
  type TrackGuide,
  type TrackPose,
  type TrackRoute,
  trailAt,
  trailLength,
  trailSpeed,
  trailYaw,
  type VehicleTrackState,
} from './rail-vehicles';
export { type TrackLineInput, TrackNetwork, type TrackNetworkPose } from './track-network';

import { groundFieldOf } from './terrain';
import {
  type CarBody,
  type CarBodyContact,
  carBodyGroundContacts,
  carBodyInertia,
  carBodyOutline,
  resolveCarBodyContacts,
  stepCarBody,
} from './vehicle-body';
import { type PowertrainState, stepPowertrain } from './vehicle-powertrain';
import { vehicleRotation } from './vehicle-rotation';
import {
  KICKS_PER_SECOND,
  PIVOT_BITE,
  PIVOT_CURVE,
  PIVOT_LEAN,
  PIVOT_STEP,
  PIVOT_STEP_SPEED,
  type PoleCarry,
  poleCarries,
  RUNNER_BACKING_EASE,
  SKID_BRAKE,
  SKID_EDGE,
  SKID_FROM,
  STROKE_SECONDS,
  strokePush,
} from './vehicle-runners';
import {
  initialWheelsState,
  restOnStops,
  sportSlideShare,
  stepWheels,
  strutReach,
  type WheelsState,
  wheelsGeometry,
} from './vehicle-wheels';

export {
  engineTorqueCurve,
  type PowertrainState,
  powertrainWheelForce,
  stepPowertrain,
} from './vehicle-powertrain';
export { vehicleRotation } from './vehicle-rotation';
export { type PoleCarry, RUNNER_ACROSS_ANGLE, strokeBend } from './vehicle-runners';

import { weatherOf } from './weather';
import { windField } from './wind';
import type { World } from './world';

export interface VehicleInputData extends JsonObject {
  actuators?: ActuatorInputs;
  throttle: number;
  steering: number;
  /** Service brakes on all wheels, anti-lock; holds the car at rest. */
  brake: boolean;
  /** Locks the rear wheels so they slide instead of rolling, for handbrake turns. */
  handbrake?: boolean;
  /** How hard the brake pedal is pressed while `brake` is true, 0..1; default 1. */
  brakePedal?: number;
  /**
   * `assisted` (the default): the steering is held to what the tires can use and countersteers
   * a slide, and the car has its traction, stability and anti-lock controls. `direct`: the
   * steering is the wheel angle and none of those act: the bare car.
   *
   * `sport` is a car driven for the fun of it, on four struts (`VehicleSpec.wheels`; anything
   * else drives as `assisted`). The controllers it has are still on, set to let the tires slide:
   * the driven wheels spin up under hard power, the tail can be steered out on the throttle and
   * held there, and past about 40° of slide nothing catches it. The brakes are quicker, and
   * brake and throttle held together at a stand spin a rear-driven car's wheels on the spot.
   */
  controlMode?: 'assisted' | 'direct' | 'sport';
  /**
   * On skis or a snowboard: the rider digs in to speed up. A skier pushes off both poles, a
   * boarder kicks with the rear foot, again and again while it is true, and a push once begun is
   * finished. See `RunnerSpec.dig`; without it this does nothing.
   */
  dig?: boolean;
  /**
   * On skis or a snowboard: a harder turn than `steering` asks for, -1..1, right positive. The
   * rider plants the pole on that side (a boarder puts a hand down), sets the edges hard and
   * swings round it, tighter and at more cost in speed; at a stand they step round on the spot.
   * It turns by itself, and adds to `steering`.
   */
  pivot?: number;
  /**
   * On skis or a snowboard: 0..1, throw them across the way they are going and skid, to slow down.
   * The way does not change: let go, they come round to it again.
   */
  skid?: number;
}
export interface VehicleStateData extends VehicleDamageState {
  actuators?: ActuatorPositions;
  /** Kernel-owned: horizontal speeds include the 4× travel boost. */
  boosted?: boolean;
  speed: number;
  steer: number;
  yaw: number;
  pitch: number;
  roll: number;
  vy: number;
  grounded: boolean;
  waitingForTerrain: boolean;
  wheelAngle: number;
  /**
   * Bicycle crank angle; holds while coasting or braking. On a push-powered cycle, the phase of
   * the current push.
   */
  pedalAngle?: number;
  /** Push-powered cycles: 0 riding sideways to 1 turned forward to push off. */
  kick?: number;
  /**
   * Cycles with `cycle.paddle`: 0 with the feet on the pedals or footrests to 1 with them down on
   * the ground, walking the machine backward (see `CycleSpec.paddle`).
   */
  paddle?: number;
  /** Cycles with `cycle.paddle`: the phase of the feet's backward walk, radians. */
  paddleAngle?: number;
  /**
   * On runners: phase of the hard push under way (`VehicleInputData.dig`), 0–1: a double push of
   * the poles, or a boarder's kick. Present only during one.
   */
  stroke?: number;
  /**
   * On runners: the hard turn the rider is making round a planted pole or hand, -1 (left) to 1
   * (right), eased. Present only while there is one.
   */
  plant?: number;
  /**
   * On runners: how far they are thrown across the way to scrub speed, -1 (tips to the left) to 1
   * (to the right), eased; at 1 they are turned `RUNNER_ACROSS_ANGLE`. `yaw` stays the way they
   * are going. Present only while they are.
   */
  across?: number;
  /**
   * Skis: where the hands carry the two poles while they work them: how far each hand has moved
   * from its grip, and the pole's lean about it. Present only then; the poles hang otherwise.
   */
  poles?: { left: PoleCarry; right: PoleCarry };
  /** Sideways speed in m/s, positive to the left: the slide. */
  lateralSpeed?: number;
  /** Yaw rate in rad/s, positive turning left. */
  yawRate?: number;
  /** Suspension pitch on top of the terrain, nose down positive, and its rate. */
  bodyPitch?: number;
  bodyPitchRate?: number;
  /** Suspension roll on top of the terrain, right side down positive, and its rate. */
  bodyRoll?: number;
  bodyRollRate?: number;
  /** With wheels on struts: the body above its ride height in meters, and its rate. */
  bodyHeave?: number;
  bodyHeaveRate?: number;
  /** With wheels on struts: wheel speeds in rad/s, front left, front right, rear left, rear right. */
  wheelSpin?: [number, number, number, number];
  /** With wheels on struts: the load on each wheel in newtons, in the same order. */
  wheelLoad?: [number, number, number, number];
  /**
   * With wheels on struts: how far the road holds each wheel up its strut from the static ride
   * height, in meters and the same order. Positive is compressed; a wheel that hangs clear of the
   * road is at the strut's full reach below it.
   */
  wheelTravel?: [number, number, number, number];
  /**
   * With wheels on struts, on the road: how far the road under each wheel stands above the plane
   * `bodyHeave`, `bodyPitch` and `bodyRoll` are measured from, in meters and the same order. That
   * plane lies through the road under all four wheels, so this is the road's twist, and for a
   * moment what a bump or a change of slope has not yet tipped the plane by. Absent where it
   * would be all zeros: on a level road.
   */
  wheelRoad?: [number, number, number, number];
  /**
   * With wheels on struts, on the road: how fast the road under each wheel is rising as its
   * tire follows it, in meters per second and the same order: what the dampers work against.
   * Like `wheelRoad`, absent where it would be all zeros: on a level road.
   */
  wheelRoadRate?: [number, number, number, number];
  /**
   * With wheels on struts: true for each wheel whose strut the road closed solid and which has
   * not yet opened to its ride height again. Present only while there is one.
   */
  wheelSpent?: [boolean, boolean, boolean, boolean];
  /**
   * Present while a car on four wheels is off the plane of its road: in the air, tipping over,
   * tumbling, or lying on its side or roof. Its transform is then its true pose and it moves as
   * a free rigid body until it stands on its wheels again; `pitch` and `roll` are its own
   * attitude, not the terrain's.
   */
  freeBody?: {
    /** Velocity of the center of mass in world axes, m/s (horizontal parts include a boost). */
    velocity: [number, number, number];
    /** Angular velocity about the body's left, up and forward axes, rad/s. */
    omega: [number, number, number];
    /** Seconds it has lain still off its wheels; after half a second it rests. */
    still?: number;
  };
  /** 0–1: how far the tires are past their grip (sliding, wheelspin or locked wheels). */
  skid?: number;
  /**
   * With wheels on struts: how fast each tire slides over the ground, m/s, in the order of
   * `wheelSpin`: what it leaves in rubber, smoke or thrown dirt. 0 for a tire that grips or
   * carries nothing; absent while none slides.
   */
  wheelSlide?: [number, number, number, number];
  /** With a powertrain: the selected gear, -1 reverse and 1 upward the forward gears. */
  gear?: number;
  /** With a powertrain: engine speed in rev/min. */
  rpm?: number;
  /** With a powertrain: 0–1 share of the engine's torque being delivered. */
  engineLoad?: number;
  /** With a powertrain: seconds until the gearbox may change gear again. */
  shift?: number;
  /** 0–1: how hard traction or stability control is intervening. */
  assist?: number;
  /** Grip of the surface under the wheels relative to dry pavement, when the host reports one. */
  surfaceGrip?: number;
  /**
   * 0–1 unevenness of the ground under the wheels (`VehicleSurface.roughness`, with lying snow
   * blended in): what shakes the body on its springs. Absent on pavement and smooth ground. Sound
   * reads it: tires squeal on pavement, and rumble over rough ground instead.
   */
  surfaceRoughness?: number;
  /** Meters of lying snow under the vehicle; absent on bare ground. */
  snowDepth?: number;
  /**
   * On runners (skis, a board, a sled): meters the ground has dropped away under a body falling
   * freely, taken up by the rider's legs or the sled's springs while the runners stay on the snow.
   * Past what those can reach it takes off. Present only while above zero.
   */
  floating?: number;
  /**
   * A skier or snowboarder down after a hard landing or a hit: seconds until they are up again,
   * counting once they have slid to a stop. Down they neither steer nor push. Present only while
   * above zero.
   */
  fallen?: number;
  /** Deep snow is holding the vehicle against its own drive. */
  stuck?: boolean;
  /**
   * How long it has been held by what it is pressed against (a wall, another car): seconds of
   * refused moves, counting back down as it moves freely, at most twice {@link HELD_STILL}. From
   * `HELD_STILL` on it has no speed. Present only while above zero.
   */
  held?: number;
  /** Track-guided vehicles: the rails under it and the route chosen at the next switch. */
  track?: VehicleTrackState;
  /**
   * Rail vehicles: thrown off the rails by a collision, leaning toward `lean` radians (as `roll`).
   * It slides and slews to rest (`speed`, `lateralSpeed`, `yawRate`) and stays where it lies until
   * {@link rerailVehicles} puts it back.
   */
  derailed?: { lean: number };
  /**
   * Rail vehicles: the car its coupler was just opened from ({@link uncoupleRail}). The two push
   * each other without catching until they have drawn apart.
   */
  uncoupledFrom?: string;
}
export interface SeatData extends JsonObject {
  id: string;
  role: 'driver' | 'passenger';
  position: [number, number, number];
}
export interface MountableData extends JsonObject {
  seats: SeatData[];
  exits: [number, number, number][];
  entries?: [number, number, number][];
  reach: number;
  /** What a player boards, as a prompt names it ("Ferris wheel"); rides in dioramas carry one. */
  title?: string;
}
export interface MountedData extends JsonObject {
  vehicle: string;
  seat: string;
}
export const Vehicle: ComponentType<VehicleData> = defineComponent<VehicleData>('vehicle');
export const VehicleInput: ComponentType<VehicleInputData> =
  defineComponent<VehicleInputData>('vehicleInput');
export const VehicleState: ComponentType<VehicleStateData> =
  defineComponent<VehicleStateData>('vehicleState');
export const Mountable: ComponentType<MountableData> = defineComponent<MountableData>('mountable');
export const Mounted: ComponentType<MountedData> = defineComponent<MountedData>('mounted');
export const IDLE_VEHICLE_INPUT: VehicleInputData = { throttle: 0, steering: 0, brake: true };

/**
 * Vehicles, boats and aircraft whose driver's seat holds a boosted traveller (`boostMode` on the
 * rider). Only these travel boosted: traffic, other drivers and passengers' vehicles do not.
 */
export function boostedVehicles(world: World): Set<string> {
  const out = new Set<string>();
  for (const [, mounted, boost] of world.query(Mounted, BoostMode))
    if (
      boost.enabled &&
      world
        .get(mounted.vehicle, Mountable)
        ?.seats.some((s) => s.id === mounted.seat && s.role === 'driver')
    )
      out.add(mounted.vehicle);
  return out;
}

/**
 * How hard a vehicle's brakes are on (0-1) by the rule its step applies: the brake, as hard as
 * its pedal is pressed; throttle held against the way it rolls (a driver holding the reverse key
 * at speed); or a cycle's back-pedal, which is off while the rider's feet walk it backward
 * (`paddle`, `VehicleStateData.paddle`). `speed` is its signed speed along its heading
 * (`VehicleStateData.speed`). For what a renderer shows of it: brake lamps, a pedal pressed.
 */
export function vehicleBrakeApplied(
  input: Pick<VehicleInputData, 'throttle' | 'brake' | 'brakePedal'>,
  speed: number,
  cycle = false,
  paddle = 0,
): number {
  if (input.brake) return m.clamp(input.brakePedal ?? 1, 0, 1);
  const throttle = m.clamp(input.throttle, -1, 1);
  return throttle * speed < -0.1 || (cycle && throttle < 0 && !(paddle > 0)) ? 1 : 0;
}

/**
 * Whether a vehicle's reversing lamps are lit, for what a renderer shows of it: with a gearbox,
 * while reverse is selected (`VehicleStateData.gear` -1: taken at rest, held until it is driven
 * forward, so the lamps stay lit as it stands on the brake in reverse); without one, while the
 * driver holds reverse and it is not still rolling forward (that is braking). Never on a cycle,
 * which has no reverse gear. `input` undefined (nobody driving) leaves them off.
 */
export function vehicleReversing(
  input: Pick<VehicleInputData, 'throttle'> | undefined,
  state: Pick<VehicleStateData, 'speed' | 'gear'>,
  cycle = false,
): boolean {
  if (cycle || input === undefined) return false;
  if (state.gear !== undefined) return state.gear < 0;
  return input.throttle < 0 && state.speed < 0.1;
}

export function initialVehicleState(yaw = 0): VehicleStateData {
  return {
    speed: 0,
    steer: 0,
    yaw,
    pitch: 0,
    roll: 0,
    vy: 0,
    grounded: true,
    waitingForTerrain: false,
    wheelAngle: 0,
    lateralSpeed: 0,
    yawRate: 0,
    bodyPitch: 0,
    bodyPitchRate: 0,
    bodyRoll: 0,
    bodyRollRate: 0,
    skid: 0,
  };
}
/** Repair a stopped road vehicle in place, restoring part geometry and clearing its debris. */
export function repairVehicle(world: World, id: string): boolean {
  const state = world.get(id, VehicleState);
  if (!state?.damage || !state.grounded || m.hypot(state.speed, state.lateralSpeed ?? 0) > 0.5)
    return false;
  const repaired = { ...state };
  delete repaired.damage;
  delete repaired.debris;
  world.set(id, VehicleState, repaired);
  return true;
}
/**
 * Set a stopped car that has come to rest off its wheels (on its side, its roof, or wedged)
 * back on them where it lies, facing the way it faced. Returns false for a car that is moving,
 * is on its wheels already, or has no ground under it.
 */
export function rightVehicle(world: World, id: string, env: VehicleEnvironment): boolean {
  const state = world.get(id, VehicleState);
  const t = world.get(id, Transform);
  const spec = world.get(id, Vehicle)?.spec;
  if (!state?.freeBody || !t || !spec) return false;
  if (m.hypot(...state.freeBody.velocity) > 0.7 || m.hypot(...state.freeBody.omega) > 0.5)
    return false;
  // Where its center of mass is, not where its floor has ended up.
  const center = vehicleLocalPoint(t, spec.centerOfMass);
  const yaw = state.yaw;
  const offset = vehicleLocalPoint(
    { pos: [0, 0, 0], rot: vehicleRotation(yaw) },
    spec.centerOfMass,
  );
  const x = center[0] - offset[0];
  const z = center[2] - offset[2];
  const ground = env.groundHeight(x, z, center[1]);
  if (ground === undefined || !Number.isFinite(ground)) return false;
  const righted = { ...state, ...initialVehicleState(yaw) };
  delete righted.freeBody;
  delete righted.wheelSpin;
  delete righted.wheelLoad;
  delete righted.wheelTravel;
  delete righted.wheelRoad;
  delete righted.wheelRoadRate;
  delete righted.wheelSpent;
  delete righted.bodyHeave;
  delete righted.bodyHeaveRate;
  world.set(id, VehicleState, righted);
  world.patch(id, Transform, { pos: [x, ground, z], rot: vehicleRotation(yaw) });
  return true;
}
/**
 * Set a stopped road vehicle down at world X/Z on the ground there, nose along `yaw`, upright and
 * at rest (its damage as it was: {@link repairVehicle} mends): a stuck car put back on the road.
 * Returns false for a vehicle still moving, or with no ground at the spot. The caller checks that
 * the spot is clear.
 */
export function placeVehicle(
  world: World,
  id: string,
  env: VehicleEnvironment,
  x: number,
  z: number,
  yaw: number,
): boolean {
  const state = world.get(id, VehicleState);
  if (!state || !world.get(id, Transform) || !world.get(id, Vehicle)) return false;
  const moving = state.freeBody
    ? m.hypot(...state.freeBody.velocity) > 0.7 || m.hypot(...state.freeBody.omega) > 0.5
    : m.hypot(state.speed, state.lateralSpeed ?? 0) > 0.7;
  if (moving) return false;
  const ground = env.groundHeight(x, z);
  if (ground === undefined || !Number.isFinite(ground)) return false;
  const placed = { ...state, ...initialVehicleState(yaw) };
  delete placed.freeBody;
  delete placed.wheelSpin;
  delete placed.wheelLoad;
  delete placed.wheelTravel;
  delete placed.wheelRoad;
  delete placed.wheelRoadRate;
  delete placed.wheelSpent;
  delete placed.wheelSlide;
  delete placed.bodyHeave;
  delete placed.bodyHeaveRate;
  delete placed.stuck;
  world.set(id, VehicleState, placed);
  world.patch(id, Transform, { pos: [x, ground, z], rot: vehicleRotation(yaw) });
  return true;
}
export function vehicleMounts(spec: VehicleSpec): MountableData {
  return {
    seats: [{ id: 'driver', role: 'driver', position: [...spec.driverEye] }],
    exits: [
      [spec.width / 2 + 0.65, 0, spec.driverEye[2]],
      [-spec.width / 2 - 0.65, 0, spec.driverEye[2]],
      [0, 0, -spec.length / 2 - 0.8],
    ],
    reach: 3,
  };
}
/** Share of lying snow left on a paved road: ploughed, then packed down by traffic. */
const PLOUGHED = 0.3;
/** What the wheels roll on, relative to dry pavement. */
export interface VehicleSurface {
  /** Tire friction as a share of the grip on dry pavement. */
  grip: number;
  /** Extra rolling resistance in m/s²: soft ground drags at the wheels. */
  drag: number;
  /**
   * 0–1 unevenness: shakes the body on its springs as the car moves, and the springs' work over
   * the bumps costs speed, more the faster the car goes (`roughGroundDrag`).
   */
  roughness: number;
  /**
   * Share of the weather's lying snow left on this surface: 1 on open ground (the default), less
   * on a road that is ploughed and packed down by traffic.
   */
  snow?: number;
  /**
   * 0–1: how far the ground gives way under a tire; 0 (the default) is a road. On loose ground a
   * car on four struts answers its steering more slowly, slides progressively instead of letting
   * go, and keeps nearly all its grip while it does.
   */
  loose?: number;
  /**
   * Meters between the bumps `roughness` shakes a car on four struts over: about 1.5 for a
   * gravel road's washboard or a field's rows, 5 (the default) and up for a meadow or dunes.
   */
  bumpLength?: number;
}
/**
 * Stock surfaces by the names map data uses for roads and land cover. Pavement is the baseline;
 * loose and soft ground grips less, drags more, is rougher and lets a tire slide. `grass` is
 * rough open ground (a meadow, a verge); `lawn` is mown turf; `field` is cultivated ground,
 * ploughed or in a crop's rows; `scrub` is brush and heath; `leaves` is a forest floor.
 */
export const VEHICLE_SURFACES: Readonly<Record<string, VehicleSurface>> = {
  asphalt: { grip: 1, drag: 0, roughness: 0, snow: PLOUGHED },
  concrete: { grip: 1, drag: 0, roughness: 0, snow: PLOUGHED },
  paved: { grip: 1, drag: 0, roughness: 0, snow: PLOUGHED },
  metal: { grip: 0.75, drag: 0, roughness: 0.1, snow: PLOUGHED, bumpLength: 1 },
  wood: { grip: 0.85, drag: 0.05, roughness: 0.2, snow: PLOUGHED, bumpLength: 1.2 },
  stone: { grip: 0.9, drag: 0.05, roughness: 0.35, snow: PLOUGHED, bumpLength: 1.1 },
  gravel: { grip: 0.62, drag: 0.35, roughness: 0.45, loose: 0.9, bumpLength: 1.6 },
  dirt: { grip: 0.68, drag: 0.3, roughness: 0.5, loose: 0.5, bumpLength: 3.2 },
  lawn: { grip: 0.6, drag: 0.45, roughness: 0.45, loose: 0.35, bumpLength: 6 },
  grass: { grip: 0.55, drag: 0.6, roughness: 0.6, loose: 0.4, bumpLength: 5 },
  field: { grip: 0.5, drag: 0.9, roughness: 0.8, loose: 0.8, bumpLength: 1.8 },
  scrub: { grip: 0.5, drag: 0.9, roughness: 0.85, loose: 0.7, bumpLength: 3 },
  leaves: { grip: 0.5, drag: 0.7, roughness: 0.75, loose: 0.8, bumpLength: 2.6 },
  sand: { grip: 0.5, drag: 1.6, roughness: 0.4, loose: 1, bumpLength: 8 },
  mud: { grip: 0.42, drag: 1.4, roughness: 0.55, loose: 0.9, bumpLength: 4 },
  snow: { grip: 0.35, drag: 0.6, roughness: 0.3, loose: 0.8, bumpLength: 6 },
};
/** The stock surface for a map surface name; undefined (pavement) for names it does not know. */
export function vehicleSurface(kind: string | undefined): VehicleSurface | undefined {
  return kind !== undefined && Object.hasOwn(VEHICLE_SURFACES, kind)
    ? VEHICLE_SURFACES[kind]
    : undefined;
}
/** `VehicleSurface.bumpLength` where a surface gives none, and the height such bumps shake by, m. */
const BUMP_LENGTH = 5;
const BUMP_HEIGHT = 0.02;
/**
 * Three trains of bumps on rough ground: which way each runs (a unit vector), how long it is
 * against `VehicleSurface.bumpLength`, and where it starts. They cross, so no heading runs along
 * them all.
 */
const BUMP_TRAINS: readonly (readonly [number, number, number, number])[] = [
  [0.956, 0.292, 1, 0],
  [-0.208, 0.978, 1.31, 1.7],
  [0.731, -0.682, 0.63, 4.1],
];
/** Bumps under X/Z too small to be in the ground a host reports, about -1.7 to 1.7. */
function surfaceBump(x: number, z: number, length: number): number {
  let sum = 0;
  for (const [ax, az, scale, phase] of BUMP_TRAINS)
    sum += m.sin((((x * ax + z * az) / (length * scale)) % 1) * m.TAU + phase);
  return 0.577 * sum;
}
/** The wheel radius in meters the stock surfaces' drag is measured for: a car's. */
const SURFACE_WHEEL_RADIUS = 0.33;
/**
 * How much harder soft and rough ground drags at wheels of `wheelRadius` than at a car's. A small
 * wheel sinks further into soft ground and drops into bumps a large one rolls over; resistance on
 * deformable ground goes about as the square root of sinkage over diameter, so this is
 * √(0.33 / r), held between 0.8 (a truck's wheels) and 3 (a skateboard's).
 */
export function surfaceWheelScale(wheelRadius: number): number {
  if (!(wheelRadius > 0)) return 1;
  return m.clamp(m.sqrt(SURFACE_WHEEL_RADIUS / wheelRadius), 0.8, 3);
}
/**
 * m/s² of resistance for each m/s of speed on ground of roughness 1 at a car's wheels. Tuned so a
 * sedan's engine, flat out, holds about 75 km/h on `grass`, 90 on `dirt` and 60 on a forest floor,
 * where pavement lets it reach its top speed.
 */
export const ROUGH_GROUND_DRAG = 0.35;
/**
 * The rolling resistance rough ground adds, in m/s² for each m/s of forward speed: the work the
 * springs and dampers do over the bumps, which grows with how often they come (the speed) and
 * with the square of how high they are (`roughness`). It is nothing at a crawl and caps the speed
 * on rough ground where a constant drag would only shave it: a car with power to spare reached
 * nearly its road speed across a field. Small wheels suffer more (`surfaceWheelScale`), and a
 * vehicle built for the rough (`looseSurfaceGrip`: its tread and the suspension that comes with
 * it) is spared up to half of it. Runners glide over what they slide on: none.
 */
export function roughGroundDrag(
  roughness: number,
  spec: Pick<VehicleSpec, 'wheelRadius' | 'looseSurfaceGrip' | 'runners'>,
): number {
  if (spec.runners !== undefined || !(roughness > 0)) return 0;
  return (
    ROUGH_GROUND_DRAG *
    roughness *
    roughness *
    surfaceWheelScale(spec.wheelRadius) *
    (1 - 0.5 * (spec.looseSurfaceGrip ?? 0))
  );
}
/** Host collision adapter. All positions are absolute metric coordinates. */
export interface VehicleEnvironment {
  /**
   * The surface under X/Z (at the vehicle's height `y`): grip, drag and roughness relative to
   * dry pavement. Undefined, or no callback, is pavement. Asked once per step for a moving car.
   */
  surface?(x: number, z: number, y?: number): VehicleSurface | undefined;
  /** Optional detailed contacts for independent wheels and panels, in world coordinates. */
  contacts?(probes: readonly AircraftCollisionProbe[], entity: string): readonly AircraftContact[];
  /**
   * Boost every vehicle this steps (pure step calls default to false). Unset, an installed
   * system boosts only vehicles driven by a boosted traveller (`boostedVehicles`).
   */
  boostMode?: boolean;
  /** Surface under X/Z. `y` is the vehicle's height: stacked decks are told apart by it. */
  groundHeight(x: number, z: number, y?: number): number | undefined;
  /**
   * Whether the vehicle's body fits at `position`, nose along `yaw`. `pitch` and `roll` (rad,
   * nose down and right side up positive, as {@link vehicleRotation}) are the plane of the road
   * under its wheels there, when the solver knows it: a body kept level on a steep street has
   * its low end down at the paving. Omitted (level) for a free body and by older callers.
   */
  canOccupy?(
    position: [number, number, number],
    yaw: number,
    spec: VehicleSpec,
    entity: string,
    pitch?: number,
    roll?: number,
  ): boolean;
  canExit?(position: [number, number, number], actor: string, vehicle: string): boolean;
  /** Weather for wet or snowy grip and wind; installVehicles reads the world's weather. */
  weather?: WeatherData;
  /** Simulation time in seconds at the start of the step; moves gusts. Default 0. */
  time?: number;
  /**
   * Track network for vehicles with `spec.rail`: they follow it (and their coupled cars follow
   * them). Without one a rail vehicle drives straight with locked steering.
   */
  track?: TrackGuide;
}
export function vehicleLocalPoint(
  t: TransformData,
  point: [number, number, number],
): [number, number, number] {
  const [x, y, z] = point,
    [qx, qy, qz, qw] = t.rot;
  const tx = 2 * (qy * z - qz * y),
    ty = 2 * (qz * x - qx * z),
    tz = 2 * (qx * y - qy * x);
  return [
    t.pos[0] + x + qw * tx + qy * tz - qz * ty,
    t.pos[1] + y + qw * ty + qz * tx - qx * tz,
    t.pos[2] + z + qw * tz + qx * ty - qy * tx,
  ];
}
/** Depth in meters by which lying snow drags at a wheel as much as packed snow ever does. */
const SNOW_PACKED_DEPTH = 0.05;
/**
 * Rolling resistance of wheels of `wheelRadius` through lying snow `depth` meters deep, in m/s².
 * `packed` is the drag of a firm snow surface, reached within a few centimeters. `deep` is the
 * wheels ploughing and the floor dragging: it grows with the square of the depth against the
 * wheel's size, about 3 m/s² where the snow reaches 60% of the wheel's radius, which is past
 * what most cars can push through. `tread` (a spec's `looseSurfaceGrip`) wins back 40%.
 */
export function snowDrag(
  depth: number,
  wheelRadius: number,
  tread = 0,
): { packed: number; deep: number } {
  if (!(depth > 0)) return { packed: 0, deep: 0 };
  const sink = depth / (0.6 * wheelRadius);
  const relief = 1 - 0.4 * tread;
  return {
    packed:
      (VEHICLE_SURFACES.snow as VehicleSurface).drag * m.min(1, depth / SNOW_PACKED_DEPTH) * relief,
    deep: 3 * sink * sink * relief,
  };
}

/**
 * Friction left on the road in the weather, as a share of dry grip: a road is wet (or covered) as
 * soon as rain or snow falls, and heavier falls take more. Temperature never turns rain to ice.
 */
export function weatherGrip(weather: WeatherData | undefined): number {
  if (!weather) return 1;
  const { kind, intensity } = resolveWeather(weather).precipitation;
  if (kind === 'none') return 1;
  const amount = m.min(1, 0.3 + intensity);
  return kind === 'rain' ? 1 - 0.3 * amount : 1 - 0.6 * amount;
}

/** Straight-line tire grip relative to side grip. */
const LONGITUDINAL_GRIP = 1.15;
/** Tire curve shape: side force peaks, then falls to about 85% of the peak as the tire slides. */
const TIRE_SHAPE = 1.35;
const TIRE_PEAK = m.tan(m.PI / (2 * TIRE_SHAPE));
/**
 * Side force (opposing the slip) of a tire carrying `load` at `slip` radians, with `capacity`
 * newtons of friction left after braking or drive, and a 0–1 measure of how far past its peak.
 */
function tire(slip: number, capacity: number, load: number, stiffness: number) {
  const cap = m.max(capacity, 0.001 * load);
  const b = (stiffness * load) / (TIRE_SHAPE * cap);
  const peak = TIRE_PEAK / b;
  return {
    force: -cap * m.sin(TIRE_SHAPE * m.atan(b * slip)),
    over: m.clamp((m.abs(slip) / peak - 0.7) / 0.6, 0, 1),
  };
}

/**
 * Share of its wheel's radius, from the bottom of the tire, up to which a car on struts rolls
 * onto an edge: three quarters, where the edge meets the tire about 75 degrees round from its
 * contact patch. A pickup's tire climbs a 30 cm step, a sedan's about 24 cm.
 */
const WHEEL_CLIMB = 0.75;

/**
 * Drop a wheel's contacts with anything it can roll onto: a touch low on the tire, under
 * `maxStepHeight` above its bottom, is ground that wheel support and the step limit already
 * resolve. A wheel sphere clears its support by a few centimeters, so lane paint, a draped
 * overlay's edge, a gentle crease in the road, or the springs' squat met it at every turn of the
 * wheel, and each horizontal impulse took the car's whole closing speed: cars stalled on open
 * road. No tire mounts a step near its axle, so the band ends at 0.6 of the wheel's radius
 * whatever the step limit: a wall, a tall step or another car still meets the wheel higher up.
 *
 * A car on struts (`struts`) climbs more than that. Pushed against an edge, its tire wraps the
 * corner and its strut takes the rise, so it rolls up an edge to `WHEEL_CLIMB` of its radius
 * whatever `maxStepHeight` says. `maxStepHeight` is then only the most the ground under all its
 * wheels together may rise in one step. Held to `maxStepHeight` (16 to 18 cm for most cars), a
 * pickup stopped dead at the 20 to 30 cm edges between a lawn or planting strip and the graded
 * street beside it, at any throttle.
 */
function withoutClimbableWheelContacts(
  contacts: readonly AircraftContact[],
  probes: readonly AircraftCollisionProbe[],
  spec: VehicleSpec,
  struts: boolean,
): readonly AircraftContact[] {
  const ceilings = new Map<string, number>();
  for (const part of spec.collisionParts ?? []) {
    if (part.role !== 'frontWheel' && part.role !== 'rearWheel') continue;
    for (const probe of probes)
      if (probe.part === part.id) {
        const band = struts
          ? m.max(m.min(spec.maxStepHeight, probe.radius * 0.6), probe.radius * WHEEL_CLIMB)
          : m.min(spec.maxStepHeight, probe.radius * 0.6);
        const climbable = probe.center[1] - probe.radius + band;
        ceilings.set(part.id, m.min(ceilings.get(part.id) ?? Infinity, climbable));
      }
  }
  if (ceilings.size === 0) return contacts;
  return contacts.filter((contact) => {
    const ceiling = ceilings.get(contact.part);
    return ceiling === undefined || contact.point[1] > ceiling;
  });
}

/**
 * Which way to push a blocked car out of an obstacle: the opposite of the short moves the host's
 * collision query refuses. Returns the count of refused moves (0 or 8 mean no usable normal).
 */
function contactNormal(
  env: VehicleEnvironment,
  pos: [number, number, number],
  yaw: number,
  spec: VehicleSpec,
  id: string,
  reach: number,
  pitch: number,
  roll: number,
): { normal: [number, number]; blocked: number } {
  let nx = 0;
  let nz = 0;
  let blocked = 0;
  for (let i = 0; i < 8; i++) {
    const angle = (i * m.TAU) / 8;
    const dx = m.cos(angle);
    const dz = m.sin(angle);
    const at: [number, number, number] = [pos[0] + dx * reach, pos[1], pos[2] + dz * reach];
    if (env.canOccupy?.(at, yaw, spec, id, pitch, roll) ?? true) continue;
    nx -= dx;
    nz -= dz;
    blocked++;
  }
  const length = m.hypot(nx, nz);
  return length > 1e-6
    ? { normal: [nx / length, nz / length], blocked }
    : { normal: [0, 0], blocked: blocked === 0 ? 0 : 8 };
}

/**
 * Roll or pitch on the struts, rad, past which a car with one whole side (or end) of its wheels
 * off the road is no longer a car in the road's plane: it is balancing on the other pair.
 */
const TIP_ANGLE = 0.08;
/**
 * Beyond these a body has left its struts and the plane they stand on: this many times the
 * suspension's travel above it, or this lean (rad) against it. Held to the plane there, a car
 * running off a ramp's lip was pulled down after the falling ground at 10 m/s.
 */
const LEFT_STRUTS = 2;
const LEFT_LEAN = 0.29;
/**
 * Roll stability control: up on the wheels of one side, a car with stability control brakes them
 * until they slide, which leaves them this share of their grip. Tires that hold trip a car
 * sliding sideways over themselves; tires that slide let it down again.
 */
const ROLL_CONTROL = 0.45;
/**
 * The driver of a `sport` car winds on lock in this share of the time, and turns the front tires
 * this share of the way to their peak slip.
 */
const SPORT_HANDS = 0.8;
const SPORT_LOCK = 0.85;
/** Slide of the tail (rad) from which they start to unwind it; they hold it at about half again. */
const SPORT_HOLD = 0.3;
/** Share of the slip a wheel held straight allows its front tires, given up on loose ground. */
const LOOSE_HANDS = 0.9;
/**
 * Seconds a road vehicle may be held where it was, its moves refused, before it is taken to be
 * pressed against what refuses it and keeps no speed (`VehicleStateData.held`): longer than a hit
 * takes to bounce or scrape it away.
 */
export const HELD_STILL = 0.1;
/**
 * How closely a wheel on its tire follows the road, rad/s: about 12 Hz, where a wheel hops on
 * its tire. A tire is a spring too, and rolls onto an edge over its own contact patch: the hub
 * meets a square step over a few hundredths of a second, not in an instant, and does not follow
 * ripples that come faster than this at all. Without it a strut's damper would take every edge
 * of the road at the speed the car crosses it.
 */
const TIRE_FOLLOW = 75;
/**
 * Slower than that, a wheel rolls onto an edge over the ground it covers, not in a set time: it
 * takes most of a curb's height over about four times this many meters, the way a tire's hub
 * climbs the edge's corner, and so climbs a curb at walking pace a few times slower than at a
 * run. Held to the tire's own rate at every speed, a wheel met a curb at walking pace as hard as
 * at 20 km/h: its strut closed solid and the car was thrown off the curb at 1 m/s. A wheel
 * standing still settles onto ground that moves under it at `TIRE_SETTLE`, rad/s.
 */
const TIRE_CLIMB = 0.14;
const TIRE_SETTLE = 3;

/** Transform origin of a free car body: the point under its middle at ride height. */
function bodyOrigin(body: CarBody, spec: VehicleSpec): [number, number, number] {
  const offset = quatRotateVec3(body.rot, spec.centerOfMass);
  return [body.center[0] - offset[0], body.center[1] - offset[1], body.center[2] - offset[2]];
}

/** Newtons a rider's feet push a cycle backward with by default (`CycleSpec.paddle.force`). */
export const PADDLE_FORCE = 300;
/**
 * Meters a rider walking a cycle backward goes per step of both feet: each foot is planted for
 * 60% of it, over the 0.35 m the rider pose (molen-figures' riding.ts) pushes it along.
 */
const PADDLE_STRIDE = 0.6;
/**
 * Meters a rider's legs (or a sled's springs) can follow ground that drops away faster than they
 * fall. The slopes of a height map meet at small angles every few meters, which at speed would
 * otherwise be a hop each.
 */
const RUNNER_REACH = 0.35;
/**
 * A skier or boarder goes down when they meet the slope they land on faster than this straight into
 * it, in m/s (about a 3 m drop to the flat; a drop onto a matching slope is hardly any), or land
 * traveling this far off the way they point, or hit something at this speed.
 */
const RUNNER_LANDING = 7.5;
const RUNNER_ASKEW = m.PI / 3;
const RUNNER_HIT = 4;
/** Seconds down once stopped, and how far over they lie, radians. */
const RUNNER_DOWN = 1.1;
const RUNNER_LYING = 1.15;

/**
 * One car, substepped at 120 Hz or finer: a dynamic bicycle model. Each axle's tires turn slip
 * into side force up to the road's grip and then let go, sharing that grip with drive and brakes
 * (a friction circle), so a car can understeer, oversteer, spin its wheels or slide; a handbrake
 * locks the rear wheels. Braking and acceleration move weight between the axles, and a sprung body
 * rolls and pitches on top of the four-wheel terrain support. Rain and snow lower the grip; wind,
 * including gusts, pushes on the body. Collisions bounce and spin the car by an impulse at the
 * corner that hit. At walking pace the model blends into pure rolling geometry, so a car never
 * turns in place and parks exactly.
 *
 * A cycle is ridden: the rider leans it by steering (out of the turn first, then into it) and
 * holds it up by steering under the lean, and the lean is a real balance between gravity and
 * the tires' side force. Leaned tires push sideways by themselves (camber thrust). Runners
 * with a sidecut carve the turn their edge angle gives; on them a rider takes off where the ground
 * drops away faster than their legs can follow, and falls on a hard landing or a hit. That rider
 * can also dig in to speed up, swing hard round a planted pole and throw the runners across the
 * way to slow down (vehicle-runners.ts). Reverse is the back-pedal brake; with `cycle.paddle`,
 * held once stopped, the rider walks it backward on their feet, or pushes off their poles.
 *
 * A car whose spec has `wheels` stands on four of them instead of two axles: see
 * vehicle-wheels.ts. Everything around the tires (steering, powertrain, air, terrain, snow,
 * collisions) is the same. Such a car is solved in the plane of its road only while it is on
 * it. Off a ledge or a crest it leaves faster than gravity follows, onto two wheels in a
 * rollover, or wherever the ground falls away too steeply to be a road, it becomes a free
 * rigid body (vehicle-body.ts, `state.freeBody`) on the same wheels, and comes back to the
 * road's plane when it stands on them again.
 */
export function stepVehicle(
  t: TransformData,
  state: VehicleStateData,
  asked: VehicleInputData,
  spec: VehicleSpec,
  dt: number,
  env: VehicleEnvironment,
  id = '',
): {
  transform: TransformData;
  state: VehicleStateData;
  impact: number;
  impacts: GlassCrashLoad[];
} {
  let pos: [number, number, number] = [...t.pos];
  const next = { ...state, waitingForTerrain: false };
  // A skier who is down slides to a stop on their side and gets up; until then nobody steers.
  let down = state.fallen ?? 0;
  const input =
    down > 0
      ? { ...asked, throttle: 0, steering: 0, brake: true, dig: false, pivot: 0, skid: 0 }
      : asked;
  if (spec.actuators)
    next.actuators = stepActuators(spec.actuators, state.actuators, input.actuators, dt);
  const travel = boostSpeedMultiplier(env.boostMode);
  const previousTravel = boostSpeedMultiplier(state.boosted);
  // Solve tire forces at normal handling speed, then scale travel and speed telemetry together.
  // Check boosted motion at least every half meter as well as at the usual 120 Hz.
  const steps = Math.max(
    1,
    Math.ceil(
      dt *
        Math.max(
          120,
          travel > 1
            ? (Math.hypot(state.speed, state.lateralSpeed ?? 0) / previousTravel) * travel * 2
            : 0,
          env.contacts
            ? ((Math.hypot(state.speed, state.lateralSpeed ?? 0) / previousTravel) * travel) /
                (spec.collisionParts ?? []).reduce(
                  (radius, part) => m.min(radius, part.radius),
                  0.3,
                )
            : 0,
        ),
    ),
  );
  const h = dt / steps;
  const g = 9.81;
  const baseMass = spec.mass;
  const wheelbase = spec.wheelbase;
  // Center of mass to the front and rear axles.
  const front = wheelbase / 2 - spec.centerOfMass[2];
  const rear = wheelbase / 2 + spec.centerOfMass[2];
  const baseInertia = spec.yawInertia ?? (baseMass * (spec.length ** 2 + spec.width ** 2)) / 12;
  // The ground under the car: loose or soft surfaces grip less and drag at the wheels (small
  // wheels more), and off-road tires win back half of what they take.
  const surface = env.surface?.(pos[0], pos[2], pos[1]);
  const tread = spec.looseSurfaceGrip ?? 0;
  let surfaceGrip = surface ? surface.grip + m.max(0, 1 - surface.grip) * 0.5 * tread : 1;
  let surfaceDrag = surface
    ? surface.drag * (1 - 0.4 * tread) * surfaceWheelScale(spec.wheelRadius)
    : 0;
  let roughness = surface?.roughness ?? 0;
  let weather = weatherGrip(env.weather);
  // The weather's lying snow at this height. Tires grip it poorly and sink into it: within a
  // few centimeters it drags like any soft ground, and deeper it ploughs up against the wheels
  // and the floor until the car cannot pull away. Runners are made for it.
  const lying = snowCoverAt(env.weather?.snowCover, pos[1]);
  const runners = spec.runners;
  let snowDepth = 0;
  if (runners) {
    // Edges and paddles bite snow as tires bite pavement, falling snow or not, and float over
    // any depth; off the snow they scrape.
    const cover = lying.coverage;
    surfaceGrip += (1 - surfaceGrip) * cover;
    weather += (1 - weather) * cover;
    surfaceDrag =
      (surfaceDrag + (runners.bareDrag ?? 3)) * (1 - cover) + runners.friction * g * cover;
    roughness *= 1 - cover;
    snowDepth = lying.depth;
  } else if (lying.coverage > 0) {
    const cover = lying.coverage;
    const snow = VEHICLE_SURFACES.snow as VehicleSurface;
    snowDepth = lying.depth * (surface?.snow ?? 1);
    const snowGrip = snow.grip + (1 - snow.grip) * 0.5 * tread;
    surfaceGrip += (m.min(surfaceGrip, snowGrip) - surfaceGrip) * cover;
    const drag = snowDrag(snowDepth, spec.wheelRadius, tread);
    surfaceDrag = surfaceDrag * (1 - cover) + drag.packed + drag.deep;
    roughness += (snow.roughness - roughness) * cover;
    // Snow falling onto snow costs little more: the cover already set the grip.
    weather += (m.max(weather, 0.85) - weather) * cover;
  }
  // Runners meet Coulomb friction: it holds them on a slope too gentle to beat it and lets go
  // on a steeper one. Tires roll, so their resistance fades toward a stand.
  const stiction = runners ? 0.05 : 0.5;
  let stuck = false;
  let heldFor = state.held ?? 0;
  let floating = state.floating ?? 0;
  /** Down they go, if this is somebody on skis or a board and not down already. */
  const fall = (): void => {
    if (runners && spec.cycle && down <= 0) down = RUNNER_DOWN;
  };
  // A cycle balances on its tire line, so only the slope along it counts. Runners lie on the
  // snow: skis and a board also take the slope across them, measured over their own width.
  const tireLine = spec.cycle !== undefined && runners === undefined;
  const span = spec.cycle ? spec.width : spec.wheelTrack;
  // A pair of skis stays flat on the snow through a turn; the lean is the rider's alone. A board
  // banks with its rider, less as it is thrown across the way: the lean would lift one end of it.
  const banks = runners?.flat === true ? 0 : 1 - m.abs(state.across ?? 0);
  // Somebody on skis or a board works them beyond the steering (see vehicle-runners.ts).
  const rider = runners !== undefined && spec.cycle !== undefined;
  const digging = rider && runners?.dig !== undefined && input.dig === true;
  const pivot = rider ? m.clamp(input.pivot ?? 0, -1, 1) : 0;
  const skidding = rider ? m.clamp(input.skid ?? 0, 0, 1) : 0;
  const steering = pivot === 0 ? input.steering : m.clamp(input.steering + pivot, -1, 1);
  let plant = state.plant ?? 0;
  let across = state.across ?? 0;
  // Edges set hard with the weight on a planted pole hold more, and let the rider lean further.
  const road = weather * surfaceGrip * (1 + PIVOT_BITE * m.abs(plant));
  const maxLean = (spec.cycle?.maxLean ?? 0) + PIVOT_LEAN * m.abs(plant);
  const friction = (spec.grip / g) * road;
  const frictionRear = ((spec.rearGrip ?? spec.grip) / g) * road;
  const stiffness = spec.corneringStiffness ?? 18;
  const car = spec.cycle === undefined;
  // How loose the ground is: its own looseness, or that of the snow lying on it. Traffic packs
  // the snow on a road hard.
  const looseUnder = (ground: VehicleSurface | undefined): number => {
    const bare = ground?.loose ?? 0;
    if (!(lying.coverage > 0)) return bare;
    const snow = (VEHICLE_SURFACES.snow?.loose ?? 0) * (0.5 + 0.5 * (ground?.snow ?? 1));
    return bare + (snow - bare) * lying.coverage;
  };
  const struts = car && !runners && spec.wheels !== undefined && spec.wheelTrack > 0;
  const looseness = struts ? looseUnder(surface) : 0;
  // Slip angle at which a tire's side force peaks.
  const peakFront = tirePeakAngle(friction, looseStiffness(stiffness, looseness), looseness);
  // A cycle's rear tire is the wider and stiffer of its two, which is what keeps the tail
  // behind the front at speed.
  const stiffnessRear = car ? stiffness : 1.35 * stiffness;
  const peakRear = (TIRE_PEAK * TIRE_SHAPE * frictionRear) / stiffnessRear;
  const sensitivity = car ? (spec.tireLoadSensitivity ?? 0.25) : 0;
  const rollBalance = spec.rollBalance ?? 0.6;
  // Direct control: the bare car, with the steering wheel on the wheels and no controllers.
  const direct = input.controlMode === 'direct';
  const sport = input.controlMode === 'sport' && struts;
  // A rider feathers the throttle as traction control would.
  const tractionControl = (spec.tractionControl ?? true) && !direct;
  const stabilityControl = (spec.stabilityControl ?? true) && car && !direct;
  // Traction control also brakes a spinning wheel, which works like a limited-slip differential.
  const lockedShare = m.max(spec.limitedSlip ?? 0, tractionControl && car ? 0.5 : 0);
  const powertrain = spec.powertrain;
  let engine: PowertrainState | undefined = powertrain
    ? {
        gear: state.gear ?? 1,
        rpm: state.rpm ?? powertrain.idle ?? (powertrain.curve === 'electric' ? 0 : 800),
        engineLoad: state.engineLoad ?? 0,
        shift: state.shift ?? 0,
      }
    : undefined;
  let assist = 0;
  const frontDrive = spec.drive === 'rear' ? 0 : spec.drive === 'all' ? 0.4 : 1;
  const bias = spec.brakeBias ?? 0.65;
  const rollPerG = spec.rollStiffness ?? 0.05;
  const pitchPerG = spec.pitchStiffness ?? 0.03;
  const omega = m.TAU * (spec.suspensionFrequency ?? 1.5);
  const damping = 2 * (spec.suspensionDamping ?? 0.5) * omega;
  // Side area over frontal area: crosswind pushes the long side of the body.
  const side = (1.1 * spec.length) / spec.width;
  const field = env.weather ? windField(env.weather) : undefined;
  const throttle = m.clamp(input.throttle, -1, 1);
  let u = state.speed / previousTravel;
  let v = (state.lateralSpeed ?? 0) / previousTravel;
  let r = state.yawRate ?? 0;
  let bodyPitch = state.bodyPitch ?? 0;
  let bodyPitchRate = state.bodyPitchRate ?? 0;
  let bodyRoll = state.bodyRoll ?? 0;
  let bodyRollRate = state.bodyRollRate ?? 0;
  let skid = 0;
  let slide: [number, number, number, number] | undefined;
  let impact = 0;
  const impacts: GlassCrashLoad[] = [];
  // The rider's balance: how high the mass sits over the tire line, and how briskly the rider
  // moves the lean (a tall, slow pendulum is leaned slowly).
  const leanHeight = m.max(0.3, spec.centerOfMass[1]);
  const leanRate = 1.6 * m.sqrt(g / leanHeight);
  // Lean the rider is asking for, radians, right side down positive, and the side grip in
  // m/s² the steering is asking of the tires to get it.
  let riderLean = 0;
  let riderGrip = 0;
  // Sideways acceleration (to the left, m/s²) the rider is steering the tire line for.
  let riderSide = 0;
  // 0–1: how far the tail has stepped out. Sliding, the rider stands the machine up by moving
  // over it; there is no balance to steer for.
  let riderSlide = 0;
  // Drag in m/s² of a ski or board turned harder than it can carve: it skids, and scrubs speed.
  let edgeDrag = 0;
  // Camber thrust as the slip angle that would make the same side force.
  const camber = spec.cycle && !runners ? (spec.cycle.camber ?? 0.9) / stiffness : 0;
  // Four wheels on struts, where the spec has them.
  const geometry = struts ? wheelsGeometry(spec, baseMass) : undefined;
  let wheels: WheelsState | undefined;
  if (geometry) {
    wheels = initialWheelsState(geometry, u / spec.wheelRadius);
    if (state.wheelSpin) wheels.spin = [...state.wheelSpin];
    if (state.wheelLoad) wheels.load = [...state.wheelLoad];
    wheels.heave = state.bodyHeave ?? 0;
    wheels.heaveRate = state.bodyHeaveRate ?? 0;
    wheels.pitch = bodyPitch;
    wheels.pitchRate = bodyPitchRate;
    wheels.roll = bodyRoll;
    wheels.rollRate = bodyRollRate;
    if (state.wheelSpent && !state.freeBody) wheels.spent = [...state.wheelSpent];
  }
  // Each wheel meets its own road. `roadUnder` is the road under each wheel, as its tire
  // follows it, above the plane the body's heave and lean are measured from (the plane through
  // the road under all four, eased as `pitch` and `roll` are), and `roadRising` how fast it is
  // rising there. A state that has been stepped on its struts and carries neither stood on a
  // level road.
  const reach = geometry ? strutReach(spec) : 0;
  const stood = wheels !== undefined && state.wheelTravel !== undefined && !state.freeBody;
  let roadUnder: [number, number, number, number] | undefined = stood
    ? state.wheelRoad
      ? [...state.wheelRoad]
      : [0, 0, 0, 0]
    : undefined;
  let roadRising: [number, number, number, number] | undefined = stood
    ? state.wheelRoadRate
      ? [...state.wheelRoadRate]
      : [0, 0, 0, 0]
    : undefined;
  // What of that the dampers feel: all of it but the slope swinging round a turning car, which
  // carries the body round with it at no rate of the body's own.
  let roadFelt: [number, number, number, number] | undefined;
  if (roadRising) {
    roadFelt = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++)
      roadFelt[i] =
        (roadRising[i] ?? 0) -
        (state.roll * (i < 2 ? 0.5 : -0.5) * spec.wheelbase +
          state.pitch * (i % 2 === 0 ? 0.5 : -0.5) * spec.wheelTrack) *
          (state.yawRate ?? 0);
  }
  // Where a free body's struts were left by its last substep.
  let hung: [number, number, number, number] | undefined;
  // Off the plane of its road the car is a free rigid body; on it, the transform carries the
  // body's heave on the struts and the solver follows the road beneath.
  const outline = geometry ? carBodyOutline(spec, geometry) : undefined;
  let body: CarBody | undefined;
  let still = state.freeBody?.still ?? 0;
  if (wheels && state.freeBody) {
    const rot = quatNormalize(t.rot);
    const offset = quatRotateVec3(rot, spec.centerOfMass);
    body = {
      center: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]],
      rot,
      velocity: [
        state.freeBody.velocity[0] / previousTravel,
        state.freeBody.velocity[1],
        state.freeBody.velocity[2] / previousTravel,
      ],
      omega: [...state.freeBody.omega],
      spin: wheels.spin,
      load: wheels.load,
    };
  } else if (wheels) pos[1] -= wheels.heave;
  /**
   * The car as it is in the road's plane, let go as a free body with origin at `at`. Its rise
   * and fall over the road are already the heave's own rate.
   */
  const release = (at: [number, number, number]): CarBody | undefined => {
    if (!wheels) return undefined;
    delete wheels.spent;
    const rot = vehicleRotation(next.yaw, next.pitch + bodyPitch, next.roll + bodyRoll * banks);
    const offset = quatRotateVec3(rot, spec.centerOfMass);
    const sy = m.sin(next.yaw);
    const cy = m.cos(next.yaw);
    return {
      center: [at[0] + offset[0], at[1] + wheels.heave + offset[1], at[2] + offset[2]],
      rot,
      velocity: [sy * u + cy * v, wheels.heaveRate, cy * u - sy * v],
      omega: [bodyPitchRate, r, bodyRollRate],
      spin: wheels.spin,
      load: wheels.load,
    };
  };
  // A car handed over in the air and not yet its own body (dropped by a host, say) is one from
  // here, falling as fast as it was said to be.
  if (wheels && !body && !state.grounded) {
    body = release(pos);
    if (body) body.velocity[1] += state.vy;
  }
  // The road under each wheel against the road under the middle of the car: split grip, soft
  // ground dragging at one side, bumps under the wheels that are off the pavement.
  const patch: [number, number, number, number] = [1, 1, 1, 1];
  const loose: [number, number, number, number] = [looseness, looseness, looseness, looseness];
  const length = surface?.bumpLength ?? BUMP_LENGTH;
  const bumps: [number, number, number, number] = [length, length, length, length];
  const rough: [number, number, number, number] = [roughness, roughness, roughness, roughness];
  // The yaw moment of uneven drag, N·m left positive for each kg of the car's mass.
  let dragMoment = 0;
  if (geometry && env.surface && surface) {
    const sy = m.sin(state.yaw);
    const cy = m.cos(state.yaw);
    const middle = surface.grip + m.max(0, 1 - surface.grip) * 0.5 * tread;
    for (let i = 0; i < 4; i++) {
      const x = geometry.x[i] ?? 0;
      const z = geometry.z[i] ?? 0;
      const under = env.surface(pos[0] + sy * z + cy * x, pos[2] + cy * z - sy * x, pos[1]);
      if (!under) continue;
      if (middle > 0) patch[i] = (under.grip + m.max(0, 1 - under.grip) * 0.5 * tread) / middle;
      loose[i] = looseUnder(under);
      bumps[i] = under.bumpLength ?? BUMP_LENGTH;
      const bare = 1 - lying.coverage;
      const extra =
        (under.drag - surface.drag) *
        (1 - 0.4 * tread) *
        surfaceWheelScale(spec.wheelRadius) *
        bare *
        0.25;
      surfaceDrag += extra;
      dragMoment += extra * x;
      rough[i] = roughness + (under.roughness - surface.roughness) * bare;
    }
    surfaceDrag = m.max(0, surfaceDrag);
    roughness = m.max(0, (rough[0] + rough[1] + rough[2] + rough[3]) / 4);
  }
  // Rough ground also drags in proportion to the speed: m/s² for each m/s, added to the surface's
  // drag wherever the tires meet the ground below.
  const roughDrag = roughGroundDrag(roughness, spec);
  let drivenSpeed = u;
  if (wheels) {
    const share = spec.drive === 'rear' ? 0 : spec.drive === 'all' ? 0.4 : 1;
    const [fl, fr, rl, rr] = wheels.spin;
    drivenSpeed = (share * (fl + fr) + (1 - share) * (rl + rr)) * 0.5 * spec.wheelRadius;
  }
  for (let step = 0; step < steps; step++) {
    const remainingMass = m.max(
      0.2,
      1 -
        (spec.collisionParts ?? []).reduce(
          (sum, part) => sum + (next.damage?.[part.id]?.detached ? part.massFraction : 0),
          0,
        ),
    );
    const mass = baseMass * remainingMass;
    const weight = mass * g;
    const inertia = baseInertia * remainingMass;
    const frontHealth = vehiclePartAuthority(spec, next, 'frontWheel');
    const rearHealth = vehiclePartAuthority(spec, next, 'rearWheel');
    if (body) {
      // The steering and the driveline see the body's own motion.
      const ahead = quatRotateVec3(body.rot, [0, 0, 1]);
      const aside = quatRotateVec3(body.rot, [1, 0, 0]);
      u = body.velocity[0] * ahead[0] + body.velocity[1] * ahead[1] + body.velocity[2] * ahead[2];
      v = body.velocity[0] * aside[0] + body.velocity[1] * aside[1] + body.velocity[2] * aside[2];
      r = body.omega[1];
    }
    // Lock and steering speed both fade with road speed, as a driver's hands do, and full lock
    // asks for at most half again the cornering the tires can give at this speed.
    const fade = 1 + m.abs(u) / spec.steeringFadeSpeed;
    // A balanced cycle cannot ask for a tighter turn than its lean can support (a = g tan θ).
    // Tire friction may impose a lower limit, particularly in wet or snowy weather. A car's
    // lock is the angle that turns it as hard as its tires can corner.
    const corneringLimit = spec.cycle
      ? m.min(0.8 * friction * g, g * m.tan(maxLean))
      : friction * g;
    const lock = m.min(
      spec.maxSteer / fade,
      m.atan((corneringLimit * wheelbase) / m.max(u * u, 1)),
    );
    const speedNow = m.hypot(u, v);
    if (direct)
      next.steer = approach(
        next.steer,
        m.clamp(input.steering, -1, 1) * spec.maxSteer * frontHealth,
        h * spec.steeringRate,
      );
    else if (car && spec.maxSteer > 0) {
      // The driver's hands follow the front tires. A car that runs wide needs more lock than
      // the turn alone: up to the slip angle where its front tires have all but their last
      // percent of grip, and no more (extra lock only slides them, and a tire at its very peak
      // no longer damps the car's yaw). When the car slides, the tires pull the wheel toward
      // the way it is traveling: let go and it countersteers by itself, as caster does.
      // Holding the wheel straight, the tires still grip up to a third of their peak.
      const want = m.clamp(input.steering, -1, 1);
      // A sport driver holding the wheel into a slide of the tail unwinds it as the slide grows,
      // straight along the way the car is going at the angle it can be held at and against the
      // slide past that. Pulling the handbrake, they want it to come round.
      const tail = m.atan2(v - rear * r, m.max(m.abs(u), 3));
      const into =
        sport && !input.handbrake && u > 4
          ? 1 - 1.4 * m.smoothstep(m.abs(tail) / (SPORT_HOLD * sportSlideShare(frictionRear)) - 1)
          : 1;
      const most = (sport ? SPORT_LOCK : 0.75) * peakFront;
      const full = m.min(spec.maxSteer / fade, lock + most);
      const steering = want * full * frontHealth;
      // (On loose ground they feel the tail go sooner: its tires give long before they peak.)
      const rest = 0.35 * peakFront * (1 - LOOSE_HANDS * m.min(1, 3 * looseness));
      // Below a jogging pace the wheels simply point where they are turned.
      // (A sport driver who has let go catches a tail that slides at any speed.)
      const catches = sport ? (1 - m.abs(want)) * m.smoothstep((m.abs(tail) - 0.1) / 0.15) : 0;
      const slack = (1 - m.clamp((speedNow - 4) / 6, 0, 1)) * 2 * spec.maxSteer * (1 - catches);
      // Wheel angle at which the front tires roll without slipping.
      const align = -m.atan2((v + front * r) * (u < 0 ? -1 : 1), m.max(m.abs(u), 3));
      const right =
        (rest + (want > 0 ? (most - rest) * want : 0)) * (want > 0 && tail > 0 ? into : 1) + slack;
      const left =
        (rest + (want < 0 ? (most - rest) * -want : 0)) * (want < 0 && tail < 0 ? into : 1) + slack;
      const held = m.clamp(
        m.clamp(steering, align - left, align + right),
        -spec.maxSteer,
        spec.maxSteer,
      );
      // Turning in takes the same time at any speed, half as long again on a highway as
      // parking, and the wheel centers twice as fast. Past the lock the turn needs, the driver winds
      // on the rest slowly, feeling for grip. A sliding tire snaps the wheel round by itself.
      const lockTime =
        (sport ? SPORT_HANDS : 1) *
        (spec.maxSteer / spec.steeringRate) *
        (1 + 0.5 * m.min(1, m.abs(u) / 20));
      const away = held - next.steer;
      const rate =
        held !== steering && m.abs(align) > peakFront
          ? spec.steeringRate
          : m.abs(held) < m.abs(next.steer) || held * next.steer < 0
            ? m.max((2 * lock) / lockTime, m.abs(away) / 0.3)
            : m.abs(next.steer) < lock
              ? lock / lockTime
              : most / 1.2;
      next.steer = approach(next.steer, held, h * rate);
    } else if (spec.cycle) {
      // The rider. The steering input asks for a lean, as far as the tires and the machine
      // allow. Above a walking pace the rider gets it by steering: the handlebar goes where it
      // puts the tire line under the lean the rider wants, which means out of the turn first
      // (countersteering) and then into it. Below that pace the feet are down and the bar
      // simply points the wheel.
      const upright = m.clamp((speedNow - 1) / 1.5, 0, 1);
      // The rider asks for a little less lean than the tires could hold, and keeps the rest to
      // steer with. If the tail steps out anyway, the rider stands the machine up until it
      // grips again.
      const tail = m.abs(m.atan2(v - rear * r, m.max(m.abs(u), 3)));
      riderSlide = m.clamp(tail / m.max(peakRear, 1e-3) - 0.5, 0, 1);
      riderLean =
        m.clamp(steering, -1, 1) *
        m.atan((0.85 * corneringLimit) / g) *
        frontHealth *
        (1 - riderSlide);
      let balanced: number;
      // Down, their skis hold no edge: they slide the way they were going.
      if (down > 0) balanced = 0;
      else if (runners?.sidecut) {
        // On edge a ski or board carves the arc its sidecut and edge angle give, no tighter
        // than the snow can hold at this speed.
        const carve =
          (m.smoothstep(m.abs(bodyRoll) / 0.12) / (runners.sidecut * m.max(m.cos(bodyRoll), 0.3))) *
          (1 + PIVOT_CURVE * m.abs(plant));
        const held = corneringLimit / m.max(u * u, 1);
        balanced = m.sign(bodyRoll) * m.atan(wheelbase * m.min(carve, held));
        // Faster than the edge can hold its arc, the runner is across its path and skidding:
        // half the side force of the turn comes back as drag, which is how a skier slows down.
        edgeDrag = carve > held ? 0.5 * (1 - held / carve) * u * u * held * upright : 0;
      } else {
        // The lean is brought round at a rate the tires can still stop: what is left of their
        // grip beyond holding the lean asked for is all there is to catch it with, so the rider
        // slows the lean as it arrives.
        const error = riderLean - bodyRoll;
        const reach = 0.8 * friction * g;
        const spare = m.max(0.05, (0.6 * (reach - g * m.tan(m.abs(riderLean)))) / leanHeight);
        const turning = m.sign(error) * m.min(0.3 * leanRate, m.sqrt(2 * spare * m.abs(error)));
        const asked = 1.25 * leanRate * (turning - bodyRollRate);
        // Sideways acceleration (to the left) of the tire line that tips the lean that way.
        const needed = m.clamp(
          (leanHeight * asked - g * m.sin(bodyRoll)) / m.max(m.cos(bodyRoll), 0.3),
          -reach,
          reach,
        );
        // The front tire is never asked to slip past its peak: in a slide the wheel follows the
        // way the machine is going, which is the countersteer that catches it.
        const along = -m.atan2((v + front * r) * (u < 0 ? -1 : 1), m.max(m.abs(u), 3));
        // The bar is worked until the machine is turning as hard as that: unevenly loaded
        // tires, drive and slip all change how much bar a turn takes, and the rider feels for
        // it rather than computing it.
        balanced = m.clamp(
          next.steer - ((h * 10 * (needed - u * r) * wheelbase) / m.max(u * u, 9)) * upright,
          along - 0.8 * peakFront,
          along + 0.8 * peakFront,
        );
        riderGrip = m.abs(needed) * upright;
        riderSide = needed;
      }
      // (Stepping round a planted pole they lift the runners round: nothing is steered.)
      const pointed = m.clamp(steering, -1, 1) * lock * frontHealth * (1 - m.abs(plant));
      next.steer = approach(
        next.steer,
        m.clamp(upright * balanced + (1 - upright) * pointed, -spec.maxSteer, spec.maxSteer),
        h * spec.steeringRate * (1 + 2 * upright),
      );
      if (runners?.sidecut) riderSide = 0;
    } else
      next.steer = approach(
        next.steer,
        m.clamp(input.steering, -1, 1) * lock * frontHealth,
        (h * spec.steeringRate) / fade,
      );
    const delta = next.steer;
    if (rider) {
      plant = approach(plant, next.grounded ? pivot : 0, h * 5);
      // Thrown across toward the turn they are in, or else to the left: a boarder's heel side.
      const side =
        across !== 0
          ? m.sign(across)
          : steering !== 0
            ? m.sign(steering)
            : m.abs(bodyRoll) > 0.05
              ? m.sign(bodyRoll)
              : -1;
      const thrown = skidding > 0 && next.grounded && (across !== 0 || speedNow > SKID_FROM);
      across = approach(across, thrown ? side * skidding : 0, h * 4);
    }
    const opposing = throttle * u < -0.1;
    // A cycle's reverse is its back-pedal brake. With `cycle.paddle` its rider also walks it
    // backward: held in reverse once it has stopped, the brake lets go and the feet come down
    // (`next.paddle` eases to 1) and push off the ground, harder as they settle. With the feet
    // down and the reverse let go, the rider stops it rolling back.
    const paddleSpec = spec.cycle?.paddle;
    const feet = paddleSpec === undefined ? 0 : (next.paddle ?? 0);
    const paddling = paddleSpec !== undefined && throttle < 0 && !input.brake && u <= 0.05;
    const planted = feet > 0 && throttle === 0 && u < -0.02;
    const braking =
      input.brake || opposing || planted || (spec.cycle !== undefined && throttle < 0 && !paddling);
    // The pedal: how hard it is pressed, or how far a stick is held against the way it rolls.
    const pedal = !braking
      ? 0
      : input.brake
        ? m.clamp(input.brakePedal ?? 1, 0, 1)
        : sport && opposing
          ? m.min(1, 1.15 * m.abs(throttle))
          : 1;
    // Brake and throttle together at a stand: the front brakes hold it while the rear wheels spin.
    const burnout =
      sport && spec.drive === 'rear' && input.brake && throttle > 0.3 && m.abs(u) < 3 && !body;
    // The moving air around the body: drag, lift and crosswind are relative to it.
    const sx = m.sin(next.yaw);
    const cz = m.cos(next.yaw);
    const wind = field
      ? field.at([pos[0], pos[1] + 1, pos[2]], (env.time ?? 0) + step * h, pos[1])
      : undefined;
    const airForward = u - (wind ? (wind[0] * sx + wind[2] * cz) / travel : 0);
    const airLeft = v - (wind ? (wind[0] * cz - wind[2] * sx) / travel : 0);
    const air = m.hypot(airForward, airLeft);
    // Tire and air forces in the body frame (forward, left), and the yaw moment (left positive).
    let fx = 0;
    let fy = 0;
    let moment = 0;
    skid = 0;
    slide = undefined;
    let spinning = false;
    // The engine turns with the wheels in flight too, so the gearbox steps either way.
    let drive = 0;
    let drivelineInertia = 0;
    if (engine && powertrain) {
      // A cycle has no reverse gear: held in reverse it brakes, or its rider's feet walk it.
      const direction =
        spec.cycle !== undefined && throttle !== 0
          ? 1
          : throttle > 0
            ? u < -0.1
              ? -1
              : 1
            : throttle < 0
              ? u > 0.1
                ? 1
                : -1
              : engine.gear;
      const governed =
        (direction > 0 && u >= spec.maxSpeed) || (direction < 0 && u <= -spec.reverseSpeed);
      const result = stepPowertrain(
        powertrain,
        spec.wheelRadius,
        engine,
        // On four wheels the engine is geared to the driven wheels, which may be spinning, and
        // its inertia is theirs to spin up.
        wheels ? drivenSpeed : u,
        (braking && !burnout) || governed || paddling ? 0 : m.abs(throttle),
        direction,
        h,
        wheels ? 0 : mass,
      );
      engine = result.state;
      drive = result.force * vehiclePartAuthority(spec, next, 'engine');
      // Under braking the converter or clutch lets the engine go: the brakes stop the car,
      // not the flywheel.
      drivelineInertia =
        (braking && !burnout ? 0 : 1) *
        (powertrain.inertia ??
          (powertrain.curve === 'electric' ? 0.06 : 0.1 + powertrain.power / 1_000_000)) *
        result.ratio *
        result.ratio *
        (powertrain.efficiency ?? 0.9);
    } else if (
      !braking &&
      !paddling &&
      !(throttle > 0 && u >= (runners?.pushSpeed ?? spec.maxSpeed)) &&
      !(throttle < 0 && u <= -spec.reverseSpeed)
    )
      drive = throttle * spec.engineForce * vehiclePartAuthority(spec, next, 'engine');
    if (body && wheels && geometry && outline) {
      const before: CarBody = { ...body };
      const [fl, fr, rl, rr] = body.load;
      const rolling =
        stabilityControl && fl + rl > 0 !== fr + rr > 0 && m.abs(v) > 0.5 ? ROLL_CONTROL : 1;
      const groundAt = (x: number, z: number, y?: number): number | undefined =>
        env.groundHeight(x, z, y);
      const out = stepCarBody(body, {
        controls: {
          spec,
          geometry,
          mass,
          friction: [
            friction * m.max(0.03, frontHealth) * patch[0] * rolling,
            friction * m.max(0.03, frontHealth) * patch[1] * rolling,
            frictionRear * m.max(0.03, rearHealth) * patch[2] * rolling,
            frictionRear * m.max(0.03, rearHealth) * patch[3] * rolling,
          ],
          loose,
          drive,
          frontDrive,
          health: [frontHealth, rearHealth],
          drivelineInertia,
          brake: pedal,
          handbrake: input.handbrake === true,
          antiLock: (spec.wheels?.antiLock ?? true) && !direct,
          traction: tractionControl,
          stability: stabilityControl,
          sport,
          h,
        },
        steer: delta,
        yawInertia: inertia,
        drag: spec.aerodynamicResistance,
        side,
        ...(wind ? { wind: [wind[0], wind[1], wind[2]] as [number, number, number] } : {}),
        resistance:
          spec.rollingResistance +
          surfaceDrag +
          roughDrag * m.abs(u) +
          (2 - frontHealth - rearHealth) * 1.5,
        travel,
        groundHeight: groundAt,
      });
      const hull = out.ok
        ? carBodyGroundContacts(body, outline, groundAt, spec.maxStepHeight, h * travel)
        : undefined;
      if (!hull) {
        body = before;
        next.waitingForTerrain = true;
        break;
      }
      // The body's own corners on the ground come first; what the host reports follows.
      const grounded = hull.length;
      const contacts: CarBodyContact[] = hull;
      if (spec.collisionParts) {
        const pose: TransformData = { pos: bodyOrigin(body, spec), rot: body.rot };
        // A wheel that comes down hard loads its joint.
        for (const landing of out.landed) {
          if (landing.speed <= 2) continue;
          const role = landing.wheel < 2 ? 'frontWheel' : 'rearWheel';
          const leftSide = landing.wheel % 2 === 0;
          const part = spec.collisionParts.find(
            (candidate) => candidate.role === role && candidate.center[0] > 0 === leftSide,
          );
          if (part)
            resolveVehiclePartContacts(
              pose,
              next,
              spec,
              [
                {
                  part: part.id,
                  point: vehicleLocalPoint(pose, part.center),
                  normal: [0, 1, 0],
                  depth: 0,
                },
              ],
              { velocity: [0, -landing.speed, 0], yawRate: 0 },
              travel,
              false,
            );
        }
        stepPartDebris(next, spec.collisionParts, env, id, h);
        if (env.contacts) {
          const probes = vehiclePartProbes(pose, spec, next);
          const reported = env.contacts(probes, id);
          // Upright, on its wheels or hopping on them, the car's struts answer for the ground
          // under its wheels: an edge low on a tire is something it rolls onto. Kept, such an
          // edge stopped a car thrown up by a curb dead against that curb. Over on its side, a
          // wheel is a part like any other.
          const touching =
            out.upright > 0.9
              ? withoutClimbableWheelContacts(reported, probes, spec, true)
              : reported;
          const gone = new Set(
            spec.collisionParts
              .filter((part) => next.damage?.[part.id]?.detached)
              .map((part) => part.id),
          );
          impact = m.max(
            impact,
            resolveVehiclePartContacts(
              pose,
              next,
              spec,
              touching,
              { velocity: [...body.velocity], yawRate: body.omega[1] },
              travel,
              false,
            ),
          );
          for (const contact of touching) {
            const part = spec.collisionParts.find((candidate) => candidate.id === contact.part);
            const length = m.hypot(...contact.normal);
            if (!part || gone.has(part.id) || !(length > 1e-9) || !(contact.depth >= 0)) continue;
            contacts.push({
              point: contact.point,
              normal: [
                contact.normal[0] / length,
                contact.normal[1] / length,
                contact.normal[2] / length,
              ],
              depth: contact.depth,
              // A part that has just broken off passes on only what its joint could carry.
              ...(next.damage?.[part.id]?.detached
                ? {
                    joint: {
                      breakSpeed: part.breakSpeed,
                      share: m.min(0.25, part.massFraction * 3),
                    },
                  }
                : {}),
            });
          }
        }
      }
      const struck = { velocity: body.velocity, omega: body.omega };
      const closing: number[] = [];
      const hit = resolveCarBodyContacts(
        body,
        mass,
        carBodyInertia(geometry, inertia),
        contacts,
        closing,
      );
      if (spec.collisionParts && closing.some((speed, i) => i < grounded && speed > 2)) {
        // The body's own corners coming down hard load the joints beside them.
        const pose: TransformData = { pos: bodyOrigin(body, spec), rot: body.rot };
        const probes = vehiclePartProbes(pose, spec, next);
        for (let i = 0; i < grounded; i++) {
          const speed = closing[i] ?? 0;
          const contact = contacts[i];
          if (!contact || speed <= 2) continue;
          resolveVehiclePartContacts(
            pose,
            next,
            spec,
            probes
              .filter(
                (probe) =>
                  m.hypot(
                    probe.center[0] - contact.point[0],
                    probe.center[1] - contact.point[1],
                    probe.center[2] - contact.point[2],
                  ) <=
                  probe.radius + 0.6,
              )
              .map((probe) => ({
                part: probe.part,
                point: contact.point,
                normal: contact.normal,
                depth: 0,
              })),
            {
              velocity: [
                -contact.normal[0] * speed,
                -contact.normal[1] * speed,
                -contact.normal[2] * speed,
              ],
              yawRate: 0,
            },
            travel,
            false,
          );
        }
      }
      if (env.canOccupy) {
        const ahead = quatRotateVec3(body.rot, [0, 0, 1]);
        if (!env.canOccupy(bodyOrigin(body, spec), m.atan2(ahead[0], ahead[2]), spec, id)) {
          // A host that can only say "blocked": stay at the last free pose and come off it. The
          // body did not move, so it keeps no vertical speed either: kept, gravity (or a contact
          // pushing out of what blocked it) grew it every step while the body hung where it was,
          // and a wreck caught in a tree reported tens of m/s it never moved at.
          impact = m.max(impact, m.hypot(body.velocity[0], body.velocity[2]));
          body.center = before.center;
          body.rot = before.rot;
          body.velocity = [-0.2 * body.velocity[0], 0, -0.2 * body.velocity[2]];
          body.omega = [0.5 * body.omega[0], 0.5 * body.omega[1], 0.5 * body.omega[2]];
        }
      }
      if (hit > 1) {
        impact = m.max(impact, hit);
        impacts.push({
          deltaVelocity: [
            (body.velocity[0] - struck.velocity[0]) * travel,
            body.velocity[1] - struck.velocity[1],
            (body.velocity[2] - struck.velocity[2]) * travel,
          ],
          deltaAngularVelocity: quatRotateVec3(body.rot, [
            body.omega[0] - struck.omega[0],
            body.omega[1] - struck.omega[1],
            body.omega[2] - struck.omega[2],
          ]),
          velocity: [struck.velocity[0] * travel, struck.velocity[1], struck.velocity[2] * travel],
          angularVelocity: quatRotateVec3(body.rot, struck.omega),
          centerOfMass: spec.centerOfMass,
        });
      }
      // Lying still off its wheels it rests; standing on them with the brakes on it holds.
      const moving = m.hypot(...body.velocity);
      const turning = m.hypot(...body.omega);
      still =
        out.wheelsDown === 0 && contacts.length > 0 && moving < 0.3 && turning < 0.3
          ? still + h
          : 0;
      const settling =
        m.hypot(
          body.velocity[0] - before.velocity[0],
          body.velocity[1] - before.velocity[1],
          body.velocity[2] - before.velocity[2],
        ) +
        m.hypot(
          body.omega[0] - before.omega[0],
          body.omega[1] - before.omega[1],
          body.omega[2] - before.omega[2],
        );
      if (
        still > 0.5 ||
        (out.wheelsDown >= 3 &&
          braking &&
          contacts.length === 0 &&
          moving < 0.05 &&
          turning < 0.03 &&
          settling < 0.5 * h)
      ) {
        body.velocity = [0, 0, 0];
        body.omega = [0, 0, 0];
      }
      pos = bodyOrigin(body, spec);
      wheels.spin = body.spin;
      wheels.load = body.load;
      hung = out.travel;
      next.grounded = out.wheelsDown > 0;
      skid = out.skid;
      slide = out.slide;
      assist = m.max(assist, out.assist);
      drivenSpeed = out.drivenSpeed;
      next.wheelAngle =
        (next.wheelAngle +
          ((body.spin[0] + body.spin[1] + body.spin[2] + body.spin[3]) / 4) * h * travel) %
        m.TAU;
      // Back on its wheels, and near enough level on ground it can drive: the road's plane
      // takes it again.
      if (
        out.wheelsDown >= 3 &&
        out.upright > 0.97 &&
        contacts.length === 0 &&
        m.abs(body.omega[0]) < 2 &&
        m.abs(body.omega[2]) < 2
      ) {
        const ahead = quatRotateVec3(body.rot, [0, 0, 1]);
        const aside = quatRotateVec3(body.rot, [1, 0, 0]);
        const top = quatRotateVec3(body.rot, [0, 1, 0]);
        const heading = m.atan2(ahead[0], ahead[2]);
        const hs = m.sin(heading);
        const hc = m.cos(heading);
        const under: number[] = [];
        for (const z of [spec.wheelbase / 2, -spec.wheelbase / 2])
          for (const x of [-span / 2, span / 2]) {
            const ground = env.groundHeight(
              pos[0] + hc * x + hs * z,
              pos[2] - hs * x + hc * z,
              pos[1],
            );
            if (ground !== undefined && Number.isFinite(ground)) under.push(ground);
          }
        if (under.length === 4) {
          const [fl, fr, rl, rr] = under as [number, number, number, number];
          const support = (fl + fr + rl + rr) / 4;
          const pitch = m.atan2((rl + rr - fl - fr) / 2, spec.wheelbase);
          const roll = m.atan2((fr + rr - fl - rl) / 2, span);
          const lean = -m.asin(m.clamp(ahead[1], -1, 1)) - pitch;
          const bank = m.atan2(aside[1], top[1]) - roll;
          const heave = pos[1] - support;
          const along = body.velocity[0] * hs + body.velocity[2] * hc;
          const across = body.velocity[0] * hc - body.velocity[2] * hs;
          const climb = 0 + (-along * m.tan(pitch) + across * m.tan(roll));
          if (
            m.abs(pitch) <= spec.maxSlope &&
            m.abs(roll) <= spec.maxSlope &&
            m.abs(lean) < 0.18 &&
            m.abs(bank) < 0.18 &&
            m.abs(heave) < 1.6 * geometry.travel &&
            m.abs(body.velocity[1] - climb) < 2.5
          ) {
            next.yaw = heading;
            next.pitch = pitch;
            next.roll = roll;
            next.vy = climb;
            next.grounded = true;
            u = along;
            v = across;
            r = body.omega[1];
            bodyPitch = lean;
            bodyPitchRate = body.omega[0];
            bodyRoll = bank;
            bodyRollRate = body.omega[2];
            wheels.heave = heave;
            // The heave's rate is the body's own rise and fall, the road's slope included.
            wheels.heaveRate = body.velocity[1];
            wheels.pitch = lean;
            wheels.pitchRate = bodyPitchRate;
            wheels.roll = bank;
            wheels.rollRate = bodyRollRate;
            // The four heights were read right wheel first; what the plane through them
            // leaves over is the twist in the road.
            const sampled: [number, number, number, number] = [fr, fl, rr, rl];
            roadUnder = [0, 0, 0, 0];
            for (let i = 0; i < 4; i++) {
              const over =
                (sampled[i] ?? 0) -
                (support -
                  (i < 2 ? 0.5 : -0.5) * spec.wheelbase * m.tan(pitch) +
                  (i % 2 === 0 ? 0.5 : -0.5) * span * m.tan(roll));
              roadUnder[i] = m.abs(over) < 1e-9 ? 0 : over;
            }
            roadRising = undefined;
            roadFelt = undefined;
            pos = [pos[0], support, pos[2]];
            body = undefined;
            still = 0;
          }
        }
      }
      continue;
    }
    // What the tires or runners push with along the vehicle, before any resistance.
    let propel = 0;
    if (wheels && geometry) {
      const shake = next.grounded && roughness > 0 ? m.min(1, speedNow / 8) : 0;
      // What each strut meets: the road under its own wheel, and on a rough surface the
      // ripples too small to be in the ground the host reports.
      let offsets: [number, number, number, number] | undefined = roadUnder;
      if (shake > 0) {
        offsets = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) {
          const x = geometry.x[i] ?? 0;
          const z = geometry.z[i] ?? 0;
          const length = bumps[i] ?? BUMP_LENGTH;
          // Close-set bumps are lower ones.
          offsets[i] =
            BUMP_HEIGHT *
              m.min(1, m.sqrt(length / BUMP_LENGTH)) *
              m.max(0, rough[i] ?? 0) *
              shake *
              surfaceBump(pos[0] + sx * z + cz * x, pos[2] + cz * z - sx * x, length) +
            (roadUnder?.[i] ?? 0);
        }
      }
      const rising = roadFelt;
      // A substep that does not move the car (held by an obstacle) leaves the road where it was.
      roadFelt = undefined;
      const out = stepWheels(wheels, {
        spec,
        geometry,
        mass,
        u,
        v,
        r,
        steer: delta,
        friction: [
          friction * m.max(0.03, frontHealth) * patch[0],
          friction * m.max(0.03, frontHealth) * patch[1],
          frictionRear * m.max(0.03, rearHealth) * patch[2],
          frictionRear * m.max(0.03, rearHealth) * patch[3],
        ],
        loose,
        drive,
        frontDrive,
        health: [frontHealth, rearHealth],
        drivelineInertia,
        brake: pedal,
        handbrake: input.handbrake === true,
        antiLock: (spec.wheels?.antiLock ?? true) && !direct,
        traction: tractionControl && !burnout,
        stability: stabilityControl,
        sport,
        ...(burnout ? { lineLock: true } : {}),
        lift: mass * (spec.aerodynamicLift ?? 0) * airForward * airForward,
        ...(offsets ? { bump: offsets } : {}),
        ...(rising ? { roadRate: rising } : {}),
        grounded: next.grounded,
        h,
      });
      drivenSpeed = out.drivenSpeed;
      bodyPitch = wheels.pitch;
      bodyPitchRate = wheels.pitchRate;
      bodyRoll = wheels.roll;
      bodyRollRate = wheels.rollRate;
      if (next.grounded) {
        propel = out.forward;
        fx =
          propel -
          mass *
            (spec.rollingResistance +
              surfaceDrag +
              roughDrag * m.abs(u) +
              (2 - frontHealth - rearHealth) * 1.5) *
            m.clamp(u / stiction, -1, 1);
        fy = out.left;
        moment = out.moment + mass * dragMoment * m.clamp(u / stiction, -1, 1);
        skid = out.skid;
        slide = out.slide;
        assist = m.max(assist, out.assist);
      }
    } else if (next.grounded) {
      // Weight shifts through the springs: the body's dive or squat says how much moved forward
      // and its roll how much moved to the outside wheels. Lift at speed takes some off both.
      const height = spec.centerOfMass[1];
      const lift = mass * (spec.aerodynamicLift ?? 0) * airForward * airForward;
      const loadAx = pitchPerG > 0 ? (-bodyPitch / pitchPerG) * g : 0;
      const transfer = (-mass * loadAx * height) / wheelbase;
      const loadFront = m.max(0.05 * weight, (weight * rear) / wheelbase + transfer - lift / 2);
      const loadRear = m.max(0.05 * weight, (weight * front) / wheelbase - transfer - lift / 2);
      let shiftFront = 0;
      let shiftRear = 0;
      if (car && rollPerG > 0 && spec.wheelTrack > 0) {
        // Each axle takes the share its roll stiffness gives it; a lifted inside wheel hands
        // the rest to the other axle.
        const total = m.abs((mass * (bodyRoll / rollPerG) * g * height) / spec.wheelTrack);
        shiftFront = m.min(total * rollBalance, loadFront / 2);
        shiftRear = m.min(total - shiftFront, loadRear / 2);
        shiftFront = m.min(total - shiftRear, loadFront / 2);
      }
      // A tire's friction falls as its load rises, so two unevenly loaded tires grip less
      // than two evenly loaded ones: the heavier and the stiffer-sprung axle slides first.
      const quarter = weight / 4;
      const gripLoad = (wheel: number): number =>
        wheel * m.clamp(1 - sensitivity * (wheel / quarter - 1), 0.55, 1.25);
      const frontInner = gripLoad(loadFront / 2 - shiftFront);
      const gripFront = gripLoad(loadFront / 2 + shiftFront) + frontInner;
      const rearInner = gripLoad(loadRear / 2 - shiftRear);
      const gripRear = gripLoad(loadRear / 2 + shiftRear) + rearInner;
      // Slip angles, from how each axle moves over the road; the front in its steered frame.
      const frontLateral = v + front * r;
      const rolling = u * m.cos(delta) - frontLateral * m.sin(delta);
      const sliding = frontLateral * m.cos(delta) + u * m.sin(delta);
      // A leaned tire pushes toward the lean before it slips at all.
      const slipFront = m.atan2(sliding, m.max(m.abs(rolling), 3)) + camber * bodyRoll;
      const rearLateral = v - rear * r;
      const slipRear =
        m.atan2(rearLateral, m.max(m.abs(u), 3)) +
        ((camber * stiffness) / stiffnessRear) * bodyRoll;
      // A leaned cycle needs the side grip its lean stands on, slipping or not: the rider rolls
      // the throttle on and squeezes the brakes only as far as leaves it.
      const leaning = spec.cycle
        ? m.min(
            0.98,
            (1.1 * m.max(down > 0 ? 0 : g * m.tan(m.abs(bodyRoll)), riderGrip)) /
              (m.max(friction, 0.05) * g),
          )
        : 0;
      const useFront = m.max(leaning, m.min(1, m.abs(slipFront) / peakFront));
      const useRear = m.max(leaning, m.min(1, m.abs(slipRear) / peakRear));
      // Stability control: when the rear tires slide past their peak it brakes the outside
      // front wheel, which turns the car back into line, slows it and backs off the engine.
      let stability = 0;
      let stabilityBrake = 0;
      const catching =
        stabilityControl && input.handbrake !== true && u > 5
          ? m.smoothstep((m.abs(slipRear) / peakRear - 0.7) / 0.6)
          : 0;
      if (catching > 0) {
        stabilityBrake = catching * 0.9 * friction * (loadFront / 2 + shiftFront);
        stability = (m.sign(slipRear) * stabilityBrake * spec.wheelTrack) / 2;
        if (drive > 0) drive *= 1 - catching;
        assist = m.max(assist, catching);
      }
      // Side grip; tires grip about 15% harder in a straight line (a friction ellipse). The
      // wheel stability control is braking has less left for cornering.
      const limitFront = friction * gripFront * m.max(0.03, frontHealth) * (1 - 0.35 * catching);
      const limitRear = frictionRear * gripRear * m.max(0.03, rearHealth);
      const straightFront = LONGITUDINAL_GRIP * limitFront;
      const straightRear = LONGITUDINAL_GRIP * limitRear;
      // Drive reaches the road through a differential: an open one pushes no harder than its
      // unloaded inside wheel can, a locked one as hard as both together.
      const share = (inner: number, both: number): number =>
        lockedShare + ((1 - lockedShare) * 2 * inner) / m.max(both, 1e-6);
      // Drive beyond the grip spins the wheels, which then hardly hold the car sideways.
      // Traction control backs the engine off to keep the tire at its limit instead.
      const push = (force: number, traction: number, use: number): number => {
        const hold = tractionControl
          ? spec.cycle
            ? 0.95 * traction * m.sqrt(m.max(0.02, 1 - use * use))
            : 0.97 * traction * m.sqrt(m.max(0.05, 1 - (0.9 * use) ** 2))
          : traction;
        if (m.abs(force) <= hold) return force;
        if (tractionControl) {
          assist = m.max(assist, m.min(1, (m.abs(force) - hold) / m.max(hold, 1)));
          return m.sign(force) * hold;
        }
        skid = 1;
        spinning = true;
        return m.sign(force) * 0.97 * traction;
      };
      const pushFront = push(
        drive * frontDrive * frontHealth,
        straightFront * share(frontInner, gripFront),
        useFront,
      );
      const pushRear = push(
        drive * (1 - frontDrive) * rearHealth,
        straightRear * share(rearInner, gripRear),
        useRear,
      );
      // Anti-lock brakes stop just short of the tire limit, leaving the front some side grip
      // to steer with. The rear brakes ease off a cornering tire (brake-force distribution), so
      // the lightly loaded tail keeps its side grip and the car stays in line while stopping.
      const brake = braking ? mass * spec.brakeDeceleration : 0;
      const brakeFront = m.min(
        brake * bias,
        0.95 * straightFront * (spec.cycle ? m.sqrt(m.max(0.02, 1 - useFront * useFront)) : 1),
      );
      const brakeRear = m.min(
        brake * (1 - bias),
        0.95 * straightRear * m.sqrt(m.max(0.02, 1 - (spec.cycle ? useRear : 0.9 * useRear) ** 2)),
      );
      const longFront = pushFront - brakeFront * m.clamp(rolling / stiction, -1, 1);
      const frontTire = tire(
        slipFront,
        limitFront * m.sqrt(m.max(0, 1 - (longFront / straightFront) ** 2)),
        gripFront,
        stiffness,
      );
      skid = m.max(skid, frontTire.over);
      let longRear: number;
      let sideRear: number;
      if (input.handbrake === true && m.hypot(u, rearLateral) > 0.3) {
        // Locked wheels slide: friction opposes the contact patch's motion.
        const scale = (0.85 * limitRear) / m.max(m.hypot(u, rearLateral), 0.5);
        longRear = -u * scale;
        sideRear = -rearLateral * scale;
        skid = 1;
      } else {
        longRear = pushRear - brakeRear * m.clamp(u / stiction, -1, 1);
        const rearTire = tire(
          slipRear,
          limitRear * m.sqrt(m.max(0, 1 - (longRear / straightRear) ** 2)),
          gripRear,
          stiffnessRear,
        );
        sideRear = rearTire.force;
        skid = m.max(skid, rearTire.over);
      }
      const frontForward = longFront * m.cos(delta) + frontTire.force * m.sin(delta);
      const frontLeft = -longFront * m.sin(delta) + frontTire.force * m.cos(delta);
      propel = frontForward + longRear;
      fx =
        propel -
        (mass *
          (spec.rollingResistance +
            surfaceDrag +
            roughDrag * m.abs(u) +
            (2 - frontHealth - rearHealth) * 1.5) +
          stabilityBrake) *
          m.clamp(u / stiction, -1, 1);
      fy = frontLeft + sideRear;
      moment = front * frontLeft - rear * sideRear + stability;
    }
    // Wheels spinning free of the road run the engine up to its limiter.
    if (engine && powertrain && spinning && !wheels)
      engine.rpm = approach(
        engine.rpm,
        0.96 * (powertrain.redline ?? powertrain.peakPowerRpm * 1.1),
        h * 9000,
      );
    // Air drag and crosswind. The side force acts ahead of the center of mass, so a gust
    // also turns the nose downwind.
    const sideForce = mass * spec.aerodynamicResistance * side * air * airLeft;
    // What the tires push along the road with: only that shifts weight between a cycle's two
    // wheels. The air's drag acts about as high as the mass sits and tips nothing.
    if (next.grounded && edgeDrag > 0) fx -= mass * edgeDrag * m.clamp(u / stiction, -1, 1);
    const tireForward = fx / mass;
    // A rider walking a cycle backward pushes off the ground with their feet, not its tires,
    // easing off toward the pace they can walk it at. Off the ground (a wheel up a curb for a
    // moment) the feet push nothing, but the brake stays off.
    if (paddling && paddleSpec !== undefined && next.grounded)
      fx -=
        (paddleSpec.force ?? PADDLE_FORCE) *
        feet *
        m.min(1, -throttle) *
        m.clamp((paddleSpec.speed + u) / (runners ? RUNNER_BACKING_EASE : 0.25), 0, 1);
    // Digging in: a skier's poles push while their tips are in the snow, a boarder's foot all the
    // while it is down. Hard from a stand, and at speed no more than the rider's power can give.
    const shoves = runners?.dig !== undefined && next.grounded && !braking && across === 0;
    if (shoves && runners.dig)
      fx +=
        m.min(runners.dig.force, runners.dig.power / m.max(u, 1)) *
        (!next.stroke ? 0 : spec.cycle?.kick ? (next.kick ?? 0) : strokePush(next.stroke));
    fx -= mass * spec.aerodynamicResistance * air * airForward;
    fy -= sideForce;
    if (car) moment -= sideForce * 0.1 * wheelbase;
    const feltForward = fx / mass;
    const feltLeft = next.grounded ? fy / mass : 0;
    // Gravity along the terrain under the wheels: downhill ahead (nose down) and to the low side.
    const slopeForward = next.grounded ? g * m.sin(next.pitch) : 0;
    const slopeLeft = next.grounded ? -g * m.sin(next.roll) : 0;
    // Thrown across the way, the runners plough the snow (or scrape the ground) sideways.
    const scrub =
      across !== 0 && next.grounded
        ? m.abs(across) * (SKID_BRAKE * spec.brakeDeceleration + SKID_EDGE * m.abs(slopeForward))
        : 0;
    let du = (feltForward + slopeForward + r * v) * h;
    if (scrub > 0) du -= scrub * m.clamp(u / stiction, -1, 1) * h;
    const dv = (feltLeft + slopeLeft - r * u) * h;
    r += (moment / inertia) * h;
    u += du;
    v += dv;
    // At walking pace the tires simply roll where they point.
    const crawl = m.max(0, 1 - m.hypot(u, v) / 4);
    if (crawl > 0 && next.grounded) {
      const pull = m.min(1, crawl * 20 * h) * m.min(frontHealth, rearHealth);
      // Too slow to swing round a planted pole, a rider steps round it.
      const step =
        plant === 0 ? 0 : plant * PIVOT_STEP * m.max(0, 1 - m.hypot(u, v) / PIVOT_STEP_SPEED);
      r += ((-u * m.tan(delta)) / wheelbase - step - r) * pull;
      v -= v * pull;
    }
    if (braking && m.abs(u) < spec.brakeDeceleration * h * 2) {
      u = 0;
      if (input.brake && m.abs(v) < 0.5) v = 0;
      if (input.brake && m.abs(r) < 0.05) r = 0;
    }
    // Across the slope on their edges they stand, unless it is too steep for them to hold.
    if (scrub > m.abs(slopeForward) && m.abs(u) < scrub * h * 2) u = 0;
    // Backing up a slope they step on their edges: they never slide on down it between steps.
    if (paddling && runners && u > 0) u = 0;
    // Nor back down it, once they stop backing.
    if (runners && feet > 0 && throttle === 0 && u < 0 && u > -spec.brakeDeceleration * h * 2)
      u = 0;
    // A car at rest with no throttle holds itself. Runners hold only where friction beats the
    // slope (static friction a little above sliding): otherwise gravity starts them.
    const resistance = spec.rollingResistance + surfaceDrag;
    const slides = runners !== undefined && m.abs(slopeForward) > 1.2 * resistance;
    if (
      !braking &&
      throttle === 0 &&
      !digging &&
      !next.stroke &&
      !slides &&
      m.abs(u) < 0.05 &&
      m.abs(v) < 0.05 &&
      m.abs(r) < 0.01
    ) {
      u = 0;
      v = 0;
      r = 0;
    }
    // Deep snow holds a car that cannot push through it: at a crawl, what the tires and the
    // slope give has to beat the whole of the snow's drag, or the car stays where it is.
    if (
      snowDepth > 0 &&
      runners === undefined &&
      next.grounded &&
      m.abs(u) < 0.6 &&
      m.abs(propel / mass + slopeForward) <= resistance
    ) {
      u = 0;
      v = 0;
      r = 0;
      stuck = !braking && throttle !== 0;
    }
    // A cycle with no reverse runs backward only on its rider's feet.
    u = m.clamp(
      u,
      -(feet > 0 && paddleSpec !== undefined
        ? m.max(spec.reverseSpeed, paddleSpec.speed)
        : spec.reverseSpeed),
      spec.maxSpeed,
    );
    // The sprung body leans against the acceleration it feels: it dives under braking, squats
    // under power and rolls out of a turn, then settles on its springs.
    // Rough ground works the springs: undulations five to fifteen meters long, which a car
    // at a town pace meets about as fast as its body bounces.
    if (!wheels) {
      const bump = next.grounded ? roughness * m.min(1, speedNow / 8) : 0;
      const ripple = pos[0] * 1.9 + pos[2] * 2.3;
      const pitchTarget =
        (-pitchPerG * (spec.cycle ? tireForward : feltForward)) / g +
        (bump > 0 ? 0.008 * bump * (m.sin(ripple * 0.22) + m.sin(ripple * 0.47 + 1.7)) : 0);
      bodyPitchRate += (omega * omega * (pitchTarget - bodyPitch) - damping * bodyPitchRate) * h;
      if (spec.cycle) {
        const upright = m.clamp((speedNow - 1) / 1.5, 0, 1);
        // No further than the machine leans, or than the road could hold it at.
        const most = down > 0 ? RUNNER_LYING : m.min(maxLean, m.atan(friction)) + 0.04;
        if (runners && (runners.sidecut || down > 0)) {
          // A skier or boarder sets the edge by moving over it. One who falls goes over to the
          // side they were leaning to.
          const wanted = down > 0 ? (bodyRoll < 0 ? -1 : 1) * RUNNER_LYING : riderLean * upright;
          bodyRollRate +=
            (leanRate * leanRate * (wanted - bodyRoll) - 2 * leanRate * bodyRollRate) * h;
        } else if (!next.grounded)
          // In the air nothing tips it.
          bodyRollRate -= 2 * leanRate * bodyRollRate * h;
        // Balance: gravity tips the lean further, and the tire line moving out from under it
        // stands it up. The lean follows the turn the rider is steering for; the rider is
        // taken to keep that balance where the tires are slow to deliver it or slide instead:
        // nobody falls off.
        // At a walking pace the rider's feet hold it.
        else
          bodyRollRate +=
            (upright *
              ((1 - riderSlide) *
                ((g * m.sin(bodyRoll) + riderSide * m.cos(bodyRoll)) / leanHeight) +
                riderSlide *
                  (leanRate * leanRate * (riderLean - bodyRoll) - 2 * leanRate * bodyRollRate)) +
              (1 - upright) * (-omega * omega * bodyRoll - damping * bodyRollRate)) *
            h;
        bodyRoll += bodyRollRate * h;
        // Past what the machine can lean, the rider catches it.
        if (m.abs(bodyRoll) > most) {
          bodyRoll = m.sign(bodyRoll) * most;
          bodyRollRate = 0;
        }
      } else {
        const rollTarget =
          (rollPerG * feltLeft) / g +
          (bump > 0 ? 0.01 * bump * (m.sin(ripple * 0.17 + 0.6) + m.sin(ripple * 0.39 + 4.1)) : 0);
        bodyRollRate += (omega * omega * (rollTarget - bodyRoll) - damping * bodyRollRate) * h;
        bodyRoll += bodyRollRate * h;
      }
      bodyPitch += bodyPitchRate * h;
    }
    const yaw = next.yaw + r * h;
    const fs = m.sin(yaw);
    const fc = m.cos(yaw);
    const candidate: [number, number, number] = [
      pos[0] + (fs * u + fc * v) * h * travel,
      pos[1],
      pos[2] + (fc * u - fs * v) * h * travel,
    ];
    const heights: number[] = [];
    for (const z of [spec.wheelbase / 2, -spec.wheelbase / 2]) {
      for (const x of tireLine ? [0] : [-span / 2, span / 2]) {
        const ground = env.groundHeight(
          candidate[0] + fc * x + fs * z,
          candidate[2] - fs * x + fc * z,
          pos[1],
        );
        if (ground === undefined || !Number.isFinite(ground)) break;
        heights.push(ground);
      }
    }
    if (heights.length !== (tireLine ? 2 : 4)) {
      u = 0;
      v = 0;
      r = 0;
      // Held still, its tires neither squeal nor smoke.
      skid = 0;
      slide = undefined;
      next.vy = 0;
      next.waitingForTerrain = true;
      break;
    }
    const [fl, fr, rl, rr] = (
      tireLine ? [heights[0], heights[0], heights[1], heights[1]] : heights
    ) as [number, number, number, number];
    const support = (fl + fr + rl + rr) / 4;
    let pitch = m.atan2((rl + rr - fl - fr) / 2, spec.wheelbase);
    let roll = tireLine ? 0 : m.atan2((fr + rr - fl - rl) / 2, span);
    let climbable = spec.maxStepHeight;
    if (runners) {
      // Nothing is too steep to slide on: they lie as steep as they can and go down it, or slow
      // as they run up it. Only a step up is a wall, over what a slope climbs in the same way.
      climbable += m.hypot(u, v) * h * travel * m.tan(spec.maxSlope);
      pitch = m.clamp(pitch, -spec.maxSlope, spec.maxSlope);
      roll = m.clamp(roll, -spec.maxSlope, spec.maxSlope);
    }
    // Curbs are climbable; abrupt steps and slopes above 35 degrees are barriers.
    if (
      support - pos[1] > climbable ||
      m.abs(pitch) > spec.maxSlope ||
      m.abs(roll) > spec.maxSlope
    ) {
      // Ground that falls away under a car on four wheels is no barrier: it drives off it,
      // as a free body. Ground that rises like that still stops it.
      if (
        wheels &&
        support - pos[1] <= spec.maxStepHeight &&
        -u * m.sin(pitch) + v * m.sin(roll) < 0
      ) {
        body = release(pos);
        continue;
      }
      if (runners && m.hypot(u, v) > RUNNER_HIT) {
        impact = m.max(impact, m.hypot(u, v));
        fall();
      }
      u = 0;
      v = 0;
      r = 0;
      break;
    }
    const wasGrounded = next.grounded;
    if (wheels) {
      // A car on four wheels is carried by its struts, each on the road under its own wheel:
      // the plane it is solved in lies on that road, and whether the car is on it is for the
      // wheels to say, below.
      candidate[1] = support;
      next.vy = 0 + (-u * m.tan(next.pitch) + v * m.tan(next.roll));
    } else if (runners && next.grounded) {
      // The rider falls freely over ground that drops away, their legs reaching after it, and is
      // carried by ground that does not.
      const rise = (support - pos[1]) / h;
      const falling = next.vy - g * h;
      floating = m.max(0, floating + (falling - rise) * h);
      next.vy = floating > 0 ? falling : rise;
      candidate[1] = support;
      if (floating > RUNNER_REACH) {
        // From where they stood: over an edge the ground under them is already partway down.
        candidate[1] = m.max(support, pos[1] + falling * h);
        next.grounded = false;
        floating = 0;
      }
    } else if (runners) {
      next.vy -= g * h;
      candidate[1] += next.vy * h;
      // A turn begun on the snow runs out in the air.
      r -= r * m.min(1, 1.5 * h);
      if (candidate[1] <= support) {
        // How fast it meets the slope it lands on, straight into it.
        const climb = -u * m.tan(pitch) + v * m.tan(roll);
        const met = (climb - next.vy) / m.hypot(1, m.tan(pitch), m.tan(roll));
        const askew = m.abs(m.atan2(v, u));
        if (met > RUNNER_LANDING || (askew > RUNNER_ASKEW && m.hypot(u, v) > RUNNER_HIT)) {
          impact = m.max(impact, met);
          fall();
        }
        candidate[1] = support;
        next.vy = climb;
        next.grounded = true;
      }
    } else {
      next.vy -= 9.81 * h;
      candidate[1] += next.vy * h;
      next.grounded = candidate[1] <= support + spec.supportTolerance;
    }
    if (!wheels && !runners && next.grounded) {
      if (!wasGrounded && next.vy < -2 && spec.collisionParts) {
        const landingPose: TransformData = {
          pos: candidate,
          rot: vehicleRotation(yaw, pitch, roll),
        };
        const probes = vehiclePartProbes(landingPose, spec, next);
        resolveVehiclePartContacts(
          landingPose,
          next,
          spec,
          probes
            .filter((probe) =>
              spec.collisionParts?.some(
                (part) =>
                  part.id === probe.part &&
                  (part.role === 'frontWheel' || part.role === 'rearWheel'),
              ),
            )
            .map((probe) => ({
              part: probe.part,
              point: probe.center,
              normal: [0, 1, 0],
              depth: 0,
            })),
          { velocity: [fs * u + fc * v, next.vy, fc * u - fs * v], yawRate: r },
          travel,
        );
      }
      if (!wasGrounded && next.vy < 0)
        impacts.push({
          deltaVelocity: [0, -next.vy, 0],
          deltaAngularVelocity: [0, 0, 0],
          velocity: [(fs * u + fc * v) * travel, next.vy, (fc * u - fs * v) * travel],
          angularVelocity: [0, r, 0],
          centerOfMass: spec.centerOfMass,
        });
      candidate[1] = support;
      next.vy = 0;
    }
    if (spec.collisionParts) {
      stepPartDebris(next, spec.collisionParts, env, id, h);
      if (env.contacts) {
        // A body on struts is where its springs have it, not yet where the road has gone.
        const partPose: TransformData = {
          pos: candidate,
          rot: vehicleRotation(
            yaw,
            (wheels ? next.pitch : pitch) + bodyPitch,
            (wheels ? next.roll : roll) + bodyRoll * banks,
          ),
        };
        const motion = {
          velocity: [fs * u + fc * v, next.vy, fc * u - fs * v] as [number, number, number],
          yawRate: r,
        };
        const probes = vehiclePartProbes(partPose, spec, next);
        const contacts = withoutClimbableWheelContacts(
          env.contacts(probes, id),
          probes,
          spec,
          geometry !== undefined,
        );
        const partImpact = resolveVehiclePartContacts(
          partPose,
          next,
          spec,
          contacts,
          motion,
          travel,
        );
        impact = m.max(impact, partImpact);
        u = motion.velocity[0] * fs + motion.velocity[2] * fc;
        v = motion.velocity[0] * fc - motion.velocity[2] * fs;
        r = motion.yawRate;
        // Overlapping panel probes can leave tiny tangential residuals while a car
        // presses against a wall. Static friction holds the resting chassis still.
        if (partImpact > 0 && m.hypot(u, v) < 0.01 && m.abs(r) < 0.01) u = v = r = 0;
      }
    }
    // The body is asked about in the plane of the road under its wheels. Asked about level, on
    // a 12% street a pickup's low end stood at the paving, and the 15 cm edge of a band drawn on
    // it held the car where it would pass under the sills on the flat (Magnolia, Seattle).
    if (env.canOccupy && !env.canOccupy(candidate, yaw, spec, id, pitch, roll)) {
      // Stay at the last free position and answer the hit with an impulse at the corner that
      // struck: a bounce that grows with impact speed, scraping friction, and a spin.
      const reach = m.max(0.15, m.hypot(u, v) * h * travel * 2);
      const contact = contactNormal(env, pos, next.yaw, spec, id, reach, next.pitch, next.roll);
      const sy = m.sin(next.yaw);
      const cy = m.cos(next.yaw);
      let vx = sy * u + cy * v;
      let vz = cy * u - sy * v;
      const beforeVx = vx,
        beforeVz = vz,
        beforeR = r;
      if (contact.blocked === 0) {
        // Only the turn hit: the heading stops turning into the obstacle.
        r = 0;
      } else if (contact.blocked === 8) {
        impact = m.max(impact, m.hypot(u, v));
        u = 0;
        v = 0;
        r = 0;
      } else {
        const [nx, nz] = contact.normal;
        // Corners relative to the center of mass, in world XZ; the deepest ones touch.
        const corners: [number, number][] = [];
        for (const [cl, cf] of [
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ] as const) {
          const l = (cl * spec.width) / 2 - spec.centerOfMass[0];
          const f = (cf * spec.length) / 2 - spec.centerOfMass[2];
          corners.push([l * cy + f * sy, -l * sy + f * cy]);
        }
        const depth = (c: [number, number]) => -(c[0] * nx + c[1] * nz);
        const deepest = corners.reduce((best, c) => m.max(best, depth(c)), -Infinity);
        let px = 0;
        let pz = 0;
        let touching = 0;
        for (const c of corners)
          if (depth(c) > deepest - 0.3) {
            px += c[0];
            pz += c[1];
            touching++;
          }
        px /= touching;
        pz /= touching;
        // Contact point velocity includes the spin; its arm about the vertical axis.
        const arm = pz * nx - px * nz;
        const closing = vx * nx + vz * nz + r * (pz * nx - px * nz);
        if (closing < 0) {
          const restitution = m.clamp((-closing - 1) / 10, 0, 0.3);
          const j = (-(1 + restitution) * closing) / (1 / mass + (arm * arm) / inertia);
          vx += (j * nx) / mass;
          vz += (j * nz) / mass;
          r += (j * arm) / inertia;
          // Scraping along the obstacle.
          const tx = -nz;
          const tz = nx;
          const along = vx * tx + vz * tz;
          const scrape = m.clamp(-along * mass, -0.3 * j, 0.3 * j);
          vx += (scrape * tx) / mass;
          vz += (scrape * tz) / mass;
          impact = m.max(impact, -closing);
          // A chassis hit also loads the joints immediately beside the contact patch.
          // The hull already supplied its impulse; do not apply it a second time.
          if (spec.collisionParts) {
            const partPose: TransformData = {
              pos: candidate,
              rot: vehicleRotation(next.yaw, next.pitch + bodyPitch, next.roll + bodyRoll * banks),
            };
            const point: [number, number, number] = [
              candidate[0] + spec.centerOfMass[0] * cy + spec.centerOfMass[2] * sy + px,
              candidate[1] + spec.centerOfMass[1],
              candidate[2] - spec.centerOfMass[0] * sy + spec.centerOfMass[2] * cy + pz,
            ];
            const nearby = vehiclePartProbes(partPose, spec, next).filter(
              (probe) =>
                m.hypot(
                  probe.center[0] - point[0],
                  probe.center[1] - point[1],
                  probe.center[2] - point[2],
                ) <=
                probe.radius + 0.5,
            );
            resolveVehiclePartContacts(
              partPose,
              next,
              spec,
              nearby.map((probe) => ({ part: probe.part, point, normal: [nx, 0, nz], depth: 0 })),
              { velocity: [beforeVx, next.vy, beforeVz], yawRate: beforeR },
              travel,
              false,
            );
          }
        }
        // Static friction cancels the small settling motion from overlapping contact patches.
        u = vx * sy + vz * cy;
        v = vx * cy - vz * sy;
        if (m.abs(u) < 0.01) u = 0;
        if (m.abs(v) < 0.01) v = 0;
        if (u === 0 && v === 0 && m.abs(r) < 0.01) r = 0;
      }
      const dx = (sy * u + cy * v - beforeVx) * travel;
      const dz = (cy * u - sy * v - beforeVz) * travel;
      if (dx !== 0 || dz !== 0 || r !== beforeR)
        impacts.push({
          deltaVelocity: [dx, 0, dz],
          deltaAngularVelocity: [0, r - beforeR, 0],
          velocity: [beforeVx * travel, next.vy, beforeVz * travel],
          angularVelocity: [0, beforeR, 0],
          centerOfMass: spec.centerOfMass,
        });
      // Held where it was. A hit is answered by the next step, which bounces or scrapes it
      // away; refused for longer, it is pressed against what holds it (at an angle, into a
      // corner, its spin blocked) and makes none of the speed it keeps, as at a step too high
      // to climb. Kept, a car that had not moved for seconds read 20 m/s, its drive pushing
      // that back up every step, and shot off at it the moment it was steered free.
      heldFor = m.min(heldFor + h, 2 * HELD_STILL);
      if (runners && impact > RUNNER_HIT) fall();
      if (heldFor >= HELD_STILL) {
        u = 0;
        v = 0;
        r = 0;
      }
      continue;
    }
    const pitchPlane = approach(next.pitch, pitch, h * spec.terrainAlignRate);
    const rollPlane = approach(next.roll, roll, h * spec.terrainAlignRate);
    if (wheels && geometry) {
      // The plane the car is solved in has moved with the road: up or down to the mean of the
      // four wheels' road, and toward its slope. The body has not. It is where its struts
      // hold it, so its heave and lean are restated against the plane's new place and each
      // strut then meets the road its own wheel is on. Turning on a slope carries the slope
      // round the car, and the body with it.
      const turned = yaw - next.yaw;
      const sampled: [number, number, number, number] = [fr, fl, rr, rl];
      const rising: [number, number, number, number] = [0, 0, 0, 0];
      const felt: [number, number, number, number] = [0, 0, 0, 0];
      const over: [number, number, number, number] = [0, 0, 0, 0];
      // Each wheel follows the road on its tire: where it was and how fast it was rising say
      // where it should be now, and it closes most of what the road under it differs by. A
      // road that rises steadily it follows exactly; an edge it rolls onto, over the ground
      // its wheels cover.
      const rolling = m.hypot(u, v) * travel + m.abs(r) * 0.5 * m.hypot(spec.wheelbase, span);
      const lag = m.exp(-m.min(TIRE_FOLLOW, TIRE_SETTLE + rolling / TIRE_CLIMB) * h);
      for (let i = 0; i < 4; i++) {
        const ahead = (i < 2 ? 0.5 : -0.5) * spec.wheelbase;
        const aside = (i % 2 === 0 ? 0.5 : -0.5) * span;
        let under = sampled[i] ?? 0;
        if (roadUnder && roadRising) {
          const expected =
            pos[1] -
            ahead * m.tan(next.pitch) +
            aside * m.tan(next.roll) +
            (roadUnder[i] ?? 0) +
            (roadRising[i] ?? 0) * h;
          const missed = under - expected;
          under = expected + (1 - lag * lag) * missed;
          rising[i] = (roadRising[i] ?? 0) + ((1 - lag) * (1 - lag) * missed) / h;
        }
        // What the dampers feel of that: all of it but the slope swinging round a turning
        // car, which carries the body round with it below at no rate of the body's own.
        felt[i] = (rising[i] ?? 0) - ((next.roll * ahead + next.pitch * aside) * turned) / h;
        const left = under - (support - ahead * m.tan(pitchPlane) + aside * m.tan(rollPlane));
        over[i] = m.abs(left) < 1e-9 ? 0 : left;
      }
      wheels.heave -= support - pos[1];
      wheels.pitch -= pitchPlane - next.pitch + next.roll * turned;
      wheels.roll -= rollPlane - next.roll - next.pitch * turned;
      roadRising = rising;
      roadFelt = felt;
      roadUnder = over;
      // Where the road has closed a strut solid it carries that corner itself, and the edge
      // that lifted it pushes the car back by as much as it rises per meter there.
      const ground = m.max(m.hypot(u, v) * travel, 1);
      const back = restOnStops(
        wheels,
        geometry,
        mass,
        roadUnder,
        roadFelt,
        rising.map((rate) => rate / ground) as [number, number, number, number],
      );
      if (back !== undefined) {
        bodyPitchRate = wheels.pitchRate;
        bodyRollRate = wheels.rollRate;
        const slowed = m.min(m.hypot(u, v), back / (mass * travel)) / m.max(m.hypot(u, v), 1e-9);
        u -= u * slowed;
        v -= v * slowed;
      }
      bodyPitch = wheels.pitch;
      bodyRoll = wheels.roll;
      // With every wheel hanging clear of the road, the car is in the air.
      next.grounded = false;
      for (let i = 0; i < 4; i++)
        if (
          (roadUnder[i] ?? 0) -
            wheels.heave +
            wheels.pitch * (geometry.z[i] ?? 0) -
            wheels.roll * (geometry.x[i] ?? 0) >
          -reach
        )
          next.grounded = true;
    }
    next.yaw = yaw;
    next.pitch = pitchPlane;
    next.roll = rollPlane;
    // On four wheels the drawn wheels turn as the real ones do on average: a locked wheel
    // stops and a spinning one blurs.
    next.wheelAngle =
      (next.wheelAngle +
        (wheels
          ? ((wheels.spin[0] + wheels.spin[1] + wheels.spin[2] + wheels.spin[3]) / 4) * h * travel
          : (u * h * travel) / spec.wheelRadius)) %
      m.TAU;
    if (spec.cycle?.pedals && throttle > 0 && !braking && next.grounded)
      next.pedalAngle =
        ((next.pedalAngle ?? 0) +
          (m.max(0, u) * h) / (spec.wheelRadius * spec.cycle.pedals.ratio)) %
        m.TAU;
    const kick = spec.cycle?.kick;
    if (kick) {
      // A push-powered rider pushes once per stride under power, no slower than a push from
      // rest takes; a push under way when the power stops finishes, then holds at zero.
      const pushing =
        (throttle > 0 || digging || !!next.stroke) && !braking && next.grounded && across === 0;
      const phase = next.pedalAngle ?? 0;
      if (pushing || phase !== 0) {
        const pace = m.max(m.max(0, u) / kick.stride, digging ? 1.2 : 0.9);
        const advanced = phase + (rider ? m.min(KICKS_PER_SECOND, pace) : pace) * m.TAU * h;
        next.pedalAngle = !pushing && advanced >= m.TAU ? 0 : advanced % m.TAU;
      }
      // Throwing the board across takes both feet on it.
      if (across !== 0) next.pedalAngle = 0;
      next.kick = approach(next.kick ?? 0, pushing || (next.pedalAngle ?? 0) !== 0 ? 1 : 0, h * 4);
    }
    if (rider && runners?.dig) {
      // A push begun is finished, and the next follows while the rider digs.
      const pushing = digging && shoves;
      const phase = next.stroke ?? 0;
      if (pushing || phase > 0) {
        const advanced = phase + h / STROKE_SECONDS;
        next.stroke = advanced < 1 ? advanced : pushing ? advanced - 1 : 0;
      }
    }
    if (paddleSpec !== undefined) {
      // The feet come down to walk it backward and stay down until it has stopped; the walk
      // steps on with the ground going by, no slower than a step from rest takes.
      next.paddle = approach(feet, paddling || (feet > 0 && u < -0.02) ? 1 : 0, h * 5);
      if (paddling)
        next.paddleAngle =
          ((next.paddleAngle ?? 0) + m.max(-u / PADDLE_STRIDE, 0.6) * m.TAU * h) % m.TAU;
      else if (next.paddle === 0) next.paddleAngle = 0;
    }
    pos = candidate;
    // Free to move, it counts down as it counted up: a pinned car the wall lets creep a
    // fraction of a millimetre stays held, where starting over let its drive build half a meter
    // a second again before each stop. One that drives away is clear of it in a fifth of a second.
    heldFor = m.max(0, heldFor - h);
    if (down > 0 && next.grounded && m.hypot(u, v) < 0.5) down = m.max(0, down - h);
    if (wheels) {
      // In the air, or over onto one pair of wheels: no longer a car in the plane of its road.
      // A car the road has just thrown up by one axle (a strut closed solid at the foot of a
      // ramp) is on that pair for a moment too, and is not tipping: the road still has it.
      const thrown = wheels.spent !== undefined;
      const rolled =
        !thrown &&
        m.abs(wheels.roll) > TIP_ANGLE &&
        (wheels.roll > 0 ? wheels.load[0] + wheels.load[2] : wheels.load[1] + wheels.load[3]) <= 0;
      const pitched =
        !thrown &&
        m.abs(wheels.pitch) > TIP_ANGLE &&
        (wheels.pitch > 0 ? wheels.load[2] + wheels.load[3] : wheels.load[0] + wheels.load[1]) <= 0;
      // Or the ground has dropped from under it faster than it falls: at a crawl its struts let
      // it down after it.
      const left =
        geometry !== undefined &&
        m.hypot(u, v) > 1 &&
        (wheels.heave > LEFT_STRUTS * geometry.travel ||
          m.abs(wheels.pitch) > LEFT_LEAN ||
          m.abs(wheels.roll) > LEFT_LEAN);
      if (!next.grounded || rolled || pitched || left) body = release(pos);
    }
  }
  let pose: TransformData;
  if (body) {
    // Off the road's plane the pose is the body's own, and the angles its attitude.
    const ahead = quatRotateVec3(body.rot, [0, 0, 1]);
    const aside = quatRotateVec3(body.rot, [1, 0, 0]);
    const top = quatRotateVec3(body.rot, [0, 1, 0]);
    u = body.velocity[0] * ahead[0] + body.velocity[1] * ahead[1] + body.velocity[2] * ahead[2];
    v = body.velocity[0] * aside[0] + body.velocity[1] * aside[1] + body.velocity[2] * aside[2];
    r = body.omega[1];
    // At rest it is at rest: no signed zeros from the projections.
    if (u === 0) u = 0;
    if (v === 0) v = 0;
    if (m.hypot(ahead[0], ahead[2]) > 1e-3) next.yaw = m.atan2(ahead[0], ahead[2]);
    next.pitch = -m.asin(m.clamp(ahead[1], -1, 1));
    next.roll = m.atan2(aside[1], top[1]);
    next.vy = body.velocity[1];
    bodyPitch = 0;
    bodyPitchRate = 0;
    bodyRoll = 0;
    bodyRollRate = 0;
    if (wheels) {
      wheels.heave = 0;
      wheels.heaveRate = 0;
    }
    next.freeBody = {
      velocity: [body.velocity[0] * travel, body.velocity[1], body.velocity[2] * travel],
      omega: body.omega,
      ...(still > 0 ? { still } : {}),
    };
    pose = { ...t, pos: bodyOrigin(body, spec), rot: body.rot };
  } else {
    delete next.freeBody;
    pose = {
      ...t,
      pos: wheels ? [pos[0], pos[1] + wheels.heave, pos[2]] : pos,
      rot: vehicleRotation(next.yaw, next.pitch + bodyPitch, next.roll + bodyRoll * banks),
    };
  }
  next.speed = u * travel;
  next.lateralSpeed = v * travel;
  if (env.boostMode) next.boosted = true;
  else delete next.boosted;
  next.yawRate = r;
  next.bodyPitch = bodyPitch;
  next.bodyPitchRate = bodyPitchRate;
  next.bodyRoll = bodyRoll;
  next.bodyRollRate = bodyRollRate;
  if (wheels) {
    next.bodyHeave = wheels.heave;
    next.bodyHeaveRate = wheels.heaveRate;
    next.wheelSpin = wheels.spin;
    next.wheelLoad = wheels.load;
    if (body) {
      if (hung) next.wheelTravel = hung;
    } else if (geometry) {
      const held: [number, number, number, number] = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++)
        held[i] = m.max(
          -reach,
          (roadUnder?.[i] ?? 0) -
            wheels.heave +
            wheels.pitch * (geometry.z[i] ?? 0) -
            wheels.roll * (geometry.x[i] ?? 0),
        );
      next.wheelTravel = held;
    }
    // A free body's struts are its own: nothing of the road's plane is left to it. A level
    // road is left unsaid.
    if (!body && roadUnder?.some((over) => over !== 0)) next.wheelRoad = roadUnder;
    else delete next.wheelRoad;
    if (!body && roadRising?.some((rate) => rate !== 0)) next.wheelRoadRate = roadRising;
    else delete next.wheelRoadRate;
    if (!body && wheels.spent) next.wheelSpent = wheels.spent;
    else delete next.wheelSpent;
  }
  next.skid = skid;
  if (slide?.some((speed) => speed > 0)) next.wheelSlide = slide;
  else delete next.wheelSlide;
  if (engine) {
    next.gear = engine.gear;
    next.rpm = engine.rpm;
    next.engineLoad = engine.engineLoad;
    next.shift = engine.shift;
  }
  if (assist > 0 || state.assist !== undefined) next.assist = assist;
  if (surface || lying.coverage > 0) next.surfaceGrip = surfaceGrip;
  else delete next.surfaceGrip;
  if (roughness > 0) next.surfaceRoughness = roughness;
  else delete next.surfaceRoughness;
  if (snowDepth > 0) next.snowDepth = snowDepth;
  else delete next.snowDepth;
  if (floating > 0) next.floating = floating;
  else delete next.floating;
  if (down > 0) next.fallen = down;
  else delete next.fallen;
  if (rider) {
    if (plant !== 0) next.plant = plant;
    else delete next.plant;
    if (across !== 0) {
      next.across = across;
      next.skid = m.max(skid, m.abs(across) * m.min(1, m.abs(u) / 3));
    } else delete next.across;
    if (!next.stroke) delete next.stroke;
    const grip = spec.cycle?.grips[0][1];
    const poles =
      runners?.dig && spec.cycle?.kick === undefined && grip !== undefined
        ? poleCarries({ ...next, plant }, grip)
        : undefined;
    if (poles) next.poles = poles;
    else delete next.poles;
  }
  if (stuck) next.stuck = true;
  else delete next.stuck;
  // Only a vehicle on the road's plane is held: a free body answers a refusal itself.
  if (heldFor > 0 && !body) next.held = heldFor;
  else delete next.held;
  return { transform: pose, state: next, impact: impact * travel, impacts };
}
/**
 * Seat `actor` in `vehicle`'s seat `seatId` (default `driver`) when the vehicle is stopped, the
 * seat is free and the actor is within the mount's `reach` of the seat or one of its `entries`.
 * A boat can also be boarded from anywhere beside its hull: within 1.6 m of its footprint, from
 * 2.2 m below its deck (a swimmer, or a floating dock under a high deck) to 3.6 m above it (an eye
 * over a pier). Returns false when the actor cannot get in.
 */
export function mountEntity(
  world: World,
  actor: string,
  vehicle: string,
  seatId = 'driver',
): boolean {
  if (
    actor === vehicle ||
    world.has(actor, Mounted) ||
    world.has(vehicle, Mounted) ||
    !mountStopped(world, vehicle)
  )
    return false;
  const t = world.get(vehicle, Transform),
    actorT = world.get(actor, Transform),
    mount = world.get(vehicle, Mountable);
  const seat = mount?.seats.find((s) => s.id === seatId);
  if (!t || !actorT || !mount || !seat || groundSpeed(world.get(vehicle, VehicleState)) > 0.7)
    return false;
  const entry = vehicleLocalPoint(t, seat.position);
  if (
    ![seat.position, ...(mount.entries ?? [])].some((point) => {
      const at = vehicleLocalPoint(t, point);
      return (
        m.hypot(actorT.pos[0] - at[0], actorT.pos[1] - at[1], actorT.pos[2] - at[2]) <= mount.reach
      );
    }) &&
    !besideHull(world, vehicle, t, mount, actorT.pos)
  )
    return false;
  for (const [, mounted] of world.query(Mounted))
    if (mounted.vehicle === vehicle && mounted.seat === seatId) return false;
  stopWalking(world, actor);
  world.set(actor, Mounted, { vehicle, seat: seatId });
  world.patch(actor, Transform, { pos: entry, rot: [...t.rot] });
  // Only the driver takes the controls: a passenger climbing in leaves the driver's input alone.
  if (seat.role === 'driver') {
    if (world.has(vehicle, { name: 'boat' }))
      world.set(vehicle, { name: 'boatInput' }, { throttle: 0, steering: 0, anchor: true });
    else
      world.set(vehicle, VehicleInput, {
        ...IDLE_VEHICLE_INPUT,
        ...mechanismInput(world.get(vehicle, VehicleInput)),
      });
  }
  world.emit('vehicle-mounted', { actor, vehicle, seat: seatId });
  return true;
}
/** {@link unmountEntity}'s options. */
export interface UnmountOptions {
  /**
   * The host has judged the vehicle a wreck it must let its occupant out of: one it has watched
   * hold still while its state still reports speed (a body caught in something it cannot leave),
   * or one whose occupant has asked again to get out where no door could open. The speed check is
   * skipped, and a road vehicle is then left like one lying off its wheels: beside it, and on
   * the nearest open ground when nowhere around it is clear. Aircraft and boats keep their rules.
   */
  wreck?: boolean;
}

/** How far beyond a road vehicle's footprint the climb-out search looks, nearest first (m). */
const CLIMB_OUT_RINGS = [0.45, 1, 1.8, 2.8, 4.2] as const;
/**
 * The bearings it tries on each ring, in degrees from the vehicle's nose: beside the doors first,
 * then the corners, then the ends.
 */
const CLIMB_OUT_BEARINGS = [90, -90, 60, -60, 120, -120, 30, -30, 150, -150, 0, 180] as const;
/**
 * How far below a boat's exit (its deck) the ground it steps onto may lie, m: down from a gunwale
 * onto a floating dock, a slipway or a beach.
 */
const BOAT_STEP_DOWN = 1.6;
/** How far above a boat's exit the ground may stand, m: up a ladder onto a fixed pier or a quay. */
const BOAT_STEP_UP = 1.2;
/** How far outside a boat's hull its dockside exits look for a dock, m (past a fender's gap). */
const BOAT_DOCKSIDE_STRIDE = 0.9;
/** How near a boat's hull (m, across its footprint) an actor can board it from a dock. */
const BOAT_BOARDING_REACH = 1.6;
/**
 * How far below a boat's deck (m) a boarding actor's position may be (a swimmer, or someone on a
 * floating dock beside a high deck), and how far above it (an eye's height over a pier).
 */
const BOAT_BOARDING_BELOW = 2.2;
const BOAT_BOARDING_ABOVE = 3.6;

/** A boat's deck height, m above its origin: its exits' mean, else 40% of the hull's height. */
function boatDeck(mount: MountableData, height: number): number {
  return mount.exits.length > 0
    ? mount.exits.reduce((sum, exit) => sum + exit[1], 0) / mount.exits.length
    : height * 0.4;
}

/**
 * Whether `pos` stands beside boat `vehicle`'s hull, where it can be boarded from a dock or the
 * water: within {@link BOAT_BOARDING_REACH} of its footprint, not far below or above its deck.
 */
function besideHull(
  world: World,
  vehicle: string,
  t: TransformData,
  mount: MountableData,
  pos: readonly number[],
): boolean {
  const hull = world.get<BoatData>(vehicle, { name: 'boat' })?.spec;
  if (hull === undefined) return false;
  const [qx, qy, qz, qw] = t.rot;
  const [x, y, z] = quatRotateVec3(
    [-qx, -qy, -qz, qw],
    [(pos[0] ?? 0) - t.pos[0], (pos[1] ?? 0) - t.pos[1], (pos[2] ?? 0) - t.pos[2]],
  );
  const across = m.max(0, m.abs(x) - hull.width / 2);
  const along = m.max(0, m.abs(z) - hull.length / 2);
  const rise = y - boatDeck(mount, hull.height);
  return (
    m.hypot(across, along) <= BOAT_BOARDING_REACH &&
    rise >= -BOAT_BOARDING_BELOW &&
    rise <= BOAT_BOARDING_ABOVE
  );
}

/**
 * Step `actor` out of whatever it is mounted in, at the first of the vehicle's `exits` with
 * ground beside it that `env.canExit` accepts; the vehicle must be stopped (and an aircraft shut
 * down). Any seat may leave: a passenger leaving does not touch the controls, while the driver
 * leaving idles them (and shuts an aircraft's engine). A road vehicle whose doors are all blocked
 * is climbed out of instead, on the nearest open ground around it, and a wreck (lying off its
 * wheels, or `options.wreck`) can always be left: with nowhere around it clear, on the nearest
 * ground beside it. A boat's exits step down from its deck as far as 1.6 m (onto a floating
 * dock) or up as far as 1.2 m (onto a pier), and when no exit has a dock beside it, anywhere a
 * dock touches the hull will do: along either side, or off the bow or stern, nearest the rider's
 * seat first. Returns false when there is no way out.
 */
export function unmountEntity(
  world: World,
  actor: string,
  env: VehicleEnvironment,
  options: UnmountOptions = {},
): boolean {
  const mounted = world.get(actor, Mounted);
  if (!mounted) return false;
  if (!mountStopped(world, mounted.vehicle)) return false;
  const t = world.get(mounted.vehicle, Transform),
    mount = world.get(mounted.vehicle, Mountable);
  const state = world.get(mounted.vehicle, VehicleState);
  const spec = world.get(mounted.vehicle, Vehicle)?.spec;
  const boat = world.has(mounted.vehicle, { name: 'boat' });
  // Cars, trucks and cycles: not a boat, a rail car or an aircraft, whose exits are their rules.
  // A rail car lying beside its track is a wreck like any other.
  const derailed = state?.derailed !== undefined;
  const road =
    spec !== undefined &&
    !boat &&
    (spec.rail === undefined || derailed) &&
    !world.has(mounted.vehicle, { name: 'aircraft' });
  const wreck = road && options.wreck === true;
  if (!t || !mount || (!wreck && groundSpeed(state) > 0.7)) return false;
  // A car lying on its side or roof is left beside where it lies, not through its floor.
  const overturned = state?.freeBody !== undefined || derailed || wreck;
  const beside: TransformData = overturned ? { ...t, rot: vehicleRotation(yawOf(t.rot)) } : t;
  // A rail car's doors open at its floor, which may stand above the rails (a monorail's over its
  // beam, at the platform): the ground beside a door is looked for, and judged, at the door.
  const rail = spec?.rail !== undefined && !derailed;
  for (const offset of mount.exits) {
    const pos = vehicleLocalPoint(beside, offset);
    const ground = env.groundHeight(pos[0], pos[2], rail ? pos[1] : t.pos[1]);
    if (
      ground === undefined ||
      (!overturned &&
        (boat
          ? ground < pos[1] - BOAT_STEP_DOWN || ground > pos[1] + BOAT_STEP_UP
          : m.abs(ground - (rail ? pos[1] : t.pos[1])) > 0.6))
    )
      continue;
    pos[1] = ground + 0.02;
    if (env.canExit && !env.canExit(pos, actor, mounted.vehicle)) continue;
    return leaveMount(world, actor, mounted, mount, t, pos, overturned);
  }
  if (boat) return leaveBoatDockside(world, actor, mounted, mount, t, env);
  if (!road || spec === undefined) return false;
  // Every door blocked (a wall, a tree's crown, another car): climb out where there is room.
  const ring = (distance: number, bearing: number): [number, number, number] => {
    const sin = m.sin((bearing * m.PI) / 180);
    const cos = m.cos((bearing * m.PI) / 180);
    // On the footprint grown by `distance`: clear of the body at every bearing.
    const reach = m.min(
      m.abs(sin) > 1e-6 ? (spec.width / 2 + distance) / m.abs(sin) : Infinity,
      m.abs(cos) > 1e-6 ? (spec.length / 2 + distance) / m.abs(cos) : Infinity,
    );
    return vehicleLocalPoint(beside, [sin * reach, 0, cos * reach]);
  };
  // A wreck's place may lie well above its ground (nose up against a trunk, or caught in a tree),
  // but never so far that the ground found is under a bridge it lies on.
  const level = (ground: number): boolean =>
    overturned
      ? ground <= t.pos[1] + 1.5 && ground >= t.pos[1] - spec.length - 2
      : m.abs(ground - t.pos[1]) <= 0.6;
  for (const distance of CLIMB_OUT_RINGS)
    for (const bearing of CLIMB_OUT_BEARINGS) {
      const pos = ring(distance, bearing);
      const ground = env.groundHeight(pos[0], pos[2], t.pos[1]);
      if (ground === undefined || !level(ground)) continue;
      pos[1] = ground + 0.02;
      if (env.canExit && !env.canExit(pos, actor, mounted.vehicle)) continue;
      return leaveMount(world, actor, mounted, mount, t, pos, overturned);
    }
  if (!overturned) return false;
  // A wreck with nowhere around it clear is still left: on the ground (not a deck or a crown
  // that may be over it) nearest its side.
  for (const distance of CLIMB_OUT_RINGS)
    for (const bearing of CLIMB_OUT_BEARINGS) {
      const pos = ring(distance, bearing);
      const ground = env.groundHeight(pos[0], pos[2]);
      if (ground === undefined || !level(ground)) continue;
      pos[1] = ground + 0.02;
      return leaveMount(world, actor, mounted, mount, t, pos, overturned);
    }
  return false;
}
/**
 * A boat whose authored exits found no dock: step off wherever a dock touches the hull, along
 * either side a stride past the beam, or off the bow or stern, nearest the rider's seat first. The
 * deck is the exits' mean height (else 40% of the hull's), judged as {@link unmountEntity} judges
 * an exit.
 */
function leaveBoatDockside(
  world: World,
  actor: string,
  mounted: MountedData,
  mount: MountableData,
  t: TransformData,
  env: VehicleEnvironment,
): boolean {
  const hull = world.get<BoatData>(mounted.vehicle, { name: 'boat' })?.spec;
  if (hull === undefined) return false;
  const deck = boatDeck(mount, hull.height);
  const side = hull.width / 2 + BOAT_DOCKSIDE_STRIDE;
  const end = hull.length / 2 + BOAT_DOCKSIDE_STRIDE;
  const points: [number, number, number][] = [];
  for (const along of [0, 0.35, -0.35, 0.7, -0.7])
    for (const across of [1, -1]) points.push([across * side, deck, (along * hull.length) / 2]);
  for (const ahead of [1, -1])
    for (const across of [0, 0.3, -0.3])
      points.push([(across * hull.width) / 2, deck, ahead * end]);
  const seat = mount.seats.find((s) => s.id === mounted.seat)?.position ?? [0, deck, 0];
  const away = (p: readonly number[]): number =>
    m.hypot((p[0] ?? 0) - (seat[0] ?? 0), (p[2] ?? 0) - (seat[2] ?? 0));
  // Stable: points the same distance from the seat keep the order above.
  points.sort((a, b) => away(a) - away(b));
  for (const offset of points) {
    const pos = vehicleLocalPoint(t, offset);
    const ground = env.groundHeight(pos[0], pos[2], t.pos[1]);
    if (ground === undefined || ground < pos[1] - BOAT_STEP_DOWN || ground > pos[1] + BOAT_STEP_UP)
      continue;
    pos[1] = ground + 0.02;
    if (env.canExit && !env.canExit(pos, actor, mounted.vehicle)) continue;
    return leaveMount(world, actor, mounted, mount, t, pos, false);
  }
  return false;
}
/** Take `actor` off its mount and stand it at `pos`, idling what it drove. */
function leaveMount(
  world: World,
  actor: string,
  mounted: MountedData,
  mount: MountableData,
  t: TransformData,
  pos: [number, number, number],
  overturned: boolean,
): boolean {
  const driver = mount.seats.find((s) => s.id === mounted.seat)?.role !== 'passenger';
  stopWalking(world, actor);
  world.remove(actor, Mounted);
  world.patch(actor, Transform, {
    pos,
    ...(overturned ||
    world.get(mounted.vehicle, Vehicle)?.spec.cycle !== undefined ||
    world.has(mounted.vehicle, { name: 'boat' })
      ? { rot: vehicleRotation(yawOf(t.rot)) }
      : {}),
  });
  if (driver) {
    if (world.has(mounted.vehicle, { name: 'boat' }))
      world.set(mounted.vehicle, { name: 'boatInput' }, { throttle: 0, steering: 0, anchor: true });
    else
      world.set(mounted.vehicle, VehicleInput, {
        ...IDLE_VEHICLE_INPUT,
        ...mechanismInput(world.get(mounted.vehicle, VehicleInput)),
      });
    if (world.has(mounted.vehicle, { name: 'aircraftInput' }))
      world.patch(
        mounted.vehicle,
        { name: 'aircraftInput' },
        { power: 0, engine: false, brake: true, pitch: 0, roll: 0, yaw: 0 },
      );
  }
  world.emit('vehicle-unmounted', { actor, vehicle: mounted.vehicle });
  return true;
}
export function driveVehicle(world: World, actor: string, input: VehicleInputData): boolean {
  const mounted = world.get(actor, Mounted);
  if (!mounted || !world.has(mounted.vehicle, Vehicle)) return false;
  const seat = world.get(mounted.vehicle, Mountable)?.seats.find((s) => s.id === mounted.seat);
  if (
    seat?.role !== 'driver' ||
    !Number.isFinite(input.throttle) ||
    !Number.isFinite(input.steering)
  )
    return false;
  world.set(mounted.vehicle, VehicleInput, {
    throttle: m.clamp(input.throttle, -1, 1),
    steering: m.clamp(input.steering, -1, 1),
    brake: input.brake,
    ...(input.handbrake === undefined ? {} : { handbrake: input.handbrake }),
    ...(input.brakePedal === undefined ? {} : { brakePedal: m.clamp(input.brakePedal, 0, 1) }),
    ...(input.controlMode === undefined ? {} : { controlMode: input.controlMode }),
    ...riderInput(input),
    ...mechanismInput(
      input.actuators === undefined ? world.get(mounted.vehicle, VehicleInput) : input,
    ),
  });
  return true;
}
/** What a rider on runners asks beyond steering, each only while it is asked for. */
function riderInput(input: VehicleInputData): Pick<VehicleInputData, 'dig' | 'pivot' | 'skid'> {
  const asked = (value: number | undefined, least: number): number =>
    value !== undefined && Number.isFinite(value) ? m.clamp(value, least, 1) : 0;
  const pivot = asked(input.pivot, -1);
  const skid = asked(input.skid, 0);
  return {
    ...(input.dig === true ? { dig: true } : {}),
    ...(pivot !== 0 ? { pivot } : {}),
    ...(skid !== 0 ? { skid } : {}),
  };
}
function mechanismInput(input?: VehicleInputData): Pick<VehicleInputData, 'actuators'> {
  return input?.actuators ? { actuators: { ...input.actuators } } : {};
}
/**
 * A car's body is at rest on its springs once it moves no faster than the first of these (m/s,
 * rad/s) and is pushed no harder than the second (m/s², rad/s²): within a fraction of a
 * millimetre of where they hold it. The rate alone is not enough, since it also passes through
 * zero at each end of a bounce.
 */
const BODY_STILL_RATE = 1e-3;
const BODY_STILL_PUSH = 1e-2;

/** Whether a vehicle has stopped dead: along its way, sideways and turning. */
function stopped(state: VehicleStateData): boolean {
  return state.speed === 0 && (state.lateralSpeed ?? 0) === 0 && (state.yawRate ?? 0) === 0;
}
/** Whether a car's body has come to rest on its springs, as {@link restBody} leaves it. */
function bodyRests(state: VehicleStateData): boolean {
  return (
    (state.bodyHeaveRate ?? 0) === 0 &&
    (state.bodyPitchRate ?? 0) === 0 &&
    (state.bodyRollRate ?? 0) === 0
  );
}
/**
 * `next`, with its body brought to rest where the springs hold it if the step from `state` hardly
 * moved it. Exactly at rest, as a stopped car's speed is exactly zero: the state alone then says
 * that the car can sleep.
 */
function restBody(state: VehicleStateData, next: VehicleStateData, dt: number): VehicleStateData {
  if (!stopped(next) || bodyRests(next)) return next;
  const still = (rate = 0, before = 0): boolean =>
    m.abs(rate) < BODY_STILL_RATE && m.abs(rate - before) < BODY_STILL_PUSH * dt;
  if (
    !still(next.bodyHeaveRate, state.bodyHeaveRate) ||
    !still(next.bodyPitchRate, state.bodyPitchRate) ||
    !still(next.bodyRollRate, state.bodyRollRate)
  )
    return next;
  return {
    ...next,
    ...(next.bodyHeaveRate === undefined ? {} : { bodyHeaveRate: 0 }),
    bodyPitchRate: 0,
    bodyRollRate: 0,
  };
}
export function installVehicles(world: World, environment?: VehicleEnvironment): void {
  installGlass(world);
  const env = environment ?? {
    groundHeight: (x: number, z: number) => groundFieldOf(world)?.sampleHeight(x, z) ?? 0,
  };
  // States found dormant, with the vehicle they were judged for. Every write clones a component,
  // so a car stays skipped only until something moves or changes it; keyed by object, the map
  // holds no entity alive.
  const dormant = new WeakMap<VehicleStateData, VehicleData>();
  world.addSystem(
    (w, ctx) => {
      const driven = new Set<string>();
      for (const [, mounted] of w.query(Mounted)) {
        if (
          w
            .get(mounted.vehicle, Mountable)
            ?.seats.some((s) => s.id === mounted.seat && s.role === 'driver')
        )
          driven.add(mounted.vehicle);
      }
      const weather = env.weather ?? weatherOf(w);
      const current = {
        ...env,
        boostMode: env.boostMode ?? false,
        time: ctx.tick * ctx.dt,
        ...(weather ? { weather } : {}),
      };
      // Only the boosted traveller's own vehicle travels boosted; everyone else keeps pace.
      const boosted = env.boostMode === undefined ? boostedVehicles(w) : undefined;
      const currentBoosted = { ...current, boostMode: true };
      // Coupled rail cars ride their leader's trail; the leader's step places them.
      const consists = consistsOf(w, (id) => w.get(id, Vehicle)?.spec);
      const cabs = current.track === undefined ? undefined : drivenCabs(w, driven);
      const rails: string[] = [];
      // Ids, then components by lookup: a town's parked cars are thousands of dormant vehicles,
      // and building a query row for each one every tick only to skip it cost milliseconds a frame.
      for (const id of w.query(Transform, Vehicle, VehicleState).ids()) {
        const state = w.get(id, VehicleState);
        const vehicle = w.get(id, Vehicle);
        if (state === undefined || vehicle === undefined) continue;
        if (current.track !== undefined) {
          if (vehicle.spec.rail !== undefined) rails.push(id);
          // Off the rails: moved with the others it lies among, below.
          if (state.derailed !== undefined) continue;
          if (w.has(id, Coupled) && w.has(w.get(id, Coupled)?.leader ?? '', VehicleState)) continue;
        }
        const manned = driven.has(id) || cabs?.has(id) === true;
        if (
          dormant.get(state) === vehicle &&
          !manned &&
          !state.debris?.length &&
          actuatorsSettled(
            vehicle.spec.actuators,
            state.actuators,
            w.get(id, VehicleInput)?.actuators,
          )
        )
          continue;
        const t = w.get(id, Transform);
        if (t === undefined) continue;
        // Dormant parked vehicles cost no physics work. Their placement already includes support.
        // A car sleeps only once its body has come to rest on its springs too. Put to sleep as
        // soon as its wheels stopped, a car left right after hard braking stood nose down until
        // somebody drove it again, and one set down a little below its pavement stood on its
        // bump stops.
        if (
          !manned &&
          !state.debris?.length &&
          actuatorsSettled(
            vehicle.spec.actuators,
            state.actuators,
            w.get(id, VehicleInput)?.actuators,
          ) &&
          stopped(state) &&
          (vehicle.spec.cycle === undefined
            ? bodyRests(state)
            : m.abs(state.bodyRoll ?? 0) +
                m.abs(state.bodyRollRate ?? 0) +
                m.abs(state.bodyPitch ?? 0) +
                m.abs(state.bodyPitchRate ?? 0) <
              1e-5)
        ) {
          dormant.set(state, vehicle);
          continue;
        }
        const input = driven.has(id)
          ? (w.get(id, VehicleInput) ?? IDLE_VEHICLE_INPUT)
          : {
              ...IDLE_VEHICLE_INPUT,
              ...(w.get(id, VehicleInput)?.actuators
                ? { actuators: w.get(id, VehicleInput)?.actuators }
                : {}),
            };
        const here = boosted?.has(id) === true ? currentBoosted : current;
        // On the rails: already following a track, or standing on one now. A rail vehicle
        // away from every track (a practice car on an apron) drives with locked steering.
        if (
          vehicle.spec.rail !== undefined &&
          current.track !== undefined &&
          (state.track !== undefined ||
            current.track.snap(
              { x: t.pos[0], z: t.pos[2], yaw: state.yaw },
              m.max(4, vehicle.spec.width),
            ) !== undefined)
        ) {
          const cars = consists.get(id) ?? [];
          const cab = cabs?.get(id);
          stepConsist(
            w,
            id,
            t,
            state,
            railInput(w, state, vehicle.spec, cars, cab),
            vehicle.spec,
            ctx.dt,
            {
              ...railEnvironment(current, current.track),
              boostMode:
                boosted === undefined ? current.boostMode : cab !== undefined && boosted.has(cab),
            },
            cars,
          );
          continue;
        }
        const result = stepVehicle(t, state, input, vehicle.spec, ctx.dt, here, id);
        w.set(id, Transform, result.transform);
        w.set(
          id,
          VehicleState,
          manned || vehicle.spec.cycle !== undefined
            ? result.state
            : restBody(state, result.state, ctx.dt),
        );
        for (const crash of result.impacts) applyGlassCrash(w, id, crash);
        // Sound and effects hear about real hits, not a car resting against a wall.
        if (result.impact >= 1.5)
          w.emit(result.impact >= 5 ? 'vehicle-impact' : 'vehicle-bump', {
            entity: id,
            speed: result.impact,
          });
      }
      if (current.track !== undefined && rails.length > 0)
        stepRailContacts(w, rails, ctx.dt, railEnvironment(current, current.track));
    },
    { phase: 'physics', name: 'vehicles' },
  );
  installMountedSeats(world);
}

/** The host as the rail steps see it. */
function railEnvironment(env: VehicleEnvironment, track: TrackGuide): RailEnvironment {
  return {
    track,
    groundHeight: env.groundHeight.bind(env),
    adhesion: 0.75 + 0.25 * weatherGrip(env.weather),
  };
}

/**
 * The driven car of every consist that has one, by the consist's leader: a train is driven from
 * whichever of its cars its driver sits in. The leader's own driver comes first, then the driver
 * nearest it.
 */
function drivenCabs(w: World, driven: ReadonlySet<string>): Map<string, string> {
  const cabs = new Map<string, string>();
  const offset = (id: string): number => w.get(id, Coupled)?.offset ?? 0;
  for (const id of driven) {
    if (w.get(id, Vehicle)?.spec.rail === undefined) continue;
    const leader = w.get(id, Coupled)?.leader ?? id;
    const other = cabs.get(leader);
    if (other === undefined || offset(id) < offset(other)) cabs.set(leader, id);
  }
  return cabs;
}

/**
 * The controls of a consist, along its trail. Driven from `cab`, throttle runs the way that car
 * faces. With nobody driving, a train with a locomotive is held by its brakes, and cars without
 * one roll until their hand brakes stop them.
 */
function railInput(
  w: World,
  state: VehicleStateData,
  spec: VehicleSpec,
  cars: readonly ConsistCar[],
  cab: string | undefined,
): RailStepInput {
  if (cab === undefined) {
    const powered = [spec, ...cars.map((car) => car.spec)].some((s) => (s.rail?.power ?? 0) > 0);
    return powered ? IDLE_VEHICLE_INPUT : { throttle: 0, steering: 0, brake: false, loose: true };
  }
  const input = w.get(cab, VehicleInput) ?? IDLE_VEHICLE_INPUT;
  const coupled = w.get(cab, Coupled);
  const turned = coupled ? coupled.turned === true : state.track?.turned === true;
  const own = w.get(cab, Vehicle)?.spec ?? spec;
  return {
    throttle: turned ? -input.throttle : input.throttle,
    steering: input.steering,
    brake: input.brake,
    limits: turned
      ? { ahead: own.reverseSpeed, back: own.maxSpeed }
      : { ahead: own.maxSpeed, back: own.reverseSpeed },
  };
}

const mountedWorlds = new WeakSet<World>();
/** Shared seat following, installed once by either vehicle capability. */
export function installMountedSeats(world: World): void {
  if (mountedWorlds.has(world)) return;
  mountedWorlds.add(world);
  world.addSystem(
    (w) => {
      for (const [actor, mounted] of w.query(Mounted)) {
        const t = w.get(mounted.vehicle, Transform);
        const seat = w.get(mounted.vehicle, Mountable)?.seats.find((s) => s.id === mounted.seat);
        if (!t || !seat) {
          w.remove(actor, Mounted);
          continue;
        }
        w.patch(actor, Transform, { pos: vehicleLocalPoint(t, seat.position), rot: [...t.rot] });
      }
    },
    { phase: 'late', name: 'mounted-seats', priority: 100 },
  );
}

/** A car's speed over the ground, including any slide. */
function groundSpeed(state: VehicleStateData | undefined): number {
  return state ? m.hypot(state.speed, state.lateralSpeed ?? 0) : 0;
}

function mountStopped(world: World, vehicle: string): boolean {
  const boat = world.get<BoatStateData>(vehicle, { name: 'boatState' });
  if (
    boat &&
    (m.hypot(...boat.velocity) > 0.7 || m.abs(boat.yawRate) > 0.1 || boat.waitingForWater)
  )
    return false;
  const state = world.get<AircraftStateData>(vehicle, { name: 'aircraftState' });
  return (
    !state ||
    (state.grounded &&
      m.hypot(...state.velocity) <= 0.7 &&
      state.rpm < 0.12 &&
      Object.values(state.engines ?? {}).every((engine) => engine.rpm < 0.12))
  );
}

function stopWalking(world: World, actor: string): void {
  const body = { name: 'kinematicBody' },
    character = { name: 'character' };
  if (world.has(actor, body)) world.patch(actor, body, { vel: [0, 0, 0] });
  if (world.has(actor, character)) world.patch(actor, character, { vy: 0, grounded: true });
}

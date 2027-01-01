import { castByPart, inSlices } from '@bendyline/molen-ambient/client';
import type { AmbientOccupant, AmbientSolid } from '@bendyline/molen-ambient/kernel';
import { MOVING_CASTERS, readModelSignals, type ShadowSubject } from '@bendyline/molen-client';
import type { ConsoleVehicleSubject } from '@bendyline/molen-client/console';
import { WalkCollision } from '@bendyline/molen-client/navigation';
import {
  ChaseMotion,
  createSpeedometerView,
  createVehicleClusterGauges,
  createVehicleVisual,
  findHelmChartDisplay,
  findVehicleCenterDisplay,
  findVehicleCluster,
  type SpeedometerUnit,
  type SpeedometerView,
  setParkedVehicleHidden,
  TireEffects,
  type TireEffectsOptions,
  type TireEffectsSubject,
  type VehicleCameraPose,
  type VehicleClusterGauges,
  type VehicleVisual,
  vehicleCameraPose,
  vehicleObstacleContacts,
  wheelTravelSignals,
} from '@bendyline/molen-client/vehicles';
import { Aircraft } from '@bendyline/molen-kernel/aircraft';
import {
  Boat,
  type BoatEnvironment,
  BoatInput,
  BoatState,
  boatSupport,
  driveBoat,
  initialBoatState,
  installBoats,
} from '@bendyline/molen-kernel/boats';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import { Glass, GlassState } from '@bendyline/molen-kernel/glass';
import {
  actuatorsSettled,
  Coupled,
  driveVehicle,
  IDLE_VEHICLE_INPUT,
  initialVehicleState,
  installVehicles,
  Mountable,
  type MountableData,
  Mounted,
  mountEntity,
  placeVehicle,
  repairVehicle,
  rerailVehicles,
  rightVehicle,
  stepActuators,
  type TrackGuide,
  trailAt,
  unmountEntity,
  Vehicle,
  type VehicleEnvironment,
  VehicleInput,
  type VehicleInputData,
  VehicleState,
  type VehicleStateData,
  type VehicleSurface,
  vehicleBrakeApplied,
  vehicleLocalPoint,
  vehicleReversing,
  vehicleRotation,
  vehicleSurface,
} from '@bendyline/molen-kernel/vehicles';
import {
  componentHandle,
  Transform,
  type TransformData,
  World,
  weatherOf,
} from '@bendyline/molen-kernel/world';
import {
  type AircraftCollisionProbe,
  type AircraftPartDamage,
  type BoatData,
  type BoatSpec,
  type BoatStateData,
  boostSpeedMultiplier,
  type ComponentMap,
  resolveWeather,
  type VehicleData,
  type VehiclePlacement,
  type VehicleSpec,
  type WaterSettings,
} from '@bendyline/molen-schema';
import {
  isTerrainGroundDrape,
  sampleTerrainTunnel,
  taggedTerrainObjects,
} from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import { OBB } from 'three/addons/math/OBB.js';
import type { EarthBerthState, EarthMooredBoat } from './harbors';
import { Livery, markLivery, selectLivery, tintLivery } from './liveries';
import { EarthMapScreen, type EarthMovingMap } from './moving-map';
import { gradedSupport } from './pavement-edges';
import type { EarthPlates } from './plates';
import { type SailState, SailTrimmer, type SailTrimTarget, sailTrimTarget } from './sail-trim';
import { ShadowSubjects } from './shadow-subjects';
import type { StrikeOutline } from './strikes';
import { EARTH_WATER_CONDITIONS, type EarthWalkerWater, EarthWater, shownUnder } from './water';

const PLAYER = 'world-player';
type ContactCar = Parameters<typeof vehicleObstacleContacts>[1]['cars'][number];
/**
 * Ground distance (m) from the observer within which a tile's parked cars are simulation
 * entities, to approach, board and collide with; farther ones are only their tile's merged mesh.
 */
const PARKED_ENTITY_RADIUS = 300;
/**
 * Rail cars parked this near (m) a point trains run up to ({@link EarthVehicles.watchRails}) are
 * in the world too, and those this much nearer have their models, up to so many more than parked
 * cars otherwise get.
 */
const RAIL_WATCH_RADIUS = 250;
const RAIL_WATCH_NEAR = 70;
const RAIL_WATCH_MODELS = 6;
/**
 * Height (m) above or below a parked car at which that distance has shrunk to nothing: the
 * radius is a cone's, widest at the observer's own level. Measured over the ground alone, a
 * P-51 at 230 m and 290 kt made entities of every car in a 600 m swath of Seattle as it passed
 * (a hundred or more a second, each destroyed again seconds later), none of which it could
 * reach: 2% of the main thread, and its garbage. One descending to land has them beneath it
 * before it is down.
 */
const PARKED_ENTITY_HEIGHT = 100;
/**
 * Match ambient traffic's street-distance detail, with hysteresis to prevent boundary churn: the
 * default, and what `setModelReach` sets (`EarthAmbientBudget.parkedCarReach`), given back past
 * PARKED_MODEL_HOLD times it.
 */
const PARKED_MODEL_NEAR = 45;
const PARKED_MODEL_HOLD = 1.45;
/**
 * The same for cars a crowd offers (`userData.vehiclesNear`: a garage's stalls, a street's curbs).
 * An authored car is some 120 meshes, and 17 more draws in every shadow map it falls in
 * (`castInParts`): a street lined with parked cars held eight within 45 m of a walker, a thousand
 * draws more on any residential street. Within 12 m it is the car beside the walker; in a garage the
 * nearest eight stalls are nearer than that. The top levels reach a little farther
 * (`EarthAmbientBudget.curbCarReach`).
 */
const CROWD_MODEL_NEAR = 12;
const CROWD_MODEL_HOLD = 1.5;
/** Playback (see `present`): recorded vehicles within this many meters of the camera get models. */
const PRESENT_RADIUS = 1500;
/** Playback: at most this many recorded vehicle models, nearest first. */
const PRESENT_MODELS = 24;
/** Playback: milliseconds of the host clock between choosing which vehicles have models. */
const PRESENT_SELECT_MS = 200;
/** Ambient NPCs share this world; they are never parked cars to cull. */
const AmbientAgent = componentHandle('ambientAgent');
const Renderable = componentHandle('renderable');
/**
 * Traffic slower than this (m/s) has stopped, or is creeping in a queue: a walker can open its
 * door and take it over. Moving traffic is never boardable.
 */
const TRAFFIC_BOARDING_SPEED = 0.5;
/**
 * Meters a taken traffic car's footprint gives on each side when checked against other cars (see
 * `canOccupy`): it stands where a car is already drawn, and a mirror's width beside a curbside
 * car, or a queue that crept close, must not keep a walker out of it.
 */
const TAKEOVER_SLACK = 0.1;
/**
 * The driven vehicle has stopped when it has moved no more than this far (m) over this long (s)
 * of driving frames, whatever speed its state reports: a wreck caught in a tree or a wall can
 * report speed it is not moving at, and getting out reads where it has actually been.
 */
const HELD_STILL_METERS = 0.25;
const HELD_STILL_SECONDS = 0.75;
/**
 * Asked again this soon (s) after its doors and the ground around it were found blocked, a
 * stopped road vehicle is climbed out of anyway (`unmountEntity`'s `wreck`), and the driver of a
 * stopped boat with nothing to step off onto goes over the side into the water.
 */
const CLIMB_OUT_SECONDS = 6;
/**
 * The driver has pushed (throttle or reverse) this long (s) and the vehicle has held still the
 * while: it is {@link EarthVehicles.blocked} (against a wall or a kerb, in a ditch).
 */
const BLOCKED_SECONDS = 2.5;
/** How hard the driver must push (0..1 of the throttle) for it to count against {@link BLOCKED_SECONDS}. */
const BLOCKED_PUSH = 0.2;
/** How far past a boat's side (m) its driver goes into the water over the side. */
const OVERBOARD_STEP = 0.7;
/**
 * How near a boat's hull (m, across its footprint) a walker can board it: from the dock beside it,
 * off its bow or stern at a bow-in slip, or from the water. A boat's authored boarding points
 * reach farther (its `mountable.reach`).
 */
const HULL_REACH = 1.6;
/** Meters around a walker within which moored harbor boats are looked at for boarding. */
const MOORED_LOOKUP = 8;
/**
 * How far above the water (m) a boat's exit must stand: a floating dock's deck is 0.45 m up, while
 * ground a few centimeters above the surface is a mapped shallow, not a place to step off.
 */
const BOAT_EXIT_FREEBOARD = 0.25;
/**
 * A sailboat's sails are set above the first speed (m/s) and furled again below the second: it
 * goes by its auxiliary motor, so moored, or nosing in and out of a berth, it shows a bare mast.
 */
const SAIL_SET_SPEED = 2;
const SAIL_FURL_SPEED = 0.8;
/** A typical car wheel's radius (m), for how far a tire spanning an edge sinks below it. */
const TIRE_RADIUS = 0.33;
/**
 * Rings (reach in m, then the wheel's sag that far from its axle) at which a wheel's support is
 * also read: the outer about a tire's half width, the inner close enough to cross a hairline seam
 * almost level. `support` reads the inner only where the outer found an edge to rest on.
 */
const TIRE_RINGS: readonly (readonly [number, number])[] = [0.15, 0.04].map(
  (reach) => [reach, TIRE_RADIUS - Math.sqrt(TIRE_RADIUS * TIRE_RADIUS - reach * reach)] as const,
);
const TIRE_DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
/** Reused for every support probe: straight down from above the wheel. */
const SUPPORT_RAY = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
const SUPPORT_NORMAL = new THREE.Vector3();
/**
 * Least upward share of the normal of the surface drawn under a wheel for its own slope to be
 * read as the ground's (about 37 degrees); steeper, it is a face, and the elevation grid's is.
 */
const SUPPORT_PLANE = 0.8;

/** The part of an ambient agent a stopped car is judged by. */
interface TrafficCar {
  kind?: string;
  type?: string;
  color?: string;
  speed?: number;
  hidden?: boolean;
  seed?: number;
  width?: number;
}

/** How far past a car's side (m) the people in it step out to. */
const DOOR_STEP = 0.65;

/** A seed for the people who drive a car on after the ones in it walked away (a 32-bit mix). */
function otherPeople(seed: number): number {
  let h = (seed ^ 0x9e3779b9) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * A traffic car a walker took over: the agent it was (removed once the drivable car's model
 * shows) and where it stood, to return it to traffic if nobody drove it away.
 */
interface Promotion {
  agent: string;
  components: ComponentMap;
  at: readonly number[];
  shown: boolean;
  /** The people who were in it stepped out onto the pavement (see {@link EarthTrafficOccupants}). */
  alighted: boolean;
}

/**
 * The people in traffic cars (`EarthAmbient` is one). When a walker takes a stopped traffic car
 * its people leave it: they are asked for by the car's type and seed, and handed back with the
 * point beside the car each one steps out to.
 */
export interface EarthTrafficOccupants {
  /** Who is in a traffic car of `type` whose agent has `seed`. */
  occupantsOf(car: { type: string; seed: number }): readonly AmbientOccupant[];
  /** Put them on their feet near `at`, as walkers; the ids of those who found somewhere to walk. */
  alight(
    people: readonly { occupant: AmbientOccupant; at: readonly [number, number, number] }[],
  ): readonly string[];
}

/**
 * Boats lying still that a walker can board (`EarthHarbors` is one): at harbor berths, or hove to
 * on open water for a swimmer. A boarded one becomes a drivable boat of its type and paint where
 * it lies, and its berth is told what became of it.
 */
export interface EarthMooringSource {
  /** Boats lying still with any part of their hull within `radius` meters of X/Z, nearest first. */
  mooredNear(x: number, z: number, radius: number): readonly EarthMooredBoat[];
  /** What lies at berth `key` now. */
  setBerth(key: string, state: EarthBerthState): void;
}

/** How a sailboat's sails are drawing and the wind they trim to (see {@link EarthVehicles.sailStatus}). */
export interface EarthSailStatus {
  state: SailState;
  /**
   * Apparent wind angle off the bow, radians: 0 head to wind, ±π dead downwind, positive over the
   * port side. Undefined while furled.
   */
  apparentWindAngle?: number;
  /** Apparent wind speed, m/s. Undefined while furled. */
  apparentWindSpeed?: number;
  /** The true wind: the compass bearing it blows from (radians, 0 north) and its speed, m/s. */
  windFrom: number;
  windSpeed: number;
}

/** A boat model's trimmable sail: its rig node, the luff it turns about, and its camber groups. */
interface SailRigPart {
  node: THREE.Object3D;
  /** Unit luff, from the node's origin (the pivot) to the sail's head, in the node's frame. */
  axis: THREE.Vector3;
  base: THREE.Quaternion;
  /** Groups between the node and its cloth, scaled along x to set the belly. */
  camber: THREE.Object3D[];
}

/** A sailboat model's rig (`sail-main` and `sail-jib` nodes) and its trim. */
interface SailRig {
  main?: SailRigPart;
  jib?: SailRigPart;
  trimmer: SailTrimmer;
  time: number;
  target?: SailTrimTarget;
}

const SAIL_TURN = new THREE.Quaternion();

/**
 * A model's sail rig node as trimmable: its luff from the pivot to the highest point of its cloth,
 * and a camber group put between the node and each cloth mesh.
 */
function sailRigPart(node: THREE.Object3D): SailRigPart {
  const cloth: THREE.Mesh[] = [];
  node.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.some((material) => /sail-cloth/.test(material.name))) cloth.push(mesh);
  });
  node.updateWorldMatrix(true, true);
  const inverse = node.matrixWorld.clone().invert();
  const head = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  let top = -Infinity;
  for (const mesh of cloth) {
    const toNode = inverse.clone().multiply(mesh.matrixWorld);
    const position = mesh.geometry.getAttribute('position');
    if (position === undefined) continue;
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(toNode);
      if (point.y > top) {
        top = point.y;
        head.copy(point);
      }
    }
  }
  const camber = cloth.map((mesh) => {
    const wrap = new THREE.Group();
    wrap.name = `${mesh.name}:camber`;
    (mesh.parent ?? node).add(wrap);
    wrap.add(mesh);
    return wrap;
  });
  return {
    node,
    axis: head.lengthSq() > 1e-6 ? head.normalize() : new THREE.Vector3(0, 1, 0),
    base: node.quaternion.clone(),
    camber,
  };
}

/** The nodes of a rail car's model that turn to the track under it (`EarthVehicles.swivelTrucks`). */
const TRUCKS: readonly string[] = ['truck-front', 'truck-rear'];

/**
 * Have a vehicle on land cast its shadow part by part, not mesh by mesh: a car is some 120 meshes
 * and a rail car 25 to 30, and a shadow map drew every one. A part is what moves or can break off by
 * itself: the body, each wheel, door and lid, a train's trucks. The wipers rest with the body: their
 * shadow is lost in the scuttle's. A boat keeps its own: its sails take their shape as they fill.
 * Undefined where there is nothing to wait for.
 */
function castInParts(
  visual: VehicleVisual,
  vehicle: VehicleData | BoatData,
): Promise<void> | undefined {
  // Only a hull has a draft.
  if ('draft' in vehicle.spec) return undefined;
  const { spec, visual: model } = vehicle as VehicleData;
  const parts = new Set([
    ...TRUCKS,
    ...model.wheelNodes,
    ...(model.animation?.bindings ?? [])
      .filter(({ source }) => source !== 'wipers')
      .map(({ node }) => node),
    ...(spec.collisionParts ?? []).flatMap(({ nodes }) => nodes),
  ]);
  return inSlices(
    castByPart(visual.object, {
      moves: (node) =>
        parts.has((node.userData.name as string | undefined) ?? node.name) ||
        node.name.startsWith('section:'),
      ...(model.paintMaterial !== undefined ? { paint: model.paintMaterial } : {}),
    }),
  );
}

/** The entity id a moored boat's drivable stand-in takes: offered by `nearest` before it exists. */
function mooredBoatId(key: string): string {
  return `earth-moored-${key}`;
}

const NO_WIND = [0, 0, 0] as const;
/** Meters between surface lookups for a moving car, and how long one stays fresh. */
const SURFACE_CELL = 2;
const SURFACE_FRESH_MS = 1500;

export interface EarthVehiclesOptions {
  /**
   * The ground at a world position, by the surface names of `VEHICLE_SURFACES` in
   * `@bendyline/molen-kernel/vehicles` (`asphalt`, `gravel`, `dirt`, `lawn`, `grass`, `field`,
   * `leaves`, `sand`, `snow`…). A moving car grips, drags and shakes by it, and rough ground holds
   * its speed down. Undefined, or an unknown name, is pavement, and so is anywhere inside a
   * tunnel's bore, whatever lies over it. `EarthGroundSurface.at(x, z)` supplies one.
   */
  surfaceAt?: (x: number, z: number) => string | undefined;
  /**
   * An ECS world to share with aircraft, ambient life and actors. The host that passes it steps
   * it once per frame (see {@link EarthVehicles.step}); without one a private world is created and
   * stepped inside {@link EarthVehicles.update}.
   */
  world?: World;
  /**
   * Streamed scene. Groups under it tagged `'parked-vehicles'` (`tagTerrainObject`) carry
   * parked-car placements: `userData.vehicles`, or for a crowd too large to keep as entities,
   * `userData.vehiclesNear(position)`.
   */
  root: THREE.Object3D;
  /**
   * Ground height at world X/Z, or undefined while unloaded: the elevation the map has. Over a
   * tunnel that is the hill above the bore; a body inside one of the bores drawn under `root`
   * stands on its floor instead (`sampleTerrainTunnel`).
   */
  sampleHeight: (x: number, z: number) => number | undefined;
  /** Swells/current and optional host water coverage with measured depth. */
  water?: WaterSettings;
  waterAt?: BoatEnvironment['waterAt'];
  /**
   * Moored boats a walker can board, read when needed (the harbors may come later than the
   * vehicles): {@link EarthVehicles.nearest} offers one in reach like a parked car, and
   * {@link EarthVehicles.enter} puts a drivable boat of its type and paint at its berth and boards
   * it. That boat stays where it is left, retained until {@link EarthVehicles.remove}d, when its
   * berth has its boat back.
   */
  moorings?: () => EarthMooringSource | undefined;
  /**
   * The wind a sailboat's sails trim to: air velocity [x, y, z] m/s (world X east, Z south), read
   * every frame; undefined (or no callback) is a calm. A model with `sail-main` / `sail-jib` rig
   * nodes swings its boom and jib to leeward and fills or luffs its sails by the apparent wind
   * (see `sail-trim.ts`). The Earth view passes its weather's wind, else the prevailing breeze.
   */
  wind?: () => readonly number[] | undefined;
  /**
   * The people in traffic cars, read when needed (ambient life may come later than the vehicles).
   * When a walker takes a stopped traffic car they step out, in the frame the car's model takes
   * the traffic car's place. Without it a taken car's people vanish with it.
   */
  occupants?: () => EarthTrafficOccupants | undefined;
  /**
   * Number plates for the cars given full models (`createEarthPlates`): each takes its region's
   * plate, a car taken from traffic keeping the one it had there. Without it holders stay blank.
   */
  plates?: EarthPlates;
  /** Load a vehicle model by entity type id, e.g. from the entities content pack. */
  loadModel: (kind: string, signal?: AbortSignal) => Promise<THREE.Object3D>;
  /** Entity types: the vehicle components a parked car becomes when it is driven. */
  types: TypeLibrary;
  /**
   * Extra solid things vehicles and exiting drivers must not overlap (e.g. parked aircraft).
   * Return true when `box` intersects one; `except` is the entity being tested against itself.
   */
  obstacles?: (box: OBB, except?: string) => boolean;
  /**
   * Track network for rail vehicles (types whose spec has `rail`): they and their coupled cars
   * follow it. Without one a rail vehicle drives straight with locked steering.
   */
  track?: TrackGuide;
  /**
   * The streamed roads, for a moving map on the mounted road vehicle's centre screen (wire
   * `map.observer` into the human-features layer), and on a boat's chart plotter, drawn as a
   * chart with the boat's speed over ground on a dial in knots. It takes the place of the still
   * map printed on the screen while the vehicle is boarded, and is painted in the cockpit (helm)
   * view only. Cars with a radio or no centre screen show none. Without one the printed map stays.
   */
  map?: EarthMovingMap;
  /**
   * Units the mounted car's instrument cluster reads speed in (default `'km/h'`): the cluster's
   * speedometer, numbered and live, with a working tachometer beside it (`findVehicleCluster`).
   */
  speedUnit?: 'km/h' | 'mph';
  /**
   * How the cars a player drives handle (`VehicleInputData.controlMode`): `sport` (the default)
   * lets the tires slide, `assisted` keeps the car in line, `direct` has no driver aids at all.
   * An input that names its own mode keeps it; so do cycles, boats and trains, which have none.
   */
  handling?: VehicleHandling;
  /**
   * The rubber, tracks, smoke and dust cars leave (`TireEffects`): how much of each is kept, or
   * false for none. Default: all of it.
   */
  tireEffects?: false | TireEffectsOptions;
}

/** How a player's car handles: see {@link EarthVehiclesOptions.handling}. */
export type VehicleHandling = NonNullable<VehicleInputData['controlMode']>;

/** The order the handling key steps through, and what a player is told about each. */
const HANDLING_LABELS: Readonly<Record<VehicleHandling, string>> = {
  sport: 'Sport handling · the tires can be made to slide',
  assisted: 'Assisted handling · the car keeps its line',
  direct: 'Direct handling · no driver aids',
};

/** What to tell a player whose car now handles this way (`EarthVehicles.switchHandling`). */
export function vehicleHandlingLabel(handling: VehicleHandling): string {
  return HANDLING_LABELS[handling];
}

/**
 * Drivable parked cars for an Earth view. The ECS world (on the main thread, from the SES-free
 * `@bendyline/molen-kernel/world`) is the source of truth; terrain tiles only draw dormant cars as
 * instances. Driven cars keep their small simulation state after tile eviction; their models
 * unload outside the near set. The mounted car and explicitly host-owned cars stay resident.
 */
/** How a host adds a car with {@link EarthVehicles.spawn} or {@link EarthVehicles.spawnNear}. */
/** The wait before a model that failed to load is tried again: doubled each time, up to the most. */
const MODEL_RETRY_MS = 1000;
const MODEL_RETRY_MAX_MS = 30_000;

/** Said while a vehicle is held for its model (`EarthVehicles.unshown`). */
function loadingMessage(vehicle: VehicleData | BoatData): string {
  return `${vehicle.spec.label} is loading…`;
}

export interface EarthSpawnOptions {
  /** Entity id (default `earth-car-<n>`); must be unique in the world. */
  id?: string;
  /**
   * Keep the car through `release` and forced exits, until {@link EarthVehicles.remove}: a car the
   * host owns rather than one `setMode` added for a drive.
   */
  retain?: boolean;
  /** Paint for the type's `paintMaterial` (CSS color); without it the authored paint stays. */
  color?: string;
  livery?: string;
  /** A host's artwork by role (the type's livery `roles`), over the livery it wears. */
  markings?: readonly import('@bendyline/molen-schema').LiveryRoleMarking[];
  /**
   * @internal The traffic car this one takes over, which is no obstacle to it. The car stands
   * where that one is drawn, so only other cars can refuse it, not the scene.
   */
  replaces?: string;
  /**
   * The position is on the rails (a train's car placed from the track network): skip the
   * open-ground check, which platforms, catenary and the cars it is coupled to would fail.
   */
  onTrack?: boolean;
}

export class EarthVehicles {
  /** The ECS world: the host's shared one, or a private world this instance steps itself. */
  readonly world: World;
  readonly object: THREE.Group = new THREE.Group();
  readonly environment: VehicleEnvironment;
  readonly boatEnvironment: BoatEnvironment;
  private readonly water: EarthWater;
  view: 'cockpit' | 'chase' = 'cockpit';
  /** How the player's car handles, for a host to change at any time ({@link EarthVehiclesOptions.handling}). */
  handling: VehicleHandling = 'sport';
  /** What tires leave on the ground and in the air; undefined when the host wants none. */
  readonly tireEffects: TireEffects | undefined;
  private readonly chaseMotion = new ChaseMotion();
  /** The car {@link chaseMotion} follows, and the tick it and the tires were last drawn at. */
  private chased: string | undefined;
  private drivenTick = -1;
  lookYaw: number = 0;
  lookPitch: number = 0;
  /**
   * The sun shadow map's texel size (`Renderer.shadowTexelSize`), for the host to set each frame
   * before {@link update}. Seen from its own seat (the cockpit view), the mounted vehicle stops
   * casting into a map too coarse for its cabin (`VehicleVisual.updateShadows`): its roof and
   * pillars made the dashboard flicker in the sun while driving. Leave it `undefined` while the
   * vehicle casts from a map of its own ({@link shadowSubject}).
   */
  shadowTexel: number | undefined = undefined;
  private readonly shadowSubjects = new ShadowSubjects<VehicleVisual>();
  /** The driven vehicle's speedometer for a host canvas, kept while the vehicle and units stay. */
  private speedometer:
    | { visual: VehicleVisual; unit: SpeedometerUnit; views: SpeedometerView[] }
    | undefined;
  /** The moving map on the mounted vehicle's centre screen, with a map to draw from. */
  private readonly mapScreen: EarthMapScreen | undefined;
  /** Units of the mounted car's cluster speedometer. */
  private readonly clusterUnit: 'km/h' | 'mph';
  /** The live gauges on the mounted car's cluster, fitted once per model (none: it has none). */
  private cluster: { model: THREE.Object3D; gauges?: VehicleClusterGauges } | undefined;
  /** A short explanation when entering or leaving a vehicle did not work. */
  message: string = '';
  private accumulator = 0;
  /** Seconds of `update` frames, the clock {@link motion} and {@link blockedAt} keep. */
  private clock = 0;
  /**
   * Where the mounted vehicle has been over the last {@link HELD_STILL_SECONDS} (and the sample
   * just before), recorded each `update`, and for which vehicle.
   */
  private motion: { vehicle: string | undefined; samples: { at: number; pos: number[] }[] } = {
    vehicle: undefined,
    samples: [],
  };
  /** When getting out last found no way out of a stopped vehicle (the {@link clock}). */
  private blockedAt = -Infinity;
  /** Seconds the driver has pushed while the mounted road vehicle held still (see {@link blocked}). */
  private pushedStill = 0;
  private active = new Map<string, VehicleVisual>();
  private loading = new Map<string, AbortController>();
  /** Meters within which parked cars take their full model, lots and crowds (`setModelReach`). */
  private parkedReach = PARKED_MODEL_NEAR;
  private crowdReach = CROWD_MODEL_NEAR;
  /**
   * Models a playback built ahead of the moment their vehicle appears (`preloadPresent`), by
   * entity id: `visual` once built (kept out of the scene until `present` takes it).
   */
  private preloaded = new Map<string, { kind: string; visual?: VehicleVisual; done: boolean }>();
  private retained = new Set<string>();
  /**
   * Moored boats and traffic cars someone took whose model has yet to show: the berth or the
   * traffic still draws them where they stand. They are held there (see {@link update}): driven
   * off, the driver would ride an invisible double away from the one still drawn.
   */
  private readonly unshown = new Set<string>();
  /** Models that failed to load, by entity id: when to try again, and what was said about it. */
  private readonly retries = new Map<string, { at: number; wait: number; said: string }>();
  private nearby = new Set<string>();
  private disposed = false;
  /** Drawing a recording (see `present`): nothing is spawned, synced or simulated here. */
  private presenting = false;
  private presentedAt = Number.NEGATIVE_INFINITY;
  // Cars move fast and only ever meet geometry near road level: a wider neighborhood rebuilt every
  // 12 m, a vertical band around the car, and 5 Hz rescans keep the tree cheap at speed. Shrubs,
  // hedges and saplings are driven through (`ignoreSoft`): a kerbside bush wrecked a car. A tree
  // is only its trunk (`ignoreBranches`): a branch over the kerb stopped a car dead in the road.
  // The land cover and paving draped over the terrain are told apart (`drapes`): only their edges
  // are graded toward (`support`), not the top of a hydrant or a bench standing on them.
  private readonly collision = new WalkCollision({
    ignoreVehicles: true,
    ignoreSoft: true,
    ignoreBranches: true,
    radius: 32,
    rebuildDistance: 12,
    verticalRadius: 24,
    rescanIntervalMs: 200,
    drapes: isTerrainGroundDrape,
  });
  private lastSync = -Infinity;
  /**
   * Where the host last said the observer was, for the syncs made here between its own (after a
   * model has loaded, on boarding). Made without one, such a sync took every parked car on show
   * for near: each became an entity, half a millisecond apiece, and the host's next sync
   * destroyed all but the near ones again. In flight that was a frame of 100 ms or more each
   * time a vehicle's model arrived.
   */
  private observer: [number, number, number] | undefined;
  private lastSettle = -Infinity;
  private sequence = 0;
  private readonly spawned = new Set<string>();
  /** Spawned cars a host owns: they survive `release` and forced exits until removed. */
  private readonly owned = new Set<string>();
  /** Doors {@link openDoor} opened, by car: shut on boarding or once nobody is within reach. */
  private readonly openedDoors = new Map<string, string>();
  /** Drivable cars that stand in for traffic cars, by car id (see {@link promote}). */
  private readonly promotions = new Map<string, Promotion>();
  /** Entity library lookups for traffic types: their vehicle and mounts, or null when undrivable. */
  private readonly trafficTypes = new Map<
    string,
    { vehicle: VehicleData; mount: MountableData } | null
  >();
  private readonly ownsWorld: boolean;
  /** Adjust the driver's input before it reaches the vehicle (see {@link addInputFilter}). */
  private readonly inputFilters: ((id: string, input: VehicleInputData) => VehicleInputData)[] = [];
  /** Ground kept free of parked cars ({@link setCleared}), and each group's cars on it. */
  private cleared: readonly {
    points: readonly (readonly [number, number])[];
    width: number;
  }[] = [];
  private clearedIds = new WeakMap<THREE.Object3D, ReadonlySet<string>>();
  /** Rail vehicles standing in the shown yards at the last sync (terrain placements). */
  private railParked: VehiclePlacement[] = [];
  /** Where trains run up to: rail cars parked near these are kept ready (see {@link watchRails}). */
  private railWatch: readonly { x: number; z: number }[] = [];
  /** Parked rail cars a train took ({@link claim}) that the terrain still draws, by id. */
  private readonly claimed = new Set<string>();
  /** Each boat model's sails (its `sail-cloth` meshes), found once per model. */
  private readonly sails = new WeakMap<VehicleVisual, THREE.Object3D[]>();
  /** Each sailboat model's rig and trim, or null for a model without one. */
  private readonly rigs = new WeakMap<VehicleVisual, SailRig | null>();
  /** Each rail car model's truck (bogie) nodes, found once per model. */
  private readonly trucks = new WeakMap<
    VehicleVisual,
    { front: THREE.Object3D | undefined; rear: THREE.Object3D | undefined }
  >();

  /** The streamed scene the vehicles drive in (`EarthVehiclesOptions.root`). */
  readonly root: THREE.Object3D;
  private readonly sampleHeight: (x: number, z: number) => number | undefined;
  private readonly loadModel: (kind: string, signal?: AbortSignal) => Promise<THREE.Object3D>;
  private readonly types: TypeLibrary;
  private readonly obstacles: ((box: OBB, except?: string) => boolean) | undefined;
  private readonly moorings: (() => EarthMooringSource | undefined) | undefined;
  private readonly windAt: (() => readonly number[] | undefined) | undefined;
  private readonly surfaceAt: EarthVehiclesOptions['surfaceAt'];
  private readonly occupants: (() => EarthTrafficOccupants | undefined) | undefined;
  private readonly plates: EarthPlates | undefined;
  /** Moored boats {@link nearest} has offered, by the id their stand-in would take. */
  private readonly offered = new Map<string, EarthMooredBoat>();
  /** Boat types moored boats are, by entity type: their hull and seats, or null when undrivable. */
  private readonly mooredTypes = new Map<string, { boat: BoatData; mount: MountableData } | null>();
  /** Drivable boats standing in for moored ones: their berth's key, by entity id. */
  private readonly berths = new Map<string, string>();

  constructor(options: EarthVehiclesOptions) {
    this.ownsWorld = options.world === undefined;
    // A main-thread render-side world: the dev freeze and finiteness walk on every write cost
    // more than the whole traffic simulation at city scale.
    this.world =
      options.world ??
      new World({
        tickRate: 60,
        seed: 'earth-vehicles',
        devFreeze: false,
        retainEvents: false,
      });
    this.root = options.root;
    this.sampleHeight = options.sampleHeight;
    this.loadModel = options.loadModel;
    this.types = options.types;
    this.obstacles = options.obstacles;
    this.moorings = options.moorings;
    this.windAt = options.wind;
    this.surfaceAt = options.surfaceAt;
    this.occupants = options.occupants;
    this.plates = options.plates;
    // A destination's distance in the road units the cluster reads (a boat's plotter: nautical).
    this.mapScreen =
      options.map === undefined
        ? undefined
        : new EarthMapScreen(options.map, {
            distanceUnit: options.speedUnit === 'mph' ? 'mi' : 'km',
          });
    this.clusterUnit = options.speedUnit ?? 'km/h';
    if (options.handling !== undefined) this.handling = options.handling;
    this.tireEffects =
      options.tireEffects === false ? undefined : new TireEffects(options.tireEffects);
    const root = this.root;
    this.object.name = 'earth:vehicles';
    this.object.userData[MOVING_CASTERS] = true;
    root.add(this.object);
    if (this.tireEffects) root.add(this.tireEffects.group);
    if (!this.world.exists(PLAYER))
      this.world.spawnRaw({ transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } }, PLAYER);
    this.environment = {
      groundHeight: (x, z, y) => this.support(x, z, y),
      contacts: (probes, id) =>
        vehicleObstacleContacts(probes, {
          origin: this.collision.origin,
          octree: this.collision.octree,
          cars: this.contactCars(probes, id),
          aircraft: [...this.world.query(Transform, Aircraft)]
            .filter(([other]) => other !== id)
            .map(([, transform, aircraft]) =>
              vehicleLocalPoint(transform, aircraft.spec.centerOfMass),
            ),
        }),
      canOccupy: (position, yaw, spec, id, pitch, roll) =>
        this.canOccupy(position, yaw, spec, id, id, false, pitch, roll),
      canExit: (position, _actor, vehicle) => this.canExit(position, vehicle),
      ...(options.track !== undefined ? { track: options.track } : {}),
      ...(options.surfaceAt !== undefined
        ? {
            surface: (x: number, z: number, y?: number) => this.surfaceUnder(x, z, y)?.surface,
          }
        : {}),
    };
    this.water = new EarthWater(root, this.sampleHeight);
    this.water.sync();
    this.boatEnvironment = {
      waterAt: options.waterAt ?? ((x, z) => this.water.sample(x, z)),
      conditions: options.water ?? EARTH_WATER_CONDITIONS,
      canOccupy: (position, yaw, spec, id) => this.canOccupy(position, yaw, spec, id),
    };
    installVehicles(this.world, this.environment);
    installBoats(this.world, this.boatEnvironment);
  }
  /**
   * The surface under a moving car, asked of the host once per two-meter cell: a map lookup
   * walks the tile's roads and land cover, far too much for every physics step. A car inside a
   * tunnel's bore is on its road, not on the field over the hill above it.
   */
  private readonly surfaceCells = new Map<
    string,
    { surface: VehicleSurface | undefined; kind: string | undefined; at: number }
  >();
  private surfaceUnder(
    x: number,
    z: number,
    y: number | undefined,
  ): { surface: VehicleSurface | undefined; kind: string | undefined } | undefined {
    if (this.surfaceAt === undefined) return undefined;
    if (y !== undefined && sampleTerrainTunnel(this.root, x, y, z) !== undefined) return undefined;
    const key = `${Math.floor(x / SURFACE_CELL)},${Math.floor(z / SURFACE_CELL)}`;
    const now = performance.now();
    const known = this.surfaceCells.get(key);
    if (known !== undefined && now - known.at < SURFACE_FRESH_MS) return known;
    if (this.surfaceCells.size > 256) this.surfaceCells.clear();
    const kind = this.surfaceAt(x, z);
    const cell = { surface: vehicleSurface(kind), kind, at: now };
    this.surfaceCells.set(key, cell);
    return cell;
  }
  /**
   * The mounted car's driveline for a HUD: gear (-1 reverse) out of `gears` forward gears (1
   * for a continuously variable or single-speed transmission), engine rev/min, how hard
   * traction or stability control is working (0–1) and the grip of the surface under it
   * relative to dry pavement. Undefined when not driving, or for a vehicle without a powertrain.
   */
  get driveline():
    | {
        gear: number;
        gears: number;
        rpm: number;
        assist: number;
        surfaceGrip: number;
        skid: number;
      }
    | undefined {
    const state = this.mountedId ? this.world.get(this.mountedId, VehicleState) : undefined;
    const powertrain = this.mountedId
      ? this.world.get(this.mountedId, Vehicle)?.spec.powertrain
      : undefined;
    if (state?.gear === undefined || state.rpm === undefined || !powertrain) return undefined;
    return {
      gear: state.gear,
      gears: powertrain.continuous ? 1 : powertrain.gears.length,
      rpm: state.rpm,
      assist: state.assist ?? 0,
      surfaceGrip: state.surfaceGrip ?? 1,
      skid: state.skid ?? 0,
    };
  }
  /**
   * Lying snow under the mounted vehicle, for a HUD: its depth there in meters (less on a
   * ploughed road) and whether it is holding the vehicle against its own drive. Undefined on
   * bare ground and when not driving.
   */
  /**
   * The driver of the mounted road vehicle has pushed (throttle or reverse) for a few seconds and
   * it has not moved (against a wall or a kerb, in a ditch, on its side): a host may offer the
   * recover key, which puts it back on the road (`EarthView.recover`). False on a boat or a train.
   */
  get blocked(): boolean {
    return this.pushedStill >= BLOCKED_SECONDS;
  }
  get snow(): { depth: number; stuck: boolean } | undefined {
    const state = this.mountedId ? this.world.get(this.mountedId, VehicleState) : undefined;
    return state?.snowDepth === undefined
      ? undefined
      : { depth: state.snowDepth, stuck: state.stuck === true };
  }
  get mountedId(): string | undefined {
    return this.world.get(PLAYER, Mounted)?.vehicle;
  }
  /**
   * The driven vehicle or boat for the vehicle console (`@bendyline/molen-client/console`): its
   * loaded model and data, and whether it shows its speedometer, read in `speedUnit` (a boat's in
   * knots). Undefined on foot and while the model loads.
   */
  consoleSubject(
    options: { gauges?: boolean; speedUnit?: SpeedometerUnit } = {},
  ): ConsoleVehicleSubject | undefined {
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.active.get(id);
    const data = id === undefined ? undefined : this.data(id);
    if (id === undefined || visual === undefined || data === undefined) return undefined;
    const boat = this.isBoat(id);
    return {
      kind: 'vehicle',
      visual,
      data,
      boat,
      type: data.kind,
      ...(options.gauges !== undefined ? { gauges: options.gauges } : {}),
      ...(boat
        ? { speedUnit: 'kt' as const }
        : options.speedUnit !== undefined
          ? { speedUnit: options.speedUnit }
          : {}),
    };
  }
  /**
   * The driven vehicle's speedometer (`createSpeedometerView`, read in `unit`, a boat's in knots)
   * for `createAircraftInstrumentDisplay`: the same array while the vehicle and units stay, so a
   * display builds it once. Undefined on foot and while the model loads.
   */
  mountedInstruments(unit: SpeedometerUnit): SpeedometerView[] | undefined {
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.active.get(id);
    if (id === undefined || visual === undefined) return undefined;
    const shown: SpeedometerUnit = this.isBoat(id) ? 'kt' : unit;
    const kept = this.speedometer;
    if (kept?.visual === visual && kept.unit === shown) return kept.views;
    for (const view of kept?.views ?? []) view.dispose();
    const views = [
      createSpeedometerView({
        maxSpeed: this.data(id)?.spec.maxSpeed ?? 40,
        unit: shown,
        speed: () => visual.signals.speed,
      }),
    ];
    this.speedometer = { visual, unit: shown, views };
    return views;
  }
  /**
   * The mounted vehicle's model, for `Renderer.setShadowSubject` each frame: a sun shadow map of
   * its own, which travels with it. In the main map, fixed to the ground, a car at speed lands
   * on different texels every frame and its shadow on the road changed shape as it drove.
   * `undefined` on foot, and while the vehicle's model is loading.
   */
  get shadowSubject(): ShadowSubject | undefined {
    const id = this.mountedId;
    return id === undefined ? undefined : this.subjectOf(id);
  }
  /**
   * Vehicle `id`'s model as a shadow subject (see {@link shadowSubject}), with `riders`: bodies
   * drawn elsewhere that sit on it, such as the figure riding a bicycle, measured with it and cast
   * into its map too. `undefined` while it has no model. A playback gives the vehicle the player
   * rides its map this way, as the live view gives the driven one.
   */
  subjectOf(id: string, riders?: readonly THREE.Object3D[]): ShadowSubject | undefined {
    const visual = this.active.get(id);
    return visual === undefined
      ? undefined
      : this.shadowSubjects.get(visual, visual.object, riders);
  }
  /** Drive a local water surface from the mounted boat's simulation pose. */
  disturbWater(wakes: { disturb(x: number, z: number, strength: number): void }): void {
    const id = this.mountedId;
    if (!id || !this.isBoat(id)) return;
    const speed = Math.abs(this.speed);
    const p = this.position,
      heading = this.heading;
    if (speed > 0.25 && p && heading !== undefined) {
      wakes.disturb(
        p[0] - Math.sin(heading) * 2,
        p[2] + Math.cos(heading) * 2,
        Math.min(1, speed / 5),
      );
    }
  }
  get speed(): number {
    return this.mountedId ? (this.state(this.mountedId)?.speed ?? 0) : 0;
  }
  get waiting(): boolean {
    const state = this.mountedId ? this.state(this.mountedId) : undefined;
    return Boolean(
      state &&
        (this.isBoat(this.mountedId as string) ? state.waitingForWater : state.waitingForTerrain),
    );
  }

  private data(id: string): VehicleData | BoatData | undefined {
    return this.world.get(id, Vehicle) ?? this.world.get(id, Boat);
  }
  private state(id: string): BoatStateData | VehicleStateData | undefined {
    return this.world.get(id, VehicleState) ?? this.world.get(id, BoatState);
  }
  /** Whether `id` is a boat: an entity, or a moored boat {@link nearest} offered. */
  /**
   * Water as someone on foot finds it here: with the made-up bed of map water and the streams a
   * boat never sails (see `EarthWater.sampleWalker`), from the same water list the boats keep.
   */
  walkerWaterAt(x: number, z: number): EarthWalkerWater | null | undefined {
    return this.water.sampleWalker(x, z);
  }

  isBoat(id: string): boolean {
    return this.world.has(id, Boat) || this.mooredParts(id) !== undefined;
  }
  boatStatus(id: string): BoatStateData | undefined {
    return this.world.get(id, BoatState);
  }
  private *bodies() {
    for (const [id, t] of [
      ...this.world.query(Transform, Vehicle),
      ...this.world.query(Transform, Boat),
    ]) {
      const data = this.data(id),
        state = this.state(id);
      if (data && state) yield [id, t, data, state] as const;
    }
  }
  /**
   * The bodies {@link bodies} yields whose center lies within `reach` plus their own longer side
   * of the X/Z box `minX..maxX`, `minZ..maxZ`. A car's collision queries run several times a
   * substep, and by a town's garages every one read all of its 2,000 parked cars in full: a body
   * out of reach here costs its transform and data, not a query row and its state.
   */
  private *bodiesNear(minX: number, minZ: number, maxX: number, maxZ: number, reach = 0) {
    for (const ids of [
      this.world.query(Transform, Vehicle).ids(),
      this.world.query(Transform, Boat).ids(),
    ]) {
      for (const id of ids) {
        const t = this.world.get(id, Transform);
        const data = this.data(id);
        if (t === undefined || data === undefined) continue;
        const pad = reach + Math.max(data.spec.length, data.spec.width);
        if (
          t.pos[0] < minX - pad ||
          t.pos[0] > maxX + pad ||
          t.pos[2] < minZ - pad ||
          t.pos[2] > maxZ + pad
        )
          continue;
        const state = this.state(id);
        if (state) yield [id, t, data, state] as const;
      }
    }
  }
  /** Bodies a contact query's probes may touch: the cars the contact test itself keeps. */
  private contactCars(probes: readonly AircraftCollisionProbe[], id: string) {
    let minX = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxZ = -Infinity;
    for (const probe of probes) {
      const radius = probe.radius + (probe.disc?.halfThickness ?? 0);
      minX = Math.min(minX, probe.center[0] - radius);
      maxX = Math.max(maxX, probe.center[0] + radius);
      minZ = Math.min(minZ, probe.center[2] - radius);
      maxZ = Math.max(maxZ, probe.center[2] + radius);
    }
    const cars: ContactCar[] = [];
    if (probes.length === 0) return cars;
    for (const [other, transform, vehicle] of this.bodiesNear(minX, minZ, maxX, maxZ))
      if (other !== id) cars.push({ transform, spec: vehicle.spec });
    return cars;
  }
  /**
   * Meters from the observer within which parked cars take their full model, from the next
   * {@link sync} on: `parked` for cars in lots and yards (default 45, as traffic), `crowd` for the
   * cars a crowd offers (a street's curbs, a garage's stalls; default 12). Each gives the model
   * back a little farther out. At most eight parked cars are drawn in full, nearest first.
   */
  setModelReach(reach: { parked?: number; crowd?: number }): void {
    for (const value of [reach.parked, reach.crowd])
      if (value !== undefined && (!Number.isFinite(value) || value < 0))
        throw new RangeError('Parked car model reach must be finite and nonnegative');
    if (reach.parked !== undefined) this.parkedReach = reach.parked;
    if (reach.crowd !== undefined) this.crowdReach = reach.crowd;
  }
  /**
   * Strips of ground no parked car stands on, from the next {@link sync} on: a street closed for a
   * race has its curbs empty too. Each is a line of world [x, z] and a width. Cars somebody has
   * driven stay, and the rest are back in their places once the strips are gone.
   */
  setCleared(
    strips: readonly { points: readonly (readonly [number, number])[]; width: number }[],
  ): void {
    this.cleared = strips.filter(({ points, width }) => points.length > 0 && width > 0);
    this.clearedIds = new WeakMap();
    this.lastSync = Number.NEGATIVE_INFINITY;
  }
  /** The parked cars of a surface group that stand on cleared ground: worked out once a group. */
  private clearedOf(group: THREE.Object3D): ReadonlySet<string> | undefined {
    if (this.cleared.length === 0) return undefined;
    const known = this.clearedIds.get(group);
    if (known !== undefined) return known;
    const ids = new Set<string>();
    for (const key of ['vehicles', 'curbVehicles'])
      for (const { id, position, spec } of (group.userData[key] ?? []) as VehiclePlacement[])
        if (spec.rail === undefined && this.isCleared(position[0], position[2])) ids.add(id);
    this.clearedIds.set(group, ids);
    return ids;
  }
  private isCleared(x: number, z: number): boolean {
    return this.cleared.some(({ points, width }) =>
      points.some((a, i) => {
        const b = points[i + 1] ?? a;
        const dx = b[0] - a[0],
          dz = b[1] - a[1];
        const length = dx * dx + dz * dz;
        const t = length > 0 ? ((x - a[0]) * dx + (z - a[1]) * dz) / length : 0;
        const at = Math.max(0, Math.min(1, t));
        return Math.hypot(a[0] + dx * at - x, a[1] + dz * at - z) <= width / 2;
      }),
    );
  }
  sync(now: number, observer?: [number, number, number]): void {
    if (this.disposed) return;
    if (now - this.lastSync < 200) return;
    this.lastSync = now;
    if (observer !== undefined) this.observer = [observer[0], observer[1], observer[2]];
    this.water.sync();
    const resident = new Map<string, VehiclePlacement>();
    // The resident cars a crowd offered (`vehiclesNear`), which take models from nearer unless a
    // player has used them.
    const crowded = new Set<string>();
    // A map: a tagged group can sit under another (a garage under its tile), and a batch seen
    // twice would hide its cars. With each, its cars that stand on cleared ground.
    const batches = new Map<THREE.Mesh, ReadonlySet<string> | undefined>();
    // The surface groups the terrain tagged as holding parked cars, shown under this root, and
    // their visible batches: walking the whole visible scene for them, five times a second, was
    // up to 28 ms of a frame over a town at High detail. A tagged group with a crowd too large to
    // keep as entities (a garage's stalls) offers only the cars near the observer or the mounted
    // vehicle, through `userData.vehiclesNear`.
    const mounted = this.mountedId;
    const subject = observer ?? (mounted ? this.world.get(mounted, Transform)?.pos : undefined);
    for (const group of taggedTerrainObjects('parked-vehicles')) {
      if (!shownUnder(group, this.root)) continue;
      const gone = this.clearedOf(group);
      for (const p of (group.userData.vehicles ?? []) as VehiclePlacement[])
        if (!resident.has(p.id) && !gone?.has(p.id)) resident.set(p.id, p);
      const crowd = group.userData.vehiclesNear as
        | ((position: readonly [number, number, number]) => readonly VehiclePlacement[])
        | undefined;
      if (crowd && subject)
        for (const p of crowd(subject))
          if (!resident.has(p.id) && !gone?.has(p.id)) {
            resident.set(p.id, p);
            crowded.add(p.id);
          }
      group.traverseVisible((object) => {
        if ((object as THREE.Mesh).isMesh && object.userData.vehicleIds)
          batches.set(object as THREE.Mesh, gone);
      });
    }
    this.railParked = [...resident.values()].filter((p) => p.spec.rail !== undefined);
    // Only cars near the observer become entities: a town's parked cars were thousands of
    // dormant vehicles, spawned as each tile streamed in under an aircraft and stepped every tick.
    const near = (position: readonly number[], radius: number): boolean =>
      observer === undefined ||
      Math.hypot((position[0] ?? 0) - observer[0], (position[2] ?? 0) - observer[2]) / radius +
        Math.abs((position[1] ?? 0) - observer[1]) /
          (PARKED_ENTITY_HEIGHT * (radius / PARKED_ENTITY_RADIUS)) <=
        1;
    // A long train's far end meets cars well away from the observer.
    const watched = (id: string, radius: number): boolean => {
      if (this.railWatch.length === 0 || resident.get(id)?.spec.rail === undefined) return false;
      const at = resident.get(id)?.position ?? [0, 0, 0];
      return this.railWatch.some((w) => Math.hypot(at[0] - w.x, at[2] - w.z) < radius);
    };
    for (const [id, p] of resident)
      if (
        !this.world.exists(id) &&
        (near(p.position, PARKED_ENTITY_RADIUS) || watched(id, RAIL_WATCH_RADIUS))
      ) {
        const components = this.types.components(p.kind);
        const vehicle = components.vehicle as unknown as VehicleData;
        vehicle.color = p.color;
        if (components.livery)
          components.livery = tintLivery(
            components.livery as import('@bendyline/molen-schema').LiveryData,
            p.color,
          );
        vehicle.spec = p.spec;
        components.transform = {
          pos: [...p.position],
          rot: vehicleRotation(p.yaw, p.pitch ?? 0, p.roll ?? 0),
        };
        components.vehicleState = {
          ...initialVehicleState(p.yaw),
          pitch: p.pitch ?? 0,
          roll: p.roll ?? 0,
          // Doors, lights and wipers already at rest, so the car is dormant from its first tick.
          // Without positions the kernel stepped every car once to set them, against a collision
          // neighborhood that follows only the mounted car: on foot by a garage's 2,000 stalls
          // that was a frame of seconds, and it left cars that could never settle.
          ...(p.spec.actuators
            ? { actuators: stepActuators(p.spec.actuators, undefined, undefined, 0) }
            : {}),
        };
        this.world.spawnRaw(components, id);
      }
    // Near parked cars use the same authored GLB before and after boarding. Bound the
    // detail work and retain interacted cars independently of this disposable near LOD.
    if (observer !== undefined) {
      // Boats too: one stepped off at a dock keeps its model while the walker is near.
      const standing = [
        ...this.world.query(Transform, Vehicle),
        ...this.world.query(Transform, Boat),
      ];
      const candidates = standing
        .map(([id, t, v]) => ({
          id,
          vehicle: v,
          distance: Math.hypot(...t.pos.map((value, axis) => value - (observer[axis] ?? 0))),
        }))
        .filter(
          ({ id, distance }) =>
            (resident.has(id) || this.retained.has(id)) &&
            id !== this.mountedId &&
            !this.owned.has(id) &&
            distance <
              (crowded.has(id) && !this.retained.has(id)
                ? this.active.has(id)
                  ? this.crowdReach * CROWD_MODEL_HOLD
                  : this.crowdReach
                : this.active.has(id)
                  ? this.parkedReach * PARKED_MODEL_HOLD
                  : this.parkedReach),
        )
        .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id))
        .slice(0, 8);
      // The cars a train is about to touch: pushed off, they must not wait for their models.
      if (this.railWatch.length > 0)
        for (const [id, , vehicle] of standing)
          if (
            candidates.length < 8 + RAIL_WATCH_MODELS &&
            !this.owned.has(id) &&
            watched(id, RAIL_WATCH_NEAR) &&
            !candidates.some((c) => c.id === id)
          )
            candidates.push({ id, vehicle, distance: 0 });
      this.nearby = new Set(candidates.map(({ id }) => id));
      for (const id of this.openedDoors.keys())
        if (this.entryDistance(id, observer) > this.reach(id) + 1) this.closeOpenedDoor(id);
      for (const [id, controller] of this.loading)
        if (id !== this.mountedId && !this.owned.has(id) && !this.nearby.has(id))
          controller.abort();
      for (const { id, vehicle } of candidates) void this.activate(id, vehicle, now);
    }
    // The mounted vehicle and the ones kept for their owner are no candidates: one whose model
    // failed to load is tried again here, or it would stay invisible for good.
    for (const id of this.retries.keys()) {
      const vehicle = this.data(id);
      if (vehicle === undefined) this.retries.delete(id);
      else if (id === this.mountedId || this.owned.has(id)) void this.activate(id, vehicle, now);
    }
    for (const [id, visual] of this.active) {
      if (
        observer !== undefined &&
        id !== this.mountedId &&
        !this.owned.has(id) &&
        !this.nearby.has(id)
      ) {
        visual.dispose();
        this.active.delete(id);
        // Out of model range, a taken traffic car left where it stopped goes back to traffic.
        if (this.standsInTraffic(id)?.shown) this.remove(id);
      }
    }
    for (const [id] of this.world.query(Vehicle).without(AmbientAgent)) {
      if (this.retained.has(id) || this.loading.has(id)) continue;
      const far =
        resident.has(id) &&
        id !== this.mountedId &&
        !this.owned.has(id) &&
        !near(this.world.get(id, Transform)?.pos ?? [], PARKED_ENTITY_RADIUS * 1.2) &&
        !watched(id, RAIL_WATCH_RADIUS * 1.2);
      if (!resident.has(id) || far) this.world.destroy(id);
    }
    // Parent/child LOD overlap and regenerated tiles must never resurrect the car at its bay.
    const visible = new Set<string>();
    for (const [mesh, gone] of batches) {
      const ids = mesh.userData.vehicleIds as string[];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i] as string;
        const hide =
          gone?.has(id) === true ||
          this.active.has(id) ||
          (this.retained.has(id) && !this.claimed.has(id)) ||
          visible.has(id);
        setParkedVehicleHidden(mesh, i, hide);
        if (!hide) visible.add(id);
      }
    }
  }
  /** Where the host last said the observer was (see {@link sync}). */
  get observedFrom(): readonly [number, number, number] | undefined {
    return this.observer;
  }
  /**
   * Where trains run up to, from the next {@link sync} on: rail cars parked near these points are
   * in the world, and those within reach have their models, however far the observer is.
   */
  watchRails(points: readonly { x: number; z: number }[]): void {
    this.railWatch = points;
  }
  /**
   * Take a parked rail car over for good: a train coupled to it or knocked it away. It is kept,
   * wherever it goes, until {@link remove}d (then the yard has it back in its place). The
   * terrain goes on drawing it where it stood until its own model shows.
   */
  claim(id: string): void {
    const vehicle = this.world.get(id, Vehicle);
    if (vehicle?.spec.rail === undefined || this.owned.has(id)) return;
    this.owned.add(id);
    this.retained.add(id);
    if (this.active.has(id)) return;
    this.claimed.add(id);
    this.retries.delete(id);
    void this.activate(id, vehicle);
  }
  /**
   * Build the model of a vehicle that {@link spawn} is about to add under `id`, so that it is drawn
   * from its first frame. {@link ready} says when; {@link unprepare} drops one not needed after all.
   */
  prepare(id: string, kind: string, color?: string): void {
    if (this.preloaded.has(id)) return;
    const components = this.types.components(kind);
    const vehicle = components.vehicle as unknown as VehicleData | undefined;
    if (vehicle === undefined) return;
    if (color !== undefined) vehicle.color = color;
    const livery = components.livery as import('@bendyline/molen-schema').LiveryData | undefined;
    this.preloadPresent(
      id,
      vehicle,
      livery !== undefined && color !== undefined ? tintLivery(livery, color) : livery,
      components.glass as Parameters<typeof createVehicleVisual>[3],
    );
  }
  /** Whether a model asked for with {@link prepare} is built. */
  ready(id: string): boolean {
    return this.preloaded.get(id)?.done === true;
  }
  unprepare(id: string): void {
    const entry = this.preloaded.get(id);
    this.preloaded.delete(id);
    entry?.visual?.dispose();
  }
  /** Nothing but terrain within 40 m above the ground at X/Z (no roof, deck or landmark). */
  private openSky(x: number, z: number, ground: number): boolean {
    const ray = new THREE.Ray(
      new THREE.Vector3(x - this.collision.origin.x, ground + 40, z - this.collision.origin.z),
      new THREE.Vector3(0, -1, 0),
    );
    const hit = this.collision.octree.rayIntersect(ray);
    return hit === false || hit === undefined || hit.position.y <= ground + 0.4;
  }
  /**
   * The ground under a body at height `y` at X/Z on the ground `inBore` names: the floor of the
   * tunnel bore drawn under the root that it is inside (an open trough to a portal included), or
   * else the map's elevation. Undefined where the point is on the other one, or unloaded.
   */
  private groundOn(
    x: number,
    z: number,
    y: number | undefined,
    inBore: boolean,
  ): number | undefined {
    const bore = y === undefined ? undefined : sampleTerrainTunnel(this.root, x, y, z);
    if ((bore !== undefined) !== inBore) return undefined;
    return bore?.floor ?? this.sampleHeight(x, z);
  }
  /**
   * The height a wheel at X/Z (and `y`, its own height) rests at. Over a tunnel the map's
   * elevation is the hill above the bore: read alone, it stood metres over the wheels at a
   * portal, a wall the car bounced off, and a car that got onto it rode on ground the portal had
   * cut away, in the air over the road (CA 1 at Devil's Slide). A wheel inside a bore stands on
   * its floor (`sampleTerrainTunnel`).
   */
  private support(x: number, z: number, y?: number): number | undefined {
    const bore = y === undefined ? undefined : sampleTerrainTunnel(this.root, x, y, z);
    const inBore = bore !== undefined;
    const ground = bore?.floor ?? this.sampleHeight(x, z);
    if (ground === undefined) return undefined;
    // From just above the vehicle, so a deck overhead is not the road and the one it is on is.
    const top = Math.max(ground, y ?? ground) + 0.65;
    const drawn = (px: number, pz: number) => {
      SUPPORT_RAY.origin.set(px - this.collision.origin.x, top, pz - this.collision.origin.z);
      const hit = this.collision.octree.rayIntersect(SUPPORT_RAY);
      return hit && hit.position.y >= ground - 0.2 ? hit : undefined;
    };
    const surface = (px: number, pz: number): number | undefined => drawn(px, pz)?.position.y;
    // A tire rests on whatever it spans, not on the point under its axle. Read at one point, a
    // seam between two road meshes or a crack between bands dropped the wheel to the ground under
    // the paving (a third of a meter), the car lurched, and the paving's edge then held it like
    // a curb. A wheel resting on an edge beside its axle sits lower by the sag of its radius over
    // that reach; the inner ring refines that only where the outer one found such an edge.
    const under = drawn(x, z);
    let height = under?.position.y ?? ground;
    for (const [reach, sag] of TIRE_RINGS) {
      let raised = false;
      for (const [dx, dz] of TIRE_DIRECTIONS) {
        const edge = surface(x + dx * reach, z + dz * reach);
        if (edge !== undefined && edge - sag > height) {
          height = edge - sag;
          raised = true;
        }
      }
      if (!raised) break;
    }
    // Beside the open edge of a higher draped surface (a street beside a lawn, a taxiway beside
    // the grass), the ground rises to it at a grade instead of meeting it as a ledge. Only the
    // ground's own drapes are such edges: the top of a hydrant, a bench or a bike rack beside the
    // street raised it for meters round them, a mound nobody could see (pavement-edges.ts).
    //
    // A step is told from ground that merely rises by the slope of the ground the wheel is on:
    // the drawn surface under it, carried on. The elevation grid's slope was the wrong one where
    // a street is graded across a hillside: by Pike Place the streets climb 2 to 5% where the
    // grid under them falls 20 to 38%, so a curb 25 cm below the street read as a half-meter step
    // up, and a street's own paving uphill as a step to grade toward. The street was raised 20 cm
    // toward each, ramps nobody could see that cars climbed and dropped off. Where nothing level
    // is drawn under the wheel, the grid's slope is read on the ground the wheel is on: a meter
    // across a portal, a bore's floor (at its pavement) against the elevation outside (under it)
    // was a false slope, and the road on the far side was graded up to as a ledge.
    const along = (dx: number, dz: number): number => {
      const ahead = this.groundOn(x + dx, z + dz, y, inBore);
      if (ahead !== undefined) return ahead - ground;
      const behind = this.groundOn(x - dx, z - dz, y, inBore);
      return behind === undefined ? 0 : ground - behind;
    };
    const plane = under?.triangle.getNormal(SUPPORT_NORMAL);
    const slope: [number, number] =
      plane !== undefined && plane.y >= SUPPORT_PLANE
        ? [-plane.x / plane.y, -plane.z / plane.y]
        : [along(1, 0), along(0, 1)];
    return gradedSupport(
      this.collision.octree,
      x - this.collision.origin.x,
      z - this.collision.origin.z,
      height,
      top,
      slope,
      undefined,
      (triangle) => this.collision.isDrape(triangle),
    );
  }
  private vehicleBox(
    pos: [number, number, number],
    yaw: number,
    spec: Pick<VehicleSpec, 'height' | 'width' | 'length'>,
  ): OBB {
    return new OBB(
      new THREE.Vector3(pos[0], pos[1] + spec.height / 2, pos[2]),
      new THREE.Vector3(spec.width / 2, spec.height / 2, spec.length / 2),
      new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(yaw)),
    );
  }
  /**
   * Whether a car of `spec` fits at `pos`, nose along `yaw`: clear of other cars (entities, and
   * ambient traffic but `except`) and of every wall and underside in the scene between its sills
   * and its roof. A `takeover` stands where a traffic car is already drawn, so it answers to
   * other cars only, with {@link TAKEOVER_SLACK}: a street's lane can run a car's side over the
   * curb or past a mailbox, and the scene check refused the very car the walker stood beside
   * ("No room for a car here"). `pitch` and `roll` are the road's plane under the wheels (see
   * `VehicleEnvironment.canOccupy`): the span between sills and roof is tilted with it.
   */
  private canOccupy(
    pos: [number, number, number],
    yaw: number,
    spec: Pick<VehicleSpec, 'height' | 'width' | 'length'>,
    id: string,
    except: string = id,
    takeover = false,
    pitch = 0,
    roll = 0,
  ): boolean {
    const footprint = takeover
      ? {
          height: spec.height,
          width: Math.max(0.1, spec.width - 2 * TAKEOVER_SLACK),
          length: Math.max(0.1, spec.length - 2 * TAKEOVER_SLACK),
        }
      : spec;
    const box = this.vehicleBox(pos, yaw, footprint);
    if (this.intersectsObstacle(box, except)) return false;
    const extent = Math.hypot(footprint.length, footprint.width) / 2;
    for (const [other, t, v, state] of this.bodiesNear(pos[0], pos[2], pos[0], pos[2], extent)) {
      if (
        other === id ||
        Math.hypot(t.pos[0] - pos[0], t.pos[2] - pos[2]) >
          (Math.hypot(footprint.length, footprint.width) +
            Math.hypot(v.spec.length, v.spec.width)) /
            2
      )
        continue;
      if (box.intersectsOBB(this.vehicleBox(t.pos, state.yaw, v.spec), 0.001)) return false;
    }
    if (takeover) return true;
    const local = new THREE.Vector3(
      pos[0] - this.collision.origin.x,
      pos[1],
      pos[2] - this.collision.origin.z,
    );
    // In the road's plane: kept level on a 12% street, a pickup's low end stood at the paving,
    // and the 15 cm edge of a band drawn on it held the car (Magnolia, Seattle).
    const rotation = new THREE.Quaternion(...vehicleRotation(yaw, pitch, roll));
    const sphere = new THREE.Sphere(
      local.clone().add(new THREE.Vector3(0, spec.height / 2, 0).applyQuaternion(rotation)),
      Math.hypot(spec.width, spec.length, spec.height) / 2,
    );
    const triangles: THREE.Triangle[] = [];
    this.collision.octree.getSphereTriangles(sphere, triangles);
    const inverse = new THREE.Matrix4()
      .makeRotationFromQuaternion(rotation.invert())
      .multiply(new THREE.Matrix4().makeTranslation(-local.x, -local.y, -local.z));
    const bounds = new THREE.Box3(
      new THREE.Vector3(-spec.width / 2, 0.32, -spec.length / 2),
      new THREE.Vector3(spec.width / 2, spec.height, spec.length / 2),
    );
    const normal = new THREE.Vector3();
    for (const t of triangles) {
      // Road/ground support is handled at all four wheels; walls and undersides block the body.
      if (t.getNormal(normal).y > 0.7) continue;
      const triangle = new THREE.Triangle(
        t.a.clone().applyMatrix4(inverse),
        t.b.clone().applyMatrix4(inverse),
        t.c.clone().applyMatrix4(inverse),
      );
      if (bounds.intersectsTriangle(triangle)) return false;
    }
    return true;
  }
  private canExit(pos: [number, number, number], vehicle: string): boolean {
    if (this.isBoat(vehicle)) {
      const water = this.boatEnvironment.waterAt(pos[0], pos[2]);
      if (water === undefined || (water !== null && pos[1] < water.height + BOAT_EXIT_FREEBOARD))
        return false;
      // Something to stand on: a dock, a pier, a bank. The elevation under drawn water can stand
      // above its surface where the terrain drawn there is cut below it, and held nobody up.
      const floor = this.collision.octree.rayIntersect(
        new THREE.Ray(
          new THREE.Vector3(
            pos[0] - this.collision.origin.x,
            pos[1] + 0.5,
            pos[2] - this.collision.origin.z,
          ),
          new THREE.Vector3(0, -1, 0),
        ),
      );
      if (floor === false || floor.distance > 0.65) return false;
    }
    const start = new THREE.Vector3(
      pos[0] - this.collision.origin.x,
      pos[1] + 0.3,
      pos[2] - this.collision.origin.z,
    );
    const capsule = new Capsule(start, start.clone().add(new THREE.Vector3(0, 1.2, 0)), 0.3);
    const hit = this.collision.octree.capsuleIntersect(capsule);
    if (hit && (hit.normal.y < 0.7 || hit.depth > 0.08)) return false;
    const person = new OBB(
      new THREE.Vector3(pos[0], pos[1] + 0.9, pos[2]),
      new THREE.Vector3(0.32, 0.9, 0.32),
    );
    if (this.intersectsObstacle(person, vehicle)) return false;
    for (const [id, t, v, state] of this.bodiesNear(pos[0], pos[2], pos[0], pos[2], 1)) {
      if (id === vehicle) continue;
      if (person.intersectsOBB(this.vehicleBox(t.pos, state.yaw, v.spec))) return false;
    }
    // Exit paths cannot pass through a wall to the other side of it. A boat's deck and a rail
    // car's floor stand above the vehicle's origin (a monorail's high over its beam), so the
    // path is looked along at the exit's own height, over a platform's edge.
    const t = this.world.get(vehicle, Transform);
    if (t) {
      const level =
        this.isBoat(vehicle) || this.world.get(vehicle, Vehicle)?.spec.rail !== undefined;
      const from = new THREE.Vector3(
        t.pos[0] - this.collision.origin.x,
        (level ? pos[1] : t.pos[1]) + 0.8,
        t.pos[2] - this.collision.origin.z,
      );
      const to = start.clone();
      to.y = from.y;
      const distance = from.distanceTo(to);
      const wall = this.collision.octree.rayIntersect(
        new THREE.Ray(from, to.sub(from).normalize()),
      );
      if (wall && wall.distance < distance) return false;
    }
    return true;
  }
  private intersectsObstacle(box: OBB, except?: string): boolean {
    return this.obstacles?.(box, except) ?? false;
  }
  /** A traffic car's drivable type: its vehicle and mounts, when the entity library has them. */
  private trafficParts(id: string): { vehicle: VehicleData; mount: MountableData } | undefined {
    const type = (this.world.get(id, AmbientAgent) as TrafficCar | undefined)?.type;
    if (type === undefined) return undefined;
    let parts = this.trafficTypes.get(type);
    if (parts === undefined) {
      const components = this.types.has(type) ? this.types.components(type) : {};
      const vehicle = components.vehicle as unknown as VehicleData | undefined;
      const mount = components.mountable as unknown as MountableData | undefined;
      parts =
        vehicle !== undefined && mount?.seats.some((seat) => seat.role === 'driver')
          ? { vehicle, mount }
          : null;
      this.trafficTypes.set(type, parts);
    }
    return parts ?? undefined;
  }
  /** A stopped traffic car a walker can take over (see {@link promote}), with its drivable type. */
  private boardableTraffic(id: string): { vehicle: VehicleData; mount: MountableData } | undefined {
    const agent = this.world.get(id, AmbientAgent) as TrafficCar | undefined;
    if (
      agent?.kind !== 'car' ||
      agent.hidden === true ||
      !((agent.speed ?? 0) < TRAFFIC_BOARDING_SPEED)
    )
      return undefined;
    for (const promotion of this.promotions.values()) if (promotion.agent === id) return undefined;
    return this.trafficParts(id);
  }
  /**
   * A moored boat {@link nearest} offered under `id` and not yet taken: where it lies, and its
   * type's hull and seats. Undefined for anything else, or a type with no helm.
   */
  private mooredParts(
    id: string,
  ):
    | { t: TransformData; boat: BoatData; mount: MountableData; moored: EarthMooredBoat }
    | undefined {
    const moored = this.offered.get(id);
    if (moored === undefined || this.world.exists(id)) return undefined;
    let parts = this.mooredTypes.get(moored.type);
    if (parts === undefined) {
      const components = this.types.has(moored.type) ? this.types.components(moored.type) : {};
      const boat = components.boat as unknown as BoatData | undefined;
      const mount = components.mountable as unknown as MountableData | undefined;
      parts =
        boat !== undefined && mount?.seats.some((seat) => seat.role === 'driver')
          ? { boat, mount }
          : null;
      this.mooredTypes.set(moored.type, parts);
    }
    if (parts === null) return undefined;
    return {
      t: { pos: [...moored.position], rot: vehicleRotation(moored.yaw, 0, 0) },
      ...parts,
      moored,
    };
  }
  /** A body's transform, data and mounts: an entity's, a traffic car's or a moored boat's. */
  private boardingParts(id: string):
    | {
        t: TransformData;
        v: VehicleData | BoatData;
        mount: MountableData | undefined;
        boat: boolean;
      }
    | undefined {
    const moored = this.mooredParts(id);
    if (moored !== undefined)
      return { t: moored.t, v: moored.boat, mount: moored.mount, boat: true };
    const t = this.world.get(id, Transform);
    const v = this.data(id) ?? this.trafficParts(id)?.vehicle;
    if (t === undefined || v === undefined) return undefined;
    return {
      t,
      v,
      mount: this.world.get(id, Mountable) ?? this.trafficParts(id)?.mount,
      boat: this.world.has(id, Boat),
    };
  }
  /**
   * The point of a boat's hull nearest `position`, at its deck (its exits' mean height): on its
   * footprint's edge, or under `position` when that stands over the hull.
   */
  private hullPoint(
    t: TransformData,
    spec: Pick<BoatSpec, 'length' | 'width' | 'height'>,
    mount: MountableData | undefined,
    position: readonly number[],
  ): [number, number, number] {
    const exits = mount?.exits ?? [];
    const deck =
      exits.length > 0
        ? exits.reduce((sum, exit) => sum + exit[1], 0) / exits.length
        : spec.height * 0.4;
    const rotation = new THREE.Quaternion().fromArray(t.rot);
    const local = new THREE.Vector3(
      (position[0] ?? 0) - t.pos[0],
      (position[1] ?? 0) - t.pos[1],
      (position[2] ?? 0) - t.pos[2],
    ).applyQuaternion(rotation.clone().invert());
    return vehicleLocalPoint(t, [
      Math.max(-spec.width / 2, Math.min(spec.width / 2, local.x)),
      deck,
      Math.max(-spec.length / 2, Math.min(spec.length / 2, local.z)),
    ]);
  }
  /**
   * How far `position` is from the closer of a body's driver eye and entry points. A boat is
   * boarded anywhere along its hull too: within {@link HULL_REACH} of it counts as within its
   * reach (an eye a walker's height above the deck, or a swimmer's below it, as level with it).
   */
  private entryDistance(id: string, position: readonly number[]): number {
    const parts = this.boardingParts(id);
    if (!parts) return Infinity;
    const { t, v, mount } = parts;
    const distance = Math.min(
      ...[v.spec.driverEye, ...(mount?.entries ?? [])].map((point) => {
        const entry = vehicleLocalPoint(t, point);
        return Math.hypot(
          entry[0] - (position[0] ?? 0),
          entry[1] - (position[1] ?? 0),
          entry[2] - (position[2] ?? 0),
        );
      }),
    );
    if (!parts.boat) return distance;
    const hull = this.hullPoint(t, v.spec, mount, position);
    const across = Math.hypot(hull[0] - (position[0] ?? 0), hull[2] - (position[2] ?? 0));
    const above = Math.max(0, Math.abs((position[1] ?? 0) - hull[1]) - 1.8);
    return Math.min(distance, (Math.hypot(across, above) / HULL_REACH) * this.reach(id));
  }
  private reach(id: string): number {
    return (
      (this.world.get(id, Mountable) ?? this.trafficParts(id)?.mount ?? this.mooredParts(id)?.mount)
        ?.reach ?? 3
    );
  }
  /**
   * The car or boat whose seat or door is nearest a walker at `position`, within its reach. A
   * stopped traffic car counts too, and a boat moored in a harbor (`moorings`): {@link openDoor}
   * and {@link enter} take them over. A moored boat's id is the one its drivable stand-in will
   * have; {@link pose}, {@link label}, {@link typeOf} and {@link isBoat} answer for it already.
   */
  nearest(position: [number, number, number]): string | undefined {
    let best: string | undefined,
      distance = Infinity;
    const consider = (id: string): void => {
      const d = this.entryDistance(id, position);
      if (d < distance && d <= this.reach(id)) {
        best = id;
        distance = d;
      }
    };
    for (const [id] of this.bodies()) consider(id);
    for (const [id, , t] of this.world.query(AmbientAgent, Transform))
      if (
        Math.hypot(t.pos[0] - position[0], t.pos[2] - position[2]) < 10 &&
        this.boardableTraffic(id)
      )
        consider(id);
    const moored = this.moorings?.()?.mooredNear(position[0], position[2], MOORED_LOOKUP) ?? [];
    if (this.offered.size > 256) this.offered.clear();
    for (const boat of moored) {
      const id = mooredBoatId(boat.key);
      if (this.world.exists(id)) continue;
      this.offered.set(id, boat);
      consider(id);
    }
    return best;
  }
  /**
   * The front door beside a walker at `position` on car `id` while it is shut: the door
   * {@link openDoor} opens. Undefined for boats, a car without that door, or one already open.
   */
  closedDoor(id: string, position: readonly number[]): string | undefined {
    const t = this.world.get(id, Transform),
      actuators = (this.world.get(id, Vehicle) ?? this.trafficParts(id)?.vehicle)?.spec.actuators;
    if (!t || !actuators) return undefined;
    // Models face +z, so their +x is the left: the walker's side of the car names the door.
    const side = new THREE.Vector3(
      (position[0] ?? 0) - t.pos[0],
      (position[1] ?? 0) - t.pos[1],
      (position[2] ?? 0) - t.pos[2],
    ).applyQuaternion(new THREE.Quaternion().fromArray(t.rot).invert()).x;
    const door = side >= 0 ? 'doorFrontLeft' : 'doorFrontRight';
    if (!actuators[door] || this.world.get(id, VehicleInput)?.actuators?.[door]) return undefined;
    return door;
  }
  /**
   * Open the shut front door beside a walker at `position`, on car `id` (default: the nearest in
   * reach), for a host that boards in two steps: open, then {@link enter}. It shuts again behind
   * the driver, or once nobody is within reach. False when there is no shut door to open.
   */
  openDoor(
    position: [number, number, number],
    id: string | undefined = this.nearest(position),
  ): boolean {
    this.message = '';
    if (id === undefined || !this.closedDoor(id, position) || !this.reachable(id, position))
      return false;
    const car = this.boardableTraffic(id) ? this.promote(id) : id;
    const door = car === undefined ? undefined : this.closedDoor(car, position);
    if (car === undefined || door === undefined) return false;
    this.setActuator(car, door, true);
    this.openedDoors.set(car, door);
    return true;
  }
  /**
   * Take a stopped traffic car out of traffic: a drivable car of its type and paint stands at its
   * pose. The agent stays, held by that car's {@link trafficSolids}, until the car's model shows
   * (see `activate`): the street never shows both or neither.
   */
  private promote(agentId: string): string | undefined {
    const agent = this.world.get(agentId, AmbientAgent);
    const t = this.world.get(agentId, Transform);
    const { type, color } = (agent ?? {}) as TrafficCar;
    if (agent === undefined || t === undefined || type === undefined) return undefined;
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(
      new THREE.Quaternion().fromArray(t.rot),
    );
    const id = this.spawn(type, [t.pos[0], t.pos[1], t.pos[2]], Math.atan2(forward.x, forward.z), {
      ...(color !== undefined ? { color } : {}),
      replaces: agentId,
    });
    if (id === undefined) return undefined;
    if (!this.active.has(id)) this.unshown.add(id);
    const renderable = this.world.get(agentId, Renderable);
    this.promotions.set(id, {
      agent: agentId,
      components: {
        ambientAgent: agent,
        transform: t,
        ...(renderable !== undefined ? { renderable } : {}),
      },
      at: [t.pos[0], t.pos[2]],
      shown: false,
      alighted: false,
    });
    return id;
  }
  /**
   * Take a moored boat {@link nearest} offered: a drivable boat of its type and paint, retained,
   * at its berth. The berth's own boat is drawn until this one's model shows (see `activate`).
   */
  private takeMoored(id: string): string | undefined {
    const parts = this.mooredParts(id);
    const source = this.moorings?.();
    if (parts === undefined || source === undefined) return undefined;
    const { moored } = parts;
    // The named livery of its paint, so a host's picker says what it wears.
    const livery = (
      this.types.components(moored.type).livery as
        | import('@bendyline/molen-schema').LiveryData
        | undefined
    )?.variants.find(
      (variant) => variant.paints.body?.color?.toLowerCase() === moored.paint?.toLowerCase(),
    )?.id;
    // Its berth's boat is no obstacle to the boat taking its place.
    source.setBerth(moored.key, 'boarding');
    const taken = this.spawn(moored.type, [...moored.position], moored.yaw, {
      id,
      retain: true,
      ...(moored.paint !== undefined && livery !== undefined ? { livery } : {}),
      ...(moored.paint !== undefined ? { color: moored.paint } : {}),
    });
    if (taken === undefined) {
      source.setBerth(moored.key, 'moored');
      return undefined;
    }
    this.offered.delete(id);
    this.berths.set(taken, moored.key);
    // A model already shown (loaded at once) has left the berth empty in `activate`.
    if (this.active.has(taken)) source.setBerth(moored.key, 'away');
    else this.unshown.add(taken);
    return taken;
  }
  /**
   * The drivable car's model shows: the traffic car it stands in for leaves in the same frame,
   * and the people who were drawn in it step out.
   */
  private showPromoted(id: string): void {
    const promotion = this.promotions.get(id);
    if (promotion === undefined || promotion.shown) return;
    promotion.shown = true;
    if (this.world.exists(promotion.agent)) this.world.destroy(promotion.agent);
    promotion.alighted = this.alight(promotion);
  }
  /**
   * The people in a taken traffic car leave it, each by the side of the car their seat is on,
   * level with it (the middle of the car for a saddle). Placed from where the traffic car stood,
   * not where its stand-in is now: a driver may be pulling away already. True when anyone did.
   */
  private alight(promotion: Promotion): boolean {
    const sink = this.occupants?.();
    const agent = promotion.components.ambientAgent as TrafficCar | undefined;
    const t = promotion.components.transform as TransformData | undefined;
    if (sink === undefined || agent?.type === undefined || agent.seed === undefined || !t)
      return false;
    const people = sink.occupantsOf({ type: agent.type, seed: agent.seed });
    if (people.length === 0) return false;
    const side = (agent.width ?? 1.8) / 2 + DOOR_STEP;
    const walkers = sink.alight(
      people.map((occupant) => {
        const [x, , z] = occupant.seat.position;
        return { occupant, at: vehicleLocalPoint(t, [Math.sign(x) * side, 0, z]) };
      }),
    );
    return walkers.length > 0;
  }
  /** A promoted car still standing where it was taken (nobody drove it away). */
  private standsInTraffic(id: string): Promotion | undefined {
    const promotion = this.promotions.get(id);
    const t = this.world.get(id, Transform);
    return promotion !== undefined &&
      t !== undefined &&
      Math.hypot(t.pos[0] - (promotion.at[0] ?? 0), t.pos[2] - (promotion.at[1] ?? 0)) < 0.5
      ? promotion
      : undefined;
  }
  /**
   * Circles ambient traffic yields to around the cars a driver has used and left standing (taken
   * traffic, parked cars driven elsewhere): pass them to `EarthAmbient.sync` with the walker, so
   * the cars queued behind a car taken out of traffic keep their gap. The mounted car is already
   * yielded to. Rail cars are marked for ambient trains to stop short of.
   */
  trafficSolids(): AmbientSolid[] {
    const solids: AmbientSolid[] = [];
    for (const id of this.retained) {
      if (this.world.get(id, Vehicle)?.spec.rail === undefined) {
        if (id !== this.mountedId) solids.push(...this.footprint(id));
        continue;
      }
      // Trains stop for these, or follow them: every car of the viewer's own train too.
      const y = this.world.get(id, Transform)?.pos[1] ?? 0;
      const state = this.world.get(id, VehicleState);
      const speed = state?.speed ?? 0;
      const yaw = state?.yaw ?? 0;
      const velocity = [Math.sin(yaw) * speed, Math.cos(yaw) * speed] as const;
      for (const circle of this.footprint(id)) solids.push({ ...circle, rail: true, y, velocity });
    }
    return solids;
  }
  /**
   * A vehicle's ground footprint in the view's frame, for traffic to yield to (`trafficSolids`): a
   * row of circles the vehicle's width, nose to tail (one round the whole car would also cover the
   * next lane). Empty for a vehicle that is not in the world.
   */
  footprint(id: string): { x: number; z: number; radius: number }[] {
    const t = this.world.get(id, Transform),
      spec = this.world.get(id, Vehicle)?.spec;
    if (t === undefined || spec === undefined) return [];
    const circles: { x: number; z: number; radius: number }[] = [];
    const radius = spec.width / 2;
    const count = Math.max(1, Math.ceil(spec.length / spec.width));
    const along = spec.length / 2 - radius;
    for (let i = 0; i < count; i++) {
      const [x, , z] = vehicleLocalPoint(t, [
        0,
        0,
        count === 1 ? 0 : -along + (2 * along * i) / (count - 1),
      ]);
      circles.push({ x, z, radius });
    }
    return circles;
  }
  /**
   * A vehicle's body on the ground in the view's frame: the rectangle of its length and width round
   * its middle, along its nose. Undefined for a vehicle that is not in the world. The view's strike
   * watch (strikes.ts) measures people on foot against the driven one.
   */
  outline(id: string): StrikeOutline | undefined {
    const t = this.world.get(id, Transform),
      spec = this.world.get(id, Vehicle)?.spec;
    if (t === undefined || spec === undefined) return undefined;
    const [nx, , nz] = vehicleLocalPoint(t, [0, 0, 1]);
    const fx = nx - t.pos[0];
    const fz = nz - t.pos[2];
    const span = Math.hypot(fx, fz);
    if (span < 1e-6) return undefined;
    return {
      x: t.pos[0],
      z: t.pos[2],
      dx: fx / span,
      dz: fz / span,
      halfLength: spec.length / 2,
      halfWidth: spec.width / 2,
    };
  }
  private closeOpenedDoor(id: string): void {
    const door = this.openedDoors.get(id);
    if (door === undefined) return;
    this.openedDoors.delete(id);
    if (this.world.exists(id)) this.setActuator(id, door, false);
  }
  private setActuator(id: string, name: string, on: boolean): void {
    const input = this.world.get(id, VehicleInput) ?? IDLE_VEHICLE_INPUT;
    this.world.set(id, VehicleInput, { ...input, actuators: { ...input.actuators, [name]: on } });
  }
  /**
   * Drivable road vehicle types in the entity library (types with a vehicle and a seat; rail
   * vehicles run on track, see `EarthTrains`).
   */
  static typeIds(types: TypeLibrary): string[] {
    return types
      .idsWith('vehicle')
      .filter(
        (id) =>
          types.components(id).mountable !== undefined &&
          (types.components(id).vehicle as unknown as VehicleData | undefined)?.spec.rail ===
            undefined,
      );
  }
  static boatTypeIds(types: TypeLibrary): string[] {
    return types.idsWith('boat').filter((id) => types.components(id).mountable !== undefined);
  }
  /**
   * Add a drivable car of `kind` at a world position, nose along `yaw` (the kernel's vehicle yaw:
   * 0 faces +Z). It stays for the session until {@link remove}d (or until the driver leaves,
   * unless `retain`). Returns its entity id, or undefined when the spot is blocked or the id is
   * taken.
   */
  spawn(
    kind: string,
    position: [number, number, number],
    yaw: number,
    options: EarthSpawnOptions = {},
  ): string | undefined {
    const components = this.types.components(kind);
    if (options.livery !== undefined)
      components.livery = selectLivery(
        components.livery as import('@bendyline/molen-schema').LiveryData | undefined,
        options.livery,
      );
    const vehicle = (components.vehicle ?? components.boat) as unknown as
      | VehicleData
      | BoatData
      | undefined;
    if (vehicle === undefined) return undefined;
    const id = options.id ?? `earth-${components.boat ? 'boat' : 'car'}-${++this.sequence}`;
    if (this.world.exists(id)) {
      this.message = `A vehicle with id ${id} already exists`;
      return undefined;
    }
    if (components.boat) {
      this.water.sync();
      const support = boatSupport(
        this.boatEnvironment,
        position[0],
        position[2],
        yaw,
        vehicle.spec as BoatSpec,
      );
      if (!support.sample) {
        this.message = support.waiting
          ? 'Water is still loading'
          : 'The hull needs open, deep water';
        return undefined;
      }
      position = [position[0], support.sample.height, position[2]];
    }
    if (options.onTrack !== true)
      this.collision.update(this.root, position[0], position[2], position[1]);
    if (
      options.onTrack !== true &&
      !this.canOccupy(
        position,
        yaw,
        vehicle.spec,
        id,
        options.replaces,
        options.replaces !== undefined,
      )
    ) {
      this.message = components.boat ? 'No room for the boat here' : 'No room for a car here';
      return undefined;
    }
    if (options.color !== undefined) vehicle.color = options.color;
    if (options.color !== undefined && components.livery)
      components.livery = tintLivery(
        components.livery as import('@bendyline/molen-schema').LiveryData,
        options.color,
      );
    if (options.markings !== undefined && components.livery)
      components.livery = markLivery(
        components.livery as import('@bendyline/molen-schema').LiveryData,
        options.markings,
      );
    components.transform = { pos: [...position], rot: vehicleRotation(yaw, 0, 0) };
    if (components.boat) components.boatState = initialBoatState(yaw);
    else {
      const actuators = (vehicle.spec as VehicleSpec).actuators;
      components.vehicleState = {
        ...initialVehicleState(yaw),
        // Doors, lights and wipers at rest, as a streamed parked car's (see `sync`): the car is
        // dormant from its first tick, and `settleSpawned` stands it on the ground. Stepped once
        // to set them, a car put at the height of the bare terrain met the pavement drawn above
        // it as a road that had risen under its wheels, and took all of that on its springs.
        ...(actuators ? { actuators: stepActuators(actuators, undefined, undefined, 0) } : {}),
      };
    }
    this.world.spawnRaw(components, id);
    this.spawned.add(id);
    this.retained.add(id);
    if (options.retain === true) this.owned.add(id);
    void this.activate(id, vehicle);
    return id;
  }
  /**
   * Add a car on open ground near world X/Z: the nearest spot within `radius` meters (default 80,
   * searched outward in 4 m rings) where the car fits under open sky on the terrain itself, not
   * on a roof, plaza deck or landmark, and that `avoid` (e.g. landmarks still streaming in) does
   * not reject. Returns its entity id, or undefined when nowhere nearby is open.
   */
  spawnNear(
    kind: string,
    x: number,
    z: number,
    yaw: number,
    options: {
      radius?: number;
      avoid?: (x: number, z: number) => boolean;
    } & EarthSpawnOptions = {},
  ): string | undefined {
    const radius = options.radius ?? 80;
    const spawnOptions: EarthSpawnOptions = {
      ...(options.id !== undefined ? { id: options.id } : {}),
      ...(options.retain !== undefined ? { retain: options.retain } : {}),
      ...(options.color !== undefined ? { color: options.color } : {}),
      ...(options.livery !== undefined ? { livery: options.livery } : {}),
      ...(options.markings !== undefined ? { markings: options.markings } : {}),
    };
    const components = this.types.components(kind);
    const vehicle = (components.vehicle ?? components.boat) as unknown as
      | VehicleData
      | BoatData
      | undefined;
    if (vehicle === undefined) return undefined;
    this.collision.update(this.root, x, z);
    if (components.boat) this.water.sync();
    const spacing = components.boat ? Math.max(8, vehicle.spec.width) : 4;
    let waitingForWater = false;
    for (let ring = 0; ring <= radius; ring += spacing) {
      const steps = ring === 0 ? 1 : Math.ceil((2 * Math.PI * ring) / spacing);
      for (let step = 0; step < steps; step++) {
        const angle = (step / steps) * 2 * Math.PI;
        const cx = x + Math.cos(angle) * ring;
        const cz = z + Math.sin(angle) * ring;
        if (options.avoid?.(cx, cz) === true) continue;
        if (components.boat) {
          const support = boatSupport(this.boatEnvironment, cx, cz, yaw, vehicle.spec as BoatSpec);
          if (!support.sample) {
            waitingForWater ||= support.waiting;
            continue;
          }
          const id = this.spawn(kind, [cx, 0, cz], yaw, spawnOptions);
          if (id !== undefined) return id;
          continue;
        }
        const ground = this.sampleHeight(cx, cz);
        if (ground === undefined) continue;
        if (Math.hypot(cx - this.collision.origin.x, cz - this.collision.origin.z) > 28)
          this.collision.update(this.root, cx, cz, ground);
        if (!this.openSky(cx, cz, ground)) continue;
        if (!this.canOccupy([cx, ground, cz], yaw, vehicle.spec, '')) continue;
        return this.spawn(kind, [cx, ground, cz], yaw, spawnOptions);
      }
    }
    this.message = components.boat
      ? waitingForWater
        ? 'Water is still loading'
        : 'No open water for this hull nearby'
      : 'No open ground for a car here';
    return undefined;
  }
  /** The viewer sits in `id`: it is kept, and its model loaded at once if it has none. */
  private keepTaken(id: string, vehicle: VehicleData | BoatData): void {
    this.closeOpenedDoor(id);
    if (!this.active.has(id)) {
      if (this.unshown.has(id)) this.message = loadingMessage(vehicle);
      this.retries.delete(id);
      void this.activate(id, vehicle);
    }
    this.retained.add(id);
  }
  /**
   * Seat the viewer in `id` wherever they are (no reach or wall checks): in `seat`, or the free
   * driver's seat, or else the first free passenger seat (a coach has only those).
   */
  board(id: string, seat?: string): boolean {
    this.message = '';
    const t = this.world.get(id, Transform);
    const v = this.data(id);
    if (!t || !v) return false;
    const seatId = seat ?? this.freeSeat(id);
    const anchor = this.world.get(id, Mountable)?.seats.find((s) => s.id === seatId)?.position;
    this.world.patch(PLAYER, Transform, { pos: vehicleLocalPoint(t, anchor ?? v.spec.driverEye) });
    if (seatId === undefined || !mountEntity(this.world, PLAYER, id, seatId)) return false;
    this.keepTaken(id, v);
    this.view = 'chase';
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.render();
    return true;
  }
  /**
   * Leave at once, however fast the car is going, removing it when it was spawned here for a
   * drive (a car spawned with `retain` stays). Returns the car's position.
   */
  release(): [number, number, number] | undefined {
    const id = this.mountedId;
    if (id === undefined) return undefined;
    const pos = this.world.get(id, Transform)?.pos;
    this.forgetMotion();
    this.world.remove(PLAYER, Mounted);
    this.world.emit('vehicle-unmounted', { actor: PLAYER, vehicle: id });
    if (this.spawned.has(id) && !this.owned.has(id)) this.remove(id);
    else if (this.isBoat(id))
      this.world.set(id, BoatInput, { throttle: 0, steering: 0, anchor: true });
    else this.world.set(id, VehicleInput, { throttle: 0, steering: 0, brake: true });
    return pos === undefined ? undefined : [...pos];
  }
  /** Remove a car added with {@link spawn}; a boat taken from its berth goes back to it. */
  remove(id: string): void {
    const unmoved = this.standsInTraffic(id);
    const promotion = this.promotions.get(id);
    this.promotions.delete(id);
    const berth = this.berths.get(id);
    this.berths.delete(id);
    if (berth !== undefined) this.moorings?.()?.setBerth(berth, 'moored');
    this.loading.get(id)?.abort();
    if (this.world.get(PLAYER, Mounted)?.vehicle === id) this.world.remove(PLAYER, Mounted);
    this.active.get(id)?.dispose();
    this.active.delete(id);
    this.retained.delete(id);
    this.unshown.delete(id);
    this.claimed.delete(id);
    this.retries.delete(id);
    this.spawned.delete(id);
    this.owned.delete(id);
    if (this.world.exists(id)) this.world.destroy(id);
    // A taken traffic car nobody drove away rejoins traffic where it stopped, as the agent it was.
    if (promotion?.shown && unmoved !== undefined && !this.world.exists(promotion.agent)) {
      const { ambientAgent, transform } = promotion.components;
      const seed = (ambientAgent as TrafficCar | undefined)?.seed;
      this.world.spawnRaw(
        {
          ...promotion.components,
          ambientAgent: {
            ...ambientAgent,
            // The people who were in it walked away: others drive it on, not their doubles.
            ...(promotion.alighted && seed !== undefined ? { seed: otherPeople(seed) } : {}),
            speed: 0,
            state: 'wait',
            since: this.world.tick,
          },
          transform: { ...transform, teleport: true },
        },
        promotion.agent,
      );
    }
  }
  /** World position of the mounted car. */
  get position(): [number, number, number] | undefined {
    const id = this.mountedId;
    const pos = id !== undefined ? this.world.get(id, Transform)?.pos : undefined;
    return pos === undefined ? undefined : [...pos];
  }
  /** Compass heading of the mounted car (0 north, PI/2 east). */
  get heading(): number | undefined {
    const id = this.mountedId;
    const yaw = id !== undefined ? this.state(id)?.yaw : undefined;
    return yaw === undefined
      ? undefined
      : (((Math.PI - yaw) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  }
  enter(position: [number, number, number]): boolean {
    this.message = '';
    const nearest = this.nearest(position);
    if (!nearest || !this.reachable(nearest, position)) return false;
    const id = this.boardableTraffic(nearest)
      ? this.promote(nearest)
      : this.mooredParts(nearest) !== undefined
        ? this.takeMoored(nearest)
        : nearest;
    if (!id) return false;
    this.world.patch(PLAYER, Transform, { pos: [...position] });
    const seat = this.freeSeat(id, position);
    if (seat === undefined) {
      this.message = 'Every seat is taken';
      return false;
    }
    if (!mountEntity(this.world, PLAYER, id, seat)) return false;
    const v = this.data(id);
    if (!v) return false;
    this.keepTaken(id, v);
    this.view = 'cockpit';
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.lastSync = -Infinity;
    this.sync(performance.now(), this.observer);
    this.render();
    return true;
  }
  /**
   * Vehicles a viewer boards as a passenger whenever a passenger seat is free, such as a
   * monorail's cars: their driver's seat is for the engineer.
   */
  readonly passengerFirst: Set<string> = new Set();
  /**
   * The seat a viewer takes in `id`: its driver's seat while free (a passenger seat first for
   * {@link passengerFirst} vehicles), else the free passenger seat nearest `position` (or the
   * first). Undefined when every seat is taken.
   */
  freeSeat(id: string, position?: readonly number[]): string | undefined {
    const mount = this.world.get(id, Mountable) ?? this.trafficParts(id)?.mount;
    if (!mount) return undefined;
    const taken = new Set<string>();
    for (const [, mounted] of this.world.query(Mounted))
      if (mounted.vehicle === id) taken.add(mounted.seat);
    const free = mount.seats.filter((seat) => !taken.has(seat.id));
    const driver =
      this.passengerFirst.has(id) && free.some((seat) => seat.role === 'passenger')
        ? undefined
        : free.find((seat) => seat.role === 'driver');
    if (driver) return driver.id;
    if (this.passengerFirst.has(id)) {
      const passengers = free.filter((seat) => seat.role === 'passenger');
      if (passengers.length) free.splice(0, free.length, ...passengers);
    }
    const t = this.world.get(id, Transform);
    if (!position || !t) return free[0]?.id;
    const distance = (point: [number, number, number]): number => {
      const at = vehicleLocalPoint(t, point);
      return Math.hypot(
        at[0] - (position[0] ?? 0),
        at[1] - (position[1] ?? 0),
        at[2] - (position[2] ?? 0),
      );
    };
    return [...free].sort((a, b) => distance(a.position) - distance(b.position))[0]?.id;
  }
  /** Whether the viewer rides `id` (default: whatever they ride) in a passenger seat. */
  ridingAsPassenger(id: string | undefined = this.mountedId): boolean {
    const mounted = this.world.get(PLAYER, Mounted);
    if (!mounted || (id !== undefined && mounted.vehicle !== id)) return false;
    return (
      this.world.get(mounted.vehicle, Mountable)?.seats.find((s) => s.id === mounted.seat)?.role ===
      'passenger'
    );
  }
  /** Reject interaction through a wall, even when a seat is within reach. */
  private reachable(id: string, position: [number, number, number]): boolean {
    this.collision.update(this.root, position[0], position[2], position[1]);
    const parts = this.boardingParts(id);
    if (!parts) return false;
    const { t } = parts;
    const a = new THREE.Vector3(
      position[0] - this.collision.origin.x,
      position[1],
      position[2] - this.collision.origin.z,
    );
    // A boat is boarded at its nearest boarding point, or over the hull nearest the walker.
    const entries = parts.boat
      ? [
          ...(parts.mount?.entries ?? []).map((point) => vehicleLocalPoint(t, point)),
          this.hullPoint(t, parts.v.spec, parts.mount, position),
        ]
      : undefined;
    const boarding = entries
      ?.slice()
      .sort(
        (a, b) =>
          Math.hypot(a[0] - position[0], a[1] - position[1], a[2] - position[2]) -
          Math.hypot(b[0] - position[0], b[1] - position[1], b[2] - position[2]),
      )[0];
    const target = new THREE.Vector3(
      (boarding?.[0] ?? t.pos[0]) - this.collision.origin.x,
      boarding?.[1] ?? t.pos[1] + 1,
      (boarding?.[2] ?? t.pos[2]) - this.collision.origin.z,
    );
    const distance = a.distanceTo(target);
    const wall = this.collision.octree.rayIntersect(new THREE.Ray(a, target.sub(a).normalize()));
    if (wall && wall.distance < distance - 0.15) {
      this.message = 'Move closer to the door';
      return false;
    }
    return true;
  }
  private exitEnvironment(actor: string): VehicleEnvironment {
    const id = this.world.get(actor, Mounted)?.vehicle;
    const t = id ? this.world.get(id, Transform) : undefined;
    if (!id || !t || !this.isBoat(id)) return this.environment;
    return {
      ...this.environment,
      groundHeight: (x, z) => {
        const ground = this.sampleHeight(x, z);
        if (ground === undefined) return undefined;
        const ray = new THREE.Ray(
          new THREE.Vector3(
            x - this.collision.origin.x,
            t.pos[1] + (this.data(id)?.spec.height ?? 2) + 2,
            z - this.collision.origin.z,
          ),
          new THREE.Vector3(0, -1, 0),
        );
        const hit = this.collision.octree.rayIntersect(ray);
        return hit ? Math.max(ground, hit.position.y) : ground;
      },
    };
  }
  /**
   * Leave the mounted vehicle by the kernel's rules (`unmountEntity`): stopped, by a door with
   * open ground beside it, else on the nearest open ground around a road vehicle. A road vehicle
   * that has held still (see {@link HELD_STILL_SECONDS}) is let go of as a wreck when its state
   * reports speed it is not moving at, or when asked again within {@link CLIMB_OUT_SECONDS} of
   * finding no way out, so a crashed car can always be left. Returns where the viewer stands, or
   * undefined with {@link message} saying why not.
   */
  exit(): [number, number, number] | undefined {
    this.message = '';
    const id = this.mountedId;
    const transform = id ? this.world.get(id, Transform) : undefined;
    if (transform)
      this.collision.update(this.root, transform.pos[0], transform.pos[2], transform.pos[1]);
    const state = id !== undefined ? this.world.get(id, VehicleState) : undefined;
    const road =
      id !== undefined && !this.isBoat(id) && this.world.get(id, Vehicle)?.spec.rail === undefined;
    const still = road && this.heldStill();
    const reported = Math.hypot(state?.speed ?? 0, state?.lateralSpeed ?? 0);
    const wreck = still && (reported > 0.7 || this.clock - this.blockedAt <= CLIMB_OUT_SECONDS);
    if (!unmountEntity(this.world, PLAYER, this.exitEnvironment(PLAYER), { wreck })) {
      if (Math.abs(this.speed) > 0.7 && !still) {
        this.message = this.ridingAsPassenger()
          ? 'Wait for the train to stop'
          : state?.freeBody !== undefined
            ? 'Wait for it to come to rest'
            : 'Brake to a stop before exiting';
        return undefined;
      }
      // A boat with nothing to step off onto: asked again, its driver goes over the side.
      const side = id !== undefined && this.isBoat(id) ? this.overboardPoint(id) : undefined;
      if (
        id !== undefined &&
        side !== undefined &&
        this.clock - this.blockedAt <= CLIMB_OUT_SECONDS
      )
        return this.overboard(id, side);
      this.blockedAt = this.clock;
      this.message = still
        ? 'Doors blocked — try again to climb out'
        : id !== undefined && this.isBoat(id)
          ? side !== undefined
            ? 'Come alongside a dock or the shore to step off — again to swim'
            : 'Come alongside a dock or the shore to step off'
          : 'Exit blocked — move to an open space';
      return undefined;
    }
    this.forgetMotion();
    return this.world.get(PLAYER, Transform)?.pos;
  }
  /**
   * Where the driver of boat `id` goes into the water over its side, at the water's surface: beside
   * their seat, on its side first, in open water clear of docks, walls and other hulls (a bed a
   * wader stands on is no obstacle). Undefined while the boat is not at rest, or where neither
   * side has room.
   */
  private overboardPoint(id: string): [number, number, number] | undefined {
    const t = this.world.get(id, Transform);
    const spec = this.world.get(id, Boat)?.spec;
    const status = this.world.get(id, BoatState);
    if (
      t === undefined ||
      spec === undefined ||
      status === undefined ||
      status.waitingForWater ||
      Math.hypot(...status.velocity) > 0.7 ||
      Math.abs(status.yawRate) > 0.1
    )
      return undefined;
    const mounted = this.world.get(PLAYER, Mounted);
    const seat = this.world.get(id, Mountable)?.seats.find((s) => s.id === mounted?.seat);
    const first = (seat?.position[0] ?? 0) >= 0 ? 1 : -1;
    this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
    for (const sign of [first, -first]) {
      const [x, , z] = vehicleLocalPoint(t, [
        sign * (spec.width / 2 + OVERBOARD_STEP),
        0,
        seat?.position[2] ?? 0,
      ]);
      const water = this.boatEnvironment.waterAt(x, z);
      if (!water) continue;
      const start = new THREE.Vector3(
        x - this.collision.origin.x,
        water.height - 1.2,
        z - this.collision.origin.z,
      );
      const capsule = new Capsule(start, start.clone().add(new THREE.Vector3(0, 1.2, 0)), 0.3);
      const hit = this.collision.octree.capsuleIntersect(capsule);
      if (hit && hit.normal.y < 0.7) continue;
      // Nor past a wall or a dock's side between the hull and that water (a body the capsule
      // stands wholly inside is not found by it).
      const from = new THREE.Vector3(
        t.pos[0] - this.collision.origin.x,
        water.height + 0.3,
        t.pos[2] - this.collision.origin.z,
      );
      const to = start.clone().setY(from.y);
      const wall = this.collision.octree.rayIntersect(
        new THREE.Ray(from, to.clone().sub(from).normalize()),
      );
      if (wall && wall.distance < from.distanceTo(to) + 0.3) continue;
      const person = new OBB(
        new THREE.Vector3(x, water.height - 0.5, z),
        new THREE.Vector3(0.32, 0.9, 0.32),
      );
      if (this.intersectsObstacle(person, id)) continue;
      if (
        [...this.bodiesNear(x, z, x, z, 1)].some(
          ([other, ot, v, s]) =>
            other !== id && person.intersectsOBB(this.vehicleBox(ot.pos, s.yaw, v.spec)),
        )
      )
        continue;
      return [x, water.height, z];
    }
    return undefined;
  }
  /**
   * Leave boat `id` over its side at `point` (see {@link overboardPoint}). A driver leaves it
   * anchored there, as stepping off does; a passenger leaves the helm to whoever has it.
   */
  private overboard(id: string, point: [number, number, number]): [number, number, number] {
    const seat = this.world.get(PLAYER, Mounted)?.seat;
    const driver =
      this.world.get(id, Mountable)?.seats.find((s) => s.id === seat)?.role !== 'passenger';
    this.world.remove(PLAYER, Mounted);
    this.world.patch(PLAYER, Transform, {
      pos: [...point],
      rot: vehicleRotation(this.state(id)?.yaw ?? 0, 0, 0),
    });
    if (driver) this.world.set(id, BoatInput, { throttle: 0, steering: 0, anchor: true });
    this.world.emit('vehicle-unmounted', { actor: PLAYER, vehicle: id });
    this.forgetMotion();
    return [...point];
  }
  /** Out of the vehicle: the next one boarded (even this one again) starts a fresh track. */
  private forgetMotion(): void {
    this.motion = { vehicle: undefined, samples: [] };
    this.blockedAt = -Infinity;
    this.pushedStill = 0;
  }
  /** Whether the mounted vehicle has moved less than {@link HELD_STILL_METERS} for a while. */
  private heldStill(): boolean {
    const { vehicle, samples } = this.motion;
    const last = samples[samples.length - 1];
    const first = samples[0];
    if (vehicle === undefined || vehicle !== this.mountedId || !last || !first) return false;
    if (last.at - first.at < HELD_STILL_SECONDS) return false;
    return samples.every(
      (sample) =>
        Math.hypot(
          (sample.pos[0] ?? 0) - (last.pos[0] ?? 0),
          (sample.pos[1] ?? 0) - (last.pos[1] ?? 0),
          (sample.pos[2] ?? 0) - (last.pos[2] ?? 0),
        ) <= HELD_STILL_METERS,
    );
  }
  /** Note where the mounted vehicle is now, keeping just over {@link HELD_STILL_SECONDS} of it. */
  private recordMotion(dt: number): void {
    this.clock += Math.max(0, Number.isFinite(dt) ? dt : 0);
    const id = this.mountedId;
    if (id !== this.motion.vehicle) this.motion = { vehicle: id, samples: [] };
    const pos = id !== undefined ? this.world.get(id, Transform)?.pos : undefined;
    if (pos === undefined) return;
    const samples = this.motion.samples;
    samples.push({ at: this.clock, pos: [pos[0], pos[1], pos[2]] });
    // Keep the last sample at or before the window's start, so the window is always spanned.
    while (samples.length > 2 && (samples[1]?.at ?? 0) <= this.clock - HELD_STILL_SECONDS)
      samples.shift();
  }
  /**
   * Step any mounted entity (a passenger, or a host's own character) out of its car or aircraft by
   * the kernel's rules: the vehicle stopped, an exit with open ground beside it, no wall or vehicle
   * in the way. Returns where it stands, or undefined when it cannot leave yet.
   */
  unmount(actor: string): [number, number, number] | undefined {
    const vehicle = this.world.get(actor, Mounted)?.vehicle;
    if (vehicle === undefined) return undefined;
    const transform = this.world.get(vehicle, Transform);
    if (transform)
      this.collision.update(this.root, transform.pos[0], transform.pos[2], transform.pos[1]);
    if (!unmountEntity(this.world, actor, this.exitEnvironment(actor))) return undefined;
    const pos = this.world.get(actor, Transform)?.pos;
    return pos === undefined ? undefined : [pos[0], pos[1], pos[2]];
  }
  /**
   * One frame: settle standing cars, apply the driver's input to the mounted car, step a private
   * world (a shared world is stepped once per frame by its owner, see {@link step}) and pose the
   * models.
   */
  toggleActuators(presses: Readonly<Record<string, number>>): void {
    const id = this.mountedId;
    const spec = id ? this.world.get(id, Vehicle)?.spec : undefined;
    if (!id || !spec) return;
    const input = this.world.get(id, VehicleInput) ?? IDLE_VEHICLE_INPUT;
    const actuators = { ...input.actuators };
    for (const [name, count] of Object.entries(presses)) {
      if (spec.actuators?.[name] && count % 2 === 1) actuators[name] = !actuators[name];
    }
    this.world.set(id, VehicleInput, { ...input, actuators });
  }
  /**
   * What is wrong with a road vehicle: how many of its parts have broken off, and whether it is
   * off its wheels (on its side or roof, or tumbling). Undefined for no such car; a boat reports
   * nothing wrong.
   */
  damage(id: string): { broken: number; overturned: boolean } | undefined {
    const state = this.world.get(id, VehicleState);
    if (state === undefined)
      return this.world.has(id, Boat) ? { broken: 0, overturned: false } : undefined;
    let broken = 0;
    for (const part of Object.values(state.damage ?? {})) if (part.detached === true) broken++;
    return { broken, overturned: state.freeBody !== undefined };
  }
  /**
   * What is wrong with a road vehicle, part by part, in the form {@link restoreDamage} takes
   * back: each damaged part's integrity and whether it broke off. Undefined for no such car, and
   * for one with no damaged part.
   */
  damageState(id: string): { parts: Record<string, AircraftPartDamage> } | undefined {
    const state = this.world.get(id, VehicleState);
    if (state?.damage === undefined) return undefined;
    const parts: Record<string, AircraftPartDamage> = {};
    for (const [part, damage] of Object.entries(state.damage))
      parts[part] = { integrity: damage.integrity, detached: damage.detached };
    return Object.keys(parts).length > 0 ? { parts } : undefined;
  }
  /**
   * Put part damage a host saved ({@link damageState}) back on a road vehicle: each named part
   * its integrity, those that broke off left off (no debris falls). It stands on its wheels:
   * being off them is not kept. Parts its type does not have are ignored. False for no such car.
   */
  restoreDamage(
    id: string,
    saved: { parts?: Readonly<Record<string, AircraftPartDamage>> },
  ): boolean {
    const state = this.world.get(id, VehicleState);
    const spec = this.world.get(id, Vehicle)?.spec;
    if (state === undefined || spec === undefined) return false;
    const known = new Set((spec.collisionParts ?? []).map((part) => part.id));
    const damage: Record<string, AircraftPartDamage> = {};
    for (const [part, value] of Object.entries(saved.parts ?? {})) {
      if (!known.has(part) || !Number.isFinite(value.integrity)) continue;
      damage[part] = {
        integrity: Math.min(1, Math.max(0, value.integrity)),
        detached: value.detached === true,
      };
    }
    if (Object.keys(damage).length === 0) return true;
    this.world.set(id, VehicleState, { ...state, damage: { ...state.damage, ...damage } });
    return true;
  }
  /**
   * Set a stopped road vehicle back on its wheels if it has come to rest off them, and restore
   * its broken parts, where it lies, whether or not anyone is aboard. False when nothing was
   * wrong or it is still moving.
   */
  repair(id: string): boolean {
    // Off its wheels it is still tumbling or sliding until its free body rests (as
    // `rightVehicle` judges it): its wheel speed says nothing then, so parts wait too.
    const body = this.world.get(id, VehicleState)?.freeBody;
    if (
      body !== undefined &&
      (Math.hypot(...body.velocity) > 0.7 || Math.hypot(...body.omega) > 0.5)
    )
      return false;
    const righted = rightVehicle(this.world, id, this.environment);
    return repairVehicle(this.world, id) || righted;
  }
  /**
   * {@link repair} the mounted road vehicle, or {@link rerail} what lies around a rail vehicle (the
   * recover key).
   */
  recover(): boolean {
    const id = this.mountedId;
    if (id === undefined) return false;
    if (this.world.get(id, Vehicle)?.spec.rail !== undefined) return this.rerail(id).length > 0;
    return this.repair(id);
  }
  /**
   * How the car the player drives handles ({@link handling}); undefined outside a car: a cycle, a
   * boat and a train handle one way, and a passenger has no say.
   */
  get carHandling(): VehicleHandling | undefined {
    const id = this.mountedId;
    const spec = id === undefined ? undefined : this.world.get(id, Vehicle)?.spec;
    if (spec === undefined || spec.cycle !== undefined || spec.rail !== undefined) return undefined;
    return this.ridingAsPassenger(id) ? undefined : this.handling;
  }
  /**
   * Step {@link handling} on by `presses` of the handling key (`NavigationInput.handling`): from
   * `sport` to `assisted`, `direct` and back to `sport`, at any speed. Every car the player drives
   * from then on handles that way. Returns the new one, or undefined, changing nothing, outside a
   * car ({@link carHandling}).
   */
  switchHandling(presses = 1): VehicleHandling | undefined {
    const from = this.carHandling;
    if (from === undefined || !(presses > 0)) return undefined;
    const order = Object.keys(HANDLING_LABELS) as VehicleHandling[];
    this.handling = order[(order.indexOf(from) + Math.floor(presses)) % order.length] ?? from;
    return this.handling;
  }
  /**
   * Clear a derailment: every rail car lying at rest off its track within `radius` meters of rail
   * car `id` is lifted back onto the nearest free track, `id` itself first, then from the nearest
   * out. Returns the ids re-railed; none while they still slide.
   */
  rerail(id: string, radius = 500): string[] {
    const from = this.world.get(id, Transform)?.pos;
    if (from === undefined) return [];
    const wrecks: { id: string; distance: number }[] = [];
    for (const [other, t, state] of this.world.query(Transform, VehicleState)) {
      if (state.derailed === undefined) continue;
      const distance = Math.hypot(t.pos[0] - from[0], t.pos[2] - from[2]);
      if (distance <= radius) wrecks.push({ id: other, distance });
    }
    wrecks.sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
    return rerailVehicles(
      this.world,
      wrecks.map((wreck) => wreck.id),
      this.environment,
    );
  }
  /**
   * Set a stopped road vehicle down at world X/Z, nose along `yaw`, upright and at rest, where it
   * fits under open sky clear of walls and other cars (`EarthView.recover` puts a stuck car on the
   * nearest road this way). Its damage stays ({@link repair} mends). False for a boat or a rail
   * vehicle, one still moving, or a spot it does not fit.
   */
  relocate(id: string, x: number, z: number, yaw: number): boolean {
    const spec = this.world.get(id, Vehicle)?.spec;
    if (spec === undefined || this.isBoat(id) || spec.rail !== undefined) return false;
    const ground = this.sampleHeight(x, z);
    if (ground === undefined) return false;
    this.collision.update(this.root, x, z, ground);
    if (!this.openSky(x, z, ground) || !this.canOccupy([x, ground, z], yaw, spec, id)) return false;
    if (!placeVehicle(this.world, id, this.environment, x, z, yaw)) return false;
    // A new place: the held-still track and the pushing start again.
    if (id === this.mountedId) {
      this.motion = { vehicle: id, samples: [] };
      this.pushedStill = 0;
    }
    return true;
  }
  /**
   * Whether the rider of skis or a snowboard is in the middle of a hard push, or starts one with
   * `dig`: a host that holds a resting vehicle on its brake lets go for it. False on anything else.
   */
  pushingOff(dig = false): boolean {
    const id = this.mountedId;
    if (id === undefined || this.world.get(id, Vehicle)?.spec.runners?.dig === undefined)
      return false;
    return dig || this.world.get(id, VehicleState)?.stroke !== undefined;
  }
  /**
   * Drive the mounted vehicle and step the world this facade owns. `lean` (-1..1, right
   * positive) is the rider's own on a cycle or a board: a ridden machine's steering asks for a
   * lean, so it adds to the steering there; on skis or a snowboard it is a hard turn round a
   * planted pole (`VehicleInputData.pivot`). Every other vehicle ignores it.
   */
  update(dt: number, driver: VehicleInputData, lean = 0): void {
    this.settleSpawned();
    const id = this.mountedId;
    // Held where it stands until its model shows (see `unshown`).
    const input =
      id !== undefined && this.unshown.has(id)
        ? {
            ...driver,
            throttle: 0,
            steering: 0,
            brake: true,
            handbrake: true,
            dig: false,
            pivot: 0,
            skid: 0,
          }
        : driver;
    if (id && this.data(id)) {
      // A rail car's leader reads the ground for the whole train: keep the collision
      // neighborhood around it when riding further back.
      const t = this.world.get(this.world.get(id, Coupled)?.leader ?? id, Transform);
      if (t) this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
      if (this.isBoat(id))
        driveBoat(this.world, PLAYER, {
          throttle: input.brake
            ? Math.abs(this.speed) > 0.15
              ? -Math.sign(this.speed)
              : 0
            : input.throttle,
          steering: input.steering,
          anchor: input.handbrake === true,
        });
      else {
        const machine = this.world.get(id, Vehicle)?.spec;
        const ridden =
          lean !== 0 && Number.isFinite(lean) && machine?.cycle
            ? machine.runners
              ? { ...input, pivot: Math.max(-1, Math.min(1, (input.pivot ?? 0) + lean)) }
              : { ...input, steering: Math.max(-1, Math.min(1, input.steering + lean)) }
            : input;
        const filtered = this.inputFilters.reduce((value, filter) => filter(id, value), ridden);
        const spec = this.world.get(id, Vehicle)?.spec;
        driveVehicle(this.world, PLAYER, {
          ...(spec !== undefined && spec.cycle === undefined && spec.rail === undefined
            ? { controlMode: this.handling }
            : {}),
          ...filtered,
          actuators: { ...this.world.get(id, VehicleInput)?.actuators, ...filtered.actuators },
        });
      }
    }
    if (this.ownsWorld) this.step(dt);
    this.recordMotion(dt);
    this.trackPushing(dt, input);
    this.render();
  }
  /** Count the seconds the driver pushes a road vehicle that holds still (see {@link blocked}). */
  private trackPushing(dt: number, input: VehicleInputData): void {
    const id = this.mountedId;
    const road =
      id !== undefined && !this.isBoat(id) && this.world.get(id, Vehicle)?.spec.rail === undefined;
    if (road && Math.abs(input.throttle) >= BLOCKED_PUSH && this.heldStill())
      this.pushedStill += Math.max(0, Number.isFinite(dt) ? dt : 0);
    else this.pushedStill = 0;
  }
  /** Advance the world by `dt` seconds in fixed ticks (the shared world's owner calls this). */
  step(dt: number): void {
    // At most three ticks per frame: below 20 FPS the world runs slow instead of spending each
    // slow frame catching up, which made the next frame slower still.
    this.accumulator = Math.min(
      this.accumulator + Math.min(0.1, Math.max(0, dt)),
      this.world.dt * 3,
    );
    while (this.accumulator >= this.world.dt) {
      this.world.step();
      this.accumulator -= this.world.dt;
    }
  }
  /**
   * Let a host adjust the driver's input to the mounted vehicle each frame (a train held against
   * standing cars, say). Returns a function that removes the filter.
   */
  addInputFilter(filter: (id: string, input: VehicleInputData) => VehicleInputData): () => void {
    this.inputFilters.push(filter);
    return () => {
      const index = this.inputFilters.indexOf(filter);
      if (index >= 0) this.inputFilters.splice(index, 1);
    };
  }
  /**
   * Rail vehicles standing in yards and on sidings of the shown terrain (as of the last
   * {@link sync}), where they stand: trains stop short of them. One a driver took away is left
   * out once it has moved.
   */
  parkedRailCars(): VehiclePlacement[] {
    return this.railParked.filter((p) => {
      const t = this.world.get(p.id, Transform);
      return t === undefined || Math.hypot(t.pos[0] - p.position[0], t.pos[2] - p.position[2]) < 1;
    });
  }
  /** Whether `id` was spawned here with `retain` (it survives release and forced exits). */
  isOwned(id: string): boolean {
    return this.owned.has(id);
  }
  /** A car's world position, kernel yaw (0 faces +Z), speed (m/s) and whether the viewer drives it. */
  pose(
    id: string,
  ):
    | { position: [number, number, number]; yaw: number; speed: number; occupied: boolean }
    | undefined {
    const t = this.world.get(id, Transform);
    const state = this.state(id);
    if (!t || !state) {
      const moored = this.mooredParts(id)?.moored;
      return moored === undefined
        ? undefined
        : { position: [...moored.position], yaw: moored.yaw, speed: 0, occupied: false };
    }
    return {
      position: [t.pos[0], t.pos[1], t.pos[2]],
      yaw: state.yaw,
      speed: state.speed,
      occupied: this.mountedId === id,
    };
  }
  /** Restore a named type recipe, clearing any custom instance color (a host's markings stay). */
  setLivery(id: string, selected: string): void {
    const vehicle = this.data(id);
    const source = vehicle && this.types.components(vehicle.kind).livery;
    // A named preset resets instance tinting, including when reselecting the same preset.
    const data = markLivery(
      selectLivery(
        (source as import('@bendyline/molen-schema').LiveryData | undefined) ??
          this.world.get(id, Livery),
        selected,
      ),
      this.world.get(id, Livery)?.markings,
    );
    this.world.set(id, Livery, data);
    this.active.get(id)?.setLivery(data);
  }
  /**
   * Put a host's artwork on a car by role (its type's livery `roles`), over whatever it wears;
   * none takes it off. False when its type carries no livery.
   */
  setMarkings(
    id: string,
    markings: readonly import('@bendyline/molen-schema').LiveryRoleMarking[] | undefined,
  ): boolean {
    const livery = this.world.get(id, Livery);
    if (!livery) return false;
    const data = markLivery(livery, markings);
    this.world.set(id, Livery, data);
    this.active.get(id)?.setLivery(data);
    return true;
  }
  /** The livery variant `id` wears, when its type carries liveries. */
  liveryOf(id: string): string | undefined {
    return this.world.get(id, Livery)?.selected;
  }

  /** Repaint a car's `paintMaterial` (its `vehicle.color`): the loaded model now, later loads too. */
  setColor(id: string, color: string): void {
    const v = this.data(id);
    if (!v) return;
    if (this.isBoat(id)) this.world.set(id, Boat, { ...v, color } as BoatData);
    else this.world.set(id, Vehicle, { ...v, color } as VehicleData);
    const visual = this.active.get(id);
    const livery = this.world.get(id, Livery);
    if (livery) {
      const tinted = tintLivery(livery, color);
      this.world.set(id, Livery, tinted);
      visual?.setLivery(tinted);
      return;
    }
    if (visual === undefined) return;
    const tint = new THREE.Color(color);
    visual.object.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials)
        if (material.name === v.visual.paintMaterial && 'color' in material)
          (material as THREE.MeshStandardMaterial).color.copy(tint);
    });
  }
  /**
   * Keep standing spawned cars on the ground: a car added while only coarse terrain had streamed
   * would otherwise sit under (or float over) the finer surface that replaces it, since the
   * vehicle step only follows the ground while moving.
   */
  private settleSpawned(): void {
    const now = performance.now();
    if (now - this.lastSettle < 200) return;
    this.lastSettle = now;
    for (const id of this.spawned) {
      if (this.isBoat(id)) continue;
      const t = this.world.get(id, Transform);
      const state = this.world.get(id, VehicleState);
      const spec = this.world.get(id, Vehicle)?.spec;
      if (!t || !state || !spec || Math.abs(state.speed) > 0.2 || !state.grounded) continue;
      // A car off the plane of its road (on a bank too steep to drive, or overturned) lies
      // where its own body put it.
      if (state.freeBody !== undefined) continue;
      // Rail vehicles stand on the track the kernel laid them on.
      if (state.track !== undefined || this.world.has(id, Coupled)) continue;
      // Or lie where a derailment left them.
      if (state.derailed !== undefined) continue;
      // Walking around a parked car must refresh its collision neighborhood too. Otherwise a
      // stale road mesh can keep it floating after terrain refinement until it is driven again.
      this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
      const sin = Math.sin(state.yaw);
      const cos = Math.cos(state.yaw);
      // From the car's own height, as the kernel's step reads it. From the sampled terrain, the
      // ray started under a road on a fill more than 0.65 m above that terrain (a lakeshore road
      // at Low to Balanced detail) and dropped a car taken out of traffic through the road.
      const heights = [spec.wheelbase / 2, -spec.wheelbase / 2].flatMap((z) =>
        (spec.cycle ? [0, 0] : [-spec.wheelTrack / 2, spec.wheelTrack / 2]).map((x) =>
          this.support(t.pos[0] + cos * x + sin * z, t.pos[2] - sin * x + cos * z, t.pos[1]),
        ),
      );
      if (heights.some((height) => height === undefined)) continue;
      const [fl, fr, rl, rr] = heights as [number, number, number, number];
      // A car on struts stands where its springs hold it over the ground, not on it.
      const support = (fl + fr + rl + rr) / 4 + (state.bodyHeave ?? 0);
      const pitch = Math.atan2((rl + rr - fl - fr) / 2, spec.wheelbase);
      const roll = spec.cycle ? 0 : Math.atan2((fr + rr - fl - rl) / 2, spec.wheelTrack);
      if (
        Math.abs(support - t.pos[1]) < 0.001 &&
        Math.abs(pitch - state.pitch) < 0.001 &&
        Math.abs(roll - state.roll) < 0.001
      )
        continue;
      this.world.patch(id, Transform, {
        pos: [t.pos[0], support, t.pos[2]],
        rot: vehicleRotation(
          state.yaw,
          pitch + (state.bodyPitch ?? 0),
          roll + (state.bodyRoll ?? 0),
        ),
      });
      this.world.patch(id, VehicleState, { pitch, roll, vy: 0 });
    }
    // The neighborhood is one car's at a time. Leave it with the car somebody has just got out
    // of, which the kernel steps until it is at rest: with another spawned car's, far off, it
    // had the bare terrain under it between two passes and the pavement at each, and bounced
    // from one to the other for good.
    for (const id of this.retained) {
      if (id === this.mountedId || !this.settling(id)) continue;
      const t = this.world.get(id, Transform);
      if (t) this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
      break;
    }
  }
  /** Whether a road vehicle nobody drives still moves: rolling, on its springs, or a door. */
  private settling(id: string): boolean {
    const state = this.world.get(id, VehicleState);
    const spec = this.world.get(id, Vehicle)?.spec;
    if (state === undefined || spec === undefined || spec.rail !== undefined) return false;
    // The kernel brings a car's body exactly to rest, and leaves a cycle's all but there.
    const still = spec.cycle === undefined ? 0 : 1e-5;
    return (
      state.speed !== 0 ||
      Math.abs(state.bodyHeaveRate ?? 0) > still ||
      Math.abs(state.bodyPitchRate ?? 0) > still ||
      Math.abs(state.bodyRollRate ?? 0) > still ||
      !actuatorsSettled(
        spec.actuators,
        state.actuators,
        this.world.get(id, VehicleInput)?.actuators,
      )
    );
  }
  /** Move loaded models to their simulated poses and animate wheels and steering. */
  /**
   * Draw the vehicles and boats a recording put in this world (a playback view: see
   * `mountEarthView`'s `playback`). Nothing is spawned, synced or stepped: the nearest recorded
   * vehicles within {@link PRESENT_RADIUS} of `camera` get their models, the terrain's parked
   * cars are hidden where a model draws them or the recording moved them from their bay, and every
   * model is posed from the world. Call it each frame after the clip is applied, in place of
   * `sync`, `update` and `render`. `now` is the host's clock, milliseconds.
   */
  present(camera: readonly [number, number, number], now: number): void {
    if (this.disposed) return;
    this.presenting = true;
    this.observer = [camera[0], camera[1], camera[2]];
    if (now - this.presentedAt >= PRESENT_SELECT_MS || now < this.presentedAt) {
      this.presentedAt = now;
      const distance = (pos: readonly number[]): number =>
        Math.hypot((pos[0] ?? 0) - camera[0], (pos[1] ?? 0) - camera[1], (pos[2] ?? 0) - camera[2]);
      const candidates = [
        ...this.world.query(Transform, Vehicle).without(AmbientAgent),
        ...this.world.query(Transform, Boat).without(AmbientAgent),
      ]
        .map(([id, t, v]) => ({ id, vehicle: v, distance: distance(t.pos) }))
        .filter(({ distance: d }) => d < PRESENT_RADIUS)
        .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id))
        .slice(0, PRESENT_MODELS);
      this.nearby = new Set(candidates.map(({ id }) => id));
      for (const [id, controller] of this.loading) if (!this.nearby.has(id)) controller.abort();
      for (const [id, visual] of this.active) {
        if (this.nearby.has(id) && this.world.exists(id)) continue;
        visual.dispose();
        this.active.delete(id);
      }
      for (const { id, vehicle } of candidates) void this.activate(id, vehicle);
    } else {
      // Between choices, drop models whose vehicles left the recording.
      for (const [id, visual] of this.active) {
        if (this.world.exists(id)) continue;
        visual.dispose();
        this.active.delete(id);
      }
    }
    // The terrain's parked cars: hidden where a model draws one, or where the recording moved
    // it from its bay (driven away), so it is never drawn twice or left behind.
    const placements = new Map<string, VehiclePlacement>();
    const batches = new Set<THREE.Mesh>();
    for (const group of taggedTerrainObjects('parked-vehicles')) {
      if (!shownUnder(group, this.root)) continue;
      for (const p of (group.userData.vehicles ?? []) as VehiclePlacement[])
        if (!placements.has(p.id)) placements.set(p.id, p);
      group.traverseVisible((object) => {
        if ((object as THREE.Mesh).isMesh && object.userData.vehicleIds)
          batches.add(object as THREE.Mesh);
      });
    }
    const shown = new Set<string>();
    for (const mesh of batches) {
      const ids = mesh.userData.vehicleIds as string[];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i] as string;
        const at = this.world.get(id, Transform)?.pos;
        const bay = placements.get(id)?.position;
        const moved =
          at !== undefined &&
          bay !== undefined &&
          Math.hypot(at[0] - (bay[0] ?? 0), at[1] - (bay[1] ?? 0), at[2] - (bay[2] ?? 0)) > 0.5;
        const hide = this.active.has(id) || moved || shown.has(id);
        setParkedVehicleHidden(mesh, i, hide);
        if (!hide) shown.add(id);
      }
    }
    this.render();
  }

  /** Vehicle models still loading (a playback waits for them before a frame is final). */
  get presentPending(): number {
    let ahead = 0;
    for (const entry of this.preloaded.values()) if (!entry.done) ahead++;
    return this.loading.size + ahead;
  }

  /**
   * Build vehicle or boat `id`'s model before a playback reaches the moment it appears, so it is
   * drawn from its first frame (see `EarthAircraft.preloadPresent`): `vehicle`, `livery` and
   * `glass` as the recording holds them. Kept out of the scene until `present` takes it; counted in
   * `presentPending` meanwhile. Once per id.
   */
  preloadPresent(
    id: string,
    vehicle: VehicleData | BoatData,
    livery?: Parameters<typeof createVehicleVisual>[2],
    glass?: Parameters<typeof createVehicleVisual>[3],
  ): void {
    if (this.disposed || this.preloaded.has(id) || this.active.has(id) || this.loading.has(id))
      return;
    const entry: { kind: string; visual?: VehicleVisual; done: boolean } = {
      kind: vehicle.kind,
      done: false,
    };
    this.preloaded.set(id, entry);
    const wanted = (): boolean => !this.disposed && this.preloaded.get(id) === entry;
    void this.loadModel(vehicle.kind)
      .then(
        async (model) => {
          if (!wanted()) return;
          entry.visual = createVehicleVisual(model, vehicle, livery, glass);
          const casting = castInParts(entry.visual, vehicle);
          if (casting !== undefined) await casting;
        },
        (error: unknown) => {
          this.message = `Vehicle model could not load: ${String(error)}`;
        },
      )
      .finally(() => {
        entry.done = true;
        if (!wanted() && entry.visual !== undefined) {
          entry.visual.dispose();
          entry.visual = undefined;
        }
      });
  }

  /** Whether vehicle or boat `id`'s model is drawn now (a playback seats its riders only then). */
  drawsModel(id: string): boolean {
    return this.active.has(id);
  }

  render(): void {
    const seated = this.view === 'cockpit' ? this.mountedId : undefined;
    // Vehicles someone sits at the wheel of: only these show their reversing lamps (a car left
    // in reverse keeps its gear, but its lamps go out when the driver gets out).
    const driven = new Set<string>();
    for (const [, mounted] of this.world.query(Mounted))
      if (
        this.world
          .get(mounted.vehicle, Mountable)
          ?.seats.some((seat) => seat.id === mounted.seat && seat.role === 'driver')
      )
        driven.add(mounted.vehicle);
    for (const [id, visual] of this.active) {
      const t = this.world.get(id, Transform),
        state = this.state(id);
      if (!t || !state) continue;
      visual.object.position.fromArray(t.pos);
      visual.object.quaternion.fromArray(t.rot);
      visual.updateShadows(id === seated ? this.shadowTexel : undefined);
      const input = this.world.get(id, BoatInput) ?? this.world.get(id, VehicleInput);
      // As the step brakes: the brake key, or the gas held against the way it rolls.
      const driving = this.world.get(id, VehicleInput);
      const braking =
        driving !== undefined && !this.world.has(id, Boat)
          ? vehicleBrakeApplied(
              driving,
              state.speed,
              this.world.get(id, Vehicle)?.spec.cycle !== undefined,
              typeof state.paddle === 'number' ? state.paddle : 0,
            )
          : 0;
      const reversing =
        driving !== undefined &&
        !this.world.has(id, Boat) &&
        vehicleReversing(
          driven.has(id) ? driving : undefined,
          state as VehicleStateData,
          this.world.get(id, Vehicle)?.spec.cycle !== undefined,
        );
      visual.update(
        state.steer,
        typeof state.wheelAngle === 'number' ? state.wheelAngle : 0,
        {
          speed: state.speed,
          heading: state.yaw,
          pitch: state.pitch,
          roll: state.roll,
          throttle: input?.throttle,
          brake: braking,
          reverse: reversing ? 1 : 0,
          bodyRoll: typeof state.bodyRoll === 'number' ? state.bodyRoll : 0,
          bodyPitch: typeof state.bodyPitch === 'number' ? state.bodyPitch : 0,
          bodyHeave: typeof state.bodyHeave === 'number' ? state.bodyHeave : 0,
          ...wheelTravelSignals(state.wheelTravel),
          pedalAngle: typeof state.pedalAngle === 'number' ? state.pedalAngle : 0,
          ...readModelSignals(this.data(id)?.visual.interior?.sources, (name) =>
            this.world.get(id, { name }),
          ),
          ...readModelSignals(this.data(id)?.visual.animation?.sources, (name) =>
            this.world.get(id, { name }),
          ),
        },
        this.world.tick / this.world.tickRate,
        this.world.get(id, GlassState),
        this.world.get(id, VehicleState),
      );
      const spec = this.world.get(id, Vehicle)?.spec;
      if (spec?.rail) this.swivelTrucks(id, visual, spec.rail.truckCenters, state.yaw);
      if (this.world.has(id, Boat)) this.trimSails(visual, state as BoatStateData);
    }
    this.paintMap();
    this.driveCluster();
    this.followDriving();
  }
  /** The chase camera's answer to the driving, and what the tires leave, for the ticks just run. */
  private followDriving(): void {
    const ticks = this.world.tick - this.drivenTick;
    if (ticks === 0) return;
    // Set back or far ahead (a replay, another world state): carry on from here.
    const first = this.drivenTick < 0 || ticks < 0 || ticks > this.world.tickRate;
    this.drivenTick = this.world.tick;
    const dt = first ? 0 : ticks / this.world.tickRate;
    const id = this.mountedId;
    const state = id === undefined ? undefined : this.world.get(id, VehicleState);
    if (first || id !== this.chased) this.chaseMotion.reset();
    this.chased = id;
    if (state !== undefined) this.chaseMotion.update(state, dt);
    if (this.tireEffects === undefined) return;
    if (first) this.tireEffects.clear();
    const subjects: TireEffectsSubject[] = [];
    for (const [other, transform, vehicle, driven] of this.world.query(
      Transform,
      Vehicle,
      VehicleState,
    )) {
      if (other !== id && driven.wheelSlide === undefined) continue;
      const subject = this.tireSubject(other, transform.pos, vehicle.spec, driven);
      if (subject) subjects.push(subject);
    }
    const weather = weatherOf(this.world);
    const falling = weather === undefined ? undefined : resolveWeather(weather).precipitation;
    this.tireEffects.update(subjects, dt, {
      wet: falling?.kind === 'rain' ? Math.min(1, 0.4 + falling.intensity) : 0,
      wind: weather?.atmosphere?.windVelocity ?? NO_WIND,
    });
  }
  /** A car's four tires on the road under them; undefined for one without wheels on struts. */
  private tireSubject(
    id: string,
    pos: readonly number[],
    spec: VehicleSpec,
    state: VehicleStateData,
  ): TireEffectsSubject | undefined {
    const { wheelLoad } = state;
    if (wheelLoad === undefined || spec.cycle !== undefined || spec.rail !== undefined)
      return undefined;
    const sin = Math.sin(state.yaw);
    const cos = Math.cos(state.yaw);
    const slope = Math.tan(state.pitch);
    const bank = Math.tan(state.roll);
    const base = (pos[1] ?? 0) - (state.bodyHeave ?? 0);
    const quarter = (spec.mass * 9.81) / 4;
    const width = Math.max(0.16, Math.min(0.4, 0.2 + 0.6 * (spec.wheelRadius - 0.31)));
    const snowy = (state.snowDepth ?? 0) > 0.01;
    const wheels = wheelLoad.map((load, i) => {
      const left = (i % 2 === 0 ? 0.5 : -0.5) * spec.wheelTrack;
      const ahead = (i < 2 ? 0.5 : -0.5) * spec.wheelbase;
      const x = (pos[0] ?? 0) + sin * ahead + cos * left;
      const z = (pos[2] ?? 0) + cos * ahead - sin * left;
      const y = base - ahead * slope + left * bank + (state.wheelRoad?.[i] ?? 0);
      const surface = snowy ? 'snow' : this.surfaceUnder(x, z, y)?.kind;
      return {
        x,
        y,
        z,
        width,
        slide: state.wheelSlide?.[i] ?? 0,
        // Off the plane of its road (in the air, over on its side) it marks nothing.
        load: state.freeBody === undefined && state.grounded ? load / quarter : 0,
        ...(surface !== undefined ? { surface } : {}),
      };
    });
    const across = state.lateralSpeed ?? 0;
    return {
      id,
      yaw: state.yaw,
      pitch: state.pitch,
      roll: state.roll,
      velocity: [sin * state.speed + cos * across, cos * state.speed - sin * across],
      wheels,
    };
  }
  /**
   * Set a sailboat's sails under way and furl them at rest (see {@link SAIL_SET_SPEED}), and trim a
   * rigged model's to the wind: the boom and jib to leeward, the cloth full, flat or flogging.
   */
  private trimSails(visual: VehicleVisual, state: BoatStateData): void {
    const speed = Math.abs(state.speed);
    let sails = this.sails.get(visual);
    if (sails === undefined) {
      sails = [];
      visual.object.traverse((node) => {
        const mesh = node as THREE.Mesh;
        if (!mesh.isMesh) return;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        if (materials.some((material) => /sail-cloth/.test(material.name))) sails?.push(mesh);
      });
      this.sails.set(visual, sails);
    }
    for (const sail of sails)
      sail.visible = sail.visible ? speed > SAIL_FURL_SPEED : speed > SAIL_SET_SPEED;
    const rig = this.rigOf(visual);
    if (rig === null) return;
    const time = this.world.tick / this.world.tickRate;
    rig.target = sails.some((sail) => sail.visible) ? this.sailTarget(state) : undefined;
    const pose = rig.trimmer.update(rig.target, time - rig.time, time);
    rig.time = time;
    const parts: [SailRigPart | undefined, number, number][] = [
      [rig.main, pose.main, pose.mainCamber],
      [rig.jib, pose.jib, pose.jibCamber],
    ];
    for (const [part, angle, camber] of parts) {
      if (part === undefined) continue;
      // A positive angle swings the sail to port (+x): about the luff, which points up, that is
      // a negative turn.
      part.node.quaternion.copy(part.base).multiply(SAIL_TURN.setFromAxisAngle(part.axis, -angle));
      // Never quite flat: a zero scale would leave the cloth without normals.
      const across = Math.abs(camber) < 0.03 ? (camber < 0 ? -0.03 : 0.03) : camber;
      for (const wrap of part.camber) wrap.scale.x = across;
    }
  }
  /** A boat model's sail rig, built once: null for a model without `sail-main` or `sail-jib`. */
  private rigOf(visual: VehicleVisual): SailRig | null {
    let rig = this.rigs.get(visual);
    if (rig !== undefined) return rig;
    const main = visual.object.getObjectByName('sail-main');
    const jib = visual.object.getObjectByName('sail-jib');
    rig =
      main === undefined && jib === undefined
        ? null
        : {
            ...(main !== undefined ? { main: sailRigPart(main) } : {}),
            ...(jib !== undefined ? { jib: sailRigPart(jib) } : {}),
            trimmer: new SailTrimmer(),
            time: this.world.tick / this.world.tickRate,
          };
    this.rigs.set(visual, rig);
    return rig;
  }
  /** The wind over the deck as the sails see it (the boost's extra pace is not sailed). */
  private sailTarget(state: BoatStateData): SailTrimTarget {
    const wind = this.windAt?.();
    const boost = boostSpeedMultiplier(state.boosted);
    return sailTrimTarget(
      [wind?.[0] ?? 0, wind?.[2] ?? 0],
      [state.velocity[0] / boost, state.velocity[1] / boost],
      state.yaw,
    );
  }
  /**
   * How boat `id`'s sails are drawing (`furled` when not set) and the wind they trim to, for a
   * HUD; undefined for a boat whose model has no sail rig, or whose model has not shown yet.
   */
  sailStatus(id: string): EarthSailStatus | undefined {
    const visual = this.active.get(id);
    const rig = visual === undefined ? undefined : this.rigs.get(visual);
    if (rig === undefined || rig === null) return undefined;
    const wind = this.windAt?.();
    const [x, z] = [wind?.[0] ?? 0, wind?.[2] ?? 0];
    const speed = Math.hypot(x, z);
    // Air moving toward bearing b blows from b + π; east is +X, north -Z.
    const from = speed > 0 ? (Math.atan2(-x, z) + 2 * Math.PI) % (2 * Math.PI) : 0;
    const target = rig.target;
    return {
      state: target?.state ?? 'furled',
      ...(target !== undefined
        ? { apparentWindAngle: target.apparentAngle, apparentWindSpeed: target.apparentSpeed }
        : {}),
      windFrom: from,
      windSpeed: speed,
    };
  }
  /**
   * Keep the moving map on the mounted road vehicle's centre screen, or the boat's chart plotter
   * (taken off on leaving), and paint it from the seat.
   */
  private paintMap(): void {
    if (this.mapScreen === undefined) return;
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.active.get(id);
    const transform = id === undefined ? undefined : this.world.get(id, Transform);
    const boat = id === undefined ? undefined : this.world.get(id, Boat);
    if (boat !== undefined) {
      // A chart at the helm, with the speed and course the boat makes over the ground.
      const helm = this.world.get(id as string, BoatState);
      this.mapScreen.update(
        visual?.object,
        (model) => findHelmChartDisplay(model, { eye: boat.spec.driverEye }),
        transform !== undefined && helm !== undefined
          ? {
              x: transform.pos[0],
              z: transform.pos[2],
              yaw: helm.yaw,
              speed: Math.hypot(helm.velocity[0], helm.velocity[1]),
              ground: helm.velocity,
            }
          : undefined,
        this.view === 'cockpit',
        {
          zoom: 'sea',
          street: false,
          chart: { maxSpeed: boat.spec.maxSpeed },
          distanceUnit: 'nm',
        },
      );
      return;
    }
    const state = id === undefined ? undefined : this.world.get(id, VehicleState);
    const spec = id === undefined ? undefined : this.world.get(id, Vehicle)?.spec;
    this.mapScreen.update(
      visual?.object,
      (model) =>
        // Road vehicles only: a train's desk is not a car's screen.
        spec !== undefined && spec.rail === undefined && spec.cycle === undefined
          ? findVehicleCenterDisplay(model, { eye: spec.driverEye })
          : undefined,
      transform !== undefined && state !== undefined
        ? { x: transform.pos[0], z: transform.pos[2], yaw: state.yaw, speed: state.speed }
        : undefined,
      this.view === 'cockpit',
    );
  }
  /**
   * Keep live gauges on the mounted road car's instrument cluster (a numbered speedometer on the
   * left, a working tachometer on the right; taken off on leaving), and turn their needles.
   */
  private driveCluster(): void {
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.active.get(id);
    const spec = id === undefined ? undefined : this.world.get(id, Vehicle)?.spec;
    const model =
      spec !== undefined && spec.rail === undefined && spec.cycle === undefined
        ? visual?.object
        : undefined;
    if (this.cluster !== undefined && this.cluster.model !== model) {
      this.cluster.gauges?.dispose();
      this.cluster = undefined;
    }
    if (model === undefined || spec === undefined) return;
    if (this.cluster === undefined) {
      const found = findVehicleCluster(model, { eye: spec.driverEye });
      const gauges =
        found === undefined
          ? undefined
          : createVehicleClusterGauges(model, found, {
              maxSpeed: spec.maxSpeed,
              unit: this.clusterUnit,
              ...(spec.powertrain !== undefined ? { powertrain: spec.powertrain } : {}),
            });
      this.cluster = { model, ...(gauges !== undefined ? { gauges } : {}) };
    }
    const state = this.world.get(id as string, VehicleState);
    if (state === undefined) return;
    this.cluster.gauges?.update(
      {
        speed: state.speed,
        ...(state.rpm !== undefined ? { rpm: state.rpm } : {}),
        ...(state.gear !== undefined ? { gear: state.gear } : {}),
        ...(state.engineLoad !== undefined ? { load: state.engineLoad } : {}),
      },
      this.view === 'cockpit',
    );
  }
  /**
   * Turn a rail car's `truck-front` and `truck-rear` nodes to the track under them: on a curve
   * the trucks follow the rails while the body spans the chord between them.
   */
  private swivelTrucks(id: string, visual: VehicleVisual, truckCenters: number, yaw: number): void {
    let nodes = this.trucks.get(visual);
    if (nodes === undefined) {
      nodes = {
        front: visual.object.getObjectByName('truck-front'),
        rear: visual.object.getObjectByName('truck-rear'),
      };
      this.trucks.set(visual, nodes);
    }
    if (nodes.front === undefined && nodes.rear === undefined) return;
    const coupled = this.world.get(id, Coupled);
    const track = this.world.get(coupled?.leader ?? id, VehicleState)?.track;
    const trail = track?.trail;
    if (trail === undefined || trail.length < 6) return;
    const offset = coupled?.offset ?? 0;
    // A turned car's front truck is the one toward the rear of the train, and it faces back.
    const turned = (coupled ?? track)?.turned === true;
    const half = turned ? -truckCenters / 2 : truckCenters / 2;
    // Track direction at a point on the trail, smoothed over 4 m of its 2 m samples.
    const turn = (s: number): number => {
      const ahead = trailAt(trail, s - 2);
      const behind = trailAt(trail, s + 2);
      const along =
        Math.atan2(ahead.x - behind.x, ahead.z - behind.z) - yaw + (turned ? Math.PI : 0);
      return Math.max(-0.35, Math.min(0.35, Math.atan2(Math.sin(along), Math.cos(along))));
    };
    if (nodes.front) nodes.front.rotation.y = turn(offset - half);
    if (nodes.rear) nodes.rear.rotation.y = turn(offset + half);
  }
  cameraPose(): VehicleCameraPose | undefined {
    const id = this.mountedId;
    if (!id) return undefined;
    const transform = this.world.get(id, Transform),
      vehicle = this.data(id);
    if (!transform || !vehicle) return undefined;
    // A passenger sees from their own seat (the driver's eye is the spec's).
    const mounted = this.world.get(PLAYER, Mounted);
    const seat = this.world
      .get(id, Mountable)
      ?.seats.find((s) => s.id === mounted?.seat && s.role === 'passenger');
    const eye = seat ? { driverEye: seat.position, length: vehicle.spec.length } : vehicle.spec;
    const state = this.world.get(id, VehicleState);
    const { spec } = vehicle;
    // Behind a car on its wheels the camera stands on the road and answers what the car does.
    const chase =
      state !== undefined &&
      state.wheelLoad !== undefined &&
      state.freeBody === undefined &&
      !('cycle' in spec && spec.cycle !== undefined);
    return vehicleCameraPose(transform, eye, {
      ...(chase && state !== undefined
        ? {
            chase: this.chaseMotion.pose,
            road: vehicleRotation(state.yaw, state.pitch, state.roll),
          }
        : {}),
      view: this.view,
      lookYaw: this.lookYaw,
      lookPitch: this.lookPitch,
      obstructionDistance: (from, to) => {
        const start = new THREE.Vector3().fromArray(from).sub(this.collision.origin);
        const direction = new THREE.Vector3()
          .fromArray(to)
          .sub(new THREE.Vector3().fromArray(from))
          .normalize();
        const hit = this.collision.octree.rayIntersect(new THREE.Ray(start, direction));
        return hit ? hit.distance : undefined;
      },
    });
  }
  /**
   * The driven vehicle or boat as a camera outside it needs it (the Earth view's flyby): its base
   * pose, its velocity in m/s along its heading (backward in reverse, so a camera waits behind
   * it) and its size.
   */
  flybySubject():
    | {
        id: string;
        transform: { pos: [number, number, number]; rot: [number, number, number, number] };
        velocity: [number, number, number];
        size: { length: number; span: number; height: number };
      }
    | undefined {
    const id = this.mountedId;
    if (!id) return undefined;
    const transform = this.world.get(id, Transform),
      vehicle = this.data(id);
    if (!transform || !vehicle) return undefined;
    // Local +Z is forward.
    const [x, y, z, w] = transform.rot;
    const speed = this.speed;
    return {
      id,
      transform,
      velocity: [
        2 * (x * z + w * y) * speed,
        2 * (y * z - w * x) * speed,
        (1 - 2 * (x * x + y * y)) * speed,
      ],
      size: { length: vehicle.spec.length, span: vehicle.spec.width, height: vehicle.spec.height },
    };
  }
  /** A vehicle's or boat's entity type id, e.g. `molen.entities.vehicle.sedan`. */
  typeOf(id: string): string | undefined {
    return this.data(id)?.kind ?? this.mooredParts(id)?.moored.type;
  }
  label(id: string): string {
    const v = this.data(id) ?? this.trafficParts(id)?.vehicle ?? this.mooredParts(id)?.boat;
    return v ? v.spec.label : 'Vehicle';
  }
  /** The spec's name-free label and body style, present only where the type declares them. */
  genericIdentity(id: string): { genericLabel?: string; bodyStyle?: string } {
    const spec = this.data(id)?.spec as { genericLabel?: string; bodyStyle?: string } | undefined;
    return {
      ...(spec?.genericLabel !== undefined ? { genericLabel: spec.genericLabel } : {}),
      ...(spec?.bodyStyle !== undefined ? { bodyStyle: spec.bodyStyle } : {}),
    };
  }
  /**
   * Put the car's number plates on its fresh model: its region's, with a serial drawn from the
   * traffic agent it was taken from (so it keeps its plate) or else from its own id.
   */
  private dressPlates(id: string, visual: VehicleVisual, vehicle: VehicleData | BoatData): void {
    if (this.plates === undefined || !('plates' in vehicle.visual)) return;
    const t = this.world.get(id, Transform);
    if (t === undefined) return;
    const agent = this.promotions.get(id)?.components.ambientAgent as TrafficCar | undefined;
    this.plates.dress(visual, vehicle.visual.plates, {
      seed: agent?.seed ?? id,
      x: t.pos[0],
      z: t.pos[2],
    });
  }
  /** Load `id`'s model and show it; after a failure, not before its next try is due at `now`. */
  private async activate(
    id: string,
    vehicle: VehicleData | BoatData,
    now = performance.now(),
  ): Promise<void> {
    if (this.loading.has(id) || this.active.has(id)) return;
    if (now < (this.retries.get(id)?.at ?? 0)) return;
    // Built ahead for a playback (`preloadPresent`): taken as it appears; still building, waited for.
    const ahead = this.preloaded.get(id);
    if (ahead !== undefined && ahead.kind === vehicle.kind) {
      if (!ahead.done) return;
      this.preloaded.delete(id);
      if (ahead.visual !== undefined) {
        if (
          this.disposed ||
          !this.world.exists(id) ||
          (!this.retained.has(id) && !this.nearby.has(id))
        ) {
          ahead.visual.dispose();
          return;
        }
        this.install(id, ahead.visual, vehicle);
        return;
      }
    }
    // Explicit boarding/spawning takes priority; background parking never floods the network.
    if (id !== this.mountedId && !this.owned.has(id) && this.loading.size >= 2) return;
    const controller = new AbortController();
    this.loading.set(id, controller);
    try {
      const model = await this.loadModel(vehicle.kind, controller.signal);
      const visual = createVehicleVisual(
        model,
        this.data(id) ?? vehicle,
        this.world.get(id, Livery),
        this.world.get(id, Glass),
      );
      const casting = castInParts(visual, vehicle);
      if (casting !== undefined) await casting;
      if (
        this.disposed ||
        controller.signal.aborted ||
        !this.world.exists(id) ||
        (!this.retained.has(id) && !this.nearby.has(id))
      ) {
        visual.dispose();
        return;
      }
      this.install(id, visual, vehicle);
    } catch (error) {
      if (controller.signal.aborted) return;
      const failed = this.retries.get(id);
      const reason = `Vehicle model could not load: ${String(error)}`;
      if (failed === undefined) console.error(reason);
      // A taken traffic car stays traffic, and a moored boat moored, rather than become an
      // invisible double.
      if (
        (this.promotions.get(id)?.shown === false || this.berths.has(id)) &&
        id !== this.mountedId
      ) {
        this.message = reason;
        this.remove(id);
        return;
      }
      const wait = Math.min(MODEL_RETRY_MAX_MS, (failed?.wait ?? MODEL_RETRY_MS / 2) * 2);
      const said = `${reason}. Trying again…`;
      this.retries.set(id, { at: performance.now() + wait, wait, said });
      this.message = said;
    } finally {
      this.loading.delete(id);
    }
  }
  /** Put a loaded model in the scene for vehicle `id`. */
  private install(id: string, visual: VehicleVisual, vehicle: VehicleData | BoatData): void {
    this.dressPlates(id, visual, this.data(id) ?? vehicle);
    this.object.add(visual.object);
    this.active.set(id, visual);
    // It shows: nothing holds it any more, and what was said about its loading is over.
    this.unshown.delete(id);
    this.claimed.delete(id);
    if (this.message === loadingMessage(vehicle) || this.message === this.retries.get(id)?.said)
      this.message = '';
    this.retries.delete(id);
    this.showPromoted(id);
    // A taken moored boat's model shows: nothing is drawn at its berth from now on.
    const berth = this.berths.get(id);
    if (berth !== undefined) this.moorings?.()?.setBerth(berth, 'away');
    if (!this.presenting) {
      this.lastSync = -Infinity;
      this.sync(performance.now(), this.observer);
    }
    this.render();
  }

  dispose(): void {
    this.disposed = true;
    for (const controller of this.loading.values()) controller.abort();
    for (const entry of this.preloaded.values()) entry.visual?.dispose();
    this.preloaded.clear();
    // The screen and gauges first: they are children of a model disposed next.
    this.mapScreen?.dispose();
    this.cluster?.gauges?.dispose();
    this.cluster = undefined;
    for (const v of this.active.values()) v.dispose();
    this.active.clear();
    for (const view of this.speedometer?.views ?? []) view.dispose();
    this.speedometer = undefined;
    this.object.removeFromParent();
    this.collision.clear();
    this.tireEffects?.dispose();
  }
}

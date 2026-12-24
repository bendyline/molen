// Flyable aircraft for an Earth view: entity types with an `aircraft` component (the entities pack
// ships a P-51D and an OH-6) spawned into the vehicles' ECS world, flown by the kernel's assisted
// flight model against streamed terrain, resident buildings, cars and each other, and drawn from
// their authored GLBs. Hosts spawn one where they like — on the ground, or already flying at a
// chosen speed — board it, and read a status for their HUD. A spawn draws its model once that has
// loaded; a host boarding the pilot at once `stage`s the model first and spawns when it is ready,
// so nobody flies an aircraft that is not there yet.

import { MOVING_CASTERS, readModelSignals, type ShadowSubject } from '@bendyline/molen-client';
import {
  type AircraftCameraPose,
  type AircraftCockpitSession,
  type AircraftHardwareInput,
  type AircraftInstrumentView,
  AircraftLightCrew,
  type AircraftLightsVisual,
  AircraftPointerAxes,
  AircraftThrottleRamp,
  AircraftTrimWheel,
  type AircraftVisual,
  aircraftCameraPose,
  aircraftLightSituation,
  aircraftObstacleContacts,
  aircraftReheatDetent,
  applyAircraftControl,
  applyAircraftHardware,
  createAircraftInstrumentViews,
  createAircraftVisual,
  PilotMotion,
  type PilotMotionOverrides,
  pilotMotionSample,
} from '@bendyline/molen-client/aircraft';
import type { ConsoleAircraftSubject } from '@bendyline/molen-client/console';
import { WalkCollision } from '@bendyline/molen-client/navigation';
import { findCockpitMapDisplay } from '@bendyline/molen-client/vehicles';
import {
  Aircraft,
  type AircraftAutopilotTarget,
  type AircraftCollisionProbe,
  type AircraftContact,
  AircraftInput,
  AircraftState,
  aircraftApproach,
  aircraftAutopilot,
  aircraftCollisionParts,
  aircraftCollisionProbes,
  aircraftEngineRpm,
  aircraftEngines,
  aircraftTotalFuelFlow,
  flyAircraft,
  IDLE_AIRCRAFT_INPUT,
  initialAircraftState,
  installAircraft,
  levelFlightAngleOfAttack,
  refuelAircraft,
} from '@bendyline/molen-kernel/aircraft';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import {
  Mounted,
  mountEntity,
  stepActuators,
  unmountEntity,
  Vehicle,
  type VehicleEnvironment,
  vehicleLocalPoint,
  vehicleRotation,
} from '@bendyline/molen-kernel/vehicles';
import {
  sampleAtmosphere,
  Transform,
  type TransformData,
  type World,
  weatherOf,
} from '@bendyline/molen-kernel/world';
import {
  type AircraftData,
  type AircraftInputData,
  type AircraftLightGroup,
  type AircraftPartDamage,
  type AircraftSpec,
  type AircraftStateData,
  aircraftLightGroupOn,
  aircraftLightGroups,
  aircraftPilotEye,
  type LiveryData,
  type VehicleSpec,
} from '@bendyline/molen-schema';
import {
  AIRPORT_SHOULDER_GRADE,
  type AirportShoulder,
  isTerrainGroundDrape,
  sampleAirportPavement,
  sampleAirportSupport,
} from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { Livery, markLivery, selectLivery } from './liveries';
import { EarthMapScreen, type EarthMovingMap } from './moving-map';
import type { EarthEjectionSeat } from './parachute';
import { ShadowSubjects } from './shadow-subjects';

/** The actor that boards vehicles; shared with {@link EarthVehicles}. */
const PLAYER = 'world-player';
/** Playback (see `present`): recorded aircraft within this many meters of the camera get models. */
const PRESENT_RADIUS = 6000;
/** Playback: at most this many recorded aircraft models, nearest first. */
const PRESENT_MODELS = 12;
/** Speed (m/s), about a jog, above which a wreck is still moving: ejected from, not climbed out of. */
const WRECK_EXIT_SPEED = 5;
/** Throttle/collective travel per second at full lever input. */
const POWER_RATE = 0.22;
/** Height (m) above the terrain beyond which a wheel is flying, and pavement shoulders are not read. */
const SHOULDER_CLEARANCE = 2;
/**
 * Meters between a parked aircraft's origin and the terrain or pavement under it within which it
 * stands on that ground (and follows it as it streams in: `followGround`). At rest on its wheels
 * or skids the origin is on the ground; a rooftop helipad or a deck is meters above it.
 */
const STANDING_TOLERANCE = 0.5;

/** Height (m) above the ground beyond which no car can touch an airframe's collision probes. */
const CAR_CLEARANCE = 8;

export interface EarthAircraftOptions {
  /** The vehicles' ECS world, so cars and aircraft share one pilot, seat follower and tick. */
  world: World;
  /** Scene parent for aircraft models (the streamed terrain root). */
  root: THREE.Object3D;
  /** Terrain height at world X/Z, or undefined while it is still streaming. */
  sampleHeight: (x: number, z: number, y?: number) => number | undefined;
  /** Load an aircraft model by entity type id, e.g. from the entities content pack. */
  loadModel: (id: string) => Promise<THREE.Object3D>;
  /** Entity types: aircraft specs, cockpit, seats and sounds. */
  types: TypeLibrary;
  /** Unmounting and exits: the vehicles' environment (support height and exit checks). */
  vehicleEnvironment: VehicleEnvironment;
  /**
   * Shader warm-up for a loaded model (e.g. `renderer.prepareObject`). A model joins the scene
   * once it resolves: drawn first, an aircraft built its few dozen shaders in that frame.
   */
  prepare?: (object: THREE.Object3D) => Promise<void>;
  /**
   * The pilot's body under load in the cockpit view (see `PilotMotion`): on with its defaults
   * when omitted, `false` turns it off, an object changes its tuning.
   */
  pilotMotion?: boolean | PilotMotionOverrides;
  /**
   * The streamed roads, for a moving map on one of the flown aircraft's displays (wire
   * `map.observer` into the human-features layer): its NAV or map page, or the screen the cockpit's
   * live instruments leave clear (`findCockpitMapDisplay`). Painted in the cockpit view only;
   * cockpits of round gauges show none. Without one the printed displays stay.
   */
  map?: EarthMovingMap;
  /**
   * Work the flown aircraft's light switches by flight phase (`AircraftLightCrew`): beacon with
   * the engine, strobes and landing lights for takeoff and landing, taxi lights on the ground,
   * cabin and logo lights at night. A switch the pilot uses stays as set until the engine is shut
   * down. Default true; false leaves every switch to the pilot.
   */
  autoLights?: boolean;
}

/** Where and how a new aircraft appears. */
export interface EarthAircraftPlacement {
  /** World position of the landing-contact origin. */
  position: [number, number, number];
  /** Compass heading of the nose, radians (0 north, PI/2 east). */
  heading: number;
  /**
   * Start flying: engine running, gear up, at `speed` m/s (default 70 for airplanes, 12 for
   * helicopters) with `power` 0..1 set (default 0.72 airplane, 0.56 helicopter). Omit to start
   * parked with the engine off.
   */
  airborne?: {
    speed?: number;
    power?: number;
    /**
     * `'landing'`: an airplane starts on an approach, wheels and flaps down, on a 3 degree path at
     * 1.3 times its stall speed and the power that holds both. Helicopters and guided aircraft
     * start as they always do.
     */
    configuration?: 'landing';
  };
}

/** A mounted aircraft as a HUD sees it. SI units; angles in radians. */
/** One of the flown aircraft's own cockpit instruments (`EarthView.setInstrumentCanvas`). */
export interface EarthInstrument {
  kind: 'speed' | 'altitude';
  /** A digital readout's units where its conversion names them; a dial's face shows its own. */
  unit?: string;
}

export interface EarthFlightStatus {
  id: string;
  type: string;
  label: string;
  /** The spec's name-free label ('Light helicopter'), for a HUD that must not show the type name. */
  genericLabel?: string;
  model: 'airplane' | 'helicopter';
  /** Air-relative speed, m/s. */
  airspeed: number;
  /** Height of the landing contact above sea level, meters. */
  altitude: number;
  altitudeAGL: number;
  /** m/s, climbing positive. */
  verticalSpeed: number;
  /** Compass heading of the nose (0 north, PI/2 east). */
  heading: number;
  pitch: number;
  roll: number;
  /** Load along the airframe's up axis in g: 1 in level flight, more in a pull. */
  loadFactor: number;
  /** Sideslip in radians, positive with the relative wind from the left (the slip ball). */
  sideslip: number;
  /** Throttle (airplane) or collective (helicopter), 0..1. */
  power: number;
  engine: boolean;
  /** Maximum engine RPM, 0..1. */
  rpm: number;
  /** The gear selection; `gearPosition` is where the gear actually is. */
  gearDown: boolean;
  /** The flap selection; `flapPosition` is where the flaps actually are. */
  flaps: boolean;
  /** Landing gear 0 up and locked … 1 down and locked; between them it is in transit. */
  gearPosition: number;
  /** Flap travel, 0 up … 1 fully down. */
  flapPosition: number;
  /** Actual powered-lift nozzle/nacelle position, 0 forward to 1 vertical. */
  thrustVectorPosition?: number;
  stalled: boolean;
  grounded: boolean;
  crashed: boolean;
  /**
   * Whether the ejection seat would fire now (`EarthAircraft.ejectable`, the Earth view's
   * `eject()`): in flight, or in a wreck still moving. False on the ground intact and in a wreck
   * at rest, which are left the normal way. For a host's own eject control (a button held to
   * eject), shown only while it would fire.
   */
  ejectable: boolean;
  waitingForTerrain: boolean;
  /**
   * The camera: the pilot's seat, behind the aircraft, or (in the Earth view's `vehicleStatus`)
   * the flyby camera beside its path ahead. `EarthAircraft.view` itself is cockpit or chase.
   */
  view: 'cockpit' | 'chase' | 'flyby';
  /**
   * The aircraft's own airspeed and altitude instruments that `EarthView.setInstrumentCanvas`
   * draws, in its order: empty until the model has loaded, and for a cockpit without them.
   */
  instruments: EarthInstrument[];
  /** Fuel remaining and full-tank capacity in kg, for aircraft that carry fuel. */
  fuel?: number;
  fuelCapacity?: number;
  /** Fuel being burned, kg/s, for aircraft that carry fuel: several times more in reheat. */
  fuelFlow?: number;
  /**
   * For an afterburning jet: where reheat begins on the `power` lever (its military-power detent),
   * and the reheat lit, 0..1 (the most of any engine; it takes a moment to light). Read the lever
   * as a pilot does with `aircraftThrottleReading` from `@bendyline/molen-client/aircraft`.
   */
  reheatDetent?: number;
  afterburner?: number;
  /** True while held throttle keys rest against the military-power detent: push again for reheat. */
  throttleCaught?: boolean;
  /** Pre-stall and stalled-wing buffet, 0..1: the cockpit view shakes with it. */
  buffet: number;
  /**
   * The pilot under g, both 0..1: `greyout` under sustained positive g (vision starts to dim
   * near 0.3 and is gone at 1), `redout` under negative g. For a host to dim or tint its view.
   */
  greyout: number;
  redout: number;
  /**
   * The light switch groups the aircraft has (`spec.visual.lights`), each on or off; absent for a
   * type without lamps.
   */
  lights?: Partial<Record<AircraftLightGroup, boolean>>;
  /** What the autopilot is holding, while it flies ({@link EarthAircraft.engageAutopilot}). */
  autopilot?: EarthFlightHold;
}

/** What an airplane's autopilot holds. */
export interface EarthFlightHold {
  /** Compass heading of the nose, radians (0 north, PI/2 east), as `EarthFlightStatus.heading`. */
  heading: number;
  /**
   * Height above the ground, meters, as `EarthFlightStatus.altitudeAGL`. With `altitude`, the
   * least room it keeps over the ground ahead instead.
   */
  height: number;
  /**
   * Meters above sea level to hold instead of a height over the ground: level over hills and
   * valleys, climbing by the ground only where the ground ahead comes within `height` of it. A
   * height over the ground follows the ground up a mountainside at the airplane's best climb, too
   * slow for a peak that rises 600 m in a kilometre; an altitude flies past it at the summit's level.
   */
  altitude?: number;
}

/** Stick travel, 0..1, that takes the airplane back from its autopilot. */
const AUTOPILOT_OVERRIDE = 0.25;
/** Seconds ahead along its path the autopilot reads the ground, to climb before a hillside. */
const AUTOPILOT_LOOK_AHEAD = [1.5, 3, 4.5, 6] as const;
/** The lowest height above the ground an autopilot will hold, meters. */
const AUTOPILOT_FLOOR = 30;
/** The room an altitude keeps over the ground ahead by default, meters. */
const AUTOPILOT_ALTITUDE_ROOM = 60;

/** One frame of pilot intent. Axes are -1..1; switches are presses since the last frame. */
export interface EarthPilotControls {
  actuators?: Record<string, number>;
  /** Nose up positive. */
  pitch: number;
  /** Right bank positive. */
  roll: number;
  /** Right rudder/pedal positive. */
  yaw: number;
  /** Throttle or collective lever movement (more power positive). */
  throttle: number;
  brake: boolean;
  engine?: number;
  gear?: number;
  flaps?: number;
  vector?: number;
  /**
   * Toggles between assisted and direct controls: a helicopter's cyclic (full authority), or an
   * airplane's own control surfaces where it has them and is not fly-by-wire.
   */
  cyclic?: number;
  /** Hardware levers and switch positions (`PilotInput`'s fields of the same names). */
  hardware?: AircraftHardwareInput;
  /** A trim wheel's position, -1..1 (nose up positive), while one is mapped. */
  trim?: number;
  /** Held trim, -1..1 (nose up positive). */
  trimRate?: number;
  /** Where a switch put the parking brake this frame. */
  parkingBrake?: 'on' | 'off';
}

/**
 * Where an aircraft type's model is for a spawn that waits for it ({@link EarthAircraft.stage}):
 * still loading, ready to draw, or failed to load.
 */
export type EarthAircraftStage = 'loading' | 'ready' | 'failed';

/** A model {@link EarthAircraft.stage} loads ahead of its spawn. */
interface StagedAircraft {
  status: EarthAircraftStage;
  /** The visual, once ready and until a spawn takes it. */
  visual?: AircraftVisual;
  /** The livery it was built wearing: the type's own. */
  livery: LiveryData | undefined;
  /** Settles with the visual (undefined when it could not load). */
  done: Promise<AircraftVisual | undefined>;
  /** A spawn took it: the visual is that spawn's, ready or not. */
  taken: boolean;
}

/** A compass heading as the kernel's vehicle yaw (+Z south is yaw 0 in the Earth frame). */
function headingToYaw(heading: number): number {
  return Math.PI - heading;
}

/**
 * Flyable aircraft in an Earth view. Share the {@link EarthVehicles} world so the pilot can move
 * between cars and aircraft, and step that world once per frame after {@link input}.
 */
export class EarthAircraft {
  readonly object: THREE.Group = new THREE.Group();
  /** Cockpit or chase camera for the mounted aircraft. */
  view: 'cockpit' | 'chase' = 'chase';
  lookYaw: number = 0;
  lookPitch: number = 0;
  /** A short explanation when boarding or leaving did not work. */
  message: string = '';
  private readonly world: World;
  private readonly root: THREE.Object3D;
  private readonly sampleHeight: (x: number, z: number, y?: number) => number | undefined;
  private readonly loadModel: (id: string) => Promise<THREE.Object3D>;
  private readonly types: TypeLibrary;
  private readonly vehicleEnvironment: VehicleEnvironment;
  private readonly visuals = new Map<string, AircraftVisual>();
  /** The moving map on one of the flown aircraft's displays, with a map to draw from. */
  private readonly mapScreen: EarthMapScreen | undefined;
  /** Each loaded aircraft's instruments, cropped out of its cockpit when first asked for. */
  private readonly instrumentViews = new WeakMap<AircraftVisual, AircraftInstrumentView[]>();
  private readonly shadowSubjects = new ShadowSubjects<AircraftVisual>();
  private readonly modelLoads = new Map<string, object>();
  /** Models loaded ahead of a spawn ({@link stage}), by type: each is taken by one spawn. */
  private readonly staged = new Map<string, StagedAircraft>();
  private readonly spawned = new Set<string>();
  /** Spawned aircraft a host owns: they survive `release` until removed. */
  private readonly owned = new Set<string>();
  /**
   * Aircraft at rest on the terrain or the airport pavement (airport stands aside): where each came
   * to rest and the height of the ground under it then (`followGround`).
   */
  private readonly standing = new Map<string, { x: number; z: number; ground: number }>();
  private controls: AircraftInputData = { ...IDLE_AIRCRAFT_INPUT };
  /** The stick has been forward since a launch run on foot ({@link carry}). */
  private runHeld = false;
  /** The autopilot's hold and the aircraft it flies: it ends when the pilot is in another. */
  private hold:
    | { id: string; target: AircraftAutopilotTarget; altitude?: number | undefined }
    | undefined;
  /** Works the flown aircraft's light switches; see `EarthAircraftOptions.autoLights`. */
  private readonly lightCrew: AircraftLightCrew;
  /** Artificial-light factor, 0 by day to 1 at night (`setNightFactor`). */
  private night = 0;
  private readonly pointerAxes = new AircraftPointerAxes();
  private cockpitBrake = false;
  /** Held throttle keys catch at an afterburner's military-power detent. */
  private readonly throttleRamp = new AircraftThrottleRamp();
  /** A mapped trim wheel trims while it turns. */
  private readonly trimWheel = new AircraftTrimWheel();
  /**
   * The pilot's body under load: the cockpit eye sinks in a pull, leans under braking and thrust,
   * and the head lags a quick roll. `pilotMotion.configure(false)` turns it off; its `tuning` is
   * live.
   */
  readonly pilotMotion: PilotMotion = new PilotMotion();
  /** The aircraft `pilotMotion` last followed: a change of seat starts it afresh. */
  private pilotSeat: string | undefined;
  /** A moving wreck {@link climbOut} refused once: the next try climbs out anyway. */
  private wreckRefused: string | undefined;
  /**
   * The aircraft last ejected from, flying on without a pilot: its collision neighbourhood follows
   * it (buildings, trees) until it comes to rest, while nobody else is flown.
   */
  private abandoned: string | undefined;

  /** Height of an aircraft's cockpit floor in its own frame, once its model has loaded. */
  cockpitFloor(id: string): number | undefined {
    return this.visuals.get(id)?.cockpit.floor;
  }
  /** Active pilot station for the shared mesh picker and accessible control panel. */
  cockpitSession(): AircraftCockpitSession | undefined {
    return this.view === 'cockpit' ? this.controlSession() : undefined;
  }
  /**
   * The pilot's controls in any view: the cockpit session without its view check, for controls
   * outside the cockpit (the vehicle console's levers in a chase view).
   */
  controlSession(): AircraftCockpitSession | undefined {
    const id = this.mountedId;
    if (!id) return undefined;
    const visual = this.visuals.get(id);
    const spec = this.world.get(id, Aircraft)?.spec;
    if (!visual || !spec) return undefined;
    return {
      id,
      cockpit: visual.cockpit,
      spec,
      input: this.controls,
      state: this.world.get(id, AircraftState),
      change: (change) => {
        if (this.mountedId !== id) return;
        const next = applyAircraftControl(
          this.controls,
          change,
          spec,
          this.world.get(id, AircraftState),
        );
        if (next === this.controls) return;
        this.pointerAxes.set(change);
        if (change.control.action === 'brake') this.cockpitBrake = next.brake;
        this.controls = next;
        flyAircraft(this.world, PLAYER, next);
      },
      release: () => {
        this.pointerAxes.clear();
      },
    };
  }
  private sequence = 0;
  private disposed = false;
  /** Drawing a recording (see `present`): nothing is spawned, flown or written back here. */
  private presenting = false;
  /** Playback models loading, and the type of each model shown, by entity id. */
  private readonly presentLoads = new Map<string, string>();
  private readonly presentTypes = new Map<string, string>();
  /**
   * Models a playback built ahead of the moment their aircraft appears (`preloadPresent`), by
   * entity id: `visual` once built (kept out of the scene until `present` takes it).
   */
  private readonly preloaded = new Map<
    string,
    { type: string; visual?: AircraftVisual; done: boolean }
  >();
  // An airframe moves tens of meters a second: a wide neighborhood rebuilt every 24 m, bounded
  // vertically so the ground far below never enters the tree, rescanned at 5 Hz. Plants collide
  // as their instances' boxes: a forest's leaves made each rebuild a long frame. Shrubs, hedges
  // and saplings do not (`ignoreSoft`): a wingtip over a bush beside a taxiway is not a crash.
  private readonly collision = new WalkCollision({
    ignoreVehicles: true,
    ignoreSoft: true,
    radius: 48,
    rebuildDistance: 24,
    verticalRadius: 40,
    rescanIntervalMs: 200,
    instanceBounds: true,
    // An aircraft stands on the terrain's heights and its airport pavement (`support`); the land
    // cover and paving drawn over them are no obstacle to its propeller (`contacts`).
    drapes: isTerrainGroundDrape,
  });

  /** Entity type ids with an `aircraft` component, e.g. `molen.entities.aircraft.p51d`. */
  static typeIds(types: TypeLibrary): string[] {
    return types.idsWith('aircraft').filter((id) => types.hasComponent(id, 'mountable'));
  }

  /** Types whose definitions are being read (`stage`), so each is read once. */
  private readonly typeLoads = new Map<string, Promise<void>>();

  /** Whether `typeId`'s definition is loaded: `spawn` needs it (`stage` loads it). */
  typeReady(typeId: string): boolean {
    return this.types.isLoaded(typeId);
  }

  private readonly prepare: ((object: THREE.Object3D) => Promise<void>) | undefined;

  constructor(options: EarthAircraftOptions) {
    this.world = options.world;
    this.root = options.root;
    this.sampleHeight = options.sampleHeight;
    this.loadModel = options.loadModel;
    this.types = options.types;
    this.vehicleEnvironment = options.vehicleEnvironment;
    this.prepare = options.prepare;
    this.lightCrew = new AircraftLightCrew({ automatic: options.autoLights ?? true });
    this.mapScreen =
      options.map === undefined
        ? undefined
        : new EarthMapScreen(options.map, { zoom: 'air', street: false });
    if (options.pilotMotion !== undefined) this.pilotMotion.configure(options.pilotMotion);
    this.object.name = 'earth:aircraft';
    this.object.userData[MOVING_CASTERS] = true;
    // It never moves: recomposed every frame, it marked every aircraft under it to be recomputed.
    this.object.matrixAutoUpdate = false;
    this.root.add(this.object);
    installAircraft(this.world, {
      groundHeight: (x, z, y) => this.support(x, z, y),
      contacts: (probes, id) => this.contacts(probes, id),
    });
  }

  /** The terrain beside airport pavement, for how its shoulders slope (`sampleAirportSupport`). */
  private readonly shoulder: AirportShoulder = {
    grade: AIRPORT_SHOULDER_GRADE,
    ground: (x, z) => this.sampleHeight(x, z),
  };

  /**
   * Airport pavement is drawn about half a metre above the terrain, and paved areas (car parks,
   * plazas, a host's paved ramp) 0.3 to 0.42 m: aircraft stand on top of them, and beside them
   * the ground rises to the edge over a few meters instead of meeting it as a ledge
   * (`sampleAirportSupport`). A wheel well above the ground (flying) has no shoulder to ride.
   */
  private support(x: number, z: number, y?: number): number | undefined {
    const ground = this.sampleHeight(x, z, y);
    if (ground === undefined) return undefined;
    const pavement =
      y !== undefined && y > ground + SHOULDER_CLEARANCE
        ? sampleAirportPavement(this.root, x, z, ground)
        : sampleAirportSupport(this.root, x, z, ground, this.shoulder);
    return pavement ?? ground;
  }

  /**
   * How dark it is, 0 by day to 1 at night (`earthNightFactor` of the sun's altitude): lamps
   * glow larger and brighter, and the crew turns on cabin and logo lights. Each frame.
   */
  setNightFactor(factor: number): void {
    this.night = Number.isFinite(factor) ? Math.max(0, Math.min(1, factor)) : 0;
  }

  /** Whether the crew works the light switches (`EarthAircraftOptions.autoLights`). */
  get autoLights(): boolean {
    return this.lightCrew.automatic;
  }
  set autoLights(on: boolean) {
    this.lightCrew.automatic = on;
  }

  /**
   * Leave `id`'s light switches as the crew would with nobody aboard: a parked aircraft goes
   * dark, one flying on (an ejection) keeps its beacon and strobes.
   */
  private leaveLights(id: string): void {
    const spec = this.world.get(id, Aircraft)?.spec;
    const state = this.world.get(id, AircraftState);
    const input = this.world.get(id, AircraftInput);
    if (!spec || !state || !input) return;
    const situation = aircraftLightSituation(spec, state, input, {
      occupied: false,
      night: this.night,
    });
    const actuators = this.lightCrew.leave(spec, input.actuators, situation);
    if (actuators !== input.actuators && actuators !== undefined)
      this.world.set(id, AircraftInput, { ...input, actuators });
  }

  /** An aircraft's lamps as drawn this frame, for the light they throw on the world. */
  lightsOf(id: string): AircraftLightsVisual | undefined {
    return this.visuals.get(id)?.lights;
  }

  /** The aircraft the pilot is in, if any. */
  get mountedId(): string | undefined {
    const id = this.world.get(PLAYER, Mounted)?.vehicle;
    return id !== undefined && this.world.has(id, Aircraft) ? id : undefined;
  }

  /** What the flown airplane's autopilot is holding, or undefined while the pilot flies. */
  get autopilot(): EarthFlightHold | undefined {
    const hold = this.hold;
    if (hold === undefined || hold.id !== this.mountedId) return undefined;
    const turn = 2 * Math.PI;
    return {
      heading: (((Math.PI - hold.target.heading) % turn) + turn) % turn,
      height: hold.target.height,
      ...(hold.altitude !== undefined ? { altitude: hold.altitude } : {}),
    };
  }

  /**
   * Have the autopilot fly the airplane the pilot is in: it holds `hold.heading` and
   * `hold.height` above the ground, each as the airplane has it now where it is not given, with
   * the stick and rudder (`aircraftAutopilot` of `@bendyline/molen-kernel/aircraft`). Power, gear
   * and flaps stay the pilot's. It follows the ground, reading it a few seconds ahead along its
   * path so that it climbs before a hillside, and it knows nothing of what stands on the ground:
   * hold a height that clears the buildings. It ends when the pilot moves the stick, on the
   * ground, in a crash, and with the flight. False, with `message` saying why, on foot, in a
   * helicopter, on the ground or in a wreck.
   */
  engageAutopilot(hold: Partial<EarthFlightHold> = {}): boolean {
    const id = this.mountedId;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    const spec = id !== undefined ? this.world.get(id, Aircraft)?.spec : undefined;
    if (id === undefined || state === undefined || spec === undefined) {
      this.message = 'The autopilot flies an airplane you are in';
      return false;
    }
    if (spec.model !== 'airplane') {
      this.message = 'The autopilot flies airplanes, not helicopters';
      return false;
    }
    if (state.crashed || state.grounded) {
      this.message = state.crashed
        ? 'The autopilot cannot fly a wreck'
        : 'The autopilot takes over in the air';
      return false;
    }
    const altitude =
      hold.altitude !== undefined && Number.isFinite(hold.altitude) ? hold.altitude : undefined;
    this.hold = {
      id,
      target: {
        heading: hold.heading !== undefined ? Math.PI - hold.heading : state.yaw,
        height: Math.max(
          AUTOPILOT_FLOOR,
          hold.height ?? (altitude !== undefined ? AUTOPILOT_ALTITUDE_ROOM : state.altitudeAGL),
        ),
      },
      ...(altitude !== undefined ? { altitude } : {}),
    };
    this.message = '';
    return true;
  }

  /** Give the airplane back to the pilot. */
  disengageAutopilot(): void {
    this.hold = undefined;
  }

  /**
   * The autopilot's stick and rudder this frame, or undefined once it has let go: on the ground,
   * in a wreck, in another aircraft, or with the pilot's hand on the stick.
   */
  private autopilotControls(
    id: string,
    state: AircraftStateData | undefined,
    pitch: number,
    roll: number,
    power: number,
  ): { pitch: number; roll: number; yaw: number } | undefined {
    const hold = this.hold;
    if (hold === undefined) return undefined;
    if (
      hold.id !== id ||
      state === undefined ||
      state.grounded ||
      state.crashed ||
      Math.abs(pitch) > AUTOPILOT_OVERRIDE ||
      Math.abs(roll) > AUTOPILOT_OVERRIDE
    ) {
      this.hold = undefined;
      return undefined;
    }
    // The least clearance over the next seconds of the path: a ridge ahead reads as ground
    // rising now, while there is still room to climb.
    let clearance = state.altitudeAGL;
    const t = this.world.get(id, Transform);
    if (t) {
      for (const seconds of AUTOPILOT_LOOK_AHEAD) {
        const ground = this.sampleHeight(
          t.pos[0] + state.velocity[0] * seconds,
          t.pos[2] + state.velocity[2] * seconds,
        );
        if (ground !== undefined) clearance = Math.min(clearance, t.pos[1] - ground);
      }
    }
    // A sleigh on guidance takes its stick differently from a wing: the autopilot is told.
    const flight = this.world.get(id, Aircraft)?.spec.guidedFlight;
    const guided = flight ? { guided: { flight, power } } : {};
    // An altitude is flown level while the ground ahead leaves room under it; nearer, the
    // ground's own rule climbs it away.
    if (hold.altitude !== undefined && t && clearance >= hold.target.height)
      return aircraftAutopilot(
        state,
        { heading: hold.target.heading, height: hold.altitude },
        { clearance: t.pos[1], ...guided },
      );
    return aircraftAutopilot(state, hold.target, { clearance, ...guided });
  }

  /**
   * Whether the aircraft the pilot is in is drawn: false on foot, and while its model is still
   * loading or failed to load. A view draws its pilot in the chase view only then.
   */
  get mountedDrawn(): boolean {
    const id = this.mountedId;
    return id !== undefined && this.visuals.has(id);
  }

  /**
   * Load `typeId`'s model ahead of a spawn and warm it for drawing (`prepare`, ahead of other
   * waiting work), so a spawn that waits for it draws its aircraft from its first frame. Call it
   * each frame while waiting (it starts one load per type and then only reports): `'loading'`, then
   * `'ready'`, or `'failed'` when the model could not load. The next
   * `spawn(typeId, …, { staged: true })` takes it, ready or not; until then it stays ready here.
   *
   * The type's own definition is read first when the library has not loaded it (an aircraft's is
   * read when one is first wanted, see `readTypeLibrary`): `'loading'` until it has, and a failed
   * read is tried again on the next call. `spawn` needs it loaded (`typeReady`).
   */
  stage(typeId: string): EarthAircraftStage {
    const known = this.staged.get(typeId);
    if (known !== undefined) return known.status;
    if (!this.types.isLoaded(typeId)) {
      if (!this.typeLoads.has(typeId)) {
        const load = this.types.ensure([typeId]).then(
          () => undefined,
          () => undefined,
        );
        this.typeLoads.set(typeId, load);
        void load.then(() => this.typeLoads.delete(typeId));
      }
      return 'loading';
    }
    const livery = this.types.components(typeId).livery as LiveryData | undefined;
    const entry: StagedAircraft = {
      status: 'loading',
      livery,
      done: Promise.resolve(undefined),
      taken: false,
    };
    const alive = (): boolean => !this.disposed;
    const loaded = this.buildVisual(typeId, () => livery, alive, true);
    entry.done = loaded.then(
      (visual) => {
        entry.status = visual !== undefined ? 'ready' : 'failed';
        if (!entry.taken) entry.visual = visual;
        return visual;
      },
      () => {
        entry.status = 'failed';
        return undefined;
      },
    );
    this.staged.set(typeId, entry);
    return entry.status;
  }

  /**
   * Load, build and warm one aircraft visual. `wanted` is asked after the load and again after the
   * warm-up: false skips building it, or disposes it. `urgent` warms it ahead of other waiting
   * work (someone is waiting to board it). Undefined when no longer wanted; rejects on a failed load.
   */
  private async buildVisual(
    typeId: string,
    livery: () => LiveryData | undefined,
    wanted: () => boolean,
    urgent: boolean,
  ): Promise<AircraftVisual | undefined> {
    const data = this.types.component<AircraftData>(typeId, 'aircraft');
    const model = await this.loadModel(typeId);
    if (!wanted()) return undefined;
    const visual = createAircraftVisual(model, data.spec, livery());
    // `prepareObject` reads the root's priority: see the renderer's admission lanes.
    if (urgent) visual.object.userData.admissionPriority = 'urgent';
    try {
      await this.prepare?.(visual.object);
    } catch (error) {
      visual.dispose();
      throw error;
    } finally {
      delete visual.object.userData.admissionPriority;
    }
    if (wanted()) return visual;
    visual.dispose();
    return undefined;
  }

  /**
   * The flown aircraft's model, for `Renderer.setShadowSubject` each frame: a sun shadow map of its
   * own, which travels with it. In the main map, fixed to the ground, the aircraft lands on
   * different texels every frame, and its canopy frame's shade crawled over the panel. `undefined`
   * while no aircraft is flown, and while its model is loading.
   */
  get shadowSubject(): ShadowSubject | undefined {
    const id = this.mountedId;
    return id === undefined ? undefined : this.subjectOf(id);
  }

  /**
   * The aircraft whose pilot's eye is nearest a point within `reach` meters, measured as
   * `shadowSubject` is: for `Renderer.setReflectionSubject` while the walker looks one over.
   * `undefined` when none is that close, and while its model is loading.
   */
  subjectNear(position: [number, number, number], reach: number): ShadowSubject | undefined {
    const id = this.nearest(position, reach);
    return id === undefined ? undefined : this.subjectOf(id);
  }

  /**
   * Aircraft `id`'s model as a shadow subject (see {@link shadowSubject}), with `riders`: bodies
   * drawn elsewhere that sit in it (a playback's seated pilot), measured with it and cast into its
   * map too. `undefined` while it has no model.
   */
  subjectOf(id: string, riders?: readonly THREE.Object3D[]): ShadowSubject | undefined {
    const visual = this.visuals.get(id);
    return visual === undefined
      ? undefined
      : this.shadowSubjects.get(visual, visual.object, riders);
  }

  /**
   * The flown aircraft for the vehicle console (`@bendyline/molen-client/console`): its loaded
   * model and its pilot's controls; `gauges` shows its dials. Undefined until the model loads.
   */
  consoleSubject(gauges: boolean): ConsoleAircraftSubject | undefined {
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.visuals.get(id);
    const aircraft = id === undefined ? undefined : this.world.get(id, Aircraft);
    if (visual === undefined || aircraft === undefined) return undefined;
    return {
      kind: 'aircraft',
      visual,
      spec: aircraft.spec,
      type: aircraft.kind,
      session: () => this.controlSession(),
      gauges,
    };
  }

  /**
   * The flown aircraft's own airspeed and altitude instruments (`createAircraftInstrumentViews`),
   * once its model has loaded; empty for a cockpit without them.
   */
  mountedInstruments(): AircraftInstrumentView[] | undefined {
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.visuals.get(id);
    const spec = id === undefined ? undefined : this.world.get(id, Aircraft)?.spec;
    if (visual === undefined || spec === undefined) return undefined;
    let views = this.instrumentViews.get(visual);
    if (views === undefined) {
      views = createAircraftInstrumentViews({
        model: visual.object,
        spec,
        ...(visual.displays ? { displays: visual.displays } : {}),
      });
      this.instrumentViews.set(visual, views);
    }
    return views;
  }

  /** World position of the mounted aircraft's landing-contact origin. */
  get position(): [number, number, number] | undefined {
    const id = this.mountedId;
    const pos = id !== undefined ? this.world.get(id, Transform)?.pos : undefined;
    return pos === undefined ? undefined : [...pos];
  }

  /** Whether any aircraft overlaps `box` (other than `except`): an obstacle for cars. */
  blocks(box: OBB, except?: string): boolean {
    for (const [id, t, aircraft] of this.world.query(Transform, Aircraft)) {
      if (id === except) continue;
      const spec = aircraft.spec;
      const q = new THREE.Quaternion().fromArray(t.rot);
      const center = new THREE.Vector3(0, spec.height / 2, 0)
        .applyQuaternion(q)
        .add(new THREE.Vector3().fromArray(t.pos));
      const bounds = new OBB(
        center,
        new THREE.Vector3(spec.span / 2, spec.height / 2, spec.length / 2),
        new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)),
      );
      if (box.intersectsOBB(bounds)) return true;
    }
    return false;
  }

  /**
   * Add an aircraft of `typeId`; its model loads in the background. Returns its entity id
   * (`options.id`, or `earth-aircraft-<n>`). With `retain` it stays through `release` until
   * {@link remove}d. With `staged` it takes the model {@link stage} loaded for its type: drawn at
   * once when that is ready, else when it is (a failed one loads again). Throws when the id is
   * already in the world.
   */
  spawn(
    typeId: string,
    placement: EarthAircraftPlacement,
    options: {
      id?: string;
      retain?: boolean;
      livery?: string;
      staged?: boolean;
      /** A host's artwork by role (the type's livery `roles`), over the livery it wears. */
      markings?: readonly import('@bendyline/molen-schema').LiveryRoleMarking[];
    } = {},
  ): string {
    const data = this.types.component<AircraftData>(typeId, 'aircraft');
    const id = options.id ?? `earth-aircraft-${++this.sequence}`;
    if (this.world.exists(id)) throw new Error(`An entity with id ${id} already exists`);
    if (options.retain === true) this.owned.add(id);
    const yaw = headingToYaw(placement.heading);
    const components = this.types.components(typeId);
    if (options.livery !== undefined)
      components.livery = selectLivery(
        components.livery as import('@bendyline/molen-schema').LiveryData | undefined,
        options.livery,
      );
    if (options.markings !== undefined && components.livery)
      components.livery = markLivery(
        components.livery as import('@bendyline/molen-schema').LiveryData,
        options.markings,
      );
    const [x, y, z] = placement.position;
    const parked = placement.airborne === undefined;
    // A parked placement on the terrain stands on the airport pavement drawn just above it.
    const height = parked ? (sampleAirportPavement(this.root, x, z, y) ?? y) : y;
    // The ground under a parked placement as `followGround` reads it, when it stands on it (not
    // on a rooftop or a deck above it).
    const support = parked ? this.support(x, z) : undefined;
    const onGround = support !== undefined && Math.abs(height - support) <= STANDING_TOLERANCE;
    components.transform = { pos: [x, height, z], rot: vehicleRotation(yaw, 0, 0) };
    const parkedVector = (components.aircraftInput as AircraftInputData | undefined)?.thrustVector;
    const input: AircraftInputData = {
      ...IDLE_AIRCRAFT_INPUT,
      ...(parkedVector === undefined ? {} : { thrustVector: parkedVector }),
    };
    // An aircraft parked on the ground starts at rest: gear down, flaps and actuators where its
    // controls leave them, so the flight model leaves it alone from its first tick, and `render`
    // (an airport stand's) or `followGround` (any other) alone seats it on the ground. Settling on
    // its struts instead took the first ticks, and pavement or finer terrain streaming in under it
    // then (the busiest time) was a fall or a step the model counted as a crash: the wreck then
    // sank to its strut ends, or a host's aircraft placed on coarse terrain that finer terrain
    // then put 17 m underground was thrown into the air and came down on its back (a TourCo base
    // after a reload). One placed above the ground (a rooftop, a deck) settles on its own contacts.
    const apron = id.startsWith('apron:');
    const atRest = parked && (apron || onGround);
    components.aircraftState = {
      ...initialAircraftState(yaw),
      ...(parkedVector === undefined ? {} : { thrustVectorPosition: parkedVector }),
      ...(atRest
        ? {
            gearPosition: 1,
            flapPosition: Number(input.flaps),
            ...(data.spec.actuators
              ? { actuators: stepActuators(data.spec.actuators, undefined, input.actuators, 1e6) }
              : {}),
          }
        : {}),
    };
    components.aircraftInput = input;
    this.world.spawnRaw(components, id);
    this.spawned.add(id);
    // It stands on this ground from now: whatever streams in before the first frame is followed.
    if (atRest && !apron && support !== undefined) this.standing.set(id, { x, z, ground: support });
    const modelLoad = {};
    this.modelLoads.set(id, modelLoad);
    if (placement.airborne !== undefined) this.launch(id, data.spec, yaw, placement.airborne);
    const wanted = (): boolean =>
      !this.disposed && this.modelLoads.get(id) === modelLoad && this.world.exists(id);
    const show = (visual: AircraftVisual | undefined, livery: LiveryData | undefined): void => {
      if (visual === undefined) return;
      if (!wanted()) {
        visual.dispose();
        return;
      }
      // Built wearing another livery (a staged model wears the type's own, and `setLivery` or
      // `setMarkings` may have changed it while it loaded): paint it as this aircraft is.
      const wears = this.world.get(id, Livery);
      if (wears?.selected !== livery?.selected || wears?.markings !== livery?.markings)
        visual.setLivery(wears);
      this.visuals.set(id, visual);
      this.object.add(visual.object);
      this.render();
    };
    const staged = options.staged === true ? this.staged.get(typeId) : undefined;
    if (staged !== undefined) {
      this.staged.delete(typeId);
      staged.taken = true;
    }
    if (staged?.visual !== undefined) {
      show(staged.visual, staged.livery);
      return id;
    }
    let built: LiveryData | undefined;
    // This aircraft's own model, in the livery it wears once loaded. Called at once when nothing
    // is staged: the load starts with the spawn.
    const own = (): Promise<AircraftVisual | undefined> =>
      this.buildVisual(
        typeId,
        () => {
          built = this.world.get(id, Livery);
          return built;
        },
        wanted,
        false,
      );
    const visual =
      staged?.status === 'loading'
        ? staged.done.then((ready) => {
            if (ready === undefined) return own();
            built = staged.livery;
            return ready;
          })
        : own();
    void visual
      .then((ready) => show(ready, built))
      .catch((error: unknown) => {
        // The flight model runs regardless; only the picture is missing.
        if (this.modelLoads.get(id) === modelLoad)
          this.message = `Aircraft model could not load: ${String(error)}`;
      });
    return id;
  }

  /** Select a named appearance, including while its model is still loading (a host's markings stay). */
  setLivery(id: string, selected: string): void {
    const data = selectLivery(this.world.get(id, Livery), selected);
    this.world.set(id, Livery, data);
    this.visuals.get(id)?.setLivery(data);
  }

  /**
   * Put a host's artwork on an aircraft by role (its type's livery `roles`), over whatever it
   * wears, including while its model loads; none takes it off. False without a livery.
   */
  setMarkings(
    id: string,
    markings: readonly import('@bendyline/molen-schema').LiveryRoleMarking[] | undefined,
  ): boolean {
    const livery = this.world.get(id, Livery);
    if (!livery) return false;
    const data = markLivery(livery, markings);
    this.world.set(id, Livery, data);
    this.visuals.get(id)?.setLivery(data);
    return true;
  }

  /** The livery variant `id` wears, when its type carries liveries. */
  liveryOf(id: string): string | undefined {
    return this.world.get(id, Livery)?.selected;
  }

  /** Put the pilot in `id`'s seat, wherever the pilot is. False when it is occupied. */
  board(id: string): boolean {
    const t = this.world.get(id, Transform);
    const aircraft = this.world.get(id, Aircraft);
    if (!t || !aircraft) return false;
    // Seat first (mounting needs a stopped aircraft within reach), then restore its motion.
    const state = this.world.get(id, AircraftState);
    const input = this.world.get(id, AircraftInput);
    if (state !== undefined) this.world.set(id, AircraftState, initialAircraftState(state.yaw));
    this.world.patch(PLAYER, Transform, { pos: vehicleLocalPoint(t, aircraft.spec.pilotEye) });
    const mounted = mountEntity(this.world, PLAYER, id);
    if (state !== undefined) this.world.set(id, AircraftState, state);
    if (!mounted) {
      this.message = 'That aircraft is taken';
      return false;
    }
    if (input !== undefined) this.world.set(id, AircraftInput, input);
    // A parked aircraft is boarded with full tanks; one taken over in flight keeps its fuel.
    refuelAircraft(this.world, id);
    this.pointerAxes.clear();
    this.cockpitBrake = false;
    this.wreckRefused = undefined;
    if (this.abandoned === id) this.abandoned = undefined;
    this.controls = { ...(input ?? IDLE_AIRCRAFT_INPUT) };
    this.lightCrew.reset();
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.message = '';
    return true;
  }

  /** Leave the mounted aircraft by the normal rules: landed, stopped and shut down. */
  exit(): [number, number, number] | undefined {
    const id = this.mountedId;
    if (id === undefined) return undefined;
    const t = this.world.get(id, Transform);
    if (t) this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
    if (!unmountEntity(this.world, PLAYER, this.vehicleEnvironment)) {
      this.message = 'Land, stop, and shut down (I) before leaving';
      return undefined;
    }
    this.controls = { ...IDLE_AIRCRAFT_INPUT };
    this.leaveLights(id);
    return this.world.get(PLAYER, Transform)?.pos;
  }

  /**
   * Leave at once, wherever the aircraft is, and remove it if it was spawned here. Returns the
   * point on the ground beneath it (undefined while that ground is unknown).
   */
  release(): [number, number, number] | undefined {
    const id = this.mountedId;
    if (id === undefined) return undefined;
    const t = this.world.get(id, Transform);
    this.world.remove(PLAYER, Mounted);
    this.world.emit('vehicle-unmounted', { actor: PLAYER, vehicle: id });
    this.controls = { ...IDLE_AIRCRAFT_INPUT };
    this.leaveLights(id);
    if (this.spawned.has(id) && !this.owned.has(id)) this.remove(id);
    if (!t) return undefined;
    const ground = this.support(t.pos[0], t.pos[2]);
    return ground === undefined ? undefined : [t.pos[0], ground, t.pos[2]];
  }

  /**
   * Whether the mounted aircraft's seat would fire ({@link eject}): it is flying, or it has crashed
   * and is still moving (falling, or sliding on). False on the ground intact, and in a wreck at
   * rest, which is climbed out of instead.
   */
  get ejectable(): boolean {
    const id = this.mountedId;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    if (state === undefined) return false;
    return state.crashed ? Math.hypot(...state.velocity) > WRECK_EXIT_SPEED : !state.grounded;
  }

  /**
   * Climb out of the mounted aircraft after a crash, where the normal exit ({@link exit}) cannot
   * apply: its engine may not shut down, and it may lie on its side, in the trees or on a roof. A
   * wreck at rest is left at once; one still reporting speed only on a second try, since a wreck
   * caught in something can report speed it does not have. Its engines are cut and its brakes
   * held, and it stays where it lies. Returns the cockpit's x/z at the height the airframe rests,
   * for the host to stand the pilot on open ground beside it; undefined (with {@link message})
   * when the aircraft has not crashed or the wreck is still moving.
   */
  climbOut(): [number, number, number] | undefined {
    const id = this.mountedId;
    const t = id !== undefined ? this.world.get(id, Transform) : undefined;
    const aircraft = id !== undefined ? this.world.get(id, Aircraft) : undefined;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    if (id === undefined || !t || !aircraft || !state?.crashed) return undefined;
    if (Math.hypot(...state.velocity) > WRECK_EXIT_SPEED && this.wreckRefused !== id) {
      this.wreckRefused = id;
      this.message = 'The wreck is still moving — try again to climb out';
      return undefined;
    }
    const seat = vehicleLocalPoint(t, aircraft.spec.pilotEye);
    this.world.set(id, AircraftInput, {
      ...this.controls,
      pitch: 0,
      roll: 0,
      yaw: 0,
      power: 0,
      engine: false,
      brake: true,
    });
    this.leaveSeat(id);
    return [seat[0], t.pos[1], seat[2]];
  }

  /**
   * Fire the mounted aircraft's ejection seat: in flight, or from a wreck still moving (see
   * {@link ejectable}). The pilot leaves with the airframe's velocity, for a parachute to carry
   * down ({@link EarthParachute}); the aircraft flies on hands-off (power, gear and flaps as they
   * were) until it comes down, and stays where it does. Undefined when the seat does not apply:
   * leave by {@link exit} or {@link climbOut} then.
   */
  eject(): EarthEjectionSeat | undefined {
    const id = this.mountedId;
    const t = id !== undefined ? this.world.get(id, Transform) : undefined;
    const aircraft = id !== undefined ? this.world.get(id, Aircraft) : undefined;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    if (id === undefined || !t || !aircraft || !state || !this.ejectable) return undefined;
    const seat = vehicleLocalPoint(t, aircraft.spec.pilotEye);
    this.world.set(id, AircraftInput, {
      ...this.controls,
      pitch: 0,
      roll: 0,
      yaw: 0,
      brake: false,
      // Types with an ejection mechanism (a helicopter's blades go first) run it.
      actuators: { ...this.controls.actuators, eject: true },
    });
    this.leaveSeat(id);
    this.abandoned = id;
    return {
      position: seat,
      velocity: [state.velocity[0], state.velocity[1], state.velocity[2]],
      rotation: [t.rot[0], t.rot[1], t.rot[2], t.rot[3]],
    };
  }

  /** Out of `id`'s seat without the kernel's exit rules; the aircraft is left in the world. */
  private leaveSeat(id: string): void {
    this.world.remove(PLAYER, Mounted);
    this.world.emit('vehicle-unmounted', { actor: PLAYER, vehicle: id });
    this.leaveLights(id);
    this.pointerAxes.clear();
    this.cockpitBrake = false;
    this.controls = { ...IDLE_AIRCRAFT_INPUT };
    this.wreckRefused = undefined;
    this.message = '';
  }

  /** Remove an aircraft and its model. */
  remove(id: string): void {
    if (this.abandoned === id) this.abandoned = undefined;
    this.modelLoads.delete(id);
    if (this.world.get(PLAYER, Mounted)?.vehicle === id) this.world.remove(PLAYER, Mounted);
    this.visuals.get(id)?.dispose();
    this.visuals.delete(id);
    this.spawned.delete(id);
    this.owned.delete(id);
    this.standing.delete(id);
    if (this.world.exists(id)) this.world.destroy(id);
  }

  /** Whether `id` was spawned here with `retain` (it survives release). */
  isOwned(id: string): boolean {
    return this.owned.has(id);
  }

  /**
   * The aircraft whose pilot's eye is within `reach` meters of a point (the walker's eye), for
   * boarding on foot. Undefined when none is that close.
   */
  nearest(position: [number, number, number], reach = 4.5): string | undefined {
    let best: string | undefined;
    let distance = reach;
    for (const [id, t, aircraft] of this.world.query(Transform, Aircraft)) {
      const eye = vehicleLocalPoint(t, aircraft.spec.pilotEye);
      const d = Math.hypot(eye[0] - position[0], eye[1] - position[1], eye[2] - position[2]);
      if (d < distance) {
        best = id;
        distance = d;
      }
    }
    return best;
  }

  /**
   * Board the nearest parked aircraft from a point on foot, like {@link EarthVehicles.enter} for a
   * car: within reach, not through a wall, stopped and unoccupied. False (with `message`) otherwise.
   */
  enter(position: [number, number, number]): boolean {
    this.message = '';
    const id = this.nearest(position);
    if (id === undefined) {
      this.message = 'No aircraft within reach';
      return false;
    }
    const t = this.world.get(id, Transform);
    if (!t) return false;
    this.collision.update(this.root, position[0], position[2], position[1]);
    const a = new THREE.Vector3(
      position[0] - this.collision.origin.x,
      position[1],
      position[2] - this.collision.origin.z,
    );
    const target = new THREE.Vector3(
      t.pos[0] - this.collision.origin.x,
      t.pos[1] + 1.2,
      t.pos[2] - this.collision.origin.z,
    );
    const distance = a.distanceTo(target);
    const wall = this.collision.octree.rayIntersect(new THREE.Ray(a, target.sub(a).normalize()));
    if (wall && wall.distance < distance - 0.15) {
      this.message = 'Move closer to the aircraft';
      return false;
    }
    const state = this.world.get(id, AircraftState);
    if (state !== undefined && (!state.grounded || Math.hypot(...state.velocity) > 0.7)) {
      this.message = 'That aircraft is moving';
      return false;
    }
    return this.board(id);
  }

  /** Whether an aircraft of `typeId` fits at a world position and compass heading (no walls, cars or aircraft). */
  fits(typeId: string, position: [number, number, number], heading: number): boolean {
    const data = this.types.component<AircraftData>(typeId, 'aircraft');
    this.collision.update(this.root, position[0], position[2], position[1]);
    return this.canOccupy(
      {
        pos: [position[0], position[1], position[2]],
        rot: vehicleRotation(headingToYaw(heading), 0, 0),
      },
      data.spec,
      '',
    );
  }

  /** An aircraft's world position, compass heading, speed (m/s), whether it is on the ground and piloted. */
  pose(id: string):
    | {
        position: [number, number, number];
        heading: number;
        speed: number;
        grounded: boolean;
        occupied: boolean;
      }
    | undefined {
    const t = this.world.get(id, Transform);
    const state = this.world.get(id, AircraftState);
    if (!t || !state) return undefined;
    return {
      position: [t.pos[0], t.pos[1], t.pos[2]],
      heading: (((Math.PI - state.yaw) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
      speed: Math.hypot(...state.velocity),
      grounded: state.grounded,
      occupied: this.mountedId === id,
    };
  }

  /**
   * What is wrong with an aircraft: how many of its parts have broken off, and whether it has
   * come down (an impact: it cannot fly until recovered or repaired). Undefined for no such
   * aircraft.
   */
  damage(id: string): { broken: number; crashed: boolean } | undefined {
    const state = this.world.get(id, AircraftState);
    if (state === undefined) return undefined;
    let broken = 0;
    for (const part of Object.values(state.damage ?? {})) if (part.detached === true) broken++;
    return { broken, crashed: state.crashed };
  }

  /**
   * What is wrong with an aircraft, part by part, in the form {@link restoreDamage} takes back:
   * each damaged part's integrity and whether it broke off, and whether it has come down.
   * Undefined for no such aircraft, and for one that is whole.
   */
  damageState(
    id: string,
  ): { parts: Record<string, AircraftPartDamage>; crashed: boolean } | undefined {
    const state = this.world.get(id, AircraftState);
    if (state === undefined) return undefined;
    const parts: Record<string, AircraftPartDamage> = {};
    for (const [part, damage] of Object.entries(state.damage ?? {}))
      parts[part] = { integrity: damage.integrity, detached: damage.detached };
    if (Object.keys(parts).length === 0 && !state.crashed) return undefined;
    return { parts, crashed: state.crashed };
  }

  /**
   * Put damage a host saved ({@link damageState}) back on an aircraft, as it was when the host
   * last saw it: each named part its integrity, those that broke off left off (no debris falls),
   * and `crashed` an aircraft that has come down, which cannot fly until it is recovered or
   * repaired. Parts its type does not have are ignored. False for no such aircraft.
   */
  restoreDamage(
    id: string,
    saved: { parts?: Readonly<Record<string, AircraftPartDamage>>; crashed?: boolean },
  ): boolean {
    const state = this.world.get(id, AircraftState);
    const spec = this.world.get(id, Aircraft)?.spec;
    if (state === undefined || spec === undefined) return false;
    const known = new Set(aircraftCollisionParts(spec).map((part) => part.id));
    const damage: Record<string, AircraftPartDamage> = {};
    for (const [part, value] of Object.entries(saved.parts ?? {})) {
      if (!known.has(part) || !Number.isFinite(value.integrity)) continue;
      damage[part] = {
        integrity: Math.min(1, Math.max(0, value.integrity)),
        detached: value.detached === true,
      };
    }
    const damaged = Object.keys(damage).length > 0;
    if (!damaged && saved.crashed !== true) return true;
    this.world.set(id, AircraftState, {
      ...state,
      ...(damaged ? { damage: { ...state.damage, ...damage } } : {}),
      ...(saved.crashed === true ? { crashed: true } : {}),
    });
    this.render();
    return true;
  }

  /**
   * Make an aircraft whole where it is, as {@link spawn} parks one: its parts back on, standing
   * at rest on the ground (or pavement) under it, gear down, engine off. A wreck is righted where
   * it lies; whoever is aboard stays aboard. False when nothing is wrong, when it is flying, or
   * while it (or its wreck) is still moving.
   */
  repair(id: string): boolean {
    const t = this.world.get(id, Transform);
    const aircraft = this.world.get(id, Aircraft);
    const state = this.world.get(id, AircraftState);
    const broken = this.damage(id)?.broken ?? 0;
    if (!t || !aircraft || !state) return false;
    if (!state.crashed && broken === 0 && !state.debris?.length) return false;
    if (!state.crashed && !state.grounded) return false;
    if (Math.hypot(...state.velocity) > (state.crashed ? WRECK_EXIT_SPEED : 0.7)) return false;
    const ground = this.support(t.pos[0], t.pos[2], t.pos[1]) ?? t.pos[1];
    this.world.set(id, Transform, {
      pos: [t.pos[0], ground, t.pos[2]],
      rot: vehicleRotation(state.yaw, 0, 0),
    });
    const spec = aircraft.spec;
    const parked = this.world.get(id, AircraftInput);
    const input: AircraftInputData = {
      ...IDLE_AIRCRAFT_INPUT,
      ...(parked?.thrustVector === undefined ? {} : { thrustVector: parked.thrustVector }),
    };
    // At rest from the first tick, as an airport stand's aircraft is (see `spawn`): settling on
    // its struts would read as a fall.
    this.world.set(id, AircraftState, {
      ...initialAircraftState(state.yaw),
      ...(input.thrustVector === undefined ? {} : { thrustVectorPosition: input.thrustVector }),
      gearPosition: 1,
      flapPosition: Number(input.flaps),
      ...(spec.actuators
        ? { actuators: stepActuators(spec.actuators, undefined, input.actuators, 1e6) }
        : {}),
    });
    this.world.set(id, AircraftInput, input);
    if (this.abandoned === id) this.abandoned = undefined;
    if (this.mountedId === id) {
      const { cyclicMode, controlMode } = this.controls;
      this.lightCrew.reset();
      this.pointerAxes.clear();
      this.cockpitBrake = false;
      this.wreckRefused = undefined;
      // The pilot's choice of controls survives the repair.
      this.controls = {
        ...input,
        ...(cyclicMode === undefined ? {} : { cyclicMode }),
        ...(controlMode === undefined ? {} : { controlMode }),
      };
      this.message = '';
    }
    this.render();
    return true;
  }

  /**
   * After an impact, put the mounted aircraft back in the air above where it came down (or on the
   * ground, when it was parked) with the engine running. False when there is nothing to recover.
   */
  recover(): boolean {
    const id = this.mountedId;
    const t = id !== undefined ? this.world.get(id, Transform) : undefined;
    const aircraft = id !== undefined ? this.world.get(id, Aircraft) : undefined;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    if (id === undefined || !t || !aircraft || !state?.crashed) return false;
    const ground = this.sampleHeight(t.pos[0], t.pos[2]) ?? t.pos[1];
    this.world.set(id, Transform, {
      pos: [t.pos[0], ground + 300, t.pos[2]],
      rot: vehicleRotation(state.yaw, 0, 0),
    });
    const { cyclicMode, controlMode } = this.controls;
    this.launch(id, aircraft.spec, state.yaw, {});
    this.lightCrew.reset();
    // The pilot's choice of controls survives the reset.
    this.controls = {
      ...(this.world.get(id, AircraftInput) ?? IDLE_AIRCRAFT_INPUT),
      ...(cyclicMode === undefined ? {} : { cyclicMode }),
      ...(controlMode === undefined ? {} : { controlMode }),
    };
    this.message = '';
    return true;
  }

  /** Apply one frame of pilot intent to the mounted aircraft (before the world steps). */
  input(dt: number, controls: EarthPilotControls): void {
    const id = this.mountedId;
    if (id === undefined) return;
    const t = this.world.get(id, Transform);
    if (t) this.collision.update(this.root, t.pos[0], t.pos[2], t.pos[1]);
    const state = this.world.get(id, AircraftState);
    const next = { ...this.controls };
    const flownSpec = this.world.get(id, Aircraft)?.spec;
    const mechanisms = flownSpec?.actuators;
    for (const [name, presses] of Object.entries(controls.actuators ?? {})) {
      if (mechanisms?.[name] && presses % 2 === 1)
        next.actuators = { ...next.actuators, [name]: !next.actuators?.[name] };
    }
    if ((controls.engine ?? 0) % 2 === 1) next.engine = !next.engine;
    // Gear only moves in the air; flaps anywhere.
    if (
      !flownSpec?.guidedFlight &&
      (controls.gear ?? 0) % 2 === 1 &&
      state !== undefined &&
      !state.grounded
    )
      next.gear = !next.gear;
    if (!flownSpec?.guidedFlight && (controls.flaps ?? 0) % 2 === 1) next.flaps = !next.flaps;
    if ((controls.cyclic ?? 0) % 2 === 1) {
      const flown = this.world.get(id, Aircraft)?.spec;
      if (flown?.model === 'helicopter')
        next.cyclicMode = next.cyclicMode === 'direct' ? 'assisted' : 'direct';
      else if (flown?.airplane?.surfaces && !flown.airplane.surfaces.flyByWire)
        next.controlMode = next.controlMode === 'direct' ? 'assisted' : 'direct';
    }
    if (this.world.get(id, Aircraft)?.spec.poweredLift && (controls.vector ?? 0) > 0)
      next.thrustVector =
        ((Math.round((next.thrustVector ?? 0) * 4) + (controls.vector ?? 0)) % 5) / 4;
    const lever = this.throttleRamp.step(
      next.power,
      Math.min(dt, 0.1) * POWER_RATE * controls.throttle,
      flownSpec ? aircraftReheatDetent(flownSpec) : undefined,
    );
    if (lever !== next.power) this.setPower(lever);
    next.power = this.controls.power;
    next.engines = this.controls.engines;
    if (controls.hardware && flownSpec) {
      const levered = applyAircraftHardware(next, controls.hardware, flownSpec, state);
      Object.assign(next, levered);
      if (levered.engines === undefined) delete next.engines;
    }
    const trimRate = controls.trimRate ?? this.trimWheel.rate(controls.trim, dt);
    if (trimRate !== undefined) next.pitchTrim = trimRate;
    else delete next.pitchTrim;
    if (controls.parkingBrake !== undefined) this.cockpitBrake = controls.parkingBrake === 'on';
    next.pitch = controls.pitch || this.pointerAxes.pitch;
    next.roll = controls.roll || this.pointerAxes.roll;
    next.yaw = controls.yaw || this.pointerAxes.yaw;
    // The autopilot has the stick until the pilot moves it; the pedals stay the pilot's to press.
    const held = this.autopilotControls(
      id,
      state,
      next.pitch,
      next.roll,
      next.engines?.main?.power ?? next.power,
    );
    if (held !== undefined) {
      next.pitch = held.pitch;
      next.roll = held.roll;
      if (next.yaw === 0) next.yaw = held.yaw;
    }
    next.brake = controls.brake || this.cockpitBrake;
    if (flownSpec?.airplane?.footLaunch) this.carry(next, controls.throttle, state);
    // The crew works the light switches the pilot has not taken over.
    if (flownSpec && state) {
      const actuators = this.lightCrew.apply(
        flownSpec,
        next.actuators,
        aircraftLightSituation(flownSpec, state, next, { occupied: true, night: this.night }),
      );
      if (actuators !== undefined) next.actuators = actuators;
    }
    this.controls = next;
    flyAircraft(this.world, PLAYER, next);
  }

  /**
   * A craft launched on foot has the pilot's legs for a power lever: on the ground the stick held
   * forward (or the lever pushed) runs, and anything else stands still. The stick still held
   * forward from the run does not pull the bar in: it has to be let go once first.
   */
  private carry(
    next: AircraftInputData,
    lever: number,
    state: AircraftStateData | undefined,
  ): void {
    next.engine = false;
    delete next.engines;
    if (state?.grounded === false) {
      next.power = 0;
      if (next.pitch >= 0) this.runHeld = false;
      else if (this.runHeld) next.pitch = 0;
      return;
    }
    next.power = Math.min(1, Math.max(0, -next.pitch, lever));
    next.brake ||= next.power === 0;
    next.pitch = Math.max(0, next.pitch);
    this.runHeld = next.power > 0;
  }

  /** Set the throttle/collective directly, 0..1 (e.g. from an on-screen lever). */
  setPower(power: number): void {
    const id = this.mountedId;
    const spec = id ? this.world.get(id, Aircraft)?.spec : undefined;
    if (spec)
      this.controls = applyAircraftControl(
        this.controls,
        { control: { id: 'common', label: 'Power', action: 'power', nodes: [] }, value: power },
        spec,
      );
  }

  /**
   * Keep aircraft at rest on the ground they came to rest on, drawn or not. The flight model leaves
   * an aircraft at rest alone (`installAircraft`), so one placed while only coarse terrain had
   * streamed, or before the pavement under it, hovered over (or sank into) the finer ground that
   * replaced it until someone flew it: an owned aircraft parked at an airfield came back off the
   * ground after a reload. One at rest well above the terrain and pavement (a rooftop helipad, a
   * deck) is not on that ground and stays where its own contacts put it. Airport stands are seated
   * by `render` itself.
   */
  private followGround(): void {
    for (const id of this.spawned) {
      if (id.startsWith('apron:')) continue;
      const t = this.world.get(id, Transform);
      const state = this.world.get(id, AircraftState);
      const input = this.world.get(id, AircraftInput);
      // At rest as the flight model judges it: anything else it steps, ground and all.
      const resting =
        state?.grounded === true &&
        !state.crashed &&
        !input?.engine &&
        state.rpm === 0 &&
        Object.values(state.engines ?? {}).every((engine) => engine.rpm === 0) &&
        Math.hypot(...state.velocity) === 0;
      if (t === undefined || !resting) {
        this.standing.delete(id);
        continue;
      }
      const ground = this.support(t.pos[0], t.pos[2]);
      if (ground === undefined) continue;
      const stand = this.standing.get(id);
      if (stand === undefined || stand.x !== t.pos[0] || stand.z !== t.pos[2]) {
        // Come to rest (or set down somewhere else): on this ground, or above it on something else.
        if (Math.abs(t.pos[1] - ground) <= STANDING_TOLERANCE)
          this.standing.set(id, { x: t.pos[0], z: t.pos[2], ground });
        else this.standing.delete(id);
        continue;
      }
      if (Math.abs(ground - stand.ground) <= 0.001) continue;
      // Moved with its ground, so it stands as it stood (on its struts, on a slope).
      const pos: [number, number, number] = [t.pos[0], t.pos[1] + ground - stand.ground, t.pos[2]];
      this.world.set(id, Transform, { ...t, pos });
      stand.ground = ground;
    }
  }

  /**
   * Move models to their simulated poses and animate controls, gear and propellers. `camera`
   * (in the same frame) keeps distant cockpits out of the frame, judged at its lens `zoom` (see
   * `AircraftVisual.updateView`). `shadowTexel`
   * (`Renderer.shadowTexelSize`) takes the flown aircraft out of a sun shadow map too coarse for it;
   * leave it `undefined` while the aircraft casts from a map of its own ({@link shadowSubject}).
   */
  render(
    camera?: readonly [number, number, number],
    shadowTexel?: number,
    zoom = 1,
    rotation?: AircraftCameraPose['rotation'],
  ): void {
    if (!this.presenting) this.followGround();
    for (const [id, visual] of this.visuals) {
      let t = this.world.get(id, Transform);
      const state = this.world.get(id, AircraftState);
      const input = this.world.get(id, AircraftInput);
      if (!t || !state || !input) continue;
      // Automatic apron entities follow supporting terrain refinements while parked (never in a
      // recording: its state is what was recorded).
      const apron = id.startsWith('apron:');
      if (
        !this.presenting &&
        apron &&
        state.grounded &&
        !input.engine &&
        Math.hypot(...state.velocity) < 0.01
      ) {
        // Also lifts it onto the stand's pavement once that streams in.
        const height = this.support(t.pos[0], t.pos[2]);
        if (height !== undefined && Math.abs(height - t.pos[1]) > 0.01) {
          t = { ...t, pos: [t.pos[0], height, t.pos[2]] };
          this.world.set(id, Transform, t);
        }
      }
      visual.object.position.fromArray(t.pos);
      visual.object.quaternion.fromArray(t.rot);
      const settle = this.world.get(id, Aircraft)?.spec.harness?.settle;
      if (settle !== undefined && state.grounded && !this.manned(id))
        visual.object.position.y -= settle;
      if (camera !== undefined) {
        const distantApron =
          apron &&
          id !== this.mountedId &&
          Math.hypot(t.pos[0] - camera[0], t.pos[1] - camera[1], t.pos[2] - camera[2]) > 12;
        visual.updateView(distantApron ? [Infinity, Infinity, Infinity] : camera, zoom, rotation);
      }
      visual.updateShadows(id === this.mountedId ? shadowTexel : undefined);
      const channels = this.world.get(id, Aircraft)?.spec.visual;
      const weather = weatherOf(this.world);
      const atmosphere = weather ? sampleAtmosphere(weather, t.pos[1]) : undefined;
      visual.update(
        state,
        input,
        t.pos[1],
        {
          trueHeading: (((Math.PI - state.yaw) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
          airDensity: atmosphere?.densityKgM3 ?? 1.225 * Math.exp(-Math.max(0, t.pos[1]) / 8500),
          staticPressure: atmosphere?.pressurePa,
          // Lamps glow larger and brighter in the dark.
          night: this.night,
          ...readModelSignals(channels?.interior?.sources, (name) => this.world.get(id, { name })),
          ...readModelSignals(channels?.animation?.sources, (name) => this.world.get(id, { name })),
        },
        this.world.tick / this.world.tickRate,
      );
    }
    this.paintMap();
  }

  /**
   * Draw the aircraft a recording put in this world (a playback view: see `mountEarthView`'s
   * `playback`). Nothing is spawned, flown or written back: the nearest recorded aircraft within
   * {@link PRESENT_RADIUS} of `camera` get their models (by the type their `aircraft` component
   * names), others lose theirs, and every model is posed from the world. Call it each frame after
   * the clip is applied, in place of the flight and `render`.
   */
  present(
    camera: readonly [number, number, number],
    shadowTexel?: number,
    rotation?: AircraftCameraPose['rotation'],
  ): void {
    if (this.disposed) return;
    this.presenting = true;
    const wanted = [...this.world.query(Transform, Aircraft)]
      .map(([id, t, aircraft]) => ({
        id,
        type: aircraft.kind,
        distance: Math.hypot(t.pos[0] - camera[0], t.pos[1] - camera[1], t.pos[2] - camera[2]),
      }))
      .filter(({ distance }) => distance < PRESENT_RADIUS)
      .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id))
      .slice(0, PRESENT_MODELS);
    const ids = new Set(wanted.map(({ id }) => id));
    for (const [id, visual] of this.visuals) {
      // A model for an id now carrying another type is rebuilt.
      if (ids.has(id) && this.presentTypes.get(id) === this.world.get(id, Aircraft)?.kind) continue;
      visual.object.removeFromParent();
      visual.dispose();
      this.visuals.delete(id);
      this.presentTypes.delete(id);
    }
    for (const { id, type } of wanted) {
      if (this.visuals.has(id) || this.presentLoads.has(id)) continue;
      // Built ahead (`preloadPresent`): taken as it appears; still building, waited for.
      const ahead = this.preloaded.get(id);
      if (ahead !== undefined && ahead.type === type) {
        if (!ahead.done) continue;
        this.preloaded.delete(id);
        if (ahead.visual !== undefined) {
          this.visuals.set(id, ahead.visual);
          this.presentTypes.set(id, type);
          this.object.add(ahead.visual.object);
          continue;
        }
      }
      this.presentLoads.set(id, type);
      const current = (): boolean =>
        !this.disposed &&
        this.presentLoads.get(id) === type &&
        this.world.get(id, Aircraft)?.kind === type;
      this.buildVisual(type, () => this.world.get(id, Livery), current, false).then(
        (visual) => {
          const still = current();
          if (this.presentLoads.get(id) === type) this.presentLoads.delete(id);
          if (visual === undefined) return;
          if (!still || this.visuals.has(id)) {
            visual.dispose();
            return;
          }
          this.visuals.set(id, visual);
          this.presentTypes.set(id, type);
          this.object.add(visual.object);
        },
        (error: unknown) => {
          this.presentLoads.delete(id);
          this.message = `Aircraft model could not load: ${String(error)}`;
        },
      );
    }
    this.render(camera, shadowTexel, 1, rotation);
  }

  /** Aircraft models a playback is still loading (it waits for them before a frame is final). */
  get presentPending(): number {
    let ahead = 0;
    for (const entry of this.preloaded.values()) if (!entry.done) ahead++;
    return this.presentLoads.size + ahead;
  }

  /**
   * Build aircraft `id`'s model (type `type`, painted `livery`) before a playback reaches the
   * moment it appears, so it is drawn from its first frame: a recording that starts before the
   * player boarded otherwise showed the seconds after boarding without the aircraft while its
   * model loaded. Kept out of the scene until `present` takes it; counted in `presentPending`
   * meanwhile. Once per id.
   */
  preloadPresent(id: string, type: string, livery?: LiveryData): void {
    if (this.disposed || this.preloaded.has(id) || this.visuals.has(id)) return;
    if (this.presentLoads.has(id)) return;
    const entry: { type: string; visual?: AircraftVisual; done: boolean } = { type, done: false };
    this.preloaded.set(id, entry);
    const wanted = (): boolean => !this.disposed && this.preloaded.get(id) === entry;
    void this.types
      .ensure([type])
      .then(() => this.buildVisual(type, () => livery, wanted, false))
      .then(
        (visual) => {
          if (visual !== undefined) entry.visual = visual;
        },
        (error: unknown) => {
          this.message = `Aircraft model could not load: ${String(error)}`;
        },
      )
      .finally(() => {
        entry.done = true;
        // Gone meanwhile (disposed, or taken over): nothing to keep.
        if (!wanted() && entry.visual !== undefined) {
          entry.visual.dispose();
          entry.visual = undefined;
        }
      });
  }

  /** Whether aircraft `id`'s model is drawn now (a playback seats its pilot only then). */
  drawsModel(id: string): boolean {
    return this.visuals.has(id);
  }

  /** Keep the moving map on the flown aircraft's map display, and paint it from the seat. */
  private paintMap(): void {
    if (this.mapScreen === undefined) return;
    const id = this.mountedId;
    const visual = id === undefined ? undefined : this.visuals.get(id);
    const t = id === undefined ? undefined : this.world.get(id, Transform);
    const state = id === undefined ? undefined : this.world.get(id, AircraftState);
    const spec = id === undefined ? undefined : this.world.get(id, Aircraft)?.spec;
    this.mapScreen.update(
      visual?.object,
      (model) =>
        spec === undefined
          ? undefined
          : // A glass cockpit's own live page carries the map under its symbols.
            visual?.displays !== undefined
            ? visual.displays.mapScreen()
            : findCockpitMapDisplay(model, {
                eye: spec.pilotEye,
                bindings: spec.visual.interior?.bindings ?? [],
              }),
      t !== undefined && state !== undefined
        ? {
            x: t.pos[0],
            z: t.pos[2],
            yaw: state.yaw,
            // Over the ground: the map's zoom follows how fast the ground goes by.
            speed: Math.hypot(state.velocity[0], state.velocity[2]),
          }
        : undefined,
      this.view === 'cockpit',
    );
  }

  /** The cockpit or chase camera for the mounted aircraft, pulled in front of walls. */
  cameraPose(): AircraftCameraPose | undefined {
    const id = this.mountedId;
    const t = id !== undefined ? this.world.get(id, Transform) : undefined;
    const aircraft = id !== undefined ? this.world.get(id, Aircraft) : undefined;
    if (!t || !aircraft) return undefined;
    const state = id !== undefined ? this.world.get(id, AircraftState) : undefined;
    if (id !== this.pilotSeat) {
      this.pilotSeat = id;
      this.pilotMotion.reset();
    }
    const { spec } = aircraft;
    // A pilot in a harness lies down once in the air: their eye goes with them.
    const seen =
      spec.harness === undefined ? spec : { ...spec, pilotEye: aircraftPilotEye(spec, state) };
    return aircraftCameraPose(t, seen, {
      view: this.view,
      lookYaw: this.lookYaw,
      lookPitch: this.lookPitch,
      // The airframe shakes the pilot's seat before and in a stall.
      shake: {
        amount: state?.buffet ?? 0,
        time: performance.now() / 1000,
      },
      // Followed in every view, so the body is already settled when the cockpit view returns.
      ...(state
        ? {
            motion: this.pilotMotion.update(
              pilotMotionSample(this.world.tick * this.world.dt, t, state),
            ),
          }
        : {}),
      obstructionDistance: (from, to) => {
        const a = new THREE.Vector3().fromArray(from).sub(this.collision.origin);
        const b = new THREE.Vector3().fromArray(to).sub(this.collision.origin);
        const hit = this.collision.octree.rayIntersect(new THREE.Ray(a, b.sub(a).normalize()));
        return hit ? hit.distance : undefined;
      },
    });
  }

  /**
   * The mounted aircraft as a camera outside it needs it (the Earth view's flyby): its base pose,
   * its velocity in m/s and its size.
   */
  flybySubject():
    | {
        id: string;
        transform: { pos: [number, number, number]; rot: [number, number, number, number] };
        velocity: readonly [number, number, number];
        size: { length: number; span: number; height: number };
      }
    | undefined {
    const id = this.mountedId;
    const t = id !== undefined ? this.world.get(id, Transform) : undefined;
    const aircraft = id !== undefined ? this.world.get(id, Aircraft) : undefined;
    if (id === undefined || !t || !aircraft) return undefined;
    const { length, span, height } = aircraft.spec;
    return {
      id,
      transform: t,
      velocity: this.world.get(id, AircraftState)?.velocity ?? [0, 0, 0],
      size: { length, span, height },
    };
  }

  /** The mounted aircraft's state for a HUD, or undefined when not flying. */
  status(): EarthFlightStatus | undefined {
    const id = this.mountedId;
    if (id === undefined) return undefined;
    const t = this.world.get(id, Transform);
    const aircraft = this.world.get(id, Aircraft);
    const state = this.world.get(id, AircraftState);
    if (!t || !aircraft || !state) return undefined;
    return {
      id,
      type: aircraft.kind,
      label: aircraft.spec.label,
      ...(aircraft.spec.genericLabel !== undefined
        ? { genericLabel: aircraft.spec.genericLabel }
        : {}),
      model: aircraft.spec.model,
      airspeed: state.airspeed,
      altitude: t.pos[1],
      altitudeAGL: state.altitudeAGL,
      verticalSpeed: state.verticalSpeed,
      heading: (((Math.PI - state.yaw) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
      pitch: state.pitch,
      roll: state.roll,
      loadFactor: state.loadFactor ?? (state.grounded ? 0 : 1),
      sideslip: state.sideslip ?? 0,
      power: this.controls.power,
      engine: this.controls.engine,
      rpm: state.rpm,
      gearDown: this.controls.gear,
      flaps: Number(this.controls.flaps) > 0,
      gearPosition: state.gearPosition ?? Number(this.controls.gear),
      flapPosition: state.flapPosition ?? Number(this.controls.flaps),
      ...(aircraft.spec.poweredLift
        ? { thrustVectorPosition: state.thrustVectorPosition ?? 0 }
        : {}),
      stalled: state.stalled,
      grounded: state.grounded,
      crashed: state.crashed,
      ejectable: this.ejectable,
      waitingForTerrain: state.waitingForTerrain,
      view: this.view,
      instruments: (this.mountedInstruments() ?? []).map(({ kind, unit }) =>
        unit === undefined ? { kind } : { kind, unit },
      ),
      ...(() => {
        const autopilot = this.autopilot;
        return autopilot !== undefined ? { autopilot } : {};
      })(),
      ...(aircraft.spec.fuel
        ? {
            fuel: state.fuel ?? aircraft.spec.fuel.capacity,
            fuelCapacity: aircraft.spec.fuel.capacity,
            fuelFlow: aircraftTotalFuelFlow(aircraft.spec, state, this.controls.power),
          }
        : {}),
      ...(() => {
        const detent = aircraftReheatDetent(aircraft.spec);
        if (detent === undefined) return {};
        const lit = Object.values(state.engines ?? {}).map((engine) => engine.afterburner ?? 0);
        return {
          reheatDetent: detent,
          afterburner: Math.max(0, ...lit),
          throttleCaught: this.throttleRamp.caught,
        };
      })(),
      buffet: state.buffet ?? 0,
      greyout: state.greyout ?? 0,
      redout: state.redout ?? 0,
      ...(() => {
        const groups = aircraftLightGroups(aircraft.spec);
        if (groups.length === 0) return {};
        const lights: Partial<Record<AircraftLightGroup, boolean>> = {};
        for (const group of groups)
          lights[group] = aircraftLightGroupOn(group, state.actuators, this.controls.actuators);
        return { lights };
      })(),
    };
  }

  /** Give a (stopped, seated) aircraft flight speed with the engine running and gear up (down on an approach). */
  private launch(
    id: string,
    spec: AircraftSpec,
    yaw: number,
    airborne: NonNullable<EarthAircraftPlacement['airborne']>,
  ): void {
    const airplane = spec.model === 'airplane';
    const engines = aircraftEngines(spec);
    const powered = engines.length > 0;
    const t = this.world.get(id, Transform);
    const ground = t ? this.sampleHeight(t.pos[0], t.pos[2]) : undefined;
    const altitude = t?.pos[1] ?? 0;
    const weather = weatherOf(this.world);
    const approach =
      airborne.configuration === 'landing' && !spec.guidedFlight
        ? aircraftApproach(spec, {
            altitude,
            ...(weather ? { weather } : {}),
            speed: airborne.speed,
          })
        : undefined;
    const speed =
      airborne.speed ??
      approach?.speed ??
      (airplane ? (powered ? 70 : 1.3 * (spec.airplane?.stallSpeed ?? 20)) : 12);
    const density = weather
      ? sampleAtmosphere(weather, altitude).densityKgM3
      : 1.225 * Math.exp(-Math.max(0, altitude) / 8500);
    // Trimmed at the angle of attack that carries the weight, so it holds level flight hands-off;
    // helicopters hover level.
    const trim = approach?.alpha ?? (airplane ? levelFlightAngleOfAttack(spec, speed, density) : 0);
    const slope = approach?.slope ?? 0;
    const along = speed * Math.cos(slope);
    const state: AircraftStateData = {
      ...initialAircraftState(yaw),
      velocity: [Math.sin(yaw) * along, -speed * Math.sin(slope), Math.cos(yaw) * along],
      airspeed: speed,
      pitch: trim - slope,
      ...(airplane ? { pitchTrim: trim } : {}),
      // Wheels and flaps already out, and the engines wound down to the power they are flown at.
      ...(approach
        ? {
            verticalSpeed: -speed * Math.sin(slope),
            gearPosition: 1,
            flapPosition: 1,
            engines: Object.fromEntries(
              engines.map((engine) => [
                engine.id,
                {
                  rpm: aircraftEngineRpm(engine, approach.power),
                  rotorAngle: 0,
                  failed: false,
                  thrust: 0,
                },
              ]),
            ),
          }
        : {}),
      rpm: powered ? 1 : 0,
      grounded: false,
      ...(spec.harness ? { prone: 1 } : {}),
      altitudeAGL: t !== undefined && ground !== undefined ? t.pos[1] - ground : 0,
    };
    if (t) this.world.set(id, Transform, { ...t, rot: vehicleRotation(yaw, -state.pitch, 0) });
    this.world.set(id, AircraftState, state);
    this.world.set(id, AircraftInput, {
      ...IDLE_AIRCRAFT_INPUT,
      power:
        airborne.power ??
        approach?.power ??
        (spec.guidedFlight
          ? Math.sqrt(Math.min(1, Math.max(0, speed) / spec.guidedFlight.maxSpeed))
          : airplane
            ? 0.72
            : 0.56),
      engine: powered,
      gear: !airplane || !!spec.guidedFlight || !!approach,
      flaps: !!approach,
      brake: false,
    });
  }

  /** Whether anybody is aboard: the viewer, or an actor. */
  private manned(id: string): boolean {
    for (const [, mounted] of this.world.query(Mounted)) if (mounted.vehicle === id) return true;
    return false;
  }

  private canOccupy(t: TransformData, spec: AircraftSpec, id: string): boolean {
    return this.contacts(aircraftCollisionProbes(t, spec), id).length === 0;
  }

  private contacts(probes: readonly AircraftCollisionProbe[], id: string): AircraftContact[] {
    if (probes.length === 0) return [];
    const center = new THREE.Vector3();
    for (const probe of probes) center.add(new THREE.Vector3().fromArray(probe.center));
    center.multiplyScalar(1 / probes.length);
    if (id === this.abandoned && this.mountedId === undefined) {
      // Ejected from: it meets the buildings and trees where it comes down, until at rest.
      const state = this.world.get(id, AircraftState);
      if (!state || (state.grounded && Math.hypot(...state.velocity) < 0.5))
        this.abandoned = undefined;
      else this.collision.update(this.root, center.x, center.z, center.y);
    }
    const probeReach = Math.max(
      ...probes.map(
        (probe) => center.distanceTo(new THREE.Vector3().fromArray(probe.center)) + probe.radius,
      ),
    );
    // Cars near enough to touch this airframe this step, gathered once instead of per probe.
    // None reaches an airframe well above the ground: in flight, scanning every parked car in a
    // city for each aircraft every tick was most of the flight model's time.
    const nearbyCars: Array<{ transform: TransformData; spec: VehicleSpec }> = [];
    const ground = this.sampleHeight(center.x, center.z, center.y);
    if (ground === undefined || center.y - probeReach - ground < CAR_CLEARANCE)
      for (const [, carT, car] of this.world.query(Transform, Vehicle)) {
        if (
          Math.hypot(carT.pos[0] - center.x, carT.pos[2] - center.z) >
          probeReach + Math.max(car.spec.width, car.spec.length)
        )
          continue;
        nearbyCars.push({ transform: carT, spec: car.spec });
      }
    const others: Array<[number, number, number]> = [];
    for (const [other, otherT] of this.world.query(Transform, Aircraft))
      if (other !== id) others.push([otherT.pos[0], otherT.pos[1] + 1.2, otherT.pos[2]]);
    return aircraftObstacleContacts(probes, {
      origin: this.collision.origin,
      octree: this.collision.octree,
      passThrough: (triangle) => this.collision.isDrape(triangle),
      cars: nearbyCars,
      aircraft: others,
    });
  }

  dispose(): void {
    this.disposed = true;
    // The screen first: it hangs in a cockpit disposed next.
    this.mapScreen?.dispose();
    for (const id of [...this.spawned]) this.remove(id);
    for (const visual of this.visuals.values()) visual.dispose();
    this.visuals.clear();
    // Ready models nobody took; those still loading dispose themselves (`buildVisual`).
    for (const entry of this.staged.values()) entry.visual?.dispose();
    this.staged.clear();
    for (const entry of this.preloaded.values()) entry.visual?.dispose();
    this.preloaded.clear();
    this.object.removeFromParent();
    this.collision.clear();
  }
}

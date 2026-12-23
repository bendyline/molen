/**
 * Trains in an Earth view: consists of rail vehicles made up from the entity library, put on
 * the nearest suitable track of an {@link EarthRailNetwork}, which the viewer can drive from the
 * cab or ride as a passenger while an engineer drives (stopping at stations and reversing at the
 * end of the line).
 *
 * The kernel couples, uncouples and derails rail cars as they meet; the trains here follow it: a
 * train takes in the cars it coupled to (the yard's own standing cars included), and cars that come
 * off it are a train of their own. An ambient train a real one runs up to becomes a real one too.
 */
import type { AmbientAgentData } from '@bendyline/molen-ambient/kernel';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import {
  Coupled,
  consistOffsets,
  driveVehicle,
  Mountable,
  Mounted,
  type RailHazard,
  railCarTurned,
  railConsist,
  railEnd,
  railHazard,
  railSpeedLimit,
  refreshRailHeights,
  settleRailConsist,
  type TrackPose,
  type TrackRoute,
  trailAt,
  trailSpeed,
  trailYaw,
  uncoupleRail,
  Vehicle,
  type VehicleInputData,
  VehicleState,
  type VehicleStateData,
} from '@bendyline/molen-kernel/vehicles';
import { type ComponentType, componentHandle, Transform } from '@bendyline/molen-kernel/world';
import { boostSpeedMultiplier, type VehicleData, type VehicleSpec } from '@bendyline/molen-schema';
import { sampleTerrainTunnelFloor } from '@bendyline/molen-terrain/client';
import { type EarthRailNetwork, isLightRailTrack, isMonorailTrack, isRunningTrack } from './rail';
import type { EarthVehicles } from './vehicles';

/** One car of a consist: an entity type, an optional paint color, and whether it runs turned. */
export interface EarthTrainCar {
  type: string;
  color?: string;
  /** Coupled facing the rear of the train (the far cab of an articulated unit). */
  turned?: boolean;
}

/**
 * What a train is for: which tracks it runs on and how it makes up. A `yard` train is a switcher
 * and a short cut of cars working back and forth on yard tracks; a `monorail` runs on a
 * guideway's beam from terminus to terminus.
 */
export type EarthTrainKind = 'freight' | 'passenger' | 'light-rail' | 'yard' | 'monorail';

/** A consist in the world. */
export interface EarthTrain {
  id: string;
  kind: EarthTrainKind;
  /** Entity ids front to back; the first leads. They change as cars couple, uncouple and derail. */
  cars: string[];
  /** The engineer driving it while the viewer rides as a passenger. */
  engineer?: string;
  /** Its engineer works it whether or not anyone rides (a yard switcher). */
  autonomous?: boolean;
  /**
   * Nobody put it here: cars that came off another train, or that one ran into in a yard, or an
   * ambient train that was in the way. It goes once the viewer is far from it.
   */
  loose?: boolean;
  /** A car thrown off the rails, on its own. */
  derailed?: boolean;
}

/** What just happened to the viewer's train. */
export type EarthTrainEvent = 'coupled' | 'uncoupled' | 'bumped' | 'derailed';

/** The train the viewer is aboard, for a HUD. */
export interface EarthTrainStatus {
  train: EarthTrain;
  /** The lead unit's name, and how the consist makes up. */
  label: string;
  consist: string;
  /** Total mass in tonnes. */
  tonnes: number;
  /** Speed of the train the way the viewer's cab faces (a passenger's: its lead car), m/s. */
  speed: number;
  /** Route the train will take at the next facing switch. */
  route: TrackRoute;
  /** The train stands at the end of its track. */
  ended: boolean;
  /** The viewer's car is off the rails. */
  derailed: boolean;
  /** What happened to the train in the last few seconds. */
  event?: EarthTrainEvent;
  /**
   * The next curve or end of track the train the viewer drives would leave the rails at if it does
   * not slow down: how far ahead it is, meters (0 in a curve), and the `speed` it has to be under
   * there, m/s, as `speed` above counts it.
   */
  hazard?: RailHazard;
  /** Name of the line under the lead (OSM name, or ref). */
  line?: string;
  /** The viewer rides while an engineer drives. */
  passenger: boolean;
  /** Where the engineer stops next, and how far ahead it is, meters. */
  nextStop?: { name: string; distance: number };
  /** Seconds left standing at a station or the end of the line. */
  dwell?: number;
}

const RAIL = 'molen.entities.rail.';
/** The straddle-beam monorail: a cab at each end (the far one turned) and cars between. */
const MONORAIL_CAB = `${RAIL}alweg_monorail_cab`;
const MONORAIL_CAR = `${RAIL}alweg_monorail_car`;
/** Paint for monorail trains, by seed: one red train and one blue, as Seattle runs. */
const MONORAIL_COLORS = ['#b3262c', '#1f4f9b'] as const;
/** Line speed of a monorail, m/s (about 40 mph), and how far short of the beam's end it stands. */
const MONORAIL_SPEED = 18;
const MONORAIL_END = 3;
/** Paint by car type: weathered, unbranded colors seen on North American freight cars. */
const FREIGHT_COLORS: Readonly<Record<string, readonly string[]>> = {
  boxcar_50ft: ['#7a3326', '#8a4a2c', '#5f3a2e', '#2f4f6b', '#6b6f4a'],
  covered_hopper: ['#b9b7ad', '#a9a59a', '#8f8c86', '#c2b8a3'],
  tank_car_dot117: ['#1d1e20', '#26282a', '#d9d6cf'],
  well_car_double_stack: ['#3d3f3c', '#58402e'],
  autorack_enclosed: ['#6d4a33', '#8d8b84', '#7a7369'],
  gondola_52ft: ['#3a3633', '#5b3527', '#2f3b33'],
  centerbeam_flatcar: ['#4b4a46', '#5a3e2e'],
};
/** Blocks of cars by how common they are in a mixed manifest, out of 100. */
const MANIFEST: readonly [string, number][] = [
  ['covered_hopper', 22],
  ['tank_car_dot117', 18],
  ['boxcar_50ft', 18],
  ['well_car_double_stack', 16],
  ['gondola_52ft', 10],
  ['centerbeam_flatcar', 8],
  ['autorack_enclosed', 8],
];

/** A small, stable pseudo-random sequence for consist make-up. */
function sequence(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** Coupled length of a vehicle spec. */
function coupledLength(spec: VehicleSpec): number {
  return spec.rail?.couplerLength ?? spec.length;
}

export interface EarthTrainsOptions {
  vehicles: EarthVehicles;
  rail: EarthRailNetwork;
  types: TypeLibrary;
}

/** Autopilot memory for a train an engineer drives. */
interface Engineer {
  /** +1 runs the way the engineer's cab faces, -1 backs (after reversing at the end of a line). */
  direction: 1 | -1;
  /** Stops already made (rounded positions), so the train leaves them. */
  visited: Set<string>;
  dwellUntil?: number;
  /** The stop it is braking for. */
  target?: { x: number; z: number; name: string };
  clock: number;
  /** Switching: meters run since the last reversal, and how far this move goes. */
  moved: number;
  limit: number;
  /** Clear track ahead in the running direction (meters), and when it was last measured. */
  clear: number;
  clearAt: number;
}

/** Where a standing car or another train's car reaches along the track: its coupler ends. */
interface Obstacle {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** How near a track may pass it, meters. */
  clear: number;
}
/** A track clears a car on its rails by this much, and one lying beside them by this, meters. */
const CLEAR = 1.6;
const CLEAR_WRECK = 4;

/** One of the view's ambient trains: its agents, lead first. */
interface AmbientTrain {
  lead: string;
  speed: number;
  cars: { id: string; agent: AmbientAgentData; x: number; y: number; z: number; yaw: number }[];
}
const AmbientAgent = componentHandle('ambientAgent') as ComponentType<AmbientAgentData>;
/**
 * An ambient train this far up the track of a train that may hit it gets its models built, and
 * becomes a real train inside the second distance plus a few seconds of closing speed, meters.
 */
const MEET_PREPARE = 700;
const MEET_TAKE = 100;
const MEET_SECONDS = 5;
/** Cars nobody put here go once the viewer is this far from them, meters. */
const LOOSE_LEAVE = 1500;
/** Seconds a train's last event is told in its status. */
const EVENT_SECONDS = 4;
/** A driver is warned of what lies within a stop from this braking, m/s², and a few seconds more. */
const WARN_BRAKING = 0.4;
const WARN_SECONDS = 6;
/** Share of the speed that would tip a train over that an engineer takes it round a curve at. */
const CURVE_CARE = 0.7;
/** What the kernel says of rail cars, by the event a viewer's train shows for it. */
const RAIL_EVENTS: Readonly<Record<string, EarthTrainEvent | undefined>> = {
  'rail-coupled': 'coupled',
  'rail-uncoupled': 'uncoupled',
  'rail-struck': 'bumped',
  'rail-derailed': 'derailed',
  'rail-rerailed': undefined,
};

/** Distance from a point to an obstacle's centerline, meters. */
function obstacleDistance(x: number, z: number, o: Obstacle): number {
  const dx = o.bx - o.ax,
    dz = o.bz - o.az;
  const length2 = dx * dx + dz * dz;
  const t =
    length2 > 1e-9 ? Math.max(0, Math.min(1, ((x - o.ax) * dx + (z - o.az) * dz) / length2)) : 0;
  return Math.hypot(x - (o.ax + dx * t), z - (o.az + dz * t));
}

/** A rail car `length` meters long over its couplers, standing at X/Z along `yaw`. */
function obstacle(x: number, z: number, yaw: number, length: number, clear = CLEAR): Obstacle {
  const hx = (Math.sin(yaw) * length) / 2,
    hz = (Math.cos(yaw) * length) / 2;
  return { ax: x - hx, az: z - hz, bx: x + hx, bz: z + hz, clear };
}

/** Yard switching speed, m/s (about 10 mph), and the shortest and longest move, meters. */
const SWITCHING_SPEED = 4.2;
const MOVE_MIN = 70;
const MOVE_MAX = 300;

export class EarthTrains {
  private readonly vehicles: EarthVehicles;
  private readonly rail: EarthRailNetwork;
  private readonly types: TypeLibrary;
  private readonly trains = new Map<string, EarthTrain>();
  private readonly engineers = new Map<string, Engineer>();
  private count = 0;
  private clock = 0;
  private refreshedAt = 0;
  /** When tunnel lines were last checked for the bores they run in (`EarthRailNetwork.admitBored`). */
  private boredAt = 0;
  private nextYard = 0;
  private yardSeed = 0;
  /** Rail cars the kernel moved or parted since the trains were last read (see `reconcile`). */
  private readonly touched = new Set<string>();
  private event: { kind: EarthTrainEvent; at: number } | undefined;
  /** What the viewer's train is too fast for, looked up a few times a second. */
  private warned: { at: number; car: string; hazard: RailHazard | undefined } | undefined;
  /** Ambient trains whose real models are being built: the ids their cars will take. */
  private readonly preparing = new Map<string, string[]>();
  private nextMeet = 0;
  private nextLeave = 0;
  /** A short explanation when spawning or boarding did not work. */
  message = '';

  private readonly unsubscribe: (() => void)[] = [];

  constructor(options: EarthTrainsOptions) {
    this.vehicles = options.vehicles;
    this.rail = options.rail;
    this.types = options.types;
    // Trains run through the tunnels the terrain draws, on their bores' floors.
    const root = this.vehicles.root;
    if (!this.rail.boring) this.rail.bores((x, z) => sampleTerrainTunnelFloor(root, x, z));
    for (const [type, kind] of Object.entries(RAIL_EVENTS))
      this.unsubscribe.push(
        this.world.on(type, (event) => {
          const payload = event.payload as Record<string, string | undefined>;
          const { entity, to, by, from } = payload;
          const cars = [entity, to, by, from].filter((id) => id !== undefined);
          for (const id of cars) this.touched.add(id);
          // Judged by the trains as they were: a car the viewer's train just took in is not yet
          // one of its cars, but the one that touched it is.
          const riding = this.trainNow(this.vehicles.mountedId);
          // Cars let go and pushed on are touched all the time.
          if (kind === 'bumped' && Number(payload.speed) < 0.5) return;
          if (kind !== undefined && cars.some((id) => riding?.cars.includes(id)))
            if (this.event?.kind !== 'derailed' || this.clock - this.event.at > EVENT_SECONDS)
              this.event = { kind, at: this.clock };
        }),
      );
  }

  private get world() {
    return this.vehicles.world;
  }

  /** Whether the entity library has rail vehicles to make a train of `kind` from. */
  available(kind: EarthTrainKind): boolean {
    return EarthTrains.makeUp(kind, this.types, 1).length > 0;
  }

  /**
   * A consist of `kind` from the library: a freight train is two road locomotives and a mixed
   * manifest in blocks; a passenger train a commuter locomotive and bilevel coaches (with a cab
   * car at the far end when the library has one); light rail two cars. Empty when the library
   * lacks the types.
   */
  static makeUp(kind: EarthTrainKind, types: TypeLibrary, seed: number): EarthTrainCar[] {
    const random = sequence(seed);
    const has = (id: string): boolean => types.has(id);
    if (kind === 'light-rail') {
      const id = 'molen.entities.transit.lightrail';
      return has(id) ? [{ type: id }, { type: id }] : [];
    }
    if (kind === 'monorail') {
      if (!has(MONORAIL_CAB)) return [];
      const color = MONORAIL_COLORS[Math.abs(Math.round(seed)) % MONORAIL_COLORS.length];
      const car = has(MONORAIL_CAR) ? MONORAIL_CAR : MONORAIL_CAB;
      return [
        { type: MONORAIL_CAB, color },
        { type: car, color },
        { type: car, color },
        { type: MONORAIL_CAB, color, turned: true },
      ];
    }
    if (kind === 'yard') {
      const switcher = [`${RAIL}emd_gp38_2`, `${RAIL}ge_es44ac`].find(has);
      if (!switcher) return [];
      const pool = MANIFEST.filter(([suffix]) => has(`${RAIL}${suffix}`));
      const cars: EarthTrainCar[] = [{ type: switcher }];
      const count = pool.length ? 3 + Math.floor(random() * 6) : 0;
      const total = pool.reduce((sum, [, weight]) => sum + weight, 0);
      for (let i = 0; i < count; i++) {
        let pick = random() * total;
        let suffix = (pool[pool.length - 1] as [string, number])[0];
        for (const [name, weight] of pool) {
          pick -= weight;
          if (pick < 0) {
            suffix = name;
            break;
          }
        }
        const colors = FREIGHT_COLORS[suffix] ?? ['#5a4a3e'];
        const color = colors[Math.floor(random() * colors.length)];
        cars.push({ type: `${RAIL}${suffix}`, ...(color !== undefined ? { color } : {}) });
      }
      return cars;
    }
    if (kind === 'passenger') {
      const loco = `${RAIL}mpi_mp36ph_3c`;
      const coach = `${RAIL}bombardier_bilevel_coach`;
      const cab = `${RAIL}bombardier_bilevel_cab_car`;
      if (!has(loco) || !has(coach)) return [];
      const coaches = 3 + Math.floor(random() * 3);
      return [
        { type: loco },
        ...Array.from({ length: coaches }, () => ({ type: coach })),
        ...(has(cab) ? [{ type: cab }] : [{ type: coach }]),
      ];
    }
    const road = `${RAIL}ge_es44ac`;
    if (!has(road)) return [];
    const cars: EarthTrainCar[] = [{ type: road }, { type: road }];
    const pool = MANIFEST.filter(([suffix]) => has(`${RAIL}${suffix}`));
    if (!pool.length) return cars;
    const total = pool.reduce((sum, [, weight]) => sum + weight, 0);
    const length = 14 + Math.floor(random() * 10);
    while (cars.length < length + 2) {
      let pick = random() * total;
      let suffix = (pool[pool.length - 1] as [string, number])[0];
      for (const [name, weight] of pool) {
        pick -= weight;
        if (pick < 0) {
          suffix = name;
          break;
        }
      }
      const colors = FREIGHT_COLORS[suffix] ?? ['#5a4a3e'];
      const color = colors[Math.floor(random() * colors.length)];
      const block = 2 + Math.floor(random() * 4);
      for (let i = 0; i < block && cars.length < length + 2; i++)
        cars.push({ type: `${RAIL}${suffix}`, ...(color !== undefined ? { color } : {}) });
    }
    return cars;
  }

  /**
   * Put a train of `kind` on the nearest suitable track within `radius` meters of X/Z (running
   * lines preferred over yards), heading the way `yaw` faces (kernel yaw: 0 faces +Z). Returns
   * the train, or undefined (with {@link message}) when there is no track or no rolling stock.
   */
  spawn(
    kind: EarthTrainKind,
    x: number,
    z: number,
    options: {
      radius?: number;
      yaw?: number;
      cars?: readonly EarthTrainCar[];
      seed?: number;
      /** Exactly here on the track, instead of the nearest suitable track to X/Z. */
      pose?: TrackPose;
    } = {},
  ): EarthTrain | undefined {
    this.message = '';
    const cars = options.cars ?? EarthTrains.makeUp(kind, this.types, options.seed ?? ++this.count);
    if (!cars.length) {
      this.message = 'No rolling stock for this train in the entity library';
      return undefined;
    }
    const radius = options.radius ?? 2500;
    const suits = (tags: Readonly<Record<string, string>>): boolean =>
      kind === 'monorail'
        ? isMonorailTrack(tags)
        : kind === 'light-rail'
          ? isLightRailTrack(tags)
          : !isLightRailTrack(tags) && !isMonorailTrack(tags);
    const any = options.pose ? undefined : this.rail.network.nearest(x, z, radius, suits);
    const running = options.pose
      ? undefined
      : this.rail.network.nearest(x, z, radius, (t) => suits(t) && isRunningTrack(t));
    const found = options.pose
      ? { pose: options.pose }
      : running && (!any || running.distance < any.distance + 200)
        ? running
        : any;
    if (!found) {
      this.message =
        kind === 'monorail'
          ? 'No monorail within reach: go closer to a monorail line'
          : kind === 'light-rail'
            ? 'No light rail within reach: fly closer to a tram or light-rail line'
            : 'No railway within reach: fly closer to a railway line';
      return undefined;
    }
    let { pose } = found;
    // Face the way the viewer looks.
    if (options.yaw !== undefined && Math.cos(pose.yaw - options.yaw) < 0)
      pose = { ...pose, yaw: pose.yaw + Math.PI };
    const id = `train-${++this.count}`;
    const specs = cars.map((car) => this.spec(car.type));
    if (specs.some((spec) => spec?.rail === undefined)) {
      this.message = 'A car in this train is not a rail vehicle';
      return undefined;
    }
    const offsets = consistOffsets(specs as VehicleSpec[]);
    const train: EarthTrain = { id, kind, cars: [] };
    // A monorail stands on its beam, high over the ground under it.
    const carried = this.rail.network.elevation(pose.x, pose.z);
    const ground =
      carried !== undefined && Number.isFinite(carried)
        ? carried
        : (this.vehicles.environment.groundHeight(pose.x, pose.z) ?? 0);
    for (const [i, car] of cars.entries()) {
      const carId = `${id}-car-${i}`;
      const spawned = this.vehicles.spawn(car.type, [pose.x, ground, pose.z], pose.yaw, {
        id: carId,
        retain: true,
        onTrack: true,
        ...(car.color !== undefined ? { color: car.color } : {}),
      });
      if (spawned === undefined) {
        this.message = this.vehicles.message || 'Could not place the train';
        for (const placed of train.cars) this.vehicles.remove(placed);
        return undefined;
      }
      train.cars.push(spawned);
      if (i > 0)
        this.world.set(spawned, Coupled, {
          leader: train.cars[0] as string,
          offset: offsets[i] ?? 0,
          ...(car.turned ? { turned: true } : {}),
        });
    }
    const lead = train.cars[0] as string;
    if (!this.settle(lead)) {
      this.message = 'The track here has not finished loading';
      for (const placed of train.cars) this.vehicles.remove(placed);
      return undefined;
    }
    this.trains.set(id, train);
    // A monorail's riders take passenger seats; its cab is the engineer's.
    if (kind === 'monorail') for (const car of train.cars) this.vehicles.passengerFirst.add(car);
    return train;
  }

  /**
   * Lay the consist on the track behind its leader; where the track ends too soon behind it,
   * draw the leader forward until the whole train fits.
   */
  private settle(lead: string): boolean {
    const environment = this.vehicles.environment;
    if (!settleRailConsist(this.world, lead, environment)) return false;
    const state = this.world.get(lead, VehicleState);
    if (!state?.track?.ended) return true;
    const length = this.consistLength(lead);
    const t = this.world.get(lead, Transform);
    if (!t) return true;
    const track = environment.track;
    const moved = track?.advance({ x: t.pos[0], z: t.pos[2], yaw: state.yaw }, length, 0);
    if (!moved || moved.moved < 1) return true;
    this.world.set(lead, Transform, { ...t, pos: [moved.pose.x, t.pos[1], moved.pose.z] });
    const { track: _laid, ...rest } = state;
    this.world.set(lead, VehicleState, { ...rest, yaw: moved.pose.yaw });
    return settleRailConsist(this.world, lead, environment);
  }

  private spec(type: string): VehicleSpec | undefined {
    if (!this.types.has(type)) return undefined;
    const vehicle = this.types.components(type).vehicle as unknown as VehicleData | undefined;
    return vehicle?.spec;
  }

  /** Length of a consist from its leader's centre to its rear coupler, meters. */
  private consistLength(lead: string): number {
    let length =
      coupledLength(this.world.get(lead, Vehicle)?.spec ?? ({ length: 0 } as VehicleSpec)) / 2;
    for (const [id, coupled] of this.world.query(Coupled)) {
      if (coupled.leader !== lead) continue;
      const spec = this.world.get(id, Vehicle)?.spec;
      if (spec) length = Math.max(length, coupled.offset + coupledLength(spec) / 2);
    }
    return length;
  }

  /** The train an entity belongs to. */
  trainOf(entity: string | undefined): EarthTrain | undefined {
    this.reconcile();
    return this.trainNow(entity);
  }

  private trainNow(entity: string | undefined): EarthTrain | undefined {
    if (entity === undefined) return undefined;
    for (const train of this.trains.values()) if (train.cars.includes(entity)) return train;
    return undefined;
  }

  /** Trains in the world, cars left standing or lying off the rails among them (`loose`). */
  list(): EarthTrain[] {
    this.reconcile();
    return [...this.trains.values()];
  }

  private powered(car: string): boolean {
    return (this.world.get(car, Vehicle)?.spec.rail?.power ?? 0) > 0;
  }

  /** The car whose seat a train's engineer holds, or undefined without one. */
  private cabOf(train: EarthTrain): string | undefined {
    return train.engineer === undefined
      ? undefined
      : this.world.get(train.engineer, Mounted)?.vehicle;
  }

  /**
   * After the kernel coupled, parted or derailed cars: make each train the cars it has now. A train
   * that came apart stays the part its driver is in (or its locomotive); the other parts, and yard
   * cars that were run into, become trains of their own; one coupled into another is no more.
   */
  private reconcile(): void {
    if (this.touched.size === 0) return;
    const ids = new Set(this.touched);
    this.touched.clear();
    for (const train of this.trains.values()) for (const car of train.cars) ids.add(car);
    const groups = new Map<string, string[]>();
    const grouped = new Set<string>();
    for (const id of ids) {
      if (grouped.has(id) || !this.world.has(id, Vehicle)) continue;
      const cars = railConsist(this.world, id);
      if (cars.length === 0) continue;
      for (const car of cars) {
        grouped.add(car);
        this.vehicles.claim(car);
      }
      groups.set(cars[0] as string, cars);
    }
    const mounted = this.vehicles.mountedId;
    const riding = this.trainNow(mounted);
    const matches: { train: EarthTrain; cars: string[]; score: number }[] = [];
    for (const cars of groups.values())
      for (const train of this.trains.values()) {
        const shared = cars.filter((car) => train.cars.includes(car)).length;
        if (shared === 0) continue;
        let score = shared;
        if (cars.some((car) => this.powered(car))) score += 1e3;
        const cab = this.cabOf(train);
        if (cab !== undefined && cars.includes(cab)) score += 1e4;
        // The viewer's own train first of all, and it stays whatever they sit in.
        if (train === riding) score += cars.includes(mounted ?? '') ? 1e6 : -1e5;
        else if (!train.loose) score += 10;
        matches.push({ train, cars, score });
      }
    matches.sort((a, b) => b.score - a.score || (a.train.id < b.train.id ? -1 : 1));
    // Where the cars of each part came from, before any list changes.
    const source = new Map<string, EarthTrain>();
    for (const train of this.trains.values()) for (const car of train.cars) source.set(car, train);
    const kept = new Set<EarthTrain>();
    const placed = new Set<string[]>();
    for (const { train, cars } of matches) {
      if (kept.has(train) || placed.has(cars)) continue;
      kept.add(train);
      placed.add(cars);
      train.cars = cars;
    }
    for (const train of [...this.trains.values()])
      if (!kept.has(train)) {
        this.dismissEngineer(train);
        this.trains.delete(train.id);
      }
    for (const cars of groups.values()) {
      if (placed.has(cars)) continue;
      const id = `train-${++this.count}`;
      const kind = source.get(cars[0] as string)?.kind;
      this.trains.set(id, {
        id,
        kind: kind === undefined || kind === 'yard' ? 'freight' : kind,
        cars,
        loose: true,
      });
    }
    for (const train of this.trains.values()) {
      const lying = this.world.get(train.cars[0] ?? '', VehicleState)?.derailed !== undefined;
      if (lying) train.derailed = true;
      else delete train.derailed;
      const cab = this.cabOf(train);
      // An engineer leaves a wreck, and gives up the train to a viewer who drives it.
      if (
        train.engineer !== undefined &&
        (lying ||
          cab === undefined ||
          !train.cars.includes(cab) ||
          (train.cars.includes(mounted ?? '') && !this.vehicles.ridingAsPassenger()))
      ) {
        this.dismissEngineer(train);
        delete train.autonomous;
      }
    }
  }

  /**
   * Open a coupler of the train the viewer drives: the cars ahead of its locomotives (the way the
   * cab faces) are let go, or when there are none the cars behind. Locomotives on their own part
   * behind the viewer's. It works standing or rolling: cars being pushed roll on when the train
   * brakes. False, with {@link message}, when there is nothing to let go.
   */
  uncouple(): boolean {
    this.message = '';
    const mounted = this.vehicles.mountedId;
    const train = this.trainOf(mounted);
    if (mounted === undefined || train === undefined) {
      this.message = 'Drive a train to uncouple its cars';
      return false;
    }
    if (this.vehicles.ridingAsPassenger()) {
      this.message = 'Only the driver can uncouple cars';
      return false;
    }
    if (train.kind === 'monorail') {
      this.message = "A monorail's cars do not uncouple";
      return false;
    }
    const { cars } = train;
    const at = cars.indexOf(mounted);
    let first = at,
      last = at;
    while (first > 0 && this.powered(cars[first - 1] as string)) first--;
    while (last + 1 < cars.length && this.powered(cars[last + 1] as string)) last++;
    const facesHead = !railCarTurned(this.world, mounted);
    const cuts = facesHead ? [first, last + 1, at + 1, at] : [last + 1, first, at, at + 1];
    const cut = cuts.find((index) => index > 0 && index < cars.length);
    const car = cut === undefined ? undefined : cars[cut];
    if (
      car === undefined ||
      uncoupleRail(this.world, car, railCarTurned(this.world, car) ? 'rear' : 'front') === undefined
    ) {
      this.message = 'No cars are coupled to this one';
      return false;
    }
    this.reconcile();
    return true;
  }

  /**
   * Seat the viewer aboard: `driver` in the lead cab, or the nearest car to it that has one (the
   * engineer, if any, steps out), or
   * `passenger` in a coach (a seat in the cab when the train has no coach) while an engineer
   * drives.
   */
  board(train: EarthTrain, role: 'driver' | 'passenger'): boolean {
    this.message = '';
    const lead = this.cab(train);
    if (role === 'driver') {
      if (lead === undefined) {
        this.message = 'No car of this train has a cab';
        return false;
      }
      this.dismissEngineer(train);
      if (!this.vehicles.board(lead, 'driver')) {
        this.message = this.vehicles.message || 'Could not reach the cab';
        return false;
      }
      return true;
    }
    const seated = (id: string): boolean =>
      (this.world.get(id, Mountable)?.seats ?? []).some((seat) => seat.role === 'passenger');
    const coaches = train.cars.filter(
      (id) => seated(id) && this.world.get(id, Vehicle)?.spec.bodyStyle === 'passenger-car',
    );
    const car = coaches[Math.floor(coaches.length / 2)] ?? train.cars.find(seated);
    const seat = car !== undefined ? this.passengerSeat(car) : undefined;
    if (car === undefined || seat === undefined || !this.vehicles.board(car, seat)) {
      this.message = this.vehicles.message || 'No free passenger seat on this train';
      return false;
    }
    this.ride(train);
    return true;
  }

  /**
   * The car a train is driven from: its first with a cab, or its last where only that one has (a
   * train backed onto its cars), else the nearest to the head.
   */
  private cab(train: EarthTrain): string | undefined {
    const seated = train.cars.filter((car) =>
      this.world.get(car, Mountable)?.seats.some((seat) => seat.role === 'driver'),
    );
    const tail = train.cars[train.cars.length - 1];
    return (
      seated.find((car) => car === train.cars[0]) ?? seated.find((car) => car === tail) ?? seated[0]
    );
  }

  private drives(mounted: { vehicle: string; seat: string }): boolean {
    const seats = this.world.get(mounted.vehicle, Mountable)?.seats;
    return seats?.find((seat) => seat.id === mounted.seat)?.role === 'driver';
  }

  private passengerSeat(car: string): string | undefined {
    const taken = new Set<string>();
    for (const [, mounted] of this.world.query(Mounted))
      if (mounted.vehicle === car) taken.add(mounted.seat);
    return this.world
      .get(car, Mountable)
      ?.seats.find((seat) => seat.role === 'passenger' && !taken.has(seat.id))?.id;
  }

  /**
   * An engineer takes the driver's seat in the train's cab and drives while the viewer rides elsewhere
   * in the train (call after the viewer took a passenger seat on foot). No-op when someone
   * already drives.
   */
  ride(train: EarthTrain): void {
    const lead = this.cab(train);
    if (lead === undefined || train.engineer !== undefined) return;
    const seat = this.world.get(lead, Mountable)?.seats.find((s) => s.role === 'driver')?.id;
    const occupied = [...this.world.query(Mounted)].some(
      ([, mounted]) => train.cars.includes(mounted.vehicle) && this.drives(mounted),
    );
    if (occupied || seat === undefined) return;
    const engineer = `${train.id}-engineer`;
    const t = this.world.get(lead, Transform);
    if (!t) return;
    if (!this.world.exists(engineer))
      this.world.spawnRaw({ transform: { pos: [...t.pos], rot: [...t.rot] } }, engineer);
    this.world.set(engineer, Mounted, { vehicle: lead, seat });
    train.engineer = engineer;
    this.engineers.set(train.id, {
      direction: train.kind === 'monorail' ? this.awayFromEnd(train) : 1,
      visited: new Set(),
      // A monorail's doors close a few seconds after the viewer steps aboard.
      ...(train.kind === 'monorail' ? { dwellUntil: 6 } : {}),
      clock: 0,
      moved: 0,
      limit: MOVE_MIN + ((this.count * 0.618) % 1) * (MOVE_MAX - MOVE_MIN),
      clear: Number.POSITIVE_INFINITY,
      clearAt: Number.NEGATIVE_INFINITY,
    });
  }

  /**
   * The way a train standing at a terminus leaves: forward, unless the track ends just ahead of
   * its lead (it came in nose first), then backing out.
   */
  private awayFromEnd(train: EarthTrain): 1 | -1 {
    const front = this.runningEnd(train, 1);
    const track = this.vehicles.environment.track;
    if (!front || !track) return 1;
    const ahead = track.advance(front, 40, 0);
    return ahead && ahead.moved < 39 ? -1 : 1;
  }

  private dismissEngineer(train: EarthTrain): void {
    if (train.engineer === undefined) return;
    if (this.world.exists(train.engineer)) this.world.destroy(train.engineer);
    delete train.engineer;
    this.engineers.delete(train.id);
  }

  /** Remove a train and everyone's seat in it. */
  remove(train: EarthTrain): void {
    this.dismissEngineer(train);
    for (const car of train.cars) {
      this.vehicles.passengerFirst.delete(car);
      this.vehicles.remove(car);
    }
    this.trains.delete(train.id);
  }

  /**
   * Once a frame: engineers drive the trains the viewer rides as a passenger and leave trains
   * nobody rides any more, and trains take in and give up cars as they couple, part and derail.
   */
  update(dt: number): void {
    this.clock += dt;
    this.reconcile();
    // A tile's bores are built after its track is handed over, and shown later still.
    if (this.clock - this.boredAt > 0.5) {
      this.boredAt = this.clock;
      this.rail.admitBored();
    }
    // Terrain refines as finer tiles stream in: stand every train on the current heights.
    if (this.clock - this.refreshedAt > 2) {
      this.refreshedAt = this.clock;
      // Decks are only found near the collision neighbourhood; on a bridge keep the height the
      // lead measured as it crossed rather than drop to the ground beneath.
      const environment = this.vehicles.environment;
      const refresh = {
        ...environment,
        groundHeight: (x: number, z: number, y?: number) =>
          this.rail.network.nearest(x, z, 3)?.tags.bridge
            ? undefined
            : environment.groundHeight(x, z, y),
      };
      for (const train of this.trains.values())
        if (train.cars[0] !== undefined) refreshRailHeights(this.world, train.cars[0], refresh);
    }
    const riding = this.trainNow(this.vehicles.mountedId);
    if (this.clock >= this.nextLeave) {
      this.nextLeave = this.clock + 2;
      this.leaveBehind(riding);
    }
    if (this.clock >= this.nextMeet) {
      this.nextMeet = this.clock + 0.25;
      this.lookAhead(riding);
    }
    for (const train of this.trains.values()) {
      if (train.engineer === undefined) continue;
      if (!train.autonomous && (riding !== train || !this.vehicles.ridingAsPassenger())) {
        // Nobody aboard: bring it to a stand and leave it there.
        const speed = this.world.get(train.cars[0] ?? '', VehicleState)?.speed ?? 0;
        if (Math.abs(speed) < 0.1) this.dismissEngineer(train);
        else driveVehicle(this.world, train.engineer, { throttle: 0, steering: 0, brake: true });
        continue;
      }
      const engineer = this.engineers.get(train.id);
      if (engineer) driveVehicle(this.world, train.engineer, this.drive(train, engineer, dt));
    }
  }

  /** Loose cars, wrecks and trains taken from ambient traffic go once the viewer is far away. */
  private leaveBehind(riding: EarthTrain | undefined): void {
    const from = this.vehicles.observedFrom;
    if (from === undefined) return;
    for (const train of [...this.trains.values()]) {
      if (train.loose !== true || train === riding) continue;
      const near = train.cars.some((car) => {
        const at = this.world.get(car, Transform)?.pos;
        return at !== undefined && Math.hypot(at[0] - from[0], at[2] - from[2]) < LOOSE_LEAVE;
      });
      if (!near) this.remove(train);
    }
  }

  /**
   * What the trains with nobody minding the track ahead (the viewer's own, and cars rolling loose)
   * may run into: parked cars near their ends are kept ready, and an ambient train on their track
   * becomes a real one, driven on by an engineer, in time to be struck, coupled to or pushed.
   */
  private lookAhead(riding: EarthTrain | undefined): void {
    const track = this.vehicles.environment.track;
    const watch: { x: number; z: number }[] = [];
    const traffic = track === undefined ? [] : this.ambientTrains();
    const met = new Set<string>();
    if (track !== undefined)
      for (const train of [...this.trains.values()]) {
        const lead = train.cars[0];
        const state = lead === undefined ? undefined : this.world.get(lead, VehicleState);
        if (train.engineer !== undefined || lead === undefined || !state?.track) continue;
        const speed = trailSpeed(state);
        if (train !== riding && Math.abs(speed) < 0.5) continue;
        for (const sense of [1, -1] as const) {
          const end = railEnd(this.world, lead, sense, track);
          if (!end) continue;
          watch.push(end);
          if (traffic.length === 0 || (Math.abs(speed) > 0.5 && speed * sense < 0)) continue;
          const y = this.world.get(lead, Transform)?.pos[1] ?? 0;
          const found = this.trafficAhead(end, y, traffic);
          if (!found || met.has(found.train.lead)) continue;
          met.add(found.train.lead);
          const ready = this.prepare(found.train);
          const closing = Math.abs(speed) + found.train.speed;
          // At the last moment whether its models are built or not: a hit may not pass through.
          if (
            found.distance < MEET_TAKE + closing * MEET_SECONDS &&
            (ready || found.distance < 30 + closing * 2)
          )
            this.take(found.train);
        }
      }
    this.vehicles.watchRails(watch);
    for (const [lead, ids] of this.preparing)
      if (!met.has(lead)) {
        for (const id of ids) this.vehicles.unprepare(id);
        this.preparing.delete(lead);
      }
  }

  /** The view's ambient trains whose every car is a rail vehicle of the library. */
  private ambientTrains(): AmbientTrain[] {
    const trains = new Map<string, AmbientTrain>();
    for (const [id, agent, t] of this.world.query(AmbientAgent, Transform)) {
      if (agent.kind !== 'train' || agent.hidden === true) continue;
      const lead = agent.consist ?? id;
      let train = trains.get(lead);
      if (train === undefined) {
        train = { lead, speed: agent.speed, cars: [] };
        trains.set(lead, train);
      }
      const [x, y, z, w] = t.rot;
      train.cars.push({
        id,
        agent,
        x: t.pos[0],
        y: t.pos[1],
        z: t.pos[2],
        yaw: Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)),
      });
    }
    return [...trains.values()].filter((train) => {
      const behind = ({ agent }: AmbientTrain['cars'][number]): number =>
        agent.offset ?? (agent.carIndex ?? 0) * agent.length;
      train.cars.sort((a, b) => behind(a) - behind(b));
      const lead = train.cars.findIndex((car) => car.id === train.lead);
      if (lead < 0) return false;
      train.cars.unshift(...train.cars.splice(lead, 1));
      return train.cars.every(({ agent }) => this.spec(agent.type)?.rail !== undefined);
    });
  }

  private trafficAhead(
    from: TrackPose,
    y: number,
    traffic: readonly AmbientTrain[],
  ): { train: AmbientTrain; distance: number } | undefined {
    const obstacles: Obstacle[] = [];
    const owners: AmbientTrain[] = [];
    for (const train of traffic)
      for (const car of train.cars) {
        if (Math.hypot(car.x - from.x, car.z - from.z) > MEET_PREPARE + 30) continue;
        if (Math.abs(car.y - y) > 25) continue;
        obstacles.push(obstacle(car.x, car.z, car.yaw, car.agent.length));
        owners.push(train);
      }
    const hit = this.firstOnTrack(from, obstacles, MEET_PREPARE);
    const train = hit && owners[hit.index];
    return train && { train, distance: hit.distance };
  }

  private takenId(agent: string): string {
    return `taken-${agent}`;
  }

  /** Have the models of an ambient train's cars built; whether all of them are. */
  private prepare(train: AmbientTrain): boolean {
    let ids = this.preparing.get(train.lead);
    if (ids === undefined) {
      ids = train.cars.map(({ id, agent }) => {
        this.vehicles.prepare(this.takenId(id), agent.type, agent.color);
        return this.takenId(id);
      });
      this.preparing.set(train.lead, ids);
    }
    return ids.every((id) => this.vehicles.ready(id));
  }

  /** Make an ambient train a real one where it runs, at its speed, with an engineer in its cab. */
  private take(train: AmbientTrain): void {
    const head = train.cars[0];
    if (head === undefined) return;
    this.preparing.delete(train.lead);
    const specs = train.cars.map(({ agent }) => this.spec(agent.type) as VehicleSpec);
    const offsets = consistOffsets(specs);
    const cars: string[] = [];
    for (const { id: agent, agent: data } of train.cars) {
      const id = this.takenId(agent);
      // One still being built is loaded as any other car's.
      if (!this.vehicles.ready(id)) this.vehicles.unprepare(id);
      const car = this.vehicles.spawn(data.type, [head.x, head.y, head.z], head.yaw, {
        id,
        retain: true,
        onTrack: true,
        ...(data.color !== undefined ? { color: data.color } : {}),
      });
      if (car === undefined) break;
      if (cars[0] !== undefined)
        this.world.set(car, Coupled, { leader: cars[0], offset: offsets[cars.length] ?? 0 });
      cars.push(car);
    }
    const lead = cars[0];
    const path = train.cars.map((car): [number, number] => [car.x, car.z]);
    if (
      lead === undefined ||
      cars.length < train.cars.length ||
      !settleRailConsist(this.world, lead, this.vehicles.environment, path)
    ) {
      for (const car of cars) this.vehicles.remove(car);
      return;
    }
    for (const { id } of train.cars) this.world.destroy(id);
    // Ambient trains take their curves as fast as their line allows.
    const track = this.vehicles.environment.track;
    const safe = track === undefined ? train.speed : railSpeedLimit(this.world, lead, track) * 0.9;
    this.world.patch(lead, VehicleState, { speed: Math.min(train.speed, safe) });
    const tags = this.rail.network.tagsAt({ x: head.x, z: head.z, yaw: head.yaw });
    const id = `train-${++this.count}`;
    const taken: EarthTrain = {
      id,
      kind:
        tags && isLightRailTrack(tags)
          ? 'light-rail'
          : specs.some((spec) => spec.bodyStyle === 'passenger-car')
            ? 'passenger'
            : 'freight',
      cars,
      autonomous: true,
      loose: true,
    };
    this.trains.set(id, taken);
    this.ride(taken);
  }

  /** The engineer's control input this frame. */
  private drive(train: EarthTrain, engineer: Engineer, dt: number): VehicleInputData {
    engineer.clock += dt;
    const lead = train.cars[0] as string;
    const cab = this.cabOf(train) ?? lead;
    const state = this.world.get(lead, VehicleState);
    const t = this.world.get(lead, Transform);
    const spec = this.world.get(lead, Vehicle)?.spec;
    const cabSpec = this.world.get(cab, Vehicle)?.spec ?? spec;
    const track = this.vehicles.environment.track;
    const hold: VehicleInputData = { throttle: 0, steering: 0, brake: true };
    if (!state?.track || !t || !spec || !cabSpec || !track) return hold;
    // Which way the train runs along its trail: its cab may face the rear of it.
    const way = railCarTurned(this.world, cab) ? -engineer.direction : engineer.direction;
    const speed = trailSpeed(state) * way;
    if (engineer.dwellUntil !== undefined) {
      if (engineer.clock < engineer.dwellUntil) return hold;
      delete engineer.dwellUntil;
    }
    // Where the train runs from: its head, or its tail when backing.
    const length = this.consistLength(lead);
    const from =
      way > 0
        ? { x: t.pos[0], z: t.pos[2], yaw: trailYaw(state) }
        : (() => {
            const tail = trailAt(state.track.trail, length);
            return { x: tail.x, z: tail.z, yaw: tail.yaw + Math.PI };
          })();
    const light = train.kind === 'light-rail';
    const yard = train.kind === 'yard';
    const monorail = train.kind === 'monorail';
    const passenger = train.kind === 'passenger' || light || monorail;
    engineer.moved += Math.abs(state.speed) * dt;
    const tags = this.rail.network.tagsAt(from);
    const lineSpeed = yard
      ? SWITCHING_SPEED
      : monorail
        ? MONORAIL_SPEED
        : light
          ? 15
          : tags && !isRunningTrack(tags)
            ? 4.5
            : passenger
              ? 26
              : 22;
    const cruise = Math.min(
      lineSpeed,
      engineer.direction > 0 ? cabSpec.maxSpeed : cabSpec.reverseSpeed,
    );
    const braking = passenger ? 0.6 : yard ? 0.3 : 0.35;
    const lateral = passenger ? 1.0 : 0.8;
    // Look along the route: curves, the end of the track and the next stop limit the speed.
    const horizon = Math.max(250, (speed * speed) / (2 * braking) + 80);
    // The cars still in a curve behind the head hold it to that curve's speed.
    let allowed = Math.min(cruise, CURVE_CARE * railSpeedLimit(this.world, lead, track));
    let pose = from;
    let previousYaw = from.yaw;
    let walked = 0;
    // A monorail runs from terminus to terminus: its stations are where its beams end.
    const stops =
      passenger && !monorail
        ? this.rail
            .stopsNear(from.x, from.z, horizon + 120)
            .filter((stop) => !engineer.visited.has(key(stop)))
        : [];
    let stopAt: { distance: number; stop: (typeof stops)[number] } | undefined;
    let endAhead = false;
    let endPose: TrackPose | undefined;
    const STEP = 10;
    while (walked < horizon) {
      const next = track.advance(pose, STEP, 0);
      if (!next || next.moved < 0.5) {
        // The end of the track: stand 12 m short of it (a monorail at its buffer).
        // Running forward, `from` is the lead's centre: its nose is half a car further on.
        const nose = way > 0 ? coupledLength(spec) / 2 : 0;
        const margin = monorail ? MONORAIL_END + nose : Math.max(12, nose + 2);
        allowed = Math.min(allowed, Math.sqrt(Math.max(0, 2 * braking * (walked - margin))));
        endAhead = walked < 40;
        endPose = pose;
        break;
      }
      walked += next.moved;
      // A switcher keeps to the yard: the main line is the end of its track.
      if (yard && walked > 10 && isRunningTrack(this.rail.network.tagsAt(next.pose) ?? {})) {
        allowed = Math.min(allowed, Math.sqrt(Math.max(0, 2 * braking * (walked - 25))));
        endAhead ||= walked < 50;
        break;
      }
      let turn = Math.abs(next.pose.yaw - previousYaw) % (2 * Math.PI);
      if (turn > Math.PI) turn = 2 * Math.PI - turn;
      if (turn > 1e-4) {
        const radius = next.moved / turn;
        const curve = Math.sqrt(lateral * radius);
        allowed = Math.min(
          allowed,
          Math.sqrt(curve * curve + 2 * braking * Math.max(0, walked - STEP)),
        );
      }
      previousYaw = next.pose.yaw;
      pose = next.pose;
      for (const stop of stops)
        if (!stopAt && Math.hypot(stop.x - pose.x, stop.z - pose.z) < 18)
          // Stop with the middle of the train at the platform.
          stopAt = { distance: walked + (way > 0 ? length / 2 : -length / 2), stop };
    }
    if (stopAt) {
      engineer.target = { x: stopAt.stop.x, z: stopAt.stop.z, name: stopAt.stop.name };
      const to = Math.max(0, stopAt.distance - 2);
      allowed = Math.min(allowed, Math.sqrt(2 * braking * to));
      if (to < 6 && Math.abs(speed) < 0.15) {
        engineer.visited.add(key(stopAt.stop));
        engineer.dwellUntil = engineer.clock + (light ? 18 : 30);
        delete engineer.target;
        return hold;
      }
    } else if (monorail) {
      const ahead = this.stationAhead(from);
      if (ahead) engineer.target = ahead;
      else delete engineer.target;
    } else delete engineer.target;
    // Standing cars and other trains ahead end the track short of them.
    if (engineer.clock - engineer.clearAt > 0.3) {
      engineer.clearAt = engineer.clock;
      engineer.clear = this.clearance(train, from, horizon);
    }
    const blocked = engineer.clear < horizon;
    if (blocked)
      allowed = Math.min(allowed, Math.sqrt(Math.max(0, 2 * braking * (engineer.clear - 8))));
    // A switching move ends after its distance.
    if (yard)
      allowed = Math.min(
        allowed,
        Math.sqrt(Math.max(0, 2 * braking * (engineer.limit - engineer.moved))),
      );
    const moveDone = yard && engineer.moved >= engineer.limit - 1;
    // A monorail's beam ends only at a terminus; any other end is track still streaming in, so
    // it waits there for the beam ahead rather than turning back.
    const guideways = this.rail.guideways;
    if (
      monorail &&
      endAhead &&
      endPose !== undefined &&
      guideways !== undefined &&
      guideways.stationsNear(endPose.x, endPose.z, 3000).length > 0 &&
      !guideways.stationAt(endPose.x, endPose.z) &&
      allowed < 0.5
    )
      return hold;
    if (
      (state.track.ended ||
        (endAhead && allowed < 0.5) ||
        (blocked && engineer.clear < 14) ||
        moveDone) &&
      Math.abs(speed) < 0.15
    ) {
      // End of the line (or of the move): wait, then run back the other way.
      engineer.direction = engineer.direction > 0 ? -1 : 1;
      engineer.visited.clear();
      engineer.moved = 0;
      engineer.limit =
        MOVE_MIN + ((engineer.clock * 0.618 + this.count * 0.37) % 1) * (MOVE_MAX - MOVE_MIN);
      engineer.clear = Number.POSITIVE_INFINITY;
      engineer.clearAt = Number.NEGATIVE_INFINITY;
      engineer.dwellUntil =
        engineer.clock + (yard ? 12 + ((engineer.clock * 0.37) % 1) * 25 : monorail ? 25 : 40);
      return hold;
    }
    const d = engineer.direction;
    if (speed > allowed + 0.4)
      return { throttle: -d * Math.min(1, (speed - allowed) / 2 + 0.3), steering: 0, brake: false };
    if (speed < allowed - 0.6)
      return { throttle: d * Math.min(1, (allowed - speed) / 3 + 0.25), steering: 0, brake: false };
    if (allowed < 0.2) return hold;
    return { throttle: d * 0.15, steering: 0, brake: false };
  }

  /** The guideway station ahead of a monorail running from `from`, for its HUD. */
  private stationAhead(from: TrackPose): { x: number; z: number; name: string } | undefined {
    const guideways = this.rail.guideways;
    if (!guideways) return undefined;
    const fx = Math.sin(from.yaw),
      fz = Math.cos(from.yaw);
    let best: { x: number; z: number; name: string; distance: number } | undefined;
    for (const station of guideways.stationsNear(from.x, from.z, 3000)) {
      if (guideways.stationAt(from.x, from.z)?.id === station.id) continue;
      const n = station.outline.length || 1;
      const x = station.outline.reduce((sum, p) => sum + p[0], 0) / n;
      const z = station.outline.reduce((sum, p) => sum + p[1], 0) / n;
      const distance = Math.hypot(x - from.x, z - from.z);
      if ((x - from.x) * fx + (z - from.z) * fz <= 0 && distance > 60) continue;
      if (!best || distance < best.distance) best = { x, z, name: station.title, distance };
    }
    return best && { x: best.x, z: best.z, name: best.name };
  }

  /** Standing cars and every other train's cars, ambient ones too, as segments along their tracks. */
  private obstacles(except: EarthTrain, x: number, z: number, reach: number): Obstacle[] {
    const list: Obstacle[] = [];
    const add = (px: number, pz: number, yaw: number, length: number, clear?: number): void => {
      if (Math.hypot(px - x, pz - z) <= reach + length)
        list.push(obstacle(px, pz, yaw, length, clear));
    };
    const taken = new Set<string>();
    for (const train of this.trains.values()) {
      for (const car of train.cars) taken.add(car);
      if (train === except) continue;
      for (const car of train.cars) {
        const t = this.world.get(car, Transform);
        const state = this.world.get(car, VehicleState);
        const spec = this.world.get(car, Vehicle)?.spec;
        if (t && state && spec)
          add(
            t.pos[0],
            t.pos[2],
            state.yaw,
            coupledLength(spec),
            state.derailed === undefined ? CLEAR : CLEAR_WRECK,
          );
      }
    }
    for (const p of this.vehicles.parkedRailCars())
      if (!taken.has(p.id)) add(p.position[0], p.position[2], p.yaw, coupledLength(p.spec));
    const y = this.world.get(except.cars[0] ?? '', Transform)?.pos[1];
    for (const train of this.ambientTrains())
      for (const car of train.cars)
        if (y === undefined || Math.abs(car.y - y) < 25)
          add(car.x, car.z, car.yaw, car.agent.length);
    return list;
  }

  /**
   * Clear track from `from` (a coupler end, facing the way the train runs) up to `horizon`
   * meters: the distance to the first standing car or other train on it, or Infinity.
   */
  private clearance(train: EarthTrain, from: TrackPose, horizon: number): number {
    const obstacles = this.obstacles(train, from.x, from.z, horizon + 30);
    return this.firstOnTrack(from, obstacles, horizon)?.distance ?? Number.POSITIVE_INFINITY;
  }

  /** The first of `obstacles` on the track from `from`, within `horizon` meters. */
  private firstOnTrack(
    from: TrackPose,
    obstacles: readonly Obstacle[],
    horizon: number,
  ): { index: number; distance: number } | undefined {
    const track = this.vehicles.environment.track;
    if (!track || obstacles.length === 0) return undefined;
    let pose = from;
    let walked = 0;
    while (walked < horizon) {
      for (const [index, o] of obstacles.entries())
        if (obstacleDistance(pose.x, pose.z, o) < o.clear) return { index, distance: walked };
      const next = track.advance(pose, 3, 0);
      if (!next || next.moved < 0.5) break;
      walked += next.moved;
      pose = next.pose;
    }
    return undefined;
  }

  /** The coupler end a train runs from: +1 the way its cab faces, -1 behind it. */
  private runningEnd(train: EarthTrain, direction: 1 | -1): TrackPose | undefined {
    const track = this.vehicles.environment.track;
    const lead = train.cars[0];
    if (lead === undefined || track === undefined) return undefined;
    const turned = railCarTurned(this.world, this.cabOf(train) ?? lead);
    return railEnd(this.world, lead, (turned ? -direction : direction) as 1 | -1, track);
  }

  /**
   * Keep yard switchers working near an observer: up to `max` short cuts behind a switcher on
   * yard and siding tracks within `radius` meters, on stretches clear of standing cars, each
   * running back and forth under its own engineer. Switchers left far behind (and nobody aboard)
   * go. Call every frame; it looks for room a few times a minute.
   */
  yard(observer: readonly number[], options: { max?: number; radius?: number } = {}): void {
    const max = options.max ?? 2;
    const radius = options.radius ?? 1400;
    const x = observer[0] ?? 0,
      z = observer[2] ?? 0;
    const riding = this.trainOf(this.vehicles.mountedId);
    const switchers = [...this.trains.values()].filter((t) => t.kind === 'yard');
    for (const train of switchers) {
      const at = this.world.get(train.cars[0] ?? '', Transform)?.pos;
      if (train !== riding && (!at || Math.hypot(at[0] - x, at[2] - z) > radius * 1.8))
        this.remove(train);
    }
    if (this.clock < this.nextYard) return;
    this.nextYard = this.clock + 4;
    if ([...this.trains.values()].filter((t) => t.kind === 'yard').length >= max) return;
    if (!this.available('yard')) return;
    const random = sequence(++this.yardSeed * 7919 + Math.round(x) + Math.round(z) * 31);
    const switching = (tags: Readonly<Record<string, string>>): boolean =>
      !isLightRailTrack(tags) &&
      !isMonorailTrack(tags) &&
      /^(yard|siding)$/.test(tags.service ?? '');
    for (let attempt = 0; attempt < 8; attempt++) {
      const angle = random() * Math.PI * 2;
      const distance = 150 + random() * (radius - 150);
      const found = this.rail.network.nearest(
        x + Math.cos(angle) * distance,
        z + Math.sin(angle) * distance,
        120,
        switching,
      );
      if (!found) continue;
      const pose = random() < 0.5 ? found.pose : { ...found.pose, yaw: found.pose.yaw + Math.PI };
      const cars = EarthTrains.makeUp('yard', this.types, this.count + 101);
      const length = cars.reduce(
        (sum, car) => sum + coupledLength(this.spec(car.type) ?? ({ length: 18 } as VehicleSpec)),
        0,
      );
      // Room for the cut behind it and a move ahead, clear of standing cars and other trains.
      const probe: EarthTrain = { id: 'probe', kind: 'yard', cars: [] };
      const behind = { ...pose, yaw: pose.yaw + Math.PI };
      if (this.clearance(probe, pose, MOVE_MIN + 20) < MOVE_MIN + 20) continue;
      if (this.clearance(probe, behind, length + 20) < length + 20) continue;
      const train = this.spawn('yard', pose.x, pose.z, { pose, cars });
      if (!train) continue;
      train.autonomous = true;
      this.ride(train);
      return;
    }
  }

  /** What the viewer's train would leave the rails at, as far ahead as it needs to slow for it. */
  private hazardAhead(lead: string, state: VehicleStateData): RailHazard | undefined {
    const track = this.vehicles.environment.track;
    if (track === undefined) return undefined;
    const boost = boostSpeedMultiplier(state.boosted);
    if (this.warned?.car !== lead || Math.abs(this.clock - this.warned.at) >= 0.2) {
      const pace = Math.abs(trailSpeed(state)) / boost;
      const reach = (pace * pace) / (2 * WARN_BRAKING) + WARN_SECONDS * pace;
      this.warned = {
        at: this.clock,
        car: lead,
        hazard: railHazard(this.world, lead, track, reach),
      };
    }
    const { hazard } = this.warned;
    return hazard && { ...hazard, speed: hazard.speed * boost };
  }

  /** The train the viewer is aboard, for a HUD. */
  status(): EarthTrainStatus | undefined {
    const mounted = this.vehicles.mountedId;
    const train = this.trainOf(mounted);
    const lead = train?.cars[0];
    if (!train || lead === undefined || mounted === undefined) return undefined;
    const state = this.world.get(lead, VehicleState);
    const own = this.world.get(mounted, VehicleState);
    const t = this.world.get(lead, Transform);
    // Named for the locomotive that pulls or pushes it, wherever that is in the train.
    const unit = this.powered(mounted) ? mounted : train.cars.find((car) => this.powered(car));
    const spec = this.world.get(unit ?? lead, Vehicle)?.spec;
    if (!state || !own || !t || !spec) return undefined;
    const passenger = this.vehicles.ridingAsPassenger();
    let tonnes = 0;
    let units = 0;
    for (const car of train.cars) {
      const s = this.world.get(car, Vehicle)?.spec;
      if (!s) continue;
      tonnes += s.mass / 1000;
      if ((s.rail?.power ?? 0) > 0) units++;
    }
    const cars = train.cars.length - units;
    const tags = this.rail.network.tagsAt({
      x: t.pos[0],
      z: t.pos[2],
      yaw: trailYaw(state),
    });
    const engineer = this.engineers.get(train.id);
    const hazard = passenger ? undefined : this.hazardAhead(lead, state);
    const line = tags?.name || tags?.ref || undefined;
    return {
      train,
      label: spec.label,
      consist: `${units} unit${units === 1 ? '' : 's'}${cars > 0 ? ` + ${cars} car${cars === 1 ? '' : 's'}` : ''}`,
      tonnes: Math.round(tonnes),
      speed: passenger ? trailSpeed(state) : own.speed,
      route: state.track?.prefer ?? 0,
      ended: state.track?.ended === true,
      derailed: own.derailed !== undefined,
      ...(this.event !== undefined && this.clock - this.event.at < EVENT_SECONDS
        ? { event: this.event.kind }
        : {}),
      ...(hazard !== undefined ? { hazard } : {}),
      ...(line !== undefined ? { line } : {}),
      passenger: train.engineer !== undefined && passenger,
      ...(engineer?.target
        ? {
            nextStop: {
              name: engineer.target.name,
              distance: Math.hypot(engineer.target.x - t.pos[0], engineer.target.z - t.pos[2]),
            },
          }
        : {}),
      ...(engineer?.dwellUntil !== undefined
        ? { dwell: Math.max(0, engineer.dwellUntil - engineer.clock) }
        : {}),
    };
  }

  dispose(): void {
    for (const unsubscribe of this.unsubscribe) unsubscribe();
    for (const ids of this.preparing.values()) for (const id of ids) this.vehicles.unprepare(id);
    this.preparing.clear();
    this.vehicles.watchRails([]);
    for (const train of [...this.trains.values()]) this.remove(train);
  }
}

function key(stop: { x: number; z: number }): string {
  return `${Math.round(stop.x / 20)},${Math.round(stop.z / 20)}`;
}

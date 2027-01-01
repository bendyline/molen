/**
 * Ambient life in an Earth view: NPC cars, pedestrians, trains and aircraft on the streamed map.
 * Road data comes from the human-features tiles as the stream builds them (displayed tiles
 * only, one per sync so a busy tile never stalls a frame); agents live in
 * the vehicle world when there is one, so parked-car driving and audio see them.
 */

import {
  type AmbientRenderBudget,
  type AmbientRenderer,
  type AmbientRider,
  createAmbientRenderer,
  type DetailOptions,
} from '@bendyline/molen-ambient/client';
import {
  type AmbientBox,
  type AmbientClosureKind,
  type AmbientConsistCar,
  type AmbientHandle,
  type AmbientKind,
  type AmbientOccupant,
  type AmbientOccupantSeat,
  type AmbientRoleData,
  type AmbientSolid,
  type AmbientTileInput,
  type AmbientTypes,
  type AmbientVehicleType,
  carOccupants,
  DEFAULT_TEMPLATES,
  installAmbient,
  laneCoordinate,
  laneEdgeDistance,
  type SignalTiming,
  signalColor,
  signalTiming,
  type TransportJunction,
  transportPois,
} from '@bendyline/molen-ambient/kernel';
import type { SceneAdmission } from '@bendyline/molen-client';
import type { FigureStyle } from '@bendyline/molen-figures/client';
import { World } from '@bendyline/molen-kernel/world';
import type { AircraftSpec, RailVehicleProfile, VehicleData } from '@bendyline/molen-schema';
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
  TerrainTrafficSignal,
  TerrainTrafficSignalResolver,
  TerrainTransportationFeature,
} from '@bendyline/molen-terrain/client';
import { sampleTerrainTunnelFloor } from '@bendyline/molen-terrain/client';
import {
  keepTerrainFeatures,
  renderedGroundSampler,
  type TerrainKeptFeatures,
  type TerrainPoiFeature,
  terrainPyramidTileKey,
} from '@bendyline/molen-terrain/kernel';
import type * as THREE from 'three';
import type { OBB } from 'three/addons/math/OBB.js';
import type { SemanticTileObserver } from './ambient-tiles';
import { isFineTile } from './fine-tiles';
import { type AuthoredSeat, occupantSeats } from './occupant-seats';
import type { EarthPlates } from './plates';

/**
 * Traffic cars' plates (`EarthPlates`) as the hooks of the pool of full car models: a car takes
 * its region's plate as it takes a model, its serial from its agent's seed.
 */
function plateDressing(plates: EarthPlates): Pick<DetailOptions, 'dress' | 'undress'> {
  return {
    dress: (visual, candidate, data) => {
      if (candidate.x === undefined || candidate.z === undefined) return;
      plates.dress(visual, data.visual.plates, {
        seed: candidate.seed ?? candidate.id,
        x: candidate.x,
        z: candidate.z,
      });
    },
    undress: (visual) => plates.undress(visual),
  };
}

/** A street, or any strip of ground, kept clear of traffic (`EarthView.setTrafficClosures`). */
export interface EarthTrafficClosure {
  /** The middle of the strip, WGS84 [longitude, latitude]; ending where it starts makes a loop. */
  line: readonly (readonly [longitude: number, latitude: number])[];
  /** Meters from edge to edge. */
  width: number;
  /** Who keeps off it; default both cars and pedestrians. */
  kinds?: readonly AmbientClosureKind[];
}

/** What `mountEarthView({ ambient })` accepts. */
export interface EarthAmbientSettings {
  /** 0..1 scale of how busy streets are (default 0.6). */
  density?: number;
  cars?: boolean;
  pedestrians?: boolean;
  rail?: boolean;
  aircraft?: boolean;
  /**
   * Ambient vessels on mapped ferry routes, boats moored at mapped docks and marinas, and boats
   * under way on open water (default true).
   */
  boats?: boolean;
  /** Habitat and range constrained animals when the wildlife content pack is loaded. */
  wildlife?: boolean;
  /**
   * People in traffic cars (default true): drawn from the chest up in the cars near enough to
   * hold their full model, and on the pavement as walkers when someone takes their car.
   */
  occupants?: boolean;
  /** Override geographic road rules (otherwise resolved per tile, falling back to right). */
  drivingSide?: 'right' | 'left';
  /** Detailed vehicle residency and in-flight load limits. */
  idleVehicleModels?: number;
  vehicleModelBytes?: number;
  vehicleLoads?: number;
}

/**
 * Bytes of traffic car models a view keeps (active and idle, `AmbientRenderBudget.vehicleModelBytes`)
 * for `detailedCars` drawn in full: 2 MiB each and four idle, 32 MiB at least. A car model is about
 * 0.6 MiB of geometry before its materials' textures.
 */
function earthVehicleModelBytes(detailedCars: number): number {
  return Math.max(32, (Math.max(0, detailedCars) + 4) * 2) * 1024 * 1024;
}

/** Per-quality-tier caps (see `earthPerformanceTier(level).ambient`). */
export interface EarthAmbientBudget {
  cars: number;
  pedestrians: number;
  trains: number;
  aircraft: number;
  boats?: number;
  detailedCars: number;
  /**
   * Meters within which traffic cars take their full model (default 45; `detailedCars` of
   * them at most), given back past 1.45 times it.
   */
  detailedCarReach?: number;
  /**
   * The same for parked cars in lots and yards (default 45, eight at most;
   * `EarthVehicles.setModelReach`). One can be boarded, so it is drawn mesh by mesh where traffic's
   * models are merged: much the dearer of the two.
   */
  parkedCarReach?: number;
  /**
   * Meters within which cars parked along a curb take their full model (default 12), given back
   * past 1.5 times it: a residential street lines hundreds of them.
   */
  curbCarReach?: number;
  skinnedFigures: number;
  figureRadius: number;
  activityRadius: number;
  posesPerFrame: number;
  /** Wildlife drawn at once, one skinned draw each (default 16, the Balanced tier's). */
  animals?: number;
  /** People in one traffic car at most (default 3; 0 for empty cars). */
  occupantsPerCar?: number;
  /** Boats moored at docks drawn at once, most as low proxies (harbors.ts; default 900). */
  mooredBoats?: number;
  /** Of those, the nearest drawn as their model (default 96). */
  mooredBoatModels?: number;
  /** Boats under way on open water at once (default 8). */
  cruisingBoats?: number;
}

export interface EarthAmbientStats {
  cars: number;
  pedestrians: number;
  trains: number;
  aircraft: number;
  boats?: number;
  detailedCars: number;
  figures: number;
  /** People drawn in traffic cars. */
  occupants?: number;
  tiles: number;
  lanes: number;
}

/** Content the ambient layer draws from (types and models from the entities pack). */
export interface EarthAmbientContent {
  types: Partial<AmbientTypes>;
  heights: Readonly<Record<string, number>>;
  /** Rail vehicle silhouettes by type id, for far trains. */
  railProfiles?: Readonly<Record<string, RailVehicleProfile>>;
  /** Two- and three-wheelers whose drivers ride in the open, by type id. */
  riders?: Readonly<Record<string, AmbientRider>>;
  /** Where people sit in enclosed car types, by type id (see `occupantSeats`). */
  occupants?: Readonly<Record<string, readonly AmbientOccupantSeat[]>>;
  vehicle(type: string): VehicleData | undefined;
  /** A promise while the type's definition is read (an aircraft's is read when first wanted). */
  aircraft(type: string): AircraftSpec | undefined | Promise<AircraftSpec | undefined>;
  loadModel(type: string, signal?: AbortSignal): Promise<THREE.Object3D | undefined>;
}

export interface EarthAmbientOptions {
  /** Default style for people in traffic and on foot. */
  figureStyle?: FigureStyle;
  /** Road rule at a terrain tile's centre, in the same world frame as surface generation. */
  drivingSideAt?: (x: number, z: number) => 'right' | 'left';
  /** A world to share (the Earth vehicles world); a private one is stepped otherwise. */
  world?: World;
  parent: THREE.Object3D;
  settings: EarthAmbientSettings;
  content?: EarthAmbientContent;
  /** Geographic road fleet; ships, rail and aircraft retain their independent pools. */
  carsAt?: (x: number, z: number) => readonly AmbientVehicleType[];
  prepare?: (object: THREE.Object3D) => Promise<void> | void;
  /** Main-thread admission (e.g. `renderer.admission`) for building aircraft models. */
  admission?: SceneAdmission;
  /** Ground height for aircraft altitudes (the stream's finest displayed heights). */
  ground?: (x: number, z: number) => number | undefined;
  /** Number plates for the cars near enough to hold their full model (`createEarthPlates`). */
  plates?: EarthPlates;
}

interface Entry {
  key: string;
  /**
   * The tile's roads and places, all its kernel parts read. The rest of the decoded tile is not
   * kept: tiles held whole by this, audio and wildlife until they left the stream were 40 MB of a
   * 240 MB main heap, walked by every collection. Nor are the roads as decoded, which most tiles
   * leave the stream without being asked for: they are made again when the tile registers.
   */
  roads: TerrainKeptFeatures<TerrainTransportationFeature>;
  /** Those the network reads (`transportPois`). */
  pois: readonly TerrainPoiFeature[] | undefined;
  context: TerrainPyramidTileLayerContext;
  registered: boolean;
  /** The keys it is registered under: the tile's own, or one per part (see PART_SIZE). */
  parts: string[];
  /**
   * A registered split tile's parts by key. Only those within reach of the observer are handed
   * over (`parts`); the rest wait until it comes near (see `reachParts`).
   */
  inputs: Map<string, AmbientTileInput> | undefined;
  /** When the object was first seen detached from the stream (for forgetting stale tiles). */
  detachedAt: number | undefined;
}

/** Meters from (x, z) to a tile part's bounds (0 for an unsplit tile, which has none). */
function partDistance(input: AmbientTileInput, x: number, z: number): number {
  const bounds = input.bounds;
  if (bounds === undefined) return 0;
  return Math.hypot(
    Math.max(bounds[0] - x, 0, x - bounds[2]),
    Math.max(bounds[1] - z, 0, z - bounds[3]),
  );
}

// Per lane-km at density 1. A third of the earlier 20 cars and 13 people: streets read as busy
// at that, and every agent costs simulation, a draw and, as each first appears, shader builds.
const BASE_DENSITY = { car: 7, pedestrian: 40 / 9, train: 2, boat: 0.8 };

/** The density `settings` asks for, 0..1 (default 0.6). */
export function ambientDensity(settings: EarthAmbientSettings): number {
  return Math.max(0, Math.min(1, settings.density ?? 0.6));
}

/** The kernel's spawn rates at a density. */
function densityPolicy(density: number) {
  return {
    car: { perLaneKm: BASE_DENSITY.car * density, preferJunctions: true },
    pedestrian: { perLaneKm: BASE_DENSITY.pedestrian * density, preferJunctions: true },
    train: { perLaneKm: BASE_DENSITY.train * density },
    boat: { perLaneKm: BASE_DENSITY.boat * density },
  };
}

/** Whether two tiles' areas overlap (an ancestor and its descendant do). */
function overlaps(a: TerrainPyramidTileLayerContext, b: TerrainPyramidTileLayerContext): boolean {
  const eps = 0.01;
  return (
    a.origin[0] < b.origin[0] + b.tileSize - eps &&
    b.origin[0] < a.origin[0] + a.tileSize - eps &&
    a.origin[1] < b.origin[1] + b.tileSize - eps &&
    b.origin[1] < a.origin[1] + a.tileSize - eps
  );
}

/** Visible all the way up to `root` (a detached or hidden tile is not displayed). */
function displayed(object: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let o: THREE.Object3D | null = object; o !== null; o = o.parent) {
    if (!o.visible) return false;
    if (o === root) return true;
  }
  return false;
}

/** Distance from a point to a tile's square. */
function tileDistance(context: TerrainPyramidTileLayerContext, x: number, z: number): number {
  const dx = Math.max(context.origin[0] - x, 0, x - (context.origin[0] + context.tileSize));
  const dz = Math.max(context.origin[1] - z, 0, z - (context.origin[1] + context.tileSize));
  return Math.hypot(dx, dz);
}

/** A tile object detached this long (ms) without a dispose is forgotten. */
const DETACHED_MS = 30_000;

/**
 * Road tiles join the traffic network only up to this size (m), and not while the observer moves
 * faster than this (m/s) or did in the last few seconds. A coarse tile shown beneath a climbing
 * aircraft carried a whole town's roads, and building its network held one frame for half a
 * second; a jet passes a tile's traffic in seconds, too briefly to see, for a dropped frame per
 * tile. One sample between syncs is noisy (a dip let tiles through at 300 m/s), hence the hold.
 * A package's finest tiles register whatever their size (fine-tiles.ts): a basemap ending at zoom
 * 13 has nothing under 3.3 km in Seattle, and the cap alone left its streets without traffic. They
 * register in parts, nearest first, one a frame, like any large tile.
 */
const MAX_TILE_SIZE = 3000;
const MAX_REGISTER_SPEED = 80;
const FAST_HOLD_MS = 3000;
/**
 * Tiles of SPLIT_SIZE (m) and more join in square parts at least PART_SIZE wide, nearest first,
 * one per frame (see `feed`): a dense Kyoto tile of 1-2 km built its network in 20-95 ms at once,
 * and 250 m parts of Sydney's centre still took 10-20 ms. Only parts within reach of the observer
 * join, and parts left well behind leave (see `reachParts`): a 4 km tile has about a thousand.
 */
const SPLIT_SIZE = 500;
const PART_SIZE = 125;
/** How often (ms) at most a changing network's signalized junctions are indexed again. */
const SIGNAL_CELLS_MS = 1000;
/**
 * People who stepped out of a taken car walk on over the pedestrian cap, up to this many: at the
 * lowest tiers the cap is one or two, and they would be gone a few steps from their car.
 */
const GUEST_ALLOWANCE = 6;
/** How far (m) from a car's door a footway is looked for, and how far above or below it may lie. */
const ALIGHT_REACH = 14;
const ALIGHT_RISE = 2.5;
/** Meters kept between two people put on one walk lane. */
const ALIGHT_SPACING = 1.4;

/** Someone leaving a traffic car: who they are, and the point beside the car they leave by. */
export interface EarthAlighting {
  occupant: AmbientOccupant;
  at: readonly [number, number, number];
}

export class EarthAmbient implements SemanticTileObserver {
  readonly world: World;
  readonly handle: AmbientHandle;
  readonly renderer: AmbientRenderer;
  private readonly ownsWorld: boolean;
  private readonly root: THREE.Object3D;
  private readonly drivingSideAt: (x: number, z: number) => 'right' | 'left';
  private readonly entries = new Map<THREE.Object3D, Entry>();
  /**
   * Parts waiting for the kernel, nearest first, and those handed over. One is handed over per
   * sync (per frame): the kernel applies one a tick, and a late frame's catch-up ticks then
   * built up to three parts' networks in the frame already running long.
   */
  private readonly feed: AmbientTileInput[] = [];
  private readonly fed = new Set<string>();
  private accumulator = 0;
  private lastSync = Number.NEGATIVE_INFINITY;
  private lastObserver: { x: number; z: number; time: number } | undefined;
  private fastUntil = Number.NEGATIVE_INFINITY;
  private enabled = true;
  private budget: EarthAmbientBudget | undefined;
  private disposed = false;
  private readonly content: EarthAmbientContent | undefined;
  private readonly occupantsOn: boolean;
  /** The host's own model byte budget (`EarthAmbientSettings.vehicleModelBytes`), if it set one. */
  private readonly hostModelBytes: number | undefined;
  /** Walkers who stepped out of taken cars and are still about (see GUEST_ALLOWANCE). */
  private readonly guests = new Set<string>();
  private guestAllowance = 0;
  /**
   * Signalized junctions by 64 m cell, for matching rendered signal heads; rebuilt for a changed
   * network at most once a second (SIGNAL_CELLS_MS). `signalCellsBuilt` counts the rebuilds.
   */
  private readonly signalCells = new Map<string, TransportJunction[]>();
  private signalCellsVersion = -1;
  private signalCellsAt = Number.NEGATIVE_INFINITY;
  private signalCellsBuilt = 0;
  /** Each head's match, kept while its junction stays in the network (see surfaceSignalColor). */
  private signalMatches = new WeakMap<
    TerrainTrafficSignal,
    {
      match: { junction: TransportJunction; group: number; timing: SignalTiming } | undefined;
      cells: number;
    }
  >();

  /** Resolve rendered signal heads against the same phase and tick that controls NPC cars. */
  readonly surfaceSignalColor: TerrainTrafficSignalResolver = (head) => {
    if (this.disposed) return undefined;
    const network = this.handle.network;
    // Tile parts join the network a frame apart while a view streams: rebuilding the cells, and
    // matching every head again, at each change put half a million entries a minute through the
    // match table (and its garbage collection). A match stands while its junction is in the
    // network; a head with none looks again once the cells have been rebuilt.
    const now = performance.now();
    if (
      this.signalCellsVersion !== network.version &&
      now - this.signalCellsAt >= SIGNAL_CELLS_MS
    ) {
      this.signalCells.clear();
      for (const junction of network.junctionList()) {
        if (junction.control !== 'signal') continue;
        const key = `${Math.floor(junction.x / 64)}/${Math.floor(junction.z / 64)}`;
        const cell = this.signalCells.get(key) ?? [];
        cell.push(junction);
        this.signalCells.set(key, cell);
      }
      this.signalCellsVersion = network.version;
      this.signalCellsAt = now;
      this.signalCellsBuilt++;
    }
    const live = (junction: TransportJunction): boolean =>
      network.junction(junction.id) === junction && junction.control === 'signal';
    let entry = this.signalMatches.get(head);
    if (
      entry === undefined ||
      (entry.match !== undefined
        ? !live(entry.match.junction)
        : entry.cells !== this.signalCellsBuilt)
    ) {
      let match: { junction: TransportJunction; group: number; timing: SignalTiming } | undefined;
      let distance = Math.max(12, head.radius);
      const minX = Math.floor((head.junction[0] - distance) / 64);
      const maxX = Math.floor((head.junction[0] + distance) / 64);
      const minZ = Math.floor((head.junction[1] - distance) / 64);
      const maxZ = Math.floor((head.junction[1] + distance) / 64);
      // A new road tile invalidates matches, but only nearby junctions need to be searched.
      for (let x = minX; x <= maxX; x++)
        for (let z = minZ; z <= maxZ; z++)
          for (const junction of this.signalCells.get(`${x}/${z}`) ?? []) {
            if (!live(junction)) continue;
            const d = Math.hypot(junction.x - head.junction[0], junction.z - head.junction[1]);
            if (d >= distance) continue;
            let alignment = 0.7;
            for (const arm of junction.arms) {
              const dot = arm.dx * head.direction[0] + arm.dz * head.direction[1];
              if (dot <= alignment) continue;
              alignment = dot;
              match = {
                junction,
                group: arm.group,
                timing: signalTiming(junction, this.world.tickRate),
              };
              distance = d;
            }
          }
      if (entry === undefined) {
        entry = { match, cells: this.signalCellsBuilt };
        this.signalMatches.set(head, entry);
      } else {
        entry.match = match;
        entry.cells = this.signalCellsBuilt;
      }
    }
    const match = entry.match;
    return match
      ? signalColor(match.junction, match.group, this.world.tick, this.world.tickRate, match.timing)
      : undefined;
  };

  constructor(options: EarthAmbientOptions) {
    this.ownsWorld = options.world === undefined;
    this.root = options.parent;
    this.world =
      options.world ??
      new World({
        tickRate: 60,
        seed: 'earth-ambient',
        devFreeze: false,
        retainEvents: false,
      });
    const settings = options.settings;
    this.drivingSideAt = (x, z) => settings.drivingSide ?? options.drivingSideAt?.(x, z) ?? 'right';
    const classes: AmbientKind[] = [];
    if (settings.cars !== false) classes.push('car');
    if (settings.pedestrians !== false) classes.push('pedestrian');
    if (settings.rail !== false) classes.push('train');
    if (settings.aircraft !== false) classes.push('aircraft');
    if (settings.boats !== false) classes.push('boat');
    const ground = options.ground;
    this.handle = installAmbient(this.world, {
      traffic: settings.drivingSide ?? 'right',
      classes,
      ...(ground !== undefined ? { ground: (x: number, z: number) => ground(x, z) ?? 0 } : {}),
      ...(options.content !== undefined ? { types: options.content.types } : {}),
      ...(options.carsAt ? { carsAt: options.carsAt } : {}),
      policy: densityPolicy(ambientDensity(settings)),
      seed: 'earth-ambient',
      // One tile (or part) a tick: each network build stays a few milliseconds. A tile leaving
      // takes its parts with it, a few a tick.
      registrationsPerTick: 1,
      removalsPerTick: 4,
    });
    const content = options.content;
    this.content = content;
    this.occupantsOn = settings.occupants !== false;
    this.hostModelBytes = settings.vehicleModelBytes;
    this.renderer = createAmbientRenderer({
      ...(options.figureStyle ? { figureStyle: options.figureStyle } : {}),
      budget: {
        ...(this.occupantsOn ? {} : { occupantsPerCar: 0 }),
        ...(settings.idleVehicleModels !== undefined
          ? { idleVehicleModels: settings.idleVehicleModels }
          : {}),
        ...(settings.vehicleModelBytes !== undefined
          ? { vehicleModelBytes: settings.vehicleModelBytes }
          : {}),
        ...(settings.vehicleLoads !== undefined ? { vehicleLoads: settings.vehicleLoads } : {}),
      },
      world: this.world,
      parent: options.parent,
      ...(options.prepare !== undefined ? { prepare: options.prepare } : {}),
      ...(options.admission !== undefined ? { admission: options.admission } : {}),
      ...(options.plates !== undefined ? { dress: plateDressing(options.plates) } : {}),
      ...(content !== undefined
        ? {
            heights: content.heights,
            ...(content.railProfiles !== undefined ? { railProfiles: content.railProfiles } : {}),
            ...(content.riders !== undefined ? { riders: content.riders } : {}),
            ...(content.occupants !== undefined && this.occupantsOn
              ? { occupants: content.occupants }
              : {}),
            vehicles: {
              load: (type, signal) => content.loadModel(type, signal),
              vehicle: (type) => content.vehicle(type),
            },
            aircraft: {
              load: (type) => content.loadModel(type),
              aircraft: (type) => content.aircraft(type),
            },
          }
        : {}),
    });
  }

  // --- SemanticTileObserver ---
  added(
    object: THREE.Object3D,
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): void {
    // Too coarse to register (see MAX_TILE_SIZE): not kept at all.
    if (this.disposed || !isFineTile(context, MAX_TILE_SIZE)) return;
    this.entries.set(object, {
      key: terrainPyramidTileKey(context.address),
      roads: keepTerrainFeatures(tile.transportation),
      pois: tile.pois && transportPois(tile.pois),
      context,
      registered: false,
      parts: [],
      inputs: undefined,
      detachedAt: undefined,
    });
  }

  removed(object: THREE.Object3D): void {
    const entry = this.entries.get(object);
    if (entry === undefined) return;
    this.entries.delete(object);
    if (entry.registered) this.unregister(entry);
  }

  /** Hand the kernel the next queued part, if any. */
  private handOver(): void {
    const next = this.feed.shift();
    if (next === undefined) return;
    this.handle.registerTile(next);
    this.fed.add(next.key);
  }

  private unregister(entry: Entry): void {
    entry.registered = false;
    entry.inputs = undefined;
    for (const key of entry.parts.splice(0)) this.unregisterPart(key);
  }

  /** Take one handed-over or queued part out of the network. */
  private unregisterPart(key: string): void {
    if (this.fed.delete(key)) this.handle.unregisterTile(key);
    else {
      const queued = this.feed.findIndex((part) => part.key === key);
      if (queued >= 0) this.feed.splice(queued, 1);
    }
  }

  /**
   * Keep a registered split tile's parts to those near the observer: parts beyond 1.5 × `reach`
   * leave, and (when `arrive`) parts within `reach` not yet handed over queue, nearest first. The
   * spawn rings use a few hundred parts at most, wherever the tile's edges fall.
   */
  private reachParts(entry: Entry, x: number, z: number, reach: number, arrive: boolean): void {
    const inputs = entry.inputs;
    if (inputs === undefined) return;
    const active = new Set(entry.parts);
    entry.parts = entry.parts.filter((key) => {
      const input = inputs.get(key);
      if (input !== undefined && partDistance(input, x, z) <= reach * 1.5) return true;
      this.unregisterPart(key);
      return false;
    });
    if (!arrive) return;
    const arriving: { input: AmbientTileInput; d: number }[] = [];
    for (const input of inputs.values()) {
      if (active.has(input.key)) continue;
      const d = partDistance(input, x, z);
      if (d <= reach) arriving.push({ input, d });
    }
    arriving.sort((a, b) => a.d - b.d || (a.input.key < b.input.key ? -1 : 1));
    for (const { input } of arriving) {
      entry.parts.push(input.key);
      this.feed.push(input);
    }
  }

  /**
   * Every frame: set the solids traffic yields to and hand the kernel the next queued tile part.
   * A few times a second: drop hidden tiles, queue one newly displayed tile's parts (nearest
   * first) and move the observer.
   */
  sync(
    now: number,
    observer: {
      position: readonly [number, number, number];
      direction: readonly [number, number, number];
    },
    solids: readonly AmbientSolid[] = [],
  ): void {
    if (this.disposed) return;
    // Solids apply from the next tick: a car a walker takes out of traffic holds the cars queued
    // behind it at once, not up to a full sync later.
    this.handle.setSolids(solids);
    // Every call (every frame) hands the kernel the next queued part, if any (see `feed`); a
    // full sync does so once it has dropped hidden tiles and queued a new one.
    if (now - this.lastSync < 200) {
      this.handOver();
      return;
    }
    this.lastSync = now;
    this.pruneGuests();
    const [x, , z] = observer.position;
    const last = this.lastObserver;
    const speed =
      last === undefined || now <= last.time
        ? 0
        : (Math.hypot(x - last.x, z - last.z) * 1000) / (now - last.time);
    this.lastObserver = { x, z, time: now };
    if (speed > MAX_REGISTER_SPEED) this.fastUntil = now + FAST_HOLD_MS;
    const registering = this.enabled && now >= this.fastUntil;
    // Roads only matter within reach of the spawn rings (the activity radius plus a margin).
    const reach = Math.max(600, this.budget?.activityRadius ?? 600) + 250;
    for (const [object, entry] of this.entries) {
      if (object.parent !== null) entry.detachedAt = undefined;
      else if (entry.detachedAt === undefined) entry.detachedAt = now;
      else if (now - entry.detachedAt > DETACHED_MS) {
        this.removed(object);
        continue;
      }
      // Hidden, detached or out-of-reach tiles leave first, so a parent/child LOD swap can
      // register its replacement.
      if (
        entry.registered &&
        (!this.enabled ||
          !displayed(object, this.root) ||
          tileDistance(entry.context, x, z) > reach * 1.5)
      )
        this.unregister(entry);
      else if (entry.registered) this.reachParts(entry, x, z, reach, registering);
    }
    // One new tile per call keeps a busy tile from stalling a frame. A tile overlapping one still
    // registered (its parent or child mid-transition) waits its turn.
    const registered = [...this.entries.values()].filter((e) => e.registered);
    let nearest: Entry | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const [object, entry] of this.entries) {
      if (entry.registered || !registering) continue;
      if (!isFineTile(entry.context, MAX_TILE_SIZE) || !displayed(object, this.root)) continue;
      const distance = tileDistance(entry.context, x, z);
      if (distance > reach || distance >= nearestDistance) continue;
      if (registered.some((other) => overlaps(other.context, entry.context))) continue;
      nearestDistance = distance;
      nearest = entry;
    }
    if (nearest !== undefined) {
      const { context, roads, pois } = nearest;
      nearest.registered = true;
      const [ox, oz] = context.origin;
      const size = context.tileSize;
      const base = {
        origin: context.origin,
        tileSize: size,
        drivingSide: this.drivingSideAt(ox + size / 2, oz + size / 2),
        features: roads.features(),
        ...(pois !== undefined ? { pois } : {}),
        heightAt: renderedGroundSampler(
          context.heightfield,
          context.origin,
          size,
          context.surfaceResolution,
        ),
        // A tunnel way runs on the floor of the bore drawn for it, and its traffic shows there.
        tunnelFloorAt: (wx: number, wz: number) => sampleTerrainTunnelFloor(this.root, wx, wz),
      };
      const count = size < SPLIT_SIZE ? 1 : Math.floor(size / PART_SIZE);
      if (count <= 1) {
        nearest.parts = [nearest.key];
        this.feed.push({ ...base, key: nearest.key });
      } else {
        const step = size / count;
        const inputs = new Map<string, AmbientTileInput>();
        for (let i = 0; i < count; i++)
          for (let j = 0; j < count; j++) {
            const x0 = ox + i * step;
            const z0 = oz + j * step;
            // Neighboring parts share each border value exactly, and the last row and column
            // end on the tile's edge, where neighboring tiles stitch.
            const x1 = i === count - 1 ? ox + size : ox + (i + 1) * step;
            const z1 = j === count - 1 ? oz + size : oz + (j + 1) * step;
            const key = `${nearest.key}:${i},${j}`;
            inputs.set(key, { ...base, key, bounds: [x0, z0, x1, z1] });
          }
        nearest.inputs = inputs;
        nearest.parts = [];
        this.reachParts(nearest, x, z, reach, true);
      }
    }
    this.handOver();
    const [dx, , dz] = observer.direction;
    const flat = Math.hypot(dx, dz);
    this.handle.setObserver({
      pos: observer.position,
      ...(flat > 1e-6 ? { forward: [dx / flat, dz / flat] as const } : {}),
    });
  }

  /** Step a private world (a shared world is stepped by its owner). */
  update(dt: number): void {
    if (!this.ownsWorld || this.disposed) return;
    const step = 1 / this.world.tickRate;
    this.accumulator = Math.min(this.accumulator + dt, step * 3);
    while (this.accumulator >= step) {
      this.world.step();
      this.accumulator -= step;
    }
  }

  render(camera: readonly [number, number, number], dt: number): void {
    if (!this.disposed) this.renderer.update(camera, dt);
  }

  /** How dark it is, 0 by day to 1 at night: traffic's aircraft lights follow it. */
  setNightFactor(factor: number): void {
    if (!this.disposed) this.renderer.setNightFactor(factor);
  }

  setBudget(budget: EarthAmbientBudget): void {
    this.budget = budget;
    this.applyBudget();
  }

  /**
   * How busy the streets are from now on, 0..1 (`EarthAmbientSettings.density`): the kernel spawns
   * toward the new rate and lets agents already out leave as they would.
   */
  setDensity(density: number): void {
    this.handle.setPolicy(densityPolicy(Math.max(0, Math.min(1, density))));
  }

  /** The ground kept clear of traffic, in place of what was before. */
  setClosures(
    closures: readonly EarthTrafficClosure[],
    toWorld: (latitude: number, longitude: number) => readonly [number, number],
  ): void {
    this.handle.setClosures(
      closures.map(({ line, width, kinds }) => ({
        points: line.map(([longitude, latitude]) => toWorld(latitude, longitude)),
        width,
        ...(kinds !== undefined ? { kinds } : {}),
      })),
    );
  }

  private applyBudget(): void {
    const b = this.budget;
    if (b === undefined) return;
    const on = this.enabled;
    this.guestAllowance = Math.min(this.guests.size, GUEST_ALLOWANCE);
    this.handle.setBudget({
      cars: on ? b.cars : 0,
      pedestrians: on ? b.pedestrians + this.guestAllowance : 0,
      trains: on ? b.trains : 0,
      aircraft: on ? b.aircraft : 0,
      boats: on ? (b.boats ?? 4) : 0,
      radius: b.activityRadius,
      pedestrianRadius: b.figureRadius,
    });
    const render: Partial<AmbientRenderBudget> = {
      detailedCars: b.detailedCars,
      ...(b.detailedCarReach !== undefined ? { detailedCarReach: b.detailedCarReach } : {}),
      // Room for every car drawn in full and the pool's idle models: a model that would not fit
      // is dropped, and its car stays a proxy. Unless the host chose a budget of its own.
      ...(this.hostModelBytes === undefined
        ? { vehicleModelBytes: earthVehicleModelBytes(b.detailedCars) }
        : {}),
      detailedBoats: Math.min(4, b.boats ?? 4),
      skinnedFigures: b.skinnedFigures,
      figureRadius: b.figureRadius,
      posesPerFrame: b.posesPerFrame,
      occupantsPerCar: this.occupantsPerCar(),
    };
    this.renderer.setBudget(render);
  }

  /** People in one traffic car at most, as drawn and as put on the pavement. */
  private occupantsPerCar(): number {
    return this.occupantsOn ? Math.max(0, Math.floor(this.budget?.occupantsPerCar ?? 3)) : 0;
  }

  /** Forget guests who have left; the cap follows how many are still about. */
  private pruneGuests(): void {
    if (this.guests.size === 0) return;
    for (const id of this.guests) if (!this.world.exists(id)) this.guests.delete(id);
    if (Math.min(this.guests.size, GUEST_ALLOWANCE) !== this.guestAllowance) this.applyBudget();
  }

  /**
   * The people in a traffic car of `type` with agent seed `seed`: the ones drawn in it while it
   * holds its model, or the rider of a two-wheeler. Empty with people in cars turned off, and for
   * a type nobody is drawn in.
   */
  occupantsOf(car: { type: string; seed: number }): AmbientOccupant[] {
    const max = this.occupantsPerCar();
    if (!this.enabled || max < 1) return [];
    const rider = this.content?.riders?.[car.type];
    if (rider !== undefined) {
      // Dressed as the renderer dresses them: an adult pedestrian of the car's own seed.
      const figure = DEFAULT_TEMPLATES.pedestrian({
        id: '',
        kind: 'pedestrian',
        type: 'human.adult',
        seed: car.seed,
      }).figure as unknown as AmbientOccupant['figure'] | undefined;
      if (figure === undefined) return [];
      return [
        {
          seat: { id: rider.seat.id, role: 'driver', position: rider.seat.position },
          type: 'human.adult',
          figure,
          seed: car.seed,
          look: 'rider',
        },
      ];
    }
    const seats = this.content?.occupants?.[car.type];
    return seats === undefined ? [] : carOccupants(car.seed, seats, max);
  }

  /**
   * People step out of a car: each becomes an ambient pedestrian on the footway nearest the point
   * they leave by, looking as they did in their seat, and walks on from there (every other one the
   * other way). Someone with no footway within reach, or only one well above or below them, does
   * not appear. Returns the walkers' ids.
   */
  alight(people: readonly EarthAlighting[]): string[] {
    const ids: string[] = [];
    if (this.disposed || !this.enabled) return ids;
    const network = this.handle.network;
    const placed: { lane: string; s: number }[] = [];
    for (const { occupant, at } of people) {
      const hit = network.laneAt(at[0], at[2], { class: 'walk', radius: ALIGHT_REACH });
      const near = hit !== undefined ? network.lane(hit.lane) : undefined;
      const edge = near !== undefined ? network.edge(near.edge) : undefined;
      if (hit === undefined || near === undefined || edge === undefined) continue;
      const sample = network.sampleLane(hit.lane, hit.s);
      if (sample === undefined || Math.abs(sample.y - at[1]) > ALIGHT_RISE) continue;
      // Every other person takes the same footway's lane the other way, so a carful parts.
      const other =
        ids.length % 2 === 1
          ? edge.lanes
              .map((id) => network.lane(id))
              .find(
                (lane) =>
                  lane !== undefined &&
                  lane.class === 'walk' &&
                  lane.dir !== near.dir &&
                  Math.abs(lane.offset + near.offset) < 0.05,
              )
          : undefined;
      const lane = other ?? near;
      let s =
        other !== undefined
          ? laneCoordinate(other, edge, laneEdgeDistance(near, edge, hit.s))
          : hit.s;
      s = Math.max(0, Math.min(lane.length, s));
      // Not on top of someone already put there: ahead of them, or behind at the lane's end.
      for (let tries = 0; tries < 4; tries++) {
        const blocked = placed.some(
          (p) => p.lane === lane.id && Math.abs(p.s - s) < ALIGHT_SPACING,
        );
        if (!blocked) break;
        s =
          s + ALIGHT_SPACING <= lane.length
            ? s + ALIGHT_SPACING
            : Math.max(0, s - 2 * ALIGHT_SPACING);
      }
      const id = this.handle.addPedestrian({
        lane: lane.id,
        s,
        type: occupant.type,
        seed: occupant.seed,
        figure: occupant.figure,
      });
      if (id === undefined) continue;
      placed.push({ lane: lane.id, s });
      ids.push(id);
      this.guests.add(id);
    }
    // The cap makes room before the next tick trims to it.
    if (ids.length > 0) this.applyBudget();
    return ids;
  }

  /** Turn ambient life on or off without tearing anything down. */
  setEnabled(enabled: boolean): void {
    if (enabled === this.enabled) return;
    this.enabled = enabled;
    this.renderer.setVisible(enabled);
    if (!enabled) this.handle.despawnAll();
    this.lastSync = Number.NEGATIVE_INFINITY;
    this.applyBudget();
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  /** Whether an ambient car or train overlaps a box (EarthVehicles `obstacles`). */
  blocks(box: OBB, except?: string): boolean {
    if (!this.enabled) return false;
    const e = box.rotation.elements;
    // Column 2 of the rotation is the box's +Z (forward) axis.
    const yaw = Math.atan2(e[6] ?? 0, e[8] ?? 1);
    const ambientBox: AmbientBox = {
      center: [box.center.x, box.center.y, box.center.z],
      halfSize: [box.halfSize.x, box.halfSize.y, box.halfSize.z],
      yaw,
    };
    return this.handle.blocks(ambientBox, except);
  }

  /**
   * The nearest mapped road lane to world X/Z within `radius` meters: a point on its surface and
   * the kernel vehicle yaw of travel there (0 faces +Z). Undefined when no road tile around the
   * point has been built yet. An airport's own roads count here though traffic keeps off them: a
   * player's car on an airfield goes back to the road beside it, not over the fence.
   */
  nearestRoad(
    x: number,
    z: number,
    radius = 200,
  ): { position: [number, number, number]; yaw: number } | undefined {
    const network = this.handle.network;
    const hit = network.laneAt(x, z, { class: 'road', radius });
    const airside = network.airsideRoadAt(x, z, hit?.distance ?? radius);
    if (airside !== undefined)
      return {
        position: [airside.x, airside.y, airside.z],
        yaw: Math.atan2(airside.dx, airside.dz),
      };
    if (hit === undefined) return undefined;
    const lane = network.lane(hit.lane);
    // Start a few meters in from the lane's end so the car does not sit inside a junction.
    const s = lane === undefined ? hit.s : Math.max(4, Math.min(lane.length - 4, hit.s));
    const sample = network.sampleLane(hit.lane, s);
    if (sample === undefined) return undefined;
    return { position: [sample.x, sample.y, sample.z], yaw: Math.atan2(sample.dx, sample.dz) };
  }

  stats(): EarthAmbientStats {
    const s = this.renderer.stats();
    // Counts only: the full network stats walk every lane, a few milliseconds per status update.
    const network = this.handle.network.sizes();
    return {
      cars: s.cars,
      pedestrians: s.pedestrians,
      trains: s.trains,
      aircraft: s.aircraft,
      boats: s.boats,
      detailedCars: s.detailedCars,
      figures: s.figures,
      occupants: s.occupants,
      tiles: network.tiles,
      lanes: network.lanes,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.dispose();
    this.handle.dispose();
    this.entries.clear();
    this.feed.length = 0;
    this.fed.clear();
    this.guests.clear();
    this.signalCells.clear();
    this.signalCellsVersion = -1;
    this.signalMatches = new WeakMap();
  }
}

/** Ambient types and models from an entity type library (content packs). */
export function ambientContentFromTypes(
  types: {
    idsWith(component: string): string[];
    component<T>(id: string, component: string): T;
    /** A library that reads types as needed: absent, every type is taken as loaded. */
    isLoaded?(id: string): boolean;
    ensure?(ids: readonly string[]): Promise<void>;
  },
  loadModel: (type: string, signal?: AbortSignal) => Promise<THREE.Object3D | undefined>,
): EarthAmbientContent {
  const cars: AmbientVehicleType[] = [];
  const trains: AmbientVehicleType[] = [];
  const aircraft: AmbientVehicleType[] = [];
  const boats: AmbientVehicleType[] = [];
  const heights: Record<string, number> = {};
  const riders: Record<string, AmbientRider> = {};
  const occupants: Record<string, readonly AmbientOccupantSeat[]> = {};
  const vehicles = new Set(types.idsWith('vehicle'));
  const mountables = new Set(types.idsWith('mountable'));
  const railProfiles: Record<string, RailVehicleProfile> = {};
  for (const id of vehicles) {
    const profile = types.component<VehicleData>(id, 'vehicle').spec.rail?.profile;
    if (profile !== undefined) railProfiles[id] = profile;
  }
  const planes = new Set(types.idsWith('aircraft'));
  const roleIds = new Set(types.idsWith('ambientRole'));
  const roleOf = (id: string): AmbientRoleData | undefined =>
    roleIds.has(id) ? types.component<AmbientRoleData>(id, 'ambientRole') : undefined;
  // Types without a vehicle or aircraft component animate from their role's visual bindings.
  const vehicleOf = (id: string): VehicleData | undefined => {
    if (vehicles.has(id)) return types.component<VehicleData>(id, 'vehicle');
    const role = roleOf(id);
    if (role === undefined || role.role === 'aircraft') return undefined;
    const visual = role.visual ?? {};
    return {
      kind: id,
      color: role.colors?.[0] ?? '#ffffff',
      spec: {
        length: role.length ?? 4.5,
        width: role.width ?? 1.8,
        height: role.height ?? 1.5,
        wheelRadius: visual.wheelRadius ?? 0.45,
        wheelbase: visual.wheelbase ?? (role.length ?? 4.5) * 0.55,
      },
      visual: {
        wheelNodes: visual.wheelNodes ?? [],
        frontWheelNodes: visual.frontWheelNodes ?? [],
        paintMaterial: visual.paintMaterial ?? '',
      },
    } as unknown as VehicleData;
  };
  const aircraftOf = (id: string): AircraftSpec | undefined | Promise<AircraftSpec | undefined> => {
    if (planes.has(id)) {
      const spec = (): AircraftSpec => types.component<{ spec: AircraftSpec }>(id, 'aircraft').spec;
      // An aircraft's definition is read when one first appears (see `readTypeLibrary`).
      return types.isLoaded === undefined || types.isLoaded(id) || types.ensure === undefined
        ? spec()
        : types.ensure([id]).then(spec, () => undefined);
    }
    const role = roleOf(id);
    if (role?.role !== 'aircraft') return undefined;
    return {
      visual: {
        rotors: (role.visual?.rotors ?? []).map((node) => ({ node, axis: 'z', multiplier: 1 })),
        gearNodes: role.visual?.gearNodes ?? [],
        flaps: [],
        ailerons: [],
      },
    } as unknown as AircraftSpec;
  };
  const ids = roleIds.size > 0 ? [...roleIds] : [...vehicles];
  for (const id of ids) {
    const role: AmbientRoleData = roleOf(id) ?? { role: 'car' };
    const spec = vehicles.has(id) ? types.component<VehicleData>(id, 'vehicle').spec : undefined;
    const length = role.length ?? spec?.length;
    const width = role.width ?? spec?.width;
    if (length === undefined || width === undefined) continue;
    const height = role.height ?? spec?.height;
    if (height !== undefined) heights[id] = height;
    const type: AmbientVehicleType = {
      id,
      length,
      width,
      ...(height !== undefined ? { height } : {}),
      ...(role.cruise !== undefined ? { cruise: role.cruise } : {}),
      ...(role.max !== undefined ? { max: role.max } : {}),
      weight: role.weight ?? (role.role === 'bus' ? 0.12 : 1),
      ...(role.cars !== undefined ? { cars: role.cars } : {}),
      ...(role.colors !== undefined ? { colors: role.colors } : {}),
      ...(role.track !== undefined ? { track: role.track } : {}),
    };
    // A mixed train: its cars' sizes from their own vehicle specs (or roles).
    if (role.role === 'rail' && role.consist !== undefined) {
      const cars: AmbientConsistCar[] = [];
      for (const car of role.consist.cars) {
        const carSpec = vehicles.has(car.type)
          ? types.component<VehicleData>(car.type, 'vehicle').spec
          : undefined;
        const carRole = roleOf(car.type);
        const carLength = carRole?.length ?? carSpec?.length;
        const carWidth = carRole?.width ?? carSpec?.width;
        if (carLength === undefined || carWidth === undefined) continue;
        const carHeight = carRole?.height ?? carSpec?.height;
        if (carHeight !== undefined) heights[car.type] = carHeight;
        cars.push({
          id: car.type,
          length: carLength,
          width: carWidth,
          ...(carHeight !== undefined ? { height: carHeight } : {}),
          ...(car.weight !== undefined ? { weight: car.weight } : {}),
          ...(car.colors !== undefined ? { colors: car.colors } : {}),
        });
      }
      if (cars.length > 0)
        type.consist = {
          length: role.consist.length,
          cars,
          ...(role.consist.units !== undefined ? { units: role.consist.units } : {}),
          ...(role.consist.block !== undefined ? { block: role.consist.block } : {}),
        };
    }
    if (role.role === 'car' || role.role === 'bus') cars.push(type);
    if (role.role === 'car' && spec !== undefined) {
      // Ridden in the open: a saddle-ridden motor two-wheeler or a handlebar three-wheeler.
      const handlebars =
        spec.handlebar !== undefined ||
        (spec.cycle !== undefined &&
          spec.cycle.pedals === undefined &&
          (spec.cycle.stance ?? 'seated') === 'seated');
      const seat = mountables.has(id)
        ? types
            .component<{ seats?: AmbientRider['seat'][] }>(id, 'mountable')
            .seats?.find((s) => s.role === 'driver')
        : undefined;
      if (handlebars && seat !== undefined)
        riders[id] = { vehicle: types.component<VehicleData>(id, 'vehicle'), seat };
    }
    if ((role.role === 'car' || role.role === 'bus') && spec !== undefined && !(id in riders)) {
      // Enclosed: people sit inside, at the seats the type authors and those worked out from them.
      const open = spec.handlebar !== undefined || spec.cycle !== undefined;
      const seats = open
        ? undefined
        : occupantSeats(
            spec,
            mountables.has(id)
              ? types.component<{ seats?: AuthoredSeat[] }>(id, 'mountable').seats
              : undefined,
          );
      if (seats !== undefined) occupants[id] = seats;
    }
    if (role.role === 'rail') trains.push(type);
    else if (role.role === 'aircraft') aircraft.push(type);
    else if (role.role === 'boat' || role.role === 'ferry')
      boats.push({ ...type, waterway: role.role === 'ferry' ? 'ferry' : 'channel' });
  }
  return {
    types: {
      ...(cars.length > 0 ? { car: cars } : {}),
      ...(trains.length > 0 ? { train: trains } : {}),
      ...(aircraft.length > 0 ? { aircraft } : {}),
      ...(boats.length > 0 ? { boat: boats } : {}),
    },
    heights,
    railProfiles,
    ...(Object.keys(riders).length > 0 ? { riders } : {}),
    ...(Object.keys(occupants).length > 0 ? { occupants } : {}),
    vehicle: vehicleOf,
    aircraft: aircraftOf,
    loadModel,
  };
}

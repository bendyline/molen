/**
 * Street lamp, car beam and aircraft light through the renderer's lamp field, plus batched car
 * lenses. Aircraft draw their own lamps (`createAircraftLights`); here their landing, taxi and
 * logo lights, the flash of their strobes and beacons and the flight deck's flood light the world
 * around them, as beams in the field. The flown aircraft comes first, then two others' landing
 * lights nearby, then cars with the beams left.
 */
import { trafficBraking } from '@bendyline/molen-ambient/client';
import type { AmbientAgentData } from '@bendyline/molen-ambient/kernel';
import {
  LAMP_FIELD_FIRST_ACCENT,
  LAMP_FIELD_KIND_STEP,
  LAMP_FIELD_MAX_BEAMS,
  LAMP_FIELD_MAX_LAMPS,
  type LampField,
  type LampFieldBeam,
  type LampFieldTone,
  lampFieldStrength,
} from '@bendyline/molen-client';
import type { AircraftLightsVisual } from '@bendyline/molen-client/aircraft';
import type { VehicleLamps } from '@bendyline/molen-client/vehicles';
import { Aircraft } from '@bendyline/molen-kernel/aircraft';
import {
  Coupled,
  Vehicle,
  VehicleInput,
  VehicleState,
  vehicleBrakeApplied,
  vehicleReversing,
} from '@bendyline/molen-kernel/vehicles';
import { componentHandle, Transform, type World } from '@bendyline/molen-kernel/world';
import {
  type AircraftSpec,
  automaticAircraftLights,
  type ResolvedAircraftLight,
  resolveAircraftLights,
} from '@bendyline/molen-schema';
import type { TerrainStreetLight, TerrainSurfaceRenderer } from '@bendyline/molen-terrain/client';
import { SIGN_EMITTER_STRIDE, signOpenAt } from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';

const Agent = componentHandle('ambientAgent');
const MAX_CARS = 512;
const MAX_BEAM_CARS = 4;
/** Other aircraft whose landing lights light the ground, nearest first. */
const MAX_BEAM_AIRCRAFT = 2;
/** Other aircraft farther than this from the view light nothing of it, m. */
const AIRCRAFT_BEAM_DISTANCE = 1500;
/** The flight deck's flood lights it only for a camera this close to the pilot's eye, m. */
const FLOOD_VIEW = 3;
/**
 * How a lamp's light joins others on an aircraft: the landing lights as one beam, the taxi and
 * runway turnoff lights as another, each side's strobes as one, the beacons as one.
 */
type AircraftBeamRole =
  | 'landing'
  | 'taxi'
  | 'logo'
  | 'flood'
  | 'strobeLeft'
  | 'strobeRight'
  | 'strobeTail'
  | 'beacon';
/**
 * The order an aircraft's beams take in the field, steady first. The field gives highlights to
 * its leading beams only (`LampField.setHighlights`), by slot, so a beam that came and went ahead
 * of another moved it across that cap: the flood's glint on an A320's displays (2026-12-16)
 * showed only while the strobes and beacon were dark, flashing the screens pale and black.
 */
const BEAM_ROLES: readonly AircraftBeamRole[] = [
  'landing',
  'taxi',
  'logo',
  'flood',
  'beacon',
  'strobeLeft',
  'strobeRight',
  'strobeTail',
];
/** Roles lit only in flashes: listed after every steady beam, cars' too. */
const FLASHING: ReadonlySet<AircraftBeamRole> = new Set([
  'beacon',
  'strobeLeft',
  'strobeRight',
  'strobeTail',
]);
function beamRole(light: ResolvedAircraftLight): AircraftBeamRole | undefined {
  if (light.beam === undefined) return undefined;
  switch (light.kind) {
    case 'landing':
      return 'landing';
    case 'taxi':
    case 'turnoff':
      return 'taxi';
    case 'logo':
      return 'logo';
    case 'cockpit':
      return 'flood';
    case 'beacon':
      return 'beacon';
    case 'strobe':
      return light.position[0] > 0.3
        ? 'strobeLeft'
        : light.position[0] < -0.3
          ? 'strobeRight'
          : 'strobeTail';
    default:
      return undefined;
  }
}

/** Lamps of one role merged into one beam: their middle, their mean aim, their summed light. */
interface BeamMerge {
  weight: number;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  color: THREE.Color;
  reach: number;
  cone: number;
  near: number;
}
/**
 * A driven vehicle's switched-on beams never drop below this share of their night strength,
 * so headlights the driver turns on at dusk or by day still visibly light the road ahead.
 */
const SWITCHED_BEAM_FLOOR = 0.35;
/** A street lamp's light, candela at full night (a point light's intensity before the field). */
const STREET_LAMP_CANDELA = 180;
/** A headlight beam's, candela on its axis. */
const BEAM_CANDELA = 35;
/**
 * The lamp field's kinds (`LampField.setPalette`): a mast arm's white LED and a post-top
 * lantern's warmer light; from LAMP_FIELD_FIRST_ACCENT on, the hues a lit sign's spill is
 * matched to (strength carries its brightness), reaching ACCENT_REACH.
 */
const MAST_KIND = 2;
const POST_KIND = 1;
const ACCENT_REACH = 20;
const ACCENT_HUES: readonly { hue: number; color: string }[] = [
  { hue: 0, color: '#ff2a2a' },
  { hue: 25, color: '#ff7a1a' },
  { hue: 42, color: '#ffb020' },
  { hue: 56, color: '#ffe23a' },
  { hue: 120, color: '#3aff5a' },
  { hue: 185, color: '#2ae8ff' },
  { hue: 222, color: '#2a6aff' },
  { hue: 268, color: '#8a3aff' },
  { hue: 305, color: '#ff2ad8' },
  { hue: 335, color: '#ff6aa8' },
];
/** The two whites a pale sign is matched to: warm and cool. */
const WARM_WHITE = LAMP_FIELD_FIRST_ACCENT + ACCENT_HUES.length;
const COOL_WHITE = WARM_WHITE + 1;
/** The lamp field's palette for Earth views. */
export const EARTH_LAMP_PALETTE: readonly (LampFieldTone | undefined)[] = [
  undefined,
  { color: '#ffcf8c' },
  { color: '#fff0d8' },
  undefined,
  ...ACCENT_HUES.map(({ color }) => ({ color, reach: ACCENT_REACH })),
  { color: '#ffe8c8', reach: ACCENT_REACH },
  { color: '#e8f0ff', reach: ACCENT_REACH },
];
/**
 * A lit sign's light as a share of a street lamp's: its colour's brightest channel (its glow
 * included) times its lit area in m², times this. A 4.5 m² lit name tints the pavement a few
 * metres out about a third as much as the street lamps do; a casino's 30 m² sign throws about
 * half a lamp's light. (At 0.08 a bar's name floodlit its own facade.)
 */
const ACCENT_SCALE = 0.012;
const ACCENT_MAX = 8;

/** A sign's light as a lamp-field kind: the accent hue nearest its colour, or a white. */
export function accentKind(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  if (!(max > 0)) return WARM_WHITE;
  if ((max - min) / max < 0.3) return r >= b ? WARM_WHITE : COOL_WHITE;
  let hue: number;
  if (max === r) hue = (60 * ((g - b) / (max - min)) + 360) % 360;
  else if (max === g) hue = 60 * ((b - r) / (max - min)) + 120;
  else hue = 60 * ((r - g) / (max - min)) + 240;
  let best = 0,
    nearest = Infinity;
  for (const [i, entry] of ACCENT_HUES.entries()) {
    const d = Math.min(Math.abs(hue - entry.hue), 360 - Math.abs(hue - entry.hue));
    if (d < nearest) {
      nearest = d;
      best = i;
    }
  }
  return LAMP_FIELD_FIRST_ACCENT + best;
}

/**
 * How much of the night's lamp light an Earth view keeps (`earthNightBudget`): street lamps in
 * the field, and lit signs as accents within `accentReach` of the camera (0: none).
 */
export interface EarthLampBudget {
  lamps: number;
  accents: number;
  accentReach: number;
}

/**
 * A far car's lamp, where no model of it is drawn: a lens-sized box (m), on the model's lens
 * where a model of its type has shown where that is.
 */
const LENS_WIDTH = 0.24;
const LENS_HEIGHT = 0.09;
const LENS_DEPTH = 0.05;

/**
 * The red the driven car's brake lamps throw on the road behind it at night: a wide, short beam
 * from just behind the bumper, down and back (the last of the field's beams, dropped first when
 * an aircraft's lamps fill them).
 */
const BRAKE_GLOW_CANDELA = 7;
const BRAKE_GLOW_COLOR: [number, number, number] = [1, 0.04, 0.02];
const BRAKE_GLOW_REACH = 9;
/**
 * The white the driven car's reversing lamps throw on the road behind it at night, to see by as
 * it backs: farther than the brake glow and narrower, from the same place (dropped with it).
 */
const REVERSE_GLOW_CANDELA = 14;
const REVERSE_GLOW_COLOR: [number, number, number] = [1, 0.96, 0.9];
const REVERSE_GLOW_REACH = 14;

/** A far car's lamp stands this far proud of its stand-in body's end, m. */
const LENS_PROUD = 0.055;

/**
 * A model's lamps on a far car's stand-in body: across and up where the model has them, at the
 * body's end (`z`), where the stand-in shows them; at the lens itself they sit inside its box.
 */
function atEnd(
  lamps: readonly (readonly [number, number, number])[],
  z: number,
): [number, number, number][] {
  return lamps.map(([x, y]) => [x, y, z]);
}

/** Without a host's budget: Balanced's. */
const DEFAULT_BUDGET: EarthLampBudget = { lamps: 1024, accents: 128, accentReach: 120 };
/**
 * Lamps are handed over this far past where the field fades them out, m, so a lamp that joins
 * between two choices (the camera moves STREET_LIGHT_MOVE at most) joins dark.
 */
const STREET_LIGHT_MARGIN = 16;
/**
 * From the air the lit lamps reach farther: the field's fade distance plus the camera's height
 * above the ground, up to this many times the fade distance. From 300 m, a field reaching 300 m
 * lit the streets below and left a ring of unlit pavement pools around them.
 */
const STREET_LIGHT_AIR_REACH = 3;
/**
 * The lamps are chosen again after this long, ms (scenery streams in and out), or as soon as the
 * camera or the point it looks at has moved STREET_LIGHT_MOVE meters: four times a second for a
 * view held still, and no later than 8 m on for one that travels or turns. Chosen every frame,
 * the walk over a city's lamps took 50 ms of each second of a night flight over Osaka (12,900
 * lamps on show, a key string made for each).
 */
const STREET_LIGHT_MS = 250;
const STREET_LIGHT_MOVE = 8;
/**
 * The city glow: measured once a second, eased over this many seconds, and full where resident
 * surface tiles hold this many lamps each on average (a lit city's; countryside holds few).
 */
const CITY_GLOW_MS = 1000;
const CITY_GLOW_EASE = 4;
const CITY_GLOW_LAMPS = 120;

/** What the night lighting needs of the renderer's lamp field (`Renderer.lampField`). */
export type EarthLampField = Pick<
  LampField,
  'setLamps' | 'setView' | 'setBeams' | 'clear' | 'fadeTo' | 'focusWeight'
> &
  Partial<Pick<LampField, 'setPalette'>>;

export interface EarthNightLightingOptions {
  /** Parent in absolute simulation coordinates, normally the terrain stream object. */
  root: THREE.Object3D;
  world: World;
  surface: Pick<TerrainSurfaceRenderer, 'visitStreetLights'> &
    Partial<Pick<TerrainSurfaceRenderer, 'streetLightCount'>>;
  /**
   * The renderer's lamp field (`Renderer.lampField`), through which street lamps and car beams
   * light every lit surface near the camera. Without it they show only their own glow, pavement
   * pools and lenses.
   */
  lampField?: EarthLampField;
  /** Resolved body heights for ambient proxies and full models of the same type. */
  vehicleHeights?: Readonly<Record<string, number>>;
  sampleHeight: (x: number, z: number) => number | undefined;
  /**
   * An aircraft entity's lamps as drawn this frame (`AircraftVisual.lights`), so the light its
   * strobes throw flashes with their glow. Without it, aircraft entities light nothing around.
   */
  aircraftLights?: (id: string) => AircraftLightsVisual | undefined;
  /** An ambient aircraft type's spec, for the landing lights of traffic low on approach. */
  aircraftSpec?: (type: string) => AircraftSpec | undefined;
  /**
   * Lit signs and boards that spill coloured light round them (worldgen's `visitNightEmitters`).
   * Without it, only street lamps and beams light the field.
   */
  emitters?: {
    visitNightEmitters(visit: (emitters: Float32Array, frame: THREE.Object3D) => void): void;
  };
  /**
   * Street lamps placed as models (worldgen's `visitStreetLights`: mapped lamps, which take the
   * place of the surface's own near them), lighting the field as the surface's do and counted in
   * the city glow. Without it, only the surface's lamps light the field.
   */
  lamps?: Pick<TerrainSurfaceRenderer, 'visitStreetLights'> &
    Partial<Pick<TerrainSurfaceRenderer, 'streetLightCount'>>;
  /**
   * Traffic drawn in full (the ambient renderer's `modelled` and `lampsOf`): such a car lights
   * its own lenses, so it gets no lamps here, and every car of a type whose model has loaded
   * takes its beams and far lamps from where the model's lenses are.
   */
  traffic?: {
    modelled(id: string): boolean;
    lampsOf(type: string): VehicleLamps | undefined;
  };
}

export interface EarthNightLightingFrame {
  camera: readonly [number, number, number];
  direction: readonly [number, number, number];
  factor: number;
  /** Keep the driven car's beams even when looking away from it. */
  drivenVehicleId?: string | undefined;
  /** The local solar hour (`Renderer.night`), so a sign lights the street only while open. */
  hour?: number;
}

interface Car {
  id: string;
  position: readonly [number, number, number];
  rotation: readonly [number, number, number, number];
  width: number;
  length: number;
  height: number;
  braking: boolean;
  /** In reverse (the kernel's `vehicleReversing`): only the driven car is asked. */
  reversing?: boolean;
  distance: number;
  /** Model-space lens centres from `spec.headlamps`; absent, a pair from the body size. */
  headlamps?: readonly (readonly [number, number, number])[];
  /** Model-space tail lens centres, where its model has shown them. */
  tails?: readonly (readonly [number, number, number])[];
  /** Drawn with its full model, which lights its own lenses: no lamps drawn for it here. */
  modelled?: boolean;
  /** The driven vehicle's headlight switch, when it has one; its model draws its own lens. */
  switched?: boolean;
}

/**
 * Every street lamp near the camera, and four pairs of car beams, light the world through the
 * renderer's lamp field: no three light, so they cost a few lookups in each lit fragment rather
 * than a full light each, and nightfall compiles nothing. The field fades lamps out with
 * distance, so none switches on as the camera nears it.
 */
export class EarthNightLighting {
  readonly object: THREE.Group = new THREE.Group();
  private readonly geometry = new THREE.BoxGeometry(1, 1, 1);
  private readonly frontMaterial = new THREE.MeshBasicMaterial({ color: '#fff1ce' });
  private readonly rearMaterial = new THREE.MeshBasicMaterial({ color: '#ed2415' });
  private readonly front = new THREE.InstancedMesh(this.geometry, this.frontMaterial, MAX_CARS * 2);
  private readonly rear = new THREE.InstancedMesh(this.geometry, this.rearMaterial, MAX_CARS * 2);
  private readonly point = new THREE.Vector3();
  private readonly lensOrigin = new THREE.Vector3();
  private readonly rotation = new THREE.Quaternion();
  private readonly scale = new THREE.Vector3();
  private readonly matrix = new THREE.Matrix4();
  private readonly toRoot = new THREE.Matrix4();
  private readonly aim = new THREE.Vector3();
  private disposed = false;
  private readonly tailTint = new THREE.Color();
  private readonly sourceMatrix = new THREE.Matrix4();
  /** Lamps handed to the field by the last choice. */
  private streetCount = 0;
  /** Whether the field was left dark (by day, with no switched beams). */
  private fieldDark = true;
  private streetsChosenAt = Number.NEGATIVE_INFINITY;
  /** Camera x, z and focus x, z of the last choice. */
  private streetsChosenFrom: [number, number, number, number] = [
    Number.POSITIVE_INFINITY,
    0,
    Number.POSITIVE_INFINITY,
    0,
  ];
  /** The point (root frame) the chosen lamps are measured from: the camera when chosen. */
  private readonly anchor: [number, number, number] = [0, 0, 0];
  /** Candidates of a choice, root frame: x, y, z each, and their distance. */
  private candidates: number[] = [];
  private candidateDistances: number[] = [];
  private order: number[] = [];
  private readonly lampData = new Float32Array(LAMP_FIELD_MAX_LAMPS * 4);
  private budget: EarthLampBudget = DEFAULT_BUDGET;
  /** Each choice's street lamps that are post-top lanterns (by candidate). */
  private candidatePosts: boolean[] = [];
  /** Lit signs of a choice: x, y, z (root frame) and a lamp's fourth value each, and distance. */
  private accentCandidates: number[] = [];
  private accentDistances: number[] = [];
  private accentOrder: number[] = [];
  private hour: number | undefined;
  /** Lit signs handed to the field by the last choice. */
  private accentCount = 0;
  /** Where each tile's lamps are, in the tile's own frame: worked out once per tile. */
  private readonly lampBounds = new WeakMap<
    readonly TerrainStreetLight[],
    { center: THREE.Vector3; radius: number }
  >();
  /** Each ambient aircraft type's lamps, resolved once. */
  private readonly trafficLamps = new WeakMap<AircraftSpec, readonly ResolvedAircraftLight[]>();
  private readonly lampColor = new THREE.Color();
  private readonly lampPoint = new THREE.Vector3();
  private readonly lampAim = new THREE.Vector3();
  private readonly aircraftTurn = new THREE.Quaternion();
  /** Each traffic car's speed last frame and how long its brake lamps stay lit. */
  private readonly brakes = new Map<string, { speed: number; held: number; seen: number }>();
  private lastUpdate: number | undefined;
  private frameCount = 0;

  constructor(private readonly options: EarthNightLightingOptions) {
    this.object.name = 'earth:night-lighting';
    this.object.userData.walkIgnore = true;
    options.root.add(this.object);
    options.lampField?.setPalette?.(EARTH_LAMP_PALETTE);
    for (const [mesh, name] of [
      [this.front, 'headlights'],
      [this.rear, 'tail-lights'],
    ] as const) {
      mesh.name = `earth:${name}`;
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.userData.walkIgnore = true;
      mesh.userData.shadowCaster = false;
      this.object.add(mesh);
    }
  }

  /** Street lamps lighting the world: handed to the lamp field by the last choice. */
  get streetLamps(): number {
    return this.streetCount;
  }

  /** Lit signs lighting the street round them: handed to the lamp field by the last choice. */
  get signLights(): number {
    return this.accentCount;
  }

  /**
   * How many street lamps the field takes, and how many lit signs within how far as accents
   * (`earthNightBudget`); the next choice follows it.
   */
  setBudget(budget: EarthLampBudget): void {
    const lamps = Math.max(0, Math.floor(budget.lamps));
    const accents = Math.max(0, Math.min(LAMP_FIELD_MAX_LAMPS - lamps, Math.floor(budget.accents)));
    if (!(Number.isFinite(lamps) && Number.isFinite(budget.accentReach)))
      throw new RangeError('Lamp budget must be finite');
    this.budget = { lamps, accents, accentReach: Math.max(0, budget.accentReach) };
    this.streetsChosenAt = Number.NEGATIVE_INFINITY;
  }

  /**
   * How lit the ground in view is, 0-1, for the sky's city glow (`SkyVisual.setSkyGlow`): lamps a
   * resident surface tile, lit or not, against a lit city's, measured once a second and eased over
   * a few seconds, so it follows the camera from countryside into town without a step.
   */
  get cityGlow(): number {
    return this.glow;
  }
  private glow = 0;
  private glowMeasuredAt = Number.NEGATIVE_INFINITY;
  private glowTarget: number | undefined;

  private measureGlow(now: number): void {
    const count = this.options.surface.streetLightCount?.();
    if (count === undefined) return;
    if (now - this.glowMeasuredAt >= CITY_GLOW_MS) {
      // Placed lamps stand in for surface lamps on the same tiles: they add lamps, not tiles.
      const placed = this.options.lamps?.streetLightCount?.().lamps ?? 0;
      const mean = count.tiles > 0 ? (count.lamps + placed) / count.tiles : 0;
      const t = Math.min(1, mean / CITY_GLOW_LAMPS);
      this.glowTarget = t * t * (3 - 2 * t);
      // The first measure is taken as it is; later ones are eased toward.
      if (!Number.isFinite(this.glowMeasuredAt)) this.glow = this.glowTarget;
      this.glowMeasuredAt = now;
    }
    if (this.glowTarget === undefined) return;
    const step = 1 - Math.exp(-Math.min(1, (now - this.glowEasedAt) / 1000) / CITY_GLOW_EASE);
    this.glowEasedAt = now;
    this.glow += (this.glowTarget - this.glow) * (Number.isFinite(step) ? step : 1);
  }
  private glowEasedAt = 0;

  update(frame: EarthNightLightingFrame): void {
    if (this.disposed) return;
    if (!Number.isFinite(frame.factor)) throw new Error('Night factor must be finite');
    const night = Math.max(0, Math.min(1, frame.factor));
    const now = performance.now();
    const dt = this.lastUpdate === undefined ? 0 : Math.min(0.25, (now - this.lastUpdate) / 1000);
    this.lastUpdate = now;
    this.frameCount++;
    if (night > 0) this.measureGlow(now);
    this.hour = frame.hour;
    const field = this.options.lampField;
    this.front.count = this.rear.count = 0;
    // By day the street lamps stay dark, and the next dusk chooses its lamps afresh.
    if (night === 0) {
      this.streetCount = 0;
      this.streetsChosenAt = Number.NEGATIVE_INFINITY;
    }
    // A driven vehicle with a headlight switch lights its beams whenever the switch is on, by
    // day too; everything else waits for dusk.
    const switched =
      frame.drivenVehicleId !== undefined ? this.headlightSwitch(frame.drivenVehicleId) : undefined;
    this.object.visible = night > 0 || switched === true;
    if (!this.object.visible) {
      if (!this.fieldDark) field?.clear();
      this.fieldDark = true;
      return;
    }
    this.fieldDark = false;
    const { camera, direction } = frame;
    // Instance matrices are float32. Keep lenses near a local anchor so Earth coordinates
    // millions of metres from zero do not round a headlight into its bumper or the next lane.
    this.lensOrigin.set(
      ...(camera.map((value) => Math.floor(value / 256) * 256) as [number, number, number]),
    );
    this.front.position.copy(this.lensOrigin);
    this.rear.position.copy(this.lensOrigin);
    const ground = this.options.sampleHeight(camera[0], camera[2]) ?? camera[1];
    // Keep the second pool of light on the next decision, even with a level
    // cockpit view. The first pool still follows the camera. Air and foot views
    // use their ground intersection as before.
    const driven =
      frame.drivenVehicleId === undefined
        ? undefined
        : this.options.world.get(frame.drivenVehicleId, VehicleState);
    const reach =
      driven !== undefined
        ? Math.min(60, Math.max(16, 2 * Math.abs(driven.speed) + 6))
        : direction[1] < -0.05
          ? Math.min(500, Math.max(0, camera[1] - ground) / -direction[1])
          : 60;
    const focusX = camera[0] + direction[0] * reach;
    const focusZ = camera[2] + direction[2] * reach;
    const focusWeight = field?.focusWeight ?? 1.2;
    const distance = (x: number, z: number): number =>
      Math.min(
        Math.hypot(x - camera[0], z - camera[2]),
        Math.hypot(x - focusX, z - focusZ) * focusWeight,
      );
    // By day (a driven vehicle's headlights on) the walk over the lamps is skipped.
    if (field !== undefined) {
      if (night > 0) {
        const now = performance.now();
        if (
          now - this.streetsChosenAt >= STREET_LIGHT_MS ||
          Math.hypot(camera[0] - this.streetsChosenFrom[0], camera[2] - this.streetsChosenFrom[1]) >
            STREET_LIGHT_MOVE ||
          Math.hypot(focusX - this.streetsChosenFrom[2], focusZ - this.streetsChosenFrom[3]) >
            STREET_LIGHT_MOVE
        ) {
          this.streetsChosenAt = now;
          this.streetsChosenFrom = [camera[0], camera[2], focusX, focusZ];
          this.chooseStreetLights(field, camera, camera[1] - ground, distance);
        }
      } else if (this.streetCount === 0) {
        // No lamps to keep the anchor for: the beams are measured from the camera.
        this.anchor[0] = camera[0];
        this.anchor[1] = camera[1];
        this.anchor[2] = camera[2];
      }
      field.setView({
        frame: this.options.root,
        anchor: this.anchor,
        eye: camera,
        focus: [focusX, ground, focusZ],
        intensity: STREET_LAMP_CANDELA * night,
      });
    }

    const cars: Car[] = [];
    const { world } = this.options;
    for (const [id, transform] of world.query(Transform)) {
      // By day only a driven vehicle with its headlights on draws anything.
      if (night === 0 && id !== frame.drivenVehicleId) continue;
      const agent = world.get(id, Agent) as AmbientAgentData | undefined;
      const vehicle = world.get(id, Vehicle);
      if ((agent?.hidden && id !== frame.drivenVehicleId) || (agent && agent.kind !== 'car'))
        continue;
      const state = world.get(id, VehicleState);
      if (
        !agent &&
        (!vehicle || (id !== frame.drivenVehicleId && Math.abs(state?.speed ?? 0) < 0.1))
      )
        continue;
      const width = vehicle?.spec.width ?? agent?.width ?? 0;
      const length = vehicle?.spec.length ?? agent?.length ?? 0;
      if (!(width > 0 && length > 0)) continue;
      const d = distance(transform.pos[0], transform.pos[2]);
      if (d > 1500 && id !== frame.drivenVehicleId) continue;
      // Traffic: lamps where its model draws them, and brake lamps as it slows or waits.
      const lamps = agent !== undefined ? this.options.traffic?.lampsOf(agent.type) : undefined;
      // A vehicle brakes as its step does: the brake key, or the gas held against its roll.
      const input = world.get(id, VehicleInput);
      let braking =
        input !== undefined && state !== undefined
          ? vehicleBrakeApplied(
              input,
              state.speed,
              vehicle?.spec.cycle !== undefined,
              state.paddle ?? 0,
            ) > 0
          : input?.brake === true;
      if (agent !== undefined) {
        const last = this.brakes.get(id);
        const state = trafficBraking(agent.speed, last?.speed ?? Number.NaN, dt, last?.held ?? 0);
        this.brakes.set(id, { speed: agent.speed, held: state.held, seen: this.frameCount });
        braking ||= state.lit;
      }
      cars.push({
        id,
        position: transform.pos,
        rotation: transform.rot,
        width,
        length,
        height:
          vehicle?.spec.height ??
          this.options.vehicleHeights?.[agent?.type ?? ''] ??
          (length > 7 ? 3 : 1.5),
        braking,
        ...(id === frame.drivenVehicleId &&
        vehicleReversing(input, state ?? { speed: 0 }, vehicle?.spec.cycle !== undefined)
          ? { reversing: true }
          : {}),
        distance: id === frame.drivenVehicleId ? -1 : d,
        // A cab coupled turned round at the rear of a train does not light the way behind it.
        ...(world.get(id, Coupled)?.turned
          ? { headlamps: [] }
          : vehicle?.spec.headlamps !== undefined
            ? { headlamps: vehicle.spec.headlamps }
            : lamps !== undefined && lamps.head.length > 0
              ? { headlamps: atEnd(lamps.head, length / 2 + LENS_PROUD) }
              : {}),
        ...(lamps !== undefined && lamps.tail.length > 0
          ? { tails: atEnd(lamps.tail, -(length / 2 + LENS_PROUD)) }
          : {}),
        ...(agent !== undefined && this.options.traffic?.modelled(id) === true
          ? { modelled: true }
          : {}),
        ...(id === frame.drivenVehicleId && switched !== undefined ? { switched } : {}),
      });
    }
    // Cars gone from the world take their brake state with them.
    for (const [id, state] of this.brakes)
      if (state.seen !== this.frameCount) this.brakes.delete(id);
    cars.sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
    const selected = cars.slice(0, MAX_CARS);
    this.frontMaterial.color.set('#fff1ce').multiplyScalar(night);
    this.rearMaterial.color.set('#ed2415').multiplyScalar(night);
    let fronts = 0,
      rears = 0;
    let brakeGlow: LampFieldBeam | undefined;
    let reverseGlow: LampFieldBeam | undefined;
    const beams: LampFieldBeam[] = [];
    // Aircraft lights first; cars take the beams they leave (a flown aircraft keeps its own
    // whether or not each lamp is lit this frame, so a strobe never takes a car's beam away).
    // The flown aircraft's flashes go last of all, so no steady beam changes slot with them.
    const aircraft =
      field !== undefined && night > 0
        ? this.aircraftBeams(frame, night, distance)
        : { beams: [], flashes: [], reserved: 0 };
    const carBeams = Math.min(MAX_BEAM_CARS * 2, LAMP_FIELD_MAX_BEAMS - aircraft.reserved);
    const place = (car: Car, x: number, y: number, z: number): void => {
      this.point
        .set(x, y, z)
        .applyQuaternion(this.rotation)
        .add(this.carPosition(car.position))
        .sub(this.lensOrigin);
    };
    for (const [i, car] of selected.entries()) {
      this.rotation.fromArray(car.rotation);
      const height = Math.min(1.25, car.height * 0.44);
      // Tail lamps: a pair at the back, lit from dusk, where the model draws them if it has
      // shown us; a car drawn in full, or driven with its own switch, lights its own.
      if (night > 0 && car.modelled !== true && car.switched === undefined) {
        const tails = car.tails ?? [
          [car.width * 0.31, height, -(car.length / 2 + LENS_PROUD)],
          [-car.width * 0.31, height, -(car.length / 2 + LENS_PROUD)],
        ];
        for (const [x, y, z] of tails.slice(0, 2)) {
          this.scale.set(LENS_WIDTH, LENS_HEIGHT, LENS_DEPTH);
          this.rear.setColorAt(rears, this.tailTint.setScalar(car.braking ? 2 : 1));
          place(car, x, y, z);
          this.rear.setMatrixAt(
            rears++,
            this.matrix.compose(this.point, this.rotation, this.scale),
          );
        }
      }
      // The driven car's brake lamps throw red on the road behind it after dark.
      if (night > 0 && car.distance === -1 && car.braking) {
        place(car, 0, height, -(car.length / 2 + 0.3));
        this.aim.set(0, -0.5, -1).applyQuaternion(this.rotation).normalize();
        brakeGlow = {
          position: [
            this.point.x + this.lensOrigin.x,
            this.point.y + this.lensOrigin.y,
            this.point.z + this.lensOrigin.z,
          ],
          direction: [this.aim.x, this.aim.y, this.aim.z],
          intensity: BRAKE_GLOW_CANDELA * night,
          color: BRAKE_GLOW_COLOR,
          reach: BRAKE_GLOW_REACH,
          cone: 0.1,
          near: 0.6,
        };
      }
      // Its reversing lamps light the way back.
      if (night > 0 && car.distance === -1 && car.reversing === true) {
        place(car, 0, height, -(car.length / 2 + 0.3));
        this.aim.set(0, -0.32, -1).applyQuaternion(this.rotation).normalize();
        reverseGlow = {
          position: [
            this.point.x + this.lensOrigin.x,
            this.point.y + this.lensOrigin.y,
            this.point.z + this.lensOrigin.z,
          ],
          direction: [this.aim.x, this.aim.y, this.aim.z],
          intensity: REVERSE_GLOW_CANDELA * night,
          color: REVERSE_GLOW_COLOR,
          reach: REVERSE_GLOW_REACH,
          cone: 0.3,
          near: 0.6,
        };
      }
      // Headlamps: where the type says, else a pair guessed from the body. A switch, when the
      // driven vehicle has one, decides; otherwise they light at dusk.
      const lit = car.switched ?? night > 0;
      if (!lit) continue;
      const lamps: readonly (readonly [number, number, number])[] = car.headlamps ?? [
        [-car.width * 0.31, height, car.length / 2 + 0.055],
        [car.width * 0.31, height, car.length / 2 + 0.055],
      ];
      const strength =
        BEAM_CANDELA * (car.switched === true ? Math.max(night, SWITCHED_BEAM_FLOOR) : night);
      // Both of a car's beams, or neither: one lit side reads as a fault.
      const beamed =
        car.distance < 400 &&
        i < MAX_BEAM_CARS &&
        beams.length + Math.min(2, lamps.length) <= carBeams;
      for (const [x, y, z] of lamps.slice(0, 2)) {
        place(car, x, y, z);
        // A car drawn in full, or the switched vehicle, shows its own lit lenses.
        if (car.switched === undefined && car.modelled !== true) {
          this.scale.set(LENS_WIDTH, LENS_HEIGHT, LENS_DEPTH);
          this.front.setMatrixAt(
            fronts++,
            this.matrix.compose(this.point, this.rotation, this.scale),
          );
        }
        if (beamed) {
          // The lens and beam share an origin, including chassis pitch and floating origins.
          // A broad, feathered low beam lights the near road without a detached white hotspot.
          this.aim.set(0, -6, 18).applyQuaternion(this.rotation).normalize();
          beams.push({
            position: [
              this.point.x + this.lensOrigin.x,
              this.point.y + this.lensOrigin.y,
              this.point.z + this.lensOrigin.z,
            ],
            direction: [this.aim.x, this.aim.y, this.aim.z],
            intensity: strength,
          });
        }
      }
    }
    field?.setBeams([
      ...aircraft.beams,
      ...beams,
      ...(reverseGlow !== undefined ? [reverseGlow] : []),
      ...(brakeGlow !== undefined ? [brakeGlow] : []),
      ...aircraft.flashes,
    ]);
    for (const [mesh, count] of [
      [this.front, fronts],
      [this.rear, rears],
    ] as const) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }

  /**
   * The light aircraft throw on the world at night: the flown aircraft's landing, taxi and logo
   * lights, its strobes' and beacons' flashes and, seen from its seat, the flight deck's flood;
   * then the landing lights of the two nearest other aircraft low enough to light the ground.
   * The flown aircraft's flashes come apart (`flashes`), for the end of the field's list.
   * `reserved` is how many beams the flown aircraft may take, lit or not this frame.
   */
  private aircraftBeams(
    frame: EarthNightLightingFrame,
    night: number,
    distance: (x: number, z: number) => number,
  ): { beams: LampFieldBeam[]; flashes: LampFieldBeam[]; reserved: number } {
    const { world } = this.options;
    const beams: LampFieldBeam[] = [];
    const flashes: LampFieldBeam[] = [];
    let reserved = 0;
    const flown = frame.drivenVehicleId;
    if (flown !== undefined && world.has(flown, Aircraft)) {
      const visual = this.options.aircraftLights?.(flown);
      const t = world.get(flown, Transform);
      const spec = world.get(flown, Aircraft)?.spec;
      if (visual !== undefined && t !== undefined && spec !== undefined) {
        const roles = new Set<AircraftBeamRole>();
        for (const light of visual.lights) {
          const role = beamRole(light);
          if (role !== undefined) roles.add(role);
        }
        // The flood lights the flight deck for a pilot looking at it, not a chase camera.
        this.lampPoint.fromArray(spec.pilotEye).applyQuaternion(this.aircraftTurn.fromArray(t.rot));
        const seated =
          Math.hypot(
            t.pos[0] + this.lampPoint.x - frame.camera[0],
            t.pos[1] + this.lampPoint.y - frame.camera[1],
            t.pos[2] + this.lampPoint.z - frame.camera[2],
          ) < FLOOD_VIEW;
        if (!seated) roles.delete('flood');
        reserved = roles.size;
        for (const { role, beam } of this.mergedBeams(
          visual.lights,
          (i) => visual.levels[i] ?? 0,
          t,
          night,
          (role) => roles.has(role),
        ))
          (FLASHING.has(role) ? flashes : beams).push(beam);
      }
    }
    // Others: landing and taxi lights only, from aircraft low enough to light the ground.
    const others: { distance: number; beams: LampFieldBeam[] }[] = [];
    const groundLit = (role: AircraftBeamRole): boolean => role === 'landing' || role === 'taxi';
    for (const [id, transform] of world.query(Transform)) {
      if (id === flown) continue;
      const agent = world.get(id, Agent) as AmbientAgentData | undefined;
      const entity = agent === undefined && world.has(id, Aircraft);
      if (!entity && agent?.kind !== 'aircraft') continue;
      if (agent?.hidden) continue;
      const d = distance(transform.pos[0], transform.pos[2]);
      if (d > AIRCRAFT_BEAM_DISTANCE) continue;
      const ground = this.options.sampleHeight(transform.pos[0], transform.pos[2]);
      if (ground !== undefined && transform.pos[1] - ground > 450) continue;
      let lights: readonly ResolvedAircraftLight[] | undefined;
      let level: (i: number) => number;
      if (entity) {
        const visual = this.options.aircraftLights?.(id);
        if (visual === undefined) continue;
        lights = visual.lights;
        level = (i) => visual.levels[i] ?? 0;
      } else {
        const spec = agent !== undefined ? this.options.aircraftSpec?.(agent.type) : undefined;
        if (spec === undefined || agent === undefined) continue;
        lights = this.trafficLamps.get(spec);
        if (lights === undefined) {
          lights = resolveAircraftLights(spec);
          this.trafficLamps.set(spec, lights);
        }
        const descending = agent.air !== undefined && agent.air.y1 < agent.air.y0;
        const wanted = automaticAircraftLights({
          engine: true,
          grounded: false,
          groundSpeed: agent.speed,
          altitudeAGL: ground === undefined ? 900 : transform.pos[1] - ground,
          gearDown: descending,
          occupied: true,
          night,
        });
        const shown = lights;
        level = (i) => {
          const light = shown[i];
          return light !== undefined && wanted[light.group] && (!light.withGear || descending)
            ? 1
            : 0;
        };
      }
      const lit = this.mergedBeams(lights, level, transform, night, groundLit).map(
        ({ beam }) => beam,
      );
      if (lit.length > 0) others.push({ distance: d, beams: lit });
    }
    others.sort((a, b) => a.distance - b.distance);
    for (const other of others.slice(0, MAX_BEAM_AIRCRAFT)) beams.push(...other.beams);
    return {
      beams,
      flashes,
      reserved: reserved + Math.min(others.length, MAX_BEAM_AIRCRAFT) * 2,
    };
  }

  /**
   * An aircraft's lit lamps of the roles wanted, merged by role into beams in the root frame, in
   * `BEAM_ROLES` order whichever lamps are lit.
   */
  private mergedBeams(
    lights: readonly ResolvedAircraftLight[],
    level: (index: number) => number,
    transform: { pos: readonly number[]; rot: readonly number[] },
    night: number,
    wanted: (role: AircraftBeamRole) => boolean,
  ): { role: AircraftBeamRole; beam: LampFieldBeam }[] {
    const merges = new Map<AircraftBeamRole, BeamMerge>();
    this.aircraftTurn.fromArray(transform.rot);
    for (const [i, light] of lights.entries()) {
      const role = beamRole(light);
      const beam = light.beam;
      const lit = level(i);
      if (role === undefined || beam === undefined || !(lit > 0) || !wanted(role)) continue;
      const weight = beam.candela * lit;
      let merge = merges.get(role);
      if (merge === undefined) {
        merge = {
          weight: 0,
          position: new THREE.Vector3(),
          direction: new THREE.Vector3(),
          color: new THREE.Color(0, 0, 0),
          reach: 0,
          cone: 0,
          near: Number.POSITIVE_INFINITY,
        };
        merges.set(role, merge);
      }
      this.lampPoint.fromArray(light.position).applyQuaternion(this.aircraftTurn);
      this.lampAim.fromArray(light.direction).applyQuaternion(this.aircraftTurn);
      merge.position.addScaledVector(this.lampPoint, weight);
      merge.direction.addScaledVector(this.lampAim, weight);
      merge.color.add(this.lampColor.set(light.color).multiplyScalar(weight));
      merge.weight += weight;
      merge.reach = Math.max(merge.reach, beam.reach);
      merge.cone = Math.max(merge.cone, beam.cone);
      merge.near = Math.min(merge.near, beam.near);
    }
    const beams: { role: AircraftBeamRole; beam: LampFieldBeam }[] = [];
    for (const role of BEAM_ROLES) {
      const merge = merges.get(role);
      if (merge === undefined || !(merge.weight > 0)) continue;
      merge.position.divideScalar(merge.weight);
      merge.color.multiplyScalar(1 / merge.weight);
      if (merge.direction.lengthSq() < 1e-8) merge.direction.set(0, -1, 0);
      merge.direction.normalize();
      beams.push({
        role,
        beam: {
          position: [
            (transform.pos[0] ?? 0) + merge.position.x,
            (transform.pos[1] ?? 0) + merge.position.y,
            (transform.pos[2] ?? 0) + merge.position.z,
          ],
          direction: [merge.direction.x, merge.direction.y, merge.direction.z],
          intensity: merge.weight * night,
          color: [merge.color.r, merge.color.g, merge.color.b],
          reach: merge.reach,
          cone: merge.cone >= 180 ? -1 : Math.cos((merge.cone * Math.PI) / 180),
          near: Math.min(merge.near, merge.reach / 2),
          // The flood fills the flight deck: it lights the displays, it does not glare on them.
          ...(role === 'flood' ? { highlights: false } : {}),
        },
      });
    }
    return beams;
  }

  /**
   * The driven vehicle's headlight switch: on, off, or undefined when its type has no
   * `headlights` actuator (its lamps then follow the dusk like traffic).
   */
  private headlightSwitch(id: string): boolean | undefined {
    const { world } = this.options;
    if (world.get(id, Vehicle)?.spec.actuators?.headlights === undefined) return undefined;
    const position = world.get(id, VehicleState)?.actuators?.headlights;
    return position !== undefined
      ? position > 0.5
      : world.get(id, VehicleInput)?.actuators?.headlights === true;
  }

  /**
   * Hand the field the lamps near the camera and where it looks, nearest first. A city view holds
   * over ten thousand lamps: tiles none of whose lamps can be near are passed over whole.
   */
  private chooseStreetLights(
    field: EarthLampField,
    camera: readonly [number, number, number],
    /** The camera's height above the ground, m. */
    above: number,
    distance: (x: number, z: number) => number,
  ): void {
    const root = this.options.root;
    root.updateWorldMatrix(true, false);
    this.toRoot.copy(root.matrixWorld).invert();
    let fadeTo = Math.min(field.fadeTo * STREET_LIGHT_AIR_REACH, field.fadeTo + Math.max(0, above));
    const limit = fadeTo + STREET_LIGHT_MARGIN;
    const candidates = this.candidates;
    const distances = this.candidateDistances;
    const posts = this.candidatePosts;
    candidates.length = 0;
    distances.length = 0;
    posts.length = 0;
    let lastSource: THREE.Object3D | undefined;
    const enter = (source: THREE.Object3D): void => {
      if (source === lastSource) return;
      source.updateWorldMatrix(true, false);
      this.sourceMatrix.multiplyMatrices(this.toRoot, source.matrixWorld);
      lastSource = source;
    };
    const visit = (lamp: TerrainStreetLight, source: THREE.Object3D): void => {
      enter(source);
      this.point.set(lamp.x, lamp.y - 0.2, lamp.z).applyMatrix4(this.sourceMatrix);
      const d = distance(this.point.x, this.point.z);
      if (d >= limit) return;
      candidates.push(this.point.x, this.point.y, this.point.z);
      distances.push(d);
      posts.push(lamp.post === true);
    };
    const wanted = (lights: readonly TerrainStreetLight[], source: THREE.Object3D): boolean => {
      let bounds = this.lampBounds.get(lights);
      if (bounds === undefined) {
        let minX = Infinity,
          minZ = Infinity,
          maxX = -Infinity,
          maxZ = -Infinity,
          y = 0;
        for (const lamp of lights) {
          minX = Math.min(minX, lamp.x);
          maxX = Math.max(maxX, lamp.x);
          minZ = Math.min(minZ, lamp.z);
          maxZ = Math.max(maxZ, lamp.z);
          y += lamp.y / lights.length;
        }
        bounds = {
          center: new THREE.Vector3((minX + maxX) / 2, y, (minZ + maxZ) / 2),
          radius: Math.hypot(maxX - minX, maxZ - minZ) / 2,
        };
        this.lampBounds.set(lights, bounds);
      }
      enter(source);
      this.point.copy(bounds.center).applyMatrix4(this.sourceMatrix);
      // No lamp is farther than the radius from the middle; `distance` weighs the view's focus
      // by up to 1.2, so the radius counts for as much.
      const reach = bounds.radius * this.sourceMatrix.getMaxScaleOnAxis() * 1.2;
      return distance(this.point.x, this.point.z) - reach < limit;
    };
    this.options.surface.visitStreetLights(visit, wanted);
    this.options.lamps?.visitStreetLights(visit, wanted);
    const total = distances.length;
    const order = this.order;
    order.length = total;
    for (let i = 0; i < total; i++) order[i] = i;
    const most = this.budget.lamps;
    // Nearest first only when there are more than the field holds; lamps equally far stay in the
    // order visited.
    if (total > most) {
      order.sort((a, b) => (distances[a] as number) - (distances[b] as number) || a - b);
      // The farthest kept fade out by where the field stops, rather than end there.
      fadeTo = Math.min(fadeTo, distances[order[most] as number] as number);
    }
    const count = Math.min(total, most);
    // Measured from the camera, so each offset is small enough for float32.
    this.anchor[0] = camera[0];
    this.anchor[1] = camera[1];
    this.anchor[2] = camera[2];
    const data = this.lampData;
    for (let i = 0; i < count; i++) {
      const at = (order[i] as number) * 3;
      data[i * 4] = (candidates[at] as number) - camera[0];
      data[i * 4 + 1] = (candidates[at + 1] as number) - camera[1];
      data[i * 4 + 2] = (candidates[at + 2] as number) - camera[2];
      data[i * 4 + 3] = lampFieldStrength(posts[order[i] as number] ? POST_KIND : MAST_KIND, 1);
    }
    const accents = this.chooseSignLights(Math.min(fadeTo, this.budget.accentReach), distance);
    const signs = this.accentCandidates;
    for (let i = 0; i < accents; i++) {
      const at = (this.accentOrder[i] as number) * 4;
      const to = (count + i) * 4;
      data[to] = (signs[at] as number) - camera[0];
      data[to + 1] = (signs[at + 1] as number) - camera[1];
      data[to + 2] = (signs[at + 2] as number) - camera[2];
      data[to + 3] = signs[at + 3] as number;
    }
    field.setLamps(data, count + accents, fadeTo);
    this.streetCount = count;
    this.accentCount = accents;
  }

  /**
   * The lit signs within `reach` that are open at this hour, nearest first, up to the budget's
   * accents, as candidates (`accentCandidates`, `accentOrder`); returns how many.
   */
  private chooseSignLights(reach: number, distance: (x: number, z: number) => number): number {
    const emitters = this.options.emitters;
    const most = this.budget.accents;
    const signs = this.accentCandidates;
    const distances = this.accentDistances;
    signs.length = 0;
    distances.length = 0;
    if (emitters === undefined || most === 0 || !(reach > 0)) return 0;
    const hour = this.hour;
    emitters.visitNightEmitters((data, frame) => {
      frame.updateWorldMatrix(true, false);
      this.sourceMatrix.multiplyMatrices(this.toRoot, frame.matrixWorld);
      for (let at = 0; at + SIGN_EMITTER_STRIDE <= data.length; at += SIGN_EMITTER_STRIDE) {
        const code = data[at + 9] as number;
        // Closed at this hour, as its sign is (the shader's own test, jittered by its seed).
        if (hour !== undefined) {
          const seed = Math.floor(code / 16) / 127;
          if (!signOpenAt(code % 16, hour + seed - 0.5)) continue;
        }
        const r = data[at + 6] as number,
          g = data[at + 7] as number,
          b = data[at + 8] as number;
        const strength = Math.min(
          ACCENT_MAX,
          Math.max(r, g, b) * (data[at + 5] as number) * ACCENT_SCALE,
        );
        if (!(strength > 0.01)) continue;
        this.point
          .set(data[at] as number, data[at + 1] as number, data[at + 2] as number)
          .applyMatrix4(this.sourceMatrix);
        const d = distance(this.point.x, this.point.z);
        if (d >= reach) continue;
        signs.push(
          this.point.x,
          this.point.y,
          this.point.z,
          lampFieldStrength(accentKind(r, g, b), Math.min(strength, LAMP_FIELD_KIND_STEP - 1)),
        );
        distances.push(d);
      }
    });
    const total = distances.length;
    const order = this.accentOrder;
    order.length = total;
    for (let i = 0; i < total; i++) order[i] = i;
    order.sort((a, b) => (distances[a] as number) - (distances[b] as number) || a - b);
    return Math.min(total, most);
  }

  private readonly position = new THREE.Vector3();
  private carPosition(position: readonly number[]): THREE.Vector3 {
    return this.position.fromArray(position);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.object.removeFromParent();
    this.options.lampField?.clear();
    this.front.dispose();
    this.rear.dispose();
    this.geometry.dispose();
    this.frontMaterial.dispose();
    this.rearMaterial.dispose();
  }
}

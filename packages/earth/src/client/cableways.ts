/**
 * Cableways (`view.cableways`): chairlifts, gondolas, aerial trams and funiculars a host lays over
 * the live map, running and ready to ride. A host says where the line goes; the view stands towers along it,
 * hangs the ropes clear of the ground, builds a station with a deck at each end and sends chairs or
 * cabins round. A walker boards and gets off through the same rides as a Ferris wheel's gondola
 * (rides.ts), and is let off at the far station by itself.
 *
 * What it is not: a cableway is no part of the map, so it clears nothing under it (give the line a
 * corridor override for that), and it makes no sound yet. Its towers and decks are solid to a
 * walker; its ropes and carriers are not.
 *
 * A funicular is a tram on rails: its "rope" is the top of a track near the ground (`layTrack`),
 * and its carriages tilt with it.
 *
 * Drawing: one mesh for the towers and stations, one for the decks, one for the ropes with a hair
 * line through it (a rope a few centimeters thick is thinner than a pixel from most of the way), and
 * an instanced mesh for the carriers (with their glass, two). Everything is about the first
 * station, since world X/Z run past what a float32 holds to the centimeter. The ground is sampled
 * along the line a few places a frame; when it has changed (it streams in finer) the line is hung
 * again, and while somebody rides it the ropes move to their new heights over a second or two
 * instead of at once.
 *
 * Where the carriers are is a function of the cableway's clock, simulated seconds, so they stand
 * still while the view is paused. `skip` moves that clock, not the rider: every carrier steps on
 * together, behind the rides' shade.
 *
 * Related: cableway-line.ts (the arithmetic), cableway-models.ts (the shapes and seats), rides.ts,
 * earth-view.ts (the glue: `cableways`, `bindRides`), courses.ts (the same root and re-anchor
 * policy), the guide (docs-src/guide/cableways.md), test/cableways.test.ts.
 *
 * Gotchas:
 * - A ride's scene is `cableway:<id>`, so an id may not hold a `#` (a seat id splits on it).
 * - Only carriers near the viewer offer seats: a long lift has hundreds, and each is looked at
 *   every frame on foot.
 * - Nothing stands until the ground at both stations has streamed.
 */
import { enableSnowCover } from '@bendyline/molen-client/snow';
import type { DioramaMount, DioramaPose } from '@bendyline/molen-dioramas/client';
import * as THREE from 'three';
import {
  type CablewayPlan,
  type CablewayRope,
  type CablewaySupport,
  type CablewayTimetable,
  type CarrierPlace,
  CLEARANCE_STEP,
  cablewayLoop,
  cablewayPlan,
  cablewaySupports,
  funicularPlace,
  hangRope,
  layTrack,
  loopLength,
  loopPlace,
  passingShare,
  placeAt,
  planAt,
  ropeAt,
  TERMINAL,
  timeOf,
  trackPoint,
  tramPlace,
  tramShuttle,
} from './cableway-line';
import {
  CARRIER_SEATS,
  type CarrierSpec,
  carrierModel,
  carrierSpec,
  deckExtent,
  drawStation,
  drawTower,
  drawTrack,
  type EarthCablewayKind,
  Shape,
} from './cableway-models';

export type { EarthCablewayKind } from './cableway-models';

/** A cableway between two stations. */
export interface EarthCableway {
  /** Unique in the view, without a `#`; setting a cableway with an id in use replaces it. */
  id: string;
  /** What a prompt names: "Ride the …". */
  title: string;
  /**
   * Chairs or cabins that go round and round, or the two cabins of an aerial tram or carriages of a
   * funicular, which wait at the stations and pass each other half way.
   */
  kind: EarthCablewayKind;
  /** The line from one station to the other, with a point at each bend. */
  line: readonly { latitude: number; longitude: number }[];
  /**
   * Where towers stand, meters along the line from the first station. Without it they are spaced
   * evenly; `[]` is none. A funicular has none.
   */
  towers?: readonly number[];
  /** Meters from the ground to the rope at a tower (default 10, 16 or 32; not for a funicular). */
  height?: number;
  /**
   * Meters a second between stations (default 5, 6, 9 or 4). A chairlift at 2.6 or less keeps its
   * speed through the stations, as an older one does; others slow down there.
   */
  speed?: number;
  /** Seconds between one chair or cabin and the next (default 8 or 14; the others have two). */
  headway?: number;
  /** Seats of a chair (2 to 8), gondola (2 to 6), tram or funicular (2 to 12). */
  seats?: number;
  /** `#rrggbb`: the chairs or cabins and the stations' roofs. */
  color?: string;
  /** `#rrggbb`: the stations' decks, where the weather's lying snow does not whiten them. */
  deck?: string;
}

/** Where a cableway's carriers are, for a host's map or HUD. */
export interface EarthCablewayStatus {
  id: string;
  /** Meters along the line, and seconds of one trip between the stations. */
  length: number;
  tripSeconds: number;
  carriers: number;
  /** It stands on the map: the ground at both stations has streamed. */
  standing: boolean;
}

/** The cableways of a view (`view.cableways`). */
export interface EarthCableways {
  /** Add a cableway, or replace the one with its id. Throws if invalid. */
  set(cableway: EarthCableway): void;
  remove(id: string): boolean;
  clear(): void;
  get(id: string): EarthCableway | undefined;
  list(): EarthCableway[];
  status(id: string): EarthCablewayStatus | undefined;
  /**
   * Riding one: go straight to where it comes into the far station, behind the rides' shade. False
   * when the viewer rides none, or is there already.
   */
  skip(): boolean;
}

/** What the cableways need of a frame of the view. */
export interface EarthCablewayFrame {
  /** The stream root they hang under (world coordinates). */
  root: THREE.Object3D;
  toWorld(latitude: number, longitude: number): [number, number];
  /** The ground at world X/Z; undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
  /** The viewer in world X/Z, for which carriers offer seats. */
  viewer: { x: number; z: number };
}

export interface EarthCablewayHost {
  prepareObject?: (
    object: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  onError?: (error: unknown) => void;
  /** The seat the viewer rides, of any ride. */
  riding?: () => { scene: string; mount: string } | undefined;
  /** Start getting the viewer off (rides.ts' `leave`): their carrier came into the far station. */
  onArrive?: () => void;
  /** Darken the view, run the change, lighten it again (rides.ts' `veil`). */
  veil?: (change: () => void) => boolean;
}

export const EARTH_CABLEWAY_LIMITS = {
  points: 64,
  towers: 120,
  length: [60, 8_000],
  carriers: 240,
} as const;

const DEFAULTS: Readonly<
  Record<
    EarthCablewayKind,
    {
      height: number;
      clearance: number;
      spacing: number;
      slack: number;
      speed: number;
      station: number;
      headway: number;
      color: string;
    }
  >
> = {
  // Clearance is of the rope over the ground, so it holds the carrier and a skier under it.
  chairlift: {
    height: 10,
    clearance: 7,
    spacing: 65,
    slack: 1_100,
    speed: 5,
    station: 1,
    headway: 8,
    color: '#2f5d8a',
  },
  gondola: {
    height: 16,
    clearance: 9,
    spacing: 120,
    slack: 1_900,
    speed: 6,
    station: 0.7,
    headway: 14,
    color: '#b3372f',
  },
  tram: {
    height: 32,
    clearance: 14,
    spacing: 700,
    slack: 4_200,
    speed: 9,
    station: 0,
    headway: 0,
    color: '#c43a2f',
  },
  // On rails: `height` is of the rails over the ground, and nothing hangs.
  funicular: {
    height: 0.25,
    clearance: 0,
    spacing: 0,
    slack: 0,
    speed: 4,
    station: 0,
    headway: 0,
    color: '#8c2f2a',
  },
};
const DEFAULT_DECK = '#a3a5a2';
/** A chairlift no faster than this keeps its speed through the stations. */
const FIXED_GRIP = 2.6;
/** Seconds a tram waits at a station. */
const TRAM_DWELL = 25;
/** Ground samples a frame, over every cableway, and for one whose ground has stopped changing. */
const SAMPLES_PER_FRAME = 72;
const SAMPLES_STEADY = 4;
/** Meters the ground may move before the line is hung again, and the least seconds between. */
const REHANG = 0.12;
const REHANG_WAIT = 0.6;
/** Meters a second a rope moves to its new height under a rider. */
const EASE_SPEED = 1.2;
/** Meters from the viewer within which carriers offer seats. */
const SEATS_WITHIN = 45;
/** Meters before the far station's level rope that `skip` comes out. */
const SKIP_BEFORE = 14;
const ROPE_RADIUS = 0.028;
const ROPE_COLOR = '#2a2d30';
const SCENE = 'cableway:';

const HEX = /^#[0-9a-f]{6}$/i;

function checkNumber(value: number, what: string, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`Earth cableway: ${what} must be a number from ${min} to ${max}, not ${value}`);
}

/** Throws an `Error` that says what is wrong with a cableway (all but its length on the ground). */
export function checkEarthCableway(cableway: EarthCableway): void {
  const { id, kind, line } = cableway;
  if (typeof id !== 'string' || id === '' || id.includes('#'))
    throw new Error('Earth cableway: it needs an id without a #');
  if (!(kind in DEFAULTS)) throw new Error(`Earth cableway ${id}: no kind "${kind}"`);
  if (typeof cableway.title !== 'string' || cableway.title.trim() === '')
    throw new Error(`Earth cableway ${id}: it needs a title`);
  if (line.length < 2 || line.length > EARTH_CABLEWAY_LIMITS.points)
    throw new Error(
      `Earth cableway ${id}: its line needs 2 to ${EARTH_CABLEWAY_LIMITS.points} points`,
    );
  for (const [index, point] of line.entries()) {
    checkNumber(point.latitude, `${id} point ${index} latitude`, -85, 85);
    checkNumber(point.longitude, `${id} point ${index} longitude`, -180, 180);
  }
  if ((cableway.towers?.length ?? 0) > EARTH_CABLEWAY_LIMITS.towers)
    throw new Error(`Earth cableway ${id}: more than ${EARTH_CABLEWAY_LIMITS.towers} towers`);
  for (const at of cableway.towers ?? []) checkNumber(at, `${id} tower`, 0, 8_000);
  if (cableway.height !== undefined) checkNumber(cableway.height, `${id} height`, 5, 200);
  if (cableway.speed !== undefined) checkNumber(cableway.speed, `${id} speed`, 0.5, 15);
  if (cableway.headway !== undefined) checkNumber(cableway.headway, `${id} headway`, 4, 300);
  if (cableway.seats !== undefined) {
    const [least, most] = CARRIER_SEATS[kind];
    checkNumber(cableway.seats, `${id} seats`, least, most);
    if (!Number.isInteger(cableway.seats))
      throw new Error(`Earth cableway ${id}: seats must be a whole number`);
  }
  for (const key of ['color', 'deck'] as const)
    if (cableway[key] !== undefined && !HEX.test(cableway[key]))
      throw new Error(`Earth cableway ${id}: ${key} must be #rrggbb`);
}

interface Sample {
  x: number;
  z: number;
  height?: number;
}

/** A station's deck: where its ground is looked at, and its corners. */
interface Deck {
  place: { x: number; z: number; dx: number; dz: number };
  under: Sample[];
}

/** A cableway laid out in the view's frame. X/Z are about its first station. */
interface Layout {
  plan: CablewayPlan;
  supports: CablewaySupport[];
  /** The ground under the line, every `step` meters. */
  under: Sample[];
  step: number;
  decks: [Deck, Deck];
  samples: Sample[];
}

const numbered = (entity: string): number =>
  /^carrier-\d+$/.test(entity) ? Number(entity.slice('carrier-'.length)) : Number.NaN;

/** One cableway: its meshes, its clock and its carriers. */
class CablewayLayer {
  readonly group = new THREE.Group();
  readonly scene: string;
  private readonly spec: CarrierSpec;
  private readonly settings: (typeof DEFAULTS)[EarthCablewayKind];
  private readonly structure: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly pads: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly ropes: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly hairs: THREE.LineSegments<THREE.BufferGeometry, THREE.Material>;
  private carriers: THREE.InstancedMesh[] = [];
  private readonly models: { body: THREE.BufferGeometry; glass?: THREE.BufferGeometry };
  private readonly materials: THREE.Material[] = [];
  private root: THREE.Object3D | undefined;
  private origin: [number, number] = [0, 0];
  private layout: Layout | undefined;
  private table: CablewayTimetable = { period: 1, times: [0, 1], places: [0, 0] };
  private count = 0;
  private clock = 0;
  private rope: CablewayRope | undefined;
  /** The heights the ropes are drawn at, on their way to `rope`'s. */
  private drawn: number[] = [];
  private cursor = 0;
  private stale = false;
  /** Samples looked at since one last changed: after a round of them, few are looked at a frame. */
  private steady = 0;
  private sinceHung = REHANG_WAIT;
  private viewer = { x: 0, z: 0 };
  private prepared = false;
  private preparing = false;
  private disposed = false;
  /** The carrier somebody rides, and the station they are on the way from. */
  private ridden: { entity: string; from: 0 | 1; arrived: boolean } | undefined;
  private pins = 0;

  constructor(
    readonly cableway: EarthCableway,
    private readonly host: EarthCablewayHost,
  ) {
    this.scene = `${SCENE}${cableway.id}`;
    this.settings = DEFAULTS[cableway.kind];
    this.spec = carrierSpec(cableway.kind, cableway.seats);
    this.models = carrierModel(cableway.kind, this.color, cableway.seats);
    this.group.name = this.scene;
    this.group.visible = false;
    const material = <M extends THREE.Material>(made: M): M => {
      this.materials.push(made);
      return made;
    };
    const painted = (): THREE.Material =>
      material(
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.08 }),
      );
    const add = <T extends THREE.Object3D>(object: T, name: string, solid: boolean): T => {
      object.name = `cableway:${name}`;
      if (!solid) object.userData.walkIgnore = true;
      this.group.add(object);
      return object;
    };
    const shaded = <T extends THREE.Object3D>(object: T): T => {
      object.castShadow = true;
      object.receiveShadow = true;
      return object;
    };
    // Lying snow settles on the stations and the towers; the carriers go through the weather.
    this.structure = shaded(
      add(
        new THREE.Mesh(new THREE.BufferGeometry(), enableSnowCover(painted())),
        'structure',
        true,
      ),
    );
    // People wait under a station's roof: asked to stand there, a walker lands on its deck.
    this.structure.userData.walkShelter = true;
    this.pads = add(
      new THREE.Mesh(
        new THREE.BufferGeometry(),
        enableSnowCover(
          material(
            new THREE.MeshStandardMaterial({
              color: cableway.deck ?? DEFAULT_DECK,
              roughness: 0.95,
            }),
          ),
        ),
      ),
      'decks',
      true,
    );
    this.pads.receiveShadow = true;
    this.ropes = add(
      new THREE.Mesh(
        new THREE.BufferGeometry(),
        material(new THREE.MeshStandardMaterial({ color: ROPE_COLOR, roughness: 0.6 })),
      ),
      'ropes',
      false,
    );
    this.hairs = add(
      new THREE.LineSegments(
        new THREE.BufferGeometry(),
        material(new THREE.LineBasicMaterial({ color: ROPE_COLOR })),
      ),
      'rope lines',
      false,
    );
    const instanced = (geometry: THREE.BufferGeometry, made: THREE.Material, name: string) => {
      const mesh = add(
        new THREE.InstancedMesh(geometry, made, EARTH_CABLEWAY_LIMITS.carriers),
        name,
        false,
      );
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      this.carriers.push(mesh);
      return mesh;
    };
    shaded(instanced(this.models.body, painted(), 'carriers'));
    if (this.models.glass !== undefined)
      instanced(
        this.models.glass,
        material(
          new THREE.MeshStandardMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.2,
            depthWrite: false,
            roughness: 0.08,
          }),
        ),
        'carrier glass',
      );
  }

  private get color(): string {
    return this.cableway.color ?? DEFAULTS[this.cableway.kind].color;
  }

  /** Two cabins that shuttle and wait, not a loop of many. */
  private get shuttle(): boolean {
    return this.cableway.kind === 'tram' || this.funicular;
  }

  private get funicular(): boolean {
    return this.cableway.kind === 'funicular';
  }

  get standing(): boolean {
    return this.rope !== undefined;
  }

  status(): EarthCablewayStatus {
    const length = this.layout?.plan.length ?? 0;
    return {
      id: this.cableway.id,
      length,
      tripSeconds: length === 0 ? 0 : timeOf(this.table, length) - (this.shuttle ? TRAM_DWELL : 0),
      carriers: this.count,
      standing: this.standing,
    };
  }

  /** Seconds on its clock: with the line, where every carrier is. */
  get seconds(): number {
    return this.clock;
  }

  set seconds(value: number) {
    this.clock = value;
  }

  /** Lay out, hang and move the cableway for this frame; returns the ground samples taken. */
  frame(frame: EarthCablewayFrame, dt: number, budget: number): number {
    if (this.disposed) return 0;
    if (this.root !== frame.root) {
      this.group.removeFromParent();
      this.root = frame.root;
      frame.root.add(this.group);
      this.layOut(frame);
    }
    this.viewer = frame.viewer;
    const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    this.clock += step;
    this.sinceHung += step;
    const taken = this.look(frame, budget);
    // Nothing stands before the ground at both stations is known; the rest may follow.
    if ((this.rope === undefined || (this.stale && this.sinceHung >= REHANG_WAIT)) && this.grounded)
      this.hang(frame);
    this.ease(step);
    this.move();
    this.watchRider();
    if (!this.prepared && !this.preparing && this.standing) this.prepare();
    this.group.visible = this.prepared && this.standing;
    return taken;
  }

  /** `frame` for a playback: the clock set to `seconds`, and all the ground looked at at once. */
  place(frame: EarthCablewayFrame, seconds: number, dt: number): void {
    // Laid out first: laying out rescales the clock.
    if (this.root !== frame.root) this.frame(frame, 0, 0);
    this.clock = seconds - dt;
    this.frame(frame, dt, this.standing ? SAMPLES_PER_FRAME : Number.POSITIVE_INFINITY);
  }

  /** Look at the ground again at the next few places. */
  private look(frame: EarthCablewayFrame, budget: number): number {
    const samples = this.layout?.samples ?? [];
    const looks = Math.min(this.steady > samples.length ? SAMPLES_STEADY : budget, samples.length);
    for (let i = 0; i < looks; i++) {
      const sample = samples[this.cursor] as Sample;
      this.cursor = (this.cursor + 1) % samples.length;
      this.steady++;
      const height = frame.groundHeight(sample.x + this.origin[0], sample.z + this.origin[1]);
      if (height === undefined) continue;
      if (sample.height === undefined || Math.abs(sample.height - height) > REHANG) {
        sample.height = height;
        this.stale = true;
        this.steady = 0;
      }
    }
    return looks;
  }

  private get grounded(): boolean {
    return (
      this.layout?.decks.every((deck) =>
        deck.under.every((sample) => sample.height !== undefined),
      ) === true
    );
  }

  private layOut(frame: EarthCablewayFrame): void {
    const points = this.cableway.line.map((point) =>
      frame.toWorld(point.latitude, point.longitude),
    );
    this.origin = [...(points[0] as [number, number])];
    const [ox, oz] = this.origin;
    this.group.position.set(ox, 0, oz);
    const plan = cablewayPlan(points.map(([x, z]) => [x - ox, z - oz] as const));
    const { kind } = this.cableway;
    // A track lies close on the ground, so its bumps matter.
    const steps = Math.max(1, Math.round(plan.length / (this.funicular ? 4 : CLEARANCE_STEP)));
    const under = Array.from({ length: steps + 1 }, (_, i): Sample => {
      const { x, z } = planAt(plan, (plan.length * i) / steps);
      return { x, z };
    });
    const extent = deckExtent(kind, this.spec.gauge, this.spec.half);
    const deck = (end: 0 | 1): Deck => {
      const at = planAt(plan, end * plan.length);
      const away = end === 0 ? 1 : -1;
      const place = { x: at.x, z: at.z, dx: at.dx * away, dz: at.dz * away };
      const under: Sample[] = [];
      for (const a of [-1, -0.5, 0, 0.5, 1])
        for (const f of [0, 0.33, 0.67, 1]) {
          const [side, along] = [a * extent.side, extent.back + (extent.front - extent.back) * f];
          under.push({
            x: place.x - place.dz * side + place.dx * along,
            z: place.z + place.dx * side + place.dz * along,
          });
        }
      return { place, under };
    };
    const decks: [Deck, Deck] = [deck(0), deck(1)];
    this.layout = {
      plan,
      // A funicular's track has its own (`layTrack`).
      supports: this.funicular
        ? []
        : cablewaySupports(plan.length, this.settings.spacing, this.cableway.towers),
      under,
      step: plan.length / steps,
      decks,
      // The stations first: nothing stands until they are known.
      samples: [...decks[0].under, ...decks[1].under, ...under],
    };
    this.rope = undefined;
    this.drawn = [];
    this.cursor = 0;
    this.stale = false;
    this.ridden = undefined;

    const { gauge } = this.spec;
    const speed = this.cableway.speed ?? this.settings.speed;
    const earlier = this.table.period;
    this.table = this.shuttle
      ? tramShuttle(plan.length, speed, TRAM_DWELL)
      : cablewayLoop(
          plan.length,
          gauge,
          speed,
          kind === 'chairlift' && speed <= FIXED_GRIP
            ? speed
            : Math.min(speed, this.settings.station),
        );
    // The same share of the round after a re-anchor as before it.
    this.clock = (this.clock / earlier) * this.table.period;
    this.count = this.shuttle
      ? 2
      : Math.max(
          2,
          Math.min(
            EARTH_CABLEWAY_LIMITS.carriers,
            Math.round(this.table.period / (this.cableway.headway ?? this.settings.headway)),
          ),
        );
    const center = planAt(plan, plan.length / 2);
    for (const mesh of this.carriers) {
      mesh.count = this.count;
      // The whole line's: the carriers never leave it, and working theirs out each frame costs more.
      mesh.boundingSphere = new THREE.Sphere(
        new THREE.Vector3(center.x, 0, center.z),
        Number.POSITIVE_INFINITY,
      );
    }
  }

  /** The ground at `d` along the line, between the samples beside it. */
  private groundAt(d: number): number | undefined {
    const { under, step } = this.layout as Layout;
    const at = Math.min(under.length - 1, Math.max(0, d / step));
    const low = Math.floor(at);
    const a = under[low]?.height;
    const b = under[Math.min(under.length - 1, low + 1)]?.height;
    if (a === undefined || b === undefined) return a ?? b;
    return a + (b - a) * (at - low);
  }

  /** The deck of a station: over the highest ground under it, so none shows through. */
  private deckHeight(end: 0 | 1): number {
    const heights = (this.layout as Layout).decks[end].under.map(
      (sample) => sample.height as number,
    );
    return Math.max(...heights) + 0.1;
  }

  /** Hang the ropes and build everything that stands. */
  private hang(frame: EarthCablewayFrame): void {
    const layout = this.layout as Layout;
    const first = this.rope === undefined;
    this.stale = false;
    this.sinceHung = 0;
    const decks: [number, number] = [this.deckHeight(0), this.deckHeight(1)];
    const { drop } = this.spec;
    const ends: [number, number] = [decks[0] + drop, decks[1] + drop];
    const ground = (d: number): number | undefined => this.groundAt(d);
    this.rope = this.funicular
      ? layTrack(layout.plan.length, ends, ground, this.settings.height)
      : hangRope(layout.supports, ends, ground, {
          height: this.cableway.height ?? this.settings.height,
          clearance: this.settings.clearance,
          slack: this.settings.slack,
        });
    if (first || this.pins === 0) this.drawn = [...this.rope.heights];
    this.build(frame, decks);
    this.drawRopes();
  }

  private replace(mesh: { geometry: THREE.BufferGeometry }, geometry: THREE.BufferGeometry): void {
    mesh.geometry.dispose();
    mesh.geometry = geometry;
  }

  private build(frame: EarthCablewayFrame, decks: readonly [number, number]): void {
    const { plan, supports, decks: stations } = this.layout as Layout;
    const rope = this.rope as CablewayRope;
    const { kind } = this.cableway;
    const { gauge, half } = this.spec;
    const shape = new Shape();
    if (this.funicular) this.buildTrack(shape, rope);
    for (const [index, support] of supports.entries()) {
      if (support.station) continue;
      const height = rope.heights[index] as number;
      drawTower(shape, kind, gauge, {
        ...planAt(plan, support.d),
        ground: this.groundAt(support.d) ?? height - this.settings.height,
        rope: height,
      });
    }
    const pads = new Shape();
    for (const end of [0, 1] as const) {
      const { place } = stations[end];
      const deck = decks[end];
      drawStation(shape, kind, gauge, half, this.color, {
        ...place,
        deck,
        rope: deck + this.spec.drop,
      });
      this.drawDeck(pads, frame, place, deck);
    }
    this.replace(this.structure, shape.build());
    this.replace(this.pads, pads.build());
  }

  /** The track, its two halves of the loop where the carriages pass, and on under each station. */
  private buildTrack(shape: Shape, rope: CablewayRope): void {
    const { plan } = this.layout as Layout;
    const { gauge } = this.spec;
    const over = 4.4;
    const steps = Math.ceil((plan.length + 2 * over) / 3);
    const at = (i: number): number => -over + ((plan.length + 2 * over) * i) / steps;
    for (const side of [1, -1] as const)
      for (let i = 0; i < steps; i++) {
        const [from, to] = [at(i), at(i + 1)];
        const apart = passingShare(plan.length, from) + passingShare(plan.length, to);
        if (side < 0 && apart === 0) continue;
        const end = (d: number): [number, number, number] => {
          const [x, z] = trackPoint(plan, gauge, d, side);
          return [x, ropeAt(rope, d), z];
        };
        drawTrack(shape, {
          from: end(from),
          to: end(to),
          ground: [this.groundAt(from), this.groundAt(to)],
          pier: i % 4 === 0,
        });
      }
  }

  /** A level deck with a bank down (or up) to the ground all round, gentle enough to walk. */
  private drawDeck(
    shape: Shape,
    frame: EarthCablewayFrame,
    place: Deck['place'],
    height: number,
  ): void {
    const { side, back, front } = deckExtent(this.cableway.kind, this.spec.gauge, this.spec.half);
    const at = (a: number, y: number, f: number): [number, number, number] => [
      place.x - place.dz * a + place.dx * f,
      y,
      place.z + place.dx * a + place.dz * f,
    ];
    const color = this.cableway.deck ?? DEFAULT_DECK;
    // Clockwise from above in (right, along), as an upward face is wound.
    shape.quad(
      at(-side, height, back),
      at(side, height, back),
      at(side, height, front),
      at(-side, height, front),
      color,
    );
    const ground = (a: number, f: number): number => {
      const [x, , z] = at(a, 0, f);
      return frame.groundHeight(x + this.origin[0], z + this.origin[1]) ?? height - 0.5;
    };
    /** The foot of the bank straight out from an edge point: as far as its height asks. */
    const foot = (a: number, f: number, oa: number, of: number): [number, number, number] => {
      let out = 1.5;
      let level = height;
      for (let pass = 0; pass < 3; pass++) {
        level = ground(a + oa * out, f + of * out);
        out = Math.min(16, 1.5 + Math.abs(height - level) * 2.6);
      }
      level = ground(a + oa * out, f + of * out);
      return at(a + oa * out, level - 0.12, f + of * out);
    };
    /** The rim, clockwise, each point with the way out from it; a corner has two. */
    const rim: { a: number; f: number; oa: number; of: number }[] = [];
    const edge = (
      [a0, f0]: readonly [number, number],
      [a1, f1]: readonly [number, number],
      oa: number,
      of: number,
    ): void => {
      const steps = Math.max(1, Math.round(Math.hypot(a1 - a0, f1 - f0) / 3));
      for (let i = 0; i <= steps; i++)
        rim.push({ a: a0 + ((a1 - a0) * i) / steps, f: f0 + ((f1 - f0) * i) / steps, oa, of });
      const corner = Math.SQRT1_2;
      rim.push({
        a: a1,
        f: f1,
        oa: oa === 0 ? Math.sign(a1) * corner : oa * corner,
        of: of === 0 ? (f1 === front ? corner : -corner) : of * corner,
      });
    };
    edge([-side, back], [side, back], 0, -1);
    edge([side, back], [side, front], 1, 0);
    edge([side, front], [-side, front], 0, 1);
    edge([-side, front], [-side, back], -1, 0);
    const feet = rim.map(({ a, f, oa, of }) => foot(a, f, oa, of));
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      const [p, q] = [rim[i], rim[j]] as [(typeof rim)[number], (typeof rim)[number]];
      shape.quad(
        at(p.a, height, p.f),
        feet[i] as [number, number, number],
        feet[j] as [number, number, number],
        at(q.a, height, q.f),
        color,
      );
    }
  }

  /** Meters along the line at which the ropes are drawn from point to point. */
  private ropeStations(): number[] {
    const { supports } = this.rope as CablewayRope;
    const at: number[] = [];
    for (let i = 1; i < supports.length; i++) {
      const [from, to] = [supports[i - 1] as CablewaySupport, supports[i] as CablewaySupport];
      const steps =
        from.station && to.station && i !== 2 ? 1 : Math.max(1, Math.ceil((to.d - from.d) / 7));
      for (let step = 0; step < steps; step++) at.push(from.d + ((to.d - from.d) * step) / steps);
    }
    at.push((supports[supports.length - 1] as CablewaySupport).d);
    return at;
  }

  /** Both ropes at the heights drawn now, as a thin tube with a line through it. */
  private drawRopes(): void {
    const { plan } = this.layout as Layout;
    const rope = this.current();
    const at = this.ropeStations();
    const tube: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const line: number[] = [];
    const sides = 5;
    for (const side of [1, -1]) {
      const half = (side * this.spec.gauge) / 2;
      const points = at.map((d) => {
        const { x, z, dx, dz } = planAt(plan, d);
        if (this.funicular) {
          // Between the rails, just over the sleepers.
          const [px, pz] = trackPoint(plan, this.spec.gauge, d, side > 0 ? 1 : -1);
          return { x: px, y: ropeAt(rope, d) - 0.05, z: pz, dx, dz };
        }
        return { x: x - dz * half, y: ropeAt(rope, d), z: z + dx * half, dx, dz };
      });
      const base = tube.length / 3;
      for (const [index, point] of points.entries()) {
        for (let i = 0; i < sides; i++) {
          const angle = (i / sides) * Math.PI * 2;
          const [c, s] = [Math.cos(angle), Math.sin(angle)];
          const n = [-point.dz * c, s, point.dx * c] as const;
          tube.push(
            point.x + n[0] * ROPE_RADIUS,
            point.y + s * ROPE_RADIUS,
            point.z + n[2] * ROPE_RADIUS,
          );
          normals.push(...n);
          if (index === 0) continue;
          const [a, b] = [base + index * sides + i, base + index * sides + ((i + 1) % sides)];
          indices.push(a, a - sides, b, b, a - sides, b - sides);
        }
        const next = points[index + 1];
        if (next !== undefined) line.push(point.x, point.y, point.z, next.x, next.y, next.z);
      }
    }
    const write = (geometry: THREE.BufferGeometry, name: string, values: number[]): void => {
      const attribute = geometry.getAttribute(name) as THREE.BufferAttribute | undefined;
      if (attribute !== undefined && attribute.array.length === values.length) {
        (attribute.array as Float32Array).set(values);
        attribute.needsUpdate = true;
      } else geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
    };
    const size = this.ropes.geometry.getAttribute('position')?.array.length;
    if (size !== undefined && size !== tube.length) {
      this.replace(this.ropes, new THREE.BufferGeometry());
      this.replace(this.hairs, new THREE.BufferGeometry());
    }
    write(this.ropes.geometry, 'position', tube);
    write(this.ropes.geometry, 'normal', normals);
    if (this.ropes.geometry.index === null) this.ropes.geometry.setIndex(indices);
    write(this.hairs.geometry, 'position', line);
    this.ropes.geometry.computeBoundingSphere();
    this.hairs.geometry.computeBoundingSphere();
  }

  /** The rope at the heights it is drawn at. */
  private current(): CablewayRope {
    return { ...(this.rope as CablewayRope), heights: this.drawn };
  }

  /** Move the ropes toward the heights they were hung at. */
  private ease(dt: number): void {
    const rope = this.rope;
    if (rope === undefined) return;
    let moved = false;
    for (let i = 0; i < rope.heights.length; i++) {
      const wanted = rope.heights[i] as number;
      const here = this.drawn[i] as number;
      if (here === wanted) continue;
      moved = true;
      const step = EASE_SPEED * dt;
      this.drawn[i] =
        this.pins === 0 || Math.abs(wanted - here) <= step
          ? wanted
          : here + Math.sign(wanted - here) * step;
    }
    if (moved) this.drawRopes();
  }

  /** A carrier's place now, about the first station, and its pitch (radians, nose up). */
  private carrier(index: number): CarrierPlace & { y: number; pitch: number } {
    const { plan } = this.layout as Layout;
    const s = placeAt(this.table, this.clock + (this.table.period * index) / this.count);
    const rope = this.current();
    const side = index === 0 ? 1 : -1;
    if (this.funicular) {
      const place = funicularPlace(plan, this.spec.gauge, s, side);
      // On its two bogies.
      const [back, front] = [ropeAt(rope, place.d - 2.2), ropeAt(rope, place.d + 2.2)];
      return { ...place, y: (back + front) / 2, pitch: Math.atan2(front - back, 4.4) };
    }
    const place = this.shuttle
      ? tramPlace(plan, this.spec.gauge, s, side)
      : loopPlace(plan, this.spec.gauge, s);
    return { ...place, y: ropeAt(rope, place.d), pitch: 0 };
  }

  private move(): void {
    if (this.rope === undefined) return;
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < this.count; i++) {
      const { x, y, z, dx, dz, pitch } = this.carrier(i);
      const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
      // Its +Z along (dx, dz) and up by the pitch, its X level.
      matrix.set(dz, -s * dx, c * dx, x, 0, c, s, y, -dx, -s * dz, c * dz, z, 0, 0, 0, 1);
      for (const mesh of this.carriers) mesh.setMatrixAt(i, matrix);
    }
    for (const mesh of this.carriers) mesh.instanceMatrix.needsUpdate = true;
  }

  mounts(): DioramaMount[] {
    if (!this.group.visible) return [];
    const mounts: DioramaMount[] = [];
    const { seats, entries, exits, reach } = this.spec;
    for (let i = 0; i < this.count; i++) {
      const entity = `carrier-${i}`;
      if (this.ridden?.entity !== entity) {
        const { x, z, d, way } = this.carrier(i);
        // Board one on its way out of the station, not one coming in to go round it first.
        const near = d < (this.layout as Layout).plan.length / 2;
        if (!this.shuttle && way === (near ? 'back' : 'out')) continue;
        const away = Math.hypot(
          x + this.origin[0] - this.viewer.x,
          z + this.origin[1] - this.viewer.z,
        );
        if (away > SEATS_WITHIN) continue;
      }
      mounts.push({
        entity,
        title: this.cableway.title,
        seats: seats.map((position, at) => ({
          id: `seat-${at}`,
          role: 'passenger',
          position: [...position] as [number, number, number],
          occupied: false,
        })) as unknown as DioramaMount['seats'],
        entries: entries.map((point) => [...point] as [number, number, number]),
        exits: exits.map((point) => [...point] as [number, number, number]),
        reach,
      });
    }
    return mounts;
  }

  pose(entity: string): DioramaPose | undefined {
    const index = numbered(entity);
    if (!(index < this.count) || this.rope === undefined) return undefined;
    const { x, y, z, dx, dz, pitch } = this.carrier(index);
    const turn = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-pitch, Math.atan2(dx, dz), 0, 'YXZ'),
    );
    return {
      position: [x + this.origin[0], y, z + this.origin[1]],
      rotation: [turn.x, turn.y, turn.z, turn.w],
    };
  }

  pin(): () => void {
    this.pins++;
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      this.pins--;
    };
  }

  /** The viewer rides this carrier (or none of this cableway's). */
  ride(entity: string | undefined): void {
    if (entity === this.ridden?.entity) return;
    const index = entity === undefined ? Number.NaN : numbered(entity);
    if (entity === undefined || !(index < this.count) || this.layout === undefined) {
      this.ridden = undefined;
      return;
    }
    const { d } = this.carrier(index);
    this.ridden = { entity, from: d < this.layout.plan.length / 2 ? 0 : 1, arrived: false };
  }

  /** Meters the ridden carrier has to go to the far station's level rope; negative within it. */
  private toFar(): number | undefined {
    if (this.ridden === undefined || this.layout === undefined) return undefined;
    const { d } = this.carrier(numbered(this.ridden.entity));
    const { length } = this.layout.plan;
    return (this.ridden.from === 0 ? length - d : d) - TERMINAL;
  }

  /** Let the rider off once their carrier has come into the far station (a tram: once it waits). */
  private watchRider(): void {
    const left = this.toFar();
    if (left === undefined || this.ridden === undefined || this.ridden.arrived) return;
    if (left > (this.shuttle ? -TERMINAL + 0.05 : -1)) return;
    this.ridden.arrived = true;
    this.host.onArrive?.();
  }

  /** Seconds to run the clock on so the ridden carrier is just short of the far station. */
  private skipSeconds(): number | undefined {
    const left = this.toFar();
    if (left === undefined || this.ridden === undefined || this.layout === undefined)
      return undefined;
    if (left <= SKIP_BEFORE + 5) return undefined;
    const { length } = this.layout.plan;
    const index = numbered(this.ridden.entity);
    const now = this.clock + (this.table.period * index) / this.count;
    const here = ((now % this.table.period) + this.table.period) % this.table.period;
    const before = TERMINAL + SKIP_BEFORE;
    // Out: at the far end. Back: on the second half of the round.
    const back = this.shuttle
      ? 2 * length
      : loopLength(length, this.spec.gauge) - (Math.PI * this.spec.gauge) / 2;
    const place = this.ridden.from === 0 ? length - before : back - before;
    const then = timeOf(this.table, place);
    return then > here ? then - here : then + this.table.period - here;
  }

  skip(): boolean {
    const seconds = this.skipSeconds();
    if (seconds === undefined) return false;
    const change = (): void => {
      // Again when it happens: the shade took a moment to fall.
      this.clock += this.skipSeconds() ?? 0;
    };
    if (this.host.veil?.(change) !== true) change();
    return true;
  }

  /** No frame to stand in (a re-anchor): out of the scene until there is one. */
  detach(): void {
    this.group.removeFromParent();
    this.root = undefined;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.group.removeFromParent();
    for (const mesh of [this.structure, this.pads, this.ropes, this.hairs]) mesh.geometry.dispose();
    this.models.body.dispose();
    this.models.glass?.dispose();
    for (const mesh of this.carriers) mesh.dispose();
    for (const material of this.materials) material.dispose();
  }

  private prepare(): void {
    const prepare = this.host.prepareObject;
    if (prepare === undefined) {
      this.prepared = true;
      return;
    }
    this.preparing = true;
    prepare(this.group, undefined, this.root)
      .catch((error: unknown) => {
        if (!this.disposed) this.host.onError?.(error);
      })
      .finally(() => {
        this.preparing = false;
        this.prepared = true;
      });
  }
}

/** Every cableway of a view, kept across re-anchors: see the module comment. */
export class EarthCablewayDirector implements EarthCableways {
  private readonly layers = new Map<string, CablewayLayer>();
  /** The recorded cableway each layer was made from (`present`). */
  private readonly shown = new Map<string, EarthCableway>();
  private turn = 0;
  private disposed = false;

  constructor(private readonly host: EarthCablewayHost = {}) {}

  set(cableway: EarthCableway): void {
    if (this.disposed) throw new Error('Earth cableways are disposed');
    checkEarthCableway(cableway);
    this.layers.get(cableway.id)?.dispose();
    this.layers.set(cableway.id, new CablewayLayer(structuredClone(cableway), this.host));
  }

  remove(id: string): boolean {
    this.shown.delete(id);
    this.layers.get(id)?.dispose();
    return this.layers.delete(id);
  }

  clear(): void {
    for (const id of [...this.layers.keys()]) this.remove(id);
  }

  get(id: string): EarthCableway | undefined {
    return this.layers.get(id)?.cableway;
  }

  list(): EarthCableway[] {
    return [...this.layers.values()].map((layer) => layer.cableway);
  }

  status(id: string): EarthCablewayStatus | undefined {
    return this.layers.get(id)?.status();
  }

  skip(): boolean {
    this.watchRiding();
    return [...this.layers.values()].some((layer) => layer.skip());
  }

  private watchRiding(): void {
    const seat = this.host.riding?.();
    for (const layer of this.layers.values())
      layer.ride(seat?.scene === layer.scene ? seat.mount : undefined);
  }

  get size(): number {
    return this.layers.size;
  }

  /** Stand and run the cableways in this frame of the view; undefined while it has none. */
  update(frame: EarthCablewayFrame | undefined, dt: number): void {
    const layers = [...this.layers.values()];
    if (frame === undefined) {
      for (const layer of layers) layer.detach();
      return;
    }
    this.watchRiding();
    let budget = SAMPLES_PER_FRAME;
    this.turn = layers.length > 0 ? (this.turn + 1) % layers.length : 0;
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[(i + this.turn) % layers.length] as CablewayLayer;
      budget -= layer.frame(frame, dt, Math.max(8, budget));
    }
  }

  /** The cableways standing now and their clocks, for a recording. */
  moments(): { cableway: EarthCableway; seconds: number }[] {
    return [...this.layers.values()]
      .filter((layer) => layer.standing)
      .map((layer) => ({ cableway: layer.cableway, seconds: layer.seconds }));
  }

  /**
   * A playback's update: the recorded cableways and no others, their carriers where the recorded
   * clocks put them. The ground is looked at whole, so a line hangs in the first frame that has it.
   */
  present(
    frame: EarthCablewayFrame,
    moments: readonly { cableway: EarthCableway; seconds: number }[],
    dt: number,
  ): void {
    for (const id of [...this.layers.keys()])
      if (!moments.some(({ cableway }) => cableway.id === id)) this.remove(id);
    for (const { cableway, seconds } of moments) {
      let layer = this.layers.get(cableway.id);
      if (layer === undefined || this.shown.get(cableway.id) !== cableway) {
        this.set(cableway);
        this.shown.set(cableway.id, cableway);
        layer = this.layers.get(cableway.id) as CablewayLayer;
      }
      layer.place(frame, seconds, dt);
    }
  }

  // What rides.ts asks of a scene, for the scenes that are cableways.

  /** Whether a ride's scene is one of these. */
  has(scene: string): boolean {
    return scene.startsWith(SCENE) && this.layers.has(scene.slice(SCENE.length));
  }

  scenes(): string[] {
    return [...this.layers.values()].map((layer) => layer.scene);
  }

  mounts(scene: string): readonly DioramaMount[] {
    return this.layers.get(scene.slice(SCENE.length))?.mounts() ?? [];
  }

  pose(scene: string, entity: string): DioramaPose | undefined {
    return this.layers.get(scene.slice(SCENE.length))?.pose(entity);
  }

  pin(scene: string): () => void {
    return this.layers.get(scene.slice(SCENE.length))?.pin() ?? (() => undefined);
  }

  dispose(): void {
    this.disposed = true;
    this.clear();
  }
}

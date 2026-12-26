/**
 * Courses (`view.courses`): gates, turn signs and landing targets a host lays over the live map,
 * and the moment the viewer goes through each. A slalom, a street circuit, air race pylons over a
 * harbor, a hoop in the sky and a landing circle are all lists of the same few things.
 *
 * What is here and what is not: a course says where its gates are and what they look like, the view
 * draws them and reports each one passed or gone by (`coursecrossing`, judged by
 * course-crossing.ts). Order, laps, penalties, medals and when to start are the host's, which says
 * how a gate should look now (`setState`). A course is no part of the map, so it comes and goes with
 * a run and rebuilds no tile. Only its barriers are solid: vehicles and walkers run into them as
 * into anything drawn, because their mesh is the one without `walkIgnore` (walk-collision.ts).
 *
 * Drawing: a gate on the ground or the water is a thing an event would put there (ski poles, a truss
 * gantry with a banner, feather flags, inflatable buoys), lit and shadowed as the map around it is.
 * One in the air is a sign, in flat color that reads from a kilometer off. A course is at most six
 * meshes under the stream root, whatever its number of gates: `cloth` (banners, flags, buoys and ski
 * poles, in each gate's color, lit), `neutral` (trusses, checks and sign panels, lit), `tint` (hoops,
 * pylons and arrows, in color, unlit), `flat` (targets, draped on the ground), `wall`
 * (barriers) and one translucent `beacon` over the next gate. Every vertex keeps its offset from an
 * anchor (the ground under its own post, the top of the higher post, the course's air), so standing
 * the gates again on ground that has streamed in finer only rewrites heights, a few gates a frame.
 * Colors are vertex colors: a change of state rewrites a gate's range and compiles nothing. Vertices
 * are kept about the course's own origin, since world X/Z run past what a float32 holds to the
 * centimeter.
 *
 * The clock (`time`) is simulated seconds: see course-crossing.ts and `EarthCourseFrame.time`.
 *
 * Related: course-crossing.ts (judging), earth-view.ts (the glue: `courses`, `courseViewer`),
 * override-preview.ts (the same root, re-anchor and prepare policy), strikes.ts (another watcher),
 * the courses guide (docs-src/guide/courses.md), test/courses.test.ts.
 *
 * Gotchas:
 * - Headings are compass radians (clockwise from north). World +X is east and +Z south, so the way
 *   along heading h is (sin h, -cos h) and its right is (cos h, sin h).
 * - A hoop's `elevation` or `altitude` is of its middle; every other gate's is of its base.
 * - A gate is judged once the ground at its middle has streamed, and drawn once all of it has.
 * - After moving the viewer by less than MAX_STEP (a walker's teleport to a checkpoint), call
 *   `cut`: the way between the two places would otherwise count as travelled.
 */
import * as THREE from 'three';
import { CourseWatch, type Crossing, type CrossingGate } from './course-crossing';

/** How a gate is drawn, and what counts as going through it. */
export type EarthCourseGateStyle =
  | 'poles'
  | 'arch'
  | 'flags'
  | 'buoys'
  | 'hoop'
  | 'pylons'
  | 'target'
  | 'none';

/** How a gate looks now: a host's rules, told to the view. */
export type EarthCourseGateState = 'ahead' | 'next' | 'passed' | 'missed' | 'hidden';

export interface EarthCourseGate {
  /** Unique in its course. */
  id: string;
  latitude: number;
  longitude: number;
  /** The way through it: a compass heading in radians (0 north, PI/2 east). A target ignores it. */
  heading: number;
  /** Meters between its posts; a hoop's or target's diameter. */
  width: number;
  /**
   * `poles` (default): two slim poles with flags, as a ski gate. `arch`: a banner across the way
   * between two truss towers, as over a street race. `flags`: a tall feather flag at either side, as
   * at a rally or a bicycle race. `buoys`: two inflatable marks afloat, as in a boat race, smaller at
   * a gate under 20 m wide, as for swimmers. `hoop`: a
   * ring in the air. `pylons`: two tall cones, as in an air race. `target`: rings on the ground to
   * land or stop on. `none`: nothing drawn, still judged.
   */
  style?: EarthCourseGateStyle;
  /** An arch's banner in black and white checks: a start or a finish (default false). */
  checkered?: boolean;
  /**
   * Meters above its base within which passing counts. It is also the underside of an arch's banner
   * and the height of pylons. Defaults: poles, flags, buoys and none 8, arch 5, pylons 25, target 3.
   */
  height?: number;
  /**
   * Meters above the ground, or the water's surface, at its middle (default 0: each post on its own
   * ground; a hoop then stands on the ground).
   */
  elevation?: number;
  /** Meters above sea level, in place of `elevation`. */
  altitude?: number;
  /** `#rrggbb`: its color while ahead or next (default orange). */
  color?: string;
}

/** A board beside the way that says where it goes. Drawn only, never judged. */
export interface EarthCourseSign {
  latitude: number;
  longitude: number;
  /** The way the viewer comes, radians: the board faces them. */
  heading: number;
  /** Which way its arrows point. */
  turn: 'left' | 'right' | 'ahead';
  /** Meters wide (default 2.4). */
  size?: number;
  /** `#rrggbb`: its arrows (default red). */
  color?: string;
}

/** A wall of road barriers along a line, blocks in two colors in turn. Solid; never judged. */
export interface EarthCourseBarrier {
  /** Two points or more, along the ground. */
  line: readonly { latitude: number; longitude: number }[];
  /** Meters tall (default 0.9). */
  height?: number;
  /** `#rrggbb`: every other block (default red; the rest are white). */
  color?: string;
}

export interface EarthCourse {
  /** Unique in the view; setting a course with an id in use replaces it. */
  id: string;
  gates: readonly EarthCourseGate[];
  signs?: readonly EarthCourseSign[];
  barriers?: readonly EarthCourseBarrier[];
  /** A faint column of light over the gate that is `next`, on the ground or water (default true). */
  beacon?: boolean;
}

/** A `coursecrossing` event: the viewer went through a gate, or past it. */
export interface EarthCourseCrossing extends Crossing {
  course: string;
  /** How the viewer was travelling. */
  mode: 'walk' | 'drive' | 'fly';
  /** What they drove or flew: an owned vehicle's id, or the entity's. */
  vehicle?: string;
}

/** The courses of a view (`view.courses`). */
export interface EarthCourses {
  /** Add a course, or replace the one with its id. Every gate starts `ahead`. Throws if invalid. */
  set(course: EarthCourse): void;
  remove(id: string): boolean;
  clear(): void;
  get(id: string): EarthCourse | undefined;
  list(): EarthCourse[];
  /** Every gate style this version draws, for a host that also runs on an older one. */
  readonly styles: readonly EarthCourseGateStyle[];
  /** Change how a gate looks. False when there is no such course or gate. */
  setState(course: string, gate: string, state: EarthCourseGateState): boolean;
  /**
   * The course clock: seconds of simulation the view has run since it was mounted. It stands while
   * the view is paused and runs slow where the simulation does, so times made on any machine
   * compare. `coursecrossing` times are on it.
   */
  readonly time: number;
  /** The viewer was just moved: the way from where they were is not travel. */
  cut(): void;
}

/** What the courses need of a frame of the view. */
export interface EarthCourseFrame {
  /** The stream root they hang under (world coordinates). */
  root: THREE.Object3D;
  toWorld(latitude: number, longitude: number): [number, number];
  /** The ground at world X/Z, or the water over it; undefined until it has streamed. */
  surfaceHeight(x: number, z: number): number | undefined;
}

/** The viewer as a course sees them: undefined while they are nowhere in particular. */
export interface EarthCourseViewer {
  x: number;
  y: number;
  z: number;
  mode: 'walk' | 'drive' | 'fly';
  vehicle?: string;
}

export interface EarthCourseHost {
  prepareObject?: (
    object: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  onError?: (error: unknown) => void;
}

export const EARTH_COURSE_LIMITS = {
  gates: 256,
  signs: 256,
  /** Barriers, and the blocks of about 3 m they come to together. */
  barriers: 256,
  blocks: 2000,
  width: 500,
  height: 2000,
} as const;

const DEFAULT_COLOR = '#ff6a13';
const SIGN_COLOR = '#d8232a';
const PASSED = '#35b36b';
const MISSED = '#8b9099';
const POLE = '#f4f4f0';
const PANEL = '#fbfbf7';
const CHECK = '#17181a';
const TRUSS = '#b9bfc4';
const BALLAST = '#4b5056';
/** How far a gate still ahead leans to gray, so the next one stands out. */
const AHEAD_MUTE = 0.3;
const DEFAULT_HEIGHT: Readonly<Record<EarthCourseGateStyle, number>> = {
  poles: 8,
  none: 8,
  flags: 8,
  buoys: 8,
  arch: 5,
  pylons: 25,
  target: 3,
  hoop: 0,
};
const STYLES = Object.freeze(Object.keys(DEFAULT_HEIGHT)) as readonly EarthCourseGateStyle[];
/** Meters: a ski pole's height, a target's drape spacing and lift, the beacon. */
const POLE_HEIGHT = 2.1;
const TARGET_STEP = 3;
const TARGET_LIFT = 0.14;
const BEACON_HEIGHT = 45;
const BEACON_RADIUS = 0.45;
/** Meters: an arch's ballast blocks (their side and height, over the terrain: a sidewalk is drawn up to
 * half a meter above it), a feather flag, a buoy over the water. */
const BALLAST_SIDE = 0.9;
const BALLAST_HEIGHT = 0.75;
const FLAG_HEIGHT = 4.2;
const FLAG_WIDTH = 0.95;
const BUOY_HEIGHT = 3.6;
const BUOY_RADIUS = 1.35;
/** A gate this wide or wider has buoys of that size; a narrower one, for swimmers and paddlers, has
 * smaller ones, down to the least share. */
const BUOY_FULL_WIDTH = 20;
const BUOY_LEAST = 0.4;
/** Meters: a barrier's blocks, their height, half their width at the foot and the top, how deep
 * they are sunk into a slope. */
const BLOCK_LENGTH = 3;
const BLOCK_HEIGHT = 0.9;
const BLOCK_FOOT = 0.3;
const BLOCK_TOP = 0.11;
const BLOCK_SINK = 0.4;
/** Blocks that follow the ground together: a barrier stands in lengths of these. */
const BLOCKS_PER_ITEM = 8;
/** Ground samples taken a frame, over every course, to follow ground that streams in finer. */
const SAMPLES_PER_FRAME = 96;
/** Meters the ground under a post may move before the gate stands on it again. */
const RESTAND = 0.03;
const RENDER_ORDER = 5;

type Part = 'cloth' | 'neutral' | 'tint' | 'flat' | 'wall';
const PARTS: readonly Part[] = ['cloth', 'neutral', 'tint', 'flat', 'wall'];
/** The parts in a gate's own color, which its state changes. */
const COLORED = ['cloth', 'tint', 'flat'] as const;

/** The buffers of one mesh, appended to while a course is laid out. */
class Buffers {
  readonly offsets: number[] = [];
  /** Which anchor of the course each vertex stands on. */
  readonly anchors: number[] = [];
  readonly normals: number[] = [];
  readonly colors: number[] = [];
  readonly indices: number[] = [];

  get count(): number {
    return this.anchors.length;
  }

  vertex(
    x: number,
    y: number,
    z: number,
    anchor: number,
    normal: readonly [number, number, number],
    color: THREE.Color,
  ): number {
    this.offsets.push(x, y, z);
    this.anchors.push(anchor);
    this.normals.push(...normal);
    this.colors.push(color.r, color.g, color.b);
    return this.anchors.length - 1;
  }
}

/** A place whose height the course follows: a point on the ground, or the highest of several. */
interface Anchor {
  /** World X/Z about the course's origin. */
  points: [number, number][];
  /** Added to the height found. */
  lift: number;
  /** Height above sea level that stands in place of the ground. */
  fixed?: number;
  height?: number;
}

/** A point of a sketch: meters right of its middle, up from its anchor and forward. */
type Corner = readonly [a: number, y: number, f: number];

/** A gate, sign or length of barrier as laid out: its anchors and its vertices in each mesh. */
interface Item {
  gate?: EarthCourseGate;
  anchors: number[];
  ranges: Partial<Record<Part, [start: number, end: number]>>;
  state: EarthCourseGateState;
  /** The anchor of its middle, which it is judged from. */
  base: number;
}

const color = (hex: string): THREE.Color => new THREE.Color(hex);

function checkNumber(value: number, what: string, min = -Infinity, max = Infinity): void {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`Earth course: ${what} must be a number from ${min} to ${max}, not ${value}`);
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Throws an `Error` that says what is wrong with a course. */
export function checkEarthCourse(course: EarthCourse): void {
  if (typeof course.id !== 'string' || course.id === '')
    throw new Error('Earth course: it needs an id');
  const signs = course.signs ?? [];
  if (course.gates.length > EARTH_COURSE_LIMITS.gates)
    throw new Error(`Earth course ${course.id}: more than ${EARTH_COURSE_LIMITS.gates} gates`);
  if (signs.length > EARTH_COURSE_LIMITS.signs)
    throw new Error(`Earth course ${course.id}: more than ${EARTH_COURSE_LIMITS.signs} signs`);
  const seen = new Set<string>();
  for (const gate of course.gates) {
    const what = `${course.id} gate ${gate.id}`;
    if (seen.has(gate.id)) throw new Error(`Earth course: ${what} is there twice`);
    seen.add(gate.id);
    checkNumber(gate.latitude, `${what} latitude`, -90, 90);
    checkNumber(gate.longitude, `${what} longitude`, -180, 180);
    checkNumber(gate.heading, `${what} heading`);
    checkNumber(gate.width, `${what} width`, 0.5, EARTH_COURSE_LIMITS.width);
    if (gate.height !== undefined)
      checkNumber(gate.height, `${what} height`, 0.5, EARTH_COURSE_LIMITS.height);
    if (gate.elevation !== undefined) checkNumber(gate.elevation, `${what} elevation`);
    if (gate.altitude !== undefined) checkNumber(gate.altitude, `${what} altitude`);
    if (gate.style !== undefined && !(gate.style in DEFAULT_HEIGHT))
      throw new Error(`Earth course: ${what} has no style "${gate.style}"`);
    if (gate.color !== undefined && !HEX.test(gate.color))
      throw new Error(`Earth course: ${what} color must be #rrggbb`);
  }
  for (const [index, sign] of signs.entries()) {
    const what = `${course.id} sign ${index}`;
    checkNumber(sign.latitude, `${what} latitude`, -90, 90);
    checkNumber(sign.longitude, `${what} longitude`, -180, 180);
    checkNumber(sign.heading, `${what} heading`);
    if (sign.size !== undefined) checkNumber(sign.size, `${what} size`, 0.5, 12);
    if (sign.color !== undefined && !HEX.test(sign.color))
      throw new Error(`Earth course: ${what} color must be #rrggbb`);
  }
  const barriers = course.barriers ?? [];
  if (barriers.length > EARTH_COURSE_LIMITS.barriers)
    throw new Error(
      `Earth course ${course.id}: more than ${EARTH_COURSE_LIMITS.barriers} barriers`,
    );
  let blocks = 0;
  for (const [index, barrier] of barriers.entries()) {
    const what = `${course.id} barrier ${index}`;
    if (barrier.line.length < 2) throw new Error(`Earth course: ${what} needs two points or more`);
    for (const [i, at] of barrier.line.entries()) {
      checkNumber(at.latitude, `${what} latitude`, -90, 90);
      checkNumber(at.longitude, `${what} longitude`, -180, 180);
      const from = barrier.line[i - 1];
      if (from !== undefined) blocks += Math.ceil(metersApart(from, at) / BLOCK_LENGTH);
    }
    if (barrier.height !== undefined) checkNumber(barrier.height, `${what} height`, 0.3, 6);
    if (barrier.color !== undefined && !HEX.test(barrier.color))
      throw new Error(`Earth course: ${what} color must be #rrggbb`);
  }
  if (blocks > EARTH_COURSE_LIMITS.blocks)
    throw new Error(
      `Earth course ${course.id}: more than ${EARTH_COURSE_LIMITS.blocks} blocks of barrier`,
    );
}

/** About how far apart two near places are, meters. */
function metersApart(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const degree = 111_320;
  return Math.hypot(
    (b.latitude - a.latitude) * degree,
    (b.longitude - a.longitude) * degree * Math.cos((a.latitude * Math.PI) / 180),
  );
}

/** One course: its meshes, and its gates as they are judged. */
class CourseLayer {
  readonly group = new THREE.Group();
  readonly watch = new CourseWatch();
  private items: Item[] = [];
  private anchors: Anchor[] = [];
  private readonly meshes: Record<Part, THREE.Mesh<THREE.BufferGeometry, THREE.Material>>;
  private readonly beacon: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private offsets: Partial<Record<Part, { offsets: number[]; anchors: number[] }>> = {};
  private root: THREE.Object3D | undefined;
  private origin: [number, number] = [0, 0];
  /** The next item whose ground is looked at again. */
  private cursor = 0;
  private prepared = false;
  private preparing = false;
  private judged: CrossingGate[] = [];
  private judgedStale = true;
  private disposed = false;
  /** States set before the course had a frame to be laid out in. */
  private readonly pending = new Map<string, EarthCourseGateState>();

  constructor(
    readonly course: EarthCourse,
    private readonly host: EarthCourseHost,
  ) {
    this.group.name = `course:${course.id}`;
    this.group.userData.walkIgnore = true;
    this.group.visible = false;
    const materials: Record<Part, THREE.Material> = {
      // One sided, so their shadows are cast by their backs and leave no stripes on their fronts.
      cloth: new THREE.MeshLambertMaterial({ vertexColors: true }),
      neutral: new THREE.MeshLambertMaterial({ vertexColors: true }),
      tint: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      flat: new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      wall: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 }),
    };
    const add = <M extends THREE.Material>(
      name: string,
      material: M,
      geometry = new THREE.BufferGeometry(),
    ): THREE.Mesh<THREE.BufferGeometry, M> => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = `course:${name}`;
      mesh.userData.walkIgnore = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      return mesh;
    };
    this.meshes = {
      cloth: add('cloth', materials.cloth),
      neutral: add('neutral', materials.neutral),
      tint: add('tint', materials.tint),
      flat: add('flat', materials.flat),
      wall: add('wall', materials.wall),
    };
    // Drawn is solid (walk-collision.ts), to wheels and feet alike.
    this.meshes.wall.userData.walkIgnore = false;
    for (const part of ['cloth', 'neutral', 'wall'] as const) {
      this.meshes[part].castShadow = true;
      this.meshes[part].receiveShadow = true;
    }
    this.meshes.flat.renderOrder = RENDER_ORDER;
    // A needle of light: wide at the gate, nothing at the top.
    const needle = new THREE.CylinderGeometry(0.04, BEACON_RADIUS, BEACON_HEIGHT, 8, 1, true);
    needle.translate(0, BEACON_HEIGHT / 2, 0);
    this.beacon = add(
      'beacon',
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      needle,
    );
    this.beacon.renderOrder = RENDER_ORDER + 1;
    this.beacon.visible = false;
    this.group.add(this.beacon);
  }

  setState(gate: string, state: EarthCourseGateState): boolean {
    const item = this.items.find((entry) => entry.gate?.id === gate);
    if (item === undefined) {
      // Not laid out yet: kept for when it is.
      if (!this.course.gates.some((entry) => entry.id === gate)) return false;
      this.pending.set(gate, state);
      return true;
    }
    if (item.state === state) return true;
    item.state = state;
    this.paint(item);
    // Hiding a gate collapses it onto its anchor.
    this.stand([item]);
    this.placeBeacon();
    return true;
  }

  /** Lay out, stand and prepare the course for this frame; returns the ground samples taken. */
  frame(frame: EarthCourseFrame, budget: number): number {
    if (this.disposed) return 0;
    if (this.root !== frame.root) {
      this.group.removeFromParent();
      this.root = frame.root;
      frame.root.add(this.group);
      this.layOut(frame);
      this.watch.cut();
    }
    let taken = 0;
    const changed: Item[] = [];
    for (let looked = 0; looked < this.items.length && taken < budget; looked++) {
      const item = this.items[this.cursor] as Item;
      this.cursor = (this.cursor + 1) % this.items.length;
      let moved = false;
      for (const index of item.anchors) {
        const anchor = this.anchors[index] as Anchor;
        if (anchor.fixed !== undefined) continue;
        let height: number | undefined;
        for (const [x, z] of anchor.points) {
          taken++;
          const found = frame.surfaceHeight(x + this.origin[0], z + this.origin[1]);
          if (found !== undefined) height = Math.max(height ?? -Infinity, found);
        }
        if (height === undefined) continue;
        height += anchor.lift;
        if (anchor.height === undefined || Math.abs(anchor.height - height) > RESTAND) {
          anchor.height = height;
          moved = true;
        }
      }
      if (moved) changed.push(item);
    }
    if (changed.length > 0) {
      this.stand(changed);
      this.placeBeacon();
      this.judgedStale = true;
    }
    if (!this.prepared && !this.preparing && this.items.length > 0) this.prepare();
    this.group.visible = this.prepared;
    return taken;
  }

  /** The gates to judge: those whose ground is known. */
  gates(): readonly CrossingGate[] {
    if (!this.judgedStale) return this.judged;
    this.judgedStale = false;
    this.judged = [];
    for (const item of this.items) {
      const gate = item.gate;
      if (gate === undefined) continue;
      const anchor = this.anchors[item.base] as Anchor;
      const [x, z] = anchor.points[0] as [number, number];
      const y = anchor.fixed ?? anchor.height;
      if (y === undefined) continue;
      const style = gate.style ?? 'poles';
      this.judged.push({
        id: gate.id,
        x: x + this.origin[0],
        z: z + this.origin[1],
        // A hoop is given by its middle and judged from its lowest point.
        y: style === 'hoop' ? y - gate.width / 2 : y,
        dx: Math.sin(gate.heading),
        dz: -Math.cos(gate.heading),
        half: gate.width / 2,
        height: gate.height ?? DEFAULT_HEIGHT[style],
        shape: style === 'hoop' || style === 'target' ? style : 'gate',
      });
    }
    return this.judged;
  }

  /** No frame to stand in (a re-anchor): out of the scene until there is one. */
  detach(): void {
    this.group.removeFromParent();
    this.root = undefined;
    this.watch.cut();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.group.removeFromParent();
    for (const mesh of [...PARTS.map((part) => this.meshes[part]), this.beacon]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }

  private prepare(): void {
    const prepare = this.host.prepareObject;
    if (prepare === undefined) {
      this.prepared = true;
      return;
    }
    this.preparing = true;
    // The hidden beacon's material with the rest, so the first gate to be next waits for no shader.
    prepare(this.group, undefined, this.root)
      .catch((error: unknown) => {
        if (!this.disposed) this.host.onError?.(error);
      })
      .finally(() => {
        this.preparing = false;
        this.prepared = true;
        if (!this.disposed) this.group.visible = true;
      });
  }

  /** Every gate and sign as vertices about its anchors, in this frame's world coordinates. */
  private layOut(frame: EarthCourseFrame): void {
    const states = new Map(this.pending);
    for (const item of this.items)
      if (item.gate !== undefined) states.set(item.gate.id, item.state);
    this.pending.clear();
    this.items = [];
    this.anchors = [];
    this.cursor = 0;
    this.judgedStale = true;
    const signs = this.course.signs ?? [];
    const barriers = this.course.barriers ?? [];
    const first = this.course.gates[0] ?? signs[0] ?? barriers[0]?.line[0];
    this.origin = first === undefined ? [0, 0] : frame.toWorld(first.latitude, first.longitude);
    this.group.position.set(this.origin[0], 0, this.origin[1]);
    const buffers: Record<Part, Buffers> = {
      cloth: new Buffers(),
      neutral: new Buffers(),
      tint: new Buffers(),
      flat: new Buffers(),
      wall: new Buffers(),
    };
    const lay = (
      at: { latitude: number; longitude: number; heading: number },
      gate: EarthCourseGate | undefined,
      draw: (sketch: Sketch) => number,
    ): void => {
      const [wx, wz] = frame.toWorld(at.latitude, at.longitude);
      const starts = PARTS.map((part) => buffers[part].count);
      const from = this.anchors.length;
      const base = draw(
        new Sketch(wx - this.origin[0], wz - this.origin[1], at.heading, buffers, this.anchors),
      );
      const item: Item = {
        ...(gate !== undefined ? { gate } : {}),
        anchors: Array.from({ length: this.anchors.length - from }, (_, i) => from + i),
        ranges: {},
        state: (gate !== undefined ? states.get(gate.id) : undefined) ?? 'ahead',
        base,
      };
      for (const [i, part] of PARTS.entries())
        if (buffers[part].count > (starts[i] as number))
          item.ranges[part] = [starts[i] as number, buffers[part].count];
      this.items.push(item);
    };
    for (const gate of this.course.gates) lay(gate, gate, (sketch) => drawGate(sketch, gate));
    for (const sign of signs) lay(sign, undefined, (sketch) => drawSign(sketch, sign));
    for (const barrier of barriers) {
      const line = barrier.line.map((at) => frame.toWorld(at.latitude, at.longitude));
      const joints = blockJoints(line);
      const start = { ...(barrier.line[0] as { latitude: number; longitude: number }), heading: 0 };
      const [ox, oz] = line[0] as [number, number];
      // Heading 0 is north, so a point's place in the sketch is meters east and north of the start.
      const local = joints.map(([x, z]): [number, number] => [x - ox, oz - z]);
      for (let from = 0; from < local.length - 1; from += BLOCKS_PER_ITEM)
        lay(start, undefined, (sketch) => drawBarrier(sketch, local, from, barrier));
    }

    this.offsets = {};
    for (const part of PARTS) {
      const built = buffers[part];
      const mesh = this.meshes[part];
      mesh.geometry.dispose();
      const geometry = new THREE.BufferGeometry();
      mesh.geometry = geometry;
      if (built.count === 0) {
        mesh.removeFromParent();
        continue;
      }
      this.group.add(mesh);
      this.offsets[part] = { offsets: built.offsets, anchors: built.anchors };
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(built.count * 3), 3),
      );
      geometry.setAttribute(
        'normal',
        new THREE.BufferAttribute(new Float32Array(built.normals), 3),
      );
      geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(built.colors), 3));
      geometry.setIndex(built.indices);
    }
    for (const item of this.items) this.paint(item);
    this.stand(this.items);
    this.placeBeacon();
  }

  /** Put items' vertices over their anchors as they are now. */
  private stand(items: readonly Item[]): void {
    for (const part of PARTS) {
      const source = this.offsets[part];
      const geometry = this.meshes[part].geometry;
      const position = geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
      if (source === undefined || position === undefined) continue;
      let wrote = false;
      for (const item of items) {
        const range = item.ranges[part];
        if (range === undefined) continue;
        wrote = true;
        // An item is drawn once every anchor is known: half a gate reads as a fault.
        const known = item.anchors.every((index) => {
          const anchor = this.anchors[index] as Anchor;
          return (anchor.fixed ?? anchor.height) !== undefined;
        });
        const shown = known && item.state !== 'hidden';
        // Not shown: every vertex on its middle, so triangles between anchors draw nothing either.
        const middle = this.anchors[item.base] as Anchor;
        const [mx, mz] = middle.points[0] as [number, number];
        const my = middle.fixed ?? middle.height ?? 0;
        for (let v = range[0]; v < range[1]; v++) {
          const anchor = this.anchors[source.anchors[v] as number] as Anchor;
          const height = anchor.fixed ?? anchor.height ?? 0;
          if (shown)
            position.setXYZ(
              v,
              source.offsets[v * 3] as number,
              height + (source.offsets[v * 3 + 1] as number),
              source.offsets[v * 3 + 2] as number,
            );
          else position.setXYZ(v, mx, my, mz);
        }
      }
      if (!wrote) continue;
      position.needsUpdate = true;
      geometry.computeBoundingSphere();
      geometry.computeBoundingBox();
    }
  }

  /** Color a gate by its state. Signs keep the colors they were laid out in. */
  private paint(item: Item): void {
    const gate = item.gate;
    if (gate === undefined) return;
    const own = color(gate.color ?? DEFAULT_COLOR);
    const shade =
      item.state === 'passed'
        ? color(PASSED)
        : item.state === 'missed'
          ? color(MISSED)
          : item.state === 'next'
            ? own
            : own.lerp(color(MISSED), AHEAD_MUTE);
    for (const part of COLORED) {
      const range = item.ranges[part];
      const colors = this.meshes[part].geometry.getAttribute('color') as
        | THREE.BufferAttribute
        | undefined;
      if (range === undefined || colors === undefined) continue;
      const end = part === 'flat' ? flatTinted(range) : range[1];
      for (let v = range[0]; v < end; v++) colors.setXYZ(v, shade.r, shade.g, shade.b);
      colors.needsUpdate = true;
    }
  }

  private placeBeacon(): void {
    const next = this.items.find((item) => item.state === 'next');
    const gate = next?.gate;
    const anchor = next !== undefined ? this.anchors[next.base] : undefined;
    // In the air the gate itself is the mark: a column from the ground would only cross the view.
    const grounded =
      gate !== undefined &&
      gate.style !== 'hoop' &&
      gate.style !== 'pylons' &&
      gate.altitude === undefined &&
      (gate.elevation ?? 0) === 0;
    const height = anchor?.height;
    this.beacon.visible =
      this.course.beacon !== false && grounded && anchor !== undefined && height !== undefined;
    if (!this.beacon.visible || anchor === undefined || height === undefined) return;
    const [x, z] = anchor.points[0] as [number, number];
    this.beacon.position.set(x, height, z);
    this.beacon.material.color.set(gate?.color ?? DEFAULT_COLOR);
  }
}

/**
 * Draws one gate or sign. Local coordinates are meters from its middle: `a` to the right of the way
 * through it, `y` above an anchor, `f` forward along the way.
 */
class Sketch {
  private readonly cos: number;
  private readonly sin: number;
  constructor(
    private readonly x: number,
    private readonly z: number,
    heading: number,
    readonly buffers: Record<Part, Buffers>,
    private readonly anchors: Anchor[],
  ) {
    this.cos = Math.cos(heading);
    this.sin = Math.sin(heading);
  }

  at(a: number, f: number): [number, number] {
    return [this.x + a * this.cos + f * this.sin, this.z + a * this.sin - f * this.cos];
  }

  /** An anchor on the ground under local points: the highest of them. Its first point is its own. */
  anchor(points: [a: number, f: number][], fixed?: number, lift = 0): number {
    this.anchors.push({
      points: points.map(([a, f]) => this.at(a, f)),
      lift,
      ...(fixed !== undefined ? { fixed } : {}),
    });
    return this.anchors.length - 1;
  }

  vertex(
    part: Part,
    a: number,
    y: number,
    f: number,
    anchor: number,
    normal: readonly [a: number, y: number, f: number],
    tone: THREE.Color,
  ): number {
    const [x, z] = this.at(a, f);
    return this.buffers[part].vertex(
      x,
      y,
      z,
      anchor,
      [
        normal[0] * this.cos + normal[2] * this.sin,
        normal[1],
        normal[0] * this.sin - normal[2] * this.cos,
      ],
      tone,
    );
  }

  /** A flat face. Its corners stand on one anchor, or each on its own. */
  quad(
    part: Part,
    corners: readonly Corner[],
    anchor: number | readonly number[],
    normal: readonly [number, number, number],
    tone: THREE.Color,
  ): void {
    // Wound to face its normal: a double-sided lit face seen from behind takes its light reversed.
    const [p, q, r] = corners as [Corner, Corner, Corner];
    const [ua, uy, uf] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const [va, vy, vf] = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    // (right, up, forward) is a left-handed frame, so the cross product points away from the front.
    const away =
      (uy * vf - uf * vy) * normal[0] +
      (uf * va - ua * vf) * normal[1] +
      (ua * vy - uy * va) * normal[2];
    const ids = corners.map(([a, y, f], i) =>
      this.vertex(
        part,
        a,
        y,
        f,
        typeof anchor === 'number' ? anchor : (anchor[i] as number),
        normal,
        tone,
      ),
    );
    if (away > 0) ids.reverse();
    for (let i = 1; i < ids.length - 1; i++)
      this.buffers[part].indices.push(ids[0] as number, ids[i] as number, ids[i + 1] as number);
  }

  /** Cloth across the way: a face each way, `thick` apart, so either is lit from its own side. */
  sheet(
    part: Part,
    corners: readonly Corner[],
    anchor: number,
    tone: THREE.Color,
    thick = 0.03,
  ): void {
    for (const side of [-1, 1])
      this.quad(
        part,
        corners.map(([a, y, f]): Corner => [a, y, f + (side * thick) / 2]),
        anchor,
        [0, 0, side],
        tone,
      );
  }

  /** A square bar between two points, each on its own anchor. */
  bar(
    part: Part,
    from: Corner,
    to: Corner,
    thick: number,
    [low, high]: readonly [from: number, to: number],
    tone: THREE.Color,
  ): void {
    const along = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
    const across = new THREE.Vector3(
      Math.abs(along.y) > 0.9 ? 1 : 0,
      Math.abs(along.y) > 0.9 ? 0 : 1,
      0,
    )
      .cross(along)
      .normalize();
    const over = across.clone().cross(along);
    const half = thick / 2;
    const corner = (end: Corner, n: THREE.Vector3, w: THREE.Vector3, way: number): Corner => [
      end[0] + (n.x + w.x * way) * half,
      end[1] + (n.y + w.y * way) * half,
      end[2] + (n.z + w.z * way) * half,
    ];
    for (const [n, w] of [
      [across, over],
      [across.clone().negate(), over],
      [over, across],
      [over.clone().negate(), across],
    ] as const)
      this.quad(
        part,
        [corner(from, n, w, -1), corner(from, n, w, 1), corner(to, n, w, 1), corner(to, n, w, -1)],
        [low, low, high, high],
        [n.x, n.y, n.z],
        tone,
      );
  }

  /** A round body: rings of `[y, radius]` from the bottom up, smooth between them. */
  lathe(
    part: Part,
    a: number,
    f: number,
    rings: readonly (readonly [y: number, r: number])[],
    anchor: number,
    tone: THREE.Color,
    sides = 16,
  ): void {
    // A ring's normal leans by the profile either side of it.
    const lean = rings.map((_, i): [out: number, up: number] => {
      const [y0, r0] = rings[Math.max(0, i - 1)] as readonly [number, number];
      const [y1, r1] = rings[Math.min(rings.length - 1, i + 1)] as readonly [number, number];
      const length = Math.hypot(y1 - y0, r1 - r0) || 1;
      return [(y1 - y0) / length, (r0 - r1) / length];
    });
    const ids = rings.map(([y, r], ring) =>
      Array.from({ length: sides + 1 }, (_, i) => {
        const angle = (i / sides) * Math.PI * 2;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const [out, up] = lean[ring] as [number, number];
        return this.vertex(part, a + c * r, y, f + s * r, anchor, [c * out, up, s * out], tone);
      }),
    );
    for (let ring = 0; ring < ids.length - 1; ring++)
      for (let i = 0; i < sides; i++) {
        const [low, high] = [ids[ring] as number[], ids[ring + 1] as number[]];
        const [p, q, r, s] = [low[i], low[i + 1], high[i + 1], high[i]] as [
          number,
          number,
          number,
          number,
        ];
        this.buffers[part].indices.push(p, q, r, p, r, s);
      }
  }

  /** An upright round post, from radius `r0` at `y0` to `r1` at `y1`. */
  post(
    part: Part,
    a: number,
    f: number,
    y0: number,
    y1: number,
    r0: number,
    r1: number,
    anchor: number,
    tone: THREE.Color,
    sides = 8,
  ): void {
    const ring = (y: number, r: number): number[] =>
      Array.from({ length: sides + 1 }, (_, i) => {
        const angle = (i / sides) * Math.PI * 2;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        return this.vertex(part, a + c * r, y, f + s * r, anchor, [c, 0, s], tone);
      });
    const low = ring(y0, r0);
    const high = ring(y1, r1);
    for (let i = 0; i < sides; i++) {
      const [p, q, r, s] = [low[i], low[i + 1], high[i + 1], high[i]] as number[];
      this.buffers[part].indices.push(
        p as number,
        q as number,
        r as number,
        p as number,
        r as number,
        s as number,
      );
    }
  }

  /** A box from corner to corner. */
  box(
    part: Part,
    [a0, y0, f0]: readonly [number, number, number],
    [a1, y1, f1]: readonly [number, number, number],
    anchor: number,
    tone: THREE.Color,
  ): void {
    const face = (
      corners: readonly (readonly [number, number, number])[],
      normal: readonly [number, number, number],
    ): void => this.quad(part, corners, anchor, normal, tone);
    face(
      [
        [a0, y0, f0],
        [a1, y0, f0],
        [a1, y1, f0],
        [a0, y1, f0],
      ],
      [0, 0, -1],
    );
    face(
      [
        [a0, y0, f1],
        [a1, y0, f1],
        [a1, y1, f1],
        [a0, y1, f1],
      ],
      [0, 0, 1],
    );
    face(
      [
        [a0, y0, f0],
        [a0, y0, f1],
        [a0, y1, f1],
        [a0, y1, f0],
      ],
      [-1, 0, 0],
    );
    face(
      [
        [a1, y0, f0],
        [a1, y0, f1],
        [a1, y1, f1],
        [a1, y1, f0],
      ],
      [1, 0, 0],
    );
    face(
      [
        [a0, y1, f0],
        [a1, y1, f0],
        [a1, y1, f1],
        [a0, y1, f1],
      ],
      [0, 1, 0],
    );
    face(
      [
        [a0, y0, f0],
        [a1, y0, f0],
        [a1, y0, f1],
        [a0, y0, f1],
      ],
      [0, -1, 0],
    );
  }
}

/** Vertices of a target's range that take the gate's color: the rest are its white rings. */
const flatTinted = ([start, end]: [number, number]): number => start + (end - start) / 2;

/** Draw a gate; returns the anchor of its middle. */
function drawGate(sketch: Sketch, gate: EarthCourseGate): number {
  const style = gate.style ?? 'poles';
  const half = gate.width / 2;
  const height = gate.height ?? DEFAULT_HEIGHT[style];
  const tint = color(gate.color ?? DEFAULT_COLOR);
  const pole = color(POLE);
  const elevation = gate.elevation ?? (style === 'hoop' ? half : 0);
  const aloft = gate.altitude !== undefined || elevation !== 0;
  // In the air every part hangs from the middle; on the ground each post stands on its own.
  const middle = sketch.anchor([[0, 0]], gate.altitude, elevation);
  const foot = (a: number): number => (aloft ? middle : sketch.anchor([[a, 0]]));
  switch (style) {
    case 'none':
      return middle;
    case 'poles': {
      for (const side of [-1, 1]) {
        const anchor = foot(side * half);
        const a = side * half;
        // Sunk a little: a slope under the pole must not show its end.
        sketch.post('cloth', a, 0, -0.3, POLE_HEIGHT, 0.045, 0.035, anchor, tint);
        // The flag hangs outward, off the way through.
        const out = a + side * 0.75;
        sketch.sheet(
          'cloth',
          [
            [a, POLE_HEIGHT - 0.6, 0],
            [out, POLE_HEIGHT - 0.55, 0],
            [out, POLE_HEIGHT - 0.1, 0],
            [a, POLE_HEIGHT - 0.05, 0],
          ],
          anchor,
          tint,
        );
      }
      return middle;
    }
    case 'arch':
      drawArch(sketch, gate, height, foot, aloft ? middle : undefined, tint);
      return middle;
    case 'flags': {
      for (const side of [-1, 1]) drawFeather(sketch, side, half, foot(side * half), tint);
      return middle;
    }
    case 'buoys': {
      const size = Math.min(1, Math.max(BUOY_LEAST, gate.width / BUOY_FULL_WIDTH));
      const [r, h] = [BUOY_RADIUS * size, BUOY_HEIGHT * size];
      for (const side of [-1, 1]) {
        const a = side * (half + r);
        const anchor = foot(a);
        // A white belt round the middle, and a rounded top.
        const belt = [h * 0.42, h * 0.62] as const;
        sketch.lathe(
          'cloth',
          a,
          0,
          [
            [-0.8, r * 0.9],
            [0, r],
            [belt[0], r],
          ],
          anchor,
          tint,
        );
        sketch.lathe(
          'neutral',
          a,
          0,
          [
            [belt[0], r],
            [belt[1], r],
          ],
          anchor,
          pole,
        );
        sketch.lathe(
          'cloth',
          a,
          0,
          [
            [belt[1], r],
            [h * 0.84, r * 0.97],
            [h * 0.93, r * 0.8],
            [h * 0.985, r * 0.45],
            [h, 0],
          ],
          anchor,
          tint,
        );
      }
      return middle;
    }
    case 'pylons': {
      for (const side of [-1, 1]) {
        const a = side * half;
        const anchor = foot(a);
        const wide = Math.max(0.9, height * 0.1);
        // Three bands, the middle one white, tapering to the top.
        const at = (t: number): number => wide * (1 - t * 0.8);
        sketch.post('tint', a, 0, -1, height * 0.4, at(0), at(0.4), anchor, tint, 12);
        sketch.post(
          'neutral',
          a,
          0,
          height * 0.4,
          height * 0.65,
          at(0.4),
          at(0.65),
          anchor,
          pole,
          12,
        );
        sketch.post('tint', a, 0, height * 0.65, height, at(0.65), at(1), anchor, tint, 12);
      }
      return middle;
    }
    case 'hoop': {
      const tube = Math.min(1.2, Math.max(0.12, gate.width * 0.025));
      const around = 40;
      const sides = 8;
      const rings: number[][] = [];
      for (let i = 0; i <= around; i++) {
        const u = (i / around) * Math.PI * 2;
        const [cu, su] = [Math.cos(u), Math.sin(u)];
        rings.push(
          Array.from({ length: sides + 1 }, (_, j) => {
            const v = (j / sides) * Math.PI * 2;
            const r = half + tube * Math.cos(v);
            return sketch.vertex(
              'tint',
              cu * r,
              su * r,
              Math.sin(v) * tube,
              middle,
              [cu * Math.cos(v), su * Math.cos(v), Math.sin(v)],
              tint,
            );
          }),
        );
      }
      for (let i = 0; i < around; i++)
        for (let j = 0; j < sides; j++) {
          const p = rings[i]?.[j] as number;
          const q = rings[i + 1]?.[j] as number;
          const r = rings[i + 1]?.[j + 1] as number;
          const s = rings[i]?.[j + 1] as number;
          sketch.buffers.tint.indices.push(p, q, r, p, r, s);
        }
      return middle;
    }
    case 'target': {
      // Four rings, tinted and white in turn, each its own vertices; the tinted ones first, so a
      // change of state colors the first half of the range (flatTinted).
      const sides = Math.max(16, Math.min(48, Math.ceil((Math.PI * gate.width) / TARGET_STEP)));
      const anchorOf = new Map<string, number>();
      const ground = (ring: number, side: number): number => {
        if (aloft || ring === 0) return middle;
        const key = `${ring}/${side % sides}`;
        let anchor = anchorOf.get(key);
        if (anchor === undefined) {
          const angle = ((side % sides) / sides) * Math.PI * 2;
          const r = (ring / 4) * half;
          anchor = sketch.anchor([[Math.cos(angle) * r, Math.sin(angle) * r]]);
          anchorOf.set(key, anchor);
        }
        return anchor;
      };
      const band = (ring: number, tone: THREE.Color): void => {
        const rim = (at: number): number[] =>
          Array.from({ length: sides + 1 }, (_, i) => {
            const angle = (i / sides) * Math.PI * 2;
            const r = (at / 4) * half;
            return sketch.vertex(
              'flat',
              Math.cos(angle) * r,
              TARGET_LIFT,
              Math.sin(angle) * r,
              ground(at, i),
              [0, 1, 0],
              tone,
            );
          });
        const inner = rim(ring);
        const outer = rim(ring + 1);
        for (let i = 0; i < sides; i++)
          sketch.buffers.flat.indices.push(
            inner[i] as number,
            outer[i] as number,
            outer[i + 1] as number,
            inner[i] as number,
            outer[i + 1] as number,
            inner[i + 1] as number,
          );
      };
      band(0, tint);
      band(2, tint);
      band(1, pole);
      band(3, pole);
      return middle;
    }
  }
}

/**
 * An arch: a banner between two square truss towers that stand on ballast blocks clear of the way.
 * `air` is the anchor of an arch hung in the air, whose towers have no ground of their own.
 */
function drawArch(
  sketch: Sketch,
  gate: EarthCourseGate,
  height: number,
  foot: (a: number) => number,
  air: number | undefined,
  tint: THREE.Color,
): void {
  const half = gate.width / 2;
  const middle = half + BALLAST_SIDE / 2;
  const white = color(PANEL);
  const [truss, ballast] = [color(TRUSS), color(BALLAST)];
  // The banner hangs level over the higher tower's ground.
  const top =
    air ??
    sketch.anchor([
      [0, 0],
      [-middle, 0],
      [middle, 0],
    ]);
  const banner = Math.min(1.5, Math.max(0.9, gate.width * 0.1));
  const crown = height + banner;
  const side = 0.42;
  const chord = 0.07;
  const reach = side / 2 - chord / 2;
  for (const way of [-1, 1]) {
    const a = way * middle;
    const ground = foot(a);
    const block = BALLAST_SIDE / 2;
    sketch.box(
      'neutral',
      [a - block, -0.6, -block],
      [a + block, BALLAST_HEIGHT, block],
      ground,
      ballast,
    );
    const corners = [
      [-reach, -reach],
      [reach, -reach],
      [reach, reach],
      [-reach, reach],
    ] as const;
    for (const [da, df] of corners)
      sketch.bar(
        'neutral',
        [a + da, BALLAST_HEIGHT, df],
        [a + da, crown + 0.12, df],
        chord,
        [ground, top],
        truss,
      );
    // Lacing zigzags up each face of the tower, as far as the banner on the lower ground.
    const bays = Math.max(2, Math.round((height - BALLAST_HEIGHT) / 0.75));
    const rise = (height - BALLAST_HEIGHT) / bays;
    for (const [i, from] of corners.entries()) {
      const to = corners[(i + 1) % corners.length] as readonly [number, number];
      for (let bay = 0; bay < bays; bay++) {
        const [p, q] = bay % 2 === 0 ? [from, to] : [to, from];
        const y = BALLAST_HEIGHT + bay * rise;
        sketch.bar(
          'neutral',
          [a + p[0], y, p[1]],
          [a + q[0], y + rise, q[1]],
          0.035,
          [ground, ground],
          truss,
        );
      }
    }
  }
  const deep = 0.12;
  const end = middle - reach;
  sketch.box('cloth', [-end, height, -deep], [end, crown, deep], top, tint);
  // Its frame: a rail along each edge, front and back.
  for (const y of [height, crown])
    for (const f of [-deep, deep])
      sketch.bar('neutral', [-end, y, f], [end, y, f], chord, [top, top], truss);
  const faces = [-deep - 0.012, deep + 0.012] as const;
  const field = (a0: number, y0: number, a1: number, y1: number, tone: THREE.Color): void => {
    for (const f of faces)
      sketch.quad(
        'neutral',
        [
          [a0, y0, f],
          [a1, y0, f],
          [a1, y1, f],
          [a0, y1, f],
        ],
        top,
        [0, 0, Math.sign(f)],
        tone,
      );
  };
  if (gate.checkered !== true) {
    // A white band along the banner, so it reads as a line to cross.
    field(-half, height + banner * 0.4, half, height + banner * 0.66, white);
    return;
  }
  const black = color(CHECK);
  const rows = 2;
  const [y0, y1] = [height + banner * 0.2, height + banner * 0.86];
  const check = (y1 - y0) / rows;
  const columns = Math.max(4, Math.round(gate.width / check));
  const wide = gate.width / columns;
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++)
      field(
        -half + column * wide,
        y0 + row * check,
        -half + (column + 1) * wide,
        y0 + (row + 1) * check,
        (row + column) % 2 === 0 ? black : white,
      );
}

/** A feather flag beside the way: a pole that bends over at its top, and a tall sail outward of it. */
function drawFeather(
  sketch: Sketch,
  side: number,
  half: number,
  anchor: number,
  tint: THREE.Color,
): void {
  const mast = color(TRUSS);
  const white = color(PANEL);
  // Meters outward of the pole's foot, at a share of its height: straight, then over in an arc.
  const bend = (t: number): number => FLAG_WIDTH * Math.max(0, (t - 0.55) / 0.45) ** 2.4;
  const at = (t: number): number => side * (half + bend(t));
  const outer = side * (half + FLAG_WIDTH);
  sketch.box(
    'neutral',
    [side * half - 0.32, -0.3, -0.32],
    [side * half + 0.32, 0.09, 0.32],
    anchor,
    color(BALLAST),
  );
  const rows = [0.17, 0.3, 0.42, 0.55, 0.66, 0.76, 0.85, 0.93, 1] as const;
  let below = 0;
  for (const t of rows) {
    sketch.bar(
      'neutral',
      [at(below), below * FLAG_HEIGHT, 0],
      [at(t), t * FLAG_HEIGHT, 0],
      0.055,
      [anchor, anchor],
      mast,
    );
    if (below > 0) {
      // A white band above the foot of the sail.
      const banded = below === rows[1];
      sketch.sheet(
        banded ? 'neutral' : 'cloth',
        [
          [at(below), below * FLAG_HEIGHT, 0],
          [outer, below * FLAG_HEIGHT, 0],
          [outer, t * FLAG_HEIGHT, 0],
          [at(t), t * FLAG_HEIGHT, 0],
        ],
        anchor,
        banded ? white : tint,
      );
    }
    below = t;
  }
}

/** Draw a turn sign: a panel on two legs with three chevrons; returns its anchor. */
function drawSign(sketch: Sketch, sign: EarthCourseSign): number {
  const wide = sign.size ?? 2.4;
  const tall = wide * 0.45;
  const low = 0.7;
  const anchor = sketch.anchor([[0, 0]]);
  const arrow = color(sign.color ?? SIGN_COLOR);
  const pole = color(POLE);
  for (const side of [-1, 1])
    sketch.post('neutral', side * wide * 0.36, 0.05, -0.4, low + 0.1, 0.04, 0.04, anchor, pole, 6);
  // The viewer comes along the heading, so the board's face looks back along it.
  sketch.box('neutral', [-wide / 2, low, 0], [wide / 2, low + tall, 0.06], anchor, color(PANEL));
  const chevrons = 3;
  const pitch = wide / chevrons;
  const mid = low + tall / 2;
  const face = -0.025;
  const reach = tall * 0.36;
  const stroke = pitch * 0.36;
  for (let i = 0; i < chevrons; i++) {
    const at = -wide / 2 + pitch * (i + 0.5);
    if (sign.turn === 'ahead') {
      // Pointing up: two strokes meeting at the top.
      const w = pitch * 0.34;
      for (const side of [-1, 1])
        sketch.quad(
          'tint',
          [
            [at, mid + reach, face],
            [at + side * w, mid - reach * 0.2, face],
            [at + side * w, mid - reach * 0.2 - stroke, face],
            [at, mid + reach - stroke, face],
          ],
          anchor,
          [0, 0, -1],
          arrow,
        );
      continue;
    }
    const way = sign.turn === 'right' ? 1 : -1;
    const tip = at + way * pitch * 0.32;
    const tail = at - way * pitch * 0.14;
    for (const side of [-1, 1])
      sketch.quad(
        'tint',
        [
          [tip, mid, face],
          [tail, mid + side * reach, face],
          [tail - way * stroke, mid + side * reach, face],
          [tip - way * stroke, mid, face],
        ],
        anchor,
        [0, 0, -1],
        arrow,
      );
  }
  return anchor;
}

/** Where a barrier's blocks meet, world X/Z: its corners, and points a block apart between them. */
function blockJoints(line: readonly (readonly [number, number])[]): [number, number][] {
  const joints: [number, number][] = [];
  for (const [i, to] of line.entries()) {
    const from = line[i - 1];
    if (from !== undefined) {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (length < 0.05) continue;
      const blocks = Math.ceil(length / BLOCK_LENGTH);
      for (let b = 1; b < blocks; b++)
        joints.push([
          from[0] + ((to[0] - from[0]) * b) / blocks,
          from[1] + ((to[1] - from[1]) * b) / blocks,
        ]);
    }
    joints.push([to[0], to[1]]);
  }
  return joints;
}

/**
 * Draw the blocks of a barrier from joint `from` on, up to BLOCKS_PER_ITEM; returns the anchor of
 * the first. `joints` are in the sketch's own meters, and each block stands on the ground at both
 * its ends, so a wall follows a hill without steps.
 */
function drawBarrier(
  sketch: Sketch,
  joints: readonly (readonly [a: number, f: number])[],
  from: number,
  barrier: EarthCourseBarrier,
): number {
  const height = barrier.height ?? BLOCK_HEIGHT;
  const tones = [color(barrier.color ?? SIGN_COLOR), color(PANEL)] as const;
  const to = Math.min(joints.length - 1, from + BLOCKS_PER_ITEM);
  const at = joints.slice(from, to + 1);
  const anchors = at.map(([a, f]) => sketch.anchor([[a, f]]));
  for (let i = 0; i < at.length - 1; i++) {
    const [a0, f0] = at[i] as readonly [number, number];
    const [a1, f1] = at[i + 1] as readonly [number, number];
    const length = Math.hypot(a1 - a0, f1 - f0) || 1;
    // Along the block, and across it to its right.
    const [ua, uf] = [(a1 - a0) / length, (f1 - f0) / length];
    const [ra, rf] = [uf, -ua];
    const near = anchors[i] as number;
    const far = anchors[i + 1] as number;
    const tone = tones[(from + i) % 2] as THREE.Color;
    const corner = (end: 0 | 1, across: number, y: number): Corner => [
      (end === 0 ? a0 : a1) + ra * across,
      y,
      (end === 0 ? f0 : f1) + rf * across,
    ];
    const slope = Math.atan2(BLOCK_FOOT - BLOCK_TOP, height);
    for (const side of [-1, 1]) {
      const foot = side * BLOCK_FOOT;
      const top = side * BLOCK_TOP;
      sketch.quad(
        'wall',
        [
          corner(0, foot, -BLOCK_SINK),
          corner(1, foot, -BLOCK_SINK),
          corner(1, foot, 0),
          corner(0, foot, 0),
        ],
        [near, far, far, near],
        [ra * side, 0, rf * side],
        tone,
      );
      sketch.quad(
        'wall',
        [corner(0, foot, 0), corner(1, foot, 0), corner(1, top, height), corner(0, top, height)],
        [near, far, far, near],
        [ra * side * Math.cos(slope), Math.sin(slope), rf * side * Math.cos(slope)],
        tone,
      );
    }
    sketch.quad(
      'wall',
      [
        corner(0, -BLOCK_TOP, height),
        corner(1, -BLOCK_TOP, height),
        corner(1, BLOCK_TOP, height),
        corner(0, BLOCK_TOP, height),
      ],
      [near, far, far, near],
      [0, 1, 0],
      tone,
    );
    for (const end of [0, 1] as const) {
      const way = end === 0 ? -1 : 1;
      sketch.quad(
        'wall',
        [
          corner(end, -BLOCK_FOOT, -BLOCK_SINK),
          corner(end, BLOCK_FOOT, -BLOCK_SINK),
          corner(end, BLOCK_TOP, height),
          corner(end, -BLOCK_TOP, height),
        ],
        end === 0 ? near : far,
        [ua * way, 0, uf * way],
        tone,
      );
    }
  }
  return anchors[0] as number;
}

/** Every course of a view, kept across re-anchors: see the module comment. */
export class EarthCourseDirector implements EarthCourses {
  private readonly layers = new Map<string, CourseLayer>();
  private seconds = 0;
  private following: string | undefined;
  /** The layer whose ground is looked at first this frame, so none starves. */
  private turn = 0;
  private disposed = false;
  readonly styles: readonly EarthCourseGateStyle[] = STYLES;

  constructor(private readonly host: EarthCourseHost = {}) {}

  set(course: EarthCourse): void {
    if (this.disposed) throw new Error('Earth courses are disposed');
    checkEarthCourse(course);
    this.layers.get(course.id)?.dispose();
    this.layers.set(course.id, new CourseLayer(structuredClone(course), this.host));
  }

  remove(id: string): boolean {
    this.layers.get(id)?.dispose();
    return this.layers.delete(id);
  }

  clear(): void {
    for (const id of [...this.layers.keys()]) this.remove(id);
  }

  get(id: string): EarthCourse | undefined {
    return this.layers.get(id)?.course;
  }

  list(): EarthCourse[] {
    return [...this.layers.values()].map((layer) => layer.course);
  }

  setState(course: string, gate: string, state: EarthCourseGateState): boolean {
    return this.layers.get(course)?.setState(gate, state) ?? false;
  }

  get time(): number {
    return this.seconds;
  }

  cut(): void {
    for (const layer of this.layers.values()) layer.watch.cut();
  }

  get size(): number {
    return this.layers.size;
  }

  /** Add the simulated seconds this frame ran: every frame, courses or none. */
  advance(seconds: number): void {
    if (Number.isFinite(seconds) && seconds > 0) this.seconds += seconds;
  }

  /** Stand the courses in this frame of the view; undefined while it has none (a re-anchor). */
  update(frame: EarthCourseFrame | undefined): void {
    const layers = [...this.layers.values()];
    if (frame === undefined) {
      for (const layer of layers) layer.detach();
      return;
    }
    let budget = SAMPLES_PER_FRAME;
    this.turn = layers.length > 0 ? (this.turn + 1) % layers.length : 0;
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[(i + this.turn) % layers.length] as CourseLayer;
      // A course set this frame is laid out now whatever is left of the budget.
      budget -= layer.frame(frame, Math.max(1, budget));
    }
  }

  /** The gates the viewer went through or past since the last call, in order. */
  watch(viewer: EarthCourseViewer | undefined): EarthCourseCrossing[] {
    const following = viewer === undefined ? undefined : `${viewer.mode}|${viewer.vehicle ?? ''}`;
    if (following !== this.following) {
      this.following = following;
      this.cut();
    }
    if (viewer === undefined) return [];
    const found: EarthCourseCrossing[] = [];
    for (const layer of this.layers.values())
      for (const crossing of layer.watch.update(viewer, this.seconds, layer.gates()))
        found.push({
          ...crossing,
          course: layer.course.id,
          mode: viewer.mode,
          ...(viewer.vehicle !== undefined ? { vehicle: viewer.vehicle } : {}),
        });
    return found.sort((a, b) => a.time - b.time);
  }

  dispose(): void {
    this.disposed = true;
    this.clear();
  }
}

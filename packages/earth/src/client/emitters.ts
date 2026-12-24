/**
 * Smoke, fire and water that a host puts in the view (`view.emitters`): a column of smoke over a
 * fire, a display aircraft's smoke trail, water let go from a tanker, a splash. molen knows what each
 * looks like and how it moves; when one starts and stops, and what it means, is the host's.
 *
 * Every emitter shares one pool of particles, soft discs turned to the camera and written by the
 * CPU into two meshes: `lit` (smoke and water, blended, sorted back to front, lit by the sun and
 * sky, so a plume is dark at night) and `glow` (flame, added to what is behind it). Both use a
 * standard material, so WebGL and WebGPU draw them alike.
 *
 * The pool's size comes from the quality level (`earthEmitterBudget`). Emitters that would together
 * need more than it holds are all thinned by the same share: a trail's puffs then stand farther
 * apart, and no emitter is starved by another.
 *
 * Particles live in the streamed frame, as courses do. A re-anchor starts them again: a standing
 * column is run forward unseen until it is full (`warm`), a trail is lost.
 *
 * They are drawn only: nothing collides with them, no shadow falls from them, and a recorded clip
 * does not hold them. Water ends at the ground or water below where it left the craft.
 */
import * as THREE from 'three';

export type EarthEmitterKind = 'smoke' | 'fire' | 'water';

/** A place an emitter stands at. */
export interface EarthEmitterPlace {
  latitude: number;
  longitude: number;
  /** Meters above the ground or water there (default 0). */
  height?: number;
}

export interface EarthEmitter {
  /** Unique in the view; setting an emitter with an id in use changes that one, its particles kept. */
  id: string;
  kind: EarthEmitterKind;
  /**
   * A place, or `viewer`: the car, boat or aircraft the viewer is in. Smoke then trails from its
   * tail, and water falls from under it. Nothing comes out while the viewer is in none.
   */
  from: 'viewer' | EarthEmitterPlace;
  /**
   * Meters across at the source, about: the bed of a fire, the mouth of a smoke pipe (default 6 for
   * a place, 1.2 for smoke and 2.5 for water from the viewer).
   */
  size?: number;
  /** How much comes out, 0 to 1 (default 1). 0 stops it and lets what is in the air fade. */
  strength?: number;
  /** `#rrggbb` of smoke or water. Fire keeps its own colors. */
  color?: string;
  /** Seconds it lets out for before it is removed, such as 0.4 for a splash (default: until removed). */
  seconds?: number;
}

/** Smoke, fire and water in the view (`view.emitters`). */
export interface EarthEmitters {
  /** Add an emitter, or change the one with its id. Throws if it is invalid. */
  set(emitter: EarthEmitter): void;
  /** Stop an emitter; what it let out stays until it fades. False when there is none of that id. */
  remove(id: string): boolean;
  /** Stop them all and take everything they let out away at once. */
  clear(): void;
  list(): EarthEmitter[];
  /** Particles in the air now. */
  readonly particles: number;
}

/** The most emitters at once, and the sizes one may have, meters. */
export const EARTH_EMITTER_LIMITS = { emitters: 64, size: [0.2, 60] } as const;

/** Particles at once, by quality level. */
const BUDGET = [240, 480, 900, 1600, 2600, 3600] as const;

/** Particles a view may have in the air at a quality level; a low-memory view has the least. */
export function earthEmitterBudget(level: number, lowMemory = false): number {
  const index = lowMemory ? 0 : Math.max(0, Math.min(BUDGET.length - 1, Math.floor(level)));
  return BUDGET[index] as number;
}

/** How one kind of particle looks and moves. Lengths are in sizes of its emitter. */
interface Look {
  glow: boolean;
  /** Seconds it lasts, least and most. */
  life: readonly [number, number];
  /** Its radius when let out and at the end. */
  radius: readonly [number, number];
  /** How far from the middle of the source it may start. */
  scatter: number;
  /** Upward speed it leaves with, m/s, and the most added sideways at random. */
  rise: number;
  spread: number;
  /** How soon its own speed gives way to the air's, per second. */
  drag: number;
  /** Rises (positive) or falls through the air, m/s²; drag sets the speed it settles at. */
  lift: number;
  /** Its opacity at the thickest, and the share of its life it takes to get there. */
  alpha: number;
  fadeIn: number;
  /** Its color when let out and at the end. */
  colors: readonly [string, string];
  /** Let out at a place: how many a second. From the viewer: meters between two, in sizes. */
  perSecond: number;
  spacing: number;
}

const PLUME: Look = {
  glow: false,
  life: [16, 26],
  radius: [0.55, 3.4],
  scatter: 0.35,
  rise: 4.2,
  spread: 0.7,
  drag: 0.25,
  lift: 0.55,
  alpha: 0.5,
  fadeIn: 0.06,
  colors: ['#4a4641', '#a09c96'],
  perSecond: 3.2,
  spacing: 1,
};
const TRAIL: Look = {
  glow: false,
  life: [15, 21],
  radius: [0.45, 4.2],
  scatter: 0.12,
  rise: 0,
  spread: 0.5,
  drag: 1.5,
  lift: 0,
  alpha: 0.62,
  fadeIn: 0.004,
  colors: ['#f6f6f4', '#f6f6f4'],
  perSecond: 20,
  spacing: 1.9,
};
const FLAME: Look = {
  glow: true,
  life: [0.55, 1.15],
  radius: [0.42, 0.1],
  scatter: 0.45,
  rise: 5,
  spread: 0.8,
  drag: 0.6,
  lift: 5,
  alpha: 0.85,
  fadeIn: 0.15,
  colors: ['#ffb347', '#d8330a'],
  perSecond: 22,
  spacing: 1,
};
const DROP: Look = {
  glow: false,
  life: [5, 8],
  radius: [0.5, 2.6],
  scatter: 0.3,
  rise: -1,
  spread: 1.6,
  drag: 0.55,
  lift: -9.8,
  alpha: 0.5,
  fadeIn: 0.02,
  colors: ['#dfeaf0', '#eef3f5'],
  perSecond: 60,
  spacing: 0.7,
};
const SPLASH: Look = {
  ...DROP,
  life: [0.9, 1.6],
  radius: [0.2, 0.75],
  rise: 7,
  spread: 3.2,
  perSecond: 70,
};

function lookOf(kind: EarthEmitterKind, viewer: boolean): Look {
  if (kind === 'fire') return FLAME;
  if (kind === 'water') return viewer ? DROP : SPLASH;
  return viewer ? TRAIL : PLUME;
}

/** The size an emitter has when it gives none. */
function sizeOf({ kind, from, size }: EarthEmitter): number {
  if (size !== undefined) return size;
  if (from !== 'viewer') return 6;
  return kind === 'water' ? 2.5 : 1.2;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Throws an `Error` that says what is wrong with an emitter. */
export function checkEarthEmitter(emitter: EarthEmitter): void {
  const { id, kind, from, size, strength, color, seconds } = emitter;
  if (typeof id !== 'string' || id === '') throw new Error('Earth emitter: it needs an id');
  const fail = (what: string): never => {
    throw new Error(`Earth emitter ${id}: ${what}`);
  };
  const number = (value: number, what: string, min: number, max: number): void => {
    if (!Number.isFinite(value) || value < min || value > max)
      fail(`${what} must be a number from ${min} to ${max}, not ${value}`);
  };
  if (kind !== 'smoke' && kind !== 'fire' && kind !== 'water') fail(`there is no kind "${kind}"`);
  if (from !== 'viewer') {
    if (typeof from !== 'object' || from === null) fail('from must be "viewer" or a place');
    number(from.latitude, 'latitude', -90, 90);
    number(from.longitude, 'longitude', -180, 180);
    if (from.height !== undefined) number(from.height, 'height', -100, 10_000);
  }
  if (size !== undefined)
    number(size, 'size', EARTH_EMITTER_LIMITS.size[0], EARTH_EMITTER_LIMITS.size[1]);
  if (strength !== undefined) number(strength, 'strength', 0, 1);
  if (color !== undefined && !HEX.test(color)) fail('color must be #rrggbb');
  if (seconds !== undefined) number(seconds, 'seconds', 0.01, 86_400);
}

/** Meters above sea level and world X/Z, or a direction in the same axes. */
type Vector = readonly [x: number, y: number, z: number];

/** What the viewer is in this frame, as emitters follow it. */
export interface EarthEmitterCraft {
  id: string;
  /** Where smoke leaves it (the tail) and where water does (under the middle). */
  tail: Vector;
  belly: Vector;
  velocity: Vector;
}

/** A frame of the view, as emitters need it. */
export interface EarthEmitterFrame {
  /** The streamed root: a new one is a new frame, whose coordinates are not the old one's. */
  root: THREE.Object3D;
  toWorld(latitude: number, longitude: number): [x: number, z: number];
  /** The ground or water's height at a world point, or undefined until it has streamed. */
  surfaceHeight(x: number, z: number): number | undefined;
  /** The air's velocity, m/s. */
  wind: Vector;
  craft?: EarthEmitterCraft | undefined;
  /** The camera's place in the root's coordinates, and the way it faces. */
  camera: { position: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3 };
  /** Particles there may be (`earthEmitterBudget`). */
  budget: number;
}

/** Numbers kept of each particle, by offset. */
const X = 0;
const Y = 1;
const Z = 2;
const VX = 3;
const VY = 4;
const VZ = 5;
const AGE = 6;
const LIFE = 7;
const R0 = 8;
const R1 = 9;
const ALPHA = 10;
const TURN = 11;
const SPIN = 12;
const FLOOR = 13;
const FIELDS = 14;

/** Height (m) below which no floor ends a particle. */
const NO_FLOOR = -1e9;
/** A craft that moved farther than this in one frame was put there: no trail joins the two. */
const JUMP = 150;
/** Seconds a step may cover: a slow frame is taken in several. */
const STEP = 0.1;
const TEXTURE = 64;

interface Live {
  emitter: EarthEmitter;
  look: Look;
  size: number;
  colors: [THREE.Color, THREE.Color];
  /** Seconds it has let out for. */
  spent: number;
  /** Part of the next particle due, or meters since the last of a trail. */
  due: number;
  last?: { craft: string; at: Vector };
  /** Where a standing one is, once its ground is known. */
  place?: { x: number; y: number; z: number };
  /** Frames until its ground is asked for again. */
  wait: number;
  warmed: boolean;
}

/** A small repeatable source of numbers from 0 to 1. */
function noise(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4_294_967_296;
  };
}

/**
 * The particles themselves: let out, moved and dropped, with no idea of what draws them. A full
 * pool gives up its oldest, so a long trail loses its far end.
 */
export class EmitterParticles {
  readonly data: Float32Array;
  /** Which look each has, as the director's index of it. */
  readonly source: Uint16Array;
  count = 0;

  constructor(readonly limit: number) {
    this.data = new Float32Array(limit * FIELDS);
    this.source = new Uint16Array(limit);
  }

  add(source: number, fields: readonly number[]): void {
    if (this.limit === 0) return;
    if (this.count === this.limit) this.drop(this.oldest());
    this.data.set(fields, this.count * FIELDS);
    this.source[this.count] = source;
    this.count += 1;
  }

  /** The one nearest its end. */
  private oldest(): number {
    let found = 0;
    let left = Infinity;
    for (let i = 0; i < this.count; i++) {
      const at = i * FIELDS;
      const remains = (this.data[at + LIFE] as number) - (this.data[at + AGE] as number);
      if (remains < left) {
        left = remains;
        found = i;
      }
    }
    return found;
  }

  private drop(index: number): void {
    this.count -= 1;
    if (index === this.count) return;
    this.data.copyWithin(index * FIELDS, this.count * FIELDS, (this.count + 1) * FIELDS);
    this.source[index] = this.source[this.count] as number;
  }

  /** Move them all on by `seconds` through air moving at `wind`. */
  step(seconds: number, wind: Vector, looks: readonly Look[]): void {
    const { data } = this;
    for (let i = this.count - 1; i >= 0; i--) {
      const at = i * FIELDS;
      const age = (data[at + AGE] as number) + seconds;
      const y = data[at + Y] as number;
      if (age >= (data[at + LIFE] as number) || y < (data[at + FLOOR] as number)) {
        this.drop(i);
        continue;
      }
      const look = looks[this.source[i] as number] as Look;
      // Toward the air's own speed, plus what it settles at rising or falling through it.
      const keep = Math.exp(-look.drag * seconds);
      const settled = look.lift / look.drag;
      data[at + VX] = wind[0] + ((data[at + VX] as number) - wind[0]) * keep;
      data[at + VY] = wind[1] + settled + ((data[at + VY] as number) - wind[1] - settled) * keep;
      data[at + VZ] = wind[2] + ((data[at + VZ] as number) - wind[2]) * keep;
      data[at + X] = (data[at + X] as number) + (data[at + VX] as number) * seconds;
      data[at + Y] = y + (data[at + VY] as number) * seconds;
      data[at + Z] = (data[at + Z] as number) + (data[at + VZ] as number) * seconds;
      data[at + TURN] = (data[at + TURN] as number) + (data[at + SPIN] as number) * seconds;
      data[at + AGE] = age;
    }
  }

  clear(): void {
    this.count = 0;
  }
}

/** A soft disc with a ragged edge, white with the shape in alpha. */
function puffTexture(): THREE.DataTexture {
  const pixels = new Uint8Array(TEXTURE * TEXTURE * 4);
  const random = noise(77);
  // Lobes round the edge, so turned puffs do not read as circles.
  const lobes = Array.from({ length: 7 }, () => ({
    x: (random() - 0.5) * 0.9,
    y: (random() - 0.5) * 0.9,
    r: 0.42 + random() * 0.2,
  }));
  for (let j = 0; j < TEXTURE; j++)
    for (let i = 0; i < TEXTURE; i++) {
      const x = ((i + 0.5) / TEXTURE) * 2 - 1;
      const y = ((j + 0.5) / TEXTURE) * 2 - 1;
      let clear = 1;
      for (const lobe of lobes) {
        const d = Math.hypot(x - lobe.x, y - lobe.y) / lobe.r;
        clear *= 1 - 0.55 * Math.max(0, 1 - d * d);
      }
      const edge = Math.max(0, 1 - Math.hypot(x, y));
      const alpha = (1 - clear) * Math.min(1, edge * 2.6);
      pixels.set(
        [255, 255, 255, Math.round(255 * Math.min(1, alpha * 1.25))],
        (j * TEXTURE + i) * 4,
      );
    }
  const texture = new THREE.DataTexture(pixels, TEXTURE, TEXTURE);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** One of the two meshes, with room for every particle there may be. */
class Sheet {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly positions: THREE.BufferAttribute;
  private readonly normals: THREE.BufferAttribute;
  private readonly colors: THREE.BufferAttribute;
  private written = 0;

  constructor(name: string, material: THREE.Material, limit: number) {
    const geometry = new THREE.BufferGeometry();
    const attribute = (size: number): THREE.BufferAttribute =>
      new THREE.BufferAttribute(new Float32Array(limit * 4 * size), size).setUsage(
        THREE.DynamicDrawUsage,
      );
    this.positions = attribute(3);
    this.normals = attribute(3);
    this.colors = attribute(4);
    const uv = new Float32Array(limit * 8);
    const indices = new Uint32Array(limit * 6);
    for (let i = 0; i < limit; i++) {
      uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
      const n = i * 4;
      indices.set([n, n + 1, n + 2, n, n + 2, n + 3], i * 6);
    }
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('normal', this.normals);
    geometry.setAttribute('color', this.colors);
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.setDrawRange(0, 0);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = name;
    // Its vertices move every frame: bounds would be stale.
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
    this.mesh.userData.walkIgnore = true;
    this.mesh.userData.shadowCaster = false;
    this.mesh.raycast = () => {};
  }

  begin(): void {
    this.written = 0;
  }

  /** A disc of radius `r` at a place, turned to the camera. */
  disc(
    x: number,
    y: number,
    z: number,
    r: number,
    turn: number,
    { right, up }: EarthEmitterFrame['camera'],
    tint: THREE.Color,
    alpha: number,
  ): void {
    const cos = Math.cos(turn) * r * Math.SQRT2;
    const sin = Math.sin(turn) * r * Math.SQRT2;
    for (let corner = 0; corner < 4; corner++) {
      // The corners of a square, a quarter turn apart.
      const a = corner === 0 ? -cos : corner === 1 ? sin : corner === 2 ? cos : -sin;
      const b = corner === 0 ? -sin : corner === 1 ? -cos : corner === 2 ? sin : cos;
      const at = this.written * 4 + corner;
      const ox = right.x * a + up.x * b;
      const oy = right.y * a + up.y * b;
      const oz = right.z * a + up.z * b;
      this.positions.setXYZ(at, x + ox, y + oy, z + oz);
      // Round toward its corners and lit from above: a plume has a bright side and a dull one.
      const nx = ox / r;
      const ny = oy / r + 1.6;
      const nz = oz / r;
      const length = Math.hypot(nx, ny, nz) || 1;
      this.normals.setXYZ(at, nx / length, ny / length, nz / length);
      this.colors.setXYZW(at, tint.r, tint.g, tint.b, alpha);
    }
    this.written += 1;
  }

  end(): void {
    const { geometry } = this.mesh;
    geometry.setDrawRange(0, this.written * 6);
    this.mesh.visible = this.written > 0;
    if (this.written === 0) return;
    for (const attribute of [this.positions, this.normals, this.colors]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, this.written * 4 * attribute.itemSize);
      attribute.needsUpdate = true;
    }
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
  }
}

export interface EarthEmitterHost {
  /** Compile what is new before it is drawn. */
  prepareObject?(
    object: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ): Promise<unknown>;
  onError?(error: unknown): void;
}

/** Every emitter of a view, kept across re-anchors: see the module comment. */
export class EarthEmitterDirector implements EarthEmitters {
  private readonly live = new Map<string, Live>();
  /** The looks and colors particles in the air have, by their `source`. */
  private readonly looks: Look[] = [];
  private readonly tints: [THREE.Color, THREE.Color][] = [];
  private readonly sources = new Map<string, number>();
  private pool = new EmitterParticles(0);
  private sheets:
    | { lit: Sheet; glow: Sheet; texture: THREE.Texture; materials: THREE.Material[] }
    | undefined;
  private root: THREE.Object3D | undefined;
  private readonly random = noise(20_261_223);
  private readonly tint = new THREE.Color();
  private keys = new Float32Array(0);
  private order = new Uint32Array(0);
  private ready = false;
  private disposed = false;

  constructor(private readonly host: EarthEmitterHost = {}) {}

  set(emitter: EarthEmitter): void {
    if (this.disposed) throw new Error('Earth emitters are disposed');
    checkEarthEmitter(emitter);
    const before = this.live.get(emitter.id);
    if (before === undefined && this.live.size >= EARTH_EMITTER_LIMITS.emitters)
      throw new Error(
        `Earth emitter ${emitter.id}: more than ${EARTH_EMITTER_LIMITS.emitters} emitters`,
      );
    const look = lookOf(emitter.kind, emitter.from === 'viewer');
    const own = emitter.kind !== 'fire' ? emitter.color : undefined;
    const colors: [THREE.Color, THREE.Color] = [
      new THREE.Color(own ?? look.colors[0]),
      new THREE.Color(own ?? look.colors[1]),
    ];
    const moved = JSON.stringify(before?.emitter.from) !== JSON.stringify(emitter.from);
    const same = before !== undefined && !moved && before.look === look;
    this.live.set(emitter.id, {
      emitter: structuredClone(emitter),
      look,
      size: sizeOf(emitter),
      colors,
      spent: 0,
      due: same ? before.due : 0,
      ...(same && before.last ? { last: before.last } : {}),
      ...(same && before.place ? { place: before.place } : {}),
      wait: 0,
      // One changed is already burning; one put out by its strength starts again from nothing.
      warmed: same,
    });
  }

  remove(id: string): boolean {
    return this.live.delete(id);
  }

  clear(): void {
    this.live.clear();
    this.pool.clear();
    this.draw(undefined);
  }

  list(): EarthEmitter[] {
    return [...this.live.values()].map(({ emitter }) => structuredClone(emitter));
  }

  get particles(): number {
    return this.pool.count;
  }

  /** Whether there is anything to do this frame. */
  get idle(): boolean {
    return this.live.size === 0 && this.pool.count === 0;
  }

  /** Let out, move and draw for this frame of `seconds`; undefined while the view has no scene. */
  update(frame: EarthEmitterFrame | undefined, seconds: number): void {
    if (this.disposed) return;
    if (frame === undefined) {
      this.detach();
      return;
    }
    if (this.root !== frame.root) {
      // Another frame's coordinates: standing ones begin again there, full from the first look.
      this.detach();
      this.root = frame.root;
    }
    if (this.idle) {
      if (this.sheets?.lit.mesh.visible || this.sheets?.glow.mesh.visible) this.draw(undefined);
      return;
    }
    if (this.pool.limit !== frame.budget) this.resize(frame.budget);
    const share = this.share(frame);
    for (const live of [...this.live.values()]) this.settle(live, frame, share);
    let left = Math.max(0, Math.min(1, seconds));
    // What the craft flew this frame, for its trail; after that each step only moves what is out.
    for (const live of [...this.live.values()]) {
      if (live.emitter.from === 'viewer') this.trail(live, frame, share, left);
    }
    while (left > 0) {
      const step = Math.min(STEP, left);
      left -= step;
      this.pool.step(step, frame.wind, this.looks);
      for (const live of this.live.values())
        if (live.emitter.from !== 'viewer') this.pour(live, frame, share, step);
    }
    for (const [id, live] of this.live) {
      live.spent += Math.max(0, seconds);
      if (live.emitter.seconds !== undefined && live.spent >= live.emitter.seconds)
        this.live.delete(id);
    }
    this.draw(frame);
  }

  /** The share of what every emitter would let out that fits the budget. */
  private share(frame: EarthEmitterFrame): number {
    let wanted = 0;
    for (const { emitter, look, size } of this.live.values()) {
      const strength = emitter.strength ?? 1;
      const life = (look.life[0] + look.life[1]) / 2;
      if (emitter.from !== 'viewer') wanted += look.perSecond * strength * life;
      else if (frame.craft !== undefined)
        wanted += (Math.hypot(...frame.craft.velocity) / (look.spacing * size)) * strength * life;
    }
    return wanted > frame.budget ? frame.budget / wanted : 1;
  }

  /** Find a standing emitter's ground, and fill the air over it the first time. */
  private settle(live: Live, frame: EarthEmitterFrame, share: number): void {
    const { from } = live.emitter;
    if (from === 'viewer') return;
    if (live.place === undefined || live.wait <= 0) {
      const [x, z] = frame.toWorld(from.latitude, from.longitude);
      const ground = frame.surfaceHeight(x, z);
      // Finer ground comes in now and then; asked about once a second.
      live.wait = ground === undefined ? 10 : 60;
      if (ground !== undefined) live.place = { x, y: ground + (from.height ?? 0), z };
    } else live.wait -= 1;
    if (live.place === undefined || live.warmed) return;
    live.warmed = true;
    // A splash or a burst is seen from its start; a fire was burning before the reader looked.
    if (live.emitter.seconds === undefined && live.look !== FLAME) this.warm(live, frame, share);
  }

  /** Put out what a column has let out by now, each at the age and place it has got to. */
  private warm(live: Live, frame: EarthEmitterFrame, share: number): void {
    const { look, emitter } = live;
    const count = Math.floor(look.perSecond * (emitter.strength ?? 1) * share * look.life[1]);
    const alone = new EmitterParticles(count + 1);
    const every = look.life[1] / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      this.letOut(
        live,
        live.place as { x: number; y: number; z: number },
        [0, 0, 0],
        NO_FLOOR,
        alone,
      );
      alone.step(every, frame.wind, this.looks);
    }
    for (let i = 0; i < alone.count; i++)
      this.pool.add(
        alone.source[i] as number,
        Array.from(alone.data.subarray(i * FIELDS, (i + 1) * FIELDS)),
      );
  }

  /** What a standing emitter lets out in `seconds`. */
  private pour(live: Live, _frame: EarthEmitterFrame, share: number, seconds: number): void {
    if (live.place === undefined) return;
    live.due += live.look.perSecond * (live.emitter.strength ?? 1) * share * seconds;
    while (live.due >= 1) {
      live.due -= 1;
      this.letOut(live, live.place, [0, 0, 0], NO_FLOOR, this.pool);
    }
  }

  /** What the craft leaves along the way it came this frame, evenly spaced whatever the frame rate. */
  private trail(live: Live, frame: EarthEmitterFrame, share: number, seconds: number): void {
    const { craft } = frame;
    const { emitter, look, size } = live;
    const strength = emitter.strength ?? 1;
    if (craft === undefined || strength === 0) {
      live.last = undefined;
      live.due = 0;
      return;
    }
    const at = emitter.kind === 'water' ? craft.belly : craft.tail;
    const last = live.last;
    live.last = { craft: craft.id, at };
    if (last === undefined || last.craft !== craft.id) return;
    const way = Math.hypot(at[0] - last.at[0], at[1] - last.at[1], at[2] - last.at[2]);
    if (way > JUMP) return;
    const place = (t: number): { x: number; y: number; z: number } => ({
      x: last.at[0] + (at[0] - last.at[0]) * t,
      y: last.at[1] + (at[1] - last.at[1]) * t,
      z: last.at[2] + (at[2] - last.at[2]) * t,
    });
    // Water falls at a steady rate, however slowly the craft goes; smoke is laid by the meter.
    const falls = emitter.kind === 'water';
    const every = falls
      ? 1 / (look.perSecond * strength * share)
      : (look.spacing * size) / (strength * share);
    const run = falls ? seconds : way;
    const floor = falls ? (frame.surfaceHeight(at[0], at[2]) ?? NO_FLOOR) : NO_FLOOR;
    const carried: Vector = falls ? craft.velocity : [0, 0, 0];
    let next = every - live.due;
    while (next <= run && run > 0) {
      this.letOut(live, place(next / run), carried, floor, this.pool);
      next += every;
    }
    live.due = run - (next - every);
  }

  private letOut(
    live: Live,
    at: { x: number; y: number; z: number },
    velocity: Vector,
    floor: number,
    pool: EmitterParticles,
  ): void {
    const { look, size } = live;
    const random = (): number => this.random();
    const way = random() * 2 * Math.PI;
    const off = Math.sqrt(random()) * look.scatter * size;
    const out = random() * look.spread;
    const vary = 0.8 + 0.4 * random();
    const life = look.life[0] + (look.life[1] - look.life[0]) * random();
    // A big fire's smoke goes up faster than a small one's.
    const rise = look.rise * (look === PLUME || look === FLAME ? Math.sqrt(size / 6) : 1);
    pool.add(this.source(live), [
      at.x + Math.cos(way) * off,
      at.y + (random() - 0.5) * look.scatter * size * 0.5,
      at.z + Math.sin(way) * off,
      velocity[0] + Math.cos(way) * out,
      velocity[1] + rise * vary,
      velocity[2] + Math.sin(way) * out,
      0,
      life,
      look.radius[0] * size * vary,
      look.radius[1] * size * vary,
      look.alpha,
      random() * 2 * Math.PI,
      (random() - 0.5) * 0.5,
      floor,
    ]);
  }

  /** The number particles of this emitter's look and color go by; it outlives the emitter. */
  private source(live: Live): number {
    const key = `${live.look === PLUME ? 'plume' : live.look === TRAIL ? 'trail' : live.look === FLAME ? 'flame' : live.look === DROP ? 'drop' : 'splash'}|${live.colors[0].getHex()}|${live.colors[1].getHex()}`;
    const known = this.sources.get(key);
    if (known !== undefined) return known;
    this.looks.push(live.look);
    this.tints.push(live.colors);
    this.sources.set(key, this.looks.length - 1);
    return this.looks.length - 1;
  }

  /** Another quality level: as many of the particles as fit go on. */
  private resize(limit: number): void {
    const before = this.pool;
    this.pool = new EmitterParticles(limit);
    for (let i = Math.max(0, before.count - limit); i < before.count; i++)
      this.pool.add(
        before.source[i] as number,
        Array.from(before.data.subarray(i * FIELDS, (i + 1) * FIELDS)),
      );
    this.dropSheets();
    this.keys = new Float32Array(limit);
    this.order = new Uint32Array(limit);
  }

  private build(root: THREE.Object3D): NonNullable<EarthEmitterDirector['sheets']> {
    const texture = puffTexture();
    const lit = new THREE.MeshLambertMaterial({
      name: 'earth-emitter-lit',
      map: texture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glow = new THREE.MeshBasicMaterial({
      name: 'earth-emitter-glow',
      map: texture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const sheets = {
      lit: new Sheet('earth:emitters-lit', lit, this.pool.limit),
      glow: new Sheet('earth:emitters-glow', glow, this.pool.limit),
      texture,
      materials: [lit, glow],
    };
    this.sheets = sheets;
    root.add(sheets.lit.mesh, sheets.glow.mesh);
    this.ready = this.host.prepareObject === undefined;
    const prepare = async (): Promise<void> => {
      for (const sheet of [sheets.lit, sheets.glow])
        await this.host.prepareObject?.(sheet.mesh, undefined, root);
    };
    prepare()
      .catch((error: unknown) => this.host.onError?.(error))
      .finally(() => {
        if (this.sheets === sheets) this.ready = true;
      });
    return sheets;
  }

  /** Write the particles for the camera; undefined takes them off the screen. */
  private draw(frame: EarthEmitterFrame | undefined): void {
    if (frame === undefined || this.pool.count === 0) {
      for (const sheet of this.sheets ? [this.sheets.lit, this.sheets.glow] : []) {
        sheet.begin();
        sheet.end();
      }
      return;
    }
    const { lit, glow } = this.sheets ?? this.build(frame.root);
    lit.begin();
    glow.begin();
    if (this.ready) {
      const { data, source, count } = this.pool;
      const { position, right, up } = frame.camera;
      // The way the camera looks: farthest first, so nearer smoke covers what is behind it.
      const fx = up.y * right.z - up.z * right.y;
      const fy = up.z * right.x - up.x * right.z;
      const fz = up.x * right.y - up.y * right.x;
      const keys = this.keys;
      const order = this.order.subarray(0, count);
      for (let i = 0; i < count; i++) {
        const at = i * FIELDS;
        order[i] = i;
        keys[i] =
          ((data[at + X] as number) - position.x) * fx +
          ((data[at + Y] as number) - position.y) * fy +
          ((data[at + Z] as number) - position.z) * fz;
      }
      order.sort((a, b) => (keys[b] as number) - (keys[a] as number));
      for (const i of order) {
        const at = i * FIELDS;
        const look = this.looks[source[i] as number] as Look;
        const [from, to] = this.tints[source[i] as number] as [THREE.Color, THREE.Color];
        const t = (data[at + AGE] as number) / (data[at + LIFE] as number);
        const r0 = data[at + R0] as number;
        // It spreads fast at first, then slowly, as smoke does.
        const radius = r0 + ((data[at + R1] as number) - r0) * Math.sqrt(t);
        const x = data[at + X] as number;
        const y = data[at + Y] as number;
        const z = data[at + Z] as number;
        // One the camera is inside of would cover the screen: it clears as it comes close.
        const away = Math.hypot(x - position.x, y - position.y, z - position.z);
        const near = Math.max(0, Math.min(1, away / (radius * 1.5) - 0.4));
        const alpha =
          (data[at + ALPHA] as number) * Math.min(1, t / look.fadeIn) * (1 - t) ** 1.2 * near;
        if (alpha < 0.004) continue;
        (look.glow ? glow : lit).disc(
          x,
          y,
          z,
          radius,
          data[at + TURN] as number,
          frame.camera,
          this.tint.copy(from).lerp(to, t),
          alpha,
        );
      }
    }
    lit.end();
    glow.end();
  }

  /** Leave the scene; what is standing comes back with the next one. */
  private detach(): void {
    this.dropSheets();
    this.pool.clear();
    this.root = undefined;
    for (const live of this.live.values()) {
      live.last = undefined;
      live.place = undefined;
      live.wait = 0;
      live.warmed = false;
    }
  }

  private dropSheets(): void {
    const { sheets } = this;
    if (sheets === undefined) return;
    this.sheets = undefined;
    this.ready = false;
    sheets.lit.dispose();
    sheets.glow.dispose();
    for (const material of sheets.materials) material.dispose();
    sheets.texture.dispose();
  }

  dispose(): void {
    this.disposed = true;
    this.live.clear();
    this.detach();
  }
}

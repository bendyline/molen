/**
 * What tires leave behind: black rubber where they spin, lock or slide on pavement, tracks and
 * scars in soft ground, tire smoke, and the dust a car raises off a dry dirt road. It follows
 * `vehicleState.wheelSlide`, how fast each tire slides, so a hard launch in a fast car paints two
 * stripes and a small one's tires do not.
 *
 * Marks are ribbons laid on the ground a stretch at a time, into a ring of meshes: the oldest
 * stretch fades out and is laid again, so a long drive costs no more than a short one. Rubber and
 * tracks have a ring each: an hour across the fields does not wear the marks off the road. Smoke
 * and dust are soft discs turned to the camera, all in one mesh. Everything is written by the CPU
 * and drawn with standard materials, so WebGL and WebGPU draw it alike, and nothing is built until
 * the first tire leaves something.
 *
 * World positions may be millions of meters from the origin: each mesh keeps an origin of its own
 * near what it draws. Call `clear` when the world is re-anchored.
 */
import * as THREE from 'three';

/** One tire on the ground this frame. */
export interface TireEffectsWheel {
  /** Where it meets the ground, world meters. */
  x: number;
  y: number;
  z: number;
  /** Tire width in meters. */
  width: number;
  /** How fast it slides over the ground, m/s (`vehicleState.wheelSlide`). */
  slide: number;
  /** Load on it as a share of what it carries standing; 0 in the air. */
  load: number;
  /**
   * What it is on, by the names of `VEHICLE_SURFACES` in `@bendyline/molen-kernel/vehicles`;
   * absent or unknown is pavement.
   */
  surface?: string;
}

/** A car whose tires are followed. */
export interface TireEffectsSubject {
  /** Its id: marks carry on from the last frame's by it. */
  id: string;
  /** Which way it points, radians (0 faces +Z, turning toward +X). */
  yaw: number;
  /** The road's slope under it, radians: nose down and right side up positive. */
  pitch: number;
  roll: number;
  /** Its velocity over the ground, m/s along world X and Z. */
  velocity: readonly [number, number];
  /** Its wheels, always in the same order. */
  wheels: readonly TireEffectsWheel[];
}

/** The air and weather the smoke and dust are in. */
export interface TireEffectsAir {
  /** 0–1: how wet the ground is. Wet roads take little rubber and raise neither smoke nor dust. */
  wet?: number;
  /** Air velocity, m/s. */
  wind?: readonly number[];
}

export interface TireEffectsOptions {
  /** Stretches of mark kept on the ground, for rubber and for tracks each; default 3072. 0: none. */
  marks?: number;
  /** Puffs of smoke and dust in the air at once; default 280. 0: none. */
  puffs?: number;
}

/** How one kind of ground takes a tire. */
interface GroundLook {
  /** A mark is rubber on the road, not a groove in the ground. */
  rubber: boolean;
  /** Opacity of the track a rolling tire leaves, and of the mark a sliding one does. */
  track: number;
  scar: number;
  /** The mark's color (linear RGB). */
  mark: readonly [number, number, number];
  /** What flies up: its color, how much of it the car's speed alone raises, and a slide. */
  puff: string;
  dust: number;
  spray: number;
  /** Wet ground keeps this much of its dust down. */
  dry: boolean;
}

const EARTH = [0.045, 0.03, 0.018] as const;
const PAVED: GroundLook = {
  rubber: true,
  track: 0,
  scar: 0.86,
  mark: [0.008, 0.008, 0.009],
  puff: '#e4e5e8',
  dust: 0,
  spray: 1,
  dry: true,
};
const ground = (
  track: number,
  scar: number,
  puff: string,
  dust: number,
  spray: number,
  mark: readonly [number, number, number] = EARTH,
  dry = true,
): GroundLook => ({ rubber: false, track, scar, mark, puff, dust, spray, dry });
const LOOKS: Readonly<Record<string, GroundLook>> = {
  gravel: ground(0.14, 0.42, '#c3b8a2', 0.8, 1, [0.06, 0.05, 0.038]),
  dirt: ground(0.2, 0.5, '#b0906a', 1, 1),
  lawn: ground(0.14, 0.62, '#7d6a4a', 0, 0.35),
  grass: ground(0.2, 0.58, '#7d6a4a', 0.08, 0.4),
  field: ground(0.34, 0.6, '#a98f69', 0.7, 0.9),
  scrub: ground(0.2, 0.5, '#b39c78', 0.6, 0.8),
  leaves: ground(0.16, 0.5, '#75603f', 0.1, 0.4),
  sand: ground(0.3, 0.5, '#dcc9a2', 0.7, 1, [0.12, 0.09, 0.055]),
  mud: ground(0.5, 0.66, '#5b4731', 0, 0.5, [0.03, 0.02, 0.012], false),
  snow: ground(0.34, 0.5, '#f3f6fb', 0.6, 0.9, [0.2, 0.23, 0.29], false),
};

function lookOf(surface: string | undefined): GroundLook {
  return surface !== undefined && Object.hasOwn(LOOKS, surface)
    ? (LOOKS[surface] as GroundLook)
    : PAVED;
}

/** Meshes each kind of mark is spread over: how much of it fades out at once. */
const SHEETS = 6;
/** Seconds the oldest marks take to fade before they are laid again. */
const SHEET_FADE = 4;
/** Longest straight stretch laid as one, and the shortest kept, meters. */
const STRETCH = 0.7;
const STRETCH_LEAST = 0.2;
/** Half the length of a tire's contact patch, meters. */
const PATCH = 0.11;
/** Over the ground, meters. */
const LIFT = 0.018;
/** Marks fainter than this are not laid. */
const FAINTEST = 0.025;
/** Meters from a sheet's origin past which a new one is begun, for the vertices' precision. */
const SHEET_REACH = 600;
/** Two contact points farther apart than this in a frame are not one mark (it was moved). */
const JUMP = 6;
/** Slide, m/s, below which a tire leaves no rubber, and past which it begins to smoke. */
const RUBS = 0.3;
const SMOKES = 2.2;

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

/** How dark a mark a tire leaves: 0–1 of the ground's own. */
export function tireMarkStrength(slide: number, speed: number): number {
  if (!(slide > RUBS)) return 0;
  // Rubber goes down by the meter of road: a wheel spinning at a crawl lays it thick.
  return 1 - Math.exp((-4.5 * (slide - RUBS)) / Math.max(speed, 1.2));
}

interface Trail {
  /** The sheet and stretch being drawn out, and that sheet's round when it was begun. */
  sheet: Sheet;
  round: number;
  index: number;
  look: GroundLook;
  /** Where the stretch began, and its two edges there. */
  from: [number, number, number];
  edges: [number, number, number, number, number, number];
  strength: number;
  /** Meters laid before it, for the tread's repeat. */
  along: number;
  /** The way it was last laid. */
  way: [number, number];
  seen: number;
}

/** One mesh of marks: `size` stretches of four vertices around an origin of its own. */
class Sheet {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  readonly origin: THREE.Vector3 = new THREE.Vector3();
  used = 0;
  round = 0;
  fading = 0;
  private readonly positions: THREE.BufferAttribute;
  private readonly colors: THREE.BufferAttribute;
  private readonly uvs: THREE.BufferAttribute;
  private readonly bounds = new THREE.Sphere();
  private first = Number.POSITIVE_INFINITY;
  private last = -1;

  constructor(
    name: string,
    readonly size: number,
    map: THREE.Texture,
    normals: THREE.BufferAttribute,
    index: THREE.BufferAttribute,
  ) {
    const geometry = new THREE.BufferGeometry();
    const attribute = (width: number): THREE.BufferAttribute =>
      new THREE.BufferAttribute(new Float32Array(size * 4 * width), width).setUsage(
        THREE.DynamicDrawUsage,
      );
    this.positions = attribute(3);
    this.colors = attribute(4);
    this.uvs = attribute(2);
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('normal', normals);
    geometry.setAttribute('color', this.colors);
    geometry.setAttribute('uv', this.uvs);
    geometry.setIndex(index);
    geometry.setDrawRange(0, 0);
    geometry.boundingSphere = this.bounds;
    this.mesh = quiet(
      new THREE.Mesh(
        geometry,
        new THREE.MeshLambertMaterial({
          name: 'tire-marks',
          map,
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -6,
        }),
      ),
      name,
      2,
    );
  }

  /** Begin again around a new origin. */
  begin(x: number, y: number, z: number): void {
    this.used = 0;
    this.round++;
    this.fading = 0;
    this.mesh.material.opacity = 1;
    this.origin.set(x, y, z);
    this.mesh.position.copy(this.origin);
    this.mesh.updateMatrix();
    this.bounds.center.set(0, 0, 0);
    this.bounds.radius = 0;
    this.mesh.geometry.setDrawRange(0, 0);
    this.mesh.visible = false;
  }

  vertex(
    at: number,
    x: number,
    y: number,
    z: number,
    look: GroundLook,
    alpha: number,
    u: number,
    v: number,
  ): void {
    const dx = x - this.origin.x;
    const dy = y - this.origin.y;
    const dz = z - this.origin.z;
    this.positions.setXYZ(at, dx, dy, dz);
    this.colors.setXYZW(at, look.mark[0], look.mark[1], look.mark[2], alpha);
    this.uvs.setXY(at, u, v);
    this.bounds.radius = Math.max(this.bounds.radius, Math.hypot(dx, dy, dz));
    this.first = Math.min(this.first, at);
    this.last = Math.max(this.last, at);
  }

  /** Send what changed this frame. */
  flush(): void {
    if (this.last < this.first) return;
    for (const attribute of [this.positions, this.colors, this.uvs]) {
      // Out of view nothing is sent and what is owed piles up: then send it all.
      if (attribute.updateRanges.length > 64) {
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, attribute.array.length);
      }
      attribute.addUpdateRange(
        this.first * attribute.itemSize,
        (this.last - this.first + 1) * attribute.itemSize,
      );
      attribute.needsUpdate = true;
    }
    this.first = Number.POSITIVE_INFINITY;
    this.last = -1;
    this.mesh.geometry.setDrawRange(0, this.used * 6);
    this.mesh.visible = this.used > 0;
  }

  hide(): void {
    this.used = 0;
    this.round++;
    this.fading = 0;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** The ring of sheets one kind of mark is laid into. */
class MarkRing {
  readonly sheets: Sheet[] = [];
  private current = -1;

  constructor(
    private readonly group: THREE.Group,
    private readonly name: string,
    private readonly size: number,
    private readonly map: () => THREE.Texture,
    private readonly shared: () => { normals: THREE.BufferAttribute; index: THREE.BufferAttribute },
  ) {}

  /** The sheet with room for another stretch at a place; undefined when no marks are kept. */
  sheetAt(x: number, y: number, z: number): Sheet | undefined {
    if (this.size < 1) return undefined;
    const now = this.sheets[this.current];
    if (
      now !== undefined &&
      now.used < now.size &&
      Math.hypot(x - now.origin.x, z - now.origin.z) < SHEET_REACH
    )
      return now;
    this.current = (this.current + 1) % SHEETS;
    let sheet = this.sheets[this.current];
    if (sheet === undefined) {
      const { normals, index } = this.shared();
      sheet = new Sheet(this.name, this.size, this.map(), normals, index);
      this.sheets[this.current] = sheet;
      this.group.add(sheet.mesh);
    }
    sheet.begin(x, y, z);
    return sheet;
  }

  /** Fade the sheet that will be needed next once the current one is filling up. */
  update(dt: number): void {
    const now = this.sheets[this.current];
    const next = this.sheets[(this.current + 1) % SHEETS];
    if (
      now !== undefined &&
      next !== undefined &&
      next !== now &&
      next.used > 0 &&
      now.used > 0.75 * now.size
    ) {
      next.fading += dt;
      next.mesh.material.opacity = Math.max(0, 1 - next.fading / SHEET_FADE);
      if (next.fading >= SHEET_FADE) next.hide();
    }
    for (const sheet of this.sheets) sheet.flush();
  }

  get used(): number {
    return this.sheets.reduce((sum, sheet) => sum + sheet.used, 0);
  }

  clear(): void {
    for (const sheet of this.sheets) sheet.hide();
    this.current = -1;
  }

  dispose(): void {
    for (const sheet of this.sheets) sheet.dispose();
    this.sheets.length = 0;
  }
}

/** Numbers kept for each puff: position, velocity, age, life, two radii, opacity, color, turn. */
const PUFF = 15;

/** Smoke and dust in the air: one mesh of discs turned to the camera that last drew it. */
class Puffs {
  private readonly data: Float64Array;
  private count = 0;
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial> | undefined;
  private readonly right = new THREE.Vector3(1, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(
    private readonly group: THREE.Group,
    private readonly limit: number,
    private readonly map: () => THREE.Texture,
  ) {
    this.data = new Float64Array(limit * PUFF);
  }

  get active(): number {
    return this.count;
  }

  add(values: readonly number[]): void {
    if (this.limit < 1) return;
    // Full, the one nearest its end gives way.
    let slot = this.count;
    if (slot >= this.limit) {
      let oldest = -1;
      for (let i = 0; i < this.count; i++) {
        const share = (this.data[i * PUFF + 6] ?? 0) / (this.data[i * PUFF + 7] ?? 1);
        if (share > oldest) {
          oldest = share;
          slot = i;
        }
      }
    } else this.count++;
    this.data.set(values, slot * PUFF);
  }

  update(dt: number, wind: readonly number[]): void {
    const { data } = this;
    const keep = Math.exp(-1.8 * dt);
    for (let i = this.count - 1; i >= 0; i--) {
      const at = i * PUFF;
      const age = (data[at + 6] ?? 0) + dt;
      if (age >= (data[at + 7] ?? 0)) {
        this.count--;
        if (i !== this.count) data.copyWithin(at, this.count * PUFF, (this.count + 1) * PUFF);
        continue;
      }
      data[at + 6] = age;
      for (let axis = 0; axis < 3; axis++) {
        const air = (wind[axis] ?? 0) * 0.6 + (axis === 1 ? 0.45 : 0);
        const speed = air + ((data[at + 3 + axis] ?? 0) - air) * keep;
        data[at + 3 + axis] = speed;
        data[at + axis] = (data[at + axis] ?? 0) + speed * dt;
      }
    }
    this.draw();
  }

  private draw(): void {
    if (this.count === 0) {
      if (this.mesh) this.mesh.visible = false;
      return;
    }
    const mesh = this.mesh ?? this.build();
    const { data, right, up } = this;
    const ox = data[0] ?? 0;
    const oy = data[1] ?? 0;
    const oz = data[2] ?? 0;
    mesh.position.set(ox, oy, oz);
    mesh.updateMatrix();
    const positions = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const colors = mesh.geometry.getAttribute('color') as THREE.BufferAttribute;
    for (let i = 0; i < this.count; i++) {
      const at = i * PUFF;
      const share = (data[at + 6] ?? 0) / (data[at + 7] ?? 1);
      // It swells fast and slows, thick soon after it leaves the tire and thinning from there.
      const swell = 1 - (1 - share) * (1 - share);
      const radius = (data[at + 8] ?? 0) + ((data[at + 9] ?? 0) - (data[at + 8] ?? 0)) * swell;
      const alpha = (data[at + 10] ?? 0) * Math.min(1, share / 0.08) * (1 - share) ** 1.5;
      const turn = data[at + 14] ?? 0;
      const cos = Math.cos(turn) * radius * Math.SQRT2;
      const sin = Math.sin(turn) * radius * Math.SQRT2;
      const x = (data[at] ?? 0) - ox;
      const y = (data[at + 1] ?? 0) - oy + radius * 0.75;
      const z = (data[at + 2] ?? 0) - oz;
      for (let corner = 0; corner < 4; corner++) {
        const a = corner === 0 ? -cos : corner === 1 ? sin : corner === 2 ? cos : -sin;
        const b = corner === 0 ? -sin : corner === 1 ? -cos : corner === 2 ? sin : cos;
        const v = i * 4 + corner;
        positions.setXYZ(
          v,
          x + right.x * a + up.x * b,
          y + right.y * a + up.y * b,
          z + right.z * a + up.z * b,
        );
        colors.setXYZW(v, data[at + 11] ?? 1, data[at + 12] ?? 1, data[at + 13] ?? 1, alpha);
      }
    }
    for (const attribute of [positions, colors]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, this.count * 4 * attribute.itemSize);
      attribute.needsUpdate = true;
    }
    mesh.geometry.setDrawRange(0, this.count * 6);
    mesh.visible = true;
  }

  private build(): THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial> {
    const geometry = new THREE.BufferGeometry();
    const vertices = this.limit * 4;
    const moving = (width: number): THREE.BufferAttribute =>
      new THREE.BufferAttribute(new Float32Array(vertices * width), width).setUsage(
        THREE.DynamicDrawUsage,
      );
    const uv = new Float32Array(vertices * 2);
    for (let i = 0; i < this.limit; i++) uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
    geometry.setAttribute('position', moving(3));
    // Lit from above whichever way it is turned: white by day, dark at night.
    geometry.setAttribute('normal', upward(vertices));
    geometry.setAttribute('color', moving(4));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geometry.setIndex(quads(this.limit));
    const mesh = quiet(
      new THREE.Mesh(
        geometry,
        new THREE.MeshLambertMaterial({
          name: 'tire-smoke',
          map: this.map(),
          vertexColors: true,
          transparent: true,
          depthWrite: false,
        }),
      ),
      'tire-smoke',
      3,
    );
    // Its vertices move every frame: bounds would be stale.
    mesh.frustumCulled = false;
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      // Not a reflection probe's six square views.
      const view = camera as THREE.PerspectiveCamera;
      if (!view.isPerspectiveCamera || view.fov === 90) return;
      this.right.setFromMatrixColumn(view.matrixWorld, 0);
      this.up.setFromMatrixColumn(view.matrixWorld, 1);
    };
    this.group.add(mesh);
    this.mesh = mesh;
    return mesh;
  }

  clear(): void {
    this.count = 0;
    if (this.mesh) this.mesh.visible = false;
  }

  dispose(): void {
    this.clear();
    this.mesh?.removeFromParent();
    this.mesh?.geometry.dispose();
    this.mesh?.material.dispose();
    this.mesh = undefined;
  }
}

/** Tire marks, smoke and dust for every car a host follows: see the module comment. */
export class TireEffects {
  /** Add it to the scene the cars are in. */
  readonly group: THREE.Group = new THREE.Group();
  private readonly rubber: MarkRing;
  private readonly tracks: MarkRing;
  private readonly puffs: Puffs;
  private readonly trails = new Map<string, Trail>();
  /** Puffs owed by each wheel, in parts of one. */
  private readonly owed = new Map<string, { due: number; seen: number }>();
  private textures: { rubber?: THREE.Texture; track?: THREE.Texture; puff?: THREE.Texture } = {};
  private shared: { normals: THREE.BufferAttribute; index: THREE.BufferAttribute } | undefined;
  private readonly tints = new Map<string, THREE.Color>();
  private readonly random = noise(4177);
  private frame = 0;
  private disposed = false;

  constructor(options: TireEffectsOptions = {}) {
    this.group.name = 'tire-effects';
    const size = Math.floor(Math.max(0, options.marks ?? 3072) / SHEETS);
    const shared = (): { normals: THREE.BufferAttribute; index: THREE.BufferAttribute } => {
      this.shared ??= { normals: upward(size * 4), index: quads(size) };
      return this.shared;
    };
    this.rubber = new MarkRing(
      this.group,
      'tire-rubber',
      size,
      () => {
        this.textures.rubber ??= markTexture(false);
        return this.textures.rubber;
      },
      shared,
    );
    this.tracks = new MarkRing(
      this.group,
      'tire-tracks',
      size,
      () => {
        this.textures.track ??= markTexture(true);
        return this.textures.track;
      },
      shared,
    );
    this.puffs = new Puffs(this.group, Math.max(0, Math.floor(options.puffs ?? 280)), () => {
      this.textures.puff ??= puffTexture();
      return this.textures.puff;
    });
  }

  /** Stretches of mark on the ground, and puffs in the air (for tests and stats). */
  get stats(): { rubber: number; tracks: number; puffs: number } {
    return { rubber: this.rubber.used, tracks: this.tracks.used, puffs: this.puffs.active };
  }

  /** Lay, raise and move what this frame of `dt` seconds leaves. */
  update(subjects: readonly TireEffectsSubject[], dt: number, air: TireEffectsAir = {}): void {
    if (this.disposed) return;
    const step = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0));
    const wet = clamp01(air.wet ?? 0);
    this.frame++;
    for (const subject of subjects) {
      const speed = Math.hypot(subject.velocity[0], subject.velocity[1]);
      for (const [index, wheel] of subject.wheels.entries()) {
        const key = `${subject.id}/${index}`;
        const look = lookOf(wheel.surface);
        this.lay(key, subject, wheel, look, speed, wet);
        if (step > 0)
          this.raise(
            key,
            subject,
            wheel,
            look,
            speed,
            wet,
            step,
            index >= subject.wheels.length / 2,
          );
      }
    }
    for (const [key, trail] of this.trails) if (trail.seen !== this.frame) this.trails.delete(key);
    for (const [key, owed] of this.owed) if (owed.seen !== this.frame) this.owed.delete(key);
    this.rubber.update(step);
    this.tracks.update(step);
    this.puffs.update(step, air.wind ?? [0, 0, 0]);
  }

  /** Draw a wheel's mark out to where it stands now, or end it. */
  private lay(
    key: string,
    subject: TireEffectsSubject,
    wheel: TireEffectsWheel,
    look: GroundLook,
    speed: number,
    wet: number,
  ): void {
    const load = clamp01(wheel.load);
    const pressed = Math.sqrt(load);
    const scar = tireMarkStrength(wheel.slide, speed) * (look.rubber ? 1 - 0.75 * wet : 1);
    const strength = load < 0.05 ? 0 : pressed * (look.track + (look.scar - look.track) * scar);
    let trail = this.trails.get(key);
    if (strength < FAINTEST || !Number.isFinite(wheel.x + wheel.y + wheel.z)) {
      this.trails.delete(key);
      return;
    }
    if (
      trail &&
      (trail.look !== look ||
        trail.sheet.round !== trail.round ||
        Math.hypot(wheel.x - trail.from[0], wheel.z - trail.from[2]) > JUMP + STRETCH)
    )
      trail = undefined;
    const sin = Math.sin(subject.yaw);
    const cos = Math.cos(subject.yaw);
    // The way the mark runs: as the car goes, or, spinning on the spot, as the tire points.
    let way: [number, number];
    if (trail && Math.hypot(wheel.x - trail.from[0], wheel.z - trail.from[2]) > 0.05) {
      const dx = wheel.x - trail.from[0];
      const dz = wheel.z - trail.from[2];
      const length = Math.hypot(dx, dz);
      way = [dx / length, dz / length];
    } else if (speed > 0.5) way = [subject.velocity[0] / speed, subject.velocity[1] / speed];
    else way = trail ? trail.way : [sin, cos];
    // Skidding sideways the patch is as wide as it is long.
    const square = Math.abs(way[0] * sin + way[1] * cos);
    const half =
      0.5 * (wheel.width * square + 2 * PATCH * Math.sqrt(1 - Math.min(1, square * square)));
    const height = (dx: number, dz: number): number =>
      -(dx * sin + dz * cos) * Math.tan(subject.pitch) +
      (dx * cos - dz * sin) * Math.tan(subject.roll) +
      LIFT;
    const edges = (x: number, y: number, z: number): Trail['edges'] => {
      const ox = way[1] * half;
      const oz = -way[0] * half;
      return [
        x + ox,
        y + height(x + ox - wheel.x, z + oz - wheel.z),
        z + oz,
        x - ox,
        y + height(x - ox - wheel.x, z - oz - wheel.z),
        z - oz,
      ];
    };
    if (!trail) {
      const back = edges(wheel.x - way[0] * PATCH, wheel.y, wheel.z - way[1] * PATCH);
      trail = this.begin(key, look, [wheel.x, wheel.y, wheel.z], back, strength, 0, way);
      if (!trail) return;
    }
    trail.seen = this.frame;
    const travelled = Math.hypot(wheel.x - trail.from[0], wheel.z - trail.from[2]);
    const turned = 1 - (way[0] * trail.way[0] + way[1] * trail.way[1]);
    // Spinning on the spot it only gets darker.
    const laid = travelled < 0.05 ? Math.max(trail.strength, strength) : strength;
    if (travelled < 0.05) trail.strength = laid;
    const ahead = edges(wheel.x + way[0] * PATCH, wheel.y, wheel.z + way[1] * PATCH);
    this.stretch(trail, ahead, laid, trail.along + travelled + 2 * PATCH);
    if (
      travelled > STRETCH ||
      (travelled > STRETCH_LEAST && (turned > 0.002 || Math.abs(strength - trail.strength) > 0.06))
    ) {
      // This stretch stands as it is; the next carries on from its end.
      const end = edges(wheel.x, wheel.y, wheel.z);
      this.stretch(trail, end, strength, trail.along + travelled);
      this.begin(
        key,
        look,
        [wheel.x, wheel.y, wheel.z],
        end,
        strength,
        (trail.along + travelled) % 64,
        way,
      );
    }
  }

  private begin(
    key: string,
    look: GroundLook,
    from: [number, number, number],
    edges: Trail['edges'],
    strength: number,
    along: number,
    way: [number, number],
  ): Trail | undefined {
    const sheet = (look.rubber ? this.rubber : this.tracks).sheetAt(...from);
    if (sheet === undefined) {
      this.trails.delete(key);
      return undefined;
    }
    const trail: Trail = {
      sheet,
      round: sheet.round,
      index: sheet.used++,
      look,
      from,
      edges,
      strength,
      along,
      way,
      seen: this.frame,
    };
    this.trails.set(key, trail);
    this.stretch(trail, edges, strength, along);
    return trail;
  }

  /** Write a trail's open stretch from where it began to `to`. */
  private stretch(trail: Trail, to: Trail['edges'], strength: number, along: number): void {
    const at = trail.index * 4;
    const { sheet, edges, look } = trail;
    sheet.vertex(at, edges[0], edges[1], edges[2], look, trail.strength, 0, trail.along);
    sheet.vertex(at + 1, edges[3], edges[4], edges[5], look, trail.strength, 1, trail.along);
    sheet.vertex(at + 2, to[3], to[4], to[5], look, strength, 1, along);
    sheet.vertex(at + 3, to[0], to[1], to[2], look, strength, 0, along);
  }

  /** Smoke off a tire that slides hard on the road; dust and dirt off soft ground. */
  private raise(
    key: string,
    subject: TireEffectsSubject,
    wheel: TireEffectsWheel,
    look: GroundLook,
    speed: number,
    wet: number,
    dt: number,
    trailing: boolean,
  ): void {
    const load = Math.min(1.5, Math.max(0, wheel.load));
    if (load < 0.05) return;
    const kept = look.dry ? Math.max(0, 1 - 1.6 * wet) : 1;
    const slid = clamp01((wheel.slide - (look.rubber ? SMOKES : 0.8)) / 9);
    // The car's own speed raises dust behind it: off its rear wheels, and off nothing at a crawl.
    const driven = trailing ? look.dust * clamp01((speed - 4) / 18) : 0;
    const amount = kept * Math.max(driven, look.spray * Math.sqrt(slid)) * Math.sqrt(load);
    let owed = this.owed.get(key);
    if (!owed) {
      owed = { due: this.random(), seen: 0 };
      this.owed.set(key, owed);
    }
    owed.seen = this.frame;
    if (amount <= 0.02) return;
    // Close enough together at speed to be one cloud, and fast enough on the spot to build one.
    owed.due += amount * Math.max(look.rubber ? 14 : 9, speed / (look.rubber ? 0.75 : 1.1)) * dt;
    const count = Math.min(8, Math.floor(owed.due));
    if (count < 1) return;
    owed.due -= Math.floor(owed.due);
    let tint = this.tints.get(look.puff);
    if (!tint) {
      tint = new THREE.Color(look.puff);
      this.tints.set(look.puff, tint);
    }
    const random = this.random;
    const drag = look.rubber ? 0.2 : 0.3;
    // Strung out, each is thinner: the cloud is as thick as the tire makes it, not the frame rate.
    const thin = 1 / (1 + speed / 45);
    // Wide enough from the start to meet the next one, however far apart the tire drops them.
    const wide = 0.28 * clamp01(speed / 12);
    for (let i = 0; i < count; i++) {
      const life = look.rubber ? 1.1 + 1.2 * random() : 1.5 + 1.8 * random();
      // Spread along the way it came in this frame.
      const ago = dt * ((i + random()) / count);
      this.puffs.add([
        wheel.x - subject.velocity[0] * ago + (random() - 0.5) * 0.3,
        wheel.y,
        wheel.z - subject.velocity[1] * ago + (random() - 0.5) * 0.3,
        subject.velocity[0] * drag + (random() - 0.5) * 1.1,
        0.2 + 0.7 * random(),
        subject.velocity[1] * drag + (random() - 0.5) * 1.1,
        0,
        life,
        (look.rubber ? 0.3 : 0.4) + wide,
        (look.rubber ? 1.5 : 2.3) * (0.7 + 0.5 * amount) * (0.75 + 0.5 * random()),
        Math.min(0.6, (look.rubber ? 0.14 + 0.32 * amount : 0.2 + 0.34 * amount) * thin),
        tint.r,
        tint.g,
        tint.b,
        random() * Math.PI * 2,
      ]);
    }
  }

  /** Take everything away at once: a re-anchored world, or a view that shows another place. */
  clear(): void {
    this.trails.clear();
    this.owed.clear();
    this.rubber.clear();
    this.tracks.clear();
    this.puffs.clear();
  }

  dispose(): void {
    this.clear();
    this.disposed = true;
    this.rubber.dispose();
    this.tracks.dispose();
    this.puffs.dispose();
    for (const texture of Object.values(this.textures)) texture.dispose();
    this.textures = {};
    this.shared = undefined;
    this.group.removeFromParent();
  }
}

/** Drawn, but found by nothing else: no pick, no shadow, no walker's floor. */
function quiet<T extends THREE.Mesh>(mesh: T, name: string, order: number): T {
  mesh.name = name;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  mesh.matrixAutoUpdate = false;
  mesh.userData.walkIgnore = true;
  mesh.userData.shadowCaster = false;
  mesh.raycast = () => {};
  return mesh;
}

function upward(vertices: number): THREE.BufferAttribute {
  const normals = new Float32Array(vertices * 3);
  for (let i = 0; i < vertices; i++) normals[i * 3 + 1] = 1;
  return new THREE.BufferAttribute(normals, 3);
}

/** Two triangles for each four vertices, counterclockwise from above or from the camera. */
function quads(count: number): THREE.BufferAttribute {
  const index = new Uint32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const n = i * 4;
    index.set([n, n + 1, n + 2, n, n + 2, n + 3], i * 6);
  }
  return new THREE.BufferAttribute(index, 1);
}

/** Repeatable noise, 0–1. */
function noise(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * A mark across its width and along a meter of it, white with the shape in alpha: rubber is laid
 * thickest at the tread's shoulders and streaks along the road; a track is a row of tread blocks.
 */
function markTexture(tread: boolean): THREE.DataTexture {
  const w = 32;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  const random = noise(tread ? 91 : 23);
  const streaks = Array.from({ length: w }, () => 0.72 + 0.28 * random());
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const edge = clamp01(Math.min(u, 1 - u) / 0.1);
      const shoulder = 0.8 + 0.2 * Math.abs(2 * u - 1);
      let alpha = edge * shoulder * (streaks[i] ?? 1) * (0.9 + 0.1 * random());
      if (tread) {
        const block = (j + (u < 0.5 ? 0 : 4) + Math.abs(2 * u - 1) * 6) % 8;
        alpha *= block < 5 ? 1 : 0.55;
      }
      data.set([255, 255, 255, Math.round(255 * clamp01(alpha))], (j * w + i) * 4);
    }
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** A soft disc with a ragged edge, white with the shape in alpha. */
function puffTexture(): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  const random = noise(58);
  const lobes = Array.from({ length: 6 }, () => ({
    x: (random() - 0.5) * 0.8,
    y: (random() - 0.5) * 0.8,
    r: 0.4 + random() * 0.25,
  }));
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size) * 2 - 1;
      const y = ((j + 0.5) / size) * 2 - 1;
      let clear = 1;
      for (const lobe of lobes) {
        const d = Math.hypot(x - lobe.x, y - lobe.y) / lobe.r;
        clear *= 1 - 0.6 * Math.max(0, 1 - d * d);
      }
      const edge = clamp01(1 - x * x - y * y) ** 1.6;
      data.set(
        [255, 255, 255, Math.round(255 * clamp01((1 - clear) * edge * 1.5))],
        (j * size + i) * 4,
      );
    }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

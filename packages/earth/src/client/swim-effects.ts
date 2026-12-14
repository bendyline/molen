/**
 * Water around people in it: rings spreading from a swimmer's strokes or a treading body, from each
 * step a wader takes, a splash of rings where someone falls or jumps in, and a short wake of foam
 * behind a swimmer under way. Flat foam drawn on the surface (as the harbor boats' wakes are), so
 * both renderers take it without a shader of their own.
 */
import * as THREE from 'three';

/** Someone on foot this frame, as their water looks to these effects. */
export interface SwimEffectsSubject {
  id: string;
  water: 'dry' | 'wading' | 'swimming';
  /** The surface they are in, meters (absent on dry ground). */
  surface?: number;
  x: number;
  z: number;
  /** Through the water, m/s, and the compass heading they go (0 north, -Z). */
  speed: number;
  heading: number;
  /** Their stroke cycle's phase (0..1), for a ring as each stroke lands. */
  stroke?: number;
  /** Falling speed as they reached the water, m/s: a hard landing splashes harder. */
  fall?: number;
}

/** Rings drawn at once, at most (the oldest gives way). */
const RINGS = 32;
/** A ring's life, seconds, and its radius as it starts and ends, meters. */
const RING_LIFE = 1.4;
const RING_FROM = 0.25;
const RING_TO = 1.4;
/** Seconds between rings from a body treading water, and from a wader's steps. */
const TREAD_EVERY = 0.9;
const STEP_EVERY = 0.55;
/** Seconds between the small rings a swimmer leaves along its wake. */
const TRAIL_EVERY = 0.22;
/** Faster than this through the water (m/s), a swimmer leaves a wake. */
const WAKE_FROM = 0.4;
/**
 * Where a swimmer's wake starts, meters ahead of them: the chest, where the water parts. A
 * swimmer's origin is at the collarbones with the neck a little ahead and the legs trailing
 * (molen-figures' swim.ts).
 */
const WAKE_LEAD = 0.15;
/** Over the surface, meters: clear of it without floating visibly. */
const LIFT = 0.03;
/** Swimmers whose wakes are drawn at once. */
const WAKES = 6;

interface Ring {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  from: number;
  to: number;
  strength: number;
}

interface Tracked {
  water: SwimEffectsSubject['water'];
  /** Seconds to the next tread, step or trail ring. */
  wait: number;
  trail: number;
  stroke: number | undefined;
  seen: number;
}

export class SwimEffects {
  readonly group: THREE.Group = new THREE.Group();
  /** Built the first time anyone is in water: a view nobody swims in draws nothing. */
  private assets:
    | {
        ringTexture: THREE.DataTexture;
        wakeTexture: THREE.DataTexture;
        ringGeometry: THREE.BufferGeometry;
        wakeGeometry: THREE.BufferGeometry;
      }
    | undefined;
  private readonly rings: Ring[] = [];
  private readonly wakes: THREE.Mesh[] = [];
  private readonly wakeMaterials: THREE.MeshBasicMaterial[] = [];
  private readonly tracked = new Map<string, Tracked>();
  private next = 0;
  private frame = 0;
  private disposed = false;

  constructor() {
    this.group.name = 'earth:swim-effects';
  }

  /** Rings drawn now (for tests and stats). */
  get active(): number {
    return this.rings.filter((ring) => ring.mesh.visible).length;
  }

  /** Wakes drawn now. */
  get wakesShown(): number {
    return this.wakes.filter((wake) => wake.visible).length;
  }

  /** The shared textures and geometries, made when first wanted. */
  private build(): NonNullable<SwimEffects['assets']> {
    this.assets ??= {
      ringTexture: ringTexture(),
      wakeTexture: wakeTexture(),
      ringGeometry: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
      wakeGeometry: wakeGeometry(),
    };
    return this.assets;
  }

  /** The `index`th wake, made when first wanted. */
  private wake(index: number): { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial } {
    while (this.wakes.length <= index) {
      const assets = this.build();
      const material = this.foam(assets.wakeTexture);
      const mesh = foamMesh(assets.wakeGeometry, material);
      mesh.visible = false;
      this.group.add(mesh);
      this.wakes.push(mesh);
      this.wakeMaterials.push(material);
    }
    return {
      mesh: this.wakes[index] as THREE.Mesh,
      material: this.wakeMaterials[index] as THREE.MeshBasicMaterial,
    };
  }

  /** Forget everyone and everything drawn (a re-anchor: positions are in another frame now). */
  clear(): void {
    this.tracked.clear();
    for (const ring of this.rings) ring.mesh.visible = false;
    for (const wake of this.wakes) wake.visible = false;
  }

  update(subjects: readonly SwimEffectsSubject[], dt: number): void {
    if (this.disposed) return;
    const step = Math.max(0, Math.min(0.1, dt));
    this.frame++;
    let wakes = 0;
    for (const subject of subjects) {
      const known = this.tracked.get(subject.id);
      const tracked: Tracked = known ?? {
        water: subject.water,
        wait: 0,
        trail: 0,
        stroke: undefined,
        seen: 0,
      };
      tracked.seen = this.frame;
      if (known === undefined) this.tracked.set(subject.id, tracked);
      const surface = subject.surface;
      if (surface === undefined || subject.water === 'dry') {
        tracked.water = 'dry';
        tracked.stroke = undefined;
        continue;
      }
      // Into the water from above or from dry ground: a splash, harder for a harder landing.
      if (tracked.water === 'dry') {
        const hard = Math.min(1, Math.max(0, ((subject.fall ?? 0) - 1) / 6));
        const strength = subject.water === 'swimming' ? 0.6 + 0.4 * hard : 0.35;
        for (let k = 0; k < 3; k++)
          this.ring(subject.x, surface, subject.z, strength, 1 + 0.8 * hard, -0.12 * k);
        tracked.wait = 0.4;
      }
      tracked.water = subject.water;
      tracked.wait -= step;
      tracked.trail -= step;
      const sin = Math.sin(subject.heading);
      const cos = Math.cos(subject.heading);
      if (subject.water === 'swimming') {
        // A ring as each stroke lands, ahead of the body; treading, one every so often.
        const stroke = subject.stroke;
        const landed =
          stroke !== undefined &&
          tracked.stroke !== undefined &&
          subject.speed > 0.2 &&
          Math.floor(stroke * 2) !== Math.floor(tracked.stroke * 2);
        tracked.stroke = stroke;
        if (landed) this.ring(subject.x + 0.5 * sin, surface, subject.z - 0.5 * cos, 0.45, 0.9, 0);
        else if (subject.speed <= 0.2 && tracked.wait <= 0) {
          this.ring(subject.x, surface, subject.z, 0.35, 0.8, 0);
          tracked.wait = TREAD_EVERY;
        }
        // Under way: small rings along the way behind, and a wedge of foam from the chest back.
        if (subject.speed > WAKE_FROM) {
          if (tracked.trail <= 0) {
            this.ring(subject.x - 1.1 * sin, surface, subject.z + 1.1 * cos, 0.3, 0.6, 0);
            tracked.trail = TRAIL_EVERY;
          }
          if (wakes < WAKES) {
            const { mesh: wake, material } = this.wake(wakes);
            const length = Math.min(4, 1.5 + 1.4 * subject.speed);
            wake.visible = true;
            wake.position.set(
              subject.x + WAKE_LEAD * sin,
              surface + LIFT,
              subject.z - WAKE_LEAD * cos,
            );
            // The wedge trails down its -Z, and a heading goes down -Z at 0: a turn of π - heading
            // trails it behind (-heading pointed it ahead, opening in front of the swimmer).
            wake.rotation.set(0, Math.PI - subject.heading, 0);
            wake.scale.set(1.1 + 0.25 * subject.speed, 1, length);
            material.opacity = Math.min(0.75, 0.35 + 0.25 * subject.speed);
            wakes++;
          }
        }
      } else {
        tracked.stroke = undefined;
        // Each step a wader takes in water above the ankles.
        if (subject.speed > 0.3 && tracked.wait <= 0) {
          this.ring(subject.x, surface, subject.z, 0.3, 0.6, 0);
          tracked.wait = STEP_EVERY * Math.min(2, 1.5 / Math.max(0.5, subject.speed));
        }
      }
    }
    for (let i = wakes; i < this.wakes.length; i++) (this.wakes[i] as THREE.Mesh).visible = false;
    for (const [id, tracked] of this.tracked)
      if (tracked.seen !== this.frame) this.tracked.delete(id);
    for (const ring of this.rings) {
      if (!ring.mesh.visible && ring.life <= 0) continue;
      ring.age += step;
      if (ring.age < 0) {
        ring.mesh.visible = false;
        continue;
      }
      const t = ring.age / ring.life;
      if (t >= 1) {
        ring.mesh.visible = false;
        ring.life = 0;
        continue;
      }
      // Spreading fast and slowing, fading as it goes.
      const spread = 1 - (1 - t) * (1 - t);
      const radius = ring.from + (ring.to - ring.from) * spread;
      ring.mesh.visible = true;
      ring.mesh.scale.set(radius, 1, radius);
      ring.material.opacity = ring.strength * (1 - t) * (1 - t);
    }
  }

  /** Let go of everything drawn: a host may keep a disposed view, and with it this object. */
  dispose(): void {
    this.disposed = true;
    this.group.removeFromParent();
    this.group.clear();
    for (const ring of this.rings) ring.material.dispose();
    for (const material of this.wakeMaterials) material.dispose();
    this.rings.length = 0;
    this.wakes.length = 0;
    this.wakeMaterials.length = 0;
    this.tracked.clear();
    if (this.assets !== undefined) {
      this.assets.ringGeometry.dispose();
      this.assets.wakeGeometry.dispose();
      this.assets.ringTexture.dispose();
      this.assets.wakeTexture.dispose();
      this.assets = undefined;
    }
  }

  /** Start a ring at (x, z) on a surface, `size` times the usual, `delay` seconds from now. */
  private ring(
    x: number,
    surface: number,
    z: number,
    strength: number,
    size: number,
    delay: number,
  ): void {
    // Made as they are wanted, up to RINGS; past that the oldest gives way.
    if (this.rings.length < RINGS) {
      const assets = this.build();
      const material = this.foam(assets.ringTexture);
      const mesh = foamMesh(assets.ringGeometry, material);
      mesh.visible = false;
      this.group.add(mesh);
      this.rings.push({ mesh, material, age: 0, life: 0, from: 0, to: 0, strength: 0 });
      this.next = this.rings.length - 1;
    }
    const ring = this.rings[this.next] as Ring;
    this.next = (this.next + 1) % RINGS;
    ring.mesh.position.set(x, surface + LIFT, z);
    ring.age = delay;
    ring.life = RING_LIFE * (0.8 + 0.4 * size) * 0.75;
    ring.from = RING_FROM * size;
    ring.to = RING_TO * size;
    ring.strength = strength;
    ring.mesh.visible = false;
  }

  private foam(map: THREE.Texture): THREE.MeshBasicMaterial {
    const material = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    material.name = 'swim-foam';
    return material;
  }
}

/**
 * A mesh of foam on the water: drawn, but nothing else in the view finds it. A walker's collision
 * took a ring spreading round a swimmer for a floor and stood them on the water (`walkIgnore`),
 * and no pick or ray should stop at one either.
 */
function foamMesh(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.walkIgnore = true;
  mesh.raycast = () => {};
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/** A soft ring of foam on a 2 × 2 square: bright at radius 0.85 of it, clear inside and out. */
function ringTexture(): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = ((i + 0.5) / size) * 2 - 1;
      const v = ((j + 0.5) / size) * 2 - 1;
      const r = Math.hypot(u, v);
      const band = Math.exp(-(((r - 0.82) / 0.07) ** 2));
      const k = (j * size + i) * 4;
      data[k] = 240;
      data[k + 1] = 248;
      data[k + 2] = 250;
      data[k + 3] = Math.round(255 * Math.min(1, band));
    }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** A wedge of foam, its point at the origin, trailing one unit down -Z, one unit wide at its end. */
function wakeGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -0.5);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++)
    if (position.getZ(i) > -0.5) position.setX(i, position.getX(i) * 0.25);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Foam along a wedge's two arms and down its middle, fading toward its far end. */
function wakeTexture(): THREE.DataTexture {
  const w = 32;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const v = 1 - (j + 0.5) / h;
      const along = v * v;
      const arm = Math.exp(-(((Math.abs(u - 0.5) - 0.4) / 0.08) ** 2));
      const trail = Math.exp(-(((u - 0.5) / 0.14) ** 2)) * v * v * v;
      const k = (j * w + i) * 4;
      data[k] = 240;
      data[k + 1] = 248;
      data[k + 2] = 250;
      data[k + 3] = Math.round(255 * Math.min(1, along * (arm * 0.7 + trail * 0.8)));
    }
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

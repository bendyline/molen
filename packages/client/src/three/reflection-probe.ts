import * as THREE from 'three';
import { keepViewLevels } from './lod-fade';
import type { ShadowSubject } from './subject-shadow';

/**
 * The object whose metal, glass and glossy paint reflect its real surroundings, measured as for its
 * own sun shadow (`measureShadowSubject`): the root, and a sphere that holds it in the root's frame.
 */
export type ReflectionSubject = ShadowSubject & {
  /** One nearby object that can borrow this capture. Use independently owned materials. */
  companion?: ShadowSubject;
};

/** How the reflection probe is getting on; see `Renderer.reflectionSubjectInfo`. */
export interface ReflectionProbeInfo {
  /** Complete maps made since the renderer was. */
  refreshes: number;
  /** Cube faces drawn. */
  faces: number;
  /** The subject's materials reflecting the map now. */
  materials: number;
  /** Main-thread time the last face took to draw, ms. */
  lastFaceMs: number;
  /** Draw calls the last face made. */
  lastFaceDraws: number;
}

/** A backend's half: a cube to draw the faces into, and the roughness filter the sky map uses. */
export interface ReflectionProbeDriver {
  /** A half-float cube render target `size` texels on a side. */
  cubeTarget(size: number): THREE.RenderTarget;
  /** The captured cube prefiltered for roughness (PMREM), into one target reused every time. */
  filter(cube: THREE.Texture): THREE.Texture;
  dispose(): void;
}

/** What the probe calls on the renderer: three's WebGL and WebGPU renderers both have it. */
export interface ReflectionProbeRenderer {
  readonly coordinateSystem: number;
  getRenderTarget(): THREE.RenderTarget | null;
  getActiveCubeFace(): number;
  getActiveMipmapLevel(): number;
  setRenderTarget(target: THREE.RenderTarget | null, face?: number, mipmapLevel?: number): void;
  render(scene: THREE.Object3D, camera: THREE.Camera): unknown;
  /** Counts of the last render: WebGL names its draws `calls`, WebGPU `drawCalls`. */
  readonly info?: { autoReset?: boolean; render: { calls?: number; drawCalls?: number } };
  /** WebGL's global switch; WebGPU has none, and its maps are paused light by light. */
  readonly shadowMap: { autoUpdate?: boolean; needsUpdate?: boolean };
}

export interface ReflectionProbeHooks {
  /** The sky map's radiance panorama: the capture's background. Undefined stops captures. */
  background(): THREE.Texture | undefined;
  /** The lights whose shadow maps a capture must not redraw (WebGPU draws them per camera). */
  shadowLights(): Iterable<THREE.Light>;
  /**
   * Leave out of the capture whatever lies wholly beyond `range` meters of `center`, bringing up
   * to date what stays in; returns what puts it back. The renderer prunes its render groups.
   */
  prune?(center: THREE.Vector3, range: number): () => void;
  /**
   * Around a face's render, with its target bound: leave out whatever has no shader ready yet for
   * drawing into that target; returns what ends that and starts building them. Three builds a
   * face's programs apart from the frame's (no tone mapping, linear output), so without it every
   * kind of material first met within range waited mid-frame for its program: 0.2-3 s frozen
   * frames, again and again, flying a P-51 over Las Vegas (2026-12-08).
   */
  holdUnbuilt?(): () => void;
}

/** Texels on a cube face: a 90° face at 128 is 1.4 texels a degree, ahead of the blur it gets. */
const SIZE = 128;
/**
 * A face every this many frames: a full map takes 24, 0.4 s at 60 fps. A face costs about what a
 * frame's own walk of the ground around the subject does (3-7 ms of main thread and 360-470 draws
 * beside a P-51 at Balanced, 2026-12-07): the tile layers there are drawn whatever the range.
 */
const FACE_EVERY = 4;

// The map is published only after all six faces. Leave the transverse street
// views (largest parallax) until last, just before filtering. Face pairs use
// the same axis on both backends even though their orientations differ.
const STILL = [0, 1, 2, 3, 4, 5] as const;
const ALONG_X = [2, 0, 1, 3, 4, 5] as const;
const ALONG_Z = [2, 4, 5, 3, 0, 1] as const;
const VERTICAL = [2, 3, 0, 1, 4, 5] as const;
/** Seconds a map stands while the subject is still: light, traffic and people move on. */
const IDLE_REFRESH_SECONDS = 2;
/** Seconds between a moving subject's maps: a quarter second's gap after each. */
const MOVING_REFRESH_SECONDS = 0.25;
/** The subject has moved this share of its radius since the map was begun: begin another. */
const MOVE_SHARE = 0.05;
/**
 * What the capture draws, meters: past it the sky map's horizon and ground stand in. Beside a
 * P-51, 350 m and 800 m drew alike and cost alike; whatever lies farther is a texel or two.
 */
const RANGE = 350;
/**
 * The near plane as a share of the subject's radius (within 0.4..2 m). The capture stands at the
 * subject's middle with the subject hidden, but whoever sits in it is drawn with every other
 * figure, in one batch: the near plane leaves them out. The P-51's pilot is a meter from its
 * middle and the ground 1.8 m below it; a car's driver half a meter, and its road 0.8 m below.
 */
const NEAR_SHARE = 0.3;

/**
 * A material that shows its reflections: metal, a clearcoat, or clear glass. The probe's map lights
 * the material's diffuse part too, which on a matt dielectric would only shift its shade from the
 * same paint elsewhere; metal and glass are nearly all reflection.
 */
export function reflectsSurroundings(material: THREE.Material): boolean {
  const standard = material as THREE.MeshStandardMaterial & { clearcoat?: number };
  if (standard.isMeshStandardMaterial !== true) return false;
  if (standard.metalness >= 0.5) return true;
  if ((standard.clearcoat ?? 0) > 0) return true;
  return standard.transparent && standard.opacity < 0.7 && standard.roughness < 0.35;
}

/** Draws the renderer has counted so far (three resets the count each frame or each render). */
const drawCalls = (renderer: ReflectionProbeRenderer): number => {
  const counts = renderer.info?.render;
  return counts?.calls ?? counts?.drawCalls ?? 0;
};

const materialsOf = (mesh: THREE.Mesh): THREE.Material[] =>
  Array.isArray(mesh.material) ? mesh.material : [mesh.material];

/**
 * Reflections of one subject's real surroundings: runway, hangars, traffic and the sky, in place of
 * the shared sky map alone. A small cube is drawn around the subject's middle, one face every
 * fourth frame, and prefiltered as the sky map is; the subject's reflective materials take it as
 * their environment while everything else keeps the sky map. A still subject's map is drawn again
 * every two seconds, a moving one's a quarter second after the last.
 */
export class ReflectionProbe {
  readonly info: ReflectionProbeInfo = {
    refreshes: 0,
    faces: 0,
    materials: 0,
    lastFaceMs: 0,
    lastFaceDraws: 0,
  };
  private subject: ReflectionSubject | undefined;
  private target: THREE.RenderTarget | undefined;
  private filtered: THREE.Texture | undefined;
  // Match CubeCamera's projection as well as its quaternions. A positive
  // FOV rotates each face by 180 degrees and breaks every edge of the cube. Levels of detail keep
  // what the view chose: choosing for a face restarted the view's fades (see `keepViewLevels`).
  private readonly camera = keepViewLevels(new THREE.PerspectiveCamera(-90, 1, 0.5, RANGE));
  private faces: THREE.Quaternion[] = [];
  private facesFor = Number.NaN;
  /** The face drawn next in the map under way, or -1 between maps. */
  private face = -1;
  private order: readonly number[] = STILL;
  private frame = 0;
  /** Whether the map holds the current subject's surroundings. */
  private ready = false;
  private refreshedAt = Number.NEGATIVE_INFINITY;
  private readonly begunAt = new THREE.Vector3();
  private readonly center = new THREE.Vector3();
  /** Materials given the map, with the environment each had. */
  private readonly assigned = new Map<THREE.MeshStandardMaterial, THREE.Texture | null>();
  private driverInstance: ReflectionProbeDriver | undefined;
  private disposed = false;

  constructor(
    private readonly renderer: ReflectionProbeRenderer,
    private readonly scene: THREE.Scene,
    private readonly driver: () => ReflectionProbeDriver,
    private readonly hooks: ReflectionProbeHooks,
  ) {
    this.camera.name = 'molen:reflection-probe';
  }

  get active(): boolean {
    return this.subject !== undefined && !this.disposed;
  }

  /** Restart the cube after context loss. Never mix restored and lost faces. */
  invalidate(): void {
    const subject = this.subject;
    this.setSubject(undefined);
    this.setSubject(subject);
  }

  /**
   * The scene's frame moved everything under `root` by `shift` (a floating-origin rebase): none
   * of it moved in the world. A subject under it keeps its map, and a map under way its faces
   * drawn so far, which show the same surroundings from the same place. Only where the map was
   * begun moves with it, so a change of coordinates is not taken for the subject moving, or for a
   * jump that starts the cube again.
   */
  shiftOrigin(root: THREE.Object3D, shift: readonly [number, number, number]): void {
    const subject = this.subject;
    if (subject === undefined || this.disposed) return;
    let cursor: THREE.Object3D | null = subject.object;
    while (cursor !== null && cursor !== root) cursor = cursor.parent;
    if (cursor === null) return;
    this.begunAt.x += shift[0];
    this.begunAt.y += shift[1];
    this.begunAt.z += shift[2];
  }

  /** Begin with a new subject, or carry on with the same one; `undefined` lets go. */
  setSubject(subject: ReflectionSubject | undefined): void {
    if (this.disposed) return;
    if (subject !== undefined && subject.object === this.subject?.object) {
      const changed = this.subject?.companion?.object !== subject.companion?.object;
      this.subject = subject;
      if (changed) this.assign();
      return;
    }
    this.release();
    this.subject = subject;
    this.face = -1;
    this.ready = false;
    this.refreshedAt = Number.NEGATIVE_INFINITY;
  }

  /**
   * After the visible frame: draw this frame's face, and on the last one of a map, filter it and
   * hand it to the subject. `seconds` is any steadily rising clock; `view` the frame's camera.
   */
  capture(seconds: number, view: THREE.Camera): void {
    const subject = this.subject;
    if (subject === undefined || this.disposed) return;
    if (subject.object.parent === null) return;
    const background = this.hooks.background();
    if (background === undefined) return;
    this.frame++;
    this.center.fromArray(subject.center).applyMatrix4(subject.object.matrixWorld);
    const displacement = this.center.distanceTo(this.begunAt);
    if (displacement > RANGE && (this.ready || this.face >= 0)) {
      // A jump during capture must not splice two places into one cube. A rebase is no jump: the
      // renderer moves begunAt with the world (shiftOrigin).
      this.release();
      this.ready = false;
      this.face = -1;
      this.refreshedAt = Number.NEGATIVE_INFINITY;
    }
    if (this.face < 0) {
      const moved = displacement > Math.max(0.25, subject.radius * MOVE_SHARE);
      const since = seconds - this.refreshedAt;
      if (since < (moved ? MOVING_REFRESH_SECONDS : IDLE_REFRESH_SECONDS)) return;
      this.face = 0;
      this.frame = 0;
      this.order = STILL;
      if (moved && this.ready) {
        const dx = Math.abs(this.center.x - this.begunAt.x);
        const dy = Math.abs(this.center.y - this.begunAt.y);
        const dz = Math.abs(this.center.z - this.begunAt.z);
        this.order = dy > Math.max(dx, dz) ? VERTICAL : dx > dz ? ALONG_X : ALONG_Z;
      }
      this.begunAt.copy(this.center);
    } else if (this.frame % FACE_EVERY !== 0) return;
    const started = performance.now();
    this.draw(this.order[this.face] as number, subject, background, view);
    this.info.lastFaceMs = performance.now() - started;
    this.info.faces++;
    this.face++;
    if (this.face < 6) return;
    this.face = -1;
    this.refreshedAt = seconds;
    const target = this.target as THREE.RenderTarget;
    this.filtered = this.instance().filter(target.texture);
    this.info.refreshes++;
    this.ready = true;
    this.assign();
  }

  dispose(): void {
    if (this.disposed) return;
    this.release();
    this.disposed = true;
    this.subject = undefined;
    this.target?.dispose();
    this.target = undefined;
    this.driverInstance?.dispose();
    this.driverInstance = undefined;
    this.filtered = undefined;
  }

  private instance(): ReflectionProbeDriver {
    this.driverInstance ??= this.driver();
    return this.driverInstance;
  }

  /** The face cameras' turns, as three's CubeCamera sets them for this renderer. */
  private orientation(face: number): THREE.Quaternion {
    const system = this.renderer.coordinateSystem;
    if (system !== this.facesFor) {
      // Only its face cameras are read: they are posed without the target.
      const cube = new THREE.CubeCamera(1, 2, undefined as unknown as THREE.WebGLCubeRenderTarget);
      cube.coordinateSystem = system as THREE.CoordinateSystem;
      cube.updateCoordinateSystem();
      this.faces = cube.children.map((camera) => camera.quaternion.clone());
      this.facesFor = system;
    }
    return this.faces[face] as THREE.Quaternion;
  }

  private draw(
    face: number,
    subject: ReflectionSubject,
    background: THREE.Texture,
    view: THREE.Camera,
  ): void {
    const renderer = this.renderer;
    const scene = this.scene;
    this.target ??= this.instance().cubeTarget(SIZE);
    const camera = this.camera;
    const near = Math.min(2, Math.max(0.4, subject.radius * NEAR_SHARE));
    if (camera.near !== near) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    camera.layers.mask = view.layers.mask;
    camera.position.copy(this.center);
    camera.quaternion.copy(this.orientation(face));
    camera.updateMatrixWorld();
    const previousTarget = renderer.getRenderTarget();
    const previousFace = renderer.getActiveCubeFace();
    const previousLevel = renderer.getActiveMipmapLevel();
    const previousBackground = scene.background;
    const visible = subject.object.visible;
    const companion = subject.companion?.object;
    const companionVisible = companion?.visible;
    const autoUpdate = scene.matrixWorldAutoUpdate;
    const shadowMap = renderer.shadowMap;
    const mapAutoUpdate = shadowMap.autoUpdate;
    const mapNeedsUpdate = shadowMap.needsUpdate;
    const lights: { shadow: THREE.LightShadow; autoUpdate: boolean; needsUpdate: boolean }[] = [];
    let restore: (() => void) | undefined;
    let release: (() => void) | undefined;
    try {
      // Drawn after the frame's own walk, with every world matrix current: pruned groups brought
      // back are updated by `prune`.
      restore = this.hooks.prune?.(this.center, RANGE);
      scene.matrixWorldAutoUpdate = false;
      scene.background = background;
      subject.object.visible = false;
      if (companion) companion.visible = false;
      // The maps the frame drew stand: they are the light's, not the camera's.
      if (mapAutoUpdate !== undefined) shadowMap.autoUpdate = false;
      if (mapNeedsUpdate !== undefined) shadowMap.needsUpdate = false;
      for (const light of this.hooks.shadowLights()) {
        const shadow = (light as THREE.Light & { shadow?: THREE.LightShadow }).shadow;
        if (shadow === undefined || !light.castShadow) continue;
        lights.push({ shadow, autoUpdate: shadow.autoUpdate, needsUpdate: shadow.needsUpdate });
        shadow.autoUpdate = false;
        shadow.needsUpdate = false;
      }
      renderer.setRenderTarget(this.target, face);
      release = this.hooks.holdUnbuilt?.();
      const before = drawCalls(renderer);
      renderer.render(scene, camera);
      // A renderer that resets its counts at each render has counted this face alone.
      const after = drawCalls(renderer);
      this.info.lastFaceDraws = renderer.info?.autoReset === false ? after - before : after;
    } finally {
      renderer.setRenderTarget(previousTarget, previousFace, previousLevel);
      for (const { shadow, autoUpdate: auto, needsUpdate } of lights) {
        shadow.autoUpdate = auto;
        shadow.needsUpdate = needsUpdate;
      }
      if (mapAutoUpdate !== undefined) shadowMap.autoUpdate = mapAutoUpdate;
      if (mapNeedsUpdate !== undefined) shadowMap.needsUpdate = mapNeedsUpdate;
      subject.object.visible = visible;
      if (companion && companionVisible !== undefined) companion.visible = companionVisible;
      scene.background = previousBackground;
      scene.matrixWorldAutoUpdate = autoUpdate;
      restore?.();
      // Last: it builds what the face held back, and the scene is the frame's again.
      release?.();
    }
  }

  /** Give the map to the subject's reflective materials, including any it has gained since. */
  private assign(): void {
    const subject = this.subject;
    const map = this.filtered;
    if (subject === undefined || map === undefined || !this.ready) return;
    const seen = new Set<THREE.Material>();
    const assignObject = (object: THREE.Object3D) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh !== true) return;
      for (const material of materialsOf(mesh)) {
        seen.add(material);
        const standard = material as THREE.MeshStandardMaterial;
        if (this.assigned.has(standard)) continue;
        // A map of its own (an authored environment) is left alone.
        if (standard.envMap !== null && standard.envMap !== undefined) continue;
        if (!reflectsSurroundings(material)) continue;
        this.assigned.set(standard, standard.envMap ?? null);
        standard.envMap = map;
        standard.needsUpdate = true;
      }
    };
    subject.object.traverse(assignObject);
    subject.companion?.object.traverse(assignObject);
    // Materials the subject has let go of since (a livery changed, a part was replaced).
    for (const [material, previous] of this.assigned) {
      if (seen.has(material)) continue;
      if (material.envMap === map) {
        material.envMap = previous;
        material.needsUpdate = true;
      }
      this.assigned.delete(material);
    }
    this.info.materials = this.assigned.size;
  }

  private release(): void {
    for (const [material, previous] of this.assigned) {
      if (material.envMap !== this.filtered) continue;
      material.envMap = previous;
      material.needsUpdate = true;
    }
    this.assigned.clear();
    this.info.materials = 0;
  }
}

/**
 * Screen-door fades: a level of detail changing hands, or streamed content arriving and leaving,
 * dissolves over a few hundred milliseconds instead of popping (WebGL and WebGPU).
 *
 * A fade draws a mesh with a twin of its material whose fragment shader drops a share of the
 * screen's pixels by a fixed per-pixel threshold (interleaved gradient noise of the pixel's
 * position). The threshold is the same for every mesh, so a level fading out over `t` and the
 * level replacing it fading in over the same `t` drop exactly complementary pixels: each pixel
 * shows one of the two, never both, never neither. Nothing is sorted or blended, depth stays
 * written, and no pass is added; the cost is the second level's draws while a fade runs.
 *
 * Twins are made per material (`material.clone()` keeping its shader hooks, plus the
 * `MOLEN_LOD_FADE` define, so every twin of a material shares one program, built once) and pooled
 * per fade, so a tile's hundreds of meshes fading together use one twin per material they draw
 * with. A twin works out its own fade from the clock as it is drawn (`onBeforeRender`), so a fade
 * moves every frame even where a renderer draws a settled group from a kept list (see
 * group-draw-lists.ts). Shadow maps draw with depth materials, which never discard: a mesh casts
 * its whole shadow through a fade, and a cross-fade casts both levels' union for its length.
 *
 * Programs: the fragment code is added by the renderer's lit-shader hook (`injectLodFade`, called
 * from three/renderer.ts) only where the twin's uniform is present, so materials that never fade
 * keep their programs exactly. A twin's program is built before its first fade through the
 * preparing renderer's `userData.materialReady` (see `markLodFadeVariants`); a mesh whose twin is
 * not built yet, or whose material never takes the hook (a custom fragment node, a material
 * whose own hook does not call the prototype's), changes level at once as before. Readiness is
 * also kept by program: a material made per tile shares its program with every other tile's copy,
 * so once one copy's twin is built the others are ready without a build of their own.
 *
 * Use: `lodFadeReady(roots)` before starting, then `new LodFade('in' | 'out')`, `attach(root)`
 * for each object, and `detach()` once `done()` (or to cut it short). Code that assigns a mesh's
 * material while it may be fading goes through `setLodFadeMaterial`. A level of detail chooses
 * nothing for a camera marked with `keepViewLevels` (reflection-probe.ts's faces).
 *
 * Related: three/renderer.ts (the hook and the variant preparation), worldgen's
 * screen-space-lod.ts (levels of a building cell), terrain's pyramid-stream.ts (tile layers).
 * Gotcha: a fade-in twin at its end still carries the discard, which keeps hidden-surface removal
 * off on GPUs that defer shading; detach promptly once `done()`.
 */
import type * as THREE from 'three';

/** Uniform a fading twin carries: see `lodFadeValue`. */
export const LOD_FADE_UNIFORM = 'molenLodFade';
/** Define that keys a fading twin's program apart from its material's. */
export const LOD_FADE_DEFINE = 'MOLEN_LOD_FADE';
/** How long a fade takes by default, milliseconds. */
export const LOD_FADE_MILLISECONDS = 400;

/** Marks a camera that draws the scene beside the view: see `keepViewLevels`. */
const KEEPS_VIEW_LEVELS: unique symbol = Symbol.for('molen.lod.keepsViewLevels') as never;

/**
 * Mark `camera` as one that draws the scene beside the view rather than as it (a reflection
 * probe's cube faces), and return it. Three updates each level of detail it walks for whatever
 * camera it renders with; one that asks `keepsViewLevels` keeps the level, and the fade, the view
 * chose. Choosing for a probe face (field of view -90, as three's CubeCamera has it, which put
 * every building cell at its coarsest) ended the view's fades under way, and the view's next
 * frame started each again from that coarsest level: every roof near a flown aircraft dissolved
 * in and out together, once a face, until the probe was done.
 */
export function keepViewLevels<T extends THREE.Camera>(camera: T): T {
  (camera as T & { [KEEPS_VIEW_LEVELS]?: true })[KEEPS_VIEW_LEVELS] = true;
  return camera;
}

/** Whether a level of detail leaves its choice as the view made it for `camera`. */
export function keepsViewLevels(camera: THREE.Camera): boolean {
  return (camera as THREE.Camera & { [KEEPS_VIEW_LEVELS]?: true })[KEEPS_VIEW_LEVELS] === true;
}

/** Marks a material whose twin's program was built with the fade code (shared across bundles). */
const CAPABLE: unique symbol = Symbol.for('molen.lodFade.capable') as never;
/** Marks a material whose twin was built without it: it never fades. */
const INCAPABLE: unique symbol = Symbol.for('molen.lodFade.incapable') as never;

type Marked = THREE.Material & { [CAPABLE]?: true; [INCAPABLE]?: true };

interface FadeUniform {
  value: number;
  /** The material the twin was made from. */
  base: THREE.Material;
}

// The lazy WebGPU driver supplies a mask for prepared opaque materials.
// Keep the mask on the twin. Untouched materials need no extra uniform.
export type LodMaskFactory = (
  base: THREE.Material,
  read: (material: THREE.Material | null) => number,
) => unknown;
const maskFactories = new WeakMap<THREE.Material, LodMaskFactory>();

export function prepareLodMask(material: THREE.Material, factory: LodMaskFactory): void {
  if (
    material.transparent ||
    (material as { fragmentNode?: unknown }).fragmentNode ||
    (!(material as THREE.MeshStandardMaterial).isMeshStandardMaterial &&
      !(material as { isMeshStandardNodeMaterial?: boolean }).isMeshStandardNodeMaterial)
  )
    return;
  maskFactories.set(material, factory);
}
// Three can share the probe's compiled graph across all its twins. The current
// draw's material, never the one that happened to compile it, owns the clock.
function maskProgress(material: THREE.Material | null): number {
  return material
    ? (twinFades.get(material)?.value() ?? twinUniforms.get(material)?.value ?? 1)
    : 1;
}
function maskTwin(base: THREE.Material, twin: THREE.Material): void {
  const factory = maskFactories.get(base);
  if (!factory) return;
  (twin as THREE.Material & { maskNode?: unknown }).maskNode = factory(base, maskProgress);
  (base as Marked)[CAPABLE] = true;
}

const GLSL = /* glsl */ `
uniform float ${LOD_FADE_UNIFORM};
// A fixed threshold per pixel (interleaved gradient noise): fading in draws where it is under the
// fade, fading out where it is not, so two levels at the same fade share no pixel.
bool molenLodFadeDrops() {
  float threshold = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
  return ${LOD_FADE_UNIFORM} <= 1.0 ? threshold >= ${LOD_FADE_UNIFORM} : threshold < ${LOD_FADE_UNIFORM} - 2.0;
}
`;

const MAIN = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/;

/**
 * Add the screen-door test to a WebGL shader whose material is a fading twin (it carries the
 * fade uniform), as the first statement of its fragment shader; false where it is not one. Called
 * from the renderer's lit-shader hook for every shader three builds.
 */
export function injectLodFade(shader: THREE.WebGLProgramParametersWithUniforms): boolean {
  const uniform = shader.uniforms[LOD_FADE_UNIFORM] as FadeUniform | undefined;
  if (uniform === undefined || !MAIN.test(shader.fragmentShader)) return false;
  shader.fragmentShader = `${GLSL}\n${shader.fragmentShader.replace(
    MAIN,
    (main) => `${main}\n\tif ( molenLodFadeDrops() ) discard;`,
  )}`;
  (uniform.base as Marked)[CAPABLE] = true;
  return true;
}

/**
 * The shader value for a fade `progress` of 0 to 1: up to 1 a fade in (drawn where the pixel's
 * threshold is under it), from 2 a fade out (drawn where it is not under the progress).
 */
export function lodFadeValue(direction: 'in' | 'out', progress: number): number {
  const t = Math.min(1, Math.max(0, progress));
  return direction === 'in' ? t : 2 + t;
}

/**
 * A twin given back stays out of use this long, ms: a renderer drawing a settled group from a
 * kept list may draw it, with its last value, until that group's next walk (half a second).
 */
const REUSE_AFTER_MS = 1000;

interface PooledTwin {
  twin: THREE.Material;
  /** When it was given back. */
  at: number;
}

/** Free twins of each material, kept for the next fade so their programs stay built. */
const pools = new WeakMap<THREE.Material, PooledTwin[]>();
/** Each twin's uniform, and the version of its material it was copied at. */
const twinUniforms = new WeakMap<THREE.Material, FadeUniform>();
const twinVersions = new WeakMap<THREE.Material, number>();
/** The twin each material keeps for readiness checks (never handed to a fade). */
const probes = new WeakMap<THREE.Material, THREE.Material>();
/** Mesh kinds a material's twin has been built for (see `meshKind`). */
const builtKinds = new WeakMap<THREE.Material, Set<string>>();
/** What each fading mesh drew before its fade, and the fade. */
const fading = new WeakMap<
  THREE.Mesh,
  { fade: LodFade; original: THREE.Material | THREE.Material[] }
>();
/** The fade a twin currently serves. */
const twinFades = new WeakMap<THREE.Material, LodFade>();
/** The WebGL renderer twins are built by, seen in their build hook (for `baseProgram`). */
let builder:
  | { properties?: { get(object: object): { currentProgram?: { cacheKey?: string } } } }
  | undefined;
/**
 * Programs a twin is built for, by the program of the material it was made from and the mesh
 * kind: a material made per tile (a raster tile's own copy of the ground material) builds the
 * same program as every other tile's, so once one is built the rest are ready without asking.
 */
const builtPrograms = new Set<string>();

/** The cache key of the program `material` was last built or drawn with, if known. */
function baseProgram(material: THREE.Material): string | undefined {
  return builder?.properties?.get(material).currentProgram?.cacheKey;
}

/** Copy `base` into `twin` again (a progressive material upgraded in place), keeping its hooks. */
function syncTwin(twin: THREE.Material, base: THREE.Material): void {
  const hook = twin.onBeforeCompile;
  const key = twin.customProgramCacheKey;
  const draw = twin.onBeforeRender;
  twin.copy(base);
  maskTwin(base, twin);
  twin.onBeforeCompile = hook;
  twin.customProgramCacheKey = key;
  twin.onBeforeRender = draw;
  twin.defines = { ...(base.defines ?? {}), [LOD_FADE_DEFINE]: '' };
  twin.name = `${base.name}:lod-fade`;
  twin.needsUpdate = true;
  twinVersions.set(twin, base.version);
}

function makeTwin(base: THREE.Material): THREE.Material {
  const twin = base.clone();
  const uniform: FadeUniform = { value: 1, base };
  const hook = base.onBeforeCompile;
  twin.onBeforeCompile = function (this: THREE.Material, shader, renderer): void {
    shader.uniforms[LOD_FADE_UNIFORM] = uniform;
    builder = renderer as typeof builder;
    hook.call(this, shader, renderer);
  };
  const key = base.customProgramCacheKey.bind(base);
  twin.customProgramCacheKey = (): string => `${key()}|lod-fade`;
  twin.defines = { ...(base.defines ?? {}), [LOD_FADE_DEFINE]: '' };
  twin.name = `${base.name}:lod-fade`;
  // Material.copy leaves a material's own draw hook behind; keep it, then follow the clock.
  const own = Object.hasOwn(base, 'onBeforeRender') ? base.onBeforeRender : undefined;
  twin.onBeforeRender = function (
    this: THREE.Material,
    ...args: Parameters<THREE.Material['onBeforeRender']>
  ): void {
    own?.apply(this, args);
    const fade = twinFades.get(twin);
    if (fade === undefined) return;
    uniform.value = fade.value();
    // Gone: a kept draw list skips it until the owner's next walk restores the material.
    if (uniform.value >= 3) twin.visible = false;
  };
  maskTwin(base, twin);
  twinUniforms.set(twin, uniform);
  twinVersions.set(twin, base.version);
  return twin;
}

function pool(base: THREE.Material): PooledTwin[] {
  let free = pools.get(base);
  if (free === undefined) {
    free = [];
    pools.set(base, free);
    const list = free;
    base.addEventListener('dispose', () => {
      for (const { twin } of list.splice(0)) twin.dispose();
      probes.get(base)?.dispose();
      probes.delete(base);
    });
  }
  return free;
}

function acquireTwin(base: THREE.Material, fade: LodFade): THREE.Material {
  const free = pool(base);
  const now = performance.now();
  const index = free.findIndex((entry) => now - entry.at >= REUSE_AFTER_MS);
  const twin = index >= 0 ? (free.splice(index, 1)[0] as PooledTwin).twin : makeTwin(base);
  if (twinVersions.get(twin) !== base.version) syncTwin(twin, base);
  twin.visible = base.visible;
  twinFades.set(twin, fade);
  const uniform = twinUniforms.get(twin);
  if (uniform !== undefined) uniform.value = fade.value();
  return twin;
}

function releaseTwin(base: THREE.Material, twin: THREE.Material, direction: 'in' | 'out'): void {
  twinFades.delete(twin);
  // Left as the material it gives way to draws: whole after a fade in, gone after a fade out.
  const uniform = twinUniforms.get(twin);
  if (uniform !== undefined) uniform.value = direction === 'in' ? 1 : 3;
  if (direction === 'out') twin.visible = false;
  pool(base).push({ twin, at: performance.now() });
}

/** What decides whether two meshes drawing one material share its program. */
function meshKind(mesh: THREE.Mesh): string {
  const instanced = mesh as THREE.InstancedMesh;
  const attributes = mesh.geometry.attributes;
  return [
    instanced.isInstancedMesh === true,
    instanced.isInstancedMesh === true && instanced.instanceColor !== null,
    mesh.receiveShadow,
    attributes.color?.itemSize === 4,
    attributes.tangent !== undefined,
    attributes.uv1 !== undefined,
  ].join('|');
}

function materialsOf(mesh: THREE.Mesh): THREE.Material[] {
  const state = fading.get(mesh);
  const material = state?.original ?? mesh.material;
  return Array.isArray(material) ? material : [material];
}

function fadeable(material: THREE.Material): boolean {
  if ((material as Marked)[INCAPABLE] === true) return false;
  if (maskFactories.has(material)) return true;
  // Unprepared node materials do not have a GLSL build hook.
  return (material as { isNodeMaterial?: boolean }).isNodeMaterial !== true;
}

/** Options for `lodFadeReady`. */
export interface LodFadeReadyOptions {
  /**
   * Leave out meshes that can never fade (default false): ones no preparing renderer prepared
   * (no `userData.materialReady`, as for meshes added to an object after it was prepared) whose
   * program no other mesh has built a twin for, and materials whose build does not take the
   * fade code. Attach with `builtOnly`, and such a mesh draws whole through the fade.
   */
  skipUnfadeable?: boolean;
}

/**
 * Whether every mesh shown under `roots` can fade now: each material has a twin whose program is
 * built for a mesh of its kind, with the fade code in it. Where one is not built, asking starts
 * its build (through the mesh's `userData.materialReady`, which a preparing renderer installs on
 * meshes marked by `markLodFadeVariants`), and the answer is false until it is. Ask early, once an
 * object is prepared, and its twins are built by the time it changes level.
 *
 * A mesh hidden under a root (by its own flag or a descendant's, not the root's: a layer about to
 * fade in is hidden until it does) starts its builds but does not hold the answer back. A tile
 * keeps its night lights or a level of detail's other levels hidden, often never drawn and so
 * never built, and counting them kept whole passes from ever fading. One shown during a fade
 * without its twin draws whole until the fade ends, as every mesh did before fades.
 */
export function lodFadeReady(
  roots: THREE.Object3D | readonly THREE.Object3D[],
  options: LodFadeReadyOptions = {},
): boolean {
  let ready = true;
  const list = Array.isArray(roots)
    ? (roots as readonly THREE.Object3D[])
    : [roots as THREE.Object3D];
  const visit = (object: THREE.Object3D, shown: boolean): void => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh === true) {
      const state = meshReady(mesh);
      if (shown && (state === 'pending' || (state === 'never' && options.skipUnfadeable !== true)))
        ready = false;
    }
    for (const child of object.children) visit(child, shown && child.visible);
  };
  for (const root of list) visit(root, true);
  return ready;
}

/** Whether every material of `mesh` has a twin built for a mesh of its kind. */
function twinsBuilt(mesh: THREE.Mesh): boolean {
  const shape = meshKind(mesh);
  return materialsOf(mesh).every(
    (material) => builtKinds.get(material)?.has(`${shape}@${material.version}`) === true,
  );
}

/** The mesh whose build of a probe is under way, by probe and mesh kind. */
const askers = new WeakMap<THREE.Material, Map<string, THREE.Mesh>>();

/**
 * Ask for `probe` to be built for meshes of `kind`, once: a preparing renderer builds a variant
 * per mesh that asks, and a forest's thousand batches of one material, all asking, queued a
 * thousand builds of one program, which held each other back for many seconds. Every other mesh
 * of the kind asks through the first, until its build is done or it is disposed (its mesh or
 * geometry, as the renderer itself watches).
 */
function askOnce(
  probe: THREE.Material,
  kind: string,
  mesh: THREE.Mesh,
  ask: (material: THREE.Material) => boolean,
): boolean {
  let byKind = askers.get(probe);
  if (byKind === undefined) {
    byKind = new Map();
    askers.set(probe, byKind);
  }
  const first = byKind.get(kind);
  const via = first ?? mesh;
  const viaAsk =
    via === mesh ? ask : (via.userData.materialReady as (m: THREE.Material) => boolean);
  const built = viaAsk(probe);
  if (built) {
    if (first !== undefined) byKind.delete(kind);
    return true;
  }
  if (first === undefined) {
    byKind.set(kind, mesh);
    const kinds = byKind;
    const targets = [mesh, mesh.geometry] as unknown as THREE.EventDispatcher<{
      dispose: object;
    }>[];
    const forget = (): void => {
      for (const target of targets) target.removeEventListener('dispose', forget);
      if (kinds.get(kind) === mesh) kinds.delete(kind);
    };
    for (const target of targets) target.addEventListener('dispose', forget);
  }
  return false;
}

/**
 * Whether `mesh` can fade now, starting the builds it lacks: `pending` while a build is under way,
 * `never` where none can be made (see `LodFadeReadyOptions.skipUnfadeable`).
 */
function meshReady(mesh: THREE.Mesh): 'ready' | 'pending' | 'never' {
  if (fading.has(mesh)) return 'pending';
  let pending = false;
  let never = false;
  const shape = meshKind(mesh);
  for (const material of materialsOf(mesh)) {
    // A progressive material upgraded in place (a texture arrived) builds another program.
    const kind = `${shape}@${material.version}`;
    if (builtKinds.get(material)?.has(kind) === true) continue;
    if (!fadeable(material)) {
      never = true;
      continue;
    }
    const program = baseProgram(material);
    if (program !== undefined && builtPrograms.has(`${program}#${shape}`)) {
      (material as Marked)[CAPABLE] = true;
      recordKind(material, kind);
      continue;
    }
    const ask = mesh.userData.materialReady as ((m: THREE.Material) => boolean) | undefined;
    if (ask === undefined) {
      never = true;
      continue;
    }
    let probe = probes.get(material);
    if (probe === undefined) {
      probe = makeTwin(material);
      probes.set(material, probe);
      pool(material);
    } else if (twinVersions.get(probe) !== material.version) syncTwin(probe, material);
    if (!askOnce(probe, kind, mesh, ask)) {
      pending = true;
      continue;
    }
    if ((material as Marked)[CAPABLE] !== true) {
      // Built, and the hook never saw it: this material cannot fade.
      (material as Marked)[INCAPABLE] = true;
      never = true;
      continue;
    }
    recordKind(material, kind);
    if (program !== undefined) builtPrograms.add(`${program}#${shape}`);
  }
  return pending ? 'pending' : never ? 'never' : 'ready';
}

function recordKind(material: THREE.Material, kind: string): void {
  let kinds = builtKinds.get(material);
  if (kinds === undefined) {
    kinds = new Set();
    builtKinds.set(material, kinds);
  }
  kinds.add(kind);
}

/**
 * Ask a preparing renderer to track material variants for every mesh under `root`, so a fade can
 * build its twins ahead (see `lodFadeReady`). Call before the object is prepared.
 */
export function markLodFadeVariants(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh === true) mesh.userData.materialVariants ??= [mesh.material];
  });
}

/** The material a mesh draws with outside any fade (its own when it is not fading). */
export function lodFadeOriginal(mesh: THREE.Mesh): THREE.Material | THREE.Material[] {
  return fading.get(mesh)?.original ?? mesh.material;
}

/**
 * Give `mesh` `material` (or a list): at once when it is not fading, else as the material its fade
 * returns it to, drawing the fade's twin of it meanwhile (or, where that twin is not built for
 * the mesh, leaving the fade and drawing `material` whole).
 */
export function setLodFadeMaterial(
  mesh: THREE.Mesh,
  material: THREE.Material | THREE.Material[],
): void {
  const state = fading.get(mesh);
  if (state === undefined) {
    mesh.material = material;
    return;
  }
  // A material whose twin was never built for this mesh would build mid-frame: the mesh leaves
  // its fade and draws the material whole.
  const kind = meshKind(mesh);
  const built = (Array.isArray(material) ? material : [material]).every(
    (m) => !fadeable(m) || builtKinds.get(m)?.has(`${kind}@${m.version}`) === true,
  );
  if (!built) {
    state.fade.release(mesh);
    mesh.material = material;
    return;
  }
  state.original = material;
  mesh.material = state.fade.twinFor(material);
}

/** Whether `mesh` is drawn by a fade now. */
export function isLodFading(mesh: THREE.Mesh): boolean {
  return fading.has(mesh);
}

/**
 * One fade: every mesh attached to it dissolves in (or out) together over `durationMs` from
 * `startMs`. Two fades of opposite directions with the same start and length are exact
 * complements.
 */
export class LodFade {
  private readonly twins = new Map<THREE.Material, THREE.Material>();
  private readonly meshes = new Set<THREE.Mesh>();
  /** Fades that drop to fully drawn while this one is held (see `holdWhile`). */
  private hold: (() => boolean) | undefined;

  constructor(
    readonly direction: 'in' | 'out',
    readonly startMs: number = performance.now(),
    readonly durationMs: number = LOD_FADE_MILLISECONDS,
  ) {}

  /** 0 at the start, 1 once done. */
  progress(nowMs: number = performance.now()): number {
    if (!(this.durationMs > 0)) return 1;
    return Math.min(1, Math.max(0, (nowMs - this.startMs) / this.durationMs));
  }

  done(nowMs: number = performance.now()): boolean {
    return this.progress(nowMs) >= 1;
  }

  /** The shader value now (`lodFadeValue`); fully drawn while held. */
  value(nowMs: number = performance.now()): number {
    if (this.hold?.() === true) return this.direction === 'in' ? 1 : 2;
    return lodFadeValue(this.direction, this.progress(nowMs));
  }

  /**
   * Draw fully while `held()` is true: a level fading out stays whole while the level replacing it
   * is not on screen (a renderer still preparing it can hold it back).
   */
  holdWhile(held: () => boolean): this {
    this.hold = held;
    return this;
  }

  /** This fade's twin of `material` (or of each in a list). */
  twinFor(material: THREE.Material | THREE.Material[]): THREE.Material | THREE.Material[] {
    if (Array.isArray(material)) return material.map((m) => this.twinOf(m));
    return this.twinOf(material);
  }

  private twinOf(material: THREE.Material): THREE.Material {
    if (!fadeable(material)) return material;
    let twin = this.twins.get(material);
    if (twin === undefined) {
      twin = acquireTwin(material, this);
      this.twins.set(material, twin);
    }
    return twin;
  }

  /**
   * Draw every mesh under `root` with this fade's twins until `detach`. A mesh hidden under the
   * root whose twins are not built keeps its own material (see `lodFadeReady`): shown during the
   * fade, it draws whole rather than building a program in the middle of a frame. With
   * `builtOnly`, so does every mesh whose twins are not built (after `lodFadeReady` with
   * `skipUnfadeable`).
   */
  attach(root: THREE.Object3D, options: { builtOnly?: boolean } = {}): this {
    const visit = (object: THREE.Object3D, shown: boolean): void => {
      const mesh = object as THREE.Mesh;
      if (
        mesh.isMesh === true &&
        !fading.has(mesh) &&
        ((shown && options.builtOnly !== true) || twinsBuilt(mesh))
      ) {
        const original = mesh.material;
        fading.set(mesh, { fade: this, original });
        this.meshes.add(mesh);
        mesh.material = this.twinFor(original);
      }
      for (const child of object.children) visit(child, shown && child.visible);
    };
    visit(root, true);
    return this;
  }

  /**
   * Return the meshes under `root` to their own materials ahead of the rest (an object leaving
   * before its fade ends); the twins stay with the fade until `detach`.
   */
  release(root: THREE.Object3D): void {
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      const state = mesh.isMesh === true ? fading.get(mesh) : undefined;
      if (state?.fade !== this) return;
      mesh.material = state.original;
      fading.delete(mesh);
      this.meshes.delete(mesh);
    });
  }

  /** Return every mesh to its own material and the twins to their pools. */
  detach(): void {
    for (const mesh of this.meshes) {
      const state = fading.get(mesh);
      if (state?.fade !== this) continue;
      mesh.material = state.original;
      fading.delete(mesh);
    }
    this.meshes.clear();
    for (const [base, twin] of this.twins) releaseTwin(base, twin, this.direction);
    this.twins.clear();
    this.hold = undefined;
  }

  /** Meshes drawn by this fade now. */
  get size(): number {
    return this.meshes.size;
  }
}

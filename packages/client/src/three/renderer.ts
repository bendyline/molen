import type { Quat, SkyData, Vec3, WeatherData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { type FrameAdmissionOptions, FrameAdmissionQueue } from '../frame-admission';
import { type SkyStar, SkyVisual } from '../sky/visual';
import type { CloudPeak } from '../weather/cloud-formations';
import {
  type CloudShadowUniforms,
  createCloudShadowUniforms,
  installWebGlCloudShadows,
} from '../weather/cloud-shadows';
import type { SheetMaterialFactory } from '../weather/cloud-sheets';
import { type CloudQuality, CloudTextures, type CloudUniforms } from '../weather/clouds';
import {
  CLEAR_CLOUD_LIGHT,
  type CloudLight,
  type CloudLightGains,
  cloudExposure,
  cloudLight,
  cloudLightGains,
} from '../weather/light';
import { cloudNoise } from '../weather/noise';
import {
  createSnowCoverUniforms,
  injectSnowCover,
  type SnowCoverUniforms,
  writeSnowCover,
} from '../weather/snow-cover';
import { WeatherVisual } from '../weather/visual';
import { injectAmbientShare } from './ambient-share';
import { canvasDepthIsFloat } from './canvas-depth';
import { FloatDepthTarget } from './depth-target';
import { applyEnvironment, defaultEnvironment, findEnvironmentRig } from './environment';
import { FarShadow, type FarShadowInfo, type FarShadowView } from './far-shadow';
import {
  type BloomSettings,
  type ContactShadowSettings,
  type FrameContactShadows,
  type FrameEffectSettings,
  FrameEffects,
  OCCLUSION_DEFAULTS,
  resolveBloom,
  resolveContactShadows,
} from './frame-effects';
import {
  createGpuFrameTimer,
  type GpuFrameTimer,
  type GpuFrameTimerOptions,
} from './gpu-frame-timer';
import { type GradeSettings, gradeIsNeutral, resolveGrade } from './grade';
import { type GroupDrawListInfo, GroupDrawLists } from './group-draw-lists';
import {
  createHazeUniforms,
  type HazeSettings,
  type HazeUniforms,
  injectHaze,
  resolveHaze,
  writeFogTop,
  writeHaze,
} from './haze';
import { HiddenCulling, type HiddenCullingInfo, type ListedDraws } from './hidden-culling';
import { injectLampField, LampField } from './lamp-field';
import { type LensFrame, LensPass, type LensSettings, lensIsNeutral, resolveLens } from './lens';
import { injectLodFade, type LodMaskFactory, lodFadeOriginal, prepareLodMask } from './lod-fade';
import { centroidLogDepth } from './log-depth';
import {
  NEAR_SHADOW_SIZE,
  NearShadow,
  type NearShadowInfo,
  type NearShadowView,
} from './near-shadow';
import {
  createNightUniforms,
  type NightState,
  type NightUniforms,
  writeNightUniforms,
} from './night';
import {
  ReflectionProbe,
  type ReflectionProbeDriver,
  type ReflectionProbeInfo,
  type ReflectionSubject,
} from './reflection-probe';
import {
  boxOutsideView,
  RENDER_BOUNDS,
  RENDER_BOUNDS_STALE,
  RENDER_MATRICES_STALE,
  type ViewDepth,
  viewProjection,
} from './render-bounds';
import { installRendererListenerRelease } from './renderer-listeners';
import {
  injectScreenReflections,
  releaseReflectivePrograms,
  resolveScreenReflections,
  type ScreenReflectionSettings,
  ScreenReflections,
  screenReflectionsCompile,
} from './screen-reflections';
import {
  focusDirectionalShadow,
  SHADOW_MAP_SIZE,
  type ShadowFocus,
  type ShadowQuality,
  shadowHoldMs,
} from './shadow-focus';
import { castFor, installShadowOnly } from './shadow-only';
import { installDepthOnlyShadowMaps } from './shadow-target';
import {
  createWebGlReflectionProbeDriver,
  createWebGlSkyReflectionFilter,
  luminance,
  mirroredSky,
  reflectionStateFromLights,
  type SkyReflectionFilter,
  type SkyReflectionState,
  SkyReflections,
} from './sky-reflections';
import { type SmallCasterMap, SmallCasters, type SmallCastersInfo } from './small-casters';
import {
  injectSubjectShadow,
  type ShadowSubject,
  SubjectShadow,
  type SubjectShadowInfo,
  type SubjectShadowView,
} from './subject-shadow';
import { createSunSoftUniforms, injectSunShadow, SUN_WIDTH } from './sun-shadow';
import { armUploadRelease, releaseUploaded } from './upload-release';
import type { AmbientOcclusionOptions, WebGpuAmbientOcclusion } from './webgpu-ambient-occlusion';
import { createWebGpuFrameTimer } from './webgpu-frame-timer';
import type { WebGpuSceneOptimizer } from './webgpu-scene-optimizer';

export type RendererBackend = 'webgl' | 'webgpu';
export type RendererBackendPreference = 'auto' | RendererBackend;
export type ThreeRenderer = THREE.WebGLRenderer | WebGPURenderer;

/**
 * What WebGPU builds as node materials and nodes where WebGL hooks its GLSL programs: the cloud
 * deck and sheets, and the effects every lit material takes. Loaded with the WebGPU backend only;
 * WebGL's halves are clouds.ts, cloud-sheets.ts, cloud-shadows.ts, snow-cover.ts, lamp-field.ts,
 * lod-fade.ts and haze.ts.
 */
interface WebGpuMaterialHooks {
  /** The cloud deck (webgpu-clouds.ts). */
  cloudMaterial(uniforms: CloudUniforms, textures: CloudTextures): THREE.Material;
  /** The middle and high cloud sheets (webgpu-cloud-sheets.ts). */
  sheetMaterial: SheetMaterialFactory;
  /** Cloud shadows on every lit material (webgpu-clouds.ts). */
  installCloudShadows(uniforms: CloudShadowUniforms): void;
  /** Lying snow on marked materials (webgpu-snow-cover.ts). */
  installSnowCover(uniforms: SnowCoverUniforms): void;
  /** Street lamps and beams on every lit material (webgpu-lamp-field.ts). */
  installLampField(field: LampField, scene: THREE.Scene): void;
  /** Aerial perspective as the scene's fog node; returns the per-frame update (webgpu-haze.ts). */
  installHaze(scene: THREE.Scene, uniforms: HazeUniforms): () => void;
  /** Screen-door masks for fading levels of detail (webgpu-driver.ts). */
  lodMask: LodMaskFactory;
}

interface InitializedRenderer {
  three: ThreeRenderer;
  backend: RendererBackend;
  optimizer?: WebGpuSceneOptimizer;
  reflectionFilter?: SkyReflectionFilter;
  /** Makes the reflection probe's backend half when a subject first needs it (WebGPU). */
  reflectionProbe?: () => ReflectionProbeDriver;
  materialHooks?: WebGpuMaterialHooks;
  /** The WebGPU adapter is a fallback (software) adapter; see Renderer.softwareRasterizer. */
  softwareAdapter?: boolean;
}

/** Renderer strings of the software rasterizers browsers fall back to (see softwareRasterizer). */
const SOFTWARE_RASTERIZER = /swiftshader|llvmpipe|softpipe|lavapipe|basic render driver/i;
/** How long the lights gathered for warm-up builds stand, ms (see `sceneLights`). */
const LIGHTS_REFRESH_MS = 250;
/**
 * Main-thread time, ms, a reflection face may spend after drawing on building what it held back
 * (see `holdUnbuiltCaptures`). A material whose program three has is a fraction of a millisecond;
 * a new program a few, its link then running in parallel.
 */
const CAPTURE_BUILD_MS = 3;
/** How often a group seen only by a shadow map has its levels of detail chosen again, ms. */
const SHADOW_LOD_MS = 500;
/**
 * A standing focused shadow map (see `focusedShadowDue`) is drawn again once its focus is this
 * share of its half-width from where it was drawn, or needs less than this share of it. The map
 * hands over to the far map over its outer fifth, so a focus this far off its middle still has
 * the map under everything near it.
 */
const HELD_SHADOW_DRIFT = 0.06;
const HELD_SHADOW_SHRINK = 0.7;
/** And once the sun has moved this far, radians (0.2 degrees), as the far map is. */
const HELD_SHADOW_SUN_TURN = 0.0035;

/** The near map is drawn only where its texels are at most this share of the focused map's. */
const NEAR_SHADOW_GAIN = 0.8;

/** A focused sun map standing between drawings, as it was last drawn. */
interface HeldShadow {
  /** `performance.now()` of the drawing. */
  at: number;
  /** Its focus, absolute world coordinates. */
  center: [number, number, number];
  /** Half-width of the box drawn, meters. */
  radius: number;
  /** Toward the sun. */
  direction: THREE.Vector3;
  /** The world origin its matrix is relative to. */
  origin: [number, number, number];
  mapSize: number;
  /** Drawn for a sun that gave no light: drawn again when it does. */
  dark: boolean;
}
const cullMatrix = new THREE.Matrix4();
const cullBox = new THREE.Box3();
const drawingBuffer = new THREE.Vector2();
/** Frames (render groups' parents) whose world matrix a culling pass has brought up to date. */
const cullFrames = new WeakMap<THREE.Object3D, number>();
let cullPass = 0;

/** Whether anything at or under `object` would be drawn: a host's empty group of pins has not. */
function drawsAnything(object: THREE.Object3D): boolean {
  if (!object.visible) return false;
  const drawn = object as THREE.Object3D & {
    isMesh?: boolean;
    isSprite?: boolean;
    isLine?: boolean;
    isPoints?: boolean;
  };
  if (drawn.isMesh || drawn.isSprite || drawn.isLine || drawn.isPoints) return true;
  return object.children.some(drawsAnything);
}

/** Whether `group` is under `scene`: a group its owner has detached keeps its parent. */
function groupInScene(group: THREE.Object3D, scene: THREE.Object3D): boolean {
  for (let cursor: THREE.Object3D | null = group.parent; cursor !== null; cursor = cursor.parent)
    if (cursor === scene) return true;
  return false;
}

/** A WebGPU adapter that rasterizes on the CPU, by its own flag or its description. */
function softwareAdapter(adapter: GPUAdapter): boolean {
  const legacy = adapter as GPUAdapter & { isFallbackAdapter?: boolean };
  const info = (adapter as GPUAdapter & { info?: Partial<Record<string, unknown>> }).info;
  const described = [info?.vendor, info?.architecture, info?.device, info?.description]
    .filter((part): part is string => typeof part === 'string')
    .join(' ');
  return (
    legacy.isFallbackAdapter === true ||
    info?.isFallbackAdapter === true ||
    SOFTWARE_RASTERIZER.test(described)
  );
}

/** What a WebGL context says draws it, unmasked when the browser exposes that; '' when it says nothing. */
function contextRendererName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  try {
    const debug = gl.getExtension?.('WEBGL_debug_renderer_info');
    const name: unknown = gl.getParameter?.(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    return typeof name === 'string' ? name : '';
  } catch {
    return '';
  }
}

/** A WebGL context drawn by a software rasterizer, by its unmasked renderer string when exposed. */
function softwareContext(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  return SOFTWARE_RASTERIZER.test(contextRendererName(gl));
}

export interface RendererOptions {
  /** Shared procedural sky/ground reflections for PBR materials. Default false; Earth viewers enable it. */
  reflections?: boolean;
  admission?: FrameAdmissionOptions;
  /**
   * Which graphics backend to use. Defaults to `'auto'`: probe WebGPU, fall back to WebGL.
   * `'webgl'` skips the probe entirely — pin it when the pixels must be reproducible.
   * `'webgpu'` is strict and never silently falls back.
   */
  backend?: RendererBackendPreference;
  /**
   * How long the WebGPU probe may take before `'auto'` gives up and uses WebGL (default 5000ms;
   * 0 or Infinity waits forever). A context can advertise `navigator.gpu` and then never settle
   * its initialization — headless software rendering does exactly this — and without a bound the
   * page hangs with no error rather than falling back. `'webgpu'` rejects on timeout instead.
   */
  backendProbeTimeoutMs?: number;
  /** Persistent instance buffers and managed tile command caches. Defaults to true on WebGPU. */
  optimizeWebGpu?: boolean;
  /**
   * Leave bounded render groups out of camera walks they cannot contribute to. WebGL also
   * culls per shadow pass. WebGPU keeps all casters on shadow refresh frames. Default
   * true; false walks every group every frame, for comparison.
   */
  cullRenderGroups?: boolean;
  /**
   * WebGL, with `cullRenderGroups`: draw a settled render group in view from the list of draws
   * three last made of it, instead of walking everything in it every frame. Three walks the
   * group again at least every half second, sooner as the camera moves, every frame within
   * 250 m, and at once when its content changes (group-draw-lists.ts). Default true; false walks
   * every group in view every frame, for comparison.
   */
  listRenderGroups?: boolean;
  /**
   * WebGL, with `cullRenderGroups`: leave out what stands wholly behind the solids that render
   * groups state (`RENDER_SOLIDS`, such as buildings' outlines), and draw only the parts in sight
   * of meshes that say which triangles stand where (`RENDER_PARTS`). Shadow maps still get every
   * caster (hidden-culling.ts). Default true; false draws all of it, for comparison.
   */
  cullHidden?: boolean;
  /**
   * Let the sun's focused shadow map stand between drawings while its texels are coarse
   * (a high view; see `shadowHoldMs`) or its sun gives no light (night), instead of drawing it
   * every frame. Default true; false draws it every frame, for comparison.
   */
  holdShadows?: boolean;
  /** Device loss requires a new viewer/canvas. Auto fallback applies during initialization. */
  onDeviceLost?: (reason: string) => void;
  canvas?: HTMLCanvasElement | OffscreenCanvas;
  width?: number;
  height?: number;
  pixelRatio?: number;
  antialias?: boolean;
  /** WebGL only. WebGPU presentation does not preserve the drawing buffer between frames. */
  preserveDrawingBuffer?: boolean;
  powerPreference?: 'default' | 'high-performance' | 'low-power';
  /**
   * Depth precision for large view ranges. WebGPU reverses its floating-point depth buffer. WebGL
   * reverses the canvas's depth buffer where it is floating point. Where it is fixed point (most
   * desktop GPUs), reversing it gains nothing, so the frame is drawn into a target of the
   * renderer's own with a floating-point depth buffer and copied to the canvas (depth-target.ts);
   * only a context that can build neither draws with logarithmic depth.
   */
  reverseDepthBuffer?: boolean;
  /**
   * WebGL with `reverseDepthBuffer`: draw every frame into the renderer's own target
   * (depth-target.ts), and ask for a canvas without samples, which only receives the finished
   * picture. For a host whose frames nearly all have screen effects or the lens, which need that
   * target: a canvas that keeps the samples it was asked for holds them unused beside it (some
   * 90 MB at 2560 x 1440). Default false: a canvas with float depth is drawn to directly until an
   * effect needs otherwise.
   */
  offscreenFrame?: boolean;
  /** Compatibility fallback for large view ranges; costs early-fragment performance. */
  logarithmicDepthBuffer?: boolean;
  cameraNear?: number;
  cameraFar?: number;
  /** Optional automatic large-world origin rebasing driven by camera movement. */
  autoWorldOrigin?: AutoWorldOriginOptions;
  /** Background clear color, default a mid grey. */
  clearColor?: string;
  /**
   * WebGL only: `dispose()` also releases the GL context (`forceContextLoss`). Browsers cap live
   * contexts per page (Chromium keeps 16), so a single-page host that mounts and unmounts viewers
   * should enable this; each mount then needs a fresh canvas, because a lost context stays
   * attached to its canvas. Default false keeps a canvas reusable after dispose.
   */
  releaseContextOnDispose?: boolean;
  /**
   * WebGL only: free the arrays of attributes their builders marked upload-only
   * (`markUploadOnly`) once this renderer has uploaded them, and note where it uploaded those
   * marked recoverable, so that they can be freed and read back. Default false, which keeps every
   * array as three does. The Earth view turns it on: the data stays on the GPU, but after a lost
   * graphics context is restored those meshes must be built again, since nothing is left to
   * upload. See upload-release.ts.
   */
  releaseUploadedGeometry?: boolean;
  /**
   * Stars for every sky, e.g. `decodeStarCatalog` of the `molen.sky` content pack's `stars.bin`.
   * Without a catalog, skies show no stars; `setStarCatalog` supplies one later.
   */
  stars?: readonly SkyStar[];
}

export interface AutoWorldOriginOptions {
  /** Rebase after the camera moves farther than this world-space distance from the current origin. */
  threshold: number;
  /** Snap the new origin to this grid size; omitted means use the exact camera position. */
  gridSize?: number;
  /** Include vertical movement in the threshold and new origin. Defaults to horizontal XZ only. */
  includeY?: boolean;
}

export interface CameraPose {
  position: Vec3;
  /** Either a look-at target or an explicit rotation quaternion. */
  lookAt?: Vec3;
  rotation?: Quat;
}

/** The framing for the orthographic top-down camera: where it looks and how much it covers. */
export interface TopDownOrtho {
  /** World XZ the camera centers on. */
  center: [number, number];
  /** Vertical world extent the viewport covers. */
  viewHeight: number;
  /** Camera height above the ground (for depth ordering). */
  cameraHeight?: number;
  rotationDeg?: number;
}

/** Orthographic half-extents for a vertical view extent at an aspect ratio (pure; testable). */
export function orthoFrustum(viewHeight: number, aspect: number): { halfW: number; halfH: number } {
  if (!Number.isFinite(viewHeight) || viewHeight <= 0) {
    throw new Error('viewHeight must be finite and positive');
  }
  if (!Number.isFinite(aspect) || aspect <= 0)
    throw new Error('aspect must be finite and positive');
  const halfH = viewHeight / 2;
  return { halfW: halfH * aspect, halfH };
}

/** Pure automatic-origin policy, exported so hosts can predict and test rebases without WebGL. */
export function nextWorldOrigin(
  current: Vec3,
  cameraPosition: Vec3,
  options: AutoWorldOriginOptions,
): Vec3 | undefined {
  if (!Number.isFinite(options.threshold) || options.threshold <= 0) {
    throw new Error('automatic world-origin threshold must be finite and positive');
  }
  if (
    options.gridSize !== undefined &&
    (!Number.isFinite(options.gridSize) || options.gridSize <= 0)
  ) {
    throw new Error('automatic world-origin gridSize must be finite and positive');
  }
  if (!current.every(Number.isFinite) || !cameraPosition.every(Number.isFinite)) {
    throw new Error('automatic world-origin positions must contain finite numbers');
  }
  const dx = cameraPosition[0] - current[0];
  const dy = options.includeY === true ? cameraPosition[1] - current[1] : 0;
  const dz = cameraPosition[2] - current[2];
  if (Math.hypot(dx, dy, dz) <= options.threshold) return undefined;
  const snap = (value: number): number =>
    options.gridSize === undefined
      ? value
      : Math.round(value / options.gridSize) * options.gridSize;
  return [
    snap(cameraPosition[0]),
    options.includeY === true ? snap(cameraPosition[1]) : current[1],
    snap(cameraPosition[2]),
  ];
}

/**
 * Bound one step of the WebGPU probe. A step that never settles is not hypothetical: a headless
 * context can advertise `navigator.gpu`, hand back no adapter, and leave three's init pending
 * forever, which shows up as a page that renders nothing and reports nothing. `disposeLate`
 * releases a result that arrives after we gave up, so a slow success cannot leak a GPU device.
 */
async function withProbeTimeout<T>(
  pending: Promise<T>,
  ms: number,
  step: string,
  disposeLate?: (value: T) => void,
): Promise<T> {
  if (!Number.isFinite(ms) || ms <= 0) return pending;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expiry = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`WebGPU ${step} did not settle within ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([pending, expiry]);
  } catch (error) {
    // Whatever the race outcome, the original promise still owns its result; adopt it so a late
    // rejection is not unhandled and a late success is disposed rather than orphaned.
    void pending.then(
      (value) => disposeLate?.(value),
      () => {},
    );
    throw error;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Thin wrapper over the three.js renderer + scene + camera. The engine owns the single
 * construction path so capture settings (pixel ratio, AA, tone mapping) are deterministic.
 * The `backend` option selects WebGPU or WebGL — see docs-src/guide/rendering-backends.md.
 */
export class Renderer {
  readonly admission: FrameAdmissionQueue;
  private readonly preparedResources = new WeakMap<
    object,
    { version: number; promise: Promise<unknown> }
  >();
  private warmupTarget: THREE.WebGLRenderTarget | undefined;
  private warmupMaterial: THREE.MeshBasicMaterial | undefined;
  private readonly warmedPrograms = new WeakMap<THREE.Material, Map<string, Promise<unknown>>>();
  private readonly warmedMeshes = new WeakMap<THREE.Mesh, Promise<unknown>>();
  /** Per material, one prepared mesh of each kind it draws; see `prepareMaterialChange`. */
  private readonly materialMeshes = new WeakMap<THREE.Material, Map<string, WeakRef<THREE.Mesh>>>();
  /**
   * The render groups that have a parent now. Each joins as it is added to one and leaves as it
   * is removed, so the walks below touch only groups in use. They used to walk a weak reference
   * to every group ever made and dereference each one, every frame, to find the ones still
   * there; and what a frame has dereferenced the browser does not collect in that frame, so a
   * group taken out of the scene for good (an evicted terrain tile, with everything in it) was
   * never collected while frames kept coming.
   */
  private readonly renderGroups = new Set<THREE.Object3D>();
  private readonly groupAdded = (event: { target: THREE.Object3D }): void => {
    this.renderGroups.add(event.target);
  };
  private readonly groupRemoved = (event: { target: THREE.Object3D }): void => {
    this.renderGroups.delete(event.target);
    this.drawLists?.forget(event.target);
    this.hiddenCulling?.forget(event.target);
  };
  /**
   * Kept draw lists for render groups in view (WebGL; see `listRenderGroups`), from the first
   * render group made: a viewer without one has nothing of them in its scene.
   */
  private drawLists: GroupDrawLists | undefined;
  private listGroups = false;
  /** What leaves out the draws hidden behind solids (WebGL; see `cullHidden`). */
  private hiddenCulling: HiddenCulling | undefined;
  /** The frame's own draw list is the next one three hands its shadow pass. */
  private hiddenArmed = false;
  /** The render groups in view this frame, and their bounds in the world. */
  private readonly groupsInView: THREE.Object3D[] = [];
  private readonly boundsInView: THREE.Box3[] = [];
  /** Groups left out of the scene walk under way, to show again when it ends. */
  private readonly culledGroups: THREE.Object3D[] = [];
  private cullGroups = false;
  /** `holdShadows`: the focused sun map may stand between drawings. */
  private holdShadows = false;
  private releaseShadowCulling: (() => void) | undefined;
  private releaseShadowOnly: (() => void) | undefined;
  private releaseContextRestore?: () => void;
  /** The scene's visible lights for warm-up builds, gathered once between rendered frames. */
  private preparationLights: THREE.Object3D[] | undefined;
  /** Every light the last walk of the scene found on show, and when it was (see `sceneLights`). */
  private foundLights: THREE.Object3D[] | undefined;
  private foundLightsChildren = -1;
  private foundLightsAt = Number.NEGATIVE_INFINITY;
  /**
   * Per mesh, builds of the materials it swaps to itself (`null`: prepared with the mesh); see
   * `prepareVariants`.
   */
  private readonly warmedVariants = new WeakMap<
    THREE.Mesh,
    Map<THREE.Material, Promise<unknown> | null>
  >();
  private readonly variantInterests = new WeakMap<THREE.Mesh, WarmupInterest>();
  /**
   * Per material, by `programKind` and program state, its programs for a reflection face's target
   * while they link, and `true` once they have (see `holdUnbuiltCaptures`), with the material's
   * version they were built for: a texture arriving later changes the program (a streamed
   * storefront's glass gained its map, and the next face linked it mid-draw, 214 ms). Except for
   * a material three draws in two passes, whose version it bumps twice a draw (see
   * `captureVersion`).
   */
  private readonly capturePrograms = new WeakMap<
    THREE.Material,
    Map<string, { version: number; programs: Set<WebGlProgramHandle> | true }>
  >();
  private readonly warmups = new WeakMap<Promise<unknown>, Warmup>();
  /** Deferred meshes whose preparation has not settled, with the interest that can promote it. */
  private readonly deferredMeshes = new WeakMap<THREE.Object3D, WarmupInterest>();
  private readonly guardedLods = new WeakSet<THREE.LOD>();
  /** Children of a geometry-switch LOD that the preparation guard hid, to show again when ready. */
  private readonly heldLodChildren = new WeakSet<THREE.Object3D>();
  /** Shared by every interest, so none captures the scope (and object tree) that created it. */
  private readonly cancel = (warmup: Warmup): void => this.cancelWarmup(warmup);
  readonly three: ThreeRenderer;
  readonly backend: RendererBackend;
  private fallback: string | undefined;
  get fallbackReason(): string | undefined {
    return this.fallback;
  }
  private software: boolean | undefined;
  /**
   * Whether this device draws through a software rasterizer: SwiftShader (headless and
   * blocklisted-GPU Chromium), Mesa's llvmpipe or lavapipe, Windows' Basic Render Driver, or a
   * WebGPU fallback adapter. Every pixel and vertex then costs CPU time, so a host that sizes its
   * work to the device starts at its lowest tier. Read once, from the WebGL context's unmasked
   * renderer string (false where the browser hides it) or the WebGPU adapter's fallback flag.
   */
  get softwareRasterizer(): boolean {
    this.software ??=
      this.backend === 'webgl' && softwareContext((this.three as THREE.WebGLRenderer).getContext());
    return this.software;
  }
  /**
   * Vertex data freed after upload (`RendererOptions.releaseUploadedGeometry`): whether this
   * renderer does it, and the bytes freed so far. Where `active`, a host must build marked
   * meshes again after a lost graphics context is restored.
   */
  get uploadRelease(): { active: boolean; bytes: number } {
    return {
      active: this.releaseUploads && this.backend === 'webgl',
      bytes: this.releasedBytes,
    };
  }
  readonly scene: THREE.Scene;
  /** World-space objects live here so the renderer can rebase them near the camera. */
  readonly worldRoot: THREE.Group;
  camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  readonly defaultClearColor: THREE.Color;
  private aspect: number;
  private viewportWidth: number;
  private viewportHeight: number;
  private pixelRatio: number;
  private readonly uploadBatchBytes: number;
  private worldOrigin: Vec3 = [0, 0, 0];
  private cameraPose: CameraPose | undefined;
  /** The active top-down framing, so a resize can refit the orthographic bounds. */
  private ortho: TopDownOrtho | undefined;
  /** The perspective camera's lens shift (`setLensShift`), CSS pixels right and down. */
  private lensShift: readonly [number, number] = [0, 0];
  private readonly cameraNear: number;
  private readonly cameraFar: number;
  private readonly autoWorldOrigin: AutoWorldOriginOptions | undefined;
  private readonly timers = new Set<GpuFrameTimer>();
  private disposed = false;
  private readonly releaseContextOnDispose: boolean;
  private readonly releaseUploads: boolean;
  /** Bytes of vertex data freed after upload since this renderer was made. */
  private releasedBytes = 0;
  private deviceLossReason: string | undefined;
  private readonly optimizer: WebGpuSceneOptimizer | undefined;
  private activeSky: SkyVisual | undefined;
  private readonly reflections: SkyReflections | undefined;
  /** Reflections of one subject's surroundings (see setReflectionSubject); with `reflections`. */
  private readonly reflectionProbe: ReflectionProbe | undefined;
  private occlusionOptions: AmbientOcclusionOptions | undefined;
  private occlusion: { camera: THREE.Camera; pass: WebGpuAmbientOcclusion } | undefined;
  private occlusionLoad: Promise<void> | undefined;
  private occlusionSuspended = false;
  /** Sun lights that have cast shadows: 'off' parks their maps; see setShadowQuality. */
  private readonly shadowLights = new WeakSet<THREE.DirectionalLight>();
  /** Kinds of shadow caster prepared so far (WebGL); see noteShadowCaster. */
  private readonly casterVariants = new Set<string>();
  /** Whether the shadow pass has drawn shadowCasterWarmup's casters (WebGL). */
  private shadowCastersWarmed = false;
  // WebGPU's getClearColor expects an alpha field; both backends accept this RGB scratch color.
  /** The sky the reflection map was last asked for, drawn or not. */
  private skyState: SkyReflectionState | undefined;
  private readonly reflectionClearColor = Object.assign(new THREE.Color(), { a: 1 });
  private starCatalog: readonly SkyStar[] | undefined;
  private activeWeather: WeatherVisual | undefined;
  private weatherTimeOverride: number | undefined;
  /** Cloud textures and the cloud-shadow uniforms every lit shader reads, for the renderer's life. */
  private readonly cloudTextures = new CloudTextures(cloudNoise());
  private readonly cloudShadows: CloudShadowUniforms = createCloudShadowUniforms(
    this.cloudTextures.shadow,
    this.cloudTextures.cells,
  );
  /** The weather's lying snow, read by every material marked with `enableSnowCover`. */
  private readonly snowCover: SnowCoverUniforms = createSnowCoverUniforms();
  /** Aerial perspective for both backends, off until `setHaze`. */
  private readonly hazeUniforms: HazeUniforms = createHazeUniforms();
  private readonly updateWebGpuHaze: (() => void) | undefined;
  private hazeSettings: Required<HazeSettings> | undefined;
  private readonly hazeSun = new THREE.Vector3();
  /** The camera lens (lens.ts): its settings, this frame's focus, and its GL objects. */
  private lensSettings: Required<LensSettings> | undefined;
  private readonly lensFrame: LensFrame = { camera: new THREE.Camera(), focus: 1_000, amount: 0 };
  private lensPass: LensPass | undefined;
  private lensFailed = false;
  /** Screen effects (frame-effects.ts): what is set beside occlusion, and the passes. */
  private bloomSettings: Required<BloomSettings> | undefined;
  private contactSettings: Required<ContactShadowSettings> | undefined;
  private readonly contactSun = new THREE.Vector3();
  private gradeSettings: Required<GradeSettings> | undefined;
  private frameEffects: FrameEffects | undefined;
  /** What water, wet streets and glass reflect of the last frame (screen-reflections.ts). */
  private readonly seen = new ScreenReflections();
  private seenSettings: Required<ScreenReflectionSettings> | undefined;
  /** Whether materials are built with the search: from the first time the reflections are on. */
  private seenBuilt = false;
  /** `screenReflectionsAvailable`, once asked. */
  private seenCompile: boolean | undefined;
  /** A float depth target made for the lens or effects where the canvas needs none for its depth. */
  private finishTarget: FloatDepthTarget | undefined;
  private finishTargetFailed = false;
  /** Objects drawn after effects and lens, as they are (story pins); hidden from the world's pass. */
  private readonly afterLens = new Set<THREE.Object3D>();
  private readonly antialias: boolean;
  /**
   * Street lamps and car beams every lit shader reads (three/lamp-field.ts): a host's night
   * lighting writes them; dark until it does.
   */
  readonly lampField: LampField = new LampField();
  /**
   * How dark it is, the local hour and how full each kind of building is (three/night.ts), for
   * every night-lit material to share. A host writes it once a frame with `setNight`.
   */
  readonly night: NightUniforms = createNightUniforms();
  /** WebGPU's node-material halves of the effects WebGL hooks into its shaders. */
  private readonly materialHooks: WebGpuMaterialHooks | undefined;
  private releaseCloudShadows: (() => void) | undefined;
  private cloudQualityLevel: CloudQuality = 'medium';
  private cloudShadowMapVersion = -1;
  private readonly weatherLightIntensities = new WeakMap<THREE.Light, number>();
  private readonly rigDirection = new THREE.Vector3();
  private cloudPeaks: readonly CloudPeak[] = [];
  /** The hemisphere the sky reflection map stands in for, and its authored visibility. */
  private hiddenAmbient: { light: THREE.HemisphereLight; visible: boolean } | undefined;
  private environmentSeconds = 0;
  private environmentTimeOverride: number | undefined;
  private readonly lastRenderStats = { drawCalls: 0, triangles: 0 };
  private shadowFocus: ShadowFocus | undefined;
  private readonly shadowCenter = new THREE.Vector3();
  private readonly shadowDirection = new THREE.Vector3();
  /** Focused sun maps standing between drawings (WebGL): see focusedShadowDue. */
  private readonly heldShadows = new WeakMap<THREE.DirectionalLight, HeldShadow>();
  private heldShadowDraws = 0;
  private heldShadowFrames = 0;
  /** The sun's near shadow map (WebGL); see `ShadowFocus.near`. */
  private nearShadow: NearShadow | undefined;
  /** How wide the sun's shadows blur with distance from what casts them (sun-shadow.ts). */
  private readonly sunSoft = createSunSoftUniforms();
  private readonly nearShadowCenter = new THREE.Vector3();
  private readonly nearShadowDirection = new THREE.Vector3();
  /** Small things near the camera, for the sun's maps alone (WebGL); see `SMALL_CASTER`. */
  private smallCasters: SmallCasters | undefined;
  private readonly smallCasterDirection = new THREE.Vector3();
  private readonly smallCasterEye = new THREE.Vector3();
  private readonly streetShadowCenter = new THREE.Vector3();
  /** The sun's far shadow map (WebGL); see setFarShadowCasters. */
  private farShadow: FarShadow | undefined;
  private readonly farShadowCenter = new THREE.Vector3();
  private readonly farShadowDirection = new THREE.Vector3();
  /** The sun's map for one moving subject (WebGL); see setShadowSubject. */
  private subjectShadow: SubjectShadow | undefined;
  /** Where WebGL frames are drawn when the canvas has no float depth buffer (depth-target.ts). */
  private depthTarget: FloatDepthTarget | undefined;
  private readonly subjectShadowDirection = new THREE.Vector3();

  /** Active clear-sky visual and sampled ephemeris, when environment.sky is configured. */
  get sky(): SkyVisual | undefined {
    return this.activeSky;
  }

  /**
   * This frame's night for every night-lit material (`night`): how dark it is (0 day, 1 night),
   * the local solar hour (default the Earth sky's, else 21:00) and a clock in seconds for lights
   * that move (0 holds them still).
   */
  setNight(state: NightState): void {
    this.three.getDrawingBufferSize(this.nightBuffer);
    writeNightUniforms(this.night, {
      ...state,
      ...(state.hour === undefined && this.activeSky?.solarHour !== undefined
        ? { hour: this.activeSky.solarHour }
        : {}),
      halfHeight: state.halfHeight ?? this.nightBuffer.y / 2,
    });
  }
  private readonly nightBuffer = new THREE.Vector2();

  /**
   * Aim the sun's shadow at a focus (absolute world coordinates) covering at least ±`radius` meters, or
   * `undefined` for the environment's own fixed box. Call whenever what the camera frames
   * moves: an orbit target, a walker, a car. Shadows must be on (`setShadowQuality`).
   */
  setShadowFocus(focus: ShadowFocus | undefined): void {
    if (focus !== undefined && (!(focus.radius > 0) || !Number.isFinite(focus.radius)))
      throw new RangeError('Shadow focus radius must be a positive number of meters');
    const near = focus?.near;
    if (near !== undefined && (!(near.radius > 0) || !Number.isFinite(near.radius)))
      throw new RangeError('Near shadow radius must be a positive number of meters');
    const far = focus?.far;
    if (far !== undefined && (!(far.radius > 0) || !Number.isFinite(far.radius)))
      throw new RangeError('Far shadow radius must be a positive number of meters');
    if (far?.mapSize !== undefined && !(Number.isInteger(far.mapSize) && far.mapSize >= 256))
      throw new RangeError('Far shadow map size must be a whole number of texels from 256');
    this.shadowFocus =
      focus === undefined
        ? undefined
        : {
            center: [...focus.center],
            radius: focus.radius,
            ...(near !== undefined
              ? { near: { center: [...near.center], radius: near.radius } }
              : {}),
            ...(far !== undefined
              ? {
                  far: {
                    center: [...far.center],
                    radius: far.radius,
                    ...(far.mapSize !== undefined ? { mapSize: far.mapSize } : {}),
                  },
                }
              : {}),
          };
  }

  /**
   * The scenery that does not move (a terrain stream's object: ground, buildings, trees), for the
   * sun's far shadow map. With it and a focus that names a `far` square, surfaces past the
   * focused map are shadowed from a second, wider map instead of ending in sunlight: over a
   * city the focused map ends a few hundred meters out, and buildings gained their shadows as
   * it reached them. Only what is under `root` casts into it, and it is redrawn when the camera
   * has left its middle, when the sun has moved and about once a second for scenery that has
   * arrived, so a moving caster would leave its shadow behind: mark a child of `root` that holds
   * such things (`MOVING_CASTERS`) and it is left out. WebGL; `undefined` turns it off.
   */
  setFarShadowCasters(root: THREE.Object3D | undefined): void {
    this.farShadow?.setCasters(this.scene, root);
  }

  /** The near shadow map (`ShadowFocus.near`) as last drawn, or `undefined` while there is none. */
  get nearShadowInfo(): NearShadowInfo | undefined {
    return this.nearShadow?.info;
  }

  /** The small things the sun's maps were last given (`SMALL_CASTER`); `undefined` on WebGPU. */
  get smallCastersInfo(): SmallCastersInfo | undefined {
    return this.smallCasters?.info;
  }

  /** The far shadow map as last drawn, or `undefined` while there is none. */
  get farShadowInfo(): FarShadowInfo | undefined {
    return this.farShadow?.info;
  }

  /**
   * Give one moving subject (the car being driven, the aircraft being flown) a sun shadow map of
   * its own, or `undefined` for none. The sun's main map is snapped to the ground, which keeps the
   * shadows of buildings and trees still but draws a moving car into different texels every
   * frame: at a driving view's 0.14 to 0.56 m texels its shadow on the road changed shape as it
   * went. The subject map travels with the subject and holds nothing else, at about 5 mm a texel
   * around a car and 13 mm around a helicopter (up to 2048 texels across for a larger subject,
   * where the main map has as many), so its shadow keeps its shape on the ground and on itself.
   * Everything under `subject.object` and its `riders` (a figure on a bicycle, drawn by a figure
   * renderer of its own) that casts shadows casts into it instead of the main map, see-through
   * glass excepted; measure the subject once with `measureShadowSubject(object, riders)`. Call
   * when the subject changes, or every frame.
   *
   * Returns whether the subject has its own map: WebGL. False on WebGPU, where it goes on
   * casting into the main map.
   */
  setShadowSubject(subject: ShadowSubject | undefined): boolean {
    if (subject !== undefined && (!(subject.radius > 0) || !Number.isFinite(subject.radius)))
      throw new RangeError('Shadow subject radius must be a positive number of meters');
    this.subjectShadow?.setSubject(this.scene, subject);
    return this.subjectShadow !== undefined;
  }

  /** The subject's shadow map as last drawn, or `undefined` while nothing casts from it. */
  get subjectShadowInfo(): SubjectShadowInfo | undefined {
    return this.subjectShadow?.info;
  }

  /**
   * Reflect one subject's real surroundings on its metal, glass and glossy paint (clearcoat): a
   * small cube map drawn around its middle after a visible frame, one face every fourth frame,
   * and prefiltered as the sky map is. Everything else keeps reflecting the sky map. A still
   * subject's map is drawn again every two seconds, a moving one's a quarter second after the
   * last; it takes in what stands within 350 m, the sky map beyond. A face costs about what the
   * frame's walk of the ground around the subject does. Measure the subject once with
   * `measureShadowSubject` (the same measure as `setShadowSubject`), and call when it changes, or
   * every frame; `undefined` hands its materials back the sky map.
   *
   * Returns whether the subject reflects its surroundings: false without `reflections`, or
   * while a host's own environment map has replaced the sky map.
   */
  setReflectionSubject(subject: ReflectionSubject | undefined): boolean {
    if (subject !== undefined && (!(subject.radius > 0) || !Number.isFinite(subject.radius)))
      throw new RangeError('Reflection subject radius must be a positive number of meters');
    this.reflectionProbe?.setSubject(subject);
    return (
      subject !== undefined &&
      this.reflectionProbe !== undefined &&
      this.reflections?.active === true
    );
  }

  /** The reflection probe's counts, or `undefined` while it has no subject. */
  get reflectionSubjectInfo(): ReflectionProbeInfo | undefined {
    return this.reflectionProbe?.active === true ? { ...this.reflectionProbe.info } : undefined;
  }

  /**
   * Meters one texel of the sun's shadow map covers as of the last frame, or `undefined` while sun
   * shadows are off or parked. A focus over a wide view coarsens it: hosts use it to keep a subject
   * the map cannot resolve out of the shadow pass (`AircraftVisual.updateShadows`).
   */
  get shadowTexelSize(): number | undefined {
    if (!this.three.shadowMap.enabled) return undefined;
    for (const light of this.sunLights()) {
      if (!light.castShadow || light.shadow.intensity <= 0) continue;
      const camera = light.shadow.camera;
      return (camera.right - camera.left) / (light.shadow.mapSize.x || 1);
    }
    return undefined;
  }

  /**
   * Turn sun shadows on at a map resolution, or off, without rebuilding the environment. Once a
   * light has cast shadows, 'off' stops redrawing its map and fades it out, so every lit shader
   * keeps the shadow inputs it was built with: a host that turns shadows on once before its first
   * frame can then switch them freely (adaptive quality tiers do) without rebuilding a shader.
   */
  setShadowQuality(quality: ShadowQuality): void {
    const enabled = quality !== 'off';
    let parked = false;
    for (const light of this.sunLights()) {
      if (enabled && !light.shadow.intensity) {
        this.heldShadows.delete(light);
        light.shadow.needsUpdate = true;
      }
      if (this.backend === 'webgpu' && this.shadowLights.has(light) && light.shadow.map !== null) {
        // three r184's WebGPU shadow node does not survive being switched off and on, resized or
        // retyped: render objects cached for the earlier state keep sampling its disposed depth
        // texture, every submit fails and the frame stops updating. Once a map exists it keeps
        // its size and type; 'off' stops redrawing it and fades it out. Before allocation a host
        // may still choose its final resolution (e.g. Medium warm-up followed by High).
        light.shadow.autoUpdate = enabled;
        light.shadow.intensity = enabled ? 1 : 0;
        continue;
      }
      if (!enabled) {
        if (this.shadowLights.has(light)) {
          // WebGL builds each lit program for the shadows it receives. Clearing castShadow or the
          // renderer's shadow map rebuilt every program in view at once, synchronously, in the
          // next frame: seconds of frozen flight when adaptive quality crossed the shadowless
          // tiers. The parked map keeps the programs; its lookups cost little next to drawing it.
          light.shadow.autoUpdate = false;
          light.shadow.intensity = 0;
          parked = true;
        } else light.castShadow = false;
        continue;
      }
      if (!light.castShadow) this.shadowCastersWarmed = false;
      light.castShadow = true;
      light.shadow.autoUpdate = true;
      light.shadow.intensity = 1;
      // Initialize a new target once even if the host parks it before shader preparation.
      // In three r184 WebGPU, sampling an undrawn target during warm-up leaves receivers
      // unshadowed after re-enabling it. Keep the first update pending while parked.
      if (light.shadow.map === null) light.shadow.needsUpdate = true;
      const size = SHADOW_MAP_SIZE[quality];
      if (light.shadow.mapSize.x !== size) {
        light.shadow.mapSize.set(size, size);
        // WebGL rebuilds a missing map at the new size. WebGPU's shadow node owns its render
        // target (and is never resized once created, above).
        if (this.backend === 'webgl') {
          light.shadow.map?.dispose();
          light.shadow.map = null;
        }
      }
      this.shadowLights.add(light);
    }
    if (this.backend === 'webgpu' && this.three.shadowMap.enabled) return;
    if (parked && this.three.shadowMap.enabled) return;
    this.three.shadowMap.enabled = enabled;
    // three's WebGL shadow pass replaces the deprecated soft type with PCF at its first shadow
    // frame, with a warning, after programs warmed before that frame were already built for the
    // soft type's key: they were rebuilt at first draw. WebGPU still has a distinct soft filter.
    this.three.shadowMap.type =
      quality === 'low' || this.backend === 'webgl' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  }

  /** WebGL PCF shadow lookups against a reversed depth buffer; see focusDirectionalShadow. */
  private webglReversedPcfShadows(): boolean {
    const three = this.three as THREE.WebGLRenderer;
    return (
      three.state?.buffers.depth.getReversed() === true &&
      three.shadowMap.type !== THREE.BasicShadowMap &&
      three.shadowMap.type !== THREE.VSMShadowMap
    );
  }

  /** The largest texture this device draws (WebGL's own limit; 4096 when it does not say). */
  private maxTextureSize(): number {
    const capabilities = (this.three as THREE.WebGLRenderer).capabilities as
      | { maxTextureSize?: number }
      | undefined;
    const size = capabilities?.maxTextureSize;
    return typeof size === 'number' && size >= 256 ? size : 4096;
  }

  /** The directional lights standing for the sun: the environment rig's, and the sky's. */
  private sunLights(): THREE.DirectionalLight[] {
    const lights: THREE.DirectionalLight[] = [];
    findEnvironmentRig(this.scene)?.traverse((object) => {
      if (object instanceof THREE.DirectionalLight && object.userData.molenSun === true)
        lights.push(object);
    });
    if (this.activeSky) lights.push(this.activeSky.sunLight);
    return lights;
  }

  private applyShadowFocus(): void {
    const focus = this.shadowFocus;
    let near: NearShadowView | undefined;
    let street: SmallCasterMap | undefined;
    let far: FarShadowView | undefined;
    let subject: SubjectShadowView | undefined;
    const soft = this.sunSoft.molenSunSoft.value;
    if (this.three.shadowMap.enabled) {
      const center =
        focus === undefined
          ? undefined
          : this.shadowCenter.set(
              focus.center[0] - this.worldOrigin[0],
              focus.center[1] - this.worldOrigin[1],
              focus.center[2] - this.worldOrigin[2],
            );
      const reversedPcf = this.backend === 'webgl' && this.webglReversedPcfShadows();
      for (const light of this.sunLights()) {
        if (!light.castShadow) continue;
        if (!focus && this.heldShadows.delete(light) && light.shadow.intensity > 0)
          light.shadow.autoUpdate = true;
        const direction =
          light === this.activeSky?.sunLight
            ? this.shadowDirection.fromArray(this.activeSky.frame.sunDirection)
            : this.shadowDirection.copy(light.userData.molenSunDirection as THREE.Vector3);
        if (
          focus !== undefined &&
          center !== undefined &&
          this.focusedShadowDue(light, direction, focus)
        ) {
          focusDirectionalShadow(
            light,
            direction,
            center,
            focus.radius,
            reversedPcf,
            this.worldOrigin,
          );
          const held = this.heldShadows.get(light);
          // The box as drawn: its radius is rounded up to a stable step.
          if (held !== undefined) held.radius = light.shadow.camera.right;
        }
        // The near, far and subject maps follow the first sun that is casting: not a parked map's,
        // nor a sun below the horizon.
        if (
          (!light.shadow.autoUpdate && !this.heldShadows.has(light)) ||
          light.shadow.intensity <= 0 ||
          !light.visible ||
          direction.y <= 0.02
        )
          continue;
        if (subject === undefined) {
          this.subjectShadowDirection.copy(direction).normalize();
          soft.set(...this.subjectShadowDirection.toArray(), soft.w);
        }
        subject ??= {
          direction: this.subjectShadowDirection,
          biasAddsTowardLight: reversedPcf,
          mapSize: Math.min(2048, light.shadow.mapSize.x),
        };
        const mapSize = light.shadow.mapSize.x;
        if (street === undefined && focus !== undefined && center !== undefined) {
          this.smallCasterDirection.copy(direction).normalize();
          street = {
            center: this.streetShadowCenter.copy(center),
            radius: focus.radius,
            mapSize,
          };
        }
        // Only where it is worth its drawing: a map no finer than the focused one adds nothing.
        const nearSize = mapSize * NEAR_SHADOW_SIZE;
        if (
          near === undefined &&
          focus?.near !== undefined &&
          focus.near.radius / nearSize < (focus.radius / mapSize) * NEAR_SHADOW_GAIN
        )
          near = {
            direction: this.nearShadowDirection.copy(direction).normalize(),
            center: this.nearShadowCenter.set(
              focus.near.center[0] - this.worldOrigin[0],
              focus.near.center[1] - this.worldOrigin[1],
              focus.near.center[2] - this.worldOrigin[2],
            ),
            radius: focus.near.radius,
            mapSize: nearSize,
            biasAddsTowardLight: reversedPcf,
            worldOrigin: this.worldOrigin,
          };
        if (far === undefined && focus?.far !== undefined)
          far = {
            direction: this.farShadowDirection.copy(direction).normalize(),
            center: this.farShadowCenter.set(
              focus.far.center[0] - this.worldOrigin[0],
              focus.far.center[1] - this.worldOrigin[1],
              focus.far.center[2] - this.worldOrigin[2],
            ),
            radius: focus.far.radius,
            // A quarter of the focused map's memory at 'high': the far map's texels are meters.
            // A host that asks for more (a frame drawn offline) gets it, up to the device's limit.
            mapSize:
              focus.far.mapSize !== undefined
                ? Math.min(focus.far.mapSize, this.maxTextureSize())
                : Math.min(2048, mapSize),
            biasAddsTowardLight: reversedPcf,
            worldOrigin: this.worldOrigin,
            now: performance.now(),
          };
      }
    }
    this.nearShadow?.update(this.scene, near);
    this.smallCasters?.update(
      this.scene,
      this.renderGroups,
      street && {
        direction: this.smallCasterDirection,
        eye: this.smallCasterEye.setFromMatrixPosition(this.camera.matrixWorld),
        ...(near !== undefined ? { near } : {}),
        street,
        worldOrigin: this.worldOrigin,
      },
    );
    this.farShadow?.update(far);
    this.subjectShadow?.update(subject);
  }

  /**
   * Whether a sun's focused map is aimed and drawn this frame. Every frame while its
   * texels are fine; a coarse map stands for `shadowHoldMs` between drawings, and a map whose sun
   * gives no light (night) stands until it does: drawn every frame, the night's map was a tenth
   * of a flight's main-thread time for a light of zero. A standing map keeps the light, the box
   * and the matrix it was drawn with, so lookups go on matching it. It is drawn again at once when
   * the focus has left its middle, has grown past it or shrunk well inside it, when the sun has
   * moved, when the world origin has (its matrix is in scene coordinates), and when something
   * asks (`needsUpdate`: a first map, a new kind of caster). Parked maps (`setShadowQuality`) and
   * lights a host drives itself are left as they are.
   */
  private focusedShadowDue(
    light: THREE.DirectionalLight,
    direction: THREE.Vector3,
    focus: ShadowFocus,
  ): boolean {
    const shadow = light.shadow;
    let held = this.heldShadows.get(light);
    const live =
      this.holdShadows && shadow.intensity > 0 && (shadow.autoUpdate || held !== undefined);
    const dark = live && light.intensity <= 0;
    const hold = !live
      ? 0
      : dark
        ? Number.POSITIVE_INFINITY
        : shadowHoldMs((2 * focus.radius) / (shadow.mapSize.x || 2048));
    if (hold <= 0) {
      if (held !== undefined) {
        this.heldShadows.delete(light);
        // Not a map parked meanwhile: that one stays as setShadowQuality left it.
        if (shadow.intensity > 0) shadow.autoUpdate = true;
      }
      return true;
    }
    const now = performance.now();
    const origin = this.worldOrigin;
    const due =
      held === undefined ||
      shadow.needsUpdate ||
      shadow.mapSize.x !== held.mapSize ||
      // Night falls on a map drawn by day, and day breaks on one that stood all night.
      (!dark &&
        (held.dark ||
          now - held.at >= hold ||
          focus.radius > held.radius ||
          focus.radius < held.radius * HELD_SHADOW_SHRINK ||
          Math.hypot(
            focus.center[0] - held.center[0],
            focus.center[1] - held.center[1],
            focus.center[2] - held.center[2],
          ) >
            held.radius * HELD_SHADOW_DRIFT ||
          origin[0] !== held.origin[0] ||
          origin[1] !== held.origin[1] ||
          origin[2] !== held.origin[2] ||
          direction.angleTo(held.direction) > HELD_SHADOW_SUN_TURN));
    shadow.autoUpdate = false;
    this.heldShadowFrames++;
    if (!due) return false;
    if (held === undefined) {
      held = {
        at: now,
        center: [0, 0, 0],
        radius: focus.radius,
        direction: new THREE.Vector3(),
        origin: [0, 0, 0],
        mapSize: 0,
        dark,
      };
      this.heldShadows.set(light, held);
    }
    held.at = now;
    held.center[0] = focus.center[0];
    held.center[1] = focus.center[1];
    held.center[2] = focus.center[2];
    held.radius = focus.radius;
    held.direction.copy(direction);
    held.origin[0] = origin[0];
    held.origin[1] = origin[1];
    held.origin[2] = origin[2];
    held.mapSize = shadow.mapSize.x;
    held.dark = dark;
    shadow.needsUpdate = true;
    this.heldShadowDraws++;
    return true;
  }

  /**
   * How often the sun's focused map was drawn while it could stand between drawings, since the
   * renderer was made: `frames` it could have stood, and `draws` among them. Both stay 0 while the
   * map is drawn every frame (fine texels or `holdShadows: false`).
   */
  get shadowHoldInfo(): { frames: number; draws: number } {
    return { frames: this.heldShadowFrames, draws: this.heldShadowDraws };
  }

  /** Active weather effects; physical weather data is also available in the simulation component. */
  get weather(): WeatherVisual | undefined {
    return this.activeWeather;
  }

  /**
   * Aerial perspective: haze that builds with distance, thins with height above 0 and
   * warms toward the sun, applied wherever the scene's fog applies and combined with it (the
   * stronger wins). Distances and heights are in scene units at the absolute world position, so
   * a floating origin does not move it. `undefined` turns it off, leaving the scene's fog alone.
   * See three/haze.ts and three/webgpu-haze.ts.
   */
  setHaze(settings: HazeSettings | undefined): void {
    this.hazeSettings = resolveHaze(settings);
  }

  /** The haze `setHaze` set, with its defaults; undefined when off. */
  get haze(): Required<HazeSettings> | undefined {
    return this.hazeSettings === undefined ? undefined : { ...this.hazeSettings };
  }

  /**
   * Shadows that blur with distance from what casts them (WebGL): a curb's stays sharp, a tower's
   * ends in an edge a hand or two wide. `amount` is how wide the sun is, against the real one's half
   * a degree: 1 is as outdoors, 0 (the default) gives every shadow the same sharp edge. It costs a
   * few more lookups in every lit pixel, and some forty along soft edges; no memory, and no shader is
   * built again. Only where the sun's focused map is fine enough to show it (`setShadowFocus`):
   * texels of some 20 cm or less.
   */
  setShadowSoftness(amount: number): void {
    if (!Number.isFinite(amount) || amount < 0 || amount > 10)
      throw new RangeError('Shadow softness must be a number from 0 to 10');
    this.sunSoft.molenSunSoft.value.w = amount * SUN_WIDTH;
  }

  /** The softness `setShadowSoftness` set. */
  get shadowSoftness(): number {
    return this.sunSoft.molenSunSoft.value.w / SUN_WIDTH;
  }

  /**
   * The camera lens (WebGL with reversed depth): a shallow depth of field around the focus
   * `setLensFocus` gives, a vignette, and a gentle colour grade, over the finished frame (see
   * three/lens.ts). `{}` takes `LENS_DEFAULTS`; `undefined` turns it off. Objects registered with
   * `drawAfterLens` are drawn after it, sharp. On a canvas with float depth of its own the frame is
   * drawn through a float depth target while the lens shows, which costs the frame's buffers a
   * second time. Where it cannot run (`lensAvailable` false: WebGPU, logarithmic depth), frames are
   * drawn without it.
   */
  setLens(settings: LensSettings | undefined): void {
    this.lensSettings = resolveLens(settings);
    if (this.lensSettings === undefined) {
      this.lensPass?.dispose();
      this.lensPass = undefined;
      this.releaseFinish();
    }
  }

  /** The lens `setLens` set, with its defaults; undefined when off. */
  get lens(): Required<LensSettings> | undefined {
    return this.lensSettings === undefined ? undefined : { ...this.lensSettings };
  }

  /** Whether this renderer can draw a lens at all: WebGL with reversed depth, and a working pass. */
  get lensAvailable(): boolean {
    return (
      this.backend === 'webgl' &&
      !this.lensFailed &&
      !this.finishTargetFailed &&
      (this.three as THREE.WebGLRenderer).capabilities.reversedDepthBuffer === true
    );
  }

  /**
   * Bloom (WebGL with reversed depth): what is much brighter than the rest of the picture, the sun
   * on water or a lit window at night, glows a little into what is round it (see
   * three/frame-effects.ts). `{}` takes `BLOOM_DEFAULTS`; `undefined` turns it off. The threshold
   * may change from frame to frame, as night falls. Like the lens, it draws the frame through a
   * float depth target, and where it cannot run (`frameEffectsAvailable` false) frames are drawn
   * without it.
   */
  setBloom(settings: BloomSettings | undefined): void {
    this.bloomSettings = resolveBloom(settings);
    if (this.bloomSettings === undefined) this.releaseFinish();
  }

  /** The bloom `setBloom` set, with its defaults; undefined when off. */
  get bloom(): Required<BloomSettings> | undefined {
    return this.bloomSettings === undefined ? undefined : { ...this.bloomSettings };
  }

  /**
   * Contact shadows (WebGL with reversed depth): each point looks a short way toward the sun, in the
   * frame itself, for something in the way (see three/frame-effects.ts). They ground what the shadow
   * maps are too coarse to show at its distance, or leave out. `{}` takes `CONTACT_SHADOW_DEFAULTS`;
   * `undefined` turns them off. There are none at night, and `suspendAmbientOcclusion` suspends them
   * too: both come from one pass, so with occlusion on they add no pass of their own.
   */
  setContactShadows(settings: ContactShadowSettings | undefined): void {
    this.contactSettings = resolveContactShadows(settings);
    if (this.contactSettings === undefined) this.releaseFinish();
  }

  /** The contact shadows `setContactShadows` set, with their defaults; undefined when off. */
  get contactShadows(): Required<ContactShadowSettings> | undefined {
    return this.contactSettings === undefined ? undefined : { ...this.contactSettings };
  }

  /**
   * A color grade over the finished frame (WebGL with reversed depth; see three/grade.ts). `{}`
   * takes `GRADE_DEFAULTS`; `undefined` turns it off. While a lens shows, its own grade stands in
   * for this one: a frame is never graded twice.
   */
  setColorGrade(settings: GradeSettings | undefined): void {
    this.gradeSettings = resolveGrade(settings);
    if (this.gradeSettings === undefined) this.releaseFinish();
  }

  /** The grade `setColorGrade` set, with its defaults; undefined when off. */
  get colorGrade(): Required<GradeSettings> | undefined {
    return this.gradeSettings === undefined ? undefined : { ...this.gradeSettings };
  }

  /**
   * Reflections of the frame itself (WebGL with reversed depth and `reflections`) in the materials
   * marked with `enableScreenReflections`: water, wet streets and glass show the buildings and
   * lights in view, where they had the sky's map alone (see three/screen-reflections.ts). `{}`
   * takes `SCREEN_REFLECTION_DEFAULTS`; `undefined` turns them off. They read the last frame, which
   * the effects keep; `suspendAmbientOcclusion` suspends them too.
   *
   * No material has any of their code until they are first turned on, best before the first frame:
   * later, the marked materials in the scene are built again. Where `screenReflectionsAvailable` is
   * false they stay off, whatever is asked, and no material ever has it.
   */
  setScreenReflections(settings: ScreenReflectionSettings | undefined): void {
    const wanted = resolveScreenReflections(settings);
    this.seenSettings =
      wanted === undefined || !this.screenReflectionsAvailable ? undefined : wanted;
    if (this.seenSettings === undefined) {
      this.seen.keep(undefined, this.camera, this.worldOrigin);
      this.releaseFinish();
    } else if (!this.seenBuilt) {
      this.seenBuilt = true;
      releaseReflectivePrograms(this.scene);
    }
  }

  /**
   * Whether `setScreenReflections` does anything here: on WebGL, and only where the browser says
   * that something other than Direct3D draws it. Direct3D's compiler fails on them and the page loses
   * its graphics context, so a browser that does not say counts as one that might (see
   * three/screen-reflections.ts). That leaves out Chrome, Edge and Firefox on Windows.
   */
  get screenReflectionsAvailable(): boolean {
    if (this.backend !== 'webgl') return false;
    this.seenCompile ??= screenReflectionsCompile(
      contextRendererName((this.three as THREE.WebGLRenderer).getContext()),
    );
    return this.seenCompile;
  }

  /** The reflections `setScreenReflections` set, with their defaults; undefined when off. */
  get screenReflections(): Required<ScreenReflectionSettings> | undefined {
    return this.seenSettings === undefined ? undefined : { ...this.seenSettings };
  }

  /**
   * Whether this renderer can draw screen effects on WebGL (bloom, and ambient occlusion there): it
   * needs reversed depth, float textures to draw into, sRGB output, and a tone mapping whose curve
   * can be undone (none, ACES, AgX or neutral).
   */
  get frameEffectsAvailable(): boolean {
    if (this.backend !== 'webgl' || this.finishTargetFailed) return false;
    const three = this.three as THREE.WebGLRenderer;
    return (
      three.capabilities.reversedDepthBuffer === true &&
      three.extensions.has('EXT_color_buffer_float') &&
      (this.frameEffects?.available ?? true) &&
      FrameEffects.knowsCurve(three)
    );
  }

  /**
   * Where the lens is focused, in meters from the camera, and how far its depth of field and
   * vignette have come in, 0–1 (0: none, though the grade still applies). Call each frame the
   * focus moves; a host eases `amount` itself, as the camera settles or moves off.
   */
  setLensFocus(distance: number, amount: number): void {
    if (Number.isFinite(distance) && distance > 0) this.lensFrame.focus = distance;
    this.lensFrame.amount = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0;
  }

  /**
   * Draw `object` (part of the scene) after screen effects and the camera lens, so they leave it as
   * it is: pins, labels, markers. It is still hidden behind what the world drew in front of it,
   * through the depth test, and drawn in the world's pass as usual while neither shows. Returns a
   * function that drops it from the list.
   */
  drawAfterLens(object: THREE.Object3D): () => void {
    this.afterLens.add(object);
    return () => {
      this.afterLens.delete(object);
    };
  }

  /**
   * Per-pixel cloud work, default 'medium': ray-march steps and light samples, erosion detail
   * from 'high', and from 'high' also cloud shadows on every lit surface. Takes effect on the
   * next frame without rebuilding any shader, so adaptive quality tiers may change it freely.
   */
  setCloudQuality(quality: CloudQuality): void {
    this.cloudQualityLevel = quality;
    this.activeWeather?.setCloudQuality(quality);
  }

  get cloudQuality(): CloudQuality {
    return this.cloudQualityLevel;
  }

  /** Apply the singleton weather component without rebuilding the sky or moving the camera. */
  setWeather(data: WeatherData | undefined): void {
    if (data && this.activeWeather) this.activeWeather.setData(data);
    else {
      const next = data
        ? new WeatherVisual(data, {
            textures: this.cloudTextures,
            quality: this.cloudQualityLevel,
            backend: this.backend,
            ...(this.materialHooks
              ? {
                  createCloudMaterial: this.materialHooks.cloudMaterial,
                  createSheetMaterial: this.materialHooks.sheetMaterial,
                }
              : {}),
          })
        : undefined;
      this.activeWeather?.dispose();
      this.activeWeather = next;
      if (next) {
        next.setCloudPeaks(this.cloudPeaks);
        this.scene.add(next.object);
      }
    }
  }

  /**
   * Peaks cap clouds may stand over, in absolute world coordinates (X, Z and the summit's
   * height): drawn while the weather's `clouds.caps` is above 0. Kept across weather changes;
   * an empty list removes them.
   */
  setCloudPeaks(peaks: readonly CloudPeak[]): void {
    this.cloudPeaks = peaks.map((peak) => ({ ...peak }));
    this.activeWeather?.setCloudPeaks(this.cloudPeaks);
  }

  /** Standalone weather preview clock. Undefined follows simulation time, independently of sky seeks. */
  setWeatherTimeOverride(seconds: number | undefined): void {
    if (seconds !== undefined && !Number.isFinite(seconds))
      throw new Error('Weather time must be finite');
    this.weatherTimeOverride = seconds;
  }

  /** @internal Environment binding hook; hosts use applyEnvironment to replace the complete lighting rig. */
  setSky(data: SkyData | undefined, shadows: 'off' | 'low' | 'medium' | 'high' = 'off'): void {
    const next = data
      ? new SkyVisual(data, {
          shadows,
          ...(this.starCatalog !== undefined ? { stars: this.starCatalog } : {}),
        })
      : undefined;
    try {
      next?.update(this.environmentTimeOverride ?? this.environmentSeconds);
    } catch (error) {
      next?.dispose();
      throw error;
    }
    this.activeSky?.dispose();
    this.activeSky = next;
    if (next) this.scene.add(next.lights);
  }

  /**
   * Stars for every sky this renderer shows, e.g. `decodeStarCatalog` of a content pack's
   * molen/stars@1 file. Applies to the current sky at once and survives sky changes;
   * `undefined` removes the stars.
   */
  setStarCatalog(stars: readonly SkyStar[] | undefined): void {
    this.starCatalog = stars;
    this.activeSky?.setStars(stars);
  }

  /** Absolute simulation seconds, shared by live playback, paused snapshots and captures. */
  setEnvironmentTime(seconds: number): void {
    if (!Number.isFinite(seconds)) throw new Error('Environment time must be finite');
    this.environmentSeconds = seconds;
  }

  /**
   * The last frame's sky as level water mirrors it, scene-linear: at the horizon and overhead
   * (`mirroredSky`). It is the light the sky casts, so it follows the hour and the clouds, and
   * keeps the rig's `skyLightSaturation`. False, leaving both colors, before a first frame and
   * without `reflections`.
   */
  mirroredSky(horizon: THREE.Color, zenith: THREE.Color): boolean {
    if (this.skyState === undefined) return false;
    mirroredSky(this.skyState, horizon, zenith);
    return true;
  }

  /** Preview a sky at absolute simulation seconds without seeking the world; undefined resumes its clock. */
  setEnvironmentTimeOverride(seconds: number | undefined): void {
    if (seconds !== undefined && !Number.isFinite(seconds))
      throw new Error('Environment time override must be finite');
    this.environmentTimeOverride = seconds;
  }

  /** Prefer WebGPU when available; explicit webgpu is strict and never silently falls back. */
  static async create(opts: RendererOptions = {}): Promise<Renderer> {
    validateRendererOptions(opts);
    const preference = opts.backend ?? 'auto';
    if (preference === 'webgl') return new Renderer(opts);
    const probeMs = opts.backendProbeTimeoutMs ?? 5000;
    try {
      if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
        throw new Error('WebGPU is unavailable in this browser or context');
      }
      // Ask for an adapter before loading the driver. A context that advertises `navigator.gpu`
      // but has no adapter is the common case (headless software rendering, a blocklisted GPU),
      // and three's init does not reliably settle there — so this is both the fast path and the
      // one that keeps `'auto'` from hanging.
      const adapter = await withProbeTimeout(
        navigator.gpu.requestAdapter(),
        probeMs,
        'adapter request',
      );
      if (adapter === null) throw new Error('WebGPU reported no adapter for this device');
      const { createWebGpuDriver, createLodMask } = await import('./webgpu-driver');
      const three = await withProbeTimeout(
        createWebGpuDriver(opts),
        probeMs,
        'initialization',
        (late) => {
          late.dispose();
        },
      );
      try {
        const optimizer =
          opts.optimizeWebGpu === false
            ? undefined
            : new (await import('./webgpu-scene-optimizer')).WebGpuSceneOptimizer(three);
        const clouds = await import('./webgpu-clouds');
        const snow = await import('./webgpu-snow-cover');
        const lamps = await import('./webgpu-lamp-field');
        const haze = await import('./webgpu-haze');
        return new Renderer(opts, {
          three,
          backend: 'webgpu',
          softwareAdapter: softwareAdapter(adapter),
          materialHooks: {
            cloudMaterial: clouds.createWebGpuCloudMaterial,
            sheetMaterial: clouds.createWebGpuSheetMaterial,
            installCloudShadows: (uniforms) => clouds.installWebGpuCloudShadows(three, uniforms),
            installSnowCover: (uniforms) => snow.installWebGpuSnowCover(three, uniforms),
            installLampField: (field, scene) => lamps.installWebGpuLampField(three, field, scene),
            installHaze: haze.createWebGpuHaze,
            lodMask: createLodMask,
          },
          ...(optimizer ? { optimizer } : {}),
          ...(opts.reflections === true
            ? await (async () => {
                const reflections = await import('./webgpu-sky-reflections');
                return {
                  reflectionFilter: reflections.createWebGpuSkyReflectionFilter(three),
                  reflectionProbe: () => reflections.createWebGpuReflectionProbeDriver(three),
                };
              })()
            : {}),
        });
      } catch (error) {
        three.dispose();
        throw error;
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (preference === 'webgpu')
        throw new Error(`WebGPU initialization failed: ${reason}`, { cause: error });
      const renderer = new Renderer({ ...opts, backend: 'webgl' });
      renderer.fallback = reason;
      return renderer;
    }
  }

  constructor(opts: RendererOptions = {}, initialized?: InitializedRenderer) {
    validateRendererOptions(opts);
    this.starCatalog = opts.stars;
    this.admission = new FrameAdmissionQueue({
      // Three's WebGPU node preparation is indivisible and commonly takes 3–5 ms per mesh.
      // A 2 ms budget admits only one such mesh per frame and delays large worlds for minutes.
      maxMilliseconds: initialized?.backend === 'webgpu' ? 8 : 2,
      ...opts.admission,
    });
    this.uploadBatchBytes = opts.admission?.maxBytes ?? 2 * 1024 * 1024;
    if (initialized === undefined && opts.backend !== undefined && opts.backend !== 'webgl') {
      throw new Error('Use await Renderer.create() for auto or webgpu backends');
    }
    const width = opts.width ?? 1280;
    const height = opts.height ?? 720;
    const pixelRatio = opts.pixelRatio ?? 1;
    const cameraNear = opts.cameraNear ?? 0.1;
    const cameraFar = opts.cameraFar ?? 5000;
    this.autoWorldOrigin = opts.autoWorldOrigin;
    this.releaseContextOnDispose = opts.releaseContextOnDispose ?? false;
    this.releaseUploads = opts.releaseUploadedGeometry === true;
    this.cameraNear = cameraNear;
    this.cameraFar = cameraFar;
    this.viewportWidth = width;
    this.viewportHeight = height;
    this.pixelRatio = pixelRatio;
    this.antialias = opts.antialias ?? false;
    this.backend = initialized?.backend ?? 'webgl';
    if (this.backend === 'webgpu') this.software = initialized?.softwareAdapter === true;
    this.optimizer = initialized?.optimizer;
    this.materialHooks = initialized?.materialHooks;
    if (initialized?.three !== undefined) this.three = initialized.three;
    else {
      const webgl = createWebGlRenderer(
        {
          canvas: opts.canvas as HTMLCanvasElement | undefined,
          antialias: opts.antialias ?? false,
          preserveDrawingBuffer: opts.preserveDrawingBuffer ?? true,
          powerPreference: opts.powerPreference ?? 'default',
          reversedDepthBuffer: opts.reverseDepthBuffer ?? false,
          logarithmicDepthBuffer: opts.logarithmicDepthBuffer ?? false,
        },
        opts.offscreenFrame === true && opts.reverseDepthBuffer === true,
      );
      this.three = webgl.renderer;
      this.depthTarget = webgl.depthTarget;
    }
    this.three.setPixelRatio(pixelRatio);
    // Before any lit shader is built: every one reads the cloud shadow, which stays off (and
    // costs a uniform test) until weather with clouds and a 'high' cloud quality turn it on.
    // Lying snow rides the same hooks: marked materials whiten once weather with a snow cover
    // arrives (setWeather), and until then pay for a uniform test.
    this.cullGroups = opts.cullRenderGroups !== false;
    this.holdShadows = opts.holdShadows !== false;
    // Three's render lists are its own to fill: only a renderer that has them as r184–r186 do.
    const lists =
      this.backend === 'webgl' &&
      this.cullGroups &&
      typeof (this.three as { renderLists?: { get?: unknown } }).renderLists?.get === 'function';
    this.listGroups = lists && opts.listRenderGroups !== false;
    // Before the shadow pass is wrapped below: the wrapper takes hidden draws out of the lists.
    if (lists && opts.cullHidden !== false) this.hiddenCulling = new HiddenCulling();
    if (this.materialHooks) {
      this.materialHooks.installCloudShadows(this.cloudShadows);
      this.materialHooks.installSnowCover(this.snowCover);
    } else {
      const gl = this.three as THREE.WebGLRenderer;
      const subject = new SubjectShadow();
      const small = new SmallCasters();
      const near = new NearShadow();
      const far = new FarShadow();
      this.subjectShadow = subject;
      this.smallCasters = small;
      this.nearShadow = near;
      this.farShadow = far;
      this.wrapShadowPass(gl, subject, small, near, far);
      let wrapped = gl.shadowMap;
      const restore = (): void => {
        // Three makes a new shadow pass on restoration: wrap it as at startup. Cached render
        // targets no longer hold the sky or the shadow depths.
        if (wrapped !== gl.shadowMap) {
          wrapped = gl.shadowMap;
          this.wrapShadowPass(gl, subject, small, near, far);
        }
        for (const light of this.sunLights()) if (light.castShadow) light.shadow.needsUpdate = true;
        this.reflections?.invalidate();
        this.reflectionProbe?.invalidate();
      };
      gl.domElement?.addEventListener?.('webglcontextrestored', restore);
      this.releaseContextRestore = () =>
        gl.domElement?.removeEventListener?.('webglcontextrestored', restore);
      this.releaseCloudShadows = installWebGlCloudShadows(
        this.three as THREE.WebGLRenderer,
        this.cloudShadows,
        (shader, material) => {
          injectSubjectShadow(shader, subject.uniforms);
          injectSunShadow(shader, near.uniforms, far.uniforms, this.sunSoft);
          injectSnowCover(shader, this.snowCover, material);
          injectLampField(shader, this.lampField.uniforms);
          injectHaze(shader, this.hazeUniforms);
          injectLodFade(shader);
          injectAmbientShare(shader);
          if (this.seenBuilt)
            injectScreenReflections(
              shader,
              this.seen.uniforms,
              material,
              (this.three as THREE.WebGLRenderer).toneMapping,
            );
        },
      );
    }
    if (this.backend === 'webgpu') {
      (this.three as WebGPURenderer).onDeviceLost = (info): void => {
        if (this.disposed) return;
        this.deviceLossReason = info.message;
        for (const timer of this.timers) timer.dispose();
        this.timers.clear();
        opts.onDeviceLost?.(info.message);
      };
    }
    this.three.setSize(width, height, false);
    this.defaultClearColor = new THREE.Color(opts.clearColor ?? '#1a1a20');
    this.three.setClearColor(this.defaultClearColor, 1);

    this.scene = new THREE.Scene();
    this.updateWebGpuHaze = this.materialHooks?.installHaze(this.scene, this.hazeUniforms);
    // The scene never moves. Left to recompose each frame, it would mark itself dirty and force
    // every descendant's world matrix to recompute, static world included.
    this.scene.matrixAutoUpdate = false;
    // WebGPU: the lamp field's stand-in light (WebGL reads it through the lit-shader hook above).
    this.materialHooks?.installLampField(this.lampField, this.scene);
    this.reflections =
      opts.reflections === true
        ? new SkyReflections(
            this.scene,
            initialized?.reflectionFilter ??
              createWebGlSkyReflectionFilter(this.three as THREE.WebGLRenderer),
          )
        : undefined;
    const skyMap = this.reflections;
    this.reflectionProbe =
      skyMap === undefined
        ? undefined
        : new ReflectionProbe(
            this.three as unknown as ConstructorParameters<typeof ReflectionProbe>[0],
            this.scene,
            initialized?.reflectionProbe ??
              (() => createWebGlReflectionProbeDriver(this.three as THREE.WebGLRenderer)),
            {
              background: () => (skyMap.active ? skyMap.texture : undefined),
              shadowLights: () => {
                const lights: THREE.Light[] = [];
                findEnvironmentRig(this.scene)?.traverse((object) => {
                  if (object instanceof THREE.Light && object.castShadow) lights.push(object);
                });
                return lights;
              },
              prune: (center, range) => this.pruneForReflections(center, range),
              holdUnbuilt: () => this.holdUnbuiltCaptures(),
            },
          );
    this.worldRoot = new THREE.Group();
    this.worldRoot.name = 'molen:world-root';
    // Recomposing the root every frame marks every descendant's world matrix dirty, so a large
    // static world pays for a full matrix pass per frame. It moves only when the origin rebases.
    this.worldRoot.matrixAutoUpdate = false;
    this.scene.add(this.worldRoot);
    this.aspect = width / height;
    this.camera = new THREE.PerspectiveCamera(60, this.aspect, cameraNear, cameraFar);
    this.camera.position.set(0, 0, 10);

    // Default lighting rig so primitives are visible without an authored environment.
    // A scene's `environment` component (or applyEnvironment) replaces it.
    applyEnvironment(this, defaultEnvironment);
  }

  /** Pose the perspective camera (leaving top-down ortho mode if it was active). */
  setCamera(pose: CameraPose): void {
    if (this.camera instanceof THREE.OrthographicCamera) {
      this.camera = new THREE.PerspectiveCamera(60, this.aspect, this.cameraNear, this.cameraFar);
      this.ortho = undefined;
      this.applyLensShift(this.camera);
    }
    this.cameraPose = {
      position: [...pose.position],
      ...(pose.lookAt !== undefined ? { lookAt: [...pose.lookAt] } : {}),
      ...(pose.rotation !== undefined ? { rotation: [...pose.rotation] } : {}),
    };
    this.maybeRebase(pose.position);
    this.applyCameraPose(this.cameraPose);
  }

  /** Vertical field of view in degrees (perspective camera only; a no-op for ortho). */
  setFov(fovDeg: number): void {
    if (!Number.isFinite(fovDeg) || fovDeg <= 0 || fovDeg >= 180) {
      throw new Error('fov must be in (0, 180) degrees');
    }
    if (this.camera instanceof THREE.PerspectiveCamera) {
      this.camera.fov = fovDeg;
      this.camera.updateProjectionMatrix();
    }
  }

  /**
   * Move the perspective camera's centre of projection `x` CSS pixels right and `y` down from the
   * canvas's centre, as a shift lens does: what the camera looks at is drawn there, and the
   * picture moves with it without scaling, cropping or a change of perspective (the frustum
   * goes off-axis). A host whose own panel covers part of the canvas centres the view on the
   * rest this way. It is kept through resizes and field-of-view changes; the top-down
   * orthographic camera ignores it. `(0, 0)` centres on the canvas again.
   */
  setLensShift(x: number, y: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('lens shift must be finite');
    if (x === this.lensShift[0] && y === this.lensShift[1]) return;
    this.lensShift = [x, y];
    if (this.camera instanceof THREE.PerspectiveCamera) this.applyLensShift(this.camera);
  }

  /** The lens shift `setLensShift` last set, CSS pixels right and down. */
  getLensShift(): [number, number] {
    return [...this.lensShift];
  }

  /**
   * Three's view offset as a lens shift: a full frame the canvas's own size whose centre lies
   * `lensShift` from the canvas's, so a pixel spans the same angle as without it.
   */
  private applyLensShift(camera: THREE.PerspectiveCamera): void {
    const [x, y] = this.lensShift;
    if (x === 0 && y === 0) {
      if (camera.view?.enabled) camera.clearViewOffset();
      else camera.updateProjectionMatrix();
      return;
    }
    const w = this.viewportWidth;
    const h = this.viewportHeight;
    camera.setViewOffset(w, h, -x, -y, w, h);
  }

  /** Shift all engine-owned world objects near the local origin without changing world poses. */
  setWorldOrigin(origin: Vec3): void {
    if (!origin.every(Number.isFinite)) throw new Error('world origin must contain finite numbers');
    this.applyWorldOrigin(origin);
    if (this.cameraPose !== undefined) this.applyCameraPose(this.cameraPose);
    else if (this.ortho !== undefined) this.setTopDownOrtho(this.ortho);
  }

  getWorldOrigin(): Vec3 {
    return [...this.worldOrigin];
  }

  /** Drawing size in CSS pixels as last passed to `setSize` (before the pixel ratio). */
  getViewportSize(): [number, number] {
    return [this.viewportWidth, this.viewportHeight];
  }

  setCameraClip(near: number, far: number): void {
    if (!Number.isFinite(near) || near <= 0 || !Number.isFinite(far) || far <= near) {
      throw new Error('camera clip range requires finite 0 < near < far');
    }
    this.camera.near = near;
    this.camera.far = far;
    this.camera.updateProjectionMatrix();
  }

  private applyCameraPose(pose: CameraPose): void {
    this.camera.position.set(
      pose.position[0] - this.worldOrigin[0],
      pose.position[1] - this.worldOrigin[1],
      pose.position[2] - this.worldOrigin[2],
    );
    if (pose.lookAt !== undefined) {
      this.camera.lookAt(
        pose.lookAt[0] - this.worldOrigin[0],
        pose.lookAt[1] - this.worldOrigin[1],
        pose.lookAt[2] - this.worldOrigin[2],
      );
    } else if (pose.rotation !== undefined) {
      const r = pose.rotation;
      this.camera.quaternion.set(r[0], r[1], r[2], r[3]);
    }
  }

  private maybeRebase(position: Vec3): void {
    if (this.autoWorldOrigin === undefined) return;
    const next = nextWorldOrigin(this.worldOrigin, position, this.autoWorldOrigin);
    if (next !== undefined) this.applyWorldOrigin(next);
  }

  private applyWorldOrigin(origin: Vec3): void {
    const previous = this.worldOrigin;
    this.worldOrigin = [...origin];
    this.worldRoot.position.set(-origin[0], -origin[1], -origin[2]);
    this.worldRoot.updateMatrix();
    // Every kept draw list places its draws by the old origin.
    this.drawLists?.reset();
    // The subject's surroundings stand where they did: its reflection map stays good. Earth moves
    // its origin a kilometre at a time, past the probe's range, which read it as a jump.
    this.reflectionProbe?.shiftOrigin(this.worldRoot, [
      previous[0] - origin[0],
      previous[1] - origin[1],
      previous[2] - origin[2],
    ]);
  }

  /** Switch to a top-down orthographic camera looking straight down at a world point. */
  setTopDownOrtho(opts: TopDownOrtho): void {
    const { halfW, halfH } = orthoFrustum(opts.viewHeight, this.aspect);
    const camH = opts.cameraHeight ?? 200;
    this.ortho = { ...opts, center: [opts.center[0], opts.center[1]] };
    this.cameraPose = undefined;
    this.maybeRebase([opts.center[0], camH, opts.center[1]]);
    let ortho: THREE.OrthographicCamera;
    if (this.camera instanceof THREE.OrthographicCamera) {
      ortho = this.camera;
      ortho.left = -halfW;
      ortho.right = halfW;
      ortho.top = halfH;
      ortho.bottom = -halfH;
    } else {
      ortho = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, camH * 4);
      this.camera = ortho;
    }
    const centerX = opts.center[0] - this.worldOrigin[0];
    const centerZ = opts.center[1] - this.worldOrigin[2];
    ortho.position.set(centerX, camH - this.worldOrigin[1], centerZ);
    ortho.up.set(0, 0, -1); // so +x is right, +z is down on screen
    ortho.lookAt(centerX, -this.worldOrigin[1], centerZ);
    if (opts.rotationDeg !== undefined) ortho.rotateZ((opts.rotationDeg * Math.PI) / 180);
    ortho.updateProjectionMatrix();
  }

  /**
   * The WebGPU device-loss reason once the device is gone (undefined while it is live). Every
   * later `render()` throws, so a frame loop stops here instead of failing once per frame.
   */
  get deviceLost(): string | undefined {
    return this.deviceLossReason;
  }

  /**
   * Update the device pixel ratio after a display change. Three applies the ratio on the next
   * `setSize`, so callers pair the two (the mount's resize handler does).
   */
  setPixelRatio(ratio: number): void {
    if (!Number.isFinite(ratio) || ratio <= 0) {
      throw new Error('pixelRatio must be finite and positive');
    }
    if (ratio === this.pixelRatio) return;
    this.pixelRatio = ratio;
    this.three.setPixelRatio(ratio);
  }

  setSize(width: number, height: number): void {
    // A canvas with no layout reports 0: a zero height makes the aspect NaN (perspective renders
    // nothing) and throws out of orthoFrustum. Clamp to one pixel and keep a usable aspect.
    const w = Number.isFinite(width) && width > 0 ? width : 1;
    const h = Number.isFinite(height) && height > 0 ? height : 1;
    const sizeChanged = w !== this.viewportWidth || h !== this.viewportHeight;
    this.viewportWidth = w;
    this.viewportHeight = h;
    if (sizeChanged) this.three.setSize(w, h, false);
    this.aspect = w / h;
    if (this.camera instanceof THREE.PerspectiveCamera) {
      this.camera.aspect = this.aspect;
      // The lens shift's full frame is the canvas's size: it follows the new one.
      this.applyLensShift(this.camera);
      return;
    }
    // Ortho: refit the frustum to the new aspect so the authored viewHeight is preserved.
    if (this.ortho !== undefined) this.setTopDownOrtho(this.ortho);
    else this.camera.updateProjectionMatrix();
  }

  /**
   * Prepare shared resources once; all dependants await the same admission jobs.
   *
   * With `parent` (the object this root will be added to), LODs are evaluated for the current
   * camera as if attached: the levels they select are prepared before this resolves, and the
   * other levels afterwards in the background, so publication waits only for what can be seen.
   * Queued work is cancelled once every caller waiting for it has aborted, and background work
   * once its mesh or geometry is disposed.
   *
   * `root.userData.admissionPriority` admits the root's own work as `'urgent'` (ahead of normal
   * work) or `'background'` (only in budget normal work leaves: content nobody waits on yet).
   * `root.userData.admissionOrder` supplies live normal-lane order (lower first).
   */
  async prepareObject(
    root: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ): Promise<void> {
    if (signal?.aborted) throw new DOMException('Preparation cancelled', 'AbortError');
    updateDetachedWorldMatrix(root, parent);
    const lods = parent === undefined ? undefined : unselectedLodLevels(root, this.camera);
    const deferredLevels = lods === undefined ? undefined : new Set([...lods.values()].flat());
    // The terrain stream marks its ground this way: see AdmissionOptions.priority.
    const priority = root.userData.admissionPriority;
    const foreground = createLane(priority === 'background', priority === 'urgent');
    if (typeof root.userData.admissionOrder === 'function')
      foreground.order = root.userData.admissionOrder;
    const background = createLane(true);
    const state = this.programState();
    const interest: WarmupInterest | 'pinned' =
      signal === undefined ? 'pinned' : new WarmupInterest(this.cancel);
    const deferred: THREE.Mesh[] = [];
    const switching: THREE.Mesh[] = [];
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      this.noteShadowCaster(mesh);
      if (mesh.userData.materialVariants !== undefined) switching.push(mesh);
      if (deferredLevels !== undefined && withinAny(mesh, root, deferredLevels))
        deferred.push(mesh);
      else this.prepareMesh(mesh, foreground, interest, state);
    });
    this.flushWebGlBatches(foreground);
    // After the foreground, so buffers shared with a visible level upload with it.
    const deferredInterests = deferred.map((mesh) => {
      const meshInterest = new WarmupInterest(this.cancel);
      this.prepareMesh(mesh, background, meshInterest, state);
      return meshInterest;
    });
    this.flushWebGlBatches(background);
    deferred.forEach((mesh, index) => {
      const meshInterest = deferredInterests[index] as WarmupInterest;
      releaseOnDispose(mesh, meshInterest);
      this.deferredMeshes.set(mesh, meshInterest);
      void meshInterest.settled().then(() => {
        if (this.deferredMeshes.get(mesh) === meshInterest) this.deferredMeshes.delete(mesh);
      });
    });
    for (const mesh of switching) this.prepareVariants(mesh);
    for (const [lod, levels] of lods ?? []) if (levels.length > 0) this.guardLod(lod);
    // Shared resource work belongs to the renderer: one caller's cancellation cancels a queued
    // job only when no other caller still waits for it. The caller's signal decides publication.
    const release = (): void => {
      if (interest !== 'pinned') interest.release();
    };
    signal?.addEventListener('abort', release, { once: true });
    let results: PromiseSettledResult<unknown>[];
    try {
      results = await Promise.allSettled(foreground.jobs);
    } finally {
      signal?.removeEventListener('abort', release);
    }
    if (signal?.aborted) throw new DOMException('Preparation cancelled', 'AbortError');
    const failure = results.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') throw failure.reason;
  }

  /**
   * Build `next`'s shaders for every kind of prepared mesh that draws `current`, before the caller
   * copies `next` into `current`: a progressive material upgrading its placeholder in place once a
   * texture bake lands. Three shares a program between materials built alike, so the upgraded
   * placeholder draws with it at once. Otherwise every mesh showing the placeholder built its new
   * shaders in the next frame, together: seconds of frozen flight shortly after loading. The work
   * runs in the background lane. Keep `next` alive while `current` uses the shared program.
   */
  async prepareMaterialChange(current: THREE.Material, next: THREE.Material): Promise<void> {
    if (this.disposed) return;
    const builds: Promise<unknown>[] = [];
    for (const ref of this.materialMeshes.get(current)?.values() ?? []) {
      const mesh = ref.deref();
      if (mesh === undefined) continue;
      const warmup = this.warmup(() => this.compileMesh(mesh, next), createLane(true), {
        label: 'shader-upgrade',
        bytes: 0,
      });
      warmup.pinned = true;
      builds.push(warmup.promise);
    }
    await Promise.allSettled(builds);
  }

  private prepareMesh(
    mesh: THREE.Mesh,
    lane: PreparationLane,
    interest: WarmupInterest | 'pinned',
    state: string,
  ): void {
    const need = (promise: Promise<unknown>): void => {
      lane.jobs.add(promise);
      const warmup = this.warmups.get(promise);
      if (warmup === undefined || warmup.settled) return;
      if (interest === 'pinned') warmup.pinned = true;
      else interest.join(warmup);
      if (!lane.background) this.admission.promote(promise);
    };
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const key = programKind(mesh);
    const variants: Array<{ map: Map<string, Promise<unknown>>; key: string }> = [];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        // Three's own flags, not `instanceof`: see `attributes` below.
        if ((value as THREE.Texture | null)?.isTexture !== true) continue;
        const existing = this.preparedResources.get(value);
        if (existing !== undefined && existing.version === value.version) {
          need(existing.promise);
          continue;
        }
        const upload = this.warmup(() => this.three.initTexture(value), lane, {
          label: 'texture-upload',
          bytes: textureBytes(value),
        });
        this.rememberPreparation([value], upload);
        need(upload.promise);
      }
      let meshes = this.materialMeshes.get(material);
      if (!meshes) {
        meshes = new Map();
        this.materialMeshes.set(material, meshes);
      }
      // The latest mesh of its kind, without asking after the one before: dereferencing that
      // one for every mesh prepared kept it, and the tile it was in, from being collected (see
      // `renderGroups`).
      meshes.set(key, new WeakRef(mesh));
      let map = this.warmedPrograms.get(material);
      if (!map) {
        map = new Map();
        this.warmedPrograms.set(material, map);
      }
      const variantKey = `${material.version}/${key}/${state}`;
      const existing = map.get(variantKey);
      if (existing) need(existing);
      else variants.push({ map, key: variantKey });
    }
    const instanced = mesh as THREE.InstancedMesh;
    // An interleaved buffer once, however many attributes read it: an instance batch's matrix
    // and its four columns are one buffer. Recognised by three's flag, as three itself does: a
    // dev page can hold two copies of three (another Vite server rewrote the dependency cache
    // under its server), and a loader's attributes then fail this module's `instanceof`. An
    // interleaved attribute has no `version` of its own, so a quantized model, every attribute
    // interleaved, failed to prepare ("reading 'promise'"): a chosen aircraft never appeared.
    const attributes = [
      ...new Set(
        [
          ...Object.values(mesh.geometry.attributes),
          ...(mesh.geometry.index ? [mesh.geometry.index] : []),
          ...(instanced.isInstancedMesh
            ? [
                instanced.instanceMatrix as
                  | THREE.BufferAttribute
                  | THREE.InterleavedBufferAttribute,
                ...(instanced.instanceColor ? [instanced.instanceColor] : []),
              ]
            : []),
        ].map((a) =>
          (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute === true
            ? (a as THREE.InterleavedBufferAttribute).data
            : (a as THREE.BufferAttribute),
        ),
      ),
    ];
    const fresh = attributes.filter((attribute) => {
      if (lane.glAttributes.has(attribute)) return false;
      const existing = this.preparedResources.get(attribute);
      if (existing !== undefined && existing.version === attribute.version) {
        need(existing.promise);
        return false;
      }
      return true;
    });
    // Three keys instanced/skinned/morph node builders by object identity. LODs can share
    // every buffer and material while still needing their own builder before first visibility.
    const objectSpecific =
      instanced.isInstancedMesh ||
      (mesh as THREE.SkinnedMesh).isSkinnedMesh ||
      mesh.morphTargetInfluences !== undefined;
    const previousMesh = this.warmedMeshes.get(mesh);
    if (previousMesh) need(previousMesh);
    let compilation: Warmup | undefined;
    if (
      variants.length > 0 ||
      (this.backend === 'webgpu' && (fresh.length > 0 || (objectSpecific && !previousMesh)))
    ) {
      const warmup = this.warmup(() => this.compileMesh(mesh), lane, {
        label:
          this.backend === 'webgpu' && fresh.length > 0
            ? 'geometry-upload-and-shader'
            : 'shader-warmup',
        bytes:
          this.backend === 'webgpu' ? fresh.reduce((sum, a) => sum + a.array.byteLength, 0) : 0,
      });
      compilation = warmup;
      need(warmup.promise);
      if (this.backend === 'webgpu') {
        this.warmedMeshes.set(mesh, warmup.promise);
        const forget = (): void => {
          if (this.warmedMeshes.get(mesh) === warmup.promise) this.warmedMeshes.delete(mesh);
        };
        warmup.forget.push(forget);
        void warmup.promise.catch(forget);
      }
      for (const variant of variants) {
        variant.map.set(variant.key, warmup.promise);
        const forget = (): void => {
          if (variant.map.get(variant.key) === warmup.promise) variant.map.delete(variant.key);
        };
        warmup.forget.push(forget);
        void warmup.promise.catch(forget);
      }
    }
    if (fresh.length === 0) return;
    if (this.backend === 'webgpu') {
      this.rememberPreparation(fresh, compilation as Warmup);
      return;
    }
    const bytes = fresh.reduce((sum, a) => sum + a.array.byteLength, 0);
    let batch = lane.glBatches.at(-1);
    if (!batch || batch.meshes.length >= 16 || batch.bytes + bytes > this.uploadBatchBytes) {
      batch = { meshes: [], attributes: [], bytes: 0, interests: new Set() };
      lane.glBatches.push(batch);
    }
    batch.meshes.push(mesh);
    batch.attributes.push(...fresh);
    batch.bytes += bytes;
    batch.interests.add(interest);
    for (const attribute of fresh) lane.glAttributes.add(attribute);
  }

  private flushWebGlBatches(lane: PreparationLane): void {
    for (const batch of lane.glBatches) {
      const upload = this.warmup(
        () => {
          const release = this.releaseUploads && this.backend === 'webgl';
          // Three reports each upload; only what it reports is freed afterwards.
          // A recoverable attribute also notes where its data went, to be read back from.
          if (release) {
            const gl = (this.three as THREE.WebGLRenderer).getContext() as WebGL2RenderingContext;
            for (const attribute of batch.attributes) armUploadRelease(attribute, gl);
          }
          this.prepareWebGlGeometries(batch.meshes);
          if (release)
            for (const attribute of batch.attributes)
              this.releasedBytes += releaseUploaded(attribute);
        },
        lane,
        {
          label: 'geometry-upload',
          bytes: batch.bytes,
        },
      );
      this.rememberPreparation(batch.attributes, upload);
      lane.jobs.add(upload.promise);
      for (const interest of batch.interests) {
        if (interest === 'pinned') upload.pinned = true;
        else interest.join(upload);
      }
    }
    lane.glBatches.length = 0;
  }

  /**
   * A mesh that swaps its own material, as an instanced detail switch swaps in an opaque twin for
   * its coarser levels, lists every material in `userData.materialVariants`. Each needs its own
   * shader build, which the first frame to draw it would otherwise make mid-frame: in flight a whole
   * view of trees changed level at once and built their twins in one frame, for most of a second.
   * `userData.materialReady(material)` tells the mesh's owner whether one is ready. Until it is, the
   * owner keeps what it shows; asking queues its build ahead of other work. Most batches never
   * change level, so a variant is built only once its mesh asks for it.
   */
  private prepareVariants(mesh: THREE.Mesh): void {
    const factory = this.materialHooks?.lodMask;
    if (factory) {
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
        prepareLodMask(m, factory);
    }
    let builds = this.warmedVariants.get(mesh);
    if (builds === undefined) {
      builds = new Map();
      this.warmedVariants.set(mesh, builds);
    }
    // Prepared with the mesh itself, which is published only once that is done. Under its own
    // material: a mesh prepared again mid-fade draws a twin, and the map kept that twin for the
    // mesh's life, with whatever fade came to use it next and every mesh that fade drew.
    builds.set(lodFadeOriginal(mesh) as THREE.Material, null);
    mesh.userData.materialReady ??= (material: THREE.Material): boolean =>
      this.variantReady(mesh, material);
  }

  /** Whether `mesh` can draw `material` without building it mid-frame; builds it first if not. */
  private variantReady(mesh: THREE.Mesh, material: THREE.Material): boolean {
    const builds = this.warmedVariants.get(mesh);
    const known = builds?.get(material);
    if (builds === undefined || known === null) return true;
    let promise = known;
    if (promise === undefined) {
      let interest = this.variantInterests.get(mesh);
      if (interest === undefined) {
        interest = new WarmupInterest(this.cancel);
        releaseOnDispose(mesh, interest);
        this.variantInterests.set(mesh, interest);
      }
      const warmup = this.warmup(() => this.compileMesh(mesh, material), createLane(true), {
        label: 'shader-variant',
        bytes: 0,
      });
      interest.join(warmup);
      builds.set(material, warmup.promise);
      const forget = (): void => {
        if (builds.get(material) === warmup.promise) builds.delete(material);
      };
      warmup.forget.push(forget);
      void warmup.promise.catch(forget);
      promise = warmup.promise;
    }
    const warmup = this.warmups.get(promise);
    if (warmup === undefined || warmup.settled) return true;
    this.admission.promote(promise, { front: true });
    return false;
  }

  /** Queue one cancellable warm-up job in the lane's admission priority. */
  private warmup(
    task: () => unknown,
    lane: PreparationLane,
    options: { label: string; bytes: number },
  ): Warmup {
    const controller = new AbortController();
    const promise = this.admission.run(task, {
      ...options,
      signal: controller.signal,
      priority: lane.background ? 'background' : lane.urgent ? 'urgent' : 'normal',
      ...(lane.order ? { order: lane.order } : {}),
    });
    const warmup: Warmup = {
      promise,
      controller,
      waiters: 0,
      pinned: false,
      settled: false,
      forget: [],
    };
    const settled = (): void => {
      warmup.settled = true;
      warmup.forget.length = 0;
    };
    void promise.then(settled, settled);
    this.warmups.set(promise, warmup);
    return warmup;
  }

  /**
   * Until every level is prepared, an LOD keeps showing a prepared level rather than the one it
   * selects: drawing an unprepared level would build its shaders synchronously, mid-frame. The
   * wanted level's background work moves to the normal lane. Three and the scene optimizer call
   * `update` each frame for visible LODs, so the guard costs nothing elsewhere and removes itself.
   */
  private guardLod(lod: THREE.LOD): void {
    if (this.guardedLods.has(lod)) return;
    this.guardedLods.add(lod);
    const own = Object.hasOwn(lod, 'update');
    const update = lod.update;
    lod.update = (camera: THREE.Camera): void => {
      const shown = lod.levels.findIndex((level) => level.object.visible);
      update.call(lod, camera);
      if (this.holdUnpreparedLevel(lod, shown)) return;
      if (own) lod.update = update;
      else delete (lod as Partial<Pick<THREE.LOD, 'update'>>).update;
      this.guardedLods.delete(lod);
    };
  }

  /** Returns whether any level is still being prepared. */
  private holdUnpreparedLevel(lod: THREE.LOD, shown: number): boolean {
    // Geometry-switch LODs have no `levels`: their update hides a mesh altogether beyond its
    // useful range (ground cover under an aircraft, for example). Publish the tile without
    // waiting for those invisible meshes, and prepare them before a later approach reveals them.
    //
    // Such an LOD shows again only what it hid itself (molen-worldgen's plant sets keep their own
    // list), so a child hidden here is shown again here once its preparation is done: left hidden,
    // a whole tile's trees stayed invisible for the session.
    //
    // What a guarded LOD within a child has pending, that LOD holds itself: holding the child for
    // it left out a plant set's every batch while one the set had hidden was still in the queue.
    if (lod.levels.length === 0) {
      let pending = false;
      for (const child of lod.children) {
        if (this.pendingWithin(child, child.visible || this.heldLodChildren.has(child), true)) {
          pending = true;
          if (child.visible) {
            this.heldLodChildren.add(child);
            child.visible = false;
          }
          continue;
        }
        if (this.heldLodChildren.delete(child)) child.visible = true;
      }
      return pending;
    }
    const ready = lod.levels.map((level) => !this.pendingWithin(level.object, false));
    if (ready.every(Boolean)) return false;
    const wanted = lod.getCurrentLevel();
    if (ready[wanted] === true) return true;
    this.pendingWithin(lod.levels[wanted]?.object, true);
    let fallback = shown >= 0 && ready[shown] === true ? shown : -1;
    for (let offset = 1; fallback < 0 && offset < ready.length; offset++) {
      if (ready[wanted - offset] === true) fallback = wanted - offset;
      else if (ready[wanted + offset] === true) fallback = wanted + offset;
    }
    if (fallback >= 0)
      lod.levels.forEach((level, index) => {
        level.object.visible = index === fallback;
      });
    return true;
  }

  /**
   * Whether `object` still has deferred preparation, optionally moving it to the normal lane; with
   * `own`, beside what the guarded LODs within it (or it, being one) hold for themselves.
   */
  private pendingWithin(
    object: THREE.Object3D | undefined,
    promote: boolean,
    own = false,
  ): boolean {
    if (object === undefined || (own && this.guardedLods.has(object as THREE.LOD))) return false;
    let pending = false;
    const interest = this.deferredMeshes.get(object as THREE.Mesh);
    if (interest !== undefined) {
      pending = true;
      if (promote) for (const promise of interest.promises()) this.admission.promote(promise);
    }
    for (const child of object.children)
      if (this.pendingWithin(child, promote, own)) pending = true;
    return pending;
  }

  /** Nobody waits any longer: drop the job from every cache first, then from the queue. */
  private cancelWarmup(warmup: Warmup): void {
    if (warmup.settled || warmup.pinned || warmup.waiters > 0) return;
    for (const forget of warmup.forget.splice(0)) forget();
    warmup.controller.abort();
  }

  private rememberPreparation(resources: readonly { version: number }[], warmup: Warmup): void {
    const promise = warmup.promise;
    for (const resource of resources)
      this.preparedResources.set(resource, { version: resource.version, promise });
    const forget = (): void => {
      for (const resource of resources)
        if (this.preparedResources.get(resource)?.promise === promise)
          this.preparedResources.delete(resource);
    };
    warmup.forget.push(forget);
    void promise.catch(forget);
  }

  /**
   * While WebGL shadows are parked the shadow pass never runs, so no depth program is built for
   * the casters arriving meanwhile, and the first frame with shadows back built every one of them
   * at once (an adaptive tier change, mid-flight). A caster of a kind the map has not drawn yet
   * asks the parked map for one render, which builds its depth program as it streams in. The
   * kinds follow three's shadow pass: one depth material, cloned for alpha-tested maps,
   * displacement or clipping, built per mesh kind and side.
   */
  private noteShadowCaster(mesh: THREE.Mesh): void {
    if (this.backend !== 'webgl' || !mesh.castShadow) return;
    const instanced = mesh as THREE.InstancedMesh;
    const kind = `${Boolean(instanced.isInstancedMesh)}/${Boolean((mesh as THREE.SkinnedMesh).isSkinnedMesh)}/${Object.keys(mesh.geometry.morphAttributes).sort().join(',')}`;
    let fresh = false;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const textured = material as THREE.MeshStandardMaterial;
      const variant =
        mesh.customDepthMaterial !== undefined
          ? `custom:${mesh.customDepthMaterial.uuid}`
          : [
              kind,
              material.alphaTest > 0 && (textured.map != null || textured.alphaMap != null),
              textured.displacementMap != null && textured.displacementScale !== 0,
              material.alphaToCoverage,
              material.clipShadows && (material.clippingPlanes?.length ?? 0) > 0,
              material.shadowSide ?? material.side,
            ].join('/');
      if (this.casterVariants.has(variant)) continue;
      this.casterVariants.add(variant);
      fresh = true;
    }
    if (!fresh) return;
    for (const light of this.sunLights())
      if (this.shadowLights.has(light) && !light.shadow.autoUpdate) light.shadow.needsUpdate = true;
  }

  /** Build `mesh` for the frame's draw target, drawn with `material` when given. */
  private compileMesh(mesh: THREE.Mesh, material?: THREE.Material): Promise<unknown> {
    // With ambient occlusion every frame draws the world into its target, which writes normals
    // beside color: a build for the canvas would go unused, and the frame would build the object
    // again itself, mid-frame, creating its pipeline synchronously. Wait for the pass to load.
    const load = this.occlusionOptions !== undefined ? this.occlusionLoad : undefined;
    if (load !== undefined && this.occlusion === undefined) {
      const retry = (): Promise<unknown> => this.compileMesh(mesh, material);
      return load.then(retry, retry);
    }
    const occlusion =
      this.occlusionOptions !== undefined && this.occlusion?.camera === this.camera
        ? this.occlusion.pass
        : undefined;
    return this.compiling(mesh, material, () => {
      if (occlusion !== undefined) return occlusion.compile(mesh);
      if (this.backend === 'webgl') return this.compileWebGl(mesh);
      return this.three.compileAsync(mesh, this.camera, this.scene);
    });
  }

  /** Run a build of `mesh` (with `material` when given) for the scene's lights, seen and unculled. */
  private compiling<T>(mesh: THREE.Mesh, material: THREE.Material | undefined, build: () => T): T {
    const visible = mesh.visible,
      culled = mesh.frustumCulled,
      shown = mesh.material;
    mesh.visible = true;
    mesh.frustumCulled = false;
    // The compile reads the material before its first await, so it is restored while it runs.
    if (material !== undefined) mesh.material = material;
    const traverse = this.scene.traverseVisible;
    const ownTraverse = Object.hasOwn(this.scene, 'traverseVisible');
    try {
      if (this.scene.onBeforeRender === THREE.Object3D.prototype.onBeforeRender) {
        // compileAsync traverses the target scene only to gather lights, once for EVERY mesh, on
        // both backends. Keep the real scene identity (node/render-object cache keys depend on
        // it), but gather its lights once between rendered frames instead of rescanning thousands
        // of tile meshes.
        const lights = this.sceneLights();
        this.scene.traverseVisible = (visit) => {
          for (const light of lights) visit(light);
        };
      }
      return build();
    } finally {
      if (ownTraverse) this.scene.traverseVisible = traverse;
      else delete (this.scene as Partial<THREE.Scene>).traverseVisible;
      mesh.visible = visible;
      mesh.frustumCulled = culled;
      mesh.material = shown;
    }
  }

  /**
   * Three's compileAsync, but waiting for the programs built for this mesh. Three polls each
   * material's current program, which the next frame resets for whatever it drew last: a
   * material shared with drawn meshes (every building's wall) reported its ready program while
   * the instanced variant was still linking, and that variant's first draw waited for the link
   * mid-frame (130 ms in flight).
   */
  private compileWebGl(mesh: THREE.Mesh): Promise<unknown> {
    const programs = this.webGlPrograms(mesh);
    return new Promise<void>((resolve) => {
      const check = (): void => {
        // A disposed program (its material released meanwhile) counts as done.
        for (const program of programs)
          if (program.program === undefined || program.isReady()) programs.delete(program);
        if (programs.size === 0) resolve();
        else setTimeout(check, 10);
      };
      check();
    });
  }

  /**
   * Have three build `mesh`'s programs for the draw target bound now, and return them: those its
   * materials now use, and any it made besides. Linking goes on in parallel where the context can
   * (KHR_parallel_shader_compile): ask each `isReady` before drawing with it.
   */
  private webGlPrograms(mesh: THREE.Mesh): Set<WebGlProgramHandle> {
    const renderer = this.three as THREE.WebGLRenderer;
    const all = (): WebGlProgramHandle[] =>
      (renderer.info.programs ?? []) as unknown as WebGlProgramHandle[];
    const known = new Set(all());
    const programs = new Set<WebGlProgramHandle>();
    for (const material of renderer.compile(mesh, this.camera, this.scene)) {
      const program = (renderer.properties.get(material) as { currentProgram?: WebGlProgramHandle })
        .currentProgram;
      if (program !== undefined) programs.add(program);
    }
    // A double-sided transparent material builds a back- and a front-face program.
    for (const program of all()) if (!known.has(program)) programs.add(program);
    return programs;
  }

  /**
   * The scene's visible lights, for warm-up builds, as of this frame. Finding them is a walk of
   * the whole visible scene, and made once between rendered frames that was 1.2 ms of every frame
   * that prepared anything over a streamed city (two lights among nine thousand objects), which
   * in flight is all of them. So the lights found stand for `LIGHTS_REFRESH_MS`, or until the
   * scene's own children change, and each frame only checks which of them are still on show. A
   * light that appears deeper in the scene counts from the next walk: until then a warm-up is
   * built, and remembered, for the lights before it, so it is prepared again rather than taken
   * for ready.
   */
  private sceneLights(): THREE.Object3D[] {
    if (this.preparationLights !== undefined) return this.preparationLights;
    const now = performance.now();
    const children = this.scene.children.length;
    if (
      this.foundLights === undefined ||
      children !== this.foundLightsChildren ||
      now - this.foundLightsAt >= LIGHTS_REFRESH_MS
    ) {
      const lights: THREE.Object3D[] = [];
      // The prototype's walk: a compile in progress replaces the scene's own with this list.
      THREE.Object3D.prototype.traverseVisible.call(this.scene, (object) => {
        if ((object as THREE.Light).isLight) lights.push(object);
      });
      this.foundLights = lights;
      this.foundLightsChildren = children;
      this.foundLightsAt = now;
    }
    const scene = this.scene;
    this.preparationLights = this.foundLights.filter((light) => {
      for (let cursor: THREE.Object3D | null = light; cursor !== null; cursor = cursor.parent) {
        if (!cursor.visible) return false;
        if (cursor === scene) return true;
      }
      return false;
    });
    return this.preparationLights;
  }

  /**
   * What a lit program is built for besides its material and mesh: the scene's lights and which
   * cast shadows, the shadow map, fog, environment and output. Warm-ups are remembered under it.
   * Without it a material built before the sky's sun, its shadows or its reflections existed
   * counted as prepared, and the next tile drawing it built the real program mid-frame.
   */
  private programState(): string {
    let lights = '';
    for (const light of this.sceneLights())
      lights += `${light.type}${light.castShadow ? '*' : ''},`;
    const fog = this.scene.fog;
    const environment = this.scene.environment;
    const image = environment?.image as { height?: number } | undefined;
    return [
      lights,
      this.three.shadowMap.enabled,
      this.three.shadowMap.type,
      fog === null ? '' : (fog as THREE.FogExp2).isFogExp2 ? 'exp2' : 'linear',
      environment === null ? '' : `${environment.mapping}:${image?.height ?? ''}`,
      this.three.toneMapping,
      this.three.outputColorSpace,
    ].join('/');
  }

  private prepareWebGlGeometries(meshes: readonly THREE.Mesh[]): void {
    const renderer = this.three as THREE.WebGLRenderer;
    this.warmupTarget ??= new THREE.WebGLRenderTarget(1, 1);
    this.warmupMaterial ??= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const scene = new THREE.Scene();
    const ranges = new Map<THREE.BufferGeometry, { start: number; count: number }>();
    for (const mesh of meshes) {
      const geometry = mesh.geometry;
      if (!ranges.has(geometry)) ranges.set(geometry, { ...geometry.drawRange });
      const instanced = mesh as THREE.InstancedMesh;
      const proxy = instanced.isInstancedMesh
        ? new THREE.InstancedMesh(geometry, this.warmupMaterial, 0)
        : new THREE.Mesh(geometry, this.warmupMaterial);
      if (proxy instanceof THREE.InstancedMesh) {
        proxy.instanceMatrix = instanced.instanceMatrix;
        proxy.instanceColor = instanced.instanceColor;
      }
      proxy.frustumCulled = false;
      scene.add(proxy);
    }
    const target = renderer.getRenderTarget();
    try {
      for (const geometry of ranges.keys()) geometry.setDrawRange(0, 0);
      renderer.setRenderTarget(this.warmupTarget);
      renderer.render(scene, this.camera);
    } finally {
      for (const [geometry, range] of ranges) geometry.setDrawRange(range.start, range.count);
      renderer.setRenderTarget(target);
      // Proxies share the real attributes; disposing an instanced proxy would delete those buffers.
      scene.clear();
    }
  }

  render(): void {
    this.preparationLights = undefined;
    if (this.disposed) throw new Error('Renderer has been disposed');
    if (this.deviceLossReason !== undefined) {
      throw new Error(
        `WebGPU device lost: ${this.deviceLossReason}. Recreate the viewer, or reload with WebGL.`,
      );
    }
    if (this.backend === 'webgpu') this.three.info.reset();
    // After the host has posed the camera (and any floating-origin shift that brought).
    this.lampField.prepare();
    const sky = this.activeSky;
    const weather = this.activeWeather;
    // Spatial cloud shadows take the main layer's share of the sun on the ground, so the lights
    // keep it. Decided once for the frame, so the lights and the shadow uniforms always switch over
    // in the same frame.
    const cloudShadowed = weather?.shadowsActive ?? false;
    const cloudLayers = weather?.lightLayers(cloudShadowed);
    sky?.setCloudLayers(cloudLayers);
    sky?.update(this.environmentTimeOverride ?? this.environmentSeconds);
    const rig = findEnvironmentRig(this.scene);
    const light = sky
      ? sky.cloudLight
      : cloudLayers
        ? cloudLight(cloudLayers, this.rigSunElevation(rig))
        : CLEAR_CLOUD_LIGHT;
    // Only the environment rig is weather-managed; authored lamps remain independent.
    const rigGains = weather && rig ? this.rigCloudGains(rig, light) : undefined;
    rig?.traverse((object) => {
      if (!(object instanceof THREE.Light)) return;
      let base = this.weatherLightIntensities.get(object);
      if (!weather) {
        if (base !== undefined) {
          object.intensity = base;
          this.weatherLightIntensities.delete(object);
        }
        return;
      }
      if (base === undefined) {
        base = object.intensity;
        this.weatherLightIntensities.set(object, base);
      }
      object.intensity =
        base *
        (object instanceof THREE.DirectionalLight
          ? (rigGains?.direct ?? 1)
          : (rigGains?.diffuse ?? 1));
    });
    weather?.setViewportHeight(this.viewportHeight * this.pixelRatio);
    weather?.setLightExposure(cloudExposure(light));
    weather?.update(
      this.weatherTimeOverride ?? this.environmentSeconds,
      this.camera,
      this.worldOrigin,
      sky?.frame,
    );
    if (weather) weather.writeShadows(this.cloudShadows, cloudShadowed);
    else this.cloudShadows.molenCloudShadow.value.x = 0;
    writeSnowCover(this.snowCover, weather?.data.snowCover, this.worldOrigin);
    // Every lit shader samples the shadow map, but WebGPU uploads a texture's new data only when
    // some object that binds it refreshes, which static meshes do not: upload it here.
    const shadowMap = this.cloudShadows.molenCloudMap.value;
    if (weather && shadowMap.version !== this.cloudShadowMapVersion) {
      this.cloudShadowMapVersion = shadowMap.version;
      this.three.initTexture(shadowMap);
    }
    let reflectedAmbient: THREE.HemisphereLight | undefined;
    if (this.reflections) {
      const rig = findEnvironmentRig(this.scene);
      const ambient = rig?.children.find(
        (light): light is THREE.HemisphereLight => light instanceof THREE.HemisphereLight,
      );
      const sun = rig?.children.find(
        (light): light is THREE.DirectionalLight => light instanceof THREE.DirectionalLight,
      );
      this.skyState =
        sky?.reflectionState ??
        reflectionStateFromLights(
          ambient,
          sun,
          this.three.getClearColor(this.reflectionClearColor),
          light.cover,
        );
      this.reflections.update(this.skyState);
      if (this.reflections.active) reflectedAmbient = sky?.ambientLight ?? ambient;
    }
    this.hideReflectedAmbient(reflectedAmbient);
    // The haze for this frame: the camera's absolute height, and the sun it warms toward.
    let hazeSun: THREE.Vector3 | undefined;
    if (this.hazeSettings !== undefined) {
      const frameSun = sky?.frame.sunDirection;
      if (frameSun !== undefined) hazeSun = this.hazeSun.set(frameSun[0], frameSun[1], frameSun[2]);
      else {
        const rigSun = findEnvironmentRig(this.scene)?.children.find(
          (light) => light.userData.molenSunDirection instanceof THREE.Vector3,
        );
        if (rigSun !== undefined) hazeSun = this.hazeSun.copy(rigSun.userData.molenSunDirection);
      }
    }
    writeHaze(
      this.hazeUniforms,
      this.hazeSettings,
      this.camera.position.y + this.worldOrigin[1],
      hazeSun,
      light.beam,
    );
    writeFogTop(this.hazeUniforms, weather?.fogTop, this.camera.position.y + this.worldOrigin[1]);
    const baseFog = this.scene.fog;
    if (weather)
      this.scene.fog = weather.fogFor(
        baseFog,
        sky?.frame,
        this.hazeSettings !== undefined ? this.hazeUniforms.molenHaze.value : undefined,
      );
    this.updateWebGpuHaze?.();
    const occlusion = this.currentOcclusion();
    // A WebGL canvas without a float depth buffer: the frame is drawn into a target that has one.
    // So is every frame with effects or the lens on it, which run inside that target.
    const effects = this.effectsNow();
    const lens = this.frameLens();
    const finished = effects !== undefined || lens !== undefined;
    const depthTarget = finished ? this.finishingTarget() : this.depthTarget;
    const offscreen = depthTarget?.begin() === true;
    const hidden = finished && offscreen ? this.hideAfterLens() : undefined;
    const seen = effects?.keep === true ? this.seenSettings : undefined;
    if (seen !== undefined)
      this.seen.begin(seen, this.camera, this.worldOrigin, sky, this.scene.fog?.color);
    else this.seen.keep(undefined, this.camera, this.worldOrigin);
    try {
      if (occlusion) {
        if (sky) {
          sky.update(this.environmentTimeOverride ?? this.environmentSeconds);
          sky.prepareCamera(this.camera);
        }
        this.applyShadowFocus();
        const autoReset = this.three.info.autoReset;
        this.three.info.reset();
        this.three.info.autoReset = false;
        try {
          this.optimized(() => occlusion.render(sky, !this.occlusionSuspended));
        } finally {
          this.three.info.autoReset = autoReset;
        }
      } else if (sky) {
        sky.update(this.environmentTimeOverride ?? this.environmentSeconds);
        sky.prepareCamera(this.camera);
        this.applyShadowFocus();
        const autoClear = this.three.autoClear;
        const autoReset = this.three.info.autoReset;
        this.three.info.reset();
        this.three.info.autoReset = false;
        try {
          this.three.render(sky.scene, sky.camera);
          this.three.autoClear = false;
          this.renderScene();
        } finally {
          this.three.autoClear = autoClear;
          this.three.info.autoReset = autoReset;
        }
      } else {
        this.applyShadowFocus();
        this.renderScene();
      }
      let shown = false;
      this.seen.end();
      if (hidden !== undefined) {
        for (const [object, visible] of hidden) object.visible = visible;
        hidden.clear();
        shown = this.finishFrame(depthTarget as FloatDepthTarget, effects, lens);
      }
      // The copy to the canvas writes it opaque; a frame drawn there directly is made so.
      if (this.backend === 'webgl' && !shown && !(offscreen && depthTarget?.present() === true))
        opaqueDrawingBuffer(this.three as THREE.WebGLRenderer);
      // Upload warm-ups and reflection filtering also render offscreen. Only a completed
      // visible frame may replace the stats exposed to hosts and adaptive quality policies.
      const info = this.three.info.render;
      this.lastRenderStats.drawCalls = 'drawCalls' in info ? info.drawCalls : info.calls;
      this.lastRenderStats.triangles = info.triangles;
    } finally {
      this.scene.fog = baseFog;
      this.seen.end();
      if (hidden !== undefined) for (const [object, visible] of hidden) object.visible = visible;
      // A frame that threw part way: nothing later may draw into its target by mistake.
      if (offscreen) depthTarget?.cancel();
    }
    // After the visible frame, its stats taken and every world matrix current: a face of the
    // subject's surroundings, used from the frame after next.
    this.reflectionProbe?.capture(performance.now() / 1000, this.camera);
  }

  /**
   * For a reflection capture: hide the render groups wholly beyond `range` of `center` from its
   * walk, and bring up to date the world matrices of those it keeps, which the frame's walk may
   * have skipped (see cullOutOfView). Returns what shows them again.
   */
  private pruneForReflections(center: THREE.Vector3, range: number): () => void {
    const hidden: THREE.Object3D[] = [];
    for (const group of this.renderGroups) {
      const parent = group.parent;
      if (parent === null || !group.visible) continue;
      const bounds = group.userData[RENDER_BOUNDS] as THREE.Box3 | undefined;
      if (bounds === undefined || bounds.isEmpty()) continue;
      if (group.userData[RENDER_BOUNDS_STALE] === true) continue;
      if (!groupInScene(group, this.scene)) continue;
      // The frame's walk has just brought every parent up to date.
      cullBox.copy(bounds).applyMatrix4(parent.matrixWorld);
      if (cullBox.distanceToPoint(center) <= range) {
        if (group.matrixWorldNeedsUpdate || group.userData[RENDER_MATRICES_STALE] === true) {
          group.userData[RENDER_MATRICES_STALE] = false;
          group.updateMatrixWorld();
        }
        continue;
      }
      group.visible = false;
      hidden.push(group);
    }
    return () => {
      for (const group of hidden) group.visible = true;
    };
  }

  /**
   * While a reflection face draws (WebGL): draw only what has its programs linked for the face's
   * target; returns what ends that, and then builds what was held back, for up to
   * `CAPTURE_BUILD_MS`. The face's target is a plain render target, so three
   * builds every program for it apart from the frame's own, which counts as the canvas (tone
   * mapped, sRGB out). Warm-ups build the frame's alone, and each kind of material first met
   * within the probe's range waited mid-frame for its program to link: flying a P-51 over Las
   * Vegas at Balanced, 25 links a minute of 0.2-3 s each (2026-12-08). Built outside a draw, a
   * program links in parallel (KHR_parallel_shader_compile); what waits for it is missing from a
   * map or two. Most are drawn at the next face: tiles carry materials of their own whose programs
   * three already has.
   */
  private holdUnbuiltCaptures(): () => void {
    if (this.backend !== 'webgl') return () => {};
    const renderer = this.three as THREE.WebGLRenderer;
    const own = Object.hasOwn(renderer, 'renderBufferDirect');
    const direct = renderer.renderBufferDirect;
    const state = `${this.programState()}/capture`;
    const unbuilt = new Map<THREE.Material, Map<string, THREE.Mesh>>();
    const linking = new Set<WebGlProgramHandle>();
    renderer.renderBufferDirect = (
      camera,
      scene: THREE.Scene | null,
      geometry,
      material,
      object,
      group,
    ) => {
      const mesh = object as THREE.Mesh;
      // Shadow and blur passes draw without a scene, and three's background is its own.
      if (
        scene !== null &&
        mesh.isMesh === true &&
        mesh.parent !== null &&
        !this.captureReady(mesh, material, state, unbuilt, linking)
      )
        return;
      direct.call(renderer, camera, scene as THREE.Scene, geometry, material, object, group);
    };
    return () => {
      if (own) renderer.renderBufferDirect = direct;
      else delete (renderer as Partial<THREE.WebGLRenderer>).renderBufferDirect;
      if (unbuilt.size === 0) return;
      // Built for a plain target, as the face's is: three keys their programs alike.
      this.warmupTarget ??= new THREE.WebGLRenderTarget(1, 1);
      const target = renderer.getRenderTarget();
      const face = renderer.getActiveCubeFace();
      const level = renderer.getActiveMipmapLevel();
      renderer.setRenderTarget(this.warmupTarget);
      try {
        const started = performance.now();
        for (const [material, kinds] of unbuilt) {
          const builds = this.capturePrograms.get(material);
          for (const [key, mesh] of kinds) {
            if (builds === undefined || performance.now() - started > CAPTURE_BUILD_MS) return;
            builds.set(key, {
              version: captureVersion(material),
              programs: this.compiling(mesh, material, () => this.webGlPrograms(mesh)),
            });
          }
        }
      } finally {
        renderer.setRenderTarget(target, face, level);
      }
    };
  }

  /**
   * Whether `material`'s programs for `mesh` in a reflection face have linked. Not yet built, it is
   * noted in `unbuilt` for the end of the face; `linking` holds this face's answer for programs
   * still linking, so each is asked once a face.
   */
  private captureReady(
    mesh: THREE.Mesh,
    material: THREE.Material,
    state: string,
    unbuilt: Map<THREE.Material, Map<string, THREE.Mesh>>,
    linking: Set<WebGlProgramHandle>,
  ): boolean {
    let builds = this.capturePrograms.get(material);
    if (builds === undefined) {
      builds = new Map();
      this.capturePrograms.set(material, builds);
    }
    const key = `${programKind(mesh)}/${state}`;
    const entry = builds.get(key);
    // Changed since (a map arrived, a define was set): built again, as if new.
    const built = entry?.version === captureVersion(material) ? entry.programs : undefined;
    if (built === true) return true;
    if (built === undefined) {
      let kinds = unbuilt.get(material);
      if (kinds === undefined) {
        kinds = new Map();
        unbuilt.set(material, kinds);
      }
      if (!kinds.has(key)) kinds.set(key, mesh);
      return false;
    }
    for (const program of built) {
      if (linking.has(program)) return false;
      // A released program (its material disposed meanwhile) is never drawn: count it linked.
      if (program.program !== undefined && !program.isReady()) {
        linking.add(program);
        return false;
      }
    }
    builds.set(key, { version: captureVersion(material), programs: true });
    return true;
  }

  /** The lens this frame shows, or undefined: none set, nothing it would change, or no way to. */
  private frameLens(): Required<LensSettings> | undefined {
    const lens = this.lensSettings;
    if (lens === undefined || !this.lensAvailable || lensIsNeutral(lens, this.lensFrame.amount))
      return undefined;
    return lens;
  }

  /** The screen effects this frame shows on WebGL, or undefined: none on, or no way to draw them. */
  private effectsNow(): FrameEffectSettings | undefined {
    const bloom = this.bloomSettings;
    const options = this.occlusionSuspended ? undefined : this.occlusionOptions;
    const contact = this.occlusionSuspended ? undefined : this.contactNow();
    const grade =
      this.gradeSettings === undefined ||
      gradeIsNeutral(this.gradeSettings) ||
      this.frameLens() !== undefined
        ? undefined
        : this.gradeSettings;
    const seen = this.occlusionSuspended ? undefined : this.seenSettings;
    if ((bloom ?? options ?? contact ?? grade ?? seen) === undefined || !this.frameEffectsAvailable)
      return undefined;
    return {
      bloom,
      keep: seen !== undefined,
      contact,
      grade,
      occlusion: options && {
        ...OCCLUSION_DEFAULTS,
        radius: options.radius ?? OCCLUSION_DEFAULTS.radius,
        strength: options.strength ?? OCCLUSION_DEFAULTS.strength,
        reach: options.reach ?? OCCLUSION_DEFAULTS.reach,
      },
    };
  }

  /** This frame's contact shadows: none without a sun over the horizon, fading out as night falls. */
  private contactNow(): FrameContactShadows | undefined {
    const settings = this.contactSettings;
    if (settings === undefined || this.backend !== 'webgl') return undefined;
    const light = this.sunLights().find((sun) => sun.visible && sun.intensity > 0);
    if (light === undefined) return undefined;
    const toSun =
      light === this.activeSky?.sunLight
        ? this.contactSun.fromArray(this.activeSky.frame.sunDirection)
        : this.contactSun.copy(light.userData.molenSunDirection as THREE.Vector3);
    toSun.normalize();
    // What is not sky light in a pixel may be a lamp's as well as the sun's, and after dark is.
    const day =
      (1 - this.night.molenNight.value.x) * THREE.MathUtils.smoothstep(toSun.y, 0.02, 0.1);
    const strength = settings.strength * day;
    return strength > 0.01 ? { ...settings, strength, toSun } : undefined;
  }

  /**
   * The target a frame with effects or a lens is drawn into: the one the canvas needs anyway, or
   * one made for them on first need.
   */
  private finishingTarget(): FloatDepthTarget | undefined {
    if (this.depthTarget !== undefined) return this.depthTarget;
    this.finishTarget ??= FloatDepthTarget.create(
      this.three as THREE.WebGLRenderer,
      this.antialias,
    );
    if (this.finishTarget === undefined) this.finishTargetFailed = true;
    return this.finishTarget;
  }

  /** Give back what only effects and the lens needed, once neither is on. */
  private releaseFinish(): void {
    if (
      (this.bloomSettings ?? this.contactSettings ?? this.gradeSettings ?? this.seenSettings) ===
        undefined &&
      (this.occlusionOptions === undefined || this.backend !== 'webgl')
    ) {
      this.frameEffects?.dispose();
      this.frameEffects = undefined;
      if (this.lensSettings === undefined) {
        this.finishTarget?.dispose();
        this.finishTarget = undefined;
      }
    }
  }

  /** Hide the after-lens objects from the world's pass; returns what each was. */
  private hideAfterLens(): Map<THREE.Object3D, boolean> {
    const hidden = new Map<THREE.Object3D, boolean>();
    for (const object of this.afterLens) {
      hidden.set(object, object.visible);
      object.visible = false;
    }
    return hidden;
  }

  /**
   * Effects over the world drawn so far, then the lens, then the after-lens objects over both, into
   * `target`. True when the frame is on the canvas already, with nothing left to present.
   */
  private finishFrame(
    target: FloatDepthTarget,
    effects: FrameEffectSettings | undefined,
    lens: Required<LensSettings> | undefined,
  ): boolean {
    const three = this.three as THREE.WebGLRenderer;
    const after = [...this.afterLens].filter(
      (object) => groupInScene(object, this.scene) && drawsAnything(object),
    );
    if (effects !== undefined) {
      this.frameEffects ??= new FrameEffects(three);
      const last = lens === undefined && after.length === 0;
      const done = target.applyEffects(this.frameEffects, effects, this.camera, last);
      this.seen.keep(done ? this.frameEffects.seen : undefined, this.camera, this.worldOrigin);
      if (done && last) return true;
    }
    if (lens !== undefined) {
      this.lensPass ??= new LensPass(three);
      this.lensFrame.camera = this.camera;
      if (!target.applyLens(this.lensPass, lens, this.lensFrame)) this.lensFailed = true;
    }
    if (after.length === 0) return false;
    const autoClear = three.autoClear;
    three.autoClear = false;
    try {
      for (const object of after) three.render(object, this.camera);
    } finally {
      three.autoClear = autoClear;
    }
    return false;
  }

  /**
   * The PMREM supplies both diffuse sky irradiance and specular reflection, so while it is the
   * scene environment the hemisphere it was sampled from must not light surfaces as well. The
   * light is hidden, between frames too, rather than dimmed for the visible draw alone: three's
   * WebGPU renderer updates light uniforms once per frame of its own clock, and warm-up compiles
   * finish between viewer frames, so a light restored after each draw could leave its full
   * intensity in the next frame's uniforms and the whole scene flashed bright for that frame.
   * Its intensity stays the authored value for weather and hosts; it shows again when a host
   * environment takes over or the renderer is disposed.
   */
  /** Sine of the environment rig's sun elevation (1 without one), for the light budget. */
  private rigSunElevation(rig: THREE.Object3D | undefined): number {
    const sun = rig?.children.find(
      (light) => light.userData.molenSunDirection instanceof THREE.Vector3,
    );
    return sun ? (sun.userData.molenSunDirection as THREE.Vector3).y : 1;
  }

  /** The light budget's gains for an authored rig, from its lights' unweathered intensities. */
  private rigCloudGains(rig: THREE.Object3D, light: CloudLight): CloudLightGains {
    let sun = 0;
    let fill = 0;
    for (const object of rig.children) {
      if (!(object instanceof THREE.Light)) continue;
      const base = this.weatherLightIntensities.get(object) ?? object.intensity;
      if (object instanceof THREE.DirectionalLight) {
        const direction = object.userData.molenSunDirection;
        const y =
          direction instanceof THREE.Vector3
            ? direction.y
            : this.rigDirection.subVectors(object.position, object.target.position).normalize().y;
        sun += base * Math.max(0, y);
      } else if (object instanceof THREE.HemisphereLight || object instanceof THREE.AmbientLight)
        fill += base * luminance(object.color);
    }
    return cloudLightGains(light, sun, fill);
  }

  private hideReflectedAmbient(light: THREE.HemisphereLight | undefined): void {
    const hidden = this.hiddenAmbient;
    if (hidden !== undefined && hidden.light !== light) {
      if (hidden.light.visible !== hidden.visible) this.shadowCastersWarmed = false;
      hidden.light.visible = hidden.visible;
      this.hiddenAmbient = undefined;
      // Shown again: the next warm-up looks for it rather than waiting out the last walk.
      this.foundLights = undefined;
    }
    if (light === undefined) return;
    this.hiddenAmbient ??= { light, visible: light.visible };
    if (light.visible) this.shadowCastersWarmed = false;
    light.visible = false;
  }

  private renderScene(): void {
    const warmup = this.shadowCasterWarmup();
    if (warmup !== undefined) this.scene.add(warmup);
    try {
      this.cullOutOfView();
      if (this.backend === 'webgl') advanceSkinningFrame(this.three as THREE.WebGLRenderer);
      else if (this.three.shadowMap.enabled) this.sceneLights().forEach(castFor);
      this.optimized(() => this.three.render(this.scene, this.camera));
      this.drawLists?.finish(this.hiddenCulling?.leftOut);
    } finally {
      this.hiddenArmed = false;
      this.hiddenCulling?.release();
      for (const group of this.culledGroups) group.visible = true;
      this.culledGroups.length = 0;
      if (warmup !== undefined) {
        warmup.removeFromParent();
        for (const child of warmup.children) {
          const mesh = child as THREE.Mesh;
          mesh.geometry.dispose();
          (mesh.material as THREE.Material).dispose();
        }
      }
    }
  }

  /**
   * Hide, for the scene walk about to start, every render group whose bounds lie wholly outside
   * the camera's view: three then skips it and everything under it when it brings world matrices
   * up to date, updates levels of detail and gathers what to draw, none of which can draw
   * anything from it. Shown again when the render ends (see `renderScene`), so nothing outside the
   * render sees a group hidden. Shadow maps are walked on their own terms (`installShadowCulling`).
   */
  private cullOutOfView(): void {
    if (!this.cullGroups || this.renderGroups.size === 0) return;
    // Three's WebGPU shadow node submits another walk inside the camera render.
    // It has no WebGL-style shadow hook to restore offscreen casters for that walk.
    if (this.backend === 'webgpu' && this.three.shadowMap.enabled) {
      const due = (object: THREE.Object3D): boolean => {
        const shadow = (object as THREE.DirectionalLight).shadow;
        return object.castShadow && !!shadow && (shadow.autoUpdate || shadow.needsUpdate);
      };
      if (this.sunLights().some(due) || this.sceneLights().some(due)) return;
    }
    const camera = this.camera;
    // As three's render will: the camera's world matrix and its inverse, current for this frame.
    if (camera.parent === null && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld();
    viewProjection(camera, cullMatrix);
    const now = performance.now();
    const lists = this.drawLists;
    lists?.begin(camera, now);
    const inView = this.groupsInView;
    inView.length = 0;
    for (const group of this.renderGroups) {
      // Let go of without being removed (its parent was set by hand).
      const parent = group.parent;
      if (parent === null) continue;
      const bounds = group.userData[RENDER_BOUNDS] as THREE.Box3 | undefined;
      if (bounds === undefined || !group.visible || bounds.isEmpty()) continue;
      // Content changed size since the bounds were worked out: not culled until they are again.
      if (group.userData[RENDER_BOUNDS_STALE] === true) continue;
      if (!groupInScene(group, this.scene)) continue;
      // The frame the bounds are in: brought up to date here, since the walk that would is the
      // one being pruned (a floating-origin rebase moves it between frames).
      if (cullFrames.get(parent) !== cullPass) {
        cullFrames.set(parent, cullPass);
        parent.updateWorldMatrix(true, false);
      }
      cullBox.copy(bounds).applyMatrix4(parent.matrixWorld);
      if (boxOutsideView(cullMatrix, cullBox.min, cullBox.max)) {
        group.visible = false;
        this.culledGroups.push(group);
        continue;
      }
      const at = inView.push(group) - 1;
      let box = this.boundsInView[at];
      if (box === undefined) {
        box = new THREE.Box3();
        this.boundsInView[at] = box;
      }
      box.copy(cullBox);
    }
    cullPass++;
    // The solids standing in the groups in view, before any of them is taken to be seen.
    const hidden = this.hiddenCulling;
    if (hidden !== undefined) {
      hidden.begin(camera, inView, now, this.three.getDrawingBufferSize(drawingBuffer).y);
      this.hiddenArmed = true;
    }
    for (let i = 0; i < inView.length; i++) {
      const group = inView[i] as THREE.Object3D;
      const box = this.boundsInView[i] as THREE.Box3;
      // In view: walked by three, unless it stands behind something, or its kept draw list stands
      // in for it this frame, when it is hidden from the view's walks like a group out of view
      // (see hidden-culling.ts and group-draw-lists.ts).
      if (hidden?.hides(box) !== true && lists?.take(group, box) !== true) continue;
      group.visible = false;
      this.culledGroups.push(group);
    }
    inView.length = 0;
  }

  /**
   * Wrap a WebGL shadow pass none of these has wrapped yet (the renderer's first, or the one three
   * makes when a context is restored), innermost first: maps of depth alone for whatever is
   * drawn; the subject's map, drawn from its own root, which the pruning of render groups has no
   * part in; then the pruning; the small things each map is given; then the near map and the far
   * one, so that their drawing comes through all of it.
   */
  private wrapShadowPass(
    gl: THREE.WebGLRenderer,
    subject: SubjectShadow,
    small: SmallCasters,
    near: NearShadow,
    far: FarShadow,
  ): void {
    installDepthOnlyShadowMaps(gl);
    this.releaseShadowOnly = installShadowOnly(gl);
    subject.install(gl);
    if (this.cullGroups) {
      this.releaseShadowCulling?.();
      this.installShadowCulling(gl);
    }
    small.install(gl, near.light);
    near.install(gl);
    far.install(gl);
    if (this.hiddenCulling !== undefined) this.installHiddenCulling(gl, this.hiddenCulling);
  }

  /**
   * Take what is hidden out of the frame's draw list. Three has listed and sorted the frame's
   * draws when it runs its shadow pass, and reads the list after it. The maps are drawn first:
   * they take the scene's meshes as built, not as this cuts them down.
   */
  private installHiddenCulling(gl: THREE.WebGLRenderer, culling: HiddenCulling): void {
    const shadowMap = gl.shadowMap as unknown as {
      render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
    };
    const render = shadowMap.render;
    if (typeof render !== 'function') return;
    const lists = (
      gl as unknown as { renderLists: { get(scene: THREE.Object3D, depth: number): ListedDraws } }
    ).renderLists;
    shadowMap.render = (lights, scene, camera): void => {
      const own = this.hiddenArmed && scene === this.scene && camera === this.camera;
      if (own) this.hiddenArmed = false;
      render.call(shadowMap, lights, scene, camera);
      if (own) culling.leaveOut(lists.get(scene, 0));
    };
  }

  /**
   * Walk each shadow map's casters without the render groups that cannot cast into it. A map is
   * drawn from its light, so what counts is the light's own view, not the camera's: groups hidden
   * for the camera come back for a light that reaches them (with their world matrices and levels
   * of detail brought up to date, which the scene's walk skipped), and groups the camera sees stay
   * out of a map that ends short of them. The sun's focused map covers a few hundred meters of a
   * view tens of kilometers deep, and three walked every object of that view for it. Lights
   * other than directional ones keep every group, as before.
   */
  private installShadowCulling(renderer: THREE.WebGLRenderer): void {
    const shadowMap = renderer.shadowMap as unknown as {
      render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
    };
    const render = shadowMap.render;
    // A renderer without a shadow pass of its own (a test double) has nothing to prune.
    if (typeof render !== 'function') return;
    const matrices: THREE.Matrix4[] = [];
    const depths: ViewDepth[] = [];
    /** When each group out of view last had its levels of detail chosen for a shadow map. */
    const shadowLods = new WeakMap<THREE.Object3D, number>();
    shadowMap.render = (lights, scene, camera): void => {
      if (
        !this.cullGroups ||
        this.renderGroups.size === 0 ||
        lights.length === 0 ||
        !renderer.shadowMap.enabled
      ) {
        render.call(shadowMap, lights, scene, camera);
        return;
      }
      // Only maps about to be drawn, as three decides it.
      const shadowOf = (light: THREE.Light): THREE.LightShadow | undefined =>
        (light as THREE.Light & { shadow?: THREE.LightShadow }).shadow;
      const drawn = lights.filter((light) => {
        const shadow = shadowOf(light);
        return shadow !== undefined && (shadow.autoUpdate || shadow.needsUpdate);
      });
      // Every map stands this frame (see focusedShadowDue): nothing to prune for.
      if (drawn.length === 0) {
        render.call(shadowMap, lights, scene, camera);
        return;
      }
      const directional = drawn.every(
        (light) => (light as THREE.DirectionalLight).isDirectionalLight,
      );
      let count = 0;
      if (directional)
        for (const light of drawn) {
          const shadow = shadowOf(light) as THREE.LightShadow;
          shadow.updateMatrices(light);
          let matrix = matrices[count];
          if (matrix === undefined) {
            matrix = new THREE.Matrix4();
            matrices[count] = matrix;
          }
          viewProjection(shadow.camera, matrix);
          // The map's whole box, as three culls its casters: ground far along the light lines up
          // with the map's sides without being in it.
          const lens = shadow.camera as THREE.OrthographicCamera;
          depths[count] = { view: lens.matrixWorldInverse, near: lens.near, far: lens.far };
          count++;
        }
      const changed: THREE.Object3D[] = [];
      const hidden = new Set(this.culledGroups);
      const now = performance.now();
      for (const group of this.renderGroups) {
        const parent = group.parent;
        if (parent === null) continue;
        const culled = hidden.has(group);
        if (!culled && !group.visible) continue;
        const bounds = group.userData[RENDER_BOUNDS] as THREE.Box3 | undefined;
        let reached =
          !directional ||
          bounds === undefined ||
          bounds.isEmpty() ||
          group.userData[RENDER_BOUNDS_STALE] === true;
        if (!reached) {
          cullBox.copy(bounds as THREE.Box3).applyMatrix4(parent.matrixWorld);
          for (let i = 0; i < count && !reached; i++)
            reached = !boxOutsideView(
              matrices[i] as THREE.Matrix4,
              cullBox.min,
              cullBox.max,
              depths[i],
            );
        }
        if (reached === !culled) continue;
        group.visible = reached;
        changed.push(group);
        if (!reached) continue;
        // Left out of the scene's walk this frame. Its world matrices are behind if the walk it
        // skipped was a forced one (a rebase), which a group that skips hidden walks remembers
        // in its own flag, or if its owner has added content since (RENDER_MATRICES_STALE); and
        // its levels of detail were last chosen when it was in view, so they are chosen again
        // for the view camera, every so often. A low sun's map takes in a dozen such tiles
        // behind the camera, and walking each of them twice a frame cost what culling saved.
        if (group.matrixWorldNeedsUpdate || group.userData[RENDER_MATRICES_STALE] === true) {
          group.userData[RENDER_MATRICES_STALE] = false;
          group.updateMatrixWorld();
        }
        // A group drawn from its kept list is in view, and three walks it again soon enough: its
        // levels of detail stay as that walk left them, which is what the list draws.
        if (this.drawLists?.lists(group) === true) continue;
        if (now - (shadowLods.get(group) ?? Number.NEGATIVE_INFINITY) < SHADOW_LOD_MS) continue;
        shadowLods.set(group, now);
        group.traverseVisible((object) => {
          const lod = object as THREE.LOD;
          if (lod.isLOD && lod.autoUpdate) lod.update(camera);
        });
      }
      try {
        render.call(shadowMap, lights, scene, camera);
      } finally {
        for (const group of changed) group.visible = !group.visible;
      }
    };
    this.releaseShadowCulling = (): void => {
      shadowMap.render = render;
    };
  }

  /**
   * Once WebGL sun shadows draw, a frame of degenerate casters (one plain and one instanced mesh
   * per side): the shadow pass builds a depth program for each kind of caster the first time it
   * draws one, and the first double-sided caster in view held a mid-flight frame 10 ms. The
   * shadow pass keeps its depth materials, so the programs stay built; three keys them by the
   * scene's light counts too, so a light the renderer shows or hides warms them again.
   */
  private shadowCasterWarmup(): THREE.Group | undefined {
    if (this.shadowCastersWarmed || this.backend !== 'webgl' || !this.three.shadowMap.enabled)
      return undefined;
    if (!this.sunLights().some((light) => light.castShadow && light.shadow.intensity > 0))
      return undefined;
    this.shadowCastersWarmed = true;
    const group = new THREE.Group();
    group.name = 'molen:shadow-caster-warmup';
    for (const side of [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide])
      for (const instanced of [false, true]) {
        // One triangle with no area: nothing to draw, in either pass.
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(new Array(9).fill(0), 3),
        );
        geometry.setAttribute(
          'normal',
          new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3),
        );
        const material = new THREE.MeshBasicMaterial({
          side,
          colorWrite: false,
          depthWrite: false,
        });
        const mesh = instanced
          ? new THREE.InstancedMesh(geometry, material, 1)
          : new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        group.add(mesh);
      }
    return group;
  }

  private optimized(draw: () => void): void {
    if (this.optimizer === undefined) {
      draw();
      return;
    }
    if (!this.optimizer.prepare(this.scene, this.camera)) {
      draw();
      return;
    }
    const autoUpdate = this.scene.matrixWorldAutoUpdate;
    this.scene.matrixWorldAutoUpdate = false;
    try {
      draw();
    } finally {
      this.scene.matrixWorldAutoUpdate = autoUpdate;
      this.optimizer.finish();
    }
  }

  /**
   * Screen-space ambient occlusion: creases, corners and the ground around buildings and trees
   * darken a little, as light from all round cannot reach them. On WebGL it takes away light from
   * the sky only, never the sun's, and runs over the drawn frame (three/frame-effects.ts), where
   * `frameEffectsAvailable`. On WebGPU the frame renders through a node pipeline, and frames draw
   * directly while that compiles.
   */
  setAmbientOcclusion(enabled: boolean, options: AmbientOcclusionOptions = {}): void {
    if (this.disposed) throw new Error('Renderer has been disposed');
    const next = enabled ? { ...options } : undefined;
    const current = this.occlusionOptions;
    if (
      next !== undefined &&
      current !== undefined &&
      next.radius === current.radius &&
      next.strength === current.strength &&
      next.reach === current.reach
    )
      return;
    this.occlusion?.pass.dispose();
    this.occlusion = undefined;
    this.occlusionOptions = next;
    if (next === undefined) this.releaseFinish();
    // Load the pass now, so objects prepared from here on build their shaders for its target.
    this.currentOcclusion();
  }

  /**
   * Skip the occlusion computation while keeping ambient occlusion set up. On WebGPU the frame
   * still draws into its target, and the image is copied out unshaded: each object's shaders are
   * built for one draw target, so turning occlusion off and on again (`setAmbientOcclusion`) built
   * every object in view again, mid-frame, when the target changed; suspending changes nothing
   * there. On WebGL it keeps the passes and their buffers.
   */
  suspendAmbientOcclusion(suspended: boolean): void {
    if (this.disposed) throw new Error('Renderer has been disposed');
    this.occlusionSuspended = suspended;
  }

  /** The occlusion pass for the current camera, building one in the background when needed. */
  private currentOcclusion(): WebGpuAmbientOcclusion | undefined {
    const options = this.occlusionOptions;
    if (options === undefined || this.backend !== 'webgpu') return undefined;
    if (this.occlusion !== undefined && this.occlusion.camera !== this.camera) {
      this.occlusion.pass.dispose();
      this.occlusion = undefined;
    }
    if (this.occlusion === undefined && this.occlusionLoad === undefined) {
      const camera = this.camera;
      this.occlusionLoad = import('./webgpu-ambient-occlusion')
        .then(({ createWebGpuAmbientOcclusion }) =>
          createWebGpuAmbientOcclusion(this.three as WebGPURenderer, this.scene, camera, options),
        )
        .then((pass) => {
          if (this.disposed || this.occlusionOptions !== options) pass.dispose();
          else this.occlusion = { camera, pass };
        })
        .finally(() => {
          this.occlusionLoad = undefined;
        });
    }
    return this.occlusion?.camera === this.camera ? this.occlusion.pass : undefined;
  }

  /**
   * Use for independent terrain/content chunks. WebGPU caches eligible opaque draw commands.
   * Both backends skip groups outside the camera when safe, once the owner states the group's
   * bounds in `userData.renderBounds` (see `RENDER_BOUNDS`) and keeps them true as its content
   * changes (`expandRenderBounds`, `markRenderBoundsChanged`): see `cullRenderGroups`.
   */
  createRenderGroup(): THREE.Group {
    const group = this.optimizer?.createGroup() ?? new THREE.Group();
    if (this.cullGroups) {
      group.addEventListener('added', this.groupAdded);
      group.addEventListener('removed', this.groupRemoved);
      if (this.listGroups && !this.disposed)
        this.drawLists ??= new GroupDrawLists(this.three as THREE.WebGLRenderer, this.scene);
    }
    return group;
  }

  /**
   * What the last frame did with the render groups in view: how many were drawn from their kept
   * draw lists and how many three walked (see `listRenderGroups`). Undefined where lists are not
   * kept (WebGPU, or switched off).
   */
  get drawListInfo(): GroupDrawListInfo | undefined {
    return this.drawLists?.info;
  }

  /**
   * What the last frame left out because it stood behind something, and the time that took (see
   * `cullHidden`). Undefined where nothing is (WebGPU, or switched off).
   */
  get hiddenCullingInfo(): HiddenCullingInfo | undefined {
    return this.hiddenCulling?.info;
  }

  /** Last completed visible frame, excluding offscreen resource preparation. */
  stats(): { drawCalls: number; triangles: number } {
    return { ...this.lastRenderStats };
  }

  /** Optional backend-specific GPU timing with the same nonblocking polling interface. */
  createGpuTimer(options: GpuFrameTimerOptions = {}): GpuFrameTimer | undefined {
    if (this.disposed) throw new Error('Renderer has been disposed');
    const timer =
      this.backend === 'webgpu'
        ? createWebGpuFrameTimer(this.three as WebGPURenderer, options)
        : createGpuFrameTimer((this.three as THREE.WebGLRenderer).getContext(), options);
    if (timer !== undefined) {
      const dispose = timer.dispose.bind(timer);
      timer.dispose = () => {
        this.timers.delete(timer);
        dispose();
      };
      this.timers.add(timer);
    }
    return timer;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.occlusionOptions = undefined;
    this.occlusion?.pass.dispose();
    this.occlusion = undefined;
    this.activeSky?.dispose();
    this.activeSky = undefined;
    this.activeWeather?.dispose();
    this.activeWeather = undefined;
    this.releaseContextRestore?.();
    this.releaseCloudShadows?.();
    this.farShadow?.dispose();
    this.nearShadow?.dispose();
    this.smallCasters?.dispose();
    this.releaseShadowCulling?.();
    this.subjectShadow?.dispose();
    this.releaseShadowOnly?.();
    this.depthTarget?.dispose();
    this.depthTarget = undefined;
    this.finishTarget?.dispose();
    this.finishTarget = undefined;
    this.frameEffects?.dispose();
    this.frameEffects = undefined;
    this.lensPass?.dispose();
    this.lensPass = undefined;
    this.drawLists?.dispose();
    this.drawLists = undefined;
    this.renderGroups.clear();
    this.cloudTextures.dispose();
    this.lampField.dispose();
    this.reflectionProbe?.dispose();
    this.reflections?.dispose();
    this.hideReflectedAmbient(undefined);
    findEnvironmentRig(this.scene)?.traverse((object) => {
      if (object instanceof THREE.Light) object.dispose();
    });
    this.admission.dispose();
    this.warmupTarget?.dispose();
    this.warmupMaterial?.dispose();
    for (const timer of this.timers) timer.dispose();
    this.timers.clear();
    this.optimizer?.dispose();
    this.worldRoot.clear();
    this.three.dispose();
    if (this.releaseContextOnDispose && this.backend === 'webgl') {
      (this.three as THREE.WebGLRenderer).forceContextLoss();
    }
  }
}

type Attribute = THREE.BufferAttribute | THREE.InterleavedBuffer;
type DisposeTarget = {
  addEventListener(type: 'dispose', listener: () => void): void;
  removeEventListener(type: 'dispose', listener: () => void): void;
};

/** A queued warm-up job shared by every preparation that awaits it. */
interface Warmup {
  promise: Promise<unknown>;
  controller: AbortController;
  /** Interested parties that can still withdraw; an unsignalled caller pins the job instead. */
  waiters: number;
  pinned: boolean;
  settled: boolean;
  /** Drop the job from the preparation caches, synchronously, before cancelling it. */
  forget: Array<() => void>;
}

/** One party's interest in queued warm-ups: a caller's signal, or a deferred mesh's lifetime. */
class WarmupInterest {
  private readonly joined = new Set<Warmup>();
  private released = false;
  constructor(private readonly cancel: (warmup: Warmup) => void) {}
  join(warmup: Warmup): void {
    if (this.released || this.joined.has(warmup)) return;
    this.joined.add(warmup);
    warmup.waiters++;
  }
  release(): void {
    if (this.released) return;
    this.released = true;
    for (const warmup of this.joined) {
      warmup.waiters--;
      this.cancel(warmup);
    }
    this.joined.clear();
  }
  settled(): Promise<unknown> {
    return Promise.allSettled(this.promises());
  }
  promises(): Promise<unknown>[] {
    return [...this.joined].map((warmup) => warmup.promise);
  }
}

interface PreparationLane {
  order?: () => number;
  /** Background work runs after normal admission work; only a root marked background awaits it. */
  readonly background: boolean;
  /** Admitted ahead of normal work (AdmissionOptions.priority 'urgent'). */
  readonly urgent: boolean;
  readonly jobs: Set<Promise<unknown>>;
  readonly glAttributes: Set<Attribute>;
  readonly glBatches: Array<{
    meshes: THREE.Mesh[];
    attributes: Attribute[];
    bytes: number;
    interests: Set<WarmupInterest | 'pinned'>;
  }>;
}

function createLane(background: boolean, urgent = false): PreparationLane {
  return { background, urgent, jobs: new Set(), glAttributes: new Set(), glBatches: [] };
}

/** What the renderer reads of a three WebGL program: its GL program, gone once released, and link. */
interface WebGlProgramHandle {
  program?: unknown;
  isReady(): boolean;
}

/**
 * The version of `material` a reflection face's programs are remembered under. Three draws a
 * transparent double-sided material in two passes and bumps its version for each, every draw, so
 * for those the version says nothing and counts as unchanged.
 */
function captureVersion(material: THREE.Material): number {
  return material.transparent && material.side === THREE.DoubleSide && !material.forceSinglePass
    ? -1
    : material.version;
}

/**
 * Everything of a mesh's own a program is built for: instancing and its colors, skinning,
 * attributes and morph targets. Warm-ups are remembered per material under it.
 */
function programKind(mesh: THREE.Mesh): string {
  return `${Boolean((mesh as THREE.InstancedMesh).isInstancedMesh)}/${Boolean((mesh as THREE.InstancedMesh).instanceColor)}/${Boolean((mesh as THREE.SkinnedMesh).isSkinnedMesh)}/${Object.keys(mesh.geometry.attributes).sort().join(',')}/${Object.keys(mesh.geometry.morphAttributes).sort().join(',')}`;
}

/** World matrices as if `root` were already a child of `parent`, without attaching it. */
function updateDetachedWorldMatrix(root: THREE.Object3D, parent: THREE.Object3D | undefined): void {
  if (parent === undefined || root.parent !== null) {
    root.updateWorldMatrix(true, true);
    return;
  }
  parent.updateWorldMatrix(true, false);
  root.parent = parent;
  try {
    root.updateWorldMatrix(false, true);
  } finally {
    root.parent = null;
  }
}

/** Per automatic LOD, the levels it would not show to `camera` now; the rest are needed first. */
function unselectedLodLevels(
  root: THREE.Object3D,
  camera: THREE.Camera,
): Map<THREE.LOD, THREE.Object3D[]> {
  const unselected = new Map<THREE.LOD, THREE.Object3D[]>();
  root.traverse((object) => {
    const lod = object as THREE.LOD;
    if (!lod.isLOD || !lod.autoUpdate) return;
    // A LOD without levels may switch its own mesh's geometry and material (an instanced detail
    // switch): choosing now prepares the material it will first draw.
    lod.update(camera);
    if (lod.levels.length === 0) {
      const hidden = lod.children.filter((child) => !child.visible);
      if (hidden.length > 0) unselected.set(lod, hidden);
      return;
    }
    if (lod.levels.length < 2) return;
    const selected = lod.getCurrentLevel();
    unselected.set(
      lod,
      lod.levels.filter((_, index) => index !== selected).map((level) => level.object),
    );
  });
  return unselected;
}

function withinAny(
  object: THREE.Object3D,
  root: THREE.Object3D,
  set: Set<THREE.Object3D>,
): boolean {
  for (let node: THREE.Object3D | null = object; node !== null; node = node.parent) {
    if (set.has(node)) return true;
    if (node === root) return false;
  }
  return false;
}

/** Deferred work stays wanted while its mesh lives; tile eviction disposes one or the other. */
function releaseOnDispose(mesh: THREE.Mesh, interest: WarmupInterest): void {
  const targets = [mesh, mesh.geometry] as unknown as DisposeTarget[];
  const release = (): void => {
    for (const target of targets) target.removeEventListener('dispose', release);
    interest.release();
  };
  for (const target of targets) target.addEventListener('dispose', release);
  void interest.settled().then(() => {
    for (const target of targets) target.removeEventListener('dispose', release);
  });
}

/**
 * WebGL draws with reversed depth wherever it can have a floating-point depth buffer, and with
 * logarithmic depth only where it cannot. Reversed depth gains precision only in floating point.
 * The canvas's own depth buffer has a format the platform picks: float on some (SwiftShader),
 * 24-bit fixed point on others (Direct3D, OpenGL and Vulkan on desktop GPUs). canvas-depth.ts
 * explains the probe that tells them apart. On a fixed-point canvas the frame is drawn into a
 * target of the renderer's own that has a float depth buffer, and copied to the canvas
 * (depth-target.ts); the renderer stays as it was built, reversed. Only where that target cannot
 * be built, or without EXT_clip_control (where three silently drops reversed depth), is the
 * renderer replaced by one that draws with logarithmic depth.
 *
 * In fixed point a depth step at distance z is about z² / near × 2⁻²⁴, reversed or not: 58 cm at
 * 700 m behind the 5 cm near plane of a walk or vehicle view. Roads 0.32 m above the ground,
 * paint and shoulders centimeters from their asphalt, and runway markings on their runways fought
 * each other in shimmering stripes from an aircraft. A reversed float buffer keeps about seven
 * significant digits at any range, and logarithmic depth about z × 10⁻⁶ (a millimeter at a
 * kilometer), whatever the near plane.
 *
 * Logarithmic depth costs speed, which is why it is the last resort. Fragments write their own
 * depth, so the GPU cannot reject hidden ones before shading them, and tile-based GPUs lose
 * hidden-surface removal. That made no measurable difference in a busy Alicante view on a
 * discrete GPU, and was a third of the GPU time low over downtown Bellevue at High (15.2 and
 * 13.2 ms a frame with it, 9.8 and 9.4 without). Polygon offset does not apply under it. Sign
 * glow and night windows draw on their surfaces' own triangles, so they compute the same depth
 * and pass three's less-or-equal test without it. Livery markings are cut from the skin's
 * triangles into new ones, which match its depth only to rounding, so they stand 2 mm off the
 * skin instead (`MARKING_LIFT` in livery.ts), under every depth mode. Under logarithmic depth
 * both rely on depth taken at the pixel center, where close surfaces are compared at one point.
 * On an edge pixel of a surface seen edge-on near eye height that depth is invalid or far off the
 * triangle's own, and the fragment takes it at its centroid instead (log-depth.ts): left alone,
 * such a surface drew a line across everything on the horizon. Centroid depth for every fragment
 * speckled markings and showed gear through wings.
 *
 * The replacement reuses the context: a world viewer must not consume a second GL context.
 * `resetState` both repairs three's state cache after the probe and returns clip control to
 * three's default, which the replacement assumes. A kept renderer then needs its reversed depth
 * and depth clear value back.
 */
function createWebGlRenderer(
  options: THREE.WebGLRendererParameters,
  offscreen: boolean,
): {
  renderer: THREE.WebGLRenderer;
  depthTarget?: FloatDepthTarget;
} {
  if (options.logarithmicDepthBuffer) centroidLogDepth();
  const renderer = new THREE.WebGLRenderer(offscreen ? { ...options, antialias: false } : options);
  installRendererListenerRelease(renderer);
  if (!options.reversedDepthBuffer) return { renderer };
  const context = renderer.getContext();
  const reversed = renderer.capabilities.reversedDepthBuffer;
  const floatCanvas = reversed && canvasDepthIsFloat(context as WebGL2RenderingContext);
  renderer.resetState();
  if (reversed) {
    // The reset also un-reversed depth and forgot the depth clear value, which three sets only in
    // its constructor; left at 1, a reversed (greater-than) test passes nothing. Redo both.
    const depth = renderer.state.buffers.depth;
    depth.setReversed(true);
    depth.setClear(1);
    if (floatCanvas && !offscreen) return { renderer };
    const depthTarget = FloatDepthTarget.create(renderer, options.antialias === true);
    if (depthTarget !== undefined) return { renderer, depthTarget };
    if (floatCanvas) return { renderer };
    // No float depth anywhere: back to three's default clip control for the replacement.
    renderer.resetState();
  }
  const canvas = renderer.domElement;
  renderer.dispose();
  centroidLogDepth();
  const replacement = new THREE.WebGLRenderer({
    ...options,
    canvas,
    context,
    reversedDepthBuffer: false,
    logarithmicDepthBuffer: true,
  });
  installRendererListenerRelease(replacement);
  return { renderer: replacement };
}

/**
 * Three r184 brings each skinned mesh's bone matrices up to date at most once per value of
 * `info.render.frame`, and a render advances that number after gathering the scene but before its
 * shadow maps. A skeleton a shadow map updated therefore carries the number the next render
 * gathers its scene under, and that render skipped it. When the next render then drew no shadow map
 * with it in (the sun's focused map standing between drawings, see `holdShadows`), the body was
 * drawn with the previous frame's bones, wherever its vehicle was then: a pilot flickered in and
 * out 10-40 m behind a fast jet, at the rate its shadow maps were redrawn (2026-11-28). Advancing
 * the number once more before the main render gives every walk of the scene its own. Three's other
 * once-a-frame caches (video textures, uniform buffers, geometry uploads) then run once more, as
 * they do when a separate sky render precedes the scene. Revalidate with the three peer range.
 */
function advanceSkinningFrame(renderer: THREE.WebGLRenderer): void {
  const info = renderer.info.render as { frame?: number };
  if (typeof info.frame === 'number') info.frame++;
}

/**
 * Three r184 always asks for an alpha drawing buffer and keeps the canvas opaque by having opaque
 * materials write alpha 1. Alpha-to-coverage materials (frayed pavement edges, leaf cards) write
 * their coverage as alpha instead, so pixels they only partly covered left the canvas translucent
 * and the page behind it showed through: pale speckle along curbs and in canopies, plainest at
 * night. A clear of the alpha channel alone makes the finished frame opaque again.
 */
function opaqueDrawingBuffer(renderer: THREE.WebGLRenderer): void {
  if (renderer.getRenderTarget() !== null) return;
  const gl = renderer.getContext();
  const color = renderer.state.buffers.color;
  // Mask and clear color go through three's state, which caches both and skips calls it thinks
  // redundant; the clear color it sets again before its own next clear.
  color.setMask(true);
  color.setClear(0, 0, 0, 1, false);
  gl.colorMask(false, false, false, true);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.colorMask(true, true, true, true);
}

function textureBytes(texture: THREE.Texture): number {
  const image = texture.image as
    | { width?: number; height?: number; data?: ArrayBufferView }
    | undefined;
  return (
    image?.data?.byteLength ?? Math.ceil(((image?.width ?? 1) * (image?.height ?? 1) * 4 * 4) / 3)
  );
}

function validateRendererOptions(opts: RendererOptions): void {
  if (opts.backend !== undefined && !['auto', 'webgl', 'webgpu'].includes(opts.backend)) {
    throw new Error('backend must be auto, webgl, or webgpu');
  }
  const near = opts.cameraNear ?? 0.1;
  const far = opts.cameraFar ?? 5000;
  if (!Number.isFinite(near) || near <= 0)
    throw new Error('cameraNear must be finite and positive');
  if (!Number.isFinite(far) || far <= near)
    throw new Error('cameraFar must be finite and greater than cameraNear');
  if (opts.reverseDepthBuffer && opts.logarithmicDepthBuffer) {
    throw new Error('reverseDepthBuffer and logarithmicDepthBuffer are mutually exclusive');
  }
  if (opts.autoWorldOrigin !== undefined)
    nextWorldOrigin([0, 0, 0], [0, 0, 0], opts.autoWorldOrigin);
}

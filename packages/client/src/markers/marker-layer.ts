// Screen-sized billboards pinned to world positions: photo pins, place labels rendered to images,
// waypoints. Each marker keeps a constant on-screen size, sits on the ground (re-snapping as finer
// terrain streams in), hides behind hills and buildings through the depth test, fades with
// distance, and is budgeted so only the nearest/most important ones draw. `pick(x, y)` resolves a
// click or tap to a marker id in screen space.
//
// The depth test happens on the GPU, so a DOM callout beside a marker cannot see it. An occluding
// layer therefore asks the GPU, as each marker draws for the host's camera, whether any of it
// passed the depth test (an occlusion query: WebGPU renderers run their own through
// `occlusionTest`, WebGL2 renderers one ANY_SAMPLES_PASSED query per marker). Results arrive a
// frame or two after drawing; `screenPosition` reports them as `occluded`, and `pick` ignores a
// marker the scene hides.

import * as THREE from 'three';
import { webglQueriesSafe } from '../three/webgl-queries';

/** What a marker layer needs from a renderer; `Renderer` satisfies it, tests can fake it. */
export interface MarkerHost {
  readonly camera: THREE.Camera;
  /** Parent for world-space objects (rebased near the camera by the renderer). */
  readonly worldRoot: THREE.Object3D;
  /** Drawing size in CSS pixels. */
  getViewportSize(): [number, number];
}

/** An image a marker shows: a canvas, bitmap or image element, or a URL to load. */
export type MarkerImage = TexImageSource | OffscreenCanvas | string;

export interface MarkerSpec {
  id: string;
  /** World X in meters. */
  x: number;
  /** World Z in meters. */
  z: number;
  /** Absolute world height; omit to sit on the ground (`groundHeight` + `elevation`). */
  y?: number;
  /** Meters above the ground when ground-snapped (default 0). */
  elevation?: number;
  image: MarkerImage;
  /** On-screen height in CSS pixels (default 56). */
  size?: number;
  /** Which image point sits on the position: `'bottom'` for pins (default), or `'center'`. */
  anchor?: 'bottom' | 'center';
  /** Higher priority markers are kept first when over budget (default 0). */
  priority?: number;
}

export interface MarkerLayerOptions {
  /** Ground height at world X/Z, or undefined while unknown. Required for ground-snapped markers. */
  groundHeight?: (x: number, z: number) => number | undefined;
  /**
   * How often a grounded marker reads its ground height again, ms (default 0: every update). The
   * ground beneath a marker changes only as terrain streams in, and a host whose `groundHeight`
   * samples streamed terrain pays for every read: a city's photo pins re-read each frame took
   * about 3% of the main thread while an Earth view loaded. A marker not yet grounded, or moved,
   * reads it at every update until it has one.
   */
  groundRefreshMs?: number;
  /** Most markers drawn at once; extras nearest last are hidden (default 256). */
  maxVisible?: number;
  /** Distances (meters) over which markers fade out: full at `near`, gone at `far`. */
  fade?: { near: number; far: number };
  /** Hide markers behind terrain and buildings (default true). */
  occlude?: boolean;
  /** Hide ground-snapped markers until their ground height is known (default true). */
  hideUntilGrounded?: boolean;
  /**
   * Hide markers whose on-screen footprints overlap a more important one: higher `priority`
   * first, then markers already shown, then the nearest. A shown marker keeps its place until
   * the inner part of its footprint is covered, so pins do not flicker as the camera moves; a
   * newcomer needs its whole footprint clear. `padding` adds CSS pixels around each footprint
   * (default 4). Off by default.
   */
  declutter?: boolean | { padding?: number };
  /** Milliseconds a marker takes to fade in or out as it is shown or hidden (default 180; 0 pops). */
  fadeMs?: number;
  renderOrder?: number;
}

export interface MarkerScreenPosition {
  /** CSS pixels from the viewport's left edge. */
  x: number;
  /** CSS pixels from the viewport's top edge. */
  y: number;
  /** Distance from the camera in meters. */
  distance: number;
  /** In front of the camera and inside the viewport. */
  visible: boolean;
  /**
   * `screenPosition` only: whether the scene (terrain, buildings, vehicles) hid all of the marker
   * at the latest finished occlusion query, a frame or two behind drawing. Absent until a query
   * finishes, for a layer that does not occlude, and on a renderer without occlusion queries.
   */
  occluded?: boolean;
}

interface MarkerEntry {
  spec: MarkerSpec;
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
  texture: THREE.Texture;
  imageKey: MarkerImage;
  aspect: number;
  groundY: number | undefined;
  /** When `groundY` was last read (performance.now()). */
  groundReadMs: number;
  distance: number;
  /** Drawn at the last update; decluttering keeps these ahead of newcomers. */
  shown: boolean;
  /** Fade-in progress, 0 (hidden) to 1 (fully drawn). */
  presence: number;
  /** All of it failed the depth test at the latest finished occlusion query; undefined until one. */
  occluded: boolean | undefined;
  /** WebGL2: this marker's occlusion query, reused for every measurement. */
  query: WebGLQuery | undefined;
  /** WebGL2: a measured draw whose result `update` has not collected yet. */
  queryPending: boolean;
}

/**
 * The WebGL2 context behind a three WebGLRenderer, if it can run occlusion queries. Never in
 * WebKit, where ending a query can freeze the page (three/webgl-queries.ts): markers there are
 * still hidden by the depth test as they draw, and `occluded` stays unknown.
 */
function webgl2Of(renderer: unknown): WebGL2RenderingContext | undefined {
  if (!webglQueriesSafe()) return undefined;
  const three = renderer as { isWebGLRenderer?: boolean; getContext?: () => unknown };
  if (three.isWebGLRenderer !== true || typeof three.getContext !== 'function') return undefined;
  const gl = three.getContext() as Partial<WebGL2RenderingContext> | null;
  return gl !== null && typeof gl.createQuery === 'function'
    ? (gl as WebGL2RenderingContext)
    : undefined;
}

/** Share of a shown marker's footprint, per side, that others may cover before it yields. */
const DECLUTTER_KEEP_INSET = 0.2;

/**
 * Occluding markers discard texels fainter than this. An image's empty margin and the faint edge
 * of a pin's shadow are invisible, yet they would pass the depth test, and an occlusion query
 * would then call a pin whose frame a roof hides "in sight" because its blank margin clears it.
 */
const OCCLUSION_ALPHA_TEST = 0.05;

const scratch = new THREE.Vector3();
const viewSpace = new THREE.Vector3();

/**
 * Project an absolute world position (the coordinates you give markers and cameras) to CSS
 * pixels, accounting for the renderer's floating-origin rebase.
 */
export function projectWorldToScreen(
  host: MarkerHost,
  position: readonly [number, number, number],
): MarkerScreenPosition {
  const [width, height] = host.getViewportSize();
  host.worldRoot.updateWorldMatrix(true, false);
  host.camera.updateMatrixWorld();
  const world = host.worldRoot.localToWorld(scratch.set(position[0], position[1], position[2]));
  viewSpace.copy(world).applyMatrix4(host.camera.matrixWorldInverse);
  const distance = viewSpace.length();
  const inFront = viewSpace.z < 0;
  world.project(host.camera);
  const x = ((world.x + 1) / 2) * width;
  const y = ((1 - world.y) / 2) * height;
  return {
    x,
    y,
    distance,
    visible: inFront && x >= 0 && x <= width && y >= 0 && y <= height,
  };
}

function imageAspect(image: MarkerImage): number | undefined {
  if (typeof image === 'string') return undefined;
  const sized = image as { width?: number; height?: number };
  if (sized.width !== undefined && sized.height !== undefined && sized.height > 0) {
    return sized.width / sized.height;
  }
  return undefined;
}

/** A group of screen-sized world markers; add markers with `set`, advance with `update`. */
export class MarkerLayer {
  readonly object: THREE.Group = new THREE.Group();
  private readonly entries = new Map<string, MarkerEntry>();
  private readonly textures = new Map<MarkerImage, { texture: THREE.Texture; users: number }>();
  private readonly loader = new THREE.TextureLoader();
  private visible = true;
  private disposed = false;
  private lastUpdateMs: number | undefined;
  /** WebGL2: the context the occlusion queries live on, once a marker has drawn. */
  private gl: WebGL2RenderingContext | undefined;
  /** WebGL2: the marker whose draw a query is measuring right now (one query runs at a time). */
  private measuring: MarkerEntry | undefined;
  /**
   * WebGL2: a restored context is the same object as the lost one, but its queries died with it
   * and are refused, so they never answer: every marker's occlusion stood as it was at the loss.
   */
  private readonly onContextRestored = (): void => this.forgetQueries();

  constructor(
    private readonly host: MarkerHost,
    private readonly options: MarkerLayerOptions = {},
  ) {
    this.object.name = 'molen:markers';
  }

  /** Replace the marker set. Markers are matched by id, so unchanged images are not reloaded. */
  set(markers: readonly MarkerSpec[]): void {
    if (this.disposed) return;
    const seen = new Set<string>();
    for (const spec of markers) {
      seen.add(spec.id);
      const existing = this.entries.get(spec.id);
      if (existing !== undefined) {
        if (existing.imageKey !== spec.image) {
          this.release(existing.imageKey);
          existing.texture = this.acquire(spec.image, existing);
          existing.imageKey = spec.image;
          existing.material.map = existing.texture;
          existing.material.needsUpdate = true;
          existing.aspect = imageAspect(spec.image) ?? existing.aspect;
        }
        if (existing.spec.x !== spec.x || existing.spec.z !== spec.z) existing.groundY = undefined;
        existing.spec = { ...spec };
        continue;
      }
      const entry = this.create(spec);
      this.entries.set(spec.id, entry);
      this.object.add(entry.sprite);
    }
    for (const [id, entry] of this.entries) {
      if (!seen.has(id)) this.remove(id, entry);
    }
  }

  /** Marker ids currently in the layer. */
  ids(): string[] {
    return [...this.entries.keys()];
  }

  /**
   * Per frame: snap to ground, fade, budget, and size markers for the current camera. Pass the
   * camera's absolute world position (the one given to `setCamera`).
   */
  update(cameraPosition: readonly [number, number, number]): void {
    if (this.disposed) return;
    const [, viewportHeight] = this.host.getViewportSize();
    const perPixel = this.worldPerPixel(viewportHeight);
    const nowMs = performance.now();
    const elapsedMs =
      this.lastUpdateMs === undefined ? Number.POSITIVE_INFINITY : nowMs - this.lastUpdateMs;
    this.lastUpdateMs = nowMs;
    const fadeMs = this.options.fadeMs ?? 180;
    const fadeStep = fadeMs > 0 ? elapsedMs / fadeMs : Number.POSITIVE_INFINITY;
    const hideUntilGrounded = this.options.hideUntilGrounded ?? true;
    const groundRefreshMs = this.options.groundRefreshMs ?? 0;
    this.collectOcclusion();
    const candidates: MarkerEntry[] = [];
    for (const entry of this.entries.values()) {
      const { spec } = entry;
      let y = spec.y;
      if (y === undefined) {
        if (entry.groundY === undefined || nowMs - entry.groundReadMs >= groundRefreshMs) {
          const ground = this.options.groundHeight?.(spec.x, spec.z);
          if (ground !== undefined) {
            entry.groundY = ground;
            entry.groundReadMs = nowMs;
          }
        }
        y =
          entry.groundY === undefined
            ? hideUntilGrounded
              ? undefined
              : (spec.elevation ?? 0)
            : entry.groundY + (spec.elevation ?? 0);
      }
      entry.sprite.visible = false;
      if (y === undefined || !this.visible) {
        entry.presence = 0;
        entry.shown = false;
        continue;
      }
      entry.sprite.position.set(spec.x, y, spec.z);
      entry.distance = Math.hypot(
        spec.x - cameraPosition[0],
        y - cameraPosition[1],
        spec.z - cameraPosition[2],
      );
      candidates.push(entry);
    }
    const declutter = this.options.declutter;
    const padding =
      typeof declutter === 'object' ? (declutter.padding ?? 4) : declutter === true ? 4 : 0;
    candidates.sort(
      (a, b) =>
        (b.spec.priority ?? 0) - (a.spec.priority ?? 0) ||
        (declutter ? Number(b.shown) - Number(a.shown) : 0) ||
        a.distance - b.distance ||
        a.spec.id.localeCompare(b.spec.id),
    );
    const budget = this.options.maxVisible ?? 256;
    const fade = this.options.fade;
    const project = declutter ? this.screenProjector() : undefined;
    const taken: Array<[number, number, number, number]> = [];
    let drawn = 0;
    for (const entry of candidates) {
      const wasShown = entry.shown;
      entry.shown = false;
      const opacity =
        fade === undefined
          ? 1
          : Math.max(0, Math.min(1, (fade.far - entry.distance) / (fade.far - fade.near)));
      const size = entry.spec.size ?? 56;
      let chosen = drawn < budget && opacity > 0;
      if (chosen && project !== undefined) {
        const screen = project(entry.sprite.position);
        if (screen !== undefined) {
          const width = size * entry.aspect;
          const top =
            (entry.spec.anchor ?? 'bottom') === 'bottom' ? screen[1] - size : screen[1] - size / 2;
          const box: [number, number, number, number] = [
            screen[0] - width / 2 - padding,
            top - padding,
            screen[0] + width / 2 + padding,
            top + size + padding,
          ];
          // A shown marker yields only when its core is covered; a newcomer needs it all clear.
          const inset = wasShown ? padding + Math.min(width, size) * DECLUTTER_KEEP_INSET : 0;
          const test: [number, number, number, number] = [
            box[0] + inset,
            box[1] + inset,
            box[2] - inset,
            box[3] - inset,
          ];
          if (
            taken.some(
              (other) =>
                test[0] < other[2] &&
                test[2] > other[0] &&
                test[1] < other[3] &&
                test[3] > other[1],
            )
          )
            chosen = false;
          else taken.push(box);
        }
      }
      entry.presence = chosen
        ? Math.min(1, entry.presence + fadeStep)
        : Math.max(0, entry.presence - fadeStep);
      if (entry.presence <= 0) continue;
      if (chosen) {
        drawn++;
        entry.shown = true;
      }
      entry.material.opacity = opacity * entry.presence;
      entry.sprite.scale.set(size * entry.aspect * perPixel, size * perPixel, 1);
      entry.sprite.center.set(0.5, (entry.spec.anchor ?? 'bottom') === 'bottom' ? 0 : 0.5);
      entry.sprite.visible = true;
    }
  }

  /** CSS-pixel projection of rebased sprite positions, set up once per update. */
  private screenProjector(): (position: THREE.Vector3) => [number, number] | undefined {
    const [width, height] = this.host.getViewportSize();
    this.host.worldRoot.updateWorldMatrix(true, false);
    this.host.camera.updateMatrixWorld();
    const camera = this.host.camera;
    return (position) => {
      const world = this.host.worldRoot.localToWorld(scratch.copy(position));
      viewSpace.copy(world).applyMatrix4(camera.matrixWorldInverse);
      if (viewSpace.z >= 0) return undefined; // behind the camera: never drawn, never blocks
      world.project(camera);
      return [((world.x + 1) / 2) * width, ((1 - world.y) / 2) * height];
    };
  }

  /** The front-most drawn marker under a CSS-pixel point, if any. */
  pick(x: number, y: number): string | undefined {
    let best: { id: string; distance: number } | undefined;
    for (const [id, entry] of this.entries) {
      // A marker fading out has yielded its place and no longer takes taps; one the scene hides
      // leaves the tap to what hides it.
      if (!entry.sprite.visible || !entry.shown || entry.occluded === true) continue;
      const p = entry.sprite.position;
      const screen = projectWorldToScreen(this.host, [p.x, p.y, p.z]);
      if (screen.distance <= 0) continue;
      const height = entry.spec.size ?? 56;
      const width = height * entry.aspect;
      const bottom = (entry.spec.anchor ?? 'bottom') === 'bottom';
      const top = bottom ? screen.y - height : screen.y - height / 2;
      if (x < screen.x - width / 2 || x > screen.x + width / 2 || y < top || y > top + height) {
        continue;
      }
      if (best === undefined || screen.distance < best.distance) {
        best = { id, distance: screen.distance };
      }
    }
    return best?.id;
  }

  /**
   * Where a marker's anchor point appears on screen (for DOM callouts), if it exists. `visible`
   * means drawn and on screen; `occluded` says whether the scene hides it there.
   */
  screenPosition(id: string): MarkerScreenPosition | undefined {
    const entry = this.entries.get(id);
    if (entry === undefined) return undefined;
    const p = entry.sprite.position;
    const screen = projectWorldToScreen(this.host, [p.x, p.y, p.z]);
    return {
      ...screen,
      visible: screen.visible && entry.sprite.visible,
      ...(entry.occluded !== undefined ? { occluded: entry.occluded } : {}),
    };
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (!visible)
      for (const entry of this.entries.values()) {
        entry.sprite.visible = false;
        entry.presence = 0;
        entry.shown = false;
      }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const [id, entry] of this.entries) this.remove(id, entry);
    this.watchContext(undefined);
    this.object.removeFromParent();
  }

  /** WebGL2: drop every query, those of a context that is gone or was lost. */
  private forgetQueries(): void {
    for (const entry of this.entries.values()) {
      entry.query = undefined;
      entry.queryPending = false;
    }
    this.measuring = undefined;
  }

  /** WebGL2: hear `gl`'s restores (and stop hearing the last context's). */
  private watchContext(gl: WebGL2RenderingContext | undefined): void {
    this.gl?.canvas?.removeEventListener?.('webglcontextrestored', this.onContextRestored);
    gl?.canvas?.addEventListener?.('webglcontextrestored', this.onContextRestored);
  }

  private worldPerPixel(viewportHeight: number): number {
    const camera = this.host.camera;
    if (camera instanceof THREE.PerspectiveCamera) {
      // Size-unattenuated sprites scale by view distance, so one unit spans this angle.
      return (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / viewportHeight;
    }
    if (camera instanceof THREE.OrthographicCamera) {
      return (camera.top - camera.bottom) / camera.zoom / viewportHeight;
    }
    return 1 / viewportHeight;
  }

  private create(spec: MarkerSpec): MarkerEntry {
    const occlude = this.options.occlude ?? true;
    const material = new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: occlude,
      // Only what can be seen counts as in sight (see OCCLUSION_ALPHA_TEST).
      alphaTest: occlude ? OCCLUSION_ALPHA_TEST : 0,
      sizeAttenuation: false,
      // Markers are interface, not scenery: distance haze would wash distant pins to blank
      // cards. The layer's own `fade` handles distance.
      fog: false,
    });
    const entry: MarkerEntry = {
      spec: { ...spec },
      sprite: new THREE.Sprite(material),
      material,
      texture: undefined as unknown as THREE.Texture,
      imageKey: spec.image,
      aspect: imageAspect(spec.image) ?? 1,
      groundY: undefined,
      groundReadMs: Number.NEGATIVE_INFINITY,
      distance: 0,
      shown: false,
      presence: 0,
      occluded: undefined,
      query: undefined,
      queryPending: false,
    };
    entry.texture = this.acquire(spec.image, entry);
    material.map = entry.texture;
    entry.sprite.name = `marker:${spec.id}`;
    entry.sprite.userData.markerId = spec.id;
    entry.sprite.visible = false;
    if (this.options.renderOrder !== undefined) entry.sprite.renderOrder = this.options.renderOrder;
    if (occlude) this.measureOcclusion(entry);
    return entry;
  }

  /**
   * Ask the GPU, as the marker draws for the host's camera, whether any of it passes the depth
   * test. Draws for other cameras (a reflection, an instrument panel) are not measured. A WebGPU
   * renderer queries every object marked `occlusionTest` and answers `isOccluded` while the frame
   * draws, from its last finished results. On WebGL2 the marker brackets its own draw in an
   * ANY_SAMPLES_PASSED query, one in flight per marker, which `update` collects once it is ready.
   */
  private measureOcclusion(entry: MarkerEntry): void {
    const sprite = entry.sprite as THREE.Sprite & { occlusionTest?: boolean };
    sprite.occlusionTest = true;
    sprite.onBeforeRender = (renderer, _scene, camera) => {
      if (camera !== this.host.camera || entry.queryPending || this.measuring !== undefined) return;
      const gl = webgl2Of(renderer);
      if (gl === undefined) return;
      if (this.gl !== gl) {
        // A new context (the renderer was replaced): queries from the old one are gone.
        this.forgetQueries();
        this.watchContext(gl);
        this.gl = gl;
      }
      entry.query ??= gl.createQuery() ?? undefined;
      if (entry.query === undefined) return;
      gl.beginQuery(gl.ANY_SAMPLES_PASSED, entry.query);
      this.measuring = entry;
    };
    sprite.onAfterRender = (renderer, _scene, camera) => {
      if (this.measuring === entry) {
        this.gl?.endQuery(this.gl.ANY_SAMPLES_PASSED);
        this.measuring = undefined;
        entry.queryPending = true;
        return;
      }
      if (camera !== this.host.camera) return;
      const gpu = renderer as unknown as {
        isWebGLRenderer?: boolean;
        isOccluded?: (object: THREE.Object3D) => unknown;
      };
      if (gpu.isWebGLRenderer === true || typeof gpu.isOccluded !== 'function') return;
      // Undefined until the renderer resolves its first queries for this frame's context.
      const occluded = gpu.isOccluded(sprite);
      if (typeof occluded === 'boolean') entry.occluded = occluded;
    };
  }

  /** WebGL2: read the occlusion queries whose results have arrived. */
  private collectOcclusion(): void {
    const gl = this.gl;
    if (gl === undefined) return;
    for (const entry of this.entries.values()) {
      const query = entry.query;
      if (!entry.queryPending || query === undefined) continue;
      if (gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) !== true) continue;
      entry.occluded = Number(gl.getQueryParameter(query, gl.QUERY_RESULT)) === 0;
      entry.queryPending = false;
    }
  }

  private remove(id: string, entry: MarkerEntry): void {
    entry.sprite.removeFromParent();
    entry.material.dispose();
    this.release(entry.imageKey);
    if (entry.query !== undefined) this.gl?.deleteQuery(entry.query);
    if (this.measuring === entry) this.measuring = undefined;
    this.entries.delete(id);
  }

  private acquire(image: MarkerImage, entry: MarkerEntry): THREE.Texture {
    const cached = this.textures.get(image);
    if (cached !== undefined) {
      cached.users++;
      return cached.texture;
    }
    let texture: THREE.Texture;
    if (typeof image === 'string') {
      texture = this.loader.load(image, (loaded) => {
        const aspect = imageAspect(loaded.image as TexImageSource);
        if (aspect === undefined) return;
        for (const other of this.entries.values())
          if (other.imageKey === image) other.aspect = aspect;
        entry.aspect = aspect;
      });
    } else {
      texture = new THREE.Texture(image as TexImageSource);
      texture.needsUpdate = true;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    this.textures.set(image, { texture, users: 1 });
    return texture;
  }

  private release(image: MarkerImage): void {
    const cached = this.textures.get(image);
    if (cached === undefined) return;
    cached.users--;
    if (cached.users > 0) return;
    cached.texture.dispose();
    this.textures.delete(image);
  }
}

/** Create a marker layer and attach it under the host's world root. */
export function createMarkerLayer(host: MarkerHost, options: MarkerLayerOptions = {}): MarkerLayer {
  const layer = new MarkerLayer(host, options);
  host.worldRoot.add(layer.object);
  return layer;
}

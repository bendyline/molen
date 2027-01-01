import type { AssetCache } from '@bendyline/molen-client';
import {
  createDioramaVisual,
  type DioramaDefinition,
  DioramaDirector,
  type DioramaLoader,
  type DioramaMoment,
  type DioramaMount,
  type DioramaPose,
  type DioramaStatus,
} from '@bendyline/molen-dioramas/client';
import type { JsonObject, Vec3 } from '@bendyline/molen-schema';
import type { WorldgenStructureFrame } from '@bendyline/molen-worldgen-earth/client';
import type * as THREE from 'three';
import type { EarthClipScene } from './clip';
import type { EarthContent } from './content';

/**
 * Geographic placement of a lazily loaded scene. Local axes are east/up/south. Give exactly one
 * of `load` (the host's own loader) and `ref` (a scene by name, see {@link EarthDioramaOptions.scenes}).
 */
export interface EarthDioramaSpec {
  id: string;
  latitude: number;
  longitude: number;
  /** Absolute altitude in world meters; omitted waits for streamed ground. */
  altitude?: number;
  /** Local X/Z half-extents. Anchor above nine terrain samples; author a buried foundation. */
  groundFootprint?: [number, number];
  /**
   * Meters the scene's origin stands above the highest of the `groundFootprint` samples (default
   * 0.15, clear of the ground's own bumps). 0 stands it exactly where a host model given the same
   * footprint with `fit: 'max'` stands, for a scene drawn in that model's frame (a train on its
   * track).
   */
  groundLift?: number;
  /** Radians about Y. Local +Z rotates toward east. */
  yaw?: number;
  /** Loads the scene and its bounds; called only while the viewer is near. */
  load?: DioramaLoader;
  /**
   * A scene by ref instead of `load`: answered by the `scenes` option, else by the diorama scenes
   * of the open content packs (`EarthContent.dioramaScenes`: `ferris-wheel`, or
   * `<pack id>/<name>`). An unknown ref fails when the scene would load (status `failed`,
   * reported through `onError`), as a failing loader does.
   */
  ref?: string;
  /** The host's settings for this instance, handed to the scene (`DioramaDefinition.config`). */
  config?: JsonObject;
  enterDistance?: number;
  exitDistance?: number;
  /**
   * Within this distance, beyond where it plays, the scene stays loaded and drawn but is not
   * stepped (status `held`): a Ferris wheel reads from afar without its simulation running. At
   * least `exitDistance`; default none.
   */
  holdDistance?: number;
  active?: (timeMs: number) => boolean;
}

/** Where a view's scenes by ref come from: the content packs' diorama scenes. */
export type EarthDioramaContent = Pick<
  EarthContent,
  'dioramaScenes' | 'dataDioramaScenes' | 'dioramaScene'
>;

export interface EarthDioramaOptions {
  placements?: readonly EarthDioramaSpec[];
  /**
   * How many scenes play or load at once, nearest first (default 2). A host that stands several
   * small scenes close together (rides at a fair) raises it; each costs a local world, its figures
   * and draw calls.
   */
  maxActive?: number;
  /** Optional host-owned glTF cache for dioramas that reference vehicle/prop models. */
  assets?: AssetCache;
  /**
   * Builds a diorama's shaders before it is shown: pass the renderer's `prepareObject`. Without
   * it, each new figure or model builds its own in the frame that first draws it.
   */
  prepareObject?: (
    object: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  /**
   * Run scenes that carry scripts (default true). False plays only data-only scenes, which are
   * built without SES: a scripted one is refused when it would load (status `failed`, reported
   * through `onError`), its scripts are never read, and SES is never loaded. A page that must
   * not be hardened (`lockdown`), or whose content security policy forbids `unsafe-eval`, passes
   * false.
   */
  allowScripts?: boolean;
  /**
   * Resolves a `ref` to a scene (the host's own catalog). Undefined, or a resolver that answers
   * undefined, falls back to the open content packs' scenes (`content`).
   */
  scenes?: (ref: string, signal: AbortSignal) => Promise<DioramaDefinition | undefined>;
  /** The content packs' scenes a `ref` falls back to; `mountEarthView` passes its `content`. */
  content?: EarthDioramaContent;
}

export interface EarthDioramas {
  add(spec: EarthDioramaSpec): void;
  remove(id: string): void;
  list(): readonly string[];
  status(id: string): DioramaStatus | undefined;
  retry(id: string): void;
  /**
   * The scene refs this view can play from the open content packs: every one, or only the
   * data-only ones when the view runs no diorama scripts (`allowScripts: false`). Refs the
   * `scenes` resolver answers are the host's own and are not listed.
   */
  scenes(): readonly string[];
}

/** What `EarthDioramaDirector` needs of a frame of the view. */
export interface EarthDioramaFrame {
  root: THREE.Object3D;
  camera: THREE.Camera;
  position: Vec3;
  timeMs: number;
  toWorld: (latitude: number, longitude: number) => [number, number];
  groundHeight: (x: number, z: number) => number | undefined;
}

/** Earth policy: retain geographic registrations across terrain re-anchors. */
export class EarthDioramaDirector implements EarthDioramas {
  private readonly specs = new Map<string, EarthDioramaSpec>();
  private director: DioramaDirector | undefined;
  private root: THREE.Object3D | undefined;
  private disposed = false;
  private readonly anchors = new Map<string, Vec3>();

  constructor(
    private readonly options: EarthDioramaOptions,
    private readonly onError: (error: unknown, id: string) => void,
  ) {
    if (
      options.maxActive !== undefined &&
      (!Number.isSafeInteger(options.maxActive) || options.maxActive < 0)
    )
      throw new Error('Diorama maxActive must be a nonnegative integer');
    for (const spec of options.placements ?? []) this.add(spec);
  }

  add(spec: EarthDioramaSpec): void {
    if (this.disposed) throw new Error('Earth dioramas are disposed');
    if (!spec.id || this.specs.has(spec.id))
      throw new Error(`Duplicate or empty diorama id: ${spec.id}`);
    if (
      !Number.isFinite(spec.latitude) ||
      Math.abs(spec.latitude) > 90 ||
      !Number.isFinite(spec.longitude) ||
      Math.abs(spec.longitude) > 180 ||
      !Number.isFinite(spec.altitude ?? 0) ||
      !Number.isFinite(spec.yaw ?? 0)
    )
      throw new Error('Invalid diorama geographic position');
    if (
      spec.groundFootprint &&
      (spec.groundFootprint.length !== 2 ||
        spec.groundFootprint.some((n) => !Number.isFinite(n) || n <= 0))
    )
      throw new Error('Diorama ground footprint needs positive X/Z half-extents');
    if (
      spec.groundLift !== undefined &&
      !(Number.isFinite(spec.groundLift) && spec.groundLift >= 0 && spec.groundLift <= 10)
    )
      throw new Error('Diorama ground lift must be 0 to 10 meters');
    if ((spec.load === undefined) === (spec.ref === undefined))
      throw new Error(`Diorama ${spec.id} needs a load or a ref, not both`);
    if (spec.load !== undefined && typeof spec.load !== 'function')
      throw new Error(`Diorama ${spec.id} load must be a function`);
    if (spec.ref !== undefined && (typeof spec.ref !== 'string' || spec.ref.length === 0))
      throw new Error(`Diorama ${spec.id} ref must be a scene name`);
    if (
      spec.config !== undefined &&
      (spec.config === null || typeof spec.config !== 'object' || Array.isArray(spec.config))
    )
      throw new Error(`Diorama ${spec.id} config must be an object`);
    // Check distance options immediately, even if this place's terrain is not loaded yet.
    const check = new DioramaDirector({
      create: () => {
        throw new Error('validation only');
      },
    });
    check.add({
      ...spec,
      load: () => Promise.reject(new Error('validation only')),
      position: [0, 0, 0],
    });
    check.dispose();
    this.specs.set(spec.id, { ...spec });
  }
  remove(id: string): void {
    this.specs.delete(id);
    this.anchors.delete(id);
    this.director?.remove(id);
  }
  list(): readonly string[] {
    return [...this.specs.keys()];
  }
  status(id: string): DioramaStatus | undefined {
    return this.director?.status(id) ?? (this.specs.has(id) ? 'idle' : undefined);
  }
  retry(id: string): void {
    this.director?.retry(id);
  }

  /** Scenes that are playing now (stepped, not held): where a rider may board. */
  playing(): string[] {
    const director = this.director;
    if (!director) return [];
    return [...this.specs.keys()].filter((id) => director.status(id) === 'playing');
  }
  /** A playing or held scene's mounts, in the scene's own frame (see `DioramaMount`). */
  mounts(id: string): readonly DioramaMount[] {
    return this.director?.mounts(id) ?? [];
  }
  /** Where an entity of a loaded scene is drawn this frame, in the view's world frame. */
  pose(id: string, entity: string): DioramaPose | undefined {
    return this.director?.pose(id, entity);
  }
  /**
   * Keep a scene playing while a rider is aboard (`DioramaDirector.pin`). A pin is the current
   * frame's: a re-anchor rebuilds the scenes from their seeds, and the pin goes with them.
   */
  pin(id: string): () => void {
    return this.director?.pin(id) ?? (() => undefined);
  }
  /** The streamed root the scenes hang from now (a new one means they were rebuilt). */
  get frameRoot(): THREE.Object3D | undefined {
    return this.root;
  }
  scenes(): readonly string[] {
    const content = this.options.content;
    if (content === undefined) return [];
    return [
      ...(this.options.allowScripts === false ? content.dataDioramaScenes : content.dioramaScenes),
    ];
  }

  /** The loader a spec plays: its own with its config applied, or its ref resolved. */
  private loaderOf(spec: EarthDioramaSpec): DioramaLoader {
    const config = spec.config;
    const withConfig = (definition: DioramaDefinition): DioramaDefinition =>
      config === undefined
        ? definition
        : { ...definition, config: { ...(definition.config ?? {}), ...config } };
    if (spec.load !== undefined) {
      const load = spec.load;
      return async (signal) => withConfig(await load(signal));
    }
    const ref = spec.ref as string;
    return async (signal) => {
      const own = await this.options.scenes?.(ref, signal);
      if (own !== undefined) return withConfig(own);
      signal.throwIfAborted();
      const content = this.options.content;
      if (content === undefined)
        throw new Error(`no diorama scene "${ref}": no content packs and no scenes resolver`);
      // With scripts not allowed, a scripted scene is refused before anything of it is read.
      return content.dioramaScene(ref, {
        signal,
        ...(this.options.allowScripts === false ? { allowScripts: false } : {}),
        ...(config !== undefined ? { config } : {}),
      });
    };
  }

  update(frame: EarthDioramaFrame & { dt: number }): void {
    this.anchor(frame)?.update(frame.position, frame.dt, frame.timeMs);
  }

  /** A playback's update: the scenes near the camera at the moments a clip recorded. */
  present(
    frame: EarthDioramaFrame,
    momentOf: (id: string, tickRate: number) => DioramaMoment | undefined,
  ): void {
    this.anchor(frame)?.present(frame.position, frame.timeMs, momentOf);
  }

  /** The scenes drawn now and the moment each stands at, for a recording. */
  moments(): EarthClipScene[] {
    return this.director?.moments() ?? [];
  }

  /** Scenes loading now. */
  get loading(): number {
    return this.director?.loading ?? 0;
  }

  /** Stand the scenes in reach on this frame's ground; the director that plays them. */
  private anchor(frame: EarthDioramaFrame): DioramaDirector | undefined {
    if (this.disposed) return undefined;
    if (this.root !== frame.root) {
      this.director?.dispose();
      this.root = frame.root;
      this.anchors.clear();
      this.director = new DioramaDirector({
        maxActive: this.options.maxActive,
        create: (definition, placement) =>
          createDioramaVisual(definition, placement, {
            root: frame.root,
            camera: frame.camera,
            assets: this.options.assets,
            // A diorama's own light, arriving and leaving with it, rebuilt every lit shader in view.
            localLights: false,
            ...(this.options.allowScripts === false ? { allowScripts: false } : {}),
            ...(this.options.prepareObject
              ? {
                  prepare: (object: THREE.Object3D, parent: THREE.Object3D) =>
                    this.options.prepareObject?.(object, undefined, parent) ?? Promise.resolve(),
                }
              : {}),
          }),
        onError: this.onError,
      });
    }
    const director = this.director as DioramaDirector;
    for (const spec of this.specs.values()) {
      const [x, z] = frame.toWorld(spec.latitude, spec.longitude);
      if (
        Math.hypot(x - frame.position[0], z - frame.position[2]) >
        Math.max(spec.exitDistance ?? (spec.enterDistance ?? 350) * 1.2, spec.holdDistance ?? 0) +
          100
      )
        continue;
      let y = spec.altitude ?? frame.groundHeight(x, z);
      if (spec.altitude === undefined && spec.groundFootprint) {
        const heights: number[] = [];
        const [hx, hz] = spec.groundFootprint;
        const cos = Math.cos(spec.yaw ?? 0),
          sin = Math.sin(spec.yaw ?? 0);
        for (const dx of [-hx, 0, hx])
          for (const dz of [-hz, 0, hz]) {
            const height = frame.groundHeight(x + cos * dx + sin * dz, z - sin * dx + cos * dz);
            if (height !== undefined && Number.isFinite(height)) heights.push(height);
          }
        y = heights.length === 9 ? Math.max(...heights) + (spec.groundLift ?? 0.15) : undefined;
      }
      if (y === undefined || !Number.isFinite(y)) continue;
      const previous = this.anchors.get(spec.id);
      const position: Vec3 = [x, y, z];
      if (director.status(spec.id) === undefined) {
        const { ref: _ref, config: _config, ...placement } = spec;
        director.add({ ...placement, load: this.loaderOf(spec), position });
        this.anchors.set(spec.id, position);
      } else if (!previous || Math.abs(y - previous[1]) > 0.05) {
        director.setPosition(spec.id, position);
        this.anchors.set(spec.id, position);
      }
    }
    return director;
  }

  dispose(): void {
    this.disposed = true;
    this.director?.dispose();
    this.specs.clear();
    this.anchors.clear();
  }
}

/** Metres round the viewer searched for landmarks that carry a scene. */
const LANDMARK_SEARCH = 1500;
/** A landmark's scene is let go once its landmark has not been seen for this long, ms. */
const LANDMARK_FORGET_MS = 5000;

/** What `EarthLandmarkScenes.update` reads of the current frame. */
export interface EarthLandmarkFrame {
  /** The scenery the landmarks belong to: a new one (a re-anchor) starts again. */
  stack: object | undefined;
  now: number;
  /** Where the viewer is, world units. */
  position: readonly [number, number, number];
  /** Placed landmarks near a point (the worldgen renderers' `structureFrames`). */
  frames?: (
    x: number,
    z: number,
    radius: number,
  ) => readonly Pick<WorldgenStructureFrame, 'entry' | 'position' | 'heading'>[];
  toGeo: (x: number, z: number) => { latitude: number; longitude: number };
  /** Stop drawing a landmark, or draw it again (`setStructureHidden`). */
  setHidden?: (id: string, hidden: boolean) => void;
}

/**
 * Scenes that play in placed landmarks' places (`StructurePlacement.scene`): each is a diorama
 * (`landmark:<placement id>`) in the model's frame, and the model is hidden while it is drawn, so
 * a wheel's turning stand-in replaces it near the viewer. Call `update` every frame, after the
 * scenes have stepped: the swap happens in the frame the scene appears or goes.
 */
export class EarthLandmarkScenes {
  private readonly bound = new Map<
    string,
    { placement: string; seenAt: number; hidden: boolean }
  >();
  private stack: object | undefined;
  private setHidden: ((id: string, hidden: boolean) => void) | undefined;
  private searchedAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly dioramas: Pick<EarthDioramas, 'add' | 'remove' | 'status'>) {}

  update(frame: EarthLandmarkFrame): void {
    if (frame.stack !== this.stack) {
      this.reset();
      this.stack = frame.stack;
    }
    this.setHidden = frame.setHidden;
    if (frame.frames !== undefined && frame.now - this.searchedAt >= 250) {
      this.searchedAt = frame.now;
      for (const found of frame.frames(frame.position[0], frame.position[2], LANDMARK_SEARCH)) {
        const scene = found.entry.scene;
        if (scene === undefined) continue;
        const id = `landmark:${found.entry.id}`;
        const known = this.bound.get(id);
        if (known !== undefined) {
          known.seenAt = frame.now;
          continue;
        }
        const geo = frame.toGeo(found.position[0], found.position[2]);
        try {
          this.dioramas.add({
            id,
            latitude: geo.latitude,
            longitude: geo.longitude,
            altitude: found.position[1],
            yaw: found.heading,
            ref: scene.ref,
            ...(scene.enterDistance !== undefined ? { enterDistance: scene.enterDistance } : {}),
            ...(scene.exitDistance !== undefined ? { exitDistance: scene.exitDistance } : {}),
            ...(scene.config !== undefined ? { config: { ...scene.config } } : {}),
          });
        } catch {
          continue; // a host's own diorama under that id, or bad distances: the model stands
        }
        this.bound.set(id, { placement: found.entry.id, seenAt: frame.now, hidden: false });
      }
      for (const [id, entry] of this.bound)
        if (frame.now - entry.seenAt > LANDMARK_FORGET_MS) this.release(id, entry);
    }
    // The model goes while its scene is drawn, and comes back the frame the scene goes.
    for (const [id, entry] of this.bound) {
      const status = this.dioramas.status(id);
      const drawn = status === 'playing' || status === 'held';
      if (drawn === entry.hidden) continue;
      entry.hidden = drawn;
      this.setHidden?.(entry.placement, drawn);
    }
  }

  /** The landmark scenes bound now (their diorama ids). */
  list(): string[] {
    return [...this.bound.keys()];
  }

  reset(): void {
    for (const [id, entry] of this.bound) this.release(id, entry);
    // New scenery is searched at once.
    this.searchedAt = Number.NEGATIVE_INFINITY;
  }

  /**
   * Let go of every scene, then of the scenery and the renderers' callback: a host may keep a
   * disposed view, and through it this object.
   */
  dispose(): void {
    this.reset();
    this.stack = undefined;
    this.setHidden = undefined;
  }

  private release(id: string, entry: { placement: string; seenAt: number; hidden: boolean }): void {
    this.dioramas.remove(id);
    if (entry.hidden) this.setHidden?.(entry.placement, false);
    this.bound.delete(id);
  }
}

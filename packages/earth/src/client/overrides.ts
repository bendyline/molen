/**
 * Map overrides in an Earth view: places where a host replaces the mapped world. The map edit
 * itself is `@bendyline/molen-worldgen-earth`'s; this is what a view adds around it: the tiles
 * are built again when the overrides change, and the people, vehicles and scene an override
 * brings come and go with it.
 */

import type { DioramaLoader } from '@bendyline/molen-dioramas/client';
import type { FigureData } from '@bendyline/molen-figures/client';
import type { JsonObject } from '@bendyline/molen-schema';
import type {
  TerrainPyramidStream,
  TerrainPyramidTileLayer,
} from '@bendyline/molen-terrain/client';
import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import type { WorldgenSemanticRenderers } from '@bendyline/molen-worldgen-earth/client';
import {
  MAP_OVERRIDE_LIMITS,
  type MapOverride,
  type MapOverridePoint,
  type MapOverrideSet,
  mapOverridePoint,
  type ResolvedMapOverride,
  resolveMapOverride,
} from '@bendyline/molen-worldgen-earth/kernel';
import type { EarthActorSpec } from './actors';
import type { EarthDioramaSpec } from './dioramas';

export type { EarthBuildingDoor, EarthBuildingHit, EarthBuildingInterior } from './building-hit';

/** A person or animal an override brings: an actor that comes and goes with it. */
export interface EarthOverrideActor {
  /** Unique among the override's actors; the actor's id is `<override id>/<id>`. */
  id: string;
  /** The body: a figure descriptor (`{ preset: 'human.adult' }`, `'dog'`, …) or `{ type }`. */
  figure: FigureData | { type: string };
  /** Where it stands, in the override's frame: meters from the area's center. */
  position: MapOverridePoint;
  /** Compass heading added to the area's, radians (default 0). */
  heading?: number;
  /**
   * What it does (default `idle`): stand, stroll the footways (or with `on: 'ground'`, the open
   * ground; `features.groundWander`) within `radius` meters of where it stands, or walk to another
   * point of the override. Change it later, to any behaviour, with
   * `view.actors.setBehaviour('<override id>/<id>', …)`.
   */
  behaviour?:
    | { kind: 'idle' }
    | { kind: 'wander'; radius?: number; on?: 'footways' | 'ground' }
    | { kind: 'goTo'; to: MapOverridePoint; arriveWithin?: number };
  /** Offered to the interact key (R) within reach (default false). */
  interactable?: boolean;
}

/** A vehicle an override brings: an owned vehicle that comes and goes with it. */
export interface EarthOverrideVehicle {
  /** Unique among the override's vehicles; the vehicle's id is `<override id>/<id>`. */
  id: string;
  /** A car, boat or aircraft type from the content packs. */
  type: string;
  /** Where it is parked, in the override's frame: meters from the area's center. */
  position: MapOverridePoint;
  /** Compass heading of its nose added to the area's, radians (default 0). */
  heading?: number;
  /** Paint for a car (CSS color). */
  color?: string;
  /** A variant from the type's livery component. */
  livery?: string;
}

/**
 * A scene an override brings: a diorama standing on its rectangle. Give exactly one of `ref` (a
 * scene of the open content packs, plain data) and `load` (the host's own loader, a function).
 */
export interface EarthOverrideScene {
  /**
   * A diorama scene by name: its directory name in the open content packs (`ferris-wheel`,
   * see `view.dioramas.scenes()`), `<pack id>/<name>`, or a ref the `dioramas.scenes` mount
   * option answers.
   */
  ref?: string;
  /** The host's settings for the scene (`DioramaDefinition.config`); JSON data. */
  config?: JsonObject;
  /** Loads the scene manifest and its bounds; called only while the viewer is near. */
  load?: DioramaLoader;
  /** Its origin in the override's frame (default the area's center). */
  position?: MapOverridePoint;
  /** Radians about +Y in the override's frame, as a diorama's `yaw` (default 0). */
  yaw?: number;
  /** Half-extents it stands on, meters (default half the override's rectangle). */
  groundFootprint?: [number, number];
  /**
   * Meters its origin stands above the highest ground under `groundFootprint` (default 0.15;
   * `features.sceneGroundLift`). 0 with a model's footprint stands a scene drawn in that model's
   * frame exactly on it, as the model stands with `ground: { footprint, fit: 'max' }`.
   */
  groundLift?: number;
  enterDistance?: number;
  exitDistance?: number;
  /** Loaded and drawn but paused within this distance, beyond where it plays (see `EarthDioramaSpec`). */
  holdDistance?: number;
  active?: (timeMs: number) => boolean;
}

/**
 * A place where the host replaces the mapped world: a rectangle to clear, the buildings, models
 * and props to stand there, and the people, vehicles and scene that come with them. Everything
 * is laid out in one frame: meters from the area's center, +x east and +z south, turned by the
 * area's heading.
 */
export interface EarthOverride extends MapOverride {
  /** People and animals, added as actors (see `EarthView.actors`). */
  actors?: readonly EarthOverrideActor[];
  /** Parked vehicles, added as owned vehicles (see `EarthView.vehicles`). */
  vehicles?: readonly EarthOverrideVehicle[];
  /** A scripted scene, registered as a diorama (see `EarthView.dioramas`). */
  scene?: EarthOverrideScene;
}

/**
 * A solid a preview draws for something the override declares only by reference (a ride a scene
 * runs, a model the view has not loaded), in the override's frame: see
 * {@link EarthOverridePreviewOptions.silhouette}.
 */
export interface EarthOverridePreviewShape {
  shape: 'box' | 'cylinder';
  /** Its middle: `[x, y, z]` meters in the override's frame, `y` up from the ground there. */
  center: [x: number, y: number, z: number];
  /** Its extent along the frame's x, the vertical and the frame's z, meters. */
  size: [x: number, y: number, z: number];
  /**
   * A cylinder's axis (default `'y'`, upright): `'x'` lies along the area's width, so a wheel seen
   * from the front, `'z'` along its depth.
   */
  axis?: 'x' | 'y' | 'z';
  /** Compass heading added to the area's, radians (default 0). */
  heading?: number;
}

/** How a preview draws: see {@link EarthOverrides.preview}. */
export interface EarthOverridePreviewOptions {
  /** `ok` draws it in a calm green, `blocked` in red, `neutral` in white (default `neutral`). */
  state?: 'ok' | 'blocked' | 'neutral';
  /** Mapped building ids drawn as red blocks: what the override would clear (`SiteFit.removes`). */
  removals?: readonly string[];
  /** 0 to 1, multiplying every part's own translucency (default 1). */
  opacity?: number;
  /**
   * Solids standing for the override's models and scene, which the preview otherwise draws as
   * boxes (a model 8 m on a side times its scale, a scene its ground footprint and 6 m tall).
   * Given, they replace those boxes; buildings and props are drawn either way.
   */
  silhouette?: readonly EarthOverridePreviewShape[];
}

/** A ghost of an override drawn over the map: see {@link EarthOverrides.preview}. */
export interface EarthOverridePreview {
  /**
   * Draw another override, or the same one with other options: `override` undefined keeps the
   * one drawn, and fields of `options` left out keep theirs. Cheap enough to call a few times a
   * second while the player turns. Throws, changing nothing, when the override is invalid.
   */
  update(override?: EarthOverride, options?: EarthOverridePreviewOptions): void;
  /** Resolves once the ghost is first on screen (or when it is disposed first). */
  readonly ready: Promise<void>;
  /** Take the ghost away and release its geometry. */
  dispose(): void;
}

/**
 * What this version's overrides take beyond the first release's, for a host that composes them
 * as plain data and must run against older views too: read `view.overrides.features` (or, before
 * a view exists, `EARTH_OVERRIDE_FEATURES`) and leave out what is not there. A view without the
 * property takes none of these.
 */
export interface EarthOverrideFeatures {
  /** `scene: { ref, config }` names a diorama scene (see `view.dioramas.scenes()`). */
  readonly sceneRefs: boolean;
  /** `ground`: patches of another surface inside the cleared rectangle. */
  readonly ground: boolean;
  /** `paths`: footways, paths, cycleways and service roads laid in the rectangle. */
  readonly paths: boolean;
  /** A model's `ground`: standing on a footprint's highest, mean or lowest ground. */
  readonly modelGround: boolean;
  /** The most `props` one override takes. */
  readonly maxProps: number;
  /**
   * A prop may be a plain box, `{ model: 'builtin:box', scale: [width, height, depth], color }`
   * (its base on the ground): fences, posts, hoarding, thinner than the 1.5 m a building needs.
   */
  readonly boxProps: boolean;
  /**
   * `boards`: free-standing signs (`MapOverrideBoard`), lettered like the map's roadside boards.
   * They are drawn with the view's sign lettering; a view without it draws none.
   */
  readonly boards: boolean;
  /** A board face's `graphic`: a host picture (colored polygons) filling the panel. */
  readonly boardGraphics: boolean;
  /** A board's `mount: 'wall'`: a one-faced panel with no structure, flat on a wall. */
  readonly wallBoards: boolean;
  /** An actor's `wander` may be `on: 'ground'`: strolling the open ground, not only footways. */
  readonly groundWander: boolean;
  /** A model's `groundCutout`: openings in the ground under it (a pool, a sunken bowl). */
  readonly modelGroundCutout: boolean;
  /**
   * A model's still water (its glTF materials' `molenWater` extras) is water to the walker: it
   * wades in the shallows and swims where it is deep enough.
   */
  readonly modelWater: boolean;
  /** A ground patch's surface may be `'pitch'`: a sports pitch with its line markings. */
  readonly pitches: boolean;
  /** A scene's `groundLift`: how far above its footprint's highest ground it stands. */
  readonly sceneGroundLift: boolean;
  /** `area` may be a `line` and a `width`: the ground along a course, a run or a route. */
  readonly corridors: boolean;
}

/** The override features of this version: see {@link EarthOverrideFeatures}. */
export const EARTH_OVERRIDE_FEATURES: EarthOverrideFeatures = Object.freeze({
  sceneRefs: true,
  ground: true,
  paths: true,
  modelGround: true,
  maxProps: MAP_OVERRIDE_LIMITS.props,
  boxProps: true,
  boards: true,
  boardGraphics: true,
  wallBoards: true,
  groundWander: true,
  modelGroundCutout: true,
  modelWater: true,
  pitches: true,
  sceneGroundLift: true,
  corridors: true,
});

/** Host replacements of mapped places: see the "Overrides" section of the Earth view guide. */
export interface EarthOverrides {
  /** What these overrides take beyond the first release's (`EARTH_OVERRIDE_FEATURES`). */
  readonly features: EarthOverrideFeatures;
  /**
   * Draw a translucent ghost of an override before setting it: its rectangle draped on the
   * ground, its buildings, models, props and scene as see-through solids, and the mapped
   * buildings in `options.removals` in red. Nothing on the map changes, and the ghost is never
   * solid to a walker or a vehicle. It stays through re-anchors until disposed. Throws when the
   * override is invalid.
   */
  preview(override: EarthOverride, options?: EarthOverridePreviewOptions): EarthOverridePreview;
  /** Add an override, or replace the one with its id. Throws, changing nothing, when it is invalid. */
  set(override: EarthOverride): void;
  /** Remove one, with the actors, vehicles and scene it brought; false when there was none. */
  remove(id: string): boolean;
  get(id: string): EarthOverride | undefined;
  list(): readonly EarthOverride[];
  /** Remove every override. */
  clear(): void;
  /** Bumped by every change. */
  readonly revision: number;
  /**
   * Resolves once every change made so far is on screen: until then the view goes on showing
   * what stood there before. It waits through a re-anchor of the view, and resolves when the new
   * frame stands (await `whenIdle()` too for its tiles to have streamed in); aborting rejects.
   */
  whenApplied(options?: { signal?: AbortSignal }): Promise<void>;
}

/**
 * Check an override without setting it: `{ ok: true }` when `view.overrides.set` would take it,
 * else the message `set` would throw. It checks the declaration alone, not whether its id is
 * already in use.
 */
export function validateEarthOverride(
  override: EarthOverride,
): { ok: true } | { ok: false; error: string } {
  try {
    checkEarthOverride(override);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

const SCENE_REF = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}(?:\/[A-Za-z0-9][A-Za-z0-9._-]{0,127})?$/;

/** Whether a value is JSON data: finite numbers, strings, booleans, null, arrays and objects. */
function isJson(value: unknown, seen: Set<object>, depth: number): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || depth > 32 || seen.has(value)) return false;
  seen.add(value);
  const members = Array.isArray(value)
    ? value
    : Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null
      ? Object.values(value)
      : undefined;
  const ok = members?.every((member) => isJson(member, seen, depth + 1)) === true;
  seen.delete(value);
  return ok;
}

/** What is wrong with an override's scene, or undefined when it is fine (or absent). */
function sceneProblem(scene: unknown): string | undefined {
  if (scene === undefined) return undefined;
  if (scene === null || typeof scene !== 'object') return 'scene must be an object';
  const given = scene as Record<string, unknown>;
  if ((given.ref === undefined) === (given.load === undefined))
    return 'scene needs a ref or a load, not both';
  if (given.ref !== undefined && (typeof given.ref !== 'string' || !SCENE_REF.test(given.ref)))
    return 'scene.ref must name a scene: letters, digits, ".", "_" and "-", or <pack id>/<name>';
  if (given.load !== undefined && typeof given.load !== 'function')
    return 'scene.load must be a function';
  if (
    given.config !== undefined &&
    (given.config === null ||
      typeof given.config !== 'object' ||
      Array.isArray(given.config) ||
      !isJson(given.config, new Set(), 0))
  )
    return 'scene.config must be an object of JSON data';
  const finite = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);
  const pair = (value: unknown): value is [number, number] =>
    Array.isArray(value) && value.length === 2 && value.every(finite);
  if (given.position !== undefined && !pair(given.position))
    return 'scene.position must be [x, z] in meters';
  if (given.yaw !== undefined && !finite(given.yaw)) return 'scene.yaw must be a number';
  if (
    given.groundFootprint !== undefined &&
    !(pair(given.groundFootprint) && given.groundFootprint.every((half) => half > 0))
  )
    return 'scene.groundFootprint must be positive [x, z] half-extents';
  if (
    given.groundLift !== undefined &&
    !(finite(given.groundLift) && given.groundLift >= 0 && given.groundLift <= 10)
  )
    return 'scene.groundLift must be 0 to 10 meters';
  const enter = given.enterDistance ?? 350;
  if (!finite(enter) || enter < 0) return 'scene.enterDistance must be a distance in meters';
  if (
    given.exitDistance !== undefined &&
    !(finite(given.exitDistance) && given.exitDistance >= enter)
  )
    return 'scene.exitDistance must be at least its enterDistance';
  const exit = (given.exitDistance as number | undefined) ?? enter * 1.2;
  if (
    given.holdDistance !== undefined &&
    !(finite(given.holdDistance) && given.holdDistance >= exit)
  )
    return 'scene.holdDistance must be at least its exitDistance';
  if (given.active !== undefined && typeof given.active !== 'function')
    return 'scene.active must be a function';
  return undefined;
}

/**
 * Throw, as `view.overrides.set` does, when an override is invalid: its map edit
 * (`resolveMapOverride`) or its scene. Returns the map edit laid out.
 */
export function checkEarthOverride(override: EarthOverride): ResolvedMapOverride {
  const resolved = resolveMapOverride(override);
  const problem = sceneProblem(override.scene);
  if (problem !== undefined) throw new Error(`map override "${resolved.id}": ${problem}`);
  return resolved;
}

/** Map tiles within this many world units of a changed override are built again. */
export const MAP_OVERRIDE_REFRESH_MARGIN = 64;

/** A step of applying a change of overrides to the tiles on screen. */
export interface MapOverrideBindingChange {
  /** `pending` when the tiles are asked to build again; `applied` once they have. */
  state: 'pending' | 'applied';
  /** The overrides that changed. */
  ids: readonly string[];
  /** The set's revision this step answers. */
  revision: number;
  /** World X/Z rectangles `[minX, minZ, maxX, maxZ]` built again; empty when the map did not change. */
  bounds: readonly (readonly [number, number, number, number])[];
}

/** A set of map overrides bound to one terrain stream: see {@link bindMapOverrides}. */
export interface MapOverrideBinding {
  /** Resolves once every change made so far is on screen. */
  whenApplied(): Promise<void>;
  /** Changes not yet on screen. */
  readonly pending: number;
  dispose(): void;
}

/**
 * Keep a terrain stream's tiles in step with a set of map overrides: when the set changes, the
 * land cover and human-feature tiles around the change are built again from the edited map (the
 * layers' renderers must be wrapped by `withMapOverrides` over the same set). Changes made in
 * one task are applied together. The stream's metric frame is fixed for its life, so a view that
 * re-anchors binds each new stream afresh.
 */
export function bindMapOverrides<T extends MapOverride>(
  set: MapOverrideSet<T>,
  target: {
    stream: Pick<TerrainPyramidStream, 'refreshLayers'>;
    /** cos(center latitude) factor of the stream's terrain package. */
    metersPerUnit: number;
    /** The stream's layers; those of the `classification` and `human-feature` categories rebuild. */
    layers: readonly Pick<TerrainPyramidTileLayer, 'id' | 'category'>[];
    /** The worldgen renderers behind those layers, told which tiles are being replaced. */
    worldgen?: Pick<WorldgenSemanticRenderers, 'supersede'>;
    onChange?: (change: MapOverrideBindingChange) => void;
    onError?: (error: unknown) => void;
  },
): MapOverrideBinding {
  const layers = target.layers
    .filter((layer) => layer.category === 'classification' || layer.category === 'human-feature')
    .map((layer) => layer.id);
  interface Batch {
    ids: Set<string>;
    bounds: (readonly [number, number, number, number])[];
    tiles: boolean;
    revision: number;
    settle: () => void;
  }
  let batch: Batch | undefined;
  const outstanding = new Set<Promise<void>>();
  let disposed = false;
  const flush = (): void => {
    const current = batch;
    batch = undefined;
    if (current === undefined) return;
    const ids = [...current.ids];
    const rects =
      disposed || !current.tiles
        ? []
        : current.bounds.map(([west, south, east, north]) => {
            const [minX, minZ] = wgs84ToWorld(target.metersPerUnit, west, north);
            const [maxX, maxZ] = wgs84ToWorld(target.metersPerUnit, east, south);
            return [
              minX - MAP_OVERRIDE_REFRESH_MARGIN,
              minZ - MAP_OVERRIDE_REFRESH_MARGIN,
              maxX + MAP_OVERRIDE_REFRESH_MARGIN,
              maxZ + MAP_OVERRIDE_REFRESH_MARGIN,
            ] as const;
          });
    const notify = (state: 'pending' | 'applied'): void => {
      if (disposed) return;
      try {
        target.onChange?.({ state, ids, revision: current.revision, bounds: rects });
      } catch (error) {
        target.onError?.(error);
      }
    };
    notify('pending');
    let work: Promise<unknown> = Promise.resolve();
    if (rects.length > 0 && layers.length > 0) {
      try {
        // First: the replacements must be generated without what the outgoing tiles hold.
        for (const rect of rects) target.worldgen?.supersede(rect);
        work = Promise.all(
          rects.map((rect) => target.stream.refreshLayers({ bounds: rect, layers })),
        );
      } catch (error) {
        work = Promise.reject(error);
      }
    }
    void work
      .catch((error: unknown) => {
        if (!disposed) target.onError?.(error);
      })
      .then(() => {
        current.settle();
        notify('applied');
      });
  };
  const unsubscribe = set.subscribe((change) => {
    if (disposed) return;
    if (batch === undefined) {
      let settle!: () => void;
      const done = new Promise<void>((resolve) => {
        settle = resolve;
      });
      outstanding.add(done);
      void done.then(() => outstanding.delete(done));
      batch = { ids: new Set(), bounds: [], tiles: false, revision: change.revision, settle };
      queueMicrotask(flush);
    }
    for (const id of change.ids) batch.ids.add(id);
    batch.revision = change.revision;
    if (change.tiles) {
      batch.tiles = true;
      batch.bounds.push(...change.bounds);
    }
  });
  return {
    async whenApplied() {
      while (outstanding.size > 0) await Promise.all([...outstanding]);
    },
    get pending(): number {
      return outstanding.size;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      unsubscribe();
      batch?.settle();
      batch = undefined;
    },
  };
}

/** Where the entities an override brings are added: each is optional, and its kind is skipped without it. */
export interface MapOverrideEntitySinks {
  actors?: { add(spec: EarthActorSpec): string; remove(id: string): void };
  vehicles?: {
    spawn(spec: {
      id: string;
      type: string;
      latitude: number;
      longitude: number;
      heading: number;
      color?: string;
      livery?: string;
    }): string;
    remove(id: string): void;
  };
  dioramas?: { add(spec: EarthDioramaSpec): void; remove(id: string): void };
}

/** The entities of a set of overrides, kept in step with it: see {@link bindMapOverrideEntities}. */
export interface MapOverrideEntities {
  /**
   * Add again everything of a kind (default every kind), for a sink that was emptied or replaced
   * behind this binding's back.
   */
  resync(kind?: 'actors' | 'vehicles' | 'dioramas'): void;
  /** Stop following the set. The entities stay: remove the overrides first to take them away. */
  dispose(): void;
}

/**
 * Give the overrides of a set their people, vehicles and scenes, and take them away again: an
 * actor, vehicle or diorama is added for each one an override declares, under the id
 * `<override id>/<its id>` (a scene: `<override id>/scene`), and removed with the override.
 * Setting an override again keeps the entities whose declaration did not change as they are (a
 * car that was driven off stays where it is), replaces the changed ones, and replaces them all
 * when the override's area moved or turned. A vehicle is added once the override's ground has
 * been rebuilt (`whenApplied`), so it is not parked against what stood there before.
 */
export function bindMapOverrideEntities<T extends EarthOverride>(
  set: MapOverrideSet<T>,
  sinks: MapOverrideEntitySinks,
  options: {
    /** Resolves when the ground of the changes so far has been rebuilt (default: at once). */
    whenApplied?: () => Promise<void>;
    onError?: (error: unknown, context: string) => void;
  } = {},
): MapOverrideEntities {
  type Kind = 'actors' | 'vehicles' | 'dioramas';
  interface Live {
    /** The frame the entities were laid out in: they are all replaced when it changes. */
    frame: string;
    /** Entity id to the declaration it was added from, per kind. */
    actors: Map<string, string>;
    vehicles: Map<string, string>;
    dioramas: Map<string, { key: string; load: DioramaLoader | undefined }>;
    /** Bumped by every change: a deferred addition from an older one is dropped. */
    token: number;
  }
  const live = new Map<string, Live>();
  let disposed = false;
  const attempt = (context: string, action: () => void): void => {
    try {
      action();
    } catch (error) {
      options.onError?.(error, context);
    }
  };
  const drop = (kind: Kind, id: string): void => {
    attempt(`override ${kind} ${id}`, () => {
      if (kind === 'actors') sinks.actors?.remove(id);
      else if (kind === 'vehicles') sinks.vehicles?.remove(id);
      else sinks.dioramas?.remove(id);
    });
  };
  const sync = (id: string, initial: boolean, only?: Kind): void => {
    const override = set.get(id);
    const resolved = set.resolved(id);
    const known = live.get(id);
    if (override === undefined || resolved === undefined) {
      if (known === undefined) return;
      live.delete(id);
      for (const kind of ['actors', 'vehicles', 'dioramas'] as const)
        for (const entity of known[kind].keys()) drop(kind, entity);
      return;
    }
    const frame = { center: [...resolved.center] as [number, number], heading: resolved.heading };
    const frameKey = JSON.stringify(frame);
    let state = known;
    if (state !== undefined && state.frame !== frameKey && only === undefined) {
      // Moved or turned: nothing stands where it was declared any more.
      for (const kind of ['actors', 'vehicles', 'dioramas'] as const)
        for (const entity of state[kind].keys()) drop(kind, entity);
      state = undefined;
    }
    if (state === undefined) {
      state = {
        frame: frameKey,
        actors: new Map(),
        vehicles: new Map(),
        dioramas: new Map(),
        token: 0,
      };
      live.set(id, state);
    }
    const current = state;
    // A pass over another kind alone leaves a vehicle addition that is still waiting in place.
    const token = only === undefined || only === 'vehicles' ? ++current.token : current.token;
    const place = (point: MapOverridePoint): { latitude: number; longitude: number } => {
      const [longitude, latitude] = mapOverridePoint(frame, point);
      return { latitude, longitude };
    };

    if (sinks.actors !== undefined && (only === undefined || only === 'actors')) {
      const wanted = new Map<string, EarthOverrideActor>(
        (override.actors ?? []).map((actor) => [`${id}/${actor.id}`, actor]),
      );
      for (const entity of [...current.actors.keys()])
        if (
          only === 'actors' ||
          JSON.stringify(wanted.get(entity)) !== current.actors.get(entity)
        ) {
          if (only !== 'actors') drop('actors', entity);
          current.actors.delete(entity);
        }
      for (const [entity, actor] of wanted) {
        if (current.actors.has(entity)) continue;
        attempt(`override actor ${entity}`, () => {
          const here = place(actor.position);
          const behaviour = actor.behaviour;
          sinks.actors?.add({
            id: entity,
            figure: actor.figure,
            ...here,
            heading: resolved.heading + (actor.heading ?? 0),
            ...(behaviour === undefined || behaviour.kind === 'idle'
              ? {}
              : behaviour.kind === 'wander'
                ? {
                    behaviour: {
                      kind: 'wander',
                      around: here,
                      ...(behaviour.radius !== undefined ? { radius: behaviour.radius } : {}),
                      ...(behaviour.on !== undefined ? { on: behaviour.on } : {}),
                    },
                  }
                : {
                    behaviour: {
                      kind: 'goTo',
                      to: place(behaviour.to),
                      ...(behaviour.arriveWithin !== undefined
                        ? { arriveWithin: behaviour.arriveWithin }
                        : {}),
                    },
                  }),
            ...(actor.interactable !== undefined ? { interactable: actor.interactable } : {}),
          });
          current.actors.set(entity, JSON.stringify(actor));
        });
      }
    }

    if (sinks.vehicles !== undefined && (only === undefined || only === 'vehicles')) {
      const wanted = new Map<string, EarthOverrideVehicle>(
        (override.vehicles ?? []).map((vehicle) => [`${id}/${vehicle.id}`, vehicle]),
      );
      for (const entity of [...current.vehicles.keys()])
        if (
          only === 'vehicles' ||
          JSON.stringify(wanted.get(entity)) !== current.vehicles.get(entity)
        ) {
          if (only !== 'vehicles') drop('vehicles', entity);
          current.vehicles.delete(entity);
        }
      const add = (): void => {
        // The override changed again, or went, while its ground was being rebuilt.
        if (disposed || live.get(id) !== current || current.token !== token) return;
        for (const [entity, vehicle] of wanted) {
          if (current.vehicles.has(entity)) continue;
          attempt(`override vehicle ${entity}`, () => {
            sinks.vehicles?.spawn({
              id: entity,
              type: vehicle.type,
              ...place(vehicle.position),
              heading: resolved.heading + (vehicle.heading ?? 0),
              ...(vehicle.color !== undefined ? { color: vehicle.color } : {}),
              ...(vehicle.livery !== undefined ? { livery: vehicle.livery } : {}),
            });
            current.vehicles.set(entity, JSON.stringify(vehicle));
          });
        }
      };
      if (wanted.size > 0) {
        if (initial || options.whenApplied === undefined) add();
        else
          void options
            .whenApplied()
            .then(add, (error: unknown) => options.onError?.(error, `override ${id} vehicles`));
      }
    }

    if (sinks.dioramas !== undefined && (only === undefined || only === 'dioramas')) {
      const entity = `${id}/scene`;
      const scene = override.scene;
      // Its data as JSON (which leaves the functions out); the loader is compared by identity.
      const key = JSON.stringify(scene) ?? '';
      const had = current.dioramas.get(entity);
      if (
        had !== undefined &&
        (only === 'dioramas' || scene === undefined || had.key !== key || had.load !== scene.load)
      ) {
        if (only !== 'dioramas') drop('dioramas', entity);
        current.dioramas.delete(entity);
      }
      if (scene !== undefined && !current.dioramas.has(entity))
        attempt(`override scene ${entity}`, () => {
          sinks.dioramas?.add({
            id: entity,
            ...place(scene.position ?? [0, 0]),
            // A diorama's yaw turns the other way round from a compass heading.
            yaw: (scene.yaw ?? 0) - resolved.heading,
            groundFootprint: scene.groundFootprint ?? [resolved.half[0], resolved.half[1]],
            ...(scene.groundLift !== undefined ? { groundLift: scene.groundLift } : {}),
            ...(scene.ref !== undefined ? { ref: scene.ref } : {}),
            ...(scene.load !== undefined ? { load: scene.load } : {}),
            ...(scene.config !== undefined ? { config: scene.config } : {}),
            ...(scene.enterDistance !== undefined ? { enterDistance: scene.enterDistance } : {}),
            ...(scene.exitDistance !== undefined ? { exitDistance: scene.exitDistance } : {}),
            ...(scene.holdDistance !== undefined ? { holdDistance: scene.holdDistance } : {}),
            ...(scene.active !== undefined ? { active: scene.active } : {}),
          });
          current.dioramas.set(entity, { key, load: scene.load });
        });
    }
  };
  for (const override of set.list()) sync(override.id, true);
  const unsubscribe = set.subscribe((change) => {
    if (disposed) return;
    for (const id of change.ids) sync(id, false);
  });
  return {
    resync(kind) {
      if (disposed) return;
      for (const kinds of kind === undefined
        ? (['actors', 'vehicles', 'dioramas'] as const)
        : [kind])
        for (const id of [...live.keys()]) sync(id, true, kinds);
    },
    dispose() {
      disposed = true;
      unsubscribe();
    },
  };
}

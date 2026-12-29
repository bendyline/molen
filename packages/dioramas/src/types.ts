import type {
  Delta,
  JsonObject,
  Keyframe,
  Quat,
  SceneManifest,
  Vec3,
} from '@bendyline/molen-schema';

/** Local meters, Y up. Bounds constrain entity origins, not mesh extents. */
export interface DioramaBounds {
  min: Vec3;
  max: Vec3;
}

/** Ordinary scene data; resolve script paths to code before handing it to playback. */
export interface DioramaDefinition {
  scene: SceneManifest;
  bounds: DioramaBounds;
  /** Per-instance entity budget, including scenery (default 512). */
  maxEntities?: number;
  /**
   * The host's settings for this instance. A scripted scene's scripts each get it merged over
   * their own `config`; a data-only scene reads its number, string and boolean entries as the
   * `vars` of its `config` entity, when it declares one (see `applyDioramaConfig`).
   */
  config?: JsonObject;
}

/**
 * A moment of a scene's own simulation: what a recording keeps of it, and all a playback needs to
 * show it again. A scene is deterministic, so its tick is its state.
 */
export interface DioramaMoment {
  /** The tick drawn, fractional between two of them. */
  tick: number;
  /**
   * The scene's state at a tick at or before `tick`, which spares a playback the ticks before it.
   * Without one (a scene whose scripts must run from the start) it is played from its first tick.
   */
  from?: Keyframe;
}

/** What a seek changed: everything, after a jump, or what the ticks played changed. */
export type DioramaSeek =
  | { keyframe: Keyframe; delta?: undefined }
  | { delta: Delta; keyframe?: undefined };

/** Small synchronous bridge, usable in Node and by the browser visual. */
export interface DioramaPlayback {
  readonly tick: number;
  readonly tickRate: number;
  keyframe(): Keyframe;
  /** Fixed ticks, with at most 0.2 seconds of catch-up per call. */
  advance(seconds: number): Delta | undefined;
  /**
   * Go to a whole tick, back or on, and return what changed (undefined when already there). It
   * plays every tick between, from here, from `from` (a keyframe of this scene at or before
   * `tick`) or from the start, whichever is nearest.
   */
  seek(tick: number, from?: Keyframe): DioramaSeek | undefined;
  dispose(): void;
}

/** A loader is invoked only when a placement is selected for playback. */
export type DioramaLoader = (signal: AbortSignal) => Promise<DioramaDefinition>;

export interface DioramaPlacement {
  id: string;
  load: DioramaLoader;
  position: Vec3;
  /** Rotation about Y, radians. The authored local +Z turns toward +X. */
  yaw?: number;
  /** Meters from the placement origin, including altitude (default 350). */
  enterDistance?: number;
  /** Hysteresis: retain a loaded/loading scene until this distance (default enter * 1.2). */
  exitDistance?: number;
  /**
   * A hold band (default none): within this distance, beyond where it plays, the scene is loaded
   * and drawn but not stepped (status `held`), so a large set piece such as a Ferris wheel reads
   * from afar without its simulation running. It loads within this distance, plays once within
   * `enterDistance` (until `exitDistance`), and is released beyond it. At least `exitDistance`.
   * Held scenes take slots of `maxActive` after every scene that plays.
   */
  holdDistance?: number;
  /** Host clock policy; omitted means always eligible. Never passed into script state. */
  active?: (timeMs: number) => boolean;
}

/** `held`: loaded and drawn in its hold band, not stepped (see `DioramaPlacement.holdDistance`). */
export type DioramaStatus = 'idle' | 'loading' | 'playing' | 'held' | 'failed';

/** A seat of a mount in a diorama (see `DioramaMount`). */
export interface DioramaSeat {
  id: string;
  role: 'driver' | 'passenger';
  /** Mount-local meters: where the rider sits (the pelvis), turned with the mount. */
  position: Vec3;
  /** A rider of the scene's own (`mounted` names this seat). A host tracks its own riders. */
  occupied: boolean;
}

/**
 * Something a host can seat a rider on: an entity of a playing scene with a `mountable`
 * component, such as a Ferris wheel's gondola or a carousel's horse. Positions are mount-local,
 * turned with the mount's pose (`DioramaInstance.pose`).
 */
export interface DioramaMount {
  entity: string;
  title?: string;
  seats: readonly DioramaSeat[];
  /** Where a rider boards from; the seats themselves when the scene gives none. */
  entries: readonly Vec3[];
  /** Where a rider stands after getting off, best first. */
  exits: readonly Vec3[];
  /** Meters from a boarding rider to an entry. */
  reach: number;
}

/** An entity's pose in the frame the placement's position is given in (its yaw applied). */
export interface DioramaPose {
  position: Vec3;
  rotation: Quat;
}

export interface DioramaInstance {
  update(seconds: number): void;
  /** Re-anchor scenery without restarting local simulation (e.g. terrain LOD refinement). */
  setPosition?(position: Vec3): void;
  /** The scene's mounts (entities with `mountable`), read from its current state. */
  mounts?(): readonly DioramaMount[];
  /**
   * Where an entity is drawn this frame, interpolated as its model is: any entity with a
   * transform, drawn or not (a wheel's hub). Undefined for an unknown entity.
   */
  pose?(entity: string): DioramaPose | undefined;
  /** The moment drawn now, for a recording. */
  moment?(): DioramaMoment;
  /**
   * Draw the scene as it stood at a recorded moment, in place of `update`: a playback's scene is
   * shown moments, in any order, and never stepped by the clock.
   */
  present?(moment: DioramaMoment): void;
  /** Ticks a second of the scene. */
  readonly tickRate?: number;
  dispose(): void;
}

/** Injectable lifecycle boundary; the standard client creates a local world and a Three visual. */
export type DioramaFactory = (
  definition: DioramaDefinition,
  placement: DioramaPlacement,
) => DioramaInstance | Promise<DioramaInstance>;

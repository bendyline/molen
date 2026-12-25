/**
 * Staging in the Earth view: the player of `molen/earth-sequence@1` documents behind
 * `view.stage`. A host hands it a sequence (its own, or one `runwayDeparture` / `runwayArrival`
 * wrote); the player loads the cast's models, asks the terrain stream to prepare what the shots
 * will see, then plays it over the live map: the cast posed from their paths each frame, the shot
 * of the moment taking the camera after the crash camera, the walker held and travel input
 * swallowed (`player: 'hold'`), the view or interact key skipping a `skippable` one, markers and
 * state changes announced as `stage` events, and the view's own camera handed back with a cut at
 * the end.
 *
 * A playback goes `preparing` → `playing` → `completed`, `skipped` or `cancelled`. `started`
 * resolves on its first staged frame (or when it ends without one), and `finished` always settles:
 * each playback has a wall-clock deadline (its preparation allowance plus three times its length,
 * plus ten seconds), so a hidden tab or a headless browser that draws no frames cannot leave a host
 * waiting. Time advances by frame, at most a quarter second a frame, so a hitch slows a sequence
 * instead of jumping it, and holds while the view re-anchors (the cast and paths are re-projected
 * into the new frame).
 *
 * Built like `EarthPortals`: a standalone class driven by a host interface, which the Earth view
 * wires (`EarthStageHost`) and tests drive without a view. Nothing here fetches content: models
 * come through the host's `loadModel`.
 *
 * Related: stage-sequence.ts (the document), stage-path.ts (paths), stage-shots.ts (cameras),
 * stage-cast.ts (models), stage-runway.ts (generators), earth-view.ts (wiring),
 * docs-src/guide/earth-staging.md.
 */

import type { NavigationInput } from '@bendyline/molen-client/navigation';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import type { ValidationIssue } from '@bendyline/molen-schema';
import type * as THREE from 'three';
import type { EarthPlace, EarthRunway } from './airfields';
import { StageActor, type StageCastHost } from './stage-cast';
import {
  EARTH_STAGE_FEATURES,
  type EarthFilming,
  type EarthFilmOptions,
  type EarthFilmOutcome,
  StageFilm,
} from './stage-film';
import { createStagePath, type StagePath } from './stage-path';
import {
  runwayArrivalSequence,
  runwayDepartureSequence,
  STAGE_AIRLINER,
  type StageRunwayOptions,
} from './stage-runway';
import {
  type EarthSequenceCast,
  type EarthSequenceDoc,
  type EarthSequenceValidation,
  earthSequenceLength,
  earthShotEnd,
  lintEarthSequence,
  validateEarthSequence,
} from './stage-sequence';
import {
  resolveStagePlace,
  type StageCameraPose,
  StageShotCamera,
  type StageShotSubject,
} from './stage-shots';
import { earthTypeSummary } from './type-catalog';

/** Where a playback is. */
export type EarthStageState = 'preparing' | 'playing' | 'completed' | 'skipped' | 'cancelled';
/** How a playback ended. */
export type EarthStageOutcome = 'completed' | 'skipped' | 'cancelled';

/** A sequence being played: see `EarthViewStage.play`. */
export interface EarthStagePlayback {
  /** `stage-<n>`, as `stage` events name it. */
  readonly id: string;
  readonly state: EarthStageState;
  /** Seconds into the sequence (0 while preparing). */
  readonly time: number;
  /** The sequence's length, seconds. */
  readonly length: number;
  /** Resolves on the first staged frame, or when the playback ends without one. Never rejects. */
  readonly started: Promise<void>;
  /** Resolves when it ends; always settles (see the wall-clock deadline). Never rejects. */
  readonly finished: Promise<EarthStageOutcome>;
  /** End it now as `skipped` (the view and interact keys do this for a skippable sequence). */
  skip(): void;
  /** End it now as `cancelled`: the camera comes back and any shade lifts. */
  cancel(): void;
}

/** The `stage` event: a playback changed state, or reached a marker. */
export interface EarthStageEvent {
  id: string;
  state: EarthStageState;
  /** A marker's name, on the frame the playback reached it. */
  marker?: string;
}

/** `view.stage.play` options. */
export interface EarthStagePlayOptions {
  /** Aborting it cancels the playback. */
  signal?: AbortSignal;
  /**
   * An element over the canvas for the sequence's `fade` (its `style.opacity` goes from 0 to 1).
   * Without one a fade is a cut.
   */
  shade?: HTMLElement;
  /**
   * The longest it prepares (models, ground under the cast and cameras) before playing anyway,
   * ms (default 10 000). A sequence `prepare`d before starts at once.
   */
  prepareTimeoutMs?: number;
  /**
   * The seconds into the sequence, read every frame, in place of time moving with the frames: a
   * ghost on the course clock (`() => view.courses.time - startedAt`). Before 0 the cast stands at
   * the start, and it may stop or go back. Such a playback has no deadline in wall time: it ends at
   * its length, or when it is cancelled.
   */
  clock?: () => number;
}

/** `view.stage.prepare` options. */
export interface EarthStagePrepareOptions {
  signal?: AbortSignal;
  /** Resolve after this long whatever is still loading, ms (default 10 000). */
  timeoutMs?: number;
}

/**
 * A point a directed camera stands at or looks at: `altitude` is metres over the ground there
 * (default 1.7, a person's eyes).
 */
export interface EarthDirectedPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
}

/** Where a directed camera stands and looks this frame, and its lens. */
export interface EarthDirectedShot {
  from: EarthDirectedPoint;
  look: EarthDirectedPoint;
  /** Vertical field of view, degrees (default the view's plain 60). */
  fov?: number;
}

/**
 * A scene the host directs (`view.stage.direct`): the host says where the camera is each frame
 * (a set piece filmed on location, a cutscene with the host's own actors), and the view holds
 * the player as a sequence does.
 */
export interface EarthDirectedScene {
  /** This frame's camera (the frame clock, ms), or undefined to show the view's own camera. */
  camera(now: number): EarthDirectedShot | undefined;
  /** `hold` (default): the walker stands, travel and look input are swallowed. `free`: not. */
  player?: 'hold' | 'free';
  /**
   * Draw the viewer's body in shot even when they walk in first person (default true): the
   * camera is not their eyes while a scene directs it.
   */
  showViewer?: boolean;
  /**
   * Draw the host's markers (`setMarkers`: pins, labels) meanwhile (default false: a scene is
   * filmed without the interface floating in it).
   */
  markers?: boolean;
  /** The view or interact key ends it as `skipped` (default false: a host has its own Skip). */
  skippable?: boolean;
}

/** How a directed scene ended. */
export type EarthDirectionOutcome = 'ended' | 'skipped' | 'cancelled';

/** A directed scene running (`view.stage.direct`). */
export interface EarthDirection {
  /** Until it ends. */
  readonly active: boolean;
  /**
   * Resolves when it ends: `ended` by `end()`, `skipped` by a key (a skippable scene), `cancelled`
   * when a sequence or another direction took over or the view was disposed. Never rejects.
   */
  readonly finished: Promise<EarthDirectionOutcome>;
  /** Hand the camera back to the view. */
  end(): void;
}

/** A runway for `runwayDeparture` / `runwayArrival` on the view: an airfields id, or its ends. */
export interface EarthStageRunwayOptions extends Omit<StageRunwayOptions, 'runway'> {
  runway: string | { ends: readonly [EarthPlace, EarthPlace]; elevation?: number };
}

/** Staging on the Earth view: see the Earth staging guide. */
export interface EarthViewStage {
  /**
   * Play a sequence. It is validated first (an invalid one throws, its issues formatted in the
   * message); a playback already running is cancelled.
   */
  play(doc: EarthSequenceDoc, options?: EarthStagePlayOptions): EarthStagePlayback;
  /**
   * Load a sequence's models and prepare the ground its cast and cameras need, so a `play` of it
   * starts at once. Resolves when they are ready, or after `timeoutMs`; rejects only on abort or an
   * invalid document.
   */
  prepare(doc: EarthSequenceDoc, options?: EarthStagePrepareOptions): Promise<void>;
  /** The playback running now (preparing or playing), if any. */
  readonly playback: EarthStagePlayback | undefined;
  /** Check a document: the schema and the cross-field rules. */
  validate(doc: unknown): EarthSequenceValidation;
  /** What a viewer would notice (notices), or the validation issues. */
  lint(doc: unknown): ValidationIssue[];
  /**
   * A departure from a runway: an airfields id (see `view.airfields`) or two ends. The aircraft is
   * `type` or an airliner the content packs carry, at speeds for its weight. Throws for an id no
   * streamed tile carries.
   */
  runwayDeparture(options: EarthStageRunwayOptions): EarthSequenceDoc;
  /** An arrival on a runway, as `runwayDeparture` takes it. */
  runwayArrival(options: EarthStageRunwayOptions): EarthSequenceDoc;
  /**
   * Direct the camera from the host, frame by frame, until `end()`: a sequence playing (or another
   * direction) is cancelled, as a new sequence cancels this.
   */
  direct(scene: EarthDirectedScene): EarthDirection;
  /** Whether a directed scene has the camera now. */
  readonly directing: boolean;
  /**
   * Stream and wait for the ground the shots will see (where each camera stands and looks), so a
   * directed scene starts on finished ground. Resolves when it has streamed or after `timeoutMs`
   * (default 10 000); rejects only on abort.
   */
  prepareShots(
    shots: readonly EarthDirectedShot[],
    options?: EarthStagePrepareOptions,
  ): Promise<void>;
  /**
   * Film the viewer's car or aircraft from outside, cutting between shots, with regards (a place
   * kept in frame past it): see the Earth staging guide, "Filming". A sequence playing, a directed
   * scene or a filming already running is cancelled, as either of those cancels this. Throws on
   * foot (nothing to film) and for an empty shot list.
   */
  film(options?: EarthFilmOptions): EarthFilming;
  /** The filming running now, if any. */
  readonly filming: EarthFilming | undefined;
  /** What this view's staging can do (`EARTH_STAGE_FEATURES`). */
  readonly features: typeof EARTH_STAGE_FEATURES;
}

/** The frame a playback stages into. */
export interface EarthStageScene {
  /** The view's current stack: a new one re-projects the sequence. */
  key: object;
  /** Where the cast's models hang (the streamed root). */
  root: THREE.Object3D;
  toWorld(latitude: number, longitude: number): [number, number];
  groundHeight(x: number, z: number): number | undefined;
  /** The frame's width over its height: a filmed regard frames itself for it. */
  aspect?: number;
}

/** What the player needs from the view. */
export interface EarthStageHost extends StageCastHost {
  /** The frame now, or undefined while the view re-anchors. */
  scene(): EarthStageScene | undefined;
  emit(event: EarthStageEvent): void;
  /** Read the ground around places into the byte cache, ahead of preparation (optional). */
  prefetch?(points: readonly { latitude: number; longitude: number }[]): void;
  /** A playback ended: the view puts its own camera back. */
  ended?(): void;
  /** A short explanation for the viewer, e.g. a model that could not be loaded. */
  message?(text: string): void;
  /** A live subject for filming: `viewer`, the car or aircraft aboard (optional). */
  subject?(id: string): StageShotSubject | undefined;
}

/** Where the stream should prepare ground for a shot to come. */
export interface EarthStagePreloadPose {
  position: [number, number, number];
  direction: [number, number, number];
}

/** One frame of the view, as the player reads it. */
export interface EarthStageFrame {
  /** The frame clock, ms. */
  now: number;
  /** Camera position (world), for the cast's level of detail. */
  camera: readonly [number, number, number];
  /** 0 by day to 1 at night. */
  night: number;
}

/** Default preparation allowance, ms. */
const PREPARE_MS = 10_000;
/** Longest step of sequence time per frame, seconds. */
const MAX_STEP = 0.25;
/** Prepared actors not played within this long are released, ms. */
const PREPARED_KEEP_MS = 60_000;
/** Shots whose cameras the stream prepares ahead of them, and views per shot. */
const PRELOAD_VIEWS = 8;
/** Airliners the stock entities pack carries, best first (`runwayDeparture`'s default). */
export const STAGE_AIRLINERS: readonly string[] = [
  STAGE_AIRLINER,
  'molen.entities.aircraft.boeing_737_800',
  'molen.entities.aircraft.a220_300',
  'molen.entities.aircraft.embraer_e175',
  'molen.entities.aircraft.airliner',
];

interface Prepared {
  actor: StageActor;
  key: string;
  until: number;
}

const actorKey = ({ type, livery, opacity }: EarthSequenceCast): string =>
  `${type}|${livery ?? ''}|${opacity ?? 1}`;

class Playback implements EarthStagePlayback {
  readonly id: string;
  state: EarthStageState = 'preparing';
  time = 0;
  readonly length: number;
  readonly started: Promise<void>;
  readonly finished: Promise<EarthStageOutcome>;
  startedResolve!: () => void;
  finishedResolve!: (outcome: EarthStageOutcome) => void;
  /** Frame clock of the last staged frame, ms. */
  lastNow: number | undefined;
  /** Wall clock the preparation gives up at, ms (performance.now). */
  prepareUntil: number;
  markersSent = 0;
  shotIndex = -1;
  shot: StageShotCamera | undefined;
  sceneKey: object | undefined;
  paths: Map<string, StagePath> = new Map();
  hadFrame = false;
  timers: ReturnType<typeof setTimeout>[] = [];
  detach: (() => void) | undefined;

  constructor(
    readonly player: EarthStage,
    readonly doc: EarthSequenceDoc,
    readonly actors: Map<string, StageActor>,
    readonly shade: HTMLElement | undefined,
    id: string,
    prepareMs: number,
    readonly clock: (() => number) | undefined,
  ) {
    this.id = id;
    this.length = earthSequenceLength(doc);
    this.prepareUntil = performance.now() + prepareMs;
    this.started = new Promise<void>((resolve) => {
      this.startedResolve = resolve;
    });
    this.finished = new Promise<EarthStageOutcome>((resolve) => {
      this.finishedResolve = resolve;
    });
  }

  skip(): void {
    this.player.end(this, 'skipped');
  }

  cancel(): void {
    this.player.end(this, 'cancelled');
  }
}

/** The staging player: see the file comment. */
export class EarthStage {
  private current: Playback | undefined;
  private sequence = 0;
  private readonly prepared: Prepared[] = [];
  /** Sequences being prepared: their camera places feed the stream's preparation. */
  private readonly preparing = new Set<EarthSequenceDoc>();
  private disposed = false;
  /** The scene a host directs now (`direct`), if any. */
  private direction: Direction | undefined;
  /** Shot lists being prepared (`prepareShots`): their cameras feed the stream's preparation. */
  private readonly preparingShots = new Set<readonly EarthDirectedShot[]>();
  /** The live subject being filmed now (`film`), if any. */
  private filmRun: StageFilm | undefined;
  /** This frame's camera-to-subject distance while a shot runs (shadow focus). */
  subjectDistance: number | undefined;

  constructor(private readonly host: EarthStageHost) {}

  /** The playback preparing or playing now. */
  get playback(): EarthStagePlayback | undefined {
    return this.current;
  }

  /** The filming running now. */
  get filming(): EarthFilming | undefined {
    return this.filmRun;
  }

  /** Whether the player is held now (a `hold` sequence preparing or playing, or a held direction). */
  get holding(): boolean {
    if (this.filmRun !== undefined) return this.filmRun.locked;
    if (this.direction !== undefined) return this.direction.scene.player !== 'free';
    return this.current !== undefined && this.current.doc.player !== 'free';
  }

  /** Whether a shot has the camera this frame. */
  get shooting(): boolean {
    if (this.direction !== undefined || this.filmRun !== undefined) return true;
    return this.current?.shot !== undefined && this.current.state === 'playing';
  }

  /** Whether a directed scene has the camera. */
  get directing(): boolean {
    return this.direction !== undefined;
  }

  /**
   * Whether the camera is composed for the whole canvas (a directed scene or a filming): the view
   * draws it centred, whatever insets the host's interface asked for.
   */
  get composing(): boolean {
    return this.direction !== undefined || this.filmRun !== undefined;
  }

  /** Whether the viewer's body is drawn in shot whatever their walk view (a directed scene's). */
  get showsViewer(): boolean {
    // A filming's camera is outside: the viewer's own body is in shot (on foot, a film's subject).
    if (this.filmRun !== undefined) return true;
    return this.direction !== undefined && this.direction.scene.showViewer !== false;
  }

  /** Whether the host's markers are drawn: not while a directed scene or a filming goes without. */
  get showsMarkers(): boolean {
    if (this.filmRun !== undefined) return this.filmRun.options.markers === true;
    return this.direction === undefined || this.direction.scene.markers === true;
  }

  direct(scene: EarthDirectedScene): EarthDirection {
    if (this.disposed) throw new Error('The Earth view is disposed');
    if (this.current !== undefined) this.end(this.current, 'cancelled');
    if (this.direction !== undefined) this.endDirection(this.direction, 'cancelled');
    if (this.filmRun !== undefined) this.endFilm(this.filmRun, 'cancelled');
    const direction = new Direction(scene, (ended, outcome) => this.endDirection(ended, outcome));
    this.direction = direction;
    return direction;
  }

  film(options: EarthFilmOptions = {}): EarthFilming {
    if (this.disposed) throw new Error('The Earth view is disposed');
    if (this.host.subject?.(options.subject ?? 'viewer') === undefined)
      throw new Error('Nothing to film: the viewer is in no car or aircraft and not on foot');
    const film = new StageFilm(options, (ended, outcome) => this.endFilm(ended, outcome));
    if (this.current !== undefined) this.end(this.current, 'cancelled');
    if (this.direction !== undefined) this.endDirection(this.direction, 'cancelled');
    if (this.filmRun !== undefined) this.endFilm(this.filmRun, 'cancelled');
    this.filmRun = film;
    const signal = options.signal;
    if (signal?.aborted) this.endFilm(film, 'cancelled');
    else signal?.addEventListener('abort', () => this.endFilm(film, 'cancelled'), { once: true });
    return film;
  }

  /** End a filming (once) and hand the camera back. */
  private endFilm(film: StageFilm, outcome: EarthFilmOutcome): void {
    if (!film.active) return;
    film.active = false;
    if (this.filmRun === film) {
      this.filmRun = undefined;
      this.subjectDistance = undefined;
      this.host.ended?.();
    }
    film.resolve(outcome);
  }

  prepareShots(
    shots: readonly EarthDirectedShot[],
    options: EarthStagePrepareOptions = {},
  ): Promise<void> {
    if (this.disposed) return Promise.reject(new Error('The Earth view is disposed'));
    const signal = options.signal;
    if (signal?.aborted) return Promise.reject(abortError());
    const list = [...shots];
    this.preparingShots.add(list);
    this.host.prefetch?.(
      list
        .flatMap((shot) => [shot.from, shot.look])
        .map((point) => ({
          latitude: point.latitude,
          longitude: point.longitude,
        })),
    );
    const timeoutMs = options.timeoutMs ?? PREPARE_MS;
    return new Promise<void>((resolve, reject) => {
      let done = false;
      const finish = (error?: unknown): void => {
        if (done) return;
        done = true;
        this.preparingShots.delete(list);
        clearTimeout(timer);
        clearInterval(poll);
        signal?.removeEventListener('abort', onAbort);
        if (error !== undefined) reject(error);
        else resolve();
      };
      const onAbort = (): void => finish(abortError());
      const timer = setTimeout(() => finish(), timeoutMs);
      const poll = setInterval(() => {
        const scene = this.host.scene();
        if (
          scene !== undefined &&
          list.every(
            (shot) =>
              directedGround(shot.from, scene) !== undefined &&
              directedGround(shot.look, scene) !== undefined,
          )
        )
          finish();
      }, 100);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  /** End a directed scene (once) and hand the camera back. */
  private endDirection(direction: Direction, outcome: EarthDirectionOutcome): void {
    if (!direction.active) return;
    direction.active = false;
    if (this.direction === direction) {
      this.direction = undefined;
      this.subjectDistance = undefined;
      this.host.ended?.();
    }
    direction.resolve(outcome);
  }

  play(doc: EarthSequenceDoc, options: EarthStagePlayOptions = {}): EarthStagePlayback {
    if (this.disposed) throw new Error('The Earth view is disposed');
    const checked = validateEarthSequence(doc);
    if (!checked.ok) throw new TypeError(checked.formatted);
    const sequence = checked.value;
    if (this.direction !== undefined) this.endDirection(this.direction, 'cancelled');
    if (this.filmRun !== undefined) this.endFilm(this.filmRun, 'cancelled');
    if (this.current !== undefined) this.end(this.current, 'cancelled');
    const actors = new Map<string, StageActor>();
    for (const member of sequence.cast) actors.set(member.id, this.actorFor(member));
    const playback = new Playback(
      this,
      sequence,
      actors,
      options.shade,
      `stage-${++this.sequence}`,
      options.prepareTimeoutMs ?? PREPARE_MS,
      options.clock,
    );
    this.current = playback;
    // However frames run, it ends: preparation, three times its length, and ten seconds more. On a
    // host's clock only the host knows when.
    const deadline = (options.prepareTimeoutMs ?? PREPARE_MS) + (playback.length * 3 + 10) * 1000;
    if (options.clock === undefined)
      playback.timers.push(setTimeout(() => this.end(playback, 'completed'), deadline));
    playback.timers.push(
      setTimeout(
        () => this.tryStart(playback, performance.now()),
        options.prepareTimeoutMs ?? PREPARE_MS,
      ),
    );
    const signal = options.signal;
    if (signal?.aborted) {
      this.end(playback, 'cancelled');
      return playback;
    }
    if (signal !== undefined) {
      const onAbort = (): void => this.end(playback, 'cancelled');
      signal.addEventListener('abort', onAbort, { once: true });
      playback.detach = () => signal.removeEventListener('abort', onAbort);
    }
    this.prefetchFor(sequence);
    if (sequence.fade?.in !== undefined && playback.shade !== undefined)
      playback.shade.style.opacity = '1';
    this.host.emit({ id: playback.id, state: 'preparing' });
    return playback;
  }

  prepare(doc: EarthSequenceDoc, options: EarthStagePrepareOptions = {}): Promise<void> {
    if (this.disposed) return Promise.reject(new Error('The Earth view is disposed'));
    const checked = validateEarthSequence(doc);
    if (!checked.ok) return Promise.reject(new TypeError(checked.formatted));
    const sequence = checked.value;
    const signal = options.signal;
    if (signal?.aborted) return Promise.reject(abortError());
    const until = performance.now() + PREPARED_KEEP_MS;
    const actors: StageActor[] = [];
    for (const member of sequence.cast) {
      const key = actorKey(member);
      const actor = new StageActor(member, this.host);
      this.prepared.push({ actor, key, until });
      actors.push(actor);
    }
    this.prefetchFor(sequence);
    this.preparing.add(sequence);
    const timeoutMs = options.timeoutMs ?? PREPARE_MS;
    return new Promise<void>((resolve, reject) => {
      let done = false;
      const finish = (error?: unknown): void => {
        if (done) return;
        done = true;
        this.preparing.delete(sequence);
        clearTimeout(timer);
        clearInterval(poll);
        signal?.removeEventListener('abort', onAbort);
        if (error !== undefined) reject(error);
        else resolve();
      };
      const onAbort = (): void => finish(abortError());
      const timer = setTimeout(() => finish(), timeoutMs);
      // Models settle on their own; the ground under the cast and cameras streams with frames.
      const poll = setInterval(() => {
        if (actors.every((actor) => actor.status !== 'loading') && this.groundReady(sequence))
          finish();
      }, 100);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  /**
   * This frame's input: while the player is held, travel and look are swallowed (the walker stands,
   * a car holds its brake), and a skippable sequence ends on the view or interact key.
   */
  input(frameInput: NavigationInput): NavigationInput {
    const film = this.filmRun;
    if (film !== undefined) return film.locked ? heldInput(frameInput) : frameInput;
    const direction = this.direction;
    if (direction !== undefined) {
      if (direction.scene.player === 'free') return frameInput;
      if ((frameInput.view > 0 || frameInput.interact > 0) && direction.scene.skippable === true)
        this.endDirection(direction, 'skipped');
      return heldInput(frameInput);
    }
    const playback = this.current;
    if (playback === undefined || playback.doc.player === 'free') return frameInput;
    if ((frameInput.view > 0 || frameInput.interact > 0) && playback.doc.skippable !== false)
      this.end(playback, 'skipped');
    return heldInput(frameInput);
  }

  /**
   * One frame: prepare or play, pose the cast, and return the shot's camera while one runs
   * (undefined leaves the view's own).
   */
  frame(frame: EarthStageFrame): StageCameraPose | undefined {
    this.subjectDistance = undefined;
    this.expirePrepared();
    const film = this.filmRun;
    if (film !== undefined) {
      // A live subject filmed: the host answers for it (the viewer's car or aircraft).
      const scene = this.host.scene();
      const subject = this.host.subject;
      if (scene === undefined || subject === undefined) return undefined;
      const camera = film.pose(frame.now, {
        toWorld: scene.toWorld,
        groundHeight: scene.groundHeight,
        subject: (id) => subject(id),
        ...(scene.aspect !== undefined ? { aspect: scene.aspect } : {}),
      });
      this.subjectDistance = film.subjectDistance;
      return camera;
    }
    const direction = this.direction;
    if (direction !== undefined) {
      // A directed scene: the host's camera this frame, on the ground as the view has it.
      const scene = this.host.scene();
      if (scene === undefined) return undefined;
      const shot = direction.scene.camera(frame.now);
      if (shot === undefined) return undefined;
      const position = directedPosition(shot.from, scene, shot.look);
      const lookAt = directedPosition(shot.look, scene, shot.from);
      if (position === undefined || lookAt === undefined) return undefined;
      this.subjectDistance = Math.hypot(
        lookAt[0] - position[0],
        lookAt[1] - position[1],
        lookAt[2] - position[2],
      );
      return { position, lookAt, ...(shot.fov !== undefined ? { fov: shot.fov } : {}) };
    }
    const playback = this.current;
    if (playback === undefined) return undefined;
    if (playback.state === 'preparing') this.tryStart(playback, performance.now());
    if (playback.state !== 'playing') return undefined;
    const scene = this.host.scene();
    if (scene === undefined) {
      // Re-anchoring: nothing to stand on; the sequence waits for the new frame.
      for (const actor of playback.actors.values())
        actor.pose(undefined, { ...frame, time: 0, dt: 0 });
      playback.lastNow = frame.now;
      return undefined;
    }
    if (playback.sceneKey !== scene.key) {
      playback.sceneKey = scene.key;
      playback.paths = new Map(
        playback.doc.cast.map((member) => [member.id, createStagePath(member, scene)]),
      );
      for (const actor of playback.actors.values()) actor.attach(scene.root);
      playback.shot = undefined;
      playback.shotIndex = -1;
    }
    const dt =
      playback.lastNow === undefined
        ? 0
        : Math.max(0, Math.min(MAX_STEP, (frame.now - playback.lastNow) / 1000));
    playback.lastNow = frame.now;
    const clock = playback.clock?.();
    playback.time = Math.min(
      playback.length,
      clock === undefined ? playback.time + dt : Number.isFinite(clock) ? Math.max(0, clock) : 0,
    );
    const t = playback.time;
    // Markers reached, in order.
    const markers = [...(playback.doc.markers ?? [])].sort((a, b) => a.at - b.at);
    while (playback.markersSent < markers.length && (markers[playback.markersSent]?.at ?? 0) <= t) {
      const marker = markers[playback.markersSent++];
      if (marker !== undefined)
        this.host.emit({ id: playback.id, state: 'playing', marker: marker.name });
    }
    // The cast.
    const poses = new Map<string, ReturnType<StagePath['at']>>();
    for (const member of playback.doc.cast) {
      const path = playback.paths.get(member.id);
      const actor = playback.actors.get(member.id);
      if (path === undefined || actor === undefined) continue;
      const shown = t >= path.start && t <= path.end;
      const pose = shown ? path.at(t) : undefined;
      if (pose !== undefined) poses.set(member.id, pose);
      actor.pose(pose, { ...frame, time: frame.now / 1000, dt });
    }
    // The shot: a new one is a cut.
    const shots = playback.doc.shots ?? [];
    let index = -1;
    for (let i = 0; i < shots.length; i++) {
      const shot = shots[i];
      if (shot !== undefined && shot.at <= t && t < earthShotEnd(playback.doc, i)) index = i;
    }
    if (index !== playback.shotIndex) {
      playback.shotIndex = index;
      const shot = index >= 0 ? shots[index] : undefined;
      playback.shot = shot !== undefined ? new StageShotCamera(shot) : undefined;
    }
    let camera: StageCameraPose | undefined;
    if (playback.shot !== undefined) {
      const subjects = {
        toWorld: scene.toWorld,
        groundHeight: scene.groundHeight,
        subject: (id: string) => {
          const pose = poses.get(id);
          const actor = playback.actors.get(id);
          return pose !== undefined && actor !== undefined ? actor.subject(pose) : undefined;
        },
      };
      camera = playback.shot.pose(t, dt, subjects);
      const on = playback.shot.shot.on;
      const subject = on !== undefined ? subjects.subject(on) : undefined;
      if (camera !== undefined && subject !== undefined)
        this.subjectDistance = Math.hypot(
          subject.center[0] - camera.position[0],
          subject.center[1] - camera.position[1],
          subject.center[2] - camera.position[2],
        );
    }
    this.shadeAt(playback, t);
    if (!playback.hadFrame) {
      playback.hadFrame = true;
      playback.startedResolve();
    }
    if (t >= playback.length) this.end(playback, 'completed');
    return camera;
  }

  /**
   * Cameras of the shots to come (and of sequences being prepared), for the terrain stream to
   * prepare ahead of them: positions and view directions in the current frame.
   */
  preloadPoses(): EarthStagePreloadPose[] {
    const scene = this.host.scene();
    if (scene === undefined) return [];
    const docs: Array<{ doc: EarthSequenceDoc; from: number }> = [...this.preparing].map((doc) => ({
      doc,
      from: 0,
    }));
    const playback = this.current;
    if (playback !== undefined && playback.state !== 'completed')
      docs.unshift({ doc: playback.doc, from: playback.time });
    const out: EarthStagePreloadPose[] = [];
    // Directed shots being prepared: where their cameras stand, looking at what they look at.
    for (const shots of this.preparingShots)
      for (const shot of shots) {
        if (out.length >= PRELOAD_VIEWS) break;
        const position = directedPosition(shot.from, scene, shot.look, true);
        const target = directedPosition(shot.look, scene, shot.from, true);
        if (position === undefined || target === undefined) continue;
        const dx = target[0] - position[0];
        const dy = target[1] - position[1];
        const dz = target[2] - position[2];
        const span = Math.hypot(dx, dy, dz) || 1;
        out.push({ position, direction: [dx / span, dy / span, dz / span] });
      }
    for (const { doc, from } of docs) {
      const paths = new Map(doc.cast.map((member) => [member.id, createStagePath(member, scene)]));
      (doc.shots ?? []).forEach((shot, i) => {
        const end = earthShotEnd(doc, i);
        if (end < from || out.length >= PRELOAD_VIEWS) return;
        const path = shot.on !== undefined ? paths.get(shot.on) : undefined;
        const mid = Math.max(from, (shot.at + end) / 2);
        const subject = path?.at(Math.min(path.end, Math.max(path.start, mid))).position;
        let position: [number, number, number] | undefined;
        if (shot.kind === 'spectator' || shot.kind === 'fixed')
          position = resolveStagePlace(shot.from, scene, subject?.[1] ?? 0).position;
        else if (shot.kind === 'track' && shot.keys[0] !== undefined)
          position = resolveStagePlace(shot.keys[0], scene, subject?.[1] ?? 0).position;
        else if (subject !== undefined) position = [subject[0], subject[1] + 20, subject[2]];
        if (position === undefined) return;
        const target = subject ?? [position[0], position[1] - 1, position[2] + 10];
        const dx = target[0] - position[0];
        const dy = target[1] - position[1];
        const dz = target[2] - position[2];
        const span = Math.hypot(dx, dy, dz) || 1;
        out.push({ position, direction: [dx / span, dy / span, dz / span] });
      });
    }
    return out;
  }

  /** End a playback (once): hide the cast, settle its promises, hand the camera back. */
  end(ended: EarthStagePlayback, outcome: EarthStageOutcome): void {
    const playback = ended as Playback;
    if (
      playback.state === 'completed' ||
      playback.state === 'skipped' ||
      playback.state === 'cancelled'
    )
      return;
    playback.state = outcome;
    for (const timer of playback.timers) clearTimeout(timer);
    playback.timers = [];
    playback.detach?.();
    for (const actor of playback.actors.values()) actor.dispose();
    if (
      playback.shade !== undefined &&
      (playback.doc.fade !== undefined || outcome === 'cancelled')
    )
      playback.shade.style.opacity =
        outcome !== 'cancelled' && playback.doc.fade?.out !== undefined ? '1' : '0';
    playback.shot = undefined;
    if (this.current === playback) this.current = undefined;
    this.subjectDistance = undefined;
    playback.startedResolve();
    this.host.emit({ id: playback.id, state: outcome });
    this.host.ended?.();
    playback.finishedResolve(outcome);
  }

  /** Release every model and end the playback. */
  dispose(): void {
    if (this.disposed) return;
    if (this.direction !== undefined) this.endDirection(this.direction, 'cancelled');
    if (this.filmRun !== undefined) this.endFilm(this.filmRun, 'cancelled');
    if (this.current !== undefined) this.end(this.current, 'cancelled');
    this.disposed = true;
    for (const entry of this.prepared.splice(0)) entry.actor.dispose();
  }

  /** A prepared actor for a member, or a new one. */
  private actorFor(member: EarthSequenceCast): StageActor {
    const key = actorKey(member);
    const index = this.prepared.findIndex((entry) => entry.key === key);
    if (index >= 0) {
      const [entry] = this.prepared.splice(index, 1);
      if (entry !== undefined) return entry.actor;
    }
    return new StageActor(member, this.host);
  }

  private expirePrepared(): void {
    const wall = performance.now();
    for (let i = this.prepared.length - 1; i >= 0; i--) {
      const entry = this.prepared[i] as Prepared;
      if (entry.until > wall) continue;
      this.prepared.splice(i, 1);
      entry.actor.dispose();
    }
  }

  /** Start a preparing playback once its models and ground are in, or its allowance is spent. */
  private tryStart(playback: Playback, wall: number): void {
    if (playback.state !== 'preparing' || this.current !== playback) return;
    const models = [...playback.actors.values()].every((actor) => actor.status !== 'loading');
    if (!(models && this.groundReady(playback.doc)) && wall < playback.prepareUntil) return;
    playback.state = 'playing';
    playback.lastNow = undefined;
    for (const actor of playback.actors.values())
      if (actor.status === 'failed')
        this.host.message?.(`Could not load ${actor.type} for the scene`);
    this.host.emit({ id: playback.id, state: 'playing' });
  }

  /** Whether the ground under the cast's first keys and the standing cameras has streamed. */
  private groundReady(doc: EarthSequenceDoc): boolean {
    const scene = this.host.scene();
    if (scene === undefined) return false;
    const known = (latitude: number, longitude: number): boolean => {
      const [x, z] = scene.toWorld(latitude, longitude);
      return scene.groundHeight(x, z) !== undefined;
    };
    for (const member of doc.cast) {
      const first = member.path[0];
      if (first !== undefined && !known(first.latitude, first.longitude)) return false;
    }
    for (const shot of doc.shots ?? [])
      if (
        (shot.kind === 'spectator' || shot.kind === 'fixed') &&
        !known(shot.from.latitude, shot.from.longitude)
      )
        return false;
    return true;
  }

  private prefetchFor(doc: EarthSequenceDoc): void {
    if (this.host.prefetch === undefined) return;
    const points: { latitude: number; longitude: number }[] = [];
    for (const member of doc.cast)
      for (const key of [member.path[0], member.path.at(-1)])
        if (key !== undefined) points.push({ latitude: key.latitude, longitude: key.longitude });
    for (const shot of doc.shots ?? [])
      if (shot.kind === 'spectator' || shot.kind === 'fixed') points.push(shot.from);
    this.host.prefetch(points);
  }

  private shadeAt(playback: Playback, t: number): void {
    const shade = playback.shade;
    const fade = playback.doc.fade;
    if (shade === undefined || fade === undefined) return;
    let dark = 0;
    if (fade.in !== undefined && fade.in > 0 && t < fade.in) dark = 1 - t / fade.in;
    if (fade.out !== undefined && fade.out > 0 && t > playback.length - fade.out)
      dark = Math.max(dark, (t - (playback.length - fade.out)) / fade.out);
    shade.style.opacity = String(Math.max(0, Math.min(1, dark)));
  }
}

/** Eye height over the ground for a directed point that gives no altitude, metres. */
const DIRECTED_EYE = 1.7;
/** Least height of a directed camera over the ground, metres. */
const DIRECTED_CLEARANCE = 0.3;

/** The drawn ground under a directed point, or undefined where it has not streamed. */
function directedGround(point: EarthDirectedPoint, scene: EarthStageScene): number | undefined {
  const [x, z] = scene.toWorld(point.latitude, point.longitude);
  return scene.groundHeight(x, z);
}

/**
 * A directed point in the view's frame: over the ground there by its altitude (a person's eyes
 * without one), never under it. Where that ground has not streamed, the other point's ground
 * stands in (the two are metres apart in a scene), else none (or 0 with `loose`, for preloading).
 */
function directedPosition(
  point: EarthDirectedPoint,
  scene: EarthStageScene,
  other: EarthDirectedPoint,
  loose = false,
): [number, number, number] | undefined {
  const [x, z] = scene.toWorld(point.latitude, point.longitude);
  const ground =
    scene.groundHeight(x, z) ?? directedGround(other, scene) ?? (loose ? 0 : undefined);
  if (ground === undefined) return undefined;
  const altitude = Math.max(DIRECTED_CLEARANCE, point.altitude ?? DIRECTED_EYE);
  return [x, ground + altitude, z];
}

/** Input while the player is held: travel, look and the keys that act are swallowed. */
function heldInput(frameInput: NavigationInput): NavigationInput {
  return {
    ...frameInput,
    move: { forward: 0, right: 0, up: 0 },
    look: [0, 0],
    pan: [0, 0],
    zoom: 0,
    twist: 0,
    sprint: false,
    jump: false,
    interact: 0,
    view: 0,
    ...(frameInput.boost !== undefined ? { boost: 0 } : {}),
    ...(frameInput.recover !== undefined ? { recover: 0 } : {}),
    ...(frameInput.uncouple !== undefined ? { uncouple: 0 } : {}),
    ...(frameInput.handling !== undefined ? { handling: 0 } : {}),
    ...(frameInput.pilot !== undefined
      ? { pilot: { ...frameInput.pilot, yaw: 0, recover: 0 } }
      : {}),
  };
}

/** A directed scene running: see `EarthViewStage.direct`. */
class Direction implements EarthDirection {
  active = true;
  readonly finished: Promise<EarthDirectionOutcome>;
  resolve: (outcome: EarthDirectionOutcome) => void = () => undefined;

  constructor(
    readonly scene: EarthDirectedScene,
    private readonly ender: (direction: Direction, outcome: EarthDirectionOutcome) => void,
  ) {
    this.finished = new Promise<EarthDirectionOutcome>((resolve) => {
      this.resolve = resolve;
    });
  }

  end(): void {
    this.ender(this, 'ended');
  }
}

function abortError(): Error {
  return typeof DOMException === 'function'
    ? new DOMException('Stage preparation aborted', 'AbortError')
    : Object.assign(new Error('Stage preparation aborted'), { name: 'AbortError' });
}

/** What the view's runway generators read. */
export interface EarthStageRunwaySource {
  runway(id: string): EarthRunway | undefined;
  types: TypeLibrary | undefined;
}

/**
 * The view's runway options as the pure generators take them: the runway by id from the airfields,
 * an airliner the packs carry, and speeds for the type's weight unless given.
 */
export function stageRunwayOptions(
  options: EarthStageRunwayOptions,
  source: EarthStageRunwaySource,
): StageRunwayOptions {
  let runway: StageRunwayOptions['runway'];
  if (typeof options.runway === 'string') {
    const found = source.runway(options.runway);
    if (found === undefined)
      throw new Error(`No runway ${options.runway} in the streamed map; see view.airfields.near`);
    runway = { ends: found.ends, elevation: found.elevation };
  } else runway = options.runway;
  const types = source.types;
  const type =
    options.type ??
    STAGE_AIRLINERS.find((id) => types?.has(id) === true) ??
    types?.idsWith('aircraft')[0] ??
    STAGE_AIRLINER;
  let speeds = options.speeds;
  if (speeds === undefined && types?.has(type) === true) {
    // From the summary: the type itself is read when the shot's aircraft is built.
    const mass = earthTypeSummary(types, type).mass;
    // A light single, a commuter or business jet, an airliner.
    if (mass !== undefined && mass < 8_000) speeds = { rotate: 30, approach: 33 };
    else if (mass !== undefined && mass < 30_000) speeds = { rotate: 55, approach: 58 };
  }
  return {
    ...options,
    runway,
    type,
    ...(speeds !== undefined ? { speeds } : {}),
  };
}

/** The view's `stage` facade over a player (see earth-view.ts). */
export function earthViewStage(player: EarthStage, source: EarthStageRunwaySource): EarthViewStage {
  return {
    play: (doc, options) => player.play(doc, options),
    prepare: (doc, options) => player.prepare(doc, options),
    get playback() {
      return player.playback;
    },
    validate: validateEarthSequence,
    lint: lintEarthSequence,
    runwayDeparture: (options) => runwayDepartureSequence(stageRunwayOptions(options, source)),
    runwayArrival: (options) => runwayArrivalSequence(stageRunwayOptions(options, source)),
    direct: (scene) => player.direct(scene),
    get directing() {
      return player.directing;
    },
    prepareShots: (shots, options) => player.prepareShots(shots, options),
    film: (options) => player.film(options),
    get filming() {
      return player.filming;
    },
    features: EARTH_STAGE_FEATURES,
  };
}

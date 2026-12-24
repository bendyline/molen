/**
 * Filming a live subject (`view.stage.film`): the viewer's own car or aircraft, flown or driven
 * by its physics (the pilot, an autopilot, a host steering it), seen from outside by a camera that
 * cuts between shots on its own, as a television director cuts a race. A screensaver flying over a
 * city, an attract loop, a "watch it fly" button and a long-run test of the World are all this.
 *
 * - **Shots** are the staging shots of `molen/earth-sequence@1` (`follow`, `flyby`) on the live
 *   subject, plus `orbit` (a camera circling it). Named presets cover the usual coverage: `chase`,
 *   `side`, `front`, `quarter`, `high`, `low`, `flyby`, `orbit`. There is never a cockpit shot:
 *   filming is the outside view.
 * - **The director** holds each shot `minShot`..`maxShot` seconds and cuts to another at random
 *   (seeded, so a run can be repeated), never the same shot twice in a row. `cut()` cuts by hand.
 * - **A regard** (`regard(place)`) keeps the subject in frame while looking at a place beyond it:
 *   the camera stands on the far side of the subject from the place, raised and a little to one
 *   side, on a longer lens, so the subject sits near the frame's edge with the place past it (a
 *   car passing the Eiffel Tower, an airplane passing the Space Needle). It eases in from the shot
 *   running (or cuts, when the two cameras are far apart) and eases out to it, and the director
 *   holds meanwhile. It reports its state (`onRegard`): `framed` once in, `passed` when the place
 *   has fallen behind the subject or out of reach, `hidden` when the ground stands between the
 *   camera and the place for a second and a half, and `ended` once eased out. Only the ground is
 *   tested for sight: buildings are not (an airborne camera seldom has one between it and a tower).
 *
 * Pure apart from three.js maths in the shot cameras: `pose` takes the frame clock and a scene
 * that answers for the subject. The player (stage.ts) runs one filming at a time, as it runs one
 * sequence or one directed scene, and the Earth view feeds it the viewer's vehicle.
 *
 * Related: stage.ts (the player and `view.stage`), stage-shots.ts (the shot cameras),
 * earth-view.ts (the subject, the exterior view and its sound while filmed),
 * docs-src/guide/earth-staging.md ("Filming").
 */

import { REGARD_FOV, RegardCamera, regardDistance } from './regard-camera';
import type { EarthSequencePlace, EarthSequenceShot } from './stage-sequence';
import {
  resolveStagePlace,
  type StageCameraPose,
  StageShotCamera,
  type StageShotScene,
  type StageShotSubject,
} from './stage-shots';

/** A shot by name: the usual coverage of a moving vehicle. */
export type EarthFilmShotName =
  | 'chase'
  | 'side'
  | 'front'
  | 'quarter'
  | 'high'
  | 'low'
  | 'flyby'
  | 'orbit';

/** A shot as filming takes it: a staging shot on the subject, or an orbit around it. */
export type EarthFilmShot =
  | {
      kind: 'follow';
      /** Meters from the subject (default by its size). */
      distance?: number;
      /** Meters above it (negative is below); default `rise` times `distance`. */
      height?: number;
      /** Height as a share of `distance` when `height` is not given (default 0.2). */
      rise?: number;
      /** Degrees around it from behind: 0 behind, 90 its right side, 180 ahead. */
      angle?: number;
      /** Vertical field of view, degrees (default the view's plain 60). */
      fov?: number;
      /** What `shot` and `onShot` call it (default the kind). */
      name?: string;
    }
  | { kind: 'flyby'; fov?: number; name?: string }
  | {
      kind: 'orbit';
      /** Meters from the subject (default by its size). */
      distance?: number;
      /** Degrees above the subject's level (default 18). */
      elevation?: number;
      /** Degrees a second around it (default 9; negative turns the other way). */
      rate?: number;
      fov?: number;
      name?: string;
    };

/** The named shots. */
export const EARTH_FILM_SHOTS: Readonly<Record<EarthFilmShotName, EarthFilmShot>> = {
  chase: { kind: 'follow', name: 'chase', fov: 55 },
  side: { kind: 'follow', name: 'side', angle: 80, fov: 50 },
  front: { kind: 'follow', name: 'front', angle: 165, fov: 55 },
  quarter: { kind: 'follow', name: 'quarter', angle: 35, fov: 50 },
  high: { kind: 'follow', name: 'high', angle: 25, rise: 0.75, fov: 55 },
  low: { kind: 'follow', name: 'low', angle: 140, rise: -0.1, fov: 50 },
  flyby: { kind: 'flyby', name: 'flyby' },
  orbit: { kind: 'orbit', name: 'orbit', fov: 50 },
};

/** A place to look at past the subject: see the file comment. */
export interface EarthFilmRegard {
  /** Where to look: `altitude` over the ground there (default 1.7), or over the sea with `datum`. */
  place: EarthSequencePlace;
  /** Meters the camera stands back from the subject (default by its size, 60–320). */
  distance?: number;
  /** Vertical field of view, degrees (default 34: a longer lens draws the place larger). */
  fov?: number;
  /** Which side of the subject the camera slides to: default the side behind it along its way. */
  side?: 'left' | 'right';
  /** How it comes in: `ease` (default; a cut when the two cameras are far apart) or `cut`. */
  transition?: 'ease' | 'cut';
  /** Past this many meters between subject and place, the regard has `passed` (default 4,500). */
  reach?: number;
}

/** Where a regard is: see the file comment. */
export type EarthFilmRegardState = 'easing' | 'framed' | 'passed' | 'hidden' | 'ended';

/** `view.stage.film` options. */
export interface EarthFilmOptions {
  /** Who is filmed: the viewer, in their car or aircraft or on foot (default `viewer`). */
  subject?: 'viewer';
  /** The shots the director cuts between (default every named shot). */
  shots?: readonly (EarthFilmShotName | EarthFilmShot)[];
  /** The director's timing and seed, or false to hold the first shot until `cut()`. */
  director?: false | { seed?: number; minShot?: number; maxShot?: number };
  /**
   * `locked` (default): travel, look and the view key are swallowed, so whatever flies or drives
   * the subject (an autopilot, the host) is not overridden by a stray key. `free`: not.
   */
  controls?: 'locked' | 'free';
  /** Draw the host's markers (`setMarkers`) meanwhile (default false). */
  markers?: boolean;
  /** A shot began (its name). */
  onShot?(shot: string): void;
  /** A regard changed state. */
  onRegard?(state: EarthFilmRegardState, regard: EarthFilmRegard): void;
  /**
   * The clock `log` is stamped with, seconds (default seconds since filming began). A host that
   * records the take passes the recording's (a marked span's seconds), so the log is on the clip's
   * clock and `earthFilmReplaySpec` films the clip again as it was filmed.
   */
  clock?: () => number;
  /** Aborting it ends the filming as `cancelled`. */
  signal?: AbortSignal;
}

/** What the director did, in order: a shot begun, a regard asked for, a regard on its way out. */
export type EarthFilmLogEntry =
  | { kind: 'shot'; at: number; shot: EarthFilmShot & { name: string } }
  | {
      kind: 'regard';
      at: number;
      regard: EarthFilmRegard;
      /** It cut in (the cameras stood far apart, or `transition: 'cut'`) instead of easing. */
      cut: boolean;
    }
  | {
      kind: 'regard-out';
      at: number;
      /** Why: cleared (`ended`), or by itself (`passed`, `hidden`). */
      state: EarthFilmRegardState;
      cut: boolean;
    };

/** How a filming ended. */
export type EarthFilmOutcome = 'ended' | 'cancelled';

/** A filming running: see `EarthViewStage.film`. */
export interface EarthFilming {
  /** Until it ends. */
  readonly active: boolean;
  /** The shot on screen now (its name). */
  readonly shot: string;
  /** The regard asked for, until it is cleared or ends by itself. */
  readonly regarding: EarthFilmRegard | undefined;
  /** Where that regard is. */
  readonly regardState: EarthFilmRegardState | undefined;
  /**
   * How many times the camera has jumped: each shot begun, and each regard that cut in or out
   * instead of easing. A recorder marks a cut whenever it changes, so a replay does not blend the
   * two cameras across it.
   */
  readonly cuts: number;
  /** What the director did, on the `clock` (see `EarthFilmOptions.clock`, `earthFilmReplaySpec`). */
  readonly log: readonly EarthFilmLogEntry[];
  /**
   * Resolves when it ends: `ended` by `end()`, `cancelled` when a sequence, a directed scene or
   * another filming took over, by the signal, or when the view was disposed. Never rejects.
   */
  readonly finished: Promise<EarthFilmOutcome>;
  /** Cut now: to this shot, or to the director's next. */
  cut(shot?: EarthFilmShotName | EarthFilmShot): void;
  /** Look at a place past the subject, or (null) ease back to the shot. */
  regard(regard: EarthFilmRegard | null): void;
  /** Hand the camera back to the view. */
  end(): void;
}

/** What filming can do, for a host to feature-detect (`view.stage.features`). */
export const EARTH_STAGE_FEATURES = {
  /** `view.stage.film` on the viewer's vehicle. */
  film: true,
  /** `EarthFilming.regard`. */
  regard: true,
  /** `EarthFilming.cuts`, and a recording marks each as a clip cut. */
  filmCuts: true,
  /** `EarthFilming.log` on a host's `clock`, and `earthFilmReplaySpec` to film a take again. */
  filmLog: true,
  /** Regards framed for the frame's shape (`aspect`), live and in replays (`regard` replay shot). */
  regardAspect: true,
  /** `play`'s `clock` and a cast member's `opacity`: a ghost to race against. */
  ghosts: true,
  /** The named shots. */
  filmShots: Object.keys(EARTH_FILM_SHOTS) as EarthFilmShotName[],
  /** Who can be filmed: the viewer, in a car or aircraft or on foot (`filmOnFoot`). */
  filmSubjects: ['viewer'] as const,
  /** A viewer on foot can be filmed, their body drawn meanwhile. */
  filmOnFoot: true,
  /** `setAutopilot` drives a car the viewer is in (molen's `DriveAutopilot`). */
  driveAutopilot: true,
} as const;

const RAD = Math.PI / 180;
/** Default shot lengths, seconds. */
const MIN_SHOT = 6;
const MAX_SHOT = 14;
/** Seconds a regard takes to ease in or out. */
export const EARTH_FILM_REGARD_EASE = 2.2;
const REGARD_EASE = EARTH_FILM_REGARD_EASE;
/** Seconds the ground must hide the place before the regard gives up. */
const HIDDEN_FOR = 1.5;
/** Degrees off the subject's nose past which the place is behind it. */
const BEHIND = 115;
/** Cameras farther apart than this many regard distances cut instead of easing. */
const CUT_SPAN = 3;
const DEFAULT_REACH = 4_500;
/** Least height of a camera over the ground. */
const CLEARANCE = 1.5;

type Vec3 = [number, number, number];

const smooth = (f: number): number => f * f * (3 - 2 * f);
const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;
const lerp3 = (a: readonly number[], b: readonly number[], f: number): Vec3 => [
  lerp(a[0] as number, b[0] as number, f),
  lerp(a[1] as number, b[1] as number, f),
  lerp(a[2] as number, b[2] as number, f),
];
const span3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(
    (a[0] as number) - (b[0] as number),
    (a[1] as number) - (b[1] as number),
    (a[2] as number) - (b[2] as number),
  );
/** The angle from `a` to `b`, wrapped to (-π, π]. */
const turn = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** A small seeded generator (mulberry32): the director's choices repeat for a seed. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** A shot by name or as given, with its name. */
export function earthFilmShot(shot: EarthFilmShotName | EarthFilmShot): EarthFilmShot & {
  name: string;
} {
  const resolved = typeof shot === 'string' ? EARTH_FILM_SHOTS[shot] : shot;
  if (resolved === undefined) throw new TypeError(`No film shot named ${String(shot)}`);
  return { ...resolved, name: resolved.name ?? resolved.kind };
}

/**
 * Meters a filming camera keeps from a subject of this size by default: 2.4 lengths, 14–120 m, for
 * a vehicle; for anything under 2 m across (a person on foot), four times its height, 5–14 m, so
 * they fill about a quarter of the frame instead of a tenth.
 */
export function earthFilmDistance(subject: StageShotSubject): number {
  const size = Math.max(subject.size.length, subject.size.span);
  if (size < 2) return Math.max(5, Math.min(14, 4 * Math.max(size, subject.size.height)));
  return Math.max(14, Math.min(120, 2.4 * Math.max(4, size)));
}

/** A camera circling the subject. */
class OrbitCamera {
  private bearing: number | undefined;

  constructor(private readonly shot: Extract<EarthFilmShot, { kind: 'orbit' }>) {}

  pose(dt: number, subject: StageShotSubject): StageCameraPose {
    const distance = this.shot.distance ?? earthFilmDistance(subject) * 1.3;
    const elevation = (this.shot.elevation ?? 18) * RAD;
    // From behind and to the left, coming round.
    this.bearing ??= subject.heading + Math.PI + 0.6;
    this.bearing += (this.shot.rate ?? 9) * RAD * dt;
    const across = Math.cos(elevation) * distance;
    const c = subject.center;
    return {
      position: [
        c[0] + Math.sin(this.bearing) * across,
        c[1] + Math.sin(elevation) * distance,
        c[2] - Math.cos(this.bearing) * across,
      ],
      lookAt: [c[0], c[1], c[2]],
    };
  }
}

interface ShotRun {
  shot: EarthFilmShot & { name: string };
  camera: StageShotCamera | OrbitCamera;
  /** Frame clock the director cuts at, ms (Infinity without a director). */
  until: number;
}

interface RegardRun {
  regard: EarthFilmRegard;
  state: EarthFilmRegardState;
  /** 0 on the shot, 1 on the regard. */
  weight: number;
  /** Easing toward (1) or away (-1). */
  direction: 1 | -1;
  /** The regard's camera (regard-camera.ts), shared with replays. */
  camera: RegardCamera;
  hidden: number;
  /** Set once the regard has ended by itself (passed, hidden): it eases out, then clears. */
  closing: boolean;
}

/** A filming running: see `EarthViewStage.film`. */
export class StageFilm implements EarthFilming {
  active = true;
  readonly finished: Promise<EarthFilmOutcome>;
  resolve: (outcome: EarthFilmOutcome) => void = () => undefined;
  private readonly random: () => number;
  private readonly pool: (EarthFilmShot & { name: string })[];
  private run: ShotRun | undefined;
  private regardRun: RegardRun | undefined;
  private lastNow: number | undefined;
  private pendingCut: (EarthFilmShot & { name: string }) | null | undefined;
  /** Meters from the camera to the subject this frame (the view's shadow focus). */
  subjectDistance: number | undefined;
  /** See {@link EarthFilming.cuts}. */
  cuts = 0;
  /** See {@link EarthFilming.log}. */
  readonly log: EarthFilmLogEntry[] = [];
  /** The frame clock of the first pose, ms (the log's zero without a host clock). */
  private startNow: number | undefined;

  constructor(
    readonly options: EarthFilmOptions,
    private readonly ender: (film: StageFilm, outcome: EarthFilmOutcome) => void,
  ) {
    const shots = options.shots ?? (Object.keys(EARTH_FILM_SHOTS) as EarthFilmShotName[]);
    this.pool = shots.map(earthFilmShot);
    if (this.pool.length === 0) throw new TypeError('Filming needs at least one shot');
    const director = options.director;
    this.random = seeded(
      director !== false && director?.seed !== undefined
        ? director.seed
        : Math.floor(Math.random() * 2 ** 31),
    );
    this.finished = new Promise<EarthFilmOutcome>((resolve) => {
      this.resolve = resolve;
    });
  }

  get shot(): string {
    return this.run?.shot.name ?? this.pool[0]?.name ?? '';
  }

  /** The log's time now: the host's clock, else seconds since the first pose. */
  private stamp(now?: number): number {
    if (this.options.clock !== undefined) return this.options.clock();
    const at = now ?? this.lastNow;
    return at === undefined || this.startNow === undefined ? 0 : (at - this.startNow) / 1000;
  }

  /** Mark the last log entry of a kind as a cut (a regard that snapped in or out). */
  private markCut(kind: 'regard' | 'regard-out'): void {
    for (let i = this.log.length - 1; i >= 0; i--) {
      const entry = this.log[i] as EarthFilmLogEntry;
      if (entry.kind === kind) {
        entry.cut = true;
        return;
      }
    }
  }

  get regarding(): EarthFilmRegard | undefined {
    const run = this.regardRun;
    return run !== undefined && !run.closing && run.direction === 1 ? run.regard : undefined;
  }

  get regardState(): EarthFilmRegardState | undefined {
    return this.regardRun?.state;
  }

  /** Whether travel input is swallowed. */
  get locked(): boolean {
    return this.options.controls !== 'free';
  }

  cut(shot?: EarthFilmShotName | EarthFilmShot): void {
    if (!this.active) return;
    this.pendingCut = shot === undefined ? null : earthFilmShot(shot);
  }

  regard(regard: EarthFilmRegard | null): void {
    if (!this.active) return;
    const run = this.regardRun;
    if (regard === null) {
      if (run !== undefined && run.direction === 1) {
        run.direction = -1;
        this.log.push({ kind: 'regard-out', at: this.stamp(), state: 'ended', cut: false });
        this.cutAfterRegard();
      }
      return;
    }
    // A new regard on top of one: it takes over where that one is, without a cut.
    this.regardRun = {
      regard,
      state: 'easing',
      weight: run !== undefined && regard.transition !== 'cut' ? run.weight : 0,
      direction: 1,
      camera: new RegardCamera({
        ...(regard.distance !== undefined ? { distance: regard.distance } : {}),
        ...(regard.fov !== undefined ? { fov: regard.fov } : {}),
        ...(regard.side !== undefined ? { side: regard.side } : {}),
      }),
      hidden: 0,
      closing: false,
    };
    this.log.push({
      kind: 'regard',
      at: this.stamp(),
      regard: { ...regard },
      cut: regard.transition === 'cut',
    });
    if (regard.transition === 'cut') {
      this.regardRun.weight = 1;
      this.cuts++;
    }
    this.options.onRegard?.('easing', regard);
  }

  end(): void {
    this.ender(this, 'ended');
  }

  /**
   * A regard easing out comes back to a fresh shot, not the one it was laid over (held all the
   * while, it would have run for the length of every regard in a row): the director's next.
   */
  private cutAfterRegard(): void {
    if (this.options.director !== false && this.pendingCut === undefined) this.pendingCut = null;
  }

  /** This frame's camera, or undefined (the view's own) while the subject is not there. */
  pose(now: number, scene: StageShotScene): StageCameraPose | undefined {
    const dt =
      this.lastNow === undefined ? 0 : Math.max(0, Math.min(0.25, (now - this.lastNow) / 1000));
    this.lastNow = now;
    this.startNow ??= now;
    const subject = scene.subject(this.options.subject ?? 'viewer');
    this.subjectDistance = undefined;
    if (subject === undefined) return undefined;
    this.direct(now, subject);
    const run = this.run as ShotRun;
    const shotPose = this.shotPose(run, dt, scene, subject);
    let pose = shotPose;
    const regard = this.regardRun;
    if (regard !== undefined) {
      const regardPose = this.regardPose(regard, dt, scene, subject);
      // Far apart, the cameras cut rather than sweep through the city between them.
      const distance = regard.regard.distance ?? regardDistance(subject);
      if (
        regard.direction === 1 &&
        regard.weight < 1 &&
        shotPose !== undefined &&
        span3(shotPose.position, regardPose.position) > CUT_SPAN * distance
      ) {
        regard.weight = 1;
        this.cuts++;
        this.markCut('regard');
      }
      if (
        regard.direction === -1 &&
        regard.weight > 0 &&
        shotPose !== undefined &&
        span3(shotPose.position, regardPose.position) > CUT_SPAN * distance
      ) {
        regard.weight = 0;
        this.cuts++;
        this.markCut('regard-out');
      }
      regard.weight = Math.max(
        0,
        Math.min(1, regard.weight + (regard.direction * dt) / REGARD_EASE),
      );
      const f = smooth(regard.weight);
      if (shotPose === undefined) pose = regardPose;
      else {
        const fovA = shotPose.fov ?? 60;
        const fovB = regardPose.fov ?? REGARD_FOV;
        pose = {
          position: lerp3(shotPose.position, regardPose.position, f),
          lookAt: lerp3(shotPose.lookAt, regardPose.lookAt, f),
          fov: lerp(fovA, fovB, f),
        };
      }
      if (regard.direction === 1 && regard.weight >= 1 && regard.state === 'easing') {
        regard.state = 'framed';
        this.options.onRegard?.('framed', regard.regard);
      }
      if (regard.direction === -1 && regard.weight <= 0) {
        this.regardRun = undefined;
        if (regard.state !== 'passed' && regard.state !== 'hidden') regard.state = 'ended';
        this.options.onRegard?.('ended', regard.regard);
        // The shot it returns to lasts a while before the director cuts again.
        const director = this.options.director;
        if (director !== false)
          run.until = Math.max(run.until, now + (director?.minShot ?? MIN_SHOT) * 1000);
      }
    }
    if (pose === undefined) return undefined;
    pose = { ...pose, position: this.clear(pose.position, scene) };
    this.subjectDistance = span3(pose.position, subject.center);
    return pose;
  }

  /** The director: the first shot, a cut asked for, or a shot that has run its length. */
  private direct(now: number, subject: StageShotSubject): void {
    const director = this.options.director;
    const length = (): number => {
      if (director === false) return Number.POSITIVE_INFINITY;
      const min = director?.minShot ?? MIN_SHOT;
      const max = Math.max(min, director?.maxShot ?? MAX_SHOT);
      return (min + (max - min) * this.random()) * 1000;
    };
    const start = (shot: EarthFilmShot & { name: string }): void => {
      this.run = {
        shot,
        camera:
          shot.kind === 'orbit'
            ? new OrbitCamera(shot)
            : new StageShotCamera(
                earthFilmSequenceShot(shot, this.options.subject ?? 'viewer', subject),
              ),
        until: now + length(),
      };
      this.cuts++;
      this.log.push({ kind: 'shot', at: this.stamp(now), shot: { ...shot } });
      this.options.onShot?.(shot.name);
    };
    if (this.run === undefined) {
      // Without a director, the first shot listed holds until a cut.
      start(director === false ? (this.pool[0] as EarthFilmShot & { name: string }) : this.pick());
      return;
    }
    if (this.pendingCut !== undefined) {
      const asked = this.pendingCut;
      this.pendingCut = undefined;
      start(asked ?? this.pick());
      return;
    }
    // The director holds while a regard is on screen.
    if (this.regardRun === undefined && now >= this.run.until) start(this.pick());
  }

  /** The director's next shot: any but the one on screen. */
  private pick(): EarthFilmShot & { name: string } {
    const current = this.run?.shot.name;
    const choices = this.pool.filter((shot) => shot.name !== current);
    const from = choices.length > 0 ? choices : this.pool;
    return from[Math.floor(this.random() * from.length) % from.length] as EarthFilmShot & {
      name: string;
    };
  }

  private shotPose(
    run: ShotRun,
    dt: number,
    scene: StageShotScene,
    subject: StageShotSubject,
  ): StageCameraPose | undefined {
    const pose =
      run.camera instanceof OrbitCamera
        ? run.camera.pose(dt, subject)
        : run.camera.pose(0, dt, scene);
    if (pose === undefined) return undefined;
    return run.shot.fov !== undefined ? { ...pose, fov: run.shot.fov } : pose;
  }

  /** The regard's camera (regard-camera.ts), framed for the frame's shape. */
  private regardPose(
    run: RegardRun,
    dt: number,
    scene: StageShotScene,
    subject: StageShotSubject,
  ): StageCameraPose {
    const place = resolveStagePlace(run.regard.place, scene, subject.position[1]).position;
    const pose = run.camera.pose(subject, place, dt, scene.aspect);
    const range = Math.hypot(subject.center[0] - place[0], subject.center[2] - place[2]);
    if (run.direction === 1 && !run.closing)
      this.watch(run, dt, scene, subject, place, pose.position, range);
    return pose;
  }

  /** End a regard by itself when the place is behind the subject, out of reach or hidden. */
  private watch(
    run: RegardRun,
    dt: number,
    scene: StageShotScene,
    subject: StageShotSubject,
    place: Vec3,
    camera: Vec3,
    range: number,
  ): void {
    const regard = run.regard;
    const off = Math.abs(
      turn(
        subject.heading,
        Math.atan2(place[0] - subject.center[0], -(place[2] - subject.center[2])),
      ),
    );
    const close = (state: 'passed' | 'hidden'): void => {
      run.closing = true;
      run.direction = -1;
      run.state = state;
      this.log.push({ kind: 'regard-out', at: this.stamp(), state, cut: false });
      this.cutAfterRegard();
      this.options.onRegard?.(state, regard);
    };
    if (off > BEHIND * RAD || range > (regard.reach ?? DEFAULT_REACH)) {
      close('passed');
      return;
    }
    run.hidden = groundBetween(camera, place, scene) ? run.hidden + dt : 0;
    if (run.hidden > HIDDEN_FOR) close('hidden');
  }

  /** Keep a camera over the ground. */
  private clear(position: Vec3, scene: StageShotScene): Vec3 {
    const ground = scene.groundHeight(position[0], position[2]);
    if (ground === undefined || position[1] >= ground + CLEARANCE) return position;
    return [position[0], ground + CLEARANCE, position[2]];
  }
}

/** Whether the drawn ground rises between a camera and a place (sampled along the line). */
function groundBetween(from: Vec3, to: Vec3, scene: StageShotScene): boolean {
  const SAMPLES = 12;
  for (let i = 1; i < SAMPLES; i++) {
    const f = i / SAMPLES;
    const x = lerp(from[0], to[0], f);
    const z = lerp(from[2], to[2], f);
    const ground = scene.groundHeight(x, z);
    if (ground !== undefined && ground > lerp(from[1], to[1], f) + 3) return true;
  }
  return false;
}

/** A filming shot as the staging shot camera takes it, sized for the subject. */
export function earthFilmSequenceShot(
  shot: Exclude<EarthFilmShot, { kind: 'orbit' }>,
  on: string,
  subject: StageShotSubject,
): EarthSequenceShot {
  if (shot.kind === 'flyby') return { at: 0, kind: 'flyby', on };
  const distance = shot.distance ?? earthFilmDistance(subject);
  return {
    at: 0,
    kind: 'follow',
    on,
    distance,
    height: shot.height ?? distance * (shot.rise ?? 0.2),
    ...(shot.angle !== undefined ? { angle: shot.angle } : {}),
  };
}

/**
 * Replay cameras: how a clip is watched, as data. A camera is a shot list over clip time
 * (`EarthReplayPlan`): who or where each shot watches from, from when. A **profile** is a shot
 * list made for the whole clip by a fixed rule, so a host offers a handful of named views and a
 * studio writes its own lists from the same shots.
 *
 * Profiles:
 * - `recorded`: the camera the player saw.
 * - `cockpit`: the seat: a pilot's or driver's eye, a rider's on a cycle, the eyes on foot.
 * - `chase`: behind, riding with it, as the live chase view; `front`: the same from ahead.
 * - `flyby`: beside the way ahead, watching it come and go (the live fly-by), compiled into
 *   standing (`spectator`) shots so it is a function of clip time.
 * - `orbit`: circling it, a turn every half minute.
 * - `cinematic`: a director's cut (`directEarthReplay`): shots chosen from what happens.
 *
 * Shots: `recorded`, `seat`, `chase` (with an `angle` around the subject) and `orbit` are the
 * replay's own; the staging shots (`follow`, `spectator`, `flyby`, `fixed`, `track`, see
 * stage-sequence.ts) film a clip too. Every shot may carry a `zoom`. Shots are `on` the player
 * (`EARTH_CLIP_PLAYER`) unless they name another recorded entity.
 *
 * **Adjust** (`EarthReplayAdjust`) is the viewer's own hand on the camera, kept with the spec so
 * an export films what was previewed: from a seat it turns the look; around a subject (chase,
 * front, follow, orbit) it moves the camera round, up and nearer; anything else takes the zoom.
 *
 * Determinism: `EarthReplayCamera.pose(t)` is the same for a time whether it was played up to,
 * stepped to frame by frame, or sought: a shot camera that eases (follow, spectator) is rebuilt
 * after any jump and warmed from a second and a half earlier at the clip's sample rate, so a
 * preview after a scrub and an export agree. Fly-by anchors are chosen once, at planning, from
 * the clip alone.
 *
 * Related: replay-subject.ts (what is watched), replay-director.ts (the cinematic cut),
 * stage-shots.ts (the staging shot cameras), clip-playback.ts (the playback that uses this).
 */

import { aircraftCameraPose } from '@bendyline/molen-client/aircraft';
import {
  AIRCRAFT_FLYBY,
  FlybyCamera,
  type FlybyTuning,
  VEHICLE_FLYBY,
  WALKER_FLYBY,
  zoomedFov,
} from '@bendyline/molen-client/navigation';
import { vehicleCameraPose } from '@bendyline/molen-client/vehicles';
import type { AircraftSpec, VehicleSpec } from '@bendyline/molen-schema';
import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { EarthClip, EarthClipCamera } from './clip';
import { type RegardShot, RegardShotCamera, shortSideFov } from './regard-camera';
import {
  EARTH_CLIP_PLAYER,
  type EarthClipSubjectKind,
  earthClipSubject,
  earthClipSubjectBody,
  rotateZ,
} from './replay-subject';
import type { EarthSequencePlace, EarthSequenceShot } from './stage-sequence';
import { type StageCameraPose, StageShotCamera, type StageShotScene } from './stage-shots';

/** A named way of watching a replay (see the module comment). */
export type EarthReplayProfile =
  | 'recorded'
  | 'cockpit'
  | 'chase'
  | 'front'
  | 'flyby'
  | 'orbit'
  | 'cinematic';

/** The replay profiles, in the order a host offers them. */
export const EARTH_REPLAY_PROFILES: readonly EarthReplayProfile[] = [
  'recorded',
  'cockpit',
  'chase',
  'front',
  'flyby',
  'orbit',
  'cinematic',
];

/** The viewer's hand on a replay camera (see the module comment). */
export interface EarthReplayAdjust {
  /** Degrees: round the subject clockwise seen from above, or from a seat a look to the right. */
  yaw?: number;
  /** Degrees: the camera higher over the subject, or from a seat a look up. */
  pitch?: number;
  /** Lens magnification over the shot's own: 2 is twice as close (0.5 to 8). */
  zoom?: number;
  /** Distance from the subject over the shot's own, for cameras round a subject (0.4 to 4). */
  distance?: number;
}

interface ReplayShotTiming {
  /** Clip second the shot starts; each shot cuts to the next. */
  at: number;
  /** Second it ends, when earlier than the next shot (the recorded camera shows until then). */
  until?: number;
  /** Lens magnification over the shot's own default (2 is twice as close). */
  zoom?: number;
  /**
   * The shot's own vertical field of view in a wide frame, degrees (default the view's 60, a
   * seat's 80); `zoom` narrows it further. Filmed takes keep their shots' lenses this way.
   */
  fov?: number;
}

/** The camera the player saw. */
export interface EarthReplayRecordedShot extends ReplayShotTiming {
  kind: 'recorded';
}

/** From the seat: a pilot's, driver's or rider's eye, or the eyes on foot. */
export interface EarthReplaySeatShot extends ReplayShotTiming {
  kind: 'seat';
  /** Whose seat (default the player). */
  on?: string;
}

/** Riding with the subject, as the live chase view; `angle` swings it round (180 is ahead). */
export interface EarthReplayChaseShot extends ReplayShotTiming {
  kind: 'chase';
  on?: string;
  /** Degrees round the subject from behind, clockwise seen from above (default 0). */
  angle?: number;
}

/** Circling the subject. */
export interface EarthReplayOrbitShot extends ReplayShotTiming {
  kind: 'orbit';
  on?: string;
  /** Compass degrees of the camera from the subject at `at` (default behind it). */
  bearing?: number;
  /** Degrees a second clockwise (default 12: a turn every half minute). */
  rate?: number;
  /** Meters from the subject (default by its size). */
  distance?: number;
  /** Degrees above the subject (default 20). */
  elevation?: number;
}

/**
 * Keeping the subject in frame while looking at a place past it (regard-camera.ts), easing in
 * from a staging shot and out to another as the live film does: a filmed take's regards, filmed
 * again for any frame's shape.
 */
export interface EarthReplayRegardShot extends ReplayShotTiming {
  kind: 'regard';
  on?: string;
  place: EarthSequencePlace;
  /** Meters the camera stands back from the subject (default by its size). */
  distance?: number;
  side?: 'left' | 'right';
  /** The staging shot it eases in from, over `easeIn` seconds (absent: it cuts in). */
  from?: EarthSequenceShot & { fov?: number };
  easeIn?: number;
  /** Clip second it eases out to `to`, over `easeOut` seconds. */
  outAt?: number;
  to?: EarthSequenceShot & { fov?: number };
  easeOut?: number;
}

/** A shot of a replay: the replay's own, or any staging shot. */
export type EarthReplayShot =
  | EarthReplayRecordedShot
  | EarthReplaySeatShot
  | EarthReplayChaseShot
  | EarthReplayOrbitShot
  | EarthReplayRegardShot
  | (EarthSequenceShot & { zoom?: number; fov?: number });

/** `directEarthReplay` options (see replay-director.ts). */
export interface EarthCinematicOptions {
  /** Picks among equally good shots; the same seed always cuts the same film (default 1). */
  seed?: number | string;
  /** Shortest and longest shot, seconds (default 3 and 9). */
  minShot?: number;
  maxShot?: number;
  /** No cut within this many seconds of another, nor of a range's ends (default 2). */
  cutGap?: number;
  /** Profiles the director may cut to (default all but `recorded`). */
  allow?: readonly Exclude<EarthReplayProfile, 'cinematic'>[];
}

/** A replay camera, as a host keeps it (a profile or a shot list, and the viewer's adjust). */
export interface EarthReplayCameraSpec {
  /** A named profile (default `recorded`); ignored when `shots` is given. */
  profile?: EarthReplayProfile;
  /** A shot list of the host's own, in time order. */
  shots?: readonly EarthReplayShot[];
  adjust?: EarthReplayAdjust;
  /** The director's options, for the `cinematic` profile. */
  cinematic?: EarthCinematicOptions;
  /**
   * How shots' lenses meet the frame: `vertical` (default) keeps their vertical field of view;
   * `short` keeps it across the frame's shorter side, so a tall video shows the subject the size a
   * wide one does. Regards always fit both subject and place to the frame.
   */
  lens?: 'vertical' | 'short';
}

/** A clip time span, seconds. */
export interface EarthClipRange {
  from: number;
  to: number;
}

/** A camera made for a clip: its shots and where it cuts. */
export interface EarthReplayPlan {
  readonly shots: readonly EarthReplayShot[];
  /** Clip times the picture cuts (a shot starts, the subject changes, the recorded view cut). */
  readonly cuts: readonly number[];
}

/** A camera this frame, as a view takes it. */
export interface EarthReplayPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  direction: [number, number, number];
  rotation?: [number, number, number, number];
  /** Vertical field of view, degrees. */
  fov: number;
  /** The lens was fitted to the frame (a regard's): no further lens fit. */
  fitted?: boolean;
}

/** What a replay camera reads from the view: the frame's projection, the ground and its shape. */
export type EarthReplayScene = Pick<StageShotScene, 'toWorld' | 'groundHeight' | 'aspect'>;

/** The lens every view draws with at 1× (the Earth view's). */
export const EARTH_REPLAY_FOV = 60;
const RAD = Math.PI / 180;
/** Seconds of the clip an eased camera is warmed over after a jump. */
const WARM_SECONDS = 1.5;
/** A step forward longer than this is a jump (the camera is rebuilt and warmed). */
const JUMP_SECONDS = 0.25;
/** Least height of a camera over the ground. */
const CLEARANCE = 1.2;
/** Seconds between the samples a fly-by is planned at. */
const FLYBY_STEP = 0.1;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 8;

type Vec3 = [number, number, number];

/** A spec from a profile name or a spec, normalized. */
export function earthReplaySpec(
  camera: EarthReplayProfile | EarthReplayCameraSpec | undefined,
): EarthReplayCameraSpec {
  if (camera === undefined) return { profile: 'recorded' };
  if (typeof camera === 'string') return { profile: camera };
  return { ...camera, ...(camera.adjust !== undefined ? { adjust: { ...camera.adjust } } : {}) };
}

/** Whether a clip has someone to watch (a player on foot or aboard) anywhere in it. */
export function earthClipHasSubject(clip: EarthClip): boolean {
  const step = 1 / Math.max(1, clip.sampleRate ?? 30);
  for (let t = 0; t <= clip.duration + 1e-9; t += Math.max(step, clip.duration / 240)) {
    if (earthClipSubject(clip, Math.min(t, clip.duration)) !== undefined) return true;
  }
  return false;
}

/** The profiles a clip can be watched in: all of them with a subject, else only `recorded`. */
export function earthClipProfiles(clip: EarthClip): readonly EarthReplayProfile[] {
  return earthClipHasSubject(clip) ? EARTH_REPLAY_PROFILES : ['recorded'];
}

/**
 * The shots and cuts of `camera` over `clip`. `range` lets the cinematic director keep its cuts
 * clear of the range's ends (the rest of the film is the same whatever the range).
 */
export function planEarthReplay(
  clip: EarthClip,
  camera: EarthReplayProfile | EarthReplayCameraSpec,
  range?: EarthClipRange,
  director?: (
    clip: EarthClip,
    options: EarthCinematicOptions | undefined,
    range: EarthClipRange | undefined,
  ) => readonly EarthReplayShot[],
): EarthReplayPlan {
  const spec = earthReplaySpec(camera);
  const shots = compileFlyby(
    clip,
    spec.shots !== undefined && spec.shots.length > 0
      ? [...spec.shots].sort((a, b) => a.at - b.at)
      : profileShots(clip, spec, range, director),
  );
  return { shots, cuts: planCuts(clip, shots) };
}

function profileShots(
  clip: EarthClip,
  spec: EarthReplayCameraSpec,
  range: EarthClipRange | undefined,
  director:
    | ((
        clip: EarthClip,
        options: EarthCinematicOptions | undefined,
        range: EarthClipRange | undefined,
      ) => readonly EarthReplayShot[])
    | undefined,
): EarthReplayShot[] {
  switch (spec.profile ?? 'recorded') {
    case 'recorded':
      return [{ kind: 'recorded', at: 0 }];
    case 'cockpit':
      return [{ kind: 'seat', at: 0 }];
    case 'chase':
      return [{ kind: 'chase', at: 0 }];
    case 'front':
      return [{ kind: 'chase', at: 0, angle: 180 }];
    case 'flyby':
      return [{ kind: 'flyby', on: EARTH_CLIP_PLAYER, at: 0 }];
    case 'orbit': {
      const first = earthClipSubject(clip, 0);
      const behind = first !== undefined ? (first.heading / RAD + 180) % 360 : 180;
      return [{ kind: 'orbit', at: 0, bearing: behind }];
    }
    case 'cinematic':
      return director !== undefined
        ? [...director(clip, spec.cinematic, range)]
        : [{ kind: 'chase', at: 0 }];
  }
}

function flybyTuning(kind: EarthClipSubjectKind): FlybyTuning {
  return kind === 'aircraft' ? AIRCRAFT_FLYBY : kind === 'walker' ? WALKER_FLYBY : VEHICLE_FLYBY;
}

/**
 * Each staging `flyby` shot as standing shots: the live fly-by camera run over the clip from the
 * shot's start, with no ground (the camera is kept over it when drawn), each place it chose a
 * `spectator` shot at a long lens. Pure: the same clip always gives the same places.
 */
function compileFlyby(clip: EarthClip, shots: readonly EarthReplayShot[]): EarthReplayShot[] {
  const out: EarthReplayShot[] = [];
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i] as EarthReplayShot;
    if (shot.kind !== 'flyby') {
      out.push(shot);
      continue;
    }
    const next = shots[i + 1];
    const end = Math.min(shot.until ?? Number.POSITIVE_INFINITY, next?.at ?? clip.duration);
    out.push(...flybyStands(clip, shot.on, shot.at, Math.min(end, clip.duration), shot.zoom ?? 2));
    // The shot's end, when it has one, gives way to the recorded camera as before.
    if (shot.until !== undefined && (next === undefined || next.at > shot.until))
      out.push({ kind: 'recorded', at: shot.until });
  }
  return out;
}

function flybyStands(
  clip: EarthClip,
  on: string,
  from: number,
  to: number,
  zoom: number,
): EarthReplayShot[] {
  const stands: EarthReplayShot[] = [];
  let camera: FlybyCamera | undefined;
  let cameraFor = '';
  let last: Vec3 | undefined;
  const steps = Math.max(1, Math.ceil((to - from) / FLYBY_STEP));
  for (let k = 0; k <= steps; k++) {
    const t = Math.min(to, from + k * FLYBY_STEP);
    const body = earthClipSubjectBody(clip, t, on);
    const subject = earthClipSubject(clip, t, on);
    if (body === undefined || subject === undefined) {
      if (last !== undefined || stands.length === 0) {
        stands.push({ kind: 'recorded', at: t });
        last = undefined;
      }
      camera = undefined;
      continue;
    }
    // Another subject (into a car, out of it) starts the fly-by afresh.
    if (camera === undefined || cameraFor !== `${body.id}|${body.kind}`) {
      camera = new FlybyCamera(flybyTuning(body.kind));
      cameraFor = `${body.id}|${body.kind}`;
      last = undefined;
    }
    const view = camera.pose(
      { pos: subject.position, rot: subject.rotation },
      subject.velocity,
      subject.size,
      () => undefined,
    );
    const at: Vec3 = [view.position[0], view.position[1], view.position[2]];
    if (last === undefined || Math.hypot(at[0] - last[0], at[1] - last[1], at[2] - last[2]) > 0.5) {
      const [longitude, latitude] = worldToWgs84(clip.frame.metersPerUnit, at[0], at[2]);
      stands.push({
        kind: 'spectator',
        on,
        at: k === 0 ? from : t,
        from: { latitude, longitude, altitude: at[1], datum: 'sea' },
        zoom,
      });
      last = at;
    }
  }
  return stands;
}

/** Where a plan cuts: shot starts, recorded cuts inside recorded shots, subject changes. */
function planCuts(clip: EarthClip, shots: readonly EarthReplayShot[]): number[] {
  const cuts = new Set<number>();
  const round = (t: number): number => Math.round(t * 1e6) / 1e6;
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i] as EarthReplayShot;
    const end = Math.min(shot.until ?? clip.duration, shots[i + 1]?.at ?? clip.duration);
    if (shot.at > 0 && shot.at < clip.duration) cuts.add(round(shot.at));
    if (shot.until !== undefined && shot.until < end) cuts.add(round(shot.until));
    if (shot.kind === 'recorded') {
      for (const cut of clip.cuts) if (cut > shot.at && cut < end) cuts.add(round(cut));
      continue;
    }
    const on = 'on' in shot && typeof shot.on === 'string' ? shot.on : EARTH_CLIP_PLAYER;
    if (shot.kind === 'fixed' || shot.kind === 'track') continue;
    // Getting in or out changes what is watched: the camera jumps.
    const step = 1 / Math.max(1, clip.sampleRate ?? 30);
    let was = earthClipSubjectBody(clip, shot.at, on)?.id;
    for (let t = shot.at + step; t < end; t += step) {
      const now = earthClipSubjectBody(clip, t, on)?.id;
      if (now !== was) cuts.add(round(t));
      was = now;
    }
  }
  return [...cuts].sort((a, b) => a - b);
}

/** The shot in force at `t`, or undefined where none is (the recorded camera shows). */
export function earthReplayShotAt(
  shots: readonly EarthReplayShot[],
  t: number,
): { shot: EarthReplayShot; index: number } | undefined {
  let index = -1;
  for (let i = 0; i < shots.length; i++) {
    if ((shots[i] as EarthReplayShot).at <= t + 1e-9) index = i;
    else break;
  }
  if (index < 0) return undefined;
  const shot = shots[index] as EarthReplayShot;
  if (shot.until !== undefined && t >= shot.until) return undefined;
  return { shot, index };
}

/**
 * A replay camera over one clip: its plan, and the eased state of the shot in force. `pose(t)`
 * any number of times, in any order (see Determinism in the module comment).
 */
export class EarthReplayCamera {
  readonly plan: EarthReplayPlan;
  private shotIndex = -2;
  private shotCamera: ShotCamera | undefined;
  private lastTime: number | undefined;
  private readonly step: number;

  constructor(
    readonly clip: EarthClip,
    readonly spec: EarthReplayCameraSpec,
    plan: EarthReplayPlan,
  ) {
    this.plan = plan;
    this.step = 1 / Math.max(1, clip.sampleRate ?? 30);
  }

  /** Forget the eased state: the next pose starts as from a cut. */
  reset(): void {
    this.shotIndex = -2;
    this.shotCamera = undefined;
    this.lastTime = undefined;
  }

  /** The camera at clip time `t`, or undefined where the clip has none (no recorded camera). */
  pose(
    t: number,
    scene: EarthReplayScene,
    adjust?: EarthReplayAdjust,
  ): EarthReplayPose | undefined {
    const time = Math.max(0, Math.min(this.clip.duration, t));
    const found = earthReplayShotAt(this.plan.shots, time);
    const pose =
      found === undefined ? undefined : this.shotPose(found.shot, found.index, time, scene, adjust);
    if (pose !== undefined) return this.fitted(pose, scene);
    // No shot, or its subject is not in the clip then: the camera the player saw.
    const recorded = this.clip.camera(time);
    return recorded === undefined
      ? undefined
      : this.fitted(recordedPose(recorded, adjust?.zoom ?? 1), scene);
  }

  /** The lens fitted to the frame's shorter side, when the spec asks (`lens: 'short'`). */
  private fitted(pose: EarthReplayPose, scene: EarthReplayScene): EarthReplayPose {
    if (this.spec.lens !== 'short' || pose.fitted === true) return pose;
    return { ...pose, fov: shortSideFov(pose.fov, scene.aspect ?? 16 / 9) };
  }

  private shotPose(
    shot: EarthReplayShot,
    index: number,
    t: number,
    scene: EarthReplayScene,
    adjust: EarthReplayAdjust | undefined,
  ): EarthReplayPose | undefined {
    const zoom = clampZoom((shot.zoom ?? 1) * (adjust?.zoom ?? 1));
    switch (shot.kind) {
      case 'recorded': {
        const recorded = this.clip.camera(t);
        return recorded === undefined ? undefined : recordedPose(recorded, zoom);
      }
      case 'seat':
        return seatPose(this.clip, t, shot.on ?? EARTH_CLIP_PLAYER, adjust, zoom);
      case 'chase':
        return chasePose(this.clip, t, shot, scene, adjust, zoom);
      case 'orbit':
        return orbitPose(this.clip, t, shot, scene, adjust, zoom);
      default:
        return this.stagedPose(shot, index, t, scene, adjust, zoom);
    }
  }

  /** A staging shot through its own camera, warmed after a jump so it eases as if played. */
  private stagedPose(
    shot: (EarthSequenceShot & { fov?: number }) | EarthReplayRegardShot,
    index: number,
    t: number,
    scene: EarthReplayScene,
    adjust: EarthReplayAdjust | undefined,
    zoom: number,
  ): EarthReplayPose | undefined {
    const clip = this.clip;
    const sceneAt = (time: number): StageShotScene => ({
      toWorld: scene.toWorld,
      groundHeight: scene.groundHeight,
      subject: (id) => earthClipSubject(clip, time, id),
      ...(scene.aspect !== undefined ? { aspect: scene.aspect } : {}),
      ...(this.spec.lens !== undefined ? { lens: this.spec.lens } : {}),
    });
    // The camera eases on its own grid, a sample apart from the shot's start: played at any frame
    // rate, stepped by an export or warmed after a seek, it passes the same instants.
    const step = this.step;
    const grid = (time: number): number =>
      shot.at + Math.max(0, Math.floor((time - shot.at) / step + 1e-6)) * step;
    const target = grid(t);
    const jumped =
      this.shotCamera === undefined ||
      index !== this.shotIndex ||
      this.lastTime === undefined ||
      target < this.lastTime - 1e-9 ||
      target - this.lastTime > JUMP_SECONDS;
    const camera = jumped ? shotCamera(shot) : (this.shotCamera as ShotCamera);
    let at = jumped ? grid(Math.max(shot.at, target - WARM_SECONDS)) : (this.lastTime as number);
    // At the same instant again, the camera holds (no time has passed for its ease).
    let pose = jumped || target - at < 1e-9 ? camera.pose(at, 0, sceneAt(at)) : undefined;
    while (at < target - 1e-9) {
      const next = at + step;
      pose = camera.pose(next, step, sceneAt(next));
      at = next;
    }
    this.shotCamera = camera;
    this.shotIndex = index;
    this.lastTime = target;
    if (pose === undefined) return undefined;
    // A follow camera is a camera round its subject: the viewer may move it.
    const around = shot.kind === 'follow';
    const position = keepOverGround(
      around ? orbitAdjust(pose.position, pose.lookAt, adjust) : pose.position,
      scene,
    );
    const fov = zoomedFov(pose.fov ?? shot.fov ?? EARTH_REPLAY_FOV, zoom);
    return {
      ...lookPose(position, pose.lookAt, fov),
      ...(pose.fitted === true ? { fitted: true } : {}),
    };
  }
}

/** A staging or regard shot's camera, stepped in clip time. */
interface ShotCamera {
  pose(t: number, dt: number, scene: StageShotScene): StageCameraPose | undefined;
}

function shotCamera(
  shot: (EarthSequenceShot & { fov?: number }) | EarthReplayRegardShot,
): ShotCamera {
  if (shot.kind !== 'regard') return new StageShotCamera(shot);
  const regard: RegardShot = {
    at: shot.at,
    on: shot.on ?? EARTH_CLIP_PLAYER,
    place: shot.place,
    ...(shot.distance !== undefined ? { distance: shot.distance } : {}),
    ...(shot.fov !== undefined ? { fov: shot.fov } : {}),
    ...(shot.side !== undefined ? { side: shot.side } : {}),
    ...(shot.from !== undefined ? { from: shot.from } : {}),
    ...(shot.easeIn !== undefined ? { easeIn: shot.easeIn } : {}),
    ...(shot.outAt !== undefined ? { outAt: shot.outAt } : {}),
    ...(shot.to !== undefined ? { to: shot.to } : {}),
    ...(shot.easeOut !== undefined ? { easeOut: shot.easeOut } : {}),
  };
  return new RegardShotCamera(regard);
}

function clampZoom(zoom: number): number {
  return Number.isFinite(zoom) ? Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom)) : 1;
}

/** The recorded camera, its own lens narrowed by `zoom`. */
function recordedPose(camera: EarthClipCamera, zoom: number): EarthReplayPose {
  const fov = zoomedFov(camera.fov ?? EARTH_REPLAY_FOV, zoom);
  const position: Vec3 = [...camera.position];
  if (camera.rotation !== undefined) {
    // Cameras look down their local -Z.
    const back = rotateZ(camera.rotation);
    const direction: Vec3 = [-back[0], -back[1], -back[2]];
    return {
      position,
      lookAt: [position[0] + direction[0], position[1] + direction[1], position[2] + direction[2]],
      direction,
      rotation: [...camera.rotation],
      fov,
    };
  }
  return lookPose(position, camera.lookAt ?? [position[0], position[1], position[2] - 1], fov);
}

/** The seat: an aircraft's pilot eye, a vehicle's driver eye, the eyes on foot. */
function seatPose(
  clip: EarthClip,
  t: number,
  on: string,
  adjust: EarthReplayAdjust | undefined,
  zoom: number,
): EarthReplayPose | undefined {
  const body = earthClipSubjectBody(clip, t, on);
  if (body === undefined) return undefined;
  const lookYaw = (adjust?.yaw ?? 0) * RAD;
  const lookPitch = Math.max(-80, Math.min(80, adjust?.pitch ?? 0)) * RAD;
  if (body.kind === 'aircraft') {
    const spec = body.spec as AircraftSpec | undefined;
    if (spec?.pilotEye === undefined) return undefined;
    const view = aircraftCameraPose(body.transform, spec, { view: 'cockpit', lookYaw, lookPitch });
    return {
      ...lookPose(view.position, view.lookAt, zoomedFov(EARTH_REPLAY_FOV, 0.75 * zoom)),
      rotation: view.rotation,
    };
  }
  if (body.kind !== 'walker') {
    const spec = body.spec as Pick<VehicleSpec, 'driverEye' | 'length'> | undefined;
    if (spec?.driverEye === undefined) return undefined;
    const view = vehicleCameraPose(body.transform, spec, { view: 'cockpit', lookYaw, lookPitch });
    return lookPose(view.position, view.lookAt, zoomedFov(EARTH_REPLAY_FOV, 0.75 * zoom));
  }
  // On foot: the eyes, a little under the top of the head, facing the way the body faces.
  const subject = earthClipSubject(clip, t, on);
  if (subject === undefined) return undefined;
  const heading = subject.heading + lookYaw;
  const eye: Vec3 = [
    subject.position[0],
    subject.position[1] + subject.size.height * 0.92,
    subject.position[2],
  ];
  const look: Vec3 = [
    eye[0] + Math.sin(heading) * Math.cos(lookPitch),
    eye[1] + Math.sin(lookPitch),
    eye[2] - Math.cos(heading) * Math.cos(lookPitch),
  ];
  return lookPose(eye, look, zoomedFov(EARTH_REPLAY_FOV, zoom));
}

/** Riding with the subject as the live chase view does, swung round by `angle`. */
function chasePose(
  clip: EarthClip,
  t: number,
  shot: EarthReplayChaseShot,
  scene: EarthReplayScene,
  adjust: EarthReplayAdjust | undefined,
  zoom: number,
): EarthReplayPose | undefined {
  const on = shot.on ?? EARTH_CLIP_PLAYER;
  const body = earthClipSubjectBody(clip, t, on);
  if (body === undefined) return undefined;
  const angle = (shot.angle ?? 0) * RAD;
  const fov = zoomedFov(shot.fov ?? EARTH_REPLAY_FOV, zoom);
  let base: { position: Vec3; lookAt: Vec3; rotation?: [number, number, number, number] };
  if (body.kind === 'aircraft') {
    const spec = body.spec as AircraftSpec | undefined;
    if (spec?.centerOfMass === undefined || spec.pilotEye === undefined) return undefined;
    const view = aircraftCameraPose(body.transform, spec, { view: 'chase', lookYaw: angle });
    base = { position: view.position, lookAt: view.lookAt, rotation: view.rotation };
  } else if (body.kind !== 'walker') {
    const spec = body.spec as Pick<VehicleSpec, 'driverEye' | 'length'> | undefined;
    if (spec?.driverEye === undefined) return undefined;
    const view = vehicleCameraPose(
      body.transform,
      { driverEye: spec.driverEye, length: spec.length ?? 4.5 },
      { view: 'chase', lookYaw: angle },
    );
    base = { position: view.position, lookAt: view.lookAt };
  } else {
    // On foot: a few steps behind and over the shoulder, as the walk's third-person view.
    const subject = earthClipSubject(clip, t, on);
    if (subject === undefined) return undefined;
    const bearing = subject.heading + Math.PI + angle;
    const target: Vec3 = [subject.center[0], subject.center[1] + 0.5, subject.center[2]];
    base = {
      position: [
        target[0] + Math.sin(bearing) * 4,
        target[1] + 1,
        target[2] - Math.cos(bearing) * 4,
      ],
      lookAt: target,
    };
  }
  const moved = adjusted(adjust);
  const position = keepOverGround(
    moved ? orbitAdjust(base.position, base.lookAt, adjust) : base.position,
    scene,
  );
  // Unmoved and unchanged, an aircraft's chase keeps its own up (through a loop).
  if (!moved && base.rotation !== undefined && position === base.position)
    return { ...lookPose(position, base.lookAt, fov), rotation: base.rotation };
  return lookPose(position, base.lookAt, fov);
}

/** Circling the subject from `bearing` at `rate`. */
function orbitPose(
  clip: EarthClip,
  t: number,
  shot: EarthReplayOrbitShot,
  scene: EarthReplayScene,
  adjust: EarthReplayAdjust | undefined,
  zoom: number,
): EarthReplayPose | undefined {
  const subject = earthClipSubject(clip, t, shot.on ?? EARTH_CLIP_PLAYER);
  if (subject === undefined) return undefined;
  const distance =
    (shot.distance ?? Math.max(subject.aircraft ? 30 : 6, 3 * subject.size.length)) *
    clampDistance(adjust?.distance);
  const bearing =
    ((shot.bearing ?? 180) + (shot.rate ?? 12) * (t - shot.at) + (adjust?.yaw ?? 0)) * RAD;
  const elevation = Math.max(-5, Math.min(85, (shot.elevation ?? 20) + (adjust?.pitch ?? 0))) * RAD;
  const position = keepOverGround(
    [
      subject.center[0] + Math.sin(bearing) * Math.cos(elevation) * distance,
      subject.center[1] + Math.sin(elevation) * distance,
      subject.center[2] - Math.cos(bearing) * Math.cos(elevation) * distance,
    ],
    scene,
  );
  return lookPose(position, [...subject.center], zoomedFov(shot.fov ?? EARTH_REPLAY_FOV, zoom));
}

function adjusted(adjust: EarthReplayAdjust | undefined): boolean {
  return (
    adjust !== undefined &&
    ((adjust.yaw ?? 0) !== 0 || (adjust.pitch ?? 0) !== 0 || (adjust.distance ?? 1) !== 1)
  );
}

function clampDistance(distance: number | undefined): number {
  return distance !== undefined && Number.isFinite(distance)
    ? Math.max(0.4, Math.min(4, distance))
    : 1;
}

/** A camera round `lookAt` moved by the viewer: round it, higher, nearer or farther. */
function orbitAdjust(position: Vec3, lookAt: Vec3, adjust: EarthReplayAdjust | undefined): Vec3 {
  if (!adjusted(adjust)) return position;
  const dx = position[0] - lookAt[0];
  const dy = position[1] - lookAt[1];
  const dz = position[2] - lookAt[2];
  const across = Math.hypot(dx, dz);
  const length = Math.hypot(across, dy) * clampDistance(adjust?.distance);
  const bearing = Math.atan2(dx, -dz) + (adjust?.yaw ?? 0) * RAD;
  const elevation = Math.max(
    -5 * RAD,
    Math.min(85 * RAD, Math.atan2(dy, across) + (adjust?.pitch ?? 0) * RAD),
  );
  return [
    lookAt[0] + Math.sin(bearing) * Math.cos(elevation) * length,
    lookAt[1] + Math.sin(elevation) * length,
    lookAt[2] - Math.cos(bearing) * Math.cos(elevation) * length,
  ];
}

function keepOverGround(position: Vec3, scene: EarthReplayScene): Vec3 {
  const ground = scene.groundHeight(position[0], position[2]);
  if (ground === undefined || position[1] >= ground + CLEARANCE) return position;
  return [position[0], ground + CLEARANCE, position[2]];
}

function lookPose(position: Vec3, lookAt: Vec3, fov: number): EarthReplayPose {
  const dx = lookAt[0] - position[0];
  const dy = lookAt[1] - position[1];
  const dz = lookAt[2] - position[2];
  const span = Math.hypot(dx, dy, dz) || 1;
  return {
    position: [...position],
    lookAt: [...lookAt],
    direction: [dx / span, dy / span, dz / span],
    fov,
  };
}

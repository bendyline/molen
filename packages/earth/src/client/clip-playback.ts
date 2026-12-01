/**
 * Playing a clip back in an Earth view (`mountEarthView({ playback: { clip } })`): the clock that
 * moves through it, and the cameras that watch it. The view poses its own passive world from the
 * clip each frame and draws it with its own visuals (see earth-view.ts); this module decides the
 * time and the camera.
 *
 * Cameras:
 * - `recorded`: the camera the player saw, blended between frames except across a cut.
 * - `chase`: behind the player's vehicle (or the walker), turning with it: the stage's `follow`.
 * - `flyby`: beside the way ahead, watching the subject come and go: the stage's `flyby`.
 * - `orbit`: circling the subject slowly, a full turn a half minute.
 *
 * The subject is what the player was in (the vehicle the `world-player` entity was mounted in),
 * or the walker's own figure. Every camera but `recorded` reads it from the clip, so it works for
 * any clip with a player in it. All of them are functions of clip time and the frames before it:
 * seeking resets the eased ones, so a camera after a seek starts where it would from a cut.
 *
 * Related: clip.ts (the clip), stage-shots.ts (follow and fly-by cameras), earth-view.ts.
 */

import type { AssetProvider } from '@bendyline/molen-client';
import type { AudioTimelineBatch } from '@bendyline/molen-client/audio';
import { Aircraft } from '@bendyline/molen-kernel/aircraft';
import { Mounted } from '@bendyline/molen-kernel/vehicles';
import { componentHandle, Transform, type World } from '@bendyline/molen-kernel/world';
import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { EarthClip, EarthClipCamera } from './clip';
import { StageShotCamera, type StageShotScene, type StageShotSubject } from './stage-shots';

/** How a playback is watched (see the module comment). */
export type EarthPlaybackCamera = 'recorded' | 'chase' | 'flyby' | 'orbit';

/** The playback cameras, in the order a host offers them. */
export const EARTH_PLAYBACK_CAMERAS: readonly EarthPlaybackCamera[] = [
  'recorded',
  'chase',
  'flyby',
  'orbit',
];

/** `mountEarthView`'s `playback` option. */
export interface EarthPlaybackOptions {
  clip: EarthClip;
  /** The camera to start with (default `recorded`). */
  camera?: EarthPlaybackCamera;
  /** Start playing at once (default true). */
  autoplay?: boolean;
  /** Start again from the beginning at the end (default true). */
  loop?: boolean;
}

/** A clip playing in a view: `view.playback`. */
export interface EarthPlayback {
  readonly clip: EarthClip;
  /** Seconds. */
  readonly duration: number;
  /** Seconds into the clip. */
  readonly time: number;
  readonly playing: boolean;
  readonly loop: boolean;
  /** Playback speed: 1 is as recorded. */
  readonly rate: number;
  readonly camera: EarthPlaybackCamera;
  play(): void;
  pause(): void;
  /** Go to `time` seconds (clamped to the clip): a cut, so eased cameras start afresh. */
  seek(time: number): void;
  /**
   * Move to `time` seconds without a cut, as playing does: eased cameras move on from where they
   * were. For stepping a playback frame by frame (an export, a scripted sequence).
   */
  setTime(time: number): void;
  setCamera(camera: EarthPlaybackCamera): void;
  setLoop(loop: boolean): void;
  setRate(rate: number): void;
}

/**
 * Where a playback view of `clip` should first stream its ground: the place of the clip's first
 * camera, as `mountEarthView`'s `camera` takes it (the view's frame comes from the clip).
 */
export function earthClipStart(clip: EarthClip): {
  latitude: number;
  longitude: number;
  range: number;
} {
  const [x, , z] = clip.camera(0)?.position ?? [0, 0, 0];
  const [longitude, latitude] = worldToWgs84(clip.frame.metersPerUnit, x, z);
  return { latitude, longitude, range: 200 };
}

/** How ready what a playback view's camera sees is (see `PlaybackOffline.readiness`). */
export interface PlaybackReadiness {
  /** Nothing below is outstanding. */
  ready: boolean;
  /** Terrain tiles and layers loading, and tiles still morphing to their refined shape. */
  tiles: number;
  layers: number;
  morphing: number;
  /** In-view selected tiles not yet drawn at their selected detail with every layer. */
  incomplete: number;
  /** Work queued for the renderer (uploads, shader and level-of-detail preparation). */
  admission: number;
  /** Landmark models loading or queued. */
  structures: number;
  /** Vehicle and aircraft models loading. */
  models: number;
}

/**
 * A playback view's frame-by-frame drawing, for an exporter (`createClipVideoSource`): bound by
 * the view that plays the clip. @internal
 */
export interface PlaybackOffline {
  /** The view's canvas, drawn at the size `begin` set. */
  readonly canvas: HTMLCanvasElement;
  /** Stop the view's own frame loop and draw at `width` × `height` CSS pixels. */
  begin(size: { width: number; height: number }): void;
  /** Give the view its frame loop and its canvas size back. */
  end(): void;
  /** Pose everything for the playback's current time, `dt` seconds after the previous frame. */
  pose(dt: number): void;
  /** Ask the terrain again for the same camera, and move transitions on (while waiting). */
  refresh(): void;
  readiness(): PlaybackReadiness;
  /** Draw the posed frame. Copy the canvas in the same task: its drawing buffer is not kept. */
  render(): void;
  /** Finish one-time work a first frame starts (building material bakes). */
  settle(): Promise<void>;
  /**
   * Hear the clip frame by frame at `fps` (the clip's world posed, its events heard again, the
   * listener at the camera) and return what the view's sound would have played, with the clips'
   * loader; undefined without content packs' sound banks. Resets the eased cameras.
   */
  recordAudio(
    fps: number,
    signal: AbortSignal,
  ): Promise<{ batches: readonly AudioTimelineBatch[]; provider: AssetProvider } | undefined>;
}

/** A camera pose for the view: where it is, and where it looks or how it is turned. */
export interface PlaybackPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  direction: [number, number, number];
  rotation?: [number, number, number, number];
  /** Vertical field of view, degrees, when the recorded view was zoomed. */
  fov?: number;
}

const PLAYER = 'world-player';
const Vehicle = componentHandle('vehicle');
const Boat = componentHandle('boat');
/** Seconds of the clip a velocity is measured over. */
const VELOCITY_SPAN = 0.1;
/** Radians a second the orbit camera turns. */
const ORBIT_RATE = (2 * Math.PI) / 30;

interface Spec {
  length?: number;
  width?: number;
  span?: number;
  beam?: number;
  height?: number;
}

/** The clock and camera choice of one playback, with the cameras' eased state. */
export class ClipPlayer implements EarthPlayback {
  readonly clip: EarthClip;
  private t = 0;
  private isPlaying: boolean;
  private looping: boolean;
  private speed = 1;
  private kind: EarthPlaybackCamera;
  private shot: StageShotCamera | undefined;
  private shotFor: EarthPlaybackCamera | undefined;
  private lastPoseTime: number | undefined;
  private orbitStart: number | undefined;
  /** Bound by the view that plays this clip, for exporters. @internal */
  offline: PlaybackOffline | undefined;

  constructor(options: EarthPlaybackOptions) {
    this.clip = options.clip;
    this.isPlaying = options.autoplay !== false;
    this.looping = options.loop !== false;
    this.kind = options.camera ?? 'recorded';
  }

  get duration(): number {
    return this.clip.duration;
  }
  get time(): number {
    return this.t;
  }
  get playing(): boolean {
    return this.isPlaying;
  }
  get loop(): boolean {
    return this.looping;
  }
  get rate(): number {
    return this.speed;
  }
  get camera(): EarthPlaybackCamera {
    return this.kind;
  }

  play(): void {
    // Playing from the end starts again.
    if (this.t >= this.clip.duration) this.seek(0);
    this.isPlaying = true;
  }
  pause(): void {
    this.isPlaying = false;
  }
  seek(time: number): void {
    const next = Math.max(0, Math.min(this.clip.duration, Number.isFinite(time) ? time : 0));
    if (next !== this.t) this.resetCameras();
    this.t = next;
  }
  /**
   * Move to `time` without resetting the eased cameras, as playing would: an exporter stepping
   * frame by frame. (`seek` is a cut.)
   */
  setTime(time: number): void {
    this.t = Math.max(0, Math.min(this.clip.duration, Number.isFinite(time) ? time : 0));
  }
  setCamera(camera: EarthPlaybackCamera): void {
    if (camera === this.kind) return;
    this.kind = camera;
    this.resetCameras();
  }
  setLoop(loop: boolean): void {
    this.looping = loop;
  }
  setRate(rate: number): void {
    if (Number.isFinite(rate) && rate > 0) this.speed = Math.min(8, rate);
  }

  /** Move the clock on by `dt` seconds of the host's time, if playing. */
  advance(dt: number): void {
    if (!this.isPlaying || !(dt > 0)) return;
    let t = this.t + dt * this.speed;
    const duration = this.clip.duration;
    if (t >= duration) {
      if (this.looping && duration > 0) {
        t %= duration;
        this.resetCameras();
      } else {
        t = duration;
        this.isPlaying = false;
      }
    }
    this.t = t;
  }

  /**
   * The camera at the current time, for a view whose world the clip was just applied to. Falls
   * back to the recorded camera while the chosen one has no subject.
   */
  pose(world: World, scene: Omit<StageShotScene, 'subject'>): PlaybackPose | undefined {
    const t = this.t;
    const dt = this.lastPoseTime === undefined ? 0 : Math.max(0, t - this.lastPoseTime);
    this.lastPoseTime = t;
    if (this.kind !== 'recorded') {
      const subject = clipSubject(this.clip, t, world);
      if (subject !== undefined) {
        const pose = this.subjectPose(t, dt, subject, scene);
        if (pose !== undefined) return pose;
      }
    }
    const recorded = this.clip.camera(t);
    return recorded === undefined ? undefined : cameraPose(recorded);
  }

  private subjectPose(
    t: number,
    dt: number,
    subject: StageShotSubject,
    scene: Omit<StageShotScene, 'subject'>,
  ): PlaybackPose | undefined {
    if (this.kind === 'orbit') {
      this.orbitStart ??= t;
      const distance = Math.max(15, 3 * subject.size.length);
      const angle = subject.heading + Math.PI + (t - this.orbitStart) * ORBIT_RATE;
      const ground = scene.groundHeight(subject.center[0], subject.center[2]);
      const position: [number, number, number] = [
        subject.center[0] + Math.sin(angle) * distance,
        Math.max(subject.center[1] + distance * 0.35, (ground ?? -Infinity) + 1.5),
        subject.center[2] - Math.cos(angle) * distance,
      ];
      return lookPose(position, [...subject.center]);
    }
    if (this.shot === undefined || this.shotFor !== this.kind) {
      this.shot = new StageShotCamera(
        this.kind === 'chase'
          ? { kind: 'follow', on: PLAYER, at: 0 }
          : { kind: 'flyby', on: PLAYER, at: 0 },
      );
      this.shotFor = this.kind;
    }
    const pose = this.shot.pose(t, dt, {
      ...scene,
      subject: (id) => (id === PLAYER ? subject : undefined),
    });
    return pose === undefined ? undefined : lookPose(pose.position, pose.lookAt);
  }

  private resetCameras(): void {
    this.shot = undefined;
    this.shotFor = undefined;
    this.lastPoseTime = undefined;
    this.orbitStart = undefined;
  }
}

/**
 * What the player was at `t`, as a shot sees it: the vehicle or aircraft they rode, else their
 * figure on foot. Read from `world`, which the clip was applied to at `t`, and from the clip for
 * velocity. Undefined when the clip has neither.
 */
export function clipSubject(
  clip: EarthClip,
  t: number,
  world: World,
): StageShotSubject | undefined {
  const vehicle = world.get(PLAYER, Mounted)?.vehicle;
  const transform = vehicle !== undefined ? world.get(vehicle, Transform) : undefined;
  if (vehicle !== undefined && transform !== undefined) {
    const spec = (
      (world.get(vehicle, Aircraft) ?? world.get(vehicle, Vehicle) ?? world.get(vehicle, Boat)) as
        | { spec?: Spec }
        | undefined
    )?.spec;
    const size = {
      length: spec?.length ?? 4.5,
      span: spec?.span ?? spec?.width ?? spec?.beam ?? 2,
      height: spec?.height ?? 1.5,
    };
    const earlier = clip.get(vehicle, 'transform', Math.max(0, t - VELOCITY_SPAN)) as
      | { pos: readonly number[] }
      | undefined;
    return subjectFrom(
      transform.pos,
      transform.rot,
      earlier?.pos,
      Math.min(t, VELOCITY_SPAN),
      size,
      world.has(vehicle, Aircraft),
    );
  }
  const figure = clip.figures(t).find((view) => view.id === PLAYER);
  if (figure === undefined) return undefined;
  const earlier = clip.figures(Math.max(0, t - VELOCITY_SPAN)).find((view) => view.id === PLAYER);
  return subjectFrom(
    figure.pos,
    figure.rot,
    earlier?.pos,
    Math.min(t, VELOCITY_SPAN),
    { length: 0.6, span: 0.6, height: 1.8 },
    false,
  );
}

function subjectFrom(
  pos: readonly number[],
  rot: readonly number[],
  earlier: readonly number[] | undefined,
  span: number,
  size: StageShotSubject['size'],
  aircraft: boolean,
): StageShotSubject {
  const position: [number, number, number] = [pos[0] ?? 0, pos[1] ?? 0, pos[2] ?? 0];
  const rotation: [number, number, number, number] = [
    rot[0] ?? 0,
    rot[1] ?? 0,
    rot[2] ?? 0,
    rot[3] ?? 1,
  ];
  const forward = rotateZ(rotation);
  const up = rotateY(rotation);
  const half = size.height / 2;
  const velocity: [number, number, number] =
    earlier !== undefined && span > 0
      ? [
          (position[0] - (earlier[0] ?? position[0])) / span,
          (position[1] - (earlier[1] ?? position[1])) / span,
          (position[2] - (earlier[2] ?? position[2])) / span,
        ]
      : [0, 0, 0];
  return {
    position,
    center: [position[0] + up[0] * half, position[1] + up[1] * half, position[2] + up[2] * half],
    // Compass: clockwise from north (-Z) toward east (+X).
    heading: Math.atan2(forward[0], -forward[2]),
    rotation,
    velocity,
    size,
    aircraft,
  };
}

/** Local +Z turned by a unit quaternion. */
function rotateZ(q: readonly [number, number, number, number]): [number, number, number] {
  const [x, y, z, w] = q;
  return [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
}

/** Local +Y turned by a unit quaternion. */
function rotateY(q: readonly [number, number, number, number]): [number, number, number] {
  const [x, y, z, w] = q;
  return [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
}

/** A recorded camera as a view pose (a rotation keeps its own up; a look point takes world up). */
export function cameraPose(camera: EarthClipCamera): PlaybackPose {
  const position: [number, number, number] = [...camera.position];
  const lens = camera.fov !== undefined ? { fov: camera.fov } : {};
  if (camera.rotation !== undefined) {
    // Cameras look down their local -Z.
    const back = rotateZ(camera.rotation);
    const direction: [number, number, number] = [-back[0], -back[1], -back[2]];
    return {
      position,
      lookAt: [position[0] + direction[0], position[1] + direction[1], position[2] + direction[2]],
      direction,
      rotation: [...camera.rotation],
      ...lens,
    };
  }
  return {
    ...lookPose(position, camera.lookAt ?? [position[0], position[1], position[2] - 1]),
    ...lens,
  };
}

function lookPose(
  position: [number, number, number],
  lookAt: [number, number, number],
): PlaybackPose {
  const dx = lookAt[0] - position[0];
  const dy = lookAt[1] - position[1];
  const dz = lookAt[2] - position[2];
  const span = Math.hypot(dx, dy, dz) || 1;
  return { position, lookAt, direction: [dx / span, dy / span, dz / span] };
}

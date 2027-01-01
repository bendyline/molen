/**
 * Playing a clip back in an Earth view (`mountEarthView({ playback: { clip } })`): the clock that
 * moves through it, the span it keeps to, and the camera that watches it. The view poses its own
 * passive world from the clip each frame and draws it with its own visuals (see earth-view.ts);
 * this module decides the time and the camera.
 *
 * The camera is a replay camera (replay-camera.ts): a profile (`recorded`, `cockpit`, `chase`,
 * `front`, `flyby`, `orbit`, `cinematic`) or a host's own shot list, with the viewer's `adjust`
 * (a drag round the subject, a look from the seat, a zoom). With `interactive` the view's own
 * pointer moves it: a drag turns it, the wheel or a pinch zooms. Every camera is a function of
 * clip time, so a frame after a seek is the frame playing would have reached, and an export
 * (`createClipVideoSource`) films what the preview showed.
 *
 * The `range` is the span played and exported: a looping playback starts again at its `from`,
 * and `play` from outside it starts there. Seeking is free of it, so a host can scrub the whole
 * clip while it moves the ends.
 *
 * Posing happens at sample times: the clip's world holds a state every 1/`sampleRate` seconds
 * and is not interpolated, so the camera, the figures and the clocks are taken at the same
 * instant as the entities (a cockpit no longer runs half a sample ahead of its aircraft).
 *
 * The near plane is the live view's (`ClipPlayer.near`): 5 cm while someone is watched, 1 m over
 * the orbit camera's stretches. A playback view never changes mode, and at the orbit's 1 m a seat
 * shot lost everything within a meter of the pilot's eye: the P-51's whole panel, leaving an
 * empty tub.
 *
 * Related: clip.ts (the clip), replay-camera.ts (cameras), replay-subject.ts (what is watched),
 * replay-director.ts (the cinematic cut), earth-view.ts (the view's side), clip-export.ts.
 */

import type { WalkerView } from '@bendyline/molen-ambient/client';
import type { AssetProvider } from '@bendyline/molen-client';
import type { AudioTimelineBatch } from '@bendyline/molen-client/audio';
import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { EarthClip } from './clip';
import {
  EARTH_REPLAY_PROFILES,
  type EarthClipRange,
  type EarthReplayAdjust,
  EarthReplayCamera,
  type EarthReplayCameraSpec,
  type EarthReplayPlan,
  type EarthReplayProfile,
  type EarthReplayScene,
  earthReplayShotAt,
  earthReplaySpec,
  planEarthReplay,
} from './replay-camera';
import { directEarthReplay } from './replay-director';
import { EARTH_CLIP_PLAYER, earthClipSubjectBody } from './replay-subject';

/** How a playback is watched: a replay profile (see replay-camera.ts). */
export type EarthPlaybackCamera = EarthReplayProfile;

/**
 * The near planes a playback draws with, meters: the live view's for walk, drive and fly (a camera
 * at a pilot's or driver's eye, a cockpit's panel under a meter from it), and for orbit.
 */
export const PLAYBACK_NEAR = { watched: 0.05, orbit: 1 } as const;

/** The playback cameras, in the order a host offers them. */
export const EARTH_PLAYBACK_CAMERAS: readonly EarthPlaybackCamera[] = EARTH_REPLAY_PROFILES;

/** `mountEarthView`'s `playback` option. */
export interface EarthPlaybackOptions {
  clip: EarthClip;
  /** The camera to start with: a profile or a spec (default `recorded`). */
  camera?: EarthPlaybackCamera | EarthReplayCameraSpec;
  /** Start playing at once (default true). */
  autoplay?: boolean;
  /** Start again from the range's start at its end (default true). */
  loop?: boolean;
  /** The span to play (default the whole clip). */
  range?: Partial<EarthClipRange>;
  /** The view's pointer moves the camera: a drag turns it, the wheel zooms (default false). */
  interactive?: boolean;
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
  /** The profile in use (`cinematic` for a director's cut; `recorded` for a host's shot list). */
  readonly camera: EarthPlaybackCamera;
  /** The camera in full: profile or shots, and the viewer's adjust. */
  readonly cameraSpec: EarthReplayCameraSpec;
  /** The camera's shots and cuts over this clip. */
  readonly plan: EarthReplayPlan;
  /** The span played and exported. */
  readonly range: EarthClipRange;
  /** Whether the view's pointer moves the camera. */
  readonly interactive: boolean;
  play(): void;
  pause(): void;
  /** Go to `time` seconds (clamped to the clip): a cut, so eased cameras start afresh. */
  seek(time: number): void;
  /**
   * Move to `time` seconds without a cut, as playing does: eased cameras move on from where they
   * were. For stepping a playback frame by frame (an export, a scripted sequence).
   */
  setTime(time: number): void;
  /** A profile (the adjust is cleared) or a spec (its own adjust, if any, is kept). */
  setCamera(camera: EarthPlaybackCamera | EarthReplayCameraSpec): void;
  /** Replace the viewer's adjust (undefined: as the shot frames it). */
  setAdjust(adjust: EarthReplayAdjust | undefined): void;
  /** Add to the adjust: degrees round and up, zoom and distance as factors. */
  adjustBy(delta: EarthReplayAdjust): void;
  /**
   * A viewer's drag, as the view's own pointer moves an interactive camera: `right` and `down`
   * degrees of drag, and a zoom factor. Round a subject the camera goes the way of the drag
   * (down raises it); from a seat the look turns with it, as a mouse look does.
   */
  drag(right: number, down: number, zoom?: number): void;
  setInteractive(interactive: boolean): void;
  /** Set the span; a part left out stays. Undefined plays the whole clip again. */
  setRange(range: Partial<EarthClipRange> | undefined): void;
  setLoop(loop: boolean): void;
  setRate(rate: number): void;
}

/**
 * Where a playback view of `clip` should first stream its ground: the place of the clip's camera
 * at `time` (default its start), as `mountEarthView`'s `camera` takes it (the view's frame comes
 * from the clip).
 */
export function earthClipStart(
  clip: EarthClip,
  time = 0,
): {
  latitude: number;
  longitude: number;
  range: number;
} {
  const [x, , z] = clip.camera(time)?.position ?? [0, 0, 0];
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
  /** Scenes (`view.dioramas`, an override's, a landmark's) loading near the camera. */
  scenes: number;
}

/**
 * A playback view's frame-by-frame drawing, for an exporter (`createClipVideoSource`): bound by
 * the view that plays the clip. @internal
 */
export interface PlaybackOffline {
  /** The view's canvas, drawn at the size `begin` set. */
  readonly canvas: HTMLCanvasElement;
  /**
   * Stop the view's own frame loop and draw at `width` × `height` CSS pixels, at `quality` (the
   * view's own when absent) and with the renderer's work admitted as at an arrival.
   */
  begin(size: { width: number; height: number; quality?: string }): void;
  /** Give the view its frame loop, its canvas size and its quality back. */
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
   * Hear the clip frame by frame at `fps` from `from` to `to` seconds (the clip's world posed, its
   * events heard again, the listener at the camera) and return what the view's sound would have
   * played, with the clips' loader; undefined without content packs' sound banks. The timeline's
   * clock starts at `from`. Resets the eased cameras.
   */
  recordAudio(
    fps: number,
    signal: AbortSignal,
    span?: { from: number; to: number },
  ): Promise<{ batches: readonly AudioTimelineBatch[]; provider: AssetProvider } | undefined>;
}

/** A camera pose for the view: where it is, and where it looks or how it is turned. */
export interface PlaybackPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  direction: [number, number, number];
  rotation?: [number, number, number, number];
  /** Vertical field of view, degrees. */
  fov?: number;
}

/** The clock, span and camera of one playback. */
export class ClipPlayer implements EarthPlayback {
  readonly clip: EarthClip;
  private t = 0;
  private isPlaying: boolean;
  private looping: boolean;
  private speed = 1;
  private spec: EarthReplayCameraSpec;
  private span: EarthClipRange;
  private isInteractive: boolean;
  private replay: EarthReplayCamera | undefined;
  /** Bound by the view that plays this clip, for exporters. @internal */
  offline: PlaybackOffline | undefined;

  constructor(options: EarthPlaybackOptions) {
    this.clip = options.clip;
    this.isPlaying = options.autoplay !== false;
    this.looping = options.loop !== false;
    this.spec = earthReplaySpec(options.camera);
    this.isInteractive = options.interactive === true;
    this.span = { from: 0, to: this.clip.duration };
    if (options.range !== undefined) this.setRange(options.range);
    this.t = this.span.from;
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
    return this.spec.shots !== undefined && this.spec.shots.length > 0
      ? 'recorded'
      : (this.spec.profile ?? 'recorded');
  }
  get cameraSpec(): EarthReplayCameraSpec {
    return earthReplaySpec(this.spec);
  }
  get plan(): EarthReplayPlan {
    return this.camera_().plan;
  }
  get range(): EarthClipRange {
    return { ...this.span };
  }
  get interactive(): boolean {
    return this.isInteractive;
  }

  /** The time things are posed at: the sample in force (entities are not interpolated). */
  get poseTime(): number {
    const rate = this.clip.sampleRate ?? 30;
    return Math.min(this.clip.duration, Math.floor(this.t * rate + 1e-6) / rate);
  }

  /**
   * The near plane at the pose time, meters (`PLAYBACK_NEAR`): `watched` while the player is on
   * foot or aboard, or the shot in force watches someone else who is in the clip then, as the
   * live view drew walk, drive and fly; `orbit` otherwise, as it drew the orbit camera.
   */
  get near(): number {
    const t = this.poseTime;
    if (earthClipSubjectBody(this.clip, t) !== undefined) return PLAYBACK_NEAR.watched;
    const shot = earthReplayShotAt(this.plan.shots, t)?.shot;
    const on = shot !== undefined && 'on' in shot ? shot.on : undefined;
    return typeof on === 'string' &&
      on !== EARTH_CLIP_PLAYER &&
      earthClipSubjectBody(this.clip, t, on) !== undefined
      ? PLAYBACK_NEAR.watched
      : PLAYBACK_NEAR.orbit;
  }

  play(): void {
    // Playing from the end of the span, or from outside it, starts at its beginning.
    if (this.t >= this.span.to - 1e-9 || this.t < this.span.from - 1e-9) this.seek(this.span.from);
    this.isPlaying = true;
  }
  pause(): void {
    this.isPlaying = false;
  }
  seek(time: number): void {
    const next = this.clamp(time);
    if (next !== this.t) this.replay?.reset();
    this.t = next;
  }
  setTime(time: number): void {
    this.t = this.clamp(time);
  }
  setCamera(camera: EarthPlaybackCamera | EarthReplayCameraSpec): void {
    const next = earthReplaySpec(camera);
    const sameShots = next.shots === undefined && this.spec.shots === undefined;
    const sameCut =
      next.profile !== 'cinematic' ||
      JSON.stringify(next.cinematic ?? {}) === JSON.stringify(this.spec.cinematic ?? {});
    if (sameShots && sameCut && next.profile === this.spec.profile) {
      // The same camera: only the adjust may change, which needs no new plan.
      this.spec = next;
      return;
    }
    this.spec = next;
    this.replay = undefined;
  }
  setAdjust(adjust: EarthReplayAdjust | undefined): void {
    const next: EarthReplayCameraSpec = { ...this.spec };
    delete next.adjust;
    if (adjust !== undefined) next.adjust = { ...adjust };
    this.spec = next;
  }
  adjustBy(delta: EarthReplayAdjust): void {
    const now = this.spec.adjust ?? {};
    const pitch = (now.pitch ?? 0) + (delta.pitch ?? 0);
    this.setAdjust({
      yaw: wrapDegrees((now.yaw ?? 0) + (delta.yaw ?? 0)),
      pitch: Math.max(-80, Math.min(80, pitch)),
      zoom: Math.max(0.5, Math.min(8, (now.zoom ?? 1) * (delta.zoom ?? 1))),
      distance: Math.max(0.4, Math.min(4, (now.distance ?? 1) * (delta.distance ?? 1))),
    });
  }
  drag(right: number, down: number, zoom = 1): void {
    const shot = earthReplayShotAt(this.plan.shots, this.poseTime)?.shot;
    const seat = shot?.kind === 'seat';
    this.adjustBy({
      yaw: Number.isFinite(right) ? right : 0,
      // Round a subject, down raises the camera; from a seat, down looks down.
      pitch: (Number.isFinite(down) ? down : 0) * (seat ? -1 : 1),
      zoom: Number.isFinite(zoom) && zoom > 0 ? zoom : 1,
    });
  }
  setInteractive(interactive: boolean): void {
    this.isInteractive = interactive;
  }
  setRange(range: Partial<EarthClipRange> | undefined): void {
    const duration = this.clip.duration;
    const rate = this.clip.sampleRate ?? 30;
    const snap = (t: number): number => Math.round(t * rate) / rate;
    const from = snap(Math.max(0, Math.min(duration, range?.from ?? (range ? this.span.from : 0))));
    const to = snap(
      Math.max(0, Math.min(duration, range?.to ?? (range ? this.span.to : duration))),
    );
    const next = from < to ? { from, to } : { from: Math.min(from, to), to: Math.max(from, to) };
    if (next.to - next.from < 1 / rate) next.to = Math.min(duration, next.from + 1 / rate);
    const changed = next.from !== this.span.from || next.to !== this.span.to;
    this.span = next;
    // The director keeps its cuts clear of the range's ends: a new range is a new plan.
    if (changed && this.spec.profile === 'cinematic' && this.spec.shots === undefined)
      this.replay = undefined;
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
    const { from, to } = this.span;
    // Inside the span it wraps or stops at its end; scrubbed past it, at the clip's.
    const end = this.t <= to + 1e-9 ? to : this.clip.duration;
    if (t >= end) {
      if (this.looping && end - from > 0) {
        t = from + ((t - from) % (end - from));
        this.replay?.reset();
      } else {
        t = end;
        this.isPlaying = false;
      }
    }
    this.t = t;
  }

  /** The camera at the pose time, from the view's projection and ground. */
  pose(scene: EarthReplayScene): PlaybackPose | undefined {
    return this.camera_().pose(this.poseTime, scene, this.spec.adjust);
  }

  /** The replay camera for the current spec, planned on first use. */
  private camera_(): EarthReplayCamera {
    if (this.replay === undefined) {
      const plan = planEarthReplay(this.clip, this.spec, this.span, directEarthReplay);
      this.replay = new EarthReplayCamera(this.clip, this.spec, plan);
    }
    return this.replay;
  }

  private clamp(time: number): number {
    return Math.max(0, Math.min(this.clip.duration, Number.isFinite(time) ? time : 0));
  }
}

function wrapDegrees(degrees: number): number {
  const wrapped = ((degrees % 360) + 540) % 360;
  return wrapped - 180;
}

/** Eye height of a figure anchored at its feet, and over its pelvis (a rider), meters. */
const FIGURE_EYE = 1.6;
const PELVIS_EYE = 0.75;
/** Nearer than this to a hidden figure's eye, the camera is in its head: it stays hidden. */
const IN_THE_HEAD = 0.9;

/**
 * The figures to draw from `camera`: the player's body is drawn to an outside camera, even where
 * the view did not draw it (first person, a cockpit), and never from inside its head, even where
 * the view did (a seat shot of a flight recorded in the chase view, which put the pilot's torso
 * and arms around the camera). Figures in `keepHidden` stay hidden (someone seated in a vehicle
 * whose model is not drawn yet).
 */
export function playbackFigureViews(
  figures: readonly WalkerView[],
  camera: readonly [number, number, number],
  keepHidden?: ReadonlySet<string>,
): readonly WalkerView[] {
  let changed = false;
  const out = figures.map((view) => {
    if (keepHidden?.has(view.id)) {
      if (view.hidden) return view;
      changed = true;
      return { ...view, hidden: true };
    }
    if (view.id !== EARTH_CLIP_PLAYER) return view;
    const lift = view.anchor === 'eye' ? 0 : view.anchor === 'pelvis' ? PELVIS_EYE : FIGURE_EYE;
    const distance = Math.hypot(
      camera[0] - view.pos[0],
      camera[1] - (view.pos[1] + lift),
      camera[2] - view.pos[2],
    );
    const hidden = distance < IN_THE_HEAD;
    if (view.hidden === hidden) return view;
    changed = true;
    return { ...view, hidden };
  });
  return changed ? out : figures;
}

/**
 * The cameras of an Earth sequence's shots (`molen/earth-sequence@1`): each shot kind turned into
 * a world-space camera position and look-at point, frame by frame, from the subject's pose.
 *
 * - `follow` rides with the subject at a distance, height and angle around it, turning with its
 *   heading eased over half a second, so a turn swings the camera round instead of whipping it.
 * - `spectator` stands at one place and turns to keep the subject in view: it aims a little ahead
 *   of the subject by its velocity and eases toward that, which takes out both jitter and the lag a
 *   pure ease would leave behind a fast aircraft.
 * - `flyby` is the Earth view's own fly-by camera (`FlybyCamera` from molen-client/navigation):
 *   beside the way ahead, moving on once the subject has gone by.
 * - `fixed` stands and looks one way. `track` moves along keyframes of its own, looking at each
 *   key's place or at the subject, eased (`smooth`) or straight (`linear`) between them.
 *
 * Places resolve against the ground under them once it has streamed (until then, the subject's
 * level), and no camera goes under the ground. Pure apart from `FlybyCamera` (three.js maths): the
 * player hands it a scene and subjects.
 *
 * Related: stage-sequence.ts (shot documents), stage.ts (cuts between them), earth-view.ts (the
 * pose replaces the view's own camera after the crash camera).
 */

import { AIRCRAFT_FLYBY, FlybyCamera, VEHICLE_FLYBY } from '@bendyline/molen-client/navigation';
import { monotoneCurve } from './stage-path';
import type {
  EarthSequencePlace,
  EarthSequenceShot,
  EarthSequenceTrackKey,
} from './stage-sequence';

/** A cast member as a shot sees it, in world meters. */
export interface StageShotSubject {
  /** Its path's reference point (an aircraft's wheels). */
  position: [number, number, number];
  /** The middle of its body: what a camera looks at. */
  center: [number, number, number];
  /** Compass radians. */
  heading: number;
  /** Its model's orientation (local +Z forward). */
  rotation: [number, number, number, number];
  velocity: [number, number, number];
  size: { length: number; span: number; height: number };
  /** Whether it flies (the fly-by waits below its path) or keeps to the ground. */
  aircraft: boolean;
}

/** What a shot reads from the view. */
export interface StageShotScene {
  toWorld(latitude: number, longitude: number): [number, number];
  groundHeight(x: number, z: number): number | undefined;
  /** A cast member now, or undefined while it is not drawn. */
  subject(id: string): StageShotSubject | undefined;
  /** The frame's width over its height (default 16 / 9): a regard frames itself for it. */
  aspect?: number;
  /**
   * How a shot's lens meets the frame: `vertical` (default) keeps its vertical field of view;
   * `short` keeps it across the frame's shorter side, so a tall frame shows the subject the size
   * a wide one does (regard-camera.ts' `shortSideFov`).
   */
  lens?: 'vertical' | 'short';
}

/** A camera this frame. */
export interface StageCameraPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  /** Vertical field of view, degrees (a directed scene's lens); absent: the view's plain lens. */
  fov?: number;
  /** The lens is already fitted to the frame's shape (a regard's): no further lens fit. */
  fitted?: boolean;
}

const RAD = Math.PI / 180;
/** A person's eyes above the ground: a place's altitude when it gives none. */
const EYE = 1.7;
/** Least height of a camera over the ground. */
const CLEARANCE = 1.2;
/** Seconds a follow camera's heading takes to come round (time constant). */
const FOLLOW_TURN = 0.5;
/** Seconds of lead and of easing in a spectator's aim. */
const SPECTATOR_EASE = 0.15;

type Vec3 = [number, number, number];

const ease = (dt: number, tau: number): number => (dt <= 0 ? 0 : 1 - Math.exp(-dt / tau));

/** Where a place is in the frame; the fallback height stands in until its ground has streamed. */
export function resolveStagePlace(
  place: EarthSequencePlace,
  scene: Pick<StageShotScene, 'toWorld' | 'groundHeight'>,
  fallbackGround: number,
): { position: Vec3; known: boolean } {
  const [x, z] = scene.toWorld(place.latitude, place.longitude);
  if (place.datum === 'sea') return { position: [x, place.altitude ?? 0, z], known: true };
  const ground = scene.groundHeight(x, z);
  return {
    position: [x, (ground ?? fallbackGround) + (place.altitude ?? EYE), z],
    known: ground !== undefined,
  };
}

/** Keep a camera over the ground. */
function clearOfGround(position: Vec3, scene: Pick<StageShotScene, 'groundHeight'>): Vec3 {
  const ground = scene.groundHeight(position[0], position[2]);
  if (ground === undefined || position[1] >= ground + CLEARANCE) return position;
  return [position[0], ground + CLEARANCE, position[2]];
}

/**
 * One shot's camera over its time range. Make one per shot when it starts (a cut), call `pose`
 * each frame with the sequence time, and drop it when the next shot takes over.
 */
export class StageShotCamera {
  private heading: number | undefined;
  private aim: Vec3 | undefined;
  private fixed: Vec3 | undefined;
  private flyby: FlybyCamera | undefined;
  private track:
    | {
        xs: ReturnType<typeof monotoneCurve>;
        ys: ReturnType<typeof monotoneCurve>;
        zs: ReturnType<typeof monotoneCurve>;
        keys: readonly EarthSequenceTrackKey[];
      }
    | undefined;

  constructor(readonly shot: EarthSequenceShot) {}

  /** The camera at sequence time `t`, `dt` seconds after the previous call; undefined when it has none. */
  pose(t: number, dt: number, scene: StageShotScene): StageCameraPose | undefined {
    const shot = this.shot;
    const subject = shot.on !== undefined ? scene.subject(shot.on) : undefined;
    const fallback = subject?.position[1] ?? 0;
    switch (shot.kind) {
      case 'follow': {
        if (subject === undefined) return undefined;
        const length = Math.max(4, subject.size.length);
        const distance = shot.distance ?? Math.max(12, 2.2 * length);
        const height = shot.height ?? distance / 5;
        if (this.heading === undefined) this.heading = subject.heading;
        else {
          const turn = Math.atan2(
            Math.sin(subject.heading - this.heading),
            Math.cos(subject.heading - this.heading),
          );
          this.heading += turn * ease(dt, FOLLOW_TURN);
        }
        // From behind (0) round to the right side (90) and ahead (180).
        const bearing = this.heading + Math.PI - (shot.angle ?? 0) * RAD;
        const position = clearOfGround(
          [
            subject.center[0] + Math.sin(bearing) * distance,
            subject.center[1] + height,
            subject.center[2] - Math.cos(bearing) * distance,
          ],
          scene,
        );
        return { position, lookAt: [...subject.center] };
      }
      case 'spectator': {
        if (subject === undefined) return undefined;
        const from = this.standing(shot.from, scene, fallback);
        const target: Vec3 = [
          subject.center[0] + subject.velocity[0] * SPECTATOR_EASE,
          subject.center[1] + subject.velocity[1] * SPECTATOR_EASE,
          subject.center[2] + subject.velocity[2] * SPECTATOR_EASE,
        ];
        if (this.aim === undefined) this.aim = target;
        else {
          const k = ease(dt, SPECTATOR_EASE);
          this.aim = [
            this.aim[0] + (target[0] - this.aim[0]) * k,
            this.aim[1] + (target[1] - this.aim[1]) * k,
            this.aim[2] + (target[2] - this.aim[2]) * k,
          ];
        }
        return { position: from, lookAt: [...this.aim] };
      }
      case 'flyby': {
        if (subject === undefined) return undefined;
        this.flyby ??= new FlybyCamera(subject.aircraft ? AIRCRAFT_FLYBY : VEHICLE_FLYBY);
        const view = this.flyby.pose(
          { pos: subject.position, rot: subject.rotation },
          subject.velocity,
          subject.size,
          (x, z) => scene.groundHeight(x, z),
        );
        return {
          position: [view.position[0], view.position[1], view.position[2]],
          lookAt: [view.lookAt[0], view.lookAt[1], view.lookAt[2]],
        };
      }
      case 'fixed': {
        const from = this.standing(shot.from, scene, fallback);
        const look = shot.look;
        if ('heading' in look) {
          const heading = look.heading * RAD;
          const pitch = (look.pitch ?? 0) * RAD;
          return {
            position: from,
            lookAt: [
              from[0] + Math.sin(heading) * Math.cos(pitch) * 100,
              from[1] + Math.sin(pitch) * 100,
              from[2] - Math.cos(heading) * Math.cos(pitch) * 100,
            ],
          };
        }
        return { position: from, lookAt: resolveStagePlace(look, scene, fallback).position };
      }
      case 'track': {
        const keys = shot.keys;
        if (this.track === undefined) {
          const ts = keys.map((key) => key.t);
          const at = keys.map((key) => resolveStagePlace(key, scene, fallback).position);
          const linear = shot.easing === 'linear';
          const curve = (values: number[]) =>
            linear ? linearCurve(ts, values) : monotoneCurve(ts, values);
          this.track = {
            xs: curve(at.map((p) => p[0])),
            ys: curve(at.map((p) => p[1])),
            zs: curve(at.map((p) => p[2])),
            keys,
          };
        }
        const position = clearOfGround(
          [this.track.xs.value(t), this.track.ys.value(t), this.track.zs.value(t)],
          scene,
        );
        const lookOf = (key: EarthSequenceTrackKey | undefined): Vec3 | undefined =>
          key?.look !== undefined
            ? resolveStagePlace(key.look, scene, fallback).position
            : subject !== undefined
              ? [...subject.center]
              : undefined;
        let k = 0;
        while (k < keys.length - 1 && (keys[k + 1] as EarthSequenceTrackKey).t <= t) k++;
        const a = keys[k] as EarthSequenceTrackKey;
        const b = keys[Math.min(k + 1, keys.length - 1)] as EarthSequenceTrackKey;
        const lookA = lookOf(a);
        const lookB = lookOf(b) ?? lookA;
        if (lookA === undefined || lookB === undefined) return undefined;
        const f = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
        const g = shot.easing === 'linear' ? f : f * f * (3 - 2 * f);
        return {
          position,
          lookAt: [
            lookA[0] + (lookB[0] - lookA[0]) * g,
            lookA[1] + (lookB[1] - lookA[1]) * g,
            lookA[2] + (lookB[2] - lookA[2]) * g,
          ],
        };
      }
    }
  }

  /** A standing camera's place, resolved once its ground is known. */
  private standing(place: EarthSequencePlace, scene: StageShotScene, fallback: number): Vec3 {
    if (this.fixed !== undefined) return this.fixed;
    const resolved = resolveStagePlace(place, scene, fallback);
    if (resolved.known) this.fixed = resolved.position;
    return resolved.position;
  }
}

/** Straight lines between points, held at the ends: a `track` shot's `linear` easing. */
function linearCurve(
  ts: readonly number[],
  ys: readonly number[],
): ReturnType<typeof monotoneCurve> {
  const value = (t: number): number => {
    if (ts.length === 0) return 0;
    if (t <= (ts[0] as number)) return ys[0] as number;
    for (let i = 1; i < ts.length; i++) {
      const t1 = ts[i] as number;
      if (t > t1) continue;
      const t0 = ts[i - 1] as number;
      const f = (t - t0) / (t1 - t0);
      return (ys[i - 1] as number) + ((ys[i] as number) - (ys[i - 1] as number)) * f;
    }
    return ys.at(-1) as number;
  };
  return { value, slope: (t) => (value(t + 0.01) - value(t - 0.01)) / 0.02 };
}

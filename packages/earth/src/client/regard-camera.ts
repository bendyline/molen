/**
 * The regard camera: keeping a subject in frame while looking at a place past it (an airplane
 * passing the Space Needle). Live filming (`view.stage.film`, stage-film.ts) and replays (the
 * `regard` replay shot, replay-camera.ts) both pose it, so a take re-filmed from its recording
 * frames its regards as the live film did.
 *
 * The camera stands on the far side of the subject from the place, raised and slid to one side,
 * and aims between them (0.42 toward the subject, 0.58 toward the place). Its bearing from the
 * place eases round (a pass swings the camera smoothly), and the side it slides to is chosen once:
 * toward the subject's tail, so it is seen going on toward the place.
 *
 * **The frame's shape.** A shot tuned for a wide frame puts the subject at its edge; in a tall one
 * (a Short, a Reel) that edge is out of frame. So the camera slides less and rises more as the
 * frame narrows (the subject below the place rather than beside it), and the lens opens as far as
 * it must for both, with their sizes and a margin, to fit inside the frame: never narrower than
 * the regard's own lens, never wider than 90°. A wide frame keeps the regard's own 34°.
 *
 * Pure (plain vector maths): the caller hands the subject, the place in world meters, the time
 * step and the frame's aspect (width over height).
 *
 * Related: stage-film.ts (the live film), replay-camera.ts (the replay shot), stage-shots.ts.
 */

import type { EarthSequencePlace, EarthSequenceShot } from './stage-sequence';
import {
  resolveStagePlace,
  type StageCameraPose,
  StageShotCamera,
  type StageShotScene,
  type StageShotSubject,
} from './stage-shots';

/** A regard's options, as filming and replays take them. */
export interface RegardCameraOptions {
  /** Meters the camera stands back from the subject (default by its size, 60–320). */
  distance?: number;
  /** Vertical field of view in a wide frame, degrees (default 34). */
  fov?: number;
  /** Which side of the subject the camera slides to: default the side behind it along its way. */
  side?: 'left' | 'right';
}

/** The regard's own lens, degrees. */
export const REGARD_FOV = 34;
/** Seconds the bearing takes to come round (time constant). */
const REGARD_TURN = 1.1;
/** The widest the lens opens to fit both, degrees. */
const MAX_FIT_FOV = 90;
/** Room left around the subject and the place inside the frame. */
const FIT_MARGIN = 1.18;

type Vec3 = [number, number, number];

const ease = (dt: number, tau: number): number => (dt <= 0 ? 0 : 1 - Math.exp(-dt / tau));
const turn = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const unit3 = (v: Vec3): Vec3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * Meters a regard's camera stands back from the subject by default: 5.5 times its size, at least
 * 60 m for an aircraft (10 m and more) and 16 m for anything smaller (a boat, a car, a walker),
 * which from 60 m was a speck in front of the place.
 */
export function regardDistance(subject: StageShotSubject): number {
  const size = Math.max(subject.size.length, subject.size.span);
  const least = size < 10 ? 16 : 60;
  return Math.max(least, Math.min(320, 5.5 * Math.max(4, size)));
}

/** One regard's camera, eased from frame to frame (make one per regard). */
export class RegardCamera {
  /** The camera's bearing from the place toward the subject (radians, x/z plane), eased. */
  private bearing: number | undefined;
  /** Which way the camera slides from the line through place and subject. */
  private sideSign: 1 | -1 | undefined;

  constructor(readonly options: RegardCameraOptions = {}) {}

  /**
   * The camera this frame. `place` is in world meters (its aim height included), `dt` seconds
   * since the previous call (0 on the first), `aspect` the frame's width over its height.
   */
  pose(
    subject: StageShotSubject,
    place: Vec3,
    dt: number,
    aspect: number = 16 / 9,
  ): StageCameraPose {
    const s = subject.center;
    const dx = s[0] - place[0];
    const dz = s[2] - place[2];
    const range = Math.hypot(dx, dz);
    // From the place toward the subject (x/z), eased so a pass swings the camera round smoothly.
    const target = range > 1 ? Math.atan2(dx, dz) : subject.heading + Math.PI;
    if (this.bearing === undefined) this.bearing = target;
    else this.bearing += turn(this.bearing, target) * ease(dt, REGARD_TURN);
    const away: Vec3 = [Math.sin(this.bearing), 0, Math.cos(this.bearing)];
    const across: Vec3 = [-away[2], 0, away[0]];
    if (this.sideSign === undefined) {
      if (this.options.side !== undefined) {
        // Left and right as the camera looks toward the place.
        this.sideSign = this.options.side === 'right' ? 1 : -1;
      } else {
        // Toward the subject's tail: it is seen flying (or driving) on toward the place.
        const forward: Vec3 = [Math.sin(subject.heading), 0, -Math.cos(subject.heading)];
        this.sideSign = across[0] * -forward[0] + across[2] * -forward[2] >= 0 ? 1 : -1;
      }
    }
    const distance = this.options.distance ?? regardDistance(subject);
    // A narrower frame slides less and rises more: the subject under the place, not beside it.
    const narrow = Math.max(0, Math.min(1, 1 - Math.min(1, aspect)));
    const slide = this.sideSign * 0.3 * (1 - 0.65 * narrow) * distance;
    const rise = (0.22 + 0.14 * narrow) * distance;
    const position: Vec3 = [
      s[0] + away[0] * distance + across[0] * slide,
      s[1] + rise,
      s[2] + away[2] * distance + across[2] * slide,
    ];
    // Aim between the subject and the place: both in frame, the subject toward its edge.
    const toSubject = unit3([s[0] - position[0], s[1] - position[1], s[2] - position[2]]);
    const toPlace = unit3([place[0] - position[0], place[1] - position[1], place[2] - position[2]]);
    const aim = unit3([
      toSubject[0] * 0.42 + toPlace[0] * 0.58,
      toSubject[1] * 0.42 + toPlace[1] * 0.58,
      toSubject[2] * 0.42 + toPlace[2] * 0.58,
    ]);
    const reach = Math.hypot(s[0] - position[0], s[1] - position[1], s[2] - position[2]);
    const base = this.options.fov ?? REGARD_FOV;
    const radius = Math.max(subject.size.length, subject.size.span) / 2;
    const fov = fitFov(position, aim, aspect, base, [
      { point: s, radius },
      { point: place, radius: 0 },
    ]);
    return {
      position,
      lookAt: [
        position[0] + aim[0] * reach,
        position[1] + aim[1] * reach,
        position[2] + aim[2] * reach,
      ],
      fov,
    };
  }
}

/**
 * The vertical field of view (degrees) that keeps every point (with its radius) inside a frame of
 * `aspect` looked at along `aim` from `position`, with a margin: at least `base`, at most 90°.
 */
export function fitFov(
  position: Vec3,
  aim: Vec3,
  aspect: number,
  base: number,
  points: readonly { point: readonly number[]; radius: number }[],
): number {
  const forward = unit3(aim);
  const up: Vec3 = [0, 1, 0];
  let right = cross(forward, up);
  if (Math.hypot(right[0], right[1], right[2]) < 1e-6) right = [1, 0, 0];
  right = unit3(right);
  const cameraUp = cross(right, forward);
  let need = Math.tan((base * Math.PI) / 180 / 2);
  for (const { point, radius } of points) {
    const v: Vec3 = [
      (point[0] as number) - position[0],
      (point[1] as number) - position[1],
      (point[2] as number) - position[2],
    ];
    const z = dot(v, forward);
    if (z <= 1) continue;
    const x = Math.abs(dot(v, right)) + radius;
    const y = Math.abs(dot(v, cameraUp)) + radius;
    need = Math.max(need, (y / z) * FIT_MARGIN, (x / (z * Math.max(0.1, aspect))) * FIT_MARGIN);
  }
  return Math.min(MAX_FIT_FOV, (2 * Math.atan(need) * 180) / Math.PI);
}

/**
 * A lens fitted to the frame's shorter side: a shot's vertical field of view kept across a tall
 * frame's width instead (a tall video keeps the subject the size a wide one has it), unchanged in
 * a wide or square frame. Degrees.
 */
export function shortSideFov(fov: number, aspect: number): number {
  if (!(aspect > 0) || aspect >= 1) return fov;
  const half = Math.tan((fov * Math.PI) / 180 / 2) / aspect;
  return Math.min(MAX_FIT_FOV, (2 * Math.atan(half) * 180) / Math.PI);
}

/** A staging shot with its own lens, as a regard eases from or to it. */
export type RegardBaseShot = EarthSequenceShot & { fov?: number };

/** A regard as a replay films it (replay-camera.ts' `regard` shot). */
export interface RegardShot {
  /** Clip second it starts. */
  at: number;
  /** Whom it keeps in frame. */
  on: string;
  /** Where it looks past them (`altitude`: the height a camera aims at). */
  place: EarthSequencePlace;
  distance?: number;
  fov?: number;
  side?: 'left' | 'right';
  /** The shot it eases in from, over `easeIn` seconds (absent or 0: it cuts in). */
  from?: RegardBaseShot;
  easeIn?: number;
  /** Clip second it starts easing out to `to`, over `easeOut` seconds (absent: it holds). */
  outAt?: number;
  to?: RegardBaseShot;
  easeOut?: number;
}

const smoothstep = (f: number): number => {
  const c = Math.max(0, Math.min(1, f));
  return c * c * (3 - 2 * c);
};
const mix = (a: readonly number[], b: readonly number[], f: number): Vec3 => [
  (a[0] as number) + ((b[0] as number) - (a[0] as number)) * f,
  (a[1] as number) + ((b[1] as number) - (a[1] as number)) * f,
  (a[2] as number) + ((b[2] as number) - (a[2] as number)) * f,
];

/**
 * A regard shot's camera over clip time, as the live film eases one: from its `from` shot in,
 * the regard, then out to its `to` shot. The base shots' lenses are fitted to the frame's shorter
 * side when the scene asks (`lens: 'short'`); the regard fits itself. Step it in time order, as
 * every staging camera.
 */
export class RegardShotCamera {
  private readonly regard: RegardCamera;
  private readonly from: StageShotCamera | undefined;
  private readonly to: StageShotCamera | undefined;

  constructor(readonly shot: RegardShot) {
    this.regard = new RegardCamera({
      ...(shot.distance !== undefined ? { distance: shot.distance } : {}),
      ...(shot.fov !== undefined ? { fov: shot.fov } : {}),
      ...(shot.side !== undefined ? { side: shot.side } : {}),
    });
    this.from = shot.from !== undefined ? new StageShotCamera(shot.from) : undefined;
    this.to = shot.to !== undefined ? new StageShotCamera(shot.to) : undefined;
  }

  pose(t: number, dt: number, scene: StageShotScene): StageCameraPose | undefined {
    const shot = this.shot;
    const subject = scene.subject(shot.on);
    if (subject === undefined) return undefined;
    const aspect = scene.aspect ?? 16 / 9;
    const place = resolveStagePlace(shot.place, scene, subject.position[1]).position;
    const regard = this.regard.pose(subject, place, dt, aspect);
    // Both base cameras step every frame, so each is eased when it is blended.
    const base = (camera: StageShotCamera | undefined, baseShot: RegardBaseShot | undefined) => {
      const pose = camera?.pose(t, dt, scene);
      if (pose === undefined) return undefined;
      const fov = baseShot?.fov ?? pose.fov ?? 60;
      return { ...pose, fov: scene.lens === 'short' ? shortSideFov(fov, aspect) : fov };
    };
    const fromPose = base(this.from, shot.from);
    const toPose = base(this.to, shot.to);
    const out = shot.outAt !== undefined && t >= shot.outAt;
    const weight = out
      ? (shot.easeOut ?? 0) > 0
        ? 1 - smoothstep((t - (shot.outAt as number)) / (shot.easeOut as number))
        : 0
      : (shot.easeIn ?? 0) > 0
        ? smoothstep((t - shot.at) / (shot.easeIn as number))
        : 1;
    const other = out ? toPose : fromPose;
    if (other === undefined || weight >= 1) return { ...regard, fitted: true };
    const regardFov = regard.fov ?? REGARD_FOV;
    return {
      position: mix(other.position, regard.position, weight),
      lookAt: mix(other.lookAt, regard.lookAt, weight),
      fov: other.fov + (regardFov - other.fov) * weight,
      fitted: true,
    };
  }
}

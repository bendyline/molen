/**
 * What a replay watches, read from a clip alone: the player (`world-player`) as the vehicle or
 * aircraft they rode, else their own figure on foot, or any other recorded entity by id. Replay
 * cameras (replay-camera.ts) and the cinematic director (replay-director.ts) sample it at any
 * time without a world, so a camera can be warmed from earlier in the clip, a plan can be made
 * before anything is drawn, and a preview after a scrub agrees with an export.
 *
 * `earthClipSubject` is the shot's view of it (stage-shots.ts' `StageShotSubject`, in the clip's
 * world meters). `describeEarthClipSubject` is a host's: what kind of thing it is, where it is on
 * the Earth, how fast it goes, and which replay profiles apply.
 *
 * Gotchas: the player's body is in a clip only where a recorder listed it (molen lists it hidden
 * while the view did not draw it); a clip from a host without an avatar has no walker to watch,
 * and on foot then offers only the recorded camera. Velocity is measured over a tenth of a
 * second of the clip, so it is zero at the clip's first instant.
 *
 * Related: clip.ts, clip-playback.ts, replay-camera.ts, replay-director.ts, stage-shots.ts.
 */

import type { WalkerView } from '@bendyline/molen-ambient/client';
import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { EarthClip } from './clip';
import type { StageShotSubject } from './stage-shots';

/** The player's entity id in an Earth view's world: what replay shots are `on` by default. */
export const EARTH_CLIP_PLAYER = 'world-player';

/** What kind of thing a replay subject is. */
export type EarthClipSubjectKind = 'walker' | 'cycle' | 'vehicle' | 'boat' | 'aircraft';

/** A replay subject as a host shows it (`describeEarthClipSubject`). */
export interface EarthClipSubjectInfo {
  /** The entity watched: the ridden vehicle or aircraft, or the player on foot. */
  id: string;
  kind: EarthClipSubjectKind;
  /** The vehicle or aircraft type id, when it has one. */
  type?: string;
  latitude: number;
  longitude: number;
  /** Meters above sea level. */
  altitude: number;
  /** Compass degrees, clockwise from north. */
  heading: number;
  /** Meters a second over the clip's last tenth of a second. */
  speed: number;
  /** An aircraft on its wheels (absent for anything that does not fly). */
  onGround?: boolean;
}

/** Seconds of the clip a velocity is measured over. */
const VELOCITY_SPAN = 0.1;
const WALKER_SIZE = { length: 0.6, span: 0.6, height: 1.8 };

interface Spec {
  length?: number;
  width?: number;
  span?: number;
  beam?: number;
  height?: number;
  cycle?: unknown;
}
interface Sampled {
  id: string;
  kind: EarthClipSubjectKind;
  type: string | undefined;
  spec: Spec | undefined;
  pos: readonly number[];
  rot: readonly number[];
  size: StageShotSubject['size'];
}

/** The ridden vehicle's id at `t`, when the player was in one the clip recorded. */
export function earthClipRidden(clip: EarthClip, t: number): string | undefined {
  const mounted = clip.get(EARTH_CLIP_PLAYER, 'mounted', t) as { vehicle?: unknown } | undefined;
  const vehicle = typeof mounted?.vehicle === 'string' ? mounted.vehicle : undefined;
  return vehicle !== undefined && clip.get(vehicle, 'transform', t) !== undefined
    ? vehicle
    : undefined;
}

/** The player's own figure at `t`, drawn or listed hidden. */
export function earthClipPlayerFigure(clip: EarthClip, t: number): WalkerView | undefined {
  return clip.figures(t).find((view) => view.id === EARTH_CLIP_PLAYER);
}

function sample(clip: EarthClip, t: number, on: string): Sampled | undefined {
  const id = on === EARTH_CLIP_PLAYER ? (earthClipRidden(clip, t) ?? on) : on;
  if (id === EARTH_CLIP_PLAYER) {
    const figure = earthClipPlayerFigure(clip, t);
    if (figure === undefined) return undefined;
    return {
      id,
      kind: 'walker',
      type: undefined,
      spec: undefined,
      pos: figure.pos,
      rot: figure.rot,
      size: WALKER_SIZE,
    };
  }
  const transform = clip.get(id, 'transform', t) as
    | { pos?: readonly number[]; rot?: readonly number[] }
    | undefined;
  if (transform?.pos === undefined || transform.rot === undefined) return undefined;
  const aircraft = clip.get(id, 'aircraft', t) as { kind?: string; spec?: Spec } | undefined;
  const vehicle = clip.get(id, 'vehicle', t) as { kind?: string; spec?: Spec } | undefined;
  const boat = clip.get(id, 'boat', t) as { kind?: string; spec?: Spec } | undefined;
  const body = aircraft ?? vehicle ?? boat;
  const spec = body?.spec;
  const kind: EarthClipSubjectKind =
    aircraft !== undefined
      ? 'aircraft'
      : boat !== undefined
        ? 'boat'
        : vehicle !== undefined
          ? spec?.cycle !== undefined
            ? 'cycle'
            : 'vehicle'
          : 'walker';
  return {
    id,
    kind,
    type: typeof body?.kind === 'string' ? body.kind : undefined,
    spec,
    pos: transform.pos,
    rot: transform.rot,
    size:
      body === undefined
        ? WALKER_SIZE
        : {
            length: spec?.length ?? 4.5,
            span: spec?.span ?? spec?.width ?? spec?.beam ?? 2,
            height: spec?.height ?? 1.5,
          },
  };
}

/**
 * The subject `on` (default the player) at `t` as a shot sees it, in the clip's world meters, or
 * undefined when the clip has none then. Pure: read from the clip alone.
 */
export function earthClipSubject(
  clip: EarthClip,
  t: number,
  on: string = EARTH_CLIP_PLAYER,
): StageShotSubject | undefined {
  const now = sample(clip, t, on);
  if (now === undefined) return undefined;
  const back = Math.max(0, t - VELOCITY_SPAN);
  const before = t - back > 0 ? sample(clip, back, on) : undefined;
  // Velocity only while it is the same thing (getting into a car is not a leap).
  const earlier = before?.id === now.id ? before.pos : undefined;
  return subjectFrom(now.pos, now.rot, earlier, t - back, now.size, now.kind === 'aircraft');
}

/** The spec of the subject `on` at `t` (a vehicle's or aircraft's), for seat and chase cameras. */
export function earthClipSubjectBody(
  clip: EarthClip,
  t: number,
  on: string = EARTH_CLIP_PLAYER,
):
  | {
      id: string;
      kind: EarthClipSubjectKind;
      spec: unknown;
      transform: { pos: [number, number, number]; rot: [number, number, number, number] };
    }
  | undefined {
  const now = sample(clip, t, on);
  if (now === undefined) return undefined;
  return {
    id: now.id,
    kind: now.kind,
    spec: now.spec,
    transform: {
      pos: [now.pos[0] ?? 0, now.pos[1] ?? 0, now.pos[2] ?? 0],
      rot: [now.rot[0] ?? 0, now.rot[1] ?? 0, now.rot[2] ?? 0, now.rot[3] ?? 1],
    },
  };
}

/** The subject `on` (default the player) at `t` as a host shows it, or undefined without one. */
export function describeEarthClipSubject(
  clip: EarthClip,
  t: number,
  on: string = EARTH_CLIP_PLAYER,
): EarthClipSubjectInfo | undefined {
  const now = sample(clip, t, on);
  const subject = earthClipSubject(clip, t, on);
  if (now === undefined || subject === undefined) return undefined;
  const [longitude, latitude] = worldToWgs84(
    clip.frame.metersPerUnit,
    subject.position[0],
    subject.position[2],
  );
  const state =
    now.kind === 'aircraft'
      ? (clip.get(now.id, 'aircraftState', t) as { grounded?: boolean } | undefined)
      : undefined;
  const heading = ((subject.heading * 180) / Math.PI + 360) % 360;
  return {
    id: now.id,
    kind: now.kind,
    ...(now.type !== undefined ? { type: now.type } : {}),
    latitude,
    longitude,
    altitude: subject.position[1],
    heading,
    speed: Math.hypot(subject.velocity[0], subject.velocity[1], subject.velocity[2]),
    ...(now.kind === 'aircraft' ? { onGround: state?.grounded === true } : {}),
  };
}

/** A shot subject from a base pose, a pose `span` seconds earlier, and a size. */
export function subjectFrom(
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
export function rotateZ(q: readonly [number, number, number, number]): [number, number, number] {
  const [x, y, z, w] = q;
  return [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
}

/** Local +Y turned by a unit quaternion. */
export function rotateY(q: readonly [number, number, number, number]): [number, number, number] {
  const [x, y, z, w] = q;
  return [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
}

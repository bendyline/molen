/**
 * A filmed take, filmed again: `earthFilmReplaySpec(film.log, clip)` turns what a live film's
 * director did (`view.stage.film`, its `log` stamped on the recording's clock) into a replay
 * camera's shot list over the clip that recorded it. Playing or exporting the clip with that spec
 * shows the take as it was filmed, shot for shot and regard for regard, but each camera posed for
 * the frame it draws: a tall video's regards keep the subject and the place in frame, and its
 * shots fit their lenses to the frame's shorter side (`lens: 'short'`, the default here). The
 * recorded camera (the `recorded` profile) cannot do either: it is the wide frame's camera.
 *
 * The mapping:
 * - a `follow` or `flyby` shot is the staging shot the film ran, sized for the subject as it was
 *   at the shot's start (`earthFilmSequenceShot`), with the shot's lens;
 * - an `orbit` is the replay's orbit from where the film's started (behind the subject and 34°
 *   round), at its rate, distance and height;
 * - a regard is a `regard` shot from when it was asked for, easing in from the shot it was laid
 *   over and out (from when it was cleared or ended by itself) to the shot the director cut to,
 *   as the live film eased them; a regard that cut in or out cuts here too.
 *
 * The shot list is plain data: a host keeps it with the take (World Render's take record), edits
 * it, and films the clip again with it.
 *
 * Related: stage-film.ts (the live film and its log), replay-camera.ts (the replay shots),
 * regard-camera.ts (the regard camera both use).
 */

import type { EarthClip } from './clip';
import type {
  EarthReplayCameraSpec,
  EarthReplayRegardShot,
  EarthReplayShot,
} from './replay-camera';
import { EARTH_CLIP_PLAYER, earthClipSubject } from './replay-subject';
import {
  EARTH_FILM_REGARD_EASE,
  type EarthFilmLogEntry,
  type EarthFilmShot,
  earthFilmDistance,
  earthFilmSequenceShot,
} from './stage-film';
import type { EarthSequenceShot } from './stage-sequence';
import type { StageShotSubject } from './stage-shots';

/** `earthFilmReplaySpec` options. */
export interface EarthFilmReplayOptions {
  /** Who was filmed in the clip (default the player). */
  on?: string;
  /** How the shots' lenses meet the frame (default `short`: any shape keeps the subject's size). */
  lens?: 'vertical' | 'short';
}

const RAD_TO_DEG = 180 / Math.PI;
/** A shot logged this soon after a regard was let go is the director's cut out of it, seconds. */
const CUT_AFTER_OUT = 0.5;
/** The film's orbit starts this far round from behind the subject, degrees (0.6 rad). */
const ORBIT_START = 0.6 * RAD_TO_DEG;

/** A subject's stand-in where the clip has none at a shot's start (sizes the shot by default). */
const NOBODY: StageShotSubject = {
  position: [0, 0, 0],
  center: [0, 0, 0],
  heading: 0,
  rotation: [0, 0, 0, 1],
  velocity: [0, 0, 0],
  size: { length: 10, span: 10, height: 3 },
  aircraft: true,
};

/** The replay camera that films a take again as its film was cut: see the file comment. */
export function earthFilmReplaySpec(
  log: readonly EarthFilmLogEntry[],
  clip: EarthClip,
  options: EarthFilmReplayOptions = {},
): EarthReplayCameraSpec {
  return { shots: earthFilmReplayShots(log, clip, options.on), lens: options.lens ?? 'short' };
}

/** The shot list alone (in clip seconds, in order). */
export function earthFilmReplayShots(
  log: readonly EarthFilmLogEntry[],
  clip: EarthClip,
  on: string = EARTH_CLIP_PLAYER,
): EarthReplayShot[] {
  const entries = [...log].sort((a, b) => a.at - b.at);
  const clamp = (t: number): number => Math.max(0, Math.min(clip.duration, t));
  const shotAt = (shot: EarthFilmShot & { name: string }, at: number): EarthReplayShot => {
    const time = clamp(at);
    const subject = earthClipSubject(clip, time, on) ?? NOBODY;
    if (shot.kind === 'orbit') {
      return {
        kind: 'orbit',
        on,
        at: time,
        bearing: (((subject.heading * RAD_TO_DEG + 180 + ORBIT_START) % 360) + 360) % 360,
        rate: shot.rate ?? 9,
        distance: shot.distance ?? earthFilmDistance(subject) * 1.3,
        elevation: shot.elevation ?? 18,
        ...(shot.fov !== undefined ? { fov: shot.fov } : {}),
      };
    }
    return {
      ...earthFilmSequenceShot(shot, on, subject),
      at: time,
      ...(shot.fov !== undefined ? { fov: shot.fov } : {}),
    };
  };
  /** A shot a regard can ease from or to: any staging shot (the replay's orbit is not one). */
  const easable = (
    shot: EarthReplayShot | undefined,
  ): (EarthSequenceShot & { fov?: number }) | undefined =>
    shot !== undefined &&
    shot.kind !== 'orbit' &&
    shot.kind !== 'regard' &&
    shot.kind !== 'recorded' &&
    shot.kind !== 'seat' &&
    shot.kind !== 'chase'
      ? (shot as EarthSequenceShot & { fov?: number })
      : undefined;
  const again = (shot: EarthReplayShot, at: number): EarthReplayShot => ({
    ...shot,
    at: clamp(at),
  });

  const shots: EarthReplayShot[] = [];
  let base: EarthReplayShot | undefined;
  let open:
    | { entry: Extract<EarthFilmLogEntry, { kind: 'regard' }>; from: EarthReplayShot | undefined }
    | undefined;
  /** The shot the director cut to while a regard eased out: it follows the regard. */
  let next: (EarthFilmShot & { name: string }) | undefined;

  const regardShot = (
    entry: Extract<EarthFilmLogEntry, { kind: 'regard' }>,
    from: EarthReplayShot | undefined,
    out?: { at: number; to: EarthReplayShot | undefined; ease: number },
  ): EarthReplayRegardShot => {
    const regard = entry.regard;
    const fromShot = easable(from);
    const toShot = out !== undefined ? easable(out.to) : undefined;
    const easeIn = entry.cut || fromShot === undefined ? 0 : EARTH_FILM_REGARD_EASE;
    return {
      kind: 'regard',
      on,
      at: clamp(entry.at),
      place: regard.place,
      ...(regard.distance !== undefined ? { distance: regard.distance } : {}),
      ...(regard.fov !== undefined ? { fov: regard.fov } : {}),
      ...(regard.side !== undefined ? { side: regard.side } : {}),
      ...(fromShot !== undefined && easeIn > 0 ? { from: fromShot, easeIn } : {}),
      ...(out !== undefined
        ? {
            outAt: clamp(out.at),
            ...(toShot !== undefined && out.ease > 0 ? { to: toShot, easeOut: out.ease } : {}),
          }
        : {}),
    };
  };

  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index] as EarthFilmLogEntry;
    if (entry.at > clip.duration) break;
    switch (entry.kind) {
      case 'shot': {
        // Cut to while a regard eased out: it takes over once the regard is gone.
        if (open !== undefined) {
          next = entry.shot;
          break;
        }
        base = shotAt(entry.shot, entry.at);
        shots.push(base);
        break;
      }
      case 'regard': {
        // A regard over a regard: the first is cut off where the second begins.
        if (open !== undefined)
          shots.push(regardShot(open.entry, open.from, { at: entry.at, to: undefined, ease: 0 }));
        open = { entry, from: base };
        break;
      }
      case 'regard-out': {
        if (open === undefined) break;
        // The director cuts on the frame after a regard is let go: that shot follows it.
        const following = entries[index + 1];
        if (following?.kind === 'shot' && following.at - entry.at <= CUT_AFTER_OUT) {
          next = following.shot;
          index++;
        }
        const ease = entry.cut ? 0 : EARTH_FILM_REGARD_EASE;
        const resume = entry.at + ease;
        const to =
          next !== undefined
            ? shotAt(next, resume)
            : base !== undefined
              ? again(base, resume)
              : undefined;
        shots.push(regardShot(open.entry, open.from, { at: entry.at, to, ease }));
        if (to !== undefined && resume < clip.duration) {
          shots.push(to);
          base = to;
        }
        open = undefined;
        next = undefined;
        break;
      }
    }
  }
  // A regard still on at the clip's end holds to the end.
  if (open !== undefined) shots.push(regardShot(open.entry, open.from));
  // Two shots at one instant: the later in the list wins (a cut at the same time).
  const out: EarthReplayShot[] = [];
  for (const shot of shots.sort((a, b) => a.at - b.at)) {
    if (out.length > 0 && Math.abs((out.at(-1) as EarthReplayShot).at - shot.at) < 1e-6) out.pop();
    out.push(shot);
  }
  return out;
}

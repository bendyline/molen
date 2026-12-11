/**
 * The cinematic replay: a director's cut of a clip, made by a fixed rule from what happens in it.
 *
 * `analyzeEarthClip` finds the clip's **beats** from the clip alone: getting in and out
 * (`mount`, `unmount`), an aircraft leaving and meeting the ground (`takeoff`, `touchdown`, a
 * change of `aircraftState.grounded` that lasts half a second), a crash (`impact`, from the
 * recorded world's impact and crash events), a hard `turn`, and coming to a `stop`.
 *
 * `directEarthReplay` gives each beat its shot first, most important first, where it does not
 * crowd another: a standing camera beside a takeoff, a touchdown or an impact (from a second
 * before it), a chase as the player gets in, an orbit as they get out, the outside of a turn, the
 * front as it stops. The time between is filled by a rotation of chase, side, fly-by, front,
 * cockpit and orbit shots of 3 to 9 seconds, depending on what the player is in. Shots shorter
 * than the cut gap are folded into the one before, and no cut falls within the gap of a range's
 * ends.
 *
 * Pure and seeded: the same clip and options always give the same shots, so a preview and an
 * export cut the same film, and trimming the range moves only the cuts at its ends.
 *
 * Related: replay-camera.ts (the shots and profiles), replay-subject.ts (what is watched).
 */

import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { EarthClip } from './clip';
import type {
  EarthCinematicOptions,
  EarthClipRange,
  EarthReplayProfile,
  EarthReplayShot,
} from './replay-camera';
import {
  EARTH_CLIP_PLAYER,
  type EarthClipSubjectKind,
  earthClipRidden,
  earthClipSubject,
  earthClipSubjectBody,
} from './replay-subject';
import type { EarthSequencePlace } from './stage-sequence';

/** Something that happens in a clip, worth a shot of its own. */
export interface EarthClipBeat {
  /** Clip seconds. */
  time: number;
  kind: 'mount' | 'unmount' | 'takeoff' | 'touchdown' | 'impact' | 'turn' | 'stop';
  /** A turn's way: 1 to the right, -1 to the left. */
  side?: 1 | -1;
}

/** Seconds between the samples a clip is read at. */
const STEP = 0.1;
/** Seconds a change of ground contact must last to count. */
const SETTLE = 0.5;
/** Degrees a second that make a hard turn, by what turns. */
const TURN_RATE: Partial<Record<EarthClipSubjectKind, number>> = {
  aircraft: 10,
  boat: 14,
  vehicle: 28,
  cycle: 28,
};

type Rotation = 'chase' | 'side' | 'flyby' | 'front' | 'cockpit' | 'orbit' | 'recorded';
/** What fills the time between beats, in order, by what the player is in. */
const ROTATIONS: Record<EarthClipSubjectKind | 'none', readonly Rotation[]> = {
  aircraft: ['chase', 'flyby', 'side', 'cockpit', 'orbit', 'front'],
  vehicle: ['chase', 'flyby', 'side', 'front', 'cockpit'],
  cycle: ['chase', 'flyby', 'side', 'front', 'cockpit'],
  boat: ['chase', 'flyby', 'side', 'orbit', 'cockpit'],
  walker: ['chase', 'front', 'flyby', 'orbit'],
  none: ['recorded'],
};
/** The profile a rotation's shot counts as, for `allow`. */
const PROFILE_OF: Record<Rotation, Exclude<EarthReplayProfile, 'cinematic'>> = {
  chase: 'chase',
  side: 'chase',
  flyby: 'flyby',
  front: 'front',
  cockpit: 'cockpit',
  orbit: 'orbit',
  recorded: 'recorded',
};

interface Sample {
  t: number;
  kind: EarthClipSubjectKind | undefined;
  ridden: string | undefined;
  grounded: boolean | undefined;
  speed: number;
  heading: number;
}

function read(clip: EarthClip): Sample[] {
  const samples: Sample[] = [];
  const count = Math.floor(clip.duration / STEP + 1e-6);
  for (let k = 0; k <= count; k++) {
    const t = Math.min(clip.duration, k * STEP);
    const body = earthClipSubjectBody(clip, t);
    const subject = earthClipSubject(clip, t);
    const state =
      body?.kind === 'aircraft'
        ? (clip.get(body.id, 'aircraftState', t) as { grounded?: boolean } | undefined)
        : undefined;
    samples.push({
      t,
      kind: body?.kind,
      ridden: earthClipRidden(clip, t),
      grounded: state === undefined ? undefined : state.grounded === true,
      speed:
        subject === undefined
          ? 0
          : Math.hypot(subject.velocity[0], subject.velocity[1], subject.velocity[2]),
      heading: subject?.heading ?? 0,
    });
  }
  return samples;
}

/** The beats of a clip, in time order (see the module comment). */
export function analyzeEarthClip(clip: EarthClip): EarthClipBeat[] {
  const samples = read(clip);
  const beats: EarthClipBeat[] = [];
  const settle = Math.round(SETTLE / STEP);
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1] as Sample;
    const b = samples[i] as Sample;
    if (a.ridden === undefined && b.ridden !== undefined) beats.push({ time: b.t, kind: 'mount' });
    if (a.ridden !== undefined && b.ridden === undefined)
      beats.push({ time: b.t, kind: 'unmount' });
    if (a.grounded !== undefined && b.grounded !== undefined && a.grounded !== b.grounded) {
      // Only a change that lasts: a bounce on the runway is not a takeoff.
      let lasts = true;
      for (let j = i; j < Math.min(samples.length, i + settle); j++) {
        if ((samples[j] as Sample).grounded !== b.grounded) lasts = false;
      }
      if (lasts) beats.push({ time: b.t, kind: b.grounded ? 'touchdown' : 'takeoff' });
    }
  }
  // Crashes, from the recorded world's own events.
  let lastImpact = Number.NEGATIVE_INFINITY;
  for (const { time, event } of clip.events(-1, clip.duration)) {
    if (!/impact|crash/i.test(event.type)) continue;
    if (time - lastImpact < 2) continue;
    lastImpact = time;
    beats.push({ time, kind: 'impact' });
  }
  // Hard turns, held for most of a second, and stops after real speed.
  let lastTurn = Number.NEGATIVE_INFINITY;
  let moving = false;
  const window = Math.round(0.5 / STEP);
  for (let i = window; i < samples.length; i++) {
    const b = samples[i] as Sample;
    const a = samples[i - window] as Sample;
    const threshold = b.kind !== undefined ? TURN_RATE[b.kind] : undefined;
    if (threshold !== undefined && b.speed > 3 && a.kind === b.kind) {
      const turn = Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading));
      const rate = (Math.abs(turn) * 180) / Math.PI / (b.t - a.t);
      if (rate > threshold && b.t - lastTurn > 3) {
        lastTurn = b.t;
        beats.push({ time: a.t, kind: 'turn', side: turn > 0 ? 1 : -1 });
      }
    }
    if (b.speed > 3) moving = true;
    else if (moving && b.speed < 0.5) {
      moving = false;
      beats.push({ time: b.t, kind: 'stop' });
    }
  }
  return beats.sort((x, y) => x.time - y.time);
}

/** A seeded generator in [0, 1). */
function random(seed: number | string): () => number {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Placed {
  at: number;
  end: number;
  shot: EarthReplayShot;
}

/** A place beside the subject at `t`: `ahead` meters on its way, `aside` to its right. */
function besidePlace(clip: EarthClip, t: number, ahead: number, aside: number): EarthSequencePlace {
  const subject = earthClipSubject(clip, t);
  const position = subject?.position ?? clip.camera(t)?.position ?? [0, 0, 0];
  const heading = subject?.heading ?? 0;
  const x = position[0] + Math.sin(heading) * ahead + Math.cos(heading) * aside;
  const z = position[2] - Math.cos(heading) * ahead + Math.sin(heading) * aside;
  const [longitude, latitude] = worldToWgs84(clip.frame.metersPerUnit, x, z);
  return { latitude, longitude, altitude: 1.7 };
}

/** The shot a beat gets, and the time it holds. */
function beatShot(
  clip: EarthClip,
  beat: EarthClipBeat,
  allowed: (profile: Exclude<EarthReplayProfile, 'cinematic'>) => boolean,
): Placed | undefined {
  const span = earthClipSubject(clip, beat.time)?.size.span ?? 2;
  const end = (seconds: number): number => Math.min(clip.duration, beat.time + seconds);
  switch (beat.kind) {
    case 'impact': {
      if (!allowed('flyby')) return undefined;
      const at = Math.max(0, beat.time - 1);
      const speed = Math.max(5, subjectSpeed(clip, at));
      return {
        at,
        end: end(4),
        shot: {
          kind: 'spectator',
          on: EARTH_CLIP_PLAYER,
          at,
          from: besidePlace(clip, at, speed * 1.2, span + 10),
        },
      };
    }
    case 'takeoff':
    case 'touchdown': {
      if (!allowed('flyby')) return undefined;
      const at = Math.max(0, beat.time - (beat.kind === 'touchdown' ? 4 : 3));
      return {
        at,
        end: end(beat.kind === 'touchdown' ? 2.5 : 3),
        shot: {
          kind: 'spectator',
          on: EARTH_CLIP_PLAYER,
          at,
          from: besidePlace(clip, beat.time, beat.kind === 'touchdown' ? 10 : 25, span / 2 + 30),
        },
      };
    }
    case 'mount':
      return allowed('chase')
        ? { at: beat.time, end: end(3), shot: { kind: 'chase', at: beat.time } }
        : undefined;
    case 'unmount':
      return allowed('orbit')
        ? {
            at: beat.time,
            end: end(3.5),
            shot: { kind: 'orbit', at: beat.time, bearing: orbitStart(clip, beat.time) },
          }
        : undefined;
    case 'turn':
      // The outside of the turn.
      return allowed('chase')
        ? {
            at: beat.time,
            end: end(3),
            shot: { kind: 'chase', at: beat.time, angle: beat.side === 1 ? -70 : 70 },
          }
        : undefined;
    case 'stop':
      return allowed('front')
        ? { at: beat.time, end: end(3.5), shot: { kind: 'chase', at: beat.time, angle: 180 } }
        : undefined;
  }
}

function subjectSpeed(clip: EarthClip, t: number): number {
  const v = earthClipSubject(clip, t)?.velocity;
  return v === undefined ? 0 : Math.hypot(v[0], v[1], v[2]);
}

function orbitStart(clip: EarthClip, t: number): number {
  const subject = earthClipSubject(clip, t);
  return subject === undefined ? 180 : ((subject.heading * 180) / Math.PI + 180) % 360;
}

const PRIORITY: readonly EarthClipBeat['kind'][] = [
  'impact',
  'takeoff',
  'touchdown',
  'unmount',
  'mount',
  'turn',
  'stop',
];

/** A rotation's shot at `at`. */
function fillShot(
  clip: EarthClip,
  rotation: Rotation,
  at: number,
  rand: () => number,
): EarthReplayShot {
  switch (rotation) {
    case 'chase':
      return { kind: 'chase', at };
    case 'side':
      return { kind: 'chase', at, angle: rand() < 0.5 ? 65 : -65 };
    case 'front':
      return { kind: 'chase', at, angle: 180 };
    case 'cockpit':
      return { kind: 'seat', at };
    case 'orbit':
      return { kind: 'orbit', at, bearing: orbitStart(clip, at) };
    case 'flyby':
      return { kind: 'flyby', on: EARTH_CLIP_PLAYER, at };
    case 'recorded':
      return { kind: 'recorded', at };
  }
}

/** The cinematic cut of a clip (see the module comment). */
export function directEarthReplay(
  clip: EarthClip,
  options: EarthCinematicOptions = {},
  range?: EarthClipRange,
): EarthReplayShot[] {
  const duration = clip.duration;
  const minShot = Math.max(1, options.minShot ?? 3);
  const maxShot = Math.max(minShot, options.maxShot ?? 9);
  const cutGap = Math.max(0, Math.min(minShot, options.cutGap ?? 2));
  const allow = new Set(
    options.allow ?? (['cockpit', 'chase', 'front', 'flyby', 'orbit'] as const),
  );
  const allowed = (profile: Exclude<EarthReplayProfile, 'cinematic'>): boolean =>
    allow.has(profile);
  const rand = random(options.seed ?? 1);
  if (duration <= 0) return [{ kind: 'recorded', at: 0 }];

  // The beats' shots first, most important first, where they do not crowd another.
  const beats = analyzeEarthClip(clip).sort(
    (a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind) || a.time - b.time,
  );
  const placed: Placed[] = [];
  for (const beat of beats) {
    const shot = beatShot(clip, beat, allowed);
    if (shot === undefined || shot.end - shot.at < cutGap) continue;
    const crowds = placed.some((p) => shot.at < p.end + cutGap && shot.end > p.at - cutGap);
    if (!crowds) placed.push(shot);
  }
  placed.sort((a, b) => a.at - b.at);

  // The time between, filled by the rotation.
  const shots: Placed[] = [];
  let previous: Rotation | undefined;
  const fill = (from: number, to: number): void => {
    let at = from;
    while (to - at > 1e-6) {
      const left = to - at;
      let length = minShot + rand() * (maxShot - minShot);
      // Never leave a stub shorter than a shot.
      if (left - length < minShot) length = left;
      const kind = earthClipSubjectBody(clip, at)?.kind;
      const rotations = (kind !== undefined ? ROTATIONS[kind] : ROTATIONS.none).filter((r) =>
        allowed(PROFILE_OF[r]),
      );
      const pool: readonly Rotation[] = rotations.length > 0 ? rotations : ['recorded'];
      let pick = pool[Math.floor(rand() * pool.length)] as Rotation;
      if (pick === previous && pool.length > 1) {
        pick = pool[(pool.indexOf(pick) + 1) % pool.length] as Rotation;
      }
      previous = pick;
      shots.push({ at, end: at + length, shot: fillShot(clip, pick, at, rand) });
      at += length;
    }
  };
  let cursor = 0;
  for (const shot of placed) {
    if (shot.at > cursor) fill(cursor, shot.at);
    shots.push(shot);
    previous = undefined;
    cursor = shot.end;
  }
  if (cursor < duration) fill(cursor, duration);

  // No shot shorter than the gap, and no cut within the gap of the range's ends.
  const keep: Placed[] = [];
  for (const shot of shots) {
    const last = keep.at(-1);
    const nearEnd =
      range !== undefined &&
      (Math.abs(shot.at - range.from) < cutGap || Math.abs(shot.at - range.to) < cutGap) &&
      shot.at > range.from - cutGap &&
      shot.at < range.to + cutGap;
    if (last !== undefined && (shot.end - shot.at < cutGap || nearEnd)) {
      last.end = shot.end;
      continue;
    }
    keep.push(shot);
  }
  const out = keep.map((p) => ({ ...p.shot, at: p.at }) as EarthReplayShot);
  if (out.length === 0 || (out[0] as EarthReplayShot).at > 0) out.unshift({ kind: 'chase', at: 0 });
  (out[0] as EarthReplayShot).at = 0;
  return out;
}

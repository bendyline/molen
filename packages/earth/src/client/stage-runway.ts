/**
 * Sequences for an aircraft at a runway (`molen/earth-sequence@1`): a departure (the takeoff roll,
 * rotation, lift-off, gear up and the climb out, watched from beside the runway and then from
 * behind as it climbs away) and an arrival (the final approach on a 3° glide path, the flare, the
 * touchdown and the rollout, followed down final and then watched from the touchdown zone). The
 * view offers them as `view.stage.runwayDeparture` / `runwayArrival`, which find a mapped runway
 * by id and an airliner the packs carry; these functions take the runway's two ends.
 *
 * Profiles are an airliner's: rotation at about 72 m/s (140 kt) at 3° a second to 9° nose up,
 * lift-off a few seconds later, a climb of about 7° flight path at 15° body pitch; an approach at
 * 70 m/s on 3° (some 3.7 m/s down), crossing the threshold at about 15 m, a flare from 9 m to a
 * touchdown some 330 m in, the nose lowered over three seconds and braking to a stop or a taxi.
 * Short runways shrink the profile (lower speeds, harder braking) until lift-off, touchdown and
 * the rollout fit inside the strip with a margin; `speeds` sets a lighter type's own.
 *
 * Keys come every half second (and at each phase change), heading, pitch and roll given, so the
 * path interpolates exactly. On the runway the keys stand on the drawn ground (`datum: 'ground'`);
 * in the air, with `elevation` given, they are heights above the runway's elevation (`datum:
 * 'sea'`), so a climb or a glide path does not follow the hills under it.
 *
 * Related: stage-sequence.ts (the document), airfields.ts (runways, geodesics), stage.ts (the view
 * methods that call these), docs-src/guide/earth-staging.md.
 */

import { compassBearing, destinationPoint, type EarthPlace, haversineDistance } from './airfields';
import {
  EARTH_SEQUENCE_FORMAT,
  type EarthSequenceDoc,
  type EarthSequenceKey,
  type EarthSequenceShot,
} from './stage-sequence';

/** The airliner a runway sequence flies when none is named: the stock pack's A320neo. */
export const STAGE_AIRLINER = 'molen.entities.aircraft.airbus_a320neo';

/** What a runway sequence needs. */
export interface StageRunwayOptions {
  /** The runway's two ends (centreline), and its surface elevation above sea level when known. */
  runway: { ends: readonly [EarthPlace, EarthPlace]; elevation?: number };
  /** The end the takeoff roll starts from (departure) or the end it lands at (arrival); default 0. */
  from?: 0 | 1;
  /** Aircraft entity type (default {@link STAGE_AIRLINER}). */
  type?: string;
  livery?: string;
  /** Length in seconds (default 13 for a departure, 15 for an arrival; 8 to 40). */
  seconds?: number;
  /** The cast member's id (default `aircraft`). */
  id?: string;
  /** Which side of the runway, looking along the movement, the cameras stand (default right). */
  side?: 'left' | 'right';
  /** Meters per second: rotation (departure) and final approach (arrival) speeds of the type. */
  speeds?: { rotate?: number; approach?: number };
  /** Fades through black (default: out at the end of a departure, in at the start of an arrival). */
  fade?: { in?: number; out?: number } | false;
}

const RAD = Math.PI / 180;
/** Seconds between keys. */
const KEY_STEP = 0.5;
/** Integration step, seconds. */
const STEP = 0.05;
/** Meters from the runway end where the roll may begin at the earliest. */
const START_INSET = 30;

const smooth = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const round = (value: number, digits: number): number => {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
};
/** Meters a strip keeps clear past lift-off, touchdown or the stop. */
const marginOf = (length: number): number => Math.max(60, Math.min(300, 0.12 * length));

interface Strip {
  length: number;
  heading: number;
  /** A place `along` meters down the runway from the start end and `lateral` to its right. */
  at(along: number, lateral?: number): EarthPlace;
}

function strip(options: StageRunwayOptions): Strip {
  const from = options.from ?? 0;
  const start = options.runway.ends[from] as EarthPlace;
  const end = options.runway.ends[from === 0 ? 1 : 0] as EarthPlace;
  const length = haversineDistance(start, end);
  if (!(length > 1)) throw new RangeError('A runway needs two distinct ends');
  const heading = compassBearing(start, end);
  return {
    length,
    heading,
    at(along, lateral = 0) {
      const on = destinationPoint(start, heading, along);
      return lateral === 0 ? on : destinationPoint(on, heading + Math.PI / 2, lateral);
    },
  };
}

/** One moment of a profile: where along the strip, how high, how pitched. */
interface Sample {
  t: number;
  along: number;
  height: number;
  pitch: number;
  /** Its height is above the drawn ground (the runway), not above the runway's elevation. */
  ground: boolean;
}

/** Keys from samples: geographic places, the datum for the ground or the air. */
function keysFrom(
  samples: readonly Sample[],
  runway: Strip,
  elevation: number | undefined,
  extra: (sample: Sample, index: number) => Partial<EarthSequenceKey>,
): EarthSequenceKey[] {
  return samples.map((sample, index) => {
    const place = runway.at(sample.along);
    const air = !sample.ground && elevation !== undefined;
    return {
      t: round(sample.t, 3),
      latitude: round(place.latitude, 8),
      longitude: round(place.longitude, 8),
      altitude: round(air ? (elevation as number) + sample.height : sample.height, 2),
      datum: air ? 'sea' : 'ground',
      heading: round(runway.heading / RAD, 3),
      pitch: round(sample.pitch, 2),
      roll: 0,
      ...extra(sample, index),
    };
  });
}

/** Keep the samples on the key grid and at the phase changes. */
function onGrid(t: number, marks: readonly number[]): boolean {
  if (marks.some((mark) => Math.abs(t - mark) < STEP / 2)) return true;
  const k = t / KEY_STEP;
  return Math.abs(k - Math.round(k)) < STEP / (2 * KEY_STEP);
}

function seconds(options: StageRunwayOptions, fallback: number): number {
  return Math.max(8, Math.min(40, options.seconds ?? fallback));
}

function fadeOf(
  options: StageRunwayOptions,
  fallback: { in?: number; out?: number },
): EarthSequenceDoc['fade'] | undefined {
  if (options.fade === false) return undefined;
  return options.fade ?? fallback;
}

/**
 * A departure: an aircraft rolling down the runway from end `from`, rotating, lifting off and
 * climbing out with its gear coming up, about 13 s. Markers `rotate` and `liftoff`.
 */
export function runwayDepartureSequence(options: StageRunwayOptions): EarthSequenceDoc {
  const runway = strip(options);
  const total = seconds(options, 13);
  const id = options.id ?? 'aircraft';
  const side = options.side === 'left' ? -1 : 1;
  const accel = 2;
  const rotateSeconds = 3;
  const liftoffPitch = 9;
  const climbPitch = 15;
  const climbAngle = 7 * RAD;
  const tRotate = Math.max(2, Math.min(total - 5, 0.45 * total));
  const tLiftoff = tRotate + rotateSeconds;
  const margin = marginOf(runway.length);
  // The fastest profile (scale of the rotation speed) whose lift-off fits the strip.
  const plan = (scale: number) => {
    const vr = (options.speeds?.rotate ?? 72) * scale;
    const v0 = Math.max(0, vr - accel * tRotate);
    const before = v0 * tRotate + 0.5 * accel * tRotate * tRotate;
    const rotating = vr * rotateSeconds + 0.5 * accel * rotateSeconds * rotateSeconds;
    // Where an airliner would be at v0 rolling from the threshold, or as far in as the strip allows.
    const natural = START_INSET + (v0 * v0) / (2 * accel) + before;
    const rotateAt = Math.min(natural, runway.length - margin - rotating);
    return { vr, v0, rotateAt, startAt: rotateAt - before };
  };
  let chosen = plan(1);
  for (let scale = 1; scale >= 0.3 - 1e-9; scale -= 0.05) {
    chosen = plan(scale);
    if (chosen.startAt >= START_INSET) break;
  }
  if (chosen.startAt < START_INSET) {
    const shift = START_INSET - chosen.startAt;
    chosen = { ...chosen, startAt: START_INSET, rotateAt: chosen.rotateAt + shift };
  }
  const { vr, v0, startAt } = chosen;
  const samples: Sample[] = [];
  let along = startAt;
  let height = 0;
  let speed = v0;
  let liftoffAlong = 0;
  let liftoffSpeed = vr;
  for (let step = 0; step * STEP <= total + 1e-9; step++) {
    const t = step * STEP;
    let pitch = 0;
    let ground = true;
    if (t < tRotate) speed = v0 + accel * t;
    else if (t < tLiftoff) {
      speed = vr + accel * (t - tRotate);
      pitch = liftoffPitch * smooth((t - tRotate) / rotateSeconds);
    } else {
      if (liftoffAlong === 0) {
        liftoffAlong = along;
        liftoffSpeed = speed;
      }
      ground = false;
      const since = t - tLiftoff;
      speed = Math.min(liftoffSpeed + 8, liftoffSpeed + since);
      pitch = liftoffPitch + (climbPitch - liftoffPitch) * smooth(since / 3);
    }
    const gamma = ground ? 0 : climbAngle * smooth((t - tLiftoff) / 3);
    if (onGrid(t, [tRotate, tLiftoff])) samples.push({ t, along, height, pitch, ground });
    along += speed * Math.cos(gamma) * STEP;
    height += speed * Math.sin(gamma) * STEP;
  }
  const gearUp = tLiftoff + 3;
  const path = keysFrom(samples, runway, options.runway.elevation, (sample, index) => ({
    ...(index === 0 ? { gear: 'down' as const, flaps: 0.35, throttle: 1 } : {}),
    ...(Math.abs(sample.t - gearUp) < KEY_STEP / 2 ? { gear: 'up' as const } : {}),
  }));
  // Beside the runway as it rolls past, beside it again where it rotates and lifts off, then
  // ahead of where it climbs out: it climbs past that camera and away.
  const alongAt = (t: number): number => {
    const next = samples.findIndex((sample) => sample.t >= t);
    if (next <= 0) return samples[0]?.along ?? startAt;
    const a = samples[next - 1] as Sample;
    const b = samples[next] as Sample;
    return a.along + ((b.along - a.along) * (t - a.t)) / (b.t - a.t);
  };
  const spectator = (at: number, distance: number, lateral: number): EarthSequenceShot => {
    const place = runway.at(distance, side * lateral);
    return {
      at: round(at, 3),
      kind: 'spectator',
      on: id,
      from: {
        latitude: round(place.latitude, 8),
        longitude: round(place.longitude, 8),
        altitude: 3,
      },
    };
  };
  const rolling = Math.max(1, tRotate - 1);
  const climbing = Math.min(total - 1, tLiftoff + 1.5);
  const shots: EarthSequenceShot[] = [
    spectator(0, alongAt(rolling * 0.6), 55),
    spectator(rolling, liftoffAlong - 30, 75),
    spectator(climbing, liftoffAlong + 160, 60),
  ];
  const fade = fadeOf(options, { out: 0.8 });
  return {
    format: EARTH_SEQUENCE_FORMAT,
    name: 'Runway departure',
    length: total,
    ...(fade !== undefined ? { fade } : {}),
    cast: [
      {
        id,
        type: options.type ?? STAGE_AIRLINER,
        ...(options.livery !== undefined ? { livery: options.livery } : {}),
        path,
      },
    ],
    shots,
    markers: [
      { at: round(tRotate, 3), name: 'rotate' },
      { at: round(tLiftoff, 3), name: 'liftoff' },
    ],
  };
}

/**
 * An arrival: an aircraft on final approach to end `from`, flaring, touching down in the
 * touchdown zone and rolling out, about 15 s. Markers `flare` and `touchdown`.
 */
export function runwayArrivalSequence(options: StageRunwayOptions): EarthSequenceDoc {
  const runway = strip(options);
  const total = seconds(options, 15);
  const id = options.id ?? 'aircraft';
  const side = options.side === 'left' ? -1 : 1;
  const glide = 3 * RAD;
  const flareSeconds = 3;
  const tTouchdown = Math.max(5, Math.min(total - 3, 0.6 * total));
  const tFlare = tTouchdown - flareSeconds;
  const margin = marginOf(runway.length);
  const aim = Math.min(300, 0.25 * runway.length);
  const plan = (scale: number) => {
    const approach = (options.speeds?.approach ?? 70) * scale;
    const flareHeight = 9 * Math.max(0.5, scale);
    const flareAt = aim - flareHeight / Math.tan(glide);
    const touchdownSpeed = 0.95 * approach;
    const touchdownAt = flareAt + ((approach + touchdownSpeed) / 2) * flareSeconds;
    const room = runway.length - margin - touchdownAt;
    const braking = room > 0 ? (touchdownSpeed * touchdownSpeed) / (2 * room) : Infinity;
    return { approach, flareHeight, flareAt, touchdownSpeed, touchdownAt, room, braking };
  };
  let chosen = plan(1);
  for (let scale = 1; scale >= 0.3 - 1e-9; scale -= 0.05) {
    chosen = plan(scale);
    if (chosen.room > 0 && chosen.braking <= 4) break;
  }
  const { approach, flareHeight, flareAt, touchdownSpeed, touchdownAt, room } = chosen;
  // Spoilers and brakes: at least the profile's own, and enough to stop inside the strip.
  const braking = Math.max(2.5, Math.min(5, chosen.braking));
  const descent = approach * Math.tan(glide);
  const samples: Sample[] = [];
  let along = flareAt - approach * tFlare;
  let speed = approach;
  let stopped = false;
  for (let step = 0; step * STEP <= total + 1e-9; step++) {
    const t = step * STEP;
    let height = 0;
    let pitch = 0;
    let ground = true;
    if (t < tFlare) {
      ground = false;
      speed = approach;
      height = flareHeight + (flareAt - along) * Math.tan(glide);
      pitch = 2.5;
    } else if (t < tTouchdown) {
      // Over the runway: heights above its drawn surface, so the wheels meet it.
      const s = (t - tFlare) / flareSeconds;
      speed = approach + (touchdownSpeed - approach) * s;
      // A Hermite from the glide's sink rate to a firm-but-kind 0.8 m/s at the ground.
      const s2 = s * s;
      const s3 = s2 * s;
      height =
        (2 * s3 - 3 * s2 + 1) * flareHeight +
        (s3 - 2 * s2 + s) * flareSeconds * -descent +
        (s3 - s2) * flareSeconds * -0.8;
      pitch = 2.5 + 3 * smooth(s);
    } else {
      const since = t - tTouchdown;
      pitch = 5.5 * (1 - smooth(since / 3));
      if (!stopped) {
        const decel = since < 1.5 ? 1 : braking;
        speed = Math.max(0, speed - decel * STEP);
        if (along >= touchdownAt + room - 1 || speed === 0) {
          stopped = true;
          speed = 0;
        }
      }
    }
    if (onGrid(t, [tFlare, tTouchdown])) samples.push({ t, along, height, pitch, ground });
    if (t < tTouchdown) along += speed * STEP;
    else if (!stopped) along += speed * STEP;
  }
  const throttleAt = (t: number): number | undefined =>
    Math.abs(t) < 1e-6
      ? 0.45
      : Math.abs(t - (tFlare + 1)) < KEY_STEP / 2
        ? 0.1
        : Math.abs(t - (tTouchdown + 1)) < KEY_STEP / 2
          ? 0.5
          : Math.abs(t - (tTouchdown + 5)) < KEY_STEP / 2
            ? 0.15
            : undefined;
  const path = keysFrom(samples, runway, options.runway.elevation, (sample, index) => {
    const throttle = throttleAt(sample.t);
    return {
      ...(index === 0 ? { gear: 'down' as const, flaps: 1 } : {}),
      ...(throttle !== undefined ? { throttle } : {}),
    };
  });
  const watch = runway.at(touchdownAt + 40, side * 75);
  const cut = Math.max(1, tFlare - 0.5);
  const shots: EarthSequenceShot[] = [
    { at: 0, kind: 'follow', on: id, distance: 75, height: 6, angle: 20 },
    {
      at: round(cut, 3),
      kind: 'spectator',
      on: id,
      from: {
        latitude: round(watch.latitude, 8),
        longitude: round(watch.longitude, 8),
        altitude: 3,
      },
    },
  ];
  const fade = fadeOf(options, { in: 0.8 });
  return {
    format: EARTH_SEQUENCE_FORMAT,
    name: 'Runway arrival',
    length: total,
    ...(fade !== undefined ? { fade } : {}),
    cast: [
      {
        id,
        type: options.type ?? STAGE_AIRLINER,
        ...(options.livery !== undefined ? { livery: options.livery } : {}),
        path,
      },
    ],
    shots,
    markers: [
      { at: round(tFlare, 3), name: 'flare' },
      { at: round(tTouchdown, 3), name: 'touchdown' },
    ],
  };
}

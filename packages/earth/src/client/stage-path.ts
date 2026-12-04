/**
 * A cast member's keyframed path (`molen/earth-sequence@1`) evaluated in the Earth view's metric
 * world frame: where it is at a second, which way it points, how fast it goes, and the switches it
 * has set (gear, flaps, throttle, lights).
 *
 * Keys are projected into the frame with the view's `toWorld` and joined by monotone cubic
 * Hermite curves (Fritsch–Carlson), so a key every second or so moves smoothly through changes of
 * speed and never overshoots: a takeoff roll accelerates without the speed stepping at each key,
 * and a path that runs level along the ground never dips under it between keys. Altitudes carry a
 * datum. Between two `ground` keys the member rides the drawn ground plus its interpolated height,
 * however the terrain runs; elsewhere the keys' absolute altitudes (ground under each key added
 * where it is the datum) are interpolated, so a climb from the runway to a height above sea level
 * is one smooth curve. Heading, pitch and roll are interpolated between the keys that give them
 * (headings unwrapped the short way round); a path that never gives one follows its own motion:
 * heading along the ground track, pitch along the climb, roll into turns as a coordinated turn
 * banks (in the air only).
 *
 * Pure: it sees the world only through `StagePathFrame`, so tests evaluate it without a view.
 * Related: stage-sequence.ts (the document), stage-cast.ts (draws a pose), stage.ts (plays it).
 */

import type { AircraftLightGroup } from '@bendyline/molen-schema';
import type { EarthSequenceCast, EarthSequenceKey } from './stage-sequence';

/** The view's frame as a path sees it. */
export interface StagePathFrame {
  /** Latitude/longitude to world X/Z (meters). */
  toWorld(latitude: number, longitude: number): [number, number];
  /** The drawn ground's height at world X/Z, or undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
}

/** A cast member at one moment. Angles are radians; headings compass (0 north, clockwise). */
export interface StagePose {
  /** World meters: the reference point of the path (an aircraft's main wheels). */
  position: [number, number, number];
  heading: number;
  /** Nose up. */
  pitch: number;
  /** Right wing down. */
  roll: number;
  /** World meters per second. */
  velocity: [number, number, number];
  /** Meters per second along the path. */
  speed: number;
  /** Meters above the drawn ground, when it is known there. */
  height: number | undefined;
  /** Gear selected down. */
  gearDown: boolean;
  /** Flap setting asked for, 0..1. */
  flaps: number;
  /** Engine power, 0..1. */
  throttle: number;
  /** Light switches the keys set so far; the rest are the crew's (automatic). */
  lights: Partial<Record<AircraftLightGroup, boolean>>;
}

/** A member's path, ready to evaluate: see the file comment. */
export interface StagePath {
  /** Seconds of its first and last key: it is drawn between them. */
  readonly start: number;
  readonly end: number;
  /** Its pose at `t` seconds (held at the ends). */
  at(t: number): StagePose;
}

const RAD = Math.PI / 180;
const G = 9.81;
/** Throttle where no key gives one: a cruise setting, propellers and fans turning. */
const DEFAULT_THROTTLE = 0.7;
/** The most a derived turn banks, radians. */
const MAX_DERIVED_ROLL = 35 * RAD;
/** Below this height (m) over the ground nothing banks into a turn: it is on its wheels. */
const BANK_ABOVE = 3;

/** A monotone cubic through (t, y) points: value and slope at a time, held flat past the ends. */
export interface MonotoneCurve {
  value(t: number): number;
  slope(t: number): number;
}

/** Fritsch–Carlson monotone cubic Hermite interpolation through strictly increasing `ts`. */
export function monotoneCurve(ts: readonly number[], ys: readonly number[]): MonotoneCurve {
  const n = ts.length;
  if (n === 0) return { value: () => 0, slope: () => 0 };
  if (n === 1) {
    const only = ys[0] as number;
    return { value: () => only, slope: () => 0 };
  }
  const secants: number[] = [];
  for (let k = 0; k < n - 1; k++)
    secants.push(
      ((ys[k + 1] as number) - (ys[k] as number)) / ((ts[k + 1] as number) - (ts[k] as number)),
    );
  const m: number[] = new Array(n).fill(0);
  m[0] = secants[0] as number;
  m[n - 1] = secants[n - 2] as number;
  for (let k = 1; k < n - 1; k++) {
    const a = secants[k - 1] as number;
    const b = secants[k] as number;
    m[k] = a * b > 0 ? (a + b) / 2 : 0;
  }
  for (let k = 0; k < n - 1; k++) {
    const d = secants[k] as number;
    if (d === 0) {
      m[k] = 0;
      m[k + 1] = 0;
      continue;
    }
    const alpha = (m[k] as number) / d;
    const beta = (m[k + 1] as number) / d;
    const s = alpha * alpha + beta * beta;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      m[k] = tau * alpha * d;
      m[k + 1] = tau * beta * d;
    }
  }
  const segment = (t: number): number => {
    let lo = 0;
    let hi = n - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((ts[mid] as number) <= t) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  return {
    value(t) {
      if (t <= (ts[0] as number)) return ys[0] as number;
      if (t >= (ts[n - 1] as number)) return ys[n - 1] as number;
      const k = segment(t);
      const t0 = ts[k] as number;
      const h = (ts[k + 1] as number) - t0;
      const s = (t - t0) / h;
      const s2 = s * s;
      const s3 = s2 * s;
      return (
        (2 * s3 - 3 * s2 + 1) * (ys[k] as number) +
        (s3 - 2 * s2 + s) * h * (m[k] as number) +
        (-2 * s3 + 3 * s2) * (ys[k + 1] as number) +
        (s3 - s2) * h * (m[k + 1] as number)
      );
    },
    slope(t) {
      if (t <= (ts[0] as number) || t >= (ts[n - 1] as number)) return 0;
      const k = segment(t);
      const t0 = ts[k] as number;
      const h = (ts[k + 1] as number) - t0;
      const s = (t - t0) / h;
      const s2 = s * s;
      return (
        ((6 * s2 - 6 * s) * (ys[k] as number)) / h +
        (3 * s2 - 4 * s + 1) * (m[k] as number) +
        ((-6 * s2 + 6 * s) * (ys[k + 1] as number)) / h +
        (3 * s2 - 2 * s) * (m[k + 1] as number)
      );
    },
  };
}

/** The keys that give a channel, as a curve; undefined when none does. */
function channel(
  keys: readonly EarthSequenceKey[],
  read: (key: EarthSequenceKey) => number | undefined,
  unwrap = false,
): MonotoneCurve | undefined {
  const ts: number[] = [];
  const ys: number[] = [];
  for (const key of keys) {
    const value = read(key);
    if (value === undefined) continue;
    let y = value;
    const previous = ys.at(-1);
    // The short way round: 350 to 10 degrees turns 20, not 340.
    if (unwrap && previous !== undefined)
      y = previous + ((((y - previous) % 360) + 540) % 360) - 180;
    ts.push(key.t);
    ys.push(y);
  }
  return ts.length > 0 ? monotoneCurve(ts, ys) : undefined;
}

/** The last value a key at or before `t` set, else `fallback`. */
function stepped<T>(
  keys: readonly EarthSequenceKey[],
  t: number,
  read: (key: EarthSequenceKey) => T | undefined,
  fallback: T,
): T {
  let value = fallback;
  for (const key of keys) {
    if (key.t > t) break;
    const set = read(key);
    if (set !== undefined) value = set;
  }
  return value;
}

/** Each switch as the last key at or before `t` that set it left it. */
function lightsAt(
  keys: readonly EarthSequenceKey[],
  t: number,
): Partial<Record<AircraftLightGroup, boolean>> {
  const lights: Partial<Record<AircraftLightGroup, boolean>> = {};
  for (const key of keys) {
    if (key.t > t) break;
    Object.assign(lights, key.lights);
  }
  return lights;
}

const compass = (radians: number): number => {
  const wrapped = radians % (2 * Math.PI);
  return wrapped < 0 ? wrapped + 2 * Math.PI : wrapped;
};

/** Build a member's path in a frame (see the file comment). */
export function createStagePath(member: EarthSequenceCast, frame: StagePathFrame): StagePath {
  const keys = member.path;
  const ts = keys.map((key) => key.t);
  const projected = keys.map((key) => frame.toWorld(key.latitude, key.longitude));
  const xs = monotoneCurve(
    ts,
    projected.map(([x]) => x),
  );
  const zs = monotoneCurve(
    ts,
    projected.map(([, z]) => z),
  );
  const onGround = keys.map((key) => (key.datum ?? member.datum ?? 'ground') === 'ground');
  const altitudes = keys.map((key) => key.altitude ?? 0);
  /** Ground under each key once known (sampled again until it is). */
  const groundAtKey: Array<number | undefined> = keys.map(() => undefined);
  let lastGround: number | undefined;
  let curves: { absolute: MonotoneCurve; height: MonotoneCurve; known: number } | undefined;
  /** The altitude curves, rebuilt when the ground under another key becomes known. */
  const altitudeCurves = (): { absolute: MonotoneCurve; height: MonotoneCurve } => {
    let known = 0;
    for (let i = 0; i < keys.length; i++) {
      if (groundAtKey[i] === undefined) {
        const [x, z] = projected[i] as [number, number];
        groundAtKey[i] = frame.groundHeight(x, z);
      }
      if (groundAtKey[i] !== undefined) known++;
    }
    if (curves !== undefined && curves.known === known) return curves;
    const fallback = groundAtKey.find((value) => value !== undefined) ?? lastGround ?? 0;
    const ground = (i: number): number => groundAtKey[i] ?? fallback;
    const absolute = monotoneCurve(
      ts,
      altitudes.map((value, i) => (onGround[i] ? ground(i) + value : value)),
    );
    const height = monotoneCurve(
      ts,
      altitudes.map((value, i) => (onGround[i] ? value : value - ground(i))),
    );
    curves = { absolute, height, known };
    return curves;
  };
  const heading = channel(keys, (key) => key.heading, true);
  const pitch = channel(keys, (key) => key.pitch);
  const roll = channel(keys, (key) => key.roll);
  const throttle = channel(keys, (key) => key.throttle);
  const start = ts[0] as number;
  const end = ts.at(-1) as number;
  /** The segment index `t` falls in (the last for the end). */
  const segmentOf = (t: number): number => {
    let k = 0;
    while (k < ts.length - 2 && (ts[k + 1] as number) <= t) k++;
    return k;
  };
  const positionAt = (t: number): [number, number, number] => {
    const x = xs.value(t);
    const z = zs.value(t);
    const { absolute, height } = altitudeCurves();
    let y: number;
    const k = segmentOf(t);
    const groundSegment =
      keys.length === 1
        ? (onGround[0] as boolean)
        : onGround[k] === true && onGround[k + 1] === true;
    if (groundSegment) {
      const ground = frame.groundHeight(x, z);
      if (ground !== undefined) lastGround = ground;
      y = (ground ?? lastGround ?? absolute.value(t) - height.value(t)) + height.value(t);
    } else y = absolute.value(t);
    return [x, y, z];
  };
  /** Derived headings hold their last value while the member stands still. */
  let derivedHeading: number | undefined;
  const travelHeading = (vx: number, vz: number): number | undefined =>
    Math.hypot(vx, vz) > 0.5 ? compass(Math.atan2(vx, -vz)) : undefined;
  // A standing start faces the way it will go.
  for (let i = 1; i < projected.length && derivedHeading === undefined; i++) {
    const [ax, az] = projected[i - 1] as [number, number];
    const [bx, bz] = projected[i] as [number, number];
    if (Math.hypot(bx - ax, bz - az) > 0.01)
      derivedHeading = compass(Math.atan2(bx - ax, -(bz - az)));
  }
  return {
    start,
    end,
    at(t) {
      const time = Math.max(start, Math.min(end, t));
      const position = positionAt(time);
      const h = 0.05;
      const before = positionAt(Math.max(start, time - h));
      const after = positionAt(Math.min(end, time + h));
      const span = Math.max(1e-6, Math.min(end, time + h) - Math.max(start, time - h));
      const velocity: [number, number, number] =
        end > start
          ? [
              (after[0] - before[0]) / span,
              (after[1] - before[1]) / span,
              (after[2] - before[2]) / span,
            ]
          : [0, 0, 0];
      const horizontal = Math.hypot(velocity[0], velocity[2]);
      const speed = Math.hypot(horizontal, velocity[1]);
      const ground = frame.groundHeight(position[0], position[2]);
      const height = ground === undefined ? undefined : position[1] - ground;
      let facing: number;
      if (heading !== undefined) facing = compass(heading.value(time) * RAD);
      else {
        derivedHeading = travelHeading(velocity[0], velocity[2]) ?? derivedHeading ?? 0;
        facing = derivedHeading;
      }
      const nose =
        pitch !== undefined
          ? pitch.value(time) * RAD
          : horizontal > 1
            ? Math.atan2(velocity[1], horizontal)
            : 0;
      let bank = 0;
      if (roll !== undefined) bank = roll.value(time) * RAD;
      else if (heading === undefined && (height ?? 0) > BANK_ABOVE && horizontal > 5) {
        // A coordinated turn: tan(bank) = v ω / g, from the ground track's turn rate.
        const ahead = positionAt(Math.min(end, time + 0.5));
        const behind = positionAt(Math.max(start, time - 0.5));
        const a = travelHeading(position[0] - behind[0], position[2] - behind[2]);
        const b = travelHeading(ahead[0] - position[0], ahead[2] - position[2]);
        if (a !== undefined && b !== undefined) {
          const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 0.5;
          bank = Math.max(
            -MAX_DERIVED_ROLL,
            Math.min(MAX_DERIVED_ROLL, Math.atan((horizontal * turn) / G)),
          );
        }
      }
      return {
        position,
        heading: facing,
        pitch: nose,
        roll: bank,
        velocity,
        speed,
        height,
        gearDown: stepped(keys, time, (key) => key.gear, 'down') === 'down',
        flaps: stepped(keys, time, (key) => key.flaps, 0),
        throttle:
          throttle !== undefined
            ? Math.max(0, Math.min(1, throttle.value(time)))
            : DEFAULT_THROTTLE,
        lights: lightsAt(keys, time),
      };
    },
  };
}

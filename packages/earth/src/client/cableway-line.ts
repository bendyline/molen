/**
 * The arithmetic of a cableway: where its towers stand, how its ropes hang between them, and where
 * each chair or cabin is at a moment. Pure: numbers in, numbers out, in meters and seconds.
 *
 * The line is a plan of straight pieces from the first station to the last, measured by `d`, meters
 * from the first. The rope runs level through each station (`TERMINAL` meters), then from tower to
 * tower, hanging between them as a parabola. Two ropes run side by side, `gauge` apart: carriers go
 * out on the right of the line and come back on its left. On a chairlift or gondola they go round a
 * wheel at each end and never stop, slowing down through the stations where they are let go of the
 * rope (`cablewayLoop`). A tram has two cabins, one on each rope, which pass each other half way and
 * wait at the stations (`tramShuttle`).
 *
 * A timetable gives a carrier's place on its way (`s`) for a time, and the way back from a place to
 * a time. Carriers are the same timetable at offsets even in time, not in distance, so they close up
 * through a station as they slow down and never meet.
 *
 * Related: cableways.ts (`view.cableways`: draws the line and carries riders),
 * test/cableway-line.test.ts, the guide (docs-src/guide/cableways.md).
 *
 * Gotchas:
 * - World +X is east and +Z south. A direction along the line is a unit [x, z]; its right is
 *   [-z, x].
 * - Rope heights are absolute. Supports hold the ground they were given, so a caller that learns of
 *   finer ground works the ropes out again.
 */

/** Meters of level rope through a station, from its end of the line. */
export const TERMINAL = 9;
/** Meters over which carriers slow down before, and speed up after, a station's level rope. */
const RAMP = 16;
/** Meters from a station's level rope to the tower just outside it. */
const FIRST_TOWER = 20;
/** Meters from a station within which the rope may come down toward the ground. */
const APPROACH = 40;
/** Meters between ground samples along the line, for clearance. */
export const CLEARANCE_STEP = 12;

export interface CablewayPlan {
  /** Corners of the line, world X/Z. */
  points: readonly (readonly [number, number])[];
  /** Distance of each corner from the first. */
  at: readonly number[];
  length: number;
}

export function cablewayPlan(points: readonly (readonly [number, number])[]): CablewayPlan {
  const at = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1] as readonly [number, number];
    const [bx, bz] = points[i] as readonly [number, number];
    at.push((at[i - 1] as number) + Math.hypot(bx - ax, bz - az));
  }
  return { points, at, length: at[at.length - 1] as number };
}

/** Where `d` is on the plan, and the unit direction of the line there. */
export function planAt(
  plan: CablewayPlan,
  d: number,
): { x: number; z: number; dx: number; dz: number } {
  let i = 1;
  while (i < plan.points.length - 1 && d > (plan.at[i] as number)) i++;
  const [ax, az] = plan.points[i - 1] as readonly [number, number];
  const [bx, bz] = plan.points[i] as readonly [number, number];
  const from = plan.at[i - 1] as number;
  const span = (plan.at[i] as number) - from || 1;
  const [dx, dz] = [(bx - ax) / span, (bz - az) / span];
  const along = d - from;
  return { x: ax + dx * along, z: az + dz * along, dx, dz };
}

/** A place the rope rests on: a tower, or an end of a station's level rope. */
export interface CablewaySupport {
  d: number;
  station: boolean;
}

/**
 * Supports along a line: the two stations' level ropes, and towers either where they are given
 * (meters from the first station) or evenly, no more than `spacing` apart, the first and last just
 * outside the stations. A line of one span or less has none.
 */
export function cablewaySupports(
  length: number,
  spacing: number,
  towers?: readonly number[],
): CablewaySupport[] {
  const [from, to] = [TERMINAL, length - TERMINAL];
  const between =
    towers !== undefined
      ? [...towers].filter((d) => d > from + 4 && d < to - 4).sort((a, b) => a - b)
      : to - from <= spacing
        ? []
        : (() => {
            const [first, last] = [from + FIRST_TOWER, to - FIRST_TOWER];
            const spans = Math.max(1, Math.ceil((last - first) / spacing));
            return Array.from(
              { length: spans + 1 },
              (_, i) => first + ((last - first) * i) / spans,
            );
          })();
  const station = (d: number): CablewaySupport => ({ d, station: true });
  return [
    station(0),
    station(from),
    ...between.map((d) => ({ d, station: false })),
    station(to),
    station(length),
  ];
}

/** The most a rope hangs in the middle of a span, as a share of it: longer spans are pulled tighter. */
const MOST_SAG = 0.07;

/** How far a rope hangs below the line between its supports, `f` of the way over a span. */
export function ropeSag(span: number, f: number, slack: number): number {
  return Math.min((span * span) / (8 * slack), span * MOST_SAG) * 4 * f * (1 - f);
}

export interface CablewayRope {
  supports: readonly CablewaySupport[];
  /** The rope's height at each support. */
  heights: readonly number[];
  /** Meters: the radius a span's hang is a part of. Larger is tighter. */
  slack: number;
}

/** The rope's height over the sea at `d`. */
export function ropeAt(rope: CablewayRope, d: number): number {
  const { supports, heights } = rope;
  const last = supports.length - 1;
  let i = 1;
  while (i < last && d > (supports[i] as CablewaySupport).d) i++;
  const from = supports[i - 1] as CablewaySupport;
  const to = supports[i] as CablewaySupport;
  const span = to.d - from.d || 1;
  const f = Math.min(1, Math.max(0, (d - from.d) / span));
  const chord = (heights[i - 1] as number) * (1 - f) + (heights[i] as number) * f;
  return from.station && to.station && (i === 1 || i === last)
    ? chord
    : chord - ropeSag(span, f, rope.slack);
}

export interface RopeRules {
  /** The rope over the ground at a tower. */
  height: number;
  /** The least the rope may be over the ground anywhere between stations. */
  clearance: number;
  slack: number;
}

/**
 * Hang the rope: each tower `height` over its own ground, and higher where the ground between two
 * towers comes nearer than `clearance`. `stations` are the rope's heights through the two stations.
 * `ground` is the ground at `d`; undefined counts as no obstacle (it has not streamed).
 */
export function hangRope(
  supports: readonly CablewaySupport[],
  stations: readonly [number, number],
  ground: (d: number) => number | undefined,
  rules: RopeRules,
): CablewayRope {
  const middle = (supports[supports.length - 1] as CablewaySupport).d / 2;
  const heights = supports.map(({ d, station }) =>
    station
      ? stations[d < middle ? 0 : 1]
      : (ground(d) ?? stations[0] + ((stations[1] - stations[0]) * d) / (middle * 2)) +
        rules.height,
  );
  const rope: CablewayRope = { supports, heights, slack: rules.slack };
  // A tower can only be raised, so a few passes settle: each lifts the towers beside the worst
  // place of a span by what is missing there, more on the nearer one.
  for (let pass = 0; pass < 6; pass++) {
    let raised = false;
    for (let i = 1; i < supports.length; i++) {
      const from = supports[i - 1] as CablewaySupport;
      const to = supports[i] as CablewaySupport;
      if (from.station && to.station) continue;
      const span = to.d - from.d;
      const steps = Math.max(1, Math.ceil(span / CLEARANCE_STEP));
      for (let step = 0; step <= steps; step++) {
        const d = from.d + (span * step) / steps;
        const floor = ground(d);
        if (floor === undefined) continue;
        // Coming down into a station the rope nears the ground, so less is asked of it there.
        const near = Math.min(d, middle * 2 - d) - TERMINAL;
        const wanted = rules.clearance * Math.min(1, Math.max(0, near) / APPROACH);
        const missing = floor + wanted - ropeAt(rope, d);
        if (missing <= 0.05) continue;
        const f = (d - from.d) / span;
        const lift = (index: number, share: number, station: boolean): void => {
          if (!station) heights[index] = (heights[index] as number) + missing * share;
        };
        // Raising both ends by `m` raises the rope by `m`; with one end fixed the other does more.
        if (from.station) lift(i, 1 / Math.max(0.35, f), false);
        else if (to.station) lift(i - 1, 1 / Math.max(0.35, 1 - f), false);
        else {
          lift(i - 1, 1, false);
          lift(i, 1, false);
        }
        raised = true;
      }
    }
    if (!raised) break;
  }
  return rope;
}

/** Meters between the heights a funicular's track is laid at. */
const TRACK_STEP = 6;

/**
 * A funicular's track: level through the stations, and between them near the ground but smoother
 * than it. It never cuts into the ground (nothing here can move that), so it crosses a dip on a
 * trestle. The same shape as a rope, with a support every few meters and no hang.
 */
export function layTrack(
  length: number,
  stations: readonly [number, number],
  ground: (d: number) => number | undefined,
  over: number,
): CablewayRope {
  const count = Math.max(2, Math.round((length - 2 * TERMINAL) / TRACK_STEP));
  const inner = Array.from({ length: count + 1 }, (_, i): CablewaySupport => {
    const d = TERMINAL + ((length - 2 * TERMINAL) * i) / count;
    return { d, station: i === 0 || i === count };
  });
  const supports = [{ d: 0, station: true }, ...inner, { d: length, station: true }];
  const last = supports.length - 1;
  const fixed = (i: number): number | undefined =>
    i <= 1 ? stations[0] : i >= last - 1 ? stations[1] : undefined;
  const floor = supports.map(({ d }) => {
    const heights = [-0.5, 0, 0.5].flatMap((step) => ground(d + step * TRACK_STEP) ?? []);
    return heights.length === 0 ? undefined : Math.max(...heights) + over;
  });
  let heights = supports.map(
    ({ d }, i) => fixed(i) ?? floor[i] ?? stations[0] + ((stations[1] - stations[0]) * d) / length,
  );
  // Each pass draws the track toward the middle of its neighbors and holds it over the ground, so
  // the bumps of the ground go and its long shape stays.
  for (let pass = 0; pass < 60; pass++) {
    const from = heights;
    heights = from.map(
      (height, i) =>
        fixed(i) ??
        Math.max(
          floor[i] ?? Number.NEGATIVE_INFINITY,
          height / 2 + ((from[i - 1] as number) + (from[i + 1] as number)) / 4,
        ),
    );
  }
  return { supports, heights, slack: Number.POSITIVE_INFINITY };
}

/**
 * How far the two carriages of a funicular stand apart at `d`, 0 to 1 of the passing loop's width:
 * one track all the way but for the middle, where they pass.
 */
export function passingShare(length: number, d: number): number {
  const reach = Math.min(34, length / 4);
  const flat = reach * 0.4;
  const f = Math.min(1, Math.max(0, (reach - Math.abs(d - length / 2)) / (reach - flat)));
  return f * f * (3 - 2 * f);
}

/** A carrier's way: its place `s` at each time of one round, both rising. */
export interface CablewayTimetable {
  /** Seconds of one round. */
  period: number;
  times: readonly number[];
  places: readonly number[];
}

function interpolate(from: readonly number[], to: readonly number[], value: number): number {
  let low = 0;
  let high = from.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((from[middle] as number) <= value) low = middle;
    else high = middle;
  }
  const [a, b] = [from[low] as number, from[high] as number];
  const f = b > a ? Math.min(1, Math.max(0, (value - a) / (b - a))) : 0;
  return (to[low] as number) + ((to[high] as number) - (to[low] as number)) * f;
}

const wrap = (value: number, round: number): number => ((value % round) + round) % round;

/** The place on its way of a carrier whose round began `t` seconds ago. */
export function placeAt(table: CablewayTimetable, t: number): number {
  return interpolate(table.times, table.places, wrap(t, table.period));
}

/** Seconds into a round at which a carrier first reaches a place. */
export function timeOf(table: CablewayTimetable, place: number): number {
  return interpolate(table.places, table.times, place);
}

/** Meters of a whole loop: out, round the far wheel, back and round the near one. */
export function loopLength(length: number, gauge: number): number {
  return 2 * length + Math.PI * gauge;
}

/**
 * A chairlift's or gondola's round: `speed` between the stations, `station` through them and round
 * the wheels. With the two the same it runs at one speed throughout, as an older chairlift does.
 */
export function cablewayLoop(
  length: number,
  gauge: number,
  speed: number,
  station: number,
): CablewayTimetable {
  const round = loopLength(length, gauge);
  const turn = (Math.PI * gauge) / 2;
  /** Meters outside the nearest station's level rope. */
  const outside = (s: number): number => {
    const d =
      s < length
        ? s
        : s < length + turn
          ? length
          : s < 2 * length + turn
            ? 2 * length + turn - s
            : 0;
    return Math.min(d, length - d) - TERMINAL;
  };
  const ramp = Math.min(RAMP, Math.max(1, length / 2 - TERMINAL));
  const speedAt = (s: number): number => {
    const f = Math.min(1, Math.max(0, outside(s) / ramp));
    return station + (speed - station) * f;
  };
  const steps = Math.max(32, Math.ceil(round / 2));
  const times = [0];
  const places = [0];
  for (let i = 1; i <= steps; i++) {
    const s = (round * i) / steps;
    // The time over a short step at the speed of its middle.
    times.push((times[i - 1] as number) + round / steps / speedAt(s - round / steps / 2));
    places.push(s);
  }
  return { period: times[steps] as number, times, places };
}

/**
 * A tram's or funicular's round: out to `length` and on to `2 * length`, which is back at the first station. It
 * waits `dwell` at each, and takes `ease` seconds to reach its speed.
 */
export function tramShuttle(
  length: number,
  speed: number,
  dwell: number,
  ease = 12,
): CablewayTimetable {
  // Up to speed over `slow` seconds, or as far as half the way allows.
  const slow = Math.min(ease, length / speed);
  const trip = length / speed + slow;
  const distance = (t: number): number => {
    const ramp = (u: number): number => (speed * u * u) / (2 * slow);
    if (t < slow) return ramp(t);
    if (t > trip - slow) return length - ramp(trip - t);
    return speed * (t - slow / 2);
  };
  const times: number[] = [];
  const places: number[] = [];
  const steps = Math.max(24, Math.ceil(trip));
  for (const leg of [0, 1]) {
    const start = leg * (dwell + trip);
    times.push(start);
    places.push(leg * length);
    for (let i = leg === 0 || dwell > 0 ? 0 : 1; i <= steps; i++) {
      const t = (trip * i) / steps;
      times.push(start + dwell + t);
      places.push(leg * length + distance(t));
    }
  }
  return { period: 2 * (dwell + trip), times, places };
}

/** Where a carrier is: on the line at `d`, off its middle by `aside` (right positive), facing. */
export interface CarrierPlace {
  x: number;
  z: number;
  d: number;
  /** Unit direction it faces. */
  dx: number;
  dz: number;
  /** Out from the first station, back to it, or round a wheel. */
  way: 'out' | 'back' | 'turning';
}

/** A place of a loop (`cablewayLoop`), in plan. */
export function loopPlace(plan: CablewayPlan, gauge: number, s: number): CarrierPlace {
  const { length } = plan;
  const half = gauge / 2;
  const turn = Math.PI * half;
  const at = wrap(s, loopLength(length, gauge));
  if (at < length) {
    const { x, z, dx, dz } = planAt(plan, at);
    return { x: x - dz * half, z: z + dx * half, d: at, dx, dz, way: 'out' };
  }
  if (at >= length + turn && at < 2 * length + turn) {
    const d = 2 * length + turn - at;
    const { x, z, dx, dz } = planAt(plan, d);
    return { x: x + dz * half, z: z - dx * half, d, dx: -dx, dz: -dz, way: 'back' };
  }
  // Round a wheel: from the right of the way in, over the end, to its left.
  const far = at < length + turn;
  const angle = (far ? at - length : at - 2 * length - turn) / half;
  const end = planAt(plan, far ? length : 0);
  const [dx, dz] = far ? [end.dx, end.dz] : [-end.dx, -end.dz];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return {
    x: end.x - dz * half * cos + dx * half * sin,
    z: end.z + dx * half * cos + dz * half * sin,
    d: far ? length : 0,
    dx: dx * cos + dz * sin,
    dz: dz * cos - dx * sin,
    way: 'turning',
  };
}

/** A place of a tram's cabin (`tramShuttle`) on the rope to the right or left of the line. */
export function tramPlace(
  plan: CablewayPlan,
  gauge: number,
  s: number,
  side: 1 | -1,
): CarrierPlace {
  const { length } = plan;
  const at = wrap(s, 2 * length);
  const d = at <= length ? at : 2 * length - at;
  const { x, z, dx, dz } = planAt(plan, d);
  const half = (gauge / 2) * side;
  return { x: x - dz * half, z: z + dx * half, d, dx, dz, way: at < length ? 'out' : 'back' };
}

/** A place of a funicular's carriage, which always faces up the line, on its side of the loop. */
export function funicularPlace(
  plan: CablewayPlan,
  gauge: number,
  s: number,
  side: 1 | -1,
): CarrierPlace {
  const { d, way } = tramPlace(plan, gauge, s, side);
  const [x, z] = trackPoint(plan, gauge, d, side);
  const [ax, az] = trackPoint(plan, gauge, Math.max(0, d - 2), side);
  const [bx, bz] = trackPoint(plan, gauge, Math.min(plan.length, d + 2), side);
  const long = Math.hypot(bx - ax, bz - az) || 1;
  return { x, z, d, dx: (bx - ax) / long, dz: (bz - az) / long, way };
}

/** The middle of a funicular's track at `d`; before 0 and past the end it runs straight on. */
export function trackPoint(
  plan: CablewayPlan,
  gauge: number,
  d: number,
  side: 1 | -1,
): [number, number] {
  const on = Math.min(plan.length, Math.max(0, d));
  const { x, z, dx, dz } = planAt(plan, on);
  const aside = (gauge / 2) * side * passingShare(plan.length, on);
  return [x - dz * aside + dx * (d - on), z + dx * aside + dz * (d - on)];
}

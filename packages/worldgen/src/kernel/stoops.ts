/**
 * Stoops: the steps from a raised doorway down to the ground in front of it. A building on a
 * slope stands level, an interior's floor on its highest ground, so on the downhill side its
 * threshold can stand a meter or more above the pavement. Steps there read as an entrance where a
 * ramp read as a plank; a flight too long to run out from the wall turns to run along it, and a
 * door is put where its wall meets the ground best, near where it was wanted.
 */

import type { MeshBufferBuilder } from './mesh-buffers';
import { normalize3 } from './mesh-buffers';
import type { MaterialSlot, RGB, Vec2, Vec3 } from './types';

/** Ground height at a point, meters. */
export type GroundAt = (x: number, z: number) => number;

/** Cast stone, the color of a porch's step. */
export const STOOP_STONE: RGB = [0.62, 0.61, 0.58];
/** Highest riser and the tread of a step, meters: a comfortable outdoor stair. */
export const STOOP_RISER = 0.18;
export const STOOP_TREAD = 0.3;
/** A threshold less than this above the ground needs no step. */
const MIN_RISE = 0.06;
/** Depth of the landing in front of a door when the flight runs straight out from the wall. */
const LANDING = 1.0;
/** Width of a flight that runs along the wall, which is also the landing's depth then. */
const FLIGHT_WIDTH = 1.2;
/** A flight straight out from the wall reaches no farther than this; past it, it runs along. */
const MAX_PROJECTION = 2.2;
/** The landing runs this far past each side of the doorway. */
const LANDING_SIDE = 0.4;
const MAX_RISERS = 30;
/** How far down the blocks run below the lowest ground under them. */
const FOOTING = 0.35;
/** The smooth collision surface stands this far above the nosings it passes over. */
const PROXY_LIFT = 0.015;
/** A rise the steps handle easily; a door is moved along its wall to stay within it. */
const EASY_RISE = 0.95;

/**
 * Steps from a landing at a door's threshold down to the ground, in a frame of their own: `run`
 * is the way down the flight and `across` its width, from `origin` at the top of the flight on
 * its wall side. The landing lies behind `origin` (along `-run`), the flight ahead of it.
 */
export interface Stoop {
  /** Outline edge of the doorway, and the stretch of that wall the stoop stands against. */
  edge: number;
  /** Meters along the edge from its first vertex. */
  start: number;
  end: number;
  origin: Vec2;
  run: Vec2;
  across: Vec2;
  /** Length of the landing along `run`, behind `origin`. */
  landing: number;
  /** Width of the landing and the flight along `across`. */
  width: number;
  /**
   * Which face of the landing stands against the wall: the one behind it (`back`: the flight runs
   * straight out from the door) or the one on `origin`'s side (`side`: it runs along the wall).
   */
  against: 'back' | 'side';
  /** Height of the landing: the threshold. */
  top: number;
  riser: number;
  tread: number;
  /** Risers from the landing to the ground; the flight has one tread fewer. */
  risers: number;
  /** How far down the blocks reach, below the ground everywhere under them. */
  bottom: number;
}

/** A wall in its own frame: a door's stretch of it and steps are measured from `a`. */
export interface StoopWall {
  edge: number;
  /** First vertex of the edge. */
  a: Vec2;
  /** Unit direction along the wall, and the unit normal out of the building. */
  along: Vec2;
  out: Vec2;
  length: number;
  /** A door, and a flight along the wall, keep this far from either end of it. */
  margin: number;
}

function wallPoint(wall: StoopWall, s: number, d: number): Vec2 {
  return [
    wall.a[0] + wall.along[0] * s + wall.out[0] * d,
    wall.a[1] + wall.along[1] * s + wall.out[1] * d,
  ];
}

/** Cost of a door this far above the ground outside it: little within a few steps, then a lot. */
function riseCost(rise: number): number {
  if (rise < 0) return -4 * rise;
  if (rise <= EASY_RISE) return 4 * rise;
  return 4 * EASY_RISE + 12 * (rise - EASY_RISE);
}

/**
 * Where along a wall to centre a door `width` wide: at `target` (meters along it), unless the
 * ground outside falls away from the threshold `top` there. Moving the door costs `slide` per
 * meter against its rise above the ground, so on a street that falls along the wall a door moves
 * uphill until a few steps reach it; a gentle slope leaves it where it was wanted. On level ground
 * the door stays at `target`, clamped to the wall, at no cost.
 */
export function doorSpot(
  wall: StoopWall,
  width: number,
  target: number,
  top: number,
  groundAt: GroundAt,
  slide: number,
): { center: number; cost: number; rise: number } {
  const lo = width / 2 + wall.margin,
    hi = wall.length - width / 2 - wall.margin;
  const rise = (s: number): number => {
    const p = wallPoint(wall, s, 1);
    return top - groundAt(p[0], p[1]);
  };
  if (hi <= lo) {
    const center = wall.length / 2;
    return {
      center,
      cost: slide * Math.abs(center - target) + riseCost(rise(center)),
      rise: rise(center),
    };
  }
  const wanted = Math.max(lo, Math.min(hi, target));
  const at = (s: number) => {
    const r = rise(s);
    return { center: s, cost: slide * Math.abs(s - wanted) + riseCost(r), rise: r };
  };
  let best = at(wanted);
  if (best.cost === 0) return best;
  const step = Math.max(0.5, (hi - lo) / 64);
  for (let s = lo; s <= hi + 1e-9; s += step) {
    const candidate = at(Math.min(s, hi));
    if (candidate.cost < best.cost - 1e-9) best = candidate;
  }
  return best;
}

/**
 * The steps from a doorway between `doorStart` and `doorEnd` along `wall`, whose threshold is at
 * `top`, down to the ground. Undefined when the ground outside is within a few centimeters of the
 * threshold, or above it. The flight runs straight out from the wall when it fits within
 * `MAX_PROJECTION` of it, and within `reach` (the room in front of a wall a road passes close to,
 * wall-room.ts), and otherwise along the wall, toward whichever end it is shorter to, so long as
 * it stays on the wall. A flight along the wall still stands `FLIGHT_WIDTH` out from it.
 */
export function planStoop(
  wall: StoopWall,
  doorStart: number,
  doorEnd: number,
  top: number,
  groundAt: GroundAt,
  reach: number = Number.POSITIVE_INFINITY,
): Stoop | undefined {
  const height = (s: number, d: number): number => {
    const p = wallPoint(wall, s, d);
    return groundAt(p[0], p[1]);
  };
  const mid = (doorStart + doorEnd) / 2;
  const rise0 = top - height(mid, 0.5);
  if (!(rise0 > MIN_RISE)) return undefined;
  const s0 = Math.max(0, doorStart - LANDING_SIDE),
    s1 = Math.min(wall.length, doorEnd + LANDING_SIDE);
  // The ground where a flight ends depends on how many steps it has: settle the two together.
  const settle = (foot: (risers: number) => number): { risers: number; riser: number } => {
    let risers = Math.max(1, Math.min(MAX_RISERS, Math.ceil(rise0 / STOOP_RISER)));
    for (let pass = 0; pass < 4; pass++) {
      const next = Math.max(1, Math.min(MAX_RISERS, Math.ceil((top - foot(risers)) / STOOP_RISER)));
      if (next === risers) break;
      risers = next;
    }
    const rise = Math.min(top - foot(risers), MAX_RISERS * STOOP_RISER);
    return { risers, riser: Math.max(0.02, rise) / risers };
  };
  const bottomOf = (points: readonly Vec2[]): number => {
    let low = Number.POSITIVE_INFINITY;
    for (const [s, d] of points) low = Math.min(low, height(s, d));
    return Math.min(low, top) - FOOTING;
  };
  const straight = settle((n) => height(mid, LANDING + (n - 0.5) * STOOP_TREAD));
  const outward = (): Stoop => {
    const reach = LANDING + straight.risers * STOOP_TREAD;
    return {
      edge: wall.edge,
      start: s0,
      end: s1,
      origin: wallPoint(wall, s0, LANDING),
      run: wall.out,
      across: wall.along,
      landing: LANDING,
      width: s1 - s0,
      against: 'back',
      top,
      riser: straight.riser,
      tread: STOOP_TREAD,
      risers: straight.risers,
      bottom: bottomOf([
        [s0, 0],
        [s1, 0],
        [s0, reach],
        [s1, reach],
        [mid, reach],
      ]),
    };
  };
  if (
    LANDING + (straight.risers - 1) * STOOP_TREAD <= MAX_PROJECTION &&
    LANDING + straight.risers * STOOP_TREAD <= reach
  )
    return outward();
  let side: { risers: number; riser: number; direction: 1 | -1 } | undefined;
  for (const direction of [1, -1] as const) {
    const from = direction === 1 ? s1 : s0;
    const flight = settle((n) =>
      height(from + direction * (n - 0.5) * STOOP_TREAD, FLIGHT_WIDTH / 2),
    );
    const reach = from + direction * (flight.risers - 1) * STOOP_TREAD;
    if (direction === 1 ? reach > wall.length - wall.margin : reach < wall.margin) continue;
    if (side === undefined || flight.risers < side.risers) side = { ...flight, direction };
  }
  if (side === undefined) return outward();
  const { direction } = side;
  const from = direction === 1 ? s1 : s0;
  const foot = from + direction * side.risers * STOOP_TREAD;
  const run: Vec2 = [wall.along[0] * direction, wall.along[1] * direction];
  return {
    edge: wall.edge,
    start: Math.min(s0, foot),
    end: Math.max(s1, foot),
    origin: wallPoint(wall, from, 0),
    run,
    across: wall.out,
    landing: s1 - s0,
    width: FLIGHT_WIDTH,
    against: 'side',
    top,
    riser: side.riser,
    tread: STOOP_TREAD,
    risers: side.risers,
    bottom: bottomOf([
      [s0, 0],
      [s1, 0],
      [s0, FLIGHT_WIDTH],
      [s1, FLIGHT_WIDTH],
      [foot, 0],
      [foot, FLIGHT_WIDTH],
    ]),
  };
}

/** How far the landing reaches out from the wall: where a porch over the door can stand. */
export function stoopReach(stoop: Stoop): number {
  return stoop.against === 'back' ? stoop.landing : stoop.width;
}

/** Whether a stoop stands in front of any of `edge` between `s0` and `s1`, give or take `pad`. */
export function stoopCovers(
  stoops: readonly Stoop[] | undefined,
  edge: number,
  s0: number,
  s1: number,
  pad = 0.3,
): boolean {
  return (
    stoops?.some(
      (stoop) => stoop.edge === edge && s1 > stoop.start - pad && s0 < stoop.end + pad,
    ) === true
  );
}

function frame(stoop: Stoop): (u: number, w: number, y: number) => Vec3 {
  const { origin, run, across } = stoop;
  return (u, w, y) => [
    origin[0] + run[0] * u + across[0] * w,
    y,
    origin[1] + run[1] * u + across[1] * w,
  ];
}

/**
 * The stoop as solid blocks, landing first, each from below the ground up to its tread: a top, a
 * riser and the open sides, no face against the wall. Faces carry metric UVs.
 */
export function buildStoopBlocks(
  stoop: Stoop,
  surface: { slot: MaterialSlot; ref: string; color: RGB },
  out: MeshBufferBuilder,
): void {
  const p = frame(stoop);
  const run: Vec3 = [stoop.run[0], 0, stoop.run[1]];
  const across: Vec3 = [stoop.across[0], 0, stoop.across[1]];
  const back: Vec3 = [-run[0], 0, -run[2]];
  const near: Vec3 = [-across[0], 0, -across[2]];
  const { width: w, bottom: b } = stoop;
  const face = (corners: [Vec3, Vec3, Vec3, Vec3], normal: Vec3, uv: [Vec2, Vec2, Vec2, Vec2]) =>
    out.addQuad(surface.slot, surface.ref, corners, normal, uv, surface.color);
  const block = (u0: number, u1: number, y: number, withBack: boolean): void => {
    face(
      [p(u0, 0, y), p(u1, 0, y), p(u1, w, y), p(u0, w, y)],
      [0, 1, 0],
      [
        [u0, 0],
        [u1, 0],
        [u1, w],
        [u0, w],
      ],
    );
    face([p(u1, 0, b), p(u1, w, b), p(u1, w, y), p(u1, 0, y)], run, [
      [0, b],
      [w, b],
      [w, y],
      [0, y],
    ]);
    face([p(u0, w, b), p(u1, w, b), p(u1, w, y), p(u0, w, y)], across, [
      [u0, b],
      [u1, b],
      [u1, y],
      [u0, y],
    ]);
    if (stoop.against !== 'side')
      face([p(u0, 0, b), p(u1, 0, b), p(u1, 0, y), p(u0, 0, y)], near, [
        [u0, b],
        [u1, b],
        [u1, y],
        [u0, y],
      ]);
    if (withBack)
      face([p(u0, 0, b), p(u0, w, b), p(u0, w, y), p(u0, 0, y)], back, [
        [0, b],
        [w, b],
        [w, y],
        [0, y],
      ]);
  };
  block(-stoop.landing, 0, stoop.top, stoop.against !== 'back');
  for (let i = 1; i < stoop.risers; i++)
    block((i - 1) * stoop.tread, i * stoop.tread, stoop.top - i * stoop.riser, false);
}

/**
 * A smooth, closed stand-in for the stoop that a walker's capsule slides up: the landing, then a
 * slope through the nosings of the steps to the ground, a little above them so the steps are
 * never touched. Mirrors the wedge that stands in for an interior staircase.
 */
export function buildStoopRamp(stoop: Stoop, out: MeshBufferBuilder): void {
  const p = frame(stoop);
  const top = stoop.top + PROXY_LIFT,
    length = stoop.risers * stoop.tread,
    rise = stoop.risers * stoop.riser,
    foot = top - rise,
    { width: w, bottom: b, landing } = stoop;
  const run: Vec3 = [stoop.run[0], 0, stoop.run[1]];
  const across: Vec3 = [stoop.across[0], 0, stoop.across[1]];
  const uv: [Vec2, Vec2, Vec2, Vec2] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const face = (corners: [Vec3, Vec3, Vec3, Vec3], normal: Vec3) =>
    out.addQuad('wall', 'interior:plain', corners, normal, uv, [1, 1, 1]);
  face([p(-landing, 0, top), p(0, 0, top), p(0, w, top), p(-landing, w, top)], [0, 1, 0]);
  face(
    [p(0, 0, top), p(length, 0, foot), p(length, w, foot), p(0, w, top)],
    normalize3([run[0] * rise, length, run[2] * rise]),
  );
  for (const [side, sign] of [[w, 1], ...(stoop.against === 'side' ? [] : [[0, -1]])] as const) {
    const normal: Vec3 = [across[0] * sign, 0, across[2] * sign];
    face([p(-landing, side, b), p(0, side, b), p(0, side, top), p(-landing, side, top)], normal);
    face([p(0, side, b), p(length, side, b), p(length, side, foot), p(0, side, top)], normal);
  }
  if (stoop.against !== 'back')
    face(
      [p(-landing, 0, b), p(-landing, w, b), p(-landing, w, top), p(-landing, 0, top)],
      [-run[0], 0, -run[2]],
    );
}

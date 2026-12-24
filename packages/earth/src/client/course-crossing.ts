/**
 * Course crossings: when, where and how fast the viewer went through a gate.
 *
 * A course (courses.ts) is a list of gates a host lays over the map: slalom poles down a run, an
 * arch over a start line, hoops in the air, a landing target. This module is the judging, and
 * nothing else: given where the viewer is after each frame, it says which gates were passed since
 * the frame before. It draws nothing and knows no rules; whether a gate counted, in what order and
 * what a miss costs are the host's.
 *
 * Two shapes. A **gate** is an upright plane across the way through it: the straight line the
 * viewer moved along since the last frame meets the plane at one point, and `inside` says whether
 * that point is between its sides and under its top (a **hoop** is judged as the circle it is). A
 * pass beside it is reported too, out to MISS_REACH, so a host can call a missed slalom gate. A
 * **target** is a disc on the ground, reported once when the viewer comes within it, and again
 * only after leaving it.
 *
 * Time is the course clock: simulated seconds, not wall time. Below 20 frames a second the world
 * runs slower than the wall clock (a frame advances at most three ticks), so a race timed by
 * `performance.now()` would punish a slow machine; the view adds up the ticks it ran. Within a
 * frame the moment is interpolated along the way moved, so a time does not come in whole frames:
 * at 60 m/s a frame is a meter.
 *
 * Related: courses.ts (drawing and the view's `courses`), earth-view.ts (`watchCourses`, the
 * glue), test/course-crossing.test.ts.
 *
 * Gotchas:
 * - Positions are the view's metric frame (+x east, +z south, y above sea level), as are the
 *   gates given here. After a re-anchor, or when the host moves the viewer, call `cut`: the jump
 *   between the two places is not travel. A jump longer than MAX_STEP is cut by itself.
 * - The viewer is one point (the walker's feet, the middle of the vehicle), not its outline.
 */

/** Meters past a gate's side within which going by it is still reported, as a miss. */
export const MISS_REACH = 60;
/** Longest way between two frames that counts as travel: beyond it the viewer was moved. */
export const MAX_STEP = 120;
/** Meters below a gate's or target's base that still count (a car's origin, uneven ground). */
export const BASE_SLACK = 3;

/** A gate as it is judged, in the view's metric frame. */
export interface CrossingGate {
  id: string;
  /** Its middle, on the ground plane. */
  x: number;
  z: number;
  /** Height of its base above sea level. */
  y: number;
  /** Unit vector of the way through it (X, Z). */
  dx: number;
  dz: number;
  /** Meters from its middle to either side; a hoop's or target's radius. */
  half: number;
  /** Meters above the base that count; a hoop is judged round its middle instead. */
  height: number;
  shape: 'gate' | 'hoop' | 'target';
}

export interface CrossingPoint {
  x: number;
  y: number;
  z: number;
}

/** One gate passed, or gone by. */
export interface Crossing {
  gate: string;
  /** Course clock at the moment of passing, seconds. */
  time: number;
  /** Between its sides and under its top; always true for a target. */
  inside: boolean;
  /** With the gate's heading (true), or against it. Always true for a target. */
  forward: boolean;
  /**
   * Meters from its middle: to the right of the way through it (negative: left), and for a target
   * the distance from its center.
   */
  offset: number;
  /** Meters above its base. */
  height: number;
  /** Speed along the way moved, m/s. */
  speed: number;
}

/** Follows one viewer past a course's gates. */
export class CourseWatch {
  private last: (CrossingPoint & { time: number }) | undefined;
  /** Targets the viewer is in. */
  private within = new Set<string>();

  /** Forget where the viewer was: the next frame starts a new way. */
  cut(): void {
    this.last = undefined;
    this.within.clear();
  }

  /** The gates passed since the last frame, in the order they were met. */
  update(at: CrossingPoint, time: number, gates: Iterable<CrossingGate>): Crossing[] {
    const from = this.last;
    this.last = { x: at.x, y: at.y, z: at.z, time };
    const moved =
      from === undefined ? undefined : Math.hypot(at.x - from.x, at.y - from.y, at.z - from.z);
    if (from === undefined || moved === undefined || moved > MAX_STEP || time < from.time) {
      // Standing in a target already is not reaching it.
      this.within.clear();
      for (const gate of gates)
        if (gate.shape === 'target' && inTarget(gate, at)) this.within.add(gate.id);
      return [];
    }
    const span = time - from.time;
    const speed = span > 0 ? moved / span : 0;
    const found: Crossing[] = [];
    for (const gate of gates) {
      const crossing = gate.shape === 'target' ? this.reach(gate, from, at) : pass(gate, from, at);
      if (crossing !== undefined)
        found.push({
          gate: gate.id,
          time: from.time + span * crossing.t,
          inside: crossing.inside,
          forward: crossing.forward,
          offset: crossing.offset,
          height: crossing.height,
          speed,
        });
    }
    return found.sort((a, b) => a.time - b.time);
  }

  private reach(gate: CrossingGate, from: CrossingPoint, to: CrossingPoint): Pass | undefined {
    const was = this.within.has(gate.id);
    const is = inTarget(gate, to);
    if (is === was) return undefined;
    if (!is) {
      this.within.delete(gate.id);
      return undefined;
    }
    this.within.add(gate.id);
    // Where the way moved enters the disc, seen from above; the end of it when it came down inside.
    const mx = to.x - from.x;
    const mz = to.z - from.z;
    const fx = from.x - gate.x;
    const fz = from.z - gate.z;
    const a = mx * mx + mz * mz;
    const b = 2 * (fx * mx + fz * mz);
    const c = fx * fx + fz * fz - gate.half * gate.half;
    const root = b * b - 4 * a * c;
    const enters = a > 0 && c > 0 && root >= 0 ? (-b - Math.sqrt(root)) / (2 * a) : 1;
    const t = Math.min(1, Math.max(0, enters));
    return {
      t,
      inside: true,
      forward: true,
      offset: Math.hypot(to.x - gate.x, to.z - gate.z),
      height: to.y - gate.y,
    };
  }
}

interface Pass {
  /** Fraction of the way moved. */
  t: number;
  inside: boolean;
  forward: boolean;
  offset: number;
  height: number;
}

function inTarget(gate: CrossingGate, at: CrossingPoint): boolean {
  const height = at.y - gate.y;
  return (
    Math.hypot(at.x - gate.x, at.z - gate.z) <= gate.half &&
    height >= -BASE_SLACK &&
    height <= gate.height
  );
}

/** Where the way from `from` to `to` meets the gate's plane, or undefined when it does not. */
function pass(gate: CrossingGate, from: CrossingPoint, to: CrossingPoint): Pass | undefined {
  const before = (from.x - gate.x) * gate.dx + (from.z - gate.z) * gate.dz;
  const after = (to.x - gate.x) * gate.dx + (to.z - gate.z) * gate.dz;
  // On the plane counts as past it, so a stop on the line is one crossing and not two.
  if (before < 0 === after < 0) return undefined;
  const t = before / (before - after);
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  const z = from.z + (to.z - from.z) * t;
  // Right of the way through: (dx, dz) turned a quarter clockwise seen from above (+z is south).
  const offset = (x - gate.x) * -gate.dz + (z - gate.z) * gate.dx;
  const height = y - gate.y;
  if (Math.abs(offset) > gate.half + MISS_REACH) return undefined;
  const inside =
    gate.shape === 'hoop'
      ? Math.hypot(offset, height - gate.half) <= gate.half
      : Math.abs(offset) <= gate.half && height >= -BASE_SLACK && height <= gate.height;
  return { t, inside, forward: after >= 0, offset, height };
}

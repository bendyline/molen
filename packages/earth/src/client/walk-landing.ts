/**
 * Where a walker lands when there is no room where they were asked to stand.
 *
 * `WalkController.place` looks for open ground within 16 m of the spot. That is enough beside a
 * wall or in a small building, and for nothing else: in the middle of a station, a casino or a
 * tower's plaza every one of those spots is under a roof, and so is the open ground under the
 * Eiffel Tower. The view asked again every frame, at up to 60 ms a time, and the walker never
 * stood: a host waiting for them (a loading curtain) waited for good.
 *
 * This says where to look next. The spot itself first, a few times over, since what stands there
 * may be about to change (a level of detail taking over, an override arriving). Then outward, in
 * circles of eight, beginning behind the spot as the walker would face: there they stand back from
 * the place with it ahead of them. Near the spot somewhere with room around it comes before a gap
 * between walls, where they would face brick with the camera at their back. Last, where nothing within 250 m is open (a dam, a factory under
 * one roof), on top of whatever is at the spot. Ground around it that is not drawn yet is come back
 * to for a while before that.
 *
 * Pure: the view searches each place it is given, a few milliseconds' worth a frame, and says what
 * came of it.
 */

import type { WalkPlaceOptions } from '@bendyline/molen-client/navigation';

/** The spot itself is tried for this long, this often, before looking farther out (ms). */
const HERE_MS = 600;
const HERE_EVERY_MS = 120;
/** Circles around the spot, m: each search covers 8 m around its own middle. */
const NEAR = [24, 40, 56, 72] as const;
const FAR = [96, 128, 168, 208, 250] as const;
/** Meters clear of walls that a spot should have, to look around and for a camera behind. */
const ROOM = 7;
/** The circles in the order they are searched: with room and then without, near and then far. */
const CIRCLES = [NEAR, FAR].flatMap((circles) =>
  [ROOM, 0].flatMap((room) => circles.map((radius) => ({ radius, room }))),
);
const PER_CIRCLE = 8;
/** Ground that was not drawn when its turn came is gone back to for this long, ms. */
const UNSEEN_MS = 8_000;
const OUTWARD_RINGS = 4;
const ON_TOP: WalkPlaceOptions = { roofs: true };

export interface WalkLandingSearch {
  /** Middle of the search, world X/Z. */
  x: number;
  z: number;
  /** The spot that was asked for, or somewhere around it. */
  asked: boolean;
  options: WalkPlaceOptions;
}

export interface WalkLanding {
  /**
   * Where to look now for a walker asked to stand at `x`/`z` facing `yaw` (0 faces +X, a quarter
   * turn +Z); undefined to wait. Asking about another spot starts over.
   */
  next(x: number, z: number, yaw: number, nowMs: number): WalkLandingSearch | undefined;
  /** The search `next` last gave found nothing open. */
  failed(): void;
  /** The ground it named is not drawn, or only coarsely: there was nothing to search yet. */
  unseen(): void;
  /** The walker stands: the next one asked for starts over, at the same spot or another. */
  landed(): void;
}

export function createWalkLanding(): WalkLanding {
  let asked: { x: number; z: number; since: number; at: number; now: number } | undefined;
  /** Searches done around the spot; -1 while still trying the spot itself. */
  let tried = -1;
  let someUnseen = false;
  /** When the search around the spot last went back to its start for ground not drawn yet. */
  let waitFrom = Number.NEGATIVE_INFINITY;
  const last = CIRCLES.length * PER_CIRCLE;
  const advance = (): void => {
    tried++;
    if (tried < last || !someUnseen || asked === undefined) return;
    someUnseen = false;
    if (asked.now - asked.since >= UNSEEN_MS) return;
    tried = 0;
    waitFrom = asked.now;
  };
  return {
    next(x, z, yaw, nowMs) {
      if (asked === undefined || asked.x !== x || asked.z !== z) {
        asked = { x, z, since: nowMs, at: Number.NEGATIVE_INFINITY, now: nowMs };
        tried = -1;
        someUnseen = false;
        waitFrom = Number.NEGATIVE_INFINITY;
      }
      asked.now = nowMs;
      if (tried < 0) {
        if (nowMs - asked.at >= HERE_EVERY_MS) {
          asked.at = nowMs;
          return { x, z, asked: true, options: {} };
        }
        return undefined;
      }
      if (nowMs - waitFrom < HERE_EVERY_MS) return undefined;
      const circle = CIRCLES[Math.floor(tried / PER_CIRCLE)];
      if (circle === undefined) return { x, z, asked: true, options: ON_TOP };
      // Behind first, then to either side in turn, ahead last.
      const step = tried % PER_CIRCLE;
      const turn = (step % 2 === 1 ? 1 : -1) * Math.ceil(step / 2);
      const angle = yaw + Math.PI + (turn * Math.PI * 2) / PER_CIRCLE;
      return {
        x: x + Math.cos(angle) * circle.radius,
        z: z + Math.sin(angle) * circle.radius,
        asked: false,
        options: { rings: OUTWARD_RINGS, water: false, room: circle.room },
      };
    },
    failed() {
      if (asked === undefined) return;
      if (tried < 0) {
        if (asked.at - asked.since >= HERE_MS) tried = 0;
        return;
      }
      // Nothing to stand on at all (the ground there has not arrived, or cannot): from the start.
      if (tried >= last) asked = undefined;
      else advance();
    },
    unseen() {
      someUnseen = true;
      advance();
    },
    landed() {
      asked = undefined;
    },
  };
}

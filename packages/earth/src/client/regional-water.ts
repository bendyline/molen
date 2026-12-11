import type { RegionalEnvironment } from '@bendyline/molen-worldgen-earth/kernel';
import { Color, type ColorRepresentation } from 'three';

/**
 * Open water's color by region: the color of the habitat under the camera, from the regional
 * catalog (`surface.water` of its scatter rule set, measured from orthophotos: Puget Sound reads
 * near-black navy, a desert river dark olive), else the view's own. Water is one material, so the
 * whole visible water takes the camera's region; regions span many kilometres, and the color eases
 * across a boundary instead of switching in one frame.
 */
export interface RegionalWaterTint {
  /**
   * Follow the camera at world `x`/`z` (the environment's units), `seconds` after the last call.
   * Writes the color into the target and returns true when it changed. The first color, and the
   * first after the environment changes (a new terrain source), is taken at once.
   */
  update(
    environment: RegionalEnvironment | undefined,
    x: number,
    z: number,
    seconds: number,
  ): boolean;
  /** The color being eased toward, `'#rrggbb'`. */
  readonly target: string;
}

export interface RegionalWaterTintOptions {
  /** Seconds between region lookups (default 0.5): habitats change over kilometres. */
  lookupInterval?: number;
  /** Time constant of the easing toward a new region's color, seconds (default 0.8). */
  easing?: number;
}

/** A change smaller than this (linear, per channel) is finished: the color is set exactly. */
const SETTLED = 1e-4;

/**
 * Drive `color` (the water material's) from the region under the camera, `base` where the
 * region names no water color.
 */
export function createRegionalWaterTint(
  color: Color,
  base: ColorRepresentation,
  options: RegionalWaterTintOptions = {},
): RegionalWaterTint {
  const interval = options.lookupInterval ?? 0.5;
  const easing = Math.max(1e-3, options.easing ?? 0.8);
  const fallback = `#${new Color(base).getHexString()}`;
  const goal = new Color(fallback);
  let target = fallback;
  let seen: RegionalEnvironment | undefined | null = null;
  let sinceLookup = Number.POSITIVE_INFINITY;
  return {
    get target() {
      return target;
    },
    update(environment, x, z, seconds) {
      const fresh = environment !== seen;
      sinceLookup += Math.max(0, seconds);
      if (fresh || sinceLookup >= interval) {
        sinceLookup = 0;
        const next = environment?.scatterAt(x, z)?.surface.water ?? fallback;
        if (next !== target) {
          target = next;
          goal.set(next);
        }
      }
      if (fresh) {
        seen = environment;
        if (color.equals(goal)) return false;
        color.copy(goal);
        return true;
      }
      if (color.equals(goal)) return false;
      const step = 1 - Math.exp(-Math.max(0, seconds) / easing);
      color.lerp(goal, step);
      if (
        Math.abs(color.r - goal.r) < SETTLED &&
        Math.abs(color.g - goal.g) < SETTLED &&
        Math.abs(color.b - goal.b) < SETTLED
      )
        color.copy(goal);
      return true;
    },
  };
}

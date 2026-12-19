/**
 * Detail past the lowest tier's tile cap for a view at rest with memory to spare.
 *
 * In the low-memory profile the world is built at the lowest tier, whose selection is bounded by a
 * count of tiles (16). That count is set by the views that need it: a walker's or a driver's own
 * street refines to the finest level, and 16 tiles of a city already fill the memory budget. An
 * orbiting view from a kilometre or two up spends the same 16 on ground a level or two coarser and
 * a third of the memory: over Seattle 21 MiB of the profile's 64, for streets and blocks drawn as a
 * blur. This rule gives such a view more tiles, and a finer error to spend them on, as long as the
 * bytes allow.
 *
 * It goes up a step at a time, only while the camera orbits and has come to rest and the last step
 * has finished loading, so the first picture comes as soon as it did and the ground nearest the
 * camera sharpens after it; and only while what is on show leaves room for another step. Dense
 * cities (36 MiB and up at the tier's own count: Sydney, Tokyo, Boston, London, Paris, Manhattan, Hong Kong)
 * stay as they were. It comes down a step whenever what is on show passes the budget, moving or
 * not, and to nothing as soon as the view leaves orbit. A step given up for memory is not tried
 * again until the camera has gone somewhere else: the same ground would only pass the budget again.
 *
 * Pure: the view samples it a few times a second and applies `earthRestBudget` when it changes.
 * See the WebKit memory guide for what a phone can hold.
 */

import type { TerrainPyramidBudget } from '@bendyline/molen-terrain/client';

/**
 * The tile cap at each step. A tenth of the selection, three tiles at least, is kept back from new
 * refinements (`refinementReserve`) and one refinement adds three, so each step lets about one more
 * of the nearest tiles split.
 */
const STEP_TILES = [20, 24] as const;
/** The screen-space error the added tiles refine to (the lowest tier's is 10). */
const STEP_ERROR = 7;
/**
 * A step up waits until what is on show is under this share of the budget. One step added up to 80%
 * over seven cities (Sydney went from 37 to 65 MiB), and a step that passes the budget is given
 * back: the viewer would see the ground sharpen and blur again...
 */
const ROOM = 0.55;
/** ...and the camera has been still, with nothing loading, this long (ms). */
const REST_MS = 700;
/** A step given up is tried again once the camera is this many orbit ranges away. */
const ELSEWHERE_RANGES = 3;

export interface EarthRestSample {
  nowMs: number;
  /** The view orbits, on show (not covered, not entering another mode). */
  orbiting: boolean;
  /** When the camera last moved, on the same clock. */
  movedAtMs: number;
  /** Terrain tiles or layers are loading. */
  loading: boolean;
  displayedBytes: number;
  budgetBytes: number;
  /** The ground point the camera orbits, world X/Z, and its distance. */
  target: readonly [number, number];
  range: number;
}

export interface EarthRestDetail {
  /** The steps in force: 0 (the tier's own budget) to `EARTH_REST_STEPS`. */
  readonly step: number;
  /** Take a sample; true when `step` changed. */
  sample(sample: EarthRestSample): boolean;
  /** Back to the tier's own budget (a rebuilt world). */
  reset(): void;
}

export const EARTH_REST_STEPS: number = STEP_TILES.length;

export function createEarthRestDetail(): EarthRestDetail {
  let step = 0;
  let quietSince: number | undefined;
  /** The most steps the ground here has room for, and where that was found out. */
  let ceiling: { step: number; at: readonly [number, number] } | undefined;
  const to = (next: number): boolean => {
    quietSince = undefined;
    if (next === step) return false;
    step = next;
    return true;
  };
  return {
    get step() {
      return step;
    },
    sample({ nowMs, orbiting, movedAtMs, loading, displayedBytes, budgetBytes, target, range }) {
      if (!orbiting) return to(0);
      if (
        ceiling !== undefined &&
        Math.hypot(target[0] - ceiling.at[0], target[1] - ceiling.at[1]) > range * ELSEWHERE_RANGES
      )
        ceiling = undefined;
      if (step > 0 && displayedBytes > budgetBytes) {
        ceiling = { step: step - 1, at: [target[0], target[1]] };
        return to(step - 1);
      }
      if (loading || nowMs - movedAtMs < REST_MS) {
        quietSince = undefined;
        return false;
      }
      quietSince ??= nowMs;
      if (
        nowMs - quietSince < REST_MS ||
        step >= (ceiling?.step ?? STEP_TILES.length) ||
        displayedBytes > budgetBytes * ROOM
      )
        return false;
      return to(step + 1);
    },
    reset() {
      to(0);
      ceiling = undefined;
    },
  };
}

/** A low-memory terrain budget with `step` steps of rest detail; as it is at 0. */
export function earthRestBudget(budget: TerrainPyramidBudget, step: number): TerrainPyramidBudget {
  const tiles = STEP_TILES[Math.min(step, STEP_TILES.length) - 1];
  if (tiles === undefined) return budget;
  return {
    ...budget,
    maxSelectedTiles: Math.max(budget.maxSelectedTiles, tiles),
    maxScreenSpaceError: Math.min(budget.maxScreenSpaceError, STEP_ERROR),
  };
}

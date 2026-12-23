/**
 * Tree cover seen from above, for the planting rules that follow it (a scatter rule's `canopy`).
 *
 * Regional rules plant parks, neighborhoods and open country at their habitat's average, and an
 * average is wrong nearly everywhere: one side of a town is leafy and the other bare, and a field
 * pattern is hedged here and open there. A terrain package may carry a canopy map
 * (molen-terrain's canopy-grid.ts, `tile.canopy`); where it does, the scatter's `canopy` rules
 * stand as many trees as cover what was seen, and where it does not they keep their average. A
 * map that measured the trees' heights too has every rule with a `standHeight` draw its trees that
 * tall: a dune's wind-cut thicket and the tall wood behind it are the same species and cover.
 * What was seen is a share of all the ground, roofs and streets with it; the scatter stands those
 * trees in the open ground between them (`openGroundShare` in molen-worldgen's scatter.ts).
 *
 * Gotchas:
 * - Canopy maps modeled from satellite imagery under-read: over 21 zoom-15 tiles of Seattle and its
 *   suburbs Meta and WRI's 1 m map shows about half the canopy of the infrared aerial photographs,
 *   and two thirds of ESA WorldCover's (December 2026). `UNDER_READ` counts that many crowns for
 *   each one seen, which fits both from a bare port (2%) to closed forest (79%).
 *
 * Related files: semantic-adapter.ts (the caller), street-trees.ts (the same evidence along
 * streets), molen-worldgen's scatter.ts (`scatterCanopyShare`).
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  interpolateTerrainCanopy,
  interpolateTerrainCanopyHeight,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';

const UNDER_READ = 1.8;
/**
 * The same maps read trees low: the paper's error grows past 25 m, and trees whose height is known
 * read 15–21 m for 20–25 (the elms of the National Mall) and 30–43 m for 45–60 (the Hoh's spruce).
 */
const HEIGHT_UNDER_READ = 1.15;

/**
 * The scatter request's `canopyAt`, and `canopyHeightAt` where heights were measured, for a tile
 * of `size` meters; empty without a canopy map.
 */
export function observedCanopy(
  tile: TerrainSemanticTile,
  size: number,
): {
  canopyAt?: (x: number, z: number) => number;
  canopyHeightAt?: (x: number, z: number) => number | undefined;
} {
  const coverage = tile.canopy;
  if (coverage === undefined) return {};
  return {
    canopyAt: (x, z) =>
      1 - dmath.pow(1 - interpolateTerrainCanopy(coverage, x / size, z / size), UNDER_READ),
    ...(coverage.heights === undefined
      ? {}
      : {
          canopyHeightAt: (x, z) => {
            const height = interpolateTerrainCanopyHeight(coverage, x / size, z / size);
            return height === undefined ? undefined : height * HEIGHT_UNDER_READ;
          },
        }),
  };
}

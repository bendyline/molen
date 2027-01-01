/**
 * Unmapped ground inside a town, planted as a town's.
 *
 * Much of the world's towns have buildings on the map and no land use beneath them: central Medellín,
 * Lagos, Dhaka. Scatter saw that ground as open country (`open_ground`) and planted the habitat's
 * wild trees between the buildings: over a tropical street, rainforest crowns wider than the houses
 * and twice their height. What grows there is what grows in any town of that region, which the
 * regional catalogue already says for `residential` land: the trees people plant, at the share seen
 * over built-up ground, and gardens.
 *
 * So where buildings stand close enough to be a town (`TOWN_GROUND_COVERAGE`), unmapped ground
 * carries the `residential` label for scatter alone: the ground's own paint and brush stay those of
 * open ground (`ground: false`). It thins as that ground is painted paving, like the wild plants do
 * (`pavedOpenGroundGate`), down to none: a dense block or a freight yard is not a garden suburb.
 * Where the trees themselves were seen (`TerrainSemanticTile.canopy`) they do not thin, for they
 * stand as they were seen, paved ground or not.
 *
 * Of the garden's own plants, the shrubs, hedges and beds, it takes a few (`TOWN_GARDEN`). Nobody
 * said these are gardens: much of it is courts, lots and streets the map lacks, and a yard's worth
 * of clipped shrubs over a palace court in Jaipur or the sand of Yazd lay there like litter.
 *
 * It lies over a basemap's kilometer-scale classification as well as over bare unmapped ground
 * (`scatterRequestFromTile`). At zoom 7 the forest of the hills runs straight across the city in the
 * valley: central Medellín, with a building on every other patch of ground, was planted with a
 * thousand rainforest trees and four thousand ferns to a zoom-15 tile. So a cell paved over keeps
 * a polygon too, of density 0, or the forest beneath would show through it. Every mapped polygon
 * lies over town ground, so mapped land keeps its class.
 *
 * Related: ground-crowns.ts (the wild plants of unmapped ground), residential-trees.ts (yards
 * guessed round single homes, laid over these), semantic-adapter.ts (where the polygons join the
 * scatter request), molen-terrain building-coverage.ts (the coverage, footprints or evidence).
 */
import {
  type TerrainSemanticTile,
  terrainUrbanGroundCoverage,
  terrainUrbanGroundPaved,
  terrainUrbanGroundRamp,
} from '@bendyline/molen-terrain/kernel';
import type { ScatterPolygon } from '@bendyline/molen-worldgen/kernel';

/**
 * The building coverage from which unmapped ground is a town's. A farmyard alone in its fields
 * covers about 2% of the coverage grid's blurred cell, a hamlet's street 4-5%, a village 8-15%.
 */
export const TOWN_GROUND_COVERAGE = 0.06;

/** The share of a garden suburb's shrubs and beds that town ground is planted with, at its most open. */
export const TOWN_GARDEN = 0.25;

/** A cell outside any town. */
const COUNTRY = -1;

/** Steps the open share is drawn in, so neighboring cells join into one polygon. */
const DENSITY_STEPS = 8;

/** The town ground of `tile` as scatter polygons in batch meters (`size`, the batch's edge). */
export function townGroundPolygons(tile: TerrainSemanticTile, size: number): ScatterPolygon[] {
  if (tile.buildings.length === 0 && tile.builtUp === undefined) return [];
  const { cells, size: grid } = terrainUrbanGroundCoverage(tile);
  const { from, full } = terrainUrbanGroundRamp(undefined);
  const step = size / grid;
  const seen = tile.canopy !== undefined;
  const polygons: ScatterPolygon[] = [];
  for (let row = 0; row < grid; row++) {
    let start = 0;
    let steps = COUNTRY;
    for (let column = 0; column <= grid; column++) {
      const coverage = column < grid ? (cells[row * grid + column] as number) : 0;
      const open =
        coverage < TOWN_GROUND_COVERAGE
          ? COUNTRY
          : Math.round((1 - terrainUrbanGroundPaved(coverage, from, full)) * DENSITY_STEPS);
      if (open === steps) continue;
      if (steps !== COUNTRY) {
        const share = steps / DENSITY_STEPS;
        polygons.push({
          label: 'residential',
          ground: false,
          density: seen ? 1 : share,
          layers: { garden: seen ? share * TOWN_GARDEN : TOWN_GARDEN },
          ring: [
            [start * step, row * step],
            [column * step, row * step],
            [column * step, (row + 1) * step],
            [start * step, (row + 1) * step],
          ],
        });
      }
      start = column;
      steps = open;
    }
  }
  return polygons;
}

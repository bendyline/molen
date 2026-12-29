/** Unmapped ground among buildings is planted as a town's, and stays wild outside it. */
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { TOWN_GARDEN, TOWN_GROUND_COVERAGE, townGroundPolygons } from '../src/kernel/town-ground';

const GRID = 16;
/** A tile whose stored building coverage is `at(column, row)`. */
const covered = (at: (column: number, row: number) => number): TerrainSemanticTile => ({
  ...createEmptyTerrainSemanticTile(),
  buildings: [
    {
      id: 'b',
      class: 'building',
      polygons: [
        {
          outer: [
            [0.1, 0.1],
            [0.11, 0.1],
            [0.11, 0.11],
          ],
        },
      ],
    },
  ],
  buildingCoverage: {
    size: GRID,
    cells: Float32Array.from({ length: GRID * GRID }, (_, i) => at(i % GRID, Math.floor(i / GRID))),
  },
});

describe('town ground', () => {
  it('covers the built part of a tile and leaves the country round it alone', () => {
    const polygons = townGroundPolygons(
      covered((column, row) => (column >= 4 && column < 10 && row === 7 ? 0.1 : 0.02)),
      1600,
    );
    expect(polygons).toHaveLength(1);
    const [town] = polygons;
    expect(town?.label).toBe('residential');
    // Scatter's alone: the ground's paint and brush stay open ground's.
    expect(town?.ground).toBe(false);
    expect(town?.ring).toEqual([
      [400, 700],
      [1000, 700],
      [1000, 800],
      [400, 800],
    ]);
  });

  it('thins as the ground is paved over, down to none in a dense block', () => {
    const density = (coverage: number) =>
      townGroundPolygons(
        covered(() => coverage),
        1600,
      )[0]?.density;
    expect(density(TOWN_GROUND_COVERAGE - 0.01)).toBeUndefined();
    expect(density(TOWN_GROUND_COVERAGE + 0.01)).toBeGreaterThan(0.8);
    expect(density(0.25)).toBeLessThan(density(0.1));
    expect(density(0.25)).toBeGreaterThan(0);
    // Still a polygon, so a classified forest beneath the block does not show through it.
    expect(density(0.8)).toBe(0);
  });

  it('leaves trees that were seen as many as they were, paved ground or not', () => {
    const tile = covered(() => 0.8);
    tile.canopy = { box: [0, 0, 1, 1], columns: 1, rows: 1, values: new Uint8Array([40]) } as never;
    const [paved] = townGroundPolygons(tile, 1600);
    expect(paved?.density).toBe(1);
    // The survey saw trees. Nothing says the paving between them is a garden.
    expect(paved?.layers?.garden).toBe(0);
  });

  it('has few of a garden suburb’s shrubs and beds', () => {
    const [open] = townGroundPolygons(
      covered(() => TOWN_GROUND_COVERAGE + 0.01),
      1600,
    );
    expect(open?.layers).toEqual({ garden: TOWN_GARDEN });
    expect(TOWN_GARDEN).toBeLessThan(0.5);
  });

  it('has nothing to say of a tile with no building and no evidence', () => {
    expect(townGroundPolygons(createEmptyTerrainSemanticTile(), 1600)).toEqual([]);
  });
});

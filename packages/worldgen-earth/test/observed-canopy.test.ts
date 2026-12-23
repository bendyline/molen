import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  interpolateTerrainCanopy,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { FLAT_GROUND, PLACEMENT_STRIDE, sampleScatter } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { projectWgs84 } from '../src/kernel/projection';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { semanticTileToBatch } from '../src/kernel/semantic-adapter';
import { worldgenTileBudgetForQuality } from '../src/kernel/tile-budgets';
import { loadDefaultPack } from './helpers/pack';

const json = async (name: string) =>
  JSON.parse(await readFile(new URL(`../../../content/ecology/${name}`, import.meta.url), 'utf8'));
const environment = createRegionalEnvironment(
  {
    atlas: await json('ecoregions.json'),
    catalogs: [regionalCatalogSchema.parse(await json('regional.catalog.json'))],
  },
  1,
);
const pack = await loadDefaultPack();

const canopy = (columns: number, values: number[]): NonNullable<TerrainSemanticTile['canopy']> => ({
  source: 'test',
  year: 2020,
  columns,
  rows: values.length / columns,
  box: [0, 0, 1, 1],
  values,
});

/**
 * Trees standing on a 250 m tile in the English Midlands, west and east of its middle, and how many
 * of them within 10 m of the edge of its one piece of ground, which stops `inset` short of the tile.
 */
function trees(label: string, evidence?: NonNullable<TerrainSemanticTile['canopy']>, inset = 0) {
  const size = 250;
  const [originX, originZ] = projectWgs84(-1.5, 52.4);
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    {
      class: label,
      polygons: [
        {
          outer: [
            [inset, inset],
            [1 - inset, inset],
            [1 - inset, 1 - inset],
            [inset, 1 - inset],
          ],
        },
      ],
    },
  ];
  if (evidence !== undefined) tile.canopy = evidence;
  const geom = {
    level: 16,
    x: 0,
    z: 0,
    originX,
    originZ,
    size,
    metersPerUnit: 1,
    levelBelowMax: 1,
  };
  const batch = semanticTileToBatch(tile, geom, { pack, environment });
  if (!batch.scatter || !batch.scatterEnvironment) throw new Error('expected regional scatter');
  const wanted = new Set(['residential_trees', 'observed_trees']);
  const doc = batch.scatterEnvironment.doc;
  const sample = sampleScatter({
    ...batch.scatterEnvironment,
    doc: { ...doc, rules: doc.rules.filter((rule) => wanted.has(rule.id.split('/').pop() ?? '')) },
    request: batch.scatter,
    ground: FLAT_GROUND,
    tier: 0,
    budget: worldgenTileBudgetForQuality('high', 0),
  });
  const count = { west: 0, east: 0, edge: 0, height: 0 };
  for (const set of sample.placements)
    for (let i = 0; i < set.count; i++) {
      const x = set.data[i * PLACEMENT_STRIDE] as number;
      const z = set.data[i * PLACEMENT_STRIDE + 2] as number;
      count[x < size / 2 ? 'west' : 'east']++;
      count.height += set.data[i * PLACEMENT_STRIDE + 5] as number;
      const [near, far] = [inset * size + 10, (1 - inset) * size - 10];
      if (Math.min(x, z) < near || Math.max(x, z) > far) count.edge++;
    }
  count.height /= Math.max(1, count.west + count.east);
  return count;
}

describe('planting to the tree cover seen from above', () => {
  it('blends between the cells of a canopy grid', () => {
    const grid = canopy(2, [0, 0.4, 0.2, 0.6]);
    expect(interpolateTerrainCanopy(grid, 0.25, 0.25)).toBeCloseTo(0);
    expect(interpolateTerrainCanopy(grid, 0.5, 0.25)).toBeCloseTo(0.2);
    expect(interpolateTerrainCanopy(grid, 0.5, 0.5)).toBeCloseTo(0.3);
    // Past the outermost centers it holds the nearest cell.
    expect(interpolateTerrainCanopy(grid, 1.2, -0.1)).toBeCloseTo(0.4);
  });

  it('plants a neighborhood as leafy as it was seen, and at the average where nobody looked', () => {
    const average = trees('residential');
    const seen = trees('residential', canopy(2, [0, 0.5]));
    expect(average.west + average.east).toBeGreaterThan(20);
    expect(seen.west).toBeLessThan(seen.east / 4);
    expect(seen.east).toBeGreaterThan(average.east);
    const bare = trees('residential', canopy(1, [0]));
    expect(bare.west + bare.east).toBe(0);
  });

  it('draws the trees as tall as they were measured', () => {
    const evidence = canopy(1, [0.2]);
    const seen = trees('residential', evidence);
    const heights = (meters: number) => ({
      ...evidence,
      heights: {
        columns: 1,
        rows: 1,
        box: [0, 0, 1, 1] as [number, number, number, number],
        values: [meters],
      },
    });
    const low = trees('residential', heights(6));
    expect(low.height).toBeLessThan(seen.height * 0.6);
    expect(low.west + low.east).toBeGreaterThan(seen.west + seen.east);
    expect(trees('residential', heights(0))).toEqual(seen);
  });

  it('stands trees on rough ground and fields only where they were seen', () => {
    for (const label of ['scrub', 'farmland']) {
      const none = trees(label, undefined, 0.05);
      expect(none.west + none.east, label).toBe(0);
      const seen = trees(label, canopy(2, [0, 0.15]), 0.05);
      expect(seen.east, label).toBeGreaterThan(12);
      expect(seen.west, label).toBeLessThan(seen.east / 2);
    }
  });

  it("gathers a field's trees in its hedges and leaves them scattered over scrub", () => {
    const evidence = canopy(1, [0.15]);
    const field = trees('farmland', evidence, 0.05);
    expect(field.edge).toBeGreaterThan((field.west + field.east) * 0.8);
    const scrub = trees('scrub', evidence, 0.05);
    expect(scrub.edge).toBeLessThan((scrub.west + scrub.east) * 0.5);
  });
});

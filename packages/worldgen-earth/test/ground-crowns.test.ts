import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  TERRAIN_GROUND_CROWNS,
  terrainGroundCrown,
} from '@bendyline/molen-terrain/kernel';
import { FLAT_GROUND, PLACEMENT_STRIDE, sampleScatter } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { batchGroundCrowns, pavedOpenGroundGate } from '../src/kernel/ground-crowns';
import { projectWgs84 } from '../src/kernel/projection';
import { createRegionResolver } from '../src/kernel/region';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { residentialTreePolygons } from '../src/kernel/residential-trees';
import { scatterRequestFromTile, semanticTileToBatch } from '../src/kernel/semantic-adapter';
import { worldgenTileBudgetForQuality } from '../src/kernel/tile-budgets';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

// Loaded once and outside a test's time limit: a thousand style documents.
const [pack, atlas] = await Promise.all([loadDefaultPack(), loadDefaultAtlas()]);
const json = async (name: string) =>
  JSON.parse(await readFile(new URL(`../../../content/ecology/${name}`, import.meta.url), 'utf8'));
const catalog = regionalCatalogSchema.parse(await json('regional.catalog.json'));
const environment = createRegionalEnvironment(
  { atlas: await json('ecoregions.json'), catalogs: [catalog] },
  1,
);

const square = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as [number, number][];

describe('shrubs on the painted crowns', () => {
  it("maps a batch's local meters onto the ground's world pattern", () => {
    const geom = { originX: -10_712_345.5, originZ: 3_812_007.25, size: 300 };
    const crowns = batchGroundCrowns(createEmptyTerrainSemanticTile(), geom);
    const [i0, j0, i1, j1] = crowns.cells([0, 0, geom.size, geom.size]);
    const { cell } = TERRAIN_GROUND_CROWNS;
    expect([i0, j0]).toEqual([Math.floor(geom.originX / cell), Math.floor(geom.originZ / cell)]);
    expect([i1, j1]).toEqual([
      Math.floor((geom.originX + geom.size) / cell),
      Math.floor((geom.originZ + geom.size) / cell),
    ]);
    for (const [i, j] of [
      [i0, j0],
      [i0 + 7, j1 - 3],
    ] as const) {
      const local = crowns.crown(i, j);
      const world = terrainGroundCrown(i, j);
      expect(local.x + geom.originX).toBeCloseTo(world.x, 6);
      expect(local.z + geom.originZ).toBeCloseTo(world.z, 6);
      expect(local.radius).toBe(world.radius);
    }
    // No footprints, nothing paved over.
    expect(crowns.open?.(150, 150, 'open_ground')).toBe(1);
  });

  it('paves over built-up ground as the land cover does, and only urban classes', () => {
    const tile = createEmptyTerrainSemanticTile();
    // A block of houses covering the tile's south-west corner.
    tile.buildings = Array.from({ length: 36 }, (_, k) => {
      const x = 0.02 + (k % 6) * 0.04,
        z = 0.02 + Math.floor(k / 6) * 0.04;
      return {
        polygons: [
          {
            outer: [
              [x, z],
              [x + 0.03, z],
              [x + 0.03, z + 0.03],
              [x, z + 0.03],
            ] as [number, number][],
          },
        ],
      };
    });
    const crowns = batchGroundCrowns(tile, { originX: 0, originZ: 0, size: 500 });
    expect(crowns.open?.(60, 60, 'residential')).toBeLessThan(0.2);
    expect(crowns.open?.(60, 60, 'open_ground')).toBeLessThan(0.2);
    expect(crowns.open?.(60, 60, 'scrub')).toBe(1);
    expect(crowns.open?.(450, 450, 'residential')).toBe(1);
  });

  it("keeps a suburb's brush where its houses cover a quarter of the ground, as it is painted", () => {
    const tile = createEmptyTerrainSemanticTile();
    // 15 m houses on 30 m lots: a quarter of the ground under roofs, as in suburban Cupertino.
    tile.buildings = Array.from({ length: 256 }, (_, k) => {
      const x = 0.01 + (k % 16) * 0.06,
        z = 0.01 + Math.floor(k / 16) * 0.06;
      return {
        polygons: [
          {
            outer: [
              [x, z],
              [x + 0.03, z],
              [x + 0.03, z + 0.03],
              [x, z + 0.03],
            ] as [number, number][],
          },
        ],
      };
    });
    const crowns = batchGroundCrowns(tile, { originX: 0, originZ: 0, size: 500 });
    expect(crowns.open?.(250, 250, 'residential')).toBe(1);
    // Unmapped ground at the same coverage, on the shared ramp, loses about a sixth of its brush.
    expect(crowns.open?.(250, 250, 'open_ground')).toBeLessThan(0.9);
  });

  /**
   * The crowns a square tile of open ground paints at a place, and how many of them carry a plant
   * in the tile's near placements (and none among its placements).
   */
  function crownsAt(
    longitude: number,
    latitude: number,
    size: number,
    quality: 'economy' | 'balanced' | 'high',
  ): { brush: number; painted: number; planted: number; layered: number } {
    const [x, z] = projectWgs84(longitude, latitude);
    const geom = {
      level: 16,
      x: 0,
      z: 0,
      originX: x,
      originZ: z,
      size,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    const scatter = environment.scatter([x, z, x + size, z + size]);
    if (!scatter) throw new Error('Missing habitat');
    const crownRule = scatter.doc.rules.find((rule) => rule.crowns !== undefined);
    const brush = crownRule?.crowns?.open_ground ?? 0;
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover = [{ class: 'open_ground', polygons: [{ outer: square }] }];
    const request = scatterRequestFromTile(tile, geom, scatter.doc.defaults.avoid, 1);
    const crowns = batchGroundCrowns(tile, geom);
    const sample = sampleScatter({
      ...scatter,
      crowns,
      request,
      ground: FLAT_GROUND,
      tier: 0,
      budget: worldgenTileBudgetForQuality(quality, 0),
    });
    // Plants by the crown cell they stand in (a crown keeps at least a meter inside its cell, so
    // float32 positions cannot land in the next one), with their positions and reach bytes.
    const { cell } = TERRAIN_GROUND_CROWNS;
    const cellOf = (px: number, pz: number) =>
      `${Math.floor((geom.originX + px) / cell)},${Math.floor((geom.originZ + pz) / cell)}`;
    const placed = new Map<string, [number, number, number | undefined]>();
    const near = sample.near;
    for (let k = 0; k < (near?.count ?? 0); k++) {
      const px = near?.data[k * PLACEMENT_STRIDE] as number,
        pz = near?.data[k * PLACEMENT_STRIDE + 2] as number;
      placed.set(cellOf(px, pz), [px, pz, near?.reach?.[k]]);
    }
    const layer = new Set<string>();
    for (const set of sample.placements)
      for (let k = 0; k < set.count; k++) {
        const px = set.data[k * PLACEMENT_STRIDE] as number,
          pz = set.data[k * PLACEMENT_STRIDE + 2] as number;
        layer.add(`${px.toFixed(1)},${pz.toFixed(1)}`);
      }
    const [i0, j0, i1, j1] = crowns.cells([0, 0, size, size]);
    let painted = 0,
      planted = 0,
      layered = 0;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const crown = crowns.crown(i, j);
        if (crown.x < 0 || crown.z < 0 || crown.x >= size || crown.z >= size) continue;
        if (crown.brush > brush) continue;
        painted++;
        const plant = placed.get(`${i},${j}`);
        // On its crown, carrying the crown's reach byte: the ground paints the crown again
        // exactly where a host stops drawing the plant.
        if (
          plant !== undefined &&
          Math.hypot(plant[0] - crown.x, plant[1] - crown.z) < 0.01 &&
          plant[2] === Math.round(crown.reach * 255)
        )
          planted++;
        if (layer.has(`${crown.x.toFixed(1)},${crown.z.toFixed(1)}`)) layered++;
      }
    return { brush, painted, planted, layered };
  }

  it("stands a desert shrub on every crown Yuma's open ground paints", () => {
    const yuma = crownsAt(-114.6459, 32.6875, 200, 'balanced');
    expect(yuma.brush).toBeGreaterThan(0.3);
    // About a third of the 625 cells hold a crown at the open ground's brush.
    expect(yuma.painted).toBeGreaterThan(150);
    expect(yuma.planted).toBe(yuma.painted);
    expect(yuma.layered).toBe(0);
  });

  it('plants every crown of a whole zoom-13 tile, past any scatter cap', () => {
    // Worcester, South Africa, in the fynbos: a zoom-13 tile there is about 4 km across, and its
    // open ground paints tens of thousands of crowns. The rule's own cap once planted 2,180 to
    // 8,910 of 42,000, and the rest faded from dark discs to bare ground as a driver reached them.
    const worcester = crownsAt(19.44, -33.65, 3370, 'high');
    expect(worcester.painted).toBeGreaterThan(30_000);
    expect(worcester.planted).toBe(worcester.painted);
    // Among so many, a plant of another rule may stand within centimeters of a crown by chance.
    expect(worcester.layered).toBeLessThan(10);
  });
});

/** Built-up evidence over a tile: one share per column, west to east. */
function evidence(
  ...columns: number[]
): NonNullable<ReturnType<typeof createEmptyTerrainSemanticTile>['builtUp']> {
  return {
    source: 'fixture',
    year: 2020,
    columns: columns.length,
    rows: 1,
    box: [0, 0, 1, 1],
    values: columns,
  };
}

describe('wild plants on paved ground', () => {
  const rule = (classes: string[], crowns?: Record<string, number>) =>
    ({
      id: `r/${classes.join('+')}${crowns ? '/crowns' : ''}`,
      classes,
      ...(crowns ? { crowns } : {}),
    }) as Parameters<ReturnType<typeof pavedOpenGroundGate>>[0];
  const accepted = (
    gate: ReturnType<typeof pavedOpenGroundGate>,
    r: ReturnType<typeof rule>,
    x0: number,
    x1: number,
  ) => {
    let kept = 0,
      total = 0;
    for (let x = x0 + 0.5; x < x1; x += 2.3)
      for (let z = 0.5; z < 400; z += 2.3) {
        total++;
        if (gate(r, x, z)) kept++;
      }
    return kept / total;
  };

  it('thins rules of unmapped ground by the share the ground paves over, and only those', () => {
    const tile = createEmptyTerrainSemanticTile();
    // A yard nobody mapped in the west (60% built, past the paving ramp), half paved in the
    // middle (30%: the ramp's midpoint), open ground in the east.
    tile.builtUp = evidence(0.6, 0.6, 0.3, 0.3, 0, 0);
    const gate = pavedOpenGroundGate(tile, { originX: 1000, originZ: 2000, size: 600 });
    const open = rule(['open_ground']);
    expect(accepted(gate, open, 0, 150)).toBe(0);
    const half = accepted(gate, open, 230, 370);
    expect(half).toBeGreaterThan(0.3);
    expect(half).toBeLessThan(0.7);
    expect(accepted(gate, open, 450, 600)).toBe(1);
    // A rule laid out for mapped ground, or standing on the painted crowns, is left alone.
    expect(accepted(gate, rule(['residential']), 0, 150)).toBe(1);
    expect(accepted(gate, rule(['open_ground', 'park']), 0, 150)).toBe(1);
    expect(accepted(gate, rule(['open_ground'], { open_ground: 0.4 }), 0, 150)).toBe(1);
    // No evidence and no footprints: nothing is paved.
    const bare = pavedOpenGroundGate(createEmptyTerrainSemanticTile(), {
      originX: 0,
      originZ: 0,
      size: 600,
    });
    expect(accepted(bare, open, 0, 600)).toBe(1);
  });

  it('decides each world position the same way whichever batch asks', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.builtUp = evidence(0.3);
    const a = pavedOpenGroundGate(tile, { originX: 5000, originZ: 7000, size: 400 });
    const b = pavedOpenGroundGate(tile, { originX: 4900, originZ: 6950, size: 400 });
    const open = rule(['open_ground']);
    let same = 0;
    for (let k = 0; k < 200; k++) {
      const x = 120 + (k % 20) * 3.1,
        z = 80 + Math.floor(k / 20) * 2.9;
      if (a(open, x, z) === b(open, x + 100, z + 50)) same++;
    }
    expect(same).toBe(200);
  });

  it("stands no wild trees on a Tokyo container yard's unmapped ground", async () => {
    // Shinagawa's container terminal: no land use mapped, 40-50% built by the settlement layer.
    const [x, z] = projectWgs84(139.7585, 35.6235);
    const size = 250;
    const geom = {
      level: 16,
      x: 0,
      z: 0,
      originX: x,
      originZ: z,
      size,
      metersPerUnit: 1,
      levelBelowMax: 1,
    };
    const planted = (built: number | undefined): number => {
      const tile = createEmptyTerrainSemanticTile();
      if (built !== undefined) tile.builtUp = evidence(built);
      const batch = semanticTileToBatch(tile, geom, { pack, environment });
      if (!batch.scatter || !batch.scatterEnvironment) throw new Error('expected regional scatter');
      const sample = sampleScatter({
        ...batch.scatterEnvironment,
        request: batch.scatter,
        ground: FLAT_GROUND,
        tier: 0,
        budget: worldgenTileBudgetForQuality('high', 0),
      });
      return sample.placements.reduce((sum, set) => sum + set.count, 0) + (sample.near?.count ?? 0);
    };
    const lawn = planted(undefined);
    expect(lawn).toBeGreaterThan(100);
    expect(planted(0.05)).toBe(lawn);
    // A tenth built is a town's edge: garden trees and shrubs, not the wild ones.
    expect(planted(0.1)).not.toBe(lawn);
    expect(planted(0.1)).toBeGreaterThan(0);
    expect(planted(0.45)).toBe(0);
  });

  it('guesses no garden round a shed on a paved yard nobody mapped', async () => {
    const regions = createRegionResolver(atlas, { metersPerUnit: 1 });
    const [x, z] = projectWgs84(139.7585, 35.6235);
    const geom = {
      level: 16,
      x: 0,
      z: 0,
      originX: x,
      originZ: z,
      size: 250,
      metersPerUnit: 1,
      levelBelowMax: 1,
    };
    const yards = (built: number | undefined, landcover: 'residential' | undefined) => {
      const tile = createEmptyTerrainSemanticTile();
      // A gatehouse of 100 square meters in the middle, on unmapped ground or a mapped estate.
      tile.buildings = [
        {
          polygons: [
            {
              outer: [
                [0.48, 0.48],
                [0.52, 0.48],
                [0.52, 0.52],
                [0.48, 0.52],
              ],
            },
          ],
        },
      ];
      if (landcover !== undefined)
        tile.landcover = [{ class: landcover, polygons: [{ outer: square }] }];
      if (built !== undefined) tile.builtUp = evidence(built);
      return residentialTreePolygons(tile, geom, { pack, atlas, regions, environment });
    };
    const garden = yards(undefined, undefined);
    expect(garden.length).toBeGreaterThan(0);
    expect(yards(0.6, undefined)).toHaveLength(0);
    // Half paved, half the canopy.
    const half = yards(0.3, undefined);
    expect(half[0]?.density).toBeCloseTo((garden[0]?.density as number) / 2, 2);
    // A mapped residential estate keeps its gardens whatever the evidence says.
    expect(yards(0.6, 'residential')).toEqual(yards(undefined, 'residential'));
  });
});

/**
 * Street trees through the production adapter and the shipped ecology: regional broadleaves on
 * the sites molen-terrain plans, within the tile's instance budget, the same trees a level coarser
 * where they survive, and none without ecology or with the feature off.
 */
import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  planStreetTrees,
  STREET_TREE_DEFAULTS,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import type { ScatterStreetTrees } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { projectWgs84 } from '../src/kernel/projection';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import {
  createRegionalEnvironment,
  type RegionalEnvironment,
} from '../src/kernel/regional-environment';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { STREET_TREE_SHARE, streetTreeRequests } from '../src/kernel/street-trees';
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

/**
 * A residential block in Seattle's Wallingford: a finest tile 400 m across, or (`levelBelowMax`
 * above 0) the coarser tile whose north-west corner it is.
 */
function geometry(levelBelowMax = 0): TileGeometry {
  const [x, z] = projectWgs84(-122.335, 47.66);
  return {
    level: 16 - levelBelowMax,
    x: 0,
    z: 0,
    originX: x,
    originZ: z,
    size: 400 * 2 ** levelBelowMax,
    metersPerUnit: 1,
    levelBelowMax,
  };
}

/**
 * An east-west residential street at z = 200 m with houses along both sides, from x = -20 to
 * 420 m, in the coordinates of a tile `size` across with the same corner. `centre` puts a terrace
 * at the back of the sidewalk instead (fronts 6.5 m out, 15 m wide): a town centre's frontage.
 */
function street(size = 400, centre = false): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation = [
    {
      class: 'minor_road',
      subclass: 'residential',
      name: 'North 45th Place',
      lines: [
        [
          [-20 / size, 200 / size],
          [420 / size, 200 / size],
        ],
      ],
    },
  ];
  const half = centre ? 7.5 : 5;
  for (let x = 10; x < 400; x += 16)
    for (const z of centre ? [188.5, 211.5] : [182, 218])
      tile.buildings.push({
        id: `${x}:${z}`,
        class: 'house',
        polygons: [
          {
            outer: [
              [(x - half) / size, (z - 5) / size],
              [(x + half) / size, (z - 5) / size],
              [(x + half) / size, (z + 5) / size],
              [(x - half) / size, (z + 5) / size],
            ],
          },
        ],
      });
  return tile;
}

describe('street trees', () => {
  it('plants regional broadleaves on the planned sites, deterministically', () => {
    const tile = street();
    const rows = { rows: 1 };
    const { props, exclusions } = streetTreeRequests(tile, geometry(), environment, rows);
    const sites = planStreetTrees(
      tile,
      { tileSize: 400, origin: [geometry().originX, geometry().originZ] },
      rows,
    );
    expect(props.length).toBeGreaterThan(20);
    expect(props.map((prop) => prop.identity)).toEqual(sites.map((site) => site.identity));
    expect(exclusions).toHaveLength(props.length);
    for (const prop of props) {
      const base = Object.values(environment.library.plants).find(
        (plant) => prop.model === plant.id || prop.model.startsWith(`${plant.id}.`),
      );
      expect(base, prop.model).toBeDefined();
      expect(['broadleaf', 'palm']).toContain(base?.family);
      // A street tree's height and spread, a little more or less than the preset's.
      expect(prop.scale?.[1]).toBeGreaterThan(0);
      expect(prop.scale?.[0]).toBeGreaterThan(0);
    }
    // One species to the finest tile's rows: each species is a batch (and draws) of its own.
    expect(new Set(props.map((prop) => prop.model)).size).toBe(1);
    expect(streetTreeRequests(street(), geometry(), environment, rows)).toEqual({
      props,
      exclusions,
    });
  });

  it("gives front-yard trees one species of the yards' own", () => {
    const { props } = streetTreeRequests(street(), geometry(), environment, {
      rows: 0,
      yards: 1,
    });
    expect(props.length).toBeGreaterThan(10);
    expect(new Set(props.map((prop) => prop.model)).size).toBe(1);
    const scatter = environment.scatterAt(geometry().originX + 200, geometry().originZ + 200);
    const yard = scatter?.rules.find((rule) => rule.classes.includes('home_canopy'));
    const models = (yard?.populations ?? []).map((population) => population.model);
    for (const prop of props)
      expect(
        models.some((model) => prop.model === model || prop.model.startsWith(`${model}.`)),
        prop.model,
      ).toBe(true);
  });

  it("plants a town centre's pits with the row's species", () => {
    const rows = streetTreeRequests(street(), geometry(), environment, { rows: 1 }).props;
    const centre = street(400, true);
    const frame = { tileSize: 400, origin: [geometry().originX, geometry().originZ] as const };
    for (const options of [{ rows: 1 }, { rows: 0, yards: 1 }]) {
      const sites = planStreetTrees(centre, { ...frame, origin: [...frame.origin] }, options);
      expect(sites.length).toBeGreaterThan(5);
      expect(sites.every((site) => site.planting === 'pit')).toBe(true);
      const { props } = streetTreeRequests(centre, geometry(), environment, options);
      expect(props.map((prop) => prop.identity)).toEqual(sites.map((site) => site.identity));
      // A pit is a street tree: the finest tile's one row species (one batch with its rows).
      expect(new Set(props.map((prop) => prop.model))).toEqual(
        new Set([(rows[0] as { model: string }).model]),
      );
    }
  });

  it('keeps within its share of the budget and keeps the same trees a level coarser', () => {
    const rows = { rows: 1 };
    const fine = streetTreeRequests(street(), geometry(), environment, rows);
    const budget = streetTreeRequests(street(), geometry(), environment, {
      ...rows,
      maxInstances: 40,
    });
    expect(budget.props.length).toBe(Math.floor(40 * (STREET_TREE_SHARE[0] as number)));
    // The coarser tile plants a subset of the same trees, each in its finest tile's species.
    // (The street runs 20 m into the next finest tile east, which the fine tile does not hold.)
    const coarse = streetTreeRequests(street(800), geometry(1), environment, rows).props.filter(
      (prop) => prop.at[0] < 400,
    );
    expect(coarse.length).toBeGreaterThan(0);
    expect(coarse.length).toBeLessThan(fine.props.length);
    for (const prop of coarse) expect(fine.props).toContainEqual(prop);
    expect(streetTreeRequests(street(1600), geometry(2), environment, rows).props).toEqual([]);
  });

  it("plants a region's own shares, a subset of the default plan, by each finest tile's ecology", () => {
    const { originX, originZ } = geometry();
    const base = environment.scatterAt(originX + 200, originZ + 200);
    if (base === undefined) throw new Error('No ecology at the test street');
    // An ecology whose towns plant `west` in the finest tile of the street and `east` beyond it.
    const planting = (
      west: ScatterStreetTrees | undefined,
      east: ScatterStreetTrees | undefined = west,
    ): RegionalEnvironment => ({
      ...environment,
      scatterAt: (x: number) => {
        const streetTrees = x < originX + 400 ? west : east;
        return streetTrees === undefined ? base : { ...base, streetTrees };
      },
    });
    const frame = { tileSize: 400, origin: [originX, originZ] as [number, number] };
    const ids = (props: readonly { identity: string }[]) => props.map((prop) => prop.identity);
    // Rows on both sides and every yard site, so both shares have trees to keep.
    for (const options of [{ rows: 1 }, { rows: 0, yards: 1 }]) {
      const defaults = planStreetTrees(street(), frame, options);
      const half = { rowTrees: 0.5, yardTrees: 0.5 };
      const planted = streetTreeRequests(street(), geometry(), planting(half), {
        rows: options.rows,
      }).props;
      // The ecology's shares scale the plan's `fill` and `yards`, and only drop its sites.
      expect(ids(planted)).toEqual(
        ids(
          planStreetTrees(street(), frame, {
            rows: options.rows,
            fill: STREET_TREE_DEFAULTS.fill * 0.5,
            yards: STREET_TREE_DEFAULTS.yards * 0.5,
          }),
        ),
      );
      expect(planted.length).toBeGreaterThan(0);
      expect(planted.length).toBeLessThan(defaults.length);
      for (const id of ids(planted)) expect(ids(defaults)).toContain(id);
      // No shares, the default plan; a caller's own share wins over the ecology's.
      expect(
        ids(streetTreeRequests(street(), geometry(), planting(undefined), options).props),
      ).toEqual(ids(defaults));
      expect(ids(streetTreeRequests(street(), geometry(), planting(half), options).props)).toEqual(
        ids(
          planStreetTrees(street(), frame, {
            ...options,
            ...(options.yards === undefined ? { yards: STREET_TREE_DEFAULTS.yards * 0.5 } : {}),
            fill: STREET_TREE_DEFAULTS.fill * 0.5,
          }),
        ),
      );
    }
    // A coarser tile reads each finest tile's planting, not its own middle's (the corner of
    // four, here on the planted side): a bare west plants nothing there.
    const bare = planting({ rowTrees: 0, yardTrees: 0 }, undefined);
    expect(streetTreeRequests(street(), geometry(), bare, { rows: 1 }).props).toEqual([]);
    const coarse = streetTreeRequests(street(800), geometry(1), bare, { rows: 1 }).props;
    expect(coarse.filter((prop) => prop.at[0] < 400)).toEqual([]);
    const full = streetTreeRequests(street(800), geometry(1), planting(undefined), { rows: 1 });
    expect(full.props.filter((prop) => prop.at[0] < 400).length).toBeGreaterThan(0);
  });

  it('varies the species from one finest tile to the next', () => {
    const models = new Set<string>();
    for (let x = 0; x < 16; x++)
      for (const prop of streetTreeRequests(street(), { ...geometry(), x }, environment).props)
        models.add(prop.model);
    expect(models.size).toBeGreaterThan(1);
  });

  it('plants none without regional ecology, or with the feature or the scatter off', () => {
    expect(streetTreeRequests(street(), geometry(), undefined).props).toEqual([]);
    const planted = (features: { scatter?: boolean; streetTrees?: boolean }) =>
      semanticTileToBatch(street(), geometry(), {
        pack,
        environment,
        features: { buildings: false, ...features },
      }).props.filter((prop) => prop.identity.startsWith('street-tree:')).length;
    expect(planted({ scatter: true })).toBeGreaterThan(3);
    expect(planted({ scatter: true, streetTrees: false })).toBe(0);
    expect(planted({ scatter: false })).toBe(0);
  });
});

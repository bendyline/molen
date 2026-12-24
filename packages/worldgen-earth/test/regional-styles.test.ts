import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  type TerrainBuildingFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  type BuildingMetrics,
  type ResolvedStylePack,
  type StyleRule,
  selectStyle,
} from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { buildingPieces } from '../src/kernel/building-parts';
import { applyBuildingUse, useStyleClass } from '../src/kernel/building-use';
import { projectWgs84 } from '../src/kernel/projection';
import { createRegionResolver } from '../src/kernel/region';
import {
  createRegionalLibrary,
  type RegionalCatalogDoc,
  type RegionalStyleMix,
  type RegionalStylePlan,
} from '../src/kernel/regional-content';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { createRegionalStyles, styleMixRules } from '../src/kernel/regional-styles';
import { semanticTileToBatch } from '../src/kernel/semantic-adapter';
import { streetFronts } from '../src/kernel/street-fronts';
import { CORE_SETTING, townSettings } from '../src/kernel/town-setting';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const atlas = await loadDefaultAtlas();
const catalog = regionalCatalogSchema.parse(
  JSON.parse(
    await readFile(
      new URL('../../../content/worldgen/regional.catalog.json', import.meta.url),
      'utf8',
    ),
  ),
) as RegionalCatalogDoc;
const library = createRegionalLibrary([catalog], pack);

const PLAN: RegionalStylePlan = {
  id: 'test.plan',
  rules: [
    { when: { setting: ['core'] }, shares: { blocks: 0.5, grand: 0.5 }, local: 'flats' },
    { when: { class: ['house'] }, shares: { local: 1 }, local: 'houses' },
    { when: { class: ['tower'] }, shares: { towers: 1 }, local: 'flats' },
  ],
};
const mix = (over: Partial<RegionalStyleMix> = {}): RegionalStyleMix => ({
  id: 'test.mix',
  title: 'Mix',
  plan: 'test.plan',
  tables: { blocks: { 'x.a': 60, local: 40 }, grand: { 'x.b': 5, 'x.a': 15 } },
  local: { flats: ['own.flat', 'own.flat.open'], houses: ['own.house'] },
  ...over,
});

const SIZE = 600;
const geom = {
  level: 15,
  x: 0,
  z: 0,
  originX: 0,
  originZ: 0,
  size: SIZE,
  metersPerUnit: 1,
  levelBelowMax: 0,
};
const rect = (x: number, z: number, w: number, d: number): TerrainSemanticPoint[] =>
  (
    [
      [x, z],
      [x + w, z],
      [x + w, z + d],
      [x, z + d],
    ] as const
  ).map(([px, pz]): TerrainSemanticPoint => [px / SIZE, pz / SIZE]);
const building = (
  id: number,
  ring: TerrainSemanticPoint[],
  extra: Partial<TerrainBuildingFeature> = {},
): TerrainBuildingFeature => ({ id, class: 'building', polygons: [{ outer: ring }], ...extra });

/** Blocks of joined plots round courts, on a grid of streets: half the ground is built on. */
function oldTown(count = 5, origin = 40): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  for (let row = 0; row < count; row++)
    for (let column = 0; column < count; column++)
      for (let plot = 0; plot < 5; plot++)
        for (const back of [0, 1])
          tile.buildings.push(
            building(
              tile.buildings.length + 1,
              rect(origin + column * 88 + plot * 15, origin + row * 60 + back * 28, 15, 20),
              { levels: 5 },
            ),
          );
  return tile;
}

const regions = createRegionResolver(atlas, { metersPerUnit: 1 });
const environment = createRegionalEnvironment({ catalogs: [catalog] }, 1, regions);

/** Rules in force at a longitude and latitude: a city's, or those of the region there. */
function rulesAt(lon: number, lat: number): readonly StyleRule[] {
  const [x, z] = projectWgs84(lon, lat);
  return environment.stylesAt(x, z);
}

/** Shares of styles 4,000 downtown blocks are given, by the last part of the style's name. */
function shares(rules: readonly StyleRule[], over: Partial<BuildingMetrics> = {}) {
  const found = new Map<string, number>();
  for (let index = 0; index < 4000; index++) {
    const { style, ruleIndex } = selectStyle(
      rules,
      {
        labels: ['building'],
        areaM2: 420,
        perimeterM: 82,
        vertexCount: 4,
        hasHoles: false,
        elongation: 1.2,
        rectangularity: 1,
        levels: 5,
        setting: CORE_SETTING,
        ...over,
      },
      'none',
      `block:${index}`,
    );
    if (ruleIndex < 0) continue;
    const name = style.includes('.regional.') ? 'local' : style.replace(/^.*\./, '');
    found.set(name, (found.get(name) ?? 0) + 1 / 4000);
  }
  return found;
}

describe('style mixes', () => {
  it('reads each rule of a plan as weighted styles, its region’s own among them', () => {
    const rules = styleMixRules(mix(), PLAN);
    // The third rule names a table this mix has none of, so nothing is said of towers.
    expect(rules).toHaveLength(2);
    const weights = Object.fromEntries(
      (rules[0]?.variants ?? []).map(({ style, weight }) => [style, weight]),
    );
    expect(weights['x.a']).toBeCloseTo(0.5 * 0.6 + 0.5 * 0.75);
    expect(weights['x.b']).toBeCloseTo(0.5 * 0.25);
    expect(weights['own.flat']).toBeCloseTo(0.1);
    expect(weights['own.flat.open']).toBeCloseTo(0.1);
    expect(rules[0]?.style).toBe('x.a');
    expect(rules[0]?.when).toEqual({ setting: ['core'] });
    expect(rules[1]?.variants).toEqual([{ style: 'own.house', weight: 1 }]);
  });

  it('answers with the city nearest for its reach, then the region, then nothing', () => {
    const only = (style: string) => ({ tables: { blocks: { [style]: 1 }, grand: { [style]: 1 } } });
    const styles = createRegionalStyles(
      {
        stylePlans: new Map([[PLAN.id, PLAN]]),
        styleMixes: new Map(
          [
            mix({ id: 'big', places: [{ at: [10, 50], reach: 30_000 }], ...only('x.big') }),
            mix({ id: 'small', places: [{ at: [10.2, 50], reach: 4000 }], ...only('x.small') }),
            mix({ id: 'land', regions: ['land'], ...only('x.land') }),
          ].map((entry) => [entry.id, entry]),
        ),
      },
      1,
    );
    const at = (lon: number, lat: number, region?: string): string | undefined => {
      const [x, z] = projectWgs84(lon, lat);
      return styles(x, z, () => region)[0]?.style;
    };
    expect(at(10, 50, 'land')).toBe('x.big');
    // 14.3 km from the big city's middle, inside both circles, and in the small one's own streets.
    expect(at(10.2, 50, 'land')).toBe('x.small');
    expect(at(10.3, 50, 'land')).toBe('x.big');
    // 30 km is measured on the ground, not on the stretched projection: 0.4 degrees is 28.6 km.
    expect(at(9.6, 50, 'land')).toBe('x.big');
    expect(at(9.55, 50, 'land')).toBe('x.land');
    expect(at(9.55, 50, 'sea')).toBeUndefined();
    expect(at(9.55, 50)).toBeUndefined();
  });

  it('refuses a mix whose plan or styles are missing, and two mixes of one region', () => {
    const doc = (styleMixes: RegionalStyleMix[]): RegionalCatalogDoc => ({
      ...catalog,
      id: 'test.catalog',
      profiles: [],
      scatters: [],
      stylePlans: [PLAN],
      styleMixes,
    });
    const make = (mixes: RegionalStyleMix[]) => createRegionalLibrary([doc(mixes)]);
    expect(() => make([mix({ regions: ['a'] })])).not.toThrow();
    expect(() => make([mix({ regions: ['a'], plan: 'test.none' })])).toThrow(/plan/);
    expect(() =>
      make([mix({ regions: ['a'] }), mix({ id: 'test.other', regions: ['a'] })]),
    ).toThrow(/two style mixes/);
    expect(() =>
      createRegionalLibrary([doc([mix({ regions: ['a'] })])], {
        id: catalog.stylePack ?? 'molen.worldgen.default',
        archstyles: {},
      }),
    ).toThrow(/missing style/);
  });
});

describe('the world’s architectural styles', () => {
  const used = new Set<string>();
  for (const entry of library.styleMixes.values())
    for (const table of Object.values(entry.tables))
      for (const style of Object.keys(table)) used.add(style);
  const world = Object.keys(pack.archstyles).filter((id) => id.startsWith('molen.worldgen.world.'));

  it('has more than eighty, each with a place it is built in', () => {
    expect(world.length).toBeGreaterThan(80);
    expect(world.filter((id) => !used.has(id))).toEqual([]);
  });

  it('knows every inhabited region of the atlas', () => {
    const regions = new Set([...library.styleMixes.values()].flatMap((m) => m.regions ?? []));
    const known = new Set(atlas.regions.map((region) => region.id));
    expect([...regions].filter((id) => !known.has(id))).toEqual([]);
    expect(regions.size).toBeGreaterThan(60);
  });

  // A resident would know the streets by these: each city's leading style, and what is not there.
  it.each([
    ['Paris', 2.3322, 48.872, 'haussmann', 0.35, ['brownstone_row', 'straits_shophouse']],
    ['Milan', 9.1855, 45.4655, 'umbertine', 0.15, ['haussmann', 'victorian_commercial']],
    ['London', -0.137, 51.512, 'victorian_commercial', 0.1, ['haussmann', 'chicago_commercial']],
    ['Vienna', 16.369, 48.208, 'gruenderzeit', 0.2, ['haussmann', 'art_deco_tower']],
    ['Singapore', 103.844, 1.283, 'straits_shophouse', 0.15, ['haussmann', 'georgian_terrace']],
    ['Chicago', -87.63, 41.881, 'chicago_commercial', 0.1, ['haussmann', 'straits_shophouse']],
  ])('gives %s its own downtown', (_, lon, lat, leading, least, absent) => {
    const found = shares(rulesAt(lon, lat));
    expect(found.get(leading) ?? 0, JSON.stringify([...found])).toBeGreaterThan(least);
    for (const style of absent) expect(found.get(style) ?? 0, style).toBe(0);
    // No downtown is one style, and none is left to the plain regional block.
    expect(found.size).toBeGreaterThan(4);
    expect(Math.max(...found.values())).toBeLessThan(0.75);
    expect(found.get('local') ?? 0).toBeLessThan(0.5);
  });

  it('dresses European downtowns in ornamented masonry', () => {
    const masonry = /stone|brick|stucco|limestone|granite|sandstone|ashlar|rubble/;
    for (const [lon, lat] of [
      [9.1855, 45.4655],
      [-6.261, 53.344],
      [10.744, 59.912],
      [2.3322, 48.872],
      [16.369, 48.208],
      [14.423, 50.083],
    ] as const) {
      const rules = rulesAt(lon, lat);
      expect(rules.length).toBeGreaterThan(0);
      let ornate = 0;
      const count = 600;
      for (let index = 0; index < count; index++) {
        const { style } = selectStyle(
          rules,
          {
            labels: ['building'],
            areaM2: 500,
            perimeterM: 90,
            vertexCount: 4,
            hasHoles: false,
            elongation: 1.2,
            rectangularity: 1,
            levels: 5,
            setting: CORE_SETTING,
          },
          'none',
          `m:${index}`,
        );
        const doc = pack.archstyles[style];
        const refs = JSON.stringify(doc?.materials.wall.choices ?? []);
        const ornament = doc?.facade?.details?.ornament;
        if (ornament?.cornice !== undefined && masonry.test(refs)) ornate++;
      }
      expect(ornate / count, `${lon} ${lat}`).toBeGreaterThan(0.6);
    }
  });
});

describe('a dense town centre', () => {
  const settingOf = (tile: TerrainSemanticTile, x: number, z: number, area = 300) =>
    townSettings(tile, geom)(x / SIZE, z / SIZE, area, `at:${x}:${z}`);

  it('is where the ground is built on, and nowhere else', () => {
    const town = oldTown();
    expect(settingOf(town, 200, 170)).toBe(CORE_SETTING);
    expect(settingOf(town, 560, 560)).toBeUndefined();
    const suburb = createEmptyTerrainSemanticTile();
    for (let index = 0; index < 400; index++)
      suburb.buildings.push(
        building(index + 1, rect((index % 20) * 30 + 8, Math.floor(index / 20) * 30 + 8, 11, 10)),
      );
    expect(settingOf(suburb, 300, 300, 110)).toBeUndefined();
  });

  it('takes in the row that faces a park, and nothing across it', () => {
    // The blocks end at z = 328, with open ground beyond.
    const at = townSettings(oldTown(), geom);
    const share = (z: number): number => {
      let core = 0;
      for (let index = 0; index < 200; index++)
        if (at(250 / SIZE, z / SIZE, 300, `row:${z}:${index}`) === CORE_SETTING) core++;
      return core / 200;
    };
    expect(share(318)).toBeGreaterThan(0.5);
    expect(share(318)).toBeGreaterThan(share(345));
    expect(share(450)).toBe(0);
  });

  it('does not count a building as its own surroundings', () => {
    const hall = createEmptyTerrainSemanticTile();
    hall.buildings.push(building(1, rect(200, 200, 200, 200)));
    expect(settingOf(hall, 300, 300, 40_000)).toBeUndefined();
  });
});

describe('street walls', () => {
  const tile = createEmptyTerrainSemanticTile();
  // Five joined houses on a street to the north (z = 96), a court and more houses behind.
  tile.buildings = [
    ...[0, 1, 2, 3, 4].map((i) => building(i + 1, rect(100 + i * 10, 104, 10, 14))),
    ...[0, 1, 2, 3, 4].map((i) => building(i + 11, rect(100 + i * 10, 128, 10, 14))),
  ];
  tile.transportation = [
    {
      class: 'minor_road',
      lines: [
        [
          [60 / SIZE, 97 / SIZE],
          [220 / SIZE, 97 / SIZE],
        ],
      ],
    },
  ] as TerrainSemanticTile['transportation'];
  const pieces = buildingPieces(tile.buildings);
  const edgesOf = streetFronts(tile, pieces, SIZE);
  const piece = (id: number) => {
    const found = pieces.find((entry) => entry.feature.id === id);
    if (found === undefined) throw new Error(`no piece ${id}`);
    return found;
  };

  it('are those a street runs past, not the ones on a court', () => {
    expect(edgesOf(piece(3), [1, 3])).toEqual([0]);
    // Behind the street row: its front is a 10 m court, its back is open ground.
    expect(edgesOf(piece(13), [1, 3])).toEqual([2]);
  });

  it('are the same whichever way the outline runs', () => {
    const turned = { ...piece(3) };
    turned.polygon = { ...turned.polygon, outer: [...turned.polygon.outer].reverse() };
    const [edge] = edgesOf(turned, []) ?? [];
    const a = turned.polygon.outer[edge ?? -1],
      b = turned.polygon.outer[((edge ?? -1) + 1) % 4];
    expect((a?.[1] ?? 0) * SIZE).toBeCloseTo(104);
    expect((b?.[1] ?? 0) * SIZE).toBeCloseTo(104);
  });
});

describe('uses in a styled town', () => {
  const identity = (use: string) => ({ use, source: 'identity' }) as never;

  it('reads a public building from the public shares, and says nothing of a tenant', () => {
    expect(useStyleClass(identity('museum'), { area: 2000 })).toBe('civic');
    expect(useStyleClass(identity('theatre'), { area: 2000 })).toBe('civic');
    expect(useStyleClass(identity('office'), { area: 5000 })).toBe('office');
    expect(useStyleClass(identity('museum'), { area: 60 })).toBeUndefined();
    expect(useStyleClass(undefined, { area: 900 })).toBeUndefined();
  });

  it('leaves a bank in its city’s style, and a station in its own', () => {
    const styles = pack.archstyles as ResolvedStylePack['archstyles'];
    const styled = (use: string, placed: boolean): string | undefined => {
      const request = {
        identity: 'f:1',
        labels: ['building'],
        style: 'molen.worldgen.world.exchange_classical',
        outline: [
          [0, 0],
          [50, 0],
          [50, 40],
          [0, 40],
        ] as [number, number][],
      };
      applyBuildingUse(request, identity(use), styles, { area: 2000, height: 25, placed });
      return request.style;
    };
    for (const use of ['office', 'museum', 'hotel', 'civic', 'theatre'])
      expect(styled(use, true), use).toBe('molen.worldgen.world.exchange_classical');
    expect(styled('station', true)).not.toBe('molen.worldgen.world.exchange_classical');
    expect(styled('hotel', false)).toBe('molen.worldgen.use.hotel');
  });
});

describe('a mapped town through the adapter', () => {
  const batchIn = (regionId: string, tile: TerrainSemanticTile, at = geom) => {
    const region = atlas.regions.find((entry) => entry.id === regionId);
    if (region === undefined) throw new Error(regionId);
    const here = { atlas, resolve: () => region, intersecting: () => [region] };
    return semanticTileToBatch(tile, at, {
      pack,
      atlas,
      environment: createRegionalEnvironment({ catalogs: [catalog] }, 1, here),
      regions: here,
      budgets: { maxVertices: 900_000, maxBuildings: 4000 },
      features: { buildings: true, scatter: false },
    }).buildings;
  };

  it('builds an old centre in named styles and leaves a village to its region', () => {
    const town = batchIn('library.italy', oldTown());
    const inner = town.filter((entry) => entry.setting === CORE_SETTING);
    expect(inner.length).toBeGreaterThan(town.length * 0.4);
    const named = inner.filter((entry) => entry.style?.includes('.world.'));
    expect(named.length).toBeGreaterThan(inner.length * 0.4);
    // The same buildings are given the same styles, whatever else the tile was asked for.
    expect(batchIn('library.italy', oldTown()).map((entry) => entry.style)).toEqual(
      town.map((entry) => entry.style),
    );
    const village = createEmptyTerrainSemanticTile();
    for (let index = 0; index < 30; index++)
      village.buildings.push(
        building(index + 1, rect(40 + (index % 6) * 80, 40 + Math.floor(index / 6) * 90, 11, 9)),
      );
    const houses = batchIn('library.italy', village);
    expect(houses.every((entry) => entry.setting === undefined)).toBe(true);
    expect(houses.filter((entry) => entry.style?.includes('.regional.')).length).toBeGreaterThan(
      24,
    );
  });
});

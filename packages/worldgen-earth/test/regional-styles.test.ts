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
import { CORE_SETTING, DOWNTOWN_SETTING, townSettings } from '../src/kernel/town-setting';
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

  it('draws only on styles built as high as the rule asks', () => {
    const tall = (storeys: number, styleStoreys: ReadonlyMap<string, number>) =>
      styleMixRules(
        mix({ tables: { towers: { 'x.a': 60, 'x.b': 30, 'x.any': 10 } } }),
        {
          id: 'test.plan',
          rules: [
            { when: { class: ['tower'] }, shares: { towers: 1 }, storeys, local: 'flats' },
            { when: { heightMin: 45 }, shares: { towers: 0.9, local: 0.1 }, local: 'flats' },
          ],
        },
        styleStoreys,
      ).map((rule) => (rule.variants ?? []).map(({ style }) => style));
    const built = new Map([
      ['x.a', 6],
      ['x.b', 20],
    ]);
    // A style with no entry is built to any height, and a rule with no `storeys` asks for none.
    const every = ['x.a', 'x.b', 'x.any', 'own.flat', 'own.flat.open'];
    expect(tall(14, built)).toEqual([['x.b', 'x.any'], every]);
    expect(tall(6, built)[0]).toEqual(['x.a', 'x.b', 'x.any']);
    // A rule this leaves nothing of is not read, so the next one answers.
    expect(tall(30, new Map([...built, ['x.any', 6]]))).toEqual([every]);
  });

  it('answers with the city nearest for its reach, then the region, then nothing', () => {
    const only = (style: string) => ({ tables: { blocks: { [style]: 1 }, grand: { [style]: 1 } } });
    const styles = createRegionalStyles(
      {
        stylePlans: new Map([[PLAN.id, PLAN]]),
        styleMixes: new Map(
          [
            mix({
              id: 'big',
              places: [{ title: 'Big', at: [10, 50], reach: 30_000, centre: 2000 }],
              ...only('x.big'),
            }),
            mix({
              id: 'small',
              places: [{ title: 'Small', at: [10.2, 50], reach: 4000 }],
              ...only('x.small'),
            }),
            mix({ id: 'land', regions: ['land'], ...only('x.land') }),
          ].map((entry) => [entry.id, entry]),
        ),
        styleStoreys: new Map(),
      },
      1,
    );
    const at = (lon: number, lat: number, region?: string): string | undefined => {
      const [x, z] = projectWgs84(lon, lat);
      return styles.at(x, z, () => region)[0]?.style;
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
    // Downtown is measured on the ground too, and only where a place says how far it goes.
    const downtown = (lon: number, lat: number) => styles.downtown(...projectWgs84(lon, lat));
    expect(downtown(10.027, 50)).toBe(true);
    expect(downtown(10.029, 50)).toBe(false);
    expect(downtown(10.2, 50)).toBe(false);
  });

  it('gives a circle drawn round the middle of a wider one its whole reach', () => {
    const only = (style: string) => ({ tables: { blocks: { [style]: 1 }, grand: { [style]: 1 } } });
    const place = (at: [number, number], reach: number) => [{ title: 'Place', at, reach }];
    const styles = createRegionalStyles(
      {
        stylePlans: new Map([[PLAN.id, PLAN]]),
        styleMixes: new Map(
          [
            mix({ id: 'city', places: place([10, 50], 7000), ...only('x.city') }),
            mix({ id: 'old', places: place([10.002, 50], 1800), ...only('x.old') }),
          ].map((entry) => [entry.id, entry]),
        ),
        styleStoreys: new Map(),
      },
      1,
    );
    const at = (lon: number) => styles.at(...projectWgs84(lon, 50), () => undefined)[0]?.style;
    expect(at(10)).toBe('x.old');
    // 1.7 km out: a quarter of the city's reach and nearly all of the old centre's.
    expect(at(10.0255)).toBe('x.old');
    expect(at(10.03)).toBe('x.city');
  });

  it('builds the canal rings of the Dutch towns mostly as gabled canal houses', () => {
    const row = { areaM2: 95, levels: 4, elongation: 2, labels: ['building', 'attached'] };
    const canals = shares(rulesAt(4.8885, 52.3702), row);
    expect(canals.get('dutch_gable')).toBeGreaterThan(0.55);
    // The nineteenth-century belt past the Singelgracht keeps the city's own shares.
    const belt = shares(rulesAt(4.893, 52.349), row);
    expect(belt.get('dutch_gable')).toBeLessThan(canals.get('dutch_gable') as number);
    // Leiden's middle, inside the circle its city has; and Hoorn's, which has no other.
    expect(shares(rulesAt(4.4935, 52.1595), row).get('dutch_gable')).toBeGreaterThan(0.55);
    expect(shares(rulesAt(5.06, 52.6405), row).get('dutch_gable')).toBeGreaterThan(0.55);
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

  it('tints each choice of material from colors of its own', () => {
    // Red brick and buff brick are one material: written to one palette, only the last was seen.
    for (const id of world)
      for (const [slot, { choices }] of Object.entries(pack.archstyles[id]?.materials ?? {})) {
        const palettes = choices.flatMap((choice) => choice.palette ?? []);
        expect(new Set(palettes).size, `${id} ${slot}`).toBe(palettes.length);
      }
  });

  it('says how high each was built, and has a tower for every city that lists one', () => {
    expect(world.filter((id) => !library.styleStoreys.has(id))).toEqual([]);
    expect([...library.styleStoreys.keys()].filter((id) => !(id in pack.archstyles))).toEqual([]);
    for (const entry of library.styleMixes.values()) {
      const highest = Math.max(
        ...Object.keys(entry.tables.tower ?? {}).map((id) => library.styleStoreys.get(id) ?? 0),
      );
      if (entry.tables.tower) expect(highest, entry.id).toBeGreaterThanOrEqual(14);
    }
  });

  // A resident would know the streets by these: each city's leading style, and what is not there.
  it.each([
    ['Paris', 2.3322, 48.872, 'haussmann', 0.35, ['brownstone_row', 'straits_shophouse']],
    ['Milan', 9.1855, 45.4655, 'umbertine', 0.15, ['haussmann', 'victorian_commercial']],
    ['London', -0.137, 51.512, 'victorian_commercial', 0.1, ['haussmann', 'chicago_commercial']],
    ['Vienna', 16.369, 48.208, 'gruenderzeit', 0.2, ['haussmann', 'art_deco_tower']],
    ['Singapore', 103.844, 1.283, 'straits_shophouse', 0.15, ['haussmann', 'georgian_terrace']],
    ['Chicago', -87.63, 41.881, 'chicago_commercial', 0.1, ['haussmann', 'straits_shophouse']],
    ['San Francisco', -122.42, 37.76, 'bay_victorian', 0.2, ['triple_decker', 'haussmann']],
    ['Mexico City', -99.137, 19.433, 'mexican_terrace', 0.2, ['bay_victorian', 'brownstone_row']],
    ['Lima', -77.032, -12.047, 'limeno_balcony', 0.15, ['bay_victorian', 'victorian_commercial']],
    ['Cairo', 31.243, 30.049, 'pera_apartment', 0.15, ['roshan_house', 'brownstone_row']],
    ['Yerevan', 44.513, 40.179, 'armenian_tuff', 0.35, ['roshan_house', 'glass_tower']],
    ['Mumbai', 72.833, 18.935, 'calcutta_classical', 0.15, ['tong_lau', 'straits_shophouse']],
    ['Hong Kong', 114.17, 22.32, 'tong_lau', 0.2, ['hanok', 'bay_victorian']],
    ['Tokyo', 139.77, 35.672, 'japanese_midrise', 0.35, ['hanok', 'tong_lau']],
    ['Melbourne', 144.963, -37.814, 'victorian_commercial', 0.1, ['brownstone_row', 'haussmann']],
  ])('gives %s its own downtown', (_, lon, lat, leading, least, absent) => {
    const found = shares(rulesAt(lon, lat));
    expect(found.get(leading) ?? 0, JSON.stringify([...found])).toBeGreaterThan(least);
    for (const style of absent) expect(found.get(style) ?? 0, style).toBe(0);
    // No downtown is one style, and none is left to the plain regional block.
    expect(found.size).toBeGreaterThan(4);
    expect(Math.max(...found.values())).toBeLessThan(0.75);
    expect(found.get('local') ?? 0).toBeLessThan(0.5);
  });

  // An old centre's small houses in a region whose towns are modern stood as its suburbs do.
  it.each([
    ['Évora', -7.908, 38.571],
    ['Puebla', -98.198, 19.044],
    ['York', -1.082, 53.96],
    ['Bukhara', 64.414, 39.775],
    ['Kathmandu', 85.307, 27.704],
    ['Lijiang', 100.234, 26.873],
    ['Havana', -82.352, 23.138],
  ])('keeps the old houses inside the old streets of %s', (_, lon, lat) => {
    const [x, z] = projectWgs84(lon, lat);
    expect(environment.downtownAt(x, z)).toBe(true);
    for (const over of [{}, { levels: 2, areaM2: 110, perimeterM: 43 }]) {
      const found = shares(rulesAt(lon, lat), { setting: DOWNTOWN_SETTING, ...over });
      const all = [...found.values()].reduce((sum, share) => sum + share, 0);
      expect(all).toBeCloseTo(1, 3);
      const modern = ['postwar_modern', 'contemporary_infill', 'danwei_block', 'glass_tower'];
      const late = modern.reduce((sum, style) => sum + (found.get(style) ?? 0), 0);
      expect(late, JSON.stringify([...found])).toBeLessThan(0.2);
      // Its own styles, not only the plain houses of the region.
      expect(found.get('local') ?? 0).toBeLessThan(0.75);
    }
  });

  it('builds towers in styles that reach them, wherever the city', () => {
    for (const [lon, lat] of [
      [114.17, 22.32],
      [103.844, 1.283],
      [-46.633, -23.547],
      [28.04, -26.204],
      [55.27, 25.2],
      [72.833, 18.935],
    ] as const) {
      const found = shares(rulesAt(lon, lat), { labels: ['building'], levels: 30, height: 95 });
      for (const [style, share] of found)
        if (style !== 'local' && share > 0)
          expect(
            library.styleStoreys.get(`molen.worldgen.world.${style}`) ?? 0,
            `${lon} ${lat} ${style}`,
          ).toBeGreaterThanOrEqual(14);
      expect(found.get('local') ?? 0, `${lon} ${lat}`).toBeLessThan(0.3);
    }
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

  it('builds the unmapped lots of a listed downtown in the city’s styles, at their height', () => {
    // Streets and one mapped shed: most of Old Delhi's plots are missing from the map.
    const streets = () => {
      const tile = createEmptyTerrainSemanticTile();
      for (const n of [0.15, 0.35, 0.55, 0.75, 0.95])
        tile.transportation.push({
          class: 'minor_road',
          subclass: 'residential',
          lines: [
            [
              [0, n],
              [1, n],
            ],
            [
              [n, 0],
              [n, 1],
            ],
          ],
        });
      tile.buildings.push(building(1, rect(6, 6, 6, 6)));
      return tile;
    };
    const flat = {
      sampleHeight: () => 12,
      slopeAt: () => 0,
      normalAt: (): [number, number, number] => [0, 1, 0],
    };
    const lotsAt = (lon: number, lat: number) => {
      const [originX, originZ] = projectWgs84(lon, lat);
      const at = { ...geom, originX, originZ };
      const options = { pack, atlas, environment, regions, buildingInfill: { seed: 719 } };
      return semanticTileToBatch(streets(), at, options, flat).buildings.filter((entry) =>
        entry.labels.includes('inferred'),
      );
    };
    const named = (lots: ReturnType<typeof lotsAt>) =>
      lots.filter((entry) => entry.style?.includes('.world.'));
    const downtown = lotsAt(80.935, 26.838);
    const suburb = lotsAt(77.45, 28.5);
    expect(downtown.length).toBeGreaterThan(30);
    expect(suburb.length).toBeGreaterThan(30);
    expect(named(downtown).length).toBeGreaterThan(downtown.length * 0.4);
    expect(new Set(named(downtown).map((entry) => entry.style)).size).toBeGreaterThan(1);
    expect(named(suburb)).toEqual([]);
    // The middle of Accra is rows, though its region builds most blocks as houses in yards. A
    // block of 128 m is one or the other, so several tiles of each are read.
    const rows = (places: [number, number][]): number => {
      const lots = places.flatMap(([lon, lat]) => lotsAt(lon, lat));
      return lots.filter((lot) => (lot.partyEdges?.length ?? 0) > 0).length / lots.length;
    };
    const steps = [0, 1, 2, 3];
    const middle = rows(steps.map((step) => [-0.212 + step * 0.003, 5.549]));
    const outside = rows(steps.map((step) => [-1.9 + step * 0.01, 7.4]));
    expect(middle).toBeGreaterThan(0.9);
    expect(outside).toBeLessThan(middle - 0.2);
    // Its row stands on the street, and each lot is as high as its own style is built.
    for (const lot of named(downtown)) {
      const heights = pack.archstyles[lot.style ?? '']?.massing.heightFallback ?? [];
      const most = Math.max(...heights.map((rule) => rule.levels.max));
      expect(lot.levels ?? 0, lot.style).toBeLessThanOrEqual(most);
      if (lot.partyEdges?.length) expect(lot.streetEdges).toEqual([0]);
    }
  });
});

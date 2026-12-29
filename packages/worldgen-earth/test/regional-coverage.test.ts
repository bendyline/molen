import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createEmptyTerrainSemanticTile } from '@bendyline/molen-terrain/kernel';
import { FLAT_GROUND, samplePlacements } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { createEcologyResolver, type EcologyAtlasDoc } from '../src/kernel/ecology-atlas';
import { mappedPropRequests } from '../src/kernel/mapped-props';
import { projectWgs84 } from '../src/kernel/projection';
import { createRegionResolver } from '../src/kernel/region';
import type { RegionAtlasDoc } from '../src/kernel/region-atlas-types';
import { createRegionalLibrary } from '../src/kernel/regional-content';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { scatterRequestFromTile } from '../src/kernel/semantic-adapter';

const atlasBytes = await readFile(
  new URL('../../../content/ecology/ecoregions.json', import.meta.url),
);
const catalogBytes = await readFile(
  new URL('../../../content/ecology/regional.catalog.json', import.meta.url),
);
const atlas = JSON.parse(atlasBytes.toString()) as EcologyAtlasDoc;
const catalog = regionalCatalogSchema.parse(JSON.parse(catalogBytes.toString()));
const geography = createEcologyResolver(atlas);
const library = createRegionalLibrary([catalog]);

describe('shipped global ecological coverage', () => {
  it('uses the Scots pine palette in the mapped Stockholm cemetery', async () => {
    const architecture = JSON.parse(
      await readFile(new URL('../../../content/earth/world.atlas.json', import.meta.url), 'utf8'),
    ) as RegionAtlasDoc;
    const regions = createRegionResolver(architecture, { metersPerUnit: 1 });
    const environment = createRegionalEnvironment({ atlas, catalogs: [catalog] }, 1, regions);
    const [insideX, insideZ] = projectWgs84(18.1003, 59.2731);
    const [outsideX, outsideZ] = projectWgs84(18.0917, 59.2728);
    const model = 'molen.ecology.plant.scots_pine_woodland';
    const crown = environment.library.plants[model];
    expect(crown?.leafType).toBe('needleleaved');
    expect(crown?.crownBase).toBeGreaterThan(0.5);
    const inside = environment.scatterAt(insideX, insideZ);
    expect(inside?.rules.find((rule) => rule.id === 'forest')?.populations[0]?.model).toBe(model);
    expect(environment.scatterAt(outsideX, outsideZ)?.id).toBe(
      'molen.ecology.scatter.temperate.european_broadleaf',
    );
    const mixed = environment.scatter([outsideX - 1, outsideZ - 100, insideX + 1, insideZ + 100]);
    const pine = mixed?.doc.rules.find((rule) => rule.populations[0]?.model === model);
    if (pine === undefined || mixed?.acceptsRule === undefined)
      throw new Error('Missing pine rule');
    expect(mixed.acceptsRule(pine, 1, 100)).toBe(false);
    expect(mixed.acceptsRule(pine, insideX - outsideX + 1, insideZ - outsideZ + 100)).toBe(true);
  });

  it('keeps Pacific evergreens green in autumn while deciduous trees change', () => {
    const environment = createRegionalEnvironment(
      { atlas, catalogs: [catalog], vegetationMonth: 10 },
      1,
    );
    const [x, z] = projectWgs84(-122.33, 47.6);
    expect(environment.modelAt('molen.ecology.plant.cedar', x, z)).toBe(
      'molen.ecology.plant.cedar',
    );
    expect(environment.modelAt('molen.ecology.plant.fir', x, z)).toBe('molen.ecology.plant.fir');
    expect(environment.modelAt('molen.ecology.plant.maple', x, z)).toContain('.autumn');
    const scatter = environment.at(x, z).scatter;
    const home = scatter?.rules.find((rule) => rule.id === 'home_canopy');
    const park = scatter?.rules.find((rule) => rule.id === 'park');
    expect(home?.populations.some((p) => p.model.includes('cedar'))).toBe(true);
    expect(park?.populations.some((p) => p.model.includes('maple'))).toBe(true);
  });
  it('keeps Pacific Northwest stands mostly evergreen, with Douglas-fir only in its range', () => {
    const scatterAt = (lon: number, lat: number) => {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${lon}, ${lat}`);
      return library.select({ ecoregion }).scatter;
    };
    const sammamish = scatterAt(-122.036, 47.61);
    for (const id of ['forest', 'park', 'home_canopy', 'residential_trees', 'open_trees']) {
      const rule = sammamish?.rules.find((entry) => entry.id === id);
      if (rule === undefined) throw new Error(`Missing Sammamish rule ${id}`);
      const total = rule.populations.reduce((sum, p) => sum + p.weight, 0);
      const deciduous = rule.populations
        .filter((p) => library.plants[p.model]?.phenology !== undefined)
        .reduce((sum, p) => sum + p.weight, 0);
      // October colour is an accent among the conifers, not a third of the canopy.
      expect(deciduous / total, id).toBeLessThanOrEqual(0.2);
      expect(rule.populations[0]?.model, id).toBe('molen.ecology.plant.douglas_fir');
    }
    const ketchikan = scatterAt(-131.64, 55.34);
    const models = ketchikan?.rules.flatMap((rule) => rule.populations.map((p) => p.model)) ?? [];
    expect(models).toContain('molen.ecology.plant.sitka_spruce');
    expect(models.some((model) => /douglas_fir|maple/.test(model))).toBe(false);
  });

  it('changes deciduous appearance without moving or resizing the generated plants', () => {
    const [x, z] = projectWgs84(8.4, 48.9);
    const run = (month: number) => {
      const env = createRegionalEnvironment(
        { atlas, catalogs: [catalog], vegetationMonth: month },
        1,
      );
      const scatter = env.scatter([x, z, x + 200, z + 200]);
      if (!scatter) throw new Error('Missing seasonal fixture');
      const request = scatterRequestFromTile(
        {
          ...createEmptyTerrainSemanticTile(),
          landcover: [
            {
              class: 'forest',
              polygons: [
                {
                  outer: [
                    [0, 0],
                    [1, 0],
                    [1, 1],
                    [0, 1],
                  ],
                },
              ],
            },
          ],
        },
        {
          level: 16,
          x: 0,
          z: 0,
          originX: x,
          originZ: z,
          size: 200,
          metersPerUnit: 1,
          levelBelowMax: 0,
        },
        scatter.doc.defaults.avoid,
        1,
      );
      const sets = samplePlacements({
        ...scatter,
        request,
        ground: FLAT_GROUND,
        tier: 0,
        budget: { maxInstances: 2000, maxInstancesPerRule: 2000, maxPropModels: 12 },
      });
      for (const set of sets) expect(env.library.plants[set.modelRef]).toBeDefined();
      return sets;
    };
    const summer = run(7),
      winter = run(1);
    expect(winter.some((set) => set.modelRef.endsWith('.winter'))).toBe(true);
    expect(
      winter
        .map((set) => ({
          ...set,
          modelRef: set.modelRef.replace(/\.winter$/, ''),
          setId: set.setId.replace(/\.winter$/, ''),
        }))
        .sort((a, b) => a.modelRef.localeCompare(b.modelRef)),
    ).toEqual([...summer].sort((a, b) => a.modelRef.localeCompare(b.modelRef)));
  });
  it('uses observed cultivation and water context without turning dry desert or inland forest into palms and mangroves', () => {
    const env = createRegionalEnvironment({ atlas, catalogs: [catalog] }, 1);
    const [x, z] = projectWgs84(12, 24);
    const geom = {
      level: 16,
      x: 0,
      z: 0,
      originX: x,
      originZ: z,
      size: 200,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover = [
      {
        class: 'orchard',
        trees: 'date_palms',
        irrigated: true,
        polygons: [
          {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ],
          },
        ],
      },
    ];
    const scatter = env.scatter([x, z, x + 200, z + 200]);
    if (!scatter) throw new Error('Missing regional environment');
    const run = () =>
      samplePlacements({
        ...scatter,
        request: scatterRequestFromTile(tile, geom, scatter.doc.defaults.avoid, 1),
        ground: FLAT_GROUND,
        tier: 0,
        budget: { maxInstances: 2000, maxInstancesPerRule: 2000, maxPropModels: 12 },
      });
    const dates = run();
    expect(new Set(dates.map((set) => set.modelRef))).toEqual(
      new Set(
        ['', '.spreading', '.slender'].map((suffix) => `molen.ecology.plant.date_palm${suffix}`),
      ),
    );
    expect(dates.reduce((sum, set) => sum + set.count, 0)).toBeGreaterThan(300);
    const land = tile.landcover[0];
    if (!land) throw new Error('Missing land fixture');
    tile.landcover[0] = {
      ...land,
      class: 'scrub',
      trees: undefined,
      irrigated: undefined,
    };
    expect(run().some((set) => set.modelRef.includes('palm'))).toBe(false);
    const mangroveDoc = library.scatters.get('molen.ecology.scatter.mangrove');
    if (!mangroveDoc) throw new Error('Missing mangrove fixture');
    tile.landcover[0] = { ...land, class: 'forest', trees: undefined, irrigated: undefined };
    const mangroves = () =>
      samplePlacements({
        request: scatterRequestFromTile(tile, geom, mangroveDoc.defaults.avoid, 1),
        doc: mangroveDoc,
        pack: { name: 'molen.ecology', version: '1' },
        ground: FLAT_GROUND,
        tier: 0,
        budget: { maxInstances: 2000, maxInstancesPerRule: 2000, maxPropModels: 12 },
      });
    // Forest with no mapped water nearby grows the habitat's tropical moist forest
    // (`inland_forest`), never mangroves.
    const inland = mangroves();
    expect(inland.some((set) => set.modelRef.includes('.plant.mangrove'))).toBe(false);
    expect(inland.some((set) => set.modelRef.includes('.plant.tropical_canopy'))).toBe(true);
    tile.water = [
      {
        class: 'ocean',
        polygons: [
          {
            outer: [
              [-1, 0],
              [0.2, 0],
              [0.2, 1],
              [-1, 1],
            ],
          },
        ],
      },
    ];
    expect(mangroves().some((set) => set.modelRef.endsWith('.mangrove'))).toBe(true);
  });
  it('keeps mapped tree taxonomy and measurements authoritative, with regional choices for unknown trees', () => {
    const environment = createRegionalEnvironment({ atlas, catalogs: [catalog] }, 1);
    const [x, z] = projectWgs84(-111.05, 32.25);
    const geom = {
      level: 16,
      x: 0,
      z: 0,
      originX: x - 50,
      originZ: z - 50,
      size: 100,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    const tile = createEmptyTerrainSemanticTile();
    tile.pois = [
      {
        id: 'mapped-palm',
        class: 'tree',
        point: [0.2, 0.2],
        species: 'Cocos nucifera',
        height: 18,
        crownDiameter: 9,
      },
      { id: 'unknown', class: 'tree', point: [0.5, 0.5], height: 6 },
      {
        id: 'mapped-conifer',
        class: 'tree',
        point: [0.6, 0.6],
        leafType: 'needleleaved',
        height: 12,
        crownDiameter: 5,
      },
      {
        id: 'mapped-stone-pine',
        class: 'tree',
        point: [0.7, 0.7],
        species: '  Pinus   pinea ',
        genus: 'Pinus',
      },
    ];
    const result = mappedPropRequests(tile, geom, true, undefined, environment);
    const palm = library.plants['molen.ecology.plant.coconut'];
    if (!palm) throw new Error('Missing coconut palm');
    expect(result[0]?.model).toBe(palm.id);
    expect(result[0]?.scale).toEqual([9 / palm.width, 18 / palm.height, 9 / palm.width]);
    // An unknown tree is one of the Sonoran parks' own: fan palm, mesquite or date palm.
    expect(result[1]?.model?.replace(/\.(spreading|slender)$/, '')).toMatch(
      /^molen\.ecology\.plant\.(fan_palm|mesquite|date_palm)$/,
    );
    expect(result[2]?.model).toBe('builtin:tree.mapped.needleleaf');
    expect(result[2]?.scale).toEqual([5, 12, 5]);
    expect(result[3]?.model).toBe('molen.ecology.plant.stone_pine');
    const [mx, mz] = projectWgs84(15, 37.5);
    const mediterranean = mappedPropRequests(
      tile,
      { ...geom, originX: mx, originZ: mz },
      true,
      undefined,
      environment,
    );
    const regionalNeedle = library.plants[mediterranean[2]?.model ?? ''];
    expect(
      regionalNeedle?.leafType ?? (regionalNeedle?.family === 'conifer' ? 'needleleaved' : ''),
    ).toBe('needleleaved');
    expect(mappedPropRequests(tile, geom, true, undefined, environment)).toEqual(result);
    const unrelated = structuredClone(catalog);
    unrelated.version++;
    expect(
      mappedPropRequests(
        tile,
        geom,
        true,
        undefined,
        createRegionalEnvironment({ atlas, catalogs: [unrelated] }, 1),
      ),
    ).toEqual(result);
  });

  it('covers every source ecoregion and resolves every plant reference within a small data download', () => {
    for (const ecoregion of atlas.regions) {
      const selected = library.select({ ecoregion });
      expect(selected.scatter, ecoregion.name).toBeDefined();
    }
    for (const scatter of catalog.scatters)
      for (const rule of scatter.rules)
        for (const population of rule.populations) {
          expect(library.plants[population.model], population.model).toBeDefined();
          expect(population.variants).toHaveLength(3);
          for (const variant of population.variants ?? [])
            expect(library.plants[variant.model], variant.model).toBeDefined();
        }
    // 2.48 MB before the `ground_crowns` rules (shrubs on the ground's painted crowns, one rule
    // in each of the 17 habitats with ground detail), 2.50 MB with them; they add 2 KB gzipped.
    // 2.59 MB from 2026-12-03, when the shore scatters (46 KB) and the Woodland Cemetery habitat
    // (40 KB, a copy of the temperate rules) arrived together in one merge. 2.65 MB from
    // 2026-12-14 with the South Asian monsoon habitat (58 KB) and the mangrove habitat's inland
    // forest (5 KB). 2.79 MB from 2026-12-22 with seven regions that replant another habitat
    // (RegionalProfile.rules): 5 to 30 KB each, where a scatter of their own is about 58.
    // 2.86 MB from the same day with street and open-ground trees in every habitat's towns, sown at
    // measured densities (canopy-shares.mjs): 1 to 3 KB a habitat.
    // 3.00 MB from the same day with `observed_trees` in every habitat (about 1.5 KB each) and the
    // open-ground, woodland and residential trees deserts and grasslands now carry too, planted
    // only where a canopy map shows them. 3.02 MB with every habitat's pond, lawn and yard colors.
    // 3.03 MB with open ground's shrubs tied to them too. 3.06 MB from 2026-12-28 with town trees of
    // their own for the forest habitats and the worn ground round houses in every palette. 3.07 MB
    // from 2026-12-29 with the crowns of the closed forests (`stand`).
    expect(atlasBytes.length + catalogBytes.length).toBeLessThan(3_080_000);
    // 119 KB before the garden and street-level forms (83 of them, and eleven planting rules a
    // habitat); 207 KB with them, 217 KB with the shores and the Woodland Cemetery, 221 KB with
    // the South Asian monsoon habitat (raised 2026-12-14 without sharing lists). Habitats
    // repeat their region's lists further apart than gzip looks back, so the next large addition
    // should share lists between habitats, not grow this. 229 KB with the seven replanted regions
    // of 2026-12-22, which do; 231 KB with measured ground colors and town trees everywhere.
    // 239 KB from 2026-12-22 with the trees that follow a canopy map and every plant's leaves toned
    // to what satellites read (leaf-tones.mjs): colors that no longer repeat between plants.
    // 246 KB with each habitat's own ponds, lawns and yards (water-colors.mjs, ground-colors.mjs).
    // 248.5 KB with how tall each rule's trees stand (`standHeight`). 250.5 KB from 2026-12-28 with
    // the forest habitats' town trees and the worn ground round houses. 253 KB from 2026-12-29 with
    // the closed forests' crowns.
    expect(gzipSync(atlasBytes).length + gzipSync(catalogBytes).length).toBeLessThan(255_000);
  });

  it('distinguishes representative regions without exporting iconic species to the wrong realm', () => {
    const sites: Array<[string, number, number, string]> = [
      ['Tucson', -111.05, 32.25, 'sonoran'],
      ['Seattle', -122.33, 47.6, 'pacific_coastal'],
      ['Delhi', 77.23, 28.61, 'aravalli_thorn'],
      ['Kyoto', 135.75, 35.01, 'east_asian_evergreen'],
      ['Sydney', 151.21, -33.86, 'australian_woodland'],
      ['Amazon', -60.1, -3.1, 'rainforest'],
      ['Borneo', 116, 0, 'asian_moist_forest'],
      ['Sahara', 12, 24, 'desert'],
      ['Namib', 15, -24, 'african_desert'],
      ['Siberia', 100, 62, 'siberian_boreal'],
      ['Auckland', 174.7, -36.8, 'nz_northern_forest'],
      ['Perth', 115.8, -31.9, 'australian_heath'],
      ['Sicily', 15, 37.5, 'mediterranean_basin'],
      // The spiny thicket on the Linta River, and the Avenue of the Baobabs near Morondava.
      ['St. Louis', -90.19, 38.62, 'prairie_parkland'],
      ['Dallas', -96.8, 32.78, 'prairie_parkland'],
      ['Cape Hatteras', -75.53, 35.25, 'southeastern_pine'],
      ['Split Rock', -91.37, 47.2, 'northwoods'],
      ['Buenos Aires', -58.42, -34.6, 'pampas'],
      ['Salem', -123.03, 44.94, 'willamette'],
      ['Caracas', -66.91, 10.5, 'caribbean_dry_forest'],
      ['Bagerhat', 89.75, 22.67, 'bengal_delta'],
      ['Odesa', 30.75, 46.45, 'steppe'],
      ['Androka', 44.16, -24.98, 'madagascar_spiny'],
      ['Morondava', 44.42, -20.25, 'madagascar_spiny'],
    ];
    for (const [name, lon, lat, profile] of sites) {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${name}`);
      const selected = library.select({ ecoregion });
      expect(selected.ecologyProfile, `${name}: ${ecoregion.name}`).toBe(
        `molen.ecology.habitat.${profile}`,
      );
      const plants =
        selected.scatter?.rules.flatMap((r) => r.populations.map((p) => p.model)) ?? [];
      if (!['Nearctic', 'Neotropic'].includes(ecoregion.realm))
        expect(
          plants.some((p) => /saguaro|cactus|prickly_pear|agave/.test(p)),
          name,
        ).toBe(false);
      // The eastern grasslands stand under oak, pine and planted shade, not columns of poplar.
      if (name === 'St. Louis' || name === 'Cape Hatteras')
        expect(
          plants.some((p) => /poplar|dry_scrub/.test(p)),
          name,
        ).toBe(false);
      if (name === 'Auckland') expect(plants.some((p) => /eucalyptus|mallee/.test(p))).toBe(false);
      // Madagascar's own forms, and not the mainland's acacia savanna.
      if (profile === 'madagascar_spiny') {
        for (const form of ['octopus_tree', 'tree_euphorbia', 'bottle_baobab', 'silver_thicket'])
          expect(plants, `${name}: ${form}`).toContain(`molen.ecology.plant.${form}`);
        expect(
          plants.some((p) => /acacia/.test(p)),
          name,
        ).toBe(false);
      }
    }
    expect(library.select({}).scatter).toBeUndefined();
  });

  it("paints Africa's towns on earth over their habitat's own plants, and nowhere else", () => {
    const sites: Array<[string, number, number, string, string, string]> = [
      // [place, lon, lat, profile, the habitat whose plants it keeps, its town ground]
      ['Monrovia', -10.77, 6.29, 'african_moist_forest', 'rainforest', '#6a574a'],
      ['Kinshasa', 15.31, -4.32, 'african_savanna', 'african_savanna', '#755e4f'],
      ['Nairobi', 36.82, -1.29, 'african_savanna', 'african_savanna', '#755e4f'],
      ['Lagos', 3.37, 6.5, 'african_mangrove', 'mangrove', '#6a574a'],
      ['Tahoua', 5.26, 14.89, 'sahelian_savanna', 'african_savanna', '#936b57'],
    ];
    for (const [name, lon, lat, profile, habitat, paved] of sites) {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${name}`);
      const selected = library.select({ ecoregion });
      expect(selected.ecologyProfile, name).toBe(`molen.ecology.habitat.${profile}`);
      const own = library.scatters.get(`molen.ecology.scatter.${habitat}`);
      expect(selected.scatter?.rules, name).toEqual(own?.rules);
      const surface = selected.scatter?.surface;
      expect(surface?.colors.urban_ground, name).toBe(paved);
      // A host's palette (written for lawns and grey paving) does not repaint the town's ground.
      for (const label of ['open_ground', 'residential', 'urban_ground', 'urban_area'])
        expect(surface?.fixed, `${name}: ${label}`).toContain(label);
    }
    // South Africa's coast and the rainforest elsewhere keep their own ground.
    for (const [name, lon, lat] of [
      ['Durban', 31.02, -29.86],
      ['Amazon', -60.1, -3.1],
      ['Borneo', 116, 0],
    ] as const) {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${name}`);
      expect(library.select({ ecoregion }).scatter?.surface.fixed ?? [], name).not.toContain(
        'urban_ground',
      );
    }
  });

  it('grows no conifer in Sonoran towns, leads their planted trees with palms and plants streets sparsely', () => {
    for (const [name, lon, lat] of [
      ['Yuma', -114.62, 32.7],
      ['Tucson', -111.05, 32.25],
    ] as const) {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${name}`);
      const scatter = library.select({ ecoregion }).scatter;
      expect(scatter?.id, name).toBe('molen.ecology.scatter.sonoran');
      const rules = scatter?.rules ?? [];
      // Neither the yards' pines nor the desert zone's Italian cypress: the low desert grows none.
      const conifers = rules
        .flatMap((rule) => rule.populations)
        .flatMap((p) => [p.model, ...(p.variants ?? []).map((variant) => variant.model)])
        .filter((model) => library.plants[model]?.family === 'conifer');
      expect(conifers, name).toEqual([]);
      // Parks (and so the planted rows of streets) and yards: palms more than half the trees.
      for (const id of ['park', 'home_canopy']) {
        const populations = rules.find((rule) => rule.id === id)?.populations ?? [];
        const total = populations.reduce((sum, p) => sum + p.weight, 0);
        const palms = populations
          .filter((p) => library.plants[p.model]?.family === 'palm')
          .reduce((sum, p) => sum + p.weight, 0);
        expect(palms / total, `${name} ${id}`).toBeGreaterThan(0.5);
      }
      // About half the default street tree plan's trees.
      expect(scatter?.streetTrees, name).toEqual({ rowTrees: 0.55, yardTrees: 0.5 });
    }
  });

  it('plants clustered groves on open ground in temperate and wet habitats, not in deserts', () => {
    const groves = (lon: number, lat: number) => {
      const ecoregion = geography.at(lon, lat);
      if (ecoregion === undefined) throw new Error(`No geography at ${lon}, ${lat}`);
      return library.select({ ecoregion }).scatter?.rules.find((r) => r.id === 'open_trees');
    };
    const seattle = groves(-122.33, 47.6);
    expect(seattle?.classes).toEqual(['open_ground']);
    expect(seattle?.layer).toBe('canopy');
    expect(seattle?.clustering).toBeDefined();
    // A desert's stand only where a canopy map shows trees (Tucson's washes, the Sahara's oases).
    for (const [lon, lat] of [
      [-111.05, 32.25],
      [12, 24],
    ] as const)
      expect(groves(lon, lat)?.canopy?.unknown ?? 0, `${lon}, ${lat}`).toBeLessThan(0.1);
  });
});

describe('measured tree cover', () => {
  it('plants every town habitat, and Europe thinner than the eastern United States', () => {
    const rule = (lon: number, lat: number, id: string) => {
      const ecoregion = geography.at(lon, lat);
      return library.select({ ecoregion }).scatter?.rules.find((r) => r.id === id);
    };
    // What is planted where no canopy map says: the habitat's average.
    const density = (lon: number, lat: number, id: string) => {
      const found = rule(lon, lat, id);
      return (found?.densityPerHectare ?? 0) * (found?.canopy?.unknown ?? 1);
    };
    // Washington, then Hanover.
    expect(density(-77.04, 38.9, 'residential_trees')).toBeGreaterThan(
      density(9.73, 52.37, 'residential_trees') * 1.5,
    );
    // Hanover, Delhi, Buenos Aires, Christchurch, Melbourne: parks were sown at 19 a hectare
    // everywhere, a twentieth of their ground.
    for (const [lon, lat] of [
      [9.73, 52.37],
      [77.23, 28.61],
      [-58.45, -34.6],
      [172.6, -43.53],
      [144.96, -37.8],
    ] as const)
      expect(density(lon, lat, 'park'), `${lon}, ${lat}`).toBeGreaterThan(19);
  });
});

import { FLAT_GROUND, type ScatterDoc, samplePlacements } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { ECOLOGY_ATLAS_EXAMPLE } from '../src/kernel/ecology-atlas-schema';
import { projectWgs84 } from '../src/kernel/projection';
import { createRegionResolver } from '../src/kernel/region';
import {
  createRegionalLibrary,
  type RegionalCatalogDoc,
  regionalRepaintedScatterId,
} from '../src/kernel/regional-content';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';

function scatter(id: string, model: string): ScatterDoc {
  return {
    format: 'molen/scatter@1',
    id,
    version: 1,
    title: id,
    surface: { default: '#808080', colors: {} },
    defaults: {
      avoid: { roads: 0, buildings: 0, water: 0 },
      slopeMax: 1,
      lod: { keepByTier: [1, 0.5], maxInstancesPerBatch: 10000 },
    },
    rules: [
      {
        id: 'plants',
        classes: ['forest'],
        densityPerHectare: 100,
        minSpacing: 0,
        populations: [{ model, weight: 1, scale: { min: 1, max: 1 }, yaw: 'random', align: 'up' }],
      },
    ],
  };
}

function catalog(): RegionalCatalogDoc {
  return {
    format: 'molen/regional-catalog@1',
    id: 'test.regional',
    version: 1,
    title: 'Test',
    requires: [],
    overrides: [],
    profiles: [
      {
        id: 'test.arid',
        title: 'Arid',
        priority: 10,
        match: { biomes: [13] },
        scatter: 'test.scrub',
      },
      {
        id: 'test.forest',
        title: 'Forest',
        priority: 10,
        match: { biomes: [4] },
        scatter: 'test.trees',
      },
      {
        id: 'test.houses',
        title: 'Houses',
        priority: 10,
        match: { regions: ['town'] },
        buildings: [{ style: 'test.house' }],
      },
    ],
    scatters: [
      scatter('test.scrub', 'builtin:shrub'),
      scatter('test.trees', 'builtin:tree.conifer.pine'),
    ],
  };
}

describe('composable regional content', () => {
  it('skips architectural geography for vegetation unless a vegetation profile requires it', () => {
    const doc = catalog();
    const regions = createRegionResolver(
      {
        format: 'molen/region-atlas@1',
        id: 'test.towns',
        version: 1,
        title: 'Towns',
        default: { buildings: [] },
        regions: [{ id: 'town', priority: 1, bbox: [-1, -1, 1, 1], bindings: { buildings: [] } }],
      },
      { metersPerUnit: 1 },
    );
    const env = createRegionalEnvironment({ atlas: ECOLOGY_ATLAS_EXAMPLE, catalogs: [doc] }, 1, {
      ...regions,
      resolve() {
        throw new Error('Unrelated architecture lookup');
      },
    });
    expect(() => env.scatterAt(0, 0)).not.toThrow();
    doc.profiles.push({
      id: 'test.town.plants',
      title: 'Town plants',
      priority: 100,
      match: { regions: ['town'] },
      scatter: 'test.scrub',
    });
    const refined = createRegionalEnvironment(
      { atlas: ECOLOGY_ATLAS_EXAMPLE, catalogs: [doc] },
      1,
      regions,
    );
    expect(refined.scatterAt(0, 0)?.id).toBe('test.scrub');
    expect(refined.scatterAt(0, 0)).toEqual(refined.at(0, 0).scatter);
    expect(refined.scatterAt(1_000_000, 0)).toEqual(refined.at(1_000_000, 0).scatter);
  });
  it('loads architecture without ecology and scopes modules to their selected style pack', () => {
    const doc: RegionalCatalogDoc = {
      ...catalog(),
      stylePack: 'test-style-pack',
      scatters: [],
      profiles: [
        {
          id: 'test.architecture',
          title: 'Architecture',
          priority: 0,
          match: {},
          buildings: [{ style: 'test.house' }],
        },
      ],
    };
    const env = createRegionalEnvironment({ catalogs: [doc] }, 1);
    expect(env.ecology).toBeUndefined();
    expect(env.hasEcology).toBe(false);
    expect(env.scatter([0, 0, 100, 100])).toBeUndefined();
    expect(env.at(0, 0).architectureProfile).toBe('test.architecture');
    expect(createRegionalLibrary([doc], { id: 'custom-pack', archstyles: {} }).profiles).toEqual(
      [],
    );
    expect(() => createRegionalLibrary([doc], { id: 'test-style-pack', archstyles: {} })).toThrow(
      /missing style/,
    );
    expect(() => createRegionalEnvironment({ catalogs: [catalog()] }, 1)).toThrow(
      /require an ecological atlas/,
    );
  });

  it('selects independent channels, preserving unknown geography', () => {
    const doc = regionalCatalogSchema.parse(catalog());
    const library = createRegionalLibrary([doc]);
    expect(library.select({})).toEqual({});
    const selected = library.select({
      regionId: 'town',
      ecoregion: { id: 3, biome: 13, name: 'Desert', realm: 'Nearctic' },
    });
    expect(selected.ecologyProfile).toBe('test.arid');
    expect(selected.architectureProfile).toBe('test.houses');
    expect(selected.buildings).toEqual([{ style: 'test.house' }]);
    expect(selected.scatter?.id).toBe('test.scrub');
  });

  it('resolves explicit replacements independent of load order and rejects invalid dependency graphs', () => {
    const base = catalog();
    const extension: RegionalCatalogDoc = {
      ...catalog(),
      id: 'test.extension',
      requires: [{ id: base.id, version: 1 }],
      overrides: ['test.arid'],
      scatters: [],
      profiles: [
        {
          id: 'test.arid',
          title: 'Replacement',
          priority: 11,
          match: { biomes: [13] },
          scatter: 'test.trees',
        },
      ],
    };
    const context = { ecoregion: { id: 1, biome: 13, realm: 'Test', name: 'Test' } };
    expect(createRegionalLibrary([extension, base]).select(context)).toEqual(
      createRegionalLibrary([base, extension]).select(context),
    );
    expect(createRegionalLibrary([extension, base]).select(context).scatter?.id).toBe('test.trees');
    expect(() => createRegionalLibrary([extension])).toThrow(/requires/);
    expect(() =>
      createRegionalLibrary([base, { ...extension, requires: [{ id: base.id, version: 2 }] }]),
    ).toThrow(/requires/);
    expect(() => createRegionalLibrary([base, { ...extension, overrides: [] }])).toThrow(
      /override/,
    );
    expect(() =>
      createRegionalLibrary([base, { ...extension, overrides: ['test.arid', 'test.unused'] }]),
    ).toThrow(/Unused/);
    expect(() => createRegionalLibrary([base, base])).toThrow(/duplicate/);
    expect(() =>
      createRegionalLibrary([{ ...base, requires: [{ id: extension.id, version: 1 }] }, extension]),
    ).toThrow(/cycle/);
  });

  it("repaints a habitat's ground for part of its range without copying its rules", () => {
    const doc = catalog();
    const earth = {
      default: '#6a574a',
      colors: { residential: '#685c4a', urban_ground: '#6a574a' },
      fixed: ['residential', 'urban_ground'],
    };
    const townsProfile: RegionalCatalogDoc['profiles'][number] = {
      id: 'test.earth_towns',
      title: 'Forest towns on bare earth',
      priority: 20,
      match: { ecoregions: [7] },
      scatter: 'test.trees',
      surface: earth,
    };
    doc.profiles.push(townsProfile);
    const library = createRegionalLibrary([regionalCatalogSchema.parse(doc)]);
    const forest = library.select({
      ecoregion: { id: 1, biome: 4, name: 'Forest', realm: 'Palearctic' },
    });
    const towns = library.select({
      ecoregion: { id: 7, biome: 4, name: 'Forest towns', realm: 'Palearctic' },
    });
    // The habitat elsewhere keeps its own ground.
    expect(forest.scatter?.id).toBe('test.trees');
    expect(forest.scatter?.surface.default).toBe('#808080');
    // Its towns' region: the same rules under an id of their own, with the profile's ground.
    expect(towns.ecologyProfile).toBe('test.earth_towns');
    expect(towns.scatter?.id).toBe('test.trees.earth_towns');
    expect(towns.scatter?.id).toBe(regionalRepaintedScatterId(townsProfile));
    expect(towns.scatter?.surface).toEqual(earth);
    expect(towns.scatter?.rules).toEqual(forest.scatter?.rules);
    expect(library.scatters.get('test.trees.earth_towns')).toBe(towns.scatter);
    // One document per profile, so a selection's identity holds from call to call.
    expect(
      library.select({ ecoregion: { id: 7, biome: 4, name: 'Forest towns', realm: 'Palearctic' } })
        .scatter,
    ).toBe(towns.scatter);
    // A repaint needs the scatter it repaints.
    townsProfile.scatter = 'test.missing';
    expect(() => createRegionalLibrary([doc])).toThrow(/missing scatter/);
    // And a schema-valid ground.
    townsProfile.scatter = 'test.trees';
    expect(() =>
      regionalCatalogSchema.parse({
        ...doc,
        profiles: doc.profiles.map((profile) =>
          profile.surface === undefined
            ? profile
            : { ...profile, surface: { ...profile.surface, default: 'brown' } },
        ),
      }),
    ).toThrow();
  });

  it('replants part of a habitat with its own rules by id, sharing the rest', () => {
    const doc = catalog();
    const base = doc.scatters.find((entry) => entry.id === 'test.trees');
    const first = base?.rules[0];
    if (first === undefined) throw new Error('fixture has no rule');
    const own = { ...first, densityPerHectare: 77 };
    const added = { ...first, id: 'avenue', densityPerHectare: 5 };
    const profile: RegionalCatalogDoc['profiles'][number] = {
      id: 'test.parkland',
      title: 'Parkland',
      priority: 20,
      match: { ecoregions: [7] },
      scatter: 'test.trees',
      rules: [own, added],
    };
    doc.profiles.push(profile);
    const at = (id: number) =>
      createRegionalLibrary([regionalCatalogSchema.parse(doc)]).select({
        ecoregion: { id, biome: 4, name: 'Forest', realm: 'Palearctic' },
      }).scatter;
    expect(at(1)?.rules).toHaveLength(base?.rules.length ?? 0);
    expect(at(1)?.rules[0]?.densityPerHectare).toBe(first.densityPerHectare);
    expect(at(7)?.id).toBe('test.trees.parkland');
    expect(at(7)?.surface).toEqual(base?.surface);
    expect(at(7)?.rules.map((rule) => rule.id)).toEqual([
      ...(base?.rules.map((rule) => rule.id) ?? []),
      'avenue',
    ]);
    expect(at(7)?.rules[0]?.densityPerHectare).toBe(77);
    profile.rules = [added];
    profile.omitRules = [first.id];
    expect(at(7)?.rules.some((rule) => rule.id === first.id)).toBe(false);
    profile.omitRules = ['nothing'];
    expect(() => createRegionalLibrary([doc])).toThrow(/omits a rule/);
    profile.omitRules = undefined;
    profile.rules = [own, own];
    expect(() => createRegionalLibrary([doc])).toThrow(/twice/);
  });

  it('rejects competing channels and missing scatter references before generation', () => {
    const doc = catalog();
    doc.profiles.push({
      id: 'test.conflict',
      title: 'Conflict',
      priority: 10,
      match: { biomes: [13] },
      scatter: 'test.trees',
    });
    expect(() => createRegionalLibrary([doc])).toThrow(/Ambiguous/);
    doc.profiles.pop();
    doc.scatters = [];
    expect(() => createRegionalLibrary([doc])).toThrow(/Missing/);
  });

  it('filters individual plants across a boundary and isolates seeds from unrelated catalog changes', () => {
    const atlas = structuredClone(ECOLOGY_ATLAS_EXAMPLE);
    atlas.regions = [
      { id: 1, name: 'West desert', biome: 13, realm: 'Test' },
      { id: 2, name: 'East forest', biome: 4, realm: 'Test' },
    ];
    atlas.rows[4] = [18, 1, 18, 2];
    const doc = catalog();
    const environment = createRegionalEnvironment({ atlas, catalogs: [doc] }, 1);
    const z = projectWgs84(0, 45)[1];
    const bounds: [number, number, number, number] = [-500, z, 500, z + 1000];
    expect(environment.ecology?.intersecting(bounds).map((e) => e?.id)).toEqual([1, 2]);
    const generate = (env: typeof environment) => {
      const composed = env.scatter(bounds);
      if (composed === undefined) throw new Error('Missing composed scatter');
      return samplePlacements({
        ...composed,
        ground: FLAT_GROUND,
        tier: 0,
        budget: { maxInstances: 10000, maxInstancesPerRule: 10000, maxPropModels: 8 },
        request: {
          polygons: [
            {
              label: 'forest',
              ring: [
                [0, 0],
                [1000, 0],
                [1000, 1000],
                [0, 1000],
              ],
            },
          ],
          exclusions: [],
          emitBounds: [0, 0, 1000, 1000],
          keep: 1,
          frame: { originX: 500, originZ: -z, unitsPerMeter: 1 },
        },
      });
    };
    const sets = generate(environment);
    expect(sets.map((s) => s.modelRef)).toEqual(['builtin:shrub', 'builtin:tree.conifer.pine']);
    for (const set of sets) {
      expect(set.count).toBeGreaterThan(100);
      for (let i = 0; i < set.count; i++) {
        const x = set.data[i * 10] as number;
        expect(set.modelRef === 'builtin:shrub' ? x < 500 : x >= 500).toBe(true);
      }
    }
    doc.version = 2;
    doc.profiles.push({
      id: 'test.other_buildings',
      title: 'Elsewhere',
      priority: 100,
      match: { regions: ['elsewhere'] },
      buildings: [{ style: 'test.other_house' }],
    });
    expect(generate(createRegionalEnvironment({ atlas, catalogs: [doc] }, 1))).toEqual(sets);
    expect(environment.at(0, 0).scatter).toBeUndefined();
  });

  it('adds each place its shore on top of its habitat, never taking the habitat ground', () => {
    const atlas = structuredClone(ECOLOGY_ATLAS_EXAMPLE);
    atlas.regions = [
      { id: 1, name: 'West desert', biome: 13, realm: 'Test' },
      { id: 2, name: 'East forest', biome: 4, realm: 'Test' },
    ];
    atlas.rows[4] = [18, 1, 18, 2];
    const doc = catalog();
    // Shores everywhere, with their own kind in the forest; ids sort before the habitats'.
    const shore = (id: string, model: string): ScatterDoc => ({
      ...scatter(id, model),
      surface: { default: '#ff00ff', colors: {} },
    });
    doc.scatters.push(
      shore('test.a_shore', 'builtin:rock'),
      shore('test.a_wet_shore', 'builtin:shrub'),
    );
    doc.profiles.push(
      { id: 'test.shores', title: 'Shores', priority: 0, match: {}, shore: 'test.a_shore' },
      {
        id: 'test.wet_shores',
        title: 'Wet shores',
        priority: 1,
        match: { biomes: [4] },
        shore: 'test.a_wet_shore',
      },
    );
    const library = createRegionalLibrary([doc]);
    const desert = library.select({
      ecoregion: { id: 1, name: 'West desert', biome: 13, realm: 'Test' },
    });
    expect([desert.scatter?.id, desert.shore?.id, desert.shoreProfile]).toEqual([
      'test.scrub',
      'test.a_shore',
      'test.shores',
    ]);
    const environment = createRegionalEnvironment({ atlas, catalogs: [doc] }, 1);
    const z = projectWgs84(0, 45)[1];
    const composed = environment.scatter([-500, z, 500, z + 1000]);
    if (composed === undefined) throw new Error('Missing composed scatter');
    expect(composed.doc.surface.default).toBe('#808080');
    const accepts = (source: string, x: number): boolean | undefined => {
      const rule = composed.doc.rules.find((r) => r.id.startsWith(`${source}@`));
      if (rule === undefined) throw new Error(`no rule from ${source}`);
      return composed.acceptsRule?.(rule, x, 500);
    };
    // West of the ecoregion boundary the desert's shore, east of it the forest's own.
    expect([accepts('test.a_shore', 100), accepts('test.a_shore', 900)]).toEqual([true, false]);
    expect([accepts('test.a_wet_shore', 100), accepts('test.a_wet_shore', 900)]).toEqual([
      false,
      true,
    ]);
    expect([accepts('test.scrub', 100), accepts('test.trees', 900)]).toEqual([true, true]);
    doc.scatters = doc.scatters.filter((s) => s.id !== 'test.a_wet_shore');
    expect(() => createRegionalLibrary([doc])).toThrow(/Missing regional shore scatter/);
  });

  it("draws a habitat's ground season only in its months, and six months later south", () => {
    const doc = catalog();
    const trees = doc.scatters.find((entry) => entry.id === 'test.trees') as ScatterDoc;
    trees.surface = {
      default: '#344947',
      colors: { grass: '#2f5440', meadow: '#3f5448' },
      seasons: [
        { title: 'dry summer', months: [7, 8, 9], colors: { grass: '#9a8a62', meadow: '#9a8a62' } },
      ],
    };
    const north = projectWgs84(0, 45)[1];
    const leafOn = createRegionalEnvironment({ atlas: ECOLOGY_ATLAS_EXAMPLE, catalogs: [doc] }, 1);
    // No month: the growing season's green, the catalog's own document.
    expect(leafOn.scatterAt(0, north)).toBe(trees);
    expect(leafOn.ground(trees.surface, north)).toBe(trees.surface);
    const at = (month: number) =>
      createRegionalEnvironment(
        { atlas: ECOLOGY_ATLAS_EXAMPLE, catalogs: [doc], vegetationMonth: month },
        1,
      );
    expect(at(3).scatterAt(0, north)?.surface.colors.grass).toBe('#2f5440');
    const august = at(8);
    const dry = august.scatterAt(0, north);
    expect(dry?.id).toBe('test.trees');
    expect(dry?.rules).toBe(trees.rules);
    expect(dry?.surface.colors).toEqual({ grass: '#9a8a62', meadow: '#9a8a62' });
    expect(dry?.surface.fixed).toEqual(['grass', 'meadow']);
    // The same document from call to call and from every channel.
    expect(august.scatterAt(10, north)).toBe(dry);
    expect(august.at(0, north).scatter).toBe(dry);
    expect(august.scatter([-500, north, 500, north + 1000])?.doc.surface.colors.grass).toBe(
      '#9a8a62',
    );
    // South of the equator a dry summer falls in February, not August.
    const south = -north;
    expect(august.ground(trees.surface, south)).toBe(trees.surface);
    expect(at(2).ground(trees.surface, south).colors.grass).toBe('#9a8a62');
    expect(trees.surface.colors.grass).toBe('#2f5440');
  });
});

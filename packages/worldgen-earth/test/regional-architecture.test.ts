import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import {
  createEmptyTerrainSemanticTile,
  webMercatorScaleAtLatitude,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import {
  type BuildingMetrics,
  FLAT_GROUND,
  generateBuilding,
  MeshBufferBuilder,
  selectStyle,
} from '@bendyline/molen-worldgen/kernel';
import { Color, SRGBColorSpace } from 'three';
import { describe, expect, it } from 'vitest';
import { streetCellAt } from '../src/kernel/building-identity';
import { createRegionResolver } from '../src/kernel/region';
import { createRegionalLibrary } from '../src/kernel/regional-content';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { semanticTileToBatch } from '../src/kernel/semantic-adapter';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const atlas = await loadDefaultAtlas();
const bytes = await readFile(
  new URL('../../../content/worldgen/regional.catalog.json', import.meta.url),
);
const doc = regionalCatalogSchema.parse(JSON.parse(bytes.toString()));
const library = createRegionalLibrary([doc], pack);
const metrics: BuildingMetrics = {
  labels: ['house'],
  areaM2: 120,
  perimeterM: 44,
  vertexCount: 4,
  hasHoles: false,
  elongation: 1.2,
  rectangularity: 1,
};
const selected = (
  regionId: string | undefined,
  labels: string[],
  overrides: Partial<BuildingMetrics> = {},
) =>
  selectStyle(
    library.select(regionId === undefined ? {} : { regionId }).buildings ?? [],
    { ...metrics, labels, ...overrides },
    pack.root.defaults.style,
    'same-building',
  ).style.replace(/\.(compact|open)$/, '');

/** A 200 m tile whose north-west corner is that of the street cell holding (lon, lat). */
function streetCellTile(lon: number, lat: number, metersPerUnit: number, size = 200) {
  const cell = streetCellAt(lon, lat);
  const [mx, mz] = wgs84ToWebMercator(cell.west, cell.north);
  return {
    level: 15,
    x: 0,
    z: 0,
    originX: mx * metersPerUnit,
    originZ: mz * metersPerUnit,
    size,
    metersPerUnit,
    levelBelowMax: 0,
  };
}

/** 36 detached homes on a 135 x 85 m block, in a tile's units. */
function streetOfHomes() {
  const tile = createEmptyTerrainSemanticTile();
  for (let i = 0; i < 36; i++) {
    const x = 0.03 + (i % 9) * 0.075,
      z = 0.03 + Math.floor(i / 9) * 0.11;
    tile.buildings.push({
      id: i + 1,
      class: 'house',
      levels: 2,
      polygons: [
        {
          outer: [
            [x, z],
            [x + 0.04, z],
            [x + 0.04, z + 0.06],
            [x, z + 0.06],
          ],
        },
      ],
    });
  }
  return tile;
}

describe('ordinary regional architecture', () => {
  it('groups the same homes into the same streets whatever latitude the view is anchored at', () => {
    // Amsterdam, drawn in a frame anchored at the city and in one anchored a degree north of it
    // (a session started elsewhere, or a re-anchor): world meters differ by about 2%, which put
    // every home of a world-meter grid in a different street.
    const [lon, lat] = [4.8867, 52.3726];
    const streets = (frameLatitude: number) => {
      const metersPerUnit = webMercatorScaleAtLatitude(frameLatitude);
      const regions = createRegionResolver(atlas, { metersPerUnit });
      const environment = createRegionalEnvironment({ catalogs: [doc] }, metersPerUnit, regions);
      // The same ground: the tile spans the same Web Mercator meters in either frame.
      const geom = streetCellTile(
        lon,
        lat,
        metersPerUnit,
        (200 * metersPerUnit) / webMercatorScaleAtLatitude(lat),
      );
      return semanticTileToBatch(streetOfHomes(), geom, {
        pack,
        environment,
        regions,
      }).buildings.map((building) => building.streetIdentity);
    };
    const home = streets(lat);
    expect(home.filter((street) => street !== undefined).length).toBeGreaterThan(12);
    expect(streets(lat + 1)).toEqual(home);
    expect(streets(lat - 0.37)).toEqual(home);
  });

  it.each([
    ['Amsterdam', 4.8867, 52.3726, 'lowland'],
    ['Breda', 4.776, 51.588, 'lowland'],
    // Katsura: in the middle of town the city's own machiya answer (regional-styles.test.ts).
    ['Kyoto', 135.71, 34.985, 'east_asian'],
  ] as const)('groups homes within the mapped family in %s across tile levels', (_, lon, lat, family) => {
    const metersPerUnit = webMercatorScaleAtLatitude(lat);
    const regions = createRegionResolver(atlas, { metersPerUnit });
    const environment = createRegionalEnvironment({ catalogs: [doc] }, metersPerUnit, regions);
    // The tile's corner on the north-west corner of a street cell, so every home is in it.
    const geom = streetCellTile(lon, lat, metersPerUnit);
    const tile = streetOfHomes();
    const options = { pack, environment, regions };
    const homes = semanticTileToBatch(tile, geom, options).buildings;
    const shared = homes.filter((b) => b.streetIdentity !== undefined);
    expect(homes).toHaveLength(36);
    expect(homes.every((b) => b.style?.includes(`.${family}.detached`) && b.levels === 2)).toBe(
      true,
    );
    expect(shared.length).toBeGreaterThan(12);
    expect(shared.length).toBeLessThan(33);
    expect(new Set(shared.map((b) => b.streetIdentity)).size).toBe(1);
    expect(new Set(shared.map((b) => b.style)).size).toBe(1);
    expect(new Set(homes.map((b) => b.style)).size).toBeGreaterThan(1);
    const coarse = semanticTileToBatch(tile, { ...geom, levelBelowMax: 1 }, options).buildings;
    expect(coarse.map((b) => b.streetIdentity)).toEqual(homes.map((b) => b.streetIdentity));
    const recipes = shared.map((request) => {
      const style = pack.archstyles[request.style ?? ''];
      if (!style) throw new Error('Missing regional style');
      return generateBuilding(
        {
          request,
          style,
          pack: { name: pack.id, version: pack.version },
          ground: FLAT_GROUND,
          tier: 3,
        },
        new MeshBufferBuilder(),
      ).recipe;
    });
    expect(new Set(recipes.map((r) => r?.bayWidth)).size).toBe(1);
    expect(new Set(recipes.map((r) => r?.parts.roof.ref)).size).toBe(1);
    expect(new Set(recipes.map((r) => r?.seed)).size).toBe(shared.length);
    expect(new Set(recipes.map((r) => r?.parts.wall.color.join())).size).toBeGreaterThan(1);
  });
  it('chooses regional lot plans, garages and materials for inferred homes, and shops for commercial land', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation = [
      {
        class: 'residential',
        lines: [
          [
            [0, 0.5],
            [1, 0.5],
          ],
        ],
      },
    ];
    tile.landcover = [
      {
        class: 'residential',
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
    const geom = {
      level: 15,
      x: 0,
      z: 0,
      originX: 0,
      originZ: 0,
      size: 480,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    for (const [regionId, family, wall, roof] of [
      ['us.southwest', 'southwestern', 'stucco', 'tile_barrel'],
      ['us.pnw', 'north_american', 'siding', 'shingle_asphalt'],
      ['jp', 'east_asian', 'stucco', 'tile_pantile'],
    ]) {
      const region = atlas.regions.find((r) => r.id === regionId);
      if (!region) throw new Error(`Missing ${regionId}`);
      const regions = { atlas, resolve: () => region, intersecting: () => [region] };
      const environment = createRegionalEnvironment({ catalogs: [doc] }, 1, regions);
      const options = { pack, environment, regions, buildingInfill: { seed: 819 } };
      const batch = semanticTileToBatch(tile, geom, options);
      const homes = batch.buildings.filter((b) => b.labels.includes('house'));
      expect(homes.length).toBeGreaterThan(35);
      expect(homes.every((b) => b.style?.includes(`.${family}.detached`))).toBe(true);
      const houseStyle = pack.archstyles[homes[0]?.style ?? ''];
      expect(houseStyle?.materials.wall.choices[0]?.ref).toContain(wall);
      expect(houseStyle?.materials.roof.choices[0]?.ref).toContain(roof);
      const fenceKind = regionId === 'us.pnw' ? 'timber' : 'masonry';
      expect(houseStyle?.lotFences?.find((f) => f.kind === fenceKind)?.weight).toBeGreaterThan(0);
      expect(homes.some((h) => h.yard?.fence?.kind === fenceKind)).toBe(true);
      expect(homes.some((h) => !h.yard?.fence)).toBe(true);
      expect(new Set(homes.map((b) => b.outline.length)).size).toBeGreaterThan(1);
      const garages = batch.buildings.filter((b) => b.access?.garage);
      if (regionId === 'jp') expect(garages).toHaveLength(0);
      else {
        expect(garages.length).toBeGreaterThan(8);
        expect(garages.every((b) => b.levels === 1)).toBe(true);
      }
      const commercial = structuredClone(tile);
      if (commercial.landcover[0]) commercial.landcover[0].class = 'commercial';
      const shops = semanticTileToBatch(commercial, geom, options).buildings;
      expect(shops.length).toBeGreaterThan(30);
      expect(
        shops.every((b) => b.labels.includes('commercial') && b.style?.includes('.commercial')),
      ).toBe(true);
    }
  });
  it('selects every recipe of each family and use from stable building identities', () => {
    for (const profile of doc.profiles) {
      const seen = new Set<string>();
      for (const rule of profile.buildings ?? []) {
        if (!rule.style.startsWith('molen.worldgen.regional.') || seen.has(rule.style)) continue;
        seen.add(rule.style);
        // Three facade rhythms where a street is made of the use; one recipe for the buildings
        // that stand alone in it.
        const rhythm = /\.(detached|attached|apartments|commercial|tower)$/.test(rule.style);
        expect(rule.variants, rule.style).toHaveLength(rhythm ? 3 : 1);
        const rules = [{ ...rule, when: undefined }];
        const draws = Array.from(
          { length: 100 },
          (_, i) => selectStyle(rules, metrics, rule.style, `regional-building-${i}`).style,
        );
        expect(new Set(draws)).toEqual(new Set(rule.variants?.map((v) => v.style)));
        expect(selectStyle(rules, metrics, rule.style).style).toBe(rule.style);
        expect(draws).toEqual(
          Array.from(
            { length: 100 },
            (_, i) => selectStyle(rules, metrics, rule.style, `regional-building-${i}`).style,
          ),
        );
      }
      // East and Southeast Asian families build their temples apart from other worship.
      expect(seen.size).toBe([...seen].some((style) => style.endsWith('.temple')) ? 10 : 9);
    }
  });
  it('keeps homes colored and commercial/apartment/tower palettes mostly neutral', () => {
    for (const style of Object.values(pack.archstyles)) {
      if (!style.id.startsWith('molen.worldgen.regional.')) continue;
      const entries = style.palettes.regional_wall?.entries ?? [];
      let total = 0,
        colored = 0,
        warm = 0;
      for (const entry of entries) {
        const weight = entry.weight ?? 1;
        const { s } = new Color(entry.color).getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace);
        total += weight;
        if (s >= 0.25) colored += weight;
        // Earth and brick textures bring color of their own, so their tints are paler than the wall.
        if (s >= 0.2) warm += weight;
      }
      expect(total, style.id).toBeGreaterThan(0);
      // Where a town's flats, shops and offices are built like its houses (brick rows, rendered
      // old towns) they carry the houses' own wall materials, each with its palette. Everywhere
      // else, and for every shed and tower, large blocks stay light neutrals.
      const likeHouses = style.materials.wall.choices.some((choice) => choice.palette);
      const urban = /\.(commercial|apartments|civic)(\.|$)/.test(style.id);
      if (/\.(industrial|tower)(\.|$)/.test(style.id) || (urban && !likeHouses))
        expect(colored / total, style.id).toBeLessThanOrEqual(0.25);
      // Whitewash, pale limestone and grey sandstone under harl are those places' color; a worship hall follows its town, and a temple is dark timber or white.
      else if (
        !urban &&
        !/\.(neutral|aegean|levantine|scottish|federal)\.|\.(worship|temple)(\.|$)/.test(style.id)
      )
        expect(warm / total, style.id).toBeGreaterThanOrEqual(1 / 3);
    }
  });

  it('covers every architectural atlas region, with a conservative worldwide fallback', () => {
    // Forty-three profiles, each repeating the explicit precedents ahead of its own rules (98 KB:
    // about 2.3 KB a family), and the architectural styles of 235 cities and regions (74 KB: about
    // 320 bytes each, over some 700 places); from 2026-12-28 those of 268 old town centres in 93
    // groups too (22 KB). Still a bounded payload, loaded once.
    expect(gzipSync(bytes).length).toBeLessThan(204_000);
    for (const region of atlas.regions) {
      const profile = library.select({ regionId: region.id }).architectureProfile;
      expect(profile, region.id).toBeDefined();
      expect(profile, region.id).not.toContain('neutral');
    }
    expect(selected(undefined, ['house'])).toBe('molen.worldgen.regional.neutral.detached');
    expect(selected('us.pnw', ['house'])).toBe('molen.worldgen.regional.north_american.detached');
    expect(selected('us.southwest', ['house'])).toBe(
      'molen.worldgen.regional.southwestern.detached',
    );
    expect(selected('jp', ['house'])).toBe('molen.worldgen.regional.east_asian.detached');
    expect(selected('library.fiji', ['house'])).toBe(
      'molen.worldgen.regional.tropical_timber.detached',
    );
  });

  it('prioritizes mapped use and dimensions over neighborhood guesses and keeps explicit precedents', () => {
    for (const region of ['us.pnw', 'jp', 'library.italy', 'library.south_asia']) {
      for (const [label, type] of [
        ['school', 'civic'],
        ['warehouse', 'industrial'],
        ['barn', 'farm'],
        ['retail', 'commercial'],
        ['apartments', 'apartments'],
        ['terrace', 'attached'],
      ] as const)
        expect(selected(region, [label], { context: 'residential' })).toMatch(
          new RegExp(`\\.${type}$`),
        );
      expect(selected(region, ['house'], { levels: 5 })).toMatch(/\.apartments$/);
      expect(selected(region, ['house'], { height: 18 })).toMatch(/\.apartments$/);
      expect(selected(region, ['office'], { height: 90, areaM2: 900 })).toMatch(/\.tower$/);
      expect(selected(region, ['apartments'], { levels: 15, areaM2: 900 })).toMatch(/\.tower$/);
      // A slender shaft that tall is a bell tower or a minaret, not a floor plate of offices.
      expect(selected(region, ['building'], { height: 80, areaM2: 60 })).not.toMatch(/\.tower$/);
      // No land use says what an untyped footprint is: the region still decides.
      expect(selected(region, ['building'])).toMatch(/\.regional\..*\.detached$/);
      expect(selected(region, ['building', 'attached'])).toMatch(/\.attached$/);
      expect(selected(region, ['building', 'attached'], { context: 'retail' })).toMatch(
        /\.commercial$/,
      );
      expect(selected(region, ['place_of_worship', 'building'])).toMatch(/\.worship$/);
      // A park's buildings are its pavilions, cafes and museums at any size, not houses.
      expect(selected(region, ['building'], { context: 'park' })).toMatch(/\.civic$/);
      expect(selected(region, ['yes'], { context: 'theme_park', areaM2: 30 })).toMatch(/\.civic$/);
      expect(selected(region, ['building'], { context: 'zoo', areaM2: 2000 })).toMatch(/\.civic$/);
      expect(selected(region, ['building', 'attached'], { context: 'recreation_ground' })).toMatch(
        /\.civic$/,
      );
      // A park keeper's lodge the map types as a house stays one.
      expect(selected(region, ['house'], { context: 'park' })).toMatch(/\.detached$/);
      expect(selected(region, ['yes'], { context: 'industrial' })).toMatch(/\.industrial$/);
      expect(selected(region, ['yes'], { context: 'farmyard' })).toMatch(/\.farm$/);
      expect(selected(region, ['cowshed'])).toMatch(/\.farm$/);
      expect(selected(region, ['school'], { context: 'farmyard' })).toMatch(/\.civic$/);
      expect(selected(region, ['gassho_farmhouse'])).toBe(
        'molen.worldgen.catalog.gassho_farmhouse',
      );
    }
  });

  it('keeps tower facades and Yuma/Kyoto roofs within aerial palette ranges across five seeds', () => {
    const warm = ([r, g, b]: readonly number[]) =>
      (r ?? 0) > (g ?? 0) * 1.2 && (r ?? 0) > (b ?? 0) * 1.2;
    for (const seed of [0, 17, 81, 719, 2026]) {
      for (const [id, part, maximum] of [
        ['north_american.tower', 'wall', 0.08],
        ['southwestern.detached', 'roof', 0.2],
        ['east_asian.detached', 'roof', 0.05],
      ] as const) {
        const style = pack.archstyles[`molen.worldgen.regional.${id}`];
        if (!style) throw new Error(id);
        let total = 0,
          warmArea = 0;
        for (let i = 0; i < 300; i++) {
          const width = 10 + (i % 17),
            depth = 9 + (i % 13),
            height = part === 'wall' ? 40 + (i % 100) : 8;
          const { recipe } = generateBuilding(
            {
              request: {
                identity: `${seed}:${i}`,
                labels: ['building'],
                height,
                outline: [
                  [0, 0],
                  [width, 0],
                  [width, depth],
                  [0, depth],
                ],
              },
              style,
              pack: { name: pack.id, version: pack.version },
              ground: FLAT_GROUND,
              tier: 3,
            },
            new MeshBufferBuilder(),
          );
          if (!recipe) throw new Error('Missing recipe');
          const area = part === 'wall' ? 2 * (width + depth) * height : width * depth;
          total += area;
          if (warm(recipe.parts[part].color)) warmArea += area;
        }
        expect(warmArea / total, `${seed}:${id}`).toBeLessThanOrEqual(maximum);
      }
    }
  }, 30_000);

  it('generates every recipe deterministically, with source dimensions and bounded geometry', () => {
    const styles = Object.values(pack.archstyles).filter((style) =>
      style.id.startsWith('molen.worldgen.regional.'),
    );
    // 43 families: five uses in three facade rhythms, four in one.
    expect(styles).toHaveLength(43 * (5 * 3 + 4) + 3);
    for (const style of styles) {
      const build = () => {
        const builder = new MeshBufferBuilder();
        const result = generateBuilding(
          {
            request: {
              identity: 'regional-qa',
              labels: ['building'],
              outline: [
                [0, 0],
                [12, 0],
                [12, 10],
                [0, 10],
              ],
              height: 17,
              levels: 5,
            },
            style,
            pack: { name: pack.id, version: pack.version },
            ground: FLAT_GROUND,
            tier: 0,
          },
          builder,
        );
        return { result, mesh: builder.finalize() };
      };
      const a = build();
      expect(a.result.skipped, style.id).toBeUndefined();
      expect(a.result.recipe?.heightSource, style.id).toBe('height');
      expect(a.result.record?.height, style.id).toBe(17);
      expect(a.result.recipe?.floors, style.id).toBe(5);
      // Five storeys are flat-roofed, except where the style's roofs were built that high; some
      // regions build both (`flat`: the Low Countries' extensions and infill among their gables).
      const atFive = style.roof.choices.filter(
        ({ when }) => (when?.levelsMin ?? 0) <= 5 && (when?.levelsMax ?? 99) >= 5,
      );
      const forms = new Set(atFive.map((choice) => choice.type));
      if (!forms.has('flat')) expect(a.result.recipe?.roof.type, style.id).not.toBe('flat');
      if (forms.size === 1 && forms.has('flat'))
        expect(a.result.recipe?.roof.type, style.id).toBe('flat');
      expect(a.mesh.triangleCount, style.id).toBeGreaterThan(12);
      expect(a.mesh.triangleCount, style.id).toBeLessThan(15_000);
      expect(Array.from(a.mesh.positions).every(Number.isFinite), style.id).toBe(true);
      expect(a.mesh.positions, style.id).toEqual(build().mesh.positions);
    }
  }, 30_000); // Builds every regional style twice.
});

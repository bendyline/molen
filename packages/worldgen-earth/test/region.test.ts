import { getSchema, validateByKind } from '@bendyline/molen-schema';
import { webMercatorScaleAtLatitude, wgs84ToWebMercator } from '@bendyline/molen-terrain/kernel';
import { pointInRing } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { projectWgs84 } from '../src/kernel/projection';
import { createRegionResolver, regionScatterId, regionStyleRules } from '../src/kernel/region';
import { REGION_ATLAS_EXAMPLE } from '../src/kernel/region-atlas-schema';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const atlas = await loadDefaultAtlas();
const pack = await loadDefaultPack();
const metersPerUnit = webMercatorScaleAtLatitude(47.6);
const resolver = createRegionResolver(atlas, { metersPerUnit });

function world(lon: number, lat: number): [number, number] {
  const [x, z] = wgs84ToWebMercator(lon, lat);
  return [x * metersPerUnit, z * metersPerUnit];
}

describe('region atlas', () => {
  it('bounds regional and fallback tree fill factors to zero through one', () => {
    for (const fill of [-0.1, 1.1]) {
      const invalidDefault = structuredClone(atlas);
      invalidDefault.default.treeFillFactor = fill;
      expect(validateByKind('region-atlas' as never, invalidDefault).ok).toBe(false);
      const invalidRegion = structuredClone(atlas);
      const first = invalidRegion.regions[0];
      if (first) first.bindings.treeFillFactor = fill;
      expect(validateByKind('region-atlas' as never, invalidRegion).ok).toBe(false);
    }
  });

  it('registers with a valid example and validates the shipped atlas', () => {
    expect(getSchema('region-atlas')).toBeDefined();
    expect(validateByKind('region-atlas' as never, REGION_ATLAS_EXAMPLE).ok).toBe(true);
    const styleIds = new Set(Object.keys(pack.archstyles));
    const scatterIds = new Set(Object.keys(pack.scatters));
    expect(atlas.regions).toHaveLength(71);
    for (const region of atlas.regions) {
      for (const rule of region.bindings.buildings) {
        expect(styleIds.has(rule.style), rule.style).toBe(true);
        for (const variant of rule.variants ?? [])
          expect(styleIds.has(variant.style), `${region.id}: ${variant.style}`).toBe(true);
      }
      if (region.bindings.default !== undefined)
        expect(styleIds.has(region.bindings.default)).toBe(true);
      if (region.bindings.scatter !== undefined)
        expect(scatterIds.has(region.bindings.scatter)).toBe(true);
    }
    for (const rule of atlas.default.buildings) {
      expect(styleIds.has(rule.style), rule.style).toBe(true);
      for (const variant of rule.variants ?? []) expect(styleIds.has(variant.style)).toBe(true);
    }
    if (atlas.default.scatter !== undefined)
      expect(scatterIds.has(atlas.default.scatter)).toBe(true);
  });

  it('reports geometry and id problems', () => {
    const broken = structuredClone(REGION_ATLAS_EXAMPLE) as Record<string, unknown> & {
      regions: Array<Record<string, unknown>>;
    };
    broken.regions.push({ id: 'us.pnw', priority: 1, bindings: { buildings: [] } });
    broken.regions.push({ id: 'bad', bbox: [10, 20, 5, 95], bindings: { buildings: [] } });
    const result = validateByKind('region-atlas' as never, broken);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.issues.map((issue) => issue.code);
    expect(codes).toContain('duplicate_region_id');
    expect(codes).toContain('region_geometry_missing');
    expect(codes).toContain('bbox_order');
    expect(codes).toContain('lonlat_range');
  });

  it('resolves regions by bbox, polygon, and priority in projected meters', () => {
    expect(resolver.resolve(...world(-122.3, 47.6))?.id).toBe('us.pnw');
    expect(resolver.resolve(...world(-105.9, 35.7))?.id).toBe('us.southwest');
    expect(resolver.resolve(...world(139.7, 35.7))?.id).toBe('jp');
    expect(resolver.resolve(...world(2.35, 48.85))?.id).toBe('library.france');
    expect(resolver.resolve(...world(-30, 0))).toBeUndefined();
    const seattle = world(-122.3, 47.6);
    expect(
      resolver
        .intersecting([seattle[0] - 10, seattle[1] - 10, seattle[0] + 10, seattle[1] + 10])
        .map((region) => region.id),
    ).toEqual(['us.pnw', 'library.north_america']);
    const paris = world(2.35, 48.85);
    expect(
      resolver
        .intersecting([paris[0] - 10, paris[1] - 10, paris[0] + 10, paris[1] + 10])
        .map((region) => region.id),
    ).toEqual(['library.france']);
  });

  it('answers for long outlines exactly as an even-odd walk of every edge', () => {
    // Jagged outlines long enough to be banded, one inside the other's reach.
    const outline = (count: number, radius: number, lon: number, lat: number) =>
      Array.from({ length: count }, (_, i): [number, number] => {
        const angle = (i / count) * 2 * Math.PI;
        const r = radius * (1 + 0.35 * Math.sin(i * 7.3) * Math.cos(i * 1.7));
        return [lon + r * Math.cos(angle), lat + r * 0.7 * Math.sin(angle)];
      });
    const rings = [outline(500, 0.2, -122.3, 47.6), outline(90, 0.03, -122.1, 47.55)];
    const { bbox: _bbox, ...base } = atlas.regions[0] as (typeof atlas.regions)[number];
    const jagged = createRegionResolver(
      {
        ...atlas,
        fallbackDistanceMeters: 0,
        regions: [{ ...base, id: 'jagged', polygons: rings }],
      },
      { metersPerUnit },
    );
    const projected = rings.map((ring) =>
      ring.map(([lon, lat]): [number, number] => {
        const [x, z] = projectWgs84(lon, lat);
        return [x * metersPerUnit, z * metersPerUnit];
      }),
    );
    const xs = projected.flat().map(([x]) => x);
    const zs = projected.flat().map(([, z]) => z);
    const [minX, maxX, minZ, maxZ] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...zs),
      Math.max(...zs),
    ];
    let state = 7;
    const next = (): number => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 2 ** 32;
    };
    // Random points, and points level with every vertex, where an edge's ends meet the test.
    const points: [number, number][] = [
      ...Array.from({ length: 4000 }, (): [number, number] => [
        minX + (maxX - minX) * next(),
        minZ + (maxZ - minZ) * next(),
      ]),
      ...projected.flat().map(([, z]): [number, number] => [minX + (maxX - minX) * next(), z]),
    ];
    let inside = 0;
    for (const [x, z] of points) {
      const expected = projected.some((ring) => pointInRing([x, z], ring));
      if (expected) inside++;
      expect(jagged.resolve(x, z)?.id, `${x},${z}`).toBe(expected ? 'jagged' : undefined);
    }
    expect(inside).toBeGreaterThan(points.length / 4);
  });

  it.each([
    [151.2, -33.87, 'library.australia'],
    [174.76, -36.85, 'library.new_zealand'],
    [-73.99, 40.73, 'us.northeast'],
    [-87.63, 41.88, 'library.north_america'],
    // The Sunbelt's stucco, Hawaii's hipped roofs, Bali's compounds, the Malabar coast's tile,
    // and countries that build unlike the neighbours they were grouped with.
    [-118.24, 34.05, 'us.california'],
    [-115.14, 36.17, 'us.california'],
    [-81.38, 28.54, 'us.florida'],
    [-157.86, 21.31, 'us.hawaii'],
    [-122.33, 47.61, 'us.pnw'],
    [-112.07, 33.45, 'us.southwest'],
    [115.09, -8.11, 'id.bali'],
    [106.85, -6.2, 'library.maritime_southeast_asia'],
    [76.27, 9.93, 'in.malabar'],
    [77.21, 28.61, 'library.south_asia'],
    [79.86, 6.93, 'library.sri_lanka'],
    [-8.61, 41.15, 'library.portugal'],
    [-3.7, 40.42, 'library.iberia'],
    [7.75, 48.58, 'fr.alsace'],
    [13.4, 52.52, 'library.germany'],
    // Traditions that change inside one country: the Cyclades, and France south of the slate.
    [25.33, 37.45, 'gr.aegean'],
    [23.73, 37.98, 'library.greece'],
    [5.37, 43.3, 'fr.midi'],
    [2.35, 48.86, 'library.france'],
    // Stone belts, hill towns and earth towns inside a country's wider tradition.
    [-2.36, 51.38, 'gb.limestone'],
    [-0.12, 51.5, 'library.britain'],
    // Siena is brick inside a Tuscany of stone: Cortona, 60 km east, keeps the wider family.
    [11.33, 43.32, 'it.siena'],
    [11.985, 43.275, 'it.central'],
    [12.5, 41.9, 'library.italy'],
    [-5.26, 35.17, 'ma.rif'],
    [-4.55, 13.9, 'sahel.west'],
    [15.05, 12.11, 'sahel.central'],
    [3.38, 6.52, 'library.west_africa'],
    // Cities the simplified outlines leave in the water: an estuary, a lagoon, an island, a spit.
    [-9.13, 38.712, 'library.portugal'],
    [12.338, 45.434, 'library.italy'],
    [72.835, 18.932, 'library.south_asia'],
    [-75.551, 10.424, 'library.colombia'],
    [-80.13, 25.79, 'us.florida'],
    [-43.2, -22.9, 'library.brazil'],
    [-7.98, 31.63, 'library.maghreb'],
    [18.42, -33.92, 'library.south_africa'],
    [126.98, 37.56, 'library.korea'],
    [121.56, 25.03, 'library.taiwan'],
    [100.5, 13.75, 'library.mainland_southeast_asia'],
    [8.54, 47.38, 'library.alps'],
    [16.37, 48.21, 'library.alps'],
    [19.04, 47.5, 'library.eastern_europe'],
    [30.31, 59.94, 'library.russia'],
    [37.62, 55.75, 'library.russia'],
    [76.89, 43.24, 'library.central_asia'],
    [31.24, 30.04, 'library.nile'],
    [15.3, -4.32, 'library.central_africa'],
    [-58.38, -34.6, 'library.southern_south_america'],
    [-84.08, 9.93, 'library.central_america'],
    [103.82, 1.35, 'library.maritime_southeast_asia'],
    [147.18, -9.48, 'library.melanesia'],
    [-171.76, -13.83, 'library.pacific'],
    [-179.9, -16.5, 'library.fiji'],
  ] as const)('chooses the appropriate regional precedent at %s,%s', (lon, lat, id) => {
    expect(resolver.resolve(...world(lon, lat))?.id).toBe(id);
  });

  it('uses nearest outlines only in small uncovered gaps, keeping containment authoritative', () => {
    const r = createRegionResolver(
      {
        format: 'molen/region-atlas@1',
        id: 'test.coast',
        title: 'Coarse coast',
        version: 1,
        fallbackDistanceMeters: 1000,
        default: { buildings: [] },
        regions: [
          {
            id: 'west',
            priority: 10,
            polygons: [
              [
                [-1, -1],
                [0, -1],
                [0, 1],
                [-1, 1],
              ],
            ],
            bindings: { buildings: [] },
          },
          {
            id: 'east',
            priority: 0,
            polygons: [
              [
                [0.002, -1],
                [1, -1],
                [1, 1],
                [0.002, 1],
              ],
            ],
            bindings: { buildings: [] },
          },
        ],
      },
      { metersPerUnit: 1 },
    );
    expect(r.resolve(50, 0)?.id).toBe('west');
    expect(r.resolve(250, 0)?.id).toBe('east');
    expect(r.resolve(300_000, 0)).toBeUndefined();
    expect(r.intersecting([50, -1, 51, 1]).map((entry) => entry.id)).toContain('west');
  });

  it('builds the rule chain and scatter binding for a region', () => {
    const pnw = resolver.resolve(...world(-122.3, 47.6));
    const rules = regionStyleRules(atlas, pnw);
    expect(rules.length).toBeGreaterThan(atlas.default.buildings.length);
    expect(rules.map((rule) => rule.style)).toContain('molen.worldgen.pnw.house');
    expect(regionScatterId(atlas, pnw)).toBe('molen.worldgen.scatter.pnw');
    expect(regionScatterId(atlas, undefined)).toBe(atlas.default.scatter);
  });
});

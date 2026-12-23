import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  createRegionalEnvironment,
  type RegionalCatalogDoc,
  type RegionalWater,
  regionalCatalogSchema,
} from '../src/kernel';

const river: RegionalWater = {
  id: 'test.waters.river',
  title: 'A silty river',
  path: [
    [-90.12, 38.81],
    [-90.18, 38.6],
    [-89.13, 36.98],
  ],
  reach: 25_000,
  river: '#6b5a44',
};
const lake: RegionalWater = {
  id: 'test.waters.lake',
  title: 'A lake beside it',
  path: [[-90, 38.7]],
  reach: 8_000,
  water: '#102a44',
};
const catalog = (waters: RegionalWater[]): RegionalCatalogDoc => ({
  format: 'molen/regional-catalog@1',
  id: 'test.waters',
  version: 1,
  title: 'Waters',
  requires: [],
  overrides: [],
  profiles: [
    { id: 'test.waters.profile', title: 'All', priority: 0, match: {}, scatter: 'test.ground' },
  ],
  scatters: [
    {
      format: 'molen/scatter@1',
      id: 'test.ground',
      title: 'Ground',
      defaults: {
        avoid: { roads: 0, buildings: 0, water: 0 },
        slopeMax: 1,
        lod: { keepByTier: [1, 1, 1, 1], maxInstancesPerBatch: 1 },
      },
      surface: { default: '#445533', colors: {}, water: '#2d3935', river: '#394431' },
      rules: [],
    } as unknown as RegionalCatalogDoc['scatters'][number],
  ],
  waters,
});

describe('regional water colors', () => {
  const scale = 0.5;
  const environment = createRegionalEnvironment({ catalogs: [catalog([river, lake])] }, scale);
  const at = (lng: number, lat: number) => {
    const [x, z] = wgs84ToWorld(scale, lng, lat);
    return environment.waterAt(x, z);
  };

  it("answers with the habitat's colors away from any named water", () => {
    expect(at(-95, 45)).toEqual({ water: '#2d3935', river: '#394431' });
  });

  it('replaces only what a named water names, along its whole course', () => {
    // Beside the first leg, and halfway down a 180 km one.
    expect(at(-90.17, 38.63)).toEqual({
      water: '#2d3935',
      river: '#6b5a44',
      named: ['river'],
    });
    expect(at(-89.65, 37.79)).toEqual({
      water: '#2d3935',
      river: '#6b5a44',
      named: ['river'],
    });
  });

  it('measures reach in ground metres, though Mercator stretches with latitude', () => {
    // At 38.6 degrees a degree of longitude is 87 km: 0.27 is 23.5 km, 0.31 is 27 km.
    expect(at(-90.18 - 0.27, 38.6).river).toBe('#6b5a44');
    expect(at(-90.18 - 0.31, 38.6).river).toBe('#394431');
  });

  it('lets the nearer water, for its reach, answer inside another', () => {
    expect(at(-90, 38.7)).toEqual({
      water: '#102a44',
      river: '#394431',
      named: ['water'],
    });
  });

  it('checks what a catalog names', () => {
    const issues = (water: object) =>
      regionalCatalogSchema.safeParse(catalog([water as RegionalWater])).success;
    expect(regionalCatalogSchema.safeParse(catalog([river])).error?.issues ?? []).toEqual([]);
    expect(issues({ ...river, path: [] })).toBe(false);
    expect(issues({ ...river, river: 'brown' })).toBe(false);
    expect(() => createRegionalEnvironment({ catalogs: [catalog([river, river])] }, 1)).toThrow(
      'Duplicate regional item',
    );
  });
});

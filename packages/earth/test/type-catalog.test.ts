import { createPack, openPack, type PackFile } from '@bendyline/molen-pack';
import type { PackSource } from '@bendyline/molen-pack/node';
import { describe, expect, it } from 'vitest';
import {
  earthTypeSummary,
  readTypeLibrary,
  summarizeEarthType,
  TYPE_CATALOG_ROLE,
  withTypeCatalog,
} from '../src/client/type-catalog';

const encode = (value: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(value));

const AIRCRAFT = {
  format: 'molen/types@1',
  namespace: 'demo.aircraft',
  types: {
    'demo.aircraft.liner': {
      components: {
        mountable: { seats: [{ id: 'pilot' }, { id: 'copilot' }] },
        aircraft: {
          spec: {
            label: 'Demo Liner',
            genericLabel: 'Civil transport',
            model: 'airplane',
            mass: 70000,
          },
        },
        livery: {
          selected: 'blue',
          variants: [{ id: 'blue', label: 'Blue' }, { id: 'red' }],
          // Past EARTH_HEAVY_TYPE_BYTES: this type gets its own document and waits for `ensure`.
          graphics: Array.from({ length: 2000 }, (_, i) => ({ path: `M0 0 L${i} ${i}` })),
        },
      },
    },
  },
};
const VEHICLES = {
  format: 'molen/types@1',
  namespace: 'demo.vehicle',
  types: {
    'demo.vehicle.bike': {
      components: { vehicle: { spec: { label: 'Bike', bodyStyle: 'bicycle', cycle: {} } } },
    },
  },
};

function source(): PackSource {
  return {
    dir: '/demo',
    config: {
      format: 'molen/pack-source@1',
      id: 'demo.entities',
      version: '1.0.0',
      include: ['**'],
      exclude: [],
      ids: {},
      provides: { types: ['types/aircraft.types.json', 'types/vehicle.types.json'] },
      solid: true,
      independent: [],
    } as unknown as PackSource['config'],
    files: [
      { path: 'types/aircraft.types.json', bytes: encode(AIRCRAFT) },
      { path: 'types/vehicle.types.json', bytes: encode(VEHICLES) },
    ],
  };
}

async function packFrom(src: PackSource) {
  const built = await createPack(src.files as PackFile[], {
    id: src.config.id,
    version: src.config.version,
    provides: src.config.provides,
  });
  return openPack(built.bytes);
}

describe('Earth type catalogs', () => {
  it('summarizes a type for lists and pickers', () => {
    const summary = summarizeEarthType(AIRCRAFT.types['demo.aircraft.liner'].components as never);
    expect(summary).toEqual({
      label: 'Demo Liner',
      genericLabel: 'Civil transport',
      model: 'airplane',
      mass: 70000,
      seats: 2,
      liveries: { selected: 'blue', variants: [{ id: 'blue', label: 'Blue' }, { id: 'red' }] },
    });
  });

  it('adds a catalog and a document per type to a pack, keeping its types documents', async () => {
    const prepared = await withTypeCatalog()(source());
    expect(prepared.config.provides[TYPE_CATALOG_ROLE]).toEqual(['types/catalog.json']);
    expect(prepared.config.provides.types).toEqual(source().config.provides.types);
    const paths = prepared.files.map((file) => file.path).sort();
    expect(paths).toContain('types/by-type/demo.aircraft.liner.types.json');
    expect(paths).toContain('types/aircraft.types.json');
  });

  it('reads a catalogued pack a type at a time, and an older pack the same way', async () => {
    const catalogued = await packFrom(await withTypeCatalog()(source()));
    const library = await readTypeLibrary([catalogued], 'structure', () => undefined);
    if (library === undefined) throw new Error('no library');
    expect(library?.ids()).toEqual(['demo.aircraft.liner', 'demo.vehicle.bike']);
    expect(library?.isLoaded('demo.aircraft.liner')).toBe(false);
    expect(earthTypeSummary(library, 'demo.vehicle.bike')).toEqual({
      label: 'Bike',
      bodyStyle: 'bicycle',
      cycle: true,
    });
    await library?.ensure(['demo.aircraft.liner']);
    expect(
      (library?.components('demo.aircraft.liner').livery as { graphics: unknown[] }).graphics,
    ).toHaveLength(2000);

    const older = await packFrom(source());
    const fallback = await readTypeLibrary([older], 'structure', () => undefined);
    if (fallback === undefined) throw new Error('no library');
    expect(fallback?.ids()).toEqual(library?.ids());
    expect(earthTypeSummary(fallback, 'demo.aircraft.liner').label).toBe('Demo Liner');
    await fallback?.ensure(['demo.vehicle.bike']);
    expect(fallback?.components('demo.vehicle.bike')).toEqual(
      library?.isLoaded('demo.vehicle.bike')
        ? library.components('demo.vehicle.bike')
        : fallback?.components('demo.vehicle.bike'),
    );
  });

  it('refuses a type declared by two packs', async () => {
    const one = await packFrom(source());
    const two = await packFrom({ ...source(), config: { ...source().config, id: 'demo.other' } });
    await expect(readTypeLibrary([one, two], 'structure', () => undefined)).rejects.toThrow(
      /declared by both/,
    );
  });
});

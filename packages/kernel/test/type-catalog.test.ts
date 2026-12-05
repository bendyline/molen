import type { JsonValue } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { buildTypeCatalog, createLazyTypeLibrary, createTypeLibrary } from '../src/index';

/** Two documents: a base aircraft, an airliner extending it with a large component, and a car. */
const AIRCRAFT = {
  format: 'molen/types@1',
  namespace: 'demo.aircraft',
  types: {
    'demo.aircraft.base': {
      components: { mountable: {}, aircraft: { spec: { label: 'Aircraft', mass: 1000 } } },
    },
    'demo.aircraft.liner': {
      extends: 'demo.aircraft.base',
      components: {
        aircraft: { spec: { label: 'Liner', mass: 70_000 } },
        livery: { graphics: Array.from({ length: 400 }, (_, i) => ({ path: `M0 0 L${i} ${i}` })) },
      },
    },
  },
};
const VEHICLES = {
  format: 'molen/types@1',
  namespace: 'demo.vehicle',
  types: { 'demo.vehicle.car': { components: { vehicle: { spec: { label: 'Car' } } } } },
};

function built() {
  return buildTypeCatalog([AIRCRAFT, VEHICLES], {
    checks: 'structure',
    docPath: (id) => `by-type/${id}.types.json`,
    summarize: (id, components) => {
      const spec = (components.aircraft ?? components.vehicle) as
        | { spec?: { label?: string } }
        | undefined;
      return { label: spec?.spec?.label ?? id };
    },
  });
}

/** A lazy library over `built()`, counting document reads. */
function lazy() {
  const { catalog, docs } = built();
  const reads: string[] = [];
  const library = createLazyTypeLibrary(JSON.parse(JSON.stringify(catalog)), {
    checks: 'structure',
    readDoc: async (path) => {
      reads.push(path);
      const doc = docs.get(path);
      if (doc === undefined) throw new Error(`no ${path}`);
      return JSON.parse(JSON.stringify(doc)) as unknown;
    },
  });
  return { library, reads };
}

describe('type catalogs', () => {
  it('splits documents one type each and lists every type with its components', () => {
    const { catalog, docs } = built();
    expect(Object.keys(catalog.types)).toEqual([
      'demo.aircraft.base',
      'demo.aircraft.liner',
      'demo.vehicle.car',
    ]);
    expect(docs.size).toBe(3);
    const liner = catalog.types['demo.aircraft.liner'];
    expect(liner?.extends).toBe('demo.aircraft.base');
    expect(liner?.components.sort()).toEqual(['aircraft', 'livery', 'mountable']);
    expect(liner?.summary).toEqual({ label: 'Liner' });
    // Small components travel whole; the livery's graphics do not.
    expect(Object.keys(liner?.small ?? {}).sort()).toEqual(['aircraft', 'mountable']);
    const doc = docs.get('by-type/demo.aircraft.liner.types.json') as unknown as {
      namespace: string;
      types: object;
    };
    expect(doc.namespace).toBe('demo.aircraft');
    expect(Object.keys(doc.types)).toEqual(['demo.aircraft.liner']);
  });

  it('answers ids, summaries and small components without reading a document', () => {
    const { library, reads } = lazy();
    expect(library.ids()).toEqual([
      'demo.aircraft.base',
      'demo.aircraft.liner',
      'demo.vehicle.car',
    ]);
    expect(library.idsWith('livery')).toEqual(['demo.aircraft.liner']);
    expect(library.has('demo.vehicle.car')).toBe(true);
    expect(library.summary('demo.aircraft.liner')).toEqual({ label: 'Liner' });
    expect(
      library.component<{ spec: { mass: number } }>('demo.aircraft.liner', 'aircraft').spec.mass,
    ).toBe(70_000);
    expect(library.isLoaded('demo.aircraft.liner')).toBe(false);
    expect(() => library.components('demo.aircraft.liner')).toThrow(/not loaded/);
    expect(() => library.component('demo.aircraft.liner', 'livery')).toThrow(/not loaded/);
    expect(() => library.component('demo.vehicle.car', 'livery')).toThrow(/no "livery"/);
    expect(reads).toEqual([]);
    expect(library.types.size).toBe(0);
  });

  it('ensure reads a type with its bases, once, and resolves it as the eager library does', async () => {
    const { library, reads } = lazy();
    await Promise.all([
      library.ensure(['demo.aircraft.liner']),
      library.ensure(['demo.aircraft.liner']),
    ]);
    expect(reads.sort()).toEqual([
      'by-type/demo.aircraft.base.types.json',
      'by-type/demo.aircraft.liner.types.json',
    ]);
    expect(library.isLoaded('demo.aircraft.liner')).toBe(true);
    expect(library.isLoaded('demo.vehicle.car')).toBe(false);
    const eager = createTypeLibrary([AIRCRAFT, VEHICLES], { checks: 'structure' });
    expect(library.components('demo.aircraft.liner')).toEqual(
      eager.components('demo.aircraft.liner'),
    );
    expect(library.types.get('demo.aircraft.liner')).toEqual(
      eager.types.get('demo.aircraft.liner'),
    );
    // Loading another type reuses the base it already read.
    await library.ensure(['demo.aircraft.base', 'demo.vehicle.car']);
    expect(reads.filter((path) => path.includes('base'))).toHaveLength(1);
    expect(library.types.size).toBe(3);
  });

  it('rejects an unknown type and retries a failed read', async () => {
    const { catalog, docs } = built();
    let failures = 1;
    const library = createLazyTypeLibrary(catalog, {
      checks: 'structure',
      readDoc: async (path) => {
        if (failures-- > 0) throw new Error('offline');
        return docs.get(path) as JsonValue;
      },
    });
    await expect(library.ensure(['demo.nope'])).rejects.toThrow(/unknown entity type/);
    await expect(library.ensure(['demo.vehicle.car'])).rejects.toThrow(/offline/);
    await library.ensure(['demo.vehicle.car']);
    expect(library.isLoaded('demo.vehicle.car')).toBe(true);
  });

  it('gives the eager library the same ensure and isLoaded', async () => {
    const eager = createTypeLibrary([AIRCRAFT, VEHICLES], { checks: 'structure' });
    await eager.ensure(['demo.aircraft.liner']);
    expect(eager.isLoaded('demo.aircraft.liner')).toBe(true);
    expect(eager.summary('demo.aircraft.liner')).toBeUndefined();
    await expect(eager.ensure(['demo.nope'])).rejects.toThrow(/unknown entity type/);
  });

  it('groups light types in one document and reads it once for all of them', async () => {
    const paths: string[] = [];
    const { catalog, docs } = buildTypeCatalog([AIRCRAFT, VEHICLES], {
      checks: 'structure',
      // The airliner (its livery is large) gets its own document; the rest share one per source.
      docPath: (id, { source, bytes }) =>
        bytes > 2000 ? `by-type/${id}.types.json` : `grouped/${source}.types.json`,
    });
    expect([...docs.keys()].sort()).toEqual([
      'by-type/demo.aircraft.liner.types.json',
      'grouped/0.types.json',
      'grouped/1.types.json',
    ]);
    expect(catalog.types['demo.aircraft.liner']?.bytes).toBeGreaterThan(2000);
    const library = createLazyTypeLibrary(catalog, {
      checks: 'structure',
      readDoc: async (path) => {
        paths.push(path);
        return JSON.parse(JSON.stringify(docs.get(path))) as unknown;
      },
    });
    expect(library.hasComponent('demo.aircraft.liner', 'livery')).toBe(true);
    expect(library.hasComponent('demo.vehicle.car', 'livery')).toBe(false);
    expect(library.hasComponent('demo.nope', 'livery')).toBe(false);
    await library.ensure(['demo.vehicle.car']);
    expect(paths).toEqual(['grouped/1.types.json']);
    expect(library.isLoaded('demo.aircraft.liner')).toBe(false);
    // The airliner extends the base type: its own document and the base's group, each once.
    await library.ensure(['demo.aircraft.liner']);
    expect(paths.sort()).toEqual([
      'by-type/demo.aircraft.liner.types.json',
      'grouped/0.types.json',
      'grouped/1.types.json',
    ]);
    expect(library.isLoaded('demo.aircraft.base')).toBe(true);
    const eager = createTypeLibrary([AIRCRAFT, VEHICLES], { checks: 'structure' });
    expect(library.components('demo.aircraft.liner')).toEqual(
      eager.components('demo.aircraft.liner'),
    );
    expect(eager.hasComponent('demo.aircraft.liner', 'livery')).toBe(true);
  });

  it('refuses one document for types of two sources', () => {
    expect(() =>
      buildTypeCatalog([AIRCRAFT, VEHICLES], { checks: 'structure', docPath: () => 'all.json' }),
    ).toThrow(/two source documents/);
  });

  it('refuses a document that is not a catalog', () => {
    expect(() =>
      createLazyTypeLibrary({ format: 'molen/types@1' }, { readDoc: async () => ({}) }),
    ).toThrow(/type catalog/);
  });
});

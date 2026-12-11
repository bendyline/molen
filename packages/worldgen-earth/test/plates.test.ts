import { readFile } from 'node:fs/promises';
import { createGlyphAtlasSet } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import {
  createPlateLibrary,
  plateSerial,
  type VehiclePlatesDoc,
  validateVehiclePlates,
} from '../src/kernel/plates';

const json = async <T>(path: string): Promise<T> =>
  JSON.parse(await readFile(new URL(`../../../${path}`, import.meta.url), 'utf8')) as T;
const doc = await json<VehiclePlatesDoc>('content/earth/plates/catalog.json');
const atlas = await json<{ regions: { id: string }[] }>('content/earth/signs/regions.atlas.json');
const glyphs = createGlyphAtlasSet([await json('content/earth/fonts/signs.glyphs.json')]);
const library = createPlateLibrary(doc);

describe('vehicle plate designs', () => {
  it('validates the shipped catalog', () => {
    expect(() => validateVehiclePlates(doc)).not.toThrow();
  });

  it('binds only regions the road-sign atlas has', () => {
    const known = new Set(atlas.regions.map((region) => region.id));
    for (const region of Object.keys(doc.regions)) expect(known.has(region), region).toBe(true);
  });

  it('takes a region’s design, else its country’s, else the fallback', () => {
    expect(library.designFor('us-wa')).toBe('us-wa');
    expect(library.designFor('US-WA')).toBe('us-wa');
    expect(library.designFor('us-or')).toBe('us');
    expect(library.designFor('us')).toBe('us');
    expect(library.designFor('de')).toBe('generic-eu');
    expect(library.designFor('jp')).toBe('generic-jp');
    expect(library.designFor('zz')).toBe(doc.fallback);
    expect(library.designFor(undefined)).toBe(doc.fallback);
  });

  it('draws Washington serials in its current and previous formats', () => {
    const current = /^[ABC][A-HJ-NPR-Z]{2}\d{4}$/;
    const previous = /^\d{3}-[J-NP-Z][A-HJ-NPR-Z]{2}$/;
    let old = 0;
    const seen = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) {
      const { design, serial, front, rear } = library.plates('us-wa', seed);
      expect(design).toBe('us-wa');
      expect(current.test(serial) || previous.test(serial), serial).toBe(true);
      if (previous.test(serial)) old++;
      seen.add(serial);
      expect(front).toBeDefined();
      expect(rear.texts?.map((text) => text.text)).toEqual(['WASHINGTON', 'EVERGREEN STATE']);
      expect(rear.border).toBeUndefined();
    }
    // About a fifth from 1998-2009, and almost no two cars alike.
    expect(old).toBeGreaterThan(300);
    expect(old).toBeLessThan(500);
    expect(seen.size).toBeGreaterThan(1990);
  });

  it('draws the same serial from the same seed', () => {
    expect(library.plates('us-wa', 'parked-car:1:2').serial).toBe(
      library.plates('us-wa', 'parked-car:1:2').serial,
    );
    expect(library.plates('us-wa', 42).serial).toBe(library.plates('us-wa', 42).serial);
  });

  it('never draws a banned run', () => {
    const banned = doc.banned ?? [];
    expect(banned.length).toBeGreaterThan(0);
    for (let seed = 0; seed < 5000; seed++) {
      const serial = plateSerial([{ pattern: 'AAA' }], seed, { letters: 'ADEFGISTUX', banned });
      for (const run of banned) expect(serial.includes(run), serial).toBe(false);
    }
  });

  it('reads character classes and literals', () => {
    for (let seed = 0; seed < 200; seed++)
      expect(plateSerial([{ pattern: '[XY]-#' }], seed)).toMatch(/^[XY]-\d$/);
  });

  it('can set every design’s lines and serials from the atlas', () => {
    for (const [id, design] of Object.entries(doc.designs)) {
      for (const text of design.texts ?? [])
        expect(glyphs.faceFor(text.text, text.font), `${id}: ${text.text}`).toBeDefined();
      const region = Object.keys(doc.regions).find((r) => doc.regions[r] === id);
      if (region === undefined && id !== doc.fallback) continue;
      for (let seed = 0; seed < 20; seed++) {
        const plates = library.plates(region ?? 'zz', seed);
        expect(glyphs.faceFor(plates.serial, plates.rear.serial.font), plates.serial).toBeDefined();
      }
    }
  });

  it('refuses designs that cannot resolve', () => {
    const base = { format: 'molen/vehicle-plates@1', version: 1, regions: {} };
    expect(() =>
      validateVehiclePlates({ ...base, designs: { a: { title: 'A' } }, fallback: 'a' }),
    ).toThrow(/lacks/);
    expect(() =>
      validateVehiclePlates({
        ...base,
        designs: { a: { title: 'A', extends: 'b' }, b: { title: 'B', extends: 'a' } },
        fallback: 'a',
      }),
    ).toThrow(/extends itself/);
    expect(() => validateVehiclePlates({ ...base, designs: {}, fallback: 'missing' })).toThrow(
      /unknown design/,
    );
  });
});

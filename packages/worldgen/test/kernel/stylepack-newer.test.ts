import type { JsonValue } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { resolveStylePackDocuments } from '../../src/kernel/stylepack';
import { TEST_PACK_DOCS, TEST_PACK_ROOT, testStyle } from '../helpers/pack';
import '../../src/kernel';

/** A reader over the test pack's documents with some replaced. */
function reader(replaced: Record<string, JsonValue>) {
  const docs = { ...TEST_PACK_DOCS, ...replaced };
  return async (path: string): Promise<unknown> => {
    const doc = docs[path];
    if (doc === undefined) throw new Error(`no test doc ${path}`);
    return structuredClone(doc);
  };
}

/** The house style as a newer molen might write it: fields this version does not know. */
const newerHouse = (): JsonValue =>
  testStyle('test.pack.house', { glow: true, porch: { depth: { min: 1, max: 2 } } });

/** A house style with a value this version cannot read. */
const brokenHouse = (): JsonValue => testStyle('test.pack.house', { version: 'two' });

describe('a style pack a newer molen built', () => {
  it('fails the whole pack by default, as authoring tools need', async () => {
    await expect(
      resolveStylePackDocuments(TEST_PACK_ROOT, reader({ 'house.archstyle.json': newerHouse() })),
    ).rejects.toThrow(/unknown key/);
  });

  it("keeps the style without the keys it does not know with unknownKeys: 'ignore'", async () => {
    const reported: string[] = [];
    const pack = await resolveStylePackDocuments(
      { ...(TEST_PACK_ROOT as Record<string, unknown>), notes: 'newer root field' },
      reader({ 'house.archstyle.json': newerHouse() }),
      { unknownKeys: 'ignore', onSkip: (message) => reported.push(message) },
    );
    const house = pack.archstyles['test.pack.house'] as unknown as Record<string, unknown>;
    expect(house).toBeDefined();
    expect(house).not.toHaveProperty('glow');
    expect(house).not.toHaveProperty('porch');
    expect(pack.root.defaults.rules).toHaveLength(1);
    expect(reported).toHaveLength(2);
    expect(reported[0]).toBe('style pack manifest: ignored keys /notes');
    expect(reported[1]).toMatch(/style "test\.pack\.house".*\/glow, \/porch/);
    expect(pack.warnings).toEqual(expect.arrayContaining(reported));
  });

  it('leaves out a style that still fails, with the rules that name it', async () => {
    const reported: string[] = [];
    const pack = await resolveStylePackDocuments(
      TEST_PACK_ROOT,
      reader({ 'house.archstyle.json': brokenHouse() }),
      { unknownKeys: 'ignore', onSkip: (message) => reported.push(message) },
    );
    expect(Object.keys(pack.archstyles)).toEqual(['test.pack.box']);
    expect(pack.root.defaults.rules).toEqual([]);
    expect(pack.root.defaults.style).toBe('test.pack.box');
    expect(reported[0]).toMatch(/^style "test\.pack\.house" left out/);
    expect(reported[1]).toMatch(/default rule 0 dropped/);
  });

  it('still throws without onSkip, and when the default style is what failed', async () => {
    await expect(
      resolveStylePackDocuments(TEST_PACK_ROOT, reader({ 'house.archstyle.json': brokenHouse() }), {
        unknownKeys: 'ignore',
      }),
    ).rejects.toThrow(/style "test\.pack\.house"/);
    await expect(
      resolveStylePackDocuments(
        TEST_PACK_ROOT,
        reader({ 'box.archstyle.json': testStyle('test.pack.box', { version: 'two' }) }),
        { unknownKeys: 'ignore', onSkip: () => {} },
      ),
    ).rejects.toThrow(/default style "test\.pack\.box" was left out/);
  });

  it('drops a scatter that fails, and the default that names it', async () => {
    const pack = await resolveStylePackDocuments(
      TEST_PACK_ROOT,
      reader({
        'basic.scatter.json': { format: 'molen/scatter@1', id: 'test.pack.scatter.basic' },
      }),
      { unknownKeys: 'ignore', onSkip: () => {} },
    );
    expect(pack.scatters).toEqual({});
    expect(pack.root.defaults.scatter).toBeUndefined();
  });
});

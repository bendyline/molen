import { readdir, readFile } from 'node:fs/promises';
import type { Pack } from '@bendyline/molen-pack';
import { describe, expect, it } from 'vitest';
import { loadEarthContent } from '../src/client/content';
import { readEarthLevelGround } from '../src/client/level-ground';

const read = async (name: string): Promise<unknown> =>
  JSON.parse(await readFile(new URL(`../../../content/earth/${name}`, import.meta.url), 'utf8'));

/** The water's surface over its level (`waterOffset`), and the sea's over the datum, metres. */
const SURFACE = 0.65;
const SEA = 1.5;

describe('Earth level ground', () => {
  it('names its towns in the shipped pack, each with its ground above its water', async () => {
    const source = (await read('molen-pack.source.json')) as { provides: Record<string, string> };
    const pack = {
      manifest: {
        id: 'molen.earth',
        version: '1.0.0',
        provides: { 'level-ground': [source.provides['level-ground']] },
      },
      readJson: read,
    } as unknown as Pack;
    const { levelGround } = await loadEarthContent([pack], { stylePack: false });
    expect(levelGround?.length).toBeGreaterThan(5);
    // Ground in a town lies up to a metre under its streets, and no canal may cover it there.
    for (const { ground, water } of levelGround ?? [])
      expect(ground - 1).toBeGreaterThan((water ?? SEA) + SURFACE);
  });

  it('stands the landmarks fixed in Amsterdam on its streets', async () => {
    const [amsterdam] = readEarthLevelGround(await read('terrain/level-ground.json'));
    const base = async (id: string): Promise<number> => {
      const entry = (await read(`source/placements/u1/u17/${id}.json`)) as {
        elevation: number;
        replaceRoads?: { deckHeight?: number };
      };
      return entry.elevation + (entry.replaceRoads?.deckHeight ?? 0);
    };
    for (const id of [
      'rijksmuseum',
      'concertgebouw.amsterdam',
      'amsterdam.central.station',
      'muntplein',
    ])
      expect(await base(id)).toBeCloseTo(amsterdam?.ground as number, 1);
    const cell = 'source/site-grades/u1/u17';
    const files = await readdir(new URL(`../../../content/earth/${cell}`, import.meta.url));
    const sites = (await Promise.all(files.map((file) => read(`${cell}/${file}`)))) as {
      name?: string;
      elevation: number;
    }[];
    const graded = sites.filter(({ name }) => name?.endsWith(', Amsterdam'));
    expect(graded.length).toBeGreaterThan(0);
    for (const { elevation } of graded) expect(elevation).toBe(amsterdam?.ground);
  });

  it('refuses a document it cannot read', () => {
    const town = { name: 'Here', center: [4.9, 52.4], radius: 900, ground: 3 };
    const doc = (over: object) => ({
      format: 'molen/earth-level-ground@1',
      towns: [{ ...town, ...over }],
    });
    expect(readEarthLevelGround(doc({ water: 1 }))).toEqual([
      { center: [4.9, 52.4], radius: 900, ground: 3, water: 1 },
    ]);
    expect(() => readEarthLevelGround({ towns: [] })).toThrow(/document/);
    for (const bad of [{ center: [4.9] }, { radius: -1 }, { ground: '3' }, { water: 3 }])
      expect(() => readEarthLevelGround(doc(bad))).toThrow('Invalid level ground for Here');
  });
});

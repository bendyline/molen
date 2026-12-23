import { describe, expect, it } from 'vitest';
import { finishSteps, packRecordSteps, unpackRecord } from '../src/packed-records';

const pack = (root: object) => finishSteps(packRecordSteps(root));
const text = (root: object): string => new TextDecoder().decode(pack(root).json);
const back = (root: object): unknown => {
  const { json, tile, points } = structuredClone(pack(root));
  return unpackRecord(json ?? tile, points);
};

describe('packed records', () => {
  it('writes the keys and classes of alike records once, and their points not at all', () => {
    const buildings = Array.from({ length: 500 }, (_, i) => ({
      id: 35184507713532 + i,
      class: 'building',
      polygons: [
        {
          outer: [
            [i / 7, 0.25],
            [i / 7, 0.5],
            [0.125, 1 / 3],
          ],
        },
      ],
      height: 3 + (i % 40),
      tags: { 'levels-from': 'height' },
    }));
    const root = { format: 'x', buildings };
    // The first building's tags are met once; after that the rest share a shape that has them.
    expect(text(root).match(/"class"/g)).toHaveLength(2);
    expect(text(root).length / buildings.length).toBeLessThan(30);
    expect(JSON.stringify(root).length / buildings.length).toBeGreaterThan(120);
    const read = back(root) as typeof root;
    expect(read).toStrictEqual(root);
    // Said once, but no two records hold one object: a tile edited later would lose that.
    expect(read.buildings[5]?.tags).not.toBe(read.buildings[6]?.tags);
    expect(Object.keys(read.buildings[5] ?? {})).toEqual(Object.keys(buildings[5] ?? {}));
  });

  it('gives back whatever a feature can hold, from the text and as an object', () => {
    // A small generator with a fixed seed: every value a decoder, an edit or a host might make.
    let seed = 7;
    const random = (): number => {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T;
    const number = (): number =>
      pick([0, -0, 1, random(), -random() * 1e9, 1 / 3, NaN, Infinity, -Infinity, 1e-300]);
    const point = (): number[] => [number(), number()];
    const line = (): number[][] => Array.from({ length: Math.floor(random() * 5) }, point);
    const pool: unknown[] = [];
    const maybeShared = (make: () => unknown): unknown => {
      if (pool.length > 0 && random() < 0.08) return pick(pool);
      const value = make();
      pool.push(value);
      return value;
    };
    const polygon = (): object =>
      pick([
        () => ({ outer: line() }),
        () => ({ outer: maybeShared(line), holes: [] }),
        () => ({ outer: line(), holes: [line(), maybeShared(line)] }),
        () => ({ outer: line(), holes: [line()], note: 'odd' }),
      ])();
    const value: Record<string, () => unknown> = {
      id: () => pick([35184507713532, 'way/1', 7, -1]),
      class: () => pick(['road', 'v', 'c', '', 3]),
      subclass: () => pick(['residential', '橋', 'primary']),
      name: () => pick(['Ōfuka-chō', '大深町', 'a "quoted"\nname', '\ud800 lone', '~rows']),
      oneway: () => random() < 0.5,
      point,
      lines: () => maybeShared(() => Array.from({ length: Math.floor(random() * 4) }, line)),
      polygons: () => maybeShared(() => Array.from({ length: Math.floor(random() * 3) }, polygon)),
      tags: () =>
        maybeShared(() =>
          pick([{ a: '1' }, { a: '1', b: 2 }, { b: 2, a: '1' }, {}, { deep: { list: [1, [2]] } }]),
        ),
      height: number,
      nothing: () => null,
      bridgeConnections: () => [{ point: point(), elevation: number(), radius: 2 }],
      bridgeApproachProfile: () =>
        Array.from({ length: Math.floor(random() * 4) }, () => ({
          point: point(),
          elevation: number(),
          flatness: random(),
          ...(random() < 0.5 ? { ground: random(), anchor: 1 } : {}),
          ...(random() < 0.05 ? { bankX: number(), bankZ: number() } : {}),
          ...(random() < 0.05 ? { anchorX: number(), anchorZ: number() } : {}),
          ...(random() < 0.05 ? { extra: 1 } : {}),
        })),
    };
    const record = (): unknown => {
      if (random() < 0.1) return pick([5, 6, 7, 8, -1, 2.5, -0, NaN, null, 'text', [1, 2], []]);
      const made: Record<string, unknown> = {};
      for (const key of Object.keys(value))
        if (random() < 0.45) made[key] = (value[key] as () => unknown)();
      return made;
    };
    for (let round = 0; round < 60; round++) {
      pool.length = 0;
      const list = Array.from({ length: Math.floor(random() * 300) }, record);
      const root = {
        format: 'x',
        first: list,
        kept: [0, 1, 2, 3, 9, 10, 4, record()],
        again: random() < 0.2 ? list : [],
        coverage: { size: 2, cells: [0.5, NaN, 1] },
        far: maybeShared(line),
      };
      const packed = pack(root);
      expect(packed.json, `round ${round}`).toBeDefined();
      const read = back(root) as typeof root;
      expect(read, `round ${round}`).toStrictEqual(root);
      // What was one object is one object again, and nothing else is.
      expect(read.again === read.first).toBe(root.again === root.first);
      const seen = new Map<unknown, unknown>();
      const compare = (a: unknown, b: unknown): void => {
        if (a === null || typeof a !== 'object') return;
        if (seen.has(a)) expect(seen.get(a)).toBe(b);
        else {
          expect([...seen.values()].length === new Set(seen.values()).size).toBe(true);
          seen.set(a, b);
          if (!Array.isArray(a) || a.some((item) => item !== null && typeof item === 'object'))
            for (const key of Object.keys(a))
              compare(a[key as keyof typeof a], (b as object)[key as keyof object]);
        }
      };
      if (round < 8) compare(root.first.slice(0, 40), read.first.slice(0, 40));
      // The same with something text cannot say.
      const holey = { ...root, odd: [1, undefined, line()] };
      expect(pack(holey).json).toBeUndefined();
      expect(back(holey), `round ${round}`).toStrictEqual(holey);
    }
  });
});

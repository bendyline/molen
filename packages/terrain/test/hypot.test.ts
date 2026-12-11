import { describe, expect, it } from 'vitest';
import { hypot2, hypot3 } from '../src/hypot';

// Surface generation calls these where it called Math.hypot, and its output must stay the same
// bytes: in V8 (Node, Chrome, Edge) they must agree with the builtin bit for bit.
describe('hypot2 and hypot3', () => {
  const special = [
    0,
    -0,
    1,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MIN_VALUE,
    -Number.MIN_VALUE,
    2.2250738585072014e-308,
    Number.MAX_VALUE,
    1e-200,
    1e200,
    0.1,
    3,
    4,
  ];

  it('match Math.hypot on edge values', () => {
    for (const a of special)
      for (const b of special) {
        expect(Object.is(hypot2(a, b), Math.hypot(a, b))).toBe(true);
        for (const c of special) expect(Object.is(hypot3(a, b, c), Math.hypot(a, b, c))).toBe(true);
      }
  });

  it('match Math.hypot bit for bit on random values of every magnitude', () => {
    let seed = 12345;
    const random = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const value = (): number => {
      const magnitude = 10 ** (random() * 620 - 320);
      const scaled = random() < 0.5 ? magnitude : random() * 2000 - 1000;
      return random() < 0.5 ? -scaled : scaled;
    };
    let mismatches = 0;
    for (let i = 0; i < 200_000; i++) {
      const a = value(),
        b = value(),
        c = value();
      if (!Object.is(hypot2(a, b), Math.hypot(a, b))) mismatches++;
      if (!Object.is(hypot3(a, b, c), Math.hypot(a, b, c))) mismatches++;
    }
    expect(mismatches).toBe(0);
  });
});

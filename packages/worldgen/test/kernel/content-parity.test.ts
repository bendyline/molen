import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { validateInteriorCatalog } from '../../src/kernel/interior-catalog';
import { INTERIORS, LANDMARKS } from '../helpers/content';

// Pins the landmark, sign and interior content, which moved out of this package into the
// molen.worldgen.default pack with these same values: the landmark hash is a renderer cache key,
// and the definitions feed storefront generation.
function digest(value: unknown): string {
  const stable = (v: unknown): string =>
    Array.isArray(v)
      ? `[${v.map(stable).join(',')}]`
      : v !== null && typeof v === 'object'
        ? `{${Object.keys(v)
            .sort()
            .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
            .join(',')}}`
        : JSON.stringify(v);
  return createHash('sha256').update(stable(value)).digest('hex').slice(0, 16);
}

describe('worldgen content parity', () => {
  it('keeps the landmark catalog hash', () => {
    expect(LANDMARKS.hash).toBe(
      'sha256:24c7ba6c6b0e73a699d9d8f6d5c64beec23d4415944a6d44aefd9b8b7bbcb791',
    );
  });

  it('keeps the landmark definitions, sign designs and interior catalog', () => {
    expect(Object.keys(LANDMARKS.definitions)).toHaveLength(79);
    expect(Object.keys(LANDMARKS.signDesigns)).toHaveLength(57);
    expect({
      definitions: digest(LANDMARKS.definitions),
      signs: digest(LANDMARKS.signDesigns),
      interiors: digest(validateInteriorCatalog(INTERIORS)),
    }).toEqual({
      // 79 since 2026-12-09: casino, hotel, nightlife and theatre signs joined the 75 (75 since
      // 2026-12-02, when 14 park, market, sport, pool and farm props joined the 61). The street
      // lamps' lenses are lit parts since 2026-12-12.
      definitions: 'd88b8dd64d4fd1af',
      signs: 'c26da085edff959a',
      interiors: '34ea2d69750909d9',
    });
  });
});

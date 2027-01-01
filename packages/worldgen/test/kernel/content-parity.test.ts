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
      'sha256:3dc413e3125f1ed8c4109f97b86b86e8b393da046f2cdcd0dc2c6e8301a8f6b3',
    );
  });

  it('keeps the landmark definitions, sign designs and interior catalog', () => {
    expect(Object.keys(LANDMARKS.definitions)).toHaveLength(109);
    expect(Object.keys(LANDMARKS.signDesigns)).toHaveLength(57);
    expect({
      definitions: digest(LANDMARKS.definitions),
      signs: digest(LANDMARKS.signDesigns),
      interiors: digest(validateInteriorCatalog(INTERIORS)),
    }).toEqual({
      // 109 since 2026-12-29: 30 airside models (jet bridges, a control tower, ground vehicles)
      // joined the 79, which are as they were. 79 since 2026-12-09: casino, hotel, nightlife and
      // theatre signs joined the 75 (75 since 2026-12-02, when 14 park, market, sport, pool and farm
      // props joined the 61). The street lamps' lenses are lit parts since 2026-12-12.
      definitions: '7d26faeb7c59a2ab',
      signs: 'c26da085edff959a',
      interiors: '34ea2d69750909d9',
    });
  });
});

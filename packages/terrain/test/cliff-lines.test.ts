import { describe, expect, it } from 'vitest';
import { TERRAIN_CLIFF_REACH, terrainCliffField } from '../src/cliff-lines';

describe('mapped cliffs', () => {
  const field = terrainCliffField(
    [
      [
        [0.5, 0],
        [0.5, 0.4],
        [0.6, 0.5],
      ],
    ],
    1000,
  );

  it('says how near the nearest one is, alike on both sides, and nothing out of reach', () => {
    if (!field) throw new Error('Expected a field');
    expect(field.nearness(500, 200)).toBe(1);
    expect(field.nearness(500 - TERRAIN_CLIFF_REACH.full, 200)).toBe(1);
    const between = (TERRAIN_CLIFF_REACH.full + TERRAIN_CLIFF_REACH.none) / 2;
    expect(field.nearness(500 + between, 200)).toBeCloseTo(0.5, 5);
    expect(field.nearness(500 - between, 200)).toBeCloseTo(0.5, 5);
    expect(field.nearness(500 + TERRAIN_CLIFF_REACH.none, 200)).toBe(0);
    expect(field.nearness(900, 900)).toBe(0);
    // Past its end a line reaches as far as beside it, over the tile's edge too.
    expect(field.nearness(610, 510)).toBe(1);
    expect(field.nearness(500, -10)).toBe(1);
  });

  it('is no field where nothing is mapped', () => {
    expect(terrainCliffField(undefined, 1000)).toBeUndefined();
    expect(terrainCliffField([], 1000)).toBeUndefined();
  });
});

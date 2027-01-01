import { describe, expect, it } from 'vitest';
import { terrainLinePath } from '../src/line-path';
import { frontageStretches, type TerrainStreetFrontage } from '../src/street-frontage';

/** A straight street 1000 m long, and houses between each pair of distances along it. */
const path = terrainLinePath(
  [
    [0, 0.5],
    [1, 0.5],
  ],
  1000,
);
const houses = (...runs: [number, number][]): TerrainStreetFrontage => ({
  builtUp: (x) => runs.some(([from, to]) => x >= from && x <= to),
});

describe('frontage stretches', () => {
  it('runs a sidewalk past a gap between houses, and ends a little past the last one', () => {
    const town = frontageStretches(path, houses([0, 300], [330, 600]), 5);
    expect(town.any).toBe(true);
    for (const distance of [0, 150, 315, 590]) expect(town.at(distance)).toBe(true);
    for (const distance of [750, 1000]) expect(town.at(distance)).toBe(false);
    expect(frontageStretches(path, houses(), 5).any).toBe(false);
  });

  it('asks at the threshold it is given', () => {
    const asked = new Set<number>();
    frontageStretches(
      path,
      {
        builtUp: (_x, _z, threshold) => {
          asked.add(threshold);
          return false;
        },
      },
      8,
    );
    expect([...asked]).toEqual([8]);
  });
});

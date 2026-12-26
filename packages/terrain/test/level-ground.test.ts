import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  type TerrainLevelGround,
  terrainLevelGroundAt,
  terrainLevelGroundCircles,
  withTerrainLevelGround,
} from '../src/level-ground';
import { createTerrainPackagePyramidHeightSource } from '../src/package-client';
import type { TerrainPackageDescriptor } from '../src/package-types';
import { encodePng16 } from '../src/png16';
import type { TerrainPyramidDescriptor, TerrainPyramidTileAddress } from '../src/pyramid-types';

const RANGE = { min: 0, max: 100 };
const SIDE = 65;
const town: TerrainLevelGround = { center: [4.893, 52.367], radius: 1500, ground: 3.6 };
const [circle] = terrainLevelGroundCircles([town]);
if (circle === undefined) throw new Error('no circle');

/** The tile at a level holding a place `east` and `south` metres from the town's middle. */
function tileAt(level: number, east = 0, south = 0): TerrainPyramidTileAddress {
  const count = 2 ** level;
  return {
    level,
    x: Math.floor(
      ((circle as { x: number }).x + east / (circle as { metres: number }).metres) * count,
    ),
    z: Math.floor(
      ((circle as { z: number }).z + south / (circle as { metres: number }).metres) * count,
    ),
  };
}

/** A tile's field of `height`, given metres east and south of the town's middle. */
function fieldOf(
  address: TerrainPyramidTileAddress,
  height: (east: number, south: number) => number,
  origin: [number, number] = [0, 0],
): Heightfield {
  const { x, z, metres } = circle as NonNullable<typeof circle>;
  const count = 2 ** address.level;
  const grid = new Float32Array(SIDE * SIDE);
  for (let row = 0; row < SIDE; row++)
    for (let column = 0; column < SIDE; column++)
      grid[row * SIDE + column] =
        height(
          ((address.x + column / (SIDE - 1)) / count - x) * metres,
          ((address.z + row / (SIDE - 1)) / count - z) * metres,
        ) / RANGE.max;
  return new Heightfield(grid, SIDE, SIDE, { origin, worldSize: [1000, 1000], height: RANGE });
}

describe('level ground', () => {
  it('holds a town within a metre of its streets, a hill of roofs and a polder alike', () => {
    const address = tileAt(15);
    const field = fieldOf(address, (east) => (east > 0 ? 12 : 0));
    const { min, max } = withTerrainLevelGround(field, address, [circle]).heightExtent();
    expect(max).toBeCloseTo(3.6, 3);
    expect(min).toBeCloseTo(2.6, 3);
  });

  it('returns the field itself where nothing moves, and reads no frame of the stream', () => {
    const address = tileAt(15);
    const streets = fieldOf(address, () => 3.2);
    expect(withTerrainLevelGround(streets, address, [circle])).toBe(streets);
    const far = tileAt(15, 9000);
    const hill = fieldOf(far, () => 40);
    expect(withTerrainLevelGround(hill, far, [circle])).toBe(hill);
    // A field on a floating origin is leveled as the same tile at the pyramid's place is.
    const roofs = (east: number): number => 9 + east / 1000;
    const at = withTerrainLevelGround(fieldOf(address, roofs), address, [circle]);
    const moved = withTerrainLevelGround(fieldOf(address, roofs, [-5e6, 7e6]), address, [circle]);
    expect(moved.copySamples()).toEqual(at.copySamples());
    expect(moved.origin).toEqual([-5e6, 7e6]);
  });

  it('meets the ground around it without a step, on either side', () => {
    for (const [ground, sign] of [
      [40, 1],
      [0, -1],
    ] as const) {
      let last: number | undefined;
      let steepest = 0;
      for (let out = 0; out < 1300; out += 200) {
        const address = tileAt(16, 1500 + out);
        const field = withTerrainLevelGround(
          fieldOf(address, () => ground),
          address,
          [circle],
        );
        const height = field.sampleHeight(500, 500);
        if (last !== undefined) {
          expect(sign * (height - last)).toBeGreaterThanOrEqual(-1e-3);
          if (out <= 400) steepest = Math.max(steepest, Math.abs(height - last));
        }
        last = height;
      }
      expect(last).toBeCloseTo(ground, 3);
      expect(steepest).toBeLessThan(6);
    }
  });

  it('levels the samples two tiles share alike, and a tile as its parent', () => {
    const roofs = (east: number, south: number): number =>
      8 + Math.sin(east / 90) * 4 + south / 800;
    const west = tileAt(15, 1400);
    const east = { ...west, x: west.x + 1 };
    const a = withTerrainLevelGround(fieldOf(west, roofs), west, [circle]).copySamples();
    const b = withTerrainLevelGround(fieldOf(east, roofs), east, [circle]).copySamples();
    const above = { level: 14, x: west.x >> 1, z: west.z >> 1 };
    const parent = withTerrainLevelGround(fieldOf(above, roofs), above, [circle]).copySamples();
    for (let row = 0; row < SIDE; row++)
      expect(a[row * SIDE + SIDE - 1]).toBeCloseTo(b[row * SIDE] as number, 6);
    const half = (SIDE - 1) / 2;
    for (let i = 0; i < SIDE; i += 2)
      expect(a[i * SIDE + i]).toBeCloseTo(
        parent[((west.z & 1) * half + i / 2) * SIDE + (west.x & 1) * half + i / 2] as number,
        6,
      );
  });

  it('knows which town a place is in, and refuses a town it cannot read', () => {
    const { x, z, metres } = circle;
    expect(terrainLevelGroundAt([circle], x + 1499 / metres, z)).toBe(circle);
    expect(terrainLevelGroundAt([circle], x + 1501 / metres, z)).toBeUndefined();
    for (const bad of [{ radius: 0 }, { ground: Number.NaN }, { water: 3.6 }, { center: [0, 89] }])
      expect(() => terrainLevelGroundCircles([{ ...town, ...bad } as TerrainLevelGround])).toThrow(
        RangeError,
      );
  });

  it('is applied where a geospatial package’s elevation is read, at every level', async () => {
    const pkg = (kind: string) =>
      ({
        coordinateSpace: { kind },
        elevation: { height: RANGE, encoding: 'png16' },
        tileMatrix: { scheme: 'xyz' },
      }) as unknown as TerrainPackageDescriptor;
    const pyramid = {
      origin: [0, 0],
      rootSize: 1000,
      minLevel: 0,
      maxLevel: 16,
      tileResolution: SIDE,
      height: RANGE,
      layers: [],
    } as unknown as TerrainPyramidDescriptor;
    const archive = {
      getHeader: async () => ({ minZoom: 0, maxZoom: 14 }),
      getZxy: async (level: number) =>
        level > 14
          ? undefined
          : {
              data: encodePng16({
                width: SIDE,
                height: SIDE,
                data: new Float32Array(SIDE * SIDE).fill(0.12),
              }).buffer,
            },
    };
    const highest = async (kind: string, level: number): Promise<number | undefined> => {
      const source = createTerrainPackagePyramidHeightSource(pkg(kind), pyramid, archive as never, {
        levelGround: [town],
      });
      const field = await source.load(tileAt(level), new AbortController().signal);
      return field?.heightExtent().max;
    };
    // The archive's finest level, and one drawn from its parent.
    expect(await highest('geospatial', 14)).toBeCloseTo(3.6, 1);
    expect(await highest('geospatial', 15)).toBeCloseTo(3.6, 1);
    // A local package's place in the square is not a place on Earth.
    expect(await highest('local', 14)).toBeCloseTo(12, 1);
  });
});

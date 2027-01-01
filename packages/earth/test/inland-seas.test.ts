import {
  type TerrainPackageDescriptor,
  terrainPackageMetersPerUnit,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import { expect, it } from 'vitest';
import { earthInlandSeas } from '../src/client/inland-seas';

const earth = {
  coordinateSpace: { kind: 'geospatial', bounds: [-180, -85, 180, 85] },
} as unknown as TerrainPackageDescriptor;

it('stands the Caspian 29 m below the ocean, and no other sea', () => {
  const scale = terrainPackageMetersPerUnit(earth);
  const levelAt = (longitude: number, latitude: number): number => {
    const [x, z] = wgs84ToWorld(scale, longitude, latitude);
    return (
      earthInlandSeas(earth).find(
        ({ bounds: [minX, minZ, maxX, maxZ] }) => x >= minX && x <= maxX && z >= minZ && z <= maxZ,
      )?.level ?? 0
    );
  };
  // Baku, Derbent, Anzali, Türkmenbaşy, the mouths of the Volga and the Ural.
  for (const [longitude, latitude] of [
    [49.86, 40.36],
    [48.31, 42.07],
    [49.46, 37.49],
    [53.0, 40.0],
    [47.9, 45.4],
    [51.9, 46.7],
  ] as const)
    expect(levelAt(longitude, latitude)).toBe(-29);
  // Batumi on the Black Sea, Taganrog on the Azov, Kuwait, Bandar Abbas.
  for (const [longitude, latitude] of [
    [41.62, 41.65],
    [38.9, 47.2],
    [48.0, 29.4],
    [56.3, 27.1],
  ] as const)
    expect(levelAt(longitude, latitude)).toBe(0);
});

it('has none in a world that is not the Earth', () => {
  const local = { coordinateSpace: { kind: 'local' } } as unknown as TerrainPackageDescriptor;
  expect(earthInlandSeas(local)).toEqual([]);
});

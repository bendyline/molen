import type { TerrainPackageDescriptor } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { earthDetailLevel, earthDetailPackage } from '../src/client/detail-levels';

/** Only the fields the refinement reads; the rest of a descriptor passes through untouched. */
const pkg = (maxLevel: number, detail?: number): TerrainPackageDescriptor =>
  ({
    name: 'test',
    tileMatrix: { scheme: 'xyz', minLevel: 0, maxLevel, rootTiles: [1, 1], tileResolution: 257 },
    features:
      detail === undefined
        ? { source: { kind: 'pmtiles', path: 'features.pmtiles' } }
        : {
            source: { kind: 'pmtiles', path: 'features.pmtiles' },
            buildingDetail: { source: { kind: 'pmtiles', path: 'hd.pmtiles' }, level: detail },
          },
  }) as unknown as TerrainPackageDescriptor;

describe('earthDetailPackage', () => {
  it('extends a world package that ends at zoom 13 to its zoom-15 buildings', () => {
    const world = pkg(13, 15);
    expect(earthDetailLevel(world)).toBe(15);
    const streamed = earthDetailPackage(world);
    expect(streamed.tileMatrix.maxLevel).toBe(15);
    expect(streamed.tileMatrix.minLevel).toBe(0);
    expect(streamed.features).toBe(world.features);
    // The package it was given is the host's, and stays as it was.
    expect(world.tileMatrix.maxLevel).toBe(13);
    // One refined descriptor per package: a host compares terrain sources by identity.
    expect(earthDetailPackage(world)).toBe(streamed);
  });

  it('leaves a package that already reaches its buildings, or has none, as it is', () => {
    for (const own of [pkg(15, 15), pkg(16, 15), pkg(13), pkg(0)]) {
      expect(earthDetailLevel(own)).toBe(own.tileMatrix.maxLevel);
      expect(earthDetailPackage(own)).toBe(own);
    }
  });

  it('does not resample a pyramid past three levels', () => {
    expect(earthDetailLevel(pkg(12, 15))).toBe(15);
    // Zoom 10 under zoom-15 buildings is a mistaken declaration, not 1,024 tiles to a tile.
    const far = pkg(10, 15);
    expect(earthDetailLevel(far)).toBe(10);
    expect(earthDetailPackage(far)).toBe(far);
  });
});

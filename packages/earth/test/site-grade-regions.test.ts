import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  Heightfield,
  type TerrainPackageDescriptor,
  type TerrainPyramidDescriptor,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import {
  packSiteGradeRegion,
  type SiteGrade,
  type SiteGradeIndex,
} from '@bendyline/molen-worldgen-earth/kernel';
import { describe, expect, it, vi } from 'vitest';
import { createEarthSiteGradeRegions } from '../src/client/site-grade-regions';
import { createEarthSiteGradingStages } from '../src/client/site-grades';

const terrain = {
  coordinateSpace: { kind: 'geospatial' },
  features: { profile: 'protomaps-basemap@1' },
} as TerrainPackageDescriptor;
const pyramid = { metersPerUnit: 1 } as TerrainPyramidDescriptor;

const site = (over: Partial<SiteGrade>): SiteGrade => ({
  anchor: [0.001, 0.001],
  heading: 0,
  bounds: [-20, -20, 20, 20],
  elevation: 50,
  blend: 20,
  ...over,
});
/** Two regions 200 km apart, and a third over the first's ground from across a border. */
const groups: Record<string, SiteGrade[]> = {
  s0: [
    site({ beforeRoads: true, elevation: 70 }),
    site({
      elevationGrid: [
        [50, 51.25],
        [52, 53],
      ],
    }),
  ],
  s2: [site({ anchor: [2, 0.001], surfaceSpacing: 5 })],
  kp: [site({ anchor: [0.0009, -0.00005], bounds: [-20, -160, 20, 0], priority: 1 })],
};
const index: SiteGradeIndex = {
  format: 'molen/earth-site-grade-index@1',
  regions: {
    kp: { path: 'kp.json', bytes: 400, bounds: [0, -0.001, 0.002, 0.002], spacing: 10 },
    s0: { path: 's0.json', bytes: 400, bounds: [0, 0, 0.002, 0.002], spacing: 10 },
    s2: { path: 's2.json', bytes: 400, bounds: [1.999, 0, 2.001, 0.002], spacing: 10 },
  },
};
const reader = () =>
  vi.fn(
    async (path: string): Promise<unknown> =>
      JSON.parse(JSON.stringify(packSiteGradeRegion(groups[path.slice(0, -5)] ?? []))),
  );
const around = (lng: number, lat: number, reach = 40): [number, number, number, number] => {
  const [x, z] = wgs84ToWorld(1, lng, lat);
  return [x - reach, z - reach, x + reach, z + reach];
};

describe('site grades by region', () => {
  it('reads only the regions that reach the ground asked about, once', async () => {
    const read = reader();
    const regions = createEarthSiteGradeRegions(index, read);
    expect(regions.near(around(40, 40), 0)).toBeUndefined();
    // Whole continents reach these regions, on a grid too coarse to show a grade.
    expect(regions.near([-2e7, -2e7, 2e7, 2e7], 5000)).toBeUndefined();
    expect(read).not.toHaveBeenCalled();
    const [first, second] = await Promise.all([
      regions.near(around(2, 0.001), 5),
      regions.near(around(2, 0.001), 0),
    ]);
    expect(first).toHaveLength(1);
    expect(second).toBe(first);
    expect(read.mock.calls).toEqual([['s2.json']]);
    // At hand now: nothing waits for it again.
    expect(regions.near(around(2, 0.001), 5)).toBe(first);
  });

  it('applies what the same grades in one list would, over a border too', async () => {
    const read = reader();
    const regions = createEarthSiteGradeRegions(index, read);
    const byRegion = createEarthSiteGradingStages(regions, terrain);
    const listed = createEarthSiteGradingStages(
      [...(groups.kp ?? []), ...(groups.s0 ?? []), ...(groups.s2 ?? [])],
      terrain,
    );
    const [left, top, right, bottom] = around(0.001, 0.001, 64);
    const tile = {
      heightfield: new Heightfield(new Float32Array(65 * 65).fill(0.2), 65, 65, {
        origin: [left, top],
        worldSize: [right - left, bottom - top],
        height: { min: 0, max: 100 },
      }),
      origin: [left, top],
      tileSize: right - left,
      pyramid,
      signal: new AbortController().signal,
    } as unknown as TerrainPyramidTileLayerContext;
    const source = { load: async () => undefined };
    for (const stage of ['beforeRoads', 'afterRoads'] as const) {
      const ours = await byRegion[stage]?.(tile, source);
      expect(ours).not.toBe(tile.heightfield);
      expect(ours?.copySamples()).toEqual((await listed[stage]?.(tile, source))?.copySamples());
    }
    expect(read).toHaveBeenCalledTimes(2);
    const correct = await byRegion.correctReferenceGround?.(pyramid, around(0.001, 0.001));
    const [x, z] = wgs84ToWorld(1, 0.001, 0.001);
    expect(correct?.(x, z, 10)).toBeCloseTo(70);
    // Undefined at once away from every region, so roads there are graded in the worker.
    expect(byRegion.correctReferenceGround?.(pyramid, around(30, 30))).toBeUndefined();
  });

  it('asks for a finer mesh where a region does', async () => {
    const regions = createEarthSiteGradeRegions(index, reader());
    const { minimumSurfaceResolution } = createEarthSiteGradingStages(regions, terrain);
    const half = Math.PI * 6378137;
    const world = { ...pyramid, origin: [-half, -half], rootSize: 2 * half, tileResolution: 257 };
    const size = (2 * half) / 2 ** 15;
    const [x, z] = wgs84ToWorld(1, 2, 0.001);
    const address = {
      level: 15,
      x: Math.floor((x + half) / size),
      z: Math.floor((z + half) / size),
    };
    const ask = (x: number) =>
      minimumSurfaceResolution?.(world as unknown as TerrainPyramidDescriptor, { ...address, x });
    expect(ask(address.x + 400)).toBeUndefined();
    expect(await ask(address.x)).toBe(257);
  });

  it('fails the tile that waits for an unreadable region, then reads it again', async () => {
    const read = reader();
    read.mockRejectedValueOnce(new Error('offline'));
    const regions = createEarthSiteGradeRegions(index, read);
    await expect(regions.near(around(2, 0.001), 0)).rejects.toThrow('offline');
    expect(await regions.near(around(2, 0.001), 0)).toHaveLength(1);
  });

  it('leaves out a region it cannot make sense of, and says so', async () => {
    const onWarning = vi.fn();
    const read = vi.fn(async () => ({ format: 'molen/earth-site-grade-region@2', sites: [] }));
    const regions = createEarthSiteGradeRegions(index, read, { onWarning });
    expect(await regions.near(around(2, 0.001), 0)).toEqual([]);
    expect(regions.near(around(2, 0.001), 0)).toEqual([]);
    expect(onWarning).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('s2'));
  });

  it('keeps the regions used last within its budget', async () => {
    const read = reader();
    const regions = createEarthSiteGradeRegions(index, read, { maxCacheBytes: 800 });
    await regions.near(around(0.001, 0.001), 0);
    await regions.near(around(2, 0.001), 0);
    expect(read).toHaveBeenCalledTimes(3);
    expect(regions.near(around(2, 0.001), 0)).toHaveLength(1);
    await regions.near(around(0.001, 0.001), 0);
    expect(read).toHaveBeenCalledTimes(4);
  });
});

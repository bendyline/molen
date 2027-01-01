/**
 * Verifies fine building footprints survive tile composition and reach both buildings and
 * vegetation. Classification must share detail reads with human features while hydrology,
 * disabled detail, and missing coverage retain the coarse source behavior.
 */
import { describe, expect, it, vi } from 'vitest';
import { terrainPyramidDescriptorFromPackage } from '../src/package-client';
import { createTerrainPackageSemanticLayers } from '../src/package-semantic-client';
import type { TerrainPackageDescriptor, TerrainTileArchive } from '../src/package-types';
import type {
  TerrainPyramidLayerRefresh,
  TerrainPyramidTileLayerContext,
} from '../src/pyramid-stream';
import type { TerrainPyramidTileAddress } from '../src/pyramid-types';
import {
  composeTerrainBuildingDetail,
  composeTerrainBuildingDetailSteps,
  createBuildingDetailTerrainSemanticSource,
} from '../src/semantic-building-detail';
import { terrainSemanticTileFromPacket, terrainSemanticTilePacket } from '../src/semantic-packet';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainBuildingFeature,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

function rect(minU: number, minV: number, maxU: number, maxV: number): TerrainSemanticRing {
  return [
    [minU, minV],
    [maxU, minV],
    [maxU, maxV],
    [minU, maxV],
  ];
}

function tileWith(buildings: TerrainBuildingFeature[], generalized = false): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.buildings = buildings;
  if (generalized) tile.buildingsGeneralized = true;
  return tile;
}

function bounds(feature: TerrainBuildingFeature): [number, number, number, number] {
  const points = feature.polygons.flatMap((polygon) => polygon.outer);
  return [
    Math.min(...points.map((p) => p[0])),
    Math.min(...points.map((p) => p[1])),
    Math.max(...points.map((p) => p[0])),
    Math.max(...points.map((p) => p[1])),
  ];
}

const parent: TerrainPyramidTileAddress = { level: 14, x: 10, z: 20 };
// Children of 14/10/20 at level 15: x 20-21, z 40-41.
const children = (tiles: Record<string, TerrainSemanticTile | undefined>) =>
  [
    [20, 40],
    [21, 40],
    [20, 41],
    [21, 41],
  ].map(([x, z]) => ({ x: x as number, z: z as number, tile: tiles[`${x}/${z}`] }));

describe('building detail composition', () => {
  it('keeps a house that straddles a detail seam once, whole', () => {
    // A small house across the vertical seam: complete in both left and right children (each
    // keeps it inside its buffer), at child-local coordinates offset by one tile.
    const house = (offset: number): TerrainBuildingFeature => ({
      id: 7,
      class: 'building',
      polygons: [{ outer: rect(0.98 - offset, 0.4, 1.02 - offset, 0.45) }],
    });
    const composed = composeTerrainBuildingDetail(
      tileWith([], true),
      parent,
      15,
      children({
        '20/40': tileWith([house(0)]),
        '21/40': tileWith([house(1)]),
        '20/41': tileWith([]),
        '21/41': tileWith([]),
      }),
    );
    expect(composed?.buildings).toHaveLength(1);
    const [minU, minV, maxU, maxV] = bounds(composed?.buildings[0] as TerrainBuildingFeature);
    expect([minU, minV, maxU, maxV]).toEqual([0.49, 0.2, 0.51, 0.225]);
    expect(composed?.buildingsGeneralized).toBe(false);
    expect(composed?.buildingSourceLevel).toBe(15);
  });

  it('joins the clipped copies of a large footprint into one', () => {
    // A long hall from u 0.3 to 0.7 of the parent. Each child clipped it at its buffer (1/64).
    const buffer = 1 / 64;
    const hall = (minU: number, maxU: number): TerrainBuildingFeature => ({
      id: 'hall',
      class: 'building',
      height: 12,
      polygons: [{ outer: rect(minU, 0.2, maxU, 0.3) }],
    });
    const composed = composeTerrainBuildingDetail(
      undefined,
      parent,
      15,
      children({
        '20/40': tileWith([hall(0.6, 1 + buffer)]),
        '21/40': tileWith([hall(-buffer, 0.4)]),
        '20/41': tileWith([]),
        '21/41': tileWith([]),
      }),
    );
    expect(composed?.buildings).toHaveLength(1);
    const feature = composed?.buildings[0] as TerrainBuildingFeature;
    expect(feature.height).toBe(12);
    expect(feature.polygons).toHaveLength(1);
    const [minU, , maxU] = bounds(feature);
    expect(minU).toBeCloseTo(0.3, 9);
    expect(maxU).toBeCloseTo(0.7, 9);
  });

  it('gives a footprint without an id to the detail tile holding its center', () => {
    const shed = (offset: number): TerrainBuildingFeature => ({
      class: 'building',
      polygons: [{ outer: rect(0.97 - offset, 0.1, 1.01 - offset, 0.12) }],
    });
    const composed = composeTerrainBuildingDetail(
      undefined,
      parent,
      15,
      children({
        '20/40': tileWith([shed(0)]),
        '21/40': tileWith([shed(1)]),
        '20/41': tileWith([]),
        '21/41': tileWith([]),
      }),
    );
    expect(composed?.buildings).toHaveLength(1);
    expect(bounds(composed?.buildings[0] as TerrainBuildingFeature)[0]).toBeCloseTo(0.485, 9);
  });

  it('keeps the coarse buildings where the detail sidecar has no tiles', () => {
    const coarse = tileWith(
      [
        { id: 'block-nw', polygons: [{ outer: rect(0.1, 0.1, 0.3, 0.3) }] },
        { id: 'block-se', polygons: [{ outer: rect(0.7, 0.7, 0.9, 0.9) }] },
      ],
      true,
    );
    coarse.pois = [
      { id: 'cafe-nw', class: 'cafe', point: [0.2, 0.2] },
      { id: 'cafe-se', class: 'cafe', point: [0.8, 0.8] },
    ];
    const detailed = tileWith([{ id: 'house', polygons: [{ outer: rect(0.2, 0.2, 0.3, 0.3) }] }]);
    detailed.pois = [
      { id: 'bakery', class: 'bakery', point: [0.5, 0.5] },
      { id: 'buffered', class: 'bakery', point: [1.01, 0.5] },
    ];
    const composed = composeTerrainBuildingDetail(
      coarse,
      parent,
      15,
      // Only the north-west child exists.
      children({ '20/40': detailed }),
    );
    expect(composed?.buildings.map((b) => b.id).sort()).toEqual(['block-se', 'house']);
    expect(composed?.pois?.map((p) => p.id).sort()).toEqual(['bakery', 'cafe-se']);
    expect(composed?.pois?.find((p) => p.id === 'bakery')?.point).toEqual([0.25, 0.25]);
    // Partly detailed: still treated as generalized, but the footprints say where they came from.
    expect(composed?.buildingsGeneralized).toBe(true);
    expect(composed?.buildingSourceLevel).toBe(15);
    // Roads and land use are the coarse tile's.
    expect(composed?.transportation).toBe(coarse.transportation);
  });

  it('returns the coarse tile untouched when no detail tile exists', () => {
    const coarse = tileWith([{ id: 1, polygons: [{ outer: rect(0.1, 0.1, 0.2, 0.2) }] }], true);
    expect(composeTerrainBuildingDetail(coarse, parent, 15, children({}))).toBe(coarse);
  });

  it('takes only the largest footprints of each detail tile under a limit, and carries the coverage of all', () => {
    // 100 houses in a 10 x 10 grid across each child (a quarter of each child's ground), plus a
    // tower in the north-west one and a hall that straddles the seam to its east.
    const houses = (prefix: string): TerrainBuildingFeature[] =>
      Array.from({ length: 100 }, (_, index) => {
        const u = 0.025 + (index % 10) * 0.1;
        const v = 0.025 + Math.floor(index / 10) * 0.1;
        return { id: `${prefix}${index}`, polygons: [{ outer: rect(u, v, u + 0.05, v + 0.05) }] };
      });
    const tower: TerrainBuildingFeature = {
      id: 'tower',
      height: 120,
      polygons: [{ outer: rect(0.41, 0.41, 0.44, 0.44) }],
    };
    const hallWest: TerrainBuildingFeature = {
      id: 'hall',
      polygons: [{ outer: rect(0.9, 0.7, 1.015, 0.85) }],
    };
    const hallEast: TerrainBuildingFeature = {
      id: 'hall',
      polygons: [{ outer: rect(-0.015, 0.7, 0.04, 0.74) }],
    };
    const tiles = {
      '20/40': tileWith([...houses('nw'), tower, hallWest]),
      '21/40': tileWith([...houses('ne'), hallEast]),
      '20/41': tileWith(houses('sw')),
      '21/41': tileWith(houses('se').slice(0, 3)),
    };
    const all = composeTerrainBuildingDetail(undefined, parent, 15, children(tiles));
    expect(all?.buildings).toHaveLength(305);
    expect(all?.buildingCoverage).toBeUndefined();

    const limited = composeTerrainBuildingDetail(undefined, parent, 15, children(tiles), {
      limitPerChild: 4,
    });
    const ids = limited?.buildings.map((feature) => String(feature.id)) ?? [];
    // Four from each crowded child, all three of the last, and the hall once.
    expect(ids).toHaveLength(4 + 4 + 4 + 3);
    expect(ids).toContain('tower');
    expect(ids.filter((id) => id === 'hall')).toHaveLength(1);
    // The hall is whole: its eastern sliver came along though that child's limit was spent on
    // larger houses. (A house is 0.0025 of a child; the sliver 0.0022, the western part 0.017.)
    const hall = limited?.buildings.find((feature) => feature.id === 'hall');
    const [minU, , maxU] = bounds(hall as TerrainBuildingFeature);
    expect(minU).toBeCloseTo(0.45, 6);
    expect(maxU).toBeCloseTo(0.52, 6);
    // Coverage is that of every footprint: about a quarter in the three crowded quarters, next
    // to nothing in the south-east, whatever was kept.
    const coverage = limited?.buildingCoverage;
    expect(coverage?.size).toBe(16);
    const at = (column: number, row: number): number => coverage?.cells[row * 16 + column] ?? -1;
    expect(at(3, 3)).toBeGreaterThan(0.2);
    expect(at(3, 3)).toBeLessThan(0.4);
    expect(at(12, 3)).toBeGreaterThan(0.2);
    expect(at(3, 12)).toBeGreaterThan(0.2);
    expect(at(13, 13)).toBeLessThan(0.01);
    // A child within the limit gives everything, and with none over it nothing changes.
    const roomy = composeTerrainBuildingDetail(undefined, parent, 15, children(tiles), {
      limitPerChild: 1000,
    });
    expect(roomy).toEqual(all);
  });

  it('composes a crowded tile in steps, to the same tile as in one piece', () => {
    // 1,500 houses a detail tile, and a hall across each seam of the north-west one: clipped
    // copies to unite, among footprints that lie in one tile.
    const houses = (prefix: string): TerrainBuildingFeature[] =>
      Array.from({ length: 1500 }, (_, index) => {
        const u = 0.01 + (index % 50) * 0.0196;
        const v = 0.01 + Math.floor(index / 50) * 0.032;
        return { id: `${prefix}${index}`, polygons: [{ outer: rect(u, v, u + 0.01, v + 0.02) }] };
      });
    const halls = (minU: number, maxU: number, prefix: string): TerrainBuildingFeature[] =>
      Array.from({ length: 40 }, (_, index) => ({
        id: `${prefix}${index}`,
        polygons: [{ outer: rect(minU, 0.02 + index * 0.024, maxU, 0.03 + index * 0.024) }],
      }));
    const tiles = {
      '20/40': tileWith([...houses('nw'), ...halls(0.99, 1.015, 'hall')]),
      '21/40': tileWith([...houses('ne'), ...halls(-0.015, 0.008, 'hall')]),
      '20/41': tileWith(houses('sw')),
      '21/41': tileWith(houses('se')),
    };
    for (const options of [{}, { limitPerChild: 200 }]) {
      const whole = composeTerrainBuildingDetail(undefined, parent, 15, children(tiles), options);
      const steps = composeTerrainBuildingDetailSteps(
        undefined,
        parent,
        15,
        children(tiles),
        options,
      );
      let yields = 0;
      let step = steps.next();
      while (step.done !== true) {
        yields++;
        step = steps.next();
      }
      expect(step.value).toEqual(whole);
      // No step is more than a few hundred footprints: 6,080 of them make two dozen at least
      // when all are kept, and a step a detail tile at least under a limit.
      expect(yields).toBeGreaterThanOrEqual(options.limitPerChild === undefined ? 24 : 8);
    }
    // A request that cannot be composed fails at the first step, as the whole call does.
    expect(() =>
      composeTerrainBuildingDetailSteps(undefined, { level: 15, x: 1, z: 1 }, 15, []).next(),
    ).toThrow(/coarser than the detail level/);
  });
});

describe('building detail source', () => {
  const coarse = (): TerrainSemanticTile =>
    tileWith([{ id: 'merged', polygons: [{ outer: rect(0, 0, 1, 1) }] }], true);
  const house = (address: TerrainPyramidTileAddress): TerrainSemanticTile =>
    tileWith([
      { id: `house-${address.x}-${address.z}`, polygons: [{ outer: rect(0.4, 0.4, 0.6, 0.6) }] },
    ]);

  it('composes tiles within maxDepth, reuses detail tiles, and leaves coarser tiles alone', async () => {
    const detailLoads: string[] = [];
    const source = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      {
        load: async (address) => {
          detailLoads.push(`${address.level}/${address.x}/${address.z}`);
          return house(address);
        },
      },
      { level: 15, maxDepth: 2 },
    );
    const signal = new AbortController().signal;
    const level13 = await source.load({ level: 13, x: 5, z: 10 }, signal);
    expect(level13?.buildings).toHaveLength(16);
    expect(detailLoads).toHaveLength(16);
    // A level-14 tile inside it reads four of the same detail tiles again from the cache.
    const level14 = await source.load({ level: 14, x: 10, z: 20 }, signal);
    expect(level14?.buildings).toHaveLength(4);
    expect(detailLoads).toHaveLength(16);
    const level12 = await source.load({ level: 12, x: 2, z: 5 }, signal);
    expect(level12?.buildings.map((b) => b.id)).toEqual(['merged']);
    expect(detailLoads).toHaveLength(16);
  });

  it('lets other work through while it composes a crowded tile, and stops when aborted', async () => {
    // 10,000 footprints a detail tile, as in dense housing: tens of milliseconds to compose.
    const crowd = (address: TerrainPyramidTileAddress): TerrainSemanticTile =>
      tileWith(
        Array.from({ length: 10_000 }, (_, index) => {
          const u = 0.005 + (index % 100) * 0.0099;
          const v = 0.005 + Math.floor(index / 100) * 0.0099;
          return {
            id: `${address.x}-${address.z}-${index}`,
            polygons: [{ outer: rect(u, v, u + 0.005, v + 0.005) }],
          };
        }),
      );
    const source = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      { load: async (address) => crowd(address) },
      { level: 15 },
    );
    // Another task on the same thread, as a frame is: it takes a turn whenever the thread is free.
    let turns = 0;
    let composing = true;
    const turn = (): void => {
      if (!composing) return;
      turns++;
      setTimeout(turn, 0);
    };
    setTimeout(turn, 0);
    const tile = await source.load({ level: 14, x: 10, z: 20 }, new AbortController().signal);
    composing = false;
    expect(tile?.buildings).toHaveLength(40_000);
    expect(turns).toBeGreaterThan(2);

    // Given up while it composes: nothing comes back, and the rest of the work is not done.
    const controller = new AbortController();
    const abandoned = source.load({ level: 14, x: 11, z: 20 }, controller.signal);
    setTimeout(() => controller.abort(), 0);
    expect(await abandoned).toBeUndefined();
  });

  it('limits what a tile two levels coarser takes, and never a tile one level coarser', async () => {
    const crowd = (address: TerrainPyramidTileAddress): TerrainSemanticTile =>
      tileWith(
        Array.from({ length: 40 }, (_, index) => ({
          id: `${address.x}-${address.z}-${index}`,
          polygons: [
            { outer: rect(0.02 + index * 0.02, 0.4, 0.03 + index * 0.02 + index * 0.0001, 0.45) },
          ],
        })),
      );
    const signal = new AbortController().signal;
    const source = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      { load: async (address) => crowd(address) },
      { level: 15, coarseBuildingLimit: 5 },
    );
    const level13 = await source.load({ level: 13, x: 5, z: 10 }, signal);
    expect(level13?.buildings).toHaveLength(16 * 5);
    expect(level13?.buildingCoverage?.cells).toHaveLength(256);
    // The widest five of each detail tile.
    expect(level13?.buildings.some((feature) => String(feature.id).endsWith('-39'))).toBe(true);
    expect(level13?.buildings.some((feature) => String(feature.id).endsWith('-0'))).toBe(false);
    const level14 = await source.load({ level: 14, x: 10, z: 20 }, signal);
    expect(level14?.buildings).toHaveLength(4 * 40);
    expect(level14?.buildingCoverage).toBeUndefined();
    // The default keeps 256 a detail tile; Infinity keeps all.
    const whole = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      { load: async (address) => crowd(address) },
      { level: 15, coarseBuildingLimit: Number.POSITIVE_INFINITY },
    );
    expect((await whole.load({ level: 13, x: 5, z: 10 }, signal))?.buildings).toHaveLength(640);
  });

  it('packs a composed tile as it is made, so it crosses to workers and is kept as a packet', async () => {
    // 1,200 footprints a detail tile: 4,800 under a level-14 tile, 300 with only one child.
    const crowd = (address: TerrainPyramidTileAddress, count: number): TerrainSemanticTile =>
      tileWith(
        Array.from({ length: count }, (_, index) => ({
          id: `${address.x}-${address.z}-${index}`,
          height: 3 + (index % 7),
          polygons: [
            {
              outer: rect(
                0.01 + (index % 40) * 0.024,
                0.01 + Math.floor(index / 40) * 0.03,
                0.02 + (index % 40) * 0.024,
                0.03 + Math.floor(index / 40) * 0.03,
              ),
            },
          ],
        })),
      );
    const signal = new AbortController().signal;
    // Composed of four detail tiles, and cut from the one that covers a finer tile.
    for (const [address, count, kept] of [
      [{ level: 14, x: 10, z: 20 }, 1200, 4800],
      [{ level: 14, x: 10, z: 20 }, 75, 300],
      [{ level: 15, x: 20, z: 40 }, 75, 75],
    ] as const) {
      const tile = await createBuildingDetailTerrainSemanticSource(
        { load: async () => coarse() },
        { load: async (at) => crowd(at, count) },
        { level: 15 },
      ).load(address, signal);
      if (tile === undefined) throw new Error('no tile');
      expect(tile.buildings).toHaveLength(kept);
      const packet = terrainSemanticTilePacket(tile);
      if (packet === undefined) throw new Error('no packet');
      expect(packet.json).toBeDefined();
      expect(terrainSemanticTileFromPacket(structuredClone(packet))).toEqual(tile);
    }
  });

  it('composes a tile once for the layers that ask for it, and stops when none waits', async () => {
    const base = coarse();
    const detail = tileWith(
      Array.from({ length: 600 }, (_, index) => ({
        id: index,
        polygons: [{ outer: rect(0.1, 0.1, 0.2, 0.2) }],
      })),
    );
    const make = () =>
      createBuildingDetailTerrainSemanticSource(
        { load: async () => base },
        { load: async () => detail },
        { level: 15 },
      );
    const address = { level: 14, x: 10, z: 20 };
    const source = make();
    const signal = new AbortController().signal;
    const [ground, features] = await Promise.all([
      source.load(address, signal),
      source.load(address, signal),
    ]);
    expect(features).toBe(ground);
    expect(await source.load(address, signal)).toBe(ground);
    // One caller gone: the other still gets its tile.
    const left = new AbortController();
    const other = make();
    const both = [other.load(address, left.signal), other.load(address, signal)];
    left.abort();
    const [gone, wanted] = await Promise.all(both);
    expect(gone).toBeUndefined();
    expect(wanted?.buildings).toHaveLength(ground?.buildings.length as number);
    // Every caller gone, and then one who wants it after all.
    const last = new AbortController();
    const third = make();
    const abandoned = third.load(address, last.signal);
    last.abort();
    expect(await abandoned).toBeUndefined();
    expect((await third.load(address, signal))?.buildings).toHaveLength(
      ground?.buildings.length as number,
    );
  });

  it('keeps fewer detail tiles when they are crowded', async () => {
    // Four detail tiles of 40 footprints each under one level-14 tile.
    const crowd = (address: TerrainPyramidTileAddress): TerrainSemanticTile =>
      tileWith(
        Array.from({ length: 40 }, (_, index) => ({
          id: `${address.x}-${address.z}-${index}`,
          polygons: [{ outer: rect(0.02 * index, 0.4, 0.02 * index + 0.01, 0.45) }],
        })),
      );
    const signal = new AbortController().signal;
    const loadsWith = async (cacheBuildings?: number): Promise<number> => {
      let loads = 0;
      const source = createBuildingDetailTerrainSemanticSource(
        { load: async () => coarse() },
        {
          load: async (address) => {
            loads++;
            return crowd(address);
          },
        },
        { level: 15, ...(cacheBuildings !== undefined ? { cacheBuildings } : {}) },
      );
      const first = await source.load({ level: 14, x: 10, z: 20 }, signal);
      expect(first?.buildings).toHaveLength(160);
      const again = await source.load({ level: 14, x: 10, z: 20 }, signal);
      expect(again?.buildings).toHaveLength(160);
      return loads;
    };
    // By default all four are kept, and the second visit reads none again.
    expect(await loadsWith()).toBe(4);
    // Room for 100 footprints keeps the two newest: the other two are read again.
    expect(await loadsWith(100)).toBe(6);
    // With room for less than one tile only the newest request is kept: nothing is reused.
    expect(await loadsWith(10)).toBe(8);
  });

  it('composes a tile around a detail tile that fails to load, reports it, and reads it again later', async () => {
    let down = true;
    const loads: string[] = [];
    const missed: string[] = [];
    const source = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      {
        load: async (address) => {
          const at = `${address.level}/${address.x}/${address.z}`;
          loads.push(at);
          if (down && at === '15/21/41') throw new TypeError('Failed to fetch');
          return house(address);
        },
      },
      {
        level: 15,
        onMissing: (address, error) =>
          missed.push(`${address.level}/${address.x}/${address.z} ${(error as Error).message}`),
      },
    );
    const signal = new AbortController().signal;
    // Three houses from the detail tiles that loaded; the coarse tile's own building stands in
    // for the one that failed, as where the sidecar has no tile. Before, the whole tile failed.
    const level14 = await source.load({ level: 14, x: 10, z: 20 }, signal);
    expect(level14?.buildings.map((b) => b.id).sort()).toEqual([
      'house-20-40',
      'house-20-41',
      'house-21-40',
      'merged',
    ]);
    expect(missed).toEqual(['15/21/41 Failed to fetch']);
    // A tile at or under the detail level keeps its own buildings.
    const level15 = await source.load({ level: 15, x: 21, z: 41 }, signal);
    expect(level15?.buildings.map((b) => b.id)).toEqual(['merged']);
    expect(missed).toHaveLength(2);
    // The failure is not kept: built again, the tile reads the detail tile afresh.
    down = false;
    const again = await source.load({ level: 14, x: 10, z: 20 }, signal);
    expect(again?.buildings).toHaveLength(4);
    expect(again?.buildings.map((b) => b.id)).not.toContain('merged');
    expect(loads.filter((at) => at === '15/21/41')).toHaveLength(3);
    expect(missed).toHaveLength(2);
  });

  it('serves tiles finer than the detail level from the covering detail tile', async () => {
    const source = createBuildingDetailTerrainSemanticSource(
      { load: async () => coarse() },
      { load: async (address) => house(address) },
      { level: 15 },
    );
    const tile = await source.load({ level: 16, x: 41, z: 81 }, new AbortController().signal);
    // The house's center (0.5, 0.5) of 15/20/40 lies in the 16/41/81 quadrant (u, v ≥ 0.5).
    expect(tile?.buildings.map((b) => b.id)).toEqual(['house-20-40']);
    expect(tile?.buildingsGeneralized).toBe(false);
  });

  it('hashes detailed tiles from their parts when every part has a hash', async () => {
    const hashed = (tile: TerrainSemanticTile, hash: string): TerrainSemanticTile => {
      setTerrainSemanticTileContentHash(tile, hash);
      return tile;
    };
    const source = (detailHash: (address: TerrainPyramidTileAddress) => string | undefined) =>
      createBuildingDetailTerrainSemanticSource(
        { load: async (address) => hashed(coarse(), `coarse-${address.level}`) },
        {
          load: async (address) => {
            const tile = house(address);
            const hash = detailHash(address);
            return hash === undefined ? tile : hashed(tile, hash);
          },
        },
        { level: 15 },
      );
    const signal = new AbortController().signal;
    const byAddress = (address: TerrainPyramidTileAddress) => `house-${address.x}-${address.z}`;
    const composed = await source(byAddress).load({ level: 14, x: 10, z: 20 }, signal);
    const again = await source(byAddress).load({ level: 14, x: 10, z: 20 }, signal);
    const finer = await source(byAddress).load({ level: 16, x: 41, z: 81 }, signal);
    const elsewhere = await source(byAddress).load({ level: 16, x: 40, z: 81 }, signal);
    const changed = await source((a) => `${byAddress(a)}-v2`).load(
      { level: 14, x: 10, z: 20 },
      signal,
    );
    const hashOf = (tile: TerrainSemanticTile | undefined) =>
      tile === undefined ? undefined : terrainSemanticTileContentHash(tile);
    expect(hashOf(composed)).toBeDefined();
    expect(hashOf(composed)).toBe(hashOf(again));
    expect(hashOf(finer)).toBeDefined();
    expect(
      new Set([hashOf(composed), hashOf(finer), hashOf(elsewhere), hashOf(changed)]).size,
    ).toBe(4);
    // A part without a hash leaves the tile for its consumer to hash.
    const unhashed = await source(() => undefined).load({ level: 14, x: 10, z: 20 }, signal);
    expect(hashOf(unhashed)).toBeUndefined();
  });
});

describe('building detail in a terrain package', () => {
  function descriptor(): TerrainPackageDescriptor {
    return {
      format: 'molen/terrain-package@1',
      name: 'detail-test',
      version: '1',
      coordinateSpace: { kind: 'local', units: 'meters', bounds: [0, 0, 1024, 1024] },
      tileMatrix: {
        scheme: 'xyz',
        minLevel: 0,
        maxLevel: 10,
        rootTiles: [1, 1],
        tileResolution: 33,
      },
      elevation: {
        source: { kind: 'pmtiles', path: 'elevation.pmtiles' },
        encoding: 'png16',
        height: { min: 0, max: 100 },
      },
      features: {
        source: { kind: 'pmtiles', url: 'https://tiles.example/features.pmtiles' },
        encoding: 'mvt',
        layers: ['transportation', 'building'],
        profile: 'protomaps-basemap@1',
        buildingDetail: {
          source: { kind: 'pmtiles', url: 'https://tiles.example/detail.pmtiles' },
          level: 11,
        },
      },
      attribution: [{ text: 'Test', license: 'CC0-1.0' }],
      provenance: { compiler: 'test', compilerVersion: '1', sources: [{ id: 't', release: '1' }] },
      files: [
        {
          path: 'elevation.pmtiles',
          sha256: '0000000000000000000000000000000000000000000000000000000000000000',
          bytes: 1,
        },
      ],
    };
  }

  const archive = (minZoom: number, maxZoom: number, tag: string): TerrainTileArchive => ({
    async getHeader() {
      return { minZoom, maxZoom, tileType: 1 };
    },
    async getZxy(level) {
      return level >= minZoom && level <= maxZoom
        ? { data: new TextEncoder().encode(tag).buffer as ArrayBuffer }
        : undefined;
    },
  });

  it('feeds the human-feature layer detail buildings and decodes only buildings for them', async () => {
    const contexts: string[] = [];
    let rendered: TerrainSemanticTile | undefined;
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: archive(11, 11, 'detail'),
      decoder: {
        decode(data, context) {
          const tag = new TextDecoder().decode(data);
          contexts.push(`${tag}@${context.address.level}:${context.layers.join(',')}`);
          return tag === 'detail'
            ? tileWith([
                {
                  id: `h${context.address.x}-${context.address.z}`,
                  polygons: [{ outer: rect(0.4, 0.4, 0.6, 0.6) }],
                },
              ])
            : tileWith([{ id: 'merged', polygons: [{ outer: rect(0, 0, 1, 1) }] }], true);
        },
      },
      featuresLayer: {
        renderer: {
          createTile(tile) {
            rendered = tile;
            return undefined;
          },
        },
      },
    });
    expect(opened.semantics.buildingDetail?.level).toBe(11);
    await opened.layers
      .find((layer) => layer.category === 'human-feature')
      ?.createTile({
        address: { level: 10, x: 3, z: 3 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(rendered?.buildings.map((b) => b.id).sort()).toEqual(['h6-6', 'h6-7', 'h7-6', 'h7-7']);
    expect(rendered?.buildingSourceLevel).toBe(11);
    expect(contexts.filter((c) => c.startsWith('detail'))).toEqual(
      Array(4).fill('detail@11:building'),
    );
  });

  it('builds a tile without the detail a failed read did not bring, and says which', async () => {
    let rendered: TerrainSemanticTile | undefined;
    const missed: string[] = [];
    const failing: TerrainTileArchive = {
      getHeader: async () => ({ minZoom: 11, maxZoom: 11, tileType: 1 }),
      getZxy: async () => {
        throw new TypeError('Failed to fetch');
      },
    };
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: failing,
      decoder: {
        decode: () => tileWith([{ id: 'merged', polygons: [{ outer: rect(0, 0, 1, 1) }] }], true),
      },
      featuresLayer: {
        renderer: {
          createTile(tile) {
            rendered = tile;
            return undefined;
          },
        },
      },
      onDetailMissing: (address) => missed.push(`${address.level}/${address.x}/${address.z}`),
      detailRefresh: { delayMs: 1, maxDelayMs: 1 },
    });
    // Tiles up to two levels coarser than the detail level read it.
    expect(opened.detailMinLevel).toBe(9);
    // Every layer hands the stream it joins to the rebuilds, as a stream's constructor does.
    const requests: TerrainPyramidLayerRefresh[] = [];
    const host = {
      descriptor: terrainPyramidDescriptorFromPackage(descriptor()),
      refreshLayers: async (request: TerrainPyramidLayerRefresh) => {
        requests.push(request);
      },
    };
    const detach = opened.layers.map((layer) => layer.attach?.(host));
    expect(detach.every((leave) => typeof leave === 'function')).toBe(true);
    // The tile is built, with its own buildings; before, the failed reads failed it whole.
    await opened.layers
      .find((layer) => layer.category === 'human-feature')
      ?.createTile({
        address: { level: 10, x: 3, z: 3 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(rendered?.buildings.map((b) => b.id)).toEqual(['merged']);
    expect(missed.sort()).toEqual(['11/6/6', '11/6/7', '11/7/6', '11/7/7']);
    // One rebuild for the four, of their level-9 tile, from that level on: no host wiring.
    expect(opened.detailRefresh?.pending()).toBe(1);
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    expect(requests[0]?.minLevel).toBe(9);
    for (const leave of detach) leave?.();
    expect(opened.detailRefresh?.pending()).toBe(0);
  });

  it('opens a roads-only street source on the detail level, when the features carry roads', async () => {
    const contexts: string[] = [];
    const decoder = {
      decode(data: Uint8Array, context: { address: { level: number }; layers: readonly string[] }) {
        contexts.push(
          `${new TextDecoder().decode(data)}@${context.address.level}:${context.layers}`,
        );
        return tileWith([]);
      },
    };
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: archive(11, 11, 'detail'),
      decoder,
    });
    const streets = opened.semantics.buildingDetail?.streets;
    expect(streets).toBeDefined();
    const signal = new AbortController().signal;
    expect(await streets?.load({ level: 11, x: 5, z: 6 }, signal)).toBeDefined();
    // Only its one level: coarser tiles are the feature tiles' business.
    expect(await streets?.load({ level: 10, x: 2, z: 3 }, signal)).toBeUndefined();
    expect(contexts).toEqual(['detail@11:transportation']);
    // A package whose features have no roads has no street source.
    const buildingsOnly = descriptor();
    if (!buildingsOnly.features) throw new Error('fixture needs features');
    buildingsOnly.features.layers = ['building'];
    const without = await createTerrainPackageSemanticLayers(buildingsOnly, {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: archive(11, 11, 'detail'),
      decoder,
    });
    expect(without.semantics.buildingDetail?.level).toBe(11);
    expect(without.semantics.buildingDetail?.streets).toBeUndefined();
  });

  it('opens a labels-only source on the feature tiles, at any of their levels, when they carry POIs', async () => {
    const contexts: string[] = [];
    const decoder = {
      decode(data: Uint8Array, context: { address: { level: number }; layers: readonly string[] }) {
        contexts.push(
          `${new TextDecoder().decode(data)}@${context.address.level}:${context.layers}`,
        );
        return tileWith([]);
      },
    };
    const open = async (layers: NonNullable<TerrainPackageDescriptor['features']>['layers']) => {
      const pkg = descriptor();
      if (!pkg.features) throw new Error('fixture needs features');
      pkg.features.layers = layers;
      return createTerrainPackageSemanticLayers(pkg, {
        featuresArchive: archive(0, 9, 'coarse'),
        buildingDetailArchive: archive(11, 11, 'detail'),
        decoder,
      });
    };
    const labels = (await open(['water', 'building', 'poi'])).semantics.features?.labels;
    const signal = new AbortController().signal;
    expect(await labels?.load({ level: 9, x: 5, z: 6 }, signal)).toBeDefined();
    expect(await labels?.load({ level: 4, x: 1, z: 1 }, signal)).toBeDefined();
    // Past the archive's last level there is nothing to read.
    expect(await labels?.load({ level: 10, x: 5, z: 6 }, signal)).toBeUndefined();
    expect(contexts).toEqual(['coarse@9:poi', 'coarse@4:poi']);
    expect((await open(['building'])).semantics.features?.labels).toBeUndefined();
  });

  it('draws the detail level’s roads where the pyramid reaches it, and the coarse roads above', async () => {
    const render = async (maxLevel: number, level: number, editRoads = false) => {
      const pkg = descriptor();
      pkg.tileMatrix.maxLevel = maxLevel;
      let rendered: TerrainSemanticTile | undefined;
      const opened = await createTerrainPackageSemanticLayers(pkg, {
        featuresArchive: archive(0, 9, 'coarse'),
        buildingDetailArchive: archive(11, 11, 'detail'),
        transformFeatures(tile, address, sourceMaxLevel) {
          if (!editRoads || address.level !== sourceMaxLevel) return tile;
          return {
            ...tile,
            transportation: tile.transportation.map((road) => ({
              ...road,
              name: `${road.name} at ${address.level}/${address.x}/${address.z}`,
            })),
          };
        },
        decoder: {
          decode(data, context) {
            const tile = tileWith([]);
            const detail = new TextDecoder().decode(data) === 'detail';
            if (context.layers.includes('transportation'))
              tile.transportation = [
                {
                  class: detail ? 'minor_road' : 'major_road',
                  name: detail ? 'Side Street' : 'Main Road',
                  lines: [
                    [
                      [0.5, 0],
                      [0.5, 1],
                    ],
                  ],
                },
              ];
            return tile;
          },
        },
        featuresLayer: {
          renderer: {
            createTile(tile) {
              rendered = tile;
              return undefined;
            },
          },
        },
      });
      await opened.layers
        .find((layer) => layer.category === 'human-feature')
        ?.createTile({
          address: { level, x: 6, z: 6 },
          origin: [0, 0],
          tileSize: 256,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
      return rendered?.transportation.map((road) => road.name);
    };
    // The pyramid reaches the detail level (11): its tiles there draw the detail roads.
    expect(await render(11, 11)).toEqual(['Side Street']);
    // A coarser tile keeps its own.
    expect(await render(11, 10)).toEqual(['Main Road']);
    // A pyramid that stops short of the detail level never asks for detail roads.
    expect(await render(10, 10)).toEqual(['Main Road']);
    // Host edits see each source's native tile before its roads are cut to the render tile.
    expect(await render(12, 10, true)).toEqual(['Main Road at 9/3/3']);
    expect(await render(12, 11, true)).toEqual(['Side Street at 11/6/6']);
    expect(await render(12, 12, true)).toEqual(['Side Street at 11/3/3']);
  });

  it.each([
    'shared',
    'separate',
  ] as const)('shares detailed homes and tree exclusions with classification (%s landcover)', async (sourceKind) => {
    const pkg = descriptor();
    const coarse = archive(0, 10, 'coarse');
    if (!pkg.features) throw new Error('fixture needs features');
    pkg.landcover = {
      source:
        sourceKind === 'shared' ? pkg.features.source : { kind: 'pmtiles', path: 'land.pmtiles' },
      encoding: 'mvt',
      layer: 'landcover',
    };
    pkg.features.layers = ['water', 'transportation', 'building', 'poi'];
    const reads: string[] = [];
    const detail = archive(11, 11, 'detail');
    const detailRead = detail.getZxy.bind(detail);
    detail.getZxy = async (level, x, y, signal) => {
      reads.push(`${level}/${x}/${y}`);
      return detailRead(level, x, y, signal);
    };
    const observed = new Map<string, TerrainSemanticTile>();
    const renderer = (name: string) => ({
      createTile(tile: TerrainSemanticTile) {
        observed.set(name, tile);
        return undefined;
      },
    });
    const opened = await createTerrainPackageSemanticLayers(pkg, {
      landcoverArchive: sourceKind === 'shared' ? coarse : archive(0, 10, 'land'),
      featuresArchive: coarse,
      buildingDetailArchive: detail,
      decoder: {
        decode(data, context) {
          const tag = new TextDecoder().decode(data);
          if (tag === 'detail') {
            const id = `${context.address.x}-${context.address.z}`;
            const tile = tileWith([
              { id, class: 'house', polygons: [{ outer: rect(0.4, 0.4, 0.6, 0.6) }] },
            ]);
            tile.pois = [{ id, class: 'tree', point: [0.7, 0.7] }];
            return tile;
          }
          const tile = tileWith([{ id: 'merged', polygons: [{ outer: rect(0, 0, 1, 1) }] }], true);
          tile.landcover = [{ class: 'residential', polygons: [{ outer: rect(0, 0, 1, 1) }] }];
          tile.transportation = [
            {
              class: 'minor_road',
              lines: [
                [
                  [0, 0.1],
                  [1, 0.1],
                ],
              ],
            },
          ];
          tile.water = [{ class: 'water', polygons: [{ outer: rect(0, 0, 0.1, 0.1) }] }];
          // Even an already-decoded empty POI list must not skip the detailed homes.
          tile.pois = [];
          return tile;
        },
      },
      landcoverLayer: { renderer: renderer('trees') },
      featuresLayer: { renderer: renderer('houses') },
      waterLayer: { renderer: renderer('water') },
    });
    const context = {
      address: { level: 10, x: 3, z: 3 },
      origin: [0, 0],
      tileSize: 256,
      signal: new AbortController().signal,
    } as TerrainPyramidTileLayerContext;
    await opened.layers.find((layer) => layer.category === 'hydrology')?.createTile(context);
    expect(reads).toEqual([]);
    await Promise.all(
      opened.layers
        .filter((layer) => layer.category !== 'hydrology')
        .map((layer) => layer.createTile(context)),
    );
    const trees = observed.get('trees');
    expect(trees?.buildings.map((b) => b.id).sort()).toEqual(['6-6', '6-7', '7-6', '7-7']);
    expect(trees?.buildingsGeneralized).toBe(false);
    expect(trees?.buildingSourceLevel).toBe(11);
    expect(trees?.pois).toHaveLength(4);
    expect(trees?.landcover[0]?.class).toBe('residential');
    expect(trees?.transportation).toEqual(observed.get('water')?.transportation);
    expect(trees?.water).toEqual(observed.get('water')?.water);
    expect(trees?.buildings).toEqual(observed.get('houses')?.buildings);
    expect(reads).toHaveLength(4);
    expect(new Set(reads).size).toBe(4);
  });

  it.each([
    'disabled',
    'missing',
    'depth-limited',
  ] as const)('keeps classification footprints generalized when detail is %s', async (reason) => {
    const pkg = descriptor();
    if (!pkg.features) throw new Error('fixture needs features');
    pkg.landcover = { source: pkg.features.source, encoding: 'mvt', layer: 'landcover' };
    const coarse = archive(0, 10, 'coarse');
    let detailReads = 0;
    let rendered: TerrainSemanticTile | undefined;
    const opened = await createTerrainPackageSemanticLayers(pkg, {
      landcoverArchive: coarse,
      featuresArchive: coarse,
      buildingDetailArchive: {
        ...archive(11, 11, 'detail'),
        async getZxy() {
          detailReads++;
          return undefined;
        },
      },
      ...(reason === 'disabled' ? { buildingDetail: false as const } : {}),
      decoder: {
        decode: () => tileWith([{ id: 'merged', polygons: [{ outer: rect(0, 0, 1, 1) }] }], true),
      },
      landcoverLayer: {
        renderer: {
          createTile(tile) {
            rendered = tile;
            return undefined;
          },
        },
      },
    });
    await opened.layers
      .find((layer) => layer.category === 'classification')
      ?.createTile({
        address: { level: reason === 'depth-limited' ? 8 : 10, x: 3, z: 3 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(rendered?.buildings.map((b) => b.id)).toEqual(['merged']);
    expect(rendered?.buildingsGeneralized).toBe(true);
    expect(detailReads).toBe(reason === 'missing' ? 4 : 0);
  });

  it('carries on with the feature tiles when the detail archive is unusable', async () => {
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: archive(12, 14, 'detail'),
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
    });
    expect(opened.semantics.buildingDetail).toBeUndefined();
    expect(opened.semantics.buildingDetailError?.message).toMatch(/do not include level 11/);
    expect(opened.layers.some((layer) => layer.category === 'human-feature')).toBe(true);
    const unreachable = await createTerrainPackageSemanticLayers(descriptor(), {
      featuresArchive: archive(0, 9, 'coarse'),
      buildingDetailArchive: {
        getHeader: () => Promise.reject(new Error('404 archive-set.json')),
        getZxy: async () => undefined,
      },
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
    });
    expect(unreachable.semantics.buildingDetailError?.message).toBe('404 archive-set.json');
  });
});

import { createTerrainSemanticReader } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  packTerrainSemanticTile,
  type TerrainSemanticTile,
  terrainSemanticTileFromPacket,
} from '@bendyline/molen-terrain/kernel';
import {
  type HeightSampler,
  hashWorldgenOutput,
  type Vec3,
} from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { createInThreadWorldgenGenerator } from '../src/client/generators';
import {
  createWorldgenWorkerBridge,
  createWorldgenWorkerPool,
  POOL_FOOTPRINTS_IN_FLIGHT,
  type WorkerLike,
} from '../src/client/worker-bridge';
import { ECOLOGY_ATLAS_EXAMPLE } from '../src/kernel/ecology-atlas-schema';
import { createRegionResolver } from '../src/kernel/region';
import {
  createRegionalEnvironment,
  type RegionalEnvironmentDocs,
} from '../src/kernel/regional-environment';
import type { TileGeometry } from '../src/kernel/semantic-adapter';
import {
  createWorldgenWorkerHandler,
  type WorldgenWorkerRequest,
  type WorldgenWorkerResult,
} from '../src/kernel/worker-protocol';
import { installWorldgenWorker } from '../src/worker';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const atlas = await loadDefaultAtlas();

function tile(): TerrainSemanticTile {
  const t = createEmptyTerrainSemanticTile();
  t.landcover.push({
    id: 'forest',
    class: 'forest',
    density: 1,
    polygons: [
      {
        outer: [
          [0.1, 0.1],
          [0.5, 0.1],
          [0.5, 0.5],
          [0.1, 0.5],
        ],
      },
    ],
  });
  for (let index = 0; index < 6; index++) {
    const u = 0.55 + index * 0.06;
    t.buildings.push({
      id: `b${index}`,
      class: 'house',
      polygons: [
        {
          outer: [
            [u, 0.6],
            [u + 0.04, 0.6],
            [u + 0.04, 0.65],
            [u, 0.65],
          ],
        },
      ],
    });
  }
  t.transportation.push({
    id: 'road',
    class: 'residential',
    lines: [
      [
        [0, 0.58],
        [1, 0.58],
      ],
    ],
  });
  return t;
}

const geom: TileGeometry = {
  level: 14,
  x: 5,
  z: 7,
  originX: 1000,
  originZ: 2000,
  size: 800,
  metersPerUnit: 1,
  levelBelowMax: 0,
};

const ground: HeightSampler = {
  sampleHeight: (x, z) => 40 + (x - 1000) * 0.02 + Math.sin(z * 0.01) * 3,
  slopeAt: () => 0.02,
  normalAt: (): Vec3 => [-0.02, 1, 0],
};

/** In-memory worker: the handler on one side, a `WorkerLike` on the other. */
function fakeWorker(): WorkerLike & { results: WorldgenWorkerResult[] } {
  const listeners = new Set<(event: { data: unknown }) => void>();
  const results: WorldgenWorkerResult[] = [];
  let inbound: ((event: { data: unknown }) => void) | undefined;
  const handler = installWorldgenWorker({
    postMessage: (message) => {
      results.push(message as WorldgenWorkerResult);
      for (const listener of listeners) listener({ data: message });
    },
    addEventListener: (_type, listener) => {
      inbound = listener;
    },
  });
  void handler;
  return {
    results,
    postMessage: (message) => inbound?.({ data: message }),
    addEventListener: (_type, listener) => {
      listeners.add(listener);
    },
    removeEventListener: (_type, listener) => {
      listeners.delete(listener);
    },
  };
}

describe('worldgen worker protocol', () => {
  it('recreates seeded infill after eviction and matches the in-thread path', async () => {
    const source = createEmptyTerrainSemanticTile();
    for (const n of [0.15, 0.35, 0.55, 0.75, 0.95])
      source.transportation.push({
        class: 'minor_road',
        lines: [
          [
            [0, n],
            [1, n],
          ],
          [
            [n, 0],
            [n, 1],
          ],
        ],
      });
    const request = {
      tile: source,
      geom: { ...geom, size: 480 },
      ground,
      resolution: 33,
      buildingInfill: { seed: 42 },
      features: { buildings: true, scatter: true },
    };
    const direct = await createInThreadWorldgenGenerator(pack, { atlas }).generate(
      request,
      new AbortController().signal,
    );
    expect(direct?.records.length).toBeGreaterThan(20);
    const bridge = createWorldgenWorkerBridge(fakeWorker(), { pack, atlas, metersPerUnit: 1 });
    for (let visit = 0; visit < 2; visit++) {
      const replay = await bridge.generate(
        { ...request, tile: structuredClone(source) },
        new AbortController().signal,
      );
      // Streaming leaves the output hash empty; compare the bytes themselves.
      expect(replay && hashWorldgenOutput(replay.buildings, replay.placements)).toBe(
        direct && hashWorldgenOutput(direct.buildings, direct.placements),
      );
      expect(replay?.records).toEqual(direct?.records);
    }
    bridge.dispose();
  });
  it.each([
    undefined,
    1,
  ])('uses identical regional documents and isolated seeds on both generation paths (month=%s)', async (vegetationMonth) => {
    const source = Object.values(pack.scatters)[0];
    if (source === undefined) throw new Error('Missing scatter fixture');
    const environment: RegionalEnvironmentDocs = {
      atlas: ECOLOGY_ATLAS_EXAMPLE,
      ...(vegetationMonth === undefined ? {} : { vegetationMonth }),
      catalogs: [
        {
          format: 'molen/regional-catalog@1',
          id: 'test.regional',
          version: 1,
          title: 'Regional worker fixture',
          requires: [],
          overrides: [],
          profiles: [
            {
              id: 'test.everywhere',
              title: 'Everywhere',
              priority: 1,
              match: {},
              scatter: source.id,
            },
          ],
          plants: [
            {
              id: 'test.plant',
              version: 1,
              title: 'Deciduous worker fixture',
              family: 'broadleaf',
              form: 'round',
              height: 10,
              width: 7,
              crownBase: 0.4,
              stemRadius: 0.3,
              lean: 0.02,
              foliage: '#668844',
              bark: '#776655',
              phenology: { spring: '#889955', autumn: '#aa9955' },
            },
          ],
          scatters: [
            {
              ...source,
              rules: source.rules.flatMap((rule) => [
                {
                  ...rule,
                  populations: rule.populations.map((p) => ({ ...p, model: 'test.plant' })),
                },
                {
                  ...rule,
                  id: `${rule.id}_brush`,
                  layer: 'understory' as const,
                  clustering: {
                    scale: 48,
                    threshold: 0.2,
                    contrast: 2,
                    seedOffset: 7,
                    sharedSeed: 71,
                    detailScale: 5,
                  },
                  populations: rule.populations.map((p) => ({ ...p, model: 'builtin:shrub' })),
                },
              ]),
            },
          ],
        },
      ],
    };
    const request = {
      tile: tile(),
      geom: { ...geom, originZ: -6_000_000 },
      ground,
      resolution: 65,
      budgets: { maxUnderstoryInstances: 100, maxUnderstoryModels: 1 },
      features: { buildings: true, scatter: true },
    };
    const regions = createRegionResolver(atlas, { metersPerUnit: 1 });
    const direct = await createInThreadWorldgenGenerator(pack, {
      atlas,
      regions,
      environment: createRegionalEnvironment(environment, 1, regions),
    }).generate(request, new AbortController().signal);
    const bridge = createWorldgenWorkerBridge(fakeWorker(), {
      pack,
      atlas,
      metersPerUnit: 1,
      environment,
    });
    const worker = await bridge.generate(request, new AbortController().signal);
    expect(direct?.placements.length).toBeGreaterThan(0);
    expect(direct?.placements.some((set) => set.modelRef === 'builtin:shrub')).toBe(true);
    expect(
      direct?.placements.some(
        (set) => set.modelRef === (vegetationMonth === 1 ? 'test.plant.winter' : 'test.plant'),
      ),
    ).toBe(true);
    expect(worker?.hash).toEqual(direct?.hash);
    expect(worker?.stats).toEqual(direct?.stats);
    bridge.dispose();
  });
  it.each([
    false,
    true,
  ])('produces byte-identical worker output with interiors=%s', async (interiors) => {
    const request = {
      tile: tile(),
      geom,
      ground,
      resolution: 65,
      features: { buildings: true, scatter: true, interiors },
    };
    const inThread = createInThreadWorldgenGenerator(pack, { atlas });
    const direct = await inThread.generate(request, new AbortController().signal);
    expect(direct?.stats.buildingsRendered).toBe(6);
    expect(direct?.placements.length).toBeGreaterThan(0);

    const bridge = createWorldgenWorkerBridge(fakeWorker(), { pack, atlas, metersPerUnit: 1 });
    const viaWorker = await bridge.generate(request, new AbortController().signal);
    expect(viaWorker?.hash).toBe(direct?.hash);
    expect(viaWorker?.stats).toEqual(direct?.stats);
    expect(viaWorker?.records).toEqual(direct?.records);
    expect(direct?.records.every((r) => Boolean(r.interior) === interiors)).toBe(true);
    expect(viaWorker?.buildings?.positions.length).toBe(direct?.buildings?.positions.length);
    bridge.dispose();
  });

  it('spreads tiles across a pool of workers with identical output', async () => {
    const request = {
      tile: tile(),
      geom,
      ground,
      resolution: 65,
      features: { buildings: true, scatter: true },
    };
    const direct = await createInThreadWorldgenGenerator(pack, { atlas }).generate(
      request,
      new AbortController().signal,
    );
    const workers = [fakeWorker(), fakeWorker(), fakeWorker()];
    const pool = createWorldgenWorkerPool(workers, { pack, atlas, metersPerUnit: 1 });
    const outputs = await Promise.all(
      [0, 1, 2].map(() => pool.generate(request, new AbortController().signal)),
    );
    for (const output of outputs) expect(output?.hash).toBe(direct?.hash);
    // Three tiles in flight at once went to three different workers.
    for (const worker of workers)
      expect(worker.results.filter((r) => r.kind === 'result')).toHaveLength(1);
    pool.dispose();
    expect(() => createWorldgenWorkerPool([], { pack, atlas, metersPerUnit: 1 })).toThrow();
  });

  it('posts the waiting tile the view needs soonest when a worker frees', async () => {
    // A worker that only records tiles: each settles when the test answers it.
    const posted: Array<{ id: number; geom: { x: number } }> = [];
    let answer: ((event: { data: unknown }) => void) | undefined;
    const worker: WorkerLike = {
      postMessage: (message) => {
        const generate = message as { kind: string; id: number; geom: { x: number } };
        if (generate.kind === 'generate') posted.push(generate);
      },
      addEventListener: (_type, listener) => {
        answer = listener;
      },
    };
    const finish = async (index: number): Promise<void> => {
      answer?.({ data: { kind: 'result', id: posted[index]?.id, cancelled: true } });
      await new Promise((resolve) => setTimeout(resolve, 0));
    };
    const pool = createWorldgenWorkerPool([worker], { pack, atlas, metersPerUnit: 1 });
    const urgency = [5, 1, 30, 20, 10];
    const abandoned = new AbortController();
    const tiles = urgency.map((_, x) =>
      pool.generate(
        {
          tile: tile(),
          geom: { ...geom, x },
          ground,
          resolution: 9,
          priority: () => urgency[x] as number,
        },
        x === 4 ? abandoned.signal : new AbortController().signal,
      ),
    );
    // Two posted at once, in request order; the rest wait on the main thread.
    expect(posted.map((message) => message.geom.x)).toEqual([0, 1]);
    // A waiting tile left behind settles at once and is never posted.
    abandoned.abort();
    expect(await tiles[4]).toBeUndefined();
    // Ranked when the worker frees: the view turned, and tile 2 is now the nearest.
    urgency[2] = 2;
    await finish(0);
    expect(posted.map((message) => message.geom.x)).toEqual([0, 1, 2]);
    await finish(1);
    await finish(2);
    await finish(3);
    expect(posted.map((message) => message.geom.x)).toEqual([0, 1, 2, 3]);
    expect(await Promise.all(tiles)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    pool.dispose();
  });

  it('bounds the footprints a pool has in flight, and runs a tile past the bound alone', async () => {
    // Three recording workers: a tile settles when the test answers it.
    const posted: Array<{ id: number; geom: { x: number }; worker: number }> = [];
    const answers: Array<((event: { data: unknown }) => void) | undefined> = [];
    const workers: WorkerLike[] = [0, 1, 2].map((index) => ({
      postMessage: (message) => {
        const generate = message as { kind: string; id: number; geom: { x: number } };
        if (generate.kind === 'generate') posted.push({ ...generate, worker: index });
      },
      addEventListener: (_type, listener) => {
        answers[index] = listener;
      },
    }));
    const finish = async (x: number): Promise<void> => {
      const message = posted.find((entry) => entry.geom.x === x);
      if (message === undefined) throw new Error(`tile ${x} was never posted`);
      answers[message.worker]?.({ data: { kind: 'result', id: message.id, cancelled: true } });
      await new Promise((resolve) => setTimeout(resolve, 0));
    };
    const crowded = (footprints: number): TerrainSemanticTile => {
      const base = tile();
      const one = base.buildings[0] as TerrainSemanticTile['buildings'][number];
      return { ...base, buildings: Array.from({ length: footprints }, () => one) };
    };
    const pool = createWorldgenWorkerPool(workers, { pack, atlas, metersPerUnit: 1 });
    const sizes = [
      POOL_FOOTPRINTS_IN_FLIGHT / 2,
      POOL_FOOTPRINTS_IN_FLIGHT / 2,
      10,
      POOL_FOOTPRINTS_IN_FLIGHT * 2,
      10,
    ];
    const tiles = sizes.map((footprints, x) =>
      pool.generate(
        {
          tile: crowded(footprints),
          geom: { ...geom, x },
          ground,
          resolution: 9,
          priority: () => x,
        },
        new AbortController().signal,
      ),
    );
    const at = (): number[] => posted.map((message) => message.geom.x);
    // Two halves fill the bound: the third tile is ten footprints, and still waits its turn.
    expect(at()).toEqual([0, 1]);
    await finish(0);
    expect(at()).toEqual([0, 1, 2]);
    // The oversized tile is next in urgency: nothing passes it, and it starts only alone.
    await finish(1);
    expect(at()).toEqual([0, 1, 2]);
    await finish(2);
    expect(at()).toEqual([0, 1, 2, 3]);
    await finish(3);
    expect(at()).toEqual([0, 1, 2, 3, 4]);
    await finish(4);
    expect(await Promise.all(tiles)).toHaveLength(5);
    pool.dispose();
  });

  it('generates from the shared, frozen tile of a page without writing to its features', async () => {
    // As earth's shared worker reads one tile for every role (createTerrainSemanticReader); frozen,
    // a write into a shared feature throws, and the tile's generation reports an error.
    const run = async (read: typeof terrainSemanticTileFromPacket) => {
      const results: WorldgenWorkerResult[] = [];
      const handler = createWorldgenWorkerHandler(
        { postMessage: (message) => results.push(message as WorldgenWorkerResult) },
        read,
      );
      await handler.handle({ kind: 'configure', pack, atlas, metersPerUnit: 1 });
      for (let id = 1; id <= 2; id++)
        await handler.handle({
          kind: 'generate',
          id,
          packet: packTerrainSemanticTile(tile()),
          geom,
          ground: {
            cols: 9,
            rows: 9,
            originX: geom.originX,
            originZ: geom.originZ,
            sizeX: geom.size,
            sizeZ: geom.size,
            heights: new Float32Array(81).fill(40),
          },
          buildingInfill: { seed: 7 },
          features: { buildings: true, scatter: true, interiors: true, streetTrees: true },
        } satisfies WorldgenWorkerRequest);
      // Everything but how long it took.
      const untimed = (value: unknown): void => {
        if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value)) return;
        for (const [key, child] of Object.entries(value)) {
          if (key.endsWith('Ms')) delete (value as Record<string, unknown>)[key];
          else untimed(child);
        }
      };
      untimed(results);
      return results;
    };
    const expected = await run(terrainSemanticTileFromPacket);
    expect(expected.length).toBeGreaterThan(1);
    const reader = createTerrainSemanticReader(undefined, { freeze: true });
    const shared = await run(reader.read);
    expect(shared.filter((result) => 'error' in result && result.error !== undefined)).toEqual([]);
    expect(shared).toEqual(expected);
    expect(reader.stats()).toMatchObject({ hits: 1, misses: 1 });
  });

  it('cancels between steps and reports an unconfigured worker', async () => {
    const port: WorldgenWorkerResult[] = [];
    const handler = createWorldgenWorkerHandler({
      postMessage: (message) => {
        port.push(message as WorldgenWorkerResult);
      },
    });
    await handler.handle({
      kind: 'generate',
      id: 1,
      tile: tile(),
      geom,
      ground: {
        cols: 2,
        rows: 2,
        originX: 0,
        originZ: 0,
        sizeX: 1,
        sizeZ: 1,
        heights: new Float32Array(4),
      },
    } satisfies WorldgenWorkerRequest);
    expect(port[0]?.error).toContain('not configured');

    const worker = fakeWorker();
    const bridge = createWorldgenWorkerBridge(worker, { pack, atlas, metersPerUnit: 1 });
    const controller = new AbortController();
    const pending = bridge.generate(
      { tile: tile(), geom, ground, resolution: 65, features: { buildings: true, scatter: true } },
      controller.signal,
    );
    controller.abort();
    expect(await pending).toBeUndefined();
    bridge.dispose();
  });
});

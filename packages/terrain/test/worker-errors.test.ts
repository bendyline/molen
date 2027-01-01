import { describe, expect, it } from 'vitest';
import {
  createTerrainElevationWorkerSource,
  type ElevationWorkerLike,
  installTerrainElevationWorker,
} from '../src/elevation-worker';
import type { TerrainPackageDescriptor } from '../src/package-types';
import { encodePng16 } from '../src/png16';
import type { TerrainPyramidDescriptor } from '../src/pyramid-types';
import { type TerrainWorkerErrorEvent, terrainWorkerLost } from '../src/worker-errors';

type Message = { kind?: string; id?: number };
type Heard = (event: { data?: unknown } & TerrainWorkerErrorEvent) => void;

/** An elevation worker on the page, whose `error` events and replies a test decides. */
function elevation() {
  const heard = { message: new Set<Heard>(), error: new Set<Heard>() };
  let serve: Heard | undefined;
  const held: unknown[] = [];
  const posted: Message[] = [];
  const state = { holding: false };
  installTerrainElevationWorker({
    addEventListener: (_type, listener) => {
      serve = listener;
    },
    postMessage: (message, transfer) => {
      const data = structuredClone(message, { transfer: transfer ?? [] });
      if (state.holding) held.push(data);
      else queueMicrotask(() => reply(data));
    },
  });
  const reply = (data: unknown): void => {
    for (const listener of heard.message) listener({ data });
  };
  const host: ElevationWorkerLike = {
    addEventListener: (type, listener) => heard[type].add(listener),
    removeEventListener: (type, listener) => heard[type].delete(listener),
    postMessage: (message, transfer) => {
      const data = structuredClone(message, { transfer: transfer ?? [] });
      posted.push(data as Message);
      queueMicrotask(() => serve?.({ data }));
    },
  };
  const pyramid: TerrainPyramidDescriptor = {
    name: 'worker-errors',
    origin: [0, 0],
    rootSize: 160,
    minLevel: 0,
    maxLevel: 2,
    tileResolution: 5,
    height: { min: 0, max: 100 },
    layers: [],
    skirts: false,
  };
  const png = encodePng16({ width: 5, height: 5, data: new Float32Array(25).fill(0.5) });
  const source = createTerrainElevationWorkerSource(
    host,
    { tileMatrix: { scheme: 'xyz' } } as TerrainPackageDescriptor,
    pyramid,
    { getZxy: async () => ({ data: png.slice().buffer }) },
  );
  return {
    posted,
    state,
    load: (x: number) =>
      source.loadPrepared?.({ level: 2, x, z: 0 }, new AbortController().signal, 5),
    fail: (event: TerrainWorkerErrorEvent) => {
      for (const listener of heard.error) listener(event);
    },
    release: () => {
      state.holding = false;
      for (const data of held.splice(0)) reply(data);
    },
    dispose: () => source.dispose?.(),
  };
}

describe('terrain worker errors', () => {
  it('takes an error for the end of a worker only when it never answered or its owner says so', () => {
    expect(terrainWorkerLost({ message: 'x' }, true)).toBe(false);
    expect(terrainWorkerLost({ message: 'x' }, false)).toBe(true);
    expect(terrainWorkerLost({ message: 'x', lost: true }, true)).toBe(true);
  });

  it('goes on loading ground after an exception nothing in the elevation worker caught', async () => {
    const worker = elevation();
    expect((await worker.load(0))?.geometry).toBeDefined();
    worker.state.holding = true;
    const inFlight = worker.load(1);
    const asked = worker.posted.at(-1) as Message;
    worker.fail({ message: 'uncaught' });
    // What was in flight fails, to be asked for again, and the worker is told to drop it.
    await expect(inFlight).rejects.toThrow('uncaught');
    expect(worker.posted.at(-1)).toEqual({ kind: 'cancel', id: asked.id });
    // A late answer to it goes nowhere; the ground asked for next loads.
    worker.release();
    for (const x of [1, 2, 3]) expect((await worker.load(x))?.heightfield).toBeDefined();
    worker.dispose();
  });

  it('refuses ground once the elevation worker is lost, or if its script never ran', async () => {
    const lost = elevation();
    expect(await lost.load(0)).toBeDefined();
    lost.fail({ message: 'stopped answering', lost: true });
    await expect(lost.load(1)).rejects.toThrow('stopped answering');
    lost.dispose();
    const broken = elevation();
    broken.fail({ message: 'failed to load' });
    await expect(broken.load(0)).rejects.toThrow('failed to load');
    broken.dispose();
  });
});

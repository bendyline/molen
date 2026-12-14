/**
 * A page's shared worker decodes a tile once for land cover, surfaces and world generation
 * (`createTerrainSemanticReader`), handing each role the same features. With `freeze` on, a role
 * that writes into a shared feature throws where it writes: these run the real land-cover and
 * surface workers through a freezing reader, twice (the second read comes from the cache), and
 * expect what they build to match a plain read's. worldgen-earth's own test covers its role.
 */
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  createTerrainLandcoverWorkerBridge,
  installTerrainLandcoverWorker,
  type TerrainLandcoverWorker,
} from '../src/landcover-worker';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import {
  createTerrainSemanticReader,
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
} from '../src/semantic-packet';
import { createEmptyTerrainSemanticTile, type TerrainSemanticTile } from '../src/semantic-types';
import { disposeTerrainSurfaceObject } from '../src/surface-client';
import {
  createTerrainSurfaceWorkerBridge,
  installTerrainSurfaceWorker,
  type TerrainSurfaceWorker,
} from '../src/surface-worker';

type Read = typeof terrainSemanticTileFromPacket;
type Port = Pick<TerrainSurfaceWorker, 'postMessage' | 'addEventListener'>;

const square = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** A block of a town: streets, a footway and a bridge, land cover with a hole, homes, a shop. */
function town(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push(
    {
      class: 'major_road',
      subclass: 'primary',
      width: 12,
      lanes: 4,
      lines: [
        [
          [-0.1, 0.3],
          [1.1, 0.3],
        ],
      ],
    },
    {
      class: 'minor_road',
      subclass: 'residential',
      width: 8,
      lines: [
        [
          [0.3, -0.1],
          [0.3, 1.1],
        ],
      ],
    },
    {
      class: 'path',
      subclass: 'footway',
      width: 2.4,
      lines: [
        [
          [0.5, 0.8],
          [1, 0.8],
        ],
      ],
    },
    {
      class: 'highway',
      bridge: true,
      deckElevation: 25,
      width: 12,
      lines: [
        [
          [0, 0.9],
          [1, 0.9],
        ],
      ],
    },
  );
  tile.landcover.push(
    { class: 'residential', polygons: [{ outer: square(-0.1, -0.1, 1.1, 1.1) }] },
    { class: 'grass', polygons: [{ outer: square(0.05, 0.5, 0.25, 0.75) }] },
    { class: 'forest', polygons: [{ outer: square(0.6, 0.05, 0.95, 0.25) }] },
    {
      class: 'parking',
      polygons: [{ outer: square(0.45, 0.45, 0.9, 0.7), holes: [square(0.6, 0.6, 0.73, 0.73)] }],
    },
  );
  for (let i = 0; i < 6; i++)
    tile.buildings.push({
      id: i + 1,
      class: 'house',
      height: 7,
      polygons: [{ outer: square(0.05 + i * 0.04, 0.05, 0.08 + i * 0.04, 0.1) }],
    });
  tile.pois = [{ class: 'shop', name: 'Corner shop', point: [0.4, 0.35] }];
  // As a tile arrives from the decoder: with the packet the workers are sent.
  rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
  return tile;
}

function context(): TerrainPyramidTileLayerContext {
  const heightfield = new Heightfield(
    new Float32Array([0, 0.2, 0.1, 0.3, 0.8, 0.4, 0.1, 0.2, 0]),
    3,
    3,
    { origin: [1000, 2000], worldSize: [200, 200], height: { min: 0, max: 20 } },
  );
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [1000, 2000],
    surfaceResolution: 3,
    pyramid: {
      name: 'reader-roles',
      origin: [1000, 2000],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield,
    signal: new AbortController().signal,
    sampleSourceHeight: async () => 41,
    admission: { run: async (task) => task() },
  };
}

/** A worker installed on a port the test runs by hand, read through `read`. */
function thread<W>(install: (scope: Port, read: Read) => void, read: Read) {
  const listeners = new Map<string, (event: { data?: unknown }) => void>();
  let handler: ((event: { data?: unknown }) => void) | undefined;
  const requests: unknown[] = [];
  const replies: unknown[] = [];
  install(
    {
      addEventListener: (_type, listener) => {
        handler = listener as (event: { data?: unknown }) => void;
      },
      postMessage: (message, transfer) => {
        replies.push(structuredClone(message, { transfer: transfer as ArrayBuffer[] }));
      },
    },
    read,
  );
  const port = {
    addEventListener: (type: string, listener: (event: { data?: unknown }) => void) => {
      listeners.set(type, listener);
    },
    removeEventListener: (type: string) => {
      listeners.delete(type);
    },
    postMessage: (message: unknown, transfer?: Transferable[]) => {
      requests.push(structuredClone(message, { transfer: (transfer ?? []) as ArrayBuffer[] }));
    },
    terminate() {},
  } as unknown as W;
  return {
    port,
    run() {
      handler?.({ data: requests.shift() });
      listeners.get('message')?.({ data: replies.shift() });
    },
  };
}

/** Every mesh's name and vertex and index arrays, in order. */
function arrays(object: THREE.Object3D | undefined): unknown[] {
  const out: unknown[] = [];
  object?.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    out.push(
      mesh.name,
      ...Object.entries(mesh.geometry.attributes).map(([name, value]) => [name, value.array]),
      mesh.geometry.index?.array,
    );
  });
  return out;
}

/** Land cover (with built-up ground) and surfaces for one tile, read through `read`. */
async function build(read: Read): Promise<{ landcover: unknown[]; surface: unknown[] }> {
  const land = thread<TerrainLandcoverWorker>(
    (scope, reader) => installTerrainLandcoverWorker(scope as never, reader),
    read,
  );
  const landcover = createTerrainLandcoverWorkerBridge(land.port);
  const covered = landcover.generate(town(), context(), { urbanGround: {} });
  land.run();
  const roads = thread<TerrainSurfaceWorker>(installTerrainSurfaceWorker, read);
  const surfaces = createTerrainSurfaceWorkerBridge(roads.port);
  const surfaced = surfaces.generate(town(), context(), { details: { parkedCars: false } });
  roads.run();
  const [cover, surface] = await Promise.all([covered, surfaced]);
  const result = { landcover: arrays(cover), surface: arrays(surface) };
  if (surface) disposeTerrainSurfaceObject(surface);
  landcover.dispose();
  surfaces.dispose();
  return result;
}

describe('a shared semantic reader', () => {
  it('freezes what it keeps, so a write into a shared feature throws where it is made', () => {
    const reader = createTerrainSemanticReader(undefined, { freeze: true });
    const tile = town();
    const packet = packTerrainSemanticTile(tile);
    const first = reader.read(structuredClone(packet));
    // Each request has a record of its own on top...
    first.builtUp = undefined;
    // ...over features every role shares, which no role may change.
    expect(() => (first.buildings as unknown[]).push({})).toThrow(TypeError);
    expect(() => {
      (first.transportation[0] as { width?: number }).width = 1;
    }).toThrow(TypeError);
    expect(() => {
      first.landcover[3]?.polygons[0]?.holes?.[0]?.reverse();
    }).toThrow(TypeError);
    expect(reader.read(structuredClone(packet))).toEqual(terrainSemanticTileFromPacket(packet));
    expect(reader.stats()).toMatchObject({ hits: 1, misses: 1 });
  });

  it('serves land cover and surfaces the features they build from without their writing to them', async () => {
    const expected = await build(terrainSemanticTileFromPacket);
    expect(expected.landcover.length).toBeGreaterThan(0);
    expect(expected.surface.length).toBeGreaterThan(0);
    const reader = createTerrainSemanticReader(undefined, { freeze: true });
    // The first build decodes the tile and keeps it frozen; the second reads it from the cache.
    expect(await build(reader.read)).toEqual(expected);
    expect(await build(reader.read)).toEqual(expected);
    expect(reader.stats().hits).toBeGreaterThanOrEqual(2);
  });
});

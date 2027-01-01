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
  createLandcoverMesh,
  createLandcoverRasterData,
  createLandcoverSurface,
} from '../src/semantic-client';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import { disposeTerrainSurfaceObject } from '../src/surface-client';
import { expectSameAttribute } from './helpers/attributes';

function fixture(): {
  tile: ReturnType<typeof createEmptyTerrainSemanticTile>;
  context: TerrainPyramidTileLayerContext;
} {
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover.push({
    id: 'forest',
    class: 'forest',
    polygons: [
      {
        outer: [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        holes: [
          [
            [0.3, 0.3],
            [0.3, 0.6],
            [0.6, 0.6],
            [0.6, 0.3],
          ],
        ],
      },
    ],
  });
  const heightfield = new Heightfield(
    new Float32Array([0, 0.3, 0.6, 0.2, 0.5, 0.8, 0.3, 0.6, 1]),
    3,
    3,
    { origin: [200, 400], worldSize: [100, 100], height: { min: 0, max: 20 } },
  );
  const context: TerrainPyramidTileLayerContext = {
    address: { level: 0, x: 0, z: 0 },
    pyramid: {
      name: 'test',
      origin: [200, 400],
      rootSize: 100,
      minLevel: 0,
      maxLevel: 0,
      tileResolution: 3,
      height: heightfield.heightRange,
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'test',
      origin: [200, 400],
      chunkSize: 100,
      tileResolution: 3,
      gridSize: [1, 1],
      height: heightfield.heightRange,
      layers: [],
      tiles: { heightUrl: '' },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 1 },
      collision: { enabled: false },
      lod: { levels: 1, distanceBands: [], skirts: false },
    },
    heightfield,
    sampleSourceHeight: async () => 41,
    origin: [200, 400],
    tileSize: 100,
    surfaceResolution: 3,
    signal: new AbortController().signal,
    admission: { run: async (task) => task() },
    // A callback the stream hands every layer: the bridge keeps it from the worker, which
    // cannot be sent a function.
    refinement: () => 0.5,
  };
  return { tile, context };
}

function worker() {
  const listeners = new Map<string, (event: { data?: unknown; message?: string }) => void>();
  let handler: ((event: { data?: unknown }) => void) | undefined;
  const requests: unknown[] = [];
  const replies: unknown[] = [];
  installTerrainLandcoverWorker({
    addEventListener: (_type, listener) => {
      handler = listener;
    },
    postMessage: (message, transfer) => {
      replies.push(structuredClone(message, { transfer: transfer as ArrayBuffer[] }));
    },
  });
  const bridge: TerrainLandcoverWorker = {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    removeEventListener: (type) => {
      listeners.delete(type);
    },
    postMessage: (message, transfer) => {
      requests.push(structuredClone(message, { transfer: transfer as ArrayBuffer[] }));
    },
    terminate() {},
  };
  return {
    bridge,
    requests,
    run() {
      handler?.({ data: requests.shift() });
      listeners.get('message')?.({ data: replies.shift() });
    },
    /** An exception nothing in the worker caught, or with `lost`, the worker gone. */
    fail(lost = false) {
      listeners.get('error')?.({ message: 'worker crashed', ...(lost ? { lost } : {}) });
    },
  };
}

describe('land-cover worker', () => {
  it('carries mapped and palette-dependent grass in unused row channels', async () => {
    for (const [label, green, mapped] of [
      ['meadow', 0, 1],
      ['village_green', 0, 0.58],
      ['scrub', 0.78, 0],
      ['parking', 0, 0],
      ['water', 0, 0],
      ['golf_green', 0, 0],
    ] as const) {
      const { tile, context } = fixture();
      const source = tile.landcover[0];
      if (!source) throw Error('missing test landcover');
      const thread = worker();
      const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
      const result = bridge.generate(
        { ...tile, landcover: [{ ...source, class: label }] },
        context,
        {},
      );
      thread.run();
      const mesh = (await result) as THREE.Mesh;
      const row = mesh.geometry.getAttribute('agricultureRows');
      expect(row.itemSize).toBe(4);
      expect(row.getY(0)).toBeCloseTo(green);
      expect(row.getZ(0)).toBe(0);
      expect(row.getW(0)).toBeCloseTo(mapped);
      mesh.geometry.dispose();
      bridge.dispose();
    }
  });
  it('transfers the same indexed mesh as in-thread draping without detaching resident heights', async () => {
    const { tile, context } = fixture();
    const thread = worker();
    const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
    const options = {
      landcoverColors: { forest: '#123456' },
      landcoverOffset: 0.3,
      landcoverPaletteAreas: [
        { bounds: [200, 400, 250, 501] as const, colors: { forest: '#ff0000' } },
        { bounds: [250, 400, 301, 501] as const, colors: { forest: '#00ff00' } },
      ],
    };
    const direct = createLandcoverMesh(tile, context, options) as THREE.Mesh;
    const position = direct.geometry.getAttribute('position'),
      color = direct.geometry.getAttribute('color');
    for (let i = 0; i < position.count; i++) {
      const west = position.getX(i) < 50;
      expect(color.getX(i)).toBe(west ? 1 : 0);
      expect(color.getY(i)).toBe(west ? 0 : 1);
    }
    const before = context.heightfield.sampleHeight(235, 450);
    const result = bridge.generate(tile, context, options);
    thread.run();
    const mesh = (await result) as THREE.Mesh;
    for (const attr of ['position', 'normal', 'color', 'agricultureRows', 'agricultureSoil'])
      expectSameAttribute(
        mesh.geometry.getAttribute(attr),
        direct.geometry.getAttribute(attr),
        attr,
      );
    expect(mesh.geometry.index?.array).toEqual(direct.geometry.index?.array);
    expect(context.heightfield.sampleHeight(235, 450)).toBe(before);
    expect(mesh.renderOrder).toBe(direct.renderOrder);
    expect((mesh.material as THREE.MeshStandardMaterial).roughness).toBe(
      (direct.material as THREE.MeshStandardMaterial).roughness,
    );
    mesh.geometry.dispose();
    direct.geometry.dispose();
    bridge.dispose();
  });

  it('keeps crowns and unresolved roofs on a distant classified town without painting the holes', () => {
    const { tile, context } = fixture();
    const forest = tile.landcover[0];
    if (!forest) throw Error('Missing test forest');
    forest.evidence = 'classified';
    const grid = {
      source: 'test',
      year: 2025,
      columns: 2,
      rows: 1,
      box: [0, 0, 1, 1] as [number, number, number, number],
    };
    tile.canopy = { ...grid, values: [1, 0] };
    tile.builtUp = { ...grid, values: [0, 1] };
    const far = { ...context, pyramid: { ...context.pyramid, maxLevel: 3 } };
    const build = (features: boolean) =>
      createLandcoverRasterData(
        tile,
        far,
        {
          landcoverColors: { forest: '#808080' },
          landcoverRaster: {
            size: 32,
            canopy: { minDepth: 3, color: '#001100' },
            roofColor: '#ff2200',
            features,
          },
        },
        32,
      )?.pixels as Uint8Array;
    const raster = build(true);
    const roofsOff = build(false);
    const crown = (16 * 32 + 3) * 4;
    const roof = (16 * 32 + 29) * 4;
    expect(raster[crown]).toBeLessThan(100);
    expect(raster[crown]).toBe(roofsOff[crown]);
    expect(raster[roof]).toBeGreaterThan(200);
    expect(roofsOff[roof]).toBe(128);
    expect(raster[(14 * 32 + 14) * 4 + 3]).toBe(0);
  });

  it('draws a distant tile as one texture on the terrain grid, the same from a worker', async () => {
    const { tile, context } = fixture();
    tile.transportation.push({
      class: 'primary',
      lines: [
        [
          [0, 0.1],
          [1, 0.1],
        ],
      ],
    });
    tile.buildings.push({
      polygons: [
        {
          outer: [
            [0.7, 0.7],
            [0.9, 0.7],
            [0.9, 0.9],
            [0.7, 0.9],
          ],
        },
      ],
    });
    // Two levels coarser than the pyramid's finest: the default depth for the texture.
    const far = { ...context, pyramid: { ...context.pyramid, maxLevel: 2 } };
    const options = { landcoverColors: { forest: '#336633' }, landcoverRaster: { size: 32 } };
    const direct = createLandcoverSurface(tile, far, options) as THREE.Mesh;
    expect(direct.name).toBe('semantic:landcover');
    expect(direct.userData.terrainLandcoverRaster).toBe(true);
    // The tile's own 3 x 3 surface grid, with texture coordinates and no per-class attributes.
    expect(direct.geometry.getAttribute('position').count).toBe(9);
    expect(Object.keys(direct.geometry.attributes).sort()).toEqual(['normal', 'position', 'uv']);
    const material = direct.material as THREE.MeshStandardMaterial;
    const map = material.map as THREE.DataTexture;
    const data = map.image.data as Uint8Array;
    const pixel = (u: number, v: number): number[] => {
      const at = (Math.floor(v * 32) * 32 + Math.floor(u * 32)) * 4;
      return [...data.slice(at, at + 4)];
    };
    expect(pixel(0.1, 0.5)).toEqual([0x33, 0x66, 0x33, 255]);
    // The polygon's hole is uncovered and cut out; its rim carries the forest color for filtering.
    expect(pixel(0.45, 0.45)[3]).toBe(0);
    expect(pixel(0.33, 0.45)).toEqual([0x33, 0x66, 0x33, 0]);
    expect(material.alphaTest).toBe(0.5);
    // A 12 m road across a 100 m tile, and a roof, each lighter than the forest they cross.
    expect(pixel(0.5, 0.1)[0]).toBeGreaterThan(0x33 + 40);
    expect(pixel(0.5, 0.25)).toEqual([0x33, 0x66, 0x33, 255]);
    expect(pixel(0.8, 0.8)[0]).toBeGreaterThan(0x33 + 40);
    // Past the range trees are placed in, a wood takes a darker canopy tint, uneven in clumps of
    // crowns a few tens of meters across (with relief), across this 100 m tile.
    const deep = { ...context, pyramid: { ...context.pyramid, maxLevel: 3 } };
    const wooded = createLandcoverSurface(tile, deep, {
      ...options,
      landcoverRaster: { size: 32, canopy: { minDepth: 3 }, features: false },
    }) as THREE.Mesh;
    const canopy = ((wooded.material as THREE.MeshStandardMaterial).map as THREE.DataTexture).image
      .data as Uint8Array;
    const greens = new Set<number>();
    for (let row = 0; row < 32; row += 4)
      for (let col = 0; col < 32; col++) {
        const at = (row * 32 + col) * 4;
        if (canopy[at + 3] !== 0) greens.add(canopy[at + 1] as number);
      }
    expect(Math.max(...greens)).toBeLessThan(0x66);
    expect(greens.size).toBeGreaterThan(3);
    disposeTerrainSurfaceObject(wooded);
    const near = createLandcoverSurface(tile, context, options) as THREE.Mesh;
    expect(near.userData.terrainLandcoverRaster).toBeUndefined();
    expect(near.geometry.getAttribute('agricultureRows')).toBeDefined();
    const thread = worker();
    const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
    const result = bridge.generate(tile, far, options);
    thread.run();
    const mesh = (await result) as THREE.Mesh;
    for (const attr of ['position', 'normal', 'uv'])
      expect(mesh.geometry.getAttribute(attr).array).toEqual(
        direct.geometry.getAttribute(attr).array,
      );
    expect(mesh.geometry.index?.array).toEqual(direct.geometry.index?.array);
    const sent = (mesh.material as THREE.MeshStandardMaterial).map as THREE.DataTexture;
    expect(sent.image.data).toEqual(data);
    expect(mesh.material).not.toBe(direct.material);
    for (const object of [mesh, direct, near]) disposeTerrainSurfaceObject(object);
    expect(mesh.userData.terrainOwnedTexture).toBe(false);
    bridge.dispose();
  });

  it('drops cancelled queued work, settles active aborts, and rejects worker failures', async () => {
    const { tile, context } = fixture();
    const thread = worker();
    const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
    const firstAbort = new AbortController();
    const queuedAbort = new AbortController();
    const first = bridge.generate(tile, { ...context, signal: firstAbort.signal }, {});
    const queued = bridge.generate(tile, { ...context, signal: queuedAbort.signal }, {});
    queuedAbort.abort();
    firstAbort.abort();
    expect(await first).toBeUndefined();
    expect(await queued).toBeUndefined();
    thread.run();
    expect(thread.requests).toHaveLength(0);
    const failed = bridge.generate(tile, context, {});
    const waiting = bridge.generate(tile, context, {});
    thread.fail();
    await expect(failed).rejects.toThrow('worker crashed');
    // The worker goes on after an exception: it still has the failed job, whose answer is late.
    expect(thread.requests).toHaveLength(2);
    thread.run();
    thread.run();
    const built = await waiting;
    expect(built).toBeDefined();
    if (built) disposeTerrainSurfaceObject(built);
    // Lost, it fails what waits and what comes after: not a tile without land cover.
    const last = bridge.generate(tile, context, {});
    const lastWaiting = bridge.generate(tile, context, {});
    thread.fail(true);
    await expect(last).rejects.toThrow('worker crashed');
    await expect(lastWaiting).rejects.toThrow('worker crashed');
    await expect(bridge.generate(tile, context, {})).rejects.toThrow('worker crashed');
    bridge.dispose();
  });
  it('starts the queued tile the view needs soonest, as ranked when the worker frees', async () => {
    const { tile, context } = fixture();
    const thread = worker();
    const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
    const first = bridge.generate(tile, context, {});
    const urgency: Record<string, number> = { far: 30, near: 10, middle: 20 };
    const order: string[] = [];
    const queued = Object.keys(urgency).map((name) =>
      bridge
        .generate(tile, { ...context, priority: () => urgency[name] as number }, {})
        .then(() => order.push(name)),
    );
    // The camera turned while they waited: the far tile is now the nearest.
    urgency.far = 5;
    for (let i = 0; i < 4; i++) thread.run();
    await first;
    await Promise.all(queued);
    expect(order).toEqual(['far', 'near', 'middle']);
    bridge.dispose();
  });
  it('preserves nonzero agricultural attributes through worker transfer', async () => {
    const { tile, context } = fixture();
    const feature = tile.landcover[0];
    if (!feature) throw new Error('Missing landcover fixture');
    feature.cultivation = {
      fieldId: 'field',
      crop: 'maize',
      evidence: 'inferred',
      source: 'fixture',
      stage: 'mature',
      color: '#83a65c',
      soil: '#ad9678',
      rowAngle: 12,
      spacing: 1.15,
      pattern: 'rows',
    };
    const thread = worker();
    const bridge = createTerrainLandcoverWorkerBridge(thread.bridge);
    const direct = createLandcoverMesh(tile, context, {}) as THREE.Mesh;
    const pending = bridge.generate(tile, context, {});
    thread.run();
    const mesh = (await pending) as THREE.Mesh;
    for (const name of ['agricultureRows', 'agricultureSoil']) {
      expectSameAttribute(
        mesh.geometry.getAttribute(name),
        direct.geometry.getAttribute(name),
        name,
      );
      expect([...mesh.geometry.getAttribute(name).array].some((value) => value !== 0)).toBe(true);
    }
    direct.geometry.dispose();
    mesh.geometry.dispose();
    bridge.dispose();
  });
});

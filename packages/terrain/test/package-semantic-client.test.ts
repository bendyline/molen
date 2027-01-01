import { describe, expect, it, vi } from 'vitest';
import { Heightfield } from '../src/heightfield';
import { TERRAIN_RIVERBANK_CLASS, TERRAIN_VERGE_CLASS } from '../src/landcover-appearance';
import {
  createProfiledTerrainPackageSemanticLayers,
  createTerrainPackageSemanticLayers,
} from '../src/package-semantic-client';
import type { TerrainPackageDescriptor, TerrainTileArchive } from '../src/package-types';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { TERRAIN_ROADSIDES } from '../src/roadsides';
import {
  installTerrainSemanticDecoderWorker,
  type TerrainSemanticDecoderWorker,
} from '../src/semantic-decoder-worker';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import { TERRAIN_STREET_WIDTHS } from '../src/street-widths';
import { TRAIL_WIDTH } from '../src/trails';

/** A worker and its scope joined in memory: what one posts, the other's listeners hear. */
function workerPair(): { main: TerrainSemanticDecoderWorker; scope: TerrainSemanticDecoderWorker } {
  type Listener = (event: { data: unknown }) => void;
  const toScope: Listener[] = [];
  const toMain: Listener[] = [];
  const deliver = (listeners: Listener[], data: unknown): void => {
    for (const listener of listeners) listener({ data });
  };
  const main: TerrainSemanticDecoderWorker = {
    postMessage: (data) => queueMicrotask(() => deliver(toScope, data)),
    addEventListener: (_type, listener) => toMain.push(listener),
  };
  const scope: TerrainSemanticDecoderWorker = {
    postMessage: (data) => queueMicrotask(() => deliver(toMain, data)),
    addEventListener: (_type, listener) => toScope.push(listener),
  };
  return { main, scope };
}

function descriptor(semantics = true): TerrainPackageDescriptor {
  return {
    format: 'molen/terrain-package@1',
    name: 'semantic-test',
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
    ...(semantics
      ? {
          landcover: {
            source: { kind: 'pmtiles' as const, path: 'world.pmtiles' },
            encoding: 'mvt' as const,
            layer: 'landcover' as const,
            profile: 'protomaps-basemap@1' as const,
          },
          features: {
            source: { kind: 'pmtiles' as const, path: 'world.pmtiles' },
            encoding: 'mvt' as const,
            layers: ['water', 'transportation', 'building'] as const,
            profile: 'protomaps-basemap@1' as const,
          },
        }
      : {}),
    attribution: [{ text: 'Test', license: 'CC0-1.0' }],
    provenance: {
      compiler: 'test',
      compilerVersion: '1',
      sources: [{ id: 'test', release: '1' }],
    },
    files: [
      {
        path: 'elevation.pmtiles',
        sha256: '0000000000000000000000000000000000000000000000000000000000000000',
        bytes: 1,
      },
    ],
  };
}

const archive: TerrainTileArchive = {
  async getHeader() {
    return { minZoom: 2, maxZoom: 8, tileType: 1 };
  },
  async getZxy(): Promise<undefined> {
    return undefined;
  },
};

describe('terrain package semantic layer wiring', () => {
  it('adds retrieval after separate map joins, shares downloads and leaves water independent', async () => {
    const pkg = descriptor();
    pkg.coordinateSpace = {
      kind: 'geospatial',
      crs: 'EPSG:3857',
      ellipsoid: 'WGS84',
      bounds: [-180, -85, 180, 85],
    };
    pkg.agriculture = {
      level: 8,
      source: 'fixture',
      year: 2021,
      urlTemplate: 'https://test.invalid/{z}/{x}/{y}.json',
    };
    if (pkg.landcover) pkg.landcover.source = { kind: 'pmtiles', path: 'land.pmtiles' };
    const localArchive: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    const download = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          format: 'molen/agriculture-grid@1',
          level: 8,
          x: 0,
          z: 0,
          resolution: 1,
          source: 'fixture',
          year: 2021,
          palette: [{}, {}],
          runs: [1, 1],
        }),
      ),
    );
    const observed: string[][] = [];
    const renderer = {
      createTile(tile: ReturnType<typeof createEmptyTerrainSemanticTile>) {
        observed.push(tile.landcover.map((f) => f.class));
        return undefined;
      },
    };
    try {
      const opened = await createTerrainPackageSemanticLayers(pkg, {
        landcoverArchive: localArchive,
        featuresArchive: { ...localArchive },
        decoder: {
          decode(_data, context) {
            const tile = createEmptyTerrainSemanticTile();
            if (context.content === 'landcover')
              tile.landcover = [
                {
                  class: 'forest',
                  polygons: [
                    {
                      outer: [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                      ],
                    },
                  ],
                },
              ];
            return tile;
          },
        },
        landcoverLayer: { renderer },
        featuresLayer: { renderer },
        waterLayer: { renderer },
      });
      const context = {
        address: { level: 8, x: 0, z: 0 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext;
      await opened.layers.find((layer) => layer.category === 'hydrology')?.createTile(context);
      expect(download).not.toHaveBeenCalled();
      for (const category of ['human-feature', 'classification'])
        await opened.layers.find((layer) => layer.category === category)?.createTile(context);
      expect(download).toHaveBeenCalledTimes(1);
      expect(observed).toEqual([[], ['farmland', 'forest'], ['farmland', 'forest']]);
    } finally {
      download.mockRestore();
    }
  });
  it('joins separate sidecars for Human surfaces and mapped trees in classification', async () => {
    const pkg = descriptor();
    if (pkg.landcover) pkg.landcover.source = { kind: 'pmtiles', path: 'land.pmtiles' };
    const localArchive: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    if (pkg.features) pkg.features.layers = [...pkg.features.layers, 'poi'];
    let parking = 0;
    let trees = 0;
    const admitted: Array<string | undefined> = [];
    const opened = await createTerrainPackageSemanticLayers(pkg, {
      // Decoding runs as admission jobs.
      admission: {
        run: async (task, options) => {
          admitted.push(options?.label);
          return task();
        },
      },
      landcoverArchive: localArchive,
      featuresArchive: { ...localArchive },
      decoder: {
        decode: (_data, context) => {
          const tile = createEmptyTerrainSemanticTile();
          if (context.content === 'landcover')
            tile.landcover.push({
              class: 'parking',
              polygons: [
                {
                  outer: [
                    [0, 0],
                    [1, 0],
                    [1, 1],
                    [0, 1],
                  ],
                },
              ],
            });
          else tile.pois = [{ id: 1, class: 'tree', point: [0.5, 0.5], height: 7 }];
          return tile;
        },
      },
      landcoverLayer: {
        renderer: {
          createTile(tile) {
            trees = tile.pois?.length ?? 0;
            return undefined;
          },
        },
      },
      featuresLayer: {
        renderer: {
          createTile(tile) {
            parking = tile.landcover.length;
            return undefined;
          },
        },
      },
    });
    await opened.layers
      .find((layer) => layer.category === 'human-feature')
      ?.createTile({
        address: { level: 8, x: 0, z: 0 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(parking).toBe(1);
    await opened.layers
      .find((layer) => layer.category === 'classification')
      ?.createTile({
        address: { level: 8, x: 0, z: 0 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(trees).toBe(1);
    expect(admitted.length).toBeGreaterThan(0);
    expect(new Set(admitted)).toEqual(new Set(['semantic-decode']));
  });
  it('carries the coarse imagery classification beneath classification tiles only', async () => {
    const square = {
      outer: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as [number, number][],
    };
    const localArchive: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    const decoded: number[] = [];
    const decoder = {
      decode(_data: Uint8Array, context: { content: string; address: { level: number } }) {
        decoded.push(context.address.level);
        const tile = createEmptyTerrainSemanticTile();
        if (context.content === 'features') return tile;
        // Zoom 7 classifies the ground; zoom 8 has one mapped park and nothing else.
        tile.landcover =
          context.address.level <= 7
            ? [
                { class: 'scrub', evidence: 'classified' as const, polygons: [square] },
                { class: 'urban_area', evidence: 'classified' as const, polygons: [square] },
              ]
            : [{ class: 'park', polygons: [square] }];
        return tile;
      },
    };
    const run = async (classifiedCover?: false) => {
      const seen: Record<string, string[]> = {};
      const watch = (name: string) => ({
        createTile(tile: ReturnType<typeof createEmptyTerrainSemanticTile>) {
          seen[name] = tile.landcover.map((f) => f.class);
          return undefined;
        },
      });
      const opened = await createTerrainPackageSemanticLayers(descriptor(), {
        landcoverArchive: localArchive,
        featuresArchive: { ...localArchive },
        decoder,
        landcoverLayer: { renderer: watch('classification') },
        featuresLayer: { renderer: watch('human-feature') },
        ...(classifiedCover === false ? { classifiedCover } : {}),
      });
      for (const category of ['classification', 'human-feature'])
        await opened.layers
          .find((layer) => layer.category === category)
          ?.createTile({
            address: { level: 8, x: 1, z: 1 },
            origin: [0, 0],
            tileSize: 256,
            signal: new AbortController().signal,
          } as TerrainPyramidTileLayerContext);
      return seen;
    };
    expect(await run()).toEqual({
      classification: ['scrub', 'park'],
      'human-feature': ['park'],
    });
    expect(decoded).toContain(7);
    expect(await run(false)).toEqual({ classification: ['park'], 'human-feature': ['park'] });
  });
  it('keeps hydrology at every available level while bounding optional decoration', async () => {
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
      landcoverArchive: archive,
      featuresArchive: archive,
      overzoom: false,
    });
    expect(opened.layers).toHaveLength(3);
    expect(opened.layers[0]).toMatchObject({
      id: 'land-classification',
      category: 'classification',
      visible: false,
      minLevel: 6,
      maxLevel: 8,
    });
    expect(opened.layers[1]).toMatchObject({
      id: 'water-features',
      category: 'hydrology',
      visible: false,
      minLevel: 2,
      maxLevel: 8,
    });
    expect(opened.layers[2]).toMatchObject({
      id: 'human-features',
      category: 'human-feature',
      visible: false,
      minLevel: 7,
      maxLevel: 8,
    });
    expect(opened.semantics.landcover?.archive).toBe(archive);
    expect(opened.semantics.features?.archive).toBe(archive);
  });

  it('overzooms the finest sidecar level onto finer terrain levels by default', async () => {
    const requested: string[] = [];
    let rendered: ReturnType<typeof createEmptyTerrainSemanticTile> | undefined;
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: {
        decode: () => {
          const tile = createEmptyTerrainSemanticTile();
          tile.transportation.push({
            class: 'minor_road',
            lines: [
              [
                [0, 0.1],
                [1, 0.1],
              ],
            ],
          });
          return tile;
        },
      },
      landcoverArchive: archive,
      featuresArchive: {
        ...archive,
        async getZxy(z, x, y) {
          requested.push(`${z}/${x}/${y}`);
          return { data: new Uint8Array([1]).buffer };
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
    const features = opened.layers.find((layer) => layer.category === 'human-feature');
    // The sidecar ends at 8; the package, and so the layer, reaches 10. The default detail band
    // is the finest two levels the layer reaches, not the sidecar's: sidecar tiles two levels
    // coarser than the terrain would cover sixteen of its finest tiles each.
    expect(features).toMatchObject({ minLevel: 9, maxLevel: 10 });
    await features?.createTile({
      address: { level: 10, x: 1, z: 0 },
      origin: [0, 0],
      tileSize: 256,
      signal: new AbortController().signal,
    } as TerrainPyramidTileLayerContext);
    // Level 10 tile (1, 0) reads its level-8 ancestor (0, 0): the road at v=0.1 lands at v=0.4.
    expect(requested).toContain('8/0/0');
    expect(requested.some((address) => address.startsWith('10/'))).toBe(false);
    const line = rendered?.transportation[0]?.lines[0];
    expect(line?.[0]?.[1]).toBeCloseTo(0.4, 9);
    expect(line?.[0]?.[0]).toBeLessThanOrEqual(0);
    expect(line?.at(-1)?.[0]).toBeGreaterThanOrEqual(1);
  });

  it('keeps what a coarser tile showed where an archive cut to an area has no finer one', async () => {
    // Every layer, over ground inside the area's level-5 tile and past the area itself: the finer
    // tiles there do not exist. They drew bare ground in place of the coarse tile's lake and road.
    const drawn: Record<string, ReturnType<typeof createEmptyTerrainSemanticTile>> = {};
    const into = (id: string) => ({
      visible: true,
      minLevel: 2,
      renderer: {
        createTile(tile: ReturnType<typeof createEmptyTerrainSemanticTile>) {
          drawn[id] = tile;
          return undefined;
        },
      },
    });
    const regional: TerrainTileArchive = {
      ...archive,
      getZxy: async (z) => (z <= 5 ? { data: new Uint8Array([1]).buffer } : undefined),
    };
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: {
        decode: () => {
          const tile = createEmptyTerrainSemanticTile();
          const whole = {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ] as [number, number][],
          };
          tile.water.push({ class: 'lake', polygons: [whole] });
          tile.landcover.push({ class: 'wood', polygons: [whole] });
          tile.transportation.push({
            class: 'major_road',
            lines: [
              [
                [0, 0.1],
                [1, 0.1],
              ],
            ],
          });
          return tile;
        },
      },
      landcoverArchive: regional,
      featuresArchive: regional,
      landcoverLayer: into('land'),
      waterLayer: into('water'),
      featuresLayer: into('features'),
    });
    // Within the sidecar's levels (2 to 8), and past them.
    for (const level of [6, 8, 10]) {
      for (const key of Object.keys(drawn)) delete drawn[key];
      for (const layer of opened.layers)
        await layer.createTile({
          address: { level, x: 0, z: 0 },
          origin: [0, 0],
          tileSize: 256,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
      expect(drawn.water?.water).toHaveLength(1);
      expect(drawn.land?.landcover).toHaveLength(1);
      expect(drawn.features?.landcover).toHaveLength(1);
    }
    expect(drawn.features?.transportation).toHaveLength(0);
  });

  it('hands every reader of the road tiles a street under bridges as an ordinary way', async () => {
    let rendered: ReturnType<typeof createEmptyTerrainSemanticTile> | undefined;
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: {
        decode: () => {
          const tile = createEmptyTerrainSemanticTile();
          // Level 8 tiles are 4 m across here: a street tagged as a tunnel for 0.6 m, under a
          // 3.2 m railway bridge crossing it in the middle.
          tile.transportation.push(
            {
              class: 'minor_road',
              tunnel: true,
              lines: [
                [
                  [0.3, 0.1],
                  [0.45, 0.1],
                ],
              ],
            },
            {
              class: 'rail',
              bridge: true,
              lines: [
                [
                  [0.375, -0.3],
                  [0.375, 0.5],
                ],
              ],
            },
          );
          return tile;
        },
      },
      landcoverArchive: archive,
      featuresArchive: {
        ...archive,
        async getZxy() {
          return { data: new Uint8Array([1]).buffer };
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
        address: { level: 10, x: 1, z: 0 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(rendered?.transportation.map((f) => [f.class, f.tunnel, f.bridge])).toEqual([
      ['minor_road', undefined, undefined],
      ['rail', undefined, true],
    ]);
  });

  it('leaves a bridge outline out of the land both visual layers read, sidecars joined', async () => {
    const pkg = descriptor();
    if (pkg.landcover) pkg.landcover.source = { kind: 'pmtiles', path: 'land.pmtiles' };
    const tiles: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    const seen: Record<string, string[]> = {};
    const record = (name: string) => ({
      createTile(tile: ReturnType<typeof createEmptyTerrainSemanticTile>) {
        seen[name] = tile.landcover.map((feature) => feature.class);
        return undefined;
      },
    });
    const opened = await createTerrainPackageSemanticLayers(pkg, {
      landcoverArchive: tiles,
      featuresArchive: { ...tiles },
      decoder: {
        decode: (_data, context) => {
          const tile = createEmptyTerrainSemanticTile();
          // Level 8 tiles are 4 m across: a bridge across the middle, its outline along it (the
          // basemap's pedestrian area) and a parking lot on the same ring beneath it, from
          // separate sidecars.
          const strip = {
            outer: [
              [0.05, 0.45],
              [0.95, 0.45],
              [0.95, 0.55],
              [0.05, 0.55],
            ] as [number, number][],
          };
          if (context.content === 'landcover')
            tile.landcover.push(
              { class: 'pedestrian', polygons: [strip] },
              { class: 'parking', polygons: [strip] },
            );
          else
            tile.transportation.push({
              class: 'minor_road',
              bridge: true,
              lines: [
                [
                  [0, 0.5],
                  [1, 0.5],
                ],
              ],
            });
          return tile;
        },
      },
      landcoverLayer: { renderer: record('classification') },
      featuresLayer: { renderer: record('human-feature') },
    });
    for (const category of ['classification', 'human-feature'])
      await opened.layers
        .find((layer) => layer.category === category)
        ?.createTile({
          address: { level: 8, x: 0, z: 0 },
          origin: [0, 0],
          tileSize: 256,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
    expect(seen).toEqual({ classification: ['parking'], 'human-feature': ['parking'] });
  });

  it('tells a trail by the land of the other sidecar, for both visual layers alike', async () => {
    const pkg = descriptor();
    if (pkg.landcover) pkg.landcover.source = { kind: 'pmtiles', path: 'land.pmtiles' };
    const tiles: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    const seen: Record<string, unknown[]> = {};
    const record = (name: string) => ({
      createTile(tile: ReturnType<typeof createEmptyTerrainSemanticTile>) {
        seen[name] = tile.transportation.map((feature) => [feature.surface, feature.width]);
        return undefined;
      },
    });
    const opened = await createTerrainPackageSemanticLayers(pkg, {
      landcoverArchive: tiles,
      featuresArchive: { ...tiles },
      decoder: {
        decode: (_data, context) => {
          const tile = createEmptyTerrainSemanticTile();
          const outer = [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ] as [number, number][];
          const lines = [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ] as [number, number][][];
          if (context.content === 'landcover')
            tile.landcover.push({ class: 'forest', polygons: [{ outer }] });
          else tile.transportation.push({ class: 'path', subclass: 'path', lines });
          return tile;
        },
      },
      landcoverLayer: { renderer: record('classification') },
      featuresLayer: { renderer: record('human-feature') },
    });
    for (const category of ['classification', 'human-feature'])
      await opened.layers
        .find((layer) => layer.category === category)
        ?.createTile({
          address: { level: 8, x: 0, z: 0 },
          origin: [0, 0],
          tileSize: 256,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
    const trail = [['ground', TRAIL_WIDTH]];
    expect(seen).toEqual({ classification: trail, 'human-feature': trail });
  });

  it('extends distant coverage through the available map levels and preserves explicit bounds', async () => {
    const opened = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
      landcoverArchive: archive,
      featuresArchive: archive,
      distantCoverage: true,
      featuresLayer: { minLevel: 4 },
    });
    expect(
      opened.layers.map(({ category, minLevel, maxLevel }) => ({ category, minLevel, maxLevel })),
    ).toEqual([
      { category: 'classification', minLevel: 2, maxLevel: 10 },
      { category: 'hydrology', minLevel: 2, maxLevel: 10 },
      { category: 'human-feature', minLevel: 4, maxLevel: 10 },
    ]);
  });

  it('supports renderer/bound overrides and an entirely bare package', async () => {
    const renderer = { createTile: () => undefined };
    const customized = await createTerrainPackageSemanticLayers(descriptor(), {
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
      landcoverArchive: archive,
      featuresArchive: archive,
      featuresLayer: { id: 'custom-features', minLevel: 4, maxLevel: 7, renderer },
    });
    expect(customized.layers[2]).toMatchObject({
      id: 'custom-features',
      minLevel: 4,
      maxLevel: 7,
    });

    const bare = await createTerrainPackageSemanticLayers(descriptor(false), {
      decoder: { decode: () => createEmptyTerrainSemanticTile() },
    });
    expect(bare.layers).toEqual([]);
  });

  it('sends decodes straight to a decoder worker rather than through admission', async () => {
    const tileArchive: TerrainTileArchive = {
      ...archive,
      async getZxy() {
        return { data: new Uint8Array([1]).buffer };
      },
    };
    const { main, scope } = workerPair();
    const decoded = vi.fn(() => createEmptyTerrainSemanticTile());
    installTerrainSemanticDecoderWorker(scope, { decode: decoded });
    const admitted: Array<string | undefined> = [];
    const opened = await createProfiledTerrainPackageSemanticLayers(descriptor(), {
      landcoverArchive: tileArchive,
      featuresArchive: { ...tileArchive },
      decoderWorker: main,
      featuresLayer: { renderer: { createTile: () => undefined } },
      admission: {
        run: async (task, options) => {
          admitted.push(options?.label);
          return task();
        },
      },
    });
    await opened.layers
      .find((layer) => layer.category === 'human-feature')
      ?.createTile({
        address: { level: 8, x: 0, z: 0 },
        origin: [0, 0],
        tileSize: 256,
        signal: new AbortController().signal,
      } as TerrainPyramidTileLayerContext);
    expect(decoded).toHaveBeenCalled();
    expect(admitted).not.toContain('semantic-decode');
  });

  it('selects a decoder only for an explicitly supported package profile', async () => {
    const profiled = await createProfiledTerrainPackageSemanticLayers(descriptor(), {
      landcoverArchive: archive,
      featuresArchive: archive,
    });
    expect(profiled.layers).toHaveLength(3);

    const unknown = descriptor();
    if (unknown.features !== undefined) delete unknown.features.profile;
    await expect(
      createProfiledTerrainPackageSemanticLayers(unknown, {
        landcoverArchive: archive,
        featuresArchive: archive,
      }),
    ).rejects.toThrow(/supported profile or an explicit decoder/);
  });
  it('fits streets between their walls for the human features, unless told not to', async () => {
    // Level 10 tiles are 256 m across: a trunk road through the middle, house fronts 4.5 m off
    // its line on both sides.
    const SIZE = 256;
    const at = (east: number, south: number): [number, number] => [
      0.5 + east / SIZE,
      0.5 + south / SIZE,
    ];
    const decode = () => {
      const tile = createEmptyTerrainSemanticTile();
      tile.transportation.push({
        class: 'major_road',
        subclass: 'trunk',
        lines: [[at(-120, 0), at(120, 0)]],
      });
      for (let x = -110; x + 8 <= 110; x += 9)
        for (const [near, far] of [
          [4.5, 14.5],
          [-14.5, -4.5],
        ] as const)
          tile.buildings.push({
            class: 'building',
            polygons: [{ outer: [at(x, near), at(x + 8, near), at(x + 8, far), at(x, far)] }],
          });
      return tile;
    };
    const widths = async (streetFit: boolean | undefined) => {
      let rendered: ReturnType<typeof createEmptyTerrainSemanticTile> | undefined;
      const opened = await createTerrainPackageSemanticLayers(
        {
          ...descriptor(),
          coordinateSpace: { kind: 'local', units: 'meters', bounds: [0, 0, 262144, 262144] },
        },
        {
          decoder: { decode },
          landcoverArchive: archive,
          featuresArchive: {
            async getHeader() {
              return { minZoom: 2, maxZoom: 10, tileType: 1 };
            },
            async getZxy() {
              return { data: new Uint8Array([1]).buffer };
            },
          },
          ...(streetFit !== undefined ? { streetFit } : {}),
          featuresLayer: {
            renderer: {
              createTile(tile) {
                rendered = tile;
                return undefined;
              },
            },
          },
        },
      );
      await opened.layers
        .find((layer) => layer.category === 'human-feature')
        ?.createTile({
          address: { level: 10, x: 1, z: 0 },
          origin: [0, 0],
          tileSize: 256,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
      return rendered?.transportation.map((feature) => [feature.subclass, feature.width]);
    };
    expect(await widths(undefined)).toEqual([['trunk', 7]]);
    expect(await widths(false)).toEqual([['trunk', undefined]]);
  });

  it('lays verges and river banks in the finest two levels of land, by the place', async () => {
    const SIZE = 256;
    const asked: [string, number, number][] = [];
    const ground = async (
      level: number,
      options: Partial<Parameters<typeof createTerrainPackageSemanticLayers>[1]> = {},
    ) => {
      const pkg = descriptor();
      if (pkg.landcover) pkg.landcover.source = { kind: 'pmtiles', path: 'land.pmtiles' };
      const tiles: TerrainTileArchive = {
        async getHeader() {
          return { minZoom: 2, maxZoom: 10, tileType: 1 };
        },
        async getZxy() {
          return { data: new Uint8Array([1]).buffer };
        },
      };
      const seen: string[] = [];
      const opened = await createTerrainPackageSemanticLayers(pkg, {
        landcoverArchive: tiles,
        featuresArchive: { ...tiles },
        decoder: {
          decode: (_data, context) => {
            const tile = createEmptyTerrainSemanticTile();
            const outer = [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ] as [number, number][];
            if (context.content === 'landcover')
              tile.landcover.push({ class: 'farmland', polygons: [{ outer }] });
            else {
              tile.transportation.push({
                class: 'major_road',
                subclass: 'primary',
                lines: [
                  [
                    [0, 0.25],
                    [1, 0.25],
                  ],
                ],
              });
              tile.water.push({
                class: 'lake',
                polygons: [
                  {
                    outer: [
                      [0.4, 0.6],
                      [0.6, 0.6],
                      [0.6, 0.8],
                      [0.4, 0.8],
                    ],
                  },
                ],
              } as (typeof tile.water)[number]);
            }
            return tile;
          },
        },
        landcoverLayer: {
          renderer: {
            createTile(tile) {
              for (const { class: name } of tile.landcover)
                if (!seen.includes(name)) seen.push(name);
              return undefined;
            },
          },
        },
        featuresLayer: { renderer: { createTile: () => undefined } },
        ...options,
      });
      await opened.layers
        .find((layer) => layer.category === 'classification')
        ?.createTile({
          address: { level, x: 1, z: 2 },
          origin: [SIZE, 2 * SIZE],
          tileSize: SIZE,
          heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
            origin: [SIZE, 2 * SIZE],
            worldSize: [SIZE, SIZE],
            height: { min: 0, max: 20 },
          }),
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
      return seen.sort();
    };
    const all = ['farmland', TERRAIN_RIVERBANK_CLASS, TERRAIN_VERGE_CLASS].sort();
    expect(await ground(10)).toEqual(all);
    expect(await ground(9)).toEqual(all);
    expect(await ground(8)).toEqual(['farmland']);
    expect(await ground(10, { roadsides: false })).toEqual(['farmland', TERRAIN_RIVERBANK_CLASS]);
    expect(await ground(10, { riversides: false })).toEqual(['farmland', TERRAIN_VERGE_CLASS]);
    // A host picks both tables by where the tile is: its middle, in the stream's own units.
    await ground(10, {
      roadsides: {
        widths: (x, z) => {
          asked.push(['roadsides', x, z]);
          return TERRAIN_ROADSIDES;
        },
      },
      streetFit: {
        widths: (x, z) => {
          asked.push(['streets', x, z]);
          return TERRAIN_STREET_WIDTHS;
        },
      },
    });
    expect(asked.sort()).toEqual([
      ['roadsides', 1.5 * SIZE, 2.5 * SIZE],
      ['streets', 1.5 * SIZE, 2.5 * SIZE],
    ]);
  });

  it('measures footprints in the frame the tiles are drawn in', async () => {
    // 250 m on a house 6 m across at 60 degrees north, which is 12 Web Mercator units.
    const EDGE = (2 * 20037508.342789244) / 2 ** 10;
    const half = 6 / EDGE;
    const height = async (frame?: { latitude: number }) => {
      let drawn: number | undefined;
      const tiles: TerrainTileArchive = {
        async getHeader() {
          return { minZoom: 0, maxZoom: 10, tileType: 1 };
        },
        async getZxy() {
          return { data: new Uint8Array([1]).buffer };
        },
      };
      const pkg = descriptor();
      const opened = await createTerrainPackageSemanticLayers(
        {
          ...pkg,
          coordinateSpace: {
            kind: 'geospatial',
            crs: 'EPSG:3857',
            bounds: [-180, -85, 180, 85],
          } as TerrainPackageDescriptor['coordinateSpace'],
        },
        {
          ...(frame ? { frame } : {}),
          landcoverArchive: tiles,
          featuresArchive: tiles,
          decoder: {
            decode: () => {
              const tile = createEmptyTerrainSemanticTile();
              tile.buildings.push({
                class: 'building',
                height: 250,
                polygons: [
                  {
                    outer: [
                      [0.5 - half, 0.5 - half],
                      [0.5 + half, 0.5 - half],
                      [0.5 + half, 0.5 + half],
                      [0.5 - half, 0.5 + half],
                    ],
                  },
                ],
              });
              return tile;
            },
          },
          featuresLayer: {
            renderer: {
              createTile(tile) {
                drawn = tile.buildings[0]?.height;
                return undefined;
              },
            },
          },
        },
      );
      await opened.layers
        .find((layer) => layer.category === 'human-feature')
        ?.createTile({
          address: { level: 10, x: 512, z: 297 },
          origin: [0, 0],
          tileSize: frame ? EDGE / 2 : EDGE,
          signal: new AbortController().signal,
        } as TerrainPyramidTileLayerContext);
      return drawn;
    };
    expect(await height()).toBe(250);
    expect(await height({ latitude: 60 })).toBeUndefined();
  });
});

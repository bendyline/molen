import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import { ModelLibrary } from '@bendyline/molen-worldgen/client';
import { emptyWorldgenStats } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it, vi } from 'vitest';
import { createWorldgenSemanticRenderers } from '../src/client/renderers';
import { structureGround } from '../src/client/structure-ground';
import type { WorldgenGenerateRequest } from '../src/client/worker-bridge';
import { createStructureIndex, type StructurePlacement } from '../src/kernel/structure-index';
import { loadDefaultPack } from './helpers/pack';

// Loaded once and outside a test's time limit: a thousand style documents.
const pack = await loadDefaultPack();
const rect = (a: number, b: number, c: number, d: number): [number, number][] => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const context = { origin: [0, 0] as [number, number], tileSize: 200 };
const entry: StructurePlacement = {
  id: 'shrine',
  title: 'Shrine',
  asset: 'test.shrine',
  anchor: worldToWgs84(1, 50, 60),
  datum: 'sea-level',
  minLevel: 0,
  status: 'preview',
  source: 'https://example.com',
};
const tile = {
  ...createEmptyTerrainSemanticTile(),
  buildings: [
    { id: 'own', height: 9, polygons: [{ outer: rect(0.2, 0.2, 0.3, 0.4) }] },
    { id: 'other', height: 14, polygons: [{ outer: rect(0.7, 0.1, 0.8, 0.2) }] },
  ],
};
const ground = (over: Partial<StructurePlacement>, buildings = tile.buildings) =>
  structureGround({ buildings }, context, [{ ...entry, ...over }], 1);

describe('the ground a landmark stands on', () => {
  it('is its cutouts, turned and set down as its model is', () => {
    const [polygon, dug] = ground({
      heading: Math.PI / 2,
      buildingCutout: { outline: rect(-10, -20, 10, 20) },
      groundCutout: { outline: rect(-4, -4, 4, 4) },
    });
    const us = polygon?.outer.map((point) => point[0] * 200) ?? [];
    const vs = polygon?.outer.map((point) => point[1] * 200) ?? [];
    expect(Math.min(...us)).toBeCloseTo(30, 3);
    expect(Math.max(...us)).toBeCloseTo(70, 3);
    expect(Math.min(...vs)).toBeCloseTo(50, 3);
    expect(Math.max(...vs)).toBeCloseTo(70, 3);
    expect(dug?.outer).toHaveLength(4);
  });

  it('is the mapped building it replaces when its placement outlines nothing', () => {
    expect(ground({})).toEqual([tile.buildings[0]?.polygons[0]]);
    expect(ground({}, [])).toEqual([]);
  });

  it('leaves the banks under a bridge to the trees', () => {
    expect(
      ground({
        replaceRoads: { length: 90, width: 12 },
        buildingCutout: { outline: rect(-10, -20, 10, 20) },
      }),
    ).toEqual([]);
  });

  it('goes with the plants of every tile it reaches, and not with the buildings', async () => {
    const seen: WorldgenGenerateRequest[] = [];
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const models = new ModelLibrary(async () => {
      throw new Error('no models here');
    });
    const renderers = createWorldgenSemanticRenderers(pack, {
      structures: createStructureIndex({
        format: 'molen/structure-placements@1',
        title: 'Site',
        entries: [
          {
            ...entry,
            // Past the tile's east edge, its ground reaching back over it.
            anchor: worldToWgs84(1, 230, 60),
            bounds: [-0.01, -0.01, 0.01, 0.01],
            buildingCutout: { outline: rect(-60, -10, 10, 10), basis: 'Modeled site boundary' },
          },
        ],
      }),
      models,
      roads: { renderTransportation: false },
      generator: {
        generate: async (request) => {
          seen.push(request);
          return {
            placements: [],
            records: [],
            stats: emptyWorldgenStats(),
            hash: 'sha256:empty',
            skippedByOwnership: 0,
            clippedPieces: 0,
          };
        },
        dispose() {},
      },
    });
    const ctx = {
      ...context,
      address: { level: 3, x: 0, z: 0 },
      pyramid: {
        name: 'ground',
        origin: [0, 0],
        rootSize: 1600,
        minLevel: 0,
        maxLevel: 3,
        tileResolution: 3,
        height: { min: 0, max: 20 },
        layers: [],
        skirts: false,
      },
      descriptor: {},
      heightfield: new Heightfield(new Float32Array(9), 3, 3, {
        origin: [0, 0],
        worldSize: [200, 200],
        height: { min: 0, max: 20 },
      }),
      signal: new AbortController().signal,
    } as TerrainPyramidTileLayerContext;
    try {
      const land = await renderers.classification.createTile(tile, ctx);
      const built = await renderers.humanFeatures.createTile(tile, ctx);
      const plants = seen.find((request) => request.features?.scatter);
      expect(plants?.landmarkGround).toHaveLength(1);
      expect(Math.min(...(plants?.landmarkGround?.[0]?.outer.map(([u]) => u) ?? []))).toBeCloseTo(
        0.85,
        3,
      );
      const houses = seen.find((request) => request.features?.buildings);
      expect(houses).toBeDefined();
      expect(houses?.landmarkGround).toBeUndefined();
      if (land) renderers.classification.disposeTile?.(land);
      if (built) renderers.humanFeatures.disposeTile?.(built);
    } finally {
      renderers.dispose();
      models.dispose();
      warn.mockRestore();
    }
  });
});

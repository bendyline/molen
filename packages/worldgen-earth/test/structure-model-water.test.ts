import type { AssetRuntimeLods } from '@bendyline/molen-schema';
import {
  retireTerrainObjects,
  type TerrainPyramidTileLayerContext,
  taggedTerrainObjects,
} from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import { type StructureLodManifest, StructureLodStreamer } from '@bendyline/molen-worldgen/client';
import { emptyWorldgenStats } from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createWorldgenSemanticRenderers } from '../src/client/renderers';
import { createStructureIndex, type StructurePlacement } from '../src/kernel/structure-index';
import { loadDefaultPack } from './helpers/pack';

/**
 * A model's still water (an attraction's pool) is the walker's water at every level of detail a
 * streamed landmark is drawn at. The renderer tagged it once, at placement, and the streamer then
 * swapped the skyline for the closeup as a walker came near: the pool drawn was never water to
 * them (a swimmer placed in it stood dry on its floor).
 */

const pack = await loadDefaultPack();
const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

function manifest(): StructureLodManifest {
  return {
    bounds: {
      aabb: { min: [-3, -1, -3], max: [3, 1, 3] },
      sphere: { center: [0, 0, 0], radius: 4.4 },
    },
    runtimeLods: {
      recipe: 1,
      masterHash: `sha256:${'0'.repeat(64)}`,
      levels: ['skyline', 'district', 'street', 'closeup'].map((name, i) => ({
        name,
        file: `model.${name}.glb`,
        hash: `sha256:${String(i).repeat(64)}`,
        bytes: 1000,
        gzipBytes: 500,
        cpuBytes: 2000,
        gpuBytes: 2000,
        triangles: 12,
        drawCalls: 2,
        errorMeters: [100, 10, 1, 0][i],
      })) as AssetRuntimeLods['levels'],
    },
  };
}

/** A pool: a deck and a water surface whose material says `molenWater`, as an attraction's GLB. */
function pool(level: string): THREE.Object3D {
  const scene = new THREE.Group();
  scene.name = level;
  const water = new THREE.MeshStandardMaterial();
  water.userData.molenWater = true;
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), water);
  surface.name = `${level}:water`;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6, 0.3, 6), new THREE.MeshStandardMaterial());
  scene.add(surface, deck);
  return scene;
}

function context(signal: AbortSignal): TerrainPyramidTileLayerContext {
  return {
    address: { level: 0, x: 0, z: 0 },
    origin: [0, 0],
    tileSize: 100,
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 100,
      minLevel: 0,
      maxLevel: 0,
      tileResolution: 3,
      height: { min: 0, max: 10 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(9), 3, 3, {
      origin: [0, 0],
      worldSize: [100, 100],
      height: { min: 0, max: 10 },
    }),
    signal,
  };
}

const placement: StructurePlacement = {
  id: 'lido',
  title: 'Lido',
  asset: 'example.lido',
  anchor: worldToWgs84(1, 50, 50),
  minLevel: 0,
  status: 'preview',
  source: 'https://example.com/lido',
};

/** The tagged water meshes still in use under `root`. */
function waterUnder(root: THREE.Object3D): string[] {
  const names: string[] = [];
  for (const object of taggedTerrainObjects('water')) {
    let cursor: THREE.Object3D | null = object;
    while (cursor !== null && cursor !== root) cursor = cursor.parent;
    if (cursor === root) names.push(object.name);
  }
  return names;
}
const tagged = (): string[] => [...taggedTerrainObjects('water')].map((object) => object.name);

describe("a streamed model's water", () => {
  it.each([
    ['whole', {}],
    // An extended model is clipped to the tile: its water keeps its mark through the clip.
    [
      'clipped to its tile',
      { bounds: [-0.01, -0.01, 0.01, 0.01] as const, datum: 'sea-level' as const },
    ],
  ] as const)('is tagged at every level the landmark streamer swaps in (%s)', async (_, change) => {
    let now = 0;
    const streamer = new StructureLodStreamer(
      async () => manifest(),
      async (_ref, level) => pool(level.name),
      { clock: () => now, retireObject: retireTerrainObjects },
    );
    const renderers = createWorldgenSemanticRenderers(pack, {
      structures: createStructureIndex({
        format: 'molen/structure-placements@1',
        title: 'Lido',
        entries: [{ ...placement, ...change }],
      }),
      structureObjects: streamer,
      roads: { renderTransportation: false },
      generator: {
        generate: async () => ({
          placements: [],
          records: [],
          stats: emptyWorldgenStats(),
          hash: 'empty',
          skippedByOwnership: 0,
          clippedPieces: 0,
        }),
        dispose() {},
      },
    });
    const root = await renderers.humanFeatures.createTile(
      createEmptyTerrainSemanticTile(),
      context(new AbortController().signal),
    );
    try {
      if (!root) throw new Error('No structure tile');
      expect(waterUnder(root)).toEqual(['skyline:water']);
      // A walker beside the pool: the streamer brings in the closeup.
      now = 2000;
      for (let i = 0; i < 6; i++) {
        streamer.update({ position: [50, 1, 50], verticalFov: 45, viewportHeight: 900 });
        await flush();
        now += 100;
      }
      expect(streamer.levelOf('example.lido')).toBe('closeup');
      expect(waterUnder(root)).toEqual(['closeup:water']);
      // The levels it replaced left the list (retired), not only the tile.
      expect(tagged()).not.toContain('skyline:water');
      renderers.humanFeatures.disposeTile?.(root);
      expect(tagged()).not.toContain('closeup:water');
    } finally {
      renderers.dispose();
      streamer.dispose();
    }
  });
});

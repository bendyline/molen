import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createGroundToneTileEnricher } from '../src/ground-tone-client';
import {
  decodeGroundToneGrid,
  sampleTerrainGroundTone,
  type TerrainGroundTone,
  type TerrainGroundToneGrid,
  terrainGroundTone,
  terrainGroundToneShare,
  withTerrainGroundTone,
} from '../src/ground-tone-grid';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverMesh } from '../src/semantic-client';
import {
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainLandcoverFeature,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

const runs = (values: readonly number[]): number[] => values.flatMap((value) => [1, value]);

/**
 * A document of 2 x 2 cells and its ring: lightness from `light(x, z)` in the world's cells, so
 * two neighboring documents agree wherever they overlap. Brown, a* 4 and b* 20.
 */
function grid(
  x: number,
  z: number,
  light: (x: number, z: number) => number = (cellX) => 40 + cellX,
): TerrainGroundToneGrid {
  const cells = Array.from({ length: 16 }, (_, i) =>
    light(x * 2 + (i % 4) - 1, z * 2 + Math.floor(i / 4) - 1),
  );
  return {
    format: 'molen/ground-tone-grid@1',
    level: 3,
    x,
    z,
    resolution: 2,
    source: 'tone-fixture',
    year: 2025,
    runs: runs(cells),
    a: [16, 54],
    b: [16, 70],
  };
}

const at = (tone: TerrainGroundTone | undefined, u: number, v: number) => {
  if (tone === undefined) throw new Error('expected a tone');
  const rgb: [number, number, number] = [0, 0, 0];
  return { weight: sampleTerrainGroundTone(tone, u, v, rgb), rgb };
};

describe('ground tone grid', () => {
  it('decodes its own format, as a palette holds a color', () => {
    const { width, colors } = decodeGroundToneGrid(grid(2, 4, () => 40));
    expect(width).toBe(4);
    const color = new THREE.Color().setRGB(
      colors[0] as number,
      colors[1] as number,
      colors[2] as number,
      THREE.LinearSRGBColorSpace,
    );
    // Reflectance of L* 40, a* 4, b* 20 is #705b3e; a palette holds it lighter and more colorful,
    // less the yellow and the little red sunlight adds.
    expect(color.getHexString()).toBe('847256');
    expect(() => decodeGroundToneGrid({ ...grid(2, 4), runs: [2, 40] })).toThrow(
      'Incomplete ground tone RLE',
    );
    expect(() => decodeGroundToneGrid({ ...grid(2, 4), resolution: 200 })).toThrow(
      'Invalid ground tone grid',
    );
    expect(() =>
      decodeGroundToneGrid({
        ...grid(2, 4),
        format: 'molen/canopy-grid@1',
      } as unknown as TerrainGroundToneGrid),
    ).toThrow('Invalid ground tone grid');
  });

  it('meets along the edges of tiles and of documents', () => {
    const own = terrainGroundTone({ level: 3, x: 2, z: 4 }, grid(2, 4));
    const next = terrainGroundTone({ level: 3, x: 3, z: 4 }, grid(3, 4));
    const [left, right] = [4, 5].map((x) => terrainGroundTone({ level: 4, x, z: 8 }, grid(2, 4)));
    for (const v of [0, 0.3, 0.5, 0.8, 1]) {
      for (const [a, b] of [
        [at(own, 1, v), at(next, 0, v)],
        [at(left, 1, v), at(right, 0, v)],
        // A finer tile reads the same color its coarser one had.
        [at(left, 0.6, v), at(own, 0.3, v / 2)],
      ] as const) {
        expect(a.weight).toBeCloseTo(b.weight, 5);
        for (let i = 0; i < 3; i++) expect(a.rgb[i]).toBeCloseTo(b.rgb[i] as number, 3);
      }
    }
    expect(terrainGroundTone({ level: 3, x: 3, z: 4 }, grid(2, 4))).toBeUndefined();
    expect(terrainGroundTone({ level: 2, x: 1, z: 2 }, grid(2, 4))).toBeUndefined();
  });

  it('fades out toward ground nobody saw, and says nothing where none was seen', () => {
    // Open ground in the west, woods from cell 5 on.
    const tone = terrainGroundTone(
      { level: 3, x: 2, z: 4 },
      grid(2, 4, (x) => (x < 5 ? 40 : 0)),
    );
    expect(at(tone, 0.25, 0.5).weight).toBeCloseTo(1);
    expect(at(tone, 0.5, 0.5).weight).toBeCloseTo(0.5);
    expect(at(tone, 0.5, 0.5).rgb).toEqual(at(tone, 0.25, 0.5).rgb);
    expect(at(tone, 0.8, 0.5).weight).toBe(0);
    expect(
      terrainGroundTone(
        { level: 3, x: 2, z: 4 },
        grid(2, 4, () => 0),
      ),
    ).toBeUndefined();
  });

  it('rides on the packet and is checked', () => {
    const tile = createEmptyTerrainSemanticTile();
    rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
    const tone = terrainGroundTone({ level: 3, x: 2, z: 4 }, grid(2, 4)) as TerrainGroundTone;
    const toned = withTerrainGroundTone(tile, tone);
    const packet = terrainSemanticTilePacket(toned);
    expect(packet?.groundTone).toBe(tone);
    const received = terrainSemanticTileFromPacket(
      structuredClone(packet as NonNullable<typeof packet>),
    );
    expect(received.groundTone).toEqual(tone);
    expect(() => assertTerrainSemanticTile(toned)).not.toThrow();
    expect(() =>
      assertTerrainSemanticTile({ ...tile, groundTone: { ...tone, colors: [2] } }),
    ).toThrow('groundTone must be a grid of linear colors');
  });

  it('is fetched once a document, and leaves a tile without one alone', async () => {
    const source = {
      urlTemplate: 'https://test.invalid/tone/{z}/{x}/{y}.json',
      level: 3,
      source: 'tone-fixture',
      year: 2025,
    };
    const signal = new AbortController().signal;
    let calls = 0;
    const enrich = createGroundToneTileEnricher(source, undefined, {
      fetch: (async (url: URL) => {
        calls++;
        return url.href.endsWith('/3/2/4.json')
          ? new Response(JSON.stringify(grid(2, 4)))
          : new Response(null, { status: 404 });
      }) as unknown as typeof fetch,
    });
    const tile = createEmptyTerrainSemanticTile();
    setTerrainSemanticTileContentHash(tile, 'base');
    const load = (x: number) =>
      enrich({ load: async () => ({ ...tile }) }).load({ level: 4, x, z: 8 }, signal);
    expect((await load(4))?.groundTone?.columns).toBeGreaterThan(1);
    expect((await load(5))?.groundTone).toBeDefined();
    expect(calls).toBe(1);
    expect((await load(6))?.groundTone).toBeUndefined();
    const hashed = await enrich({ load: async () => tile }).load({ level: 4, x: 4, z: 8 }, signal);
    expect(hashed && terrainSemanticTileContentHash(hashed)).toContain('base|groundTone:');
  });
});

describe('painting with ground tone', () => {
  const context = (): TerrainPyramidTileLayerContext => ({
    address: { level: 3, x: 2, z: 4 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [200, 400],
      chunkSize: 100,
      tileResolution: 9,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
      origin: [200, 400],
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
    origin: [200, 400],
    tileSize: 100,
    signal: new AbortController().signal,
  });
  const colors = { grassland: '#406030', farmland: '#406030', golf_course: '#406030' };
  const paint = (feature: Partial<TerrainLandcoverFeature>, seen: boolean): number[] => {
    const tile = {
      ...createEmptyTerrainSemanticTile(),
      landcover: [
        {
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
          ...feature,
        } as TerrainLandcoverFeature,
      ],
    };
    const tone = terrainGroundTone(
      { level: 3, x: 2, z: 4 },
      grid(2, 4, () => 40),
    ) as TerrainGroundTone;
    const mesh = createLandcoverMesh(seen ? withTerrainGroundTone(tile, tone) : tile, context(), {
      landcoverColors: colors,
    });
    if (!mesh) throw new Error('expected a landcover mesh');
    const color = mesh.geometry.getAttribute('color');
    const read = [color.getX(0), color.getY(0), color.getZ(0)];
    mesh.geometry.dispose();
    return read;
  };

  it('moves a palette color toward the one seen, by its class', () => {
    const [plain, seen] = [false, true].map((on) => paint({ class: 'grassland' }, on));
    const brown = new THREE.Color('#847256').toArray();
    const share = terrainGroundToneShare('grassland');
    for (let i = 0; i < 3; i++) {
      const [from, to] = [plain?.[i] as number, brown[i] as number];
      expect(seen?.[i]).toBeCloseTo(from + (to - from) * share, 2);
    }
    // Watered whatever the country round it, and a wood has no open ground to see.
    expect(terrainGroundToneShare('grass', 'golf_course')).toBeLessThan(share / 2);
    expect(terrainGroundToneShare('forest')).toBe(0);
    expect(terrainGroundToneShare('toString')).toBe(0);
  });

  it('takes a crop half way, so fields keep apart in the color of their country', () => {
    const cultivation = {
      cropId: 'wheat',
      color: '#a09040',
    } as unknown as NonNullable<TerrainLandcoverFeature['cultivation']>;
    const [own, seen] = [false, true].map((on) => paint({ class: 'farmland', cultivation }, on));
    const brown = new THREE.Color('#847256').toArray();
    for (let i = 0; i < 3; i++)
      expect(seen?.[i]).toBeCloseTo(((own?.[i] as number) + (brown[i] as number)) / 2, 2);
  });
});

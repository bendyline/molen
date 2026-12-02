import type { Pack } from '@bendyline/molen-pack';
import {
  createTerrainSemanticObject,
  disposeTerrainSemanticObject,
  packTerrainSemanticTile,
  type TerrainPyramidTileLayerContext,
  terrainSemanticTileFromPacket,
} from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  type TerrainSemanticPolygon,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import type { DataTexture, Mesh, MeshStandardMaterial } from 'three';
import { expect, it, vi } from 'vitest';
import { loadEarthContent } from '../src/client/content';
import {
  readEarthLandcoverPatches,
  withEarthLandcoverPatches,
} from '../src/client/landcover-patches';

const scale = 0.73;
const catalog = { format: 'molen/earth-landcover-patches@1', colors: {}, patches: [] };
const palette = {
  id: 'western-marsh',
  featureId: 52776559772809,
  class: 'wetland',
  bounds: [...worldToWgs84(scale, 199, 501), ...worldToWgs84(scale, 248, 399)],
  color: '#786b45',
};
const rectangle = (
  left: number,
  top: number,
  right: number,
  bottom: number,
): TerrainSemanticPolygon => ({
  outer: [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ],
});

it.each([
  { featureId: undefined },
  { featureId: 2 ** 54 },
  { featureId: ' ' },
  { class: '' },
  { color: 'yellow' },
  { bounds: [...palette.bounds.slice(0, 3), 100] },
  { bounds: [...palette.bounds.slice(0, 2), ...palette.bounds.slice(0, 2)] },
  { detail: [0.5, 1.1] },
])('rejects an invalid native palette (%o)', (invalid) => {
  expect(() =>
    readEarthLandcoverPatches({ ...catalog, nativePalettes: [{ ...palette, ...invalid }] }),
  ).toThrow(/Invalid or duplicate native landcover palette/);
});

it('keeps catalogs without native palettes compatible and rejects duplicate palette IDs', () => {
  expect(readEarthLandcoverPatches(catalog)).toEqual({ colors: {}, patches: [] });
  expect(() =>
    readEarthLandcoverPatches({ ...catalog, nativePalettes: [palette, palette] }),
  ).toThrow(/Invalid or duplicate native landcover palette/);
});

it('loads native palettes from the Earth pack and paints only the exact feature within bounds', async () => {
  const readJson = vi.fn(async () => ({ ...catalog, nativePalettes: [palette] }));
  const pack = {
    manifest: { id: 'molen.earth', provides: { 'landcover-patches': ['terrain/cover.json'] } },
    readJson,
    close: vi.fn(),
  } as unknown as Pack;
  const content = await loadEarthContent([pack], { stylePack: false });
  expect(readJson).toHaveBeenCalledWith('terrain/cover.json');
  const creek = rectangle(0.15, 0.16, 0.36, 0.32);
  const original = createEmptyTerrainSemanticTile();
  original.landcover = [
    {
      id: palette.featureId,
      class: 'wetland',
      subclass: 'saltmarsh',
      density: 0.4,
      polygons: [{ ...rectangle(0, 0, 1, 0.4), holes: [creek.outer] }],
    },
    { id: String(palette.featureId), class: 'wetland', polygons: [rectangle(0, 0.4, 1, 0.7)] },
    { id: palette.featureId, class: 'grass', polygons: [rectangle(0, 0.7, 1, 1)] },
  ];
  original.water = [{ id: 157869083, class: 'water', polygons: [creek] }];
  original.transportation = [
    {
      class: 'path',
      lines: [
        [
          [0, 0.9],
          [1, 0.9],
        ],
      ],
    },
  ];
  const tile = terrainSemanticTileFromPacket(packTerrainSemanticTile(original));
  const snapshot = structuredClone(tile);
  const heightfield = new Heightfield(new Float32Array(9), 3, 3, {
    origin: [200, 400],
    worldSize: [100, 100],
    height: { min: 0, max: 1 },
  });
  const context = {
    origin: [200, 400],
    tileSize: 100,
    surfaceResolution: 3,
    address: { level: 0, x: 0, z: 0 },
    pyramid: { maxLevel: 0 },
    heightfield,
  } as TerrainPyramidTileLayerContext;
  const createTile = vi.fn();
  const adapter = withEarthLandcoverPatches({ createTile }, content.landcoverPatches, scale);
  await adapter.createTile(tile, context);
  const painted = createTile.mock.calls[0]?.[0] as typeof tile;
  expect(tile).toEqual(snapshot);
  expect(painted.water).toBe(tile.water);
  expect(painted.transportation).toBe(tile.transportation);
  expect(painted.landcover[0]).toMatchObject({
    class: 'wetland',
    subclass: 'saltmarsh',
    density: 0.4,
  });
  expect(painted.landcover[0]?.polygons).toBe(tile.landcover[0]?.polygons);
  expect(painted.landcover.slice(1)).toEqual(tile.landcover.slice(1));
  expect(painted.landcover[1]).toBe(tile.landcover[1]);
  expect(painted.landcover[2]).toBe(tile.landcover[2]);
  await adapter.createTile(tile, { ...context, origin: [310, 400] });
  expect(createTile.mock.calls[1]?.[0]).toBe(tile);
  const features = withEarthLandcoverPatches(
    { createTile },
    content.landcoverPatches,
    scale,
    'features',
  );
  await features.createTile(tile, context);
  expect(createTile.mock.calls[2]?.[0]).toBe(tile);

  const workerTile = terrainSemanticTileFromPacket(
    structuredClone(packTerrainSemanticTile(painted)),
  );
  const options = {
    renderWater: false,
    renderTransportation: false,
    landcoverRaster: { size: 32, minDepth: 0, features: false },
    landcoverPaletteAreas: [
      {
        bounds: [199, 399, 301, 501] as const,
        colors: { saltmarsh: '#536840', wetland: '#517033', grass: '#6b764a' },
      },
    ],
  };
  function pixels(from: typeof tile) {
    const mesh = createTerrainSemanticObject(from, context, options);
    const layer = mesh.getObjectByName('semantic:landcover') as Mesh;
    const texture = (layer.material as MeshStandardMaterial).map as DataTexture;
    const data = new Uint8Array(texture.image.data as Uint8Array);
    disposeTerrainSemanticObject(mesh);
    return data;
  }
  const before = pixels(tile);
  const after = pixels(workerTile);
  expect(after).toEqual(pixels(painted));
  const pixel = (data: Uint8Array, u: number, v: number) => {
    const offset = (Math.floor(v * 32) * 32 + Math.floor(u * 32)) * 4;
    return [...data.slice(offset, offset + 4)];
  };
  expect(pixel(after, 0.1, 0.08)).toEqual([0x78, 0x6b, 0x45, 255]);
  expect(pixel(after, 0.8, 0.08)).toEqual(pixel(before, 0.8, 0.08));
  expect(pixel(after, 0.1, 0.52)).toEqual(pixel(before, 0.1, 0.52));
  expect(pixel(after, 0.1, 0.85)).toEqual(pixel(before, 0.1, 0.85));
  expect(pixel(after, 0.25, 0.24)[3]).toBe(0);
});

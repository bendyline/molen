import type { Pack } from '@bendyline/molen-pack';
import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  pointInPolygon,
  type TerrainSemanticRing,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import { expect, it, vi } from 'vitest';
import { loadEarthContent } from '../src/client/content';
import {
  readEarthLandcoverPatches,
  withEarthLandcoverPatches,
} from '../src/client/landcover-patches';

const scale = 0.73;
const outline: TerrainSemanticRing = [
  [30, 10],
  [145, 10],
  [145, 88],
  [30, 88],
];
const doc = {
  format: 'molen/earth-landcover-patches@1',
  colors: { peridotite: '#a77550' },
  patches: [
    {
      id: 'tablelands',
      cover: 'peridotite',
      outline: outline.map(([x, z]) => worldToWgs84(scale, x, z)),
    },
  ],
};
const context = (x: number) =>
  ({
    origin: [x, 0],
    tileSize: 100,
  }) as TerrainPyramidTileLayerContext;

it('reads the optional cover catalog from the Earth pack', async () => {
  const readJson = vi.fn(async () => doc);
  const pack = {
    manifest: { id: 'molen.earth', provides: { 'landcover-patches': ['terrain/cover.json'] } },
    readJson,
    close: vi.fn(),
  } as unknown as Pack;
  const content = await loadEarthContent([pack], { stylePack: false });
  expect(readJson).toHaveBeenCalledWith('terrain/cover.json');
  expect(content.landcoverPatches).toEqual(readEarthLandcoverPatches(doc));
});

it('clips across neighboring tiles and fills bare ground inside a park while preserving native cover', () => {
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    {
      id: 'forest',
      class: 'wood',
      polygons: [
        {
          outer: [
            [0.7, 0.5],
            [0.95, 0.5],
            [0.95, 0.9],
            [0.7, 0.9],
          ],
        },
      ],
    },
    {
      id: 'park',
      class: 'park',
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
  tile.water = [
    {
      id: 'lake',
      polygons: [
        {
          outer: [
            [0.4, 0.2],
            [0.6, 0.2],
            [0.6, 0.4],
            [0.4, 0.4],
          ],
        },
      ],
    },
  ];
  const createTile = vi.fn();
  const renderer = withEarthLandcoverPatches({ createTile }, readEarthLandcoverPatches(doc), scale);
  renderer.createTile(tile, context(0));
  renderer.createTile(tile, context(100));
  renderer.createTile(tile, context(300));

  const west = createTile.mock.calls[0]?.[0] as typeof tile;
  const east = createTile.mock.calls[1]?.[0] as typeof tile;
  const covered = (side: typeof tile, u: number, v: number) =>
    side.landcover.at(-1)?.polygons.some((polygon) => pointInPolygon([u, v], polygon));
  expect(west.landcover.at(-1)).toMatchObject({ class: 'barren', subclass: 'peridotite' });
  expect(covered(west, 0.31, 0.5)).toBe(true);
  expect(covered(west, 0.99, 0.5)).toBe(true);
  expect(covered(east, 0.01, 0.5)).toBe(true);
  expect(covered(east, 0.48, 0.5)).toBe(false);
  expect(covered(west, 0.5, 0.3)).toBe(false);
  expect(covered(west, 0.8, 0.6)).toBe(false);
  expect(west.landcover.slice(0, 2)).toEqual(tile.landcover);
  expect(west.water).toBe(tile.water);
  expect(west.transportation).toBe(tile.transportation);
  expect(createTile.mock.calls[2]?.[0]).toBe(tile);
  expect(tile.landcover).toHaveLength(2);
});

it('fills an otherwise empty local tile and delegates elsewhere', () => {
  const createTile = vi.fn();
  const createEmptyTile = vi.fn();
  const base = { createTile, createEmptyTile };
  expect(withEarthLandcoverPatches(base, undefined, scale)).toBe(base);
  const renderer = withEarthLandcoverPatches(base, readEarthLandcoverPatches(doc), scale);
  renderer.createEmptyTile?.(context(0));
  renderer.createEmptyTile?.(context(300));
  expect(createTile.mock.calls[0]?.[0].landcover).toHaveLength(1);
  expect(createEmptyTile).toHaveBeenCalledOnce();
});

it('overlays specified cover classes while preserving other physical cover', () => {
  const tile = createEmptyTerrainSemanticTile();
  const reserve = {
    outer: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ] as TerrainSemanticRing,
  };
  const grove = {
    outer: [
      [0.7, 0.5],
      [0.9, 0.5],
      [0.9, 0.7],
      [0.7, 0.7],
    ] as TerrainSemanticRing,
  };
  tile.landcover = [
    { id: 'reserve', class: 'nature_reserve', polygons: [reserve] },
    { id: 'lawn', class: 'grass', polygons: [reserve] },
    { id: 'grove', class: 'wood', polygons: [grove] },
  ];
  const createTile = vi.fn();
  const configured = {
    ...doc,
    patches: doc.patches.map((patch) => ({
      ...patch,
      overlapClasses: ['grass', 'nature_reserve'],
    })),
  };
  withEarthLandcoverPatches({ createTile }, readEarthLandcoverPatches(doc), scale).createTile(
    tile,
    context(0),
  );
  withEarthLandcoverPatches(
    { createTile },
    readEarthLandcoverPatches(configured),
    scale,
  ).createTile(tile, context(0));
  expect(createTile.mock.calls[0]?.[0]).toBe(tile);
  const edited = createTile.mock.calls[1]?.[0] as typeof tile;
  expect(edited.landcover.slice(0, 3)).toEqual(tile.landcover);
  const cover = edited.landcover.find((feature) => feature.id === 'earth-cover:tablelands');
  expect(cover?.polygons.some((polygon) => pointInPolygon([0.5, 0.5], polygon))).toBe(true);
  expect(cover?.polygons.some((polygon) => pointInPolygon([0.8, 0.6], polygon))).toBe(false);
});

it('rejects missing palette colors, duplicate IDs, and degenerate outlines', () => {
  const [patch] = doc.patches;
  if (!patch) throw new Error('Expected a test patch');
  expect(() => readEarthLandcoverPatches({ ...doc, colors: {} })).toThrow('Invalid');
  expect(() => readEarthLandcoverPatches({ ...doc, patches: [patch, patch] })).toThrow('duplicate');
  expect(() =>
    readEarthLandcoverPatches({
      ...doc,
      patches: [
        {
          ...patch,
          outline: [
            [0, 0],
            [1, 1],
          ],
        },
      ],
    }),
  ).toThrow('Invalid');
});

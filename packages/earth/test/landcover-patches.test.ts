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
  earthLandcoverPalettes,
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

it('limits historical paving and vegetation to the same viewing dates as the exhibit', () => {
  const patch = {
    ...doc.patches[0],
    validFrom: '2012-05-17',
    validUntil: '2012-05-18',
    vegetation: { kind: 'authored' },
  };
  const catalog = readEarthLandcoverPatches({ ...doc, patches: [patch] });
  for (const layer of ['landcover', 'features'] as const) {
    const renderer = { createTile: vi.fn() };
    for (const date of [undefined, '2012-05-16', '2012-05-18']) {
      expect(withEarthLandcoverPatches(renderer, catalog, scale, layer, date)).toBe(renderer);
    }
    const active = withEarthLandcoverPatches(renderer, catalog, scale, layer, '2012-05-17');
    active.createTile(createEmptyTerrainSemanticTile(), context(0));
    expect(renderer.createTile.mock.calls[0]?.[0].landcover).toContainEqual(
      expect.objectContaining({ subclass: 'peridotite' }),
    );
  }
});

it('rejects incomplete, reversed and invalid landcover dates', () => {
  for (const dates of [
    { validFrom: '2012-05-17' },
    { validUntil: '2012-05-18' },
    { validFrom: '2012-05-18', validUntil: '2012-05-17' },
    { validFrom: '2012-02-30', validUntil: '2012-05-18' },
  ]) {
    expect(() =>
      readEarthLandcoverPatches({ ...doc, patches: [{ ...doc.patches[0], ...dates }] }),
    ).toThrow(/landcover patch/);
  }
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

it('leaves a patch off a tile so coarse that it would be less than a pixel there', () => {
  // The coarsest ground tile spans the planet, so it overlaps every patch in the catalog. Laying
  // each one on it meant clipping it out of all that tile's cover, for nothing anyone could see.
  const createTile = vi.fn();
  const renderer = withEarthLandcoverPatches(
    { createTile, createEmptyTile: vi.fn() },
    readEarthLandcoverPatches(doc),
    scale,
  );
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    {
      id: 'continent',
      class: 'grass',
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
  // The patch is 115 by 78; on a tile 200,000 across it is a two-thousandth of the side.
  const far = { origin: [-100_000, -100_000], tileSize: 200_000 } as TerrainPyramidTileLayerContext;
  renderer.createTile(tile, far);
  expect(createTile).toHaveBeenLastCalledWith(tile, far);
  // On a tile a hundred times its size, it is still there (over bare ground: mapped cover
  // shows through a patch).
  const near = { origin: [-5000, -5000], tileSize: 10_000 } as TerrainPyramidTileLayerContext;
  const bare = createEmptyTerrainSemanticTile();
  renderer.createTile(bare, near);
  const drawn = createTile.mock.calls.at(-1)?.[0];
  expect(drawn).not.toBe(bare);
  expect(drawn.landcover.map((feature: { id?: unknown }) => feature.id)).toContain(
    'earth-cover:tablelands',
  );
});

it('omits only the authored tree stand-in within its patch from the landcover layer', () => {
  const tile = createEmptyTerrainSemanticTile();
  tile.pois = [
    { id: 1, class: 'tree', point: [0.6, 0.5] },
    { id: 2, class: 'tree', point: [0.1, 0.5] },
    { id: 3, class: 'tree', point: [0.7, 0.5] },
    { id: 1, class: 'fountain', point: [0.6, 0.5] },
  ];
  const patch = { ...doc.patches[0], suppressTreeIds: [1, 2] };
  expect(() => readEarthLandcoverPatches({ ...doc, patches: [patch] })).toThrow();
  const catalog = readEarthLandcoverPatches({
    ...doc,
    patches: [{ ...patch, vegetation: { kind: 'authored' } }],
  });
  const createTile = vi.fn();
  withEarthLandcoverPatches({ createTile }, catalog, scale).createTile(tile, context(0));
  withEarthLandcoverPatches({ createTile }, catalog, scale, 'features').createTile(
    tile,
    context(0),
  );
  withEarthLandcoverPatches({ createTile }, catalog, scale).createTile(tile, context(300));
  expect(createTile.mock.calls[0]?.[0].pois).toEqual(tile.pois.slice(1));
  expect(createTile.mock.calls[1]?.[0].pois).toBe(tile.pois);
  expect(createTile.mock.calls[2]?.[0]).toBe(tile);
  expect(tile.pois).toHaveLength(4);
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

it('lies over cover that was only read from imagery', () => {
  const tile = createEmptyTerrainSemanticTile();
  const whole = {
    outer: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ] as TerrainSemanticRing,
  };
  const grassland = { id: 'cells', class: 'grassland', polygons: [whole] };
  const createTile = vi.fn();
  const renderer = withEarthLandcoverPatches({ createTile }, readEarthLandcoverPatches(doc), scale);
  // The same cover from the map keeps its place; classified from imagery it gives way.
  renderer.createTile({ ...tile, landcover: [grassland] }, context(0));
  renderer.createTile(
    { ...tile, landcover: [{ ...grassland, evidence: 'classified' }] },
    context(0),
  );
  const covers = createTile.mock.calls.map(([drawn]) =>
    (drawn as typeof tile).landcover.find((feature) => feature.id === 'earth-cover:tablelands'),
  );
  expect(covers[0]).toBeUndefined();
  expect(covers[1]?.polygons.some((polygon) => pointInPolygon([0.5, 0.5], polygon))).toBe(true);
});

it('reaches past the edge of a tile it crosses, so the edge is not softened', () => {
  const createTile = vi.fn();
  withEarthLandcoverPatches({ createTile }, readEarthLandcoverPatches(doc), scale).createTile(
    createEmptyTerrainSemanticTile(),
    context(0),
  );
  const drawn = createTile.mock.calls[0]?.[0] as ReturnType<typeof createEmptyTerrainSemanticTile>;
  const patch = drawn.landcover.find((feature) => feature.id === 'earth-cover:tablelands');
  const reach = Math.max(...(patch?.polygons ?? []).flatMap(({ outer }) => outer.map(([x]) => x)));
  expect(reach).toBeGreaterThan(1.03);
  expect(reach).toBeLessThan(1.3);
});

it('gives the cliffs of a bare rock patch the color of the rock', () => {
  const createTile = vi.fn();
  const rock = { ...doc, patches: doc.patches.map((patch) => ({ ...patch, rock: 'smooth' })) };
  for (const catalog of [doc, rock])
    withEarthLandcoverPatches({ createTile }, readEarthLandcoverPatches(catalog), scale).createTile(
      createEmptyTerrainSemanticTile(),
      context(0),
    );
  const [plain, stone] = createTile.mock.calls.map(([drawn]) =>
    (drawn as ReturnType<typeof createEmptyTerrainSemanticTile>).landcover.at(-1),
  );
  const cover = stone?.subclass as string;
  const color = (doc.colors as Record<string, string>)[cover];
  expect(plain?.landcoverPaletteAreas).toBeUndefined();
  expect(stone?.landcoverPaletteAreas?.[0]?.colors).toEqual({ [cover]: color, bare_rock: color });
  expect(() =>
    readEarthLandcoverPatches({
      ...doc,
      patches: doc.patches.map((patch) => ({ ...patch, rock: true })),
    }),
  ).toThrow(/Earth landcover patch/);
});

it('sends planted plots to both render layers and replaces only the overlapping garden cover', () => {
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    {
      id: 'garden',
      class: 'garden',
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
      id: 'pool',
      polygons: [
        {
          outer: [
            [0.45, 0.3],
            [0.55, 0.3],
            [0.55, 0.5],
            [0.45, 0.5],
          ],
        },
      ],
    },
  ];
  const native = structuredClone(tile);
  const chart = {
    ...doc,
    colors: { ...doc.colors, citrus: '#849454' },
    patches: [
      ...doc.patches,
      {
        id: 'citrus-grove',
        cover: 'citrus',
        outline: outline.map(([x, z]) => worldToWgs84(scale, x, z)),
        overlapClasses: ['garden'],
        vegetation: { kind: 'orchard', crop: 'citrus', rowAngle: 31 },
      },
    ],
  };
  const catalog = readEarthLandcoverPatches(chart);
  const createTile = vi.fn();
  const renderer = withEarthLandcoverPatches({ createTile }, catalog, scale, 'features');
  renderer.createTile(tile, context(0));
  renderer.createTile(tile, context(100));
  const west = createTile.mock.calls[0]?.[0] as typeof tile;
  const east = createTile.mock.calls[1]?.[0] as typeof tile;
  const [garden, orchard] = west.landcover;
  expect(orchard).toMatchObject({
    class: 'orchard',
    subclass: 'citrus',
    crop: 'citrus',
    agriculture: { fieldId: 'earth-cover:citrus-grove', rowAngle: 31 },
  });
  expect(east.landcover.at(-1)?.agriculture).toEqual(orchard?.agriculture);
  expect(orchard?.polygons.some((polygon) => pointInPolygon([0.4, 0.65], polygon))).toBe(true);
  expect(orchard?.polygons.some((polygon) => pointInPolygon([0.5, 0.4], polygon))).toBe(false);
  expect(garden?.polygons.some((polygon) => pointInPolygon([0.4, 0.65], polygon))).toBe(false);
  expect(garden?.polygons.some((polygon) => pointInPolygon([0.15, 0.65], polygon))).toBe(true);
  expect(west.water).toBe(tile.water);
  expect(west.transportation).toBe(tile.transportation);
  expect(tile).toEqual(native);
});

it('keeps authored fields on stock terrain without inferred crops in either semantic layer', () => {
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    {
      id: 21,
      class: 'farmland',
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
    {
      id: 22,
      class: 'farmland',
      // This surveyed edge meets the patch edge, within vector coordinate rounding.
      polygons: [
        {
          outer: [
            [0.2999999999999, 0.2],
            [0.75, 0.2],
            [0.75, 0.7],
            [0.2999999999999, 0.7],
          ],
        },
      ],
    },
  ];
  const chart = readEarthLandcoverPatches({
    ...doc,
    colors: { tilled_soil: '#786752' },
    patches: [
      {
        ...doc.patches[0],
        id: 'hop-field',
        cover: 'tilled_soil',
        overlapClasses: ['farmland'],
        vegetation: { kind: 'authored' },
      },
    ],
  });
  for (const layer of ['landcover', 'features'] as const) {
    const createTile = vi.fn();
    const renderer = withEarthLandcoverPatches({ createTile }, chart, scale, layer);
    renderer.createTile(tile, context(0));
    renderer.createTile(tile, context(300));
    const edited = createTile.mock.calls[0]?.[0] as typeof tile;
    const [field, soil] = edited.landcover;
    const contains = (feature: typeof soil, point: [number, number]) =>
      feature?.polygons.some((polygon) => pointInPolygon(point, polygon));
    expect(soil).toMatchObject({
      id: 'earth-cover:hop-field',
      class: 'barren',
      subclass: 'tilled_soil',
    });
    expect(soil?.agriculture).toBeUndefined();
    expect(contains(soil, [0.65, 0.5])).toBe(true);
    expect(contains(field, [0.65, 0.5])).toBe(false);
    expect(contains(field, [0.15, 0.5])).toBe(true);
    expect(field?.id).toBe(21);
    expect(edited.landcover.some(({ id }) => id === 22)).toBe(false);
    expect(edited.buildings).toBe(tile.buildings);
    expect(edited.water).toBe(tile.water);
    expect(edited.transportation).toBe(tile.transportation);
    expect(createTile.mock.calls[1]?.[0]).toBe(tile);
  }
  expect(tile.landcover).toHaveLength(2);
});

it('ends a patch on its outline only where it asks for a crisp edge', () => {
  const draw = (edge?: string) => {
    const createTile = vi.fn();
    withEarthLandcoverPatches(
      { createTile },
      readEarthLandcoverPatches({
        ...doc,
        patches: [{ ...doc.patches[0], ...(edge === undefined ? {} : { edge }) }],
      }),
      scale,
    ).createEmptyTile?.(context(0));
    return (createTile.mock.calls[0]?.[0] as ReturnType<typeof createEmptyTerrainSemanticTile>)
      .landcover[0];
  };
  expect(draw('crisp')).toMatchObject({ edge: 'crisp' });
  expect(draw()).not.toHaveProperty('edge');
  expect(() => draw('soft')).toThrow('Invalid or duplicate Earth landcover patch');
});

it('keeps the patches’ own colors under a style’s palette, in its biomes too', () => {
  const style = {
    landcover: { grass: '#6f8a4f' },
    landcoverByBiome: [{ biomes: [13], landcover: { park: '#7d8c55' } }],
  };
  const palettes = earthLandcoverPalettes(readEarthLandcoverPatches(doc), style);
  expect(palettes.landcoverColors).toEqual({ peridotite: '#a77550', grass: '#6f8a4f' });
  expect(palettes.landcoverColorsByBiome).toEqual([
    { biomes: [13], colors: { peridotite: '#a77550', park: '#7d8c55' } },
  ]);
  expect(earthLandcoverPalettes(undefined, style)).toEqual({
    landcoverColors: style.landcover,
    landcoverColorsByBiome: [{ biomes: [13], colors: { park: '#7d8c55' } }],
  });
  expect(earthLandcoverPalettes(undefined, undefined)).toEqual({});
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

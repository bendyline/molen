/** Merged street blocks are cut into house plots; what is one building stays one. */
import {
  createEmptyTerrainSemanticTile,
  pointInPolygon,
  polygonArea,
  type TerrainBuildingFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  type BlockPlotOptions,
  divideBlocks,
  isBlockPlot,
  plotsOf,
} from '../src/kernel/block-plots';
import { identityFor } from '../src/kernel/building-identity';
import { seamEdgesOf } from '../src/kernel/tile-edges';
import { CORE_SETTING } from '../src/kernel/town-setting';

const SIZE = 800;
type Point = [number, number];
/** A ring in meters, as the tile's coordinates. */
const ring = (points: readonly Point[]): TerrainSemanticPoint[] =>
  points.map(([x, z]) => [x / SIZE, z / SIZE]);
/** A merged row of houses 70 m long: a front with a jog where every house ends. */
const row = (x: number, z: number): Point[] => {
  const front: Point[] = [];
  for (let house = 0; house < 7; house++) {
    const step = house % 2 === 0 ? 0 : 1.2;
    front.push([x + house * 10, z + step], [x + house * 10 + 10, z + step]);
  }
  return [...front, [x + 70, z + 16], [x, z + 16]];
};
const block = (
  outer: readonly Point[],
  extra: Partial<TerrainBuildingFeature> = {},
  holes: readonly (readonly Point[])[] = [],
): TerrainBuildingFeature => ({
  id: 7,
  class: 'building',
  polygons: [{ outer: ring(outer), ...(holes.length > 0 ? { holes: holes.map(ring) } : {}) }],
  ...extra,
});
const tileOf = (...buildings: TerrainBuildingFeature[]): TerrainSemanticTile => ({
  ...createEmptyTerrainSemanticTile(),
  buildings,
});
const OPTIONS: BlockPlotOptions = {
  size: SIZE,
  buffer: 1 / 64,
  settingAt: () => CORE_SETTING,
  storeyCeiling: 5,
};
const plots = (tile: TerrainSemanticTile, options: Partial<BlockPlotOptions> = {}) =>
  divideBlocks(tile, { ...OPTIONS, ...options }).buildings.filter(isBlockPlot);
const areaOf = (feature: TerrainBuildingFeature) =>
  feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0) * SIZE * SIZE;
/** Seventy meters square round a court. */
const COURT: [Point[], Point[]] = [
  [
    [300, 300],
    [370, 300],
    [370, 370],
    [300, 370],
  ],
  [
    [325, 325],
    [325, 345],
    [345, 345],
    [345, 325],
  ],
];
/** A house in the middle of the row at 300, 300. */
const HOUSE: Point[] = [
  [320, 302],
  [340, 302],
  [340, 314],
  [320, 314],
];

describe('block plots', () => {
  it('cuts a merged row where its houses end, and keeps every square meter', () => {
    const tile = tileOf(block(row(300, 300)));
    const found = plots(tile);
    expect(found.length).toBeGreaterThanOrEqual(4);
    const whole = areaOf(tile.buildings[0] as TerrainBuildingFeature);
    expect(found.reduce((sum, plot) => sum + areaOf(plot), 0)).toBeCloseTo(whole, 1);
    // Cuts fall on the jogs, which stand every ten meters.
    for (const plot of found)
      for (const [u] of plot.polygons[0]?.outer ?? []) {
        const at = (u * SIZE - 300) / 10;
        expect(Math.abs(at - Math.round(at))).toBeLessThan(1e-6);
      }
  });

  it('gives each plot its own identity and leaves the map its record', () => {
    const tile = tileOf(block(row(300, 300)));
    const geom = { level: 15, x: 0, z: 0, originX: 0, originZ: 0, size: SIZE, metersPerUnit: 1 };
    const names = plots(tile).map((plot) =>
      identityFor(plot, 0, [], { ...geom, levelBelowMax: 0 }),
    );
    expect(new Set(names).size).toBe(names.length);
    expect(tile.buildings).toHaveLength(1);
    expect(plots(tile)).toEqual(plots(tile));
  });

  it('cuts a block round its court, keeping what fronts neither street nor court low', () => {
    const [outer, court] = COURT;
    const found = plots(tileOf(block(outer, {}, [court])));
    expect(found.length).toBeGreaterThan(10);
    expect(found.every((plot) => (plot.polygons[0]?.holes ?? []).length === 0)).toBe(true);
    const solid = plots(tileOf(block(outer)));
    const back = solid.filter((plot) => plot.tags?.['molen:block_plot'] === 'back');
    expect(back.length).toBeGreaterThan(0);
    expect(back.length).toBeLessThan(solid.length / 2);
    for (const plot of back) expect(plot.levels).toBeLessThanOrEqual(2);
  });

  it('cuts a block round the houses mapped inside it, and reads what stands in them as theirs', () => {
    const tile = {
      ...tileOf(block(row(300, 300)), block(HOUSE, { id: 8 })),
      pois: [{ id: 'p', class: 'school', point: [330 / SIZE, 308 / SIZE] as TerrainSemanticPoint }],
    };
    const found = plots(tile);
    expect(found.length).toBeGreaterThanOrEqual(4);
    expect(found.every(({ id }) => id === 7)).toBe(true);
    const whole = areaOf(tile.buildings[0] as TerrainBuildingFeature);
    expect(found.reduce((sum, plot) => sum + areaOf(plot), 0)).toBeCloseTo(
      whole - areaOf(tile.buildings[1] as TerrainBuildingFeature),
      1,
    );
    // The house stands as it is mapped, on ground no plot takes.
    expect(divideBlocks(tile, OPTIONS).buildings).toContain(tile.buildings[1]);
    for (const { polygons } of found)
      expect(polygons.some((polygon) => pointInPolygon([330 / SIZE, 308 / SIZE], polygon))).toBe(
        false,
      );
  });

  it('cuts blocks with a floor count where the town is mapped by the block', () => {
    // Ten ragged blocks of 4 floors, 70 by 25 m, and one of 9.
    const blocks = Array.from({ length: 11 }, (_, i) => {
      const at: [number, number] = [60 + (i % 5) * 140, 100 + Math.floor(i / 5) * 200];
      const front = row(...at).slice(0, -2);
      return block([...front, [at[0] + 70, at[1] + 25], [at[0], at[1] + 25]], {
        id: 20 + i,
        height: i === 10 ? 31.5 : 14,
        levels: i === 10 ? 9 : 4,
      });
    });
    const found = plots(tileOf(...blocks));
    expect(new Set(found.map(({ id }) => id))).toEqual(
      new Set(blocks.slice(0, 10).map((b) => b.id)),
    );
    const fronts = found.filter((plot) => plot.tags?.['molen:block_plot'] === 'front');
    // The block's height, or a floor less; both told, so they agree.
    expect(new Set(fronts.map(({ height, levels }) => `${levels}:${height}`))).toEqual(
      new Set(['4:14', '3:10.5']),
    );
    // Among as much again of single houses, the same outlines are large buildings.
    const houses = Array.from({ length: 600 }, (_, i) => {
      const [x, z] = [10 + (i % 60) * 12, 560 + Math.floor(i / 60) * 12];
      return block(
        [
          [x, z],
          [x + 10, z],
          [x + 10, z + 10],
          [x, z + 10],
        ],
        { id: 100 + i },
      );
    });
    expect(plots(tileOf(...blocks, ...houses))).toEqual([]);
  });

  it("cuts to the size of the neighbours' houses", () => {
    const [outer] = COURT;
    const neighbours = (side: number) =>
      Array.from({ length: 12 }, (_, i) =>
        block(
          [
            [20 + i * 40, 20],
            [20 + i * 40 + side, 20],
            [20 + i * 40 + side, 20 + side],
            [20 + i * 40, 20 + side],
          ],
          { id: 100 + i },
        ),
      );
    const small = plots(tileOf(block(outer), ...neighbours(10))).length;
    const large = plots(tileOf(block(outer), ...neighbours(20))).length;
    expect(small).toBeGreaterThan(large * 1.8);
  });

  it.each<[string, TerrainSemanticTile, Partial<BlockPlotOptions>?]>([
    ['a named building', tileOf(block(row(300, 300), { name: 'Town Hall' }))],
    ['a measured building', tileOf(block(row(300, 300), { height: 14 }))],
    ['a church', tileOf(block(row(300, 300), { subclass: 'church' }))],
    ['a building in the country', tileOf(block(row(300, 300))), { settingAt: () => undefined }],
    ['a block of a town of towers', tileOf(block(row(300, 300))), { storeyCeiling: 14 }],
    [
      'a plain rectangle a large building may have',
      tileOf(
        block([
          [300, 300],
          [345, 300],
          [345, 330],
          [300, 330],
        ]),
      ),
    ],
    [
      'an outline grouping mapped houses',
      tileOf(
        block(row(300, 300)),
        block(
          [
            [300, 303],
            [340, 303],
            [340, 316],
            [300, 316],
          ],
          { id: 8 },
        ),
        block(
          [
            [340, 303],
            [368, 303],
            [368, 316],
            [340, 316],
          ],
          { id: 9 },
        ),
      ),
    ],
    [
      'an outline with a part mapped inside',
      tileOf(block(row(300, 300)), block(HOUSE, { id: 8, class: 'building_part' })),
    ],
    ['a mapped part of a building', tileOf(block(row(300, 300), { class: 'building_part' }))],
    [
      "an outline on another building's ground",
      tileOf(
        block(row(300, 300)),
        block(
          [
            [240, 290],
            [420, 290],
            [420, 440],
            [240, 440],
          ],
          { id: 8, height: 18, subclass: 'civic' },
        ),
      ),
    ],
    [
      'a school found inside',
      {
        ...tileOf(block(row(300, 300))),
        pois: [{ id: 'p', class: 'school', point: [335 / SIZE, 308 / SIZE] }],
      },
    ],
    [
      'a mill on industrial land',
      {
        ...tileOf(block(row(300, 300))),
        landcover: [
          {
            id: 'l',
            class: 'industrial',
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
        ],
      },
    ],
  ])('leaves %s whole', (_, tile, options) => {
    expect(plots(tile, options)).toEqual([]);
  });

  it('draws a block across a tile edge from one tile alone', () => {
    // 45 m of the row lie in this tile and 25 m in the next, whose edge is 800 m east.
    const here = plots(tileOf(block(row(755, 300))));
    const there = plots(tileOf(block(row(755 - 800, 300))));
    expect(here.length).toBeGreaterThan(3);
    expect(there).toEqual([]);
  });

  it('cuts a block no tile holds whole up to the edge from both, closed along it', () => {
    // 200 m of block, 100 m to a side, each tile's copy clipped at the archive's buffer.
    const reach = SIZE / 64;
    const slab = (from: number, to: number): Point[] => [
      [from, 300],
      [to, 300],
      [to, 340],
      [from, 340],
    ];
    const west = plots(tileOf(block(slab(SIZE - 100, SIZE + reach))));
    const east = plots(tileOf(block(slab(-reach, 100))));
    for (const [side, edge] of [
      [west, SIZE],
      [east, 0],
    ] as const) {
      expect(side.length).toBeGreaterThan(8);
      expect(side.reduce((sum, plot) => sum + areaOf(plot), 0)).toBeCloseTo(100 * 40, 1);
      const seams = side.flatMap((plot) => {
        const outer = plot.polygons[0]?.outer ?? [];
        return seamEdgesOf(outer).map((index) => {
          const a = outer[index] as TerrainSemanticPoint;
          const b = outer[(index + 1) % outer.length] as TerrainSemanticPoint;
          expect(a[0] * SIZE).toBeCloseTo(edge, 6);
          return Math.abs(b[1] - a[1]) * SIZE;
        });
      });
      expect(seams.reduce((sum, length) => sum + length, 0)).toBeCloseTo(40, 6);
    }
  });

  it('takes no direction from the edge of the tile', () => {
    // A rounded block cut by the edge for 67 m, its longest true wall 28 m at 30 degrees.
    const side: Point[] = [[0, 300]];
    for (const [turn, length] of [
      [30, 28],
      [50, 12],
      [75, 12],
      [100, 12],
      [130, 12],
    ] as const) {
      const [x, z] = side.at(-1) as Point;
      const angle = (turn * Math.PI) / 180;
      side.push([x + length * Math.cos(angle), z + length * Math.sin(angle)]);
    }
    side.push([0, 367]);
    /** How far a first cut strays from the block's own wall, degrees off square with it. */
    const stray = (seam?: number): number => {
      const found = plotsOf([side], 900, 3, seam);
      expect(found.length).toBeGreaterThan(1);
      const outline = { outer: ring(side) };
      /** Whether a point stands well inside the block: the middle of a cut does, of a wall not. */
      const inside = ([x, z]: Point): boolean =>
        [-1, 1].every((d) =>
          [
            [x + d, z],
            [x, z + d],
          ].every(([u = 0, v = 0]) => pointInPolygon([u / SIZE, v / SIZE], outline)),
        );
      const cut = found
        .flatMap(([outer = []]) =>
          outer.map((a, index) => [a, outer[(index + 1) % outer.length]] as [Point, Point]),
        )
        .find(([a, b]) => inside([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
      if (cut === undefined) throw new Error('no cut');
      const turn = (Math.atan2(cut[1][1] - cut[0][1], cut[1][0] - cut[0][0]) * 180) / Math.PI;
      const off = (((turn - 30) % 90) + 90) % 90;
      return Math.min(off, 90 - off);
    };
    expect(stray(SIZE)).toBeLessThan(0.01);
    expect(stray()).toBeGreaterThan(20);
  });

  it('leaves no sliver', () => {
    const wedge: Point[] = [
      [0, 0],
      [90, 0],
      [84, 12],
      [40, 22],
      [22, 40],
      [12, 84],
      [0, 90],
    ];
    for (let seed = 0; seed < 40; seed++)
      for (const plot of plotsOf([wedge], 150, seed))
        expect(
          polygonArea({ outer: plot[0] as Point[], holes: plot.slice(1) }),
        ).toBeGreaterThanOrEqual(45);
  });
});

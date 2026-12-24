import { describe, expect, it } from 'vitest';
import {
  decodeCoverGrid,
  TERRAIN_COVER_CLASSES,
  type TerrainCoverGrid,
  terrainCoverFeatures,
} from '../src/cover-grid';
import { withTerrainDryBeds } from '../src/dry-beds';
import { polygonPointTest } from '../src/polygon';
import type { TerrainSemanticTile, TerrainWaterFeature } from '../src/semantic-types';

/** A level-11 document of 64 cells whose class is asked cell by cell ('' is water or unnamed). */
function document(classAt: (x: number, z: number) => string, resolution = 64): TerrainCoverGrid {
  const runs: number[] = [];
  for (let z = 0; z < resolution; z++)
    for (let x = 0; x < resolution; x++)
      runs.push(1, TERRAIN_COVER_CLASSES.indexOf(classAt(x, z) as never));
  return {
    format: 'molen/cover-grid@1',
    level: 11,
    x: 1507,
    z: 878,
    resolution,
    source: 'test-cover',
    year: 2021,
    runs,
  };
}

/** A river down the tile between two eastings, in tile units. */
const river = (west: number, east: number, more: Partial<TerrainWaterFeature> = {}) =>
  ({
    id: 'falgu',
    class: 'river',
    polygons: [
      {
        outer: [
          [west, -0.02],
          [east, -0.02],
          [east, 1.02],
          [west, 1.02],
        ],
      },
    ],
    ...more,
  }) as TerrainWaterFeature;
const tileOf = (...water: TerrainWaterFeature[]): TerrainSemanticTile =>
  ({
    landcover: [],
    transportation: [],
    water,
    buildings: [],
    pois: [],
  }) as unknown as TerrainSemanticTile;
const holds = (
  features: readonly { polygons?: readonly unknown[] }[],
  u: number,
  v: number,
): boolean =>
  features.some((feature) =>
    (feature.polygons ?? []).some((polygon) => polygonPointTest(polygon as never)([u, v])),
  );
const over = { level: 11, x: 1507, z: 878 };
const carve = (tile: TerrainSemanticTile, doc: TerrainCoverGrid, address = over) =>
  withTerrainDryBeds(tile, address, doc, decodeCoverGrid(doc));

describe('dry riverbeds', () => {
  // Fields both sides of a river 12 cells wide (columns 20–32) whose west half is sand.
  const halfDry = document((x) =>
    x >= 26 && x < 32 ? '' : x >= 20 && x < 26 ? 'barren' : 'grassland',
  );
  const bed = river(20 / 64, 32 / 64);

  it('takes the sand a classification sees out of the river and leaves its channel', () => {
    const tile = tileOf(bed);
    const carved = carve(tile, halfDry);
    for (const v of [0.2, 0.5, 0.8]) {
      expect(holds(carved.water, 23 / 64, v)).toBe(false);
      expect(holds(carved.water, 29 / 64, v)).toBe(true);
      expect(holds(carved.landcover, 23 / 64, v)).toBe(true);
      expect(holds(carved.landcover, 29 / 64, v)).toBe(false);
      // Only the bed is laid: the fields beside it are the map's and the classification's.
      expect(holds(carved.landcover, 15 / 64, v)).toBe(false);
    }
    expect(carved.landcover.map((feature) => feature.class)).toEqual(['sand']);
    // Mapped ground, not a classification: the tile still takes the grid's own cover beneath it.
    expect(carved.landcover[0]?.evidence).toBeUndefined();
    expect(tile.water).toEqual([bed]);
  });

  it('keeps no moat of water along the dry bank', () => {
    const carved = carve(tileOf(bed), halfDry);
    for (let j = 1; j < 40; j++) expect(holds(carved.water, 20.4 / 64, j / 40)).toBe(false);
  });

  it('shows the cover beneath where grass grows on the bed', () => {
    const doc = document((x) => (x >= 26 && x < 32 ? '' : 'grassland'));
    const carved = carve(tileOf(bed), doc);
    expect(holds(carved.water, 23 / 64, 0.5)).toBe(false);
    expect(carved.landcover).toEqual([]);
    expect(terrainCoverFeatures(over, doc).length).toBeGreaterThan(0);
  });

  it('drops a river that is dry from bank to bank, and the line down its bed', () => {
    const doc = document(() => 'barren');
    // A brook that comes in from the west and runs on down the bed.
    const line = [
      [0.1, 0.4],
      [0.2, 0.4],
      [0.4, 0.5],
      [0.4, 0.8],
      [0.4, 1],
    ] as [number, number][];
    // The same river over the middle of a finer tile, a quarter of the document across.
    const inner = { level: 13, x: 1507 * 4 + 1, z: 878 * 4 + 1 };
    expect(carve(tileOf(bed), doc, inner).water).toEqual([]);
    const lined = tileOf({ ...bed, lines: [line] } as TerrainWaterFeature);
    const kept = carve(lined, doc, inner).water;
    expect(kept).toHaveLength(1);
    expect(kept[0]?.polygons).toBeUndefined();
    // As far as the bed, and no canal over the sand.
    expect(kept[0]?.lines).toEqual([line.slice(0, 3)]);
    // A river with water in it keeps its line whole.
    const wet = document((x) => (x >= 20 && x < 32 ? '' : 'farmland'));
    expect(carve(lined, wet)).toBe(lined);
  });

  it('leaves a full river, a narrow one, a lake and a tile without the grid as mapped', () => {
    const wet = document((x) => (x >= 20 && x < 32 ? '' : 'farmland'));
    const full = tileOf(bed);
    expect(carve(full, wet)).toBe(full);
    // A cell's width of river holds no whole cell, so nothing says what is in it.
    const narrow = tileOf(river(22.5 / 64, 23.6 / 64));
    expect(carve(narrow, halfDry)).toBe(narrow);
    const lake = tileOf(river(20 / 64, 32 / 64, { class: 'lake' }));
    expect(carve(lake, halfDry)).toBe(lake);
    expect(carve(full, halfDry, { level: 10, x: 753, z: 439 })).toBe(full);
    expect(carve(full, halfDry, { level: 11, x: 3, z: 3 })).toBe(full);
  });

  it('asks as much bed round what it sees of a fine document as of a coarse one', () => {
    // Crowns over a river 1.7 fine cells wide, less than one coarse cell.
    const woods = document(() => 'forest', 512);
    const narrow = tileOf(river(100.2 / 512, 101.9 / 512));
    expect(carve(narrow, woods)).toBe(narrow);
    const wide = carve(tileOf(river(100 / 512, 104 / 512)), woods);
    expect(holds(wide.water, 102 / 512, 0.5)).toBe(false);
    // Bank to bank: no moat along either side at twice the detail.
    const sand = document((x) => (x >= 100 && x < 116 ? 'barren' : 'grassland'), 512);
    const dry = carve(tileOf(river(100 / 512, 116 / 512)), sand);
    for (const u of [100.3, 101, 108, 115, 115.7])
      for (const v of [0.2, 0.5, 0.8]) expect(holds(dry.water, u / 512, v)).toBe(false);
  });

  it('agrees along the edge two tiles share', () => {
    // Zoom 13, the river's middle on the seam: tile 1507·4+1 | +2 meets at column 32 of 64.
    const doc = document((x, z) =>
      x < 26 || x >= 38 ? 'grassland' : (x + z) % 9 < 4 || x > 34 ? '' : 'barren',
    );
    const local = (west: number, east: number, origin: number) =>
      river((west - origin) / 16, (east - origin) / 16);
    const west = carve(tileOf(local(26, 38, 16)), doc, { level: 13, x: 1507 * 4 + 1, z: 878 * 4 });
    const east = carve(tileOf(local(26, 38, 32)), doc, { level: 13, x: 1507 * 4 + 2, z: 878 * 4 });
    let dry = 0;
    for (let j = 0; j < 80; j++) {
      const v = (j + 0.5) / 80;
      expect(holds(west.water, 1.004, v)).toBe(holds(east.water, 0.004, v));
      dry += holds(east.water, 0.004, v) ? 0 : 1;
    }
    expect(dry).toBeGreaterThan(5);
    expect(dry).toBeLessThan(75);
  });
});

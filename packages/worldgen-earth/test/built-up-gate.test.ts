import {
  createEmptyTerrainSemanticTile,
  type TerrainBuiltUpCoverage,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { inferBuildingFootprints } from '../src/kernel/building-infill';
import { createBuiltUpGate } from '../src/kernel/built-up-gate';
import { polygonsNear } from '../src/kernel/infill-geometry';
import type { TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();

/** A 960 m tile under an 8 x 8 grid of 120 m cells: blocks are 4 x 4 cells, 480 m. */
const geom: TileGeometry = {
  level: 15,
  x: 0,
  z: 0,
  originX: 0,
  originZ: 0,
  size: 960,
  metersPerUnit: 1,
  levelBelowMax: 0,
};
const flat = {
  sampleHeight: () => 12,
  slopeAt: () => 0,
  normalAt: (): [number, number, number] => [0, 1, 0],
};
function coverage(value: (column: number, row: number) => number): TerrainBuiltUpCoverage {
  const values: number[] = [];
  for (let row = 0; row < 8; row++)
    for (let column = 0; column < 8; column++) values.push(value(column, row));
  return { source: 'fixture', year: 2020, columns: 8, rows: 8, box: [0, 0, 1, 1], values };
}
function rectangle(x0: number, z0: number, x1: number, z1: number): TerrainSemanticPolygon {
  return {
    outer: [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
  };
}
/** A residential street grid, by default every 96 m: dense enough for infill everywhere in the tile. */
function streets(spacing = 0.1): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  for (let n = 0.05; n < 1; n += spacing) {
    tile.transportation.push({
      class: 'minor_road',
      subclass: 'residential',
      lines: [
        [
          [0, n],
          [1, n],
        ],
        [
          [n, 0],
          [n, 1],
        ],
      ],
    });
  }
  return tile;
}
const infer = (
  tile: TerrainSemanticTile,
  settings: Parameters<typeof inferBuildingFootprints>[2] = { seed: 7 },
) => inferBuildingFootprints(tile, geom, settings, flat);
const centre = (feature: { polygons: TerrainSemanticPolygon[] }): [number, number] => {
  const ring = feature.polygons[0]?.outer ?? [];
  return [
    ring.reduce((sum, p) => sum + p[0], 0) / ring.length,
    ring.reduce((sum, p) => sum + p[1], 0) / ring.length,
  ];
};

describe('built-up gate', () => {
  it('is absent without evidence', () => {
    expect(createBuiltUpGate(createEmptyTerrainSemanticTile(), 960)).toBeUndefined();
  });

  it('groups cells into blocks nearest 480 m and compares evidence with footprints', () => {
    const tile = createEmptyTerrainSemanticTile();
    // West half 40% built by the evidence; the north-west block's footprints cover 30% of it.
    tile.builtUp = coverage((column) => (column < 4 ? 0.4 : 0.05));
    tile.buildings.push({ class: 'building', polygons: [rectangle(0, 0, 0.5, 0.15)] });
    const gate = createBuiltUpGate(tile, 960);
    expect(gate).toMatchObject({ columns: 2, rows: 2, box: [0, 0, 1, 1], any: true });
    expect(gate?.evidence.map((value) => +value.toFixed(3))).toEqual([0.4, 0.05, 0.4, 0.05]);
    expect(gate?.mapped.map((value) => +value.toFixed(3))).toEqual([0.3, 0, 0, 0]);
    // North-west: 0.40 - 0.30 is under the 0.15 the evidence must lead by. South-west: open.
    expect(gate?.allows(0.2, 0.2)).toBe(false);
    expect(gate?.allows(0.2, 0.8)).toBe(true);
    expect(gate?.allows(0.8, 0.8)).toBe(false);
    // Points past the tile read the nearest block.
    expect(gate?.allows(-0.05, 0.9)).toBe(true);
    expect(gate?.allows(1.05, 0.9)).toBe(false);
    expect(createBuiltUpGate(tile, 960, { minDeficit: 0.05 })?.allows(0.2, 0.2)).toBe(true);
    expect(() => createBuiltUpGate(tile, 960, { minDeficit: 2 })).toThrow();
  });

  it('spreads a footprint over the blocks it crosses and counts only its part inside the tile', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.builtUp = coverage(() => 0.5);
    // A shed across the two northern blocks, and one hanging half out of the tile's west edge.
    tile.buildings.push({ class: 'building', polygons: [rectangle(0.25, 0.1, 0.75, 0.2)] });
    tile.buildings.push({ class: 'building', polygons: [rectangle(-0.1, 0.6, 0.1, 0.7)] });
    const gate = createBuiltUpGate(tile, 960);
    expect(gate?.mapped.map((value) => +value.toFixed(3))).toEqual([0.1, 0.1, 0.04, 0]);
  });

  it('uses finer blocks for larger cells and the whole coverage for a tile smaller than a block', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.builtUp = coverage(() => 0.3);
    // The same 8 x 8 cells over a 3,840 m tile are 480 m each: one cell to a block.
    expect(createBuiltUpGate(tile, 3840)).toMatchObject({ columns: 8, rows: 8 });
    // Over a 240 m tile they are 30 m each: all 64 make one block.
    expect(createBuiltUpGate(tile, 240)).toMatchObject({ columns: 1, rows: 1 });
  });
});

describe('building infill under built-up evidence', () => {
  it('invents as before without evidence, and when told to ignore it', () => {
    const plain = infer(streets());
    expect(plain.length).toBeGreaterThan(100);
    const tile = streets();
    tile.builtUp = coverage(() => 0);
    expect(infer(tile, { seed: 7, builtUp: false })).toEqual(plain);
  });

  it('invents nothing where the evidence says nothing is built', () => {
    const tile = streets();
    tile.builtUp = coverage(() => 0);
    expect(infer(tile)).toEqual([]);
  });

  it('keeps exactly the lots of the open blocks', () => {
    const plain = infer(streets());
    const tile = streets();
    // Evidence in the west half only.
    tile.builtUp = coverage((column) => (column < 4 ? 0.45 : 0.02));
    const gated = infer(tile);
    expect(gated.length).toBeGreaterThan(30);
    expect(gated.length).toBeLessThan(plain.length * 0.7);
    expect(gated.every((feature) => centre(feature)[0] < 0.53)).toBe(true);
    // Away from the closed half the lots are the ones the ungated tile lays out, unchanged.
    const interior = (list: typeof plain) =>
      list
        .filter((feature) => centre(feature)[0] < 0.35)
        .sort((p, q) => (String(p.id) < String(q.id) ? -1 : 1));
    expect(interior(gated)).toEqual(interior(plain));
  });

  it('stops inventing where the footprints already account for the evidence', () => {
    const tile = streets();
    tile.builtUp = coverage(() => 0.3);
    expect(infer(tile).length).toBeGreaterThan(100);
    // Mapped buildings over a quarter of the north-west block: 0.30 - 0.25 leaves no room there.
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++)
        tile.buildings.push({
          class: 'building',
          polygons: [rectangle(0.06 + i * 0.1, 0.06 + j * 0.1, 0.11 + i * 0.1, 0.11 + j * 0.1)],
        });
    const gated = infer(tile);
    expect(gated.length).toBeGreaterThan(50);
    expect(gated.some((feature) => centre(feature)[0] < 0.48 && centre(feature)[1] < 0.48)).toBe(
      false,
    );
  });

  it('stands rows behind the street where far more is built than mapped, but only in blocks of rows', () => {
    const base = Object.values(pack.archstyles)[0];
    if (!base) throw new Error('Missing test fixture');
    const town = (
      evidence: number | undefined,
      rows: number,
      { buildings = false, spacing = 0.1 } = {},
    ) => {
      const tile = streets(spacing);
      if (evidence !== undefined) tile.builtUp = coverage(() => evidence);
      // A mapped house in the middle of a block, where a back row would stand.
      if (buildings)
        tile.buildings.push({ class: 'building', polygons: [rectangle(0.48, 0.48, 0.52, 0.52)] });
      const lots = { rows, units: { min: 2, max: 2 }, setback: { min: 0, max: 0 }, gap: 0 };
      return inferBuildingFootprints(tile, geom, { seed: 7 }, flat, [], () => ({ ...base, lots }));
    };
    const ids = (list: ReturnType<typeof town>) => new Set(list.map((feature) => feature.id));
    const behind = (list: ReturnType<typeof town>) =>
      list.filter((feature) => /:b\d/.test(feature.infill.lotId));

    const street = town(undefined, 1);
    // No evidence, a little of it, and a suburb of yards have the street's houses and no more.
    expect(behind(street)).toEqual([]);
    expect(behind(town(0.18, 1))).toEqual([]);
    expect(behind(town(0.6, 0))).toEqual([]);

    const quarter = town(0.42, 1);
    const back = behind(quarter);
    expect(back.length).toBeGreaterThan(street.length * 0.2);
    // Blocks 288 m deep have room for more rows than one, and get them the more is missing. (The
    // streets are few enough that the tile's cap on lots does not decide it.)
    const second = (evidence: number) =>
      behind(town(evidence, 1, { spacing: 0.3 })).filter((f) => f.infill.lotId.endsWith(':b2'));
    expect(second(0.22)).toEqual([]);
    expect(second(0.42).length).toBeGreaterThan(100);
    // The street's own houses are the ones there were: a row behind never takes a front's place.
    const all = ids(quarter);
    expect([...ids(street)].every((id) => all.has(id))).toBe(true);
    // Every lot keeps to its own ground, whatever street it was laid from.
    const parcels = new Map(quarter.map((f) => [f.infill.lotId, f.infill.parcel]));
    const list = [...parcels.values()].filter(({ outer }) =>
      outer.every(([x, z]) => x < 330 && z < 330),
    );
    expect(list.length).toBeGreaterThan(100);
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++)
        expect(polygonsNear(list[i] as never, list[j] as never, 0)).toBe(false);
    // And clear of what the map does have.
    const mapped = rectangle(0.48 * 960, 0.48 * 960, 0.52 * 960, 0.52 * 960);
    for (const feature of town(0.42, 1, { buildings: true }))
      expect(polygonsNear(feature.infill.parcel, mapped, 0)).toBe(false);
  });

  it('lines the lanes of a packed quarter with houses, and no other path', () => {
    const base = Object.values(pack.archstyles)[0];
    if (!base) throw new Error('Missing test fixture');
    const quarter = (evidence: number | undefined, rows: number, subclass = 'footway') => {
      const tile = streets(0.3);
      if (evidence !== undefined) tile.builtUp = coverage(() => evidence);
      // A lane down the middle of a block, 144 m from the streets either side.
      tile.transportation.push({
        class: 'path',
        subclass,
        lines: [
          [
            [0.5, 0.36],
            [0.5, 0.64],
          ],
        ],
      });
      const lots = { rows, units: { min: 1, max: 1 }, setback: { min: 0, max: 0 }, gap: 0 };
      return inferBuildingFootprints(tile, geom, { seed: 7 }, flat, [], () => ({ ...base, lots }));
    };
    /** Houses whose front wall is within 5 m of the lane. */
    const facing = (list: ReturnType<typeof quarter>) =>
      list.filter(
        ({ infill: { access } }) =>
          Math.abs(access.to[0] - 480) < 5 && access.to[1] > 340 && access.to[1] < 620,
      );
    expect(facing(quarter(0.42, 1)).length).toBeGreaterThan(24);
    expect(facing(quarter(0.42, 1, 'pedestrian')).length).toBeGreaterThan(24);
    expect(facing(quarter(0.42, 1, 'cycleway'))).toEqual([]);
    expect(facing(quarter(0.18, 1))).toEqual([]);
    expect(facing(quarter(0.42, 0))).toEqual([]);
    expect(facing(quarter(undefined, 1))).toEqual([]);
  });
});

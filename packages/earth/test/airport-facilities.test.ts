import {
  createEmptyTerrainSemanticTile,
  polygonArea,
  type TerrainBuildingFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
} from '@bendyline/molen-terrain/kernel';
import {
  AIRPORT_BRIDGE_CAB_TAG,
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_BUILDING_TAG,
  AIRPORT_HALL_CLASS,
  AIRPORT_STAND_BRIDGED_TAG,
  AIRPORT_STAND_SUBCLASS,
  AIRPORT_STAND_WORKED_TAG,
  AIRPORT_TOWER_CLASS,
} from '@bendyline/molen-worldgen-earth/kernel';
import { describe, expect, it } from 'vitest';
import {
  applyAirportFacilities,
  type EarthAirportFacilities,
  standOccupied,
  standTurnround,
} from '../src/client/airport-facilities';

const SIZE = 1000;
/** Coordinates in the tests are meters east and south of the tile's corner. */
const frame = {
  size: SIZE,
  local: ([x, z]: TerrainSemanticPoint): TerrainSemanticPoint => [x / SIZE, z / SIZE],
};
const box = (x0: number, z0: number, x1: number, z1: number): TerrainSemanticPolygon => ({
  outer: [
    [x0 / SIZE, z0 / SIZE],
    [x1 / SIZE, z0 / SIZE],
    [x1 / SIZE, z1 / SIZE],
    [x0 / SIZE, z1 / SIZE],
  ],
});
const FIELD = box(0, 0, 1000, 1000);
const facility = (patch: Partial<EarthAirportFacilities>): EarthAirportFacilities => ({
  id: 'TEST',
  size: 'large',
  bounds: [0, 1000, 1000, 0],
  ...patch,
});
const apply = (
  buildings: TerrainBuildingFeature[],
  patch: Partial<EarthAirportFacilities>,
  {
    airfield = [FIELD],
    ...rest
  }: { airfield?: TerrainSemanticPolygon[]; turnrounds?: boolean } = {},
) =>
  applyAirportFacilities(
    { ...createEmptyTerrainSemanticTile(), buildings },
    [facility(patch)],
    airfield,
    { ...frame, ...rest },
  );
const kindOf = (feature: TerrainBuildingFeature | undefined): string | undefined =>
  feature?.tags?.[AIRPORT_BUILDING_TAG];

describe('airport facilities', () => {
  it('says what each of the map’s buildings is, by id or by a point inside', () => {
    const { buildings } = apply(
      [
        { id: 1, class: 'building', polygons: [box(100, 100, 300, 160)] },
        { id: 2, class: 'building', polygons: [box(400, 100, 480, 160)] },
        { id: 3, class: 'building', polygons: [box(600, 100, 700, 180)] },
        { id: 4, class: 'building', polygons: [box(800, 800, 815, 812)] },
        { id: 5, class: 'house', polygons: [box(900, 800, 912, 812)] },
      ],
      {
        buildings: [
          { id: '1', kind: 'terminal', at: [200, 130], height: 18 },
          { kind: 'hangar', at: [440, 130], height: 14 },
          { kind: 'garage', at: [650, 140], height: 15, levels: 5 },
        ],
      },
    );
    const by = (id: number) => buildings.find((b) => b.id === id || b.id === `${id}#0`);
    expect(by(1)).toMatchObject({ subclass: 'terminal', height: 18 });
    expect(kindOf(by(1))).toBe('terminal');
    expect(by(2)).toMatchObject({ subclass: 'hangar', height: 14 });
    expect(by(3)).toMatchObject({ subclass: 'parking', levels: 5 });
    // What the map does not name on the airfield is an airfield's shed; what it names stays.
    expect(kindOf(by(4))).toBe('shed');
    expect(by(5)?.class).toBe('house');
    expect(kindOf(by(5))).toBeUndefined();
  });

  it('splits a terminal out of a merged feature and leaves the district as it was', () => {
    const merged: TerrainBuildingFeature = {
      id: 9,
      class: 'building',
      polygons: [box(100, 100, 300, 160), box(500, 700, 520, 720), box(540, 700, 560, 720)],
    };
    const { buildings } = apply(
      [merged],
      { buildings: [{ kind: 'terminal', at: [200, 130], height: 18 }] },
      { airfield: [] },
    );
    expect(buildings).toHaveLength(2);
    const [terminal, rest] = buildings;
    expect(kindOf(terminal)).toBe('terminal');
    expect(terminal?.polygons).toEqual([merged.polygons[0]]);
    expect(kindOf(rest)).toBeUndefined();
    expect(rest?.polygons).toEqual(merged.polygons.slice(1));
    expect(rest?.sourcePolygonIndices).toEqual([1, 2]);
  });

  it('drops a terminal’s parts without a height, and halls where the parts shape it', () => {
    const terminal: TerrainBuildingFeature = {
      id: 1,
      class: 'building',
      polygons: [box(100, 100, 300, 160)],
    };
    const part = (id: number, x: number, height?: number): TerrainBuildingFeature => ({
      id,
      class: 'building_part',
      ...(height === undefined ? {} : { height }),
      polygons: [box(x, 100, x + 60, 160)],
    });
    const record: Partial<EarthAirportFacilities> = {
      buildings: [
        {
          id: '1',
          kind: 'terminal',
          at: [200, 130],
          height: 18,
          halls: [[200, 130, 90, 40, 90, 9]],
        },
      ],
    };
    const flat = apply([terminal, part(2, 100), part(3, 170)], record);
    expect(flat.buildings.map((b) => b.id)).toEqual([1]);
    expect(flat.pois?.some((p) => p.class === AIRPORT_HALL_CLASS)).toBe(true);
    const shaped = apply([terminal, part(2, 100, 24), part(3, 170, 12)], record);
    expect(shaped.buildings.map((b) => b.id).sort()).toEqual([1, 2, 3]);
    expect(shaped.pois?.some((p) => p.class === AIRPORT_HALL_CLASS) ?? false).toBe(false);
  });

  it('writes stands and bridges as aeroway lines, and leaves a bridge’s own footprint out', () => {
    const tile = apply(
      [
        { id: 1, class: 'building', polygons: [box(100, 100, 300, 160)] },
        // The jet bridge as the map has it: four meters wide.
        { id: 2, class: 'building', polygons: [box(198, 160, 202, 190)] },
      ],
      {
        buildings: [{ id: '1', kind: 'terminal', at: [200, 130], height: 18 }],
        // Nose in, facing north.
        stands: [[220, 180, 0, 40, 'gate', '12']],
        bridges: [
          {
            path: [
              [200, 160],
              [200, 185],
              [217, 186],
            ],
            stand: 0,
          },
        ],
      },
    );
    expect(tile.buildings.map((b) => b.id)).toEqual([1]);
    const stand = tile.transportation.find((t) => t.subclass === AIRPORT_STAND_SUBCLASS);
    expect(stand?.ref).toBe('12');
    expect(stand?.tags?.[AIRPORT_STAND_BRIDGED_TAG]).toBe('1');
    const [nose, tail] = stand?.lines[0] ?? [];
    expect(nose).toEqual([0.22, 0.18]);
    // The line runs back from the nose: south, for an aircraft facing north.
    expect(tail?.[0]).toBeCloseTo(0.22, 9);
    expect(tail?.[1]).toBeGreaterThan(0.21);
    const bridge = tile.transportation.find((t) => t.subclass === AIRPORT_BRIDGE_SUBCLASS);
    // The cab faces the aircraft's left side.
    expect(bridge?.tags?.[AIRPORT_BRIDGE_CAB_TAG]).toBe('90');
  });

  it('marks a stand as worked only for a view that plays the scenes', () => {
    const stands = Array.from({ length: 40 }, (_, i) => [
      20 + i * 24,
      500,
      0,
      40,
      'gate',
      `${i}`,
      i % 2,
    ]) as NonNullable<EarthAirportFacilities['stands']>;
    const worked = (turnrounds: boolean): (number | undefined)[] =>
      apply([], { stands }, { turnrounds }).transportation.flatMap((t) =>
        t.tags?.[AIRPORT_STAND_WORKED_TAG] === '1' ? [Number(t.ref)] : [],
      );
    expect(worked(false)).toEqual([]);
    const marked = worked(true);
    expect(marked.length).toBeGreaterThan(2);
    // Only where there is room on its right and an aircraft on it.
    for (const i of marked) {
      expect((i as number) % 2).toBe(1);
      expect(standOccupied('TEST', i as number, 'gate')).toBe(true);
    }
    expect(marked).toEqual(
      stands.flatMap((stand, i) => (standTurnround('TEST', i, stand) ? [i] : [])),
    );
  });

  it('fills about the share of stands it should, and never asks a small aircraft for a scene', () => {
    const taken = Array.from({ length: 2000 }, (_, i) => standOccupied('TEST', i, 'gate'));
    expect(taken.filter(Boolean).length / 2000).toBeCloseTo(0.72, 1);
    for (let i = 0; i < 200; i++) {
      expect(standTurnround('TEST', i, [0, 0, 0, 12, 'light', '', 1])).toBeUndefined();
      expect(standTurnround('TEST', i, [0, 0, 0, 28, 'gate', '', 1])).toBeUndefined();
      expect(standTurnround('TEST', i, [0, 0, 0, 40, 'gate'])).toBeUndefined();
    }
  });

  it('stands the tower as a point, and lays the ground round the stands as apron', () => {
    const tile = apply([], {
      buildings: [{ kind: 'tower', at: [500, 500], height: 44 }],
      pads: [
        [
          [
            [900, 400],
            [1400, 400],
            [1400, 500],
            [900, 500],
          ],
        ],
      ],
    });
    expect(tile.pois?.find((p) => p.class === AIRPORT_TOWER_CLASS)).toMatchObject({
      point: [0.5, 0.5],
      height: 44,
    });
    const apron = tile.landcover.filter((l) => l.class === 'apron');
    const area = apron
      .flatMap((l) => l.polygons)
      .reduce((sum, polygon) => sum + polygonArea(polygon), 0);
    // Cut to the tile and a little past its edge.
    expect(area * SIZE * SIZE).toBeCloseTo(124 * 100, -1);
  });

  it('gives a coarse tile its buildings but not the small things, and a coarser one nothing', () => {
    const buildings: TerrainBuildingFeature[] = [
      { id: 1, class: 'building', polygons: [box(100, 100, 300, 160)] },
    ];
    const tile = { ...createEmptyTerrainSemanticTile(), buildings };
    const record = facility({
      buildings: [{ id: '1', kind: 'terminal', at: [200, 130], height: 18 }],
      stands: [[220, 180, 0, 40, 'gate']],
    });
    const coarse = applyAirportFacilities(tile, [record], [], { ...frame, size: 9000 });
    expect(kindOf(coarse.buildings[0])).toBe('terminal');
    expect(coarse.transportation).toEqual([]);
    expect(applyAirportFacilities(tile, [record], [], { ...frame, size: 40_000 })).toBe(tile);
    expect(applyAirportFacilities(tile, [], [], frame)).toBe(tile);
  });
});

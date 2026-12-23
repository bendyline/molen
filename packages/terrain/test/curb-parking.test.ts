import type { VehiclePlacement } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  CURB_PARKING_LANE,
  CURB_TRAFFIC_LANE,
  curbCarsNear,
  curbParkingCurbs,
  curbParkingEdgeSide,
  curbParkingLineSide,
  curbParkingReserve,
  curbParkingSide,
} from '../src/curb-parking';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import type {
  TerrainBuildingFeature,
  TerrainPoiFeature,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '../src/semantic-types';
import { createTerrainSurfaceObject, type TerrainSurfaceStats } from '../src/surface-client';
import type { TerrainSurfaceDetails } from '../src/surface-styles';
import { PARKED_VEHICLES } from './helpers/content';

const residential = (extra: Partial<TerrainTransportationFeature> = {}) =>
  ({
    class: 'minor_road',
    subclass: 'residential',
    lines: [],
    ...extra,
  }) as TerrainTransportationFeature;

describe('curb parking rules', () => {
  it('reserves a lane on paved ground-level residential streets with room beside it', () => {
    // A lane of CURB_TRAFFIC_LANE each way beside it: 7.1 m, so a two-way street mapped without
    // a width (6 m) parks nowhere, and a one-way one does.
    const twoWay = CURB_PARKING_LANE + 2 * CURB_TRAFFIC_LANE;
    expect(curbParkingReserve(residential(), twoWay)).toBe(CURB_PARKING_LANE);
    expect(curbParkingReserve(residential(), twoWay - 0.1)).toBe(0);
    expect(curbParkingReserve(residential(), 6)).toBe(0);
    expect(curbParkingReserve(residential({ oneway: true }), 6)).toBe(CURB_PARKING_LANE);
    expect(curbParkingReserve(residential({ oneway: true }), 5)).toBe(CURB_PARKING_LANE);
    expect(curbParkingReserve(residential({ oneway: true }), 4.8)).toBe(0);
    for (const extra of [
      { bridge: true },
      { tunnel: true },
      { surface: 'gravel' },
      // Painted lanes stay where they are.
      { lanes: 2 },
      { subclass: 'tertiary' },
      { subclass: 'service' },
    ])
      expect(curbParkingReserve(residential(extra), 8)).toBe(0);
  });

  it('parks along both curbs where the lanes still fit between them, painted or not', () => {
    const both = 2 * CURB_PARKING_LANE + 2 * CURB_TRAFFIC_LANE;
    expect(curbParkingCurbs(residential(), both)).toBe(2);
    expect(curbParkingCurbs(residential(), both - 0.1)).toBe(1);
    expect(curbParkingCurbs(residential(), 6)).toBe(0);
    expect(curbParkingCurbs(residential({ oneway: true }), 7)).toBe(2);
    expect(curbParkingCurbs(residential({ oneway: true }), 6)).toBe(1);
    // Two painted lanes keep their center line between two rows; a third lane has no room.
    for (const subclass of ['residential', 'unclassified', 'tertiary']) {
      expect(curbParkingCurbs(residential({ subclass, lanes: 2 }), 10)).toBe(2);
      expect(curbParkingCurbs(residential({ subclass, lanes: 3 }), 12)).toBe(0);
    }
    // Two lanes one way need more than one does.
    expect(curbParkingCurbs(residential({ oneway: true, lanes: 2 }), 7)).toBe(0);
    expect(curbParkingCurbs(residential({ oneway: true, lanes: 2 }), 9.5)).toBe(2);
    // One row only where no center line is painted.
    for (const subclass of ['unclassified', 'tertiary'])
      expect(curbParkingCurbs(residential({ subclass }), 8)).toBe(0);
    // Arterials, and streets with no room or no curb.
    for (const extra of [
      { subclass: 'secondary' },
      { subclass: 'primary' },
      { subclass: 'service' },
      { surface: 'gravel' },
      { bridge: true },
      { tunnel: true },
    ])
      expect(curbParkingCurbs(residential(extra), 12)).toBe(0);
  });

  it('picks the same world curb whichever way a line runs, and none near the axis', () => {
    // Eastbound: the right-hand curb is the south one, which leans toward the axis.
    expect(curbParkingSide(1, 0)).toBe(1);
    // Westbound, the same south curb is on the left.
    expect(curbParkingSide(-1, 0)).toBe(-1);
    for (const [dx, dz] of [
      [0, 1],
      [3, -2],
      [-0.4, 0.9],
    ] as const)
      expect(curbParkingSide(-dx, -dz)).toBe(-curbParkingSide(dx, dz) as -1 | 0 | 1);
    // Running along the axis (about 20 degrees south of east), neither curb leans toward it.
    expect(curbParkingSide(0.9397, 0.342)).toBe(0);
    // A name may swap the curb; the same name always does the same.
    const named = ['Elm Street', 'Oak Avenue', 'Pine Street', 'Cedar Lane'].map((name) =>
      curbParkingSide(1, 0, name),
    );
    expect(new Set(named)).toEqual(new Set([1, -1]));
    expect(curbParkingSide(1, 0, 'Elm Street')).toBe(curbParkingSide(1, 0, 'Elm Street'));
  });

  it('parks a line only where all of it agrees, and an edge by the most of its length', () => {
    const straight: [number, number][] = [
      [0, 0],
      [50, 2],
      [100, 0],
    ];
    expect(curbParkingLineSide(straight)).toBe(1);
    expect(curbParkingLineSide([...straight].reverse())).toBe(-1);
    // Turning from east to north, the south curb runs on round the corner as the east one,
    // both leaning toward the axis; turning south instead, the line changes curb and parks on
    // neither.
    expect(
      curbParkingLineSide([
        [0, 0],
        [60, 0],
        [60, -60],
      ]),
    ).toBe(1);
    const bend: [number, number][] = [
      [0, 0],
      [60, 0],
      [60, 60],
    ];
    expect(curbParkingLineSide(bend)).toBe(0);
    // An edge whose end a junction snapped askew keeps its side by length.
    const snapped: [number, number][] = [
      [0, 0],
      [80, 0],
      [80.5, 1.2],
    ];
    expect(curbParkingLineSide(snapped)).toBe(0);
    expect(curbParkingEdgeSide(snapped)).toBe(1);
    expect(curbParkingEdgeSide(bend)).toBe(0);
  });

  it('offers only the nearest curbside cars as entities', () => {
    const cars = Array.from(
      { length: 200 },
      (_, i): VehiclePlacement => ({
        id: `parked-car:curb:${i}`,
        kind: 'car',
        color: '#fff',
        spec: PARKED_VEHICLES[0]?.spec as VehiclePlacement['spec'],
        position: [i * 2, 0, 0],
        yaw: 0,
      }),
    );
    const near = curbCarsNear(cars, [100, 0, 0]);
    expect(near).toHaveLength(48);
    expect(near[0]?.id).toBe('parked-car:curb:50');
    for (const car of near) expect(Math.abs(car.position[0] - 100)).toBeLessThanOrEqual(60);
    expect(curbCarsNear(cars, [100, 40, 0])).toEqual([]);
  });
});

/**
 * A finest-level tile 200 m across: an east-west residential street at z = 100 with houses
 * along both sides, crossed by another at x = 150, both mapped 8 m wide (room for a parking lane
 * beside two traffic lanes; mapped without a width, 6 m, they would park nowhere).
 */
function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [1000, 2000],
    pyramid: {
      name: 'curb-test',
      origin: [1000, 2000],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(9), 3, 3, {
      origin: [1000, 2000],
      worldSize: [200, 200],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
  };
}

const STREET_Z = 100;
const CROSS_X = 150;
const STREET_WIDTH = 8;

function tile(
  extra: { pois?: TerrainPoiFeature[]; street?: Partial<TerrainTransportationFeature> } = {},
): TerrainSemanticTile {
  const buildings: TerrainBuildingFeature[] = [];
  for (let x = 6; x < 200; x += 16)
    for (const z of [STREET_Z - 18, STREET_Z + 18])
      if (Math.abs(x - CROSS_X) > 14)
        buildings.push({
          class: 'building',
          polygons: [
            {
              outer: [
                [(x - 5) / 200, (z - 5) / 200],
                [(x + 5) / 200, (z - 5) / 200],
                [(x + 5) / 200, (z + 5) / 200],
                [(x - 5) / 200, (z + 5) / 200],
              ],
            },
          ],
        });
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [],
    water: [],
    buildings,
    transportation: [
      {
        class: 'minor_road',
        subclass: 'residential',
        lines: [
          [
            [-0.1, STREET_Z / 200],
            [1.1, STREET_Z / 200],
          ],
        ],
        width: STREET_WIDTH,
        ...extra.street,
      },
      {
        class: 'minor_road',
        subclass: 'residential',
        lines: [
          [
            [CROSS_X / 200, -0.1],
            [CROSS_X / 200, 1.1],
          ],
        ],
        width: STREET_WIDTH,
      },
    ],
    ...(extra.pois ? { pois: extra.pois } : {}),
  };
}

function park(
  semantic: TerrainSemanticTile,
  details: TerrainSurfaceDetails = {},
  drivingSide?: 'left' | 'right',
) {
  const object = createTerrainSurfaceObject(semantic, context(), {
    ...(drivingSide ? { drivingSide } : {}),
    details: { parkedVehicles: PARKED_VEHICLES, roadSigns: false, ...details },
  });
  return {
    object,
    curb: object.userData.curbVehicles as VehiclePlacement[],
    lots: object.userData.vehicles as VehiclePlacement[],
    stats: object.userData.surfaceStats as TerrainSurfaceStats,
  };
}

describe('curbside parked cars', () => {
  it('lines one curb of a built-up residential street, snug and facing the traffic', () => {
    const { curb, lots, stats } = park(tile(), { curbParkingOccupancy: 1 });
    const along = curb.filter((car) => Math.abs(car.position[2] - 2000 - STREET_Z) < 4);
    expect(along.length).toBeGreaterThan(6);
    expect(stats.curbCars).toBe(curb.length);
    expect(lots.some((car) => car.id.startsWith('parked-car:curb:'))).toBe(false);
    for (const car of along) {
      // The south curb (right of eastbound travel), the car's outer side 0.2 m off the 8 m
      // street's curb face, facing east with the traffic beside it.
      const out = car.position[2] - 2000 - STREET_Z;
      expect(out).toBeCloseTo(STREET_WIDTH / 2 - 0.2 - car.spec.width / 2, 1);
      expect(car.yaw).toBeCloseTo(Math.PI / 2, 1);
      expect(car.spec.width).toBeLessThanOrEqual(2);
      expect(car.spec.width).toBeGreaterThan(1);
      // Clear of the cross street and its corners.
      expect(Math.abs(car.position[0] - 1000 - CROSS_X)).toBeGreaterThan(12);
    }
    // No two overlap along the curb.
    const xs = along
      .map((car) => ({ x: car.position[0], half: car.spec.length / 2 }))
      .sort((a, b) => a.x - b.x);
    for (let i = 1; i < xs.length; i++)
      expect((xs[i]?.x ?? 0) - (xs[i - 1]?.x ?? 0)).toBeGreaterThan(
        (xs[i]?.half ?? 0) + (xs[i - 1]?.half ?? 0),
      );
  });

  it('lines both curbs of a wide street, each row facing the traffic beside it', () => {
    for (const lanes of [undefined, 2]) {
      const width = 10;
      const { curb } = park(
        tile({ street: { width, ...(lanes ? { lanes, subclass: 'tertiary' } : {}) } }),
        { curbParkingOccupancy: 1 },
      );
      const along = curb.filter((car) => Math.abs(car.position[2] - 2000 - STREET_Z) < 5);
      const south = along.filter((car) => car.position[2] - 2000 > STREET_Z);
      const north = along.filter((car) => car.position[2] - 2000 < STREET_Z);
      expect(south.length).toBeGreaterThan(6);
      expect(north.length).toBeGreaterThan(6);
      for (const [row, way] of [
        [south, 1],
        [north, -1],
      ] as const)
        for (const car of row) {
          expect(Math.abs(car.position[2] - 2000 - STREET_Z)).toBeCloseTo(
            width / 2 - 0.2 - car.spec.width / 2,
            1,
          );
          // Keeping right: eastbound along the south curb, westbound along the north one.
          expect(Math.sin(car.yaw)).toBeCloseTo(way, 1);
        }
    }
  });

  it('faces against the line at the other curb where traffic keeps left', () => {
    const { curb } = park(tile(), { curbParkingOccupancy: 1 }, 'left');
    const along = curb.filter((car) => Math.abs(car.position[2] - 2000 - STREET_Z) < 4);
    expect(along.length).toBeGreaterThan(6);
    // Still the south curb (both sides agree on it), now the far side of eastbound traffic.
    for (const car of along) {
      expect(car.position[2] - 2000 - STREET_Z).toBeGreaterThan(0);
      expect(car.yaw).toBeCloseTo(-Math.PI / 2, 1);
    }
  });

  it('keeps clear of stops and hydrants and leaves gaps as the occupancy asks', () => {
    const pois: TerrainPoiFeature[] = [
      { class: 'bus_stop', point: [60 / 200, (STREET_Z + 4) / 200] },
      { class: 'fire_hydrant', point: [100 / 200, (STREET_Z + 3.6) / 200] },
    ];
    const full = park(tile({ pois }), { curbParkingOccupancy: 1 }).curb;
    for (const car of full) {
      const x = car.position[0] - 1000,
        z = car.position[2] - 2000;
      expect(Math.hypot(x - 60, z - STREET_Z - 4)).toBeGreaterThan(14);
      expect(Math.hypot(x - 100, z - STREET_Z - 3.6)).toBeGreaterThan(4.5);
    }
    const some = park(tile({ pois }), { curbParkingOccupancy: 0.45 }).curb;
    expect(some.length).toBeGreaterThan(0);
    expect(some.length).toBeLessThan(full.length);
    // Deterministic, and every car of the sparse curb stands where the full one has a car.
    expect(park(tile({ pois }), { curbParkingOccupancy: 0.45 }).curb).toEqual(some);
    const ids = new Set(full.map((car) => car.id));
    for (const car of some) expect(ids.has(car.id)).toBe(true);
  });

  it('thins the cars evenly across the streets when the budget is short', () => {
    const full = park(tile(), { curbParkingOccupancy: 1 }).curb;
    const onCross = (car: VehiclePlacement) => Math.abs(car.position[0] - 1000 - CROSS_X) < 4;
    expect(full.filter(onCross).length).toBeGreaterThan(3);
    expect(full.filter((car) => !onCross(car)).length).toBeGreaterThan(3);
    const half = Math.floor(full.length / 2);
    const thinned = park(tile(), { curbParkingOccupancy: 1, maxCurbCarsPerTile: half });
    expect(thinned.curb).toHaveLength(half);
    expect(thinned.stats.curbCars).toBe(half);
    const ids = new Set(full.map((car) => car.id));
    for (const car of thinned.curb) expect(ids.has(car.id)).toBe(true);
    // Both streets keep some, rather than the first street furnished keeping them all.
    expect(thinned.curb.filter(onCross).length).toBeGreaterThan(0);
    expect(thinned.curb.filter((car) => !onCross(car)).length).toBeGreaterThan(0);
  });

  it('parks none when turned off, on streets with painted lanes, or too narrow', () => {
    expect(park(tile(), { curbParking: false }).stats.curbCars).toBe(0);
    expect(park(tile(), { maxCurbCarsPerTile: 0 }).stats.curbCars).toBe(0);
    const along = (semantic: TerrainSemanticTile) =>
      park(semantic, { curbParkingOccupancy: 1 }).curb.filter(
        (car) => Math.abs(car.position[2] - 2000 - STREET_Z) < 4,
      );
    expect(along(tile({ street: { lanes: 2 } }))).toEqual([]);
    // Mapped without a width (6 m), two lanes no longer fit beside a parking lane.
    expect(along(tile({ street: { width: 6 } }))).toEqual([]);
  });

  it('offers the vehicle system only the cars near the player', () => {
    const { object, curb } = park(tile(), { curbParkingOccupancy: 1 });
    const near = object.userData.vehiclesNear as (
      position: readonly [number, number, number],
    ) => VehiclePlacement[];
    const at: [number, number, number] = [1040, 0, 2100];
    const offered = near(at);
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.length).toBeLessThan(curb.length);
    for (const car of offered)
      expect(Math.hypot(car.position[0] - at[0], car.position[2] - at[2])).toBeLessThanOrEqual(60);
  });
});

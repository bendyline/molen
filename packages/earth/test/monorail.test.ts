import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { Coupled, VehicleState } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  type TerrainTransportationFeature,
} from '@bendyline/molen-terrain/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { type EarthGuidewayStation, EarthGuideways } from '../src/client/guideway';
import { EarthRailNetwork } from '../src/client/rail';
import { EarthTrains } from '../src/client/trains';
import { EarthVehicles } from '../src/client/vehicles';

const TYPES = createTypeLibrary(
  ['rail.types.json', 'transit.types.json'].map((name) =>
    JSON.parse(
      readFileSync(new URL(`../../../content/entities/types/${name}`, import.meta.url), 'utf8'),
    ),
  ),
);
const SIZE = 1600;
const GROUND = 2;
/** The line along z = 800 from x = 100 (west terminus) to x = 1500 (east terminus). */
const Z = 800;
const WEST = 100;
const EAST = 1500;

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: SIZE,
    origin: [0, 0],
    pyramid: {
      name: 'monorail-test',
      origin: [0, 0],
      rootSize: SIZE * 8,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(81).fill(GROUND / 20), 9, 9, {
      origin: [0, 0],
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
    admission: { run: async (task) => task() },
  };
}

/** A station holding the last 60 m of the line level at `top`. */
function station(id: string, end: number, toward: 1 | -1, top: number): EarthGuidewayStation {
  const a = end - toward * 2,
    b = end + toward * 62;
  return {
    id,
    title: `${id} Monorail Station`,
    top,
    outline: [
      [Math.min(a, b), Z - 12],
      [Math.max(a, b), Z - 12],
      [Math.max(a, b), Z + 12],
      [Math.min(a, b), Z + 12],
    ],
  };
}

function setup() {
  const stations = [station('West', WEST, 1, 12), station('East', EAST, -1, 16)];
  const guideways = new EarthGuideways({ stations: () => stations });
  const rail = new EarthRailNetwork();
  rail.carry(guideways);
  const root = new THREE.Group();
  const tileObject = new THREE.Group();
  root.add(tileObject);
  const monorail: TerrainTransportationFeature = {
    class: 'rail',
    subclass: 'monorail',
    lines: [
      [
        [WEST / SIZE, Z / SIZE],
        [EAST / SIZE, Z / SIZE],
      ],
    ],
  };
  const tile = { ...createEmptyTerrainSemanticTile(), transportation: [monorail] };
  rail.added(tileObject, tile, context());
  guideways.added(tileObject, tile, context());
  // The east platform, on the train's left as it arrives: its floor 0.95 m over the beam top,
  // its edge 1.6 m from the beam's centreline.
  const platform = new THREE.Mesh(new THREE.BoxGeometry(70, 0.3, 4), new THREE.MeshBasicMaterial());
  platform.position.set(EAST - 35, 16 + 0.95 - 0.15, Z - 1.6 - 2);
  platform.updateMatrixWorld(true);
  root.add(platform);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => GROUND,
    loadModel: async () => new THREE.Group(),
    types: TYPES,
    track: rail.network,
  });
  vehicles.sync(0);
  const trains = new EarthTrains({ vehicles, rail, types: TYPES });
  return { vehicles, trains, stations };
}

function run(vehicles: EarthVehicles, trains: EarthTrains, seconds: number): void {
  for (let i = 0; i < seconds * 30; i++) {
    trains.update(1 / 30);
    vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: false });
  }
}

describe('monorail trains', () => {
  it('makes up a cab, two cars and a turned cab, red or blue', () => {
    const cars = EarthTrains.makeUp('monorail', TYPES, 1);
    expect(cars.map((car) => car.type.split('.').at(-1))).toEqual([
      'alweg_monorail_cab',
      'alweg_monorail_car',
      'alweg_monorail_car',
      'alweg_monorail_cab',
    ]);
    expect(cars.map((car) => car.turned === true)).toEqual([false, false, false, true]);
    expect(new Set(cars.map((car) => car.color)).size).toBe(1);
    expect(EarthTrains.makeUp('monorail', TYPES, 2)[0]?.color).not.toBe(cars[0]?.color);
  });

  it('rides the beam from terminus to terminus and lets its passenger out onto the platform', () => {
    const { vehicles, trains } = setup();
    // Light rail and heavy trains keep off the beam.
    expect(trains.spawn('light-rail', WEST + 40, Z)).toBeUndefined();
    const train = trains.spawn('monorail', WEST + 36, Z, { yaw: Math.PI / 2 });
    expect(train).toBeDefined();
    if (!train) return;
    const lead = train.cars[0] as string;
    const last = train.cars[3] as string;
    expect(vehicles.world.get(last, Coupled)?.turned).toBe(true);
    // Standing on the West station's beam top, the rear cab facing back along the train.
    expect(vehicles.world.get(lead, Transform)?.pos[1]).toBeCloseTo(12, 3);
    expect(vehicles.world.get(last, Transform)?.pos[1]).toBeCloseTo(12, 3);
    const yaw = (id: string) => vehicles.world.get(id, VehicleState)?.yaw ?? Number.NaN;
    expect(Math.cos(yaw(last) - yaw(lead))).toBeCloseTo(-1, 6);
    // Boarding on foot, even by a cab's door, takes a passenger seat: the cab is the engineer's.
    for (const car of train.cars) expect(vehicles.freeSeat(car)).not.toBe('driver');
    expect(trains.board(train, 'passenger')).toBe(true);
    expect(vehicles.ridingAsPassenger()).toBe(true);
    // Doors close, it runs the 1.4 km and stands with its nose 3 m short of the East buffer.
    run(vehicles, trains, 6);
    expect(vehicles.world.get(lead, VehicleState)?.speed ?? 1).toBeLessThan(0.1);
    let fastest = 0;
    for (let s = 0; s < 200; s++) {
      run(vehicles, trains, 1);
      fastest = Math.max(fastest, vehicles.world.get(lead, VehicleState)?.speed ?? 0);
      const x = vehicles.world.get(lead, Transform)?.pos[0] ?? 0;
      if (x > EAST - 40 && Math.abs(vehicles.world.get(lead, VehicleState)?.speed ?? 1) < 0.05)
        break;
    }
    expect(fastest).toBeGreaterThan(14);
    expect(fastest).toBeLessThan(19);
    const nose = (vehicles.world.get(lead, Transform)?.pos[0] ?? 0) + 5.3;
    expect(nose).toBeGreaterThan(EAST - 6);
    expect(nose).toBeLessThan(EAST - 1.5);
    expect(vehicles.world.get(lead, Transform)?.pos[1]).toBeCloseTo(16, 2);
    // It waits at the terminus before running back.
    run(vehicles, trains, 1);
    expect(trains.status()?.dwell).toBeGreaterThan(0);
    // Out onto the platform at its floor, not down to the ground 14 m below.
    const at = vehicles.exit();
    expect(vehicles.message).toBe('');
    expect(at).toBeDefined();
    expect(at?.[1]).toBeCloseTo(16.95, 1);
  }, 60_000);

  it('waits where the beam ahead has not streamed in rather than turning back', () => {
    const { vehicles, trains, stations } = setup();
    const train = trains.spawn('monorail', WEST + 36, Z, { yaw: Math.PI / 2 });
    if (!train) throw new Error('no train');
    // Only the West station is known: the far end at x = 1500 lies outside any station.
    stations.splice(1);
    trains.board(train, 'passenger');
    run(vehicles, trains, 160);
    const lead = train.cars[0] as string;
    expect(vehicles.world.get(lead, Transform)?.pos[0]).toBeGreaterThan(EAST - 20);
    run(vehicles, trains, 60);
    // Still there, facing on: no dwell-and-reverse at a beam end outside a station.
    expect(vehicles.world.get(lead, Transform)?.pos[0]).toBeGreaterThan(EAST - 20);
    expect(trains.status()?.dwell).toBeUndefined();
  }, 60_000);
});

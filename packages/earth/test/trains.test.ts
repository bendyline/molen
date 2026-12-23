import { readFileSync } from 'node:fs';
import { createParkedVehicleBatch } from '@bendyline/molen-client/vehicles';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { VehicleState } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { VehicleData, VehiclePlacement } from '@bendyline/molen-schema';
import { tagTerrainObject } from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { earthRailCars } from '../src/client/content';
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
const HOPPER = 'molen.entities.rail.covered_hopper';

/** Points every 10 m along +Z at x. */
function line(x: number, from: number, to: number): [number, number][] {
  return Array.from({ length: Math.round((to - from) / 10) + 1 }, (_, i) => [x, from + i * 10]);
}

/**
 * A main line up the Z axis, a yard track beside it, and a cut of hoppers standing on the main
 * line ahead at z = 400.
 */
function setup() {
  const root = new THREE.Group();
  const rail = new EarthRailNetwork();
  rail.network.set('tile', [
    { points: line(0, -800, 800), tags: { detail: 'rail', service: '', name: 'Main' } },
    { points: line(60, -800, 800), tags: { detail: 'rail', service: 'yard', name: '' } },
  ]);
  const spec = TYPES.component<VehicleData>(HOPPER, 'vehicle').spec;
  const length = spec.rail?.couplerLength ?? spec.length;
  const standing: VehiclePlacement[] = [0, 1, 2].map((i) => ({
    id: `rail-car:${i}`,
    kind: HOPPER,
    color: '#aaaaaa',
    spec,
    position: [0, 0.21, 400 + i * length],
    yaw: 0,
  }));
  const tile = new THREE.Group();
  tile.userData.vehicles = standing;
  tagTerrainObject('parked-vehicles', tile);
  tile.add(createParkedVehicleBatch(standing));
  root.add(tile);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: TYPES,
    track: rail.network,
  });
  vehicles.sync(0);
  const trains = new EarthTrains({ vehicles, rail, types: TYPES });
  return { root, vehicles, trains, standing };
}

function run(vehicles: EarthVehicles, trains: EarthTrains, seconds: number, throttle = 0): void {
  for (let i = 0; i < seconds * 30; i++) {
    trains.update(1 / 30);
    vehicles.update(1 / 30, { throttle, steering: 0, brake: false });
  }
}

describe('trains among standing cars', () => {
  it('stands a library of yard rolling stock: freight, yard engines and light rail', () => {
    const cars = earthRailCars(TYPES);
    const ids = cars.map((car) => car.id);
    expect(ids).toContain(HOPPER);
    expect(ids).toContain('molen.entities.rail.emd_gp38_2');
    expect(ids).toContain('molen.entities.transit.lightrail');
    // Coaches and commuter locomotives stay out of freight yards.
    expect(ids).not.toContain('molen.entities.rail.bombardier_bilevel_coach');
    expect(ids).not.toContain('molen.entities.rail.mpi_mp36ph_3c');
    // Paints come from the consists the locomotives lead; loads take their own.
    expect(cars.find((car) => car.id === HOPPER)?.colors?.length).toBeGreaterThan(0);
    expect(cars.find((car) => car.spec.rail?.profile === 'flat')?.colors).toContain('#e9e4d6');
  });

  /** Drive at up to `limit` m/s, braking over it, until `done` or the time is up. */
  function drive(
    { vehicles, trains }: ReturnType<typeof setup>,
    limit: number,
    seconds: number,
    done: () => boolean = () => false,
  ): void {
    for (let i = 0; i < seconds * 30 && !done(); i++) {
      vehicles.sync(i * 33);
      trains.update(1 / 30);
      const over = Math.abs(vehicles.speed) > limit;
      vehicles.update(1 / 30, { throttle: over ? 0 : 1, steering: 0, brake: over });
    }
    trains.update(1 / 30);
  }

  /** The viewer at the controls of a locomotive `gap` meters short of the standing hoppers. */
  function switcher(yard: ReturnType<typeof setup>, gap: number) {
    const first = yard.standing[0] as VehiclePlacement;
    const rear = first.position[2] - (first.spec.rail?.couplerLength ?? 0) / 2;
    const type = 'molen.entities.rail.emd_gp38_2';
    const half = (TYPES.component<VehicleData>(type, 'vehicle').spec.rail?.couplerLength ?? 0) / 2;
    const train = yard.trains.spawn('freight', 0, 0, {
      pose: { x: 0, z: rear - gap - half, yaw: 0 },
      cars: [{ type }],
    });
    if (!train) throw new Error(yard.trains.message);
    expect(yard.trains.board(train, 'driver')).toBe(true);
    return train;
  }

  it('couples to standing cars at walking pace and works them as its own', () => {
    const yard = setup();
    const { vehicles, trains, standing } = yard;
    const train = switcher(yard, 25);
    const loco = train.cars[0] as string;
    drive(yard, 1.5, 60, () => train.cars.length > 1);
    // The yard's cut, standing coupler to coupler, is the train's now, and its far car leads.
    expect(train.cars).toEqual(['rail-car:2', 'rail-car:1', 'rail-car:0', loco]);
    expect(trains.status()).toMatchObject({
      event: 'coupled',
      consist: '1 unit + 3 cars',
      derailed: false,
      passenger: false,
    });
    expect(trains.trainOf('rail-car:0')).toBe(train);
    expect(vehicles.isOwned('rail-car:0')).toBe(true);
    expect(trains.list()).toEqual([train]);
    // Let go ahead of the locomotive while pushing: they roll on as cars of their own.
    drive(yard, 4, 12);
    expect(trains.uncouple()).toBe(true);
    expect(train.cars).toEqual([loco]);
    const cut = trains.trainOf('rail-car:1');
    expect(cut).toMatchObject({ loose: true, cars: ['rail-car:2', 'rail-car:1', 'rail-car:0'] });
    expect(trains.status()?.event).toBe('uncoupled');
    expect(trains.uncouple()).toBe(false);
    const from = vehicles.world.get('rail-car:0', Transform)?.pos[2] ?? 0;
    for (let i = 0; i < 30 * 20; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: true });
    }
    expect(Math.abs(vehicles.speed)).toBeLessThan(0.01);
    const rolled = (vehicles.world.get('rail-car:0', Transform)?.pos[2] ?? 0) - from;
    expect(rolled).toBeGreaterThan(20);
    expect(standing).toHaveLength(3);
  }, 30_000);

  it('derails on standing cars at speed, and the recover key clears the wreck', () => {
    const yard = setup();
    const { vehicles, trains } = yard;
    const train = switcher(yard, 330);
    const loco = train.cars[0] as string;
    const state = (id: string) => vehicles.world.get(id, VehicleState);
    drive(yard, 40, 90, () => state('rail-car:0')?.derailed !== undefined);
    expect(state('rail-car:0')?.derailed).toBeDefined();
    expect(trains.status()?.event).toBe('derailed');
    // Still sliding: nothing to lift yet.
    expect(vehicles.recover()).toBe(false);
    for (let i = 0; i < 30 * 40; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: true });
    }
    expect(trains.trainOf('rail-car:0')).toMatchObject({ derailed: true, loose: true });
    const lying = [loco, 'rail-car:0', 'rail-car:1', 'rail-car:2'].filter(
      (id) => state(id)?.derailed !== undefined,
    );
    expect(vehicles.recover()).toBe(true);
    trains.update(1 / 30);
    for (const id of lying) {
      expect(state(id)?.derailed).toBeUndefined();
      expect(state(id)?.track).toBeDefined();
      expect(trains.trainOf(id)?.derailed).toBeUndefined();
    }
    expect(trains.trainOf(vehicles.mountedId)).toBe(train);
  }, 30_000);

  it('takes an ambient train in its way as a real one, and gives it an engineer', async () => {
    const yard = setup();
    const { vehicles, trains } = yard;
    const world = vehicles.world;
    // Coming the other way on the yard track, 400 m off: two hoppers behind a switcher.
    const type = 'molen.entities.rail.emd_gp38_2';
    const agent = (id: string, kind: string, z: number, extra: object) =>
      world.spawnRaw(
        {
          transform: { pos: [60, 0.21, z], rot: [0, 1, 0, 0] },
          ambientAgent: {
            kind: 'train',
            type: kind,
            color: '#556677',
            lane: 'x',
            s: 0,
            speed: 6,
            seed: 1,
            length: 18,
            width: 3,
            state: 'move',
            since: 0,
            hops: 0,
            spawnedTick: 0,
            ...extra,
          },
        },
        id,
      );
    agent('npc', type, 400, {});
    agent('npc-1', HOPPER, 418.5, { consist: 'npc', carIndex: 1, offset: 18.5 });
    agent('npc-2', HOPPER, 437, { consist: 'npc', carIndex: 2, offset: 37 });
    const train = trains.spawn('freight', 60, 0, {
      pose: { x: 60, z: 0, yaw: 0 },
      cars: [{ type }],
    });
    if (!train) throw new Error(trains.message);
    expect(trains.board(train, 'driver')).toBe(true);
    const step = (throttle: number) => {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle, steering: 0, brake: throttle === 0 });
    };
    step(0);
    // Far off it stays ambient, its models being built.
    expect(world.exists('npc')).toBe(true);
    for (let i = 0; i < 30 * 60 && world.exists('npc'); i++) {
      if (i % 30 === 0) await new Promise((resolve) => setTimeout(resolve));
      step(vehicles.speed < 8 ? 1 : 0);
    }
    expect(world.exists('npc-2')).toBe(false);
    const taken = trains.list().find((other) => other !== train);
    expect(taken).toMatchObject({
      autonomous: true,
      loose: true,
      cars: ['taken-npc', 'taken-npc-1', 'taken-npc-2'],
    });
    expect(taken?.engineer).toBeDefined();
    const z = (id: string) => world.get(id, Transform)?.pos[2] ?? 0;
    expect(z('taken-npc')).toBeCloseTo(400, 0);
    expect(z('taken-npc-2')).toBeGreaterThan(430);
    // Its engineer stops short of the viewer's train.
    for (let i = 0; i < 30 * 25; i++) step(0);
    expect(z('taken-npc') - z(train.cars[0] as string)).toBeGreaterThan(18);
    expect(world.get('taken-npc', VehicleState)?.derailed).toBeUndefined();
  }, 30_000);

  it('keeps switchers working yard tracks clear of standing cars and the main line', () => {
    const { vehicles, trains } = setup();
    trains.yard([0, 0, 0], { max: 1, radius: 400 });
    const switcher = trains.list().find((train) => train.kind === 'yard');
    expect(switcher).toBeDefined();
    if (!switcher) return;
    expect(switcher.autonomous).toBe(true);
    const x = () => vehicles.world.get(switcher.cars[0] as string, Transform)?.pos[0] ?? 0;
    expect(x()).toBeCloseTo(60, 0);
    let moved = 0;
    let last = vehicles.world.get(switcher.cars[0] as string, Transform)?.pos[2] ?? 0;
    for (let i = 0; i < 90; i++) {
      run(vehicles, trains, 1);
      const z = vehicles.world.get(switcher.cars[0] as string, Transform)?.pos[2] ?? 0;
      moved += Math.abs(z - last);
      last = z;
      expect(
        Math.abs(vehicles.world.get(switcher.cars[0] as string, VehicleState)?.speed ?? 0),
      ).toBeLessThan(5.5);
    }
    // It worked: ran some hundreds of meters at switching speed, still on its yard track.
    expect(moved).toBeGreaterThan(100);
    expect(x()).toBeCloseTo(60, 0);
  });
});

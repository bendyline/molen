import { readFileSync } from 'node:fs';
import {
  AmbientAgent,
  agentRotation,
  carOccupants,
  fmix32,
  installAmbient,
} from '@bendyline/molen-ambient/kernel';
import { createParkedVehicleBatch, isParkedVehicleHidden } from '@bendyline/molen-client/vehicles';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import {
  VehicleInput,
  VehicleState,
  type VehicleStateData,
  vehicleRotation,
} from '@bendyline/molen-kernel/vehicles';
import { componentHandle, Transform } from '@bendyline/molen-kernel/world';
import type { VehicleData, VehiclePlacement } from '@bendyline/molen-schema';
import { markTerrainPavementSurface, tagTerrainObject } from '@bendyline/molen-terrain/client';
import { buildingBoxGeometry, createInstancedPlacements } from '@bendyline/molen-worldgen/client';
import { PLACEMENT_STRIDE } from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { ambientContentFromTypes, EarthAmbient } from '../src/client/ambient';
import { EarthVehicles, type EarthVehiclesOptions } from '../src/client/vehicles';
import { ENTITY_TYPES } from './entity-types';

function setup() {
  const root = new THREE.Group(),
    tile = new THREE.Group();
  const kind = 'molen.entities.vehicle.sedan';
  const placements: VehiclePlacement[] = [
    {
      id: 'car',
      kind,
      color: '#566d82',
      spec: ENTITY_TYPES.component<VehicleData>(kind, 'vehicle').spec,
      position: [1000, 0, 2000],
      yaw: 0,
    },
  ];
  tile.userData.vehicles = placements;
  tagTerrainObject('parked-vehicles', tile);
  tile.position.set(1000, 0, 2000);
  tile.add(createParkedVehicleBatch(placements, [1000, 2000]));
  root.add(tile);
  const vehicles = new EarthVehicles({
    root: root,
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  vehicles.sync(0);
  return { root, tile, placements, vehicles };
}
const SEDAN = 'molen.entities.vehicle.sedan';
const TRAFFIC = 'ambient:car:1';
/**
 * A sedan in traffic 20 m north of the parked one, heading +x, as ambient life leaves it (no
 * ambient systems run): returns a walker's eye at its front left door.
 */
function traffic(vehicles: EarthVehicles, speed = 0): [number, number, number] {
  vehicles.world.spawnRaw(
    {
      ambientAgent: {
        kind: 'car',
        type: SEDAN,
        color: '#8c1f1f',
        lane: 'lane',
        s: 12,
        speed,
        seed: 1,
        length: 4.65,
        width: 1.82,
        state: speed > 0 ? 'move' : 'wait',
        since: 0,
        hops: 0,
        spawnedTick: 0,
      },
      transform: { pos: [1000, 0, 2020], rot: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
      renderable: { kind: 'ambient-vehicle', ref: SEDAN },
    },
    TRAFFIC,
  );
  // Facing +x, the car's left is -z.
  return [1000, 1.7, 2018.5];
}
describe('earth vehicles', () => {
  it('promotes parked cars across the street and keeps detail through the hysteresis band', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { tile, vehicles } = setup();
    const mesh = (tile.children[0] as THREE.Group).children[0] as THREE.Mesh;
    try {
      vehicles.sync(300, [1000, 1.7, 2050]);
      await Promise.resolve();
      expect(vehicles.object.children).toHaveLength(0);
      vehicles.sync(600, [1000, 1.7, 2035]);
      await Promise.resolve();
      const model = vehicles.object.children[0];
      expect(model).toBeDefined();
      expect(isParkedVehicleHidden(mesh, 0)).toBe(true);
      vehicles.sync(900, [1000, 1.7, 2055]);
      expect(vehicles.object.children[0]).toBe(model);
      vehicles.sync(1200, [1000, 1.7, 2070]);
      expect(vehicles.object.children).toHaveLength(0);
      expect(isParkedVehicleHidden(mesh, 0)).toBe(false);
      vehicles.sync(1500, [1000, 1.7, 2055]);
      await Promise.resolve();
      expect(vehicles.object.children).toHaveLength(0);
    } finally {
      vehicles.dispose();
      vi.useRealTimers();
    }
  });

  it('casts a parked car’s shadow by what moves, and its glass pane by pane', async () => {
    const { root, vehicles } = setup();
    vehicles.dispose();
    const paint = new THREE.MeshStandardMaterial({ name: 'paint' });
    const glazing = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.3 });
    const node = (name: string, material: THREE.Material, meshes: number): THREE.Group => {
      const group = new THREE.Group();
      group.name = name;
      for (let i = 0; i < meshes; i++) group.add(new THREE.Mesh(new THREE.BoxGeometry(), material));
      return group;
    };
    const { visual } = ENTITY_TYPES.component<VehicleData>(SEDAN, 'vehicle');
    const wheels = visual.wheelNodes.map((name) => node(name, paint, 3));
    expect(wheels).toHaveLength(4);
    const parked = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () =>
        new THREE.Group().add(
          node('shell', paint, 20),
          node('windows', glazing, 2),
          node('wiper-1', paint, 2),
          node('doorFrontLeft', paint, 5).add(node('pane', glazing, 1)),
          ...wheels,
        ),
      types: ENTITY_TYPES,
    });
    try {
      parked.sync(0, [1000, 1.7, 2010]);
      await vi.waitFor(() => expect(parked.object.children).toHaveLength(1));
      const casts: string[] = [];
      const model = parked.object.children[0] as THREE.Object3D;
      model.traverse((object) => {
        if ((object as THREE.Mesh).isMesh && object.castShadow)
          casts.push(object.parent === model ? 'body' : (object.parent?.name ?? ''));
      });
      const panes = ['pane', 'windows', 'windows'];
      expect(casts.sort()).toEqual(
        ['body', 'doorFrontLeft', ...panes, ...visual.wheelNodes].sort(),
      );
    } finally {
      parked.dispose();
    }
  });

  it('gives a crowd’s cars (a street’s curbs) their models from nearer, with the same hysteresis', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { tile, placements, vehicles } = setup();
    // The same car, offered only near the observer, as a surface tile's curbside cars are.
    tile.userData.vehicles = [];
    tile.userData.vehiclesNear = () => placements;
    try {
      // A lot car 35 m off has its model; this one does not.
      vehicles.sync(300, [1000, 1.7, 2035]);
      await Promise.resolve();
      expect(vehicles.object.children).toHaveLength(0);
      vehicles.sync(600, [1000, 1.7, 2010]);
      await Promise.resolve();
      const model = vehicles.object.children[0];
      expect(model).toBeDefined();
      vehicles.sync(900, [1000, 1.7, 2016]);
      expect(vehicles.object.children[0]).toBe(model);
      vehicles.sync(1200, [1000, 1.7, 2020]);
      expect(vehicles.object.children).toHaveLength(0);
    } finally {
      vehicles.dispose();
      vi.useRealTimers();
    }
  });

  it('refreshes parked support after streaming changes and aligns both axles to the road', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const root = new THREE.Group();
    const road = new THREE.Mesh(new THREE.PlaneGeometry(100, 100).rotateX(-Math.PI / 2));
    road.position.y = 0.3;
    root.add(road);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      const id = vehicles.spawn('molen.entities.vehicle.sedan', [0, 0.3, 0], 0);
      expect(id).toBeDefined();
      await Promise.resolve();
      // Replace the old level road with a sloping one while nobody is driving.
      road.rotation.x = 0.1;
      road.position.y = 0.18;
      vi.advanceTimersByTime(250);
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
      const t = vehicles.world.get(id as string, Transform);
      const state = vehicles.world.get(id as string, VehicleState);
      expect(t?.pos[1]).toBeCloseTo(0.18, 5);
      expect(state?.pitch).toBeCloseTo(0.1, 5);
      expect(state?.roll).toBeCloseTo(0, 5);
      expect(vehicles.object.children[0]?.position.y).toBeCloseTo(0.18, 5);
    } finally {
      vehicles.dispose();
      vi.useRealTimers();
    }
  });

  it('drives across source-height dips while staying on the displayed road', async () => {
    const { createTerrainPyramidStream } = await import('@bendyline/molen-terrain/client');
    const { Heightfield } = await import('@bendyline/molen-terrain/kernel');
    const field = new Heightfield(
      Float32Array.from({ length: 81 }, (_, i) => (Math.floor(i / 9) % 2 === 0 ? 1 : 0)),
      9,
      9,
      { origin: [0, 0], worldSize: [256, 256], height: { min: 0, max: 10 } },
    );
    const stream = createTerrainPyramidStream(
      {
        name: 'driving-dips',
        origin: [0, 0],
        rootSize: 256,
        minLevel: 0,
        maxLevel: 0,
        tileResolution: 9,
        height: { min: 0, max: 10 },
        layers: [],
        skirts: false,
      },
      { load: async () => field },
      {
        initialView: { position: [96, 20, 64], verticalFov: Math.PI / 2, viewportHeight: 900 },
        maxSurfaceTileResolution: 3,
        maxScreenSpaceError: 10000,
        maxSelectedTiles: 4,
        maxResidentTiles: 8,
        maxConcurrentLoads: 4,
        viewDistance: 500,
      },
    );
    await stream.whenIdle();
    const root = stream.object;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(256, 256).rotateX(-Math.PI / 2));
    road.position.set(128, 10.3, 128);
    root.add(road);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: (x, z) => stream.sampleSurfaceHeight(x, z),
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      expect(stream.sampleHeight(96, 32)).toBe(0);
      expect(stream.sampleSurfaceHeight(96, 32)).toBe(10);
      const id = vehicles.spawn('molen.entities.vehicle.sedan', [96, 10.3, 8], 0);
      expect(id).toBeDefined();
      expect(vehicles.board(id as string)).toBe(true);
      for (let i = 0; i < 480; i++) {
        vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
        // On the road, not in the dips ten meters under it. The body rides its springs, most
        // of a millimeter up by the end of the run.
        expect(vehicles.world.get(id as string, Transform)?.pos[1]).toBeCloseTo(10.3, 2);
      }
      expect(vehicles.world.get(id as string, Transform)?.pos[2]).toBeGreaterThan(70);
    } finally {
      vehicles.dispose();
      stream.dispose();
    }
  });

  it('unloads a borrowed car model after walking away while preserving its simulation state', async () => {
    const { tile, vehicles } = setup();
    vehicles.sync(300, [1000, 1.7, 2004]);
    await Promise.resolve();
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    vehicles.release();
    vehicles.sync(performance.now() + 1000, [2000, 2, 3000]);
    expect(vehicles.object.children).toHaveLength(0);
    expect(vehicles.world.exists('car')).toBe(true);
    const mesh = (tile.children[0] as THREE.Group).children[0] as THREE.Mesh;
    expect(isParkedVehicleHidden(mesh, 0)).toBe(true);
    vehicles.sync(performance.now() + 2000, [1000, 1.7, 2004]);
    await Promise.resolve();
    expect(vehicles.object.children).toHaveLength(1);
    vehicles.dispose();
  });
  it('loads the same cabin GLB on approach, retains it on boarding, and demotes unvisited cars', async () => {
    const { tile, vehicles } = setup();
    vehicles.sync(300, [1000, 1.7, 2004]);
    await Promise.resolve();
    const cabinModel = vehicles.object.children[0];
    expect(cabinModel).toBeDefined();
    const mesh = (tile.children[0] as THREE.Group).children[0] as THREE.Mesh;
    expect(isParkedVehicleHidden(mesh, 0)).toBe(true);
    vehicles.sync(performance.now() + 1000, [2000, 2, 3000]);
    expect(vehicles.object.children).toHaveLength(0);
    expect(isParkedVehicleHidden(mesh, 0)).toBe(false);
    vehicles.sync(performance.now() + 2000, [1000, 1.7, 2004]);
    await Promise.resolve();
    const reloaded = vehicles.object.children[0];
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    expect(vehicles.object.children[0]).toBe(reloaded);
    vehicles.view = 'chase';
    vehicles.sync(performance.now() + 3000, [2000, 2, 3000]);
    expect(vehicles.object.children[0]).toBe(reloaded);
    vehicles.dispose();
  });

  it('takes the driven car out of a coarse sun shadow map in its cockpit view only', async () => {
    const { vehicles } = setup();
    vehicles.sync(300, [1000, 1.7, 2004]);
    await Promise.resolve();
    const body = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
    body.castShadow = true;
    (vehicles.object.children[0] as THREE.Object3D).add(body);
    // A driving view's map on High: 0.14 m texels.
    vehicles.shadowTexel = 0.14;
    vehicles.render();
    expect(body.castShadow).toBe(true);
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    vehicles.render();
    expect(body.castShadow).toBe(false);
    vehicles.view = 'chase';
    vehicles.render();
    expect(body.castShadow).toBe(true);
    vehicles.view = 'cockpit';
    vehicles.render();
    expect(body.castShadow).toBe(false);
    // Sun shadows off or parked.
    vehicles.shadowTexel = undefined;
    vehicles.render();
    expect(body.castShadow).toBe(true);
    vehicles.dispose();
  });

  it('names the driven car as the subject of a sun shadow map of its own', async () => {
    const { vehicles } = setup();
    vehicles.sync(300, [1000, 1.7, 2004]);
    await Promise.resolve();
    const model = vehicles.object.children[0] as THREE.Object3D;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshStandardMaterial());
    body.position.y = 0.5;
    model.add(body);
    // On foot beside it: no subject.
    expect(vehicles.shadowSubject).toBeUndefined();
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    const subject = vehicles.shadowSubject;
    expect(subject?.object).toBe(model);
    expect(subject?.radius).toBeGreaterThanOrEqual(Math.hypot(1, 0.5, 2));
    // Measured once: the same sphere every frame keeps the car on the same texels.
    expect(vehicles.shadowSubject).toBe(subject);
    vehicles.view = 'chase';
    expect(vehicles.shadowSubject).toBe(subject);
    vehicles.exit();
    expect(vehicles.shadowSubject).toBeUndefined();
    vehicles.dispose();
  });

  it('disposes an in-flight detail load after the host is disposed', async () => {
    const { root, tile, vehicles: original } = setup();
    original.dispose();
    let finish: (model: THREE.Object3D) => void = () => {};
    const vehicles = new EarthVehicles({
      root: root,
      sampleHeight: () => 0,
      loadModel: () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
      types: ENTITY_TYPES,
    });
    vehicles.sync(0, [1000, 1.7, 2004]);
    vehicles.dispose();
    const model = new THREE.Group();
    finish(model);
    await Promise.resolve();
    expect(model.parent).toBeNull();
    expect(vehicles.object.children).toHaveLength(0);
    expect(root.children).toContain(tile);
  });
  it('makes parked cars entities only near the observer, and reclaims them behind it', () => {
    const { vehicles } = setup();
    vehicles.world.destroy('car');
    vehicles.sync(300, [5000, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    vehicles.sync(600, [1100, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(true);
    vehicles.sync(900, [1000 + 300 * 1.25, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    vehicles.dispose();
  });
  it('has no parked car on a closed street until it opens again', () => {
    const { vehicles, tile } = setup();
    const batch = (tile.children[0] as THREE.Group).children[0] as THREE.Mesh;
    vehicles.sync(300, [1100, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(true);
    const street = { points: [[1003, 1900] as const, [1003, 2100] as const], width: 5 };
    vehicles.setCleared([{ ...street, width: 8 }]);
    vehicles.sync(310, [1100, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    expect(isParkedVehicleHidden(batch, 0)).toBe(true);
    // Closed no wider than the lane beside it, the car is back.
    vehicles.setCleared([street]);
    vehicles.sync(320, [1100, 1.7, 2000]);
    expect(vehicles.world.exists('car')).toBe(true);
    expect(isParkedVehicleHidden(batch, 0)).toBe(false);
    vehicles.dispose();
  });
  it('keeps far parked cars out of the world when a near car gets its model', async () => {
    const { placements, vehicles } = setup();
    const near = placements[0];
    if (near === undefined) throw new Error('no placement');
    placements.push({ ...near, id: 'far', position: [3000, 0, 2000] });
    vehicles.world.destroy('car');
    vehicles.sync(300, [1000, 1.7, 2004]);
    expect(vehicles.world.exists('car')).toBe(true);
    expect(vehicles.world.exists('far')).toBe(false);
    // The model arrives and the vehicles sync again by themselves: still for that observer.
    await Promise.resolve();
    expect(vehicles.object.children).toHaveLength(1);
    expect(vehicles.world.exists('far')).toBe(false);
    // Boarding syncs too.
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    expect(vehicles.world.exists('far')).toBe(false);
    vehicles.dispose();
  });
  it('leaves parked cars alone under an aircraft until it comes down to them', () => {
    const { vehicles } = setup();
    vehicles.world.destroy('car');
    // Overhead at 230 m, and 100 m to the side at 150 m: out of reach either way.
    vehicles.sync(300, [1000, 230, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    vehicles.sync(600, [1100, 150, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    // On the way down the cars beneath are there before the wheels are.
    vehicles.sync(900, [1100, 40, 2000]);
    expect(vehicles.world.exists('car')).toBe(true);
    // Climbing away gives them up again, with the same margin as walking away does.
    vehicles.sync(1200, [1100, 100, 2000]);
    expect(vehicles.world.exists('car')).toBe(false);
    vehicles.dispose();
  });
  it('promotes a real parked entity, drives, survives tile eviction/reload, and exits', () => {
    const { root, tile, placements, vehicles } = setup();
    expect(vehicles.world.exists('car')).toBe(true);
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    // Bendy Sedan driver eye (0.4186, 1.13, -0.1) relative to the parked car at x 1000, z 2000.
    expect(vehicles.cameraPose()?.position[0]).toBeCloseTo(1000.4186);
    for (let i = 0; i < 120; i++)
      vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
    expect(vehicles.world.get('car', Transform)?.pos[2]).toBeGreaterThan(2006);
    root.remove(tile);
    vehicles.sync(performance.now() + 1000);
    expect(vehicles.world.exists('car')).toBe(true);
    tile.clear();
    tile.add(createParkedVehicleBatch(placements, [1000, 2000]));
    root.add(tile);
    vehicles.sync(performance.now() + 2000);
    const mesh = (tile.children[0] as THREE.Group).children[0] as THREE.Mesh;
    expect(isParkedVehicleHidden(mesh, 0)).toBe(true);
    expect(vehicles.exit()).toBeUndefined();
    for (let i = 0; i < 120; i++)
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    const feet = vehicles.exit();
    expect(feet).toBeDefined();
    expect(vehicles.mountedId).toBeUndefined();
    expect(vehicles.world.get('car', Transform)?.pos[2]).toBeGreaterThan(2006);
  });
  it('opens the door beside the walker before boarding and shuts it behind them', () => {
    const { vehicles } = setup();
    const door = (name: string) => vehicles.world.get('car', VehicleState)?.actuators?.[name] ?? 0;
    const settle = () => {
      for (let i = 0; i < 90; i++)
        vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    };
    // The parked sedan faces +z, so a walker at lower x stands on its right.
    const right: [number, number, number] = [998.5, 1.7, 2000];
    expect(vehicles.closedDoor('car', right)).toBe('doorFrontRight');
    expect(vehicles.closedDoor('car', [1001.5, 1.7, 2000])).toBe('doorFrontLeft');
    expect(vehicles.openDoor(right)).toBe(true);
    expect(vehicles.mountedId).toBeUndefined();
    expect(vehicles.closedDoor('car', right)).toBeUndefined();
    expect(vehicles.openDoor(right)).toBe(false);
    settle();
    expect(door('doorFrontRight')).toBe(1);
    expect(door('doorFrontLeft')).toBe(0);
    expect(vehicles.enter(right)).toBe(true);
    settle();
    expect(door('doorFrontRight')).toBe(0);
    const feet = vehicles.exit();
    expect(feet).toBeDefined();
    const [x, y, z] = feet as [number, number, number];
    expect(vehicles.openDoor([x, y + 1.7, z], 'car')).toBe(true);
    settle();
    expect(door('doorFrontLeft')).toBe(1);
    // Still beside the car, the door stays open; walking off shuts it.
    vehicles.sync(performance.now() + 1000, [x, y + 1.7, z]);
    expect(vehicles.closedDoor('car', [x, y + 1.7, z])).toBeUndefined();
    vehicles.sync(performance.now() + 2000, [1010, 1.7, 2000]);
    settle();
    expect(door('doorFrontLeft')).toBe(0);
    vehicles.dispose();
  });
  it('takes over a stopped traffic car: its type and paint, the agent gone as its model shows', async () => {
    const { vehicles } = setup();
    const walker = traffic(vehicles, 3);
    expect(vehicles.nearest(walker)).toBeUndefined();
    expect(vehicles.openDoor(walker)).toBe(false);
    vehicles.world.patch(TRAFFIC, AmbientAgent, { speed: 0.2 });
    expect(vehicles.nearest(walker)).toBe(TRAFFIC);
    expect(vehicles.label(TRAFFIC)).toBe('Bendy Sedan');
    expect(vehicles.closedDoor(TRAFFIC, walker)).toBe('doorFrontLeft');
    expect(vehicles.openDoor(walker)).toBe(true);
    const car = vehicles.nearest(walker) as string;
    expect(car).not.toBe(TRAFFIC);
    // Until the drivable car's model shows, the traffic car stays, held behind its replacement.
    expect(vehicles.world.exists(TRAFFIC)).toBe(true);
    const solids = vehicles.trafficSolids();
    expect(solids).toHaveLength(3);
    for (const solid of solids) {
      expect(solid.z).toBeCloseTo(2020);
      expect(Math.abs(solid.x - 1000) + solid.radius).toBeLessThanOrEqual(4.65 / 2 + 1e-9);
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(vehicles.world.exists(TRAFFIC)).toBe(false);
    expect(vehicles.world.get(car, { name: 'vehicle' })).toMatchObject({
      kind: SEDAN,
      color: '#8c1f1f',
    });
    expect(vehicles.world.get(car, Transform)?.pos).toEqual([1000, 0, 2020]);
    expect(vehicles.world.get(car, VehicleState)?.yaw).toBeCloseTo(Math.PI / 2);
    expect(vehicles.world.get(car, VehicleInput)?.actuators).toEqual({ doorFrontLeft: true });
    expect(vehicles.enter(walker)).toBe(true);
    expect(vehicles.mountedId).toBe(car);
    expect(vehicles.trafficSolids()).toEqual([]);
    vehicles.dispose();
  });
  it('takes over a stopped traffic car whose side stands over the curb', () => {
    const { root, vehicles } = setup();
    // A raised sidewalk whose face runs 0.2 m inside the sedan's right side (+z), above its sills:
    // a lane beside a parking curb can put a wide car there.
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 1.3));
    sidewalk.position.set(1000, 0.3, 2021.35);
    root.add(sidewalk);
    root.updateMatrixWorld(true);
    const walker = traffic(vehicles);
    // A car that is not there yet still needs the room.
    expect(vehicles.spawn(SEDAN, [1000, 0, 2020], Math.PI / 2)).toBeUndefined();
    expect(vehicles.message).toBe('No room for a car here');
    // The one drawn there is taken as it stands.
    expect(vehicles.openDoor(walker)).toBe(true);
    const car = vehicles.nearest(walker) as string;
    expect(car).not.toBe(TRAFFIC);
    expect(vehicles.enter(walker)).toBe(true);
    expect(vehicles.mountedId).toBe(car);
    vehicles.dispose();
  });
  it('keeps a taken traffic car on a road raised above the sampled terrain', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    // A road on a fill 1.5 m above the terrain sample, past the 0.65 m a support ray starts
    // above the sample: settling read from there put the car under the road.
    const root = new THREE.Group();
    const road = new THREE.Mesh(new THREE.PlaneGeometry(100, 100).rotateX(-Math.PI / 2));
    road.position.set(1000, 1.5, 2020);
    root.add(road);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      const [x, y, z] = traffic(vehicles);
      vehicles.world.patch(TRAFFIC, Transform, { pos: [1000, 1.5, 2020] });
      const walker: [number, number, number] = [x, y + 1.5, z];
      expect(vehicles.openDoor(walker)).toBe(true);
      const car = vehicles.nearest(walker) as string;
      expect(car).not.toBe(TRAFFIC);
      for (let i = 0; i < 4; i++) {
        vi.advanceTimersByTime(250);
        vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
        expect(vehicles.world.get(car, Transform)?.pos[1]).toBeCloseTo(1.5, 3);
      }
    } finally {
      vehicles.dispose();
      vi.useRealTimers();
    }
  });
  it('returns a taken car nobody drove to traffic out of model range, and leaves a driven one parked', async () => {
    const { vehicles } = setup();
    const walker = traffic(vehicles);
    expect(vehicles.openDoor(walker)).toBe(true);
    const car = vehicles.nearest(walker) as string;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(vehicles.world.exists(TRAFFIC)).toBe(false);
    vehicles.sync(performance.now() + 1000, [1000, 1.7, 2200]);
    expect(vehicles.world.exists(car)).toBe(false);
    expect(vehicles.world.get(TRAFFIC, AmbientAgent)).toMatchObject({
      type: SEDAN,
      color: '#8c1f1f',
      lane: 'lane',
      s: 12,
      speed: 0,
      state: 'wait',
    });
    expect(vehicles.world.get(TRAFFIC, Transform)?.pos).toEqual([1000, 0, 2020]);
    expect(vehicles.trafficSolids()).toEqual([]);
    // One press boards it; driven off and left, it stays parked and traffic yields to it.
    expect(vehicles.enter(walker)).toBe(true);
    const driven = vehicles.mountedId as string;
    await new Promise((resolve) => setTimeout(resolve, 0));
    for (let i = 0; i < 60; i++)
      vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
    for (let i = 0; i < 120; i++)
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    expect(vehicles.exit()).toBeDefined();
    vehicles.sync(performance.now() + 3000, [1000, 1.7, 2200]);
    expect(vehicles.world.exists(driven)).toBe(true);
    expect(vehicles.world.exists(TRAFFIC)).toBe(false);
    expect(vehicles.trafficSolids()).toHaveLength(3);
    vehicles.dispose();
  });
  describe('the people in a taken traffic car', () => {
    const content = ambientContentFromTypes(ENTITY_TYPES, async () => undefined);
    const seats = content.occupants?.[SEDAN] ?? [];
    /** A traffic seed whose sedan carries `count` people. */
    const seedFor = (count: number): number => {
      for (let i = 1; i < 10_000; i++) {
        const seed = fmix32(i);
        if (carOccupants(seed, seats).length === count) return seed;
      }
      throw new Error(`No seed seats ${count}`);
    };
    /** Vehicles and ambient life sharing a world, with (or without) a street under the traffic car. */
    const street = (
      options: { sidewalks?: boolean; loadModel?: () => Promise<THREE.Object3D> } = {},
    ) => {
      const root = new THREE.Group();
      let ambient: EarthAmbient | undefined;
      const vehicles = new EarthVehicles({
        root,
        sampleHeight: () => 0,
        loadModel: options.loadModel ?? (async () => new THREE.Group()),
        types: ENTITY_TYPES,
        occupants: () => ambient,
      });
      ambient = new EarthAmbient({
        world: vehicles.world,
        parent: root,
        settings: { rail: false, aircraft: false, boats: false },
        content,
      });
      if (options.sidewalks !== false)
        ambient.handle.addDocument({
          format: 'molen/transport-network@1',
          sidewalks: true,
          ways: [
            {
              class: 'road',
              subclass: 'residential',
              points: [
                [900, 2020],
                [1300, 2020],
              ],
            },
          ],
        });
      vehicles.sync(0);
      return { vehicles, ambient };
    };
    const Figure = componentHandle('figure');
    const walkers = (vehicles: EarthVehicles) =>
      [...vehicles.world.query(AmbientAgent, Transform)]
        .filter(([, agent]) => agent.kind === 'pedestrian')
        .map(([id, agent, t]) => ({ id, agent, pos: t.pos }));
    const shown = () => new Promise((resolve) => setTimeout(resolve, 0));

    it('step out onto the pavement as its model shows, looking as they did inside', async () => {
      const { vehicles, ambient } = street();
      const seed = seedFor(3);
      const walker = traffic(vehicles);
      vehicles.world.patch(TRAFFIC, AmbientAgent, { seed });
      const people = ambient.occupantsOf({ type: SEDAN, seed });
      expect(people).toHaveLength(3);
      expect(vehicles.openDoor(walker)).toBe(true);
      // Still in the traffic car until its stand-in's model shows.
      expect(walkers(vehicles)).toHaveLength(0);
      await shown();
      expect(vehicles.world.exists(TRAFFIC)).toBe(false);
      const out = walkers(vehicles);
      expect(out).toHaveLength(3);
      const network = ambient.handle.network;
      for (const [i, person] of people.entries()) {
        const one = out.find(({ agent }) => agent.seed === person.seed);
        expect(one, `occupant ${i}`).toBeDefined();
        expect(one?.agent.type).toBe(person.type);
        expect(vehicles.world.get(one?.id ?? '', Figure)).toMatchObject({ ...person.figure });
        expect(network.lane(one?.agent.lane ?? '')?.class).toBe('walk');
        // Beside the car, off the carriageway, on the side of the car their seat is on.
        const [x, , z] = one?.pos ?? [0, 0, 0];
        expect(Math.abs(x - 1000)).toBeLessThan(6);
        expect(Math.abs(z - 2020)).toBeGreaterThan(2.5);
        expect(Math.abs(z - 2020)).toBeLessThan(9);
        // Facing +x, the car's left (+x in its own frame) is -z.
        if (person.seat.position[0] !== 0)
          expect(Math.sign(z - 2020)).toBe(-Math.sign(person.seat.position[0]));
      }
      // Nobody stands on anyone else.
      for (const a of out)
        for (const b of out)
          if (a.id < b.id)
            expect(Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2])).toBeGreaterThan(1);
      // The car is theirs no longer: one more press boards it.
      expect(vehicles.enter(walker)).toBe(true);
      expect(walkers(vehicles)).toHaveLength(3);
      ambient.dispose();
      vehicles.dispose();
    });

    it('step out when one press boards the car before its model shows', async () => {
      const { vehicles, ambient } = street();
      const seed = seedFor(2);
      const walker = traffic(vehicles);
      vehicles.world.patch(TRAFFIC, AmbientAgent, { seed });
      expect(vehicles.enter(walker)).toBe(true);
      expect(vehicles.mountedId).toBeDefined();
      expect(walkers(vehicles)).toHaveLength(0);
      await shown();
      expect(vehicles.world.exists(TRAFFIC)).toBe(false);
      expect(walkers(vehicles)).toHaveLength(2);
      ambient.dispose();
      vehicles.dispose();
    });

    it('stay in a car whose stand-in never shows', async () => {
      const { vehicles, ambient } = street({
        loadModel: async () => {
          throw new Error('no model');
        },
      });
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const walker = traffic(vehicles);
        vehicles.world.patch(TRAFFIC, AmbientAgent, { seed: seedFor(3) });
        expect(vehicles.openDoor(walker)).toBe(true);
        await shown();
        expect(vehicles.world.exists(TRAFFIC)).toBe(true);
        expect(walkers(vehicles)).toHaveLength(0);
      } finally {
        error.mockRestore();
        ambient.dispose();
        vehicles.dispose();
      }
    });

    it('are others when a car they left drives on, and the same where they could not get out', async () => {
      // On a street: the people walked away, so the car that rejoins traffic carries others.
      const first = street();
      const seed = seedFor(2);
      let walker = traffic(first.vehicles);
      first.vehicles.world.patch(TRAFFIC, AmbientAgent, { seed });
      expect(first.vehicles.openDoor(walker)).toBe(true);
      await shown();
      expect(walkers(first.vehicles)).toHaveLength(2);
      first.vehicles.sync(performance.now() + 1000, [1000, 1.7, 2200]);
      const back = first.vehicles.world.get(TRAFFIC, AmbientAgent);
      expect(back).toMatchObject({ type: SEDAN, color: '#8c1f1f', state: 'wait' });
      expect(back?.seed).not.toBe(seed);
      first.ambient.dispose();
      first.vehicles.dispose();
      // No footway within reach: nobody appears, and the car keeps its people.
      const second = street({ sidewalks: false });
      walker = traffic(second.vehicles);
      second.vehicles.world.patch(TRAFFIC, AmbientAgent, { seed });
      expect(second.vehicles.openDoor(walker)).toBe(true);
      await shown();
      expect(second.vehicles.world.exists(TRAFFIC)).toBe(false);
      expect(walkers(second.vehicles)).toHaveLength(0);
      second.vehicles.sync(performance.now() + 1000, [1000, 1.7, 2200]);
      expect(second.vehicles.world.get(TRAFFIC, AmbientAgent)?.seed).toBe(seed);
      second.ambient.dispose();
      second.vehicles.dispose();
    });

    it('stay unseen with people in cars turned off', async () => {
      const root = new THREE.Group();
      let ambient: EarthAmbient | undefined;
      const vehicles = new EarthVehicles({
        root,
        sampleHeight: () => 0,
        loadModel: async () => new THREE.Group(),
        types: ENTITY_TYPES,
        occupants: () => ambient,
      });
      ambient = new EarthAmbient({
        world: vehicles.world,
        parent: root,
        settings: { rail: false, aircraft: false, boats: false, occupants: false },
        content,
      });
      const seed = seedFor(3);
      expect(ambient.occupantsOf({ type: SEDAN, seed })).toEqual([]);
      const walker = traffic(vehicles);
      vehicles.world.patch(TRAFFIC, AmbientAgent, { seed });
      expect(vehicles.openDoor(walker)).toBe(true);
      await shown();
      expect(walkers(vehicles)).toHaveLength(0);
      ambient.dispose();
      vehicles.dispose();
    });
  });
  it('keeps the queue behind a taken traffic car clear of it, and lets it go once driven away', async () => {
    const { vehicles } = setup();
    const ambient = installAmbient(vehicles.world, { classes: ['car'] });
    ambient.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'road',
          oneway: true,
          lanes: 2,
          speed: 12,
          points: [
            [900, 2020],
            [1300, 2020],
          ],
        },
      ],
    });
    // The lane nearer -z (the taken car's left, facing +x) and the one beside it.
    const [lane, next] = [...ambient.network.laneIds()]
      .map((id) => ({ id, z: ambient.network.sampleLane(id, 100)?.z ?? 0 }))
      .sort((a, b) => a.z - b.z);
    if (!lane || !next) throw new Error('Missing test lanes');
    const agent = (id: string, laneId: string, s: number, speed: number, type = 'proxy') => {
      const sample = ambient.network.sampleLane(laneId, s);
      if (!sample) throw new Error('Missing lane sample');
      vehicles.world.spawnRaw(
        {
          ambientAgent: {
            kind: 'car',
            type,
            color: '#8c1f1f',
            lane: laneId,
            s,
            speed,
            seed: 1,
            length: type === SEDAN ? 4.65 : 4,
            width: type === SEDAN ? 1.82 : 2,
            state: speed > 0 ? 'move' : 'wait',
            since: 0,
            hops: 0,
            spawnedTick: 0,
          },
          transform: { pos: [sample.x, sample.y, sample.z], rot: agentRotation(sample, true) },
        },
        id,
      );
    };
    agent('leader', lane.id, 100, 0, SEDAN);
    agent('follower', lane.id, 100 - 4.65 / 2 - 2 - 2, 0);
    agent('beside', next.id, 80, 8);
    const at = (id: string) => vehicles.world.get(id, Transform)?.pos[0] ?? Number.NaN;
    const leaderX = at('leader');
    // The walker stands at the leader's front door, holding it (and so the queue) up.
    const walker: [number, number, number] = [leaderX + 1.2, 1.7, lane.z - 1];
    const frames = (n: number, throttle = 0) => {
      for (let i = 0; i < n; i++) {
        ambient.setSolids([
          ...(vehicles.mountedId ? [] : [{ x: walker[0], z: walker[2], radius: 0.5 }]),
          ...vehicles.trafficSolids(),
        ]);
        vehicles.update(1 / 60, { throttle, steering: 0, brake: throttle === 0 });
      }
    };
    frames(30);
    const followerX = at('follower');
    expect(at('leader')).toBeCloseTo(leaderX);
    expect(vehicles.openDoor(walker)).toBe(true);
    const car = vehicles.nearest(walker) as string;
    frames(30);
    expect(at('leader')).toBeCloseTo(leaderX);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(vehicles.world.exists('leader')).toBe(false);
    frames(180);
    // Gone from the lane, the leader's replacement still holds the follower at its gap.
    expect(at('follower')).toBeCloseTo(followerX, 1);
    expect(at('follower') + 2).toBeLessThan(at(car) - 4.65 / 2);
    // The next lane flows past it.
    expect(at('beside') - 2).toBeGreaterThan(at(car) + 4.65 / 2);
    expect(vehicles.enter(walker)).toBe(true);
    frames(240, 1);
    expect(at(car)).toBeGreaterThan(leaderX + 10);
    expect(at('follower')).toBeGreaterThan(followerX + 5);
    expect(at('follower') + 2).toBeLessThan(at(car) - 4.65 / 2);
    vehicles.dispose();
  });
  it('reclaims unmodified streamed entities and handles duplicate tiles and floating origin', () => {
    const { root, tile, placements, vehicles } = setup();
    const copy = new THREE.Group();
    copy.userData.vehicles = placements;
    tagTerrainObject('parked-vehicles', copy);
    copy.position.copy(tile.position);
    copy.add(createParkedVehicleBatch(placements, [1000, 2000]));
    root.add(copy);
    vehicles.sync(300);
    expect(vehicles.world.query({ name: 'vehicle' }).count()).toBe(1);
    root.position.set(-1000, 0, -2000);
    root.updateMatrixWorld(true);
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    expect(vehicles.cameraPose()?.position[2]).toBeCloseTo(1999.9);
    vehicles.dispose();
    const other = setup();
    other.root.remove(other.tile);
    other.vehicles.sync(500);
    expect(other.vehicles.world.exists('car')).toBe(false);
  });
  it('matches fixed-step motion across rendering frame rates and clips chase views at walls', () => {
    const a = setup().vehicles,
      b = setup().vehicles;
    a.enter([998.5, 1.7, 2000]);
    b.enter([998.5, 1.7, 2000]);
    for (let i = 0; i < 120; i++) a.update(1 / 60, { throttle: 1, steering: 0.2, brake: false });
    for (let i = 0; i < 60; i++) b.update(1 / 30, { throttle: 1, steering: 0.2, brake: false });
    expect(a.world.get('car', Transform)).toEqual(b.world.get('car', Transform));
    expect(a.world.get('car', VehicleState)).toEqual(b.world.get('car', VehicleState));
    a.view = 'chase';
    expect(a.cameraPose()?.position[1]).toBeGreaterThan(2);
  });
});

it('blocks the chassis against buildings and prevents a chase camera from passing through a wall', () => {
  // The collision tree rescans the scene at most every 200 ms while the car stays put.
  vi.useFakeTimers({ toFake: ['performance'] });
  try {
    const { root, vehicles } = setup();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(20, 4, 0.4), new THREE.MeshBasicMaterial());
    wall.position.set(1000, 2, 2010);
    root.add(wall);
    expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
    for (let i = 0; i < 300; i++)
      vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
    expect(vehicles.world.get('car', Transform)?.pos[2]).toBeLessThan(2007.6);
    expect(vehicles.speed).toBe(0);
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(20, 4, 0.4),
      new THREE.MeshBasicMaterial(),
    );
    rearWall.position.set(1000, 2, (vehicles.world.get('car', Transform)?.pos[2] ?? 0) - 3);
    root.add(rearWall);
    vi.advanceTimersByTime(250);
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    vehicles.view = 'chase';
    const pose = vehicles.cameraPose();
    expect(pose?.position[2]).toBeGreaterThan(rearWall.position.z);
  } finally {
    vi.useRealTimers();
  }
});

it('stops a car at a row of box props, a barrier a map override stands across a road', () => {
  // Drawn as the prop layer draws them (worldgen-earth's renderers.ts): one instanced mesh.
  const wall = (at: number): THREE.Object3D => {
    const data = new Float32Array(7 * PLACEMENT_STRIDE);
    for (let i = 0; i < 7; i++)
      data.set([(i - 3) * 4, 0, at, 0, 4, 0.9, 0.3, 0.8, 0.8, 0.8], i * PLACEMENT_STRIDE);
    return createInstancedPlacements(
      { setId: 'props', modelRef: 'builtin:box', count: 7, data },
      buildingBoxGeometry('builtin:box') as THREE.BufferGeometry,
      new THREE.MeshBasicMaterial(),
    );
  };
  const drive = (barrier: THREE.Object3D | undefined): number => {
    const root = new THREE.Group();
    root.add(
      new THREE.Mesh(
        new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial(),
      ),
    );
    if (barrier) root.add(barrier);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      const car = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
      expect(vehicles.board(car)).toBe(true);
      for (let i = 0; i < 600; i++) {
        vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
        vi.advanceTimersByTime(17);
      }
      return vehicles.world.get(car, Transform)?.pos[2] ?? Number.NaN;
    } finally {
      vehicles.dispose();
    }
  };
  vi.useFakeTimers({ toFake: ['performance'] });
  try {
    expect(drive(undefined)).toBeGreaterThan(150);
    // Its nose at the barrier, from a standing start and at speed.
    expect(drive(wall(30))).toBeLessThan(28.5);
    expect(drive(wall(120))).toBeLessThan(118.5);
  } finally {
    vi.useRealTimers();
  }
});

it('rests a wheel across a crack between two road meshes instead of dropping it in', () => {
  // Paving 0.3 m over the terrain, in two slabs with a 20 cm crack between them across the road,
  // like the wedge two road features once left where they met at an angle, right under the
  // front axle of a car that stops there.
  const root = new THREE.Group(),
    tile = new THREE.Group();
  const spec = ENTITY_TYPES.component<VehicleData>(SEDAN, 'vehicle').spec;
  const placements: VehiclePlacement[] = [
    { id: 'car', kind: SEDAN, color: '#566d82', spec, position: [1000, 0, 2000], yaw: 0 },
  ];
  tile.userData.vehicles = placements;
  tagTerrainObject('parked-vehicles', tile);
  tile.position.set(1000, 0, 2000);
  tile.add(createParkedVehicleBatch(placements, [1000, 2000]));
  root.add(tile);
  const crack = 2000 + spec.wheelbase / 2;
  for (const [from, to] of [
    [1980, crack - 0.1],
    [crack + 0.1, 2020],
  ] as const) {
    const slab = new THREE.Mesh(
      new THREE.PlaneGeometry(20, to - from).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial(),
    );
    slab.position.set(1000, 0, (from + to) / 2);
    root.add(slab);
  }
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => -0.3,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  vehicles.sync(0);
  expect(vehicles.enter([998.5, 1.7, 2000])).toBe(true);
  let lowest = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 90; i++) {
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    lowest = Math.min(lowest, vehicles.world.get('car', Transform)?.pos[1] ?? lowest);
  }
  // The front tires span the crack, sagging a centimeter or two; read at one point under each
  // axle end they fell to the terrain, and the body sank half that, nose down.
  expect(lowest).toBeGreaterThan(-0.03);
  vehicles.dispose();
});

it('drives past a hydrant on the street as on the street, not up a ramp to its cap', () => {
  // A street draped 0.32 m over the terrain, and on it, a meter clear of a sedan's right side, a
  // hydrant whose cap stands 0.5 m over the street and overhangs its body, as the street
  // fixtures' boxes do. The cap's top was graded toward as an edge of the ground: the street
  // rose toward it for five meters, the right wheels climbed that and the car rolled and hopped.
  const root = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), material);
  street.position.set(1000, 0.32, 2000);
  markTerrainPavementSurface(street);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 12), material);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 12), material);
  const spec = ENTITY_TYPES.component<VehicleData>(SEDAN, 'vehicle').spec;
  const side = 1000 - spec.width / 2 - 1;
  body.position.set(side, 0.32 + 0.225, 2000);
  cap.position.set(side, 0.32 + 0.475, 2000);
  root.add(street, body, cap);
  root.updateMatrixWorld(true);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    const id = vehicles.spawn(SEDAN, [1000, 0.32, 1985], 0, { retain: true }) as string;
    expect(vehicles.board(id)).toBe(true);
    let highest = Number.NEGATIVE_INFINITY;
    let tilt = 0;
    for (let i = 0; i < 360; i++) {
      const state = vehicles.world.get(id, VehicleState);
      vehicles.update(1 / 60, {
        throttle: (state?.speed ?? 0) < 4 ? 0.5 : 0,
        steering: 0,
        brake: false,
      });
      const after = vehicles.world.get(id, VehicleState);
      highest = Math.max(highest, vehicles.world.get(id, Transform)?.pos[1] ?? highest);
      tilt = Math.max(tilt, Math.abs((after?.roll ?? 0) + (after?.bodyRoll ?? 0)));
    }
    // Past the hydrant, on the street all the way: no rise, no roll, nothing struck.
    expect(vehicles.world.get(id, Transform)?.pos[2]).toBeGreaterThan(2000 + spec.length);
    expect(highest).toBeLessThan(0.32 + 0.03);
    expect(tilt).toBeLessThan(0.02);
    expect(vehicles.world.get(id, VehicleState)?.freeBody).toBeUndefined();
    expect(Object.keys(vehicles.world.get(id, VehicleState)?.damage ?? {})).toEqual([]);
  } finally {
    vehicles.dispose();
  }
});

it('stands level on a street graded level across a hillside, short of an open drop', () => {
  // A street drawn level at 0.32 m up to x = 5, and beyond it, without a riser, lower ground
  // 20 cm down; the elevation grid under both falls 30% along +x, as it can under a street
  // graded across a bluff. Grading judged the drop by the grid's slope: carried on down the
  // grid, the street "should" have been far lower by the edge, so the lower ground read as a
  // step up and the street was raised toward it, and a car standing there sat nose up.
  const root = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  for (const [x0, x1, y] of [
    [-20, 5, 0.32],
    [5, 25, 0.12],
  ] as const) {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0, 40).rotateX(-Math.PI / 2),
      material,
    );
    ground.position.set((x0 + x1) / 2, y, 0);
    markTerrainPavementSurface(ground);
    root.add(ground);
  }
  root.updateMatrixWorld(true);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: (x) => -0.3 * x,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    // Facing the drop (+x), its front wheels 1.8 m short of it.
    const id = vehicles.spawn(SEDAN, [1.8, 0.32, 0], Math.PI / 2, { retain: true }) as string;
    expect(vehicles.board(id)).toBe(true);
    for (let i = 0; i < 90; i++) vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
    const state = vehicles.world.get(id, VehicleState);
    expect(vehicles.world.get(id, Transform)?.pos[1]).toBeCloseTo(0.32, 2);
    expect(Math.abs((state?.pitch ?? 0) + (state?.bodyPitch ?? 0))).toBeLessThan(0.005);
  } finally {
    vehicles.dispose();
  }
});

it('keeps parked cars asleep where they were parked, on a deck the car collision cannot see', () => {
  // Garage stalls 20 m up and closer together than the cars are wide. The vehicle collision
  // neighborhood follows only a mounted car, so nothing under them is solid to a parked car: one
  // stepped there loses its deck and, boxed in by its neighbors, never comes to rest.
  const root = new THREE.Group(),
    tile = new THREE.Group();
  const spec = ENTITY_TYPES.component<VehicleData>(SEDAN, 'vehicle').spec;
  expect(spec.actuators).toBeDefined();
  const placements: VehiclePlacement[] = [0, 1, 2].map((i) => ({
    id: `stall-${i}`,
    kind: SEDAN,
    color: '#566d82',
    spec,
    position: [1000 + i * 1.6, 20, 2000],
    yaw: 0.1 * i,
  }));
  tile.userData.vehicles = placements;
  tagTerrainObject('parked-vehicles', tile);
  root.add(tile);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    vehicles.sync(0);
    const states = placements.map((p) => vehicles.world.get(p.id, VehicleState));
    for (let i = 0; i < 120; i++)
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
    placements.forEach((p, i) => {
      // Never stepped: the state each car spawned with, in the stall it was parked in.
      expect(vehicles.world.get(p.id, VehicleState)).toBe(states[i]);
      expect(vehicles.world.get(p.id, Transform)?.pos).toEqual(p.position);
    });
  } finally {
    vehicles.dispose();
  }
});

it('adds the rider lean to the steering of a cycle and leaves a car alone', () => {
  const types = createTypeLibrary(
    ['entities.types.json', 'vehicle.types.json', 'cycle.types.json'].map((name) =>
      JSON.parse(
        readFileSync(new URL(`../../../content/entities/types/${name}`, import.meta.url), 'utf8'),
      ),
    ),
  );
  const cycle = types
    .idsWith('vehicle')
    .find((id) => types.component<VehicleData>(id, 'vehicle').spec.cycle !== undefined);
  if (cycle === undefined) throw new Error('No cycle type in the entities content');
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types,
  });
  try {
    const steering = (id: string, steer: number, lean: number): number | undefined => {
      vehicles.update(1 / 60, { throttle: 0, steering: steer, brake: true }, lean);
      return vehicles.world.get(id, VehicleInput)?.steering;
    };
    const bike = vehicles.spawn(cycle, [0, 0, 0], 0) as string;
    expect(vehicles.board(bike)).toBe(true);
    // A ridden machine's steering asks for a lean, so the rider's own adds to it, within a full one.
    expect(steering(bike, 0, 0)).toBe(0);
    expect(steering(bike, 0, -1)).toBe(-1);
    expect(steering(bike, 0.25, 0.5)).toBeCloseTo(0.75);
    expect(steering(bike, 0.8, 0.5)).toBe(1);
    expect(vehicles.exit()).toBeDefined();
    const car = vehicles.spawn(SEDAN, [20, 0, 0], 0) as string;
    expect(vehicles.board(car)).toBe(true);
    expect(steering(car, 0.25, 0.5)).toBe(0.25);
    expect(steering(car, 0, 1)).toBe(0);
  } finally {
    vehicles.dispose();
  }
});

it('turns the rider lean into a hard turn on skis, and lets a dig through a held brake', () => {
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    const input = () => vehicles.world.get(ridden, VehicleInput);
    const ridden = vehicles.spawn('molen.entities.cycle.skis', [0, 0, 0], 0) as string;
    expect(vehicles.pushingOff(true)).toBe(false);
    expect(vehicles.board(ridden)).toBe(true);
    // Beside the steering, not on top of it: Q/E is another turn than A/D here.
    vehicles.update(1 / 60, { throttle: 0, steering: 0.25, brake: false }, 1);
    expect(input()).toMatchObject({ steering: 0.25, pivot: 1 });
    vehicles.update(1 / 60, { throttle: 0, steering: 0.25, brake: false }, 0);
    expect(input()?.pivot).toBeUndefined();
    // A resting vehicle's held brake lets go for a skier who digs in, until the push is done.
    expect(vehicles.pushingOff()).toBe(false);
    expect(vehicles.pushingOff(true)).toBe(true);
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false, dig: true, skid: 0.5 });
    expect(input()).toMatchObject({ dig: true, skid: 0.5 });
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false, dig: true });
    vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
    expect(input()?.dig).toBeUndefined();
    expect(vehicles.pushingOff()).toBe(true);
    for (let i = 0; i < 90; i++)
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false });
    expect(vehicles.pushingOff()).toBe(false);
    // Nothing else digs in.
    expect(vehicles.exit()).toBeDefined();
    const car = vehicles.spawn(SEDAN, [20, 0, 0], 0) as string;
    expect(vehicles.board(car)).toBe(true);
    expect(vehicles.pushingOff(true)).toBe(false);
  } finally {
    vehicles.dispose();
  }
});

describe('getting out of a crashed car', () => {
  /** Flat ground, and a tree at x 0, z 60: a trunk and a cone crown from `crownBase` up. */
  function grove(crownBase = 3): THREE.Group {
    const root = new THREE.Group();
    const material = new THREE.MeshBasicMaterial();
    root.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material));
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 6, 8), material);
    trunk.position.set(0, 3, 60);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(3, 7, 8), material);
    crown.position.set(0, crownBase + 3.5, 60);
    root.add(trunk, crown);
    root.updateMatrixWorld(true);
    return root;
  }
  /** A driven sedan, put where a crash left it: off its wheels at `pos`, pitched and rolled. */
  function wreck(
    root: THREE.Group,
    pos: [number, number, number],
    pitch: number,
    roll = 0,
  ): { vehicles: EarthVehicles; id: string } {
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
    expect(vehicles.board(id)).toBe(true);
    vehicles.world.patch(id, Transform, { pos, rot: vehicleRotation(0, pitch, roll) });
    vehicles.world.set(id, VehicleState, {
      ...(vehicles.world.get(id, VehicleState) as VehicleStateData),
      pitch,
      roll,
      freeBody: { velocity: [0, 0, 0], omega: [0, 0, 0] },
    });
    return { vehicles, id };
  }
  const braking = (vehicles: EarthVehicles, frames: number): void => {
    for (let i = 0; i < frames; i++)
      vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: true });
  };

  it.each([
    // Caught in the crown, four meters up: it hangs there, and once said it was speeding up.
    ['caught in the crown', 2, [0, 4, 60], -0.3, 0.2],
    // Nose up against the trunk under a crown low enough to cover both doors.
    ['nose up under a low crown', 1.5, [0, 2, 58.7], -1.1, 0],
  ] as const)('lets the driver out of a sedan %s, onto the ground beside it', (_, base, pos, pitch, roll) => {
    const { vehicles, id } = wreck(grove(base), [...pos], pitch, roll);
    try {
      braking(vehicles, 120);
      const lying = vehicles.world.get(id, Transform)?.pos ?? [0, 0, 0];
      const feet = vehicles.exit();
      expect(vehicles.message).toBe('');
      expect(feet).toBeDefined();
      expect(vehicles.mountedId).toBeUndefined();
      const [x, y, z] = feet as [number, number, number];
      expect(y).toBeCloseTo(0.02, 6);
      expect(Math.hypot(x - lying[0], z - lying[2])).toBeGreaterThan(1);
      // Not inside the trunk.
      expect(Math.hypot(x, z - 60)).toBeGreaterThan(0.7);
    } finally {
      vehicles.dispose();
    }
  });

  it('lets the driver out of a car that reports speed it is not moving at', () => {
    const { vehicles, id } = wreck(grove(), [0, 1.5, 55], 0, Math.PI);
    try {
      const jam = (): void => {
        braking(vehicles, 1);
        vehicles.world.patch(id, VehicleState, { speed: 5 });
      };
      jam();
      // Not yet seen to hold still: it might be moving.
      expect(vehicles.exit()).toBeUndefined();
      expect(vehicles.message).toBe('Wait for it to come to rest');
      for (let i = 0; i < 60; i++) jam();
      expect(vehicles.exit()).toBeDefined();
      expect(vehicles.mountedId).toBeUndefined();
    } finally {
      vehicles.dispose();
    }
  });

  it('climbs out of a stopped car boxed in on its wheels when asked again', () => {
    // A low roof over everything within 15 m: no door, and no ground around, has room to stand.
    const root = grove();
    const roof = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 30), new THREE.MeshBasicMaterial());
    roof.position.set(0, 1.8, 0);
    root.add(roof);
    root.updateMatrixWorld(true);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
      expect(vehicles.board(id)).toBe(true);
      // Just stopped: drive out of it.
      expect(vehicles.exit()).toBeUndefined();
      expect(vehicles.message).toBe('Exit blocked — move to an open space');
      braking(vehicles, 60);
      // Asked again while it stands still: out, onto the ground beside it.
      const feet = vehicles.exit();
      expect(feet).toBeDefined();
      expect(feet?.[1]).toBeCloseTo(0.02, 6);
      expect(Math.abs(feet?.[0] ?? 0)).toBeGreaterThan(0.91);

      // Stopped a while before the first try, it says the next one climbs out.
      expect(vehicles.board(id)).toBe(true);
      braking(vehicles, 60);
      expect(vehicles.exit()).toBeUndefined();
      expect(vehicles.message).toBe('Doors blocked — try again to climb out');
      expect(vehicles.exit()).toBeDefined();
    } finally {
      vehicles.dispose();
    }
  });
});

describe('a stuck car', () => {
  /** Flat ground and a wall across the way at z 4, 0.6 m thick, 12 m wide, 3 m high. */
  function walled(): { vehicles: EarthVehicles; id: string } {
    const root = new THREE.Group();
    const material = new THREE.MeshBasicMaterial();
    root.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 3, 0.6), material);
    wall.position.set(0, 1.5, 4);
    root.add(wall);
    root.updateMatrixWorld(true);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
    expect(vehicles.board(id)).toBe(true);
    return { vehicles, id };
  }
  const drive = (vehicles: EarthVehicles, throttle: number, frames: number): void => {
    for (let i = 0; i < frames; i++)
      vehicles.update(1 / 60, { throttle, steering: 0, brake: false });
  };

  it('is blocked once its driver has pushed into a wall for a few seconds, and not before', () => {
    const { vehicles } = walled();
    try {
      expect(vehicles.blocked).toBe(false);
      drive(vehicles, 1, 60);
      expect(vehicles.blocked).toBe(false);
      drive(vehicles, 1, 240);
      expect(vehicles.blocked).toBe(true);
      // Let off the throttle, it is not pushing: not blocked.
      drive(vehicles, 0, 1);
      expect(vehicles.blocked).toBe(false);
    } finally {
      vehicles.dispose();
    }
  });

  it('is set down elsewhere, upright and at rest, where it fits and not inside a wall', () => {
    const { vehicles, id } = walled();
    try {
      drive(vehicles, 1, 300);
      // Inside the wall: refused, and it stays where it was.
      const before = vehicles.world.get(id, Transform)?.pos ?? [];
      expect(vehicles.relocate(id, 0, 4, 0)).toBe(false);
      expect(vehicles.world.get(id, Transform)?.pos).toEqual(before);
      // On open ground 20 m off, turned east: there, and no longer blocked.
      expect(vehicles.relocate(id, 20, -10, Math.PI / 2)).toBe(true);
      const at = vehicles.world.get(id, Transform)?.pos ?? [];
      expect(at[0]).toBeCloseTo(20, 6);
      expect(at[2]).toBeCloseTo(-10, 6);
      expect(vehicles.world.get(id, VehicleState)?.yaw).toBeCloseTo(Math.PI / 2, 6);
      expect(vehicles.blocked).toBe(false);
      expect(vehicles.mountedId).toBe(id);
      // And it drives off from there.
      drive(vehicles, 1, 120);
      expect(Math.abs(vehicles.speed)).toBeGreaterThan(1);
    } finally {
      vehicles.dispose();
    }
  });
});

describe('a car on a steep street', () => {
  it('drives down a 12% street over a band low enough to pass under its sills', () => {
    // The street falls 12% toward +z. A band 15 cm high and 30 cm wide runs down its middle from
    // 4 m ahead, between the wheels. Its body asked about level, the sedan's back end stood 4 cm
    // over the paving, and the band's edge held it once it was under it (Magnolia, Seattle).
    const root = new THREE.Group();
    const street = new THREE.Group();
    const material = new THREE.MeshBasicMaterial();
    street.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 16), material);
    band.position.set(0, 0.075, 12);
    street.add(band);
    street.rotation.x = Math.atan(0.12);
    root.add(street);
    root.updateMatrixWorld(true);
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: (_x, z) => -0.12 * z,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    try {
      const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
      expect(vehicles.board(id)).toBe(true);
      for (let i = 0; i < 300; i++)
        vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      // Past the band's far end, 20 m down the street, and never held on the way.
      expect(vehicles.world.get(id, Transform)?.pos[2]).toBeGreaterThan(20);
      expect(vehicles.world.get(id, VehicleState)?.held ?? 0).toBe(0);
    } finally {
      vehicles.dispose();
    }
  });
});

it("hands back a car's part damage and puts it on a new car, on its wheels", () => {
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
    // Whole: nothing to keep.
    expect(vehicles.damageState(id)).toBeUndefined();
    vehicles.world.set(id, VehicleState, {
      ...(vehicles.world.get(id, VehicleState) as VehicleStateData),
      damage: {
        'wheel-front-right': { integrity: 0, detached: true },
        'wheel-rear-left': { integrity: 0.4, detached: false },
      },
    });
    const saved = vehicles.damageState(id);
    expect(saved).toEqual({
      parts: {
        'wheel-front-right': { integrity: 0, detached: true },
        'wheel-rear-left': { integrity: 0.4, detached: false },
      },
    });
    // A new car (a reload) takes it back; a part the sedan does not have is ignored.
    const again = vehicles.spawn(SEDAN, [10, 0, 0], 0) as string;
    expect(
      vehicles.restoreDamage(again, {
        parts: { ...saved?.parts, 'no-such-part': { integrity: 0, detached: true } },
      }),
    ).toBe(true);
    expect(vehicles.damage(again)).toEqual({ broken: 1, overturned: false });
    expect(vehicles.damageState(again)).toEqual(saved);
    // Integrity is kept to 0..1, and nothing to put back leaves the car whole.
    const third = vehicles.spawn(SEDAN, [20, 0, 0], 0) as string;
    vehicles.restoreDamage(third, {
      parts: { 'wheel-rear-left': { integrity: 3, detached: false } },
    });
    expect(vehicles.damageState(third)?.parts['wheel-rear-left']?.integrity).toBe(1);
    expect(vehicles.restoreDamage(third, {})).toBe(true);
    expect(vehicles.restoreDamage('no-such-car', saved ?? {})).toBe(false);
  } finally {
    vehicles.dispose();
  }
});

it('reports what is wrong with a car nobody is in, and repairs it where it lies', () => {
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
  });
  try {
    const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
    expect(vehicles.damage(id)).toEqual({ broken: 0, overturned: false });
    // Whole: nothing to repair.
    expect(vehicles.repair(id)).toBe(false);
    // A wheel off and the car at rest on its roof, nobody aboard.
    vehicles.world.patch(id, Transform, {
      pos: [3, 1.4, 4],
      rot: vehicleRotation(0.5, 0, Math.PI),
    });
    vehicles.world.set(id, VehicleState, {
      ...(vehicles.world.get(id, VehicleState) as VehicleStateData),
      yaw: 0.5,
      roll: Math.PI,
      damage: { 'wheel-front-right': { integrity: 0, detached: true } },
      freeBody: { velocity: [0, 0, 0], omega: [0, 0, 0] },
    });
    expect(vehicles.damage(id)).toEqual({ broken: 1, overturned: true });
    // Still sliding: not yet.
    vehicles.world.set(id, VehicleState, {
      ...(vehicles.world.get(id, VehicleState) as VehicleStateData),
      freeBody: { velocity: [4, 0, 0], omega: [0, 0, 0] },
    });
    expect(vehicles.repair(id)).toBe(false);
    vehicles.world.set(id, VehicleState, {
      ...(vehicles.world.get(id, VehicleState) as VehicleStateData),
      freeBody: { velocity: [0, 0, 0], omega: [0, 0, 0] },
    });
    expect(vehicles.repair(id)).toBe(true);
    expect(vehicles.damage(id)).toEqual({ broken: 0, overturned: false });
    const t = vehicles.world.get(id, Transform);
    expect(t?.pos[1]).toBeCloseTo(0, 6);
    expect(vehicles.world.get(id, VehicleState)?.yaw).toBeCloseTo(0.5, 6);
    expect(vehicles.damage('no-such-car')).toBeUndefined();
    expect(vehicles.repair('no-such-car')).toBe(false);
    // The recover key does the same for the car being driven.
    expect(vehicles.recover()).toBe(false);
  } finally {
    vehicles.dispose();
  }
});

it('lays a live cluster on the driven car: a numbered speedometer left, the tachometer right', async () => {
  // A 2D canvas that takes any drawing.
  class Canvas {
    constructor(
      public width: number,
      public height: number,
    ) {}
    getContext(): unknown {
      return new Proxy(
        { canvas: this, measureText: (text: string) => ({ width: text.length * 10 }) },
        {
          get: (target, key) => (key in target ? target[key as keyof typeof target] : () => {}),
          set: () => true,
        },
      );
    }
  }
  vi.stubGlobal('OffscreenCanvas', Canvas);
  const eye = ENTITY_TYPES.component<VehicleData>(SEDAN, 'vehicle').spec.driverEye;
  // Two 53 mm dials ahead of the driver, the live needle on the right one (model -X).
  const face = new THREE.MeshStandardMaterial({ name: 'cabin-dial' });
  const [x, y, z] = [eye[0], eye[1] - 0.21, eye[2] + 0.376];
  const cabin = new THREE.Group().add(
    new THREE.Mesh(
      new THREE.CircleGeometry(0.053, 32).rotateY(Math.PI).translate(x - 0.0625, y, z),
      face,
    ),
    new THREE.Mesh(
      new THREE.CircleGeometry(0.053, 32).rotateY(Math.PI).translate(x + 0.0625, y, z),
      face,
    ),
  );
  const needle = new THREE.Group();
  needle.name = 'speed-needle';
  needle.position.set(x - 0.0625, y, z - 0.011);
  needle.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.002, 0.002), face));
  cabin.add(needle);
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group().add(cabin),
    types: ENTITY_TYPES,
  });
  try {
    const id = vehicles.spawn(SEDAN, [0, 0.3, 0], 0, { retain: true }) as string;
    await vi.waitFor(() => expect(vehicles.object.children).toHaveLength(1));
    vehicles.render();
    expect(cabin.getObjectByName('vehicle-cluster-speedometer')).toBeUndefined();
    expect(vehicles.board(id)).toBe(true);
    for (let i = 0; i < 120; i++)
      vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
    vehicles.render();
    const speedometer = cabin.getObjectByName('vehicle-cluster-speedometer');
    expect(speedometer?.getWorldPosition(new THREE.Vector3()).x).toBeCloseTo(x + 0.0625, 3);
    expect(cabin.getObjectByName('vehicle-cluster-tachometer')).toBeDefined();
    expect(needle.visible).toBe(false);
    // Under way, both needles stand off zero.
    for (const name of ['vehicle-cluster-speedometer', 'vehicle-cluster-tachometer'])
      expect(
        cabin.getObjectByName(name)?.getObjectByName('vehicle-cluster-needle')?.rotation.z,
      ).toBeLessThan(Math.PI * 0.75 - 0.05);
    vehicles.release();
    vehicles.render();
    expect(cabin.getObjectByName('vehicle-cluster-speedometer')).toBeUndefined();
    expect(needle.visible).toBe(true);
  } finally {
    vehicles.dispose();
    vi.unstubAllGlobals();
  }
});

describe('driving for the feel of it', () => {
  const MUSTANG = 'molen.entities.vehicle.ford_mustang_2024';
  function garage(options: Partial<EarthVehiclesOptions> = {}) {
    const root = new THREE.Group();
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
      ...options,
    });
    const id = vehicles.spawn(MUSTANG, [0, 0, 0], 0) as string;
    expect(vehicles.board(id)).toBe(true);
    const go = (seconds: number, input: Partial<Parameters<EarthVehicles['update']>[1]>): void => {
      for (let i = 0; i < seconds * 60; i++) {
        vehicles.update(1 / 60, { throttle: 0, steering: 0, brake: false, ...input });
        vehicles.render();
      }
    };
    return { root, vehicles, id, go };
  }

  it('lets a player’s car slide unless told otherwise, and leaves an input its own mode', () => {
    const { vehicles, id, go } = garage();
    const mode = () => vehicles.world.get(id, VehicleInput)?.controlMode;
    go(0.1, { throttle: 0.2 });
    expect(mode()).toBe('sport');
    // The autopilot asks for a car that keeps its line.
    go(0.1, { throttle: 0.2, controlMode: 'assisted' });
    expect(mode()).toBe('assisted');
    vehicles.handling = 'direct';
    go(0.1, { throttle: 0.2 });
    expect(mode()).toBe('direct');
    vehicles.dispose();
    const steady = garage({ handling: 'assisted' });
    steady.go(0.1, { throttle: 0.2 });
    expect(steady.vehicles.world.get(steady.id, VehicleInput)?.controlMode).toBe('assisted');
    steady.vehicles.dispose();
  });

  it('steps a car through its three ways of handling, and nothing else', () => {
    const { vehicles, id, go } = garage();
    const mode = () => vehicles.world.get(id, VehicleInput)?.controlMode;
    // No press, no change.
    expect(vehicles.switchHandling(0)).toBeUndefined();
    expect(vehicles.carHandling).toBe('sport');
    for (const next of ['assisted', 'direct', 'sport', 'assisted'] as const) {
      expect(vehicles.switchHandling()).toBe(next);
      // At any speed: the next step drives that way.
      go(0.1, { throttle: 1 });
      expect(mode()).toBe(next);
    }
    // Two presses in one frame are two steps.
    expect(vehicles.switchHandling(2)).toBe('sport');
    // On foot there is no car to switch.
    vehicles.release();
    expect(vehicles.carHandling).toBeUndefined();
    expect(vehicles.switchHandling()).toBeUndefined();
    expect(vehicles.handling).toBe('sport');
    // A bicycle handles one way.
    const bicycle = vehicles.spawn('molen.entities.cycle.city_bicycle', [20, 0, 0], 0) as string;
    expect(vehicles.board(bicycle)).toBe(true);
    expect(vehicles.carHandling).toBeUndefined();
    expect(vehicles.switchHandling()).toBeUndefined();
    vehicles.dispose();
  });

  it('leaves rubber behind a hard launch, beside the cars and not among them', () => {
    const { root, vehicles, go } = garage();
    expect(vehicles.tireEffects?.group.parent).toBe(root);
    go(1.5, { throttle: 1 });
    expect(vehicles.tireEffects?.stats.rubber).toBeGreaterThan(8);
    expect(vehicles.tireEffects?.stats.puffs).toBeGreaterThan(0);
    expect(vehicles.tireEffects?.stats.tracks).toBe(0);
    // Getting out does not wipe the road.
    const { rubber } = vehicles.tireEffects?.stats ?? { rubber: 0 };
    vehicles.release();
    go(0.2, { brake: true });
    expect(vehicles.tireEffects?.stats.rubber).toBe(rubber);
    vehicles.dispose();
    expect(root.getObjectByName('tire-effects')).toBeUndefined();
  });

  it('leaves none for a gentle start, nor for a host that wants none', () => {
    const gentle = garage();
    gentle.go(2, { throttle: 0.25 });
    expect(gentle.vehicles.tireEffects?.stats).toEqual({ rubber: 0, tracks: 0, puffs: 0 });
    gentle.vehicles.dispose();
    const none = garage({ tireEffects: false });
    none.go(1, { throttle: 1 });
    expect(none.vehicles.tireEffects).toBeUndefined();
    expect(none.root.getObjectByName('tire-effects')).toBeUndefined();
    none.vehicles.dispose();
  });

  it('presses tracks where its wheels are on soft ground, under those wheels only', () => {
    // The left wheels (at higher X, facing +Z) run along the verge.
    const { vehicles, go } = garage({ surfaceAt: (x) => (x > 0 ? 'dirt' : 'asphalt') });
    go(3, { throttle: 0.3 });
    expect(vehicles.tireEffects?.stats.tracks).toBeGreaterThan(5);
    expect(vehicles.tireEffects?.stats.rubber).toBe(0);
    const group = vehicles.tireEffects?.group as THREE.Group;
    const tracks = group.getObjectByName('tire-tracks') as THREE.Mesh;
    const position = tracks.geometry.getAttribute('position');
    for (let i = 0; i < (tracks.geometry.drawRange.count / 6) * 4; i++)
      expect(position.getX(i) + tracks.position.x).toBeGreaterThan(0.3);
    vehicles.dispose();
  });

  it('stands the chase camera back as the car leaps away and close as it stops', () => {
    const { vehicles, id, go } = garage();
    vehicles.view = 'chase';
    const gap = (): number =>
      (vehicles.world.get(id, Transform)?.pos[2] ?? 0) - (vehicles.cameraPose()?.position[2] ?? 0);
    const usual = gap();
    go(1, { throttle: 1 });
    expect(gap()).toBeGreaterThan(usual + 0.15);
    go(1, { throttle: 1 });
    go(0.6, { throttle: -1 });
    expect(gap()).toBeLessThan(usual - 0.2);
    go(4, { brake: true });
    expect(gap()).toBeCloseTo(usual, 2);
    vehicles.dispose();
  });
});

describe('a standing car on its springs', () => {
  const idle = { throttle: 0, steering: 0, brake: true };
  /** Pavement 15 cm above the bare terrain, in 10 m slabs as roads are streamed. */
  function pavedGround() {
    vi.useFakeTimers({ toFake: ['performance'] });
    const root = new THREE.Group();
    for (let x = -1; x < 12; x++)
      for (let z = -2; z < 20; z++) {
        const slab = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2));
        slab.position.set(x * 10, 0.15, z * 10);
        root.add(slab);
      }
    const vehicles = new EarthVehicles({
      root,
      sampleHeight: () => 0,
      loadModel: async () => new THREE.Group(),
      types: ENTITY_TYPES,
    });
    return {
      vehicles,
      run(frames: number, input: Parameters<EarthVehicles['update']>[1] = idle): void {
        for (let i = 0; i < frames; i++) {
          vi.advanceTimersByTime(17);
          vehicles.update(1 / 60, input);
        }
      },
      dispose(): void {
        vehicles.dispose();
        vi.useRealTimers();
      },
    };
  }

  it('stands at its ride height where it is put down below the pavement', () => {
    const { vehicles, run, dispose } = pavedGround();
    try {
      // A settling pass has just run, so the car's first tick comes before its first pass.
      run(1);
      const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
      run(30);
      const state = vehicles.world.get(id, VehicleState);
      expect(vehicles.world.get(id, Transform)?.pos[1]).toBeCloseTo(0.15, 5);
      expect(state?.bodyHeave ?? 0).toBeCloseTo(0, 5);
      for (const travel of state?.wheelTravel ?? []) expect(travel).toBeCloseTo(0, 5);
    } finally {
      dispose();
    }
  });

  it('rocks back level after its driver brakes hard and gets out, then sleeps', () => {
    const { vehicles, run, dispose } = pavedGround();
    try {
      const id = vehicles.spawn(SEDAN, [0, 0, 0], 0) as string;
      // Another car far off, whose ground the settling pass also reads.
      vehicles.spawn(SEDAN, [100, 0, 0], 0);
      expect(vehicles.board(id)).toBe(true);
      run(200, { throttle: 1, steering: 0, brake: false });
      let feet: [number, number, number] | undefined;
      for (let i = 0; i < 600 && feet === undefined; i++) {
        run(1);
        feet = vehicles.exit();
      }
      expect(feet).toBeDefined();
      // Out while its nose is still down.
      expect(vehicles.world.get(id, VehicleState)?.bodyPitch).toBeGreaterThan(0.01);
      run(150);
      const state = vehicles.world.get(id, VehicleState);
      expect(Math.abs(state?.bodyPitch ?? 1)).toBeLessThan(0.001);
      expect(Math.abs(state?.bodyHeave ?? 1)).toBeLessThan(0.001);
      expect(vehicles.world.get(id, Transform)?.pos[1]).toBeCloseTo(0.15, 2);
      // At rest it costs nothing: not another step.
      run(30);
      expect(vehicles.world.get(id, VehicleState)).toBe(state);
    } finally {
      dispose();
    }
  });
});

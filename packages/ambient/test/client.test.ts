import { readFileSync } from 'node:fs';
import { figureHusk, resolveFigureDescriptor } from '@bendyline/molen-figures/client';
import type { SeatData } from '@bendyline/molen-kernel/vehicles';
import { componentHandle, World } from '@bendyline/molen-kernel/world';
import type { VehicleData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createAmbientRenderer,
  OccupantBatches,
  ProxyBatches,
  type ProxyShape,
} from '../src/client';
import { carOccupants, installAmbient } from '../src/kernel';
import { gridDocument } from './helpers';

function busyWorld(): World {
  const world = new World({ tickRate: 30, seed: 'render' });
  const ambient = installAmbient(world, {
    classes: ['car', 'pedestrian', 'train', 'aircraft'],
    policy: {
      spawnBudget: 20,
      car: { near: 0, far: 300, keep: 400, perLaneKm: 15, max: 60 },
      pedestrian: { near: 0, far: 100, keep: 200, perLaneKm: 20, max: 20 },
      train: { near: 0, far: 500, keep: 800, perLaneKm: 5, max: 1 },
      aircraft: { near: 500, far: 2000, keep: 3000, max: 1 },
    },
  });
  ambient.addDocument({ ...gridDocument(4, 90), sidewalks: true });
  ambient.addDocument({
    format: 'molen/transport-network@1',
    ways: [
      {
        class: 'rail',
        points: [
          [-400, 45],
          [400, 45],
        ],
      },
    ],
  });
  ambient.setObserver({ pos: [0, 0, 0] });
  world.stepN(120);
  return world;
}

describe('proxy batches', () => {
  it('draws one instanced mesh per shape and keeps matrices near the anchor', () => {
    const batches = new ProxyBatches();
    const far = 3_000_000;
    batches.begin([far, 0, far]);
    const white = new THREE.Color(1, 1, 1);
    for (let i = 0; i < 100; i++)
      batches.add({
        shape: i % 2 === 0 ? 'car' : 'bus',
        dims:
          i % 2 === 0
            ? { length: 4.6, width: 1.8, height: 1.45 }
            : { length: 12, width: 2.55, height: 3.1 },
        pos: [far + i, 0, far - i],
        rot: [0, 0, 0, 1],
        scale: 1,
        color: white,
      });
    expect(batches.end()).toBe(100);
    expect(batches.meshCount).toBe(2);
    const mesh = batches.group.children[0] as THREE.InstancedMesh;
    expect(mesh.count).toBe(50);
    const m = new THREE.Matrix4();
    mesh.getMatrixAt(10, m);
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    // Anchor-relative: small numbers even three thousand kilometres out.
    expect(Math.abs(p.x)).toBeLessThan(300);
    expect(batches.group.position.x).toBeCloseTo(far, -3);
    expect(mesh.userData.walkIgnore).toBe(true);
    batches.begin([far, 0, far]);
    batches.end();
    expect(mesh.visible).toBe(false);
  });
  it('leaves no rejection behind when what a batch waits for is cancelled', async () => {
    const unhandled: unknown[] = [];
    const listen = (reason: unknown): void => {
      unhandled.push(reason);
    };
    process.on('unhandledRejection', listen);
    try {
      const reject: ((reason: Error) => void)[] = [];
      const batches = new ProxyBatches(() => new Promise<void>((_, fail) => reject.push(fail)), 1);
      batches.begin([0, 0, 0]);
      for (const x of [0, 5, 10])
        batches.add({
          shape: 'car',
          dims: { length: 4.6, width: 1.8, height: 1.45 },
          pos: [x, 0, 0],
          rot: [0, 0, 0, 1],
          scale: 1,
          color: new THREE.Color(1, 1, 1),
        });
      batches.end();
      // The first batch and those it outgrew, body and shadow alike.
      expect(reject.length).toBeGreaterThan(2);
      batches.dispose();
      for (const fail of reject) fail(new DOMException('Admission queue disposed', 'AbortError'));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(unhandled).toEqual([]);
    } finally {
      process.off('unhandledRejection', listen);
    }
  });

  it('draws a new kind of proxy once its shaders are prepared, and a grown batch at once', async () => {
    let finish = (): void => {};
    const prepared = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const batches = new ProxyBatches(() => prepared, 1);
    const add = (i: number): void =>
      batches.add({
        shape: 'car',
        dims: { length: 4.6, width: 1.8, height: 1.45 },
        pos: [i, 0, 0],
        rot: [0, 0, 0, 1],
        scale: 1,
        color: new THREE.Color(1, 1, 1),
      });
    batches.begin([0, 0, 0]);
    add(0);
    batches.end();
    const first = batches.group.children[0] as THREE.InstancedMesh;
    expect(first.visible).toBe(false);
    finish();
    await prepared;
    batches.begin([0, 0, 0]);
    add(0);
    add(1); // Outgrows the first batch: its successor shares its shaders.
    batches.end();
    const grown = batches.group.children.find(
      ({ name }) => name === first.name,
    ) as THREE.InstancedMesh;
    expect(grown).not.toBe(first);
    expect(grown.visible).toBe(true);
    // As its shadow does, which waited for shaders of its own.
    const shadows = batches.group.children.filter(({ name }) => /shadow/.test(name));
    expect(shadows.map((mesh) => [mesh.visible, (mesh as THREE.InstancedMesh).count])).toEqual([
      [true, 2],
    ]);
  });
  it('casts the shadows of every size of car from a batch an outline, each to its own size', () => {
    const batches = new ProxyBatches();
    const add = (shape: ProxyShape, size: [number, number, number], x: number, scale = 1): void =>
      batches.add({
        shape,
        dims: { length: size[0], width: size[1], height: size[2] },
        pos: [x, 0, 0],
        rot: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
        scale,
        color: new THREE.Color(1, 1, 1),
      });
    batches.begin([0, 0, 0]);
    add('car', [4.8, 1.8, 1.45], 0);
    add('car', [5.9, 2.3, 1.9], 20);
    add('car', [4.6, 1.8, 1.4], 40, 0.5);
    add('car', [4, 2, 1.6], 60);
    add('bus', [12, 2.55, 3.1], 80);
    add('aircraft', [40, 36, 12], 100);
    batches.end();
    const drawn = batches.group.children as THREE.InstancedMesh[];
    const casters = drawn.filter((mesh) => mesh.castShadow);
    expect(casters.map(({ name, count }) => [name, count])).toEqual([
      ['ambient:shadow:car:saloon', 3],
      ['ambient:shadow:car:hatch', 1],
      ['ambient:shadow:bus:12:2.6:3.1', 1],
    ]);
    expect(batches.meshCount).toBe(6);
    // Nothing of them shows in the view.
    const view = new THREE.PerspectiveCamera();
    for (const mesh of drawn) expect(mesh.layers.test(view.layers)).toBe(!mesh.castShadow);
    /** Where instance `i` of a batch stands, corner to corner. */
    const box = (mesh: THREE.InstancedMesh, i: number): THREE.Box3 => {
      const matrix = new THREE.Matrix4();
      mesh.getMatrixAt(i, matrix);
      return new THREE.Box3()
        .setFromBufferAttribute(mesh.geometry.getAttribute('position') as THREE.BufferAttribute)
        .applyMatrix4(matrix);
    };
    const saloons = drawn.filter(({ name }) => /^ambient:car:(4.8|5.9|4.6):/.test(name));
    expect(saloons).toHaveLength(3);
    saloons.forEach((car, i) => {
      const [cast, seen] = [box(casters[0] as THREE.InstancedMesh, i), box(car, 0)];
      expect(cast.min.distanceTo(seen.min)).toBeLessThan(0.03);
      expect(cast.max.distanceTo(seen.max)).toBeLessThan(0.03);
    });
    batches.dispose();
    expect(batches.group.children).toHaveLength(0);
  });
});

describe('occupant batches', () => {
  const seats = [
    { id: 'driver', role: 'driver', position: [0.4, 1.1, -0.1] },
    { id: 'front', role: 'passenger', position: [-0.4, 1.1, -0.1] },
  ] as const;
  const [driver] = carOccupants(7, seats);
  if (driver === undefined) throw new Error('No driver');

  it('uses the view style for the rigid body behind the windshield', () => {
    const batches = new OccupantBatches(undefined, 1, 'stylized1');
    batches.begin([0, 0, 0]);
    batches.add(driver, [0, 0, 0], [0, 0, 0, 1]);
    batches.end();
    const mesh = batches.group.children[0] as THREE.InstancedMesh;
    const expected = figureHusk(resolveFigureDescriptor({ ...driver.figure, style: 'stylized1' }));
    expect(mesh.geometry.getAttribute('position').array).toEqual(expected.buffers.positions);
    batches.dispose();
  });

  it("seats a husk at the seat's eye, turned with its car, near the anchor", () => {
    const batches = new OccupantBatches();
    const far = 3_000_000;
    batches.begin([far, 0, far]);
    // A car heading +x: its left (+x in its own frame) is world -z.
    const turned: [number, number, number, number] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
    expect(batches.add(driver, [far + 10, 40, far - 20], turned)).toBe(true);
    expect(batches.end()).toBe(1);
    expect(batches.meshCount).toBe(1);
    const mesh = batches.group.children[0] as THREE.InstancedMesh;
    expect(mesh.count).toBe(1);
    expect(mesh.visible).toBe(true);
    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(0, matrix);
    const at = new THREE.Vector3().setFromMatrixPosition(matrix);
    expect(Math.abs(at.x)).toBeLessThan(300);
    at.add(batches.group.position);
    expect(at.x).toBeCloseTo(far + 10 - 0.1, 2);
    expect(at.z).toBeCloseTo(far - 20 - 0.4, 2);
    // At the seat's eye height, or a little under it for someone short in the body.
    expect(at.y).toBeLessThanOrEqual(41.1 + 1e-6);
    expect(at.y).toBeGreaterThan(40.8);
    // Nobody this frame: the batch stays, drawing nothing.
    batches.begin([far, 0, far]);
    expect(batches.end()).toBe(0);
    expect(mesh.visible).toBe(false);
    batches.dispose();
  });

  it('generates one new look a frame, and draws it once its shaders are prepared', async () => {
    let finish = (): void => {};
    const prepared = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const batches = new OccupantBatches(() => prepared);
    const people = [3, 11, 19, 27, 35, 43]
      .flatMap((seed) => carOccupants(seed * 7919, seats))
      .filter((person, i, all) => all.findIndex((other) => other.look === person.look) === i);
    expect(people.length).toBeGreaterThan(2);
    batches.begin([0, 0, 0]);
    const first = people.map((person) => batches.add(person, [0, 0, 0], [0, 0, 0, 1]));
    batches.end();
    // Only the first look was built this frame; the rest wait their turn.
    expect(first.filter(Boolean)).toHaveLength(1);
    const mesh = batches.group.children[0] as THREE.InstancedMesh;
    expect(mesh.visible).toBe(false);
    // Near the camera by construction: ahead of far ground in a host's frame queue.
    expect((mesh.userData.admissionOrder as () => number)()).toBeLessThan(65);
    finish();
    await prepared;
    // A frame each to build the rest, then one more for the last to have its shaders.
    for (let frame = 0; frame <= people.length; frame++) {
      batches.begin([0, 0, 0]);
      for (const person of people) batches.add(person, [0, 0, 0], [0, 0, 0, 1]);
      batches.end();
      await prepared;
    }
    expect(batches.meshCount).toBe(people.length);
    for (const child of batches.group.children) expect(child.visible).toBe(true);
    expect(mesh.userData.admissionOrder).toBeUndefined();
    batches.dispose();
  });
});

describe('ambient renderer', () => {
  it('draws riders on two-wheeled traffic, leaning into turns, and two-wheeler proxies', () => {
    const scooter = (
      JSON.parse(
        readFileSync(
          new URL('../../../content/entities/types/cycle.types.json', import.meta.url),
          'utf8',
        ),
      ).types['molen.entities.cycle.motor_scooter'] as {
        components: { vehicle: VehicleData; mountable: { seats: SeatData[] } };
      }
    ).components;
    const traffic = (): World => {
      const world = new World({ tickRate: 30, seed: 'riders' });
      const ambient = installAmbient(world, {
        classes: ['car'],
        types: { car: [{ id: 'test.scooter', length: 1.85, width: 0.7, height: 1.2 }] },
        policy: { spawnBudget: 20, car: { near: 0, far: 120, keep: 200, perLaneKm: 20, max: 12 } },
      });
      ambient.addDocument(gridDocument(4, 90));
      ambient.setObserver({ pos: [0, 0, 0] });
      world.stepN(90);
      return world;
    };
    const seat = scooter.mountable.seats.find((s) => s.role === 'driver') as SeatData;
    const ridden = createAmbientRenderer({
      world: traffic(),
      parent: new THREE.Group(),
      riders: { 'test.scooter': { vehicle: scooter.vehicle, seat } },
      budget: { skinnedFigures: 32, figureRadius: 150 },
    });
    ridden.update([0, 1.7, 0], 1 / 60);
    const stats = ridden.stats();
    expect(stats.cars).toBeGreaterThan(0);
    expect(stats.figures).toBeGreaterThan(0);
    expect(stats.figures).toBeLessThanOrEqual(stats.cars);
    // The two-wheeler silhouette is narrow and leaves no car cabin.
    let narrow = 0;
    ridden.object.traverse((o) => {
      const mesh = o as THREE.InstancedMesh;
      if (!mesh.isInstancedMesh) return;
      mesh.geometry.computeBoundingBox();
      const size = mesh.geometry.boundingBox?.getSize(new THREE.Vector3());
      if (size && size.x < 0.8 && size.z > 1.5) narrow++;
    });
    expect(narrow).toBeGreaterThan(0);
    ridden.dispose();
    const riderless = createAmbientRenderer({ world: traffic(), parent: new THREE.Group() });
    riderless.update([0, 1.7, 0], 1 / 60);
    expect(riderless.stats().figures).toBe(0);
    riderless.dispose();
  });

  it('renders every class of a live world and cleans up', () => {
    const world = busyWorld();
    const parent = new THREE.Group();
    const renderer = createAmbientRenderer({
      world,
      parent,
      budget: { skinnedFigures: 4, figureRadius: 150 },
    });
    renderer.update([0, 1.7, 0], 1 / 60);
    const stats = renderer.stats();
    expect(stats.cars).toBeGreaterThan(10);
    expect(stats.pedestrians).toBeGreaterThan(5);
    expect(stats.trains).toBeGreaterThan(0);
    expect(stats.aircraft).toBe(1);
    // Everything but pedestrians is a proxy here (no models supplied).
    expect(stats.proxies).toBe(stats.cars + stats.trains + stats.aircraft);
    expect(stats.figures).toBeGreaterThan(0);
    let skinned = 0;
    parent.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinned++;
    });
    expect(skinned).toBeLessThanOrEqual(4);
    renderer.dispose();
    expect(parent.children).toHaveLength(0);
  });

  it('promotes the nearest cars to pooled models and returns them to the pool', async () => {
    const world = busyWorld();
    const parent = new THREE.Group();
    const loads: string[] = [];
    // Nearly clear authored glazing, as the shipped car models have.
    const glazing = new THREE.MeshStandardMaterial({
      name: 'vehicle-glass',
      color: '#6b919f',
      transparent: true,
      opacity: 0.16,
      roughness: 0.3,
    });
    const renderer = createAmbientRenderer({
      world,
      parent,
      budget: { detailedCars: 3 },
      vehicles: {
        load: async (type) => {
          loads.push(type);
          const model = new THREE.Group();
          const body = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.MeshStandardMaterial({ name: 'paint' }),
          );
          body.name = 'body';
          model.add(body, new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 1), glazing));
          return model;
        },
        vehicle: (type) =>
          ({
            kind: type,
            color: '#ffffff',
            spec: { wheelRadius: 0.3, wheelbase: 2.7 },
            visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'paint' },
          }) as never,
      },
    });
    // Put the camera on a car so it is nearby.
    const [, , transform] = [
      ...world.query(componentHandle('ambientAgent'), componentHandle('transform')),
    ].find(([, a]) => (a as { kind: string }).kind === 'car') as [
      string,
      unknown,
      { pos: [number, number, number] },
    ];
    const camera: [number, number, number] = [
      transform.pos[0],
      transform.pos[1] + 2,
      transform.pos[2],
    ];
    for (let i = 0; i < 20; i++) {
      renderer.update(camera, 0.25);
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(loads.length).toBeGreaterThan(0);
    expect(renderer.stats().detailedCars).toBeGreaterThan(0);
    expect(renderer.stats().detailedCars).toBeLessThanOrEqual(3);
    // Traffic glass reads tinted and glossy; the loaded model's own material is untouched.
    const glass: THREE.MeshStandardMaterial[] = [];
    parent.traverse((o) => {
      const material = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if ((o as THREE.Mesh).isMesh && material?.name === 'vehicle-glass') glass.push(material);
    });
    expect(glass.length).toBeGreaterThan(0);
    for (const material of glass) {
      expect(material.opacity).toBeGreaterThanOrEqual(0.62);
      expect(material.roughness).toBeLessThanOrEqual(0.08);
      expect(material.color.getHSL({ h: 0, s: 0, l: 0 }).l).toBeLessThan(
        glazing.color.getHSL({ h: 0, s: 0, l: 0 }).l,
      );
    }
    expect(glazing.opacity).toBe(0.16);
    renderer.update([99_999, 0, 99_999], 0.25);
    renderer.update([99_999, 0, 99_999], 0.25);
    expect(renderer.stats().detailedCars).toBe(0);
    renderer.dispose();
  });

  it('draws the people in the cars that hold a model, and nobody in the rest', async () => {
    // Cars only: a rail car near the camera holds a model too, and nobody is drawn in those.
    const world = new World({ tickRate: 30, seed: 'occupants' });
    const ambient = installAmbient(world, {
      policy: { spawnBudget: 20, car: { near: 0, far: 300, keep: 400, perLaneKm: 15, max: 60 } },
    });
    ambient.addDocument(gridDocument(4, 90));
    ambient.setObserver({ pos: [0, 0, 0] });
    world.stepN(120);
    const parent = new THREE.Group();
    // Road-car glazing as authored: nearly opaque, so only a hint of the cabin shows.
    const glazing = new THREE.MeshStandardMaterial({
      name: 'clear-glazing',
      color: '#1f2b34',
      transparent: true,
      opacity: 0.9,
    });
    const seats = [
      { id: 'driver', role: 'driver', position: [0.4, 1.1, -0.1] },
      { id: 'front', role: 'passenger', position: [-0.4, 1.1, -0.1] },
      { id: 'rear', role: 'passenger', position: [-0.4, 1.02, -0.87], row: 1 },
    ] as const;
    const renderer = createAmbientRenderer({
      world,
      parent,
      budget: { detailedCars: 6 },
      occupants: {
        'proxy.sedan': seats,
        'proxy.suv': seats,
        'proxy.compact': seats,
        'proxy.van': seats,
      },
      vehicles: {
        load: async () => {
          const model = new THREE.Group();
          const body = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.MeshStandardMaterial({ name: 'paint' }),
          );
          model.add(body, new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 1), glazing));
          return model;
        },
        vehicle: (type) =>
          ({
            kind: type,
            color: '#ffffff',
            spec: { wheelRadius: 0.3, wheelbase: 2.7 },
            visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'paint' },
          }) as never,
      },
    });
    const Agent = componentHandle('ambientAgent');
    const Pose = componentHandle('transform');
    const cars = (): { id: string; pos: [number, number, number] }[] =>
      [...world.query(Agent, Pose)]
        .filter(([, a]) => (a as { kind: string }).kind === 'car')
        .map(([id, , t]) => ({ id, pos: (t as { pos: [number, number, number] }).pos }));
    const first = cars()[0] as { pos: [number, number, number] };
    const camera: [number, number, number] = [first.pos[0], first.pos[1] + 2, first.pos[2]];
    for (let i = 0; i < 24; i++) {
      renderer.update(camera, 0.25);
      await new Promise((r) => setTimeout(r, 0));
    }
    const stats = renderer.stats();
    expect(stats.detailedCars).toBeGreaterThan(0);
    // Every car with a model has its driver, and at most three people.
    expect(stats.occupants).toBeGreaterThanOrEqual(stats.detailedCars);
    expect(stats.occupants).toBeLessThanOrEqual(stats.detailedCars * 3);
    expect(stats.occupantBatches).toBeGreaterThan(0);
    expect(stats.occupantBatches).toBeLessThanOrEqual(15);
    const husks = parent.getObjectByName('ambient:occupants') as THREE.Group;
    const drawn = husks.children.filter((mesh) => mesh.visible) as THREE.InstancedMesh[];
    expect(drawn.reduce((sum, mesh) => sum + mesh.count, 0)).toBe(stats.occupants);
    const matrix = new THREE.Matrix4();
    const at = new THREE.Vector3();
    for (const mesh of drawn) {
      expect(mesh.castShadow).toBe(false);
      expect(mesh.userData.walkIgnore).toBe(true);
      // A husk is a small rigid mesh: no skeleton, a few hundred triangles.
      expect(mesh.geometry.getAttribute('skinIndex')).toBeUndefined();
      expect((mesh.geometry.index?.count ?? 0) / 3).toBeLessThan(900);
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        at.setFromMatrixPosition(matrix).add(husks.position);
        // In a seat of a car near the camera, at head height above the road.
        const nearest = Math.min(
          ...cars().map((car) => Math.hypot(car.pos[0] - at.x, car.pos[2] - at.z)),
        );
        expect(nearest).toBeLessThan(1.2);
        expect(Math.hypot(at.x - camera[0], at.z - camera[2])).toBeLessThan(70);
      }
    }
    // Glass over people is no more opaque than the cap; the loaded model's own is untouched.
    const glass = (): THREE.MeshStandardMaterial[] => {
      const found: THREE.MeshStandardMaterial[] = [];
      parent.traverse((o) => {
        const material = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if ((o as THREE.Mesh).isMesh && o.visible && material?.name === 'clear-glazing')
          found.push(material);
      });
      return found;
    };
    expect(glass().length).toBeGreaterThan(0);
    for (const material of glass()) expect(material.opacity).toBeCloseTo(0.62, 5);
    expect(glazing.opacity).toBe(0.9);
    // Nobody is drawn with people turned off, and the glass is tinted traffic glass again.
    renderer.setBudget({ occupantsPerCar: 0 });
    renderer.update(camera, 0.25);
    expect(renderer.stats().occupants).toBe(0);
    expect(drawn.every((mesh) => !mesh.visible)).toBe(true);
    for (const material of glass()) expect(material.opacity).toBeCloseTo(0.9, 5);
    renderer.setBudget({ occupantsPerCar: 1 });
    renderer.update(camera, 0.25);
    expect(renderer.stats().occupants).toBe(renderer.stats().detailedCars);
    // From high overhead no car holds a model, so there is nobody to draw.
    renderer.setBudget({ occupantsPerCar: 3 });
    for (let i = 0; i < 2; i++) renderer.update([camera[0], camera[1] + 900, camera[2]], 0.25);
    expect(renderer.stats().detailedCars).toBe(0);
    expect(renderer.stats().occupants).toBe(0);
    renderer.dispose();
    expect(parent.children).toHaveLength(0);
  });

  it('draws nobody in cars without seats to sit them in, or without models', () => {
    const world = busyWorld();
    const parent = new THREE.Group();
    const renderer = createAmbientRenderer({
      world,
      parent,
      occupants: { 'proxy.sedan': [{ id: 'driver', role: 'driver', position: [0.4, 1.1, 0] }] },
    });
    const [, , transform] = [
      ...world.query(componentHandle('ambientAgent'), componentHandle('transform')),
    ].find(([, a]) => (a as { kind: string }).kind === 'car') as [
      string,
      unknown,
      { pos: [number, number, number] },
    ];
    for (let i = 0; i < 4; i++) renderer.update(transform.pos, 0.25);
    expect(renderer.stats().occupants).toBe(0);
    expect(parent.getObjectByName('ambient:occupants')).toBeUndefined();
    renderer.dispose();
  });
});

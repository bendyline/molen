import type { LiveryData, VehicleData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { EarthAircraft } from '../src/client/aircraft';
import { Livery } from '../src/client/liveries';
import { EarthVehicles } from '../src/client/vehicles';
import { ENTITY_TYPES } from './entity-types';

it('applies pending choices, resets custom paint to the preset and keeps it through unloading', async () => {
  const kind = 'molen.entities.vehicle.sedan';
  const vehicle = ENTITY_TYPES.component<VehicleData>(kind, 'vehicle');
  const catalog = ENTITY_TYPES.component<LiveryData>(kind, 'livery');
  const preset = catalog.variants.find(
    (v) => v.id === catalog.selected,
  ) as LiveryData['variants'][number];
  const alternative = catalog.variants.find(
    (v) => v.id !== preset.id && v.paints.body,
  ) as LiveryData['variants'][number];
  const original = JSON.stringify(catalog);
  let finish: (model: THREE.Object3D) => void = () => {};
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    types: ENTITY_TYPES,
    loadModel: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  });
  const model = () => {
    const material = new THREE.MeshStandardMaterial({ color: vehicle.color });
    material.name = vehicle.visual.paintMaterial;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), material);
    mesh.name = 'test-body';
    return new THREE.Group().add(mesh);
  };
  const color = () =>
    (
      (vehicles.object.getObjectByName('test-body') as THREE.Mesh)
        .material as THREE.MeshStandardMaterial
    ).color.getHexString();
  const id = vehicles.spawn(kind, [0, 0, 0], 0, { color: '#123456' }) as string;
  vehicles.setLivery(id, alternative.id);
  finish(model());
  await Promise.resolve();
  expect(color()).toBe(alternative.paints.body?.color.slice(1));
  vehicles.setColor(id, 'rebeccapurple');
  expect(color()).toBe('663399');
  vehicles.setLivery(id, alternative.id);
  expect(color()).toBe(alternative.paints.body?.color.slice(1));
  vehicles.setLivery(id, preset.id);
  expect(color()).toBe(preset.paints.body?.color.slice(1));
  vehicles.setColor(id, '#abcdef');
  vehicles.sync(performance.now() + 1000, [1000, 2, 1000]);
  expect(vehicles.object.children).toHaveLength(0);
  vehicles.sync(performance.now() + 2000, [0, 2, 4]);
  finish(model());
  await Promise.resolve();
  expect(color()).toBe('abcdef');
  expect(JSON.stringify(ENTITY_TYPES.component(kind, 'livery'))).toBe(original);
  const before = vehicles.world.get(id, Livery);
  expect(() => vehicles.setLivery(id, 'missing')).toThrow('Unknown livery');
  expect(vehicles.world.get(id, Livery)).toBe(before);
  vehicles.dispose();
});

it('uses the latest aircraft livery when its model finishes loading', async () => {
  const root = new THREE.Group();
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => 0,
    types: ENTITY_TYPES,
    loadModel: async () => new THREE.Group(),
  });
  let finish: (model: THREE.Object3D) => void = () => {};
  const aircraft = new EarthAircraft({
    root,
    world: vehicles.world,
    sampleHeight: () => 0,
    types: ENTITY_TYPES,
    vehicleEnvironment: vehicles.environment,
    loadModel: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  });
  const id = aircraft.spawn('molen.entities.aircraft.f_16b', {
    position: [0, 0, 0],
    heading: 0,
    livery: 'danish-et-612',
  });
  aircraft.setLivery(id, 'usaf-mc-gray');
  const data = vehicles.world.get(id, Livery) as LiveryData;
  const slot = 'body-F16-airframe-F16-light-gray';
  const material = new THREE.MeshStandardMaterial();
  material.name = data.slots[slot]?.materials[0] as string;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), material);
  mesh.name = data.slots[slot]?.node as string;
  finish(new THREE.Group().add(mesh));
  await Promise.resolve();
  expect((mesh.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(
    data.variants.find((v) => v.id === 'usaf-mc-gray')?.paints[slot]?.color.slice(1),
  );
  aircraft.dispose();
  vehicles.dispose();
});

it("keeps a host's markings through repaints and a new livery, and takes them off on request", () => {
  const kind = 'molen.entities.vehicle.sedan';
  const catalog = ENTITY_TYPES.component<LiveryData>(kind, 'livery');
  const other = catalog.variants.find(
    (v) => v.id !== catalog.selected,
  ) as LiveryData['variants'][number];
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    types: ENTITY_TYPES,
    loadModel: () => new Promise(() => {}),
  });
  const logo = {
    role: 'title',
    graphic: {
      aspect: 3,
      shapes: [
        {
          color: '#1f7a7a',
          points: [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ] as [number, number][],
        },
      ],
    },
  };
  const id = vehicles.spawn(kind, [0, 0, 0], 0, { markings: [logo] }) as string;
  const markings = () => vehicles.world.get(id, Livery)?.markings;
  expect(markings()).toEqual([logo]);
  vehicles.setColor(id, '#abcdef');
  expect(markings()).toEqual([logo]);
  vehicles.setLivery(id, other.id);
  expect(vehicles.world.get(id, Livery)?.selected).toBe(other.id);
  expect(markings()).toEqual([logo]);
  expect(vehicles.setMarkings(id, [])).toBe(true);
  expect(markings()).toBeUndefined();
  expect(vehicles.setMarkings(id, [logo])).toBe(true);
  expect(markings()).toEqual([logo]);
  // The type's own livery is never touched.
  expect(ENTITY_TYPES.component<LiveryData>(kind, 'livery').markings).toBeUndefined();
  vehicles.dispose();
});

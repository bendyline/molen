import { existsSync, readFileSync } from 'node:fs';
import { SHADOW_ONLY_LAYER } from '@bendyline/molen-client/instancing';
import { createVehicleVisual, isGlass } from '@bendyline/molen-client/vehicles';
import type { VehicleData, VehicleStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { castByPart, inSlices } from '../src/client';

const paint = new THREE.MeshStandardMaterial({ name: 'livery' });
const steel = new THREE.MeshStandardMaterial({ name: 'steel' });
const glass = new THREE.MeshStandardMaterial({ name: 'glazing', transparent: true, opacity: 0.2 });

function part(material: THREE.Material, at: [number, number, number], name = ''): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 2), material);
  mesh.position.set(...at);
  mesh.name = name;
  mesh.castShadow = true;
  return mesh;
}
function node(name: string, z: number, ...children: THREE.Object3D[]): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  group.position.z = z;
  group.add(...children);
  return group;
}
/** A rail car: a body, two trucks with wheels, a window, a mirror that can come off. */
function railCar(): THREE.Group {
  const model = new THREE.Group();
  const truck = (name: string, z: number): THREE.Group =>
    node(
      name,
      z,
      part(steel, [0, 0.4, 0]),
      node('axle', 0.8, part(steel, [0, 0.3, 0]), part(paint, [0, 0.3, 0])),
    );
  const quiet = part(steel, [0, 9, 0], 'lettering');
  quiet.castShadow = false;
  model.add(
    node('body', 0, part(paint, [0, 2, 3]), part(steel, [0, 2, -3]), part(glass, [0, 3, 0])),
    quiet,
    node('mirror', 5, part(steel, [0.8, 2, 0])),
    truck('truck-front', 4),
    truck('truck-rear', -4),
  );
  return model;
}
const casting = (model: THREE.Object3D): THREE.Mesh[] => {
  const found: THREE.Mesh[] = [];
  model.traverse((object) => {
    if ((object as THREE.Mesh).isMesh && object.castShadow) found.push(object as THREE.Mesh);
  });
  return found;
};
const bounds = (objects: THREE.Object3D[]): THREE.Box3 => {
  const box = new THREE.Box3();
  for (const object of objects) box.expandByObject(object, true);
  return box;
};
const moves = (object: THREE.Object3D): boolean =>
  /^(truck-front|truck-rear|mirror)$/.test(object.name);

describe('casting by part', () => {
  it('casts a body and each part that moves from one mesh, over what they covered', () => {
    const model = railCar();
    model.updateMatrixWorld(true);
    const solid = casting(model).filter((mesh) => mesh.material !== glass);
    expect(solid).toHaveLength(9);
    const covered = bounds(solid);
    expect(inSlices(castByPart(model, { moves, paint: 'livery' }))).toBeUndefined();
    model.updateMatrixWorld(true);
    const casters = casting(model);
    // A mirror of one mesh goes on casting for itself, and so does each window.
    expect(casters.map((mesh) => mesh.parent?.name).sort()).toEqual([
      '',
      'body',
      'mirror',
      'truck-front',
      'truck-rear',
    ]);
    const after = bounds(casters.filter((mesh) => mesh.material !== glass));
    expect(after.min.distanceTo(covered.min)).toBeLessThan(0.001);
    expect(after.max.distanceTo(covered.max)).toBeLessThan(0.001);
    const body = casters.find((mesh) => mesh.parent === model) as THREE.Mesh;
    // The view passes it over: only shadow maps draw it.
    expect(body.layers.test(new THREE.PerspectiveCamera().layers)).toBe(false);
    expect(body.userData.walkIgnore).toBe(true);
    // The pointer meets the car, not the shape of its shadow over it.
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 10, 3), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObject(body)).toHaveLength(0);
    expect(ray.intersectObject(model).length).toBeGreaterThan(0);
  });

  it('turns a truck’s shadow with the truck', () => {
    const model = railCar();
    for (const _ of castByPart(model, { moves }));
    const truck = model.getObjectByName('truck-front') as THREE.Object3D;
    truck.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
    const caster = casting(truck)[0] as THREE.Mesh;
    const meshes: THREE.Object3D[] = [];
    truck.traverse((object) => {
      if ((object as THREE.Mesh).isMesh && object !== caster) meshes.push(object);
    });
    const [cast, seen] = [bounds([caster]), bounds(meshes)];
    expect(cast.min.distanceTo(seen.min)).toBeLessThan(0.001);
    expect(cast.max.distanceTo(seen.max)).toBeLessThan(0.001);
  });

  it('casts as it did until every part is made', () => {
    const model = railCar();
    const before = casting(model);
    const steps = castByPart(model, { moves });
    while (steps.next().done !== true) expect(casting(model)).toEqual(before);
    expect(casting(model)).toHaveLength(5);
  });

  it('throws a panel’s shadow with the panel when it breaks off', () => {
    const spec = {
      length: 8,
      collisionParts: [{ id: 'front', center: [0, 0, 4], nodes: ['truck-front'] }],
    };
    const visual = { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'livery' };
    const car = createVehicleVisual(railCar(), { visual, spec } as unknown as VehicleData);
    for (const _ of castByPart(car.object, { moves }));
    /** What each caster on show hangs from: the car's body or a part, and what that hangs from. */
    const shown = (): string[] => {
      const at: string[] = [];
      car.object.traverseVisible((object) => {
        const from = object.parent;
        if (object.name === 'ambient:part-shadow')
          at.push(from === car.object ? 'body' : `${from?.parent?.name}/${from?.name}`);
      });
      return at.sort();
    };
    expect(shown()).toEqual(['/truck-front', '/truck-rear', 'body']);
    const debris = [{ part: 'front', pos: [3, 0, 9], rot: [0, 0, 0, 1] }];
    const damageState = { damage: { front: { detached: true } }, debris };
    car.update(0, 0, {}, 0, undefined, damageState as unknown as VehicleStateData);
    expect(shown()).toEqual(['/truck-rear', 'body', 'debris:front/truck-front']);
    const thrown = car.object.getObjectByName('debris:front') as THREE.Object3D;
    const [caster] = casting(thrown);
    expect(caster?.layers.mask).toBe(1 << SHADOW_ONLY_LAYER);
  });

  const content = new URL('../../../content/entities/', import.meta.url);
  const glb = new URL('assets/molen/entities/rail/boxcar_50ft/model.glb', content);
  it.skipIf(!existsSync(glb))('casts a content boxcar’s own triangles in three draws', async () => {
    const bytes = readFileSync(glb);
    const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const { scene } = await new GLTFLoader().parseAsync(data as ArrayBuffer, '');
    const visual = { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'rail-livery-body' };
    const model = createVehicleVisual(scene, { visual } as unknown as VehicleData).object;
    model.updateMatrixWorld(true);
    /** The corners of the triangles `mesh` draws, in order. */
    const corners = (mesh: THREE.Mesh): THREE.Vector3[] => {
      const position = mesh.geometry.getAttribute('position');
      const index = mesh.geometry.index;
      return Array.from({ length: index?.count ?? position.count }, (_, i) =>
        new THREE.Vector3()
          .fromBufferAttribute(position, index?.getX(i) ?? i)
          .applyMatrix4(mesh.matrixWorld),
      );
    };
    const partOf = (mesh: THREE.Object3D): THREE.Object3D => {
      let at = mesh;
      while (at !== model && !moves(at)) at = at.parent as THREE.Object3D;
      return at;
    };
    const before = casting(model).filter((mesh) => !isGlass(mesh));
    expect(before.length).toBeGreaterThan(20);
    const wanted = new Map<THREE.Object3D, THREE.Vector3[]>();
    for (const mesh of before)
      wanted.set(partOf(mesh), [...(wanted.get(partOf(mesh)) ?? []), ...corners(mesh)]);
    await inSlices(castByPart(model, { moves, paint: 'rail-livery-body' }));
    model.updateMatrixWorld(true);
    const casters = casting(model);
    expect(casters).toHaveLength(3);
    for (const caster of casters) {
      const cast = corners(caster);
      const own = wanted.get(caster.parent as THREE.Object3D) ?? [];
      expect(cast).toHaveLength(own.length);
      const off = cast.reduce((most, at, i) => Math.max(most, at.distanceTo(own[i] ?? at)), 0);
      expect(off).toBeLessThan(0.001);
    }
  });
});

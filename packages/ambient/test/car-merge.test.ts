import { existsSync, readFileSync } from 'node:fs';
import { createVehicleVisual } from '@bendyline/molen-client/vehicles';
import type { VehicleData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { castAsOne, mergeCarSteps } from '../src/client/car-merge';
import { inSlices } from '../src/client/merge';

const visual = {
  wheelNodes: ['wheel'],
  frontWheelNodes: ['wheel'],
  paintMaterial: 'paint',
  animation: {
    bindings: [
      {
        node: 'door',
        source: 'door',
        property: 'rotation',
        axis: 'y',
        keys: [
          [0, 0],
          [1, 1],
        ],
      },
      {
        node: 'lamp-cover',
        source: 'headlights',
        property: 'rotation',
        axis: 'x',
        keys: [
          [0, 0],
          [1, 1],
        ],
      },
      {
        node: 'vane',
        source: 'mix',
        property: 'rotation',
        axis: 'x',
        keys: [
          [0, 0],
          [1, 1],
        ],
      },
    ],
    derived: { mix: { op: 'multiply', args: ['headlights', 2] } },
  },
} as unknown as VehicleData['visual'];

function part(material: THREE.Material, at: [number, number, number]): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.25), material);
  mesh.position.set(...at);
  return mesh;
}
function node(name: string, ...children: THREE.Object3D[]): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  group.add(...children);
  return group;
}
function car() {
  const paint = new THREE.MeshStandardMaterial({ name: 'paint', side: THREE.DoubleSide });
  const trim = new THREE.MeshStandardMaterial({ name: 'trim' });
  const lens = new THREE.MeshStandardMaterial({ name: 'rear-optics' });
  const model = new THREE.Group();
  const door = node('door', part(paint, [0, 0, 0]), part(trim, [0, 0.2, 0]));
  door.position.set(1, 1, 0);
  door.rotation.y = 0.3;
  const hidden = part(trim, [0, 9, 0]);
  hidden.visible = false;
  model.add(
    part(paint, [0, 1, 0]),
    part(paint, [0, 1, 2]),
    part(trim, [0, 0.5, 1]),
    hidden,
    door,
    node('wheel', node('wheel-spin', part(trim, [1, 0, 1]))),
    node('lamp-cover', part(paint, [0, 1, 2.2])),
    node('vane', part(paint, [0, 1, 2.4])),
    part(lens, [-0.6, 0.8, -2]),
    part(lens, [0.6, 0.8, -2]),
  );
  return model;
}
const meshes = (root: THREE.Object3D) => {
  const found: THREE.Mesh[] = [];
  root.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) found.push(object as THREE.Mesh);
  });
  return found;
};
const materialName = (mesh: THREE.Mesh) => (mesh.material as THREE.Material).name;
const bounds = (objects: THREE.Object3D[]) => {
  const box = new THREE.Box3();
  for (const object of objects) box.expandByObject(object, true);
  return box;
};
const near = (a: THREE.Vector3, b: THREE.Vector3) => expect(a.distanceTo(b)).toBeLessThan(0.001);

describe('merging a car for traffic', () => {
  it('draws the body once per material and leaves what traffic moves or lights apart', () => {
    const model = car();
    for (const _ of mergeCarSteps(model, visual));
    const direct = model.children.filter((child) => (child as THREE.Mesh).isMesh) as THREE.Mesh[];
    expect(direct.map(materialName).sort()).toEqual([
      'ambient:car-shadow',
      'paint',
      'rear-optics',
      'rear-optics',
      'trim',
      'trim',
    ]);
    // Still hidden, not drawn with the rest.
    expect(direct.filter((mesh) => !mesh.visible)).toHaveLength(1);
    // A door nothing opens is part of the body; wheels and what the headlights move are not.
    expect(meshes(model.getObjectByName('door') as THREE.Object3D)).toHaveLength(0);
    for (const name of ['wheel-spin', 'lamp-cover', 'vane'])
      expect(meshes(model.getObjectByName(name) as THREE.Object3D), name).toHaveLength(1);
  });

  it('leaves a model of a few meshes as it is, in the same turn', () => {
    const model = new THREE.Group();
    const paint = new THREE.MeshStandardMaterial({ name: 'paint' });
    model.add(part(paint, [0, 0, 0]), part(paint, [0, 1, 0]));
    const children = [...model.children];
    expect(inSlices(mergeCarSteps(model, visual))).toBeUndefined();
    expect(model.children).toEqual(children);
  });

  it('keeps every surface where it was', () => {
    const before = car();
    before.updateMatrixWorld(true);
    const painted = (root: THREE.Object3D) =>
      bounds(meshes(root).filter((mesh) => materialName(mesh) === 'paint'));
    const wanted = painted(before);
    const after = car();
    for (const _ of mergeCarSteps(after, visual));
    after.updateMatrixWorld(true);
    near(painted(after).min, wanted.min);
    near(painted(after).max, wanted.max);
    const body = after.children.find(
      (child) => (child as THREE.Mesh).isMesh && materialName(child as THREE.Mesh) === 'paint',
    ) as THREE.Mesh;
    const normal = body.geometry.getAttribute('normal');
    const direction = new THREE.Vector3().fromBufferAttribute(normal, 0);
    expect(direction.length()).toBeCloseTo(1, 1);
    // Compact, as the content is: 12 bytes a vertex.
    expect((body.geometry.getAttribute('position').array as Int16Array).BYTES_PER_ELEMENT).toBe(2);
  });

  it('casts the whole car’s shadow from one mesh the view never sees', () => {
    const model = car();
    model.updateMatrixWorld(true);
    const all = bounds(meshes(model).filter((mesh) => mesh.visible));
    for (const _ of mergeCarSteps(model, visual));
    for (const mesh of meshes(model)) mesh.castShadow = true;
    castAsOne(model);
    model.updateMatrixWorld(true);
    const casting = meshes(model).filter((mesh) => mesh.castShadow);
    expect(casting).toHaveLength(1);
    const material = casting[0]?.material as THREE.MeshBasicMaterial;
    expect(material).toMatchObject({
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    near(bounds(casting).min, all.min);
    near(bounds(casting).max, all.max);
    // The sun still falls through its windows: glass is drawn, but is no part of the shape.
    const glazed = car();
    const glass = new THREE.MeshStandardMaterial({ name: 'glazing', transparent: true });
    glass.opacity = 0.2;
    glazed.add(part(glass, [0, 5, 0]), part(glass, [0, 6, 0]));
    for (const _ of mergeCarSteps(glazed, visual));
    glazed.updateMatrixWorld(true);
    const caster = glazed.getObjectByName('ambient:car-shadow') as THREE.Mesh;
    near(bounds([caster]).max, all.max);
    expect(meshes(glazed).filter((mesh) => materialName(mesh) === 'glazing')).toHaveLength(1);
    // A model that was never merged keeps casting as it did.
    const plain = car();
    for (const mesh of meshes(plain)) mesh.castShadow = true;
    castAsOne(plain);
    expect(meshes(plain).every((mesh) => mesh.castShadow)).toBe(true);
  });

  const content = new URL('../../../content/entities/', import.meta.url);
  const glb = new URL('assets/molen/entities/vehicle/toyota_camry_2025/model.glb', content);
  it.skipIf(!existsSync(glb))(
    'draws a content car in a third of the calls, lamps and wheels working',
    async () => {
      const bytes = readFileSync(glb);
      const load = async () =>
        (
          await new GLTFLoader().parseAsync(
            bytes.buffer.slice(
              bytes.byteOffset,
              bytes.byteOffset + bytes.byteLength,
            ) as ArrayBuffer,
            '',
          )
        ).scene;
      const types = JSON.parse(
        readFileSync(
          new URL('source/vehicles/toyota-camry-2025/entity.types.json', content),
          'utf8',
        ),
      );
      const find = (value: unknown): VehicleData | undefined => {
        if (typeof value !== 'object' || value === null) return undefined;
        const data = value as Record<string, unknown>;
        if ('visual' in data && 'spec' in data) return data as unknown as VehicleData;
        for (const child of Object.values(data)) {
          const found = find(child);
          if (found) return found;
        }
        return undefined;
      };
      const data = find(types) as VehicleData;
      const authored = createVehicleVisual(await load(), data);
      const model = await load();
      await inSlices(mergeCarSteps(model, data.visual));
      const merged = createVehicleVisual(model, data);
      castAsOne(model);
      const drawn = (root: THREE.Object3D) =>
        meshes(root).filter((mesh) => (mesh.material as THREE.Material).visible).length;
      expect(drawn(merged.object)).toBeLessThan(drawn(authored.object) / 2.4);
      // The same lamps in the same places, and every wheel still bound.
      expect(merged.lamps).toEqual(authored.lamps);
      merged.update(0.2, 1, { headlights: 1, brake: 1 });
      authored.update(0.2, 1, { headlights: 1, brake: 1 });
      merged.object.updateMatrixWorld(true);
      authored.object.updateMatrixWorld(true);
      for (const name of data.visual.wheelNodes) {
        const at = (root: THREE.Object3D) =>
          (root.getObjectByName(name) as THREE.Object3D).matrixWorld.elements;
        expect(at(merged.object)).toEqual(at(authored.object));
      }
      const size = (root: THREE.Object3D) => bounds(meshes(root)).getSize(new THREE.Vector3());
      near(size(merged.object), size(authored.object));
    },
  );
});

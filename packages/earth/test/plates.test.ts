import { readFile } from 'node:fs/promises';
import { createVehicleVisual } from '@bendyline/molen-client/vehicles';
import { createGlyphAtlasSet } from '@bendyline/molen-materials/text';
import type { VehiclePlateMount } from '@bendyline/molen-schema';
import { createPlateLibrary } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createEarthPlates } from '../src/client/plates';

const json = async (path: string) =>
  JSON.parse(await readFile(new URL(`../../../content/earth/${path}`, import.meta.url), 'utf8'));
const library = createPlateLibrary(await json('plates/catalog.json'));
const glyphs = createGlyphAtlasSet([await json('fonts/signs.glyphs.json')]);

/** A car body and a tailgate pivot, as the fleet builder exports them. */
function car(): THREE.Object3D {
  const scene = new THREE.Group();
  const root = new THREE.Group();
  root.name = 'test-car';
  scene.add(root);
  root.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 4.6), new THREE.MeshStandardMaterial()));
  const trunk = new THREE.Group();
  trunk.name = 'trunk';
  trunk.position.set(0, 1.1, -1.9);
  root.add(trunk);
  return scene;
}
const mounts: VehiclePlateMount[] = [
  { end: 'front', at: [0, 0.3, 2.35], pitch: -0.3, size: [0.31, 0.15] },
  { end: 'rear', node: 'trunk', at: [0, -0.5, -0.42], pitch: 0.1, size: [0.31, 0.15] },
];
const visualOf = (model: THREE.Object3D) =>
  createVehicleVisual(model, {
    visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'vehicle-paint-and-trim' },
  });
const platesIn = (object: THREE.Object3D): THREE.Mesh[] => {
  const found: THREE.Mesh[] = [];
  object.traverse((node) => {
    if ((node as THREE.Mesh).isMesh && node.userData.earthPlates === true)
      found.push(node as THREE.Mesh);
  });
  return found;
};

describe('Earth number plates', () => {
  const material = new THREE.MeshStandardMaterial();
  const plates = createEarthPlates({
    library,
    glyphs,
    material,
    regionAt: (x) => (x < 0 ? 'us-wa' : 'de'),
  });

  it('dresses a car once per design and serial', () => {
    const visual = visualOf(car());
    plates.dress(visual, mounts, { seed: 7, x: -1, z: 0 });
    const first = platesIn(visual.object);
    // Faces and letters: two draws for both ends, the rear one on the tailgate.
    expect(first).toHaveLength(2);
    // Both with the shared material (a plain material has no blended letters twin).
    expect(first.every((mesh) => mesh.material === material)).toBe(true);
    expect(first.every((mesh) => !mesh.castShadow)).toBe(true);
    plates.dress(visual, mounts, { seed: 7, x: -1, z: 0 });
    expect(platesIn(visual.object)[0]).toBe(first[0]);
    let freed = 0;
    for (const mesh of first) mesh.geometry.addEventListener('dispose', () => freed++);
    // Another region: another design.
    plates.dress(visual, mounts, { seed: 7, x: 1, z: 0 });
    expect(platesIn(visual.object)[0]).not.toBe(first[0]);
    expect(freed).toBe(first.length);
    expect(plates.stats().dressed).toBe(1);
    plates.dress(visual, undefined, { seed: 7, x: 1, z: 0 });
    expect(platesIn(visual.object)).toHaveLength(0);
    expect(plates.stats().dressed).toBe(0);
    visual.dispose();
  });

  it('leaves the shared material alone when a dressed car is disposed', () => {
    const visual = visualOf(car());
    plates.dress(visual, mounts, { seed: 'parked-car:12:34', x: -1, z: 0 });
    const meshes = platesIn(visual.object);
    let materialDisposed = false;
    material.addEventListener('dispose', () => {
      materialDisposed = true;
    });
    let freed = 0;
    for (const mesh of meshes) mesh.geometry.addEventListener('dispose', () => freed++);
    visual.dispose();
    expect(materialDisposed).toBe(false);
    expect(freed).toBe(meshes.length);
    expect(plates.stats().dressed).toBe(0);
  });

  it('keeps a tailgate plate on the tailgate as it opens', () => {
    const model = car();
    const visual = visualOf(model);
    plates.dress(visual, mounts, { seed: 3, x: -1, z: 0 });
    const [mesh] = platesIn(visual.object) as [THREE.Mesh];
    const position = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const shut = Array.from(position.array as Float32Array);
    const trunk = model.getObjectByName('trunk') as THREE.Object3D;
    const render = (): void =>
      mesh.onBeforeRender(
        undefined as never,
        undefined as never,
        undefined as never,
        mesh.geometry,
        mesh.material as THREE.Material,
        null as never,
      );
    trunk.rotation.x = 1;
    render();
    const open = Array.from(position.array as Float32Array);
    // The front plate stays; the rear one swings up with the tailgate.
    let frontMoved = 0,
      rearMoved = 0;
    for (let i = 0; i < shut.length; i += 3) {
      const moved = Math.hypot(
        (open[i] as number) - (shut[i] as number),
        (open[i + 1] as number) - (shut[i + 1] as number),
        (open[i + 2] as number) - (shut[i + 2] as number),
      );
      if ((shut[i + 2] as number) > 0) frontMoved = Math.max(frontMoved, moved);
      else rearMoved = Math.max(rearMoved, moved);
    }
    expect(frontMoved).toBe(0);
    expect(rearMoved).toBeGreaterThan(0.3);
    trunk.rotation.x = 0;
    render();
    const closed = Array.from(position.array as Float32Array);
    for (let i = 0; i < shut.length; i++)
      expect(closed[i] as number).toBeCloseTo(shut[i] as number, 5);
    visual.dispose();
  });

  it('takes a tailgate plate with the tailgate when it breaks off', () => {
    const model = car();
    const visual = createVehicleVisual(model, {
      visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'vehicle-paint-and-trim' },
      spec: {
        length: 4.6,
        collisionParts: [
          {
            id: 'trunk',
            role: 'panel',
            center: [0, 1.1, -1.9],
            probes: [[0, 0.5, -2.3]],
            radius: 0.22,
            massFraction: 0.01,
            breakSpeed: 9,
            nodes: ['trunk'],
          },
        ],
      },
    });
    plates.dress(visual, mounts, { seed: 3, x: -1, z: 0 });
    const [mesh] = platesIn(visual.object) as [THREE.Mesh];
    const position = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const shut = Array.from(position.array as Float32Array);
    const render = (): void =>
      mesh.onBeforeRender(
        undefined as never,
        undefined as never,
        undefined as never,
        mesh.geometry,
        mesh.material as THREE.Material,
        null as never,
      );
    const vertices = (end: 'front' | 'rear'): THREE.Vector3[] => {
      const found: THREE.Vector3[] = [];
      for (let i = 0; i < shut.length; i += 3)
        if ((shut[i + 2] as number) > 0 === (end === 'front'))
          found.push(new THREE.Vector3().fromBufferAttribute(position, i / 3));
      return found;
    };
    const centre = (points: THREE.Vector3[]): THREE.Vector3 =>
      points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length);
    const front = vertices('front');
    const pose = (state: Parameters<typeof visual.update>[5]): void => {
      visual.update(0, 0, undefined, 0, undefined, state);
      render();
    };
    // Broken off and flying: the plate rides the debris, under it as it was under the tailgate.
    const broken = { trunk: { integrity: 0, detached: true } };
    pose({
      damage: broken,
      debris: [
        {
          part: 'trunk',
          pos: [6, 1.1, -9],
          rot: [0, 0, 0, 1],
          velocity: [0, 0, 0],
          angularVelocity: [0, 0, 0],
          age: 1,
        },
      ],
    });
    const flying = centre(vertices('rear'));
    expect(flying.x).toBeCloseTo(6, 1);
    expect(flying.y).toBeCloseTo(1.1 - 0.5, 1);
    expect(flying.z).toBeCloseTo(-9 - 0.42, 1);
    expect(vertices('front')).toEqual(front);
    // Its bounds follow it there.
    expect(mesh.geometry.boundingSphere?.containsPoint(flying)).toBe(true);
    // The debris gone: the plate is drawn nowhere (every vertex at one point).
    pose({ damage: broken });
    const gone = vertices('rear');
    expect(gone.every((p) => p.equals(gone[0] as THREE.Vector3))).toBe(true);
    expect(vertices('front')).toEqual(front);
    // Repaired: back on the shut tailgate.
    pose({});
    for (let i = 0; i < shut.length; i++)
      expect(position.array[i] as number).toBeCloseTo(shut[i] as number, 5);
    visual.dispose();
  });

  it('draws the region’s plate: Washington in Washington', () => {
    const visual = visualOf(car());
    plates.dress(visual, mounts, { seed: 11, x: -1, z: 0 });
    expect(library.plates('us-wa', 11).design).toBe('us-wa');
    const [mesh] = platesIn(visual.object) as [THREE.Mesh];
    // The Washington plate is 30.5 cm wide on both ends.
    mesh.geometry.computeBoundingBox();
    expect((mesh.geometry.boundingBox as THREE.Box3).max.x).toBeCloseTo(0.305 / 2, 3);
    visual.dispose();
  });
});

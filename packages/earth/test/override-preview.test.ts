import { projectWgs84 } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  type EarthOverridePreviewFrame,
  EarthOverridePreviews,
} from '../src/client/override-preview';
import type { EarthOverride } from '../src/client/overrides';

// On the equator a frame meter is a Web Mercator meter: with `metersPerUnit` 1, world X/Z are
// Web Mercator meters and a point [x, z] of the override is [CX + x, z] in the world.
const CENTER: [number, number] = [10, 0];
const [CX] = projectWgs84(...CENTER);
const lot = (extra: Partial<EarthOverride> = {}): EarthOverride => ({
  id: 'lot',
  area: { center: CENTER, size: [40, 30] },
  buildings: [{ id: 'shed', rect: { center: [5, 0], size: [10, 8] }, height: 6 }],
  props: [
    { id: 'oak', kind: 'tree', position: [12, 8], height: 10 },
    { id: 'lamp', kind: 'street_lamp', position: [-15, -10] },
  ],
  models: [{ id: 'wheel', asset: 'host.wheel', position: [-8, 0] }],
  ...extra,
});
const footprint = (id: string, x: number, z: number) => ({
  id,
  outlines: [
    [
      [CX + x, z],
      [CX + x + 10, z],
      [CX + x + 10, z + 10],
      [CX + x, z + 10],
    ] as [number, number][],
  ],
  height: 9,
});
const part = (
  group: THREE.Object3D,
  name: string,
): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> =>
  group.getObjectByName(`override-preview:${name}`) as THREE.Mesh<
    THREE.BufferGeometry,
    THREE.MeshBasicMaterial
  >;
/** A part's world bounds: its vertices stand about the ghost's origin, where the group is. */
const box = (mesh: THREE.Mesh): THREE.Box3 => {
  mesh.updateWorldMatrix(true, false);
  return new THREE.Box3().setFromObject(mesh);
};

describe('EarthOverridePreviews', () => {
  it('draws a prepared, walk-ignored ghost under the stream root and keeps it through a re-anchor', async () => {
    const prepared: THREE.Object3D[] = [];
    const previews = new EarthOverridePreviews({
      prepareObject: async (object) => {
        prepared.push(object);
      },
    });
    const root = new THREE.Group();
    const asked: number[] = [];
    const frame: EarthOverridePreviewFrame = {
      root,
      metersPerUnit: 1,
      groundHeight: () => 100,
      buildings: (_x, _z, radius) => {
        asked.push(radius);
        return [footprint('house', -10, -10), footprint('other', 40, 40)];
      },
      now: 0,
    };
    const preview = previews.create(lot(), { state: 'ok', removals: ['house'] });
    expect(previews.size).toBe(1);
    previews.update(frame);
    const group = root.children[0] as THREE.Group;
    expect(group.name).toBe('override-preview:lot');
    // Shown once prepared.
    expect(group.visible).toBe(false);
    await preview.ready;
    expect(prepared).toEqual([group]);
    expect(group.visible).toBe(true);
    let meshes = 0;
    group.traverse((object) => {
      expect(object.userData.walkIgnore).toBe(true);
      if (!(object instanceof THREE.Mesh)) return;
      meshes++;
      expect(object.castShadow).toBe(false);
      expect(object.receiveShadow).toBe(false);
      const material = object.material as THREE.MeshBasicMaterial;
      expect(material.transparent).toBe(true);
      expect(material.depthWrite).toBe(false);
    });
    expect(meshes).toBe(5);

    // The rectangle draped on the ground, its edge and the shed standing 6 m tall.
    const fill = part(group, 'fill');
    expect(box(fill).min.y).toBeCloseTo(100.12, 4);
    expect(box(fill).min.x).toBeCloseTo(CX - 20, 4);
    expect(box(fill).max.z).toBeCloseTo(15, 4);
    expect(box(part(group, 'wall')).max.y).toBeCloseTo(101.2, 4);
    const solid = box(part(group, 'solid'));
    // The tree's crown is the tallest solid; the model box stands 8 m.
    expect(solid.max.y).toBeCloseTo(110, 4);
    expect(solid.min.y).toBeCloseTo(100, 4);
    // The removal: the house alone, a little larger than it stands.
    const removal = box(part(group, 'removal'));
    expect(removal.min.x).toBeLessThan(CX - 10);
    expect(removal.max.x).toBeGreaterThan(CX);
    expect(removal.max.x).toBeLessThan(CX + 1);
    expect(removal.max.y).toBeCloseTo(109.4, 4);
    expect(asked).toHaveLength(1);
    expect(fill.material.color.getHex()).toBe(0x2ed3a8);
    expect(part(group, 'removal').material.color.getHex()).toBe(0xff3b30);

    // A change of state recolors; the geometry stays.
    const geometry = fill.geometry;
    preview.update(undefined, { state: 'blocked', opacity: 0.5 });
    previews.update(frame);
    expect(fill.geometry).toBe(geometry);
    expect(fill.material.color.getHex()).toBe(0xff4a3d);
    expect(fill.material.opacity).toBeCloseTo(0.08, 9);
    expect(asked).toHaveLength(1);
    // Moved: the same buffers, rewritten.
    preview.update(lot({ area: { center: [10.0001, 0], size: [40, 30] } }));
    previews.update(frame);
    expect(fill.geometry).toBe(geometry);
    expect(box(fill).min.x).toBeGreaterThan(CX - 9);
    // Another size: new buffers.
    preview.update(lot({ area: { center: CENTER, size: [80, 30] } }));
    previews.update(frame);
    expect(fill.geometry).not.toBe(geometry);
    // An invalid override changes nothing.
    expect(() => preview.update({ ...lot(), minLevel: 99 })).toThrow(/minLevel/);
    expect(() => previews.create({ ...lot(), id: 'Not An Id' })).toThrow(/id must be/);
    expect(previews.size).toBe(1);

    // A re-anchor: a new root and frame, so it moves and is built again there.
    const next = new THREE.Group();
    previews.update({ ...frame, root: next, metersPerUnit: 0.5 });
    expect(group.parent).toBe(next);
    expect(root.children).toHaveLength(0);
    expect(box(part(group, 'fill')).min.x).toBeCloseTo((CX - 40) * 0.5, 3);
    // Its vertices stand about its own origin, so float32 keeps them to the millimeter.
    expect(group.position.x).toBeCloseTo(CX * 0.5, 6);
    // No frame (the view between stacks): out of the scene, and back with the next one.
    previews.update(undefined);
    expect(group.parent).toBeNull();
    previews.update({ ...frame, root: next });
    expect(group.parent).toBe(next);
    expect(prepared).toHaveLength(1);

    let released = 0;
    group.traverse((object) => {
      if (object instanceof THREE.Mesh)
        object.geometry.addEventListener('dispose', () => released++);
    });
    preview.dispose();
    preview.dispose();
    expect(released).toBe(5);
    expect(group.parent).toBeNull();
    expect(previews.size).toBe(0);
    previews.update(frame);
    expect(root.children).toHaveLength(0);
    previews.dispose();
    expect(() => previews.create(lot())).toThrow(/disposed/);
  });

  it('waits for the ground, then drapes itself again as more of it streams in', async () => {
    const previews = new EarthOverridePreviews();
    const root = new THREE.Group();
    let ground: (x: number, z: number) => number | undefined = () => undefined;
    const frame = (now: number): EarthOverridePreviewFrame => ({
      root,
      metersPerUnit: 1,
      groundHeight: (x, z) => ground(x, z),
      now,
    });
    const preview = previews.create(lot());
    previews.update(frame(0));
    const group = root.children[0] as THREE.Group;
    expect(group.visible).toBe(false);
    // Half the ground: shown, the missing half at the mean of the rest.
    ground = (x) => (x < CX ? 50 : undefined);
    previews.update(frame(100));
    expect(group.visible).toBe(false);
    previews.update(frame(600));
    await preview.ready;
    expect(group.visible).toBe(true);
    expect(box(part(group, 'fill')).max.y).toBeCloseTo(50.12, 4);
    // The rest arrives: draped again on the next try.
    ground = (x) => (x < CX ? 50 : 60);
    previews.update(frame(700));
    expect(box(part(group, 'fill')).max.y).toBeCloseTo(50.12, 4);
    previews.update(frame(1200));
    expect(box(part(group, 'fill')).max.y).toBeCloseTo(60.12, 4);
    previews.dispose();
  });

  it("draws the host's silhouette in place of model and scene boxes", () => {
    const previews = new EarthOverridePreviews();
    const root = new THREE.Group();
    previews.create(lot({ buildings: [], props: [], scene: { load: async () => ({}) as never } }), {
      silhouette: [{ shape: 'cylinder', axis: 'x', center: [0, 16, 0], size: [3, 30, 30] }],
    });
    previews.update({ root, metersPerUnit: 1, groundHeight: () => 0, now: 0 });
    const group = root.children[0] as THREE.Group;
    const wheel = box(part(group, 'solid'));
    expect(wheel.max.y).toBeCloseTo(31, 4);
    expect(wheel.min.y).toBeCloseTo(1, 4);
    expect(wheel.max.x - wheel.min.x).toBeCloseTo(3, 4);
    expect(wheel.max.z - wheel.min.z).toBeCloseTo(30, 1);
    // Without it, the model is a box and the scene one of the rectangle, 6 m tall.
    previews.create(
      lot({ id: 'plain', buildings: [], props: [], scene: { load: async () => ({}) as never } }),
    );
    previews.update({ root, metersPerUnit: 1, groundHeight: () => 0, now: 0 });
    const plain = box(part(root.children[1] as THREE.Group, 'solid'));
    expect(plain.max.y).toBeCloseTo(8, 4);
    expect(plain.max.x - plain.min.x).toBeCloseTo(40, 4);
    expect(part(root.children[1] as THREE.Group, 'removal').visible).toBe(false);
    previews.dispose();
  });
});

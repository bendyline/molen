/** Wrap generated mesh buffers in three.js objects. */

import { disposeInstancedLater } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { MaterialSlot, MeshBuffers } from '../kernel/types';
import { packedColorAttribute } from './color-attribute';
import { bindMaterialGroups } from './material-groups';
import type { NightWindowLighting } from './night-windows';

/** Surfaces drawn by materials that a whole building cell shares, its vertices numbered. */
export interface NumberedSurfaces {
  /** The number (0–255) a surface's vertices carry, or undefined for one drawn on its own. */
  numberOf(slot: MaterialSlot, materialRef: string): number | undefined;
  /** The shared material that draws every numbered surface of a slot. */
  materialFor(slot: MaterialSlot): THREE.Material;
}

export interface WorldgenMaterialSet {
  /** Optional shared nighttime overlay controller; the caller owns its lifetime. */
  nightWindows?: NightWindowLighting;
  /** Material for a (slot, materialRef) pair; may be shared across groups and batches. */
  materialFor(slot: MaterialSlot, materialRef: string): THREE.Material;
  /**
   * Material for a group of generated geometry, where it differs from `materialFor`: textured
   * building glass multiplies its texture by its vertex color over `WINDOW_GLASS`, so each
   * building's glass tint (glass-tint.ts) shows up close. Authored models keep `materialFor`.
   */
  generatedMaterialFor?(slot: MaterialSlot, materialRef: string): THREE.Material;
  /**
   * Material for a group of generated geometry whose vertex colors carry each surface's mean
   * already (prepared building cells, `surfaceMeanFactor`): the generated material with its
   * texture divided by its mean, and anything drawn flat colored 1. Without it such geometry
   * draws with `generatedMaterialFor`, which shows those surfaces at their mean twice over.
   */
  meanColoredMaterialFor?(slot: MaterialSlot, materialRef: string): THREE.Material;
  /**
   * Materials shared across surfaces (`createLayeredMaterialSet`): prepared building cells number
   * their vertices and draw with these, in place of `meanColoredMaterialFor`.
   */
  numbered?: NumberedSurfaces;
  dispose?(): void;
}

/** One mesh with one geometry group per material; owns its geometry, shares materials. */
export function buffersToObject3D(
  buffers: MeshBuffers,
  materials: WorldgenMaterialSet,
  name = 'worldgen:buildings',
): THREE.Mesh {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(buffers.normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(buffers.uvs, 2));
  geometry.setAttribute('color', packedColorAttribute(buffers.colors));
  geometry.setIndex(new THREE.BufferAttribute(buffers.indices, 1));
  const rows = buffers.rows;
  const seeds = buffers.nightSeeds;
  const night = materials.nightWindows?.createGeometry(
    geometry,
    buffers.groups.filter((g) => g.slot === 'window'),
    {
      ...(rows !== undefined ? { rowOf: (vertex: number) => rows[vertex] as number } : {}),
      ...(seeds !== undefined ? { seedOf: (vertex: number) => seeds[vertex] as number } : {}),
    },
  );
  const list = bindMaterialGroups(geometry, buffers.groups, materials);
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, list);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.worldgenOwnedGeometry = true;
  if (night && materials.nightWindows) mesh.add(materials.nightWindows.mesh(night));
  return mesh;
}

/**
 * Dispose geometry and instance buffers this package created; shared materials survive. For
 * content no longer drawn: its instanced meshes are disposed shortly, a few at a time
 * (`disposeInstancedLater`).
 */
export function disposeWorldgenObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.userData.worldgenOwnedGeometry === true) mesh.geometry.dispose();
    const instanced = object as THREE.InstancedMesh;
    if (instanced.isInstancedMesh) disposeInstancedLater(instanced);
  });
}

/** Spatial building batches retain structural faces and windows at every detail level. */
import * as THREE from 'three';
import {
  type PreparedBuildingCell,
  prepareBuildingCells,
  QUANTIZED_MAX,
} from '../kernel/building-cells';
import type { MeshBuffers } from '../kernel/types';
import { paddedVec3Attribute } from './color-attribute';
import { bindMaterialGroups } from './material-groups';
import { ScreenSpaceLod, type ScreenSpaceLodPolicy } from './screen-space-lod';
import type { WorldgenMaterialSet } from './upload';

/** Three detail levels share compact cell-local attributes and full-detail indices. */
export function createBuildingDetailLod(
  buffers: MeshBuffers,
  materials: WorldgenMaterialSet,
  flatMaterial: THREE.Material,
  policy: ScreenSpaceLodPolicy,
  name = 'worldgen:buildings',
  cellSize = 512,
  prepared?: readonly PreparedBuildingCell[],
): THREE.Group {
  if (!Number.isFinite(cellSize) || cellSize <= 0)
    throw new RangeError('Building cell size must be finite and positive');
  const root = new THREE.Group();
  root.name = name;
  for (const cell of prepared ?? prepareBuildingCells(buffers, cellSize)) {
    root.add(createBuildingCellLod(cell, materials, flatMaterial, policy, name));
  }
  return root;
}

/** Small admission unit: no triangle partition, remapping, or LOD-index construction here. */
export function createBuildingCellLod(
  cell: PreparedBuildingCell,
  materials: WorldgenMaterialSet,
  flatMaterial: THREE.Material,
  policy: ScreenSpaceLodPolicy,
  name = 'worldgen:buildings',
): ScreenSpaceLod {
  const bounds = new THREE.Box3(
    new THREE.Vector3(...cell.bounds.slice(0, 3)),
    new THREE.Vector3(...cell.bounds.slice(3)),
  );
  const center = new THREE.Vector3(...cell.center);
  const radius = bounds.getSize(new THREE.Vector3()).length() / 2;
  // Quantized cell space: normalized offsets from the center, times the cell's uniform scale.
  const scale = cell.positionScale;
  // One step of slack: rounding can put a vertex half a step past its exact offset.
  const step = 1 / QUANTIZED_MAX;
  const localBounds = new THREE.Box3(
    bounds.min.clone().sub(center).divideScalar(scale),
    bounds.max.clone().sub(center).divideScalar(scale),
  ).expandByScalar(step);
  // Prepared GPU-ready, so a cache of prepared cells and the geometry share one copy.
  const attributes = {
    position: paddedVec3Attribute(cell.positions),
    normal: paddedVec3Attribute(cell.normals),
    uv: new THREE.BufferAttribute(cell.uvs, 2),
    color: paddedVec3Attribute(cell.colors),
  };
  const fullIndex = new THREE.BufferAttribute(cell.indices, 1);
  const lod = new ScreenSpaceLod(policy, radius);
  lod.name = `${name}:${cell.key}`;
  lod.position.copy(center);
  lod.updateMatrix();
  lod.matrixAutoUpdate = false;
  const nightSource = new THREE.BufferGeometry();
  nightSource.setAttribute('position', attributes.position);
  // Facade glass UVs count bays and floors: the night layer's window cells.
  nightSource.setAttribute('uv', attributes.uv);
  nightSource.setIndex(fullIndex);
  // The colors' pad component is each vertex's night row (kernel building-cells.ts).
  const colors = cell.colors;
  const night = materials.nightWindows?.createGeometry(
    nightSource,
    cell.groups.filter((g) => g.slot === 'window'),
    { rowOf: (vertex) => colors[vertex * 4 + 3] as number },
  );
  for (let detail = 0; detail < 3; detail++) {
    const geometry = new THREE.BufferGeometry();
    for (const [key, value] of Object.entries(attributes)) geometry.setAttribute(key, value);
    geometry.setIndex(
      detail === 2 ? new THREE.BufferAttribute(cell.structuralIndices, 1) : fullIndex,
    );
    const list = detail === 0 ? bindMaterialGroups(geometry, cell.groups, materials) : flatMaterial;
    geometry.boundingBox = localBounds.clone();
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius / scale + step);
    const mesh = new THREE.Mesh(geometry, list);
    mesh.name = `${lod.name}:lod${detail}`;
    mesh.scale.setScalar(scale);
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = true;
    // Every level casts: the structural level is what an airplane sees, and its walls and roofs
    // shade the streets around them. Hosts that judge casters by height marked most such cells
    // anyway, but rebuilt cells kept this flag, leaving shadowless holes in a downtown.
    mesh.castShadow = true;
    mesh.userData.worldgenOwnedGeometry = true;
    if (night && materials.nightWindows) {
      const light = materials.nightWindows.mesh(night);
      // All levels share the same glass layer, including the structural far level.
      light.userData.worldgenOwnedGeometry = detail === 0;
      mesh.add(light);
    }
    lod.addDetail(mesh, [0, 0.35, 0.9][detail] as number);
  }
  return lod;
}

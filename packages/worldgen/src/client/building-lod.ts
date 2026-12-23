/** Spatial building batches retain structural faces and windows at every detail level. */
import {
  isUploadReleased,
  markIndexUploadOnly,
  markOverlayUploadOnly,
  markRecoverable,
  markUploadOnly,
  recoverGeometry,
  releaseRecoverable,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import {
  CELL_VERTEX_STRIDE,
  cellNightSeed,
  type PreparedBuildingCell,
  prepareBuildingCells,
  QUANTIZED_MAX,
} from '../kernel/building-cells';
import type { MaterialSlot, MeshBuffers } from '../kernel/types';
import { paddedVec3Attribute, textureCoordinateAttribute } from './color-attribute';
import { bindMaterialGroups } from './material-groups';
import { ScreenSpaceLod, type ScreenSpaceLodPolicy } from './screen-space-lod';
import type { NumberedSurfaces, WorldgenMaterialSet } from './upload';

/**
 * The set's materials for vertices colored with their surface means, as prepared cells are: a
 * set without them draws with its generated materials (each surface at its mean twice over).
 */
function meanColoredMaterials(materials: WorldgenMaterialSet): WorldgenMaterialSet {
  const mean = materials.meanColoredMaterialFor?.bind(materials);
  return mean === undefined ? materials : { materialFor: mean, generatedMaterialFor: mean };
}

/** Normals whose surface bytes are numbers of `NumberedSurfaces`, not places in their cell. */
const numberedNormals = new WeakSet<Int8Array>();

/**
 * Number a cell's vertices for materials shared across surfaces: `materials.numbered`'s number in
 * place of each vertex's group. A cell drawn again, by whichever set, keeps its numbers.
 */
function numberSurfaces(cell: PreparedBuildingCell, surfaces: NumberedSurfaces): void {
  const numbers = cell.groups.map(({ slot, materialRef }) => surfaces.numberOf(slot, materialRef));
  if (numberedNormals.has(cell.normals)) return;
  numberedNormals.add(cell.normals);
  const { normals } = cell;
  for (let at = 3; at < normals.length; at += CELL_VERTEX_STRIDE)
    normals[at] = (numbers[(normals[at] as number) + 128] ?? 0) - 128;
}

/** The cell's materials: those shared across surfaces first, one for each surface that has none. */
function sharedMaterials(
  surfaces: NumberedSurfaces,
  others: WorldgenMaterialSet,
): WorldgenMaterialSet {
  const materialFor = (slot: MaterialSlot, ref: string): THREE.Material =>
    surfaces.numberOf(slot, ref) === undefined
      ? others.materialFor(slot, ref)
      : surfaces.materialFor(slot);
  return { materialFor, generatedMaterialFor: materialFor };
}

/**
 * Three detail levels share compact cell-local attributes and full-detail indices. Their vertex
 * colors carry each surface's mean (see `PreparedBuildingCell.colors`): the textured level draws
 * the set's `meanColoredMaterialFor`, and `flatMaterial`, which draws the two plain levels,
 * should be colored 1 (a vertex-color set's `meanColoredMaterialFor('wall', ...)`), so each
 * surface keeps its shade from one level to the next.
 */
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
    uv: textureCoordinateAttribute(cell.uvs),
    color: paddedVec3Attribute(cell.colors),
  };
  const fullIndex = new THREE.BufferAttribute(cell.indices, 1);
  // The cell's vertex colors carry each surface's mean (`PreparedBuildingCell.colors`).
  // More groups than a byte counts, and some vertices could not say which is theirs.
  const surfaces = cell.groups.length <= 256 ? materials.numbered : undefined;
  if (surfaces !== undefined) numberSurfaces(cell, surfaces);
  const meanColored =
    surfaces === undefined
      ? meanColoredMaterials(materials)
      : sharedMaterials(surfaces, meanColoredMaterials(materials));
  const lod = new ScreenSpaceLod(policy, radius);
  lod.name = `${name}:${cell.key}`;
  // The full index preserves doorway openings, steps and balconies even when a
  // camera is far away. The collision tree only reads nearby positions and faces. Level 1's
  // is the prepared one: level 0's may be a copy in another order, which only drawing reads.
  lod.userData.walkCollisionLevel = 1;
  lod.buildingCell = true;
  lod.position.copy(center);
  lod.updateMatrix();
  lod.matrixAutoUpdate = false;
  const levels: THREE.Mesh[] = [];
  for (let detail = 0; detail < 3; detail++) {
    const geometry = new THREE.BufferGeometry();
    for (const [key, value] of Object.entries(attributes)) geometry.setAttribute(key, value);
    if (detail === 0 && surfaces !== undefined)
      geometry.setAttribute(
        'surface',
        new THREE.InterleavedBufferAttribute(attributes.normal.data, 1, 3, false),
      );
    geometry.setIndex(
      detail === 2 ? new THREE.BufferAttribute(cell.structuralIndices, 1) : fullIndex,
    );
    const list =
      detail === 0 ? bindMaterialGroups(geometry, cell.groups, meanColored) : flatMaterial;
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
    levels.push(mesh);
    lod.addDetail(mesh, [0, 0.35, 0.9][detail] as number);
  }
  // What the page may give up once a renderer has uploaded it (upload-release.ts): normals and
  // the indices of the levels nothing collides with for good, the rest while nothing near reads
  // it. Collision reads positions and level 1's index; window lights built again, all but normals.
  for (const [detail, { geometry }] of levels.entries()) {
    // The surface numbers are the normals' fourth byte.
    markUploadOnly(geometry, ['normal', 'surface']);
    if (geometry.index !== fullIndex) markIndexUploadOnly(geometry);
    if (detail === 1) markRecoverable(geometry);
  }
  const lighting = materials.nightWindows;
  const owner = levels[0]?.geometry;
  // Level 1 retains the original index order even when batching reordered level 0.
  // Reuse its position, UV and index. The color pad stores the night row, and the position pad
  // the night seed: lit windows that stay lit when the cell is built again.
  const source = levels[1]?.geometry;
  if (lighting && owner && source) {
    const ranges = cell.groups.filter((g) => g.slot === 'window');
    if (ranges.length > 0) {
      const build = (): THREE.Mesh[] | undefined => {
        // Built again after dark or after memory pressure, from arrays that may be given up since:
        // read back for this, and given up again after it. The geometry holds the arrays as they
        // are now; the cell's own are the ones it began with.
        const given = isUploadReleased(source.getAttribute('position'));
        if (!recoverGeometry(source)) return undefined;
        const colors = source.getAttribute('color').array as PreparedBuildingCell['colors'];
        const positions = source.getAttribute('position')
          .array as PreparedBuildingCell['positions'];
        const night = lighting.createGeometry(source, ranges, {
          rowOf: (vertex) => colors[vertex * 4 + 3] as number,
          seedOf: (vertex) => cellNightSeed(positions, vertex),
        });
        if (given) releaseRecoverable(source);
        if (!night) return undefined;
        // Light drawn over the glass: only the shader reads any of it again.
        markOverlayUploadOnly(night);
        return levels.map((mesh, detail) => {
          const light = lighting.mesh(night);
          light.userData.worldgenOwnedGeometry = detail === 0;
          light.updateMatrix();
          light.matrixAutoUpdate = false;
          mesh.add(light);
          return light;
        });
      };
      if (policy.buildings) policy.buildings.register(lod, owner, build);
      else build();
    }
  }
  return lod;
}

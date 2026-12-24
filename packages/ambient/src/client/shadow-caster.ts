/**
 * One mesh that casts the shadow of many. A content vehicle is split by material and by part, and a
 * shadow map draws every one of those meshes though it shows a single dark shape: six cars of a
 * freight train were 166 draws in each map they fell in (December 2026), 25 to 30 meshes a car.
 *
 * Used by: car-merge.ts (traffic, one caster for the whole car), and molen-earth's vehicles.ts
 * (trains and the cars a viewer can board, one for each part that moves or comes off by itself).
 */

import { castOnly } from '@bendyline/molen-client/instancing';
import { isGlass } from '@bendyline/molen-client/vehicles';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { packed, transformedCopy } from './merge';

const isMesh = (object: THREE.Object3D): object is THREE.Mesh => (object as THREE.Mesh).isMesh;

/** Whether a shadow map can draw `mesh` as part of one shape: glass is no part of the body's. */
const isSolid = (mesh: THREE.Mesh): boolean => !Array.isArray(mesh.material) && !isGlass(mesh);

/**
 * The solid meshes among `meshes` as one, in `root`'s frame, or undefined where there are none: for
 * shadow maps alone (`castOnly`). `paint` names the material whose side it takes. Yields after each
 * part.
 */
export function* casterSteps(
  root: THREE.Object3D,
  meshes: readonly THREE.Mesh[],
  paint: string | undefined,
  name: string,
): Generator<void, THREE.Mesh | undefined> {
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const transform = new THREE.Matrix4();
  const parts: THREE.BufferGeometry[] = [];
  let side: THREE.Side = THREE.DoubleSide;
  for (const mesh of meshes) {
    if (Array.isArray(mesh.material) || !isSolid(mesh)) continue;
    if (mesh.material.name === paint) side = mesh.material.side;
    const position = mesh.geometry.getAttribute('position');
    if (position === undefined) continue;
    const part = new THREE.BufferGeometry();
    transform.multiplyMatrices(toRoot, mesh.matrixWorld);
    part.setAttribute(
      'position',
      new THREE.BufferAttribute(transformedCopy(position, transform), position.itemSize),
    );
    part.setIndex(
      mesh.geometry.index?.clone() ?? [...new Array<number>(position.count)].map((_, i) => i),
    );
    parts.push(part);
    yield;
  }
  const geometry = parts.length > 0 ? mergeGeometries(parts, false) : null;
  for (const part of parts) part.dispose();
  if (geometry === null) return undefined;
  yield;
  const material = new THREE.MeshBasicMaterial({ side });
  material.name = name;
  const caster = packed(geometry, material);
  caster.name = name;
  castOnly(caster);
  return caster;
}

export interface CastByPartOptions {
  /** Nodes that turn, or come off, by themselves: what hangs from each casts on its own. */
  moves: (node: THREE.Object3D) => boolean;
  /** The material whose side the casters take (`VehicleVisualData.paintMaterial`). */
  paint?: string;
}

/**
 * Have a vehicle's model cast by one mesh for its body and one for each part that moves, in place
 * of each of its meshes: those that cast now, as they stand. Wheels may be left to the part that
 * carries them, being round. Glass goes on casting pane by pane: a pane breaks by itself, and the
 * map of the car being driven draws glass its own way (molen-client's subject-shadow.ts). Yields
 * between parts (`inSlices`); the model casts as it did until the last of them.
 */
export function* castByPart(
  model: THREE.Object3D,
  { moves, paint }: CastByPartOptions,
): Generator<void, void> {
  model.updateMatrixWorld(true);
  const parts: { root: THREE.Object3D; meshes: THREE.Mesh[] }[] = [];
  const visit = (object: THREE.Object3D, meshes: THREE.Mesh[]): void => {
    if (!object.visible) return;
    let own = meshes;
    if (object === model || moves(object)) {
      own = [];
      parts.push({ root: object, meshes: own });
    }
    if (isMesh(object) && object.castShadow) own.push(object);
    for (const child of object.children) visit(child, own);
  };
  visit(model, []);
  const casters: { root: THREE.Object3D; caster: THREE.Mesh; meshes: THREE.Mesh[] }[] = [];
  for (const { root, meshes } of parts) {
    if (meshes.filter(isSolid).length < 2) continue;
    const caster = yield* casterSteps(root, meshes, paint, 'ambient:part-shadow');
    if (caster !== undefined) casters.push({ root, caster, meshes });
  }
  for (const { root, caster, meshes } of casters) {
    for (const mesh of meshes) if (isSolid(mesh)) mesh.castShadow = false;
    // Its shape is the meshes' own, there to be walked on already.
    caster.userData.walkIgnore = true;
    root.add(caster);
  }
}

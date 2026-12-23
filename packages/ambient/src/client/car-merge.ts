/**
 * A content car as traffic draws it: its still parts merged to one mesh per material, and its
 * shadow cast by one mesh of the whole body.
 *
 * A car model is about 120 meshes (doors, hood, trunk, cabin, wipers, each split by material), so
 * that a driver can open it and sit in it. In traffic nothing opens: only the wheels turn and the
 * lamps light. Drawn as authored, a car cost 120 draws in the view and 120 more in the sun's map;
 * at High a downtown street drew as many for seven cars as for all of its buildings (December
 * 2026, 1,005 of 1,900 draws in the shadow pass). Merged, it is about 45, and one for its shadow.
 *
 * What stays apart, because `createVehicleVisual` binds to it: wheels, lamp lenses, and nodes an
 * animation moves on a signal traffic sends (`TRAFFIC_SIGNALS`). Every other animated node (a door,
 * a wiper, the steering wheel) rests as authored, its meshes merged with the body.
 *
 * Related: merge.ts, shadow-caster.ts, detail.ts (the pool that calls this), molen-client's vehicle-lamps.ts.
 */

import { isVehicleLampMesh } from '@bendyline/molen-client/vehicles';
import type { VehicleData } from '@bendyline/molen-schema';
import type * as THREE from 'three';
import { mergeUnder } from './merge';
import { casterSteps } from './shadow-caster';

/** The signals `VehicleDetail.update` gives a car's visual; anything else in its model rests. */
const TRAFFIC_SIGNALS: ReadonlySet<string> = new Set(['headlights', 'brake']);

/** A model of fewer meshes than this is drawn as it is: there is nothing to save. */
const FEWEST_MESHES = 8;

/** The mesh that casts a merged car's shadow. */
const CASTER = 'ambient:car-shadow';

/** Nodes of a car's model that move or show in traffic. */
function movingNodes(visual: VehicleData['visual']): Set<string> {
  const moving = new Set(visual.wheelNodes);
  const animation = visual.animation;
  // A derived signal may rest on one of these, however far back: keep what it moves.
  for (const binding of animation?.bindings ?? [])
    if (
      TRAFFIC_SIGNALS.has(binding.source) ||
      Object.hasOwn(animation?.derived ?? {}, binding.source)
    )
      moving.add(binding.node);
  return moving;
}

/**
 * The whole car as one shape for the sun's map, in the model's frame, its wheels too (round, so
 * their turning does not show) and its glass not, so the sun still falls through the windows onto
 * the road. Yields after each part.
 */
function shadowCaster(
  model: THREE.Object3D,
  paint: string | undefined,
): Generator<void, THREE.Mesh | undefined> {
  const meshes: THREE.Mesh[] = [];
  model.traverseVisible((object) => {
    if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
  });
  return casterSteps(model, meshes, paint, CASTER);
}

/**
 * Merge a freshly loaded car model in place, yielding between parts (`inSlices`). A model of a few
 * meshes is left alone.
 */
export function* mergeCarSteps(
  model: THREE.Object3D,
  visual: VehicleData['visual'],
): Generator<void, void> {
  let meshes = 0;
  model.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) meshes++;
  });
  if (meshes < FEWEST_MESHES) return;
  model.updateMatrixWorld(true);
  const caster = yield* shadowCaster(model, visual.paintMaterial);
  yield;
  yield* mergeUnder(model, movingNodes(visual), {
    minimum: 2,
    keep: isVehicleLampMesh,
    pack: true,
  });
  if (caster !== undefined) model.add(caster);
}

/** After `createVehicleVisual`, which has every mesh cast: leave a merged car's shadow to its one caster. */
export function castAsOne(model: THREE.Object3D): void {
  if (model.getObjectByName(CASTER) === undefined) return;
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh) mesh.castShadow = mesh.name === CASTER;
  });
}

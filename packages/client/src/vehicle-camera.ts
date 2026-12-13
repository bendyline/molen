import type { VehicleSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { PilotMotionPose } from './pilot-motion';
export interface VehicleCameraOptions {
  view: 'cockpit' | 'chase';
  lookYaw?: number;
  lookPitch?: number;
  /** Distance to the first static obstruction between two absolute world points. */
  obstructionDistance?: (
    from: [number, number, number],
    to: [number, number, number],
  ) => number | undefined;
  /**
   * Shake the seated view of an aircraft: `amount` 0–1 (its `aircraftState.buffet`) at `time`
   * seconds on any steadily advancing clock. The eye moves about a centimeter and the view a
   * few tenths of a degree, about ten times a second. Chase views stay steady.
   */
  shake?: { amount: number; time: number };
  /**
   * The pilot's body under load, from a `PilotMotion` (`@bendyline/molen-client/aircraft`): the
   * eye moves off the authored eye point and the head turns a little with it. Aircraft cockpit
   * views only; chase views stay steady.
   */
  motion?: PilotMotionPose;
}
export interface VehicleCameraPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  yaw: number;
  pitch: number;
}
/**
 * How far the chase camera sits above the point it looks at (1.1 m over the vehicle's origin),
 * from the eye height of the seat it follows. A car's chase sits low, about 14° down, so the road
 * ahead fills more of the view than the roof does; a bus or a tall camper rises to keep its view
 * over the roof, up to the 2.8 m every vehicle once used (ships and trains stay there).
 */
function chaseRise(eyeHeight: number): number {
  return Math.min(2.8, Math.max(1.85, eyeHeight + 0.7));
}
/** Seat-space cockpit and collision-shortened chase views for any vehicle host. */
export function vehicleCameraPose(
  transform: { pos: [number, number, number]; rot: [number, number, number, number] },
  spec: Pick<VehicleSpec, 'driverEye' | 'length'>,
  options: VehicleCameraOptions,
): VehicleCameraPose {
  const rotation = new THREE.Quaternion().fromArray(transform.rot);
  const yaw = options.lookYaw ?? 0,
    pitch = options.lookPitch ?? 0;
  const direction = new THREE.Vector3(
    -Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  ).applyQuaternion(rotation);
  const origin = new THREE.Vector3().fromArray(transform.pos);
  let position = new THREE.Vector3()
    .fromArray(spec.driverEye)
    .applyQuaternion(rotation)
    .add(origin);
  let target = position.clone().add(direction);
  if (options.view === 'chase') {
    target = origin.clone().add(new THREE.Vector3(0, 1.1, 0));
    position = target
      .clone()
      .addScaledVector(direction, -spec.length - 3)
      .add(new THREE.Vector3(0, chaseRise(spec.driverEye[1]), 0));
    const distance = target.distanceTo(position),
      hit = options.obstructionDistance?.(target.toArray(), position.toArray());
    if (hit !== undefined && hit < distance) {
      const offset = position.clone().sub(target).normalize();
      position.copy(target).addScaledVector(offset, Math.max(0.2, hit - 0.25));
    }
  }
  const forward = target.clone().sub(position).normalize();
  return {
    position: position.toArray(),
    lookAt: target.toArray(),
    yaw: Math.atan2(forward.z, forward.x),
    pitch: Math.asin(forward.y),
  };
}

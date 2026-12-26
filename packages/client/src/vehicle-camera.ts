import type { VehicleSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { ChaseMotionPose } from './chase-motion';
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
  /**
   * Chase views of a car: how the camera answers its slides, its power and its brakes, from a
   * `ChaseMotion`. Without it the camera keeps its place behind the body.
   */
  chase?: ChaseMotionPose;
  /**
   * Chase views of a car: the rotation of the road under it (`vehicleRotation` of its heading and
   * the terrain's pitch and roll). The camera then stands on the road and sees the body dive,
   * squat and lean on its springs. Without it the camera tips with the body and hides them.
   */
  road?: readonly [number, number, number, number];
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
/** Slope of the flattest chase view down onto a short vehicle: a compact car's own, 14.5°. */
const CHASE_SLOPE = Math.tan((14.5 * Math.PI) / 180);
/**
 * How far ahead of the vehicle the chase camera aims. The camera stands a vehicle's length and
 * three meters back, so behind a bicycle or a pair of skis it stands close and, aimed at the
 * rider, looks down at 25°: the ground at their feet fills the view and what they are heading for
 * is cut off at its top. Aimed this far past a short vehicle it looks down no steeper than behind
 * a car. Zero from about 4.2 m of length.
 */
function chaseAhead(rise: number, back: number): number {
  return Math.max(0, rise / CHASE_SLOPE - back);
}
/** Seat-space cockpit and collision-shortened chase views for any vehicle host. */
export function vehicleCameraPose(
  transform: { pos: [number, number, number]; rot: [number, number, number, number] },
  spec: Pick<VehicleSpec, 'driverEye' | 'length'>,
  options: VehicleCameraOptions,
): VehicleCameraPose {
  const chasing = options.view === 'chase';
  const rotation = new THREE.Quaternion().fromArray(
    chasing && options.road !== undefined ? options.road : transform.rot,
  );
  // Looking is positive to the right, a slide to the left.
  const yaw = (options.lookYaw ?? 0) - (chasing ? (options.chase?.swing ?? 0) : 0),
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
  if (chasing) {
    const pivot = origin.clone().add(new THREE.Vector3(0, 1.1, 0));
    const steady = spec.length + 3,
      back = steady + (options.chase?.back ?? 0),
      rise = chaseRise(spec.driverEye[1]);
    position = pivot
      .clone()
      .addScaledVector(direction, -back)
      .add(new THREE.Vector3(0, rise, 0));
    const distance = pivot.distanceTo(position),
      hit = options.obstructionDistance?.(pivot.toArray(), position.toArray());
    if (hit !== undefined && hit < distance) {
      const offset = position.clone().sub(pivot).normalize();
      position.copy(pivot).addScaledVector(offset, Math.max(0.2, hit - 0.25));
    }
    target = pivot.addScaledVector(direction, chaseAhead(rise, steady));
  }
  const forward = target.clone().sub(position).normalize();
  return {
    position: position.toArray(),
    lookAt: target.toArray(),
    yaw: Math.atan2(forward.z, forward.x),
    pitch: Math.asin(forward.y),
  };
}

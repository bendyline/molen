import { dmath as m } from './dmath';

/**
 * A vehicle's orientation from its yaw (0 faces +Z, positive turning left), pitch (nose down
 * positive) and roll (right side down positive), applied in that order.
 */
export function vehicleRotation(
  yaw: number,
  pitch = 0,
  roll = 0,
): [number, number, number, number] {
  const c1 = m.cos(pitch / 2),
    c2 = m.cos(yaw / 2),
    c3 = m.cos(roll / 2);
  const s1 = m.sin(pitch / 2),
    s2 = m.sin(yaw / 2),
    s3 = m.sin(roll / 2);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 - s1 * s2 * c3,
    c1 * c2 * c3 + s1 * s2 * s3,
  ];
}

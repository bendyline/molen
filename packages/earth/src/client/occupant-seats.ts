/**
 * Where people sit in a traffic car. Most car types author the driver's seat alone, so the others
 * are worked out from it: a front passenger mirrored across the car (which also puts them on the
 * right side of a right-hand-drive car), and a row behind for body styles whose every model has
 * one under a full-height roof.
 */

import type { AmbientOccupantSeat } from '@bendyline/molen-ambient/kernel';
import type { VehicleBodyStyle, VehicleSpec } from '@bendyline/molen-schema';

/** Enclosed bodies with someone at a wheel. Rail, cycles and boards seat nobody this way. */
const CABINS: ReadonlySet<VehicleBodyStyle> = new Set([
  'city',
  'hatchback',
  'sedan',
  'fastback',
  'coupe',
  'roadster',
  'wagon',
  'crossover',
  'suv',
  'offroad',
  'pickup',
  'van',
  'cargo-van',
  'box-truck',
  'motorhome',
  'bus',
]);

/**
 * Bodies with a second row of seats on every model, and headroom over it. Not coupes, fastbacks
 * and city cars (some have no back seat, the rest a roof sloping into it), pickups (single cabs)
 * or vans carrying cargo.
 */
const REAR_ROW: ReadonlySet<VehicleBodyStyle> = new Set([
  'hatchback',
  'sedan',
  'wagon',
  'crossover',
  'suv',
  'offroad',
  'van',
]);

/** A seat's eye this far off the centre line has a seat beside it; nearer is a central seat. */
const OFF_CENTRE = 0.25;
/** A seat this far behind the driver's is in a row behind. */
const ROW_BEHIND = 0.4;
/** Meters between seat rows, and how much lower the back row's eye is than the driver's. */
const ROW_PITCH = 0.77;
const REAR_DROP = 0.08;

/** A seat as a type's `mountable` authors it. */
export interface AuthoredSeat {
  id: string;
  role: 'driver' | 'passenger';
  position: readonly [number, number, number];
}

/**
 * The seats people are drawn in for a car type with `spec`, given the seats its `mountable`
 * authors (if any). Undefined for a body with no cabin. Authored seats are kept as they are;
 * a bus gets no others, since its passengers sit along the body, not beside the driver.
 */
export function occupantSeats(
  spec: Pick<VehicleSpec, 'bodyStyle' | 'driverEye'>,
  authored: readonly AuthoredSeat[] = [],
): AmbientOccupantSeat[] | undefined {
  const style = spec.bodyStyle;
  if (style !== undefined && !CABINS.has(style)) return undefined;
  const eye = authored.find((seat) => seat.role === 'driver')?.position ?? spec.driverEye;
  if (eye === undefined) return undefined;
  const seats: AmbientOccupantSeat[] = [
    { id: 'driver', role: 'driver', position: [eye[0], eye[1], eye[2]] },
  ];
  for (const seat of authored) {
    if (seat.role !== 'passenger') continue;
    const row = eye[2] - seat.position[2] > ROW_BEHIND ? 1 : 0;
    seats.push({
      id: seat.id,
      role: 'passenger',
      position: [seat.position[0], seat.position[1], seat.position[2]],
      ...(row > 0 ? { row } : {}),
    });
  }
  if (style === 'bus' || Math.abs(eye[0]) < OFF_CENTRE) return seats;
  if (!seats.some((seat) => seat.role === 'passenger' && (seat.row ?? 0) === 0))
    seats.push({ id: 'front-passenger', role: 'passenger', position: [-eye[0], eye[1], eye[2]] });
  if (style !== undefined && REAR_ROW.has(style) && !seats.some((seat) => (seat.row ?? 0) > 0))
    for (const side of [1, -1])
      seats.push({
        id: side === 1 ? 'rear-driver-side' : 'rear-passenger-side',
        role: 'passenger',
        position: [side * eye[0], eye[1] - REAR_DROP, eye[2] - ROW_PITCH],
        row: 1,
      });
  return seats;
}

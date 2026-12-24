/**
 * The control law of guided flight (`spec.guidedFlight`): what a stick means to an aircraft that
 * flies by powered guidance instead of a wing. The solver (`stepAircraft`) flies by it and the
 * autopilot (aircraft-autopilot.ts) inverts it, so the two read the same numbers.
 *
 * On a wing the stick asks for a rate and the airplane's inertia answers it over a second or so.
 * Here it asks for a position: the nose and the bank go to the stick's place at a fixed rate, and
 * the climb goes with the stick at once.
 */

import type { AircraftSpec } from '@bendyline/molen-schema';
import { dmath as m } from './dmath';

export type GuidedFlight = NonNullable<AircraftSpec['guidedFlight']>;

/** Nose attitude at full stick, radians. */
export const GUIDED_PITCH = 0.4;
/** Bank at full stick, radians. */
export const GUIDED_BANK = 0.55;
/** Rate of turn for each radian of bank while nearly still, radians a second. */
export const GUIDED_TURN = 1.6;

/** The speed a power setting asks for: the square of it, for precise low-speed approaches. */
export function guidedSpeed(flight: GuidedFlight, power: number): number {
  return flight.maxSpeed * power * power;
}

/** Vertical speed at full stick while `speed` is asked for, m/s. */
export function guidedClimb(flight: GuidedFlight, speed: number): number {
  return m.min(flight.maxSpeed, m.max(flight.hoverClimb, speed * m.sin(GUIDED_PITCH)));
}

/** How much slower it turns at `speed` than nearly still. */
export function guidedTurnDivisor(speed: number): number {
  return 1 + speed / 100;
}

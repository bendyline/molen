/**
 * Who is in a traffic car. Nothing is stored: the people follow from the car's seed and its type's
 * seats, so a renderer can draw them and a host can put the same people on the pavement when the
 * car is taken, with no state to keep in step. Most cars carry the driver alone, some a passenger
 * beside them, a few a third person in the back.
 */

import type { FigureDescriptor } from '@bendyline/molen-figures/look';
import { fmix32, unit01 } from './ids';
import { type AmbientPedestrianType, occupantLooks } from './templates';

/** A seat someone in traffic can be drawn in. */
export interface AmbientOccupantSeat {
  id: string;
  role: 'driver' | 'passenger';
  /** The sitter's eye in the vehicle's model space, meters (as a `mountable` seat's position). */
  position: readonly [number, number, number];
  /** Seat row: 0 the front (default), 1 behind it. */
  row?: number;
}

/** One person in a traffic car. */
export interface AmbientOccupant {
  seat: AmbientOccupantSeat;
  type: AmbientPedestrianType['preset'];
  /** Their look: one of the few people of that age who ride in cars (`occupantLooks`). */
  figure: FigureDescriptor;
  /** Their own seed, for the walker they become if they leave the car. */
  seed: number;
  /** Names the look: occupants with the same key share a body. */
  look: string;
}

/** Odds of a car carrying exactly one and at most two people; the rest carry three. */
const ALONE = 0.62;
const UP_TO_TWO = 0.9;

function ageOf(u: number, driver: boolean): AmbientPedestrianType['preset'] {
  if (driver) return u < 0.88 ? 'human.adult' : 'human.elder';
  return u < 0.68 ? 'human.adult' : u < 0.8 ? 'human.elder' : 'human.child';
}

/**
 * The people in a car with seed `agentSeed` whose type has `seats`: the driver, then a front
 * passenger, then someone in the back, at most `max` (default 3) and never more than the seats
 * allow. Empty for a type with no driver seat. The driver is never a child, and no two people in
 * one car look alike while the age has looks to spare.
 */
export function carOccupants(
  agentSeed: number,
  seats: readonly AmbientOccupantSeat[],
  max = 3,
): AmbientOccupant[] {
  const driver = seats.find((seat) => seat.role === 'driver');
  if (driver === undefined || max < 1) return [];
  const u = unit01(agentSeed, 60);
  const wanted = Math.min(max, u < ALONE ? 1 : u < UP_TO_TWO ? 2 : 3);
  const front = seats.filter((seat) => seat.role === 'passenger' && (seat.row ?? 0) === 0);
  const back = seats.filter((seat) => seat.role === 'passenger' && (seat.row ?? 0) > 0);
  const taken: AmbientOccupantSeat[] = [driver];
  if (wanted >= 2) {
    const beside = front[0] ?? back[Math.floor(unit01(agentSeed, 61) * back.length)];
    if (beside !== undefined) taken.push(beside);
  }
  if (wanted >= 3 && front.length > 0 && back.length > 0)
    taken.push(back[Math.floor(unit01(agentSeed, 61) * back.length)] as AmbientOccupantSeat);
  const used = new Set<string>();
  return taken.map((seat, i) => {
    const type = ageOf(unit01(agentSeed, 62 + 2 * i), i === 0);
    const looks = occupantLooks(type);
    let index = Math.floor(unit01(agentSeed, 63 + 2 * i) * looks.length);
    for (let tries = 1; tries < looks.length && used.has(`${type}:${index}`); tries++)
      index = (index + 1) % looks.length;
    const look = `${type}:${index}`;
    used.add(look);
    return {
      seat,
      type,
      figure: looks[index] as FigureDescriptor,
      seed: fmix32(agentSeed ^ Math.imul(i + 1, 0x85ebca6b)),
      look,
    };
  });
}

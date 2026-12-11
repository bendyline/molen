/**
 * Strikes: the vehicle the viewer drives running into a person on foot.
 *
 * Nothing in the scene answers a car that runs into someone: an ambient pedestrian has no body the
 * car's physics meets, so the car passes through them and they walk on; an actor walking with
 * collision is a solid the car stops against, and stands as it stood. A game still wants to know
 * that it happened (a fare, a penalty, a score), so the earth view watches for it and sends a
 * `strike` event (`EarthViewEvents.strike`) while a handler listens. Nothing is done to the person:
 * what a strike means, and how anyone reacts to it, is the host's to decide.
 *
 * A strike is the driven vehicle's outline (its body's rectangle on the ground, as
 * `EarthVehicles.outline` gives it) reaching a person's circle (STRIKE_PERSON_RADIUS), within
 * STRIKE_CONTACT_SLOP (a solid actor stops the car at its skin), at STRIKE_MIN_SPEED or more, with
 * their feet within STRIKE_HEIGHT_REACH of the vehicle's position (a pedestrian on a bridge over
 * the road is not struck). The speed is the faster of this frame's and the last frame's: a car
 * that hits an actor has already been stopped by them in the frame that touches. Each contact
 * counts once: the same person counts again only after the vehicle has drawn more than
 * STRIKE_CLEAR_MARGIN clear of them. Contact at a crawl does not count and does not use up the
 * contact either, so a car that pulls away through someone it stood beside still strikes them.
 *
 * Related: earth-view.ts (the glue, `watchStrikes`: drive mode only), vehicles.ts (`outline`),
 * actors.ts (`pedestriansNear`, `onFoot`), test/strikes.test.ts.
 *
 * Gotchas: positions are the view's metric frame, the vehicle's and the people's alike; the glue
 * forgets every contact while the view re-anchors or boards (`reset`). Speed is the vehicle's own
 * (reversing counts as its magnitude). A vehicle being driven that is not on the ground (a car in
 * a jump) still strikes whoever is under it within STRIKE_HEIGHT_REACH.
 */

/** Meters round a person's feet that a vehicle touches. */
export const STRIKE_PERSON_RADIUS = 0.3;
/** Meters short of the outline a person still counts as touched: where a solid actor stops the car. */
export const STRIKE_CONTACT_SLOP = 0.15;
/** Slowest a vehicle may be moving for a touch to count as a strike, m/s (about 3.4 mph). */
export const STRIKE_MIN_SPEED = 1.5;
/** Meters a struck person must be clear of the vehicle before they can be struck again. */
export const STRIKE_CLEAR_MARGIN = 1;
/** Meters between a person's feet and the vehicle's position, up or down, within which they meet. */
export const STRIKE_HEIGHT_REACH = 2.5;

/** A `strike` event: the vehicle being driven ran into a person on foot. */
export interface EarthStrike {
  /** The vehicle being driven (an owned vehicle's id, or the entity of one taken from traffic). */
  vehicle: string;
  /** An ambient pedestrian, or an actor (`view.actors`) standing or walking. */
  kind: 'pedestrian' | 'actor';
  /** The pedestrian's ambient id (as `interactable()` reports it) or the actor's id. */
  id: string;
  /** The vehicle's speed when it reached them, m/s. */
  speed: number;
}

/** A vehicle's body on the ground: a rectangle round its middle, along its heading. */
export interface StrikeOutline {
  /** Its middle, in the view's frame. */
  x: number;
  z: number;
  /** Unit vector of its nose on the ground (X, Z). */
  dx: number;
  dz: number;
  /** Half its length and half its width, meters. */
  halfLength: number;
  halfWidth: number;
}

/** The driven vehicle this frame, in the view's metric frame. */
export interface StrikeVehicle extends StrikeOutline {
  id: string;
  /** Height of the vehicle's position, meters. */
  y: number;
  /** m/s; negative while reversing. */
  speed: number;
}

/** A person on foot near the vehicle. */
export interface StrikePerson {
  id: string;
  kind: 'pedestrian' | 'actor';
  x: number;
  /** Height of their feet. */
  y: number;
  z: number;
}

/** How far a person's circle is outside the outline (negative: overlapping it); Infinity off its level. */
function gap(vehicle: StrikeVehicle, person: StrikePerson): number {
  if (Math.abs(person.y - vehicle.y) > STRIKE_HEIGHT_REACH) return Number.POSITIVE_INFINITY;
  const rx = person.x - vehicle.x;
  const rz = person.z - vehicle.z;
  const along = Math.abs(rx * vehicle.dx + rz * vehicle.dz) - vehicle.halfLength;
  const aside = Math.abs(rz * vehicle.dx - rx * vehicle.dz) - vehicle.halfWidth;
  const outside =
    Math.hypot(Math.max(along, 0), Math.max(aside, 0)) + Math.min(Math.max(along, aside), 0);
  return outside - STRIKE_PERSON_RADIUS;
}

/** Meters round the vehicle's middle worth asking about people within. */
export function strikeSearchRadius(vehicle: StrikeOutline): number {
  return (
    Math.hypot(vehicle.halfLength, vehicle.halfWidth) + STRIKE_PERSON_RADIUS + STRIKE_CLEAR_MARGIN
  );
}

/** Remembers who is in contact with the driven vehicle, so each contact counts once. */
export class StrikeWatch {
  private vehicle: string | undefined;
  /** The vehicle's speed in the last frame, m/s. */
  private lastSpeed = 0;
  /** People the vehicle has struck and not yet drawn clear of. */
  private touching = new Set<string>();

  /**
   * This frame's strikes: `vehicle` undefined (on foot, flying, between frames) forgets every
   * contact. `people` are those near the vehicle (within `strikeSearchRadius`); someone missing
   * from it is taken to be clear.
   */
  update(vehicle: StrikeVehicle | undefined, people: Iterable<StrikePerson>): EarthStrike[] {
    if (vehicle === undefined) {
      this.reset();
      return [];
    }
    if (vehicle.id !== this.vehicle) {
      this.reset();
      this.vehicle = vehicle.id;
    }
    const now = Math.abs(vehicle.speed);
    const speed = Math.max(now, this.lastSpeed);
    this.lastSpeed = now;
    const strikes: EarthStrike[] = [];
    const near = new Set<string>();
    for (const person of people) {
      const key = `${person.kind}:${person.id}`;
      const g = gap(vehicle, person);
      if (g > STRIKE_CLEAR_MARGIN) continue;
      near.add(key);
      if (g > STRIKE_CONTACT_SLOP || this.touching.has(key) || speed < STRIKE_MIN_SPEED) continue;
      this.touching.add(key);
      strikes.push({ vehicle: vehicle.id, kind: person.kind, id: person.id, speed });
    }
    for (const key of this.touching) if (!near.has(key)) this.touching.delete(key);
    return strikes;
  }

  /** Forget every contact (left the vehicle, the frame moved). */
  reset(): void {
    this.vehicle = undefined;
    this.lastSpeed = 0;
    this.touching.clear();
  }
}

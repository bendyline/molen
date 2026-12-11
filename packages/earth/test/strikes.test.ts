import { describe, expect, it } from 'vitest';
import {
  STRIKE_MIN_SPEED,
  type StrikePerson,
  type StrikeVehicle,
  StrikeWatch,
  strikeSearchRadius,
} from '../src/client/strikes';

/** A car 2 m wide and 4.6 m long, its middle at z, its nose toward +z. */
function car(z: number, speed = 8, id = 'car'): StrikeVehicle {
  return { id, x: 0, y: 0.6, z, dx: 0, dz: 1, halfLength: 2.3, halfWidth: 1, speed };
}

const walker = (x: number, z: number, y = 0, id = 'p1'): StrikePerson => ({
  id,
  kind: 'pedestrian',
  x,
  y,
  z,
});

describe('strike watch', () => {
  it('reports a person the moving car runs over, once per contact', () => {
    const watch = new StrikeWatch();
    const person = walker(0.5, 10);
    expect(watch.update(car(0), [person])).toEqual([]);
    const struck = watch.update(car(8), [person]);
    expect(struck).toEqual([{ vehicle: 'car', kind: 'pedestrian', id: 'p1', speed: 8 }]);
    // Still passing through them: the same contact.
    expect(watch.update(car(10), [person])).toEqual([]);
    expect(watch.update(car(12), [person])).toEqual([]);
    // Clear of them, then back through in reverse: a second strike.
    expect(watch.update(car(20), [person])).toEqual([]);
    expect(watch.update(car(10, -4), [person])).toHaveLength(1);
  });

  it('counts a solid person the car stopped against at their skin, at the speed it hit them', () => {
    const watch = new StrikeWatch();
    // An actor 2.65 m ahead of the car's middle: the bumper (2.3) plus their circle, 5 cm off.
    const actor: StrikePerson = { id: 'chief', kind: 'actor', x: 0, y: 0, z: 2.65 };
    expect(watch.update(car(-1, 8.2), [actor])).toEqual([]);
    // The frame that touches has already been slowed to a crawl by the collision.
    expect(watch.update(car(0, 1.1), [actor])).toEqual([
      { vehicle: 'car', kind: 'actor', id: 'chief', speed: 8.2 },
    ]);
    // Pressed against them: still the one contact.
    expect(watch.update(car(0, 0), [actor])).toEqual([]);
  });

  it('ignores a touch at a crawl, but not a pull away through them', () => {
    const watch = new StrikeWatch();
    const person = walker(1.1, 0);
    expect(watch.update(car(0, STRIKE_MIN_SPEED / 2), [person])).toEqual([]);
    expect(watch.update(car(0.2, STRIKE_MIN_SPEED / 2), [person])).toEqual([]);
    expect(watch.update(car(0.4, STRIKE_MIN_SPEED + 0.5), [person])).toHaveLength(1);
  });

  it('misses people beside the car, past its corners, and above or below it', () => {
    const watch = new StrikeWatch();
    expect(watch.update(car(0), [walker(1.6, 0)])).toEqual([]);
    // Off the corner (1, 2.3) by more than a person and the slop.
    expect(watch.update(car(0), [walker(1.4, 2.7, 0, 'corner')])).toEqual([]);
    expect(watch.update(car(0), [walker(0, 0, 6, 'above')])).toEqual([]);
    expect(watch.update(car(0), [walker(0, 0, -4, 'below')])).toEqual([]);
  });

  it('measures along the vehicle whichever way it points', () => {
    const watch = new StrikeWatch();
    const east: StrikeVehicle = { ...car(0), dx: 1, dz: 0 };
    expect(watch.update(east, [walker(0, 1.5)])).toEqual([]);
    expect(watch.update(east, [walker(2.4, 0, 0, 'ahead')])).toHaveLength(1);
  });

  it('tells actors from pedestrians and counts each person', () => {
    const watch = new StrikeWatch();
    const people: StrikePerson[] = [
      walker(0, 0, 0, 'a'),
      { id: 'a', kind: 'actor', x: 0.4, y: 0, z: 1 },
      walker(5, 0, 0, 'far'),
    ];
    const struck = watch.update(car(0), people);
    expect(struck.map((s) => `${s.kind}:${s.id}`)).toEqual(['pedestrian:a', 'actor:a']);
  });

  it('forgets contacts on leaving the car or changing it', () => {
    const watch = new StrikeWatch();
    const person = walker(0, 0);
    expect(watch.update(car(0), [person])).toHaveLength(1);
    expect(watch.update(undefined, [person])).toEqual([]);
    expect(watch.update(car(0), [person])).toHaveLength(1);
    expect(watch.update(car(0, 8, 'bus'), [person])).toHaveLength(1);
  });

  it('takes someone missing from the list to be clear', () => {
    const watch = new StrikeWatch();
    const person = walker(0, 0);
    expect(watch.update(car(0), [person])).toHaveLength(1);
    expect(watch.update(car(0), [])).toEqual([]);
    expect(watch.update(car(0), [person])).toHaveLength(1);
  });

  it('searches far enough to see a person clear a corner', () => {
    expect(strikeSearchRadius(car(0))).toBeCloseTo(Math.hypot(2.3, 1) + 0.3 + 1);
  });
});

// Who is in a traffic car follows from its seed and its type's seats, with nothing stored.

import '@bendyline/molen-figures/client';
import { getComponent } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { type AmbientOccupantSeat, carOccupants, fmix32, occupantLooks } from '../src/kernel';

const DRIVER: AmbientOccupantSeat = { id: 'driver', role: 'driver', position: [0.4, 1.1, 0] };
const BESIDE: AmbientOccupantSeat = { id: 'front', role: 'passenger', position: [-0.4, 1.1, 0] };
const BACK: AmbientOccupantSeat[] = [
  { id: 'rear-left', role: 'passenger', position: [0.4, 1.05, -0.8], row: 1 },
  { id: 'rear-right', role: 'passenger', position: [-0.4, 1.05, -0.8], row: 1 },
];
const FIVE = [DRIVER, BESIDE, ...BACK];
const seeds = Array.from({ length: 4000 }, (_, i) => fmix32(i * 2654435761));

describe('car occupants', () => {
  it('mostly drive alone, sometimes with one or two others', () => {
    const counts = [0, 0, 0, 0];
    for (const seed of seeds) (counts[carOccupants(seed, FIVE).length] as number)++;
    expect(counts[0]).toBe(0);
    expect((counts[1] as number) / seeds.length).toBeGreaterThan(0.57);
    expect((counts[1] as number) / seeds.length).toBeLessThan(0.67);
    expect((counts[2] as number) / seeds.length).toBeGreaterThan(0.23);
    expect((counts[2] as number) / seeds.length).toBeLessThan(0.33);
    expect((counts[3] as number) / seeds.length).toBeGreaterThan(0.06);
    expect((counts[3] as number) / seeds.length).toBeLessThan(0.14);
  });

  it('seat the driver, then the front, then the back, each in a seat of their own', () => {
    for (const seed of seeds.slice(0, 600)) {
      const people = carOccupants(seed, FIVE);
      expect(people[0]?.seat).toBe(DRIVER);
      expect(people[0]?.type).not.toBe('human.child');
      if (people.length > 1) expect(people[1]?.seat).toBe(BESIDE);
      if (people.length > 2) expect(BACK).toContain(people[2]?.seat);
      expect(new Set(people.map((p) => p.seat.id)).size).toBe(people.length);
      expect(new Set(people.map((p) => p.look)).size).toBe(people.length);
      expect(new Set(people.map((p) => p.seed)).size).toBe(people.length);
    }
  });

  it('never seat more people than the type has seats, or the host allows', () => {
    for (const seed of seeds.slice(0, 600)) {
      expect(carOccupants(seed, [DRIVER])).toHaveLength(1);
      expect(carOccupants(seed, [DRIVER, BESIDE]).length).toBeLessThanOrEqual(2);
      expect(carOccupants(seed, FIVE, 1)).toHaveLength(1);
      expect(carOccupants(seed, FIVE, 0)).toHaveLength(0);
      expect(carOccupants(seed, [BESIDE, ...BACK])).toHaveLength(0);
      // A cab with a bench behind and no seat beside the driver: one passenger at most.
      expect(carOccupants(seed, [DRIVER, ...BACK]).length).toBeLessThanOrEqual(2);
    }
  });

  it('are the same people every time, drawn from a few looks of each age', () => {
    const looks = new Set<string>();
    const figure = getComponent('figure');
    for (const seed of seeds) {
      const people = carOccupants(seed, FIVE);
      const again = carOccupants(seed, FIVE);
      expect(again.map((p) => [p.look, p.seed, p.seat.id])).toEqual(
        people.map((p) => [p.look, p.seed, p.seat.id]),
      );
      for (const [i, person] of people.entries()) {
        looks.add(person.look);
        // The very object of the pool: a renderer keys a body by it.
        expect(again[i]?.figure).toBe(person.figure);
        expect(occupantLooks(person.type)).toContain(person.figure);
      }
    }
    expect(looks.size).toBeGreaterThan(8);
    expect(looks.size).toBeLessThanOrEqual(15);
    for (const type of ['human.adult', 'human.elder', 'human.child'] as const)
      for (const look of occupantLooks(type))
        expect(figure?.zod.safeParse(look).success, type).toBe(true);
    // A car's passengers with one fewer allowed are the same people, less the last.
    for (const seed of seeds.slice(0, 200)) {
      const three = carOccupants(seed, FIVE, 3);
      expect(carOccupants(seed, FIVE, 2).map((p) => p.look)).toEqual(
        three.slice(0, 2).map((p) => p.look),
      );
    }
  });
});

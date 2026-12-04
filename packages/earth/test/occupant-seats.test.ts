// Where people sit in traffic cars: the driver's authored seat, and the seats worked out from it.

import { describe, expect, it } from 'vitest';
import { ambientContentFromTypes } from '../src/client/ambient';
import { occupantSeats } from '../src/client/occupant-seats';
import { ENTITY_TYPES } from './entity-types';

const content = ambientContentFromTypes(ENTITY_TYPES, async () => undefined);
const seatsOf = (name: string) => content.occupants?.[`molen.entities.vehicle.${name}`];

describe('occupant seats', () => {
  it('keeps authored seats and adds a back row to a saloon', () => {
    const seats = seatsOf('sedan') ?? [];
    expect(seats.map((seat) => [seat.id, seat.role, seat.row ?? 0])).toEqual([
      ['driver', 'driver', 0],
      ['passenger', 'passenger', 0],
      ['rear-driver-side', 'passenger', 1],
      ['rear-passenger-side', 'passenger', 1],
    ]);
    expect(seats[0]?.position).toEqual([0.4186, 1.13, -0.1]);
    expect(seats[1]?.position).toEqual([-0.4186, 1.13, -0.1]);
    // Behind the front seats, a little lower, one each side.
    expect(seats[2]?.position[0]).toBeCloseTo(0.4186);
    expect(seats[3]?.position[0]).toBeCloseTo(-0.4186);
    for (const rear of seats.slice(2)) {
      expect(rear.position[1]).toBeCloseTo(1.05);
      expect(rear.position[2]).toBeCloseTo(-0.87);
    }
  });

  it('mirrors the driver for the front passenger, on either side of the road', () => {
    // Right-hand drive: the driver sits at -x, the passenger at +x.
    const yaris = seatsOf('toyota_yaris_2024') ?? [];
    expect(yaris[0]?.position[0]).toBeLessThan(0);
    expect(yaris[1]).toMatchObject({ id: 'front-passenger', role: 'passenger' });
    expect(yaris[1]?.position[0]).toBeCloseTo(-(yaris[0]?.position[0] ?? 0));
    expect(yaris.filter((seat) => (seat.row ?? 0) > 0)).toHaveLength(2);
  });

  it('seats nobody behind in a coupe, a roadster or a pickup', () => {
    for (const name of ['sports_coupe', 'mazda_mx_5_miata_2016', 'ford_f_150_2025']) {
      const seats = seatsOf(name) ?? [];
      expect(
        seats.map((seat) => seat.id),
        name,
      ).toEqual(['driver', 'front-passenger']);
    }
  });

  it('gives every enclosed car type a driver, and leaves saddles to their riders', () => {
    const cars = content.types.car ?? [];
    expect(cars.length).toBeGreaterThan(100);
    let seated = 0;
    for (const car of cars) {
      const seats = content.occupants?.[car.id];
      if (seats === undefined) {
        // Ridden in the open, or a type with no vehicle spec to sit anyone by.
        continue;
      }
      seated++;
      expect(content.riders?.[car.id], car.id).toBeUndefined();
      expect(seats[0]?.role, car.id).toBe('driver');
      expect(seats.length, car.id).toBeLessThanOrEqual(4);
      for (const seat of seats) {
        // Inside the body: no wider than the car, at a sitting eye height.
        expect(Math.abs(seat.position[0]), car.id).toBeLessThan(car.width / 2);
        expect(seat.position[1], car.id).toBeGreaterThan(0.7);
        expect(Math.abs(seat.position[2]), car.id).toBeLessThan(car.length / 2);
      }
    }
    expect(seated).toBeGreaterThan(100);
    for (const id of Object.keys(content.riders ?? {}))
      expect(content.occupants?.[id], id).toBeUndefined();
  });

  it('adds no seats to a bus, a central seat or a body with no cabin', () => {
    const bus = occupantSeats({ bodyStyle: 'bus', driverEye: [0.7, 1.9, 4.2] }, [
      { id: 'driver', role: 'driver', position: [0.7, 1.9, 4.2] },
      { id: 'passenger', role: 'passenger', position: [-0.7, 1.7, 1] },
    ]);
    expect(bus?.map((seat) => [seat.id, seat.row ?? 0])).toEqual([
      ['driver', 0],
      ['passenger', 1],
    ]);
    expect(occupantSeats({ bodyStyle: 'coupe', driverEye: [0, 0.9, 0] })).toHaveLength(1);
    expect(occupantSeats({ bodyStyle: 'motorcycle', driverEye: [0, 1.1, 0] })).toBeUndefined();
    expect(occupantSeats({ bodyStyle: 'locomotive', driverEye: [0.8, 2.6, 8] })).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { vehicleReversing } from '../src/vehicles';

describe('reversing lamps, as a renderer shows them', () => {
  it('follows the reverse gear of a car with a gearbox', () => {
    // Reverse selected: lit backing up, standing on the brake, and coasting back.
    expect(vehicleReversing({ throttle: -1 }, { speed: -2, gear: -1 })).toBe(true);
    expect(vehicleReversing({ throttle: 0 }, { speed: 0, gear: -1 })).toBe(true);
    // A forward gear: dark, even rolling back down a hill or braking with the reverse key.
    expect(vehicleReversing({ throttle: 0 }, { speed: -1, gear: 1 })).toBe(false);
    expect(vehicleReversing({ throttle: -1 }, { speed: 12, gear: 3 })).toBe(false);
  });

  it('follows the reverse key of a vehicle without a gearbox, once it is not rolling forward', () => {
    expect(vehicleReversing({ throttle: -1 }, { speed: 0 })).toBe(true);
    expect(vehicleReversing({ throttle: -0.4 }, { speed: -3 })).toBe(true);
    // The reverse key at speed is the brake.
    expect(vehicleReversing({ throttle: -1 }, { speed: 8 })).toBe(false);
    expect(vehicleReversing({ throttle: 0 }, { speed: -1 })).toBe(false);
  });

  it('is never lit on a cycle, or with nobody driving', () => {
    expect(vehicleReversing({ throttle: -1 }, { speed: -0.5 }, true)).toBe(false);
    expect(vehicleReversing(undefined, { speed: 0, gear: -1 })).toBe(false);
  });
});

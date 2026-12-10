import { describe, expect, it } from 'vitest';
import { vehicleBrakeApplied } from '../src/vehicles';

describe('brakes applied, as a renderer shows them', () => {
  it('counts the brake key, a pressed pedal, and the gas held against the way it rolls', () => {
    // The brake key, fully; a mapped pedal as hard as it is pressed.
    expect(vehicleBrakeApplied({ throttle: 0, brake: true }, 20)).toBe(1);
    expect(vehicleBrakeApplied({ throttle: 0, brake: true, brakePedal: 0.4 }, 20)).toBeCloseTo(0.4);
    // Reverse held while rolling forward brakes (S at speed); forward while rolling back too.
    expect(vehicleBrakeApplied({ throttle: -1, brake: false }, 20)).toBe(1);
    expect(vehicleBrakeApplied({ throttle: 1, brake: false }, -3)).toBe(1);
    // Driving on, coasting, or reversing from rest: no brakes.
    expect(vehicleBrakeApplied({ throttle: 1, brake: false }, 20)).toBe(0);
    expect(vehicleBrakeApplied({ throttle: 0, brake: false }, 20)).toBe(0);
    expect(vehicleBrakeApplied({ throttle: -1, brake: false }, 0)).toBe(0);
    // A cycle back-pedals to brake, until its rider's feet come down to walk it backward.
    expect(vehicleBrakeApplied({ throttle: -0.5, brake: false }, 0, true)).toBe(1);
    expect(vehicleBrakeApplied({ throttle: -0.5, brake: false }, 0, true, 0)).toBe(1);
    expect(vehicleBrakeApplied({ throttle: -1, brake: false }, -0.8, true, 1)).toBe(0);
  });
});

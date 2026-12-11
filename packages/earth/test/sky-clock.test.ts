import { describe, expect, it } from 'vitest';
import {
  advanceSkyClock,
  resolveSkyClock,
  SKY_CLOCK_MAX_MS,
  SKY_CLOCK_MAX_RATE,
  SKY_CLOCK_MIN_MS,
  skyObserverAt,
} from '../src/client/sky-clock';

const NOON = Date.UTC(2026, 5, 21, 20, 0, 0);

describe('earth sky clock', () => {
  it('fills in real time and keeps the host instant', () => {
    expect(resolveSkyClock({ utcMs: NOON })).toEqual({ utcMs: NOON, rate: 1 });
    expect(resolveSkyClock({ utcMs: NOON, rate: 4 })).toEqual({ utcMs: NOON, rate: 4 });
    expect(resolveSkyClock({ utcMs: NOON, rate: 0 })).toEqual({ utcMs: NOON, rate: 0 });
  });

  it('refuses instants outside the ephemeris and rates it cannot run', () => {
    expect(() => resolveSkyClock({ utcMs: SKY_CLOCK_MIN_MS - 1 })).toThrow(RangeError);
    expect(() => resolveSkyClock({ utcMs: SKY_CLOCK_MAX_MS + 1 })).toThrow(RangeError);
    expect(() => resolveSkyClock({ utcMs: Number.NaN })).toThrow(RangeError);
    expect(() => resolveSkyClock({ utcMs: NOON, rate: -1 })).toThrow(RangeError);
    expect(() => resolveSkyClock({ utcMs: NOON, rate: SKY_CLOCK_MAX_RATE + 1 })).toThrow(
      RangeError,
    );
    expect(() => resolveSkyClock({ utcMs: NOON, rate: Number.POSITIVE_INFINITY })).toThrow(
      RangeError,
    );
  });

  it('moves on by frame time at its rate, holds at zero, and stops at the end of the range', () => {
    const fast = resolveSkyClock({ utcMs: NOON, rate: 4 });
    expect(advanceSkyClock(fast, 0.5).utcMs).toBe(NOON + 2_000);
    expect(advanceSkyClock(fast, 0)).toBe(fast);
    expect(advanceSkyClock(fast, -1)).toBe(fast);
    const held = resolveSkyClock({ utcMs: NOON, rate: 0 });
    expect(advanceSkyClock(held, 10)).toBe(held);
    const late = resolveSkyClock({ utcMs: SKY_CLOCK_MAX_MS - 500, rate: 1 });
    expect(advanceSkyClock(late, 1).utcMs).toBe(SKY_CLOCK_MAX_MS);
  });

  it('observes from the camera in steps of about 100 m, within the sky limits', () => {
    const seattle = skyObserverAt(47.6207, -122.3493, 184);
    expect(seattle.observer).toEqual({ latitude: 47.621, longitude: -122.349, elevation: 180 });
    // A few metres on is the same observer: the sky is not recomputed.
    expect(skyObserverAt(47.62072, -122.34928, 183).key).toBe(seattle.key);
    expect(skyObserverAt(47.6217, -122.3493, 184).key).not.toBe(seattle.key);
    // Longitudes wrap; latitudes and heights are kept in range.
    expect(skyObserverAt(10, 190, 0).observer.longitude).toBe(-170);
    expect(skyObserverAt(95, 0, -900).observer).toEqual({
      latitude: 90,
      longitude: 0,
      elevation: -500,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { trafficBraking } from '../src/client/detail';

describe('traffic brake lamps', () => {
  it('lights as a car slows or waits, holds a moment, and goes out as it drives on', () => {
    const dt = 1 / 30;
    // Cruising steadily: dark.
    expect(trafficBraking(12, 12, dt, 0).lit).toBe(false);
    // Easing off a little (0.3 m/s²): still dark.
    expect(trafficBraking(12 - 0.01, 12, dt, 0).lit).toBe(false);
    // Braking (3 m/s²): lit.
    const braking = trafficBraking(12 - 0.1, 12, dt, 0);
    expect(braking.lit).toBe(true);
    // Back to steady speed: still lit for a moment, then out.
    let held = braking.held;
    let frames = 0;
    for (; frames < 60; frames++) {
      const next = trafficBraking(11.9, 11.9, dt, held);
      held = next.held;
      if (!next.lit) break;
    }
    expect(frames).toBeGreaterThan(10);
    expect(frames).toBeLessThan(30);
    // Waiting at a light: lit.
    expect(trafficBraking(0, 0, dt, 0).lit).toBe(true);
    // Its first frame (no speed before): only standing still lights it.
    expect(trafficBraking(10, Number.NaN, dt, 0).lit).toBe(false);
  });
});

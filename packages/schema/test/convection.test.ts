import { describe, expect, it } from 'vitest';
import {
  convectionAt,
  convectionField,
  convectionModulation,
  convectionThreshold,
  resolveWeather,
} from '../src/index';

describe('convective cloud cells', () => {
  it('makes coverage the share of the sky covered', () => {
    for (const cells of [12, 3]) {
      for (const coverage of [0.05, 0.1, 0.25, 0.3, 0.42, 0.6, 0.8]) {
        const threshold = convectionThreshold(cells, coverage);
        // A grid offset from the one the threshold was taken on.
        const n = 150;
        let covered = 0;
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++)
            if (
              convectionField(cells, ((i + 0.31) / n) * cells, ((j + 0.77) / n) * cells).distance >
              threshold
            )
              covered++;
        expect(
          Math.abs(covered / (n * n) - coverage),
          `${cells} cells at ${coverage}`,
        ).toBeLessThan(0.02);
      }
    }
    expect(convectionThreshold(12, 0)).toBeGreaterThan(convectionThreshold(12, 0.01));
    expect(convectionThreshold(12, 1)).toBeLessThan(convectionThreshold(12, 0.99));
  });

  it('wraps every tile seamlessly and never overstates the distance to a cloud', () => {
    const cells = 12;
    for (let k = 0; k < 200; k++) {
      const x = (k * 0.6180339) % cells;
      const y = (k * 0.4142135) % cells;
      const a = convectionField(cells, x, y);
      const b = convectionField(cells, x + cells, y - 2 * cells);
      expect(b.distance).toBeCloseTo(a.distance, 9);
      expect(b.top).toBeCloseTo(a.top, 9);
      // One-Lipschitz: a step of h changes the distance by at most h.
      const c = convectionField(cells, x + 0.01, y);
      expect(Math.abs(c.distance - a.distance)).toBeLessThanOrEqual(0.01 + 1e-9);
      expect(a.top).toBeGreaterThanOrEqual(0);
      expect(a.top).toBeLessThanOrEqual(1);
    }
  });

  it('varies coverage slowly around its mean', () => {
    let sum = 0;
    let lo = 1;
    let hi = -1;
    for (let k = 0; k < 4000; k++) {
      const m = convectionModulation(k * 997.3, k * 613.1);
      sum += m;
      lo = Math.min(lo, m);
      hi = Math.max(hi, m);
    }
    expect(Math.abs(sum / 4000)).toBeLessThan(0.05);
    expect(lo).toBeGreaterThanOrEqual(-1);
    expect(hi).toBeLessThanOrEqual(1);
  });

  it('places cumulus columns for the flight model, the same way every time', () => {
    const weather = resolveWeather({
      clouds: { coverage: 0.3, type: 'cumulus', scale: 24000, baseAltitude: 1500, thickness: 900 },
      atmosphere: { windVelocity: [5, 0, 2] },
    });
    let inside = 0;
    for (let k = 0; k < 2000; k++) {
      const column = convectionAt(weather, k * 173.7, k * -91.3, 12);
      expect(column).toBeDefined();
      if (!column) continue;
      expect(column.base).toBe(1500);
      expect(column.top).toBeGreaterThan(1500 + 900 * 0.45 - 1e-6);
      expect(column.top).toBeLessThanOrEqual(2400 + 1e-6);
      if (column.inside > 0) inside++;
    }
    // About the coverage, give or take the slow variation.
    expect(inside / 2000).toBeGreaterThan(0.2);
    expect(inside / 2000).toBeLessThan(0.4);
    // Drifting with the wind: the same air 10 s later is 50 m farther east.
    const a = convectionAt(weather, 1000, 2000, 0);
    const b = convectionAt(weather, 1050, 2020, 10);
    expect(b?.inside).toBeCloseTo(a?.inside ?? Number.NaN, 6);
    expect(
      convectionAt(resolveWeather({ clouds: { coverage: 1, type: 'stratus' } }), 0, 0, 0),
    ).toBe(undefined);
  });
});

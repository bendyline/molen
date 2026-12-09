import { resolveWeather, weatherSchema } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { earthSkyClimate, earthTypicalWeather } from '../src/client/sky-climate';

const REGIONS = {
  seattle: [47.61, -122.33, 'temperate-oceanic'],
  amsterdam: [52.37, 4.9, 'temperate-oceanic'],
  rome: [41.9, 12.5, 'mediterranean'],
  lasVegas: [36.17, -115.14, 'desert'],
  yuma: [32.69, -114.63, 'desert'],
  oahu: [21.31, -157.86, 'trade-wind'],
  kyoto: [35.01, 135.77, 'humid-subtropical'],
  sydney: [-33.87, 151.21, 'humid-subtropical'],
  delhi: [28.61, 77.21, 'tropical-wet-dry'],
} as const;

describe('typical skies', () => {
  it('places the explorer regions in their climates', () => {
    for (const [name, [latitude, longitude, climate]] of Object.entries(REGIONS))
      expect(earthSkyClimate({ latitude, longitude }), name).toBe(climate);
    expect(earthSkyClimate({ latitude: 46.85, longitude: -121.76, elevationM: 2000 })).toBe(
      'highland',
    );
  });

  it('gives the same valid sky for the same place, time and seed', () => {
    const at = { latitude: 47.61, longitude: -122.33, utcMs: Date.UTC(2024, 6, 3, 21), seed: 4 };
    const a = earthTypicalWeather(at);
    expect(earthTypicalWeather(at)).toEqual(a);
    expect(weatherSchema.safeParse(a).success).toBe(true);
    expect(earthTypicalWeather({ ...at, seed: 5 })).not.toEqual(a);
  });

  it('changes smoothly: cover drifts slowly, and a genus changes only with no cover', () => {
    for (const [latitude, longitude] of Object.values(REGIONS)) {
      let last = resolveWeather(
        earthTypicalWeather({ latitude, longitude, utcMs: Date.UTC(2024, 0, 1) }),
      );
      for (let step = 1; step < 60 * 24 * 12; step++) {
        const utcMs = Date.UTC(2024, 0, 1) + step * 300_000;
        const next = resolveWeather(earthTypicalWeather({ latitude, longitude, utcMs }));
        const change = Math.abs(next.clouds.coverage - last.clouds.coverage);
        expect(change, `${latitude},${longitude} at ${new Date(utcMs).toISOString()}`).toBeLessThan(
          // At most about 1.5% a minute (measured up to 0.062 in five minutes: midday build-up).
          0.08,
        );
        if (next.clouds.type !== last.clouds.type)
          expect(Math.min(next.clouds.coverage, last.clouds.coverage)).toBeLessThan(0.05);
        last = next;
      }
    }
  });

  it('gives deserts mostly clear days and oceanic coasts mostly cloudy ones', () => {
    const cloudy = (latitude: number, longitude: number): number => {
      let sum = 0;
      for (let d = 0; d < 365; d += 3)
        sum += resolveWeather(
          earthTypicalWeather({ latitude, longitude, utcMs: Date.UTC(2024, 0, 1 + d, 22) }),
        ).clouds.coverage;
      return sum / Math.ceil(365 / 3);
    };
    expect(cloudy(36.17, -115.14)).toBeLessThan(cloudy(47.61, -122.33));
  });
});

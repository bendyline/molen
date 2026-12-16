import { resolveWeather, weatherSchema } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  EARTH_DAY_KINDS,
  earthSkyClimate,
  earthSkySeason,
  earthTypicalWeather,
} from '../src/client/sky-climate';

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

  it('puts altocumulus over some broken days, not all, and fades them in and out', () => {
    // A field of small puffs on every broken day read as too common (2026-12-16).
    const place = { latitude: 47.61, longitude: -122.33 };
    const start = Date.UTC(2024, 3, 1);
    let last = 0;
    for (let step = 0; step < 12 * 24 * 60; step++) {
      const utcMs = start + step * 300_000;
      const cover = earthTypicalWeather({ ...place, utcMs }).clouds?.middle?.coverage ?? 0;
      expect(Math.abs(cover - last), new Date(utcMs).toISOString()).toBeLessThan(0.08);
      last = cover;
    }
    // Local mean solar 13:00 on a host's broken days, through four months.
    const days = 120;
    let altocumulus = 0;
    for (let d = 0; d < days; d++) {
      const utcMs = start + d * 86_400_000 + (13 - place.longitude / 15) * 3_600_000;
      const sky = earthTypicalWeather({ ...place, utcMs, day: { kind: 'broken' } });
      if ((sky.clouds?.middle?.coverage ?? 0) > 0.01) altocumulus++;
    }
    expect(altocumulus).toBeGreaterThan(0.15 * days);
    expect(altocumulus).toBeLessThan(0.55 * days);
  });

  it('blows the prevailing mean wind at every hour, so asking again moves no cloud', () => {
    // A host re-sends the sky every few seconds; a wind that veered with them moved every cloud
    // by the change of wind times all the time the view had been open.
    for (const [latitude, longitude] of Object.values(REGIONS)) {
      const at = (utcMs: number) =>
        earthTypicalWeather({ latitude, longitude, utcMs, seed: 3 }).atmosphere?.windVelocity;
      const wind = at(Date.UTC(2024, 6, 3, 12));
      for (let step = 1; step < 200; step++)
        expect(at(Date.UTC(2024, 6, 3, 12) + step * 8_000), `${latitude},${longitude}`).toEqual(
          wind,
        );
      expect(Math.hypot(wind?.[0] ?? 0, wind?.[2] ?? 0)).toBeGreaterThan(4);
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

  it("shares out a season's kinds of day by region and time of year", () => {
    const seattleWinter = earthSkySeason({
      latitude: 47.61,
      longitude: -122.33,
      utcMs: Date.UTC(2024, 0, 15),
    });
    const seattleSummer = earthSkySeason({
      latitude: 47.61,
      longitude: -122.33,
      utcMs: Date.UTC(2024, 6, 15),
    });
    const vegas = earthSkySeason({
      latitude: 36.17,
      longitude: -115.14,
      utcMs: Date.UTC(2024, 0, 15),
    });
    expect(seattleWinter.climate).toBe('temperate-oceanic');
    for (const season of [seattleWinter, seattleSummer, vegas]) {
      const total = EARTH_DAY_KINDS.reduce((sum, kind) => sum + season.days[kind], 0);
      expect(total).toBeCloseTo(1, 9);
    }
    expect(seattleWinter.days.rain).toBeGreaterThan(seattleSummer.days.rain);
    expect(seattleWinter.days.rain).toBeGreaterThan(vegas.days.rain);
    expect(vegas.days.clear).toBeGreaterThan(seattleWinter.days.clear);
    // The southern hemisphere's winter is July.
    const sydneyJuly = earthSkySeason({
      latitude: -33.87,
      longitude: 151.21,
      utcMs: Date.UTC(2024, 6, 15),
    });
    const sydneyJanuary = earthSkySeason({
      latitude: -33.87,
      longitude: 151.21,
      utcMs: Date.UTC(2024, 0, 15),
    });
    expect(sydneyJanuary.days.storm).toBeGreaterThanOrEqual(sydneyJuly.days.storm);
  });

  it("draws a host's kind of day, changing over in the small hours", () => {
    // Local mean solar noon and 00:30 in Seattle on 2024-01-15.
    const noon = Date.UTC(2024, 0, 15, 20, 9);
    const small = noon - 11.5 * 3_600_000;
    const place = { latitude: 47.61, longitude: -122.33 };
    const rain = resolveWeather(
      earthTypicalWeather({ ...place, utcMs: noon, day: { kind: 'rain' } }),
    );
    expect(rain.clouds.type).toBe('nimbostratus');
    expect(rain.precipitation.intensity).toBeGreaterThan(0);
    const clear = resolveWeather(
      earthTypicalWeather({ ...place, utcMs: noon, day: { kind: 'clear' } }),
    );
    expect(clear.clouds.coverage).toBe(0);
    expect(clear.precipitation.intensity).toBe(0);
    // A rainy day after a clear one: no cloud yet at half past midnight, full cover at noon.
    const after = { kind: 'rain' as const, previous: 'clear' as const };
    const early = resolveWeather(earthTypicalWeather({ ...place, utcMs: small, day: after }));
    expect(early.clouds.coverage).toBeLessThan(0.2);
    expect(
      resolveWeather(earthTypicalWeather({ ...place, utcMs: noon, day: after })).clouds.coverage,
    ).toBe(1);
    // After another rainy day it rains through the night.
    const wet = resolveWeather(
      earthTypicalWeather({ ...place, utcMs: small, day: { kind: 'rain', previous: 'rain' } }),
    );
    expect(wet.clouds.coverage).toBe(1);
    expect(
      weatherSchema.safeParse(
        earthTypicalWeather({ ...place, utcMs: noon, day: { kind: 'storm', next: 'clear' } }),
      ).success,
    ).toBe(true);
  });
});

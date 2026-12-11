import { convectionAt, resolveWeather, type WeatherData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { windField } from '../src/wind';

const fair: WeatherData = {
  atmosphere: { windVelocity: [4, 0, 1] },
  clouds: { type: 'cumulus', coverage: 0.3, baseAltitude: 1500, thickness: 900, scale: 24000 },
  wind: { convection: 1 },
};

/** A point well inside a cloud's footprint, and one in clear air between clouds, at `time`. */
function placesAt(weather: WeatherData, time: number): { under: number[]; clear: number[] } {
  const resolved = resolveWeather(weather);
  let under: number[] | undefined;
  let clear: number[] | undefined;
  for (let k = 0; k < 4000 && (!under || !clear); k++) {
    const x = k * 97.3;
    const z = k * -41.9;
    const column = convectionAt(resolved, x, z, time);
    if (!column) continue;
    if (!under && column.inside > 250 && column.top > 2000) under = [x, z];
    // (Distances outside a footprint are only known to about 0.3 of a cell.)
    if (!clear && column.inside < -500) clear = [x, z];
  }
  if (!under || !clear) throw new Error('no cloud found');
  return { under, clear };
}

describe('air under and in convective cloud', () => {
  it('lifts under a cumulus, sinks gently beside it, and is rough inside', () => {
    const field = windField(fair);
    expect(field.structured).toBe(true);
    const { under, clear } = placesAt(fair, 30);
    const [ux, uz] = under as [number, number];
    const [cx, cz] = clear as [number, number];
    // Just under the base: a couple of meters per second up.
    const lift = field.at([ux, 1400, uz], 30, 0)[1];
    expect(lift).toBeGreaterThan(1.5);
    expect(lift).toBeLessThan(5);
    // Near the ground the lift has not gathered yet; far from cloud, nothing or a little sink.
    expect(field.at([ux, 20, uz], 30, 0)[1]).toBeLessThan(lift * 0.1);
    expect(field.at([cx, 1400, cx], 30, 0)[1]).toBeLessThanOrEqual(0.01);
    // Inside the cloud the air is rough: vertical speed varies along a line through it.
    const inside: number[] = [];
    const outside: number[] = [];
    for (let i = 0; i < 40; i++) {
      inside.push(field.at([ux + i * 7, 1800, uz], 30, 0)[1]);
      outside.push(field.at([cx + i * 7, 3000, cz], 30, 0)[1]);
    }
    const spread = (v: number[]): number => Math.max(...v) - Math.min(...v);
    expect(spread(inside)).toBeGreaterThan(spread(outside) + 0.5);
  });

  it('keeps every other weather exactly as it was', () => {
    const plain: WeatherData = {
      atmosphere: { windVelocity: [6, 0, 2] },
      clouds: { type: 'cumulus', coverage: 0.3 },
      wind: { shear: 0.2, turbulence: 0.3, gusts: 0.3 },
    };
    const off = windField({ ...plain, wind: { ...plain.wind, convection: 0 } });
    const absent = windField(plain);
    // Convection on a layer cloud does nothing either.
    const layered = windField({
      ...plain,
      clouds: { type: 'stratus', coverage: 1 },
      wind: { ...plain.wind, convection: 1 },
    });
    const flat = windField({ ...plain, clouds: { type: 'stratus', coverage: 1 } });
    for (let k = 0; k < 50; k++) {
      const p: [number, number, number] = [k * 131, 50 + k * 37, -k * 89];
      expect(off.at(p, k * 0.7, 0)).toEqual(absent.at(p, k * 0.7, 0));
      expect(layered.at(p, k * 0.7, 0)).toEqual(flat.at(p, k * 0.7, 0));
    }
  });

  it('gives the same air at any step rate: a function of place and time only', () => {
    const field = windField(fair);
    const { under } = placesAt(fair, 0);
    const [x, z] = under as [number, number];
    const a = field.at([x, 1200, z], 12.5, 0);
    for (let i = 0; i < 3; i++) field.at([x + i, 1200, z], i, 0);
    expect(field.at([x, 1200, z], 12.5, 0)).toEqual(a);
  });
});

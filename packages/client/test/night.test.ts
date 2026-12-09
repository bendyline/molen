import { describe, expect, it } from 'vitest';
import { SkyVisual } from '../src/sky/visual';
import {
  createNightUniforms,
  NIGHT_SCHEDULE_CLASSES,
  NIGHT_SCHEDULE_SLOTS,
  NIGHT_SCHEDULES,
  nightScheduleAt,
  nightScheduleIndex,
  writeNightUniforms,
} from '../src/three/night';

describe('night uniforms', () => {
  it('fills homes in the evening and empties them after midnight', () => {
    expect(nightScheduleAt('home', 20)).toBe(1);
    expect(nightScheduleAt('home', 0)).toBeLessThan(0.5);
    expect(nightScheduleAt('home', 3)).toBeLessThan(nightScheduleAt('home', 0));
    // Offices empty after work; lamps never go out; hotels and nightlife stay up.
    expect(nightScheduleAt('work', 22)).toBeLessThan(0.25);
    expect(nightScheduleAt('always', 3.5)).toBe(1);
    expect(nightScheduleAt('late', 1)).toBeGreaterThan(nightScheduleAt('home', 1));
    // Between whole hours it is interpolated, and the clock wraps.
    expect(nightScheduleAt('home', 19.5)).toBeCloseTo((0.92 + 1) / 2, 6);
    expect(nightScheduleAt('home', 24 + 20)).toBe(1);
    expect(nightScheduleAt('home', -4)).toBe(1);
    for (const kind of NIGHT_SCHEDULE_CLASSES) expect(NIGHT_SCHEDULES[kind]).toHaveLength(24);
  });

  it('writes the hour, the clock and each class share in shader order', () => {
    const uniforms = createNightUniforms();
    expect(uniforms.molenNightShare.value).toHaveLength(NIGHT_SCHEDULE_SLOTS);
    writeNightUniforms(uniforms, { factor: 2, hour: 26, seconds: 5000 });
    expect(uniforms.molenNight.value.toArray()).toEqual([1, 2, 5000 - 4096, 450]);
    const shares = uniforms.molenNightShare.value;
    expect(shares[nightScheduleIndex('home')]).toBe(nightScheduleAt('home', 2));
    expect(shares[nightScheduleIndex('always')]).toBe(1);
    // Unused slots are full, so an unknown class is never dark.
    expect(shares[NIGHT_SCHEDULE_SLOTS - 1]).toBe(1);
    // The pixel scale is kept until a renderer writes its own.
    writeNightUniforms(uniforms, { factor: 0, halfHeight: 300 });
    expect(uniforms.molenNight.value.w).toBe(300);
    expect(() => writeNightUniforms(uniforms, { factor: Number.NaN })).toThrow();
    // Order is the shader's: append, never reorder.
    expect(NIGHT_SCHEDULE_CLASSES).toEqual(['home', 'work', 'shop', 'late', 'always']);
  });

  it('reads the local solar hour from an Earth sky', () => {
    // 2026-12-08 20:00 UTC at 15° east: 21:00 local solar time.
    const sky = new SkyVisual({
      mode: 'earth',
      observer: { latitude: 52, longitude: 15 },
      time: { epochMs: Date.UTC(2026, 11, 8, 20) },
    });
    expect(sky.solarHour).toBeCloseTo(21, 6);
    sky.dispose();
    const custom = new SkyVisual({ mode: 'custom', sunBody: { direction: [0, 1, 0] } });
    expect(custom.solarHour).toBeUndefined();
    custom.dispose();
  });
});

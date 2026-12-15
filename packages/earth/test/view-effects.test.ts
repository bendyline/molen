import { WaterWakeField } from '@bendyline/molen-terrain/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { earthPerformanceTier } from '../src/client/performance';
import { EarthViewEffects } from '../src/client/view-effects';

const rendererWithLamps = () => {
  const limits: number[] = [];
  return {
    limits,
    renderer: { lampField: { setHighlights: (limit: number) => limits.push(limit) } },
  };
};

describe('EarthViewEffects', () => {
  afterEach(() => vi.restoreAllMocks());

  it('simulates wakes from High up, never on low memory', () => {
    for (const [lowMemory, level, wanted] of [
      [false, 2, false],
      [false, 3, true],
      [false, 5, true],
      [true, 5, false],
    ] as const) {
      const effects = new EarthViewEffects({ ...rendererWithLamps(), lowMemory, level });
      expect(effects.wakes instanceof WaterWakeField).toBe(wanted);
      effects.dispose();
    }
  });

  it("gives the lamp field its level's highlights, capped at one on low memory", () => {
    const full = rendererWithLamps();
    const effects = new EarthViewEffects({ ...full, lowMemory: false, level: 5 });
    effects.setLevel(2);
    expect(full.limits).toEqual([
      earthPerformanceTier(5).lampHighlights,
      earthPerformanceTier(2).lampHighlights,
    ]);

    const low = rendererWithLamps();
    const lean = new EarthViewEffects({ ...low, lowMemory: true, level: 5 });
    lean.setLevel(0);
    expect(earthPerformanceTier(5).lampHighlights).toBeGreaterThan(1);
    expect(low.limits).toEqual([1, Math.min(1, earthPerformanceTier(0).lampHighlights)]);
  });

  it('defers tunnel fittings on low memory unless the host says otherwise', () => {
    const { renderer } = rendererWithLamps();
    expect(new EarthViewEffects({ renderer, lowMemory: true, level: 0 }).deferTunnelFittings).toBe(
      true,
    );
    expect(new EarthViewEffects({ renderer, lowMemory: false, level: 0 }).deferTunnelFittings).toBe(
      false,
    );
    expect(
      new EarthViewEffects({ renderer, lowMemory: true, level: 0, deferTunnelFittings: false })
        .deferTunnelFittings,
    ).toBe(false);
  });

  it('feeds swimmers and the mounted boat to the wakes, then steps them around the camera', () => {
    const effects = new EarthViewEffects({ ...rendererWithLamps(), lowMemory: false, level: 4 });
    const wakes = effects.wakes as WaterWakeField;
    const disturb = vi.spyOn(wakes, 'disturb');
    const update = vi.spyOn(wakes, 'update');
    effects.disturbSwimmer(10, 20, 2, 1);
    expect(disturb).toHaveBeenLastCalledWith(10, 20, 2 * 0.24 + 0.14);
    const vehicles = { disturbWater: vi.fn() };
    effects.updateWater(3, [100, 5, 200], [1000, 0, 2000], vehicles);
    expect(vehicles.disturbWater).toHaveBeenCalledWith(wakes);
    expect(update).toHaveBeenCalledWith(3, 100, 200, [1000, 2000]);
    effects.dispose();
  });

  it('does nothing to water without wakes', () => {
    const effects = new EarthViewEffects({ ...rendererWithLamps(), lowMemory: true, level: 5 });
    const vehicles = { disturbWater: vi.fn() };
    effects.disturbSwimmer(0, 0, 3);
    effects.updateWater(1, [0, 0, 0], [0, 0, 0], vehicles);
    expect(vehicles.disturbWater).not.toHaveBeenCalled();
  });
});

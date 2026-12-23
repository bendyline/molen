import type {
  BloomSettings,
  ContactShadowSettings,
  GradeSettings,
  ScreenReflectionSettings,
} from '@bendyline/molen-client';
import { WaterWakeField } from '@bendyline/molen-terrain/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { earthPerformanceTier } from '../src/client/performance';
import { EarthViewEffects, earthBloom, earthDrawsOffscreen } from '../src/client/view-effects';

const rendererWithLamps = (backend: 'webgl' | 'webgpu' = 'webgl') => {
  const limits: number[] = [];
  const night = { molenNight: { value: { x: 0 } } };
  return {
    limits,
    night,
    renderer: {
      backend,
      lampField: { setHighlights: (limit: number) => limits.push(limit) },
      night,
      setAmbientOcclusion: vi.fn<(enabled: boolean) => void>(),
      setBloom: vi.fn<(settings: BloomSettings | undefined) => void>(),
      setContactShadows: vi.fn<(settings: ContactShadowSettings | undefined) => void>(),
      setColorGrade: vi.fn<(settings: GradeSettings | undefined) => void>(),
      setScreenReflections: vi.fn<(settings: ScreenReflectionSettings | undefined) => void>(),
      setShadowSoftness: vi.fn<(amount: number) => void>(),
    },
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

  it('draws screen effects at High and Ultra, never on low memory or WebGPU', () => {
    for (const [backend, lowMemory, level, wanted] of [
      ['webgl', false, 5, true],
      ['webgl', false, 4, true],
      ['webgl', false, 3, false],
      ['webgl', true, 5, false],
    ] as const) {
      const { renderer } = rendererWithLamps(backend);
      new EarthViewEffects({ renderer, lowMemory, level });
      expect(renderer.setAmbientOcclusion).toHaveBeenLastCalledWith(wanted);
      expect(renderer.setBloom).toHaveBeenLastCalledWith(wanted ? earthBloom(0) : undefined);
      expect(renderer.setContactShadows).toHaveBeenLastCalledWith(wanted ? {} : undefined);
      expect(renderer.setColorGrade).toHaveBeenLastCalledWith(wanted ? {} : undefined);
      const [[softness = 0] = []] = renderer.setShadowSoftness.mock.calls;
      expect(softness > 0).toBe(wanted);
      expect(earthDrawsOffscreen(level, lowMemory)).toBe(wanted);
    }
    // There a host turns occlusion on itself.
    const { renderer } = rendererWithLamps('webgpu');
    new EarthViewEffects({ renderer, lowMemory: false, level: 5 });
    expect(renderer.setAmbientOcclusion).not.toHaveBeenCalled();
    expect(renderer.setBloom).not.toHaveBeenCalled();
  });

  it('leaves out the effects a host does not want', () => {
    const one = rendererWithLamps().renderer;
    const occlusionOnly = { bloom: false, contactShadows: false, grade: false };
    new EarthViewEffects({
      renderer: one,
      lowMemory: false,
      level: 5,
      screenEffects: occlusionOnly,
    });
    expect(one.setAmbientOcclusion).toHaveBeenLastCalledWith(true);
    expect(one.setBloom).toHaveBeenLastCalledWith(undefined);
    expect(one.setContactShadows).toHaveBeenLastCalledWith(undefined);
    expect(one.setColorGrade).toHaveBeenLastCalledWith(undefined);
    expect(earthDrawsOffscreen(5, false, occlusionOnly)).toBe(true);

    const none = rendererWithLamps().renderer;
    new EarthViewEffects({ renderer: none, lowMemory: false, level: 5, screenEffects: false });
    expect(none.setAmbientOcclusion).toHaveBeenLastCalledWith(false);
    expect(none.setBloom).toHaveBeenLastCalledWith(undefined);
    expect(earthDrawsOffscreen(5, false, false)).toBe(false);
    expect(earthDrawsOffscreen(5, false, { ...occlusionOnly, occlusion: false })).toBe(false);
    // One of them is enough.
    expect(earthDrawsOffscreen(5, false, { occlusion: false, bloom: false })).toBe(true);
  });

  it('reflects the frame only where a host asks for it, at the levels with effects', () => {
    for (const [reflections, level, wanted] of [
      [undefined, 5, false],
      [true, 5, true],
      [true, 4, true],
      [true, 3, false],
    ] as const) {
      const { renderer } = rendererWithLamps();
      new EarthViewEffects({ renderer, lowMemory: false, level, screenEffects: { reflections } });
      expect(renderer.setScreenReflections).toHaveBeenLastCalledWith(wanted ? {} : undefined);
    }
  });

  it('lets the bloom follow the night, and only while there is any', () => {
    const { renderer, night } = rendererWithLamps();
    const effects = new EarthViewEffects({ renderer, lowMemory: false, level: 4 });
    renderer.setBloom.mockClear();
    effects.updateScreen();
    expect(renderer.setBloom).not.toHaveBeenCalled();
    night.molenNight.value.x = 1;
    effects.updateScreen();
    effects.updateScreen();
    expect(renderer.setBloom.mock.calls).toEqual([[earthBloom(1)]]);
    // Lit windows glow at night, and more than anything does by day.
    expect(earthBloom(1).threshold).toBeLessThan(earthBloom(0).threshold as number);
    expect(earthBloom(1).strength).toBeGreaterThan(earthBloom(0).strength as number);
    effects.setLevel(2);
    renderer.setBloom.mockClear();
    night.molenNight.value.x = 0;
    effects.updateScreen();
    expect(renderer.setBloom).not.toHaveBeenCalled();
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

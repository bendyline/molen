import { weatherProfile } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SkyVisual } from '../src/sky/visual';
import {
  CLEAR_CLOUD_LIGHT,
  cloudLight,
  cloudLightGains,
  weatherLightLayers,
} from '../src/weather/light';
import { WeatherVisual } from '../src/weather/visual';

const HIGH = Math.sin((60 * Math.PI) / 180);

describe('cloud light budget', () => {
  it('passes everything under a clear sky and keeps the rig as it is', () => {
    expect(cloudLight([], HIGH)).toEqual(CLEAR_CLOUD_LIGHT);
    expect(cloudLightGains(CLEAR_CLOUD_LIGHT, 4, 1.1)).toEqual({ direct: 1, diffuse: 1 });
  });

  it('takes the beam and greys the sky more for thicker cloud', () => {
    let last = cloudLight([{ coverage: 1, opticalDepth: 0.5 }], HIGH);
    for (const tau of [1, 3, 10, 30]) {
      const next = cloudLight([{ coverage: 1, opticalDepth: tau }], HIGH);
      expect(next.beam).toBeLessThan(last.beam);
      expect(next.total).toBeLessThan(last.total);
      expect(next.cover).toBeGreaterThan(last.cover);
      last = next;
    }
  });

  it('keeps level ground close to a clear day under any sky, with the light gone soft', () => {
    // A rig like the Earth look's at a 60 degree sun: sun 4.9 x sin 60, fill 1.4 x 0.78.
    const sun = 4.9 * HIGH;
    const fill = 1.4 * 0.78;
    const level = (layers: Parameters<typeof cloudLight>[0]): number => {
      const light = cloudLight(layers, HIGH);
      const gains = cloudLightGains(light, sun, fill);
      return (sun * gains.direct + fill * gains.diffuse) / (sun + fill);
    };
    // Overcast stratocumulus, optical depth about 14: the beam is gone, the ground keeps nine
    // tenths of its clear light (measured 0.93).
    const overcast = cloudLight([{ coverage: 1, opticalDepth: 14 }], HIGH);
    expect(overcast.beam).toBeLessThan(1e-4);
    expect(level([{ coverage: 1, opticalDepth: 14 }])).toBeGreaterThan(0.85);
    // Cirrostratus barely dims the sun and keeps shadows (measured beam 0.69, level 0.96).
    const veil = cloudLight([{ coverage: 1, opticalDepth: 1, ice: true }], HIGH);
    expect(veil.beam).toBeGreaterThan(0.6);
    expect(level([{ coverage: 1, opticalDepth: 1, ice: true }])).toBeGreaterThan(0.9);
    // Deep rain cloud is darker than a stratocumulus deck, but far from night (measured 0.82).
    expect(level([{ coverage: 1, opticalDepth: 34 }])).toBeGreaterThan(0.7);
    expect(level([{ coverage: 1, opticalDepth: 34 }])).toBeLessThan(
      level([{ coverage: 1, opticalDepth: 14 }]),
    );
  });

  it('leaves the shadowed layer to the ground shadows but counts it in the exposure', () => {
    const layers = [{ coverage: 0.4, opticalDepth: 12, shadowed: true }];
    const light = cloudLight(layers, HIGH);
    expect(light.unshadowedBeam).toBe(1);
    expect(light.beam).toBeLessThan(0.65);
    const gains = cloudLightGains(light, 4, 1.1);
    // Sunlit gaps a little brighter than a clear day, not more (measured 1.07).
    expect(gains.direct).toBeGreaterThan(1);
    expect(gains.direct).toBeLessThan(1.15);
  });

  it('turns visibility into murk that takes the beam in fog', () => {
    const fog = weatherLightLayers(new WeatherVisual(weatherProfile('fog')).data);
    expect(cloudLight(fog, HIGH).beam).toBeLessThan(0.01);
    const sunny = weatherLightLayers(new WeatherVisual(weatherProfile('sunny')).data);
    expect(sunny).toEqual([]);
  });

  it('brightens the fill under an overcast instead of dimming it', () => {
    const sky = new SkyVisual({ mode: 'custom', sunBody: { direction: [0, 1, 0] } });
    const sun = sky.sunLight.intensity;
    const fill = sky.ambientLight.intensity;
    const weather = new WeatherVisual(weatherProfile('overcast'));
    sky.setCloudLayers(weather.lightLayers(false));
    sky.update(0);
    expect(sky.sunLight.intensity).toBeLessThan(sun * 0.01);
    expect(sky.ambientLight.intensity).toBeGreaterThan(fill * 2);
    expect(sky.reflectionState.clouds).toBeGreaterThan(0.95);
    expect(sky.cloudLight.beam).toBeLessThan(0.01);
    // Back to clear, exactly.
    sky.setCloudLayers(undefined);
    sky.update(0);
    expect(sky.sunLight.intensity).toBe(sun);
    expect(sky.ambientLight.intensity).toBe(fill);
    sky.dispose();
    weather.dispose();
  });

  it('returns the same layer list until the weather changes', () => {
    const weather = new WeatherVisual(weatherProfile('partly-cloudy'));
    const a = weather.lightLayers(false);
    expect(weather.lightLayers(false)).toBe(a);
    expect(weather.lightLayers(true)).not.toBe(a);
    weather.setData(weatherProfile('overcast'));
    expect(weather.lightLayers(true)).not.toBe(a);
    weather.dispose();
  });

  it('knows how deep in cloud or fog a place is, for audio', () => {
    const deck = new WeatherVisual({
      clouds: { type: 'stratus', coverage: 1, baseAltitude: 800, thickness: 400 },
    });
    expect(deck.cloudAt([0, 1000, 0])).toBe(1);
    expect(deck.cloudAt([0, 500, 0])).toBe(0);
    expect(deck.cloudAt([0, 1500, 0])).toBe(0);
    deck.setData({ visibility: 400, fogTop: 150 });
    // 400 m visibility under the top: nearly as deep as in cloud (measured 0.98).
    expect(deck.cloudAt([0, 20, 0])).toBeGreaterThan(0.9);
    expect(deck.cloudAt([0, 300, 0])).toBe(0);
    deck.dispose();
  });

  it('hides a layer that the murk below it hides', () => {
    const weather = new WeatherVisual(weatherProfile('fog'), { noiseBudgetMs: Infinity });
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 80000);
    camera.position.set(0, 2, 0);
    weather.update(0, camera, [0, 0, 0]);
    expect(weather.stats.cloudLayers).toBe(0);
    weather.dispose();
  });
});

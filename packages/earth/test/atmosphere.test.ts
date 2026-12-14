import { MathUtils, Vector3 } from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { describe, expect, it } from 'vitest';
import {
  createEarthFog,
  createEarthSky,
  earthDomeHorizon,
  earthDomeSky,
  earthStreamDistance,
  earthSunDirection,
  earthWeatherHaze,
  updateEarthFog,
} from '../src/client/atmosphere';
import { earthEnvironment } from '../src/client/earth-view';
import { EARTH_LIGHTING, EARTH_SKY_DOME, EARTH_SKY_PALETTE } from '../src/client/look';
import { earthPerformanceTier } from '../src/client/performance';

describe('earth horizon visibility', () => {
  it('softens humid ridges and warms dry sun without extending either fog limit', () => {
    const humid = earthWeatherHaze({ atmosphere: { relativeHumidity: 0.92 } });
    const arid = earthWeatherHaze({ atmosphere: { relativeHumidity: 0.2, temperatureK: 310 } });
    expect(humid.density).toBeGreaterThan(earthWeatherHaze().density);
    expect(arid.warmth).toBeGreaterThan(humid.warmth);
    const fog = createEarthFog('webgpu');
    updateEarthFog(fog, 24_000, 150, false, 0.92);
    const { near, far } = fog;
    updateEarthFog(fog, 24_000, 150, false, 0.2);
    expect(fog.near).toBeGreaterThan(near);
    expect(fog.far).toBe(far);
  });
  it('keeps neighborhoods clear and reserves stronger haze for the distance across device tiers', () => {
    const fog = createEarthFog('webgl');
    const visibility: number[] = [];
    for (let level = 0; level <= 5; level++) {
      updateEarthFog(fog, earthPerformanceTier(level).terrain.viewDistance, 150);
      expect(MathUtils.smoothstep(2_000, fog.near, fog.far)).toBe(0);
      const distantHaze = MathUtils.smoothstep(5_000, fog.near, fog.far);
      expect(distantHaze).toBeGreaterThan(0);
      expect(distantHaze).toBeLessThan(0.3);
      expect(MathUtils.smoothstep(20_000, fog.near, fog.far)).toBe(1);
      // Only the minimum tier's 12 km coverage needs to shorten the atmosphere.
      if (level > 0) visibility.push(distantHaze);
    }
    expect(new Set(visibility).size).toBe(1);
  });

  it('preserves the foreground at the default aerial viewpoint on both backends', () => {
    for (const backend of ['webgl', 'webgpu'] as const) {
      const fog = createEarthFog(backend);
      updateEarthFog(fog, 60_000, 1_400);
      expect(MathUtils.smoothstep(2_000, fog.near, fog.far)).toBe(0);
      expect(MathUtils.smoothstep(5_000, fog.near, fog.far)).toBeLessThan(0.1);
      expect(MathUtils.smoothstep(15_000, fog.near, fog.far)).toBeGreaterThan(0.75);
    }
  });

  it('keeps the ground visible from high altitude and fades before short fixed-grid edges', () => {
    const fog = createEarthFog('webgpu');
    updateEarthFog(fog, 110_000, 17_000);
    expect(MathUtils.smoothstep(17_000, fog.near, fog.far)).toBeLessThan(0.15);
    updateEarthFog(fog, 500, 150);
    expect(fog.near).toBeGreaterThan(0);
    expect(fog.near).toBeLessThan(fog.far);
    expect(MathUtils.smoothstep(500, fog.near, fog.far)).toBe(1);
  });
});

describe('explorer atmosphere backends', () => {
  it('uses native node shaders on WebGPU and preserves the legacy clear-sky parameters', async () => {
    const legacy = await createEarthSky('webgl');
    const nodes = await createEarthSky('webgpu');
    try {
      expect(legacy).toBeInstanceOf(Sky);
      if (!('isSkyMesh' in nodes) || !('uniforms' in legacy.material)) {
        throw new Error('backend selected an incompatible atmosphere shader');
      }
      expect(nodes.material.isNodeMaterial).toBe(true);
      expect(nodes.cloudCoverage.value).toBe(0);
      for (const name of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG'] as const) {
        expect(nodes[name].value).toBe(legacy.material.uniforms[name]?.value);
      }
      const legacySun = legacy.material.uniforms.sunPosition?.value as Vector3;
      expect(nodes.sunPosition.value.distanceTo(legacySun)).toBe(0);
      for (const sky of [legacy, nodes]) {
        expect(sky.scale).toEqual(new Vector3(450_000, 450_000, 450_000));
        expect(sky.material.depthTest).toBe(true);
        expect(sky.material.depthWrite).toBe(false);
        expect(sky.renderOrder).toBe(-1_000);
      }
    } finally {
      for (const sky of [legacy, nodes]) {
        sky.geometry.dispose();
        sky.material.dispose();
      }
    }
  });
});

describe('sun placement', () => {
  it('reads azimuth as a compass bearing in the east/up/south Earth frame', () => {
    const east = earthSunDirection(0, 90);
    expect(east[0]).toBeCloseTo(1, 9);
    expect(east[2]).toBeCloseTo(0, 9);
    const south = earthSunDirection(0, 180);
    expect(south[2]).toBeCloseTo(1, 9);
    const north = earthSunDirection(0, 0);
    expect(north[2]).toBeCloseTo(-1, 9);
    expect(earthSunDirection(90, 45)[1]).toBeCloseTo(1, 9);
  });

  it("lights the scene from the sky's sun unless the host aims the light itself", () => {
    const placed = earthEnvironment({ sky: { sunElevation: 20, sunAzimuth: 250 } });
    expect(placed.sun?.direction).toEqual(earthSunDirection(20, 250));
    const aimed = earthEnvironment({
      sky: { sunElevation: 20, sunAzimuth: 250 },
      environment: { sun: { direction: [1, 2, 3] } },
    });
    expect(aimed.sun?.direction).toEqual([1, 2, 3]);
    // Unplaced skies keep the stock rig.
    expect(earthEnvironment(undefined).sun?.direction).toEqual([-6, 10, 4]);
  });

  it('with aerial perspective, closes only the last stretch of what streams', () => {
    const fog = createEarthFog('webgl');
    updateEarthFog(fog, 60_000, 150, true);
    // The haze shapes the middle distance; the linear fog only hides the streamed edge.
    expect(fog.far).toBe(20_000);
    expect(MathUtils.smoothstep(10_000, fog.near, fog.far)).toBe(0);
    expect(MathUtils.smoothstep(20_000, fog.near, fog.far)).toBe(1);
    updateEarthFog(fog, 60_000, 8_000, true);
    expect(fog.far).toBe(48_000);
    expect(fog.near).toBeCloseTo(48_000 * 0.7);
  });

  it('draws the dome sky from the same sun, with the shared rig under the style', () => {
    const dome = earthEnvironment({
      sky: { model: 'dome', sunElevation: 38, sunAzimuth: 225, palette: { sun: '#ffeccf' } },
    });
    expect(dome.sky?.mode).toBe('custom');
    if (dome.sky?.mode !== 'custom') throw new Error('expected a custom sky');
    expect(dome.sky.sunBody.direction).toEqual(earthSunDirection(38, 225));
    expect(dome.sky.palette?.sun).toBe('#ffeccf');
    expect(dome.sky.palette?.dayZenith).toBe(EARTH_SKY_PALETTE.dayZenith);
    expect(dome.sky.lighting?.sunIntensity).toBe(EARTH_LIGHTING.sunIntensity);
    expect(dome.sky.dome?.brightness).toBe(EARTH_SKY_DOME.brightness);
    // The fixed sun's direction stays readable for night and shadow decisions.
    expect(dome.sun?.direction).toEqual(earthSunDirection(38, 225));
    // A host's own sky wins; the physical model adds none.
    const own = {
      mode: 'custom' as const,
      sunBody: { direction: [0, 1, 0] as [number, number, number] },
    };
    expect(earthEnvironment({ sky: { model: 'dome' }, environment: { sky: own } }).sky).toBe(own);
    expect(earthEnvironment({ sky: { sunElevation: 30 } }).sky).toBeUndefined();
    expect(earthDomeSky({ domeBrightness: 0.6 }, [0, 1, 0]).dome?.brightness).toBe(0.6);
    const horizon = earthDomeHorizon({ palette: { dayHorizon: '#ffffff' }, domeBrightness: 0.5 });
    expect(horizon.r).toBeCloseTo(0.5);
  });

  it('streams terrain to where the haze completes in the frame corners, within the tier', () => {
    // Low altitude: the haze completes at 20 km, 29.5 km away toward a 16:10 frame's corner.
    expect(earthStreamDistance(60_000, 900, 1.6)).toBe(30_000);
    expect(earthStreamDistance(110_000, 900, 1.6)).toBe(30_000);
    // A wider frame reaches farther; a short tier distance is never exceeded.
    expect(earthStreamDistance(110_000, 900, 21 / 9)).toBeGreaterThan(30_000);
    expect(earthStreamDistance(24_000, 900, 1.6)).toBe(24_000);
    // Climbing pushes the haze out until the tier's own distance binds.
    expect(earthStreamDistance(60_000, 5_000, 1.6)).toBeGreaterThan(40_000);
    expect(earthStreamDistance(60_000, 12_000, 1.6)).toBe(60_000);
    expect(() => earthStreamDistance(0, 900, 1.6)).toThrow(RangeError);
  });
});

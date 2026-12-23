import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { circumsolarShare, SkyVisual } from '../src/sky/visual';
import {
  luminance,
  mirroredSky,
  reflectionStateFromLights,
  type SkyReflectionState,
  SkyReflections,
  sampleSkyReflection,
} from '../src/three/sky-reflections';

/** The light a surface facing `normal` gets from the map: radiance over its hemisphere. */
function irradiance(state: SkyReflectionState, normal: readonly number[]): number {
  const color = new THREE.Color();
  const steps = 96;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const y = -1 + (2 * (i + 0.5)) / steps;
    const r = Math.sqrt(1 - y * y);
    for (let j = 0; j < steps; j++) {
      const angle = (2 * Math.PI * (j + 0.5)) / steps;
      const x = r * Math.cos(angle);
      const z = r * Math.sin(angle);
      const cosine =
        x * (normal[0] as number) + y * (normal[1] as number) + z * (normal[2] as number);
      if (cosine > 0) sum += luminance(sampleSkyReflection(state, x, y, z, color)) * cosine;
    }
  }
  return (sum * 4 * Math.PI) / (steps * steps);
}

/** As `irradiance`, per channel. */
function irradianceRgb(state: SkyReflectionState, normal: readonly number[]): THREE.Color {
  const color = new THREE.Color();
  const sum = new THREE.Color(0, 0, 0);
  const steps = 96;
  for (let i = 0; i < steps; i++) {
    const y = -1 + (2 * (i + 0.5)) / steps;
    const r = Math.sqrt(1 - y * y);
    for (let j = 0; j < steps; j++) {
      const angle = (2 * Math.PI * (j + 0.5)) / steps;
      const x = r * Math.cos(angle);
      const z = r * Math.sin(angle);
      const cosine =
        x * (normal[0] as number) + y * (normal[1] as number) + z * (normal[2] as number);
      if (cosine > 0) sum.add(sampleSkyReflection(state, x, y, z, color).multiplyScalar(cosine));
    }
  }
  return sum.multiplyScalar((4 * Math.PI) / (steps * steps));
}

function setup() {
  const scene = new THREE.Scene();
  const output = new THREE.Texture();
  const filter = { update: vi.fn(() => output), dispose: vi.fn() };
  const reflections = new SkyReflections(scene, filter);
  const sky = new SkyVisual({ mode: 'custom', sunBody: { direction: [0, 1, 0] } });
  return { scene, output, filter, reflections, sky };
}

describe('shared sky reflections', () => {
  it('gives a level mirror the light the sky casts, gray under cloud', () => {
    const { reflections, sky } = setup();
    const horizon = new THREE.Color();
    const zenith = new THREE.Color();
    const state = sky.reflectionState;
    mirroredSky({ ...state, clouds: 0 }, horizon, zenith);
    expect(horizon.toArray()).toEqual([...state.horizon]);
    expect(zenith.toArray()).toEqual([...state.zenith]);
    expect(zenith.b).toBeGreaterThan(zenith.r * 1.5);
    mirroredSky({ ...state, clouds: 1 }, horizon, zenith);
    for (const color of [horizon, zenith]) {
      expect(color.r).toBeCloseTo(color.b, 6);
      expect(luminance(color)).toBeGreaterThan(0);
    }
    reflections.dispose();
    sky.dispose();
  });

  it("leaves a rig's night fill out of the sky a mirror shows", () => {
    const midnight = { mode: 'custom', sunBody: { direction: [0, -1, 0] } } as const;
    const dark = new SkyVisual({ ...midnight, lighting: { nightFill: 0 } });
    const filled = new SkyVisual({ ...midnight, lighting: { nightFill: 0.6 } });
    const seen = [dark, filled].map((sky) => {
      const zenith = new THREE.Color();
      mirroredSky(sky.reflectionState, new THREE.Color(), zenith);
      return luminance(zenith);
    }) as [number, number];
    expect(filled.reflectionState.zenith[2]).toBeGreaterThan(dark.reflectionState.zenith[2] * 3);
    expect(seen[1]).toBeCloseTo(seen[0], 6);
    dark.dispose();
    filled.dispose();
  });

  it('uploads linear half-float radiance with ground below and sky above', () => {
    const { reflections, sky, scene, output } = setup();
    reflections.update(sky.reflectionState);
    expect(scene.environment).toBe(output);
    expect(reflections.texture.type).toBe(THREE.HalfFloatType);
    expect(reflections.texture.colorSpace).toBe(THREE.LinearSRGBColorSpace);
    expect(reflections.texture.mapping).toBe(THREE.EquirectangularReflectionMapping);
    const { data, width, height } = reflections.texture.image;
    const ground = THREE.DataUtils.fromHalfFloat(data[2] as number);
    const skyBlue = THREE.DataUtils.fromHalfFloat(data[(height - 1) * width * 4 + 2] as number);
    expect(skyBlue).toBeGreaterThan(ground * 4);
    expect(Array.from(data).every(Number.isFinite)).toBe(true);
    reflections.dispose();
    sky.dispose();
  });

  it('casts less saturated skylight than the dome when asked, keeping its brightness', () => {
    const saturated = new SkyVisual({ mode: 'custom', sunBody: { direction: [0, 1, 0] } });
    const muted = new SkyVisual({
      mode: 'custom',
      sunBody: { direction: [0, 1, 0] },
      lighting: { skyLightSaturation: 0.2 },
    });
    saturated.update(0);
    muted.update(0);
    const spread = (rgb: readonly number[]): number => Math.max(...rgb) - Math.min(...rgb);
    const luminance = (rgb: readonly number[]): number =>
      (rgb[0] as number) * 0.2126 + (rgb[1] as number) * 0.7152 + (rgb[2] as number) * 0.0722;
    const a = saturated.reflectionState.zenith;
    const b = muted.reflectionState.zenith;
    expect(spread(b)).toBeLessThan(spread(a) * 0.3);
    expect(luminance(b)).toBeCloseTo(luminance(a), 6);
    saturated.dispose();
    muted.dispose();
  });

  it('reuses the same input and output for unchanged frames and refreshes on weather changes', () => {
    const { reflections, sky, filter, output, scene } = setup();
    const source = reflections.texture;
    expect(reflections.update(sky.reflectionState)).toBe(true);
    const version = source.version;
    for (let i = 0; i < 30; i++) expect(reflections.update(sky.reflectionState)).toBe(false);
    expect(source.version).toBe(version);
    expect(filter.update).toHaveBeenCalledTimes(1);
    reflections.invalidate();
    expect(reflections.update(sky.reflectionState)).toBe(true);
    expect(filter.update).toHaveBeenCalledTimes(2);
    sky.setCloudAttenuation(1);
    sky.update(0);
    expect(reflections.update(sky.reflectionState)).toBe(true);
    expect(reflections.texture).toBe(source);
    expect(filter.update).toHaveBeenLastCalledWith(source);
    expect(scene.environment).toBe(output);
    const color = sampleSkyReflection(sky.reflectionState, 0, 1, 0, new THREE.Color());
    expect(color.r).toBeCloseTo(color.g);
    expect(color.g).toBeCloseTo(color.b);
    reflections.dispose();
    sky.dispose();
  });

  it('puts a broad band on glossy horizons while preserving level diffuse fill', () => {
    const { sky, reflections } = setup();
    const state = { ...sky.reflectionState, clouds: 0.3, sunDirection: [0.8, 0.6, 0] as const };
    const sample = (x: number, y: number) =>
      luminance(sampleSkyReflection(state, x, y, 0, new THREE.Color()));
    expect(sample(1, 0)).toBeGreaterThan(sample(-1, 0));
    expect(sample(-1, 0)).toBeGreaterThan(sample(0, 1));
    const baseline = irradiance({ ...state, sunGlow: 0 }, [0, 1, 0]);
    const fill = irradiance(state, [0, 1, 0]);
    expect(Math.abs(fill / baseline - 1)).toBeLessThan(0.02);
    const overcast = { ...state, clouds: 1 };
    expect(sampleSkyReflection(overcast, 1, 0, 0, new THREE.Color()).r).toBeCloseTo(
      sampleSkyReflection(overcast, -1, 0, 0, new THREE.Color()).r,
      5,
    );
    reflections.dispose();
    sky.dispose();
  });

  it('ignores sub-threshold solar motion but updates substantial time-of-day changes', () => {
    const { reflections, sky, filter } = setup();
    const frame = sky.reflectionState;
    reflections.update(frame);
    expect(reflections.update({ ...frame, sunDirection: [0.000001, 1, 0] })).toBe(false);
    const night = new SkyVisual({ mode: 'custom', sunBody: { direction: [0, -1, 0] } });
    expect(reflections.update(night.reflectionState)).toBe(true);
    expect(filter.update).toHaveBeenCalledTimes(2);
    const dayColor = sampleSkyReflection(frame, 0, 1, 0, new THREE.Color());
    const nightColor = sampleSkyReflection(night.reflectionState, 0, 1, 0, new THREE.Color());
    expect(nightColor.b).toBeLessThan(dayColor.b / 10);
    reflections.dispose();
    sky.dispose();
    night.dispose();
  });

  it('lights a level surface as much as the hemisphere light it replaces, scaled by dayAmbient', () => {
    // The map replaces the hemisphere while reflections are on. Graded to the palette's dark
    // zenith, it used to give level ground 40% of the hemisphere's light: shade was nearly black.
    const palettes = [
      undefined,
      { dayZenith: '#2a6cc4', dayHorizon: '#b2cde4', ground: '#9a8f70' },
      { dayZenith: '#000000', dayHorizon: '#b2cde4' },
    ];
    for (const palette of palettes) {
      const fills = [1, 2].map((dayAmbient) => {
        const sky = new SkyVisual({
          mode: 'custom',
          sunBody: { direction: [0.3, 1, 0] },
          lighting: { dayAmbient },
          ...(palette ? { palette } : {}),
        });
        // The broad glow around the sun is the map's own, not the hemisphere's.
        const fill = irradiance({ ...sky.reflectionState, sunGlow: 0 }, [0, 1, 0]);
        const hemisphere = sky.ambientLight.intensity * luminance(sky.ambientLight.color);
        expect(fill / hemisphere).toBeGreaterThan(0.98);
        expect(fill / hemisphere).toBeLessThan(1.02);
        sky.dispose();
        return fill;
      });
      expect((fills[1] as number) / (fills[0] as number)).toBeCloseTo(2, 5);
    }
    // A fixed rig's map stands in for its hemisphere the same way.
    const ambient = new THREE.HemisphereLight('#b2cde4', '#9a8f70', 1.4);
    const state = reflectionStateFromLights(ambient, undefined, new THREE.Color('#2a6cc4'), 0);
    const fill = irradiance(state, [0, 1, 0]);
    expect(fill / (1.4 * luminance(ambient.color))).toBeCloseTo(1, 1);
  });

  it('keeps the sky deeper overhead than at the horizon, and no brighter than it needs', () => {
    const { sky, reflections } = setup();
    const { zenith, horizon } = sky.reflectionState;
    const bright = (c: readonly [number, number, number]) => luminance(new THREE.Color(...c));
    expect(bright(zenith)).toBeLessThan(bright(horizon) * 0.8);
    // The horizon rises at most by what lifting the darkest zenith half way costs.
    const radiance = (sky.ambientLight.intensity * luminance(sky.ambientLight.color)) / Math.PI;
    expect(bright(horizon)).toBeGreaterThan(radiance);
    expect(bright(horizon)).toBeLessThan(radiance * 1.7);
    reflections.dispose();
    sky.dispose();
  });

  it('lights walls from sunlit ground, most of all under a high sun', () => {
    const at = (elevation: number) => {
      const angle = (elevation * Math.PI) / 180;
      return new SkyVisual({
        mode: 'custom',
        sunBody: { direction: [Math.cos(angle), Math.sin(angle), 0] },
        lighting: { sunIntensity: 4.9, dayAmbient: 1.4 },
        palette: { dayZenith: '#2a6cc4', dayHorizon: '#b2cde4', ground: '#9a8f70' },
      });
    };
    const [low, high] = [at(20), at(88)] as const;
    const ground = (sky: SkyVisual) => luminance(new THREE.Color(...sky.reflectionState.ground));
    expect(ground(high)).toBeGreaterThan(ground(low) * 1.5);
    // A wall turned from a sun overhead gets no direct light: what lights it comes off the street.
    const wall = irradiance({ ...high.reflectionState, sunGlow: 0 }, [0, 0, 1]);
    const dark = { ...high.reflectionState, sunGlow: 0, ground: [0, 0, 0] as const };
    expect(irradiance(dark, [0, 0, 1])).toBeLessThan(wall * 0.75);
    low.dispose();
    high.dispose();
  });

  it('respects a host environment and disposes only its own resources once', () => {
    const { reflections, sky, scene, filter } = setup();
    reflections.update(sky.reflectionState);
    const sourceDispose = vi.fn();
    reflections.texture.addEventListener('dispose', sourceDispose);
    const host = new THREE.Texture();
    const hostDispose = vi.fn();
    host.addEventListener('dispose', hostDispose);
    scene.environment = host;
    expect(reflections.update({ ...sky.reflectionState, clouds: 1 })).toBe(false);
    reflections.dispose();
    reflections.dispose();
    expect(scene.environment).toBe(host);
    expect(hostDispose).not.toHaveBeenCalled();
    expect(sourceDispose).toHaveBeenCalledTimes(1);
    expect(filter.dispose).toHaveBeenCalledTimes(1);
    expect(reflections.update(sky.reflectionState)).toBe(false);
    sky.dispose();
    host.dispose();
  });

  it('clears its own scene binding when disposed and derives static rig direction from its target', () => {
    const { reflections, scene, sky } = setup();
    const ambient = new THREE.HemisphereLight('#abcdef', '#123456', 0.4);
    const sun = new THREE.DirectionalLight('#ffffff', 2);
    sun.position.set(10, 10, 4);
    sun.target.position.set(10, 0, 4);
    const state = reflectionStateFromLights(ambient, sun, new THREE.Color('#78aadd'), 0);
    expect(state.sunDirection).toEqual([0, 1, 0]);
    // The horizon keeps the ambient sky's hue, at the strength that makes up the hemisphere.
    expect(state.horizon[0] / state.horizon[2]).toBeCloseTo(ambient.color.r / ambient.color.b);
    expect(state.horizon[0]).toBeGreaterThan((ambient.color.r * 0.4) / Math.PI);
    expect(state.ground[2] / state.ground[0]).toBeCloseTo(
      ambient.groundColor.b / ambient.groundColor.r,
    );
    reflections.update(state);
    reflections.dispose();
    expect(scene.environment).toBeNull();
    sky.dispose();
  });
});

describe('circumsolar sky light', () => {
  const RAD = Math.PI / 180;
  /** A clear custom sky with the sun `altitude` degrees up, lit like the Earth view's rig. */
  const skyAt = (altitude: number, circumsolar?: number): SkyVisual => {
    const sky = new SkyVisual({
      mode: 'custom',
      sunBody: { direction: [Math.cos(altitude * RAD), Math.sin(altitude * RAD), 0] },
      lighting: {
        sunIntensity: 4.9,
        dayAmbient: 1.4,
        referenceElevation: 26,
        ...(circumsolar === undefined ? {} : { circumsolar }),
      },
    });
    sky.update(0);
    return sky;
  };
  /** Light on level ground from the sky alone (in a cast shadow), and in sun as well. */
  const level = (sky: SkyVisual, altitude: number) => {
    const shade = sky.ambientLight.intensity * luminance(sky.ambientLight.color);
    const sun = sky.sunLight.intensity * luminance(sky.sunLight.color) * Math.sin(altitude * RAD);
    return { shade, lit: shade + sun };
  };

  it('casts its share of the sky with the sun: shadowed ground darker, sunlit ground the same', () => {
    for (const altitude of [26, 50, 70]) {
      const even = skyAt(altitude);
      const cast = skyAt(altitude, 0.6);
      const a = level(even, altitude);
      const b = level(cast, altitude);
      expect(b.lit).toBeCloseTo(a.lit, 6);
      expect(b.shade).toBeCloseTo(a.shade * 0.4, 6);
      // In the same color as the map lights it: the moved light is skylight, not the sun's
      // warmer light (which turned grey paving tan from the air).
      const litColor = (sky: SkyVisual): THREE.Color =>
        sky.sunLight.color
          .clone()
          .multiplyScalar(sky.sunLight.intensity * Math.sin(altitude * RAD))
          .add(irradianceRgb(sky.reflectionState, [0, 1, 0]));
      const [ra, rb] = [litColor(even), litColor(cast)];
      expect(rb.r).toBeCloseTo(ra.r, 2);
      expect(rb.g).toBeCloseTo(ra.g, 2);
      expect(rb.b).toBeCloseTo(ra.b, 2);
      expect(rb.b / rb.r).toBeCloseTo(ra.b / ra.r, 2);
      // The reflection map, which replaces the hemisphere while it is on, agrees on both.
      expect(irradiance(cast.reflectionState, [0, 1, 0])).toBeCloseTo(
        irradiance(even.reflectionState, [0, 1, 0]) * 0.4,
        2,
      );
      even.dispose();
      cast.dispose();
    }
  });

  it('keeps the light from sunlit ground below, in the hemisphere and in the map', () => {
    const even = skyAt(50);
    const cast = skyAt(50, 0.6);
    const ground = (sky: SkyVisual): number =>
      sky.ambientLight.intensity * luminance(sky.ambientLight.groundColor);
    expect(ground(cast)).toBeCloseTo(ground(even), 6);
    expect(cast.reflectionState.ground).toEqual(even.reflectionState.ground);
    // A face turned down sees ground and a band of sky under the horizon blending into it: it
    // keeps most of its light (0.85 with this share), where level ground in shade keeps 0.4.
    expect(irradiance(cast.reflectionState, [0, -1, 0])).toBeGreaterThan(
      irradiance(even.reflectionState, [0, -1, 0]) * 0.8,
    );
    even.dispose();
    cast.dispose();
  });

  it('casts none from a low sun or through cloud that takes the beam', () => {
    expect(circumsolarShare(0.6, 5, 1, 1)).toBe(0);
    expect(circumsolarShare(0.6, 14, 1, 1)).toBeCloseTo(0.3, 6);
    expect(circumsolarShare(0.6, 40, 1, 1)).toBeCloseTo(0.6, 6);
    expect(circumsolarShare(0.6, 40, 1, 0.25)).toBeCloseTo(0.15, 6);
    expect(circumsolarShare(undefined, 40, 1, 1)).toBe(0);
    expect(circumsolarShare(2, 40, 1, 1)).toBe(0.9);
    // At 5° the rig is unchanged, twilight and night fill included.
    const even = skyAt(5);
    const cast = skyAt(5, 0.6);
    expect(cast.sunLight.intensity).toBe(even.sunLight.intensity);
    expect(cast.ambientLight.intensity).toBe(even.ambientLight.intensity);
    even.dispose();
    cast.dispose();
    // Overcast: the beam is nearly gone, and so is the share.
    const overcast = (circumsolar?: number): SkyVisual => {
      const sky = skyAt(50, circumsolar);
      sky.setCloudAttenuation(1);
      sky.update(0);
      return sky;
    };
    const grey = overcast();
    const greyCast = overcast(0.6);
    expect(level(greyCast, 50).shade).toBeGreaterThan(level(grey, 50).shade * 0.94);
    grey.dispose();
    greyCast.dispose();
  });
});

import type { SkyData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SkyVisual } from '../src/sky/visual';
import {
  luminance,
  type SkyReflectionState,
  sampleSkyReflection,
  skyReflectionKey,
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

/** A direction `degrees` above the horizon, toward the south. */
function elevation(degrees: number): [number, number, number] {
  const a = (degrees * Math.PI) / 180;
  return [0, Math.sin(a), Math.cos(a)];
}

const NIGHT: Pick<SkyData, 'lighting' | 'dome'> = {
  lighting: { nightAmbient: 0.05, nightFill: 0.2, nightFillColor: '#5a78b4', moonFill: 0.6 },
  dome: { brightness: 0.52, nightBrightness: 1.8 },
};

/** A sky with the sun `sun` degrees up in the south, and a Moon `moon` degrees up in the north. */
function sky(sun: number, extra: Pick<SkyData, 'lighting' | 'dome'> = {}, moon?: number) {
  const north = (degrees: number): [number, number, number] => {
    const [x, y, z] = elevation(degrees);
    return [x, y, -z];
  };
  return new SkyVisual({
    mode: 'custom',
    sunBody: { direction: elevation(sun) },
    ...(moon === undefined ? {} : { moonBody: { direction: north(moon) } }),
    ...extra,
  });
}

/** Everything the sky lights with and draws, as plain numbers. */
function snapshot(visual: SkyVisual) {
  const dome = (visual.scene.getObjectByName('molen:sky-dome') as THREE.Mesh).geometry;
  return {
    ambient: [
      visual.ambientLight.intensity,
      ...visual.ambientLight.color.toArray(),
      ...visual.ambientLight.groundColor.toArray(),
    ],
    moon: visual.moonLight.intensity,
    reflections: visual.reflectionState,
    horizon: visual.horizonColor().toArray(),
    dome: Array.from(dome.getAttribute('color').array as Float32Array),
    frame: visual.frame,
  };
}

describe('night fill', () => {
  it('leaves a day frame exactly as it was', () => {
    for (const sun of [9, 30, 70]) {
      const plain = sky(sun, { dome: { brightness: 0.52 }, lighting: { nightAmbient: 0.05 } });
      const night = sky(sun, NIGHT, -40);
      const withoutMoon = sky(
        sun,
        { dome: { brightness: 0.52 }, lighting: { nightAmbient: 0.05 } },
        -40,
      );
      expect(snapshot(night)).toEqual(snapshot(withoutMoon));
      expect(snapshot(night).reflections).toEqual(snapshot(plain).reflections);
      plain.dispose();
      night.dispose();
      withoutMoon.dispose();
    }
  });

  it('adds the same light to level ground through the hemisphere and the reflection map', () => {
    const before = sky(-40, { lighting: { nightAmbient: 0.05 }, dome: { brightness: 0.52 } });
    const after = sky(-40, NIGHT);
    const level = (visual: SkyVisual): number =>
      visual.ambientLight.intensity * luminance(visual.ambientLight.color);
    // The hemisphere: the rig's own night light plus exactly the fill.
    expect(level(after) - level(before)).toBeCloseTo(0.2, 6);
    // The map carries the same light to a level surface, within the integration's error.
    expect(irradiance(after.reflectionState, [0, 1, 0])).toBeCloseTo(level(after), 2);
    // And it is the fill's blue, not the dome's near-black navy.
    const color = after.ambientLight.color;
    expect(color.b).toBeGreaterThan(color.g);
    expect(color.g).toBeGreaterThan(color.r);
    // Walls get light from below too, but the night ground sends back less than the sky sends.
    const ground = after.ambientLight.groundColor;
    expect(luminance(ground)).toBeLessThan(luminance(color) * 0.5);
    expect(luminance(ground)).toBeGreaterThan(0);
    // Clouds take the fill as the sky above them.
    expect(after.frame.nightSky).toBeDefined();
    expect(before.frame.nightSky).toBeUndefined();
    before.dispose();
    after.dispose();
  });

  it('brightens under a high full Moon, and the clouds over it take the Moon away', () => {
    const moonless = sky(-40, NIGHT);
    // The Moon opposite the sun is full; high in the sky it lifts the fill by moonFill.
    const full = sky(-40, NIGHT, 40);
    const level = (visual: SkyVisual): number =>
      visual.ambientLight.intensity * luminance(visual.ambientLight.color);
    expect(full.frame.moonIllumination).toBeGreaterThan(0.99);
    expect(level(full) - level(moonless)).toBeCloseTo(0.2 * 0.6 * full.frame.moonIllumination, 3);
    // The night sky is drawn brighter under it too.
    expect(full.horizonColor().b).toBeGreaterThan(moonless.horizonColor().b * 1.5);
    const overcast = sky(-40, NIGHT, 40);
    overcast.setCloudAttenuation(1, 1);
    overcast.update(1);
    expect(level(overcast)).toBeLessThan(level(full));
    // The fill itself stays: an overcast night is still not black.
    expect(level(overcast)).toBeGreaterThan(0.2);
    for (const visual of [moonless, full, overcast]) visual.dispose();
  });

  it('draws the night palette at nightBrightness, and the day palette at brightness', () => {
    const night = sky(-40, NIGHT);
    const horizon = new THREE.Color('#121c32').multiplyScalar(1.8 / 0.52);
    expect(night.horizonColor().toArray()).toEqual(horizon.toArray());
    const plain = sky(-40, { dome: { brightness: 0.52 } });
    expect(plain.horizonColor().toArray()).toEqual(new THREE.Color('#121c32').toArray());
    night.dispose();
    plain.dispose();
  });

  it('lifts a city’s own night with its glow, and leaves day and the stars alone', () => {
    const glowing = { ...NIGHT, lighting: { ...NIGHT.lighting, glowFill: 0.05 } };
    // By day the glow changes nothing at all.
    const noon = sky(40, glowing);
    const before = snapshot(noon);
    noon.setSkyGlow(1);
    noon.update(1);
    expect(snapshot(noon)).toEqual(before);
    // At night it warms the horizon the haze takes, fills a little, and gives clouds their glow.
    const night = sky(-40, glowing);
    const dark = night.horizonColor().clone();
    const level = () => night.ambientLight.intensity * luminance(night.ambientLight.color);
    const unlit = level();
    const stars = night.scene.getObjectByName('molen:sky-stars') as THREE.Mesh;
    const starVersion = (stars.geometry.getAttribute('position') as THREE.BufferAttribute).version;
    night.setSkyGlow(1);
    night.update(0);
    const lit = night.horizonColor();
    expect(lit.r - dark.r).toBeGreaterThan(lit.b - dark.b);
    expect(level()).toBeCloseTo(unlit + 0.05, 4);
    expect(night.frame.nightGlow).toBeDefined();
    // Redrawn for the glow, never the star field.
    expect((stars.geometry.getAttribute('position') as THREE.BufferAttribute).version).toBe(
      starVersion,
    );
    // Steps of 1/32: a value that rounds alike changes nothing.
    night.setSkyGlow(1 - 0.01);
    expect(night.frame.nightGlow).toEqual(night.update(0).nightGlow);
    expect(() => night.setSkyGlow(Number.NaN)).toThrow();
    noon.dispose();
    night.dispose();
  });

  it('rebuilds the reflection map for a change of night light, not for the sun under the horizon', () => {
    const a = sky(-40, NIGHT);
    const brighter = sky(-40, {
      ...NIGHT,
      lighting: { ...NIGHT.lighting, nightFill: 0.22 },
    });
    expect(skyReflectionKey(a.reflectionState)).not.toBe(
      skyReflectionKey(brighter.reflectionState),
    );
    // Without a fill all night light once rounded to one key; it no longer does.
    const dim = sky(-40, { lighting: { nightAmbient: 0.05 } });
    const dimmer = sky(-40, { lighting: { nightAmbient: 0.04 } });
    expect(skyReflectionKey(dim.reflectionState)).not.toBe(
      skyReflectionKey(dimmer.reflectionState),
    );
    // The sun moving under the horizon (no glow, no twilight) changes nothing the map shows.
    const later = new SkyVisual({
      mode: 'custom',
      sunBody: { direction: [0.4, Math.sin((-40 * Math.PI) / 180), 0.7] },
      ...NIGHT,
    });
    expect(skyReflectionKey(later.reflectionState)).toBe(skyReflectionKey(a.reflectionState));
    // By day the sun's direction stays in the key.
    const noon = sky(60);
    const afternoon = new SkyVisual({ mode: 'custom', sunBody: { direction: [0.5, 0.8, 0.3] } });
    expect(skyReflectionKey(noon.reflectionState)).not.toBe(
      skyReflectionKey(afternoon.reflectionState),
    );
    for (const visual of [a, brighter, dim, dimmer, later, noon, afternoon]) visual.dispose();
  });
});

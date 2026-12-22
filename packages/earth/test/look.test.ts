import { SkyVisual } from '@bendyline/molen-client';
import { Color, SRGBColorSpace } from 'three';
import { describe, expect, it } from 'vitest';
import { createEarthFog, earthHazeHorizon } from '../src/client/atmosphere';
import { earthEnvironment } from '../src/client/earth-view';
import {
  EARTH_LIGHTING,
  EARTH_SKY_DOME,
  EARTH_SKY_PALETTE,
  earthHazeColor,
  earthShadowFocus,
} from '../src/client/look';
import { earthNightBudget, earthPerformanceTier } from '../src/client/performance';

describe('the shared Earth look', () => {
  it('hazes toward the sky dome horizon on each backend', () => {
    const horizon = new Color(EARTH_SKY_PALETTE.dayHorizon);
    // WebGPU fogs before tone mapping: the dome's own radiance.
    expect(earthHazeColor('webgpu', horizon).equals(horizon)).toBe(true);
    // WebGL fogs after tone mapping, so the fog is the tone-mapped value: below the input where
    // ACES compresses highlights, the same hue order, and never above one.
    const webgl = earthHazeColor('webgl', horizon);
    expect(webgl.b).toBeLessThan(horizon.b);
    expect(webgl.b).toBeGreaterThan(webgl.g);
    expect(webgl.g).toBeGreaterThan(webgl.r);
    expect(Math.max(webgl.r, webgl.g, webgl.b)).toBeLessThanOrEqual(1);
    // Mid-tones follow three's ACES filmic curve (exposure / 0.6, the RRT+ODT fit).
    const mid = earthHazeColor('webgl', new Color(0.3, 0.4, 0.5), new Color(), 1);
    expect(mid.r).toBeCloseTo(0.390115, 5);
    expect(mid.g).toBeCloseTo(0.476941, 5);
    expect(mid.b).toBeCloseTo(0.549567, 5);
    // The default distance haze is the horizon, not a separate grey.
    expect(createEarthFog('webgpu').color.equals(horizon)).toBe(true);
    expect(createEarthFog('webgl').color.equals(webgl)).toBe(true);
  });

  it('gives mountEarthView the same light rig as the clock-driven sky', () => {
    const env = earthEnvironment(undefined);
    expect(env.toneMapping).toBe('aces');
    expect(env.sun?.intensity).toBe(EARTH_LIGHTING.sunIntensity);
    expect(env.ambient?.intensity).toBe(EARTH_LIGHTING.dayAmbient);
    expect(env.ambient?.sky).toBe(EARTH_SKY_PALETTE.dayHorizon);
    expect(env.background).toBe(EARTH_SKY_PALETTE.dayZenith);
  });

  it('keeps open shade at a quarter of sunlit ground, under the light its palettes were matched in', () => {
    const color = new Color(EARTH_SKY_PALETTE.dayHorizon);
    const fill =
      EARTH_LIGHTING.dayAmbient * (color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722);
    const sun =
      EARTH_LIGHTING.sunIntensity * Math.sin((EARTH_LIGHTING.referenceElevation * Math.PI) / 180);
    // Level ground in sun: what the orthophoto comparisons were made under. Change the balance,
    // not the total, or every ground and roof palette moves.
    expect(fill + sun).toBeCloseTo(2.97, 1);
    expect(fill / (fill + sun)).toBeGreaterThan(0.23);
    expect(fill / (fill + sun)).toBeLessThan(0.32);
    // A cast shadow also hides the bright sky around the sun: it keeps 1 - circumsolar of the
    // fill, about an eighth of sunlit ground at this elevation. Clear skies send half to two thirds
    // of their light from around the sun; aerial photographs show building shadows near black.
    const shadow = ((1 - EARTH_LIGHTING.circumsolar) * fill) / (fill + sun);
    expect(EARTH_LIGHTING.circumsolar).toBeGreaterThanOrEqual(0.4);
    expect(EARTH_LIGHTING.circumsolar).toBeLessThanOrEqual(0.7);
    expect(shadow).toBeGreaterThan(0.07);
    expect(shadow).toBeLessThan(0.15);
  });

  it('keeps a moonless night readable, dark blue and under the street lamps', () => {
    const night = (moon?: [number, number, number]): SkyVisual =>
      new SkyVisual({
        mode: 'custom',
        sunBody: { direction: [0, -0.6, 0.8] },
        ...(moon ? { moonBody: { direction: moon } } : {}),
        palette: EARTH_SKY_PALETTE,
        lighting: EARTH_LIGHTING,
        dome: EARTH_SKY_DOME,
      });
    /** Light on level ground from the sky (the hemisphere and the map agree; see the client). */
    const level = (sky: SkyVisual): Color =>
      sky.ambientLight.color.clone().multiplyScalar(sky.ambientLight.intensity);
    /** sRGB 0-255 of a surface of `albedo` under `light`, through ACES at the Earth exposure. */
    const shown = (light: Color, albedo: number): number[] => {
      const out = earthHazeColor('webgl', light.clone().multiplyScalar(albedo / Math.PI));
      const rgb = out.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
      return [rgb.r, rgb.g, rgb.b].map((v) => Math.round(v * 255));
    };
    const moonless = night();
    // Ground of albedo 0.3 is a dark blue shape (about 8,20,45), not black.
    const [r, g, b] = shown(level(moonless), 0.3) as [number, number, number];
    expect(r).toBeGreaterThanOrEqual(4);
    expect(r).toBeLessThanOrEqual(14);
    expect(g).toBeGreaterThanOrEqual(14);
    expect(g).toBeLessThanOrEqual(28);
    expect(b).toBeGreaterThanOrEqual(35);
    expect(b).toBeLessThanOrEqual(60);
    // Asphalt stays darkest but is not lost; before the fill every channel here was 0.
    expect(shown(level(moonless), 0.08)[2]).toBeGreaterThanOrEqual(6);
    // A full Moon 60 degrees up: the fill rises by moonFill and the Moon adds its own light,
    // together at least 1.6 times the moonless light and still below ground midway between two
    // street lamps (about 0.66).
    const full = night([0, Math.sin(Math.PI / 3), -Math.cos(Math.PI / 3)]);
    const lum = (c: Color): number => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
    const moonlit = lum(level(full)) + full.moonLight.intensity * Math.sin(Math.PI / 3);
    expect(moonlit).toBeGreaterThan(1.6 * lum(level(moonless)));
    expect(moonlit).toBeLessThan(0.66);
    // The night sky behind a skyline is brighter than the ground under it.
    const horizon = shown(
      earthHazeHorizon(moonless).multiplyScalar(Math.PI / 0.3),
      0.3,
    )[2] as number;
    expect(horizon).toBeGreaterThan(b);
    moonless.dispose();
    full.dispose();
  });

  it('turns sun shadows on from the Medium tier and aims them ahead of the camera', () => {
    expect([0, 1, 2, 3, 4, 5].map((level) => earthPerformanceTier(level).shadows)).toEqual([
      'off',
      'off',
      'medium',
      'high',
      'high',
      'high',
    ]);
    // Night lights step down to cheaper forms, and never go out: lamps reach as points of light
    // 3 km at the lowest tiers, 6 km from Medium, 12 km at High and Ultra.
    expect([0, 1, 2, 3, 4, 5].map((level) => earthPerformanceTier(level).nightLights)).toEqual([
      'glow',
      'glow',
      'spill',
      'spill',
      'full',
      'full',
    ]);
    expect(
      (['glow', 'spill', 'full'] as const).map((step) => earthNightBudget(step).glowReach),
    ).toEqual([3_000, 6_000, 12_000]);
    // Light that lands: street lamps in the lamp field, and lit signs' coloured spill from
    // Medium up (none at the lowest tiers, where signs still glow).
    expect(
      (['glow', 'spill', 'full'] as const).map((step) => {
        const { lamps, accents, accentReach } = earthNightBudget(step);
        return [lamps, accents, accentReach];
      }),
    ).toEqual([
      [1024, 0, 0],
      [1024, 128, 120],
      [1536, 384, 250],
    ]);
    // Cloud shadows come with the two highest tiers' cloud quality.
    expect([0, 1, 2, 3, 4, 5].map((level) => earthPerformanceTier(level).clouds)).toEqual([
      'low',
      'low',
      'medium',
      'medium',
      'high',
      'ultra',
    ]);
    const walk = earthShadowFocus('walk', [0, 2, 0], [0, 0, -1], 0);
    expect(walk.radius).toBe(160);
    expect(walk.center).toEqual([0, 0, -80]);
    // A flying camera's square widens with height above the ground, within limits.
    const airborne = earthShadowFocus('fly', [0, 600, 0], [1, -0.3, 0], 100);
    expect(airborne.radius).toBe(2_000);
    expect(airborne.center).toEqual([1_000, 100, 0]);
    expect(earthShadowFocus('fly', [0, 50, 0], [1, 0, 0], 0).radius).toBe(200);
    // Near the ground it is tighter (and sharper) than a walker's.
    expect(earthShadowFocus('fly', [0, 102, 0], [1, 0, 0], 100).radius).toBe(26);
    expect(earthShadowFocus('fly', [0, 10, 0], [1, 0, 0], 0).radius).toBe(40);
    // A large aircraft's chase camera sits more than 100 m behind it even on the runway.
    // Tightening small-aircraft coverage must not leave that subject outside the shadow map.
    const large = earthShadowFocus('fly', [0, 6, 0], [1, 0, 0], 0, 110);
    expect(large.radius).toBe(110);
    expect(Math.abs(110 - large.center[0]) + 50).toBeLessThan(large.radius);
    expect(earthShadowFocus('fly', [0, 9_000, 0], [1, 0, 0], 0).radius).toBe(5_000);
    // The far map is around the camera itself, so turning does not move it: at least 2 km out,
    // four times the focused map from higher up, and no wider than its texels can show a house.
    expect(walk.far).toEqual({ center: [0, 0, 0], radius: 2_000 });
    expect(earthShadowFocus('fly', [5, 50, 7], [1, 0, 0], 0).far).toEqual({
      center: [5, 0, 7],
      radius: 2_000,
    });
    expect(airborne.far).toEqual({ center: [0, 100, 0], radius: 6_000 });
    expect(earthShadowFocus('fly', [0, 300, 0], [1, 0, 0], 0).far.radius).toBe(4_800);
  });

  it('nests a finer shadow map in front of a camera close to the ground', () => {
    const focus = (
      mode: 'walk' | 'drive' | 'fly',
      height: number,
      subjectDistance = 0,
    ): ReturnType<typeof earthShadowFocus> =>
      earthShadowFocus(mode, [0, 100 + height, 0], [1, 0, 0], 100, subjectDistance, true);
    // Without a renderer that draws one, nothing changes.
    expect(earthShadowFocus('walk', [0, 2, 0], [1, 0, 0], 0).near).toBeUndefined();
    const walk = focus('walk', 2);
    expect(walk.radius).toBe(160);
    expect(walk.near?.radius).toBe(20);
    // Mostly ahead, with some behind for what stands beside the camera.
    expect(walk.near?.center[0]).toBeCloseTo(12);
    expect(walk.near?.center[1]).toBe(100);
    expect(focus('drive', 3).near?.radius).toBe(32);
    // A free camera by the ground: the near map is what its one map used to be, and the focused
    // one no longer ends 40 m out.
    const low = focus('fly', 2);
    expect(low.near?.radius).toBe(26);
    expect(low.radius).toBe(160);
    // The aircraft it follows is inside the near map.
    const chase = focus('fly', 6, 40);
    expect(chase.near?.radius).toBe(40);
    expect(Math.abs(40 - (chase.near?.center[0] ?? 0)) + 10).toBeLessThan(40);
    // From higher up, or behind a large aircraft, one map as before.
    for (const [height, distance] of [
      [40, 0],
      [600, 0],
      [6, 110],
    ] as const) {
      const single = focus('fly', height, distance);
      expect(single.near).toBeUndefined();
      expect(single.radius).toBe(
        earthShadowFocus('fly', [0, 100 + height, 0], [1, 0, 0], 100, distance).radius,
      );
    }
  });
});

import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { EARTH_WATER_SKY, updateEarthWaterSky } from '../src/client/water-sky';

const lum = (c: Color): number => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;

/** A sky whose light is `horizon` and `zenith`. */
const source = (horizon: Color, zenith: Color) => ({
  mirroredSky(h: Color, z: Color): boolean {
    h.copy(horizon);
    z.copy(zenith);
    return true;
  },
});

describe("the sky in the Earth view's water", () => {
  it('gives back the blue the rig keeps out of its light, at the gain', () => {
    // The palette's own blue, held to 0.3 of its chroma as the rig does.
    const palette = new Color(0.2, 0.4, 0.8);
    const grey = lum(palette);
    const cast = new Color(
      grey + (palette.r - grey) * 0.3,
      grey + (palette.g - grey) * 0.3,
      grey + (palette.b - grey) * 0.3,
    );
    const sky = { horizon: new Color(), zenith: new Color() };
    updateEarthWaterSky(source(cast, cast), sky, 0.3);
    for (const channel of ['r', 'g', 'b'] as const)
      expect(sky.zenith[channel]).toBeCloseTo(palette[channel] * EARTH_WATER_SKY.gain, 6);
  });

  it('stays gray under a gray sky and dark at night', () => {
    const overcast = new Color(0.3, 0.3, 0.3);
    const night = new Color(0.001, 0.001, 0.002);
    const sky = { horizon: new Color(), zenith: new Color() };
    updateEarthWaterSky(source(overcast, night), sky, 0.3);
    expect(sky.horizon.r).toBeCloseTo(sky.horizon.b, 6);
    expect(lum(sky.zenith)).toBeLessThan(0.01);
  });

  it('leaves the colors alone before there is a sky', () => {
    const sky = { horizon: new Color(0, 0, 0), zenith: new Color(0, 0, 0) };
    updateEarthWaterSky({ mirroredSky: () => false }, sky, 0.3);
    expect(lum(sky.horizon)).toBe(0);
  });
});

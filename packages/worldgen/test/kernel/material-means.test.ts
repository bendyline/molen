import { describe, expect, it } from 'vitest';
import { SHARED_MATERIAL_MEANS, tintHueOnce } from '../../src/kernel/material-means';

type Rgb = readonly [number, number, number];
const light = (c: Rgb): number => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const drawn = (tint: Rgb, mean: Rgb): Rgb => [
  tint[0] * mean[0],
  tint[1] * mean[1],
  tint[2] * mean[2],
];
/** Each channel over the color's own luminance. */
const hue = (c: Rgb): Rgb => [c[0] / light(c), c[1] / light(c), c[2] / light(c)];
const mean = (name: string): Rgb => SHARED_MATERIAL_MEANS[name] as Rgb;

describe('tintHueOnce', () => {
  it('draws a stone wall in the color its model gave it on a texture of the same color', () => {
    const tint: Rgb = [0.493, 0.455, 0.358];
    const once = drawn(tintHueOnce(tint, mean('stone_limestone')), mean('stone_limestone'));
    const twice = drawn(tint, mean('stone_limestone'));
    expect(light(once)).toBeCloseTo(light(twice), 6);
    for (const channel of [0, 1, 2]) {
      expect(Math.abs((hue(once)[channel] ?? 0) - (hue(tint)[channel] ?? 0))).toBeLessThan(0.02);
    }
    expect(hue(twice)[2]).toBeLessThan((hue(tint)[2] ?? 0) - 0.08);
  });

  it("keeps the texture's own color under a white tint and the plain product on a gray one", () => {
    const white = tintHueOnce([0.8, 0.8, 0.8], mean('stone_sandstone'));
    for (const value of white) expect(value).toBeCloseTo(0.8, 6);
    const tan: Rgb = [0.5, 0.42, 0.3];
    const gray = tintHueOnce(tan, mean('stone_granite'));
    for (const channel of [0, 1, 2]) expect(gray[channel]).toBeCloseTo(tan[channel] ?? 0, 6);
  });

  it('still lets a tint cancel the texture', () => {
    const cool: Rgb = [0.4, 0.45, 0.55];
    const tint = tintHueOnce(cool, mean('stone_sandstone'));
    for (const channel of [0, 1, 2]) expect(tint[channel]).toBeCloseTo(cool[channel] ?? 0, 6);
  });

  it('changes smoothly as a tint warms from gray', () => {
    let previous = tintHueOnce([0.5, 0.5, 0.5], mean('earth_adobe'));
    for (let step = 1; step <= 200; step++) {
      const t = step / 200;
      const next = tintHueOnce([0.5 + 0.1 * t, 0.5, 0.5 - 0.3 * t], mean('earth_adobe'));
      for (const channel of [0, 1, 2])
        expect(Math.abs((next[channel] ?? 0) - (previous[channel] ?? 0))).toBeLessThan(0.01);
      previous = next;
    }
  });

  it('leaves black alone', () => {
    expect(tintHueOnce([0, 0, 0], mean('brick'))).toEqual([0, 0, 0]);
  });
});

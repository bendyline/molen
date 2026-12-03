import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.98),
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
};

const colors = palette({
  buff: 'beb3a0',
  weathered: '9f9789',
  chalk: 'bdb7ac',
  dusty: 'a49a8c',
});
const [east, south] = plan.axes;
const { origin, spacing, heights } = plan.grade;

function point(u, v, height) {
  const x = (u - origin[0]) / spacing;
  const z = (v - origin[1]) / spacing;
  const i = Math.floor(x);
  const j = Math.floor(z);
  const grade = mix(
    mix(heights[j][i], heights[j][i + 1], x - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], x - i),
    z - j,
  );
  return [u * east[0] + v * south[0], height + grade, u * east[1] + v * south[1]];
}

function variation(seed, index) {
  const code = Math.imul(seed + 4651, 157963) + Math.imul(index + 1, 41381);
  return ((Math.imul(code ^ (code >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function stone(out, slot, bounds, low, high, detail, seed) {
  const [u, v, length, width] = bounds;
  const l = length / 2;
  const w = width / 2;
  const n = Math.min(l * 0.34, w * 0.34, detail > 1 ? 0.1 : 0.065);
  const chip = (i) => n * (0.19 + variation(seed, i) * 0.8);
  const polygon = detail
    ? [
        [-l + chip(0), -w],
        [-l, -w + chip(1)],
        [-l, w - chip(2)],
        [-l + chip(3), w],
        [l - chip(4), w],
        [l, w - chip(5)],
        [l, -w + chip(6)],
        [l - chip(7), -w],
      ]
    : [
        [-l, -w],
        [-l, w],
        [l, w],
        [l, -w],
      ];
  const ring = (dy, taper, relief) =>
    polygon.map(([a, b], i) =>
      point(u + a * taper, v + b * taper, dy - relief * variation(seed, i + 17)),
    );
  const relief = detail > 1 ? (slot === 'rubble' ? 0.045 : 0.025) : 0;
  const rings = [ring(low, 1, 0)];
  if (detail > 1) rings.push(ring(high - Math.min((high - low) * 0.23, 0.065), 1, relief));
  rings.push(ring(high, detail ? 0.94 : 1, relief));
  const [bright, shaded] =
    slot === 'dressed' ? [colors.chalk, colors.dusty] : [colors.buff, colors.weathered];
  const tint = bright.map((value, index) => mix(value, shaded[index], variation(seed, 13)));
  loft(out, slot, rings, tint);
}

function course(out, [slot, axis, start, end, crosswise, width, top], detail, seed) {
  const span = [2.7, 1.23, 0.85, 0.63][detail];
  const count = Math.ceil((end - start) / span);
  const step = (end - start) / count;
  const cutoff = (i) =>
    i === 0 || i === count
      ? start + step * i
      : start + step * (i + (variation(seed, i) - 0.5) * 0.3);
  for (let i = 0; i < count; i++) {
    const a = cutoff(i);
    const b = cutoff(i + 1);
    const at = (a + b) / 2;
    const code = seed * 307 + i;
    const length = b - a - 0.029;
    const thick = width * (0.84 + 0.16 * variation(code, 10));
    const shift = crosswise + (variation(code, 11) - 0.5) * 0.038;
    const bounds = axis === 'u' ? [at, shift, length, thick] : [shift, at, thick, length];
    const tall = top + (variation(code, 12) - 0.5) * 0.11;
    if (detail && top > 0.3) {
      const mid = tall * 0.44;
      stone(out, slot, bounds, -0.2, mid, detail, code);
      const [u, v, l, w] = bounds;
      stone(out, slot, [u, v, l * 0.86, w * 0.9], mid - 0.07, tall, detail, code + 100);
    } else {
      stone(out, slot, bounds, -0.2, tall, detail, code);
    }
  }
}

function build(out, detail) {
  for (const [index, segment] of plan.courses.entries()) course(out, segment, detail, index + 1);
  for (const [index, [slot, u, v, length, width, top]] of plan.blocks.entries())
    stone(out, slot, [u, v, length, width], -0.17, top, detail, 700 + index);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

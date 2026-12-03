import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../guesthouse-plan.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  footing: surface('trim', 'stone_limestone_raw', 0.97),
};

const colors = palette({
  pale: 'a79b89',
  light: 'bbb0a0',
  mid: 'bcaea4',
  worn: 'a2998a',
});
const [axis, across] = plan.axes;
const point = (x, y, z) => [x * axis[0] + z * across[0], y, x * axis[1] + z * across[1]];
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function interval(samples, coordinate) {
  const next = samples.findIndex((value) => value > coordinate);
  const i = Math.max(0, next < 0 ? samples.length - 2 : next - 1);
  return [i, (coordinate - samples[i]) / (samples[i + 1] - samples[i])];
}

function stock(x, z) {
  const [i, u] = interval(plan.stock.x, x);
  const [j, v] = interval(plan.stock.z, z);
  const a = plan.stock.heights[j];
  const b = plan.stock.heights[j + 1];
  return mix(mix(a[i], a[i + 1], u), mix(b[i], b[i + 1], u), v);
}

function variation(seed, index) {
  const n = Math.imul(seed + 8377, 147251) + Math.imul(index + 1, 36413);
  return ((Math.imul(n ^ (n >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function stone(out, slot, center, courseAxis, length, width, bottom, top, seed, detail) {
  const [x, z] = center;
  const [u, v] = courseAxis;
  const half = length / 2;
  const side = width / 2;
  const bevel = Math.min(half * 0.25, side * 0.31, detail > 2 ? 0.14 : 0.082);
  const notch = (i) => bevel * (0.3 + variation(seed, i) * 1.15);
  const corners =
    detail < 2
      ? [
          [-half, -side],
          [-half, side],
          [half, side],
          [half, -side],
        ]
      : [
          [-half + notch(0), -side],
          [-half, -side + notch(1)],
          [-half, side - notch(2)],
          [-half + notch(3), side],
          [half - notch(4), side],
          [half, side - notch(5)],
          [half, -side + notch(6)],
          [half - notch(7), -side],
        ];
  const slopeX = (stock(x + half * u, z + half * v) - stock(x - half * u, z - half * v)) / length;
  const slopeZ = (stock(x - side * v, z + side * u) - stock(x + side * v, z - side * u)) / width;
  const grade = stock(x, z);
  const slant = detail > 1 && slot === 'rubble' ? (variation(seed, 13) - 0.5) * 0.1 : 0;
  const ring = (offset, taper, crest) =>
    corners.map(([a, b]) => {
      const left = a * taper;
      const depth = b * taper;
      return point(
        x + left * u - depth * v,
        grade + offset + left * slopeX + depth * slopeZ + crest * slant * (left / half),
        z + left * v + depth * u,
      );
    });
  const rings = [ring(bottom, 0.96, 0), ring(top, detail > 1 ? 0.89 : 1, 1)];
  if (detail === 3) rings.splice(1, 0, ring(top - Math.min((top - bottom) * 0.28, 0.118), 1, 0.6));
  const tint =
    slot === 'footing'
      ? shade(colors.light, colors.pale, variation(seed, 17))
      : shade(colors.mid, colors.worn, variation(seed, 17) * 0.71);
  loft(out, slot, rings, tint);
}

function wall(out, row, i, detail) {
  if (row.minDetail > detail) return;
  const { a, b, width, height, profile } = row;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const axis = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const wide = profile === 'perimeter' || profile === 'crosswall';
  const bed = profile === 'court';
  const maxSpan = detail === 3 ? (wide ? 1.36 : bed ? 1.62 : 1.8) : [16, 6.45, 3.43][detail];
  const count = Math.ceil(length / maxSpan);
  const step = length / count;
  const split = (j) => step * (j === 0 || j === count ? j : j + (variation(i, j) - 0.5) * 0.37);
  const position = (p, c) => [a[0] + p * axis[0] - c * axis[1], a[1] + p * axis[1] + c * axis[0]];

  for (let j = 0; j < count; j++) {
    const seed = 113 * i + j + 407;
    const lo = split(j);
    const hi = split(j + 1);
    const gap = count === 1 ? 0 : detail < 2 ? 0.011 : 0.028 + variation(seed, 2) * 0.035;
    const change = (variation(seed, 9) - 0.5) * (wide ? 0.22 : 0.095);
    const size = width * (0.93 + (detail > 1 ? variation(seed, 11) * 0.1 : 0));
    const offset = detail > 1 ? (variation(seed, 16) - 0.5) * 0.075 : 0;
    const origin = position((lo + hi) / 2, offset);
    const slot = bed && (j + 2 * i) % 7 < 3 ? 'footing' : 'rubble';
    const top = height + change;
    const twoCourses = wide && detail >= 2 && height > 0.46;
    const course = twoCourses ? top * 0.37 : -0.19;
    stone(out, slot, origin, axis, hi - lo - gap, size, course - 0.025, top, seed, detail);
    if (twoCourses) {
      const lower = position((lo + hi) / 2 + 0.009 * Math.sin(seed), offset);
      stone(
        out,
        'footing',
        lower,
        axis,
        hi - lo - gap * 0.75,
        size * 1.04,
        -0.22,
        course,
        seed + 10097,
        detail === 3 ? 2 : 1,
      );
    }
  }
}

function build(out, detail) {
  for (const [i, row] of plan.walls.entries()) wall(out, row, i, detail);
  if (detail === 0) return;
  for (const [i, [x, z, length, width, top]] of plan.fragments.entries()) {
    if (detail === 1 && i % 2 !== 0) continue;
    const t = (variation(i, 1) - 0.5) * 0.78;
    stone(
      out,
      i % 3 === 1 ? 'footing' : 'rubble',
      [x, z],
      [Math.cos(t), Math.sin(t)],
      length,
      width,
      -0.17,
      top,
      i + 1107,
      detail,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  pale: surface('trim', 'stone_limestone_raw', 0.94),
  poros: surface('wall', 'stone_limestone_weathered', 0.97),
};

const colors = palette({
  pale: 'cfcbc0',
  paleShade: 'b0afa7',
  broken: 'd0cad1',
  brokenShade: 'a9a5ac',
});
const [east, south] = plan.axes;
const point = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function tileInterval(samples, coordinate) {
  const target = samples.findIndex((value) => value > coordinate);
  const a = Math.max(0, target < 0 ? samples.length - 2 : target - 1);
  return [a, (coordinate - samples[a]) / (samples[a + 1] - samples[a])];
}

function ground(x, z) {
  const [i, u] = tileInterval(plan.stock.x, x);
  const [j, v] = tileInterval(plan.stock.z, z);
  const a = plan.stock.heights[j];
  const b = plan.stock.heights[j + 1];
  return mix(mix(a[i], a[i + 1], u), mix(b[i], b[i + 1], u), v);
}

function pick(seed, index) {
  const integer = Math.imul(seed + 5741, 147251) + Math.imul(index + 1, 36413);
  return ((Math.imul(integer ^ (integer >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function blend(a, b, amount) {
  return a.map((channel, i) => mix(channel, b[i], amount));
}

function stone(out, slot, x, z, length, width, bottom, top, seed, detail, angle = 0) {
  const l = length / 2;
  const w = width / 2;
  const bevel = Math.min(l * 0.29, w * 0.29, detail > 1 ? 0.145 : 0.068);
  const notch = (i) => bevel * (0.32 + pick(seed, i) * 0.96);
  const corners =
    detail === 0
      ? [
          [-l, -w],
          [-l, w],
          [l, w],
          [l, -w],
        ]
      : [
          [-l + notch(0), -w],
          [-l, -w + notch(1)],
          [-l, w - notch(2)],
          [-l + notch(3), w],
          [l - notch(4), w],
          [l, w - notch(5)],
          [l, -w + notch(6)],
          [l - notch(7), -w],
        ];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dx = (u, v) => x + u * c - v * s;
  const dz = (u, v) => z + u * s + v * c;
  const slopeX = (ground(x + l, z) - ground(x - l, z)) / length;
  const slopeZ = (ground(x, z + w) - ground(x, z - w)) / width;
  const at = ground(x, z);
  const ring = (offset, taper) =>
    corners.map(([u, v]) => {
      const a = dx(u * taper, v * taper);
      const b = dz(u * taper, v * taper);
      return point(a, at + offset + slopeX * (a - x) + slopeZ * (b - z), b);
    });
  const rings = [ring(bottom, 1), ring(top, detail > 0 ? 0.96 : 1)];
  if (detail > 1) rings.splice(1, 0, ring(top - Math.min((top - bottom) * 0.3, 0.075), 1.015));
  const color =
    slot === 'pale'
      ? blend(colors.pale, colors.paleShade, pick(seed, 16))
      : blend(colors.broken, colors.brokenShade, pick(seed, 16));
  loft(out, slot, rings, color);
}

function course(out, slot, x0, x1, z0, z1, bottom, top, maxSpan, seed, detail) {
  const length = x1 - x0;
  const width = z1 - z0;
  const alongX = length >= width;
  const start = alongX ? x0 : z0;
  const end = alongX ? x1 : z1;
  const across = alongX ? width : length;
  const count = Math.ceil((end - start) / maxSpan);
  const step = (end - start) / count;
  const split = (i) =>
    i === 0 || i === count ? start + step * i : start + step * (i + (pick(seed, i) - 0.5) * 0.35);
  for (let i = 0; i < count; i++) {
    const code = 108 * seed + i;
    const a = split(i);
    const b = split(i + 1);
    const middle = (a + b) / 2;
    const scale = slot === 'pale' ? 0.62 : 1;
    const gap = count > 1 ? scale * (detail > 0 ? 0.028 + 0.026 * pick(code, 2) : 0.013) : 0;
    const lengthwise = b - a - gap;
    const rise = top + (pick(code, 14) - 0.5) * (slot === 'pale' ? 0.04 : 0.095);
    const crosswise = across * (detail > 0 ? 0.96 + pick(code, 8) * 0.04 : 1);
    const x = alongX ? middle : (x0 + x1) / 2;
    const z = alongX ? (z0 + z1) / 2 : middle;
    stone(
      out,
      slot,
      x,
      z,
      alongX ? lengthwise : crosswise,
      alongX ? crosswise : lengthwise,
      bottom,
      rise,
      code,
      detail,
    );
  }
}

function rim(out, detail) {
  const { west, east, north, south, width } = plan.rim;
  const outer = [
    [west, east, north, north + width],
    [west, east - 0.48, south - width, south],
    [west, west + width, north + width, south - width],
  ];
  for (const [i, [a, b, c, d]] of outer.entries()) {
    course(out, 'poros', a, b, c, d, -0.3, 0.18, [5.8, 3.2, 1.42, 0.93][detail], 10 + i, detail);
    const inset = 0.095;
    course(
      out,
      'pale',
      a + inset,
      b - inset,
      c + inset,
      d - inset,
      0.12,
      0.37,
      [5.8, 3.15, 1.72, 1.33][detail],
      17 + i,
      detail,
    );
  }
}

function entry(out, detail) {
  for (const [i, [a, b, z, width]] of plan.eastBeds.entries()) {
    course(
      out,
      'poros',
      a,
      b,
      z - width / 2,
      z + width / 2,
      -0.28,
      0.2 + 0.02 * (i % 3),
      [4.9, 2.0, 1.19, 0.88][detail],
      28 + i,
      detail,
    );
    if (detail > 0 && (i === 1 || i === 3 || i === 6)) {
      const start = a + 0.16 + pick(i + 80, 0) * 0.2;
      const end = b - 0.17 - pick(i + 80, 1) * 0.55;
      course(
        out,
        'pale',
        start,
        end,
        z - width * 0.31,
        z + width * 0.32,
        0.12,
        0.245 - i * 0.003,
        [4, 2.2, 1.27, 1.08][detail],
        38 + i,
        detail,
      );
    }
  }
  for (const [i, [a, b, c, d]] of plan.innerFootings.entries()) {
    course(out, 'poros', a, c, b, d, -0.26, 0.19, [5.5, 3.5, 1.4, 1.0][detail], 53 + i, detail);
  }
}

function markers(out, detail) {
  for (const [i, block] of [...plan.apronFragments, ...plan.interiorFragments].entries()) {
    if (detail === 0 && i % 2 === 0) continue;
    const [x, z, length, width, top, angle] = block;
    const slot = i === 6 || i === 15 || i === 19 ? 'pale' : 'poros';
    stone(out, slot, x, z, length, width, -0.24, top, 992 + i, detail, angle);
    if (detail > 1 && top > 0.24) {
      stone(
        out,
        'poros',
        x - 0.13,
        z + 0.12,
        length * 0.56,
        width * 0.44,
        -0.19,
        0.12,
        1007 + i,
        detail,
        angle - 0.24,
      );
    }
  }
}

function build(out, detail) {
  rim(out, detail);
  entry(out, detail);
  markers(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

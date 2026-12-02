import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  footing: surface('trim', 'stone_limestone_raw', 0.97),
};

const colors = palette({
  pale: 'bca68f',
  light: 'cdb9a7',
  mid: 'b8abae',
  worn: '92888c',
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
  const taper = slot === 'footing' ? 0.975 : 0.89;
  const rings = [ring(bottom, 0.96, 0), ring(top, detail > 1 ? taper : 1, 1)];
  if (detail === 3) rings.splice(1, 0, ring(top - Math.min((top - bottom) * 0.28, 0.118), 1, 0.6));
  const tint =
    slot === 'footing'
      ? shade(colors.light, colors.pale, variation(seed, 17))
      : shade(colors.mid, colors.worn, variation(seed, 17) * 0.71);
  loft(out, slot, rings, tint);
}

function run(out, slot, a, b, width, bottom, top, pieceLength, seed, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const count = Math.ceil(length / pieceLength);
  const step = length / count;
  const split = (j) => step * (j === 0 || j === count ? j : j + (variation(seed, j) - 0.5) * 0.25);
  for (let j = 0; j < count; j++) {
    const lo = split(j);
    const hi = split(j + 1);
    const midpoint = (lo + hi) / 2;
    const center = [a[0] + midpoint * along[0], a[1] + midpoint * along[1]];
    const edge = seed * 71 + j;
    const rise = slot === 'rubble' ? (variation(edge, 8) - 0.5) * 0.072 : 0;
    const gap = detail > 1 ? 0.022 + variation(edge, 15) * 0.015 : 0.011;
    stone(out, slot, center, along, hi - lo - gap, width, bottom, top + rise, edge, detail);
  }
}

function exterior(out, detail) {
  for (const [i, [a, b, width, top]] of plan.runs.entries()) {
    const isNorth = i === 0;
    const span = [6.2, 2.75, 1.42, 1.08][detail];
    run(out, 'rubble', a, b, width, -0.28, top, span, 11 + i, detail);
    if (detail > 0 && isNorth) {
      const west = [a[0] + 0.14, a[1] + 0.08];
      const east = [b[0] - 0.15, b[1] + 0.08];
      run(
        out,
        'footing',
        west,
        east,
        width * 0.62,
        top - 0.045,
        top + 0.08,
        span * 1.18,
        27,
        detail,
      );
    }
  }
}

function transverseWall(out, detail) {
  const { x, depth, north, south, entry, crest } = plan.primaryWall;
  const [before, beyond] = entry;
  const edge = (slot, a, b, width, low, high, span, seed, d = detail) =>
    run(out, slot, [x, a], [x, b], width, low, high, span, seed, d);
  for (const [i, [from, to]] of [
    [north, before],
    [beyond, south],
  ].entries()) {
    edge('rubble', from, to, depth + 0.21, -0.28, 0.17, [6, 2.45, 1.6, 1.35][detail], 42 + i);
    edge(
      'footing',
      from + 0.045,
      to - 0.048,
      depth,
      0.13,
      crest - 0.17,
      [6, 2.3, 1.37, 1.08][detail],
      53 + i,
      Math.min(detail, 2),
    );
    edge(
      'rubble',
      from + 0.028,
      to - 0.021,
      depth + 0.11,
      crest - 0.175,
      crest + 0.041,
      [6, 2.9, 1.42, 1.28][detail],
      70 + i,
      Math.min(detail, 2),
    );
  }
  edge(
    'rubble',
    before - 0.052,
    beyond + 0.055,
    depth * 1.05,
    -0.22,
    0.18,
    2.8,
    86,
    Math.min(detail, 2),
  );
  if (detail > 0) {
    for (const [i, z] of [before - 0.12, beyond + 0.12].entries()) {
      stone(
        out,
        'footing',
        [x - 0.065, z],
        [0, 1],
        0.37,
        depth * 0.89,
        0.14,
        0.6,
        192 + i,
        Math.min(detail, 2),
      );
    }
  }
  for (const [i, [z, len, w, height]] of [
    [-4.57, 0.96, 0.76, 1.38],
    [-3.65, 0.74, 0.72, 1.32],
    [2.07, 1.27, 0.81, 1.42],
    [3.28, 1.07, 0.76, 1.31],
    [4.27, 0.83, 0.7, 1.37],
    [5.05, 0.73, 0.71, 1.29],
    [5.72, 0.65, 0.72, 1.45],
  ].entries()) {
    if (detail === 0 && i % 2 === 1) continue;
    const yaw = (variation(196 + i, 12) - 0.5) * 0.1;
    stone(
      out,
      'rubble',
      [x + 0.072, z],
      [Math.sin(yaw), Math.cos(yaw)],
      len,
      w,
      crest - 0.023,
      height,
      222 + i,
      detail,
    );
  }
}

function fragments(out, detail) {
  for (const [i, [x, z, length, width, top]] of [
    ...plan.bleachedSills,
    ...plan.fragments,
  ].entries()) {
    if (detail === 0 && i > 4) continue;
    const turn = (variation(319 + i, 17) - 0.5) * 0.58;
    stone(
      out,
      i >= 2 && i < plan.bleachedSills.length ? 'footing' : 'rubble',
      [x, z],
      i < 2 ? [-Math.sin(turn), Math.cos(turn)] : [Math.cos(turn), Math.sin(turn)],
      length,
      width,
      -0.19,
      top,
      337 + i,
      detail,
    );
  }
}

function build(out, detail) {
  exterior(out, detail);
  transverseWall(out, detail);
  fragments(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

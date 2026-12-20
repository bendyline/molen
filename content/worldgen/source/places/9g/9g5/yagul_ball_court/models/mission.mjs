import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  bank: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  face: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  fill: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  coping: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.97 },
  marker: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const [chalk, warm, taupe, pale, weathered, dusty, marker] = [
  'bbb8a6',
  'aaa389',
  '9d957d',
  'c6c0a7',
  'acae9f',
  'b0a387',
  '5e584c',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const Q = ([x, z]) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const grades = site.grade;
function grade(x) {
  if (x <= grades[0][0]) return grades[0][1];
  for (let i = 1; i < grades.length; i++) {
    const [b, h] = grades[i];
    if (x > b) continue;
    const [a, y] = grades[i - 1];
    return y + ((h - y) * (x - a)) / (b - a);
  }
  return grades.at(-1)[1];
}
const roadbed = (x, z) => grade(x) * 0.78 + (0.021 * z) / 4.53;
const near = (x, z, s = 0) => P(x, roadbed(x, z) + s, z);
const skin = (x, y, z) => P(x, grade(x) * 0.73 + y, z);
const topColor = [chalk, dusty, weathered, warm, pale, dusty];
const stoneColor = [chalk, pale, weathered, warm, taupe, dusty];
const groundColor = ['aca389', 'aaa084', 'aba087', 'aea587'].map(rgb);
const hash = (i, j) => {
  const v = Math.imul(i + 173, 1597334677) ^ Math.imul(j + 947, 2246822507);
  return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
};
function lane(out, level) {
  const low = -22.2,
    high = 22.71,
    strip = 4.488,
    n = [6, 10, 18, 30][level],
    rows = level < 2 ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const x = low + ((high - low) * i) / n,
      xx = low + ((high - low) * (i + 1)) / n;
    const width = (v) =>
      Math.abs(v) <= 12.93 ? strip : strip + Math.min(1, (Math.abs(v) - 12.93) / 4.1) * 5.84;
    const a = width(x),
      b = width(xx);
    for (let j = 0; j < rows; j++) {
      const w0 = (2 * j) / rows - 1,
        w1 = (2 * (j + 1)) / rows - 1;
      quad4(
        out,
        'fill',
        near(x, a * w1, 0.04),
        near(xx, b * w1, 0.04),
        near(xx, b * w0, 0.04),
        near(x, a * w0, 0.04),
        groundColor[Math.floor(hash(i, j) * groundColor.length)],
      );
    }
  }
}
function facing(out, profiles, level, start, end, inward) {
  const count = [4, 7, 21, 33][level];
  const point = (x, [z, y]) => skin(x, y, z);
  const zones = ['face', 'bank', 'coping', 'coping', 'face'];
  for (let i = 0; i < count; i++) {
    const x = start + ((end - start) * i) / count,
      xx = start + ((end - start) * (i + 1)) / count;
    for (let j = 1; j < profiles.length; j++) {
      const before = profiles[j - 1],
        after = profiles[j];
      const [a, b, c, d] = [point(x, before), point(xx, before), point(xx, after), point(x, after)];
      const faces = inward ? [d, c, b, a] : [a, b, c, d];
      quad4(out, zones[j - 1], ...faces, j === 1 || j === 5 ? taupe : chalk);
    }
  }
  for (const [x, reverse] of [
    [start, inward],
    [end, !inward],
  ]) {
    const pivot = point(x, profiles[0]);
    for (let j = 2; j < profiles.length; j++) {
      const pts = [pivot, point(x, profiles[j - 1]), point(x, profiles[j])];
      tri(out, 'face', ...(reverse ? pts.toReversed() : pts), warm);
    }
  }
}
function banks(out, level) {
  const southBank = [
    [4.511, -0.74],
    [4.565, 0.49],
    [8.81, 2.55],
    [8.87, 3.07],
    [11.09, 3.07],
    [11.03, -0.68],
  ];
  const northBank = [
    [-4.511, -0.75],
    [-4.58, 0.49],
    [-8.17, 2.49],
    [-8.21, 3.0],
    [-10.12, 3.0],
    [-10.09, -0.77],
  ];
  facing(out, southBank, level, -13.14, 13.31, true);
  facing(out, northBank, level, -13.18, 13.21, false);

  if (level < 2) return;
  for (const [side, run] of [
    [-1, 3.59],
    [1, 4.245],
  ]) {
    const cols = level === 3 ? 43 : 32,
      rows = level === 3 ? 12 : 9;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const u = hash(i, j + side * 13),
          v = hash(i + 73, j * 9 + side);
        if (u < 0.1) continue;
        const x = -12.82 + (25.63 * (i + 0.24 + 0.51 * u)) / cols;
        const d = (run * (j + 0.21 + 0.62 * v)) / rows;
        const length = (25.63 * (0.28 + 0.24 * hash(i + 31, j))) / cols;
        const width = (run * (0.26 + 0.23 * hash(i + 7, j))) / rows;
        const stone = (angle, scale, raise) => {
          const dist = d + Math.sin(angle) * width * scale;
          return skin(
            x + Math.cos(angle) * length * scale,
            0.49 + (2.02 * dist) / run + raise,
            side * (4.568 + dist),
          );
        };
        const rotation = hash(i + 79, j + 63) * Math.PI;
        const n = level === 3 ? 6 : 5;
        const rim = Array.from({ length: n }, (_, k) =>
          stone(rotation + (k * Math.PI * 2) / n, 0.84 + 0.17 * hash(i + 11 * k, j), 0.029),
        );
        const top = stone(0, 0, 0.058 + u * 0.032);
        const tint = stoneColor[Math.floor(v * stoneColor.length)];
        for (let k = 0; k < rim.length; k++) {
          const next = (k + 1) % rim.length;
          const pts = side > 0 ? [top, rim[next], rim[k]] : [top, rim[k], rim[next]];
          tri(out, 'bank', ...pts, tint);
        }
      }
    }
  }
  for (const [start, end, z, y, sign] of [
    [-13.13, 13.29, 8.94, 3.07, 1],
    [-13.13, 13.21, -8.25, 3, -1],
  ]) {
    const courses = level === 2 ? 15 : 23;
    for (let i = 0; i < courses; i++) {
      const x = start + ((end - start) * (i + 0.05)) / courses,
        xx = start + ((end - start) * (i + 0.91)) / courses;
      const w = 0.92 + 0.16 * Math.sin(i * 0.71),
        zz = z + sign * w;
      const t = 0.015 * (i % 3) + 0.016;
      const a = skin(x, y + t, z),
        b = skin(xx, y + t, z),
        c = skin(xx, y + t, zz),
        d = skin(x, y + t, zz);
      quad4(
        out,
        'coping',
        ...(sign > 0 ? [d, c, b, a] : [a, b, c, d]),
        topColor[Math.floor(hash(i + 12, 58) * topColor.length)],
      );
    }
  }
}
function boundary(out, level) {
  // Only the U-shaped masonry footing is an authored solid here. Its neighboring terrace remains independent.
  const ring = site.retainingWallRing;
  const mid = outwardRing(ring.map(Q));
  extrude(withFootprintCaps(out), 'face', mid, -1.91, 0.59, warm, { bottom: true });

  const lines = [
    [ring[5], ring[6], ring[7], 0.11],
    [ring[8], ring[9], ring[10], 0.22],
  ];
  for (const [a, b, c, extra] of lines) {
    // The visible enclosing portions are low, battered and have broad tread tops.
    for (const [p, q] of [
      [a, b],
      [b, c],
    ]) {
      const z = (p[1] + q[1]) * 0.5;
      if (z < -24) continue;
      const [x, u] = p,
        [xx, uu] = q;
      const lev = (v, w) => Math.max(0.84, grade(v) + 0.34 + (w < -10 ? 0.35 : 0)) + extra;
      quad4(
        out,
        'face',
        P(x, -1.33, u),
        P(xx, -1.33, uu),
        P(xx, lev(xx, uu), uu),
        P(x, lev(x, u), u),
        weathered,
      );
      if (level >= 1) {
        const shift = x < 0 ? -0.31 : 0.31;
        quad4(
          out,
          'coping',
          P(x + shift, lev(x, u), u),
          P(xx + shift, lev(xx, uu), uu),
          P(xx, lev(xx, uu), uu),
          P(x, lev(x, u), u),
          pale,
        );
      }
    }
  }
}
function disks(out, level) {
  for (const [x, z, r] of [
    [0.13, -0.18, 0.265],
    [-10.62, 0.16, 0.194],
  ]) {
    const y = roadbed(x, z) + 0.055;
    lathe(
      out,
      'marker',
      Q([x, z]),
      [
        [y, r, r],
        [y + 0.061, r, r],
        [y + 0.101, r * 0.94, r * 0.93],
        [y + 0.114, r * 0.41, r * 0.4],
        [y + 0.119, 0.012, 0.012],
      ],
      [6, 8, 12, 18][level],
      marker,
      { capBottom: true },
    );
  }
}
export function buildLevel(out, level) {
  boundary(out, level);
  lane(out, level);
  banks(out, level);
  disks(out, level);
}
export const buildSkyline = layered(
  outward((o) => buildLevel(o, 0), { ground: ['bank'], grade: -2 }),
);
export const buildDistrict = layered(
  outward((o) => buildLevel(o, 1), { ground: ['bank'], grade: -2 }),
);
export const buildStreet = layered(
  outward((o) => buildLevel(o, 2), { ground: ['bank'], grade: -2 }),
);
export const buildCloseup = layered(
  outward((o) => buildLevel(o, 3), { ground: ['bank'], grade: -2 }),
);
export const buildMaster = buildCloseup;

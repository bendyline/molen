import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shale: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.984 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.967 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.945 },
  shadow: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { tower },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (c, d) => c.map((v) => Math.max(0, Math.min(1, v + d)));
const rock = rgb('625c51'),
  tan = rgb('796951'),
  stone = rgb('8c7c60'),
  red = rgb('81705b'),
  cold = rgb('5d6056');
const slate = rgb('55534e'),
  shade = rgb('342f28'),
  plaque = rgb('b6b4a3'),
  mark = rgb('677b77');
const o = tower.outline,
  ring = [o[0], o[1], o[2], o[3]],
  n = tower.profiles;
const face = ring.map((a, i) => wallFace(X(a), X(ring[(i + 1) % 4])));
const scale = (y) => {
  if (y <= n[0][0]) return 1;
  for (let i = 1; i < n.length; i++) {
    const [end, s1] = n[i],
      [start, s0] = n[i - 1];
    if (y <= end) return lerp(s0, s1, (y - start) / (end - start));
  }
  return n.at(-1)[1];
};
const at = (i, x, y, d = 0) => {
  const a = ring[i],
    b = ring[(i + 1) % 4],
    s = scale(y),
    m = face[i].normal;
  const p = P(lerp(a[0], b[0], x) * s, y, lerp(a[1], b[1], x) * s);
  return [p[0] + m[0] * d, y, p[2] + m[1] * d];
};
const p = (out, slot, i, x0, x1, y0, y1, d, c) =>
  quad4(out, slot, at(i, x0, y0, d), at(i, x1, y0, d), at(i, x1, y1, d), at(i, x0, y1, d), c);
function shelf(out, slot, i, x0, x1, y0, y1, d0, d1, c) {
  const D = (x, y, d) => at(i, x, y, d),
    b = [D(x0, y0, d1), D(x1, y0, d1), D(x1, y1, d1), D(x0, y1, d1)];
  const a = [D(x0, y0, d0), D(x1, y0, d0), D(x1, y1, d0), D(x0, y1, d0)];
  quad4(out, slot, ...b, c);
  quad4(out, slot, a[0], b[0], b[3], a[3], tint(c, -0.023));
  quad4(out, slot, b[1], a[1], a[2], b[2], tint(c, -0.034));
  quad4(out, slot, b[3], b[2], a[2], a[3], tint(c, 0.026));
  quad4(out, slot, a[0], a[1], b[1], b[0], tint(c, -0.031));
}
const apertures = [
  [
    [0.569, 13.372, 0.048, 0.659],
    [0.327, 9.474, 0.027, 0.217],
  ],
  [
    [0.432, 9.126, 0.032, 0.357],
    [0.684, 14.705, 0.036, 0.498],
  ],
  [
    [0.523, 5.569, 0.047, 0.548],
    [0.338, 9.019, 0.047, 0.619],
    [0.682, 12.392, 0.043, 0.528],
  ],
  [
    [0.618, 11.472, 0.034, 0.382],
    [0.376, 14.129, 0.043, 0.758],
  ],
].map((a) => a.sort((a, b) => a[1] - b[1]));
function mass(out, i, tier) {
  const c = tint(rock, (((i + 1) % 4) - 1) * 0.027);
  const vertical = [tower.base, 0, 0.7, 5.7, 11.8, 16.65, 17.472, tower.roofEave];
  const ranges = [...vertical];
  for (const [, y, , h] of apertures[i]) ranges.push(y, y + h);
  ranges.sort((a, b) => a - b);
  for (let k = 1; k < ranges.length; k++) {
    const y0 = ranges[k - 1],
      y1 = ranges[k];
    const a = apertures[i].find(([, y, , h]) => y0 >= y - 0.001 && y1 <= y + h + 0.001);
    const band = tint(c, y0 < 0.7 ? -0.022 : y0 < 5.7 ? 0.021 : y0 > 16.65 ? 0.037 : 0);
    if (!a) p(out, 'shale', i, 0, 1, y0, y1, 0, band);
    else {
      const [x, , w] = a,
        L = x - w * 0.5,
        R = x + w * 0.5,
        depth = 0.319;
      p(out, 'shale', i, 0, L, y0, y1, 0, band);
      p(out, 'shale', i, R, 1, y0, y1, 0, band);
      p(out, 'shadow', i, L, R, y0, y1, -depth, shade);
      quad4(
        out,
        'stone',
        at(i, L, y0, -depth),
        at(i, L, y1, -depth),
        at(i, L, y1, 0),
        at(i, L, y0, 0),
        tan,
      );
      quad4(
        out,
        'stone',
        at(i, R, y0, 0),
        at(i, R, y1, 0),
        at(i, R, y1, -depth),
        at(i, R, y0, -depth),
        tan,
      );
      if (tier > 0 && Math.abs(y0 - a[1]) < 0.001)
        quad4(
          out,
          'stone',
          at(i, L, y0, 0),
          at(i, R, y0, 0),
          at(i, R, y0, -depth),
          at(i, L, y0, -depth),
          tan,
        );
      if (tier > 0 && Math.abs(y1 - a[1] - a[3]) < 0.001)
        quad4(
          out,
          'stone',
          at(i, R, y1, 0),
          at(i, L, y1, 0),
          at(i, L, y1, -depth),
          at(i, R, y1, -depth),
          tan,
        );
    }
  }
}
function courses(out, i, tier) {
  if (tier === 0) return;
  const material = [rock, tan, stone, red, cold];
  const count = tier === 1 ? 23 : tier === 2 ? 56 : 76;
  for (let j = 0; j < count; j++) {
    const base = -0.23 + (17.935 * (j + 0.119)) / count;
    for (let k = 0; k < (tier === 1 ? 4 : 7); k++) {
      const left = 0.012 + (0.9 * ((k * 19 + j * 71 + i * 11) % 113)) / 113;
      const width = 0.018 + (0.096 * ((k * 11 + j * 29 + i) % 53)) / 53;
      const right = Math.min(0.996, left + width),
        h = 0.044 + (0.135 * ((k * 7 + j * 13) % 61)) / 61;
      const low = base + (k % 3) * 0.035,
        high = low + h;
      if (
        apertures[i].some(
          ([x, y, w, height]) =>
            left < x + w * 0.56 &&
            right > x - w * 0.56 &&
            high > y - 0.021 &&
            low < y + height + 0.033,
        )
      )
        continue;
      const d = 0.012 + ((j * 11 + k * 17) % 31) * 0.00122;
      const c = tint(
        material[(j * 37 + k * 7 + i) % material.length],
        (((k * 13 + j * 5) % 23) - 11) * 0.00347,
      );
      quad4(
        out,
        'shale',
        at(i, left, low, d),
        at(i, right, low + 0.018, d),
        at(i, right - width * 0.083, high, d),
        at(i, left + width * 0.11, high - 0.021, d),
        c,
      );
      if (tier > 1 && (j + k) % 8 === 2)
        quad4(
          out,
          'stone',
          at(i, left, low, 0),
          at(i, right, low + 0.018, 0),
          at(i, right, low + 0.018, d),
          at(i, left, low, d),
          tint(c, -0.044),
        );
    }
  }
}
function crown(out, tier) {
  const y = tower.roofEave,
    top = tower.roofRidge;
  const west = [-2.615, 2.547],
    east = [-2.562, 2.617],
    ridgeV = -0.044;
  const panels = [
    [
      P(west[0], y, -2.599),
      P(west[1], y + 0.024, -2.584),
      P(east[1], top - 0.182, ridgeV),
      P(east[0], top, ridgeV),
    ],
    [
      P(east[1], y + 0.069, 2.645),
      P(east[0], y + 0.024, 2.561),
      P(east[0], top, ridgeV),
      P(east[1], top - 0.182, ridgeV),
    ],
  ];
  for (const [i, q] of panels.entries()) {
    quad4(out, 'slate', ...q, tint(slate, -0.018 * i));
    const bottom = q.map(([x, y, z]) => [x, y - 0.119, z]);
    quad4(out, 'shale', ...bottom.slice().reverse(), tint(rock, -0.125));
    for (const [j, k] of [
      [0, 1],
      [1, 2],
      [3, 0],
    ])
      quad4(out, 'slate', bottom[j], bottom[k], q[k], q[j], tint(slate, 0.024));
  }
  for (const side of [-1, 1]) {
    const topPoint = side < 0 ? top - 0.097 : top - 0.266;
    const pts = [
      P(side * 2.288, y - 0.126, 2.426),
      P(side * 2.288, y - 0.126, -2.376),
      P(side * 2.288, topPoint, ridgeV),
    ];
    if (side > 0) pts.reverse();
    tri(out, 'shale', ...pts, tint(rock, -0.047));
  }
  for (let i = 0; i < 4; i++) {
    const low = 17.462,
      high = y - 0.081;
    shelf(out, 'shale', i, -0.028, 1.028, low, high, -0.041, 0.132, tint(rock, 0.022));
    const locations = i === 0 ? [0.164, 0.596] : i === 3 ? [0.26, 0.672] : [0.31, 0.76];
    for (const [j, x] of locations.entries()) {
      const w = j % 2 === 1 ? 0.093 : 0.069;
      shelf(
        out,
        'shale',
        i,
        x - w,
        x + w,
        16.847 - j * 0.114,
        17.079,
        -0.038,
        0.195,
        tint(rock, -0.045),
      );
      shelf(
        out,
        'shale',
        i,
        x - w - 0.012,
        x + w + 0.022,
        17.031,
        17.447,
        -0.023,
        0.331,
        tint(rock, 0.003),
      );
      shelf(
        out,
        'stone',
        i,
        x - w - 0.016,
        x + w + 0.03,
        17.393,
        17.532,
        -0.024,
        0.423,
        tint(tan, -0.038),
      );
    }
  }
  if (tier > 1) {
    const cover = (u, v) => {
      const d = Math.abs(v - ridgeV),
        y0 = top - ((u - east[0]) / (east[1] - east[0])) * 0.182;
      return lerp(y0, y + 0.032, d / 2.622) + 0.058;
    };
    for (let i = 0; i < 16; i++) {
      const u = -2.355 + 0.287 * i,
        v = -2.325 + (4.834 * ((i * 17) % 29)) / 29;
      const w = 0.241 + (0.235 * ((i * 7) % 29)) / 29,
        d = 0.193 + (0.188 * ((i * 9) % 29)) / 29;
      const points = [
        [u, v],
        [u + w, v + 0.044],
        [u + w * 0.885, v + d],
        [u + w * 0.081, v + d * 0.791],
      ];
      if (v < ridgeV && v + d > ridgeV) continue;
      const uv = points.map(([u, v]) => P(u, cover(u, v), v));
      quad4(out, 'slate', ...uv, tint(slate, ((i % 5) - 2) * 0.038));
      const low = uv.map(([x, y, z]) => [x, y - 0.108, z]);
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4;
        quad4(out, 'slate', low[k], low[j], uv[j], uv[k], tint(slate, -0.046));
      }
    }
  }
}
function medallion(out, tier) {
  if (tier === 0) return;
  const cy = tower.westPlaque,
    x = 0.529;
  const r = 0.305,
    k = tier > 1 ? 21 : 13,
    disc = (radius, depth) => {
      return Array.from({ length: k }, (_, j) => {
        const a = (2 * Math.PI * j) / k;
        return at(0, x + (Math.cos(a) * radius) / face[0].length, cy + Math.sin(a) * radius, depth);
      });
    };
  fan(out, 'stone', disc(r, 0.047), tint(rock, 0.123));
  fan(out, 'shadow', disc(r - 0.022, 0.051), plaque);
  if (tier > 1)
    for (const [u, y] of [
      [-0.113, 0.107],
      [0.109, 0.109],
      [-0.092, -0.098],
      [0.071, -0.104],
    ]) {
      const p = Array.from({ length: 7 }, (_, j) => {
        const a = (2 * Math.PI * j) / 7;
        return at(
          0,
          x + (u + Math.cos(a) * 0.039) / face[0].length,
          cy + y + Math.sin(a) * 0.039,
          0.056,
        );
      });
      fan(out, 'shadow', p, mark);
    }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (let i = 0; i < 4; i++) {
    mass(out, i, tier);
    courses(out, i, tier);
  }
  crown(out, tier);
  medallion(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

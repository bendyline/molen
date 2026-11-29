import { createRequire } from 'node:module';
import {
  fbox,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.96 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  lintel: { slot: 'trim', graph: 'brick_flemish', roughness: 0.95 },
  sand: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
};
const mortar = [0.493, 0.438, 0.363],
  dark = [0.388, 0.344, 0.293],
  weather = [0.546, 0.486, 0.405];
const stone = [0.48, 0.415, 0.339],
  shell = [0.556, 0.502, 0.429],
  brick = [0.435, 0.283, 0.203],
  earth = [0.668, 0.588, 0.435];
const variegate = (color, s) => color.map((c) => c * s);
const mix = (a, b, t) => a + (b - a) * t;
const rnd = (i) => ((i * 61 + (i % 11) * 43 + 37) % 137) / 136;
const p = ([x, z], y) => [x, y, z];

function surface(out, mat, F, xa, xb, ya, yb, d, color) {
  quad4(out, mat, F.P(xa, ya, d), F.P(xb, ya, d), F.P(xb, yb, d), F.P(xa, yb, d), color);
}

function grade([x, z]) {
  const r = Math.hypot(x, z) / 29;
  return -0.11 - 0.38 * r * r;
}

function base(out, detail) {
  const outline = site.outline;
  const ids = earcut(outline.flat());
  for (let k = 0; k < ids.length; k += 3) {
    const a = outline[ids[k]],
      b = outline[ids[k + 1]],
      c = outline[ids[k + 2]];
    const tint = variegate(earth, 0.98 + 0.03 * rnd(k + 100));
    tri(out, 'sand', p(a, grade(a)), p(c, grade(c)), p(b, grade(b)), tint);
  }
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    quad4(
      out,
      'sand',
      p(b, site.siteRelativeFoundationMin),
      p(a, site.siteRelativeFoundationMin),
      p(a, grade(a)),
      p(b, grade(b)),
      variegate(earth, 0.91 + 0.08 * rnd(i + 27)),
    );
    const offset = 0.16 + 0.08 * rnd(i + 21);
    const h = [
      0.35, 0.49, 0.95, 1.23, 0.61, 0.44, 0.52, 0.71, 0.94, 0.94, 0.69, 0.51, 0.39, 0.52, 0.75,
      0.83, 1.19, 0.81, 0.38, 0.89, 0.51, 0.34, 0.62, 1.03, 0.83, 0.74, 0.64, 0.73, 0.79, 1.17, 1.4,
      0.89, 0.82, 1.05, 0.87, 0.41,
    ][i];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [-(b[1] - a[1]) / n, (b[0] - a[0]) / n];
    // Steps fall inward so the entire retaining edge stays inside the native footprint.
    const inner = a.map((x, j) => x + offset * d[j]);
    const far = b.map((x, j) => x + offset * d[j]);
    const ya = grade(a),
      yb = grade(b);
    const ha = ya + h,
      hb = yb + (detail === 0 ? h : h + 0.18 * (rnd(i + 89) - 0.5));
    quad4(
      out,
      'wall',
      p(b, yb),
      p(a, ya),
      p(a, ha),
      p(b, hb),
      variegate(stone, 0.9 + 0.2 * rnd(i + 9)),
    );
    quad4(
      out,
      'wall',
      p(inner, ya),
      p(far, yb),
      p(far, hb),
      p(inner, ha),
      variegate(dark, 0.98 + 0.14 * rnd(i + 28)),
    );
    quad4(
      out,
      'trim',
      p(a, ha),
      p(inner, ha),
      p(far, hb),
      p(b, hb),
      variegate(weather, 0.9 + 0.15 * rnd(i + 29)),
    );
  }
}

function clippedWall(out, a, b, h0, h1, depth, i, detail) {
  const F = wallFace(a, b),
    L = F.length;
  const n = detail === 0 ? 1 : Math.ceil(L / (detail === 1 ? 2.1 : detail === 2 ? 1.13 : 0.67));
  const top = (j) => mix(h0, h1, j / n) + (detail ? (rnd(i * 7 + j) - 0.47) * 0.3 : 0);
  const A = (x, y, d) => F.P(x, y, d);
  for (let j = 0; j < n; j++) {
    const x0 = (L * j) / n,
      x1 = (L * (j + 1)) / n;
    const y0 = top(j),
      y1 = top(j + 1);
    const z0 = grade(a) * (1 - j / n) + (grade(b) * j) / n;
    const z1 = grade(a) * (1 - (j + 1) / n) + (grade(b) * (j + 1)) / n;
    const tint = variegate(stone, 0.9 + 0.2 * rnd(i * 11 + j));
    quad4(
      out,
      'wall',
      A(x0, z0 - 0.08, depth),
      A(x1, z1 - 0.08, depth),
      A(x1, y1, depth),
      A(x0, y0, depth),
      tint,
    );
    quad4(
      out,
      'wall',
      A(x1, z1 - 0.08, -depth),
      A(x0, z0 - 0.08, -depth),
      A(x0, y0, -depth),
      A(x1, y1, -depth),
      variegate(tint, 0.92),
    );
    quad4(
      out,
      'trim',
      A(x0, y0, -depth),
      A(x0, y0, depth),
      A(x1, y1, depth),
      A(x1, y1, -depth),
      variegate(weather, 0.93 + 0.13 * rnd(i * 9 + j)),
    );
  }
  quad4(
    out,
    'trim',
    A(0, grade(a) - 0.08, -depth),
    A(0, grade(a) - 0.08, depth),
    A(0, top(0), depth),
    A(0, top(0), -depth),
    dark,
  );
  quad4(
    out,
    'trim',
    A(L, grade(b) - 0.08, depth),
    A(L, grade(b) - 0.08, -depth),
    A(L, top(n), -depth),
    A(L, top(n), depth),
    dark,
  );
}

const openings = [
  [1.34, 3.12, 1.8, 3.54],
  [4.04, 5.96, 1.02, 3.61],
  [7.67, 9.59, 1.8, 3.61],
  [13.6, 15.38, 1.81, 3.6],
];
const front = wallFace([-6.78, -6.7], [10.64, -6.08]);
const rear = wallFace([10.64, -6.08], [-6.78, -6.7]);
const top = 4.87,
  half = 0.49;
function stuccoPatch(out, F, center, width, start, end, sign, seed) {
  const a = center - width * 0.5,
    b = center + width * 0.5;
  const points = [
    F.P(a, start + 0.16, sign * (half + 0.014)),
    F.P(center, start, sign * (half + 0.017)),
    F.P(b, start + 0.21, sign * (half + 0.013)),
    F.P(b - 0.08, end - 0.07, sign * (half + 0.015)),
    F.P(a + 0.1, end, sign * (half + 0.014)),
  ];
  for (let k = 1; k + 1 < points.length; k++)
    tri(
      out,
      'lime',
      points[0],
      points[k],
      points[k + 1],
      variegate(shell, 0.91 + 0.089 * rnd(seed + k)),
    );
}

function mainFacade(out, detail) {
  const f = front,
    L = f.length;
  for (const [F, reverse] of [
    [f, false],
    [rear, true],
  ]) {
    const slots = reverse
      ? openings.map(([a, b, l, h]) => [L - b, L - a, l, h]).reverse()
      : openings;
    let prev = 0,
      ord = 0;
    for (const [a, b, low, high] of slots) {
      surface(
        out,
        'wall',
        F,
        prev,
        a,
        -0.33,
        top,
        half,
        variegate(mortar, 0.93 + 0.13 * rnd(ord + 7)),
      );
      surface(out, 'wall', F, a, b, -0.33, low, half, mortar);
      surface(out, 'wall', F, a, b, high, top, half, variegate(mortar, 0.97));
      if (detail >= 1) {
        surface(
          out,
          'lintel',
          F,
          a - 0.117,
          a,
          low,
          high,
          half + 0.024,
          variegate(brick, 0.97 + 0.13 * rnd(ord + 11)),
        );
        surface(out, 'lintel', F, b, b + 0.102, low, high, half + 0.022, brick);
        surface(
          out,
          'lintel',
          F,
          a - 0.13,
          b + 0.143,
          high,
          high + 0.104,
          half + 0.022,
          variegate(brick, 1.07),
        );
      }
      if (detail >= 2) {
        const center = (a + b) * 0.5;
        stuccoPatch(out, F, center, (b - a) * 0.87, 4.03, 4.7, 1, ord * 8 + 15);
      }
      ord++;
      prev = b;
    }
    surface(out, 'wall', F, prev, L, -0.34, top, half, variegate(mortar, 0.95));
  }
  const A = (x, y, d) => f.P(x, y, d);
  for (const [a, b, low, hi] of openings) {
    quad4(
      out,
      'lintel',
      A(a, low, half),
      A(b, low, half),
      A(b, low, -half),
      A(a, low, -half),
      brick,
    );
    quad4(out, 'trim', A(b, hi, half), A(a, hi, half), A(a, hi, -half), A(b, hi, -half), dark);
    quad4(out, 'trim', A(a, hi, half), A(a, low, half), A(a, low, -half), A(a, hi, -half), dark);
    quad4(out, 'trim', A(b, low, half), A(b, hi, half), A(b, hi, -half), A(b, low, -half), dark);
  }
  quad4(out, 'trim', A(0, top, -half), A(0, top, half), A(L, top, half), A(L, top, -half), weather);
  quad4(
    out,
    'wall',
    A(0, -0.34, -half),
    A(0, -0.34, half),
    A(0, top, half),
    A(0, top, -half),
    dark,
  );
  quad4(
    out,
    'wall',
    A(L, -0.34, half),
    A(L, -0.34, -half),
    A(L, top, -half),
    A(L, top, half),
    dark,
  );
  const stones = detail === 0 ? 7 : 8;
  for (let i = 0; i < stones; i++) {
    const x = ((i + 0.56) * L) / stones;
    const h = 0.45 + 0.145 * rnd(i + 22);
    fbox(
      out,
      'wall',
      f,
      x - 0.7,
      x + 0.72,
      top - 0.032,
      top + h,
      -half + 0.022,
      half - 0.022,
      variegate(dark, 0.93 + 0.18 * rnd(i + 12)),
    );
  }
  if (detail >= 1) {
    fbox(out, 'wall', f, 0, L, top - 0.18, top - 0.068, half - 0.025, half + 0.086, dark);
    fbox(out, 'wall', rear, 0, L, top - 0.18, top - 0.068, half - 0.025, half + 0.063, dark);
  }
}

const fragments = [
  [[-6.85, -6.69], [-6.97, -1.42], 5.23, 4.63, 0.53],
  [[-6.97, -1.42], [-7.16, 2.9], 4.63, 1.42, 0.53],
  [[-6.89, -6.91], [-7.54, -8.93], 4.95, 1.39, 0.49],
  [[7.24, -6.22], [6.95, -0.98], 4.53, 3.93, 0.53],
  [[6.95, -0.98], [6.78, 3.06], 3.93, 1.27, 0.51],
  [[10.69, -6.08], [10.52, -2.5], 4.77, 2.26, 0.46],
  [[3.48, -0.77], [3.42, 4.32], 2.45, 1.63, 0.44],
  [[-0.92, 1.75], [-0.99, 6.93], 2.31, 1.02, 0.41],
  [[-6.69, 5.89], [-2.27, 6.03], 1.18, 0.79, 0.41],
  [[-0.12, 6.19], [6.63, 6.26], 0.85, 1.53, 0.36],
  [[-10.9, -3.81], [-7.34, -3.71], 1.41, 1.04, 0.42],
  [[-7.54, -9.35], [-4.64, -13.36], 1.81, 0.88, 0.39],
  [[-4.54, -13.32], [3.05, -16.71], 1.08, 1.76, 0.42],
  [[5.45, -16.54], [6.21, -13.31], 1.93, 2.22, 0.44],
  [[5.81, -13.31], [3.71, -8.65], 2.16, 1.16, 0.47],
  [[3.86, 9.24], [4.07, 13.41], 1.23, 1.13, 0.37],
  [[-3.68, 10.11], [-2.99, 16.79], 0.74, 1.07, 0.35],
  [[-18.4, -2.01], [-11.46, -2.18], 0.72, 1.11, 0.43],
  [[15.51, 0.69], [21.17, 2.37], 0.75, 1.51, 0.43],
];

function chips(out, detail) {
  const count = detail === 2 ? 44 : 116;
  for (let i = 0; i < count; i++) {
    const [a, b, h0, h1] = fragments[i % fragments.length];
    const t = 0.085 + 0.83 * rnd(i * 29 + 52);
    const x = mix(a[0], b[0], t),
      z = mix(a[1], b[1], t);
    const r = 0.095 + 0.2 * rnd(i * 13 + 15);
    const d = (rnd(i * 19 + 14) - 0.5) * (i % 2 === 0 ? 0.57 : 1.14);
    const h = i % 2 === 0 ? mix(h0, h1, t) - 0.015 : grade([x, z]) - 0.004;
    const F = wallFace([x - r + d, z - r * 0.26], [x + r + d, z + r * 0.31]);
    fbox(
      out,
      'trim',
      F,
      0,
      F.length,
      h - 0.047,
      h + 0.035 + 0.112 * rnd(i * 7 + 20),
      -0.67 * r,
      0.63 * r,
      variegate(weather, 0.88 + 0.23 * rnd(i + 88)),
    );
  }
}

function build(out, detail) {
  base(out, detail);
  mainFacade(out, detail);
  for (const [i, [a, b, h, H, w]] of fragments.entries()) {
    if (detail === 0 && i >= 6 && i % 2 === 0) continue;
    clippedWall(out, a, b, h, H, w, i + 44, detail);
  }
  if (detail >= 1) {
    // Brick-edged thresholds and surviving stone pads in the exposed rooms.
    for (const [x, z] of [
      [-4.46, 1.77],
      [1.4, 2.04],
      [6.96, 2.91],
      [-2.7, 5.97],
      [5.2, -13.2],
    ]) {
      const F = wallFace([x - 0.47, z], [x + 0.51, z + 0.08]);
      fbox(
        out,
        'lintel',
        F,
        0,
        F.length,
        grade([x, z]) - 0.035,
        grade([x, z]) + 0.19,
        -0.56,
        0.28,
        brick,
      );
    }
  }
  if (detail >= 2) chips(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

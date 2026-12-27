/**
 * Christ the Redeemer of the Andes (Mateo Alonso, 1904), on the pass of Uspallata at 3,832 m where Argentina meets Chile: a bronze Christ on
 * half a globe, blessing with his right hand and holding a cross of 7 m with his left, on a whitewashed pedestal (a square block, a steep
 * pyramid, an octagonal shaft) with its bronze relief and tablets, between the flags of the two countries.
 *
 * Frame (footprint.json, heading 235.3 degrees): +Z is the front, which looks north-west along the border; Argentina lies on the viewer's
 * left (-X), Chile on the right. Y = 0 is the ground before the pedestal. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.55 },
  cloth: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
};

const WHITE = rgb('eceae4'),
  LIME = rgb('dedbd3'),
  BRONZE = rgb('655d4a'),
  DARK = rgb('4c4638'),
  LAND = rgb('7b735b'),
  STEEL = rgb('d7d8d6');
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
/** Smooth reading of a table [[t, …values]] at t. */
function read(T, t) {
  let i = 1;
  while (i < T.length - 1 && T[i][0] < t) i++;
  const [a, b] = [T[i - 1], T[i]];
  const u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
  const s = u * u * (3 - 2 * u);
  return a.slice(1).map((v, k) => mix(v, b[k + 1], 0.5 * (u + s)));
}

/** A closed skin over rings of points (each ring counterclockwise seen from its end); the ends close with fans. */
function skin(out, slot, rings, color, ends = [true, true]) {
  const n = rings[0].length;
  for (let j = 0; j + 1 < rings.length; j++)
    for (const i of range(n)) {
      const k = (i + 1) % n;
      const [a, b, c, d] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, color);
    }
  [rings[0], rings.at(-1)].forEach((r, e) => {
    if (!ends[e]) return;
    const m = [0, 1, 2].map((q) => r.reduce((s, p) => s + p[q], 0) / n);
    for (const i of range(n)) {
      const [a, b] = [r[i], r[(i + 1) % n]];
      if (e) tri(out, slot, a, b, m, color);
      else tri(out, slot, b, a, m, color);
    }
  });
}

/** A limb or a rope of cloth along points [x, y, z, r1, r2]: r1 lies level, r2 square to it; `wave` folds its surface. */
function limb(out, slot, P, sides, steps, color, { wave = 0, count = 5, ends } = {}) {
  const T = P.map((p, i) => [i / (P.length - 1), ...p]);
  const at = range(steps + 1).map((i) => read(T, i / steps));
  const rings = at.map((p, i) => {
    const [a, b] = [at[Math.max(0, i - 1)], at[Math.min(steps, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
    // Two directions square to the limb: s stays close to level.
    const h = Math.hypot(d[0], d[2]);
    const s = h > 0.05 ? [d[2] / h, 0, -d[0] / h] : [1, 0, 0];
    const u = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]];
    return range(sides).map((k) => {
      const t = (k / sides) * TAU,
        f = 1 + wave * Math.sin(count * t + i * 0.35);
      return [0, 1, 2].map((q) => p[q] + s[q] * Math.cos(t) * p[3] * f + u[q] * Math.sin(t) * p[4] * f);
    });
  });
  skin(out, slot, rings, color, ends);
}

const GLOBE = { y: 6.45, r: 1.08 };
/** Half the side of the pyramid at height y, and the shaft from its middle to a flat side. */
const slope = (y) => 2.3 - (y - 2.6) * 0.7;
const SHAFT = 1.45,
  CROWN = 6.6;

/** The whitewashed pedestal: kerb, square block, pyramid and octagonal shaft. */
function pedestal(out, detail) {
  abox(out, 'stone', [-3.4, -1.4, -3.4], [3.4, 0.62, 3.4], LIME, { bottom: false });
  if (detail > 1) abox(out, 'stone', [-3.2, 0.62, -3.2], [3.2, 0.74, 3.2], WHITE, { bottom: false });
  abox(out, 'stone', [-3, 0.6, -3], [3, 2.6, 3], WHITE, { bottom: false });
  const ring = (s, y) => [[-s, y, s], [s, y, s], [s, y, -s], [-s, y, -s]];
  const [a, b] = [ring(slope(2.55), 2.55), ring(slope(4.5), 4.5)];
  for (const i of range(4)) quad4(out, 'stone', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], WHITE);
  const R = SHAFT / Math.cos(Math.PI / 8);
  const oct = (r, y) => range(8).map((i) => [r * Math.sin(((i - 0.5) * TAU) / 8), y, r * Math.cos(((i - 0.5) * TAU) / 8)]);
  skin(out, 'stone', [oct(R, 3.4), oct(R, CROWN)], WHITE, [false, true]);
}

/** Bronze tablets: [u, y, width, height, cream] on the front, on the viewer's left and right side. */
const FRONT = [[-1.7, 1.35, 0.9, 0.93], [-0.16, 1.6, 0.98, 0.72], [1.05, 1.95, 0.5, 0.35], [2.08, 1.98, 0.6, 0.38], [1.42, 1, 0.92, 0.76], [-2.03, 0.8, 0.62, 0.42, 1], [-1.43, 0.8, 0.46, 0.42], [0.62, 1.42, 0.3, 0.3]];
const LEFT = [[-2.6, 1.9, 0.32, 0.32], [-2.1, 1.92, 0.34, 0.32], [-1.6, 1.62, 0.42, 0.66], [-1.02, 1.72, 0.42, 0.62], [-0.4, 1.98, 0.42, 0.36], [-0.4, 1.15, 0.48, 0.72], [0.28, 1.98, 0.5, 0.36], [0.28, 1.5, 0.5, 0.36], [0.3, 1.02, 0.42, 0.36], [1.3, 0.8, 1.2, 0.85], [1.5, 1.98, 0.44, 0.32], [1.5, 1.62, 0.44, 0.28], [-1.6, 1.2, 0.36, 0.28, 1], [2.45, 1.75, 0.34, 0.56]];
const RIGHT = [[-2.5, 1.95, 0.34, 0.3], [-2.1, 1.75, 0.34, 0.5], [-2.5, 1.2, 0.5, 0.52], [-1.3, 1.62, 0.7, 0.66, 1], [-1.75, 1.35, 0.24, 0.26], [-0.6, 1.9, 0.24, 0.2]];
function tablets(out, detail) {
  if (detail < 2) {
    if (detail) for (const [u, y, w, h] of FRONT.slice(0, 5)) quad4(out, 'bronze', [u - w / 2, y, 3.06], [u + w / 2, y, 3.06], [u + w / 2, y + h, 3.06], [u - w / 2, y + h, 3.06], DARK);
    return;
  }
  for (const [F, list] of [[facade([0, 3], [1, 0]), FRONT], [facade([-3, 0], [0, 1]), LEFT], [facade([3, 0], [0, -1]), RIGHT]])
    for (const [u, y, w, h, cream] of list) {
      fbox(out, 'bronze', F, u - w / 2, u + w / 2, y, y + h, -0.02, 0.07, cream ? rgb('b3a98f') : DARK, { bottom: true });
      // A raised border, and lines of text as thin bars.
      if (detail < 3 || cream) continue;
      const m = 0.045;
      for (const [a, b, c, d] of [[u - w / 2, u + w / 2, y, y + m], [u - w / 2, u + w / 2, y + h - m, y + h], [u - w / 2, u - w / 2 + m, y + m, y + h - m], [u + w / 2 - m, u + w / 2, y + m, y + h - m]]) fbox(out, 'bronze', F, a, b, c, d, 0.05, 0.09, BRONZE, { bottom: true });
      const n = Math.floor((h - 0.16) / 0.11);
      for (const i of range(n)) flatBar(out, F, u - w * (i % 2 ? 0.36 : 0.4), u + w * (i % 2 ? 0.36 : 0.4), y + 0.1 + i * 0.11, 0.04);
    }
  // The rounded head of the middle tablet and the bent bronze desk before the front.
  const F = facade([0, 3], [1, 0]);
  fbox(out, 'bronze', F, -0.42, 0.1, 2.3, 2.44, -0.02, 0.08, DARK);
  const n = detail > 2 ? 10 : 4;
  const line = range(n + 1).map((i) => { const t = i / n; return [0.42 - 0.3 * t ** 3 + 0.1 * Math.sin(t * Math.PI), -0.1 + 1.62 * t]; });
  for (const i of range(n)) {
    const [[d, y], [D, Y]] = [line[i], line[i + 1]];
    quad4(out, 'bronze', F.P(-0.82, y, d), F.P(0.34, y, d), F.P(0.34, Y, D), F.P(-0.82, Y, D), rgb('6a4f37'));
    quad4(out, 'bronze', F.P(0.34, y, d), F.P(0.34, y, -0.05), F.P(0.34, Y, -0.05), F.P(0.34, Y, D), DARK);
    quad4(out, 'bronze', F.P(-0.82, y, -0.05), F.P(-0.82, y, d), F.P(-0.82, Y, D), F.P(-0.82, Y, -0.05), DARK);
  }
  quad4(out, 'bronze', F.P(-0.82, line[n][1], line[n][0]), F.P(0.34, line[n][1], line[n][0]), F.P(0.34, line[n][1], -0.05), F.P(-0.82, line[n][1], -0.05), DARK);
  quad4(out, 'bronze', F.P(-0.66, 0.85, 0.52), F.P(0.18, 0.85, 0.52), F.P(0.18, 1.38, 0.4), F.P(-0.66, 1.38, 0.4), rgb('a59d86'));
}
const flatBar = (out, F, a, b, y, h) => quad4(out, 'bronze', F.P(a, y, 0.082), F.P(b, y, 0.082), F.P(b, y + h, 0.082), F.P(a, y + h, 0.082), LAND);

/** The relief: an open book on a masonry bracket, two women embracing before its pages, a scroll above. */
function relief(out, detail) {
  const [w, h] = [0.8, 1.25];
  const at = (u, v, d) => [u, 2.62 + v, 2.46 - 0.36 * v + d];
  if (detail < 1) return;
  abox(out, 'stone', [-0.62, 2.5, 1.2], [0.62, 3.62, 2.02], WHITE, { bottom: false });
  const [nu, nv] = [[], [4, 2], [12, 8], [34, 26]][detail];
  const D = (u, v) => {
    const e = Math.abs(u) / w;
    let d = 0.2 * e * e + 0.05 * Math.sin(v * 9 + u * 6) * (1 - e);
    if (v > h - 0.2) d += 0.14 * Math.sin((Math.PI * (v - h + 0.2)) / 0.2);
    return d;
  };
  const p = (i, j, back) => {
    const [u, v] = [-w + (2 * w * i) / nu, (h * j) / nv];
    // The edges of the bronze run in curves.
    const lip = 0.06 * Math.cos((u / w) * Math.PI * 1.5);
    const y = v + lip * (1 - (2 * v) / h);
    return at(u * (1 + 0.06 * Math.cos((v / h) * TAU)), y, back ? -0.12 : D(u, v));
  };
  for (const i of range(nu))
    for (const j of range(nv)) {
      tri(out, 'bronze', p(i, j), p(i + 1, j), p(i + 1, j + 1), DARK);
      tri(out, 'bronze', p(i, j), p(i + 1, j + 1), p(i, j + 1), DARK);
      quad4(out, 'bronze', p(i + 1, j, 1), p(i, j, 1), p(i, j + 1, 1), p(i + 1, j + 1, 1), DARK);
    }
  for (const i of range(nu)) {
    quad4(out, 'bronze', p(i, 0, 1), p(i + 1, 0, 1), p(i + 1, 0), p(i, 0), DARK);
    quad4(out, 'bronze', p(i, nv), p(i + 1, nv), p(i + 1, nv, 1), p(i, nv, 1), DARK);
  }
  for (const j of range(nv)) {
    quad4(out, 'bronze', p(0, j, 1), p(0, j), p(0, j + 1), p(0, j + 1, 1), DARK);
    quad4(out, 'bronze', p(nu, j), p(nu, j, 1), p(nu, j + 1, 1), p(nu, j + 1), DARK);
  }
  if (detail < 2) return;
  // Argentina and Chile: long robes, heads close together, one arm round each other, the outer ones spread over the pages.
  const [n, k] = detail > 2 ? [12, 12] : [5, 3];
  for (const s of [-1, 1]) {
    limb(out, 'bronze', [[...at(s * 0.26, 0.05, 0.06), 0.17, 0.08], [...at(s * 0.2, 0.35, 0.08), 0.12, 0.09], [...at(s * 0.17, 0.6, 0.1), 0.095, 0.09], [...at(s * 0.17, 0.78, 0.1), 0.12, 0.08], [...at(s * 0.13, 0.88, 0.1), 0.045, 0.045]], n, k, LAND, { wave: 0.14, count: 6 });
    limb(out, 'bronze', [[...at(s * 0.13, 0.86, 0.11), 0.03, 0.03], [...at(s * 0.12, 0.92, 0.12), 0.065, 0.065], [...at(s * 0.115, 0.99, 0.12), 0.07, 0.07], [...at(s * 0.115, 1.06, 0.1), 0.03, 0.03]], n, detail > 2 ? 6 : 3, LAND);
    limb(out, 'bronze', [[...at(s * 0.22, 0.8, 0.1), 0.05, 0.05], [...at(s * 0.4, 0.88, 0.14), 0.05, 0.05], [...at(s * 0.6, 1, 0.2), 0.03, 0.03]], n >> 1, 3, LAND);
    limb(out, 'bronze', [[...at(s * 0.16, 0.76, 0.18), 0.035, 0.035], [...at(-s * 0.02, 0.72, 0.21), 0.035, 0.035], [...at(-s * 0.16, 0.76, 0.18), 0.025, 0.025]], n >> 1, 3, LAND);
  }
}

/** Half a globe, with South America raised on its front. */
function globe(out, detail) {
  const [n, m] = [[8, 2], [12, 3], [24, 6], [48, 13]][detail];
  const P = (a, t, r = GLOBE.r) => [r * Math.cos(t) * Math.sin(a), GLOBE.y + r * Math.sin(t), r * Math.cos(t) * Math.cos(a)];
  const t0 = 0.1;
  skin(out, 'bronze', range(m).map((j) => range(n).map((i) => P((i / n) * TAU, t0 + ((Math.PI / 2 - t0) * j) / m))), BRONZE, [false, false]);
  const last = range(n).map((i) => P((i / n) * TAU, t0 + ((Math.PI / 2 - t0) * (m - 1)) / m));
  for (const i of range(n)) tri(out, 'bronze', last[i], last[(i + 1) % n], P(0, Math.PI / 2), BRONZE);
  if (detail < 2) return;
  // [longitude, latitude] on the globe, seen from the front: the coast from the north-west round by the east.
  const coast = [[-0.3, 0.98], [-0.05, 1.04], [0.12, 0.96], [0.34, 0.8], [0.3, 0.66], [0.16, 0.52], [0.06, 0.4], [-0.02, 0.24], [-0.08, 0.16], [-0.14, 0.2], [-0.12, 0.42], [-0.16, 0.6], [-0.34, 0.78]];
  const c = [0, 0.68];
  const r = GLOBE.r + 0.022;
  coast.forEach(([a, t], i) => {
    const [b, u] = coast[(i + 1) % coast.length];
    const k = [mix(a, c[0], 0.5), mix(t, c[1], 0.5)],
      l = [mix(b, c[0], 0.5), mix(u, c[1], 0.5)];
    tri(out, 'bronze', P(...k, r + 0.012), P(b, u, r), P(a, t, r), LAND);
    tri(out, 'bronze', P(...k, r + 0.012), P(...l, r + 0.012), P(b, u, r), LAND);
    tri(out, 'bronze', P(...c, r + 0.018), P(...l, r + 0.012), P(...k, r + 0.012), LAND);
    quad4(out, 'bronze', P(a, t, r), P(b, u, r), P(b, u, r - 0.05), P(a, t, r - 0.05), DARK);
  });
}

/** The cross of 7 m, standing on the globe before his left shoulder. */
function cross(out, detail) {
  const [x, z, w] = [0.62, 0.56, detail ? 0.135 : 0.17];
  abox(out, 'bronze', [x - w, 7, z - w], [x + w, 14.1, z + w], DARK, { bottom: false });
  abox(out, 'bronze', [x - 1.12, 13.17, z - w + 0.012], [x + 1.12, 13.44, z + w - 0.012], DARK, { bottom: true });
  // The joints of its cast lengths.
  if (detail > 2) for (const y of [8.4, 9.75, 11.6, 12.6]) abox(out, 'bronze', [x - w - 0.015, y, z - w - 0.015], [x + w + 0.015, y + 0.05, z + w + 0.015], BRONZE, { bottom: true });
}

/** Folds of cloth round the figure at angle a (0 = front) and height y: ridges that lean and fade. */
function folds(a, y) {
  const ridge = (n, p) => 1 - Math.abs(Math.sin((n * a + p) / 2)) ** 0.7 * 2;
  return 0.7 * ridge(8, 1.3 * y + 1.1 * Math.sin(1.7 * y)) + 0.35 * ridge(13, -1.8 * y + 2) + 0.35 * Math.sin(3 * a + 2.1 * y);
}

/** The tunic: [y, x, z, half width, half depth, depth of the folds]. */
const TUNIC = [[7.34, 0.04, 0.02, 0.6, 0.55, 0.07], [7.6, 0.03, 0.04, 0.6, 0.56, 0.08], [8.3, 0, 0.05, 0.52, 0.5, 0.09], [9, -0.02, 0.07, 0.5, 0.48, 0.085], [9.6, -0.02, 0.03, 0.55, 0.46, 0.06], [10.15, 0, 0.02, 0.52, 0.42, 0.05], [10.65, 0, 0.03, 0.58, 0.42, 0.045], [11, 0, 0, 0.6, 0.38, 0.03], [11.22, 0, -0.03, 0.42, 0.3, 0.02], [11.36, 0, -0.02, 0.19, 0.19, 0], [11.62, 0, 0.02, 0.16, 0.17, 0]];
/** The mantle: [share of its height, x, z, half width, half depth, folds]. */
const MANTLE = [[0, 0, -0.06, 0.36, 0.3, 0.02], [0.05, 0, -0.06, 0.62, 0.42, 0.03], [0.14, 0, -0.06, 0.74, 0.5, 0.05], [0.4, 0, -0.06, 0.72, 0.55, 0.09], [0.7, 0, -0.07, 0.76, 0.62, 0.14], [1, 0.02, -0.08, 0.84, 0.7, 0.2]];

function body(out, detail) {
  const [n, m] = [[6, 4], [10, 7], [22, 18], [64, 52]][detail];
  const [y0, y1] = [TUNIC[0][0], TUNIC.at(-1)[0]];
  skin(out, 'bronze', range(m + 1).map((j) => {
    const y = mix(y0, y1, j / m);
    const [x, z, rx, rz, f] = read(TUNIC, y);
    return range(n).map((i) => {
      const a = (i / n) * TAU,
        g = 1 + (detail > 1 ? f * 1.6 * folds(a, y) : 0);
      return [x + rx * g * Math.sin(a), y, z + rz * g * Math.cos(a)];
    });
  }), BRONZE, [false, true]);
  // The mantle hangs from both shoulders and stands open in front; its hem falls in points on his right and trails on his left.
  const [N, M] = [[7, 3], [9, 4], [20, 12], [56, 40]][detail];
  const ring = (j, inner) => range(N + 1).map((i) => {
    const s = i / N,
      t = j / M;
    const a = mix(0.62 + 0.3 * t, TAU - 0.5 - 0.42 * t, s);
    const hem = mix(7.45, 8.45, s ** 1.6) + 0.2 * Math.abs(Math.sin(s * 11)) * (detail > 1 ? 1 : 0.4);
    const y = mix(11.3, hem, t);
    const [x, z, rx, rz, f] = read(MANTLE, t);
    const g = 1 + (detail > 1 ? f * 1.3 * folds(a + 0.5, y * 0.8) : 0) - (inner ? 0.07 : 0);
    return [x + rx * g * Math.sin(a), y, z + rz * g * Math.cos(a)];
  });
  const rings = range(M + 1).map((j) => [...ring(j), ...ring(j, true).reverse()]).reverse();
  strips(out, rings, DARK);
  if (detail < 1) return;
  // The end of the mantle blown out behind the globe on his left.
  limb(out, 'bronze', [[0.45, 8.5, -0.42, 0.24, 0.3], [0.62, 7.95, -0.6, 0.27, 0.3], [0.86, 7.66, -0.66, 0.3, 0.2], [1.1, 7.5, -0.6, 0.3, 0.12], [1.2, 7.22, -0.62, 0.24, 0.1], [1.02, 6.8, -0.66, 0.1, 0.06]], [0, 6, 10, 20][detail], [0, 5, 9, 26][detail], DARK, { wave: 0.12 });
  if (detail < 2) return;
  // The cloak drawn up across his front from the right hip to the left arm, and the edge that falls from his right shoulder.
  const [q, l] = detail > 2 ? [12, 22] : [6, 7];
  for (const [i, t] of [0, 0.34, 0.68, 1].entries())
    limb(out, 'bronze', [[-0.56, 9.75 - t * 0.75, 0.12, 0.08, 0.1], [-0.36, 9.72 - t * 0.6, 0.4, 0.09, 0.11], [0, 9.98 - t * 0.5, 0.5, 0.085, 0.12], [0.36, 10.4 - t * 0.42, 0.42, 0.08, 0.11], [0.66, 10.72 - t * 0.3, 0.16, 0.06, 0.08]], q, l, i % 2 ? BRONZE : DARK, { wave: 0.07, count: 3 });
  limb(out, 'bronze', [[-0.3, 11.24, 0.12, 0.1, 0.08], [-0.36, 10.7, 0.36, 0.11, 0.08], [-0.46, 10, 0.38, 0.13, 0.09], [-0.56, 9.2, 0.36, 0.15, 0.09], [-0.64, 8.5, 0.3, 0.08, 0.04]], q, l, DARK, { wave: 0.09, count: 3 });
  limb(out, 'bronze', [[0.3, 11.24, 0.12, 0.1, 0.08], [0.32, 10.9, 0.34, 0.1, 0.08], [0.3, 10.45, 0.44, 0.05, 0.05]], q, l >> 1, DARK, { wave: 0.09, count: 3 });
  // The bare feet.
  for (const [x, z] of [[-0.14, 0.52], [0.26, 0.4]]) limb(out, 'bronze', [[x, 7.62, z - 0.16, 0.09, 0.1], [x, 7.5, z + 0.1, 0.12, 0.08], [x - 0.02, 7.4, z + 0.3, 0.11, 0.04]], detail > 2 ? 10 : 6, detail > 2 ? 6 : 3, BRONZE);
}

/** The mantle's rings are open crescents: walls outside, inside and along both edges; the hem and the collar closed. */
function strips(out, rings, color) {
  const n = rings[0].length,
    h = n / 2;
  skin(out, 'bronze', rings, color, [false, false]);
  for (const i of range(h - 1)) {
    const [r, q] = [rings[0], rings.at(-1)];
    quad4(out, 'bronze', r[i + 1], r[i], r[n - 1 - i], r[n - 2 - i], color);
    quad4(out, 'bronze', q[i], q[i + 1], q[n - 2 - i], q[n - 1 - i], color);
  }
}

/** Head, hair and beard; a face with brow, nose and cheeks at the closest level. */
function head(out, detail) {
  const [n, m] = [[6, 4], [8, 5], [14, 9], [34, 24]][detail];
  const lump = (c, r, color, k = 1, shape) => {
    const [a, b] = [Math.max(5, Math.round(n * k)), Math.max(3, Math.round(m * k))];
    skin(out, 'bronze', range(b + 1).map((j) => {
      const t = mix(-Math.PI / 2 + 0.16, Math.PI / 2 - 0.16, j / b);
      return range(a).map((i) => {
        const u = (i / a) * TAU,
          d = [Math.cos(t) * Math.sin(u), Math.sin(t), Math.cos(t) * Math.cos(u)];
        const g = shape && detail > 2 ? shape(d) : 1;
        return [c[0] + r[0] * d[0] * g, c[1] + r[1] * d[1] * g, c[2] + r[2] * d[2] * g];
      });
    }), color);
  };
  const locks = (d) => 1 + 0.07 * Math.sin(16 * Math.atan2(d[0], d[2]) + 5 * d[1]) * (1 - Math.abs(d[1]));
  // Hair over the crown and down to the shoulders.
  lump([0, 11.8, -0.06], [0.33, 0.37, 0.33], DARK, 1, locks);
  if (detail < 1) return;
  lump([0, 11.47, -0.14], [0.37, 0.34, 0.24], DARK, 0.9, locks);
  const face = (d) => {
    if (d[2] < 0) return 1;
    const b = (x, y, r, s) => Math.exp(-(((d[0] - x) / r) ** 2) - ((d[1] - y) / s) ** 2);
    return 1 + 0.2 * b(0, -0.12, 0.1, 0.16) + 0.1 * b(0, 0.08, 0.08, 0.2) - 0.09 * (b(-0.36, 0.1, 0.16, 0.1) + b(0.36, 0.1, 0.16, 0.1)) + 0.06 * b(0, 0.32, 0.6, 0.1) - 0.05 * b(0, -0.42, 0.22, 0.05);
  };
  lump([0, 11.74, 0.06], [0.235, 0.33, 0.29], BRONZE, 1, face);
  lump([0, 11.49, 0.19], [0.14, 0.17, 0.13], DARK, 0.6, locks);
  limb(out, 'bronze', [[0, 11.44, 0.2, 0.11, 0.1], [0, 11.3, 0.2, 0.07, 0.06], [0, 11.2, 0.19, 0.02, 0.02]], detail > 2 ? 12 : 5, detail > 2 ? 6 : 1, DARK, { wave: 0.12 });
}

/** His right arm raised in blessing, his left bent round the cross, both in wide sleeves. */
function arms(out, detail) {
  const [n, m] = [[5, 2], [6, 3], [10, 6], [24, 20]][detail];
  const w = detail > 1 ? 0.1 : 0;
  limb(out, 'bronze', [[-0.3, 11.02, -0.06, 0.24, 0.26], [-0.72, 10.92, 0, 0.27, 0.33], [-1.12, 10.78, 0.14, 0.25, 0.42], [-1.36, 10.92, 0.26, 0.24, 0.36], [-1.4, 11.2, 0.34, 0.2, 0.24]], n, m, DARK, { wave: w });
  limb(out, 'bronze', [[-1.36, 10.95, 0.28, 0.13, 0.13], [-1.38, 11.35, 0.36, 0.11, 0.11], [-1.34, 11.72, 0.42, 0.075, 0.075]], n, Math.max(1, m >> 1), BRONZE);
  if (detail < 2) limb(out, 'bronze', [[-1.34, 11.68, 0.42, 0.1, 0.07], [-1.32, 12.2, 0.46, 0.06, 0.05]], 4, 1, BRONZE);
  else {
    const f = detail > 2 ? 8 : 4;
    limb(out, 'bronze', [[-1.34, 11.68, 0.42, 0.07, 0.06], [-1.33, 11.84, 0.44, 0.125, 0.06], [-1.32, 11.98, 0.45, 0.11, 0.05]], f, 3, BRONZE);
    // Two fingers stretched, two bent, the thumb aside.
    for (const [x, a, b, l] of [[-0.05, -1.37, -1.4, 0.3], [0.01, -1.32, -1.31, 0.33], [0.06, -1.27, -1.23, 0.17], [0.1, -1.23, -1.18, 0.12]]) limb(out, 'bronze', [[a, 11.92, 0.45, 0.03, 0.03], [b, 11.94 + l, 0.47 + (l < 0.2 ? 0.08 : 0), 0.022, 0.022]], f > 4 ? 6 : 3, detail > 2 ? 3 : 1, BRONZE);
    limb(out, 'bronze', [[-1.24, 11.8, 0.46, 0.035, 0.035], [-1.13, 11.94, 0.54, 0.024, 0.024]], f > 4 ? 6 : 3, 1, BRONZE);
  }
  limb(out, 'bronze', [[0.3, 11.02, -0.06, 0.24, 0.26], [0.7, 10.84, -0.02, 0.27, 0.33], [1, 10.5, 0.1, 0.27, 0.36], [0.98, 10.62, 0.32, 0.2, 0.3], [0.86, 10.84, 0.46, 0.15, 0.2]], n, m, DARK, { wave: w });
  if (detail < 1) return;
  limb(out, 'bronze', [[0.92, 10.74, 0.4, 0.1, 0.1], [0.82, 10.98, 0.52, 0.08, 0.08], [0.8, 11.08, 0.56, 0.07, 0.1]], n, Math.max(2, m >> 1), BRONZE);
  if (detail > 1) for (const i of range(4)) limb(out, 'bronze', [[0.8, 10.98 + i * 0.065, 0.62, 0.035, 0.03], [0.66, 10.98 + i * 0.065, 0.735, 0.035, 0.03], [0.5, 10.99 + i * 0.065, 0.7, 0.028, 0.026]], detail > 2 ? 6 : 4, detail > 2 ? 5 : 2, BRONZE);
}

/** The two flags on their whitewashed stone feet. */
function flags(out, detail) {
  for (const [x, z, h, chile] of [[-8.8, -0.6, 6.2, 0], [8.4, 0.4, 6.8, 1]]) {
    abox(out, 'stone', [x - 0.55, -1.4, z - 0.55], [x + 0.55, 0.3, z + 0.55], LIME, { bottom: false });
    if (detail > 1) abox(out, 'stone', [x - 0.34, 0.3, z - 0.34], [x + 0.34, 0.6, z + 0.34], WHITE, { bottom: false });
    const r = [0.07, 0.06, 0.045, 0.04][detail];
    lathe(out, 'cloth', [x, z], [[0.2, r, r], [h, r * 0.8, r * 0.8]], [3, 4, 6, 10][detail], STEEL);
    if (detail > 2) lathe(out, 'cloth', [x, z], [[h - 0.02, 0.05, 0.05], [h + 0.05, 0.08, 0.08], [h + 0.12, 0.03, 0.03]], 8, STEEL, { capBottom: true });
    const [w, t] = [1.95, 1.3];
    const n = [2, 4, 8, 20][detail];
    const wave = (u) => 0.16 * Math.sin(u * 4.4) * Math.min(1, u * 1.6);
    const P = (u, v) => [x + r + u, h - 0.12 - t + t * v - 0.1 * u, z + wave(u)];
    const rows = chile ? [[0, 0.5, rgb('c8242b')], [0.5, 1, WHITE]] : [[0, 1 / 3, rgb('74acdf')], [1 / 3, 2 / 3, WHITE], [2 / 3, 1, rgb('74acdf')]];
    const sheet = (u, U, v, V, color, d = 0) => {
      const p = [P(u, v), P(U, v), P(U, V), P(u, V)];
      quad4(out, 'cloth', ...p.map(([a, b, c]) => [a, b, c + 0.012 + d]), color);
      quad4(out, 'cloth', ...p.reverse().map(([a, b, c]) => [a, b, c - 0.012 - d]), color);
    };
    for (const i of range(n)) {
      const [u, U] = [(w * i) / n, (w * (i + 1)) / n];
      for (const [v, V, c] of rows) sheet(u, U, v, V, chile && v > 0.4 && U <= w * 0.34 + 0.02 && detail > 1 ? rgb('0f4da0') : c);
    }
    if (chile && detail < 2) sheet(0, w * 0.33, 0.5, 1, rgb('0f4da0'), 0.02);
    if (detail < 2) continue;
    // The star of Chile, the sun of Argentina.
    const [cu, cv, R] = chile ? [w * 0.165, 0.75, 0.2] : [w * 0.5, 0.5, 0.16];
    const star = range(chile ? 10 : 12).map((i) => { const k = chile ? (i % 2 ? 0.4 : 1) : 1, a = (i / (chile ? 10 : 12)) * TAU; return [cu + R * k * Math.sin(a), cv + (R * k * Math.cos(a)) / t]; });
    for (const s of [1, -1])
      star.forEach((p, i) => {
        const q = star[(i + 1) % star.length];
        const lift = ([a, b, c]) => [a, b, c + s * 0.035];
        const f = [lift(P(cu, cv)), lift(P(...q)), lift(P(...p))];
        tri(out, 'cloth', ...(s > 0 ? f : f.reverse()), chile ? WHITE : rgb('e0a92e'));
      });
  }
}

function build(out, detail) {
  pedestal(out, detail);
  tablets(out, detail);
  relief(out, detail);
  globe(out, detail);
  cross(out, detail);
  body(out, detail);
  head(out, detail);
  arms(out, detail);
  flags(out, detail);
}

export const parts = { pedestal, tablets, relief, globe, cross, body, head, arms, flags };
const skyline = (out) => build(out, 0);

const OVER = ['bronze', 'cloth', 'stone'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);


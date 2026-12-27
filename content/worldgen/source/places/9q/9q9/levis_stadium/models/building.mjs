/**
 * Levi's Stadium, Santa Clara (HNTB, 2014): the 49ers' ground. A red bowl of twelve corners, open at its two western corners, with a white
 * suite tower along the west side, one great upper deck on the east under raking white columns, a video board over each end and
 * criss-crossing ramps behind the south board.
 *
 * Frame (footprint.json): +X runs from the suite tower across the pitch, +Z along the pitch to the south-east; the middle of the pitch is at
 * (4.7, 30). Y = 0 is 4.4 m above sea level, a little over the ground round the stadium; the pitch lies level with the streets. Heights in
 * the recipe are written as `A(metres above sea level)`, read from the public lidar survey of 2020.
 * The stands follow six lines (field wall, front and back of the middle deck, front and back of the upper deck, feet of the columns), given
 * at the twelve corners of the bowl and numbered round from the tower: 0 to 12, then on past the start.
 */

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** Four corners that need not lie in one plane. */
function warp(out, slot, [a, b, c, d], dir, color) {
  const v = [b, c, d].map((p) => p.map((x, i) => x - a[i]));
  const same = (p, q) => Math.hypot(...p.map((x, i) => x - q[i])) < 1e-3;
  if (same(a, b)) return face(out, slot, [b, c, d], dir, color);
  if (same(c, d)) return face(out, slot, [a, b, c], dir, color);
  if (same(b, c)) return face(out, slot, [a, b, d], dir, color);
  if (same(d, a)) return face(out, slot, [a, b, c], dir, color);
  const det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
  if (Math.abs(det) < 2e-3) return face(out, slot, [a, b, c, d], dir, color);
  face(out, slot, [a, b, c], dir, color);
  face(out, slot, [a, c, d], dir, color);
}
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** An upright prism over a ring, from y to Y. */
const mass = (out, slot, ring, y, Y, color, { roof = color, roofSlot = slot, top = true, bottom = false } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: roofSlot, topColor: roof, top, bottom });
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
/** A flat rectangle on a wall. */
const plate = (out, slot, F, a, b, y, Y, d, color) => face(out, slot, [F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d)], look(F), color);
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333', "'": '2624',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : "I.1'".includes(c) ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = "I.1'".includes(c) ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, look(F), o);

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const PAINT = ['steel', 'seats', 'turf', 'mark', 'roof', 'shade', 'red'];
/** The painted parts share one material; their names only order them where they touch. */
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};

const WHITE = rgb('e4e4df'),
  WHITE2 = rgb('cfd0cb'),
  PANEL = rgb('b9bcb9'),
  CONC = rgb('b8b3a8'),
  DECK = rgb('a9a59b'),
  SEAT = rgb('9d3a40'),
  SEAT2 = rgb('792c31'),
  AISLE = rgb('c6c1b7'),
  RED = rgb('8f2f33'),
  DARK = rgb('2c2e31'),
  SHADOW = rgb('4a4849'),
  GLASS = rgb('5f7c80'),
  GLASS2 = rgb('2d353b'),
  SCREEN = rgb('232a35'),
  RIBBON = rgb('2f5c9c'),
  SOLAR = rgb('36404f'),
  GRASS = rgb('87835c'),
  TURF = rgb('4e7639'),
  TURF2 = rgb('58823f'),
  CHALK = rgb('e8e8e0');

const OVER = ['glass', 'paint', 'concrete'];
/** A height above sea level in the model's own heights. */
const A = (y) => y - 4.3;

/** The corners of the bowl: [field wall, middle deck front, middle deck back, upper deck front, upper deck back, feet of the columns]. */
const RING = [
  [[-36.2, -2], [-62.7, -7], [-74, -8]],
  [[-28.5, -29], [-52, -43.4], [-62.1, -48.8]],
  [[-21, -36.3], [-31.3, -62], [-35.6, -77], [-38, -85.4], [-46, -112], [-47.5, -118]],
  [[30, -36.3], [37, -62], [42, -77], [44.4, -85.4], [52, -110], [55, -118]],
  [[36.5, -29], [60.5, -43.4], [73.6, -52.9], [79.8, -57], [100.4, -70], [106.8, -76]],
  [[45.3, 1], [72, -8.6], [87.3, -8.6], [94.5, -9.5], [116, -14], [124.8, -16]],
  [[45.9, 64], [73.1, 68.2], [88, 70], [95, 70], [116.4, 74.5], [125.2, 76.5]],
  [[38.2, 89], [61.4, 107.5], [74.5, 114.6], [81.6, 119], [100.9, 131.6], [107.6, 137]],
  [[29.3, 96.4], [39.6, 124.5], [44.6, 139.3], [46.5, 148], [54.8, 173], [57, 180]],
  [[-18.9, 96.4], [-29.6, 124.8], [-34, 140.2], [-36.3, 148], [-43.5, 173], [-44, 180]],
  [[-27.9, 89.3], [-50.9, 106.6], [-60.4, 113.2]],
  [[-35.5, 65], [-62.7, 70], [-74, 72]],
];
const at12 = (i, l) => { const c = RING[((i % 12) + 12) % 12]; return c[Math.min(l, c.length - 1)]; };
/** The point at corner f (fractions lie between corners) on line l (fractions too), at height y. */
function P(f, l, y) {
  const i = Math.floor(f + 1e-9), j = Math.min(4, Math.floor(l));
  const q = mix(...[i, i + 1].map((k) => mix(at12(k, j), at12(k, j + 1), l - j)), f - i);
  return [q[0], y, q[1]];
}
/** Which way the side after corner f looks out, away from the pitch. */
const outOf = (f) => { const i = Math.floor(f + 1e-9), a = at12(i, 1), b = at12(i + 1, 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l]; };
/** Corners from f to g. */
const span = (f, g) => range(g - f + 1).map((i) => f + i);
/** Places along line l from corner f to corner g about `step` apart, away from the corners themselves by half a step. */
function spaced(l, f, g, step, corners = false) {
  const r = [];
  for (const i of span(f, g - 1)) {
    const a = P(i, l, 0), b = P(i + 1, l, 0), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step));
    for (const k of range(n)) r.push(i + (k + (corners ? 0 : 0.5)) / n);
  }
  if (corners) r.push(g);
  return r;
}

/** Sweeps a profile of [line, y, color?, slot?] past corners S; a tread looks up, a riser to the pitch (or out). */
function sweep(out, slot, S, profile, color, away = false) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [[l, y], [m, Y, tint = color, own = slot]] = [profile[k], profile[k + 1]];
    for (let i = 0; i + 1 < S.length; i++) {
      const o = outOf(S[i]),
        d = Math.abs(m - l) > 1e-6 ? (away === 'under' ? DOWN : UP) : away ? o : o.map((v) => -v);
      const h = (v, f) => (typeof v === 'number' ? v : v(f));
      warp(out, own, [P(S[i], l, h(y, S[i])), P(S[i + 1], l, h(y, S[i + 1])), P(S[i + 1], m, h(Y, S[i + 1])), P(S[i], m, h(Y, S[i]))], d, tint);
    }
  }
}
/** Rows of seats between two lines. */
function rows(out, S, [l, y], [m, Y], n) {
  if (n < 2) return sweep(out, 'seats', S, [[l, y], [m, Y]], SEAT);
  const top = typeof Y === 'number' ? () => Y : Y, p = [[l, y]];
  for (const i of range(n)) {
    const h = (f) => y + ((top(f) - y) * (i + 1)) / n;
    p.push([l + ((m - l) * i) / n, h, SEAT2], [l + ((m - l) * (i + 1)) / n, h, SEAT]);
  }
  sweep(out, 'seats', S, p, SEAT);
}
/** Aisles: pale strips up the rows. */
function aisles(out, detail, list, [l, y], [m, Y], n, wide = 1.3) {
  const top = typeof Y === 'number' ? () => Y : Y;
  for (const f of list) {
    const o = outOf(f), w = wide / 2, rise = top(f) - y, h = rise / n + 0.1;
    const q = (t, s) => { const c = P(f, l + (m - l) * t, y + rise * t + h); return [c[0] - o[2] * s * w, c[1], c[2] + o[0] * s * w]; };
    const e = 1 - 1.05 / n;
    face(out, 'mark', [q(0.01, -1), q(0.01, 1), q(e, 1), q(e, -1)], UP, AISLE);
  }
}
/** The height of the upper deck's last row. */
const CREST = [0, 0, 0, 54.3, 54, 51.9, 51.9, 53.9, 54.3].map(A);
const crest = (f) => { const i = Math.min(7, Math.floor(f)); return CREST[i] + (CREST[i + 1] - CREST[i]) * (f - i); };
const lift = (g, d) => (f) => g(f) + d;

const LOW = [1.4, A(13.7)],
  MID = [A(19.1), A(25.2)],
  WALK = A(36.3),
  PLAZA = A(15.1);

function stands(out, detail) {
  const near = detail > 1;
  const n = pick(detail, [1, 1, 1, 1], [3, 1, 1, 2], [10, 4, 2, 7], [20, 8, 4, 16]);
  const ALL = span(0, 12), E = span(2, 9), W = span(10, 13), U = span(3, 8);
  // The lower deck runs all the way round; the middle deck in two parts, under the tower and round the other three sides.
  sweep(out, 'steel', ALL, [[0, 0], [0, LOW[0] + 0.4]], near ? WHITE2 : RED);
  rows(out, ALL, [0, LOW[0]], [1, LOW[1]], n[0]);
  for (const S of [span(1, 2), span(9, 10)]) sweep(out, 'mark', S, [[1, LOW[1]], [1, PLAZA]], RED);
  for (const S of [E, W]) {
    sweep(out, 'shade', S, [[1, LOW[1]], [1, A(16.7)]], DARK);
    sweep(out, 'steel', S, [[1, A(16.7)], ...(near ? [[1, A(17.3)], [1, A(18.2), RIBBON]] : []), [1, MID[0] + 0.9]], WHITE);
    rows(out, S, [1, MID[0]], [2, MID[1]], n[1]);
  }
  sweep(out, 'shade', E, [[2, MID[1]], [2, A(31)]], DARK);
  if (near) sweep(out, 'red', E, [[1.99, MID[1]], [1.99, A(27.6)]], RED);
  sweep(out, 'steel', E, [[2, A(31)], ...(near ? [[2, A(31.6)], [2, A(32.7), RED]] : []), [2, A(33.9)]], WHITE);
  rows(out, E, [2, A(33.1)], [3, WALK], n[2]);
  // The upper deck, on the east side only, and its underside with raking beams.
  sweep(out, 'steel', U, [[3, WALK], [3, A(39.9)]], WHITE);
  rows(out, U, [3, A(39.6)], [4, crest], n[3]);
  sweep(out, 'concrete', U, [[3, WALK], [4, lift(crest, -1.7)]], CONC, 'under');
  sweep(out, 'red', U, [[4, crest], [4, lift(crest, 2.6)]], near ? RED : WHITE2);
  sweep(out, 'steel', U, [[4, lift(crest, 2.6)], [4.06, lift(crest, 2.6)]], WHITE);
  sweep(out, 'steel', U, [[4.06, lift(crest, -1.7)], [4.06, lift(crest, 2.6)]], WHITE2, true);
  for (const [f, s] of [[3, -1], [8, 1]]) {
    // The cut ends of the upper deck: a deep white beam under the last seats.
    const a = P(f, 3, 0), b = P(f, 4, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]), d = [((a[2] - b[2]) / l) * s * (f === 3 ? -1 : 1), 0, ((b[0] - a[0]) / l) * s * (f === 3 ? -1 : 1)];
    const toward = d[0] * -1 > 0 ? d : d.map((v) => -v);
    face(out, 'steel', [P(f, 3, WALK), P(f, 4.06, crest(f) - 1.7), P(f, 4.06, crest(f) + 1.2), P(f, 3, A(39.9) + 0.6)], toward, WHITE);
  }
  if (!detail) return;
  if (near) {
    const low = spaced(1, 0, 12, 9.5), mid = [...spaced(2, 2, 9, 10.5), ...spaced(2, 10, 13, 10.5)], top = spaced(4, 3, 8, detail > 2 ? 8 : 10);
    aisles(out, detail, low, [0, LOW[0]], [1, LOW[1]], n[0]);
    aisles(out, detail, mid, [1, MID[0]], [2, MID[1]], n[1]);
    aisles(out, detail, top, [3, A(39.6)], [4, crest], n[3]);
    // Mouths of the passages into the middle and upper decks: dark hoods with white cheeks.
    for (const [list, l, y, w, h, deep, rise] of [[mid.filter((_, i) => i % 2), 1.35, A(21.1), 1.7, 2.4, 0.28, 1.7], [top.filter((_, i) => i % 2 === 0), 3.25, A(43), 1.8, 2.8, 0.2, 2.6]])
      for (const f of list) hood(out, f, l, y, w, h, deep, rise);
  } else aisles(out, detail, spaced(1, 0, 12, 19), [0, LOW[0]], [1, LOW[1]], n[0], 1.8);
}
/** A passage mouth in a deck. */
function hood(out, f, l, y, w, h, deep, rise) {
  const o = outOf(f), a = P(f, l, 0), b = P(f, l + deep, 0), s = [-o[2], 0, o[0]];
  const q = (c, e, Y) => [c[0] + s[0] * e, Y, c[2] + s[2] * e];
  const inn = o.map((v) => -v);
  face(out, 'steel', [q(a, -w, y - 0.3), q(a, w, y - 0.3), q(a, w, y + h), q(a, -w, y + h)], inn, WHITE);
  const near = [a[0] + inn[0] * 0.08, 0, a[2] + inn[2] * 0.08];
  face(out, 'shade', [q(near, -w + 0.4, y - 0.1), q(near, w - 0.4, y - 0.1), q(near, w - 0.4, y + h - 0.5), q(near, -w + 0.4, y + h - 0.5)], inn, DARK);
  face(out, 'steel', [q(a, -w, y + h), q(a, w, y + h), q(b, w, y + h), q(b, -w, y + h)], UP, WHITE2);
  for (const e of [-1, 1]) face(out, 'steel', [q(a, e * w, y - 0.3), q(b, e * w, y + rise - 0.4), q(b, e * w, y + h), q(a, e * w, y + h)], s.map((v) => v * e), WHITE);
}

/** A level slab along the outside of the stands. */
function floor(out, S, l, m, y, { t = 0.8, rail = 1.1, inside = true } = {}) {
  sweep(out, 'concrete', S, [[l, y], [m, y]], DECK);
  sweep(out, 'steel', S, [[m, y - t], [m, y + rail]], WHITE, true);
  if (inside) sweep(out, 'steel', S, [[m, y], [m, y + rail]], WHITE2);
  sweep(out, 'concrete', S, [[l, y - t], [m, y - t]], CONC, 'under');
}

/** The outside of the east side and both ends: floors open to the air, raking columns, the light truss along the crest. */
function outside(out, detail) {
  const near = detail > 1, U = span(3, 8);
  sweep(out, 'shade', U, [[3.3, -1.6], [3.3, WALK]], detail ? SHADOW : rgb('85827d'), true);
  if (detail) sweep(out, 'red', U, [[3.3, -0.2], [3.32, -0.19], [3.32, A(9)]], RED, true);
  const levels = detail ? [[15.1, 4.9], [22.2, 4.45], [29.3, 4.5], [36.3, 4.7]] : [[36.3, 4.7]];
  for (const [y, m] of levels) floor(out, U, 3.3, m, A(y), { inside: detail > 0 });
  const steel = pick(detail, 1.9, 1.5, 1.1, 1), step = pick(detail, 90, 20, 10, 10);
  const lean = (f) => { const a = P(f, 5, -1.6), b = P(f, 4.06, crest(f) + 2); return [a, b]; };
  for (const f of spaced(4, 3, 8, step, true)) {
    const [a, b] = lean(f);
    bar(out, 'steel', a, b, steel, WHITE);
    if (near) bar(out, 'steel', P(f, 3.3, A(30)), P(f, 4.06, crest(f) - 1.8), 0.9, WHITE);
  }
  if (near) {
    const c = spaced(4, 3, 8, 10, true);
    for (const i of range(c.length - 1)) if (i % 3 === 1) { const [a, b] = [lean(c[i]), lean(c[i + 1])]; bar(out, 'steel', mix(...a, 0.05), mix(...b, 0.36), 0.45, WHITE); bar(out, 'steel', mix(...b, 0.05), mix(...a, 0.36), 0.45, WHITE); }
  }
  // The truss that carries the lights.
  const T = span(4, 7), top = A(62.3), foot = A(59.4);
  if (!near) {
    sweep(out, 'steel', T, [[4.05, foot], [4.05, top], [4.45, top]], WHITE);
    sweep(out, 'steel', T, [[4.45, foot], [4.45, top]], WHITE, true);
    sweep(out, 'steel', T, [[4.05, foot], [4.45, foot]], WHITE2, 'under');
  } else {
    const s = spaced(4, 4, 7, 5, true), w = 0.5;
    for (const l of [4.04, 4.45]) for (const y of [foot, top]) for (const i of [4, 5, 6]) bar(out, 'steel', P(i, l, y), P(i + 1, l, y), w, WHITE);
    s.forEach((f, i) => {
      bar(out, 'steel', P(f, 4.04, i % 2 ? foot : crest(f)), P(f, 4.04, top), 0.36, WHITE);
      if (detail > 2) { bar(out, 'steel', P(f, 4.04, top), P(f, 4.45, top), 0.3, WHITE); bar(out, 'steel', P(f, 4.45, foot), P(f, 4.45, top), 0.3, WHITE); }
      if (i + 1 < s.length && Math.floor(s[i + 1] - 1e-6) === Math.floor(f)) bar(out, 'steel', P(f, 4.04, i % 2 ? foot : top), P(s[i + 1], 4.04, i % 2 ? top : foot), 0.3, WHITE);
      if (detail > 2) face(out, 'shade', [[-0.9, 0.35], [0.9, 0.35], [0.9, 1.5], [-0.9, 1.5]].map(([u, v]) => { const o = outOf(f), q = P(f, 4.02, top + v); return [q[0] - o[2] * u, q[1], q[2] + o[0] * u]; }), outOf(f).map((v) => -v), GLASS2);
    });
  }
  for (const f of [4, 5, 6, 7]) if (detail === 1) bar(out, 'steel', P(f, 4.06, crest(f)), P(f, 4.06, foot), 1, WHITE);
}

/** A sloping slab between x0 (height y0) and x1 (height y1), t thick, with a parapet on its outer side. */
function slope(out, [x0, y0], [x1, y1], z0, z1, detail, t = 0.7) {
  const q = (x, z, d) => [x, (x === x0 ? y0 : y1) + d, z];
  face(out, 'concrete', [q(x0, z0, 0), q(x1, z0, 0), q(x1, z1, 0), q(x0, z1, 0)], UP, DECK);
  face(out, 'concrete', [q(x0, z0, -t), q(x1, z0, -t), q(x1, z1, -t), q(x0, z1, -t)], DOWN, CONC);
  face(out, 'steel', [q(x0, z1, -t), q(x1, z1, -t), q(x1, z1, 1.1), q(x0, z1, 1.1)], [0, 0, 1], WHITE);
  if (detail > 1) face(out, 'concrete', [q(x0, z1, 0), q(x1, z1, 0), q(x1, z1, 1.1), q(x0, z1, 1.1)], [0, 0, -1], CONC);
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, 'steel', [q(x, z0, -t), q(x, z1, -t), q(x, z1, 1), q(x, z0, 0)], [s, 0, 0], WHITE);
}
/** The two ends: terraces with their red pavilions, the north front of open floors, the ramps in the south. */
function ends(out, detail) {
  const near = detail > 1;
  for (const [f, g] of [[2, 3], [8, 9]]) {
    sweep(out, 'mark', [f, g], [[3, WALK], [4, WALK]], DECK);
    sweep(out, 'shade', [f, g], [[3.62, -1.6], [3.62, WALK - 0.9]], RED, true);
    sweep(out, 'steel', [f, g], [[4, WALK - 0.9], [4, WALK + 1.1]], WHITE, true);
    sweep(out, 'steel', [f, g], [[4, WALK], [4, WALK + 1.1]], WHITE2);
    sweep(out, 'concrete', [f, g], [[3.62, WALK - 0.9], [4, WALK - 0.9]], CONC, 'under');
  }
  for (const y of detail ? [15.1, 22.2, 29.3] : []) floor(out, [2, 3], 3.62, 4.05, A(y));
  // The cut western walls of both ends, with a great plain banner on each.
  for (const f of [2, 9]) {
    const d = f === 2 ? [-1, 0, 0.3] : [-1, 0, -0.3];
    face(out, 'steel', [P(f, 1, -1.6), P(f, 4, -1.6), P(f, 4, WALK), P(f, 3, WALK), P(f, 2, A(33)), P(f, 1, A(19.9))], d, WHITE2);
    if (!detail) continue;
    const k = Math.hypot(...d), e = (l, y, o) => { const q = P(f, l, y); return [q[0] + (d[0] / k) * o, y, q[2] + (d[2] / k) * o]; };
    face(out, 'steel', [e(2.1, A(21), 0.3), e(3.7, A(21), 0.3), e(3.7, A(35), 0.3), e(2.1, A(33.2), 0.3)], d, WHITE);
    if (near) {
      face(out, 'red', [e(2.2, A(21.6), 0.4), e(3.62, A(21.6), 0.4), e(3.62, A(25), 0.4), e(2.2, A(25), 0.4)], d, RED);
      bar(out, 'steel', e(1, A(19.2), 0.4), e(2.2, A(34), 0.4), 0.9, WHITE);
      for (const l of [1.9, 3, 3.95]) bar(out, 'steel', e(l, -1.4, 0.35), e(l, WALK + (l > 2 ? 0 : -6), 0.35), 0.7, WHITE);
      face(out, 'glass', [e(1.2, PLAZA + 0.3, 0.15), e(3.5, PLAZA + 0.3, 0.15), e(3.5, A(19.4), 0.15), e(1.2, A(19.4), 0.15)], d, GLASS);
    }
  }
  // Pavilions on the terraces: red walls under white roofs.
  for (const [ring, z] of [[[[-37, -95], [44, -103], [44, -111.2], [-37, -111.2]], 1], [[[-35, 157.5], [46, 165], [46, 172], [-35, 172]], -1]]) {
    mass(out, 'red', ring, WALK - 0.1, A(40.2), RED, { top: false });
    mass(out, 'steel', ring.map(([x, y], i) => [x + (i % 3 ? 0.7 : -0.7), y + (i < 2 ? z : -0.6 * z) * 0.9]), A(40.2), A(40.8), WHITE, { bottom: detail > 0 });
    void z;
  }
  // Raking masts of the north front; the four at the west carry the board.
  range(6).forEach((i) => {
    const x = -46.6 + 19.8 * i, tall = i < 4;
    if (!detail && i % 3) return;
    bar(out, 'steel', [x, -1.6, -119], [x, tall ? A(68) : A(44), tall ? -107.4 : -112.6], pick(detail, 1.7, 1.5, 1.2, 1.2), WHITE);
  });
  if (near) for (const y of [22.2, 29.3, 36.3]) for (const i of range(6)) { const x = -46.6 + 19.8 * i; bar(out, 'steel', [x, A(y) - 0.4, -112], [x, A(y) - 0.4, -119 + ((A(y) + 1.6) / 65.3) * 11.6], 0.5, WHITE); }
  // Ramps: outer runs fall to the east, inner runs back to the west.
  const X = [-43.4, 54.6];
  for (const i of range(detail ? 5 : 2)) {
    const y = A(36.3) - 7.05 * (detail ? i : i * 3);
    slope(out, [X[0], y], [X[1], Math.max(-0.4, y - 3.6)], 181, 191, detail);
    if (detail && i < 4) slope(out, [X[0], y - 7.05], [X[1], y - 3.6], 173.2, 180.6, detail);
  }
  if (detail) for (const i of range(near ? 11 : 6)) {
    const x = -43.4 + (98 * i) / (near ? 10 : 5);
    bar(out, 'steel', [x, -1.6, 191.4], [x, A(38.6), 191.4], near ? 0.8 : 1, WHITE);
    if (near) bar(out, 'steel', [x, -1.6, 180.8], [x, A(38.6), 180.8], 0.7, WHITE);
  }
  sweep(out, 'steel', [8, 9], [[4, A(33)], [4, WALK]], WHITE2, true);
}

/** A video board over an end; `s` is the way it faces along z. */
function board(out, detail, x0, x1, z, s) {
  const near = detail > 1, y0 = A(41.8), y1 = A(57.6), back = z - 4.4 * s;
  abox(out, 'shade', [x0, y0, Math.min(z, back)], [x1, y1, Math.max(z, back)], DARK, { bottom: true });
  const q = (a, b, y, Y, d, color, slot = 'glass') => face(out, slot, [[a, y, z + d * s], [b, y, z + d * s], [b, Y, z + d * s], [a, Y, z + d * s]], [0, 0, s], color);
  if (!detail) return;
  q(x0 + 0.8, x1 - 0.8, y0 + 2.2, y1 - 0.7, 0.12, SCREEN);
  if (near) {
    q(x0 + 0.8, x1 - 0.8, y0 + 0.4, y0 + 1.7, 0.12, RED, 'red');
    const w = s > 0 ? [x0 + 1.6, x0 + 13] : [x1 - 13, x1 - 1.6];
    q(...w, y0 + 3, y1 - 1.5, 0.22, rgb('3a4c66'));
    q(w[1] === x1 - 1.6 ? x0 + 1.6 : w[1] + 1, w[1] === x1 - 1.6 ? w[0] - 1 : x1 - 1.6, y0 + 3, y1 - 1.5, 0.22, rgb('2f3a4c'));
  }
  // The frame behind it.
  const b = back - 0.5 * s, xs = range(near ? 7 : 4).map((i) => x0 + 0.4 + ((x1 - x0 - 0.8) * i) / (near ? 6 : 3));
  for (const x of xs) bar(out, 'steel', [x, A(40.6), b], [x, y1 + 0.3, b], 0.7, WHITE);
  if (near) {
    for (const y of [y0 + 0.4, (y0 + y1) / 2, y1]) bar(out, 'steel', [x0, y, b], [x1, y, b], 0.6, WHITE);
    for (const i of range(6)) bar(out, 'steel', [xs[i], i % 2 ? y1 : y0, b], [xs[i + 1], i % 2 ? y0 : y1, b], 0.45, WHITE);
    for (const x of xs.filter((_, i) => i % 2 === 0)) { bar(out, 'steel', [x, A(40.6), b - 6 * s], [x, y1 - 4, b], 0.6, WHITE); }
  }
  // The name above it.
  const c = (x0 + x1) / 2, dir = [0, 0, s], u = (x) => c + x * s;
  const tab = [[-13.4, 0.5], [-3.4, 0.5], [-2.6, 5.3], [-14.2, 5.3]];
  face(out, 'red', tab.map(([x, y]) => [u(x), y1 + y, z - 0.6 * s]), dir, RED);
  face(out, 'red', tab.map(([x, y]) => [u(x), y1 + y, z - 0.95 * s]), [0, 0, -s], RED);
  if (!near) return;
  write(out, 'mark', (x, v) => [u(-8.4 + x), y1 + 1.5 + v, z - 0.5 * s], "LEVI'S", 2.7, WHITE, dir, { weight: 0.2, narrow: 0.8 });
  write(out, 'mark', (x, v) => [u(5.6 + x), y1 + 1 + v, z - 0.6 * s], 'STADIUM', 2.6, WHITE, dir, { weight: 0.22, narrow: 0.95 });
  for (const x of [-12, -5, 0, 5.6, 11.4]) bar(out, 'steel', [u(x), y1 - 0.2, z - 1.2 * s], [u(x), y1 + (x < -3 ? 4.6 : 1), z - 1.2 * s], 0.3, WHITE2);
}
/** The round sign in its frame beside a board. */
function roundel(out, detail, x, z, s) {
  const n = detail > 2 ? 24 : 14, ring = (r, d) => range(n).map((i) => { const a = (i / n) * 2 * Math.PI; return [x + r * Math.cos(a), A(45.6) + r * Math.sin(a), z + d * s]; });
  face(out, 'steel', ring(4.4, 0), [0, 0, s], WHITE);
  face(out, 'steel', ring(4.4, -0.4), [0, 0, -s], WHITE2);
  face(out, 'mark', ring(3.7, 0.1), [0, 0, s], RIBBON);
  for (const e of [-10, 0, 10]) bar(out, 'steel', [x + e, A(40.6), z - 1.4 * s], [x + e, A(44.8), z - 1.4 * s], 0.5, WHITE);
  bar(out, 'steel', [x - 10, A(44.6), z - 1.4 * s], [x + 10, A(44.6), z - 1.4 * s], 0.5, WHITE);
}

/** An open stair tower standing off the upper deck: [middle, along], landings on every floor. */
function stairs(out, detail, [x, z], [ax, az]) {
  const F = facade([x, z], [ax, az]), w = 9.2, d = 6;
  if (!detail) return fbox(out, 'steel', F, -w, w, -1.6, A(38), -d, d, WHITE2);
  if (detail < 2) {
    for (const y of detail ? [15.1, 22.2, 29.3, 36.3] : [36.3]) fbox(out, 'steel', F, -w, w, A(y) - 1, A(y), -d, d, WHITE, { bottom: true });
    for (const [u, v] of [[-w, -d], [w, -d], [-w, d], [w, d]]) bar(out, 'steel', F.P(u, -1.6, v), F.P(u, A(38.5), v), 1.1, WHITE);
    return;
  }
  const ys = [15.1, 22.2, 29.3, 36.3].map(A);
  for (const y of ys) for (const s of [-1, 1]) fbox(out, 'steel', F, s < 0 ? -w : w - 4.2, s < 0 ? -w + 4.2 : w, y - 0.6, y + (detail > 2 ? 0 : 1), -d, d, WHITE, { bottom: true });
  const legs = [-w, -w + 4.2, w - 4.2, w];
  for (const u of legs) for (const v of [-d, d]) bar(out, 'steel', F.P(u * (v > 0 ? 1.06 : 1), -1.6, v > 0 ? d + 2.2 : v), F.P(u, A(39.4), v), 0.7, WHITE);
  // Two flights a floor, crossing over between the landings.
  [-0.4, ...ys].slice(0, 4).forEach((y, i) => {
    const Y = ys[i];
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-w + 4, w - 4] : [w - 4, -w + 4], v0 = s < 0 ? -d + 0.4 : 0.6, v1 = v0 + 4.6;
      const q = (u, h, v) => F.P(u, h, v);
      face(out, 'concrete', [q(a, y, v0), q(a, y, v1), q(b, Y, v1), q(b, Y, v0)], UP, DECK);
      face(out, 'steel', [q(a, y - 0.7, v0), q(a, y - 0.7, v1), q(b, Y - 0.7, v1), q(b, Y - 0.7, v0)], DOWN, WHITE2);
      for (const [v, e] of [[v0, -1], [v1, 1]]) face(out, 'steel', [q(a, y - 0.7, v), q(b, Y - 0.7, v), q(b, Y + 0.9, v), q(a, y + 0.9, v)], [F.normal[0] * e, 0, F.normal[1] * e], WHITE);
    }
  });
  if (detail > 2) for (const y of ys) for (const v of [-d, d]) for (const [a, b] of [[-w, -w + 4.2], [w - 4.2, w]]) bar(out, 'steel', F.P(a, y + 1.05, v), F.P(b, y + 1.05, v), 0.22, WHITE);
}

/** The suite tower along the west side. */
const BODY = [[-98.4, -52], [-86, -52], [-86, -57.5], [-62.4, -50], [-75.6, -5], [-75.6, 72], [-62, 112.6], [-84, 120.6], [-84, 116], [-98.4, 116]];
function tower(out, detail) {
  const near = detail > 1;
  const roof = A(48.2), top = A(55.3);
  mass(out, 'steel', BODY, A(25.2), roof, WHITE2, { roof: GRASS, roofSlot: 'turf' });
  mass(out, 'red', [[-96.6, -49.5], [-86, -49.5], [-64.5, -46.2], [-76.4, -5.3], [-76.4, 72.3], [-64, 109.6], [-84, 113.5], [-96.6, 113.5]], -1.6, A(25.2), RED, { top: false });
  const slab = [[-98.4, -52], [-86, -52], [-86, 116], [-98.4, 116]];
  mass(out, 'steel', slab, PLAZA, A(50.6), PANEL, { roof: DECK });
  // The roof of solar panels, held up over the terrace by the frame of the west front.
  abox(out, 'roof', [-99.4, A(54.4), -52.4], [-85.6, top - 0.1, 116.4], WHITE, { bottom: true });
  const strips = pick(detail, 1, 8, 26, 51), run = 168 / strips;
  for (const i of range(strips)) face(out, 'glass', [[-98.7, -51.6 + run * i], [-86.3, -51.6 + run * i], [-86.3, -52.2 + run * (i + 1)], [-98.7, -52.2 + run * (i + 1)]].map(([x, z]) => [x, top + 0.02, z]), UP, SOLAR);
  // West front: seventeen bays, open stairs in four of them and a wall of glass in the middle.
  const W = facade([-98.4, -52], [0, 1]), bay = 168 / 17, u = (i) => bay * i;
  const stair = [0, 5, 11, 16], foot = PLAZA;
  if (!detail) plate(out, 'glass', W, u(6), u(11), foot, A(43), 0.1, GLASS);
  if (detail) {
    for (const i of stair) {
      plate(out, 'shade', W, u(i) + 0.45, u(i + 1) - 0.45, foot, A(50.6), 0.06, SHADOW);
      if (near) for (const k of range(6)) {
        const y = foot + 0.3 + ((A(50.6) - foot) * k) / 6, h = (A(50.6) - foot) / 6;
        fbox(out, 'steel', W, u(i) + 0.4, u(i + 1) - 0.4, y + h - 1.5, y + h - 0.35, 0.02, 0.55, WHITE2, { bottom: true });
        if (detail > 2) { const [a, b] = k % 2 ? [u(i) + 1.4, u(i + 1) - 1.4] : [u(i + 1) - 1.4, u(i) + 1.4]; bar(out, 'steel', W.P(a, y + 0.2, 0.25), W.P(b, y + h - 1.6, 0.25), 0.35, WHITE2); }
      }
    }
    plate(out, 'glass', W, u(6) + 0.4, u(11) - 0.4, foot, A(43), 0.1, GLASS);
    plate(out, 'steel', W, u(6) + 0.4, u(11) - 0.4, A(43), A(47.6), 0.08, rgb('8f9596'));
    plate(out, 'glass', W, u(6) + 0.4, u(11) - 0.4, A(47.6), A(50.8), 0.1, rgb('86a5a3'));
    for (const i of range(18)) {
      if (!near && i % 2 && i !== 5 && i !== 11) continue;
      fbox(out, 'steel', W, Math.max(0, u(i) - 0.5), Math.min(168, u(i) + 0.5), foot, A(54.4), 0, 1, WHITE);
    }
    plate(out, 'red', W, u(2) + 0.6, u(4) - 0.6, A(25), A(43.4), 1.15, detail > 1 ? WHITE : RED);
    plate(out, 'red', W, u(13) + 0.6, u(15) - 0.6, A(25), A(43.4), 1.15, detail > 1 ? WHITE : RED);
  }
  if (near) {
    for (const [a, b] of [[2, 4], [13, 15]]) {
      plate(out, 'red', W, u(a) + 1.4, u(b) - 1.4, A(25.8), A(42.6), 1.25, RED);
      plate(out, 'mark', W, u(a) + 3, u(b) - 3, A(36.4), A(40.4), 1.32, WHITE);
      sign(out, 'red', W, "LEVI'S", (u(a) + u(b)) / 2, A(37.3), 2.3, 1.4, RED, { weight: 0.2 });
      rib2(out, W, u(a) + 0.6, u(b) - 0.6, A(25), A(43.4), 1.15);
    }
    // Joints and slots of the metal walls, the glazing bars, the name.
    for (const [a, b] of [[1, 5], [12, 16]]) for (const i of range((b - a) * 3)) { const v = u(a) + (bay * (i + 1)) / 3; if ((i + 1) % 3) plate(out, 'steel', W, v - 0.14, v + 0.14, foot, A(50.4), 0.07, rgb('9ea3a2')); }
    for (const i of [4, 12]) for (const k of range(6)) for (const h of [0, 1.9]) plate(out, 'shade', W, u(i) + 4, u(i) + 6.8, foot + 2.6 + 5.6 * k + h, foot + 3.5 + 5.6 * k + h, 0.12, SHADOW);
    for (const i of range(detail > 2 ? 14 : 4)) { const v = u(6) + ((u(11) - u(6)) * (i + 1)) / (detail > 2 ? 15 : 5); plate(out, 'steel', W, v - 0.1, v + 0.1, foot, A(43), 0.2, WHITE2); }
    for (const i of range(6)) plate(out, 'steel', W, u(6) + 0.4, u(11) - 0.4, foot + 3.4 + 4 * i, foot + 3.7 + 4 * i, 0.26, WHITE2);
    const c = u(8.5);
    face(out, 'red', [[-14.5, A(42.6)], [-3.4, A(42.6)], [-2.6, A(47.6)], [-15.3, A(47.6)]].map(([x, y]) => W.P(c + x, y, 1.3)), look(W), RED);
    sign(out, 'mark', W, "LEVI'S", c - 8.9, A(43.7), 2.7, 1.4, WHITE, { weight: 0.2, narrow: 0.85 });
    sign(out, 'mark', W, 'STADIUM', c + 7, A(43.7), 2.6, 0.7, WHITE, { weight: 0.22 });
    for (const [a, b] of [[0, 6], [11, 17]]) plate(out, 'steel', W, u(a), u(b), A(50.6), A(51.7), 0.5, WHITE2);
  }
  // The dark glass ends over the plazas and the face toward the pitch.
  for (const [a, b] of [[[-62.4, -50], [-86, -57.5]], [[-84, 120.6], [-62, 112.6]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    plate(out, 'glass', F, 0.3, l - 2.6, A(25.8), A(50.9), 0.15, GLASS2);
    if (!detail) continue;
    fbox(out, 'steel', F, 0, l, A(48.2), A(51.1), -0.6, 0.05, WHITE2);
    if (near) for (const i of range(detail > 2 ? 14 : 7)) { const v = 0.3 + ((l - 2.9) * i) / (detail > 2 ? 13 : 6); fbox(out, 'steel', F, v - 0.09, v + 0.09, A(25.6), A(51), 0.1, 0.4, WHITE2); }
    plate(out, 'red', F, l - 2.5, l, A(25.2), A(50.9), 0.12, RED);
    fbox(out, 'steel', F, -0.4, l + 0.4, A(24.2), A(25.6), -7, 0.5, WHITE, { bottom: true });
    if (near) for (const v of [1, l / 3, (2 * l) / 3, l - 2]) bar(out, 'steel', F.P(v, PLAZA, -0.8), F.P(v, A(24.4), -0.8), 0.7, WHITE);
  }
  const line = [[-62, 112.6], [-75.6, 72], [-75.6, -5], [-62.4, -50]];
  range(3).forEach((i) => {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    fbox(out, 'steel', F, 0, l, A(46.4), A(51), -1, 0.7, detail ? RED : WHITE2, { bottom: true });
    if (!detail) return plate(out, 'glass', F, 0.2, l - 0.2, A(26), A(46.4), 0.1, GLASS2);
    const floors = [25.4, 29.4, 33.6, 37.8, 42.2].map(A);
    floors.forEach((y, k) => {
      const Y = k < 4 ? floors[k + 1] - 0.9 : A(46.4);
      plate(out, 'glass', F, 0.2, l - 0.2, y, Y, 0.1, k === 3 ? GLASS2 : k === 4 ? SHADOW : GLASS);
      if (k < 4) fbox(out, 'steel', F, 0, l, Y, Y + 0.9, 0, near ? 1.4 - k * 0.2 : 1, WHITE, { bottom: true });
      if (near) for (const j of range(Math.round(l / (detail > 2 ? 4.4 : 9)))) { const s = detail > 2 ? 4.4 : 9, v = (j + 0.5) * (l / Math.round(l / s)); plate(out, 'steel', F, v - 0.16, v + 0.16, y, Y, 0.2, WHITE2); }
    });
    if (near) { plate(out, 'mark', F, 1, l - 1, A(50), A(50.4), 0.78, WHITE); if (i === 1) sign(out, 'mark', F, "LEVI'S STADIUM", l / 2, A(47.3), 1.9, 0.8, WHITE, { weight: 0.18 }); }
  });
  if (near) for (const z of [-30, 2, 34, 66, 98]) face(out, 'mark', [[-85.6, z], [-85.6, z + 1.8], [-77.5, z + 6], [-77.5, z + 4.2]].map(([x, y]) => [x, roof + 0.05, y]), UP, DECK);
}
/** The edges of a banner standing off a wall. */
const rib2 = (out, F, a, b, y, Y, d) => { for (const [u, s] of [[a, -1], [b, 1]]) face(out, 'steel', [F.P(u, y, 0), F.P(u, y, d), F.P(u, Y, d), F.P(u, Y, 0)], [0, 0, s], WHITE2); face(out, 'steel', [F.P(a, Y, 0), F.P(b, Y, 0), F.P(b, Y, d), F.P(a, Y, d)], UP, WHITE2); };

/** The raised plazas at the open corners, their broad stairs, and the gallery under the west front. */
const NORTH = [[-106, -62], [-85, -62], [-82, -68], [-55, -95], [-49.5, -95], [-49.5, -116], [-46.6, -116], [-46, -112], [-31.3, -62], [-52, -43.4], [-62, -47], [-86, -51], [-106, -51]];
const SOUTH = [[-106, 115], [-86, 115], [-61, 111], [-50.9, 106.6], [-29.6, 124.8], [-43.5, 173], [-44, 177], [-49, 177], [-49, 163], [-55, 157], [-82, 130], [-88, 123.6], [-106, 123.6]];
function plaza(out, detail) {
  const near = detail > 1, edge = (ring, skip = []) => ring.forEach((a, i) => {
    if (skip.includes(i)) return;
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Rings run clockwise seen from above, so their outside is on the left.
    const F = facade(b, [(a[0] - b[0]) / l, (a[1] - b[1]) / l]), s = F.normal[0] * (a[1] - b[1]) - F.normal[1] * (a[0] - b[0]);
    void s;
    fbox(out, 'steel', F, 0, l, PLAZA - 0.9, PLAZA + 1.1, -0.25, 0.12, WHITE);
  });
  for (const [ring, skip, base] of [[NORTH, [2, 6, 7, 8, 9, 10, 11], [[-94, -56], [-79, -60], [-54, -88], [-50, -90], [-33, -62], [-52, -46], [-70, -47]]], [SOUTH, [0, 1, 2, 3, 4, 5, 9], [[-94, 118], [-70, 113], [-52, 109], [-32, 126], [-45, 168], [-51, 158], [-79, 127]]]]) {
    mass(out, 'concrete', ring, PLAZA - 0.9, PLAZA, CONC, { roof: DECK, bottom: true });
    mass(out, 'red', base, -1.6, PLAZA - 0.9, RED, { top: false });
    if (near) edge(ring, skip);
  }
  abox(out, 'concrete', [-106, PLAZA - 0.9, -52], [-98, PLAZA, 116], DECK, { bottom: true });
  mass(out, 'red', [[-98.4, -51], [-96, -51], [-96, 115], [-98.4, 115]], -1.6, PLAZA - 0.9, detail ? SHADOW : RED, { top: false });
  const G = facade([-106, -62], [0, 1]);
  if (near) fbox(out, 'steel', G, 0, 185.6, PLAZA - 1, PLAZA + 1.1, -0.25, 0.15, WHITE);
  if (detail) for (const i of range(near ? 18 : 9)) {
    const z = -52 + (168 * i) / (near ? 17 : 8);
    bar(out, 'steel', [-105.4, -1.6, z], [-105.4, PLAZA - 0.8, z], near ? 0.8 : 1, WHITE);
    if (near && i < 17) bar(out, 'steel', [-109.2, A(8), z], [-98.6, A(27), z], 0.36, WHITE);
    if (near && i < 17) bar(out, 'steel', [-109.2, -1.6, z], [-109.2, A(8.3), z], 0.6, WHITE);
  }
  // Two flights at each corner on either side of a tilted board.
  for (const s of [-1, 1]) {
    const o = s < 0 ? [-82, -68] : [-82, 130], d = [-0.7071, 0.7071 * s], t = [0.7071, 0.7071 * s];
    const q = (a, b, y) => [o[0] + t[0] * a + d[0] * b, y, o[1] + t[1] * a + d[1] * b];
    const steps = pick(detail, 1, 1, 9, 18), L = 25.5;
    for (const [a, b] of [[0, 13], [25, 38]]) {
      if (steps === 1) face(out, 'concrete', [q(a, 0, PLAZA), q(b, 0, PLAZA), q(b, L, 0.1), q(a, L, 0.1)], UP, DECK);
      else for (const i of range(steps)) {
        const y = PLAZA + ((0.3 - PLAZA) * i) / steps, Y = PLAZA + ((0.3 - PLAZA) * (i + 1)) / steps, u = (L * i) / steps, v = (L * (i + 1)) / steps;
        face(out, 'concrete', [q(a, u, y), q(b, u, y), q(b, v, y), q(a, v, y)], UP, DECK);
        face(out, 'concrete', [q(a, v, y), q(b, v, y), q(b, v, Y), q(a, v, Y)], [d[0], 0, d[1]], CONC);
      }
      face(out, 'concrete', [q(a, L, -1.4), q(b, L, -1.4), q(b, L, 0.35), q(a, L, 0.35)], [d[0], 0, d[1]], CONC);
      for (const [c, e] of [[a, -1], [b, 1]]) {
        face(out, 'red', [q(c, 0, -1.4), q(c, L, -1.4), q(c, L, 0.9), q(c, 0, PLAZA + 0.9)], [t[0] * e, 0, t[1] * e], RED);
        if (near) for (const y of [0.95, 1.5]) bar(out, 'steel', q(c, 0, PLAZA + y - 0.4), q(c, L, y - 0.1), 0.2, WHITE);
      }
    }
    const B = [q(14.6, 16, A(15.6)), q(23.4, 16, A(15.6)), q(23.4, -5, A(18.4)), q(14.6, -5, A(18.4))];
    face(out, 'glass', B, UP, near ? SCREEN : GLASS2);
    if (!detail) continue;
    face(out, 'steel', B.map(([x, y, z]) => [x, y - 0.7, z]), DOWN, WHITE2);
    B.forEach((a, i) => { const b = B[(i + 1) % 4], e = [[...d], [...t], d.map((v) => -v), t.map((v) => -v)][i]; face(out, 'steel', [a, b, b.map((v, k) => (k === 1 ? v - 0.7 : v)), a.map((v, k) => (k === 1 ? v - 0.7 : v))], [e[0], 0, e[1]], WHITE); });
    if (near) {
      face(out, 'mark', [q(16.4, 13.4, A(15.95) + 0.1), q(21.6, 13.4, A(15.95) + 0.1), q(21.6, -2.4, A(18.05) + 0.1), q(16.4, -2.4, A(18.05) + 0.1)], UP, RIBBON);
      for (const [a, b] of [[15.4, 14], [22.6, 14]]) bar(out, 'steel', q(a, b, -1.4), q(a, b, A(15.2)), 0.6, WHITE);
      for (const a of [15.4, 22.6]) bar(out, 'steel', q(a, -3.5, PLAZA), q(a, -3.5, A(17.6)), 0.5, WHITE);
    }
    // A pavilion on the plaza.
    if (detail) { const c = s < 0 ? [-53, -66.6] : [-54, 131], K = facade(c, t); fbox(out, 'steel', K, -4.6, 4.6, PLAZA, PLAZA + 3.1, -5, 5, WHITE); }
  }
}

/** The pitch. */
function field(out, detail) {
  const inner = RING.map((c) => c[0]);
  const flatten = (slot, pts, y, color) => face(out, slot, pts.map(([x, z]) => [x, y, z]), UP, color);
  flatten('turf', inner, 0.32, detail ? TURF : TURF2);
  if (!detail) return;
  const X = [4.7 - 24.4, 4.7 + 24.4], Z = [30 - 54.9, 30 + 54.9], y = 0.38;
  if (detail > 1) for (const i of range(10)) flatten('turf', [[X[0], Z[0] + 9.15 + 9.15 * i], [X[1], Z[0] + 9.15 + 9.15 * i], [X[1], Z[0] + 9.15 + 9.15 * i + 4.57], [X[0], Z[0] + 9.15 + 9.15 * i + 4.57]], y, TURF2);
  // The white border.
  for (const s of [0, 1]) {
    const x = X[s], o = s ? 1.8 : -1.8, z = Z[s];
    flatten('mark', [[x, Z[0] - 1.8], [x + o, Z[0] - 1.8], [x + o, Z[1] + 1.8], [x, Z[1] + 1.8]], y + 0.05, CHALK);
    flatten('mark', [[X[0], z], [X[1], z], [X[1], z + o], [X[0], z + o]], y + 0.05, CHALK);
  }
  // Goal lines and a line every five yards; from the district level on, wide enough to be seen from the air.
  for (const i of range(21)) { const z = Z[0] + 9.15 + 4.572 * i, w = i % 20 ? 0.2 : 0.32; flatten('mark', [[X[0], z - w], [X[1], z - w], [X[1], z + w], [X[0], z + w]], y + 0.06, CHALK); }
  const oval = (r, h, c) => flatten('red', range(20).map((i) => [4.7 + r * 0.62 * Math.cos((i / 20) * 2 * Math.PI), 30 + r * Math.sin((i / 20) * 2 * Math.PI)]), h, c);
  oval(6.4, y + 0.1, RED);
  if (detail < 3) return;
  oval(5.6, y + 0.14, CHALK), oval(5.2, y + 0.18, RED);
  // Goals: a gooseneck post, a crossbar and two uprights.
  for (const [z, s] of [[Z[0] - 0.6, -1], [Z[1] + 0.6, 1]]) {
    const g = rgb('d8b23a');
    bar(out, 'steel', [4.7, 0.2, z + 2 * s], [4.7, 3.4, z + 0.6 * s], 0.24, g);
    bar(out, 'steel', [4.7 - 2.82, 3.4, z + 0.4 * s], [4.7 + 2.82, 3.4, z + 0.4 * s], 0.2, g);
    for (const e of [-2.82, 2.82]) bar(out, 'steel', [4.7 + e, 3.4, z + 0.4 * s], [4.7 + e, 13.5, z + 0.4 * s], 0.2, g);
  }
  // The four tunnels and the benches along the sides.
  for (const f of [1.45, 3.5, 7.5, 9.5]) { const o = outOf(f), q = P(f, 0, 0), F = facade([q[0] - o[0] * 0.15, q[2] - o[2] * 0.15], [o[2], -o[0]]); face(out, 'shade', [F.P(-2.2, 0.35, 0), F.P(2.2, 0.35, 0), F.P(2.2, 3.4, 0), F.P(-2.2, 3.4, 0)], o.map((v) => -v), DARK); }
}

const build = (out, detail) =>
  folded((o) => {
    field(o, detail);
    stands(o, detail);
    outside(o, detail);
    ends(o, detail);
    board(o, detail, -46.6, 14, -102, 1);
    board(o, detail, -44, 16.6, 163, -1);
    if (detail) { roundel(o, detail, 33, -103.4, 1); roundel(o, detail, 35.5, 164.4, -1); }
    const k = Math.hypot(48.4, 40), a = [48.4 / k, 40 / k];
    stairs(o, detail, [70, -112.8], a);
    stairs(o, detail, [99.5, -89.8], a);
    stairs(o, detail, [86, 160.4], [-46 / 62, 41.5 / 62]);
    tower(o, detail);
    plaza(o, detail);
  })(out);
const skyline = (out) => build(out, 0);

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


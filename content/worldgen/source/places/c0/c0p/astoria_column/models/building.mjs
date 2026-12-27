/**
 * The Astoria Column on Coxcomb Hill, Astoria, Oregon (Waldo S. Litchfield, architect; frieze by Attilio Pusterla, 1926): a concrete column 125 feet
 * high round which a painted and engraved frieze climbs in thirteen turns, with a square gallery and a small glazed lantern on top.
 *
 * Frame (footprint.json): the origin is the middle of the plinth, +Z looks out through the door (west-south-west) along the front walk.
 * Y = 0 is the paving round the column, 182.1 m above sea level.
 *
 * The frieze: `line(i, a)` is the height of the dark lettered band of turn i at the angle a (0 over the door, positive to the right as a visitor
 * sees it). `P(i, s, v, d)` puts a point of a picture on the shaft: s metres to the right of the line over the door, v metres above that band.
 * The pictures over the door follow photographs; those round the sides and back repeat the same subjects.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

export const surfaces = {
  shaft: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  picture: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const CREAM = rgb('e8dfc6'),
  SHADE = rgb('b9b49b'),
  SAND = rgb('c6a378'),
  TAN = rgb('b38f66'),
  EARTH = rgb('8a684a'),
  BROWN = rgb('654a36'),
  DARK = rgb('45332a'),
  GOLD = rgb('c79c55'),
  CHALK = rgb('dcd6c8'),
  SKIN = rgb('a97c58'),
  LEAF = rgb('cbbda6'),
  VEIN = rgb('96795f'),
  OCHRE = rgb('c79a49'),
  DOOR = rgb('b0733c'),
  GREEN = rgb('3f5a4c'),
  PANE = rgb('a9b9bd'),
  IRON = rgb('4b4a45'),
  GRANITE = rgb('9c9c98'),
  PAVE = rgb('9ea2a5'),
  JOINT = rgb('92969a'),
  BENCH = rgb('55585a'),
  HEDGE = rgb('5c6636'),
  FLAME = rgb('cdb45c');
const OVER = ['glass', 'picture', 'stone', 'shaft'];

const Y0 = 5.5,
  Y1 = 31.3; // the shaft, from the wreath to the neck
const radius = (y) => 2.05 - (0.33 * (y - Y0)) / (Y1 - Y0);
const RISE = 2,
  TURN = 2 * Math.PI,
  MEAN = 1.9;
const line = (i, a) => 6.72 + RISE * (i + a / TURN);
/** Set for each level: how far the painted shapes stand off the shaft, as a share of the drawn depths. */
let relief = 1;
const on = (a, y, d) => [Math.sin(a) * (radius(y) + d), y, Math.cos(a) * (radius(y) + d)];
const P = (i, s, v, d) => on(s / MEAN, Math.min(Y1 - 0.02, line(i, s / MEAN) + 0.16 + v), 0.05 + (d - 0.05) * relief);
const outward2 = (s) => [Math.sin(s / MEAN), 0, Math.cos(s / MEAN)];
/** A steady scatter of numbers from 0 to 1. */
const chance = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** A shape on the frieze given by samples [s, low, high]. */
function shape(out, i, samples, d, color) {
  for (let k = 0; k + 1 < samples.length; k++) {
    const [a, b] = [samples[k], samples[k + 1]];
    if (a[2] - a[1] < 1e-3 && b[2] - b[1] < 1e-3) continue;
    warp(out, 'picture', [P(i, a[0], a[1], d), P(i, b[0], b[1], d), P(i, b[0], b[2], d), P(i, a[0], a[2], d)], outward2((a[0] + b[0]) / 2), color);
  }
}
/** A flat convex figure on the frieze from its corners [s, v]. */
const patch = (out, i, pts, d, color) => fan(out, 'picture', pts.map(([s, v]) => P(i, s, v, d)), color);
const disc = (out, i, s, v, r, d, color, n = 12, squash = 1) => patch(out, i, range(n).map((k) => { const a = ((k + 0.5) / n) * TURN; return [s + r * Math.cos(a), v + r * squash * Math.sin(a)]; }), d, color);

const fir = (out, i, s, v, h, color) => { for (const [a, b, w] of [[0.12, 0.55, 0.24], [0.4, 0.8, 0.18], [0.66, 1, 0.12]]) patch(out, i, [[s - w * h, v + a * h], [s + w * h, v + a * h], [s, v + b * h]], 0.07, color); };
const trunk = (out, i, s, w, h, color) => patch(out, i, [[s - w, 0], [s + w, 0], [s + w * 0.6, h], [s - w * 0.6, h]], 0.07, color);
function person(out, i, s, v, h, color, fine) {
  patch(out, i, [[s - 0.13 * h, v], [s + 0.15 * h, v], [s + 0.17 * h, v + 0.6 * h], [s + 0.1 * h, v + 0.8 * h], [s - 0.1 * h, v + 0.8 * h], [s - 0.16 * h, v + 0.58 * h]], 0.11, color);
  if (fine) disc(out, i, s, v + 0.9 * h, 0.095 * h, 0.11, SKIN, 6);
}
function ship(out, i, s, v, k, sail, fine) {
  shape(out, i, [[s - 0.95 * k, v + 0.28 * k, v + 0.62 * k], [s - 0.8 * k, v + 0.08 * k, v + 0.6 * k], [s - 0.4 * k, v, v + 0.46 * k], [s + 0.1 * k, v, v + 0.42 * k], [s + 0.6 * k, v + 0.06 * k, v + 0.46 * k], [s + 0.9 * k, v + 0.38 * k, v + 0.54 * k]], 0.1, DARK);
  for (const [m, h] of [[-0.55, 1.25], [-0.02, 1.45], [0.48, 1.3]]) {
    patch(out, i, [[s + (m - 0.03) * k, v + 0.4 * k], [s + (m + 0.03) * k, v + 0.4 * k], [s + (m + 0.02) * k, v + h * k], [s + (m - 0.02) * k, v + h * k]], 0.1, DARK);
    for (const [a, b, w] of fine ? [[0.55, 0.86, 0.21], [0.9, 1.18, 0.16]] : [[0.55, 1.18, 0.2]]) patch(out, i, [[s + (m - w) * k, v + a * k], [s + (m + w) * k, v + a * k], [s + (m + w * 0.8) * k, v + b * k * (h / 1.3)], [s + (m - w * 0.8) * k, v + b * k * (h / 1.3)]], 0.14, sail);
  }
  patch(out, i, [[s + 0.55 * k, v + 0.62 * k], [s + 1.25 * k, v + 0.72 * k], [s + 0.56 * k, v + 1.2 * k]], 0.12, sail);
}
const canoe = (out, i, s, v, k, color = DARK) => shape(out, i, [[s - 0.6 * k, v + 0.2 * k, v + 0.26 * k], [s - 0.35 * k, v + 0.02 * k, v + 0.17 * k], [s + 0.3 * k, v, v + 0.15 * k], [s + 0.7 * k, v + 0.26 * k, v + 0.34 * k]], 0.1, color);
function wagon(out, i, s, v, fine) {
  shape(out, i, [[s - 0.5, v + 0.42, v + 0.75], [s - 0.36, v + 0.4, v + 0.95], [s + 0.36, v + 0.4, v + 0.95], [s + 0.52, v + 0.42, v + 0.78]], 0.1, CHALK);
  patch(out, i, [[s - 0.45, v + 0.26], [s + 0.45, v + 0.26], [s + 0.5, v + 0.42], [s - 0.48, v + 0.42]], 0.1, DARK);
  for (const x of [-0.3, 0.32]) { disc(out, i, s + x, v + 0.2, 0.2, 0.13, DARK, 10); if (fine) disc(out, i, s + x, v + 0.2, 0.12, 0.16, TAN, 8); }
  for (const x of [0.85, 1.3]) shape(out, i, [[s + x - 0.2, v + 0.02, v + 0.46], [s + x - 0.1, v + 0.2, v + 0.48], [s + x + 0.1, v + 0.2, v + 0.46], [s + x + 0.17, v + 0.02, v + 0.5], [s + x + 0.3, v + 0.3, v + 0.5]], 0.1, BROWN);
}
/** A cabin of logs with its gable roof. */
function cabin(out, i, s, v, w, fine) {
  shape(out, i, [[s - w, v, v + 0.62], [s, v, v + 0.64], [s + w, v, v + 0.62]], 0.08, EARTH);
  if (fine) for (const k of range(4)) shape(out, i, [[s - w, v + 0.1 + k * 0.15, v + 0.14 + k * 0.15], [s, v + 0.1 + k * 0.15, v + 0.14 + k * 0.15], [s + w, v + 0.1 + k * 0.15, v + 0.14 + k * 0.15]], 0.12, DARK);
  shape(out, i, [[s - w - 0.12, v + 0.6, v + 0.66], [s - w + 0.12, v + 0.6, v + 0.96], [s + w - 0.12, v + 0.6, v + 0.96], [s + w + 0.12, v + 0.6, v + 0.66]], 0.12, BROWN);
  patch(out, i, [[s - 0.12, v], [s + 0.14, v], [s + 0.14, v + 0.46], [s - 0.12, v + 0.46]], 0.13, DARK);
}
/** A portrait in a white ring. */
function portrait(out, i, s, v, r, fine) {
  disc(out, i, s, v, r, 0.15, CHALK, fine ? 20 : 12);
  disc(out, i, s, v, r * 0.72, 0.18, BROWN, fine ? 16 : 10);
  patch(out, i, [[s - 0.46 * r, v - 0.52 * r], [s + 0.46 * r, v - 0.52 * r], [s + 0.3 * r, v - 0.16 * r], [s - 0.3 * r, v - 0.16 * r]], 0.21, CHALK);
  disc(out, i, s, v + 0.12 * r, 0.27 * r, 0.21, LEAF, 8, 1.2);
}
/** A white tablet with its words. */
function tablet(out, i, s, v, w, h, words, size, fine) {
  shape(out, i, [[s - w, v - h, v + h], [s, v - h, v + h], [s + w, v - h, v + h]], 0.15, CHALK);
  for (const y of [-1, 1]) patch(out, i, y < 0 ? [[s - w * 0.4, v - h - 0.12], [s + w * 0.4, v - h - 0.12], [s + w * 0.62, v - h], [s - w * 0.62, v - h]] : [[s - w * 0.62, v + h], [s + w * 0.62, v + h], [s + w * 0.3, v + h + 0.14], [s - w * 0.3, v + h + 0.14]], 0.15, LEAF);
  if (fine) words.forEach((t, k) => letters(out, i, s, v + (((words.length - 1) / 2 - k) * size * 1.5) - size / 2, t, size, DARK, 0.19));
}
const letters = (out, i, s, v, text, size, color, d) => write(out, 'picture', (x, y) => P(i, s + x, v + y, d), text, size, color, outward2(s), { weight: 0.15 });

/** What stands over the door, turn by turn, from photographs. */
Object.assign(GLYPH, { 2: '0516 1636 3645 4544 4400 0040', 7: '0646 4610', 9: '4434 3313 1304 0405 0516 1636 3645 4541 4130 3010' });
const FRONT = [
  (o, i, f) => { ship(o, i, 0.05, 0.45, 0.78, CHALK, f); for (const [s, v, k] of [[-1.55, 0.62, 0.4], [-1.25, 0.36, 0.5], [-0.95, 0.2, 0.6]]) canoe(o, i, s, v, k); person(o, i, 1.55, 0.1, 1.05, BROWN, f); shape(o, i, [[0.9, 1.05, 1.1], [1.4, 1.05, 1.28], [2, 1.05, 1.2]], 0.05, EARTH); },
  (o, i, f) => { for (const s of [-1.6, -0.95, 0.85, 1.12, 1.35, 1.85]) trunk(o, i, s, 0.09, 1.6, DARK); medal(o, i, -0.2, 0.78, f); shape(o, i, [[1, 0.12, 0.62], [1.12, 0.36, 0.7], [1.45, 0.38, 0.68], [1.56, 0.1, 0.86], [1.74, 0.72, 1.02]], 0.13, SKIN); person(o, i, -1.3, 0.05, 0.75, SKIN, f); },
  (o, i, f) => { shape(o, i, [[-1.9, 0.4, 0.9], [-1.4, 0.4, 1.15], [-1, 0.4, 0.75]], 0.05, EARTH); for (const [s, h] of [[0.75, 1], [1.02, 1.15], [1.3, 1.1], [1.62, 1.3], [1.95, 0.8], [-1.6, 0.8]]) person(o, i, s, 0.08, h, s > 1.5 ? SKIN : BROWN, f); quatrefoil(o, i, -0.2, 0.62, f); },
  (o, i, f) => { canoe(o, i, -0.75, 0.42, 1.5, BROWN); person(o, i, -0.7, 0.5, 0.62, SKIN, f); person(o, i, -1.4, 0.45, 0.6, BROWN, f); shape(o, i, [[-1.9, 0, 0.34], [-1.2, 0, 0.16], [0.3, 0, 0.3], [0.7, 0, 0.62], [1.3, 0, 0.74], [1.9, 0, 0.6]], 0.08, DARK); patch(o, i, [[0.72, 0.56], [1.02, 0.6], [0.9, 1.05], [0.78, 0.86]], 0.13, FLAME); shape(o, i, [[0.95, 1.05, 1.2], [1.3, 0.95, 1.5], [1.8, 1.1, 1.62]], 0.1, CHALK); patch(o, i, [[1, 0.74], [1.55, 0.74], [1.62, 1], [0.95, 1]], 0.14, DARK); },
  (o, i, f) => { cabin(o, i, 0.75, 0.55, 0.78, f); for (const k of range(f ? 7 : 3)) fir(o, i, -1.95 + k * (f ? 0.27 : 0.6), 0.75, 0.62, DARK); shape(o, i, [[-1.05, 0, 0.72], [-0.55, 0, 0.76], [0.15, 0, 0.7]], 0.07, BROWN); tablet(o, i, -0.2, 0.82, 0.56, 0.3, ['FORT', 'CLATSOP'], 0.17, f); for (const s of [0.65, 1.2, 1.55]) person(o, i, s, 0.02, 0.72, DARK, f); person(o, i, -1.55, 0.05, 0.9, SKIN, f); },
  (o, i, f) => { shape(o, i, [[0.1, 0.7, 0.98], [0.7, 0.5, 0.82], [1.4, 0.42, 0.76], [1.95, 0.55, 0.8]], 0.1, EARTH); for (const s of [0.5, 1.4, 1.85]) person(o, i, s, 0.3, 0.6, SKIN, f); disc(o, i, -0.72, 0.6, 0.25, 0.14, CHALK, 12); if (f) disc(o, i, -0.72, 0.6, 0.12, 0.18, DARK, 8); shape(o, i, [[-0.42, 0.45, 0.85], [-0.3, 0.42, 1.12], [-0.05, 0.4, 0.8], [0.05, 0.5, 0.6]], 0.13, CHALK); person(o, i, -1.4, 0.05, 0.6, SKIN, f); for (const s of [-1.8, -1, 1.1, 1.7]) trunk(o, i, s, 0.06, 1.55, BROWN); },
  (o, i, f) => { for (const s of [-1.75, -1.4, -1, 0.75, 1.02, 1.35, 1.7]) person(o, i, s, 0.1, 0.95, chance(s * 7 + i) > 0.5 ? BROWN : EARTH, f); medal(o, i, -0.2, 0.78, f, true); canoe(o, i, -1.4, 0.05, 0.9); },
  (o, i, f) => { shape(o, i, [[-1.1, 0.1, 0.42], [-0.4, 0.1, 0.5], [0.4, 0.1, 0.46], [1.1, 0.1, 0.4]], 0.08, DARK); shape(o, i, [[0.2, 0.4, 0.52], [0.7, 0.75, 0.9], [1.2, 1.15, 1.3]], 0.1, BROWN); for (const s of [-0.7, -0.2, 0.25, 0.7, 1.4]) person(o, i, s, 0.42, 0.7, BROWN, f); shape(o, i, [[-1.9, 0.2, 0.9], [-1.5, 0.2, 0.6], [-1.2, 0.2, 0.3]], 0.05, EARTH); },
  (o, i, f) => { for (const [s, h] of [[0.6, 0.9], [0.95, 1.05], [1.5, 1.3], [-1.6, 0.8]]) person(o, i, s, 0.08, h, BROWN, f); shape(o, i, [[-1.9, 0.5, 0.9], [-1.3, 0.55, 1.2], [-0.8, 0.6, 0.95]], 0.05, EARTH); tablet(o, i, -0.2, 0.82, 0.36, 0.56, ['ACROSS', 'THE', 'DIVIDE', 'JANUARY', '1812'], 0.1, f); },
  (o, i, f) => { ship(o, i, -0.35, 0.55, 0.62, BROWN, f); shape(o, i, [[-0.9, 1, 1.35], [-0.4, 1, 1.6], [0.1, 1.02, 1.45], [0.4, 1.05, 1.2]], 0.16, EARTH); person(o, i, -1.35, 0.1, 0.85, DARK, f); shape(o, i, [[-1.9, 0, 0.35], [-1.3, 0, 0.12], [1, 0, 0.1], [1.9, 0, 0.5]], 0.06, BROWN); canoe(o, i, 0.55, 0.35, 0.4); },
  (o, i, f) => { shape(o, i, [[0.62, 0.15, 0.2], [0.95, 0.15, 1.45], [1.25, 0.15, 0.7]], 0.1, BROWN); for (const s of [0.82, 1.06]) patch(o, i, [[s - 0.05, 0.2], [s + 0.05, 0.2], [s + 0.02, 1.2]], 0.14, CHALK); canoe(o, i, -1.35, 0.4, 0.8); tablet(o, i, -0.15, 0.72, 0.5, 0.56, f ? ['NORTHWEST', 'COMPANY'] : [], 0.11, f); if (f) disc(o, i, -0.15, 1.12, 0.17, 0.19, EARTH, 8); for (const s of [1.5, 1.8]) person(o, i, s, 0.1, 0.9, DARK, f); },
  (o, i, f) => { ship(o, i, -0.2, 0.4, 0.72, BROWN, f); canoe(o, i, 0.85, 0.42, 0.7); shape(o, i, [[0.6, 0.95, 1], [1.2, 0.95, 1.25], [1.9, 0.95, 1.15]], 0.05, EARTH); },
  (o, i, f) => { seal(o, i, -0.1, -0.05, f); shape(o, i, [[0.62, -0.02, 0.22], [0.7, -0.02, 0.3], [1.5, -0.02, 0.28]], 0.1, DARK); shape(o, i, [[-1.5, 0.05, 0.3], [-1.3, 0.05, 0.45], [-0.95, 0.05, 0.4]], 0.1, CHALK); },
];
function medal(out, i, s, v, fine, round = false) {
  if (!round) shape(out, i, [[s - 0.58, v - 0.42, v + 0.42], [s, v - 0.56, v + 0.56], [s + 0.58, v - 0.42, v + 0.42]], 0.13, LEAF);
  else patch(out, i, [[s - 0.18, v - 0.85], [s + 0.18, v - 0.85], [s + 0.3, v - 0.4], [s - 0.3, v - 0.4]], 0.13, LEAF);
  portrait(out, i, s, v, 0.55, fine);
}
function quatrefoil(out, i, s, v, fine) {
  shape(out, i, [[s - 0.75, v - 0.1, v + 0.15], [s, v - 0.62, v + 1], [s + 0.75, v - 0.1, v + 0.15]], 0.11, LEAF);
  for (const [x, y] of [[0, 0.68], [-0.52, 0.12], [0.52, 0.12]]) portrait(out, i, s + x, v + y, 0.4, fine);
  patch(out, i, [[s, v - 0.55], [s + 0.24, v - 0.34], [s + 0.24, v + 0.14], [s - 0.24, v + 0.14], [s - 0.24, v - 0.34]], 0.2, CHALK);
  if (fine) for (const x of [-0.15, 0, 0.15]) patch(out, i, [[s + x - 0.035, v - 0.38], [s + x + 0.035, v - 0.38], [s + x + 0.035, v + 0.02], [s + x - 0.035, v + 0.02]], 0.24, EARTH);
}
function seal(out, i, s, v, fine) {
  disc(out, i, s, v, 0.56, 0.15, CHALK, fine ? 20 : 12);
  patch(out, i, [[s, v - 0.38], [s + 0.3, v - 0.16], [s + 0.32, v + 0.22], [s - 0.32, v + 0.22], [s - 0.3, v - 0.16]], 0.18, EARTH);
  if (fine) shape(out, i, [[s - 0.24, v - 0.02, v + 0.04], [s + 0.24, v - 0.02, v + 0.04]], 0.21, CHALK);
}
/** Turns with open water and sky over the door; the others are woods and crowds. */
const LIGHT = [0, 3, 7, 9, 11];
const WORDS = ['OF THE WEST MAY 11 1792', 'LT BROUGHTON NAMES MT HOOD', 'INDIANS GREET', 'THEY OBTAIN SALT', 'CLATSOP ESTABLISHED DECEMBER', 'INDIAN FISHING', 'TONQUIN SAILS', 'MOUTH OF COLUMBIA', 'ACROSS THE DIVIDE', 'FIRST OVERLAND'];

/** The shaft itself: a spiral of dark band, ground, distance and sky, colored cell by cell. */
function shaft(out, detail) {
  const n = [8, 16, 24, 36][detail],
    rows = [[-0.16, 0.16, 0], [0.16, 0.62, 1], [0.62, 1.22, 2], [1.22, RISE - 0.16, 3]];
  const tone = (i, k, row) => {
    if (!row) return DARK;
    const a = (((k + 0.5) / n) * 2 - 1) * Math.PI,
      open = Math.abs(a) < 1.1 ? LIGHT.includes(i) : chance(i * 9.1 + Math.floor((a + 4) * 1.3) * 4.7) > (LIGHT.includes(i) ? 0.25 : 0.68),
      f = chance(i * 13.7 + Math.floor((a + 4) * 1.9) * 3.1 + row * 5.3);
    if (row === 1) return mix(open ? TAN : BROWN, EARTH, f * 0.8);
    if (row === 2) return mix(open ? SAND : EARTH, TAN, f * 0.8);
    return mix(open ? SAND : BROWN, open ? TAN : EARTH, f);
  };
  const foot = Y0 + 0.36;
  lathe(out, 'shaft', [0, 0], [[Y0, radius(Y0), radius(Y0)], [foot, radius(foot), radius(foot)]], n, DARK, { capTop: false });
  const cell = (a, b, lo, hi, color) => {
    const c = (y) => Math.max(foot, Math.min(Y1, y)),
      [p, q, r, s] = [c(lo(a)), c(lo(b)), c(hi(b)), c(hi(a))];
    if (r - q < 1e-3 && s - p < 1e-3) return;
    warp(out, 'shaft', [on(a, p, 0), on(b, q, 0), on(b, r, 0), on(a, s, 0)], [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)], color);
  };
  const zones = detail > 1 ? rows : detail ? [[-0.16, 0.16, 0], [0.16, 0.9, 1], [0.9, RISE - 0.16, 3]] : [[-0.2, 0.35, 0], [0.35, RISE - 0.2, 2]];
  for (const k of range(n)) {
    const a = ((k / n) * 2 - 1) * Math.PI, b = (((k + 1) / n) * 2 - 1) * Math.PI;
    for (const i of range(14)) for (const [lo, hi, row] of zones) cell(a, b, (t) => line(i - 1, t) + lo, (t) => line(i - 1, t) + hi, i || row ? tone(i - 1, k, row) : BROWN);
  }
}

function frieze(out, detail) {
  const fine = detail > 2;
  relief = fine ? 0.42 : 0.7;
  FRONT.forEach((draw, i) => { if (detail > 1 || [0, 1, 2, 4, 6, 8, 10].includes(i)) (detail > 1 ? draw : coarse)(out, i, fine); });
  if (detail < 2) return;
  // Round the sides and the back: rivers with ships and canoes, woods, and the trek over the plains.
  for (const i of range(13)) {
    if (i > 11) continue;
    const kind = LIGHT.includes(i) ? 1 : i > 8 ? 2 : 0;
    for (const side of [-1, 1]) for (const k of range(4)) {
      const s = side * (2.35 + k * 0.98), c = chance(i * 5.3 + side * 2.7 + k * 11.9);
      if (Math.abs(s) > 5.8) continue;
      const v = 0.05 + c * 0.1;
      if (kind === 0) {
        shape(out, i, [[s - 0.5, 0, 0.12 + c * 0.2], [s, 0, 0.3], [s + 0.5, 0, 0.12]], 0.05, BROWN);
        if (c < 0.45) for (const j of range(fine ? 4 : 2)) fir(out, i, s - 0.36 + j * 0.25, v + 0.1, 0.9 + chance(j + i * 3 + k) * 0.5, DARK);
        else if (c < 0.7) { trunk(out, i, s - 0.35, 0.09, 1.6, DARK); person(out, i, s, v, 0.95, SKIN, fine); person(out, i, s + 0.32, v, 0.85, BROWN, fine); }
        else cabin(out, i, s, v + 0.25, 0.4, fine);
      } else if (kind === 1) {
        shape(out, i, [[s - 0.5, 0.95, 1.02 + c * 0.2], [s, 0.95, 1.3], [s + 0.5, 0.95, 1.05]], 0.05, EARTH);
        if (c < 0.4) ship(out, i, s, 0.35, 0.42, c < 0.2 ? CHALK : BROWN, fine);
        else { canoe(out, i, s - 0.1, 0.4 + c * 0.2, 0.6); if (fine) canoe(out, i, s + 0.15, 0.15, 0.7); }
      } else if (c < 0.5) wagon(out, i, s - 0.4, v, fine);
      else for (const j of range(3)) person(out, i, s - 0.32 + j * 0.3, v, 0.8 + chance(j * 3 + i) * 0.3, j % 2 ? EARTH : BROWN, fine);
    }
  }
  // Woods with deer at the very foot, where the first turn opens.
  for (const [s, v, h] of [[-0.9, 1, 0.45], [0.1, 1, 0.55], [1.4, 1, 0.75], [2.3, 1, 0.9], [3.2, 1, 1.05], [4.2, 1, 1.2], [5.1, 1, 1.3]]) shape(out, -1, [[s - 0.6, v, v + h * 0.5], [s - 0.1, v, v + h * 0.8], [s + 0.6, v, v + h * 0.4]], 0.05, EARTH);
  for (const s of [1.75, 2.9, 3.9, 4.8, 5.6]) patch(out, -1, [[s - 0.09, 1], [s + 0.09, 1], [s + 0.07, 1.55 + s * 0.1], [s - 0.07, 1.55 + s * 0.1]], 0.08, DARK);
  shape(out, -1, [[0.5, 1.02, 1.32], [0.62, 1.16, 1.36], [0.95, 1.16, 1.34], [1.06, 1.02, 1.46], [1.2, 1.36, 1.54]], 0.1, SKIN);
  if (!fine) return;
  // Golden letters on the band, over the door.
  write(out, 'picture', (x, v) => on(x / 2.05, Y0 + 0.1 + v, 0.05), 'BEFORE THE WHITE MAN CAME', 0.2, GOLD, [0, 0, 1], { weight: 0.15 });
  WORDS.forEach((t, i) => letters(out, i, 0, -0.255, t, 0.19, GOLD, 0.05));
}
/** One pale shape where a medallion or a sail shows from far off. */
function coarse(out, i) {
  if (i === 0) return ship(out, i, 0.05, 0.45, 0.78, CHALK, false);
  if (i === 2) { for (const [x, y] of [[0, 1.3], [-0.52, 0.74], [0.52, 0.74]]) disc(out, i, x - 0.2, y, 0.42, 0.15, CHALK, 8); return; }
  shape(out, i, [[-0.75, 0.42, 1.2], [-0.2, 0.3, 1.32], [0.35, 0.42, 1.2]], 0.15, CHALK);
}

/** The wreath of laurel under the shaft and the egg moulding under the gallery. */
function wreath(out, detail) {
  const n = [8, 12, 24, 36][detail];
  const layers = detail ? [[4.6, 2.42], [4.78, 2.58], [5, 2.63], [5.2, 2.55], [5.34, 2.38], [5.38, 2.2], [Y0, 2.14], [Y0, 2.05]] : [[4.6, 2.5], [5.1, 2.6], [5.4, 2.1]];
  lathe(out, 'shaft', [0, 0], layers.map(([y, r]) => [y, r, r]), n, detail > 1 ? VEIN : LEAF, { capTop: false });
  if (detail < 2) return;
  const R = (y) => { for (let k = 0; k < 4; k++) if (y <= layers[k + 1][0]) return layers[k][1] + ((layers[k + 1][1] - layers[k][1]) * (y - layers[k][0])) / (layers[k + 1][0] - layers[k][0]); return 2.38; };
  const m = detail > 2 ? 26 : 18;
  for (const row of range(3)) for (const k of range(m)) {
    const a = ((k + (row % 2) / 2) / m) * TURN, y = 4.74 + row * 0.2, w = (Math.PI / m) * 0.86;
    const p = (da, dy) => [Math.sin(a + da) * (R(y + dy) + 0.05), y + dy, Math.cos(a + da) * (R(y + dy) + 0.05)];
    fan(out, 'picture', [p(-w, 0), p(-w * 0.5, -0.1), p(w * 0.5, -0.1), p(w, 0), p(0, 0.12)], row === 1 ? LEAF : mix(LEAF, CHALK, 0.5));
  }
}
function capital(out, detail) {
  const n = [8, 12, 24, 36][detail];
  const L = detail ? [[Y1, 1.72], [Y1, 1.83], [31.48, 1.83], [31.5, 1.76], [31.7, 1.98], [31.95, 2.15], [32.2, 2.2]] : [[Y1, 1.72], [32.2, 2.2]];
  if (detail) lathe(out, 'shaft', [0, 0], L.slice(0, 4).map(([y, r]) => [y, r, r]), n, CHALK, { capTop: false });
  lathe(out, 'shaft', [0, 0], (detail ? L.slice(3) : L).map(([y, r]) => [y, r, r]), n, VEIN, { capTop: false });
  if (!detail) return;
  const R = (y) => { const Q = L.slice(3); for (let k = 0; k + 1 < Q.length; k++) if (y <= Q[k + 1][0]) return mix([Q[k][1]], [Q[k + 1][1]], (y - Q[k][0]) / (Q[k + 1][0] - Q[k][0]))[0]; return 2.2; };
  const m = 16, step = detail > 2 ? 10 : 6;
  for (const k of range(m)) {
    const a = ((k + 0.5) / m) * TURN, at = (da, y, d) => [Math.sin(a + da) * (R(y) + d), y, Math.cos(a + da) * (R(y) + d)];
    const oval = (w, h, d) => range(step).map((j) => { const t = ((j + 0.5) / step) * TURN; return at((w * Math.cos(t)) / 2, 31.86 + h * Math.sin(t), d); });
    if (detail > 1) fan(out, 'picture', oval(0.3, 0.32, 0.05), DARK);
    const rim = oval(0.23, 0.26, 0.09), top = at(0, 31.86, 0.16);
    range(step).forEach((j) => face(out, 'picture', [rim[j], rim[(j + 1) % step], top], [Math.sin(a), -0.4, Math.cos(a)], CHALK));
    if (detail > 2) fan(out, 'picture', [at(0.196 - 0.03, 32.12, 0.05), at(0.196 + 0.03, 32.12, 0.05), at(0.196, 31.6, 0.05)].reverse(), LEAF);
  }
}

/** The gallery, its railing, and the lantern with its glass dome. */
function crown(out, detail) {
  const g = 2.23, y = 33;
  abox(out, 'shaft', [-g, 32.2, -g], [g, y, g], CREAM);
  if (detail) {
    const b = detail > 2 ? 0.07 : 0.1;
    for (const h of detail > 1 ? [0.92, 1.08] : [1.05]) for (const [p, q] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) bar(out, 'picture', [p[0] * (g - 0.08), y + h, p[1] * (g - 0.08)], [q[0] * (g - 0.08), y + h, q[1] * (g - 0.08)], b, IRON);
    for (const s of detail > 1 ? range(3) : [0]) for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { const f = s / 3; bar(out, 'picture', [(ax + (bx - ax) * f) * (g - 0.08), y, (az + (bz - az) * f) * (g - 0.08)], [(ax + (bx - ax) * f) * (g - 0.08), y + 1.08, (az + (bz - az) * f) * (g - 0.08)], b, IRON); }
    if (detail > 2) for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) for (const k of range(26)) { const f = (k + 1) / 27, p = (h) => [(ax + (bx - ax) * f) * (g - 0.08), y + h, (az + (bz - az) * f) * (g - 0.08)]; bar(out, 'picture', p(0.08), p(0.9), 0.03, IRON); }
  }
  const n = [8, 10, 18, 32][detail];
  lathe(out, 'shaft', [0, 0], [[y, 1.24, 1.24], [35.25, 1.24, 1.24]], n, OCHRE, { capTop: false });
  lathe(out, 'shaft', [0, 0], detail ? [[35.25, 1.24, 1.24], [35.25, 1.27, 1.27], [35.62, 1.29, 1.29], [35.72, 1.4, 1.4], [35.86, 1.42, 1.42], [35.95, 1.26, 1.26]] : [[35.25, 1.24, 1.24], [35.8, 1.42, 1.42], [35.95, 1.26, 1.26]], n, CREAM);
  const dome = range(detail ? 6 : 4).map((k) => { const t = (k / (detail ? 5 : 3)) * Math.PI * 0.5; return [35.95 + 1.12 * Math.sin(t), Math.max(0.06, 1.2 * Math.cos(t)), Math.max(0.06, 1.2 * Math.cos(t))]; });
  lathe(out, 'glass', [0, 0], dome, detail > 1 ? 16 : 8, PANE);
  lathe(out, 'picture', [0, 0], detail > 1 ? [[37, 0.16, 0.16], [37.1, 0.06, 0.06], [37.25, 0.16, 0.16], [37.36, 0.1, 0.1], [37.5, 0.045, 0.045], [38.1, 0.012, 0.012]] : [[37, 0.16, 0.16], [37.3, 0.13, 0.13], [38.1, 0.02, 0.02]], detail > 2 ? 10 : 4, GREEN);
  if (detail < 1) return;
  const m = detail > 1 ? 16 : 8;
  for (const k of range(m)) {
    const a = ((k + 0.5) / m) * TURN, q = (j) => { const [h, r] = dome[j]; return [Math.sin(a) * (r + 0.02), h, Math.cos(a) * (r + 0.02)]; };
    for (const j of range(dome.length - 1)) bar(out, 'picture', q(j), q(j + 1), detail > 2 ? 0.07 : 0.1, GREEN, 3);
  }
  if (detail < 2) return;
  const F = facade([0, 1.25], [1, 0]);
  fbox(out, 'picture', F, -0.4, 0.4, y, y + 1.98, -0.3, 0.04, SHADE);
  fbox(out, 'picture', F, -0.32, 0.32, y, y + 1.9, -0.2, 0.09, DOOR);
  if (detail < 3) return;
  for (const v of [0.15, 0.6, 1.05, 1.5]) for (const u of [-0.16, 0.16]) flat(out, 'picture', F, u - 0.11, u + 0.11, y + v, y + v + 0.33, 0.14, mix(DOOR, BROWN, 0.4));
  const ringed = (text, a0) => write(out, 'picture', (x, v) => [Math.sin(a0 + x / 1.31) * 1.34, 35.33 + v, Math.cos(a0 + x / 1.31) * 1.34], text, 0.2, IRON, [Math.sin(a0), 0, Math.cos(a0)], { weight: 0.14 });
  ringed('ROBERT GRAY', 0); ringed('MERIWETHER LEWIS', 1.95); ringed('ASTOR', -1.25);
}

/** The plinth: two plain blocks with the door, on a low platform of granite with five steps. */
function plinth(out, detail) {
  const a = 2.92, b = 2.65, y = 0.7;
  abox(out, 'shaft', [-b, 3.7, -b], [b, 4.6, b], CREAM, { bottom: false });
  if (detail < 2) abox(out, 'shaft', [-a, y, -a], [a, 3.7, a], CREAM, { bottom: false });
  else {
    const F = facade([0, a], [1, 0]);
    for (const [p, q, d] of [[[a, -a], [a, a], [1, 0, 0]], [[-a, -a], [-a, a], [-1, 0, 0]], [[-a, -a], [a, -a], [0, 0, -1]]]) face(out, 'shaft', [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], 3.7, q[1]], [p[0], 3.7, p[1]]], d, CREAM);
    face(out, 'shaft', [[-a, 3.7, -a], [a, 3.7, -a], [a, 3.7, a], [-a, 3.7, a]], UP, CREAM);
    flat(out, 'shaft', F, -a, -0.5, y, 3.7, 0, CREAM); flat(out, 'shaft', F, 0.5, a, y, 3.7, 0, CREAM); flat(out, 'shaft', F, -0.5, 0.5, 2.78, 3.7, 0, CREAM);
    const hole = [[-0.5, y], [-0.5, 2.78], [0.5, 2.78], [0.5, y]];
    reveal(out, 'shaft', F, hole, hole, 0, -0.4, SHADE);
    flat(out, 'picture', F, -0.5, 0.5, y, 2.78, -0.35, DOOR);
    for (const [u0, u1, v0, v1] of [[-0.64, -0.5, y, 2.92], [0.5, 0.64, y, 2.92], [-0.5, 0.5, 2.78, 2.92]]) fbox(out, 'picture', F, u0, u1, v0, v1, -0.05, 0.06, CREAM, { bottom: true });
    if (detail > 2) for (const v of [0.1, 0.56, 1.02, 1.5]) for (const u of [-0.24, 0.24]) flat(out, 'picture', F, u - 0.17, u + 0.17, y + v, y + v + 0.36, -0.29, mix(DOOR, BROWN, 0.35));
  }
  const p = 4.32, z = 2.7;
  if (detail < 2) return abox(out, 'stone', [-p, -1.2, -p], [p, y, p], GRANITE, { bottom: false });
  // The platform, cut back in front of the door for the steps.
  mass(out, 'stone', [[-p, -p], [p, -p], [p, p], [1.95, p], [1.95, z + 0.75], [-1.95, z + 0.75], [-1.95, p], [-p, p]], -1.2, y, GRANITE);
  const F = facade([0, 0], [1, 0]);
  flight(out, 'stone', F, -1.95, 1.95, 0, y, z + 0.75, p + 0.35, 4, mix(GRANITE, PAVE, 0.5), -1.2);
  if (detail > 2) for (const s of [-1.45, 1.45]) {
    const t = [[s, y + 0.95, 3.4], [s, 0.95, 5]];
    bar(out, 'picture', t[0], t[1], 0.06, IRON); bar(out, 'picture', [s, 0, 5], t[1], 0.06, IRON); bar(out, 'picture', [s, y, 3.4], t[0], 0.06, IRON);
  }
}

/** The paved square with its hedges and benches, and the first metres of the three walks. */
function square(out, detail) {
  const q = 13.4;
  if (detail < 2) mass(out, 'stone', [[-q, -q], [q, -q], [q, q], [-q, q]], -1.2, 0, PAVE);
  else {
    const n = 11, at = (k) => -q + (2 * q * k) / n;
    for (const i of range(n)) for (const j of range(n)) face(out, 'stone', [[at(i), 0, at(j)], [at(i + 1), 0, at(j)], [at(i + 1), 0, at(j + 1)], [at(i), 0, at(j + 1)]], UP, (i + j) % 2 ? PAVE : JOINT);
    mass(out, 'stone', [[-q, -q], [q, -q], [q, q], [-q, q]], -1.2, 0, PAVE, { top: false });
  }
  for (const [dx, dz, w, low] of [[0, 1, 2.15, -0.4], [1, 0, 2.25, -0.65], [-1, 0, 2.25, -1.1]]) {
    const c = (r, s, y) => [dx * r + dz * s, y, dz * r - dx * s];
    face(out, 'stone', [c(q, -w, 0), c(q, w, 0), c(q + 6, w, low), c(q + 6, -w, low)], UP, PAVE);
    for (const s of [-1, 1]) face(out, 'stone', [c(q, s * w, -1.7), c(q + 6, s * w, -1.7), c(q + 6, s * w, low), c(q, s * w, 0)], [dz * s, 0, -dx * s], PAVE);
  }
  // Clipped hedges, open at the walks and at the back.
  const [i, o] = [13.4, 15.6];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const g = 2.9, ringOf = [[g, i], [i, i], [i, g], [o, g], [o, o], [g, o]].map(([x, z]) => [x * sx, z * sz]);
    mass(out, 'shaft', sx * sz > 0 ? ringOf : ringOf.slice().reverse(), -1.2, 0.95, HEDGE, { roof: mix(HEDGE, TAN, 0.12) });
  }
  if (detail < 2) return;
  for (const s of [-9.3, -6.3, 6.3, 9.3]) for (const e of [-1, 1]) {
    for (const [x, z, a, b] of [[s, e * 11.8, 1, 0.3], [e * 11.8, s, 0.3, 1]]) abox(out, 'stone', [x - a, 0, z - b], [x + a, 0.48, z + b], BENCH, { bottom: false });
  }
}

/** The three low houses of the park, plain, at one storey: caretaker's house, shop, and lavatories. */
function houses(out, detail) {
  const WALL = rgb('8f9a80'), ROOF = rgb('8a8174'), TILE = rgb('a9623f'), PALE_WALL = rgb('cfc7b2');
  const house = ([x, z], [tx, tz], long, wide, y, eaves, ridge, wall, roof, hipped) => {
    const c = (u, v, h) => [x + tx * u - tz * v, h, z + tz * u + tx * v], [L, W] = [long / 2, wide / 2], base = y - 2, e = 0.4, r = hipped ? L - W : L + e;
    for (const s of [-1, 1]) {
      face(out, 'shaft', [c(-L, s * W, base), c(L, s * W, base), c(L, s * W, y + eaves), c(-L, s * W, y + eaves)], [-tz * s, 0, tx * s], wall);
      const gable = [c(s * L, -W, base), c(s * L, W, base), c(s * L, W, y + eaves), ...(hipped ? [] : [c(s * L, 0, y + ridge - 0.05)]), c(s * L, -W, y + eaves)];
      face(out, 'shaft', gable, [tx * s, 0, tz * s], wall);
      face(out, 'shaft', [c(-L - e, s * (W + e), y + eaves - 0.1), c(L + e, s * (W + e), y + eaves - 0.1), c(r, 0, y + ridge), c(-r, 0, y + ridge)], [-tz * s, 1, tx * s], roof);
      face(out, 'shaft', [c(-L - e, s * (W + e), y + eaves - 0.12), c(L + e, s * (W + e), y + eaves - 0.12), c(L + e, 0, y + eaves - 0.12), c(-L - e, 0, y + eaves - 0.12)], DOWN, roof);
      if (hipped) face(out, 'shaft', [c(s * (L + e), -W - e, y + eaves - 0.1), c(s * (L + e), W + e, y + eaves - 0.1), c(s * r, 0, y + ridge)], [tx * s, 1, tz * s], roof);
      if (detail > 1) for (const u of range(3)) { const m = (-0.6 + u * 0.6) * L, d = W + 0.06; face(out, 'glass', [c(m - 0.55, s * d, y + 1), c(m + 0.55, s * d, y + 1), c(m + 0.55, s * d, y + 2.1), c(m - 0.55, s * d, y + 2.1)], [-tz * s, 0, tx * s], BENCH); }
    }
  };
  const unit = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
  house([20.6, -46.6], unit(10, -3.4), 10.4, 5, -2.6, 2.5, 4.3, WALL, ROOF, false);
  house([21.4, -41.2], unit(3, 8), 7.4, 5.2, -2.2, 2.4, 4.1, WALL, ROOF, false);
  house([26, -29], unit(4, 9.2), 9.6, 4.8, -1.7, 2.6, 4.2, WALL, ROOF, false);
  house([-20.2, 73.7], unit(4.4, 11.4), 12, 4.2, -3.5, 2.6, 4, PALE_WALL, TILE, true);
}

function build(out, detail) {
  plinth(out, detail);
  wreath(out, detail);
  shaft(out, detail);
  if (detail) frieze(out, detail);
  capital(out, detail);
  crown(out, detail);
  square(out, detail);
  houses(out, detail);
}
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


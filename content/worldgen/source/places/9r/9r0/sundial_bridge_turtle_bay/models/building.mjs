/**
 * Sundial Bridge at Turtle Bay, Redding, by Santiago Calatrava (2004): a glass-decked footbridge over the Sacramento River, hung on fourteen
 * cables from one white steel pylon that leans north and works as the hand of a sundial.
 *
 * Frame (footprint.json): +X runs along the deck from the south bank to the north bank, +Z is downstream (east); z = 0 is the middle of the deck
 * and the map's path. Y = 0 is 146 m above sea level, the bank under the deck; heights are written as `A(metres above sea level)`.
 *
 * The pylon is a shell of three faces over a triangular foot. Its three edges (front, tail, deck side) are read level by level from the public
 * lidar survey of 2019: `front`, `tail` and `back` give their places at a height. The cables' lines are fitted in the same survey.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const WHITE = rgb('e9ebe9'),
  SHADE = rgb('cfd4d4'),
  RIB = rgb('dfe3e2'),
  GLASS = rgb('7fb0aa'),
  UNDER = rgb('5f8b87'),
  BAR = rgb('b4bab8'),
  BAND = rgb('a5a39c'),
  SLIT = rgb('3a4246'),
  CABLE = rgb('c9cfd1'),
  CREAM = rgb('dedbd2'),
  PAVE = rgb('c3bbab'),
  LAWN = rgb('878a62'),
  TILE = rgb('ecece8');
const OVER = ['glass', 'rail', 'concrete', 'steel'];
const A = (y) => y - 146;
const at = (K, v) => {
  for (let i = 0; i + 1 < K.length; i++) if (v <= K[i + 1][0] || i + 2 === K.length) { const f = Math.max(0, Math.min(1, (v - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[i].slice(1).map((a, j) => a + (K[i + 1][j + 1] - a) * f); }
};

/** The deck: its surface along the bridge, metres above the sea. The road replacement in the World reads the same line. */
const LINE = [[-110, 151.25], [-94, 151.54], [-76, 151.87], [-58, 152.16], [-40, 152.41], [-22, 152.63], [-4, 152.87], [14, 153.13], [26, 153.23], [38, 153.21], [56, 153.15], [74, 153.07], [92, 152.94], [104, 152.85], [110, 152.71], [122, 152.17], [134, 151.61], [146, 151.2]];
export const deck = (x) => A(at(LINE, x)[0]);
export const ENDS = [-109, 134];
const D0 = -107.5,
  D1 = 106.5,
  TOE = 77.6; // the deck of glass, and where the pylon takes the place of the downstream railing
const EDGE = 3.4;

/** The pylon's three edges at a height above the sea: [x, z]. */
const front = (y) => [75.1 + 0.8825 * (y - 150.3), 3.5 - (1.2 * (y - 150)) / 65];
const TAIL = [[150.3, 100.5, 21.9], [152, 100.7, 20.9], [153, 100.7, 20.2], [154, 100, 19.2], [155, 98.6, 17], [156, 96.6, 14.9], [157, 94.9, 13.2], [159, 93.5, 11], [161, 93.2, 9.7], [163, 93.9, 8.9], [165.5, 95.4, 8.2], [170, 98.5, 7.5], [176, 102.8, 6.7], [184, 109, 5.7], [192, 115.2, 4.9], [200, 121.4, 4.2], [208, 127.7, 3.4], [215.5, 133.6, 2.6]];
const BACK = [[154.1, 106.5, 3.35], [154.7, 103, 3.3], [155.8, 100, 3.25], [157.8, 97, 3.2], [159.5, 95, 3.2], [161, 94.2, 3.2], [163, 94.3, 3.2], [165.5, 95.6, 3.2], [167, 97, 3.2], [172, 100.3, 3.1], [178, 104.6, 3], [186, 110.6, 2.9], [194, 116.9, 2.7], [202, 123.3, 2.5], [208, 128, 2.4], [215.5, 133.8, 2.2]];
const DENT = [[155.6, 4], [157, 1.8], [159, 1.2], [163, 0.9], [170, 0.8], [184, 0.5], [215.5, 0.05]];
/** The same tables read as smooth curves. */
const curve = (K, v) => {
  let i = 0;
  while (i + 2 < K.length && v > K[i + 1][0]) i++;
  const slope = (k, j) => (K[Math.min(K.length - 1, k + 1)][j] - K[Math.max(0, k - 1)][j]) / (K[Math.min(K.length - 1, k + 1)][0] - K[Math.max(0, k - 1)][0]), h = K[i + 1][0] - K[i][0], t = Math.max(0, Math.min(1, (v - K[i][0]) / h));
  return [1, 2].map((j) => K[i][j] * (1 + 2 * t) * (1 - t) * (1 - t) + h * slope(i, j) * t * (1 - t) * (1 - t) + K[i + 1][j] * t * t * (3 - 2 * t) - h * slope(i + 1, j) * t * t * (1 - t));
};
const tail = (y) => curve(TAIL, y);
const back = (y) => curve(BACK, y);
const NOTCH = 155.6; // above it the shell closes behind; under it the two plates stand apart round the opening
const V = ([x, z], y) => [x, A(y), z];
/** The hollow back of the pylon between the tail's edge (f = 0) and the deck-side edge (f = 1). */
const hollow = (y, f) => {
  const [e, w, p] = [tail(y), back(y), front(y)], m = [e[0] + (w[0] - e[0]) * f, e[1] + (w[1] - e[1]) * f], d = [p[0] - (e[0] + w[0]) / 2, p[1] - (e[1] + w[1]) / 2], l = Math.hypot(...d), k = (4 * f * (1 - f) * at(DENT, y)[0]) / l;
  return V([m[0] + d[0] * k, m[1] + d[1] * k], y);
};

function pylon(out, detail) {
  const Y = [[150.3, 154.1, 155.6, 161, 172, 215.5], [150.3, 154.1, 155.6, 158, 161, 166, 178, 215.5], [150.3, 152, 154.1, 155, 155.6, 157, 159, 161, 163, 166, 172, 184, 215.5], [150.3, 151.2, 152, 152.8, 153.5, 154.1, 154.6, 155.1, 155.6, 156, 156.5, 157, 157.6, 158.2, 158.9, 159.6, 160.4, 161.2, 162, 163, 164, 165.2, 166.5, 168, 170, 172.5, 175, 179, 184, 190, 197, 206, 215.5]][detail];
  const n = [1, 2, 4, 12][detail], EAST = [0.6, 0.1, 0.8].map((v, i) => (i ? v : -0.6)), WEST = [0, 0, -1], NORTH = [1, -0.4, 0.2];
  for (let i = 0; i + 1 < Y.length; i++) {
    const [y, z] = [Y[i], Y[i + 1]];
    warp(out, 'steel', [V(front(y), y), V(tail(y), y), V(tail(z), z), V(front(z), z)], EAST, WHITE);
    warp(out, 'steel', [V(front(y), y), V(back(y), y), V(back(z), z), V(front(z), z)], WEST, WHITE);
    if (y >= NOTCH) for (const k of range(n)) warp(out, 'steel', [hollow(y, k / n), hollow(y, (k + 1) / n), hollow(z, (k + 1) / n), hollow(z, k / n)], NORTH, WHITE);
  }
  const top = 215.5;
  face(out, 'steel', [V(front(top), top), V(tail(top), top), V(back(top), top)], UP, WHITE);
  // Under the notch: the inner sides of the two plates, the closed underside of the shell between them.
  const W = 1.1, IN = [0.588 * W, -0.809 * W], inE = (y) => { const [x, z] = tail(y); return [x + IN[0], z + IN[1]]; }, inW = (y) => { const [x, z] = back(y); return [x, z + W]; };
  const low = Y.filter((y) => y <= NOTCH), K = [83.2, A(150.9), 5.9], K0 = [83.2, 5.9];
  for (let i = 0; i + 1 < low.length; i++) {
    const [y, z] = [low[i], low[i + 1]];
    warp(out, 'steel', [V(K0, y), V(inE(y), y), V(inE(z), z), V(K0, z)], [0.6, 0, -0.8], SHADE);
    warp(out, 'steel', [V(K0, y), V(inW(y), y), V(inW(z), z), V(K0, z)], [0, 0, 1], SHADE);
    if (detail) { warp(out, 'steel', [V(tail(y), y), V(inE(y), y), V(inE(z), z), V(tail(z), z)], [0.5, 1, 0.5], WHITE); warp(out, 'steel', [V(back(y), y), V(inW(y), y), V(inW(z), z), V(back(z), z)], [0.5, 1, 0], WHITE); }
  }
  const rim = [V(inE(NOTCH), NOTCH), ...range(n - 1).map((k) => hollow(NOTCH, (k + 1) / n)), V(inW(NOTCH), NOTCH)];
  for (let i = 0; i + 1 < rim.length; i++) face(out, 'steel', [K, rim[i], rim[i + 1]], DOWN, SHADE);
  // The flat undersides of the plates.
  const y = 150.3;
  face(out, 'steel', [V(front(y), y), V(tail(y), y), V(inE(y), y), V(K0, y)], DOWN, SHADE);
  face(out, 'steel', [V(front(y), y), V(K0, y), V(inW(y), y), V(back(y), y)], DOWN, SHADE);
  // The curved beam that ties the two plates behind the opening, and the wall of the bank under it.
  const O = [[106.5, 3.35], [106.6, 7], [105.9, 11], [104.3, 15.5], [102.1, 19.4], [100.5, 21.9]], I = [[103.9, 4.2], [103.8, 7.6], [103.1, 10.9], [101.8, 14.6], [100, 17.8], [99.2, 19.6]], pickK = detail > 1 ? [0, 1, 2, 3, 4, 5] : [0, 2, 5];
  for (let i = 0; i + 1 < pickK.length; i++) {
    const [a, b, c, d] = [O[pickK[i]], O[pickK[i + 1]], I[pickK[i + 1]], I[pickK[i]]], [t, u] = [154.1, 151.5], m = [a[0] + b[0] - c[0] - d[0], 0, a[1] + b[1] - c[1] - d[1]], neg = m.map((v) => -v);
    face(out, 'steel', [V(a, t), V(b, t), V(c, t), V(d, t)], UP, WHITE);
    face(out, 'steel', [V(a, t), V(b, t), V(b, u), V(a, u)], m, WHITE);
    face(out, 'steel', [V(d, t), V(c, t), V(c, u), V(d, u)], neg, WHITE);
    face(out, 'steel', [V(a, u), V(b, u), V(c, u), V(d, u)], DOWN, SHADE);
    const h = ([p, q], [r, s]) => [p + (r - p) * 0.55, q + (s - q) * 0.55];
    face(out, 'concrete', [V(h(d, a), 144.4), V(h(c, b), 144.4), V(h(c, b), 151.6), V(h(d, a), 151.6)], neg, CREAM);
  }
  // The concrete foot under the point.
  const foot = (g, yy) => [[73.6 - g, 3.6 - g], [77.6 + g, 5.4 - g], [79 + g, 7.4 + g], [75.6, 6.6 + g]].map((p) => V(p, yy)), f0 = foot(0.75, 144.2), f1 = foot(0, 149.2), f2 = foot(0.1, 150.4);
  for (const [p, q, slot] of [[f0, f1], [f1, f2]]) for (const i of range(4)) { const j = (i + 1) % 4; warp(out, 'concrete', [p[i], p[j], q[j], q[i]], [(p[i][0] + p[j][0]) / 2 - 76.4, 0, (p[i][2] + p[j][2]) / 2 - 5.7], CREAM); }
  // The dark slot near the front edge, in lengths between the cables.
  if (detail) {
    const S = CABLES.map((c) => c[0]), slit = (x, w) => { const yy = 150.3 + (x - 75.1) / 0.8825, [p, q] = [front(yy), tail(yy)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * w) / l - 0.035, A(yy), p[1] + ((q[1] - p[1]) * w) / l + 0.05]; };
    for (const i of range(S.length)) { const a = S[i] + 0.5, b = (S[i + 1] ?? S[i] + 2.4) - 0.5, w = 0.55 + 0.4 * (1 - i / 14); face(out, 'glass', [slit(a, w), slit(a, w + 0.42), slit(b, w + 0.36), slit(b, w)], EAST, SLIT); }
  }
}

/** Fourteen cables: [x on the pylon's front edge, x on the deck]. */
const CABLES = [[88, 63], [92.4, 58], [96.6, 52], [101.2, 46.1], [105.2, 39.9], [108.7, 34.1], [111.5, 27.8], [114.5, 18.9], [117.2, 10], [119.4, 0.3], [122.2, -9.2], [125.2, -18.4], [128.3, -25], [131.2, -31.9]];
const CZ = 1.15;
function cables(out, detail) {
  const w = [0.34, 0.26, 0.17, 0.13][detail], n = detail > 2 ? 5 : 3;
  CABLES.forEach(([x, d], i) => {
    if (!detail && i % 2 === 0 && i !== 0) return;
    const y = 150.3 + (x - 75.1) / 0.8825, z = front(y)[1], p = [x + 0.15, A(y), CZ - 0.05];
    bar(out, 'rail', [d, deck(d), CZ], p, w, CABLE, n);
    if (!detail) return;
    // Bracket: a tapering arm from the front of the shell out to the cable.
    const s = 1.25, r = 0.16, a = [x + 0.7, A(y) - 0.15, z + 0.1];
    if (detail > 1) {
      const T = [[a[0] - s * 0.55, a[1] - s * 0.6, a[2]], [a[0] + s * 0.55, a[1] + s * 0.6, a[2]]], E = [p[0] - r, p[1] - r, CZ - 0.35], G = [p[0] + r, p[1] + r, CZ - 0.35], N = [0.13, -0.12, 0], o = (v, k) => v.map((c, j) => c + N[j] * k);
      face(out, 'steel', [o(T[0], 1), o(T[1], 1), o(G, 1), o(E, 1)], N, RIB);
      face(out, 'steel', [o(T[0], -1), o(T[1], -1), o(G, -1), o(E, -1)], N.map((v) => -v), RIB);
      face(out, 'steel', [o(T[1], 1), o(T[1], -1), o(G, -1), o(G, 1)], [0.6, 0.7, 0], RIB);
      face(out, 'steel', [o(T[0], 1), o(T[0], -1), o(E, -1), o(E, 1)], [-0.6, -0.7, 0], RIB);
      face(out, 'steel', [o(E, 1), o(E, -1), o(G, -1), o(G, 1)], [0, 0, -1], RIB);
    } else bar(out, 'steel', a, [p[0], p[1], CZ - 0.3], 0.5, RIB, 3);
    if (detail > 2) bar(out, 'rail', [d + 0.45, deck(d) + 0.02, CZ], [d - 0.15 + 0.75, deck(d) + 0.42, CZ], 0.3, RIB, 6);
  });
}

function walk(out, detail) {
  const X = [[D0, -40, 26, D1], [D0, -58, -4, 26, 74, D1], [D0, -94, -76, -58, -40, -22, -4, 14, 26, 38, 56, 74, 92, 104, D1], [D0, -94, -76, -58, -40, -22, -4, 14, 26, 38, 56, 74, 92, 104, D1]][detail];
  const P = (x, y, z) => [x, deck(x) + y, z];
  const strip = (slot, x, X1, [y0, z0], [y1, z1], dir, color) => face(out, slot, [P(x, y0, z0), P(X1, y0, z0), P(X1, y1, z1), P(x, y1, z1)], dir, color);
  for (let i = 0; i + 1 < X.length; i++) {
    const [a, b] = [X[i], X[i + 1]];
    if (detail) { strip('glass', a, b, [0, -EDGE], [0, 0.62], UP, GLASS); strip('concrete', a, b, [0, 0.62], [0, 1.68], UP, BAND); strip('glass', a, b, [0, 1.68], [0, EDGE], UP, GLASS); } else strip('glass', a, b, [0, -EDGE], [0, EDGE], UP, GLASS);
    strip('glass', a, b, [-0.22, -EDGE], [-0.22, EDGE], DOWN, UNDER);
    for (const s of [-1, 1]) {
      const e = s > 0 ? Math.min(b, TOE) : b;
      if (e <= a) continue;
      strip('steel', a, e, [0, s * EDGE], [0.36, s * 4.05], [0, 1, -s], SHADE);
      strip('steel', a, e, [0.36, s * 4.05], [0.3, s * 4.32], UP, WHITE);
      strip('steel', a, e, [0.3, s * 4.32], [-0.5, s * 3.95], [0, 0, s], WHITE);
      strip('steel', a, e, [-0.5, s * 3.95], [-0.22, s * EDGE], DOWN, SHADE);
    }
  }
  if (!detail) return;
  // Bars between the panes, along the deck.
  if (detail > 1) for (const z of detail > 2 ? [-2.36, -1.32, -0.3, 2.55] : [-1.32, 2.55]) for (let i = 0; i + 1 < X.length; i++) strip('rail', X[i], X[i + 1], [0.03, z - 0.09], [0.03, z + 0.09], UP, BAR);
  // The truss under it: a round chord in the middle, struts to both edges, a floor beam at every joint.
  const L = [0, 9.6, 4.8, 2.4][detail], from = -103.6, count = Math.round(207.4 / L), C = (x) => [x, deck(x) - 2.95, 0], T = (x, s) => [x, deck(x) - 0.55, s * 3.5];
  const seg = detail > 1 ? 14 : 6;
  for (const k of range(seg)) bar(out, 'steel', C(from + (207.4 * k) / seg), C(from + (207.4 * (k + 1)) / seg), detail > 1 ? 0.5 : 0.7, WHITE, detail > 2 ? 8 : 5);
  for (const s of [-1, 1]) for (const k of range(detail > 1 ? 7 : 3)) { const m = detail > 1 ? 7 : 3, q = (j) => from + (207.4 * j) / m; bar(out, 'steel', T(q(k), s), T(q(k + 1), s), 0.3, WHITE, detail > 1 ? 5 : 3); }
  for (const k of range(count)) {
    const x = from + k * L;
    for (const s of [-1, 1]) bar(out, 'steel', C(x), T(x + (detail > 2 ? 3.4 : L), s), detail > 2 ? 0.26 : 0.42, RIB, 4);
    if (detail > 2) { for (const s of [-1, 1]) bar(out, 'steel', C(x + 1.2), T(x + 0.4, s), 0.16, RIB, 3); }
    if (detail > 1) bar(out, 'steel', [x, deck(x) - 0.42, -3.6], [x, deck(x) - 0.42, 3.6], 0.26, RIB, 3);
  }
  // Railings: posts that lean in over the edge, a top rail and slim rails between.
  const rows = [[], [[1.1, 3.47, 0.16]], [[1.1, 3.47, 0.11], [0.72, 3.76, 0.07]], [[1.1, 3.47, 0.09], [0.86, 3.66, 0.05], [0.62, 3.83, 0.05]]][detail], pitch = [0, 0, 4.8, 2.4][detail];
  for (const s of [-1, 1]) {
    const end = s > 0 ? TOE : D1;
    for (let i = 0; i + 1 < X.length; i++) { const b = Math.min(X[i + 1], end); if (b > X[i]) for (const [y, z, w] of rows) bar(out, 'rail', P(X[i], y, s * z), P(b, y, s * z), w, WHITE, detail > 2 && y > 1 ? 4 : 3); }
    if (pitch) for (let x = D0 + 0.4; x < end; x += pitch) bar(out, 'rail', P(x, 0.3, s * 4.05), P(x + 0.25, 1.1, s * 3.49), detail > 2 ? 0.1 : 0.14, WHITE, 3);
  }
}

/** The leaning leg on the south shore with its footing, and the slim post beside it. */
function leg(out, detail) {
  const box = (p, w, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p[0] + a * d, p[1], p[2] + b * w]), a = box([-54, A(145), 0], 0.55, 0.5), b = box([-60.6, deck(-60.6) - 2.3, 0], 1.15, 1.25);
  for (const i of range(4)) { const j = (i + 1) % 4; warp(out, 'steel', [a[i], a[j], b[j], b[i]], [[0, 0, -1], [1, -0.3, 0], [0, 0, 1], [-1, -0.3, 0]][i], WHITE); }
  face(out, 'steel', b, UP, WHITE);
  if (detail > 1) for (const s of [-1, 1]) bar(out, 'steel', [-60.8, deck(-60.8) - 2.5, s * 0.8], [-62.4, deck(-62.4) - 0.6, s * 3.4], 0.5, WHITE, 4);
  mass(out, 'concrete', [[-55.4, -1.3], [-52.6, -1.3], [-52.6, 1.3], [-55.4, 1.3]], A(142.8), A(145.6), CREAM);
  if (detail > 1) bar(out, 'steel', [-66, A(143.5), 0], [-66, deck(-66) - 2.8, 0], 0.32, WHITE, 6);
}

/** A free wall along points [x, z, top], `w` thick, down to `low`. */
function run(out, pts, low, w, color, slot = 'concrete') {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)], q = (p, s, y) => [p[0] + n[0] * s, A(y), p[1] + n[1] * s];
    for (const s of [-1, 1]) face(out, slot, [q(a, s, low), q(b, s, low), q(b, s, b[2]), q(a, s, a[2])], [n[0] * s, 0, n[1] * s], color);
    face(out, slot, [q(a, -1, a[2]), q(b, -1, b[2]), q(b, 1, b[2]), q(a, 1, a[2])], UP, color);
    if (!i) face(out, slot, [q(a, -1, low), q(a, 1, low), q(a, 1, a[2]), q(a, -1, a[2])], [a[0] - b[0], 0, a[1] - b[1]], color);
    if (i + 2 === pts.length) face(out, slot, [q(b, -1, low), q(b, 1, low), q(b, 1, b[2]), q(b, -1, b[2])], [b[0] - a[0], 0, b[1] - a[1]], color);
  }
}

/** The ends: the abutment on the south bank; on the north bank the paved place under the pylon, the terrace with its lawns and the dial's wall. */
function banks(out, detail) {
  const H = (x) => at(LINE, x)[0];
  // South: a wall across the end and a low flank on each side of the walk.
  mass(out, 'concrete', [[-110, -4.35], [-105.2, -4.35], [-105.2, 4.35], [-110, 4.35]], A(145), deck(-107.5) - 0.02, CREAM, { roof: PAVE });
  for (const s of [-1, 1]) run(out, [[-110, s * 3.95, 152.05], [-107, s * 3.95, 152.4], [-103.8, s * 3.95, 151.75]], 145, 0.8, TILE);
  // Under the pylon.
  const floor = [[72.6, -4.2], [73.8, 5], [85.6, 16.4], [95.6, 25.6], [100.8, 21], [104.6, 12], [105, 3], [105, -4.4], [92, -6.6], [84, -8.8], [77, -10.4], [73.2, -8.6]];
  mass(out, 'concrete', floor, A(143), A(146.3), PAVE);
  run(out, [[86, 15.9, 147.1], [95.9, 25.4, 151.7], [100.9, 21.4, 152.8]], 144, 0.8, CREAM);
  run(out, [[91.5, -6.6, 147], [104.6, -4.8, 152.6]], 144, 0.7, CREAM);
  face(out, 'concrete', [[104.7, A(144), -4.8], [104.7, A(144), 3.4], [104.7, A(152.6), 3.4], [104.7, A(152.6), -4.8]], [-1, 0, 0], CREAM);
  // The terrace: walk and lawns at their surveyed height.
  const X = detail > 1 ? [106.5, 110, 122, 134] : [106.5, 122, 134], west = (x) => -11.5 - ((x - 107.5) * 9) / 26.5, east = (x) => 16 + ((x - 107.5) * 7.5) / 26.5;
  for (let i = 0; i + 1 < X.length; i++) {
    const [a, b] = [X[i], X[i + 1]], top = (z0, z1, color, up) => face(out, 'concrete', [[a, A(H(a)) + up, z0(a)], [b, A(H(b)) + up, z0(b)], [b, A(H(b)) + up, z1(b)], [a, A(H(a)) + up, z1(a)]], UP, color);
    top(() => -3.5, () => 3.5, PAVE, 0);
    top(west, () => -3.5, LAWN, 0);
    top(() => 3.5, east, LAWN, 0);
    for (const [f, d] of [[west, -1], [east, 1]]) face(out, 'concrete', [[a, A(146), f(a)], [b, A(146), f(b)], [b, A(H(b)), f(b)], [a, A(H(a)), f(a)]], [0, 0, d], CREAM);
  }
  face(out, 'concrete', [[134, A(147), west(134)], [134, A(147), east(134)], [134, A(H(134)), east(134)], [134, A(H(134)), west(134)]], [1, 0, 0], PAVE);
  face(out, 'concrete', [[106.5, A(146), west(106.5)], [106.5, A(146), -3.5], [106.5, A(H(106.5)), -3.5], [106.5, A(H(106.5)), west(106.5)]], [-1, 0, 0], CREAM);
  face(out, 'concrete', [[106.5, A(H(106.5)), 3.5], [106.5, A(H(106.5)), east(106.5)], [102.3, A(153), 19.6], [104.5, A(153), 15.6], [106.2, A(153), 11]], UP, LAWN);
  const plot = [[106.5, 15.7], [102.3, 19.6], [100.9, 21.8], [103.2, 26], [107.8, 16.2]];
  mass(out, 'concrete', plot, A(146), A(152.35), CREAM, { roof: LAWN });
  if (!detail) return;
  run(out, [[103.2, 26, 152.6], [107.8, 16.2, 153]], 147, 0.5, TILE);
  run(out, [[106, west(106) + 0.2, 153.1], [120, west(120) + 0.2, 152.75], [134, west(134) + 0.2, 152.1]], 147, 0.55, TILE);
  run(out, [[107.6, east(107.6) - 0.2, 153.1], [120, east(120) - 0.2, 152.75], [134, east(134) - 0.2, 152.1]], 147, 0.55, TILE);
  run(out, [[98.4, -21.6, 152.3], [105.6, west(106) + 0.2, 153]], 147, 0.5, TILE);
  // The dial: a low curved wall faced with broken white tile, with the hours as small domes on it.
  const m = detail > 1 ? 10 : 5, arc = (f) => [153.6 - 5.4 * Math.pow((f - 0.46) / 0.52, 2), -36 + 69 * f];
  run(out, range(m + 1).map((k) => [...arc(k / m), 151.75]), 149.4, 1.1, TILE);
  if (detail > 1) for (const k of range(7)) { const [x, z] = arc(0.12 + k * 0.13); ball(out, 'concrete', [x, A(151.72), z], [0.42, 0.42, 0.42], detail > 2 ? 8 : 5, 4, TILE); }
}

function build(out, detail) {
  walk(out, detail);
  cables(out, detail);
  pylon(out, detail);
  leg(out, detail);
  banks(out, detail);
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


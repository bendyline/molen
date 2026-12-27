/**
 * The Nelson-Atkins Museum of Art, Kansas City: the limestone building of 1933 (Wight and Wight) with its Ionic porticoes and the great stairs to
 * the lawn, and the five glass pavilions of the Bloch Building (Steven Holl, 2007) that step down the hill beside it. Nothing of the
 * sculpture park is shown; the pool before the north entrance is the map's.
 *
 * Frame (footprint.json): origin in the middle of the old building, +Z south to the lawn, +X east to the glass pavilions. Y = 0 is the north
 * entrance plaza (282.4 m). The lawn terrace on the south lies at about -5.3, the ground at the last pavilion at -4 to -12. Plans from the
 * map and the orthoimage; heights scaled over photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  pave: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const STONE = rgb('c9bca2'),
  SHADE = rgb('b3a68d'),
  CAP = rgb('d5cab3'),
  STEP = rgb('b9ab94'),
  PAVE = rgb('c9bda8'),
  DARK = rgb('30373b'),
  BRONZE = rgb('3f3129'),
  ROOF = rgb('b9b9b6'),
  GREEN = rgb('7fa39c'),
  LENS = rgb('c3d3d6'),
  LENS2 = rgb('b4c7cb'),
  FROST = rgb('dfe6e6'),
  FRAME = rgb('7f8d92'),
  CLEAR = rgb('43565c'),
  KERB = rgb('6f706d');
const G = -8,
  DEEP = -14,
  FLOOR = 0.8,
  ORDER = 12.7,
  CORNICE = 15.9,
  TOP = 16.8;
const N = (z) => ({ F: facade([0, z], [-1, 0]), s: -1 }),
  S = (z) => ({ F: facade([0, z], [1, 0]), s: 1 }),
  E = (x) => ({ F: facade([x, 0], [0, -1]), s: -1 }),
  W = (x) => ({ F: facade([x, 0], [0, 1]), s: 1 });
const box = (out, slot, [a, b, c, d], y, Y, color, opt) => extrude(out, slot, [[Math.min(a, b), Math.min(c, d)], [Math.max(a, b), Math.min(c, d)], [Math.max(a, b), Math.max(c, d)], [Math.min(a, b), Math.max(c, d)]], y, Y, color, opt);
const strip = (out, slot, w, a, b, y, Y, d0, d1, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); fbox(out, slot, w.F, u, v, y, Y, d0, d1, color, { bottom: true }); };
const pane = (out, slot, w, a, b, y, Y, d, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); quad4(out, slot, w.F.P(u, y, d), w.F.P(v, y, d), w.F.P(v, Y, d), w.F.P(u, Y, d), color); };
/** Counter-clockwise or not, a flat ring facing up. */
const flat = (out, slot, pts, color) => { let a = 0; pts.forEach(([x, , z], i) => { const q = pts[(i + 1) % pts.length]; a += x * q[2] - q[0] * z; }); fan(out, slot, a > 0 ? [...pts].reverse() : pts, color); };
/** Four points turned to face `dir`. */
const face = (out, slot, P, dir, color) => {
  const [a, b, c] = P, u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  quad4(out, slot, ...(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? P.slice().reverse() : P), color);
};

/** Letters as strokes on a 4 by 6 grid. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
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
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, [F.normal[0], 0, F.normal[1]], o);

/** A ring moved outward by `d` (inward when negative), corners mitred; rings run east along their northern side. */
const grow = (ring, d) => ring.map((p, i) => {
  const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], l = Math.hypot(...u), m = Math.hypot(...v);
  const n = [u[1] / l, -u[0] / l], k = [v[1] / m, -v[0] / m], c = 1 + n[0] * k[0] + n[1] * k[1];
  return [p[0] + (d * (n[0] + k[0])) / c, p[1] + (d * (n[1] + k[1])) / c];
});
/** A closed band round a ring. */
const band = (out, slot, ring, y0, y1, from, to, color) => extrude(out, slot, grow(ring, to), y0, y1, color, { holes: [grow(ring, from)], bottom: true });
/** The wall frame of a ring's side `i`: u runs from 0 to its length. */
const side = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(a[0] - b[0], a[1] - b[1]); return { F: facade(b, [(a[0] - b[0]) / L, (a[1] - b[1]) / L]), L }; };

const mirror = (half) => [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])];
/** Plan of the old building, from the middle of its north side round by the east. */
const EAST = [[13.4, -27.1], [13.4, -24.9], [40.9, -24.9], [40.9, -27.3], [57.2, -27.3], [57.2, -10.3], [59.3, -10.3], [59.3, 8.9], [57.2, 8.9], [57.2, 26.3], [40.9, 26.3], [40.9, 24.6], [14.4, 24.6], [14.4, 29]];
const PLAN = mirror([[10.2, -29.2], [10.2, -27.1], ...EAST]);

/** An Ionic column: base, shaft and a capital with its two volutes; `dir` is the way it looks. */
function column(out, detail, [x, z], y0, y1, r, along) {
  const n = detail > 2 ? 16 : detail > 1 ? 10 : 6;
  if (detail < 2) { lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], n, CAP); return; }
  lathe(out, 'stone', [x, z], [[y0, r * 1.3, r * 1.3], [y0 + 0.3, r * 1.3, r * 1.3], [y0 + 0.55, r, r], [y1 - 0.75, r * 0.86, r * 0.86], [y1 - 0.45, r * 1.02, r * 1.02]], n, CAP, {});
  const [a, b] = along ? [r * 0.95, r * 1.3] : [r * 1.3, r * 0.95];
  box(out, 'stone', [x - a, x + a, z - b, z + b], y1 - 0.65, y1 - 0.18, CAP, { bottom: true });
  if (detail > 2) for (const s of [-1, 1]) {
    const m = 10, k = range(m).map((i) => (i / m) * 2 * Math.PI), c = r * 1.18, q = 0.34, d = r * 1.02, ring = (t) => k.map((t0) => (along ? [x + t, y1 - 0.66 + q * Math.sin(t0), z + s * c + q * Math.cos(t0)] : [x + s * c + q * Math.cos(t0), y1 - 0.66 + q * Math.sin(t0), z + t]));
    const [A, B] = [ring(-d), ring(d)];
    fan(out, 'stone', along ? A : A.slice().reverse(), SHADE); fan(out, 'stone', along ? B.slice().reverse() : B, SHADE);
    A.forEach((_, i) => { const j = (i + 1) % m, f = [A[i], A[j], B[j], B[i]]; quad4(out, 'stone', ...(along ? f.reverse() : f), CAP); });
  }
  box(out, 'stone', [x - r * 1.25, x + r * 1.25, z - r * 1.25, z + r * 1.25], y1 - 0.18, y1 + 0.05, CAP, { bottom: true });
}
/** A tall dark window in its stone frame. */
const pane2 = (out, detail, w, x, y, width, height) => {
  if (detail < 2) { pane(out, 'glass', w, x - width / 2, x + width / 2, y, y + height, detail ? 0.1 : 0.14, DARK); return; }
  opening(out, w.F, w.s * x, y, width, height, { frameSlot: 'stone', glass: DARK, frame: CAP, frameWidth: 0.2, frameDepth: 0.1, sill: detail > 2, mullions: detail > 2 ? 2 : 0, transoms: detail > 2 ? 1 : 0, mullionColor: rgb('6b6a62') });
};

/** The building of 1933: walls, porticoes, cornice, windows. */
function museum(out, detail) {
  const R = { topSlot: 'paint', topColor: ROOF };
  if (!detail) {
    box(out, 'stone', [-57.2, 57.2, -25.6, 25.2], G, TOP, STONE, R);
    box(out, 'stone', [-13.8, 13.8, -28.4, -25], G, TOP, STONE, R); box(out, 'stone', [-14.4, 14.4, 25, 26], G, TOP, STONE, R); box(out, 'stone', [-11, 11, 25.8, 29], ORDER, TOP, STONE, { ...R, bottom: true });
    for (const s of [-1, 1]) { box(out, 'stone', [s * 10.9, s * 14.4, 25.9, 29], G, TOP, STONE, R); box(out, 'stone', [s * 57, s * 59, -10, 8.6], G, TOP, STONE, R); }
    for (const i of range(6)) box(out, 'stone', [-9.6 + i * 3.6, -8.4 + i * 3.6, 27.2, 28.4], 0, ORDER, CAP);
    return;
  }
  box(out, 'stone', [-41, 41, -24.9, 24.6], G, CORNICE, STONE, R);
  box(out, 'stone', [-13.4, 13.4, -27.1, -24.8], G, CORNICE, STONE, R);
  // North portico: six columns before the wall on a low step.
  box(out, 'stone', [-10.2, 10.2, -29.2, -27], ORDER, CORNICE, STONE, { ...R, bottom: true });
  box(out, 'pave', [-10.8, 10.8, -29.7, -27], G, FLOOR, PAVE);
  if (detail > 1) for (const i of range(4)) box(out, 'pave', [-10.8 - 0.36 * (i + 1), 10.8 + 0.36 * (i + 1), -29.7 - 0.36 * (i + 1), -27], G, FLOOR - 0.17 * (i + 1), i % 2 ? PAVE : STEP);
  for (const i of range(6)) column(out, detail, [-9 + i * 3.6, -28.3], FLOOR, ORDER, 0.76, false);
  // South portico: a deep recess between two wall ends.
  box(out, 'stone', [-11, 11, 24.5, 29], ORDER, CORNICE, STONE, { ...R, bottom: true });
  box(out, 'pave', [-11, 11, 24.5, 29], G, FLOOR, PAVE);
  for (const s of [-1, 1]) box(out, 'stone', [s * 10.9, s * 14.4, 24.5, 29], G, CORNICE, STONE, R);
  for (const i of range(6)) column(out, detail, [-9 + i * 3.6, 27.9], FLOOR, ORDER, 0.78, false);
  for (const s of [-1, 1]) {
    // End pavilions: a frame before a wall set back, columns on the south and pilasters on the north.
    const X = (x) => s * x;
    box(out, 'stone', [X(40.9), X(57.2), -26.5, 25.4], G, CORNICE, STONE, R);
    for (const [z0, z1] of [[-27.3, -26.4], [25.3, 26.3]]) {
      box(out, 'stone', [X(40.9), X(44.4), z0, z1], G, CORNICE, STONE, R); box(out, 'stone', [X(53.2), X(57.2), z0, z1], G, CORNICE, STONE, R);
      box(out, 'stone', [X(44.3), X(53.3), z0, z1], 13.1, CORNICE, STONE, { ...R, bottom: true }); box(out, 'stone', [X(44.3), X(53.3), z0, z1], G, 2.9, STONE);
    }
    for (const x of [47.2, 50.6]) { column(out, detail, [X(x), 25.75], 2.9, 13.1, 0.6, false); box(out, 'stone', [X(x - 0.65), X(x + 0.65), -27.15, -26.4], 2.9, 13.1, CAP); }
    for (const x of [45.75, 48.9, 52]) { pane2(out, detail, S(25.4), X(x), 3.5, 1.5, 3.1); pane2(out, detail, N(-26.5), X(x), 3.5, 1.7, 3.1); }
    // End porticoes on their high basement.
    box(out, 'stone', [X(57.1), X(59.3), -10.3, 8.9], G, 0.9, STONE); box(out, 'stone', [X(57.1), X(59.3), -10.3, 8.9], ORDER, CORNICE, STONE, { ...R, bottom: true });
    for (const i of range(6)) column(out, detail, [X(58.35), -8.5 + i * 3.12], 0.9, ORDER, 0.7, true);
    const w = s > 0 ? E(57.2) : W(-57.2), b = s > 0 ? E(59.3) : W(-59.3);
    for (const i of range(5)) { pane2(out, detail, w, -6.94 + i * 3.12, 3.5, 1.5, 3.1); }
    for (const z of [-24.3, -20.6, -16.9, -13.2, 11.8, 15.5, 19.2, 22.9]) { pane2(out, detail, w, z, 3.5, 1.6, 3.1); if (s < 0) pane2(out, detail, w, z, -2.3, 1.5, 2); }
    if (s < 0) { for (const z of [-4.6, 3.2]) pane2(out, detail, b, z, -2.3, 1.4, 2.6); pane(out, 'paint', b, -1.7, 0.3, -3.3, -0.1, 0.12, BRONZE); }
    // Windows of the long walls and the framed relief over them.
    for (const x of [16.5, 20.4, 25, 28.8, 33.4, 37.2]) { pane2(out, detail, S(24.6), X(x), 3.4, 1.7, 3.1); pane2(out, detail, S(24.6), X(x), -2.2, 1.7, 2.1); pane2(out, detail, N(-24.9), X(x), 3.4, 1.7, 3.1); }
    for (const y of [1.4, 5.4]) pane2(out, detail, N(-27.1), X(11.8), y, 1.2, 2.2);
    const relief = [S(24.6), N(-24.9)]; for (const f of relief) { const c = X(26.8); if (detail > 1) for (const [a, d, y0, y1] of [[c - 4.8, c + 4.8, 8.3, 8.6], [c - 4.8, c + 4.8, 11.2, 11.5], [c - 4.8, c - 4.55, 8.5, 11.3], [c + 4.55, c + 4.8, 8.5, 11.3]]) strip(out, 'stone', f, a, d, y0, y1, -0.05, 0.12, CAP); pane(out, 'stone', f, c - 4.6, c + 4.6, 8.55, 11.25, detail > 1 ? 0.05 : 0.12, SHADE); }
  }
  // Doors: three bronze ones on the south under pointed grilles, windows and doors in two rows on the north.
  for (const x of [-3.6, 0, 3.6]) {
    const w = S(24.6), h = 4.3, tall = x ? 6.3 : 6.7; if (detail > 1) strip(out, 'stone', w, x - 1.45, x + 1.45, FLOOR, FLOOR + h + 0.25, -0.05, 0.12, CAP); pane(out, 'paint', w, x - 1.1, x + 1.1, FLOOR, FLOOR + h, 0.18, BRONZE);
    if (detail > 1) { const p = [[x - 1.2, FLOOR + h], [x + 1.2, FLOOR + h], [x + 1.2, FLOOR + h + 1.4], [x + 0.25, FLOOR + h + 1.7], [x, FLOOR + tall + 0.9], [x - 0.25, FLOOR + h + 1.7], [x - 1.2, FLOOR + h + 1.4]].map(([a, y]) => w.F.P(a, y, 0.2)); quad4(out, 'paint', p[0], p[1], p[2], p[6], BRONZE); quad4(out, 'paint', p[6], p[2], p[3], p[5], BRONZE); tri(out, 'paint', p[5], p[3], p[4], BRONZE); }
    if (detail > 2) for (const [a, b] of [[x - 0.95, x - 0.08], [x + 0.08, x + 0.95]]) for (const k of range(3)) pane(out, 'glass', w, a + 0.12, b - 0.12, FLOOR + 0.35 + k * 1.3, FLOOR + 1.45 + k * 1.3, 0.22, k ? DARK : rgb('594636'));
  }
  for (const i of range(5)) { const x = -7.2 + i * 3.6, w = N(-27.1); pane2(out, detail, w, x, 5.5, 1.4, 2.3); pane(out, 'paint', w, x - 0.85, x + 0.85, FLOOR, FLOOR + 3.2, 0.12, BRONZE); }
  for (const x of [-7.2, 7.2]) pane2(out, detail, S(24.6), x, 2.4, 1.1, 1.7);
  // Entablature, cornice and parapet all round.
  if (detail > 1) { band(out, 'stone', PLAN, 13.35, 13.6, -0.3, 0.12, CAP); band(out, 'stone', PLAN, 15.1, 15.4, -0.3, 0.18, SHADE); for (const s of [-1, 1]) for (const [w, a, b] of [[S(26.3), 40.9, 57.2], [N(-27.3), 40.9, 57.2], [S(24.6), 14.4, 40.95], [N(-24.9), 13.4, 40.95], [N(-27.1), 10.8, 13.45]]) strip(out, 'stone', w, s * a, s * b, 2.45, 2.75, -0.05, 0.08, CAP); for (const w of [E(57.2), W(-57.2)]) for (const [a, b] of [[-27.3, -10.3], [8.9, 26.3]]) strip(out, 'stone', w, a, b, 2.45, 2.75, -0.05, 0.08, CAP); }
  band(out, 'stone', PLAN, 15.4, CORNICE, -0.4, 0.5, CAP);
  band(out, 'stone', PLAN, CORNICE - 0.05, TOP, -0.5, 0.02, STONE);
  if (detail > 1) {
    band(out, 'stone', PLAN, TOP - 0.05, TOP + 0.12, -0.55, 0.1, CAP);
    // Corner ornaments of the parapet.
    if (detail > 2) for (const [x, z] of PLAN) if (Math.abs(x) > 12) for (const [a, b] of [[0.5, 0.16], [0.28, 0.3]]) box(out, 'stone', [x - a, x + a, z - a, z + a], TOP, TOP + 0.3 + b * 2, CAP);
    const F = N(-29.2), Q = S(29);
    if (detail > 2) { sign(out, 'stone', F.F, 'WILLIAM ROCKHILL NELSON GALLERY OF ART', 0, 14.0, 0.56, 0.06, rgb('8d8069'), {}); sign(out, 'stone', Q.F, 'WILLIAM ROCKHILL NELSON GALLERY OF ART', 0, 14.0, 0.82, 0.06, rgb('8d8069'), {}); }
  }
}

/** Everything on the old roof: the attic with its skylights, the glass roof of Rozzelle Court, plant rooms. */
function roofs(out, detail) {
  const A = [[-13.4, -12], [13.4, -12], [13.4, 25], [-13.4, 25]], R = { topSlot: 'paint', topColor: ROOF }, y0 = detail ? CORNICE - 0.1 : TOP - 0.1;
  box(out, 'stone', [-13.4, 13.4, -12, 25], y0, 21.8, STONE, R);
  if (detail) { band(out, 'stone', A, 20.7, 21.2, -0.3, 0.3, CAP); band(out, 'stone', A, 21.7, 22.3, -0.5, 0.02, STONE); for (const i of range(5)) pane2(out, detail, S(25), -7.2 + i * 3.6, 17.2, 1.4, 1.9); }
  for (const i of range(detail ? 4 : 0)) { const z = -9.6 + i * 5.2, [a, b] = [-11.6, 11.6], y = 21.75, h = 23.1, m = z + 2.1, e = z + 4.2; quad4(out, 'glass', [a, y, e], [b, y, e], [b, h, m], [a, h, m], GREEN); quad4(out, 'glass', [b, y, z], [a, y, z], [a, h, m], [b, h, m], GREEN); tri(out, 'paint', [a, y, z], [a, y, e], [a, h, m], CAP); tri(out, 'paint', [b, y, e], [b, y, z], [b, h, m], CAP); }
  const [x0, x1, z0, z1] = [-39.4, -14.6, -14.6, 13.6], [a, b, c, d] = [-35, -19.4, -6.4, 5.4], y1 = 18.7;
  if (detail) box(out, 'paint', [x0, x1, z0, z1], y0, CORNICE + 0.5, FRAME);
  const E0 = CORNICE + 0.5, lo = [[x0, E0, z0], [x1, E0, z0], [x1, E0, z1], [x0, E0, z1]], hi = [[a, y1, c], [b, y1, c], [b, y1, d], [a, y1, d]];
  for (const i of range(4)) { const j = (i + 1) % 4; quad4(out, 'glass', lo[j], lo[i], hi[i], hi[j], GREEN); }
  quad4(out, 'paint', hi[3], hi[2], hi[1], hi[0], ROOF);
  if (detail > 1) for (const i of range(5)) {
    const n = detail > 2 ? 8 : 4, x = a + 0.35 + i * 3.06, r = 1.32, p = range(n + 1).map((k) => [x + r + r * Math.cos((k / n) * Math.PI), y1 - 0.05 + 1.1 * Math.sin((k / n) * Math.PI)]);
    range(n).forEach((k) => quad4(out, 'glass', [p[k][0], p[k][1], d - 0.3], [p[k][0], p[k][1], c + 0.3], [p[k + 1][0], p[k + 1][1], c + 0.3], [p[k + 1][0], p[k + 1][1], d - 0.3], FROST));
    fan(out, 'paint', p.map(([u, v]) => [u, v, d - 0.3]), FRAME); fan(out, 'paint', p.map(([u, v]) => [u, v, c + 0.3]).reverse(), FRAME);
  }
  if (detail > 1) for (const [r, h, col] of [[[14.6, 20.5, -6, 3], 18.2, rgb('c5c4bf')], [[27, 34, -3, 7], 17.7, GREEN], [[35, 38, -3, 4], 17.4, rgb('5d5f60')], [[-47, -41, -8, -2], 17.3, rgb('c5c4bf')], [[23, 25.4, 10, 13], 17, rgb('9fa2a1')]]) box(out, 'paint', r, CORNICE - 0.1, h, col);
}

/** The south stairs in two flights with their cheek walls, urns and the wall of the terrace. */
function terrace(out, detail) {
  const flight = (x, z0, z1, ya, yb) => {
    const n = detail > 2 ? Math.round((ya - yb) / 0.165) : detail > 1 ? 6 : 1;
    if (n === 1) { quad4(out, 'pave', [-x, yb, z1], [x, yb, z1], [x, ya, z0], [-x, ya, z0], STEP); for (const s of [-1, 1]) { const f = [[s * x, G, z0], [s * x, G, z1], [s * x, yb, z1], [s * x, ya, z0]]; quad4(out, 'pave', ...(s > 0 ? f.reverse() : f), PAVE); } return; }
    for (const i of range(n)) box(out, 'pave', [-x, x, z0 + ((z1 - z0) * i) / n - (i ? 0 : 0.1), z0 + ((z1 - z0) * (i + 1)) / n], G, ya - ((ya - yb) * (i + 1)) / n, i % 2 ? STEP : PAVE);
  };
  box(out, 'pave', [-11.2, 11.2, 28.9, 30], G, FLOOR, PAVE); flight(11.2, 30, 35.6, FLOOR, -1.8);
  box(out, 'pave', [-14, 14, 35.5, 42], G, -1.8, PAVE); flight(14, 42, 50.4, -1.8, -5.1);
  for (const s of [-1, 1]) {
    box(out, 'stone', [s * 11.15, s * 14.4, 28.95, 32.4], G, 1.2, STONE); box(out, 'stone', [s * 11.15, s * 14.4, 32.3, 35.6], G, -0.6, STONE);
    if (detail > 1) { box(out, 'stone', [s * 11, s * 14.6, 28.95, 32.55], 1.15, 1.4, CAP, { bottom: true }); lathe(out, 'paint', [s * 12.8, 30.7], [[1.38, 0.5, 0.5], [1.6, 0.3, 0.3], [1.9, 0.6, 0.6], [2.9, 0.75, 0.75], [3.3, 0.62, 0.62], [3.5, 0.82, 0.82]], detail > 2 ? 14 : 8, rgb('3a3b39'), { capTop: true }); }
    box(out, 'stone', [s * 13.95, s * 14.9, 35.5, 42], G, -0.9, STONE); box(out, 'stone', [s * 13.95, s * 14.9, 41.9, 50.6], G, -3.1, STONE);
    box(out, 'stone', [s * 14.8, s * 56, 49.8, 50.5], G, -2.9, STONE); if (detail > 1) box(out, 'stone', [s * 14.8, s * 56.1, 49.7, 50.6], -2.95, -2.7, CAP, { bottom: true });
  }
}

/** The five pavilions: plan, roof, the storeys' lines. */
const LENSES = [
  { ring: [[82, -8.6], [72.3, -6.8], [70, -18.1], [59.8, -46.2], [60.5, -85], [78.4, -84.8], [77.8, -37.4]], top: 11.6, lines: [4.2, 8.3] },
  { ring: [[60.8, 52.6], [73, 44.9], [89.6, 45.6], [92.6, 56.2], [76, 57.4], [64, 62.3]], top: 7.6, lines: [-0.6, 3.6] },
  { ring: [[68, 82], [76, 80.2], [87, 76.6], [89, 73], [95, 79], [93.6, 85.2], [91.6, 87.2], [87, 88.2], [68.4, 89.8]], top: 2.4, lines: [-1.6] },
  { ring: [[70, 115.6], [76, 114], [96, 111], [102, 108], [106, 118], [101, 123], [76, 125], [71.6, 125.8]], top: 0.4, lines: [-3.8] },
  { ring: [[70.6, 149], [94, 150], [109, 147], [116.8, 158.8], [113.4, 163], [96, 165], [69, 162]], top: -1.4, lines: [-6] },
];
function lens(out, detail, { ring, top, lines }) {
  extrude(out, 'glass', ring, DEEP, top, LENS, { topSlot: 'paint', topColor: ROOF });
  if (!detail) return;
  // A pale border round the roof, metal lines between the storeys, the joints of the glass planks.
  band(out, 'paint', ring, top - 0.12, top + 0.25, -1.1, 0.1, FROST);
  ring.forEach((_, i) => {
    const { F, L } = side(ring, i); if (L < 1) return;
    lines.forEach((y, k) => { const step = detail > 1 && L > 25 ? L * 0.55 : L; fbox(out, 'paint', F, 0, step, y - 0.11, y + 0.11, -0.05, 0.12, FRAME, { bottom: true }); if (step < L) { const e = y + (k % 2 ? -1 : 1.1); fbox(out, 'paint', F, step, L, e - 0.11, e + 0.11, -0.05, 0.12, FRAME, { bottom: true }); } });
    if (detail > 1) for (const u of range(Math.floor(L / 3.2))) { const c = ((u + 0.5) * L) / Math.floor(L / 3.2); quad4(out, 'glass', F.P(c - 0.55, DEEP, 0.05), F.P(c + 0.55, DEEP, 0.05), F.P(c + 0.55, top - 0.12, 0.05), F.P(c - 0.55, top - 0.12, 0.05), LENS2); }
    if (detail > 2) fbox(out, 'paint', F, -0.06, 0.06, DEEP, top, -0.05, 0.08, FRAME, {});
  });
}
function bloch(out, detail) {
  for (const l of LENSES) lens(out, detail, l);
  if (!detail) return;
  const [one, two] = LENSES.map((l) => l.ring), clear = (F, a, b, y0, y1, m, color = CLEAR) => {
    quad4(out, 'glass', F.P(a, y0, 0.09), F.P(b, y0, 0.09), F.P(b, y1, 0.09), F.P(a, y1, 0.09), color);
    if (detail > 1) { fbox(out, 'paint', F, a, b, y1 - 0.08, y1 + 0.12, 0, 0.18, FRAME, { bottom: true }); if (detail > 2) for (const i of range(m + 1)) { const u = a + ((b - a) * i) / m; fbox(out, 'paint', F, u - 0.05, u + 0.05, y0, y1, 0, 0.16, FRAME, {}); } }
  };
  // Entrance storey on the plaza, the library's window on the north, the glazed south end over the garden.
  const west = side(one, 3), north = side(one, 4), south = side(one, 0);
  clear(west.F, 0.8, 5.5, 0, 3.6, 2); clear(west.F, 12.5, west.L - 1, 0, 3.5, 9); clear(north.F, north.L * 0.04, north.L * 0.55, 8.7, 10.8, 6); clear(north.F, north.L - 4, north.L - 0.6, 0, 3.6, 2);
  clear(south.F, 0.6, south.L - 0.6, 1.1, 5, 6); clear(south.F, 0.6, south.L - 0.6, 5.3, 8.4, 6);
  // Second pavilion: the corner window over the round flower bed; doors of the third and fourth.
  const w2 = side(two, 5); clear(w2.F, 0.3, 5, 0.2, 3.4, 4);
  for (const [k, i, y0, y1] of [[2, 8, -6.4, -3.2], [3, 7, -9.4, -6.2]]) { const f = side(LENSES[k].ring, i); clear(f.F, f.L * 0.15, f.L * 0.7, y0, y1, 3); }
  // Walls of the galleries under the lawns between the third, fourth and fifth pavilions.
  for (const [z0, z1, y, a, b] of [[88, 116, -1.3, 0.55, 0.85], [124, 150, -2.45, 0.12, 0.85]]) {
    box(out, 'glass', [68.8, 71, z0, z1], DEEP, y, LENS, { topSlot: 'pave', topColor: KERB }); if (detail > 1) { const F = W(68.8).F; clear(F, z0 + (z1 - z0) * a, z0 + (z1 - z0) * b, y - 5.4, y - 1.6, 6); strip(out, 'paint', W(68.8), z0, z1, y - 0.3, y + 0.15, -0.1, 0.12, FRAME); }
  }
  // The wedge of glass at the first pavilion's foot.
  const a = [61.2, 0.6, 9.4], b = [70.2, 5.2, 9.4], c = [70.6, 1.6, -6.4], d = [62, 0.9, -7], g = (p) => [p[0], -2, p[2]];
  quad4(out, 'glass', g(a), g(b), b, a, LENS); quad4(out, 'glass', g(b), g(c), c, b, LENS); quad4(out, 'glass', g(d), g(a), a, d, LENS); quad4(out, 'glass', g(c), g(d), d, c, LENS);
  tri(out, 'paint', a, b, c, rgb('65696b')); tri(out, 'paint', a, c, d, rgb('65696b'));
}

const parts = { museum, roofs, terrace, bloch };
export { parts };
const build = (out, detail) => { for (const f of Object.values(parts)) f(out, detail); };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'stone', 'pave', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

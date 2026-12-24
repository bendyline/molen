/**
 * Krestovsky Stadium (Gazprom Arena), Saint Petersburg (Kisho Kurokawa, 2007-2017): a grey metal saucer
 * 295 m across on a round podium, a ribbon window under its wide brim, eight masts leaning inwards over the
 * dish and a roof of two sliding barrel halves, shown open, between two fixed glazed lenses.
 *
 * Frame (footprint.json): the middle of the dish is the origin, +X faces east, where the stairs and the two
 * cream pavilions are, and +Z faces south along the pitch, to the apron the pitch can be rolled out on.
 * Y = 0 is the podium; the pitch and the ground to the south and east lie about 11 m lower. The round parts
 * are bands on rings of N equal facets; angles called `a` are measured from south towards east, in degrees.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  dish: { slot: 'roof', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.5 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  seats: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const SHELL = rgb('a0a4a8'),
  SHELL_2 = rgb('989ca0'),
  SOFFIT = rgb('8f9396'),
  BRIM = rgb('ddd8cb'),
  DISH = rgb('c5c9cc'),
  DISH_2 = rgb('bec3c6'),
  GUTTER = rgb('8b9094'),
  SKIN = rgb('e9eef2'),
  SKIN_2 = rgb('e2e9ee'),
  LENS = rgb('cddae4'),
  LENS_2 = rgb('c5d4e0'),
  STEEL = rgb('eceeee'),
  TRUSS = rgb('d3d6d6'),
  UNDER = rgb('b9c3ca'),
  CEILING = rgb('5a5f63'),
  PANE = rgb('4f6c80'),
  PANE_2 = rgb('5d7c91'),
  PANE_3 = rgb('38505f'),
  DARK = rgb('33383c'),
  PAVE = rgb('66676a'),
  CONCRETE = rgb('c9c5bc'),
  CONCRETE_2 = rgb('b6b2a9'),
  STEP = rgb('d6d2c8'),
  CREAM = rgb('e6d9bd'),
  CREAM_2 = rgb('f0e7d3'),
  FLAT = rgb('7c7c7b'),
  SEAT = rgb('64799a'),
  SEAT_2 = rgb('8296b1'),
  SEAT_3 = rgb('4c6080'),
  GRASS = rgb('4d8737'),
  GRASS_2 = rgb('5a9740'),
  LAWN = rgb('738f4d'),
  LINE = rgb('f4f6f2');

const RIM = 147.4, DECK = 145.5, LOW = -11.2;
const HALF = 47.5, LENS_END = 61.9, SIDE = 114.7, MOUTH = 53, TRACK = 47;
const RAD = Math.PI / 180;

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
/** The point at angle `a` (degrees from south towards east), radius r. */
const at = (a, r, y) => [r * Math.sin(a * RAD), y, r * Math.cos(a * RAD)];
const ring = (r) => (t, y) => [r * Math.cos(t), y, r * Math.sin(t)];
const circle = (n) => Array.from({ length: n }, (_, i) => (i / n) * TAU);

/** The strip between two rings, seen from outside or above; `inside` turns it to the pitch. */
function band(out, slot, lo, y0, hi, y1, ts, color, inside = false, open = false) {
  const c = typeof color === 'function' ? color : () => color;
  const h = (y, t) => (typeof y === 'function' ? y(t) : y);
  for (let i = 0; i < ts.length - (open ? 1 : 0); i++) {
    const s = ts[i], t = ts[(i + 1) % ts.length];
    const q = [lo(s, h(y0, s)), hi(s, h(y1, s)), hi(t, h(y1, t)), lo(t, h(y0, t))];
    quad4(out, slot, ...(inside ? q.reverse() : q), c(i));
  }
}

/** A round bar from a to b, n-sided, open at the ends. */
function rod(out, slot, a, b, ra, rb, n, color) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), w = d.map((v) => v / l);
  const p = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const x = cr(p, w), lx = Math.hypot(...x), X = x.map((v) => v / lx), Y = cr(w, X);
  const pt = (c, r, i) => { const t = (i / n) * TAU, u = Math.cos(t) * r, v = Math.sin(t) * r; return [0, 1, 2].map((k) => c[k] + X[k] * u + Y[k] * v); };
  for (let i = 0; i < n; i++) quad4(out, slot, pt(a, ra, i), pt(a, ra, i + 1), pt(b, rb, i + 1), pt(b, rb, i), color);
}

/** Height of the dish at radius r. */
const DISH_AT = [[70, 48], [80, 47.4], [104.5, 45], [126, 41.3], [RIM, 37.1]];
const dish = (r) => {
  let i = 0;
  while (i < DISH_AT.length - 2 && r > DISH_AT[i + 1][0]) i++;
  const [a, b] = [DISH_AT[i], DISH_AT[i + 1]];
  return lerp(a[1], b[1], Math.min(1, (r - a[0]) / (b[0] - a[0])));
};
/** The edge of everything that is not dish: the sliding halves on their track, and the lenses beside it. */
const inHole = (x, z) => {
  const u = Math.abs(x) / HALF, w = Math.abs(z) / LENS_END;
  return (u < 1 && Math.abs(z) < SIDE + 14.3 * (1 - u * u)) || (w < 1 && Math.abs(x) < HALF + 30 * (1 - w * w));
};
const holeAt = (() => {
  const memo = new Map();
  return (t) => {
    const key = Math.round(t * 1e6);
    if (!memo.has(key)) {
      let lo = 40, hi = 140;
      for (let i = 0; i < 40; i++) { const r = (lo + hi) / 2; if (inHole(r * Math.cos(t), r * Math.sin(t))) lo = r; else hi = r; }
      memo.set(key, lo);
    }
    return memo.get(key);
  };
})();
const hole = (t, y) => ring(holeAt(t))(t, y);
/** The top of the stands, behind the edge of the roof everywhere. */
const back = (t, y) => ring(Math.max(121.5, holeAt(t) + 1.5))(t, y);

/** Podium: paved deck, retaining wall, parapet, and the front over the mouth the pitch rolls out of. */
function podium(out, ts, detail) {
  band(out, 'stone', ring(DECK), -13, ring(DECK), 0, ts, CONCRETE);
  band(out, 'stone', ring(DECK), 0, ring(112), 0, ts, PAVE);
  if (detail > 1) for (const [a0, a1] of [[-72, -18], [18, 74], [106, 162]]) {
    const n = Math.round((a1 - a0) / (detail === 3 ? 2.5 : 3.75)), w = Array.from({ length: n + 1 }, (_, i) => Math.PI / 2 - lerp(a1, a0, i / n) * RAD);
    band(out, 'stone', ring(DECK + 0.1), -1.4, ring(DECK + 0.1), 1.1, w, CONCRETE_2, false, true);
    band(out, 'stone', ring(DECK + 0.1), 1.1, ring(DECK - 0.35), 1.1, w, STEP, false, true);
    band(out, 'stone', ring(DECK - 0.35), -0.1, ring(DECK - 0.35), 1.1, w, CONCRETE_2, true, true);
  }
  abox(out, 'stone', [-43, -13, 138], [40, 0.14, 147], CONCRETE);
  // Corner towers of the mouth, wing walls down to the apron, and the apron itself.
  for (const [x0, x1] of [[-48, -42.5], [39.5, 45]]) abox(out, 'stone', [x0, -13, 142], [x1, 6.5, 152.5], CONCRETE);
  abox(out, 'stone', [-43, -13, 147], [40, LOW + 0.25, 278], rgb('b9b5aa'));
  if (detail === 0) return;
  abox(out, 'stone', [-42.5, -2.4, 147], [39.5, 0.14, 149.2], CONCRETE_2, { bottom: true });
  const F = facade([-1.5, 147], [1, 0]);
  pane(out, 'glass', F, -39.5, 39.5, LOW + 0.3, -2.4, 0.12, rgb('6c7073'));
  if (detail > 1) for (let i = 0; i <= 8; i++) strip(out, 'stone', F, -39.5 + i * 9.7, -38.1 + i * 9.7, LOW + 0.3, -2.4, 0.1, 0.7, CONCRETE);
  for (const [x, w] of [[-47.5, 1.2], [43.3, 1.2]]) {
    const top = (z) => lerp(0, LOW + 1, Math.min(1, (z - 152) / 55)), n = detail > 1 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const z0 = lerp(152, 212, i / n), z1 = lerp(152, 212, (i + 1) / n), a = top(z0), b = top(z1);
      quad4(out, 'stone', [x + w, -13, z1], [x + w, -13, z0], [x + w, a, z0], [x + w, b, z1], CONCRETE_2);
      quad4(out, 'stone', [x, -13, z0], [x, -13, z1], [x, b, z1], [x, a, z0], CONCRETE_2);
      quad4(out, 'stone', [x, a, z0], [x, b, z1], [x + w, b, z1], [x + w, a, z0], STEP);
    }
    quad4(out, 'stone', [x, -13, 212], [x + w, -13, 212], [x + w, LOW + 1, 212], [x, LOW + 1, 212], CONCRETE_2);
  }
  if (detail < 2) return;
  for (const x of [-42.6, 39]) abox(out, 'stone', [x, -13, 212], [x + 0.6, LOW + 1.2, 277.6], CONCRETE_2);
  // Tracks the pitch rolls on.
  for (let i = 0; i < 8; i++) abox(out, 'seats', [-36.4 + i * 9.8, LOW, 150], [-35.2 + i * 9.8, LOW + 0.4, 276], rgb('8d8a83'));
}

const TOWERS = [[20, 5], [37, 7.5], [66.5, 5], [113.5, 5], [143, 7.5], [160, 5]];
const DRUMS = [59.5, 120.5];
const LIFTS = [11.5, 168.5, 75, 84.5, 95.5, 105];
/** Glass wall round the foot, columns, the grey shell with its small windows, ribbon window and soffit. */
function body(out, ts, detail) {
  const n = ts.length, glassy = (i) => (i % 3 === 1 ? PANE_2 : i % 3 ? PANE : PANE_3);
  band(out, 'glass', ring(113), -0.2, ring(113), 9, ts, detail ? glassy : PANE_3);
  const P = pick(detail, [[113, 8.4], [130, 18.5], [138.2, 30.6]], [[113, 8.4], [122, 12], [130.5, 19], [138.2, 30.6]], [[113, 8.4], [122, 12], [130, 18.4], [135, 24.8], [138.2, 30.6]], [[113, 8.4], [117.6, 10], [122, 12], [126.2, 14.9], [130, 18.4], [132.8, 21.6], [135, 24.8], [136.8, 27.7], [138.2, 30.6]]);
  for (let j = 0; j + 1 < P.length; j++) band(out, 'shell', ring(P[j][0]), P[j][1], ring(P[j + 1][0]), P[j + 1][1], ts, detail === 3 && j % 2 ? SHELL_2 : SHELL);
  if (detail) band(out, 'shell', ring(138.2), 30.6, ring(135.4), 30.6, ts, SHELL_2);
  band(out, 'glass', ring(135.4), 30.6, ring(136), 35.4, ts, detail ? glassy : PANE);
  band(out, 'shell', ring(136), 35.4, ring(detail ? RIM - 0.5 : RIM), detail ? 36.3 : 37.1, ts, SOFFIT);
  if (detail) band(out, 'dish', ring(RIM - 0.5), 36.3, ring(RIM), 37.1, ts, BRIM);
  if (detail === 0) return;
  // Glass stair towers, white stair drums and covered escalators.
  for (const s of [-1, 1]) {
    for (const [a, hw] of TOWERS) tower(out, s * a, hw, detail);
    for (const a of DRUMS) { const [x, , z] = at(s * a, 125.6, 0); lathe(out, 'shell', [x, z], [[-0.5, 3.6, 3.6], [18, 3.6, 3.6]], pick(detail, 0, 6, 10, 18), rgb('c9cdcf')); }
    for (const a of LIFTS) escalator(out, s * a, detail);
  }
  if (detail < 2) return;
  const busy = (a) => {
    const b = Math.abs(((a + 540) % 360) - 180);
    return TOWERS.some(([c, w]) => Math.abs(c - b) < (w / 128) * 57.3 + 0.8) || DRUMS.some((c) => Math.abs(c - b) < 2.6) || LIFTS.some((c) => Math.abs(c - b) < 1.9);
  };
  for (let i = 0; i < 72; i++) {
    const a = i * 5 + (i % 2 ? 0.4 : -0.4);
    if (busy(a)) continue;
    const [x, , z] = at(a, 128.6, 0);
    lathe(out, 'shell', [x, z], [[-0.5, 0.85, 0.85], [17.6, 0.85, 0.85]], detail === 3 ? 10 : 5, rgb('d5d8d9'));
  }
  // Rail in front of the ribbon window.
  band(out, 'white', ring(138.1), 30.5, ring(138.1), detail === 3 ? 31.1 : 31.4, ts, TRUSS);
  band(out, 'white', ring(138.1), detail === 3 ? 31.1 : 31.4, ring(137.7), detail === 3 ? 31.1 : 31.4, ts, STEEL);
  // Small windows, set flat on the facets of the shell.
  const wall = (t0, t1, u, y, up) => {
    let j = 0;
    while (P[j + 1][1] < y) j++;
    const r = lerp(P[j][0], P[j + 1][0], (y - P[j][1]) / (P[j + 1][1] - P[j][1]));
    const a = ring(r)(t0, y), b = ring(r)(t1, y), p = [lerp(a[0], b[0], u), y, lerp(a[2], b[2], u)], l = Math.hypot(p[0], p[2]);
    return [p[0] + (p[0] / l) * up, y - up * 0.7, p[2] + (p[2] / l) * up];
  };
  const win = (i, u0, u1, y0, y1, c) => {
    const [t0, t1] = [ts[i % n], ts[(i % n) + 1] ?? TAU];
    quad4(out, 'glass', wall(t0, t1, u1, y0, 0.12), wall(t0, t1, u0, y0, 0.12), wall(t0, t1, u0, y1, 0.12), wall(t0, t1, u1, y1, 0.12), c);
  };
  const third = detail === 3 ? 1 : 2, blank = (i) => { const b = Math.abs(((90 - ((i + 0.5) / n) * 360 + 900) % 360) - 180); return TOWERS.some(([c, w]) => Math.abs(c - b) < (w / 124) * 57.3 + 1.5) || LIFTS.some((c) => Math.abs(c - b) < 2.4); };
  for (let i = 0; i < n; i++) {
    if (detail === 3 ? i % 4 < 2 : i % 2 === 0) win(i, 0.3, detail === 3 ? 0.72 : 0.66, 20.6, 21.5, DARK);
    if ((detail === 3 ? i % 12 > 9 : i % 8 === 7) && i % third === 0) win(i, 0.25, 0.75, 25.6, 27.3, PANE_3);
    if (i % 3 === 1 && !blank(i)) win(i, 0.3, 0.7, 13, 14, DARK);
  }
}

function tower(out, a, hw, detail) {
  const [x, , z] = at(a, 130.8, 0), l = Math.hypot(x, z), F = facade([x, z], [z / l, -x / l]);
  fbox(out, 'glass', F, -hw, hw, -0.5, 19.4, -17, 0, PANE, { bottom: false, topColor: SHELL });
  if (detail < 2) return;
  const rows = detail === 3 ? 6 : 3, cols = detail === 3 ? Math.round(hw / 1.25) : 2;
  for (let i = 0; i <= rows; i++) strip(out, 'white', F, -hw - 0.1, hw + 0.1, lerp(0, 19, i / rows) - 0.12, lerp(0, 19, i / rows) + 0.12, -0.05, 0.16, STEEL, detail === 3);
  for (let i = 0; i <= cols; i++) strip(out, 'white', F, lerp(-hw, hw, i / cols) - 0.09, lerp(-hw, hw, i / cols) + 0.09, 0, 19.2, 0, 0.13, STEEL);
  if (detail === 3) for (const s of [-1, 1]) {
    const G = facade(F.P(s * hw, 0, -8.5).filter((_, k) => k !== 1), s > 0 ? [F.P(0, 0, -1)[0] - F.P(0, 0, 0)[0], F.P(0, 0, -1)[2] - F.P(0, 0, 0)[2]] : [F.P(0, 0, 1)[0] - F.P(0, 0, 0)[0], F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]]);
    for (let i = 1; i < rows; i++) strip(out, 'white', G, -8.4, 8.4, lerp(0, 19, i / rows) - 0.12, lerp(0, 19, i / rows) + 0.12, 0, 0.14, STEEL);
    pane(out, 'glass', F, -hw + 0.6, hw - 0.6, 0.2, 2.9, 0.06, DARK);
  }
}

/** A covered escalator: a glass tube climbing from a flat cabin at the edge of the podium into the shell. */
function escalator(out, a, detail) {
  const o = at(a, 1, 0), P = (r, w, y) => [o[0] * r + o[2] * w, y, o[2] * r - o[0] * w];
  const S = detail === 3 ? [[2.3, 0], [2.3, 2.1], [1.55, 3.1], [0, 3.55], [-1.55, 3.1], [-2.3, 2.1], [-2.3, 0]] : [[2.3, 0], [2.3, 2.3], [0, 3.55], [-2.3, 2.3], [-2.3, 0]];
  const cuts = detail === 3 ? 7 : 1, r0 = 141, r1 = 124.6, line = (r) => lerp(-0.6, 10.4, (r0 - r) / (r0 - r1));
  for (let i = 0; i < cuts; i++) {
    const f = detail === 3 ? 0.88 : 1, u0 = i / cuts, um = (i + f) / cuts, u1 = (i + 1) / cuts;
    for (const [p, q, c] of detail === 3 ? [[u0, um, rgb('7f9c9b')], [um, u1, STEEL]] : [[u0, u1, rgb('86a09f')]]) {
      const ra = lerp(r0, r1, p), rb = lerp(r0, r1, q);
      for (let k = 0; k + 1 < S.length; k++) {
        const [w0, h0] = S[k], [w1, h1] = S[k + 1];
        quad4(out, 'glass', P(ra, w0, line(ra) + h0), P(rb, w0, line(rb) + h0), P(rb, w1, line(rb) + h1), P(ra, w1, line(ra) + h1), c);
      }
      quad4(out, 'white', P(ra, -2.3, line(ra)), P(rb, -2.3, line(rb)), P(rb, 2.3, line(rb)), P(ra, 2.3, line(ra)), TRUSS);
    }
  }
  const c = P(142.6, 0, 0), F = facade([c[0], c[2]], [o[2], -o[0]]);
  fbox(out, 'glass', F, -2.9, 2.9, -0.5, 3.3, -2.6, 2.4, rgb('7f9c9b'), {});
  if (detail > 1) fbox(out, 'white', F, -3.3, 3.3, 3.3, 3.75, -3, 2.8, STEEL, { bottom: true });
}

/** The dish, its gutters, the kerb of the track and the ceiling below. */
function dishRoof(out, ts, detail) {
  const n = pick(detail, 1, 2, 2, 5), H = (k) => (t) => dish(lerp(RIM, holeAt(t), k)), at = (k) => (t, y) => ring(lerp(RIM, holeAt(t), k))(t, y);
  for (let j = 0; j < n; j++) band(out, 'dish', at(j / n), H(j / n), at((j + 1) / n), H((j + 1) / n), ts, detail > 1 ? (i) => (i % 2 ? DISH : DISH_2) : DISH);
  const sector = (t) => { const c = Math.abs(((t / RAD + 360) % 180) - 90); return c < 37.4; };
  const kerb = (t) => (sector(t) ? track((Math.abs(Math.sin(t)) * holeAt(t) - MOUTH) / (SIDE - MOUTH)) : dish(holeAt(t)) + 1.3);
  band(out, 'white', hole, H(1), hole, kerb, ts, rgb('e2e4e3'));
  if (detail) {
    const cb = (t) => kerb(t) - 6;
    band(out, 'shell', hole, cb, hole, kerb, ts, rgb('8f969a'), true);
    band(out, 'shell', hole, cb, back, 35, ts, CEILING);
  }
  if (detail < 3) return;
  const g = 0.35;
  band(out, 'shell', ring(127 + g), dish(127 + g) + 0.12, ring(127 - g), dish(127 - g) + 0.12, ts, GUTTER);
  for (let i = 0; i < 16; i++) {
    const a = 11.25 + i * 22.5, r0 = Math.max(holeAt((90 - a) * RAD) + 1, 84);
    const p = (r, w) => { const [x, , z] = at2(a, r); return [x + Math.cos(a * RAD) * w, dish(r) + 0.13, z - Math.sin(a * RAD) * w]; };
    for (const [ra, rb] of [[126.6, 104.5], [104.5, r0]]) if (ra > rb + 1) quad4(out, 'shell', p(ra, -g), p(ra, g), p(rb, g), p(rb, -g), GUTTER);
  }
  // Ventilation boxes standing on the dish.
  for (const a of [-160, -125, -90, -28, 28, 58, 90, 122, 152]) { const [x, , z] = at2(a, 121); abox(out, 'dish', [x - 1.8, dish(121) - 0.8, z - 1.3], [x + 1.8, dish(121) + 2.2, z + 1.3], DISH); }
}
const at2 = (a, r) => at(a, r, 0);

/** The track falls a little towards its ends, with the dish. */
const track = (v) => TRACK + 1.3 - 4.1 * Math.max(0, Math.min(1, v));
const rise = (u, s) => 15.6 * (1 - u * u) * (1 - Math.pow(s, 2.2));
/** The two sliding halves, run back to the ends of their track. */
function halves(out, ts, detail) {
  const us = ts.filter((t) => t / RAD > 67.4 && t / RAD < 112.6).map((t) => Math.max(-1, Math.min(1, (Math.cos(t) * holeAt(t)) / HALF)));
  const m = pick(detail, 2, 3, 4, 10), skin = pick(detail, 0, 1.7, 1.2, 0.9);
  for (const s of [-1, 1]) {
    const p = (u, v, d = 0) => [u * HALF, track(v) + rise(u, v) - d, s * lerp(MOUTH, SIDE + 14.3 * (1 - u * u), v)];
    const face = (a, b, c, d, color, slot, flip) => quad4(out, slot, ...((s > 0) !== flip ? [a, b, c, d] : [d, c, b, a]), color);
    for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j < m; j++) {
      const [u0, u1, v0, v1] = [us[i], us[i + 1], j / m, (j + 1) / m];
      face(p(u0, v0), p(u0, v1), p(u1, v1), p(u1, v0), j % 2 ? SKIN : SKIN_2, 'white', true);
      if (detail) face(p(u0, v0, skin), p(u0, v1, skin), p(u1, v1, skin), p(u1, v0, skin), UNDER, 'white', false);
    }
    if (detail === 0) continue;
    // Arched truss across the mouth.
    const k = pick(detail, 0, 6, 10, 16), low = (u) => TRACK + 1.4 + 11.4 * (1 - u * u), hi = (u) => TRACK + 1.3 + rise(u, 0);
    const z = s * MOUTH, r = detail === 3 ? 0.32 : 0.45, sides = detail === 3 ? 5 : 3;
    for (let i = 0; i < k; i++) {
      const [u0, u1] = [lerp(-1, 1, i / k), lerp(-1, 1, (i + 1) / k)], q = (u, y) => [u * HALF, y, z];
      rod(out, 'white', q(u0, low(u0)), q(u1, low(u1)), r, r, sides, STEEL);
      if (detail > 1) rod(out, 'white', q(u0, hi(u0) - 0.4), q(u1, hi(u1) - 0.4), r, r, sides, STEEL);
      if (detail > 1) rod(out, 'white', i % 2 ? q(u0, low(u0)) : q(u0, hi(u0) - 0.4), i % 2 ? q(u1, hi(u1) - 0.4) : q(u1, low(u1)), r * 0.6, r * 0.6, 3, TRUSS);
      if (detail === 3 && i) rod(out, 'white', q(u0, low(u0)), q(u0, hi(u0) - 0.4), r * 0.6, r * 0.6, 3, TRUSS);
    }
  }
}

/** The fixed glazed lenses west and east of the track, with their arch and the girder under it. */
function lenses(out, ts, detail) {
  for (const s of [-1, 1]) {
    const edge = ts.filter((t) => Math.abs(((t / RAD + (s > 0 ? 180 : 0)) % 360) - 180) < 52.6).sort((a, b) => ((a / RAD + (s > 0 ? 180 : 0)) % 360) - ((b / RAD + (s > 0 ? 180 : 0)) % 360));
    const E = edge.map((t) => hole(t, dish(holeAt(t)) + 1.3)), m = pick(detail, 1, 2, 2, 5);
    const foot = E[0][1], arch = (z) => foot + (TRACK + 12.8 - foot) * (1 - Math.pow(z / LENS_END, 2));
    const p = (i, v, d = 0) => { const [x, y, z] = E[i], c = 1 - Math.pow(v, 1.8); return [lerp(s * HALF, x, v), lerp(y, arch(z), c) - d, z]; };
    for (let i = 0; i + 1 < E.length; i++) for (let j = 0; j < m; j++) {
      const q = [p(i, j / m), p(i, (j + 1) / m), p(i + 1, (j + 1) / m), p(i + 1, j / m)];
      // The lens runs out to a point at both ends.
      const v = i === 0 ? [q[0], q[2], q[3]] : i + 2 === E.length ? [q[0], q[1], q[2]] : q, w = v.map(([x, y, z]) => [x, y - 0.8, z]);
      const face = (f, c) => (f.length === 3 ? tri(out, 'glass', ...f, c) : quad4(out, 'glass', ...f, c));
      face([...v].reverse(), j % 2 ? LENS : LENS_2);
      if (detail) face(w, rgb('a9bccb'));
    }
    if (detail === 0) continue;
    const x = s * (HALF - 0.4), k = pick(detail, 0, 6, 12, 20), r = detail === 3 ? 0.3 : 0.45;
    // Girder along the opening, white, with the deep truss below it.
    abox(out, 'white', [Math.min(x, x - s * 1.6), TRACK - 1.6, -MOUTH], [Math.max(x, x - s * 1.6), TRACK, MOUTH], STEEL, { bottom: true });
    if (detail > 1) abox(out, 'white', [Math.min(x, x - s * 1.6), TRACK - 9, -MOUTH], [Math.max(x, x - s * 1.6), TRACK - 8, MOUTH], STEEL, { bottom: true });
    for (let i = 0; i < k; i++) {
      const [z0, z1] = [lerp(-LENS_END, LENS_END, i / k), lerp(-LENS_END, LENS_END, (i + 1) / k)], q = (z, y) => [x, y, z];
      rod(out, 'white', q(z0, arch(z0) - 0.5), q(z1, arch(z1) - 0.5), r, r, detail === 3 ? 5 : 3, STEEL);
      if (detail < 2) continue;
      rod(out, 'white', i % 2 ? q(z0, TRACK) : q(z0, arch(z0) - 0.5), i % 2 ? q(z1, arch(z1) - 0.5) : q(z1, TRACK), r * 0.6, r * 0.6, 3, TRUSS);
      if (Math.abs(z0) < MOUTH && Math.abs(z1) < MOUTH) rod(out, 'white', q(z0, TRACK - (i % 2 ? 8 : 1.6)), q(z1, TRACK - (i % 2 ? 1.6 : 8)), 0.42, 0.42, 3, STEEL);
    }
  }
}

const MASTS = [37.9, 72.6, 107.4, 142.1];
/** Eight masts leaning in over the dish, each with a collar, a spike above it and its cables. */
function masts(out, detail) {
  const n = pick(detail, 3, 4, 7, 12);
  for (const s of [-1, 1]) for (const m of MASTS) {
    const a = s * m, foot = at(a, 105, dish(105) - 0.6), tip = at(a, 77, 93.5), P = (f) => [0, 1, 2].map((k) => lerp(foot[k], tip[k], f));
    if (detail === 0) { rod(out, 'white', foot, tip, 1.7, 0.4, n, STEEL); continue; }
    rod(out, 'white', foot, P(0.58), 1.55, 1.25, n, STEEL);
    rod(out, 'white', P(0.58), tip, 1.05, 0.12, n, STEEL);
    lathe(out, 'white', [foot[0], foot[2]], [[dish(107) - 0.9, 3.2, 3.2], [dish(105) + 0.9, 2.3, 2.3]], n, TRUSS, { capTop: true });
    if (detail < 2) continue;
    rod(out, 'white', P(0.55), P(0.6), 1.7, 1.7, n, STEEL);
    rod(out, 'white', P(0.6), P(0.605), 1.7, 1, n, STEEL);
    rod(out, 'white', P(0.545), P(0.55), 1.2, 1.7, n, STEEL);
    const top = P(0.575), r = detail === 3 ? 0.13 : 0.22;
    const ends = [[136, -8], [138, 0], [136, 8], [Math.max(86, holeAt((90 - a) * RAD) + 3), -9], [Math.max(86, holeAt((90 - a) * RAD) + 3), 9]];
    for (const [d, da] of ends) {
      const e = (90 - a - da) * RAD, R = d < 120 ? Math.max(86, holeAt(e) + 2) : d;
      rod(out, 'white', at(a + da, R, dish(R) - 0.1), top, r, r, 3, STEEL);
      if (detail === 3) { const [x, , z] = at2(a + da, R); abox(out, 'white', [x - 0.5, dish(R) - 0.4, z - 0.5], [x + 0.5, dish(R) + 0.7, z + 0.5], TRUSS); }
    }
  }
}

/** The bowl: lower tier, a dark band of boxes, a tall upper tier; squarish by the pitch and round above. */
const ringAt = (a, c, n) => (t, y) => {
  const x = Math.abs(Math.cos(t)) / a, z = Math.abs(Math.sin(t)) / c, r = Math.pow(Math.pow(x, n) + Math.pow(z, n), -1 / n);
  return [r * Math.cos(t), y, r * Math.sin(t)];
};
const row = (s) => ringAt(lerp(41, 120, s), lerp(59.5, 120, s), lerp(6, 2, Math.pow(s, 0.5)));
function bowl(out, ts, detail) {
  if (detail === 0) return band(out, 'seats', row(0), LOW, row(1), 34, ts, SEAT, true);
  const tier = (s0, s1, y0, y1, n, shades) => {
    for (let j = 0; j < n; j++) {
      const a = lerp(s0, s1, j / n), b = lerp(s0, s1, (j + 1) / n), ya = lerp(y0, y1, j / n), yb = lerp(y0, y1, (j + 1) / n);
      if (detail < 2) band(out, 'seats', row(a), ya, row(b), yb, ts, shades[j % shades.length], true);
      else {
        band(out, 'seats', row(a), ya, row(b), ya + 0.1, ts, (i) => shades[(j * 5 + i * 3 + ((i * j) % 4)) % shades.length], true);
        band(out, 'seats', row(b), ya + 0.1, row(b), yb, ts, SEAT_3, true);
      }
    }
  };
  if (detail === 1) {
    band(out, 'seats', row(0), LOW, row(0.36), 4.2, ts, SEAT, true);
    band(out, 'glass', row(0.36), 4.2, row(0.37), 8.8, ts, DARK, true);
    return band(out, 'seats', row(0.37), 8.8, back, 36, ts, SEAT_2, true);
  }
  band(out, 'stone', row(0), LOW, row(0), -9.4, ts, CONCRETE, true);
  tier(0, 0.36, -9.4, 3, pick(detail, 1, 1, 4, 11), [SEAT, SEAT_2, SEAT]);
  band(out, 'stone', row(0.36), 3, row(0.36), 4.2, ts, CONCRETE, true);
  band(out, 'glass', row(0.36), 4.2, row(0.39), 7.6, ts, DARK, true);
  band(out, 'stone', row(0.37), 7.6, row(0.37), 8.8, ts, CONCRETE, true);
  tier(0.37, 1, 8.8, 34, pick(detail, 1, 1, 5, 14), [SEAT_2, SEAT, SEAT_2]);
  band(out, 'shell', row(1), 33.9, back, 36, ts, CEILING, true);
}

function pitch(out, ts, detail) {
  const y = LOW + 0.5, R = row(0);
  if (detail === 0) return quad4(out, 'seats', [-41, y, 59.5], [41, y, 59.5], [41, y, -59.5], [-41, y, -59.5], rgb('477a35'));
  for (let i = 0; i < ts.length; i++) tri(out, 'seats', [0, y, 0], R(ts[(i + 1) % ts.length], y), R(ts[i], y), rgb('477a35'));
  const rect = (z0, x0, z1, x1, h, c) => quad4(out, 'seats', [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], c);
  if (detail === 1) return rect(-54.5, -36, 54.5, 36, y + 0.12, GRASS_2);
  for (let i = 0; i < 10; i++) rect(-54.5 + i * 10.9, -36, -54.5 + (i + 1) * 10.9, 36, y + 0.1, i % 2 ? GRASS : GRASS_2);
  const w = detail === 3 ? 0.14 : 0.25, h = y + 0.17;
  const line = (z0, x0, z1, x1) => rect(Math.min(z0, z1) - w, Math.min(x0, x1) - w, Math.max(z0, z1) + w, Math.max(x0, x1) + w, h, LINE);
  const box = (z0, x0, z1, x1) => { line(z0, x0, z1, x0); line(z0, x1, z1, x1); line(z0, x0, z0, x1); line(z1, x0, z1, x1); };
  box(-52.5, -34, 52.5, 34);
  line(0, -34, 0, 34);
  for (const s of [-1, 1]) { box(s * 52.5, -20.15, s * 36, 20.15); box(s * 52.5, -9.15, s * 47, 9.15); }
  const N = detail === 3 ? 40 : 20;
  const arc = (cz, a0, a1, n) => { for (let i = 0; i < n; i++) { const p = (t, q) => [Math.sin(t) * q, h, cz + Math.cos(t) * q], a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); quad4(out, 'seats', p(a, 9.15 - w), p(a, 9.15 + w), p(b, 9.15 + w), p(b, 9.15 - w), LINE); } };
  arc(0, 0, TAU, N);
  arc(-41.5, -0.925, 0.925, N / 4);
  arc(41.5, Math.PI - 0.925, Math.PI + 0.925, N / 4);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    for (const x of [-3.7, 3.7]) abox(out, 'white', [x - 0.07, y, s * 52.6 - 0.07], [x + 0.07, y + 2.5, s * 52.6 + 0.07], LINE);
    abox(out, 'white', [-3.7, y + 2.4, s * 52.6 - 0.07], [3.7, y + 2.54, s * 52.6 + 0.07], LINE);
    abox(out, 'white', [-33, y, s * 57 - 0.15], [33, y + 1, s * 57 + 0.15], rgb('2f5f9b'));
    abox(out, 'white', [s * 38.6 - 0.15, y, -51], [s * 38.6 + 0.15, y + 1, 51], rgb('2f5f9b'));
  }
}

/** The stairs to the east, and the two three-storey pavilions built round courts on either side of them. */
const OUT = [[149.3, 37.1], [196.1, 42.6], [194.4, 55.8], [191.7, 69.1], [187.5, 87.5], [182.7, 100.1], [178.7, 111.6], [133.9, 94.9]];
const IN = [[148.1, 45.4], [188.4, 50.4], [184.9, 66.8], [179.7, 85.2], [174.6, 101.2], [137.6, 87]];
function pavilions(out, detail) {
  for (const s of [-1, 1]) {
    const o = OUT.map(([x, z]) => [x, z * s]), i = IN.map(([x, z]) => [x, z * s]);
    const TOP = -0.6, edge = (p, q, face) => {
      const [a, b] = (face > 0) === (s > 0) ? [q, p] : [p, q], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]]), L];
    };
    const wall = (p, q, face) => {
      const [F, L] = edge(p, q, face);
      pane(out, 'stone', F, -L / 2, L / 2, -13, TOP, 0, CREAM);
      if (detail < 1) return;
      const n = Math.max(1, Math.floor((L - 1) / (detail === 3 ? 4.1 : detail === 2 ? 4.1 : 9)));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) / n - 0.5) * L;
        if (detail === 1) { pane(out, 'glass', F, u - 3, u + 3, -9.6, -2.6, 0.12, rgb('8f8a7c')); continue; }
        if (face > 0) {
          pane(out, 'glass', F, u - 0.75, u + 0.75, -10.4, -8.2, 0.06, PANE_3);
          pane(out, 'glass', F, u - 0.75, u + 0.75, -7, -4.6, 0.06, PANE_3);
          pane(out, 'glass', F, u - 0.75, u + 0.75, -3.6, -2, 0.06, PANE_3);
          if (detail === 3) for (const y of [-7.35, -3.95]) strip(out, 'stone', F, u - 1.05, u + 1.05, y, y + 0.25, 0, 0.18, CREAM_2);
        } else {
          archPane(out, 'glass', F, u, LOW + 0.4, 1.45, -6.6, 1.45, detail === 3 ? 8 : 4, 0.06, rgb('4a463e'));
          pane(out, 'glass', F, u - 0.75, u + 0.75, -3.9, -2, 0.06, PANE_3);
        }
      }
      if (detail > 1) {
        strip(out, 'stone', F, -L / 2, L / 2, -4.55, -4.2, 0, 0.22, CREAM_2, detail === 3);
        strip(out, 'stone', F, -L / 2, L / 2, TOP - 0.7, TOP, 0, 0.5, CREAM_2, true);
      }
    };
    for (let k = 0; k + 1 < o.length; k++) wall(o[k], o[k + 1], 1);
    for (let k = 0; k + 1 < i.length; k++) wall(i[k], i[k + 1], -1);
    wall(o[7], i[5], 1);
    wall(i[0], o[0], 1);
    // Roof between the two outlines, and the paved court.
    const far = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 3], [5, 4], [6, 4], [7, 5]];
    const up = (a, b, c) => { const v = [a, b, c].map(([x, z]) => [x, TOP, z]); const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(cr) > 1e-6) tri(out, 'stone', ...(cr < 0 ? v : v.reverse()), FLAT); };
    for (let k = 0; k < 7; k++) {
      const [a, b] = [far[k], far[k + 1]];
      up(o[a[0]], o[b[0]], i[a[1]]);
      if (a[1] !== b[1]) up(o[b[0]], i[b[1]], i[a[1]]);
    }
    const ct = i.reduce((q, p) => [q[0] + p[0] / i.length, q[1] + p[1] / i.length], [0, 0]);
    for (let k = 0; k < i.length; k++) { const [a, b] = [i[k], i[(k + 1) % i.length]], v = [[ct[0], LOW + 0.3, ct[1]], [a[0], LOW + 0.3, a[1]], [b[0], LOW + 0.3, b[1]]]; tri(out, 'stone', ...(s > 0 ? v.reverse() : v), CONCRETE_2); }
  }
}
function stairs(out, detail) {
  const flights = [[144.5, 160, 0, -3.8], [165, 178, -3.8, -7.6], [183, 195, -7.6, LOW - 0.1]];
  const n = pick(detail, 1, 1, 4, 10);
  if (detail === 0) return flights.forEach(([x0, x1, , y1], f) => abox(out, 'stone', [x0, -13, -29], [flights[f + 1]?.[0] ?? 199, y1 + 1.6, 29], CONCRETE));
  flights.forEach(([x0, x1, y0, y1], f) => {
    const next = flights[f + 1]?.[0] ?? 199;
    for (const s of [-1, 1]) {
      const z0 = Math.min(s * 9, s * 28), z1 = Math.max(s * 9, s * 28);
      for (let k = 0; k < n; k++) abox(out, 'stone', [lerp(x0, x1, k / n), -13, z0], [lerp(x0, x1, (k + 1) / n), lerp(y0, y1, (k + 0.5) / n), z1], k % 2 ? STEP : CONCRETE);
      abox(out, 'stone', [x1, -13, z0], [next, y1, z1], CONCRETE_2);
      if (detail) abox(out, 'stone', [x0, -13, s * 28.6 - 0.6], [next, y0 + 1, s * 28.6 + 0.6], CONCRETE);
      if (detail > 1) abox(out, 'stone', [x0, -13, s * 8.6 - 0.4], [next, y0 + 0.5, s * 8.6 + 0.4], CONCRETE);
    }
    abox(out, 'stone', [x0, -13, -8.2], [next, y0 - 0.4, 8.2], CONCRETE);
    if (detail) quad4(out, 'seats', [x0 + 0.6, y0 - 0.26, 7.8], [next - 0.6, y0 - 0.26, 7.8], [next - 0.6, y0 - 0.26, -7.8], [x0 + 0.6, y0 - 0.26, -7.8], LAWN);
  });
}

function build(out, detail) {
  const quarter = [0, 18, 36, 52.5, 67.5, 90];
  const coarse = [...quarter, ...quarter.slice(1, 5).reverse().map((t) => 180 - t)];
  const ts = detail ? circle(pick(detail, 0, 48, 96, 144)) : [...coarse, ...coarse.map((t) => t + 180)].map((t) => t * RAD);
  podium(out, ts, detail);
  body(out, ts, detail);
  dishRoof(out, ts, detail);
  halves(out, ts, detail);
  lenses(out, ts, detail);
  masts(out, detail);
  const inner = detail === 0 ? ts : circle(pick(detail, 24, 24, 48, 144));
  bowl(out, inner, detail);
  pitch(out, inner, detail);
  pavilions(out, detail);
  stairs(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shell', 'dish', 'glass', 'white', 'stone', 'seats'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

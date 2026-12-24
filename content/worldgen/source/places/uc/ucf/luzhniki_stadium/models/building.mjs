/**
 * Luzhniki Stadium, Moscow (Alexander Vlasov and others, 1955-1956; roof 1996-1997, bowl rebuilt
 * 2013-2017): the cream arcaded wall of the 1950s oval kept as a screen round the new bowl, a ring of 72
 * tall columns before it carrying a deep fascia, and on that a shallow translucent dome with an oval opening.
 *
 * Frame (footprint.json): the middle of the pitch is the origin, +X is the long axis (south-east) and +Z
 * faces the river (south-west), where the great stair is. Y = 0 is the ground outside. Everything is drawn
 * on rings about the centre; `d` is how far a ring lies inside the edge of the fascia. Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  shell: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.05 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  seats: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const CREAM = rgb('e6d9c4'),
  PALE = rgb('f0e8d8'),
  PIER = rgb('dccbb2'),
  PLINTH = rgb('9d968b'),
  COLUMN = rgb('ddd6bd'),
  FASCIA = rgb('a4977a'),
  DECK = rgb('b3a585'),
  FIN = rgb('c6bda2'),
  SHELL = rgb('e4e9ec'),
  SHELL_2 = rgb('dbe1e5'),
  SEAM = rgb('b4ad9b'),
  CLEAR = rgb('a9bbc6'),
  DARK = rgb('3d3c3a'),
  PANE = rgb('4b545a'),
  STEEL = rgb('b4b8b8'),
  UNDER = rgb('c3c7c8'),
  STEP = rgb('b9b4a9'),
  CONCRETE = rgb('a7a5a0'),
  SEAT = rgb('8c2f3a'),
  SEAT_2 = rgb('a8434a'),
  SEAT_3 = rgb('742631'),
  GRASS = rgb('4f8a3a'),
  GRASS_2 = rgb('5c9a43'),
  LINE = rgb('f4f6f2');

const A = 158.3, C = 125.3, SHAPE = 2.24;
const FLOOR = 2.2, WALL_TOP = 18.6, SOFFIT = 22.6, EDGE = 27.6;
const WALL = 8.5;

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
/** The point at polar angle `t` of the ring `d` metres inside the edge. */
const ringAt = (a, c, n) => (t, y) => {
  const x = Math.abs(Math.cos(t)) / a, z = Math.abs(Math.sin(t)) / c;
  const r = Math.pow(Math.pow(x, n) + Math.pow(z, n), -1 / n);
  return [r * Math.cos(t), y, r * Math.sin(t)];
};
const outer = (d) => ringAt(A - d, C - d * 0.95, SHAPE);

/** Angles that divide the edge into 72 equal bays, a column standing at each. */
const BAYS = (() => {
  const N = 2880, at = outer(3.5), p = Array.from({ length: N + 1 }, (_, i) => at((i / N) * TAU, 0));
  const len = [0];
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]));
  const out = [];
  for (let k = 0, i = 0; k <= 144; k++) {
    const want = (k / 144) * len[N];
    while (i < N - 1 && len[i + 1] < want) i++;
    out.push(((i + (want - len[i]) / (len[i + 1] - len[i])) / N) * TAU);
  }
  return out;
})();
const angle = (k) => BAYS[(Math.round(k * 2) + 288) % 144];

/** The strip between two rings, seen from outside or above; `inside` turns it to the pitch. */
function band(out, slot, lo, y0, hi, y1, ts, color, inside = false) {
  const c = typeof color === 'function' ? color : () => color;
  for (let i = 0; i < ts.length; i++) {
    const s = ts[i], t = ts[(i + 1) % ts.length];
    const q = [lo(s, y0), hi(s, y1), hi(t, y1), lo(t, y0)];
    quad4(out, slot, ...(inside ? q.reverse() : q), c(i));
  }
}

/** The face of one bay between the angles s and t at depth d: +u runs clockwise, outward is the front. */
function bay(s, t, d) {
  const a = outer(d)(s, 0), b = outer(d)(t, 0);
  return [facade([(a[0] + b[0]) / 2, (a[2] + b[2]) / 2], [a[0] - b[0], a[2] - b[2]]), Math.hypot(a[0] - b[0], a[2] - b[2]) / 2];
}

const STAIRS = [2, 8, 27, 33, 38, 44, 50, 57, 63, 69];
/** The old wall: plinth, arches, tall windows and a clerestory in every half bay, a cornice over them. */
function wall(out, ts, detail) {
  const W = outer(WALL);
  if (detail) band(out, 'stone', W, -2, W, FLOOR, ts, PLINTH);
  band(out, 'stone', W, detail ? FLOOR : -2, W, WALL_TOP, ts, CREAM);
  band(out, 'stone', W, WALL_TOP, outer(WALL + 3), WALL_TOP, ts, PALE);
  band(out, 'metal', outer(WALL + 2.6), WALL_TOP - 0.2, outer(WALL + 2.6), SOFFIT + 0.2, ts, DARK);
  if (detail === 0) {
    const G = outer(WALL - 0.25);
    band(out, 'glass', G, 6.4, G, 12.6, ts, rgb('7d7a74'));
    return;
  }
  const n = detail === 1 ? 72 : 144, step = 72 / n;
  for (let i = 0; i < n; i++) {
    const [F, hw] = bay(angle(i * step), angle((i + 1) * step), WALL);
    const k = Math.floor(i * step);
    const stair = STAIRS.includes(k) || (k >= 16 && k < 20);
    if (detail === 1) {
      for (const s of [-1, 1]) pane(out, 'glass', F, s * hw * 0.5 - 1.9, s * hw * 0.5 + 1.9, stair && k < 16 ? 2.4 : 6.4, 11, 0.16, PANE);
      pane(out, 'glass', F, -hw + 1.2, hw - 1.2, 12, 13.8, 0.16, rgb('86807a'));
      pane(out, 'glass', F, -hw + 1.2, hw - 1.2, 2.6, 4.7, 0.16, rgb('7a746c'));
      continue;
    }
    const w = 1.95, tall = stair && (k < 16 || k > 19) && true;
    if (detail === 2) {
      if (tall) pane(out, 'glass', F, -w, w, FLOOR, 8.4, 0.08, PANE);
      else {
        pane(out, 'glass', F, -w, w, FLOOR + 0.1, 4.7, 0.08, PANE);
        pane(out, 'glass', F, -w, w, 6.1, 10.8, 0.08, PANE);
      }
      pane(out, 'glass', F, -w, w, tall ? 9.6 : 11.9, 13.7, 0.08, PANE);
      strip(out, 'stone', F, -hw, -hw + 0.62, FLOOR, 14.6, 0, 0.45, PIER);
      strip(out, 'stone', F, hw - 0.62, hw, FLOOR, 14.6, 0, 0.45, PIER);
    } else {
      archPane(out, 'glass', F, 0, FLOOR + 0.05, w, tall ? 7.4 : 4.2, tall ? 1 : 0.62, 6, 0.06, PANE);
      const rows = tall ? [[9.7, 11], [11.9, 13.7]] : [[6.1, 10.8], [11.9, 13.7]];
      for (const [a, b] of rows) {
        pane(out, 'glass', F, -w, w, a, b, 0.06, PANE);
        for (const u of [-w / 2, 0, w / 2]) strip(out, 'stone', F, u - 0.13, u + 0.13, a, b, 0.05, 0.22, PALE);
      }
      strip(out, 'stone', F, -w - 0.2, w + 0.2, rows[0][0] - 0.45, rows[0][0] - 0.1, 0, 0.3, PALE, true);
      // Panel between the storeys and the pilaster on each side.
      for (const s of [-1, 1]) pane(out, 'stone', F, s * w * 0.5 - 0.75, s * w * 0.5 + 0.75, 11.12, 11.6, 0.07, PIER);
      strip(out, 'stone', F, -hw, -hw + 0.62, FLOOR, 14.4, 0, 0.5, PIER, true);
      strip(out, 'stone', F, hw - 0.62, hw, FLOOR, 14.4, 0, 0.5, PIER, true);
      for (let j = 0; j < 4; j++) strip(out, 'stone', F, -hw + (j + 0.28) * hw * 0.5, -hw + (j + 0.72) * hw * 0.5, 16.15, 16.75, 0, 0.5, PIER);
    }
  }
  if (detail > 1) {
    const B = outer(WALL - 0.75);
    band(out, 'stone', W, 16.7, B, 16.9, ts, PIER, true);
    band(out, 'stone', B, 16.9, B, 17.7, ts, PALE);
    band(out, 'stone', B, 17.7, outer(WALL - 0.2), 17.9, ts, PALE);
    const D = outer(WALL - 0.3);
    band(out, 'stone', D, 17.9, D, WALL_TOP + 0.15, ts, PALE);
    band(out, 'stone', D, WALL_TOP + 0.15, outer(WALL + 0.4), WALL_TOP + 0.15, ts, PALE);
  }
}

/** Seventy-two columns, square, with a plain collar under the fascia. */
function columns(out, detail) {
  if (detail === 0) return;
  for (let k = 0; k < 72; k++) {
    const t = angle(k), p = outer(3.5)(t, 0), q = outer(0)(t, 0);
    const F = facade([p[0], p[2]], [q[2] - p[2], p[0] - q[0]]);
    if (detail === 1) {
      fbox(out, 'stone', F, -0.95, 0.95, -1.5, SOFFIT + 0.05, -0.9, 0.9, COLUMN);
      continue;
    }
    fbox(out, 'stone', F, -0.8, 0.8, -1.5, SOFFIT + 0.05, -0.95, 0.95, COLUMN);
    if (detail === 3) {
      fbox(out, 'stone', F, -0.95, 0.95, -1.5, 1.1, -1.1, 1.1, PLINTH);
      fbox(out, 'stone', F, -0.92, 0.92, 18.4, 18.9, -1.07, 1.07, PALE);
      fbox(out, 'stone', F, -0.92, 0.92, SOFFIT - 0.5, SOFFIT, -1.07, 1.07, PALE);
    }
  }
}

/** Fascia, gutter deck with its fins, the translucent shell and the clear ring round the opening. */
const profile = (s) => [13 + 55 * s, 32.7 + 13.3 * (1 - Math.pow(1 - s, 1.55))];
function roof(out, ts, detail) {
  const E = outer(0), E2 = outer(0.6);
  band(out, 'metal', E2, SOFFIT, E, EDGE, ts, FASCIA);
  band(out, 'metal', E2, SOFFIT, outer(WALL + 2.8), SOFFIT, ts, DARK, true);
  band(out, 'metal', E, EDGE, outer(15), 30, ts, DECK);
  band(out, 'metal', outer(15), 29.9, outer(detail ? 15 : 13), 32.6, ts, DARK);
  if (detail) band(out, 'shell', outer(15.1), 32.4, outer(13), 32.4, ts, FIN, true);
  if (detail) band(out, 'shell', outer(13), 32.4, outer(13), 32.7, ts, FIN);
  const rows = pick(detail, 2, 3, 6, 6);
  for (let j = 0; j < rows; j++) {
    const [d0, y0] = profile(j / rows), [d1, y1] = profile((j + 1) / rows);
    band(out, 'shell', outer(d0), y0, outer(d1), y1, ts, (i) => (detail > 1 && (i + j) % 2 ? SHELL_2 : SHELL));
  }
  // The raised kerb and the clear ring.
  const [dk, yk] = profile(1);
  if (detail) band(out, 'metal', outer(dk), yk, outer(dk), yk + 0.7, ts, FASCIA);
  band(out, 'glass', outer(dk), detail ? yk + 0.7 : yk, outer(82.5), yk + 1.3, ts, CLEAR);
  band(out, 'metal', outer(82.5), yk + 0.5, outer(82.5), yk + 1.3, ts, STEEL, true);
  if (detail === 0) return band(out, 'metal', outer(82.4), yk + 1.2, outer(14), 31, ts, UNDER);
  // Underneath: ceiling, ring truss and the clear ring from below.
  const ceil = (s) => { const [d, y] = profile(s); return [d, y - 1.6]; };
  const cr = detail > 1 ? 3 : 1;
  for (let j = 0; j < cr; j++) {
    const [d0, y0] = ceil(0.08 + (0.84 * j) / cr), [d1, y1] = ceil(0.08 + (0.84 * (j + 1)) / cr);
    band(out, 'shell', outer(d0), y0, outer(d1), y1, ts, UNDER, true);
  }
  const [dt] = ceil(0.92);
  band(out, 'metal', outer(dt), 40.4, outer(dt), 44.4, ts, STEEL);
  band(out, 'metal', outer(dt), 40.4, outer(dt + 2.4), 40.4, ts, STEEL, true);
  band(out, 'metal', outer(dt + 2.4), 40.4, outer(dt + 2.4), 45.6, ts, rgb('9ea3a4'), true);
  band(out, 'glass', outer(dt + 2.4), 45.6, outer(82.5), yk + 0.5, ts, rgb('c6d2d8'), true);
  if (detail < 2) return;
  for (let k = 0; k < 72; k++) {
    const t = angle(k);
    // The tapering box beam that crosses the deck to the edge of the shell.
    const a = outer(4)(t, 0), b = outer(15)(t, 0), l = Math.hypot(a[0] - b[0], a[2] - b[2]), ux = (a[0] - b[0]) / l, uz = (a[2] - b[2]) / l;
    const v = (d, w, y) => { const p = outer(d)(t, y); return [p[0] - uz * w, y, p[2] + ux * w]; };
    const h = 0.65;
    quad4(out, 'metal', v(4, h, 28), v(4, -h, 28), v(15, -h, 32.6), v(15, h, 32.6), FIN);
    tri(out, 'metal', v(4, h, 28), v(15, h, 32.6), v(15, h, 29.8), FIN);
    tri(out, 'metal', v(4, -h, 28), v(15, -h, 29.8), v(15, -h, 32.6), FIN);
    // Seam over each beam.
    const w = 0.3;
    for (let j = 0; j < rows; j++) {
      const [d0, y0] = profile(j / rows), [d1, y1] = profile((j + 1) / rows);
      quad4(out, 'shell', v(d0, w, y0 + 0.14), v(d0, -w, y0 + 0.14), v(d1, -w, y1 + 0.14), v(d1, w, y1 + 0.14), SEAM);
    }
    if (detail === 3) {
      // Beams under the ceiling and the posts and braces of the ring truss.
      for (let j = 0; j < 3; j++) {
        const [d0, y0] = ceil(0.08 + 0.28 * j), [d1, y1] = ceil(0.08 + 0.28 * (j + 1));
        quad4(out, 'metal', v(d1, 0.25, y1 - 0.9), v(d1, -0.25, y1 - 0.9), v(d0, -0.25, y0 - 0.9), v(d0, 0.25, y0 - 0.9), STEEL);
        quad4(out, 'metal', v(d0, 0.25, y0), v(d0, 0.25, y0 - 0.9), v(d1, 0.25, y1 - 0.9), v(d1, 0.25, y1), STEEL);
        quad4(out, 'metal', v(d0, -0.25, y0 - 0.9), v(d0, -0.25, y0), v(d1, -0.25, y1), v(d1, -0.25, y1 - 0.9), STEEL);
      }
      const D = outer(dt + 2.55), p = D(t, 0), q = D(angle(k + 0.5), 0), r = D(angle(k + 1), 0);
      for (const [m, n, up] of [[p, q, 1], [q, r, 0]]) {
        const [ya, yb] = up ? [40.7, 45] : [45, 40.7];
        quad4(out, 'metal', [m[0], ya, m[2]], [n[0], yb, n[2]], [n[0], yb + 0.45, n[2]], [m[0], ya + 0.45, m[2]], DARK);
      }
    }
  }
  if (detail === 3) for (let j = 1; j < rows; j++) {
    const [d, y] = profile(j / rows);
    band(out, 'shell', outer(d - 0.2), y + 0.1, outer(d + 0.2), y + 0.2, ts, SEAM);
  }
}

/** The bowl: a lower stand, a dark band of boxes, an upper stand; rows follow the pitch below and the oval above. */
const row = (s) => ringAt(lerp(61.5, A - 17.5, s), lerp(43, C - 16.8, s), lerp(5.2, SHAPE, Math.pow(s, 0.55)));
function bowl(out, ts, detail) {
  if (detail === 0) {
    band(out, 'seats', row(0), 0.4, row(0.5), 14, ts, SEAT, true);
    band(out, 'seats', row(0.5), 14, row(1), 31.5, ts, SEAT_2, true);
    return;
  }
  const tier = (s0, s1, y0, y1, n, shades) => {
    for (let j = 0; j < n; j++) {
      const a = lerp(s0, s1, j / n), b = lerp(s0, s1, (j + 1) / n), ya = lerp(y0, y1, j / n), yb = lerp(y0, y1, (j + 1) / n);
      const shade = (i) => { const c = shades[(j * 5 + i * 3 + ((i * j) % 4)) % shades.length]; return c; };
      if (detail < 2) band(out, 'seats', row(a), ya, row(b), yb, ts, shades[j % shades.length], true);
      else {
        band(out, 'seats', row(a), ya, row(b), ya + 0.1, ts, shade, true);
        band(out, 'seats', row(b), ya + 0.1, row(b), yb, ts, SEAT_3, true);
      }
    }
  };
  band(out, 'stone', row(0), 0, row(0), 1.6, ts, CONCRETE, true);
  tier(0, 0.5, 1.6, 13, pick(detail, 1, 1, 5, 12), [SEAT, SEAT_2, SEAT]);
  band(out, 'stone', row(0.5), 13, row(0.5), 14, ts, PALE, true);
  band(out, 'glass', row(0.5), 14, row(0.52), 16.4, ts, DARK, true);
  band(out, 'stone', row(0.51), 16.4, row(0.51), 17.4, ts, PALE, true);
  tier(0.51, 1, 17.4, 30.2, pick(detail, 1, 1, 5, 12), [SEAT_2, SEAT, SEAT_2]);
  band(out, 'metal', row(1), 30.1, row(1), 32.6, ts, DARK, true);
  if (detail < 2) return;
  // Stairs between the blocks.
  const n = detail === 3 ? 72 : 36;
  for (let k = 0; k < n; k++) {
    const t = angle((k * 72) / n + 0.5);
    for (const [s0, s1, y0, y1] of [[0, 0.5, 1.6, 13], [0.51, 1, 17.4, 30.2]]) {
      const m = detail === 3 ? 4 : 1, rise = (y1 - y0) / (detail === 3 ? 12 : 5);
      for (let j = 0; j < m; j++) {
        const a = row(lerp(s0, s1, j / m))(t, lerp(y0, y1, j / m) + rise + 0.05), b = row(lerp(s0, s1, (j + 1) / m))(t, lerp(y0, y1, (j + 1) / m) + (j + 1 < m ? rise + 0.05 : 0.05));
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * 0.6, nz = ((b[0] - a[0]) / l) * 0.6;
        quad4(out, 'stone', [a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], STEP);
      }
    }
  }
}

function pitch(out, ts, detail) {
  const y = 0.45, mid = [0, y, 0], R = row(0);
  for (let i = 0; i < ts.length; i++) tri(out, 'seats', mid, R(ts[(i + 1) % ts.length], y), R(ts[i], y), rgb('47793a'));
  const rect = (x0, z0, x1, z1, h, c) => quad4(out, 'seats', [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], c);
  if (detail === 0) return;
  if (detail === 1) return rect(-54.5, -36, 54.5, 36, y + 0.12, GRASS_2);
  for (let i = 0; i < 10; i++) rect(-54.5 + i * 10.9, -36, -54.5 + (i + 1) * 10.9, 36, y + 0.1, i % 2 ? GRASS : GRASS_2);
  const w = detail === 3 ? 0.14 : 0.25, h = y + 0.17;
  const line = (x0, z0, x1, z1) => rect(Math.min(x0, x1) - w, Math.min(z0, z1) - w, Math.max(x0, x1) + w, Math.max(z0, z1) + w, h, LINE);
  const box = (x0, z0, x1, z1) => { line(x0, z0, x1, z0); line(x0, z1, x1, z1); line(x0, z0, x0, z1); line(x1, z0, x1, z1); };
  box(-52.5, -34, 52.5, 34);
  line(0, -34, 0, 34);
  for (const s of [-1, 1]) {
    box(s * 52.5, -20.15, s * 36, 20.15);
    box(s * 52.5, -9.15, s * 47, 9.15);
  }
  const N = detail === 3 ? 40 : 20;
  const arc = (cx, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); const p = (t, q) => [cx + Math.cos(t) * q, h, Math.sin(t) * q]; quad4(out, 'seats', p(a, r - w), p(b, r - w), p(b, r + w), p(a, r + w), LINE); } };
  arc(0, 9.15, 0, TAU, N);
  arc(-41.5, 9.15, -0.925, 0.925, N / 4);
  arc(41.5, 9.15, Math.PI - 0.925, Math.PI + 0.925, N / 4);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    for (const z of [-3.7, 3.7]) abox(out, 'metal', [s * 52.6 - 0.07, y, z - 0.07], [s * 52.6 + 0.07, y + 2.5, z + 0.07], LINE);
    abox(out, 'metal', [s * 52.6 - 0.07, y + 2.4, -3.7], [s * 52.6 + 0.07, y + 2.54, 3.7], LINE);
    abox(out, 'metal', [s * 58 - 0.15, y, -34], [s * 58 + 0.15, y + 1, 34], rgb('2c4f7c'));
    abox(out, 'metal', [-52, y, s * 39.5 - 0.15], [52, y + 1, s * 39.5 + 0.15], rgb('2c4f7c'));
    // Screens hung from the ring truss over the two goals.
    abox(out, 'metal', [s * 77.4 - 0.4, 38.2, -8.5], [s * 77.4 + 0.4, 45, 8.5], DARK);
    const F = facade([s * 77 - 0, 0], [0, s]);
    pane(out, 'glass', F, -8, 8, 38.8, 44.4, 0.1, rgb('3f6f9e'));
  }
}

/** A flight of steps from the floor of the old wall down to the ground, in the frame F, from depth d0 to d1. */
function stairs(out, F, u0, u1, landing, d1, n) {
  fbox(out, 'stone', F, u0, u1, -1.5, FLOOR, -0.4, landing, STEP);
  for (let i = 0; i < n; i++) fbox(out, 'stone', F, u0, u1, -1.5, FLOOR - ((i + 1) * FLOOR) / (n + 1), lerp(landing, d1, i / n), lerp(landing, d1, (i + 1) / n), i % 2 ? STEP : PALE);
}
function terraces(out, detail) {
  if (detail === 0) return;
  for (const k of STAIRS) {
    const [F, hw] = bay(angle(k), angle(k + 1), WALL);
    stairs(out, F, -hw + 1.2, hw - 1.2, 4, 9.2, pick(detail, 0, 1, 3, 9));
  }
  // The great stair to the river.
  const z = C - WALL * 0.95 - 0.3, F = facade([0, z], [1, 0]);
  stairs(out, F, -24, 24, 17, 27, pick(detail, 0, 1, 4, 11));
  if (detail > 1) for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 24 - 0.5, s * 24 + 0.5, -1.5, FLOOR + 0.9, 7, 17.2, PIER);
    fbox(out, 'stone', F, s * 24 - 0.5, s * 24 + 0.5, -1.5, 1, 17.2, 27.4, PIER);
  }
}

function build(out, detail) {
  const n = pick(detail, 24, 36, 72, 144), ts = Array.from({ length: n }, (_, i) => angle((i * 72) / n));
  wall(out, ts, detail);
  columns(out, detail);
  roof(out, ts, detail);
  bowl(out, ts, detail);
  pitch(out, ts, detail);
  terraces(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['stone', 'glass', 'shell', 'metal', 'seats'] });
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

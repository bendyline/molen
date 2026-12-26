/**
 * Leal Senado, Macau: the old Loyal Senate on the square named after it. A white two-storey front block of 1876 with grey
 * granite pilasters, cornices and window frames, its middle bay under a wide pediment; behind it lower wings round a
 * small stepped court and a garden cut into the hill, closed by a curved wall with a fountain.
 *
 * Frame (footprint.json): origin in the middle of the middle bay's front, +Z out of the door to the square (north-east),
 * Y = 0 the pavement at the door. Plans after the mapped outline; the front is measured in three photographs fitted to
 * the mapped corners, the street side in one of them; the garden is scaled from photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { curve, disc, field, fill, orders, range, splay, strip } from './gothic.mjs';
import { bar, box, flat, frame, lathe, patch, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  ground: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.55 },
};

const WHITE = rgb('eceae4'),
  WORN = rgb('dcdad3'),
  GRANITE = rgb('9b9184'),
  GRANITE2 = rgb('877d70'),
  GRANITE3 = rgb('958b7e'),
  DARK = rgb('625b50'),
  TILE = rgb('8f6550'),
  TILE2 = rgb('a37660'),
  DECK = rgb('8a8780'),
  GREEN = rgb('17302f'),
  LEAF = rgb('21433f'),
  GLASS = rgb('4d5b60'),
  IRON = rgb('1d2623'),
  INK = rgb('24262a'),
  BLUE = rgb('8f9fb8'),
  BLUE2 = rgb('5a76a6'),
  POT = rgb('d6d3c8'),
  PLANT = rgb('46602f'),
  BLOOM = rgb('b8503e'),
  IVY = rgb('4a5a34'),
  PAVE = rgb('9d978a'),
  EMBLEM = rgb('1f6b4a'),
  PALE = rgb('e9efe9');
const O = frame(0, 0, 0);
/** Floors, cornices and parapets of the front block, and the lower ones behind it. */
const H = { plinth: 1.17, string: 5.42, floor: 6.2, arch: 11.15, cornice: 13.1, top: 13.66, coping: 14.47 },
  R = { cornice: 10.8, top: 11.4, coping: 12.1 },
  GARDEN = 2.7,
  FOOT = -2.5;
const XL = -22.45,
  XR = 22.83,
  BAY = 7.42,
  WING = -0.73;
const FRONT = [[XL, -10], [XL, WING], [-BAY, WING], [-BAY, 0], [BAY, 0], [BAY, WING], [XR, WING], [27.2, -11.2]];
/** The lower buildings, from the front block's right end round the garden to its left end. */
const REAR = [[24.5, -11.1], [24.5, -14.4], [17.5, -18.4], [17.4, -20], [26.15, -16.8], [30.4, -25.9], [12.9, -25.9], [-11.9, -25.9], [-11.9, -35.4], [-15.4, -41.3], [-14.7, -44.4], [XL, -44.1], [XL, -10]];
const COURT = [[-4.9, -18.4], [5.1, -18.4], [5.1, -12.2], [-4.9, -12.2]];
/** The curved garden wall, from the left wing round to the building's rear wall. */
const CURVE = [[-11.9, -35.4], [-8.6, -38.9], [-4.8, -41.4], [-0.6, -42.4], [3.6, -41.8], [7.6, -39.4], [10.8, -35.6], [12.5, -31], [12.9, -25.9]];
const south = (z) => side(O, [0, z], [1, z]);

// --------------------------------------------------------------------------- general parts

/** The path moved out by d, with mitred corners. */
function offset(path, d, closed) {
  const n = path.length,
    N = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return path.map((p, i) => {
    const a = i || closed ? N(path[(i + n - 1) % n], p) : null,
      b = i + 1 < n || closed ? N(p, path[(i + 1) % n]) : null,
      [u, v] = [a ?? b, b ?? a],
      k = Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + ((u[0] + v[0]) / k) * d, p[1] + ((u[1] + v[1]) / k) * d];
  });
}
/** A moulding along a path from y0 to y1, standing from `back` to d out of it. */
function band(out, slot, path, y0, y1, d, color, { closed = false, bottom = true, top = true, back = 0, ends = false, skip = [], topColor = color } = {}) {
  const a = offset(path, back, closed),
    b = offset(path, d, closed),
    n = closed ? path.length : path.length - 1;
  for (let i = 0; i < n; i++) {
    if (skip.includes(i)) continue;
    const j = (i + 1) % path.length,
      P = (v, y) => [v[0], y, v[1]];
    quad(out, slot, O, P(b[i], y0), P(b[j], y0), P(b[j], y1), P(b[i], y1), color);
    if (top) quad(out, slot, O, P(b[i], y1), P(b[j], y1), P(a[j], y1), P(a[i], y1), topColor);
    if (bottom) quad(out, slot, O, P(a[i], y0), P(a[j], y0), P(b[j], y0), P(b[i], y0), color);
  }
  if (!ends) return;
  const e = path.length - 1;
  quad(out, slot, O, [a[0][0], y0, a[0][1]], [b[0][0], y0, b[0][1]], [b[0][0], y1, b[0][1]], [a[0][0], y1, a[0][1]], color);
  quad(out, slot, O, [b[e][0], y0, b[e][1]], [a[e][0], y0, a[e][1]], [a[e][0], y1, a[e][1]], [b[e][0], y1, b[e][1]], color);
}
/** A level surface over any outline, seen from above. */
function level(out, slot, points, y, color) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let p = points.slice();
  const area = p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0);
  if (area > 0) p.reverse();
  const Y = typeof y === 'number' ? () => y : y;
  while (p.length > 2) {
    let done = false;
    for (let i = 0; i < p.length && !done; i++) {
      const [a, b, c] = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length]];
      if (cross(a, b, c) > -1e-6) continue;
      if (p.some((q) => q !== a && q !== b && q !== c && cross(a, b, q) < -1e-6 && cross(b, c, q) < -1e-6 && cross(c, a, q) < -1e-6)) continue;
      tri(out, slot, [a[0], Y(a), a[1]], [b[0], Y(b), b[1]], [c[0], Y(c), c[1]], color);
      p.splice(i, 1);
      done = true;
    }
    if (!done) return;
  }
}
/** A wall from u0 to u1 with rectangular openings, r deep: columns { u, w, holes: [[y0, y1], …] } from left to right. */
function wall(out, S, u0, u1, y0, y1, columns, detail, color = WHITE, r = 0.18) {
  if (detail < 2) return flat(out, 'white', S, u0, u1, y0, y1, 0, color);
  let u = u0;
  for (const { u: c, w, holes } of columns) {
    const [a, b] = [c - w / 2, c + w / 2];
    if (a - u > 0.01) flat(out, 'white', S, u, a, y0, y1, 0, color);
    let y = y0;
    for (const [h0, h1] of holes) {
      if (h0 - y > 0.01) flat(out, 'white', S, a, b, y, h0, 0, color);
      const q = [[a, h0], [b, h0], [b, h1], [a, h1]];
      for (let i = 0; i < 4; i++) quad(out, 'granite', S.f, S.q(...q[i], 0), S.q(...q[(i + 1) % 4], 0), S.q(...q[(i + 1) % 4], -r), S.q(...q[i], -r), GRANITE2);
      y = h1;
    }
    if (y1 - y > 0.01) flat(out, 'white', S, a, b, y, y1, 0, color);
    u = b;
  }
  if (u1 - u > 0.01) flat(out, 'white', S, u, u1, y0, y1, 0, color);
}
/** Glazed leaves in an opening: `n` leaves of cols × rows panes over a solid foot. */
function leaves(out, S, u, w, y0, y1, detail, { n = 2, cols = 2, rows = 5, foot = 0.5, d = -0.17 } = {}) {
  const dd = detail > 1 ? d : 0.03;
  flat(out, 'paint', S, u - w / 2, u + w / 2, y0, y1, dd, detail > 1 ? LEAF : GREEN);
  if (detail < 2 || !rows) return;
  const lw = w / n;
  for (let i = 0; i < n; i++) {
    const a = u - w / 2 + lw * i + lw * 0.13,
      b = a + lw * 0.76,
      lo = y0 + foot,
      hi = y1 - 0.12;
    if (detail < 3) {
      flat(out, 'plain', S, a, b, lo, hi, dd + 0.02, GLASS);
      continue;
    }
    for (let c = 0; c < cols; c++)
      for (let j = 0; j < rows; j++) {
        const [cw, ch] = [(b - a) / cols, (hi - lo) / rows];
        flat(out, 'plain', S, a + cw * c + 0.02, a + cw * (c + 1) - 0.02, lo + ch * j + 0.02, lo + ch * (j + 1) - 0.02, dd + 0.012, GLASS);
      }
    if (foot > 0.3) slab(out, 'paint', S, a, b, y0 + 0.1, lo - 0.08, dd, dd + 0.03, GREEN, { bottom: false });
  }
}
/** The granite frame of an opening. */
function surround(out, S, u, w, y0, y1, t, detail, { sill = 0, d = 0.06, slot = 'granite' } = {}) {
  if (detail < 2) return flat(out, slot, S, u - w / 2 - t, u + w / 2 + t, y0, y1 + t, 0.02, GRANITE);
  for (const [a, b, e, g] of [[u - w / 2 - t, u - w / 2, y0, y1], [u + w / 2, u + w / 2 + t, y0, y1], [u - w / 2 - t, u + w / 2 + t, y1, y1 + t]]) slab(out, slot, S, a, b, e, g, 0, d, GRANITE, { bottom: detail > 2 });
  if (sill) slab(out, slot, S, u - w / 2 - t, u + w / 2 + t, y0 - sill, y0, 0, d + 0.02, GRANITE);
}
/** A little pediment over a window: 'plain', or 'broken' with two quarter rounds and a small gable between. */
function hood(out, S, u, w, y, h, detail, kind = 'plain') {
  const c = GRANITE2,
    t = Math.min(0.2, h * 0.24);
  if (detail < 2) return patch(out, 'granite', S.f, S.q(u - w, y, 0.05), S.q(u + w, y, 0.05), S.q(u, y + h, 0.05), S.q(u, y + h, 0.05), c);
  slab(out, 'granite', S, u - w + 0.06, u + w - 0.06, y, y + t * 0.5, 0, 0.14, c);
  slab(out, 'granite', S, u - w, u + w, y + t * 0.5, y + t * 1.1, 0, 0.24, c);
  const b = y + t * 1.1;
  if (kind === 'plain') {
    for (const [p, q] of [[[u - w, b], [u, y + h]], [[u, y + h], [u + w, b]]]) {
      strip(out, 'granite', S, p, q, -t * 0.95, 0, 0.22, c, { outer: false });
      quad(out, 'granite', S.f, S.q(...p, 0.22), S.q(...q, 0.22), S.q(...q, 0), S.q(...p, 0), c);
    }
    return;
  }
  for (const s of [-1, 1]) {
    // The quarter rounds: rising from the ends of the shelf towards the middle.
    const n = detail > 2 ? 4 : 2,
      P = (i, r) => { const a = (i / n) * 1.15; return [u + s * (w - r - (w * 0.62 - r) * (1 - Math.cos(a)) * 1.3), b + (h * 0.62 - r) * Math.sin(a)]; };
    for (let i = 0; i < n; i++) {
      const [p, q] = s < 0 ? [P(i, 0), P(i + 1, 0)] : [P(i + 1, 0), P(i, 0)];
      strip(out, 'granite', S, p, q, -t * 0.95, 0, 0.2, c, { ends: i === n - 1 });
    }
  }
  const [g, top] = [w * 0.42, y + h];
  for (const [p, q] of [[[u - g, b + h * 0.34], [u, top]], [[u, top], [u + g, b + h * 0.34]]]) strip(out, 'granite', S, p, q, -t * 0.95, 0, 0.2, c, { ends: true });
}
/** A balcony: slab on consoles with an iron rail and flower troughs. */
function balcony(out, S, u, w, y, reach, detail, { rail = 0.98, consoles = 2, troughs = 1, th = 0.2, inset = 0.2, drop = 0.32 } = {}) {
  if (detail < 1) return;
  slab(out, 'granite', S, u - w, u + w, y - th, y, 0, reach, DARK, { bottom: detail > 1 });
  if (detail < 2) return flat(out, 'paint', S, u - w + 0.06, u + w - 0.06, y, y + rail, reach - 0.06, IRON);
  for (const i of range(consoles)) {
    const c = consoles === 1 ? u : u - w + inset + ((2 * w - 2 * inset) * i) / (consoles - 1);
    slab(out, 'granite', S, c - 0.11, c + 0.11, y - th - drop, y - th, 0, reach * 0.3, GRANITE2);
    slab(out, 'granite', S, c - 0.11, c + 0.11, y - th - drop * 0.42, y - th, reach * 0.3, reach * 0.8, GRANITE2, { top: false });
  }
  const d = reach - 0.07,
    post = (S1, a, dd) => slab(out, 'paint', S1, a - 0.014, a + 0.014, y + 0.06, y + rail, dd - 0.014, dd + 0.014, IRON, { bottom: false, top: false }),
    lines = detail > 2 ? [[0.06, 0.09], [rail * 0.8, rail * 0.8 + 0.03], [rail - 0.05, rail]] : [[0.06, 0.12], [rail - 0.07, rail]];
  for (const [a, b] of lines) {
    slab(out, 'paint', S, u - w + 0.07, u + w - 0.07, y + a, y + b, d - 0.02, d + 0.02, IRON);
    for (const s of [-1, 1]) slab(out, 'paint', S, u + s * (w - 0.07) - 0.02, u + s * (w - 0.07) + 0.02, y + a, y + b, 0, d, IRON);
  }
  const n = Math.max(3, Math.round((2 * w - 0.14) / (detail > 2 ? 0.17 : 0.6)));
  for (let i = 0; i <= n; i++) post(S, u - w + 0.07 + ((2 * w - 0.14) * i) / n, d);
  if (detail > 2) {
    const m = Math.max(1, Math.round(d / 0.2));
    for (const s of [-1, 1]) for (let i = 1; i < m; i++) post(S, u + s * (w - 0.07), (d * i) / m);
  }
  for (const i of range(troughs)) {
    const t = troughs === 1 ? Math.min(0.62, w * 0.72) : 0.52,
      c = troughs === 1 ? u : u - w + 0.7 + ((2 * w - 1.4) * i) / (troughs - 1);
    slab(out, 'plain', S, c - t, c + t, y + rail - 0.24, y + rail - 0.02, d + 0.02, d + 0.24, POT);
    slab(out, 'plain', S, c - t + 0.03, c + t - 0.03, y + rail - 0.02, y + rail + 0.13, d + 0.05, d + 0.21, PLANT, { bottom: false });
    if (detail > 2) for (const k of range(5)) slab(out, 'plain', S, c - t + 0.1 + (k * (2 * t - 0.3)) / 4, c - t + 0.2 + (k * (2 * t - 0.3)) / 4, y + rail + 0.08, y + rail + 0.19, d + 0.08 + 0.05 * (k % 2), d + 0.17 + 0.05 * (k % 2), BLOOM, { bottom: false });
  }
}
/** An iron grille before a ground-floor window. */
function grille(out, S, u, w, y0, y1, detail, d, crest = false) {
  if (detail < 3) return;
  const n = Math.round((2 * w) / 0.2);
  for (let i = 0; i <= n; i++) {
    const c = u - w + (2 * w * i) / n;
    if (d > 0.06) slab(out, 'paint', S, c - 0.012, c + 0.012, y0, y1, d - 0.012, d + 0.012, IRON, { bottom: false, top: false });
    else flat(out, 'paint', S, c - 0.013, c + 0.013, y0, y1, d, IRON);
  }
  for (const y of [y0 + 0.1, (y0 + y1) / 2, y1 - 0.1]) slab(out, 'paint', S, u - w, u + w, y - 0.015, y + 0.015, d - 0.015, d + 0.015, IRON, { ends: false });
  if (!crest) return;
  for (const s of [-1, 1]) for (const y of [y0 + 0.1, y1 - 0.1]) slab(out, 'paint', S, u + s * w - 0.015, u + s * w + 0.015, y - 0.015, y + 0.015, 0, d, IRON);
  const m = 8;
  for (let i = 0; i < m; i++) {
    const P = (j) => [u - w + (2 * w * j) / m, y1 + 0.03 + 0.17 * Math.sin((j / m) * Math.PI)];
    strip(out, 'paint', S, P(i), P(i + 1), 0.035, d - 0.012, d + 0.012, IRON);
  }
  slab(out, 'paint', S, u - 0.05, u + 0.05, y1 + 0.17, y1 + 0.32, d - 0.02, d + 0.02, IRON);
}
/** Letters of straight strokes on a 4 × 6 grid. */
const FONT = {
  A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]],
  C: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1]],
  D: [[0, 0, 0, 6], [0, 6, 2.6, 6], [2.6, 6, 4, 4.6], [4, 4.6, 4, 1.4], [4, 1.4, 2.6, 0], [2.6, 0, 0, 0]],
  I: [[2, 0, 2, 6]],
  L: [[0, 6, 0, 0], [0, 0, 3.6, 0]],
  M: [[0, 0, 0, 6], [0, 6, 2, 2], [2, 2, 4, 6], [4, 6, 4, 0]],
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
  O: [[1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 5], [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0]],
  P: [[0, 0, 0, 6], [0, 6, 3.4, 6], [3.4, 6, 4, 4.6], [4, 4.6, 3.4, 3], [3.4, 3, 0, 3]],
  R: [[0, 0, 0, 6], [0, 6, 3.4, 6], [3.4, 6, 4, 4.6], [4, 4.6, 3.4, 3], [3.4, 3, 0, 3], [2, 3, 4, 0]],
  S: [[4, 5.2, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0.6, 3.5], [0.6, 3.5, 3.4, 2.5], [3.4, 2.5, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 0.8]],
  T: [[2, 0, 2, 6], [0, 6, 4, 6]],
  U: [[0, 6, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]],
  V: [[0, 6, 2, 0], [2, 0, 4, 6]],
  X: [[0, 0, 4, 6], [0, 6, 4, 0]],
};
/** The three characters of the office's name, on a 10 × 10 grid. */
const NAME = [
  [[5, 10, 5, 8.4], [0.5, 8.2, 9.5, 8.2], [2, 5.8, 2, 1.4], [2, 5.8, 8, 5.8], [8, 5.8, 8, 1.6], [8, 1.6, 6.8, 1.6], [5, 8.2, 5, 0]],
  [[0.2, 9, 5, 9], [2.7, 9, 2.7, 1.2], [2.7, 5.2, 4.8, 5.2], [0.8, 6, 0.8, 1], [0.1, 0.8, 5.2, 1.6], [6.6, 10, 5.2, 6], [6, 7.9, 9.9, 7.9], [8.7, 7.9, 5.2, 0.2], [6.2, 5.6, 9.9, 0.2]],
  [[1, 10, 9, 10], [1, 8, 9, 8], [1, 10, 1, 8], [9, 10, 9, 8], [3.7, 10, 3.7, 8], [6.3, 10, 6.3, 8], [2, 6.4, 7.4, 6.4], [4.6, 7.6, 4.6, 4.8], [0.4, 4.8, 9.6, 4.8], [8.4, 7.2, 1, 2.6], [2.8, 3.6, 2.8, 0], [2.8, 3.6, 7.8, 3.6], [7.8, 3.6, 7.8, 0], [2.8, 1.9, 7.8, 1.9], [2.8, 0.2, 7.8, 0.2]],
];
function strokes(out, S, list, [u, y], [sx, sy], t, d, color) {
  for (const [a, b, c, e] of list) {
    const p = [u + a * sx, y + b * sy],
      q = [u + c * sx, y + e * sy],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = [(-(q[1] - p[1]) / l) * (t / 2), ((q[0] - p[0]) / l) * (t / 2)],
      m = [((q[0] - p[0]) / l) * (t / 2), ((q[1] - p[1]) / l) * (t / 2)];
    quad(out, 'plain', S.f, S.q(p[0] - n[0] - m[0], p[1] - n[1] - m[1], d), S.q(q[0] - n[0] + m[0], q[1] - n[1] + m[1], d), S.q(q[0] + n[0] + m[0], q[1] + n[1] + m[1], d), S.q(p[0] + n[0] - m[0], p[1] + n[1] - m[1], d), color);
  }
}
function words(out, S, text, u, y, h, t, d, color, advance = 0.92) {
  const step = h * advance,
    w = (text.length * step) / 2;
  [...text].forEach((ch, i) => FONT[ch] && strokes(out, S, FONT[ch], [u - w + step * i + step * 0.12, y], [(h * 0.62) / 4, h / 6], t, d, color));
}
/** A slope of barrel tiles: eave a → b, ridge d → c. */
function tiles(out, a, b, c, d, detail, pitch = 0.6) {
  if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.01) tri(out, 'tile', a, b, c, TILE);
  else quad(out, 'tile', O, a, b, c, d, TILE);
  if (detail < 3) return;
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    e = [(b[0] - a[0]) / L, 0, (b[2] - a[2]) / L],
    at = (p) => (p[0] - a[0]) * e[0] + (p[2] - a[2]) * e[2],
    [l, r] = [at(d), at(c)],
    n = Math.floor(L / pitch),
    rise = [d[0] - a[0] - e[0] * l, d[1] - a[1], d[2] - a[2] - e[2] * l];
  for (let i = 0; i < n; i++) {
    const x = (L * (i + 0.5)) / n,
      t = Math.min(1, l > 0.01 ? x / l : 1, r < L - 0.01 ? (L - x) / (L - r) : 1),
      P = (s, k, h) => [a[0] + e[0] * (x + s) + rise[0] * k, a[1] + rise[1] * k + h, a[2] + e[2] * (x + s) + rise[2] * k],
      m2 = t * 0.985;
    quad(out, 'tile', O, P(-0.12, 0, 0.01), P(0, 0, 0.11), P(0, m2, 0.11), P(-0.12, m2, 0.01), TILE2);
    quad(out, 'tile', O, P(0, 0, 0.11), P(0.12, 0, 0.01), P(0.12, m2, 0.01), P(0, m2, 0.11), TILE2);
  }
}
/** A low hipped roof over a rectangle. */
function hip(out, x0, z0, x1, z1, y0, rise, detail) {
  const along = x1 - x0 > z1 - z0,
    k = Math.min(x1 - x0, z1 - z0) / 2,
    y = y0 + rise,
    [a, b] = along ? [[x0 + k, y, z0 + k], [x1 - k, y, z0 + k]] : [[x0 + k, y, z1 - k], [x0 + k, y, z0 + k]],
    c = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]];
  const E = along ? [[a, b], [b, b], [b, a], [a, a]] : [[a, a], [a, b], [b, b], [b, a]];
  for (let i = 0; i < 4; i++) tiles(out, c[i], c[(i + 1) % 4], E[i][1], E[i][0], detail);
  if (detail < 2) return;
  bar(out, 'tile', O, a, b, 0.26, 0.16, TILE2);
  c.forEach((p, i) => bar(out, 'tile', O, p, E[i][0], 0.24, 0.13, TILE2));
}

// --------------------------------------------------------------------------- the front block

/** Entablature, strings and parapet that run round the front block. */
function lines(out, detail) {
  const o = { closed: true };
  if (detail < 1) return band(out, 'granite', FRONT, H.cornice, H.top, 0.3, GRANITE2, { ...o, bottom: false });
  const at = (y0, y1, d, c, more = {}) => band(out, 'granite', FRONT, y0, y1, d, c, { ...o, skip: [7], ...more });
  if (detail < 2) {
    at(H.floor, H.floor + 0.18, 0.06, GRANITE, { top: false, bottom: false });
    at(H.arch, H.arch + 0.5, 0.1, GRANITE, { top: false, bottom: false });
    at(H.cornice, H.top, 0.42, DARK, { skip: [] });
  } else {
    at(H.string, H.string + 0.07, 0.03, GRANITE2, { top: false, bottom: false });
    at(H.floor, H.floor + 0.18, 0.1, GRANITE);
    at(H.arch, H.arch + 0.34, 0.07, GRANITE, { top: false });
    at(H.arch + 0.34, H.arch + 0.5, 0.15, GRANITE2);
    at(H.cornice, H.cornice + 0.15, 0.12, GRANITE2, { top: false, skip: [] });
    at(H.cornice + 0.15, H.cornice + 0.33, 0.25, DARK, { top: false, skip: [] });
    at(H.cornice + 0.33, H.top, 0.42, DARK, { skip: [] });
  }
  band(out, 'white', FRONT, H.top, H.coping - 0.12, -0.1, WHITE, { ...o, top: false, bottom: false, skip: [3] });
  band(out, 'granite', FRONT, H.coping - 0.12, H.coping, -0.04, DARK, { ...o, back: -0.42, bottom: detail > 2, skip: [3] });
  // The parapet's inner face.
  const inner = offset(FRONT, -0.42, true).reverse();
  band(out, 'white', inner, 13.3, H.coping - 0.05, 0, WORN, { ...o, top: false, bottom: false });
}
function urn(out, x, z, y, detail) {
  const n = [4, 5, 8, 14][detail];
  box(out, 'granite', O, [x - 0.42, 13.4, z - 0.42], [x + 0.42, y + 0.55, z + 0.42], GRANITE2);
  if (detail > 1) box(out, 'granite', O, [x - 0.3, y + 0.55, z - 0.3], [x + 0.3, y + 0.72, z + 0.3], GRANITE2);
  const L = [[0.72, 0.27], [0.88, 0.17], [1.02, 0.16], [1.12, 0.36], [1.2, 0.42], [1.27, 0.4], [1.3, 0.28], [1.36, 0.2], [1.4, 0]];
  lathe(out, 'granite', [x, z], (detail > 1 ? L : [L[0], L[3], L[8]]).map(([h, r]) => [y + h, r, r]), n, DARK);
}
/** Upper window of a wing or a side: French window, hood, small balcony. */
function upper(out, S, u, detail, { w = 1.36, top = 9.17, kind = 'plain', bay = false } = {}) {
  const y0 = 6.4;
  if (detail < 1) return;
  surround(out, S, u, w, y0, top, 0.2, detail);
  leaves(out, S, u, w, y0, top, detail, { rows: 6, foot: 0.75 });
  if (bay) hood(out, S, u, 1.3, 9.74, 1.08, detail);
  else {
    hood(out, S, u, 1.1, top + 0.36, kind === 'plain' ? 0.68 : 0.95, detail, kind);
    balcony(out, S, u, 1.02, 6.4, 0.5, detail, { rail: 0.95, inset: 0.24 });
  }
}
function lower(out, S, u, detail, { w = 1.36, y0 = 1.25, y1 = 3.5 } = {}) {
  if (detail < 1) return;
  surround(out, S, u, w, y0, y1, 0.2, detail);
  leaves(out, S, u, w, y0, y1, detail, { rows: 4, foot: 0.12 });
  grille(out, S, u, w / 2, y0, y1, detail, -0.03);
  if (detail > 2) {
    slab(out, 'plain', S, u - 0.62, u + 0.62, y0 + 0.02, y0 + 0.24, -0.1, 0.12, POT);
    slab(out, 'plain', S, u - 0.6, u + 0.6, y0 + 0.24, y0 + 0.44, -0.08, 0.14, PLANT, { bottom: false });
  }
}
function pilaster(out, S, a, b, y0, y1, detail, d = 0.09) {
  if (detail < 2) return flat(out, 'granite', S, a, b, y0, y1, d * 0.6, GRANITE);
  slab(out, 'granite', S, a, b, y0, y1, 0, d, GRANITE, { bottom: false, top: false });
  if (detail < 3) return;
  // Stones of slightly different tone.
  const n = Math.round((y1 - y0) / 0.62);
  for (let i = 0; i < n; i += 2) flat(out, 'granite', S, a, b, y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n, d + 0.006, GRANITE3);
}
function facade(out, detail) {
  const W = side(O, [XL, 0], [XL, 1]),
    F = south(WING),
    B = south(0),
    E = side(O, [XR, WING], [27.2, -11.2]),
    top = H.top,
    wing = [9.25, 12.83, 16.42, 20],
    two = (list, w, g, h) => list.map((u) => ({ u, w, holes: [g, h] })),
    g = [1.25, 3.5],
    h = [6.4, 9.17];
  const left = wing.map((v) => -v).reverse(),
    right = wing.map((v) => v + 0.12);
  // The walls.
  wall(out, W, -10, WING, FOOT, top, two([-7.8, -3.75], 1.36, g, h), detail);
  wall(out, F, XL, -BAY, FOOT, top, two(left, 1.36, g, h), detail);
  wall(out, F, BAY, XR, FOOT, top, two(right, 1.36, g, h), detail);
  wall(out, E, 0, E.length, FOOT, top, [{ u: 3.1, w: 1.36, holes: [g, h] }, { u: 7.6, w: 1.36, holes: [[0.3, 3.4], h] }], detail);
  const side0 = [side(O, [-BAY, WING], [-BAY, 0]), side(O, [BAY, 0], [BAY, WING])];
  for (const S of side0) {
    flat(out, 'granite', S, 0, S.length, FOOT, top, 0, GRANITE);
    if (detail) flat(out, 'granite', S, 0, S.length, FOOT, H.plinth, 0.05, GRANITE);
  }
  const bw = 1.74;
  wall(out, B, -BAY, BAY, FOOT, H.floor, [-1, 0, 1].map((i) => ({ u: i * 3.92, w: i ? 1.44 : 2.06, holes: [i ? [1.2, 3.55] : [0.02, 4.2]] })), detail, WHITE, 0.2);
  wall(out, B, -BAY, BAY, H.floor, top, [-1, 0, 1].map((i) => ({ u: i * 3.92, w: bw, holes: [[6.4, 9.45]] })), detail);
  // Rear, over the lower roofs.
  const N = side(O, [27.2, -11.2], [XL, -10]);
  flat(out, 'white', N, 0, N.length, detail ? 6 : FOOT, top, 0, WORN);
  lines(out, detail);
  if (detail < 1) {
    for (const [S, a, b] of [[F, XL, -BAY], [F, BAY, XR], [B, -BAY + 0.6, BAY - 0.6]]) {
      flat(out, 'granite', S, a, b, FOOT, H.plinth, 0.05, GRANITE);
      const n = S === B ? 3 : 4;
      for (let i = 0; i < n; i++) {
        const u = S === B ? 3.92 * (i - 1) : a < 0 ? left[i] : right[i];
        flat(out, 'paint', S, u - 0.8, u + 0.8, 6.4, 9.3, 0.05, GREEN);
        flat(out, 'paint', S, u - 0.75, u + 0.75, S === B && i === 1 ? 0 : 1.25, 3.6, 0.05, GREEN);
      }
    }
    for (const s of [-1, 1]) flat(out, 'granite', B, s * 7.05 - 0.36, s * 7.05 + 0.36, 0, H.cornice, 0.06, GRANITE);
    return;
  }
  // Plinth.
  const P = 0.05,
    plinth = (S, a, b) => (detail > 1 ? slab(out, 'granite', S, a, b, FOOT, H.plinth, 0, P, GRANITE, { bottom: false, ends: false }) : flat(out, 'granite', S, a, b, FOOT, H.plinth, P, GRANITE));
  plinth(W, -10, WING + P);
  plinth(F, XL - P, -BAY);
  plinth(F, BAY, XR + P);
  plinth(E, -P, 6.72);
  plinth(E, 8.48, E.length);
  for (const s of [-1, 1]) plinth(B, s < 0 ? -BAY - P : 1.28, s < 0 ? -1.28 : BAY + P);
  // Pilasters; at the two front corners those of the front reach as far out as their neighbours, so no notch is left between them.
  const J = detail > 1 ? 0.09 : 0;
  for (const [S, a, b] of [[W, -10, -9.25], [W, -1.5, WING], [F, XL - J, XL + 0.77], [F, XR - 0.77, XR + J], [E, 0, 0.77], [E, E.length - 0.77, E.length]]) pilaster(out, S, a, b, H.plinth, H.cornice, detail);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-BAY, -BAY + 0.7] : [BAY - 0.7, BAY];
    pilaster(out, B, a, b, H.plinth, H.cornice, detail);
    if (detail < 2) continue;
    // Its capital under the architrave.
    const S = side0[s < 0 ? 0 : 1];
    for (const [y0, y1, d] of [[10.42, 10.56, 0.14], [10.72, 10.86, 0.15], [10.86, 11.02, 0.24], [11.02, H.arch + 0.02, 0.32]]) {
      slab(out, 'granite', B, a - d, b + (d - 0.09), y0, y1, 0, d + 0.02, GRANITE2);
      slab(out, 'granite', S, 0, S.length, y0, y1, 0, d, GRANITE2, { ends: false });
    }
  }
  // Windows.
  for (const u of left) { upper(out, F, u, detail); lower(out, F, u, detail); }
  for (const u of right) { upper(out, F, u, detail); lower(out, F, u, detail); }
  for (const u of [-7.8, -3.75]) { upper(out, W, u, detail, { kind: 'broken' }); lower(out, W, u, detail); }
  upper(out, E, 3.1, detail, { kind: 'broken' });
  lower(out, E, 3.1, detail);
  upper(out, E, 7.6, detail, { kind: 'broken' });
  surround(out, E, 7.6, 1.36, 0.3, 3.4, 0.2, detail);
  leaves(out, E, 7.6, 1.36, 0.3, 3.4, detail, { rows: 0 });
  for (const s of [-1, 1]) {
    const u = s * 3.92;
    surround(out, B, u, 1.44, 1.2, 3.55, 0.17, detail);
    leaves(out, B, u, 1.44, 1.2, 3.55, detail, { rows: 4, foot: 0.12 });
    grille(out, B, u, 0.78, 1.24, 3.6, detail, 0.24, true);
  }
  for (const i of [-1, 0, 1]) upper(out, B, i * 3.92, detail, { w: bw, top: 9.45, bay: true });
  door(out, B, detail);
  crown(out, B, detail);
}
/** The door between its columns, the date stone and the long balcony. */
function door(out, B, detail) {
  surround(out, B, 0, 2.06, 0, 4.2, 0.25, detail);
  if (detail < 2) flat(out, 'paint', B, -1.03, 1.03, 0, 4.2, 0.04, INK);
  else {
    flat(out, 'plain', B, -1.03, 1.03, 0.02, 3.4, -0.2, INK);
    flat(out, 'paint', B, -1.03, 1.03, 3.25, 4.2, -0.16, LEAF);
    if (detail > 2) {
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-0.93, -0.06] : [0.06, 0.93];
        slab(out, 'paint', B, a, b, 3.36, 4.1, -0.16, -0.12, GREEN);
        slab(out, 'paint', B, a + 0.16, b - 0.16, 3.5, 3.96, -0.12, -0.09, LEAF);
        // The open leaves folded against the jambs.
        slab(out, 'paint', B, s < 0 ? -1.03 : 0.95, s < 0 ? -0.95 : 1.03, 0.02, 3.25, -0.2, 0, LEAF, { bottom: false });
      }
    }
  }
  const n = [4, 4, 10, 20][detail];
  for (const s of [-1, 1]) {
    const x = s * 1.72,
      z = 0.3;
    if (detail < 2) {
      flat(out, 'granite', B, x - 0.28, x + 0.28, 0, 5.2, 0.1, GRANITE);
      continue;
    }
    box(out, 'granite', O, [x - 0.36, FOOT, 0], [x + 0.36, 0.3, z + 0.34], GRANITE);
    lathe(out, 'granite', [x, z], [[0.3, 0.35, 0.35], [0.42, 0.35, 0.35], [0.47, 0.29, 0.29], [2, 0.285, 0.285], [4.62, 0.235, 0.235], [4.66, 0.28, 0.28], [4.73, 0.28, 0.28], [4.76, 0.24, 0.24], [4.88, 0.25, 0.25], [5, 0.34, 0.34]], n, GRANITE, { capTop: false });
    for (const [a, b, r] of [[4.96, 5.05, 0.36], [5.05, 5.16, 0.41]]) box(out, 'granite', O, [x - r, a, 0], [x + r, b, z + r], GRANITE2, { bottom: true });
  }
  const g = GRANITE2;
  slab(out, 'granite', B, -1.98, 1.98, 5.16, 5.42, 0, 0.5, g);
  slab(out, 'granite', B, -1.98, 1.98, 5.42, 5.84, 0, 0.47, GRANITE, { bottom: false, top: false });
  if (detail > 1) {
    slab(out, 'granite', B, -2.14, 2.14, 5.79, 5.91, 0, 0.58, g);
    slab(out, 'granite', B, -2.4, 2.4, 5.91, 6.05, 0, 0.78, DARK);
    slab(out, 'granite', B, -2.55, 2.55, 6.05, 6.22, 0, 0.9, DARK);
  }
  if (detail > 2) words(out, B, 'MDCCCLXXVI', 0, 5.52, 0.2, 0.035, 0.485, INK);
  balcony(out, B, 0, 5.74, 6.4, 0.95, detail, { rail: 0.95, consoles: 0, troughs: 6, th: 0.26 });
  if (detail > 1)
    for (const x of [-4.72, -3.18, 3.02, 4.62]) {
      slab(out, 'granite', B, x - 0.11, x + 0.11, 5.36, 6.15, 0, 0.22, g);
      slab(out, 'granite', B, x - 0.11, x + 0.11, 5.7, 6.15, 0.22, 0.46, g, { top: false });
      slab(out, 'granite', B, x - 0.11, x + 0.11, 5.94, 6.15, 0.46, 0.78, g, { top: false });
    }
}
/** The pediment, the name in the frieze and the ornaments along the parapet. */
function crown(out, B, detail) {
  const y0 = H.top,
    top = 16.86,
    w = BAY + 0.46,
    back = -0.75,
    t = 0.56;
  patch(out, 'white', O, B.q(-w + 0.2, y0, 0), B.q(w - 0.2, y0, 0), B.q(0, top - 0.3, 0), B.q(0, top - 0.3, 0), WHITE);
  for (const [p, q] of [[[-w, y0], [0, top]], [[0, top], [w, y0]]]) {
    if (detail < 2) strip(out, 'granite', B, p, q, -t, 0, 0.42, GRANITE2, { outer: false });
    else {
      strip(out, 'granite', B, p, q, -t * 0.42, 0, 0.46, DARK, { outer: false });
      const m = (v, k) => [v[0], v[1] - t * 1.08 * k];
      strip(out, 'granite', B, m(p, 0.42), m(q, 0.42), -t * 0.32, 0, 0.3, GRANITE2, { outer: false });
      strip(out, 'granite', B, m(p, 0.74), m(q, 0.74), -t * 0.3, 0, 0.14, GRANITE, { outer: false });
    }
    quad(out, 'granite', O, B.q(...p, 0.46), B.q(...q, 0.46), B.q(...q, back), B.q(...p, back), DARK);
  }
  const N = side(O, [0, back], [-1, back]);
  patch(out, 'white', O, N.q(-w, y0 - 0.5, 0), N.q(w, y0 - 0.5, 0), N.q(w, y0, 0), N.q(-w, y0, 0), WORN);
  patch(out, 'white', O, N.q(-w, y0, 0), N.q(w, y0, 0), N.q(0, top, 0), N.q(0, top, 0), WORN);
  // Emblem.
  const n = [6, 8, 14, 28][detail];
  disc(out, 'plain', B, [0, 15], 0.38, 0.05, n, PALE);
  if (detail > 1) {
    disc(out, 'plain', B, [0, 15], 0.32, 0.06, n, EMBLEM);
    if (detail > 2) {
      for (const [a, s] of [[0, 0.15], [-0.75, 0.12], [0.75, 0.12]]) {
        const c = [Math.sin(a) * 0.09, 14.97 + Math.cos(a) * 0.05],
          v = [Math.sin(a), Math.cos(a)],
          P = (k, m) => B.q(c[0] + v[0] * k * s + v[1] * m * s, c[1] + v[1] * k * s - v[0] * m * s, 0.07);
        patch(out, 'plain', O, P(-0.7, 0), P(0, 0.42), P(1, 0), P(0, -0.42), PALE);
      }
      for (const y of [14.84, 14.79]) flat(out, 'plain', B, -0.16, 0.16, y, y + 0.025, 0.07, PALE);
    }
    NAME.forEach((c, i) => detail > 1 && strokes(out, B, c, [(i - 1) * 2.15 - 0.36, 12.24], [0.072, 0.066], 0.07, 0.05, INK));
    if (detail > 2) words(out, B, 'INSTITUTO PARA OS ASSUNTOS MUNICIPAIS', 0, 11.84, 0.25, 0.05, 0.05, INK, 0.86);
    else flat(out, 'plain', B, -3.9, 3.9, 11.9, 12.03, 0.03, rgb('8b8c8d'));
  }
  for (const x of [-7.05, 7.05]) urn(out, x, -0.78, 14.24, detail);
  urn(out, XL + 0.42, WING - 0.46, 14, detail);
  urn(out, XR - 0.4, WING - 0.46, 14, detail);
  if (detail > 1) lathe(out, 'plain', [0, -1.1], [[13.6, 0.06, 0.06], [21.6, 0.035, 0.035], [21.7, 0.07, 0.07], [21.8, 0, 0]], detail > 2 ? 8 : 4, POT);
}

// --------------------------------------------------------------------------- wings, court and garden

function rear(out, detail) {
  const S = REAR.slice(1).map((p, i) => side(O, REAR[i], p));
  // Plain walls; the garden front, the garden side and the street side carry openings.
  S.forEach((s, i) => {
    if (i === 6 || i === 7 || i === 11) return;
    flat(out, 'white', s, 0, s.length, i > 7 ? 0 : -1, R.top, 0, WHITE);
  });
  const c = detail < 2;
  if (detail < 1) band(out, 'white', REAR, R.cornice, R.coping, 0.05, WORN, { top: false, bottom: false });
  else {
    if (c) band(out, 'granite', REAR, R.cornice, R.top, 0.3, DARK);
    else {
      band(out, 'granite', REAR, R.cornice, R.cornice + 0.2, 0.12, GRANITE2, { top: false });
      band(out, 'granite', REAR, R.cornice + 0.2, R.top, 0.36, DARK);
    }
    band(out, 'white', REAR, R.top, R.coping - 0.08, -0.08, WHITE, { bottom: false, top: false });
    band(out, 'granite', REAR, R.coping - 0.08, R.coping, -0.03, DARK, { back: -0.4, bottom: false });
    band(out, 'white', offset(REAR, -0.4, false).reverse(), 11.3, R.coping - 0.02, 0, WORN, { top: false, bottom: false });
  }
  street(out, S[11], detail);
  // The low block on the hillside behind the garden's right wall.
  const low = [[30.4, -25.9], [35.3, -35.3], [31.4, -36.4], [29, -38.7], [29.5, -46.3], [14.2, -45.8], [13.4, -44.8]];
  band(out, 'white', low, 2, 9.2, 0, WHITE, { bottom: false, top: false });
  if (detail) band(out, 'granite', low, 9.2, 9.5, 0.15, DARK, { bottom: detail > 1 });
  level(out, 'ground', [[13.1, -25.9], ...low, [13.2, -38]], 9.45, DECK);
  // Roof decks: round the court, left strip, second building.
  const [cl, cr, cn, cs] = [COURT[0][0], COURT[1][0], COURT[0][1], COURT[2][1]],
    deck = (pts) => level(out, 'ground', pts, R.top, DECK);
  if (detail < 1) {
    level(out, 'tile', REAR, R.coping - 0.1, TILE);
  } else {
    deck([[XL, -10], [XL, -44.1], [-14.7, -44.4], [-15.4, -41.3], [-11.9, -35.4], [-11.9, -25.9], [-11.9, -10.3]]);
    deck([[-11.9, -10.3], [-11.9, cn], [cl, cn], [cl, -10.4]]);
    deck([[-11.9, cn], [-11.9, -25.9], [30.4, -25.9], [26.15, -16.8], [17.4, -20], [17.5, cn]]);
    deck([[cr, -10.7], [cr, cn], [17.5, cn], [24.5, -14.4], [24.5, -11.1]]);
    deck([[cl, -10.4], [cl, cs], [cr, cs], [cr, -10.7]]);
    hip(out, -21.7, -35.8, -12.7, -10.9, R.top + 0.04, 1.5, detail);
    hip(out, -11.6, -25.1, 24.6, -19.6, R.top + 0.04, 1.15, detail);
    court(out, detail);
  }
  garden(out, detail);
}
/** The narrow street on the left: French windows with balconies above, small grated ones below. */
function street(out, S, detail) {
  // u runs from the rear (z = −44.1) to the front block.
  const L = S.length,
    at = (z) => z + 44.1,
    zs = range(10).map((i) => -39.1 + 3.06 * i);
  wall(out, S, 0, L, -1, R.top, zs.map((z, i) => ({ u: at(z), w: 1.3, holes: [[i > 6 ? 2.5 : 3.6, i > 6 ? 4.4 : 5.2], [6.4, 9.1]] })), detail);
  if (detail < 1) return;
  flat(out, 'granite', S, 0, L, H.floor, H.floor + 0.18, 0.06, GRANITE);
  zs.forEach((z, i) => {
    upper(out, S, at(z), detail, { w: 1.3, top: 9.1, kind: 'broken' });
    const [y0, y1] = i > 6 ? [2.5, 4.4] : [3.6, 5.2];
    surround(out, S, at(z), 1.3, y0, y1, 0.18, detail);
    leaves(out, S, at(z), 1.3, y0, y1, detail, { rows: 3, foot: 0.1 });
    grille(out, S, at(z), 0.65, y0, y1, detail, -0.03);
  });
}
/** The small court behind the front block, with the gallery on columns over its steps and the bell gable. */
function court(out, detail) {
  const f = GARDEN - 0.1,
    [S, E, N, W] = COURT.map((p, i) => side(O, p, COURT[(i + 1) % 4]));
  level(out, 'ground', COURT, f, PAVE);
  for (const s of [S, E, W, N]) flat(out, 'white', s, 0, s.length, f, R.top, 0, WHITE);
  if (detail < 2) return;
  band(out, 'granite', COURT, R.cornice, R.top, 0.22, DARK, { closed: true });
  band(out, 'white', COURT, R.top, R.coping, -0.05, WHITE, { closed: true, back: -0.3, bottom: false });
  band(out, 'white', offset(COURT, -0.3, true).reverse(), 11.3, R.coping, 0, WORN, { closed: true, top: false, bottom: false });
  const m = S.length / 2;
  // The way through to the garden, the relief over it.
  fill(out, 'plain', S, { u: m, w: 1.5, y: f + 1.5, rise: 1.5, round: true, n: 6 }, f, 0.02, INK);
  slab(out, 'granite', S, m - 0.75, m + 0.75, 6.7, 8.6, 0, 0.12, rgb('a48f79'));
  hood(out, S, m, 1.05, 8.9, 0.9, detail, 'broken');
  // Bell gable on the parapet.
  const G = [[-1.7, R.coping], [-1.2, R.coping + 0.5], [-0.9, R.coping + 1.2], [-0.45, R.coping + 1.7], [0, R.coping + 1.85], [0.45, R.coping + 1.7], [0.9, R.coping + 1.2], [1.2, R.coping + 0.5], [1.7, R.coping]];
  const K = side(O, [0, -18.75], [-1, -18.75]);
  for (let i = 0; i + 1 < G.length; i++) {
    const [a, b] = [G[i], G[i + 1]];
    patch(out, 'white', O, S.q(m + a[0], R.coping, -0.05), S.q(m + b[0], R.coping, -0.05), S.q(m + b[0], b[1], -0.05), S.q(m + a[0], a[1], -0.05), WHITE);
    patch(out, 'white', O, K.q(-(0.1 + b[0]), R.coping, 0), K.q(-(0.1 + a[0]), R.coping, 0), K.q(-(0.1 + a[0]), a[1], 0), K.q(-(0.1 + b[0]), b[1], 0), WHITE);
    quad(out, 'white', O, S.q(m + a[0], a[1], -0.05), S.q(m + b[0], b[1], -0.05), S.q(m + b[0], b[1], -0.35), S.q(m + a[0], a[1], -0.35), WORN);
  }
  fill(out, 'plain', S, { u: m, w: 0.42, y: R.coping + 0.75, rise: 0.42, round: true, n: 4 }, R.coping + 0.1, -0.03, INK);
  // Gallery: floor on the front block's side with a tiled lean-to on two columns.
  tiles(out, [COURT[0][0], 8.4, -14.4], [COURT[1][0], 8.4, -14.4], [COURT[1][0], 9.1, -12.2], [COURT[0][0], 9.1, -12.2], detail);
  slab(out, 'white', south(-14.3), COURT[0][0], COURT[1][0], 8.05, 8.4, -0.3, 0, WHITE, { top: false, ends: false });
  slab(out, 'white', south(-14), COURT[0][0], COURT[1][0], f, 5.1, -0.4, 0, WHITE, { ends: false });
  level(out, 'ground', [[COURT[0][0], -14], [COURT[1][0], -14], [COURT[1][0], -12.2], [COURT[0][0], -12.2]], 5.1, PAVE);
  for (const x of [-1.6, 1.8]) lathe(out, 'granite', [x, -14.2], [[5.1, 0.17, 0.17], [7.9, 0.14, 0.14], [8.05, 0.22, 0.22]], detail > 2 ? 12 : 6, GRANITE, { capTop: false });
  // Steps up either side.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [COURT[0][0], -2] : [2.2, COURT[1][0]],
      n = detail > 2 ? 14 : 4;
    for (let i = 0; i < n; i++) {
      const z = -14 - (3.6 * (n - 1 - i)) / n,
        y = f + ((5.1 - f) * (i + 1)) / n;
      box(out, 'ground', O, [a, f, z - 3.6 / n], [b, y, z], PAVE);
    }
  }
}
/** An arched window or door with its granite band. */
function arched(out, S, u, w, y0, spring, detail, { deep = 0.3, fan = true, t = 0.22, shut = false, wallTop, span } = {}) {
  const n = detail > 2 ? 7 : 3,
    a = { u, w, y: spring, rise: w, n, round: true },
    b = { u, w: w + t, y: spring, rise: w + t, n, round: true };
  if (span) field(out, 'white', S, a, span, y0, wallTop, 0, WHITE);
  orders(out, 'granite', S, b, a, y0, [0.05, 0.05], [GRANITE]);
  const e = curve(b);
  if (detail > 2) for (let i = 0; i + 1 < e.length; i++) quad(out, 'granite', S.f, S.q(...e[i], 0.05), S.q(...e[i + 1], 0.05), S.q(...e[i + 1], 0), S.q(...e[i], 0), GRANITE2);
  splay(out, 'granite', S, a, a, y0, 0.05, -deep, GRANITE2);
  fill(out, 'paint', S, a, y0, -deep, shut ? LEAF : GREEN);
  if (detail < 3) return;
  if (shut) {
    for (const i of range(8)) flat(out, 'paint', S, u - w * 0.8, u + w * 0.8, y0 + 0.1 + i * 0.14, y0 + 0.18 + i * 0.14, -deep + 0.03, GREEN);
    return;
  }
  // Panes below, a fan above.
  for (const i of range(4)) for (const j of range(3)) {
    const [cw, ch] = [(2 * w * 0.94) / 4, (spring - y0 - 0.2) / 3];
    flat(out, 'plain', S, u - w * 0.94 + cw * i + 0.03, u - w * 0.94 + cw * (i + 1) - 0.03, y0 + 0.12 + ch * j + 0.02, y0 + 0.12 + ch * (j + 1) - 0.02, -deep + 0.015, GLASS);
  }
  if (!fan) return;
  for (const i of range(6)) {
    const A = (k, r) => S.q(u - Math.cos((k / 6) * Math.PI) * w * r, spring + 0.05 + Math.sin((k / 6) * Math.PI) * w * r, -deep + 0.015);
    quad(out, 'plain', O, A(i + 0.08, 0.3), A(i + 0.92, 0.3), A(i + 0.92, 0.9), A(i + 0.08, 0.9), GLASS);
  }
}
/** A pair of French windows between granite posts, under one hood, with a shallow iron rail. */
function pair(out, S, u, detail, y0 = 6.4, y1 = 8.9, w = 0.92) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'paint', S, u - w - 0.1, u + w + 0.1, y0, y1, 0.04, GREEN);
  for (const s of [-1, 1]) leaves(out, S, u + s * (w / 2 + 0.09), w - 0.02, y0, y1, detail, { n: 2, cols: 1, rows: 5, foot: 0.6, d: 0.02 });
  for (const a of [-w - 0.18, 0, w + 0.18]) slab(out, 'granite', S, u + a - 0.11, u + a + 0.11, y0, y1, 0, 0.09, GRANITE, { bottom: false });
  slab(out, 'granite', S, u - w - 0.29, u + w + 0.29, y1, y1 + 0.2, 0, 0.09, GRANITE);
  hood(out, S, u, w + 0.5, y1 + 0.32, 0.78, detail);
  balcony(out, S, u, w + 0.36, y0, 0.36, detail, { rail: 0.95, troughs: 0, drop: 0.2 });
}
/** Blue and white tiles along the foot of a wall. */
function dado(out, S, u0, u1, y, detail) {
  if (detail < 1) return;
  slab(out, 'granite', S, u0, u1, y - 0.3, y + 0.22, 0, 0.05, GRANITE, { bottom: false, ends: false });
  flat(out, 'plain', S, u0, u1, y + 0.22, y + 1.38, 0.03, detail > 1 ? POT : BLUE);
  if (detail < 2) return;
  for (const [a, b] of [[0.24, 0.36], [1.24, 1.36]]) flat(out, 'plain', S, u0, u1, y + a, y + b, 0.036, BLUE2);
  if (detail < 3) return flat(out, 'plain', S, u0, u1, y + 0.4, y + 1.2, 0.036, BLUE);
  const n = Math.max(1, Math.round((u1 - u0) / 0.72)),
    p = (u1 - u0) / n;
  for (const i of range(n)) {
    // A vase with leaves on every panel.
    const c = u0 + p * (i + 0.5),
      P = (a, b) => S.q(c + a * p, y + b, 0.036);
    quad(out, 'plain', O, P(-0.12, 0.42), P(0.12, 0.42), P(0.06, 0.6), P(-0.06, 0.6), BLUE2);
    patch(out, 'plain', O, P(-0.24, 0.78), P(0, 0.6), P(0.24, 0.78), P(0, 0.98), BLUE2);
    patch(out, 'plain', O, P(-0.2, 1.08), P(0, 1), P(0.2, 1.08), P(0, 1.2), BLUE);
    for (const s of [-1, 1]) patch(out, 'plain', O, P(s * 0.4 - 0.08, 0.8), P(s * 0.4, 0.45), P(s * 0.4 + 0.08, 0.8), P(s * 0.4, 1.16), BLUE);
  }
}
function garden(out, detail) {
  const y = GARDEN,
    S = side(O, [12.9, -25.9], [-11.9, -25.9]),
    L = S.length,
    W = side(O, [-11.9, -25.9], [-11.9, -35.4]),
    mid = 12.4,
    T = R.top;
  // Ground, curved wall and the planted bank behind it.
  level(out, 'ground', [...CURVE, [12.9, -26.3], [-11.9, -26.3]], y, PAVE);
  const wallTop = 7;
  const c = CURVE;
  band(out, 'white', c, y - 1.5, wallTop, 0, WHITE, { bottom: false, top: false });
  const back = [[-11.9, -35.4], [-15.4, -41.3], [-14.7, -44.4], [-5, -44.8], [4, -44.8], [13.4, -44.8], [13.3, -38], [13.2, -33], [13.2, -25.9]];
  for (let i = 0; i + 1 < c.length; i++) {
    const P = (v, h) => [v[0], h, v[1]];
    quad(out, 'plain', O, P(c[i], wallTop), P(c[i + 1], wallTop), P(back[i + 1], 9), P(back[i], 9), IVY);
  }
  band(out, 'white', back.slice(2, 6).reverse(), 1, 9, 0, WORN, { bottom: false, top: false });
  if (detail > 1) band(out, 'plain', c, wallTop - 0.05, wallTop + 0.9, 0.12, IVY, { back: -0.15 });
  if (detail < 1) {
    flat(out, 'white', S, 0, L, -1, T, 0, WHITE);
    return flat(out, 'white', W, 0, W.length, -1, T, 0, WHITE);
  }
  if (detail < 2) {
    flat(out, 'white', S, 0, L, y - 1, T, 0, WHITE);
    flat(out, 'white', W, 0, W.length, y - 1, T, 0, WHITE);
    fill(out, 'plain', S, { u: mid, w: 1.55, y: y + 1.55, rise: 1.55, round: true, n: 3 }, y, 0.04, INK);
  } else {
    // The middle stands out a little and rises higher: arch, side windows, balcony.
    const a = { u: mid, w: 1.55, y: y + 1.55, rise: 1.55, n: detail > 2 ? 8 : 4, round: true },
      M = side(O, [12.9, -26.2], [-11.9, -26.2]),
      cells = [[mid - 4.7, mid - 1.9], [mid - 1.9, mid + 1.9], [mid + 1.9, mid + 4.7]];
    field(out, 'white', M, a, cells[1], y - 0.5, 6.2, 0, WHITE);
    splay(out, 'granite', M, a, a, y - 0.5, 0.05, -1.4, WORN);
    orders(out, 'granite', M, { ...a, w: 1.8, rise: 1.8 }, a, y - 0.5, [0.05, 0.05], [GRANITE]);
    fill(out, 'plain', M, a, y - 0.5, -1.4, INK);
    level(out, 'ground', [[12.9 - mid - 1.55, -24.7], [12.9 - mid - 1.55, -26.3], [12.9 - mid + 1.55, -26.3], [12.9 - mid + 1.55, -24.7]], y + 0.02, PAVE);
    for (const i of [0, 2]) {
      const u = (cells[i][0] + cells[i][1]) / 2;
      flat(out, 'white', M, ...cells[i], y - 0.5, y + 1.45, 0, WHITE);
      arched(out, M, u, 0.5, y + 1.45, y + 2.1, detail, { shut: true, deep: 0.12, span: cells[i], wallTop: 6.2 });
      slab(out, 'granite', M, u - 0.72, u + 0.72, y + 1.25, y + 1.45, 0, 0.08, GRANITE);
      dado(out, M, cells[i][0], cells[i][1] - (i ? 0 : 0.1), y, detail);
      surround(out, M, u, 0.95, 7.5, 8.75, 0.2, detail, { sill: 0.18 });
      leaves(out, M, u, 0.95, 7.5, 8.75, detail, { cols: 1, rows: 3, foot: 0.06, d: 0.02 });
    }
    flat(out, 'white', M, cells[0][0], cells[2][1], 6.2, T + 0.5, 0, WHITE);
    for (const [k, s] of [[cells[0][0], 1], [cells[2][1], -1]]) quad(out, 'white', O, ...(s > 0 ? [M.q(k, y - 0.5, -0.3), M.q(k, y - 0.5, 0), M.q(k, T + 0.5, 0), M.q(k, T + 0.5, -0.3)] : [M.q(k, y - 0.5, 0), M.q(k, y - 0.5, -0.3), M.q(k, T + 0.5, -0.3), M.q(k, T + 0.5, 0)]), WHITE);
    slab(out, 'granite', M, cells[0][0] - 0.2, cells[2][1] + 0.2, T - 0.05, T + 0.5, -0.4, 0.36, DARK);
    slab(out, 'white', M, cells[0][0], cells[2][1], T + 0.5, T + 1.15, -0.4, -0.06, WHITE, { bottom: false });
    surround(out, M, mid, 1.5, 6.4, 8.9, 0.2, detail);
    leaves(out, M, mid, 1.5, 6.4, 8.9, detail, { rows: 5, foot: 0.6, d: 0.02 });
    hood(out, M, mid, 1.3, 9.22, 0.8, detail);
    balcony(out, M, mid, 1.15, 6.4, 0.55, detail, { rail: 0.95, troughs: 0 });
    // Either side: two arched windows under paired French windows; the same on the garden side of the left wing.
    const sides = [[S, 0, 7.7], [S, 17.1, L], [W, 0, 8.2]];
    for (const [s, u0, u1] of sides) {
      const p = (u1 - u0) / 2;
      for (const i of [0, 1]) {
        const u = u0 + p * (i + 0.5),
          w = 1.05;
        arched(out, s, u, w, y + 0.3, y + 1.55, detail, { span: [u0 + p * i, u0 + p * (i + 1)], wallTop: 6.2 });
        flat(out, 'white', s, u0 + p * i, u0 + p * (i + 1), y - 0.5, y + 0.3, 0, WHITE);
        for (const [a0, a1] of [[u0 + p * i, u - w - 0.24], [u + w + 0.24, u0 + p * (i + 1)]]) dado(out, s, a0, a1, y, detail);
        pair(out, s, u, detail);
      }
      flat(out, 'white', s, u0, u1, 6.2, T, 0, WHITE);
    }
    flat(out, 'white', W, 8.2, W.length, y - 0.5, T, 0, WHITE);
    surround(out, W, 8.75, 0.6, 7.5, 8.7, 0.16, detail);
    leaves(out, W, 8.75, 0.6, 7.5, 8.7, detail, { n: 1, cols: 2, rows: 3, foot: 0.06, d: 0.02 });
  }
  for (let i = 0; i + 1 < c.length; i++) if (i !== 3 || detail < 2) { const s = side(O, c[i], c[i + 1]); dado(out, s, 0, s.length, y, detail); }
  fountain(out, detail);
  // Round bed in the middle, balls of granite, palms' stone tubs.
  const n = [6, 10, 20, 36][detail];
  lathe(out, 'plain', [0.6, -33.4], [[y, 3.1, 2.6], [y + 0.16, 3.1, 2.6], [y + 0.16, 2.95, 2.45], [y + 0.3, 2.5, 2.1], [y + 0.34, 0, 0]], n, PLANT);
  if (detail < 2) return;
  for (const [x, z] of [[-3.4, -38.6], [4.8, -38.8], [-2, -26.9], [3, -26.9]]) lathe(out, 'granite', [x, z], [[y, 0.2, 0.2], [y + 0.3, 0.16, 0.16], [y + 0.36, 0.3, 0.3], [y + 0.62, 0.43, 0.43], [y + 0.9, 0.34, 0.34], [y + 1.08, 0, 0]], detail > 2 ? 14 : 8, GRANITE);
}
/** The wall fountain: rusticated piers with balls, a curved top, a basin. */
function fountain(out, detail) {
  const y = GARDEN,
    S = side(O, [-0.6, -42.4], [3.6, -41.8]),
    m = S.length / 2,
    d = 0.35;
  if (detail < 2) return slab(out, 'granite', S, m - 3, m + 3, y, y + 4.2, 0, d + 0.2, GRANITE, { bottom: false });
  const top = [[-2.35, 3.2], [-2, 3.35], [-1.6, 3.9], [-1.25, 4.6], [-0.7, 5], [0, 5.1], [0.7, 5], [1.25, 4.6], [1.6, 3.9], [2, 3.35], [2.35, 3.2]];
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    patch(out, 'granite', O, S.q(m + a[0], y, d), S.q(m + b[0], y, d), S.q(m + b[0], y + b[1], d), S.q(m + a[0], y + a[1], d), GRANITE);
    strip(out, 'granite', S, [m + a[0], y + a[1]], [m + b[0], y + b[1]], 0.14, -0.1, d + 0.12, GRANITE2);
  }
  for (const s of [-1, 1]) {
    const c = m + s * 2.72,
      k = detail > 2 ? 9 : 1;
    slab(out, 'granite', S, c - 0.36, c + 0.36, y, y + 4, 0, d + 0.35, GRANITE, { bottom: false });
    if (k > 1) for (const i of range(k)) slab(out, 'granite', S, c - 0.41, c + 0.41, y + 0.06 + i * 0.43, y + 0.42 + i * 0.43, 0, d + 0.4, i % 2 ? GRANITE : GRANITE2);
    slab(out, 'granite', S, c - 0.55, c + 0.55, y + 4, y + 4.22, -0.1, d + 0.55, GRANITE2);
    const q = S.q(c, 0, d);
    lathe(out, 'granite', [q[0], q[2]], [[y + 4.22, 0.2, 0.2], [y + 4.32, 0.14, 0.14], [y + 4.42, 0.24, 0.24], [y + 4.62, 0.31, 0.31], [y + 4.82, 0.22, 0.22], [y + 4.92, 0, 0]], detail > 2 ? 14 : 7, GRANITE);
  }
  // Arms with a crown, two masks, the basin.
  disc(out, 'granite', S, [m, y + 4.1], 0.42, d + 0.06, detail > 2 ? 18 : 8, GRANITE2);
  if (detail > 2) {
    disc(out, 'granite', S, [m, y + 4.1], 0.26, d + 0.09, 14, GRANITE);
    for (const i of range(5)) slab(out, 'granite', S, m - 0.4 + i * 0.17, m - 0.28 + i * 0.17, y + 5.2, y + 5.5, 0.1, d + 0.1, GRANITE2);
    for (const s of [-1, 1]) for (const i of range(4)) disc(out, 'granite', S, [m + s * 1.72, y + 3 - i * 0.26], 0.16 - i * 0.015, d + 0.05, 7, GRANITE2);
    for (const i of range(8)) {
      const P = (k) => [m - 1.3 + (2.6 * k) / 8, y + 2.1 + 0.14 * Math.sin((k / 8) * 2 * Math.PI)];
      strip(out, 'granite', S, P(i), P(i + 1), 0.13, d, d + 0.07, GRANITE2);
    }
  }
  for (const s of [-1, 1]) slab(out, 'granite', S, m + s * 0.72 - 0.15, m + s * 0.72 + 0.15, y + 1.05, y + 1.45, d, d + 0.25, GRANITE2);
  const q = S.q(m, 0, d + 0.35);
  lathe(out, 'granite', [q[0], q[2]], [[y, 1.3, 0.6], [y + 0.15, 1.15, 0.5], [y + 0.6, 1.45, 0.72], [y + 0.72, 1.5, 0.76], [y + 0.72, 1.35, 0.62], [y + 0.6, 1.3, 0.58], [y + 0.6, 0, 0]], detail > 2 ? 24 : 12, GRANITE);
}

export function build(out, detail) {
  facade(out, detail);
  // Roof of the front block, behind its parapet.
  if (detail < 1) level(out, 'tile', FRONT, H.coping - 0.15, TILE);
  else {
    level(out, 'ground', FRONT, 13.5, DECK);
    hip(out, XL + 0.9, -9.4, 21.9, -1.6, 13.55, 1.75, detail);
  }
  rear(out, detail);
}
const draw = (detail) => (out) => build(out, detail);
const over = { over: ['white', 'ground', 'tile', 'granite', 'paint', 'plain'] };
export const buildSkyline = layered(outward(draw(0), { maxTriangles: 1000 }), over);
export const buildDistrict = layered(outward(draw(1), { maxTriangles: 4000 }), over);
export const buildStreet = layered(outward(draw(2), { maxTriangles: 16000 }), over);
export const buildCloseup = layered(outward(draw(3), { maxTriangles: 64000 }), over);

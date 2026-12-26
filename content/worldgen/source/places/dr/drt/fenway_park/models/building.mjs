/**
 * Fenway Park in Boston (1912, rebuilt 1934 and extended since 2003), home ground of the oldest big-league ballpark still in use: the
 * lopsided bowl squeezed between its streets, the Green Monster with seats on top along Lansdowne Street, red seats under the long roof
 * boxes of 1946, the press box behind home plate, the green bleachers in centre field, seven white lattice light towers and the brick
 * front on Jersey Street. The boards are plain: no advertising, no club marks.
 *
 * Frame (footprint.json): the left field line runs due north (-Z), the right field line due east (+X). Y = 0 is the playing field at
 * 2.15 m; the streets lie 1 m (Van Ness Street) to 3.4 m (Lansdowne Street) higher. The stands are one cross-section swept past
 * twenty-seven stations read from the 2021 airborne laser survey; the diamond is the mapped one. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  facade,
  fan,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  paint: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const GREEN = rgb('4a7a68'),
  MONSTER = rgb('41705c'),
  DEEP = rgb('2c4a3f'),
  PALE = rgb('5c8f7b'),
  VOID = rgb('23302c'),
  BOARD = rgb('24332d');
const RED = rgb('86303c'),
  RED2 = rgb('6c2631'),
  BLUE = rgb('2e3b56'),
  SEAT = rgb('3d5a55'),
  SEAT2 = rgb('31494a');
const ROOF = rgb('a9b3a6'),
  DECK = rgb('8f918a'),
  FLOOR = rgb('a19c91'),
  WHITE = rgb('d8dbd6'),
  LAMP = rgb('f1f0e6'),
  YELLOW = rgb('d9b52e');
const BRICK = rgb('7f4b3c'),
  BRICK2 = rgb('6b3e31'),
  STONE = rgb('b9ab95');
const GRASS = rgb('4f7a37'),
  GRASS2 = rgb('5b8840'),
  DIRT = rgb('a2623f'),
  LINE = rgb('f0eee8');
const GLASS = rgb('33403f');

// ------------------------------------------------------------------------------------- stations round the bowl

/** [front of the stand, front of the upper decks, outer edge of the deck behind], from the left field corner round to right field. */
const LEFT = [
  [[-23.6, -76], [-24.2, -72], [-33.6, -78.4]],
  [[-23.6, -60], [-31, -61.5], [-42, -67.5]],
  [[-23.6, -44], [-41.3, -46], [-51, -53]],
];
const THIRD = [
  [[-23.6, -44], [-41.3, -46], [-56.5, -58]],
  [[-23.6, -37.9], [-48, -37.5], [-65, -47.5]],
  [[-30, -30], [-52.5, -29], [-72.5, -37]],
  [[-34.6, -24.4], [-54.6, -20], [-75, -22]],
  [[-35.3, -12], [-56.3, -10], [-77.6, -10]],
  [[-36.3, 0], [-56.9, 3], [-79, 3]],
  [[-37.3, 12], [-56.2, 14], [-80, 14]],
  [[-37.7, 18.9], [-55, 22.8], [-80.6, 26]],
];
const HOME = [
  THIRD.at(-1),
  [[-36.4, 23], [-52, 33], [-74.5, 42.5]],
  [[-33.5, 27.2], [-46.5, 40.7], [-68, 60]],
  [[-29.7, 30.8], [-38, 47], [-61.2, 77.6]],
  [[-23.4, 32.5], [-27, 51.4], [-27.5, 74.6]],
];
const FIRST = [
  HOME.at(-1),
  [[-12, 31.8], [-12, 52.8], [-12, 73.6]],
  [[-1.5, 30.8], [4, 52], [5.3, 72.2]],
  [[14.6, 28.8], [20, 50], [25, 69.6]],
  [[32.5, 23.3], [35.5, 46.6], [41.5, 64]],
  [[45, 18.6], [46.6, 43.3], [53, 59]],
];
const RIGHT = [
  FIRST.at(-1),
  [[60, 17], [62, 37.6], [66, 53]],
  [[69.3, 16.7], [73, 33.3], [78, 47.4]],
  [[77, 13.9], [85, 28], [91, 41.4]],
  [[84.6, 10.9], [97, 23.4], [104.6, 33.6]],
  [[89, 8.3], [102.3, 19], [111.9, 23.5]],
  [[92, 2], [106.8, 8], [120, 6]],
  [[91.8, -3.4], [109.8, -10], [119.5, -13]],
];

const EMC = [
  [0, 11.2],
  [0, 12.6],
  [0.4, 12.6],
  [3.4, 13.9, BLUE],
];
/** The cross-section over the upper deck's front line as [outward, y, color, slot]; 'B' is the outer edge. */
const SHAPE = {
  left: () => [[0, 11.2], [0, 16.6], [0.5, 16.6], [6, 20.4, RED, 'paint', 'tier'], [6, 21.2], [11.5, 21.2, DECK, 'stone'], ['B', 17]],
  third: () => [...EMC, [3.4, 15.4, GLASS, 'glass'], [0.2, 15.4, VOID], [0.2, 16.6], [0.5, 16.6], [6.6, 19.4, RED, 'paint', 'tier'], [8.6, 19.4, DECK, 'stone'], [8.6, 24.6, DEEP], [5.6, 24.6, DEEP], [5.6, 25.1], [16.6, 25.1, ROOF, 'stone'], [16.6, 17.2], ['B', 17.2, DECK, 'stone']],
  home: () => [...EMC, [3.4, 15.4, GLASS, 'glass'], [0.2, 15.4, VOID], [0.2, 16.6], [0.5, 16.6], [3.4, 18, RED, 'paint', 'tier'], [3.4, 29.3], [4, 29.3], ['B', 21.8, ROOF, 'stone']],
  right: (t) => [[0, 11.2], [0, 12.7], [0.4, 12.7], [3, 13.8, t > 0.6 ? RED : BLUE], [3, 18 - 3.7 * t], [8.2, 21.2 - 5.2 * t, RED, 'paint', 'tier'], [8.2, 17.2 - 1.4 * t + 0.02], ['B', 17.2 - 1.6 * t, DECK, 'stone']],
};

/** Points of one station's section: the lower stand, the dark space under the decks, the decks. */
function section(line, i, shape, rise) {
  const front = line.map((s) => s[1]);
  const [F, O, B] = line[i];
  const at = (d) => (d === 'B' ? B : d === 0 ? O : offset(front, d, false)[i]);
  const deep = Math.min(11, Math.hypot(B[0] - O[0], B[1] - O[1]) * 0.8);
  const back = [O[0] + ((B[0] - O[0]) * deep) / Math.hypot(B[0] - O[0], B[1] - O[1]), O[1] + ((B[1] - O[1]) * deep) / Math.hypot(B[0] - O[0], B[1] - O[1])];
  const pts = [
    [F, -1.2],
    [F, 1, GREEN],
    [O, rise, RED, 'paint', 'rows'],
    [back, 7.6, BLUE],
    [back, 11.2, VOID],
    [O, 11.2, VOID],
    ...shape.slice(1).map(([d, y, color, slot, kind]) => [at(d), y, color, slot, kind]),
    [B, -1.2],
  ];
  return pts.map(([p, y, color = GREEN, slot = 'paint', kind]) => ({ p: [p[0], y, p[1]], color, slot, kind }));
}

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/** Four corners that need not be planar; repeated corners drop out. */
function skin(out, slot, a, b, c, d, color) {
  if (far(a, b) && far(b, c) && far(a, c)) tri(out, slot, a, b, c, color);
  if (far(a, c) && far(c, d) && far(a, d)) tri(out, slot, a, c, d, color);
}
/** An upright plate of any outline, seen from the side `dir` points to. */
function plate(out, slot, points, dir, color) {
  const f = points.reduce((m, p) => (Math.hypot(p[0] - points[0][0], p[2] - points[0][2]) > Math.hypot(m[0] - points[0][0], m[2] - points[0][2]) ? p : m));
  const l = Math.hypot(f[0] - points[0][0], f[2] - points[0][2]),
    e = [(f[0] - points[0][0]) / l, (f[2] - points[0][2]) / l];
  const ring = points.filter((p, i) => far(p, points[(i + 1) % points.length]));
  const flatRing = ring.flatMap((p) => [(p[0] - points[0][0]) * e[0] + (p[2] - points[0][2]) * e[1], p[1]]);
  const ids = earcut(flatRing);
  for (let i = 0; i < ids.length; i += 3) face(out, slot, [ring[ids[i]], ring[ids[i + 1]], ring[ids[i + 2]]], dir, color);
}

/** One run of the bowl: the section swept from station to station, its rows, aisles and posts. */
function bowl(out, full, shapeOf, detail, { rise = 3.3, ends = [false, false] } = {}) {
  const line = detail ? full : full.filter((_, i) => i % 3 === 0 || i === full.length - 1);
  // From afar the club level is folded into the front of the deck over it.
  const lite = (shape) => (detail || shape.length < 12 ? shape : [shape[0], [0, 16.6], ...shape.slice(8)]);
  const S = line.map((_, i) => section(line, i, lite(shapeOf(i / (line.length - 1))), rise));
  const n = pick(detail, 0, 0, 6, 13);
  for (let i = 0; i + 1 < S.length; i++) {
    const [A, C] = [S[i], S[i + 1]];
    for (let k = 0; k + 1 < A.length; k++) {
      const to = A[k + 1];
      const m = to.kind === 'rows' ? n : to.kind === 'tier' ? pick(detail, 0, 0, 2, 5) : 0;
      if (m) {
        const [A0, A1, C0, C1] = [A[k].p, A[k + 1].p, C[k].p, C[k + 1].p];
        const lift = (P, Q, t, s) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * s, P[2] + (Q[2] - P[2]) * t];
        for (const r of range(m)) {
          const [p, q] = [r / m, (r + 1) / m];
          const [a0, c0, a1, c1, a2, c2] = [[p, p], [p, q], [q, q]].flatMap(([t, s]) => [lift(A0, A1, t, s), lift(C0, C1, t, s)]);
          skin(out, 'paint', a0, a1, c1, c0, RED2);
          skin(out, 'paint', a1, a2, c2, c1, r % 6 === 5 ? RED2 : RED);
        }
      } else skin(out, to.slot, A[k].p, A[k + 1].p, C[k + 1].p, C[k].p, to.color);
    }
    if (detail < 2) continue;
    // Aisles, and the posts that carry the decks.
    const [F0, O0, F1, O1] = [A[1].p, A[2].p, C[1].p, C[2].p];
    const m = Math.max(1, Math.round(Math.hypot(O1[0] - O0[0], O1[2] - O0[2]) / pick(detail, 0, 0, 12, 7)));
    for (const j of range(m)) {
      const t = (j + 0.5) / m;
      const f = mix(F0, F1, t), o = mix(O0, O1, t);
      const w = Math.hypot(O1[0] - O0[0], O1[2] - O0[2]), u = [((O1[0] - O0[0]) / w) * 0.55, 0, ((O1[2] - O0[2]) / w) * 0.55];
      const y = pick(detail, 0, 0, 0.45, 0.28);
      const P = (p, s) => [p[0] + s * u[0], p[1] + y, p[2] + s * u[2]];
      face(out, 'stone', [P(f, -1), P(f, 1), P(o, 1), P(o, -1)], UP, FLOOR);
      const k = A.findIndex((q) => q.kind === 'tier');
      if (k > 0) {
        const f2 = mix(A[k - 1].p, C[k - 1].p, t), o2 = mix(A[k].p, C[k].p, t);
        face(out, 'stone', [P(f2, -0.8), P(f2, 0.8), P(o2, 0.8), P(o2, -0.8)].map((q) => [q[0], q[1] + 0.35, q[2]]), UP, FLOOR);
      }
      if (detail > 2 || j % 2 === 0) {
        const b = mix(o, A[3].p, 0.12);
        block(out, 'paint', b[0] - 0.22, b[2] - 0.22, b[0] + 0.22, b[2] + 0.22, b[1] - 0.2, 11.2, DEEP, { top: false });
      }
    }
  }
  ends.forEach((on, e) => {
    if (!on) return;
    const at = e ? S.length - 1 : 0, by = e ? S.length - 2 : 1;
    const a = S[at][2].p, b = S[by][2].p;
    plate(out, 'paint', S[at].map((q) => q.p), [a[0] - b[0], 0, a[2] - b[2]], GREEN);
  });
  return S;
}

// ------------------------------------------------------------------------------------- field

const EDGE = [[-23.6, -76], [-23.6, -37.9], [-30, -30], [-34.6, -24.4], [-35.3, -12], [-36.3, 0], [-37.3, 12], [-37.7, 18.9], [-36.4, 23], [-33.5, 27.2], [-29.7, 30.8], [-23.4, 32.5], [-12, 31.8], [-1.5, 30.8], [14.6, 28.8], [32.5, 23.3], [45, 18.6], [60, 17], [69.3, 16.7], [77, 13.9], [84.6, 10.9], [89, 8.3], [92, 2], [91.8, -3.4], [97.4, -8.7], [83.4, -53.4], [48.8, -73.8], [47, -76]];
const OUTFIELD = [[-32.3, 16.9], [-29.1, -22.2], [-18.2, -35.7], [-18.5, -69.7], [39.3, -69.7], [65.8, -54.2], [72.8, -39], [87, -3], [82.5, 4.8], [66.4, 10.4], [45, 12.1], [11.9, 23.9], [-22.1, 27.8], [-25, 27.2], [-27.8, 25.9], [-29.6, 24.4], [-31.1, 22.2], [-31.7, 19.6]];
const SKIN = [[-26, 14.3], [-22.3, -21.3], [-19, -22.7], [-13.3, -24.1], [-8.3, -24.3], [-2.9, -23.9], [3.1, -21.7], [8.7, -18.3], [13, -14.1], [16.2, -9.3], [18.2, -4.4], [19.5, 2.2], [19.2, 7.9], [18, 13.5], [19.2, 18.2], [14.2, 18.2], [12.8, 19.2], [7.7, 20.4], [4.5, 20.3], [1.9, 18.2], [-17.1, 18.6], [-18.4, 20.6], [-20.2, 21.8], [-22.6, 22.1], [-25, 21.4], [-26.6, 19.6], [-27.2, 17.4]];
const DIAMOND = [[-21.7, 12.2], [-21.9, -6.5], [-20.3, -6.5], [-19, -7.1], [-18, -9], [-17.7, -9.5], [1.6, -9.7], [1.8, -8.9], [2.8, -7.5], [4.5, -6.9], [4.8, 12.6], [3.4, 13.1], [2, 14.5], [1.8, 16.5], [-17, 16.8], [-17.7, 14.5], [-19.4, 12.9]];
const HOMEPLATE = [-22.3, 17.6];

/** The part of a polygon between two lines x + z = const (mowing stripes). */
function band(poly, lo, hi) {
  const cut = (ring, keep, at) => ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length], a = p[0] + p[1], b = q[0] + q[1], t = (at - a) / (b - a);
    const x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    return [...(keep(a) ? [p] : []), ...(keep(a) !== keep(b) ? [x] : [])];
  });
  return cut(cut(poly, (s) => s >= lo, lo), (s) => s <= hi, hi);
}
const disc = (x, z, r, n) => range(n).map((i) => [x + r * Math.cos((2 * Math.PI * i) / n), z + r * Math.sin((2 * Math.PI * i) / n)]);

function field(out, detail) {
  const h = pick(detail, 0.25, 0.14, 0.07, 0.05);
  cap(out, 'stone', detail ? EDGE : offset([EDGE[0], EDGE[1], EDGE[4], EDGE[7], EDGE[10], EDGE[14], EDGE[18], EDGE[21], ...EDGE.slice(23)], 5), 0, detail ? DIRT : GRASS);
  if (detail < 2) cap(out, 'stone', OUTFIELD, h, GRASS2);
  else {
    // Mown in diagonal stripes.
    const convex = [[-32.3, 16.9], [-29.1, -22.2], [-18.2, -35.7], [-18.5, -69.7], [39.3, -69.7], [65.8, -54.2], [87, -3], [82.5, 4.8], [66.4, 10.4], [45, 12.1], [11.9, 23.9], [-22.1, 27.8], [-27.8, 25.9], [-31.1, 22.2]];
    const w = 11;
    for (const i of range(16)) {
      const ring = band(convex, -92 + i * w, -92 + (i + 1) * w).filter((p, k, r) => Math.hypot(p[0] - r[(k + 1) % r.length][0], p[1] - r[(k + 1) % r.length][1]) > 0.05);
      if (ring.length > 2) cap(out, 'stone', ring, h, i % 2 ? GRASS : GRASS2);
    }
  }
  cap(out, 'stone', SKIN, 2 * h, DIRT);
  cap(out, 'stone', DIAMOND, 3 * h, GRASS2);
  if (detail < 1) return;
  cap(out, 'stone', disc(-9.3, 4.6, 2.9, pick(detail, 0, 8, 12, 24)), 4 * h, DIRT);
  if (detail > 1) for (const [x, z] of [[-26.9, 6.5], [-11.2, 22.6]]) cap(out, 'stone', disc(x, z, 1.7, 12), 3 * h, DIRT);
  // Foul lines and bases.
  const [x, z] = HOMEPLATE, y = 5 * h, w = pick(detail, 0, 0.35, 0.16, 0.09);
  face(out, 'stone', [[x - w, y, -75.9], [x + w, y, -75.9], [x + w, y, z], [x - w, y, z]], UP, LINE);
  face(out, 'stone', [[x, y, z - w], [69.6, y, z - w], [69.6, y, z + w], [x, y, z + w]], UP, LINE);
  if (detail > 1) for (const [a, b] of [HOMEPLATE, [4.9, 17.3], [-22, -9.6], [5.1, -9.8], [-9.3, 4.6]]) face(out, 'stone', [[a - 0.4, y + h, b - 0.4], [a + 0.4, y + h, b - 0.4], [a + 0.4, y + h, b + 0.4], [a - 0.4, y + h, b + 0.4]], UP, LINE);
}

// ------------------------------------------------------------------------------------- outfield walls, bleachers, boards

const MZ = -76.1;
function monster(out, detail) {
  const F = facade([-24, MZ], [1, 0]),
    B = facade([48.8, -82.4], [-1, 0]);
  const L = 72.8, top = 11.3;
  // The wall, and the deck hung out over Lansdowne Street.
  block(out, 'paint', -24, -80.2, 48.8, MZ, -1.2, top, MONSTER, { top: false });
  extrude(out, 'paint', [[-24, MZ], [-24, -82.4], [48.8, -82.4], [48.8, MZ]], 8.6, top, GREEN, { bottom: true, topSlot: 'stone', topColor: DECK });
  if (detail < 1) return stud(out, 'paint', B, 0, L, top, 13.6, -0.4, 0, GREEN);
  stud(out, 'paint', B, 0, L, top, 13.7, -0.3, 0, GREEN);
  quad4(out, 'paint', B.P(L, top, -0.3), B.P(0, top, -0.3), B.P(0, 13.7, -0.3), B.P(L, 13.7, -0.3), GREEN);
  stud(out, 'paint', F, 0, L, top, top + 1, -0.35, 0, PALE);
  // Three rows of stools.
  const rows = detail > 1 ? 3 : 1;
  for (const r of range(rows)) block(out, 'paint', -22, MZ - 1.6 - ((r + 1) * 3.9) / rows, 47, MZ - 1.6 - (r * 3.9) / rows, top, top + 0.5 + (1.5 * r) / rows, r % 2 ? RED2 : RED);
  // The hand-worked scoreboard, a plain dark band with its frames.
  const d = pick(detail, 0, 0.2, 0.12, 0.08);
  stud(out, 'paint', F, 7, 46, 0.7, 4.4, 0, d, BOARD);
  if (detail > 1) {
    for (const u of [16.5, 27, 38.5]) flat(out, 'paint', F, u - 0.12, u + 0.12, 0.7, 4.4, d + 0.05, PALE);
    if (detail > 2) {
      for (const j of range(4)) for (const i of range(13)) flat(out, 'paint', F, 17.4 + i * 0.7, 17.8 + i * 0.7, 1.2 + j * 0.8, 1.6 + j * 0.8, d + 0.05, DEEP);
      stud(out, 'paint', F, 14.8, 15.4, 4.4, top, 0, 0.12, PALE);
      for (const u of range(12)) flat(out, 'paint', F, 6 * u + 3.3, 6 * u + 3.42, 4.6, top - 0.1, 0.05, DEEP);
    }
    // Brackets under the deck, and the street wall's bays.
    const S = facade([48.8, -80.2], [-1, 0]);
    for (const i of range(13)) {
      const u = 0.4 + i * 6;
      stud(out, 'paint', S, u - 0.25, u + 0.25, 1, 8.6, 0, 0.5, DEEP);
      if (detail > 2) strut(out, 'paint', S.P(u, 5.4, 0.3), S.P(u, 8.7, 2), 0.35, DEEP);
      if (i < 12) flat(out, 'paint', S, u + 1, u + 5, 3, 6.4, 0.06, DEEP);
    }
  }
}

const CENTRE = { a: [48.8, -73.8], b: [83.4, -53.4], c: [97.4, -8.7], A: [66, -75.8], B: [119, -63], C: [133.4, -22.6] };
function bleachers(out, detail) {
  const { a, b, c, A, B, C } = CENTRE;
  const n = pick(detail, 1, 1, 7, 16);
  const P = (p, q, y, Y, t, s = t) => [p[0] + (q[0] - p[0]) * t, y + (Y - y) * s, p[1] + (q[1] - p[1]) * t];
  for (const [p, P1, y, Y, q, Q1, w, W] of [[a, A, 4.9, 7.2, b, B, 4.6, 13], [b, B, 2.6, 13, c, C, 1.8, 12]])
    for (const r of range(n)) {
      const t0 = r / n, t1 = (r + 1) / n;
      const x0 = P(p, P1, y, Y, t0), x1 = P(q, Q1, w, W, t0), x2 = P(p, P1, y, Y, t0, t1), x3 = P(q, Q1, w, W, t0, t1), x4 = P(p, P1, y, Y, t1), x5 = P(q, Q1, w, W, t1);
      if (n > 1) {
        skin(out, 'paint', x1, x0, x2, x3, SEAT2);
        skin(out, 'paint', x3, x2, x4, x5, SEAT);
      } else skin(out, 'paint', x1, x0, x4, x5, SEAT);
    }
  // The step between the two blocks of seats.
  plate(out, 'paint', [[b[0], 2.6, b[1]], [b[0], 4.6, b[1]], [B[0], 13, B[1]]], [0.55, 0, 1], GREEN);
  // Walls to the field, seen from in front.
  const wall = (p, q, Y0, Y1) => {
    skin(out, 'paint', [p[0], -1.2, p[1]], [q[0], -1.2, q[1]], [q[0], Y1, q[1]], [p[0], Y0, p[1]], MONSTER);
  };
  wall([47, -76.1], a, 5.6, 5.6);
  wall(a, b, 5.6, 5.4);
  wall(b, c, 2.6, 1.8);
  // Behind: the camera deck and the walkway round the top, down to the streets.
  const top = [A, B, C].map((p, i) => [p[0], [7.2, 13, 12][i], p[1]]);
  skin(out, 'paint', top[1], top[0], [A[0], 11.8, A[1]], [B[0], 15.2, B[1]], GREEN);
  skin(out, 'paint', top[2], top[1], [B[0], 15.2, B[1]], [C[0], 15.2, C[1]], GREEN);
  extrude(out, 'paint', [A, B, [118.8, -67.4], [115.4, -77.6], [52, -80.3], [48.8, -80.2], [48.8, -75.8]], -1.2, 11.8, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [B, C, [136.2, -22.2], [118.8, -67.4]], -1.2, 15.2, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [c, C, [136.2, -22.2], [129.6, -16.2], [111.9, -10.3], [104, -11]], -1.2, 1.7, GREEN, { topSlot: 'stone', topColor: FLOOR });
  plate(out, 'paint', [[c[0], 1.6, c[1]], [c[0], 1.8, c[1]], [C[0], 12, C[1]], [C[0], 15.2, C[1]], [136, 15.2, -22.2], [136, 1.6, -22.2]], [0.36, 0, 1], GREEN);
  if (detail > 1) {
    for (const [p, P1, y, Y, q, Q1, w, W, m] of [[a, A, 4.9, 7.2, b, B, 4.6, 13, 5], [b, B, 2.6, 13, c, C, 1.8, 12, 6]])
      for (const j of range(m)) {
        const t = (j + 0.6) / m, f = [p[0] + (q[0] - p[0]) * t, y + (w - y) * t + pick(detail, 0, 0, 1.6, 0.75), p[1] + (q[1] - p[1]) * t], g = [P1[0] + (Q1[0] - P1[0]) * t, Y + (W - Y) * t + pick(detail, 0, 0, 1.6, 0.75), P1[1] + (Q1[1] - P1[1]) * t];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [((q[0] - p[0]) / l) * 0.6, ((q[1] - p[1]) / l) * 0.6];
        face(out, 'stone', [[f[0] - u[0], f[1], f[2] - u[1]], [f[0] + u[0], f[1], f[2] + u[1]], [g[0] + u[0], g[1], g[2] + u[1]], [g[0] - u[0], g[1], g[2] - u[1]]], UP, FLOOR);
      }
  }
  // The bullpens in front of the right field seats.
  if (detail < 1) return;
  const h = pick(detail, 0, 0.6, 0.35, 0.24);
  const PEN = [[77.6, -43.4], [82.6, -51.4], [83.4, -53.2], [97.2, -9], [92, -4.2]];
  cap(out, 'stone', PEN, h, GRASS);
  const fence = [[82.6, -51.4], [77.6, -43.4], [92, -4.2]];
  for (let i = 0; i < 2; i++) {
    const F = facade(fence[i], [fence[i + 1][0] - fence[i][0], fence[i + 1][1] - fence[i][1]]), l = Math.hypot(fence[i + 1][0] - fence[i][0], fence[i + 1][1] - fence[i][1]);
    // Its outer face looks to the field, whichever way the run goes.
    for (const d of [0.12, -0.12]) face(out, 'paint', [F.P(0, -0.2, d), F.P(l, -0.2, d), F.P(l, 1.6, d), F.P(0, 1.6, d)], out3(F, d), MONSTER);
    face(out, 'paint', [F.P(0, 1.6, 0.12), F.P(l, 1.6, 0.12), F.P(l, 1.6, -0.12), F.P(0, 1.6, -0.12)], UP, PALE);
  }
  if (detail > 1) for (const [p, q] of [[[80.6, -42.6], [87.2, -24.8]], [[83.2, -43.6], [89.8, -25.8]], [[88.4, -21.4], [94, -6.4]], [[86, -20.4], [91.6, -5.6]]]) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(-(q[1] - p[1]) / l) * 0.6, ((q[0] - p[0]) / l) * 0.6];
    face(out, 'stone', [[p[0] - u[0], h + 0.06, p[1] - u[1]], [p[0] + u[0], h + 0.06, p[1] + u[1]], [q[0] + u[0], h + 0.06, q[1] + u[1]], [q[0] - u[0], h + 0.06, q[1] - u[1]]], UP, DIRT);
  }
}

/** A video board: a dark plain face in a green frame, on its posts; `F` looks at the field. */
function videoBoard(out, F, l, y, Y, foot, detail, { crown = 0 } = {}) {
  stud(out, 'paint', F, 0, l, y, Y, -1.8, 0, GREEN, { bottom: true });
  quad4(out, 'paint', F.P(l, y, -1.8), F.P(0, y, -1.8), F.P(0, Y, -1.8), F.P(l, Y, -1.8), PALE);
  flat(out, 'glass', F, 0.8, l - 0.8, y + 0.8, Y - 0.8, pick(detail, 0.4, 0.2, 0.1, 0.06), BOARD);
  if (detail < 1) return;
  const n = Math.max(2, Math.round(l / 6));
  for (const i of range(n)) {
    const u = 1 + ((l - 2) * i) / (n - 1);
    stud(out, 'paint', F, u - 0.3, u + 0.3, foot, y, -1.5, -0.6, DEEP, { top: false });
    if (detail > 1) stud(out, 'paint', F, u - 0.12, u + 0.12, y, Y, -2.2, -1.8, DEEP);
  }
  if (crown && detail > 1) {
    // The bare steel frame over the board.
    for (const v of [Y + 0.6, Y + crown]) stud(out, 'paint', F, l * 0.12, l * 0.88, v - 0.15, v + 0.15, -1, -0.7, GREEN, { bottom: true });
    for (const i of range(9)) strut(out, 'paint', F.P(l * (0.12 + 0.095 * i), Y - 0.1, -0.85), F.P(l * (0.12 + 0.095 * i), Y + crown, -0.85), 0.25, GREEN);
  }
}

// ------------------------------------------------------------------------------------- light towers, poles

/** A lattice mast with its bank of lamps, which looks along `dir`. */
function lights(out, x, z, y, dir, detail, { Y = 38.6, half = 6.2 } = {}) {
  const r = 1.35, bank = Y - 5.4;
  if (detail < 2) block(out, 'paint', x - r * 0.45, z - r * 0.45, x + r * 0.45, z + r * 0.45, y, bank, WHITE, { top: false });
  else {
    const at = (i, t) => { const k = r * (1.25 - 0.45 * t); return [x + (i === 0 || i === 3 ? -k : k), y + (bank + 3 - y) * t, z + (i < 2 ? -k : k)]; };
    const n = pick(detail, 0, 0, 5, 9);
    for (const i of range(4)) {
      strut(out, 'paint', at(i, 0), at(i, 1), detail > 2 ? 0.26 : 0.36, WHITE);
      for (const j of range(n)) {
        strut(out, 'paint', at(i, j / n), at((i + 1) % 4, (j + 1) / n), detail > 2 ? 0.14 : 0.24, WHITE);
        if (detail > 2) {
          strut(out, 'paint', at((i + 1) % 4, j / n), at(i, (j + 1) / n), 0.14, WHITE);
          strut(out, 'paint', at(i, j / n), at((i + 1) % 4, j / n), 0.14, WHITE);
        }
      }
    }
  }
  const l = Math.hypot(...dir), n = [dir[0] / l, dir[1] / l];
  const F = facade([x - n[1] * half + n[0] * 1.6, z + n[0] * half + n[1] * 1.6], [n[1], -n[0]]);
  if (detail < 1) {
    flat(out, 'paint', F, 0, 2 * half, bank, Y, 0, WHITE);
    return quad4(out, 'paint', F.P(2 * half, bank, 0), F.P(0, bank, 0), F.P(0, Y, 0), F.P(2 * half, Y, 0), WHITE);
  }
  const rows = pick(detail, 1, 1, 4, 5);
  for (const j of range(rows)) {
    const h = 5.4 / rows, b = bank + j * h, H = detail > 1 ? h * 0.6 : h;
    stud(out, 'paint', F, 0, 2 * half, b, b + H, -0.5, 0, WHITE, { bottom: true });
    quad4(out, 'paint', F.P(2 * half, b, -0.5), F.P(0, b, -0.5), F.P(0, b + H, -0.5), F.P(2 * half, b + H, -0.5), WHITE);
    if (detail > 2) for (const i of range(10)) stud(out, 'paint', F, i * 1.24 + 0.2, i * 1.24 + 1, b + 0.05, b + H - 0.02, 0, 0.22, LAMP, { top: false });
    else if (detail > 1) flat(out, 'paint', F, 0.3, 2 * half - 0.3, b + 0.1, b + H - 0.1, 0.12, LAMP);
  }
  if (detail > 1) for (const u of [0.6, half * 0.7, half * 1.3, 2 * half - 0.6]) stud(out, 'paint', F, u - 0.12, u + 0.12, bank, Y - 0.2, -0.8, -0.5, WHITE);
}

// ------------------------------------------------------------------------------------- outside

/** A street front: brick below, green steel storeys with dark openings above. */
function front(out, a, b, foot, brickTop, tops, detail, { doors = true, step = 6, windows = false } = {}) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = pick(detail, 0.3, 0.2, 0.12, 0.08);
  flat(out, 'brick', F, 0, l, -1.2, brickTop, d, BRICK);
  if (detail < 1) return;
  const n = Math.max(1, Math.round(l / step)), w = l / n;
  face(out, 'stone', [F.P(0, brickTop, 0), F.P(l, brickTop, 0), F.P(l, brickTop, d), F.P(0, brickTop, d)], UP, STONE);
  for (const [y, Y] of tops) {
    if (detail < 2) flat(out, 'paint', F, 0.6, l - 0.6, y, Y, 0.18, VOID);
    else for (const i of range(n)) flat(out, 'paint', F, i * w + 0.35, (i + 1) * w - 0.35, y, Y, 0.07, VOID);
  }
  if (detail < 2) return;
  for (const i of range(n)) {
    const u = (i + 0.5) * w;
    if (doors && i % 2 === 0) flat(out, 'paint', F, u - w * 0.3, u + w * 0.3, foot, foot + 3.4, d + 0.06, GREEN);
    if (windows) flat(out, 'glass', F, u - w * 0.32, u + w * 0.32, brickTop - 3.2, brickTop - 1, d + 0.06, GLASS);
  }
  if (detail > 2) {
    for (const i of range(n + 1)) stud(out, 'paint', F, Math.max(0, i * w - 0.2), Math.min(l, i * w + 0.2), brickTop, tops.at(-1)[1] + 0.5, 0, 0.22, PALE);
    for (const [y] of tops) stud(out, 'paint', F, 0, l, y - 0.45, y, 0, 0.3, PALE, { bottom: true });
    for (const [y, Y] of tops) stud(out, 'paint', F, 0, l, y + 1, y + 1.1, 0.02, 0.16, PALE, { bottom: true });
  }
}

/** The brick front of 1912 on Jersey Street, 132 m long. */
function jersey(out, detail) {
  const a = [-107.6, -44.9], b = [-61.5, 78.7];
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const L = 131.9, S = 76, top = 13.4, g = 45;
  const d = pick(detail, 0.3, 0.2, 0.12, 0.1);
  // South part: brick with the club level's green storeys over it.
  flat(out, 'brick', F, S, L, -1.2, 11, d, BRICK);
  // North part up to its parapet, with the gable over the main entrance.
  stud(out, 'brick', F, 0, S, -1.2, top + 0.3, -0.5, d, BRICK);
  const gable = [[g - 9.5, top], [g - 9.5, top + 0.9], [g - 7.4, top + 0.9], [g - 7.4, top + 1.7], [g, top + 2.4], [g + 7.4, top + 1.7], [g + 7.4, top + 0.9], [g + 9.5, top + 0.9], [g + 9.5, top]];
  for (const [e, s] of [[d + 0.04, 1], [-0.5, -1]]) face(out, 'brick', [gable[0], gable[1], gable[2], gable[6], gable[7], gable[8]].map(([u, y]) => F.P(u, y, e)), out3(F, s), BRICK);
  for (const [e, s] of [[d + 0.04, 1], [-0.5, -1]]) face(out, 'brick', [gable[2], gable[3], gable[4], gable[5], gable[6]].map(([u, y]) => F.P(u, y, e)), out3(F, s), BRICK);
  for (let i = 0; i + 1 < gable.length; i++) {
    const [[u, y], [U, Y]] = [gable[i], gable[i + 1]];
    if (U - u < 0.01 && Math.abs(Y - y) < 0.01) continue;
    quad4(out, 'stone', F.P(u, y, d + 0.04), F.P(U, Y, d + 0.04), F.P(U, Y, -0.5), F.P(u, y, -0.5), STONE);
  }
  if (detail < 1) return;
  flat(out, 'stone', F, g - 6.2, g + 6.2, top - 0.5, top + 1.4, d + 0.12, STONE);
  for (const [y, Y] of [[12.6, 15], [17.4, 19.8]]) flat(out, 'glass', F, S + 1, L - 1, y, Y, d, GLASS);
  if (detail < 2) return;
  const n = 29, w = L / n;
  for (const i of range(n)) {
    const u = (i + 0.5) * w, foot = 3 - (1 * u) / L;
    const h = arch(u, 1.5, foot, foot + 2.5, 0.8, detail > 2 ? 3 : 1);
    if (detail > 2) {
      const o = arch(u, 1.85, foot, foot + 2.5, 1.12, 3);
      reveal(out, 'brick', F, o, h, d + 0.09, d + 0.09, BRICK2);
      face(out, 'stone', [[u - 0.22, foot + 3.1], [u + 0.22, foot + 3.1], [u + 0.3, foot + 3.9], [u - 0.3, foot + 3.9]].map(([p, q]) => F.P(p, q, d + 0.14)), out3(F), STONE);
    }
    pane(out, 'paint', F, h, d + 0.05, i % 3 === 2 && u < S ? GREEN : DEEP);
    for (const [y, Y] of [[6.9, 7.9], [8.9, 11.2]]) {
      if (u > S && Y > 8) continue;
      flat(out, 'glass', F, u - 1.6, u + 1.6, y, Y, d + 0.05, GLASS);
      if (detail > 2) {
        for (const v of [-1.6, -0.55, 0.55, 1.6]) flat(out, 'stone', F, u + v - 0.07, u + v + 0.07, y, Y, d + 0.09, LINE);
        for (const q of [y, Y, ...(Y > 8 ? [(y + Y) / 2] : [])]) flat(out, 'stone', F, u - 1.67, u + 1.67, q - 0.07, q + 0.07, d + 0.09, LINE);
        stud(out, 'stone', F, u - 1.8, u + 1.8, y - 0.3, y - 0.06, d, d + 0.16, STONE);
      }
    }
  }
  stud(out, 'brick', F, 0, S, 12, 12.35, d, d + 0.18, BRICK2, { bottom: true });
  stud(out, 'brick', F, 0, L, 6.2, 6.4, d, d + 0.12, BRICK2, { bottom: true });
  if (detail > 2) for (const i of range(n)) for (const v of [-1.1, 0, 1.1]) {
    const u = (i + 0.5) * w + v;
    if (u < S) face(out, 'stone', [[u - 0.42, 12.62], [u, 12.42], [u + 0.42, 12.62], [u, 12.82]].map(([p, q]) => F.P(p, q, d + 0.05)), out3(F), STONE);
  }
}

function streets(out, detail) {
  // Offices and concourses round the bowl.
  const W = [[-81, 26.2], [-107.6, -44.9], [-105.7, -50.4], [-83.8, -77.6], [-45.4, -77.8], [-45.4, -80.2], [-26.9, -80.2], [-24, -79], [-24, -76], [-34, -70], [-60, -40], [-78, 0]];
  extrude(out, 'brick', W, -1.2, 13.2, BRICK, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[-64.8, -45.4], [-71.9, -51.1], [-55.1, -72.7], [-44.3, -64.1], [-40, -56], [-52, -50]], 13, 17.2, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[-58.6, 86.8], [-61.5, 78.7], [-61, 74], [-31.3, 74], [-30.4, 84.2]], -1.2, 19.4, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[-30.4, 84.2], [-31.3, 74], [-24.2, 74], [-23.4, 83.5]], -1.2, 24, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'brick', [[4, 70], [6.9, 77.1], [27, 69.9], [26, 66]], -1.2, 8.9, BRICK, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[25, 66], [27, 69.9], [120.3, 36.3], [124.7, 25], [111.9, 20], [104, 30], [78, 44], [53, 56]], -1.2, 13.6, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[111.9, 22.4], [124.7, 25], [135.8, 0.8], [129.6, -16.2], [117, -12]], -1.2, 15.5, GREEN, { topSlot: 'stone', topColor: DECK });
  extrude(out, 'paint', [[111.9, 22.4], [121, 1.9], [119, -4.1], [123.8, -5.6], [122.3, -9.8], [128.3, -11.8], [132.9, 1.6], [121.6, 26.8]], 13, 20, GREEN, { topSlot: 'stone', topColor: DECK });
  // Plant and huts on the roofs.
  if (detail > 0) for (const [x, z, w, d, y, Y] of [[-93, -40, 9, 6, 13.2, 15.6], [-86, -22, 5, 9, 13.2, 15.2], [-76, -62, 7, 5, 13.2, 16.6], [-88, -58, 6, 6, 13.2, 15], [-60, -58, 5, 5, 17.2, 19.6], [-66, 50, 6, 4, 22, 27.4], [-56, 60, 9, 5, 22, 27.4], [-44, 66, 5, 5, 22, 26.6], [70, 48, 5, 4, 13.6, 16.4], [92, 40, 6, 3, 13.6, 16]]) block(out, 'paint', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y - 0.2, Y, PALE, { topSlot: 'stone', topColor: DECK });
  jersey(out, detail);
  const run = (pts, foot, brick, tops, o) => pts.slice(1).forEach((q, i) => front(out, pts[i], q, foot, brick, tops, detail, o));
  run([[-83.8, -77.6], [-105.7, -50.4], [-107.6, -44.9]], 3.2, 13.2, [[13.2, 13.3]], { windows: true });
  if (detail) front(out, [-45.4, -77.8], [-83.8, -77.6], 3.2, 13.2, [[13.2, 13.3]], detail, { windows: true });
  run([[-58.6, 86.8], [-30.4, 84.2]], 1.2, 7.4, [[8.4, 11], [12.2, 14.6], [15.8, 18.2]]);
  run([[-23.4, 74.95], [-17.6, 74.4], [5.1, 72.2]], 1, 7.2, [[8.2, 11], [12.2, 15.8]]);
  run([[6.9, 77.1], [27, 69.9]], 1, 8.6, [[8.6, 8.7]]);
  run([[27, 69.9], [120.3, 36.3], [124.7, 25]], 1, 7.2, [[8.1, 11.9]]);
  run([[124.7, 25], [135.8, 0.8], [129.6, -16.2]], 1, 7.2, [[8.1, 13.8]]);
  if (detail) front(out, [115.4, -77.6], [52, -80.3], 3, 4.6, [[5.6, 10.4]], detail);
}

/** The press box's long window bands, and the plain board on its brow. */
function pressBox(out, detail) {
  if (detail < 1) return;
  const line = HOME.map((s) => s[1]), P = offset(line, 3.4, false);
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]];
    // Looks inward: from the later station to the earlier one.
    const F = facade(b, [a[0] - b[0], a[1] - b[1]]), l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const [y, Y] of [[19.2, 21.9], [22.7, 25.3]]) {
      flat(out, 'glass', F, 0.15, l - 0.15, y, Y, pick(detail, 0, 0.25, 0.1, 0.07), GLASS);
      if (detail > 2) for (const j of range(Math.floor(l / 1.7) + 1)) flat(out, 'paint', F, j * 1.7, j * 1.7 + 0.12, y, Y, 0.12, GREEN);
    }
    if (detail > 1) stud(out, 'paint', F, 0, l, 22, 22.4, 0, 0.3, PALE, { bottom: true });
    if (detail > 1) stud(out, 'paint', F, 0, l, 29, 29.6, 0, 0.35, PALE, { bottom: true });
    if (i === 1) flat(out, 'paint', F, 2, l - 2, 26.3, 28.5, pick(detail, 0, 0.3, 0.14, 0.12), WHITE);
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, LEFT, SHAPE.left, detail, { ends: [true, false] });
  bowl(out, THIRD, SHAPE.third, detail, { ends: [true, false] });
  bowl(out, HOME, SHAPE.home, detail, { rise: 2.8, ends: [true, true] });
  bowl(out, FIRST, SHAPE.third, detail, { ends: [false, true] });
  bowl(out, RIGHT, SHAPE.right, detail, { ends: [false, true] });
  pressBox(out, detail);
  monster(out, detail);
  bleachers(out, detail);
  videoBoard(out, facade([97.4, -76.6], [22.4, 13.4]), 26.1, 17.4, 29.5, 12, detail, { crown: 6.6 });
  videoBoard(out, facade([56, -77.4], [1, 0]), 28, 14.2, 22.2, 11.6, detail);
  streets(out, detail);
  // Dugouts.
  if (detail > 0) for (const ring of [[[-1.5, 30.4], [-0.8, 35.6], [15.3, 33.9], [14.7, 28.4]], [[-41, -4.1], [-35.4, -3.6], [-34.4, -19.8], [-39.7, -20.2]]]) extrude(out, 'paint', ring, 0, 1.95, GREEN, { topColor: PALE });
  for (const [x, z, y, dir] of [[-8, -79, 11.2, [0, 1]], [40, -79, 11.2, [-0.3, 1]], [-46.5, -55.5, 13, [1, 0.5]], [-66, 3, 25, [1, 0]], [-6, 62, 25, [0.1, -1]], [56, 49, 17.1, [-0.3, -1]], [116.5, -5, 15.6, [-1, -0.1]]]) lights(out, x, z, y, dir, detail);
  // Foul poles.
  if (detail > 0) {
    const r = pick(detail, 0, 0.4, 0.28, 0.2);
    block(out, 'paint', -22.3 - r, -76 - r + 0.1, -22.3 + r, -76 + r + 0.1, 0, 21, YELLOW);
    block(out, 'paint', 69.6 - r, 17.1 - r, 69.6 + r, 17.1 + r, 0, 15, YELLOW);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'brick', 'stone', 'glass'] });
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

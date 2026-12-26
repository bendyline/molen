/**
 * Audi Field, Washington: the bowl on Buzzard Point with two unequal stands along the pitch, each under
 * a metal canopy, the lettered seats of the southern end, the open corners and the northern scoreboard.
 * Shape and heights follow the open lidar survey of the District of Columbia from April 2018; the tiers under the eastern
 * canopy and the openings of the northern fronts were solved from open photographs.
 * +X points east and +Z south. y = 0 is the pitch, 6.3 m above the sea.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const plain = (slot, name, roughness, metallic = 0) => ({ slot, localRef: 'palette:#ffffff', name, roughness, metallic });
export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.5, metallic: 0.25 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  paint: plain('wall', 'painted panels, seats and turf', 0.72),
  glass: plain('window', 'glazing and solar panels', 0.16, 0.3),
};

const C = {
  concrete: rgb('b3b0a7'),
  concreteDark: rgb('8f8c84'),
  concreteLight: rgb('c6c3ba'),
  tread: rgb('8d8c88'),
  aisle: rgb('bdbab2'),
  steel: rgb('343b43'),
  steelLight: rgb('596069'),
  roof: rgb('d3d8da'),
  soffit: rgb('565d64'),
  membrane: rgb('e2e3df'),
  unit: rgb('a7aaa8'),
  screen: rgb('d3cfc5'),
  screenLine: rgb('aeaaa0'),
  mesh: rgb('bcb8ae'),
  hall: rgb('a3a19c'),
  fence: rgb('9b9e9d'),
  white: rgb('e4e4e0'),
  panel: rgb('c9c7bf'),
  zinc: rgb('50555a'),
  zincLine: rgb('3d4246'),
  banner: rgb('2c3137'),
  letter: rgb('d9dadb'),
  black: rgb('1f2327'),
  red: rgb('b3222d'),
  redDark: rgb('8d1c26'),
  seatDark: rgb('3c424a'),
  seatGrey: rgb('565d66'),
  seatWhite: rgb('dcdedd'),
  seatRed: rgb('a81f2c'),
  bench: rgb('a4a7a8'),
  wood: rgb('a5633a'),
  woodDark: rgb('8a4f2d'),
  timber: rgb('6b402c'),
  green: rgb('2d5a45'),
  turf: rgb('5f8a3b'),
  turf2: rgb('557e35'),
  line: rgb('e8ebe4'),
  glass: rgb('3f5566'),
  glass2: rgb('4d677b'),
  glassDark: rgb('26313a'),
  solar: rgb('27303f'),
  lamp: rgb('f1f1ea'),
};

// ---- small tools --------------------------------------------------------------------------------
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const up = ([x, z], y) => [x, y, z];

/** Triangles of a plan or section outline, listed counterclockwise as seen from the front. */
function ears(points) {
  const n = points.length;
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const left = points.map((_, i) => i);
  const out = [];
  let guard = n * n;
  while (left.length > 3 && guard-- > 0) {
    for (let i = 0; i < left.length; i++) {
      const [p, q, r] = [left[(i + left.length - 1) % left.length], left[i], left[(i + 1) % left.length]];
      const [a, b, c] = [points[p], points[q], points[r]];
      if (cross(a, b, c) <= 1e-9) continue;
      if (left.some((k) => k !== p && k !== q && k !== r && cross(a, b, points[k]) >= 0 && cross(b, c, points[k]) >= 0 && cross(c, a, points[k]) >= 0)) continue;
      out.push([p, q, r]);
      left.splice(i, 1);
      break;
    }
  }
  out.push(left);
  return out;
}
const flat = (points) => ears(points.map(([x, z]) => [x, -z]));

/** Level roof or floor over an outline that keeps the outside on its right hand. */
function cap(out, slot, points, y, color, down = false) {
  for (const t of flat(points)) {
    const q = t.map((i) => up(points[i], typeof y === 'function' ? y(points[i]) : y));
    if (down) q.reverse();
    tri(out, slot, ...q, color);
  }
}
/** Vertical face from a to b, seen with a on the left. */
function face(out, slot, a, b, y0, y1, color) {
  quad4(out, slot, up(a, y0), up(b, y0), up(b, y1), up(a, y1), color);
}
/** Walls and roof over an outline. */
function mass(out, slot, points, y0, y1, color, { top = slot, topColor = color, bottom = false, skip = [] } = {}) {
  points.forEach((p, i) => {
    if (!skip.includes(i)) face(out, slot, p, points[(i + 1) % points.length], y0, y1, color);
  });
  if (top) cap(out, top, points, y1, topColor);
  if (bottom) cap(out, slot, points, y0, color, true);
}
const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, o) => mass(out, slot, rect(x0, x1, z0, z1), y0, y1, color, o);

/** Straight wall line with P(s, y, d): s from the left end, d in front. */
function line(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { l, P: (s, y, d = 0) => [a[0] + x * s - z * d, y, a[1] + z * s + x * d] };
}
/** Rectangle on a wall line. */
function pane(out, slot, W, s0, s1, y0, y1, d, color) {
  quad4(out, slot, W.P(s0, y0, d), W.P(s1, y0, d), W.P(s1, y1, d), W.P(s0, y1, d), color);
}
/** Box on a wall line, open at the back. */
function rib(out, slot, W, s0, s1, y0, y1, d0, d1, color) {
  pane(out, slot, W, s0, s1, y0, y1, d1, color);
  quad4(out, slot, W.P(s0, y1, d1), W.P(s1, y1, d1), W.P(s1, y1, d0), W.P(s0, y1, d0), color);
  quad4(out, slot, W.P(s0, y0, d0), W.P(s1, y0, d0), W.P(s1, y0, d1), W.P(s0, y0, d1), color);
  quad4(out, slot, W.P(s0, y0, d0), W.P(s0, y0, d1), W.P(s0, y1, d1), W.P(s0, y1, d0), color);
  quad4(out, slot, W.P(s1, y0, d1), W.P(s1, y0, d0), W.P(s1, y1, d0), W.P(s1, y1, d1), color);
}
/** Wall with recessed openings [s0, s1, y0, y1, depth, slot, colour, reveal colour]. */
function wall(out, slot, W, s0, s1, y0, y1, color, holes = []) {
  const q = [...new Set([s0, s1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < q.length; i++) {
    const m = (q[i] + q[i + 1]) / 2;
    let low = y0;
    for (const h of holes.filter((k) => k[0] < m && k[1] > m).sort((a, b) => a[2] - b[2])) {
      if (h[2] > low) pane(out, slot, W, q[i], q[i + 1], low, h[2], 0, color);
      low = h[3];
    }
    if (y1 > low) pane(out, slot, W, q[i], q[i + 1], low, y1, 0, color);
  }
  for (const [a, b, u, v, e, inner, tone, reveal = color, sill = reveal] of holes) {
    if (inner) pane(out, inner, W, a, b, u, v, -e, tone);
    quad4(out, slot, W.P(a, u, 0), W.P(b, u, 0), W.P(b, u, -e), W.P(a, u, -e), sill);
    quad4(out, slot, W.P(a, v, -e), W.P(b, v, -e), W.P(b, v, 0), W.P(a, v, 0), reveal);
    quad4(out, slot, W.P(a, u, 0), W.P(a, u, -e), W.P(a, v, -e), W.P(a, v, 0), reveal);
    quad4(out, slot, W.P(b, u, -e), W.P(b, u, 0), W.P(b, v, 0), W.P(b, v, -e), reveal);
  }
}
/** Bar of square section between two points. */
function rod(out, slot, a, b, t, color, ends = false) {
  const d = b.map((v, i) => v - a[i]);
  const l = Math.hypot(...d);
  const w = d.map((v) => v / l);
  const h = Math.hypot(w[0], w[2]);
  const r = h > 0.05 ? [-w[2] / h, 0, w[0] / h] : [1, 0, 0];
  const u = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
  const [tr, tu] = Array.isArray(t) ? t : [t, t];
  const at = (p, i) => {
    const [x, y] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4];
    return p.map((v, k) => v + (r[k] * x * tr + u[k] * y * tu) / 2);
  };
  for (let i = 0; i < 4; i++) quad4(out, slot, at(a, i + 1), at(a, i), at(b, i), at(b, i + 1), color);
  if (!ends) return;
  quad4(out, slot, at(a, 0), at(a, 1), at(a, 2), at(a, 3), color);
  quad4(out, slot, at(b, 3), at(b, 2), at(b, 1), at(b, 0), color);
}
/** Upright steel plate of a given outline in x and y, t thick; z is a number or runs with x along a skewed end. */
function plate(out, points, z, t, color) {
  const at = ([x, y], k) => [x, y, (typeof z === 'function' ? z(x) : z) + (k * t) / 2];
  for (const k of ears(points)) {
    const q = k.map((i) => points[i]);
    tri(out, 'steel', ...q.map((p) => at(p, 1)), color);
    tri(out, 'steel', ...q.map((p) => at(p, -1)).reverse(), color);
  }
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    quad4(out, 'steel', at(p, 1), at(p, -1), at(q, -1), at(q, 1), color);
  });
}

// ---- lettering ----------------------------------------------------------------------------------
const STROKES = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.34], [0.8, 0.34]]],
  U: [[[0, 1], [0, 0.18], [0.2, 0], [0.8, 0], [1, 0.18], [1, 1]]],
  D: [[[0, 0], [0, 1], [0.72, 1], [1, 0.74], [1, 0.26], [0.72, 0], [0, 0]]],
  I: [[[0.5, 0], [0.5, 1]]],
  F: [[[0, 0], [0, 1], [1, 1]], [[0, 0.52], [0.8, 0.52]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.52], [0.85, 0.52]]],
  L: [[[0, 1], [0, 0], [1, 0]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  C: [[[1, 0.82], [0.76, 1], [0.24, 1], [0, 0.78], [0, 0.22], [0.24, 0], [0.76, 0], [1, 0.18]]],
  O: [[[1, 0.8], [0.76, 1], [0.24, 1], [0, 0.8], [0, 0.2], [0.24, 0], [0.76, 0], [1, 0.2], [1, 0.8]]],
  '.': [[[0.5, 0], [0.5, 0.12]]],
};
const WIDTH = { I: 0.34, '.': 0.3, ' ': 0.55 };
/** Block letters; P(u, v) gives the point u along and v up, seen from the front. */
function letters(out, slot, text, u0, size, P, color, weight = 0.17) {
  const t = size * weight;
  let u = u0;
  for (const c of text) {
    const w = (WIDTH[c] ?? 0.74) * size;
    const tone = typeof color === 'function' ? color(u) : color;
    for (const s of STROKES[c] ?? []) {
      const q = s.map(([a, b]) => [u + t / 2 + a * Math.max(0, w - t), t / 2 + b * (size - t)]);
      const shut = q.length > 3 && s[0][0] === s.at(-1)[0] && s[0][1] === s.at(-1)[1];
      const edge = q.map((p, i) => {
        const a = q[i - 1] ?? (shut ? q[q.length - 2] : null);
        const b = q[i + 1] ?? (shut ? q[1] : null);
        const dir = (v, k) => {
          const l = Math.hypot(k[0] - v[0], k[1] - v[1]);
          return [(k[0] - v[0]) / l, (k[1] - v[1]) / l];
        };
        const d0 = a ? dir(a, p) : dir(p, b);
        const d1 = b ? dir(p, b) : dir(a, p);
        const m = [-(d0[1] + d1[1]), d0[0] + d1[0]];
        const k = Math.min(1.7, 2 / Math.max(0.4, m[0] * m[0] + m[1] * m[1]));
        return [(m[0] * k * t) / 2, (m[1] * k * t) / 2];
      });
      for (let i = 0; i + 1 < q.length; i++) {
        const at = (j, k) => P(q[j][0] + k * edge[j][0], q[j][1] + k * edge[j][1]);
        quad4(out, slot, at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1), tone);
      }
    }
    u += w + 0.16 * size;
  }
  return u - 0.16 * size - u0;
}
const measure = (text, size) => [...text].reduce((s, c) => s + ((WIDTH[c] ?? 0.74) + 0.16) * size, -0.16 * size);

// ---- the bowl -----------------------------------------------------------------------------------
// Seams between the flat banks as functions of the height above the pitch, fitted to the survey.
const seam = (y0, a, y1, b) => (y) => mix(a, b, (y - y0) / (y1 - y0));
const south = (y) => (y + 34.53) / 0.7;
const west = (y) => -(y + 39.53) / 0.646;
const north = (y) => -(y + 47.77) / 0.67;
const S1 = (y) => [10.8 + (y - 3.7) * 0.11, south(y)];
const S2 = seam(3.7, [12.5, 53.6], 19.7, [22, 74.9]);
const S3 = seam(3.7, [15.5, 51.3], 21.7, [34.1, 70.7]);
const S4 = seam(3.7, [18.3, 47.3], 21.7, [43, 58.3]);
const S5 = (y) => [-60.5 - (y - 3.7) * 0.094, south(y)];
const S6 = seam(3.7, [-62.8, 53.5], 19.7, [-71.7, 75.1]);
const S7 = seam(3.7, [-66.3, 50.8], 13.7, [-75.5, 62.5]);
const S8 = (y) => [west(y), 50 + (y - 3.7) * 0.3];
const N1 = (y) => [west(y), -70.6 - (y - 3.7) * 0.43];
const N2 = seam(3.7, [-65.3, -73.2], 13.7, [-76, -85.2]);
const N3 = seam(3.7, [-62.3, -75.2], 13.7, [-69.2, -89.8]);
const N4 = (y) => [-60 - (y - 3.7) * 0.05, north(y)];
const N5 = (y) => [-11.8 - (y - 1.7) * 0.6, north(y)];
const RISE = 0.595;
const BASE = 3.1;
const level = (i) => BASE + i * RISE;
/** The outer corner in the south-west ends on a slanted edge and a level rim below the high southern bank. */
const S7top = (y) => (y <= 14.1 ? S7(y) : mix(S7(14.1), [-81.6, 68.2], (y - 14.1) / 4.47));

const BAYS = [-69, -56, -43, -30, -17, -4, 9, 22, 35, 48];
const crossX = (list) => (y, a, b) => list.map((x) => (x - a[0]) / (b[0] - a[0]));
const crossZ = (list) => (y, a, b) => list.map((z) => (z - a[1]) / (b[1] - a[1]));
const share = (list) => () => list;

/** One flat bank of seats between the seams a and b (left and right as seen from the pitch), rows i0 to i1. */
const BANKS = [
  { id: 'southeast', a: S4, b: S3, i0: 0, i1: 36, cuts: share([0.5]), tone: 0 },
  { id: 'southeast', a: S3, b: S2, i0: 0, i1: 36, cuts: share([]), tone: 0 },
  { id: 'southeast', a: S2, b: S1, i0: 0, i1: 34, cuts: share([]), tone: 1 },
  { id: 'south', a: S1, b: S5, i0: 0, i1: 34, cuts: crossX([7.6, -3.8, -15, -34.2, -45.6, -57.9]), tone: 0 },
  { id: 'southwest', a: S5, b: S6, i0: 0, i1: 34, cuts: share([]), tone: 1 },
  { id: 'southwest', a: S6, b: S7top, i0: 0, i1: 26, cuts: share([]), tone: 0 },
  { id: 'southwest', a: S7, b: S8, i0: 0, i1: 18, cuts: share([]), tone: 1 },
  { id: 'west', a: S8, b: N1, i0: 0, i1: 17, cuts: crossZ([...BAYS].reverse()), tone: 0 },
  { id: 'northwest', a: N1, b: N2, i0: 0, i1: 18, cuts: share([]), tone: 0 },
  { id: 'northwest', a: N2, b: N3, i0: 0, i1: 21, cuts: share([]), tone: 1 },
  { id: 'northwest', a: N3, b: N4, i0: 0, i1: 21, cuts: share([]), tone: 0 },
  { id: 'north', a: N4, b: N5, i0: -4, i1: 21, cuts: crossX([-47.8, -33.4, -20.5]), tone: 1 },
];

/** Seat letters of the southern bank: runs of [from, to] across a letter at height t. */
const SEATS = {
  D: (t) => (t < 0.14 || t > 0.86 ? [[0, 0.86]] : [[0, 0.34], [0.66, 1]]),
  C: (t) => (t < 0.14 || t > 0.86 ? [[0.1, 0.92]] : t < 0.3 || t > 0.7 ? [[0, 0.34], [0.66, 1]] : [[0, 0.34]]),
  U: (t) => (t < 0.14 ? [[0.1, 0.9]] : [[0, 0.34], [0.66, 1]]),
  N: (t) => {
    const c = 0.15 + (1 - t) * 0.7;
    return [[0, 0.27], [Math.max(0.27, c - 0.15), Math.min(0.73, c + 0.15)], [0.73, 1]].filter(([a, b]) => b - a > 0.02);
  },
  I: () => [[0, 1]],
  T: (t) => (t > 0.86 ? [[0, 1]] : [[0.3, 0.7]]),
  E: (t) => (t < 0.14 || t > 0.86 ? [[0, 1]] : Math.abs(t - 0.5) < 0.08 ? [[0, 0.85]] : [[0, 0.4]]),
  '.': (t) => (t < 0.14 ? [[0, 1]] : []),
};
const SEAT_TEXT = [
  ['D', 6.9, 0.7, 1], ['.', 0, -1.4, 1], ['C', -5.2, -11.2, 1], ['.', -11.9, -13.3, 1],
  ['U', -15.6, -20.6, 0], ['N', -21.4, -29.2, 0], ['I', -30.2, -33, 0], ['T', -34.8, -40.2, 0], ['E', -41, -46.2, 0], ['D', -47, -52.6, 0],
];
function seatRuns(row, x0, x1, base) {
  const t = (row - 9) / 14;
  let runs = [[x0, x1, base]];
  if (t < 0 || t > 1) return runs;
  for (const [c, a, b, red] of SEAT_TEXT)
    for (const [u, v] of SEATS[c](t)) {
      const [p, q] = [a + (b - a) * u, a + (b - a) * v];
      runs = runs.flatMap(([m, n, k]) => {
        if (p <= n || q >= m) return [[m, n, k]];
        return [[m, p, k], [Math.min(m, p), Math.max(n, q), red ? C.seatRed : C.seatWhite], [q, n, k]].filter(([f, g]) => f - g > 0.02);
      });
    }
  return runs;
}

function bank(out, L, B) {
  const top = level(B.i1);
  const seat = (k) => (B.id === 'north' && k % 4 !== 3 && k > 0 ? C.bench : (k + B.tone) % 2 ? C.seatGrey : C.seatDark);
  const at = (l, u, y) => up(mix(B.a(l), B.b(l), u), y);
  const step = L > 1 ? 1 : L ? 6 : B.i1 - B.i0;
  for (let i = B.i0; i < B.i1; i += step) {
    const e = Math.min(B.i1, i + step);
    const [y0, y1] = [level(i), level(e)];
    if (Math.hypot(...mix(B.a(y0), B.b(y0).map((v) => -v), 0.5)) < 0.05) continue;
    const gap = B.id === 'south' && y0 < 6;
    const cuts = [0, ...(L ? B.cuts(y0, B.a(y0), B.b(y0)).filter((u) => u > 0.01 && u < 0.99) : []), 1];
    if (L > 1)
      for (const [m, n] of gap ? [[0, cuts[3]], [cuts[4], 1]] : [[0, 1]])
        quad4(out, 'concrete', at(y0, m, y0), at(y0, n, y0), at(y0 + RISE * 0.45, n, y0), at(y0 + RISE * 0.45, m, y0), C.tread);
    for (let k = 0; k + 1 < cuts.length; k++) {
      if (gap && L && k === 3) continue; // the deck in the middle of the southern end
      if (L < 2) {
        const c = B.id === 'south' && L && i >= 6 && i < 24 ? null : seat(k);
        if (c) quad4(out, 'paint', at(y0, cuts[k], y0 + 0.3), at(y0, cuts[k + 1], y0 + 0.3), at(y1, cuts[k + 1], y1 + 0.3), at(y1, cuts[k], y1 + 0.3), c);
        else {
          const [a, b] = [B.a(y0), B.b(y0)];
          const x = (u) => a[0] + (b[0] - a[0]) * u;
          for (const [m, n, tone] of seatRuns(i === 6 ? 13 : i === 12 ? 16 : 20, x(cuts[k]), x(cuts[k + 1]), seat(k))) {
            const put = (v, y) => [v, y + 0.3, south(y)];
            quad4(out, 'paint', put(m, y0), put(n, y0), put(n, y1), put(m, y1), tone);
          }
        }
        continue;
      }
      const mid = y0 + RISE * 0.45;
      const rows = [[mid, y0], [mid, y0 + 0.4], [y1, y1]];
      const put = (u0, u1, tone) => {
        for (let r = 0; r < 2; r++)
          quad4(out, 'paint', at(rows[r][0], u0, rows[r][1]), at(rows[r][0], u1, rows[r][1]), at(rows[r + 1][0], u1, rows[r + 1][1]), at(rows[r + 1][0], u0, rows[r + 1][1]), tone);
      };
      if (B.id === 'south') {
        const [a, b] = [B.a(y0)[0], B.b(y0)[0]];
        const x = (u) => a + (b - a) * u;
        for (const [m, n, tone] of seatRuns(i, x(cuts[k]), x(cuts[k + 1]), seat(k))) put((m - a) / (b - a), (n - a) / (b - a), tone);
      } else put(cuts[k], cuts[k + 1], seat(k));
    }
  }
  if (L > 1) {
    // aisles as pale flights on the bank, along the seams and between the sections
    const flight = (u, side, from = level(B.i0)) => {
      const w = 0.62;
      const wide = (l) => Math.hypot(B.b(l)[0] - B.a(l)[0], B.b(l)[1] - B.a(l)[1]);
      const p = (l, k) => {
        const s = (k * w) / wide(l);
        const v = typeof u === 'function' ? u(l) : u;
        return at(l, v + s, l + 0.5);
      };
      const [m, n] = side < 0 ? [-1, 0] : side > 0 ? [0, 1] : [-1, 1];
      quad4(out, 'concrete', p(from, m), p(from, n), p(top, n), p(top, m), C.aisle);
      quad4(out, 'concrete', up(p(from, m).filter((_, i) => i !== 1), from), up(p(from, n).filter((_, i) => i !== 1), from), p(from, n), p(from, m), C.aisle);
    };
    const n = B.cuts(BASE, B.a(BASE), B.b(BASE)).length;
    for (let k = 0; k < n; k++) {
      const middle = B.id === 'south' && (k === 2 || k === 3);
      const u = (l) => B.cuts(l, B.a(l), B.b(l))[k];
      if (u(level(B.i0)) > 0.01 && u(level(B.i0)) < 0.99) flight(u, 0, middle ? level(5) : level(B.i0));
    }
    if (['southeast', 'southwest', 'northwest'].includes(B.id) && B.a !== S4 && B.a !== N1 && Math.hypot(B.a(BASE)[0] - B.b(BASE)[0], B.a(BASE)[1] - B.b(BASE)[1]) > 1.4) flight(0, 1);
  }
}

/** Pale concrete underside with its steps, front wall, rim and guard rail. */
function shell(out, L, B) {
  const [l0, l1] = [level(B.i0), level(B.i1)];
  const P = (seam, l, y) => up(seam(l), y);
  const step = [B.i1 - B.i0, 8, 2][L];
  const DEEP = 0.75;
  const first = B.id === 'south' && L ? 5 : B.i0;
  if (first > B.i0) {
    const [m, n] = [level(0), level(5)];
    for (const [a, b] of [[S1, () => [-15, 0]], [() => [-34.2, 0], S5]])
      quad4(out, 'concrete', ...[[b(m)[0], m], [a(m)[0], m], [a(n)[0], n], [b(n)[0], n]].map(([x, l]) => [x, l - DEEP, south(l)]), C.concrete);
  }
  for (let i = first; i < B.i1; i += step) {
    const [m, n] = [level(i), level(Math.min(B.i1, i + step))];
    quad4(out, 'concrete', P(B.b, m, m - DEEP), P(B.a, m, m - DEEP), P(B.a, n, n - DEEP), P(B.b, n, n - DEEP), L < 2 || Math.floor((i - first) / 2) % 2 ? C.concrete : C.concreteDark);
  }
  // front wall down to the pitch
  if (B.id === 'south' && L) {
    const F = (l, x) => [x, south(l)];
    face(out, 'steel', F(l0, S1(l0)[0]), F(l0, -15), -0.3, l0 + 0.55, C.banner);
    face(out, 'steel', F(l0, -34.2), F(l0, S5(l0)[0]), -0.3, l0 + 0.55, C.banner);
    const z = [south(l0), south(level(5))];
    face(out, 'paint', [-15, z[1]], [-34.2, z[1]], -0.3, level(5) + 0.4, C.black);
    face(out, 'concrete', [-15, z[0]], [-15, z[1]], -0.3, level(5), C.concrete);
    face(out, 'concrete', [-34.2, z[1]], [-34.2, z[0]], -0.3, level(5), C.concrete);
    face(out, 'concrete', [-14.96, z[1]], [-14.96, z[0]], -0.3, level(5), C.concrete);
    face(out, 'concrete', [-34.24, z[0]], [-34.24, z[1]], -0.3, level(5), C.concrete);
    if (L > 1) face(out, 'paint', [-19, z[1] - 0.05], [-30, z[1] - 0.05], 2.6, 4.7, C.redDark);
    face(out, 'steel', F(l0, -15), F(l0, S1(l0)[0]), -0.3, l0 - DEEP, C.concreteDark);
    face(out, 'steel', F(l0, S5(l0)[0]), F(l0, -34.2), -0.3, l0 - DEEP, C.concreteDark);
    face(out, 'steel', [-34.2, z[1] + 0.05], [-15, z[1] + 0.05], -0.3, level(5) - DEEP, C.concreteDark);
  } else {
    const low = B.id === 'north';
    face(out, low ? 'concrete' : 'steel', B.a(l0), B.b(l0), -0.3, l0 + (low ? 0.02 : 0.55), low ? C.concrete : C.banner);
    if (!low) face(out, 'concrete', B.b(l0), B.a(l0), -0.3, l0 - DEEP, C.concreteDark);
  }
  // rim
  const [ra, rb] = [B.a(l1), B.b(l1)];
  if (Math.hypot(ra[0] - rb[0], ra[1] - rb[1]) < 0.5) return;
  const W = line(rb, ra);
  // the outer panels meet on the mitre of neighbouring banks of the same height
  const mitre = (other) => {
    if (!other || other.i1 !== B.i1) return 0;
    const [p, q] = [other.a(l1), other.b(l1)];
    const turn = Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.atan2(ra[1] - rb[1], ra[0] - rb[0]);
    return 0.25 * Math.tan(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / 2);
  };
  const k = BANKS.indexOf(B);
  const [s0, s1] = [-mitre(BANKS[k + 1]), W.l + mitre(BANKS[k - 1])];
  pane(out, 'concrete', W, s0, s1, l1 - DEEP, l1 + 0.55, 0.25, C.concreteLight);
  quad4(out, 'concrete', W.P(0, l1 - DEEP, 0), W.P(W.l, l1 - DEEP, 0), W.P(s1, l1 - DEEP, 0.25), W.P(s0, l1 - DEEP, 0.25), C.concrete);
  quad4(out, 'concrete', W.P(s0, l1 + 0.55, 0.25), W.P(s1, l1 + 0.55, 0.25), W.P(W.l, l1 + 0.55, 0), W.P(0, l1 + 0.55, 0), C.concrete);
  face(out, 'concrete', ra, rb, l1, l1 + 0.55, C.concrete);
  if (L > 1) {
    const n = Math.max(1, Math.round(W.l / 3.4));
    const both = (s0, s1, y0, y1) => {
      pane(out, 'steel', W, s0, s1, y0, y1, 0.14, C.steel);
      quad4(out, 'steel', W.P(s1, y0, 0.1), W.P(s0, y0, 0.1), W.P(s0, y1, 0.1), W.P(s1, y1, 0.1), C.steel);
    };
    for (let i = 0; i <= n; i++) both((W.l * i) / n - 0.05, (W.l * i) / n + 0.05, l1 + 0.55, l1 + 1.7);
    for (const y of [1.15, 1.7]) both(0, W.l, l1 + y, l1 + y + 0.08);
  }
}

/** Raking end wall of a bank. */
function cheek(out, seam, l0, l1, flip, color = C.concreteLight) {
  const q = [up(seam(l0), l0 - 0.75), up(seam(l1), l1 - 0.75), up(seam(l1), l1 + 0.55), up(seam(l0), l0 + 0.55)];
  if (flip) q.reverse();
  quad4(out, 'concrete', ...q, color);
  quad4(out, 'concrete', ...q.reverse(), color);
}

function bowl(out, L) {
  for (const B of BANKS) {
    bank(out, L, B);
    shell(out, L, B);
  }
  cheek(out, N5, level(-4), level(21), false);
  cheek(out, S4, level(0), level(36), true);
  // ends of the outer corner and of the high bank in the south-west
  cheek(out, S6, level(26), level(34), false);
  const [m, n] = [14.1, level(26)];
  const [a, b] = [S7top(m), S7top(n)];
  quad4(out, 'concrete', up(b, n - 0.75), up(b, n + 0.55), up(a, m + 0.55), up(a, m - 0.75), C.concreteLight);
  quad4(out, 'concrete', up(a, m), up(a, m + 0.55), up(b, n + 0.55), up(b, n), C.concreteLight);
  if (L > 1) {
    const deck = [[-15, south(BASE)], [-34.2, south(BASE)]];
    box(out, 'concrete', -34.2, -15, -0.3, 0.7, deck[0][1] - 1.6, south(level(5)), C.concrete);
  }
  supports(out, L);
}

/** Raking beams, columns and braces below the banks. */
function supports(out, L) {
  if (!L) return;
  const bents = [
    [(l) => [-22.5, north(l)], 21], [(l) => [-32.5, north(l)], 21], [(l) => [-46, north(l)], 21], [N4, 21], [N3, 21], [N2, 18],
    [S2, 34], [S3, 36], [S4, 36], [S7, 18], [S6, 30],
  ];
  for (const x of L > 1 ? [7.6, -3.8, -15, -24.6, -34.2, -45.6, -57.9] : []) {
    const [a, b] = [9.4, level(34)];
    rod(out, 'steel', [x, a - 1.2, south(a)], [x, b - 1.25, south(b) + 0.2], [0.45, 0.9], C.steel);
    rod(out, 'steel', [x, b - 1.8, south(b) + 0.35], [x, b + 0.4, south(b) + 0.35], 0.35, C.steel);
  }
  const foot = [];
  bents.forEach(([s, n], k) => {
    const top = level(n) - 0.8;
    const low = 4.6;
    const pull = ([x, z], c, t) => [x + (c[0] - x) * t, z + (c[1] - z) * t];
    const c = [-25, -12];
    const [a, b] = [s(low), pull(s(level(n)), c, 0.012)];
    foot.push([b, top]);
    rod(out, 'steel', up(a, low - 1.35), up(b, top - 0.5), [0.45, 0.9], C.steel);
    rod(out, 'steel', up(b, -2.2), up(b, top + 0.3), 0.55, C.steel);
    if (L < 2) return;
    const m = s(level(Math.round(n * 0.45)));
    rod(out, 'steel', up(m, -0.5), up(m, level(Math.round(n * 0.45)) - 1.4), 0.45, C.steel);
    rod(out, 'steel', up(m, 6), up(b, 6), 0.35, C.steel);
    rod(out, 'steel', up(b, 6.2), up(mix(m, b, 0.25), level(Math.round(n * 0.58)) - 1.6), 0.3, C.steel);
    if (k && k !== 6 && k !== 9 && k !== 10) {
      const [p, q] = [foot[k - 1], foot[k]];
      rod(out, 'steel', up(p[0], 6), up(q[0], 6), 0.4, C.steel);
      rod(out, 'steel', up(mix(p[0], q[0], 0.5), Math.min(p[1], q[1]) - 0.2), up(p[0], 6.2), 0.3, C.steel);
      rod(out, 'steel', up(mix(p[0], q[0], 0.5), Math.min(p[1], q[1]) - 0.2), up(q[0], 6.2), 0.3, C.steel);
    }
  });
}

// ---- pitch --------------------------------------------------------------------------------------
const PITCH = [-58.7, 9.7, -64.1, 41.2];
function pitch(out, L) {
  const [x0, x1, z0, z1] = [-62.6, 13.6, -72, 49.2];
  const floor = [
    [-81.6, 99], [21.5, 99], [21.5, 80.2], [27, 78.2], [36.2, 71.8], [43, 61], [53.7, 64.2], [54, 50], [65, 19.4], [68.8, 9.6], [75.5, 9.6],
    [75.6, -5], [80.9, -29], [82.1, -43], [81.8, -57], [79.8, -69], [79.9, -77], [71.6, -94.8], [26.2, -71.4], [26.2, -95.2], [-20, -95.2],
    [-21.4, -97.9], [-61, -97.9], [-70.5, -94], [-78, -88], [-82.3, -79.5],
  ];
  mass(out, 'concrete', floor, -2.6, -0.06, C.concrete, { topColor: C.concreteLight });
  if (L < 2) {
    cap(out, 'paint', rect(x0, x1, z0, z1), 0.02, C.turf);
    return;
  }
  const n = 14;
  for (let i = 0; i < n; i++) cap(out, 'paint', rect(x0, x1, z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n), 0.02, i % 2 ? C.turf : C.turf2);
  const y = 0.055;
  const [a, b, c, d] = PITCH;
  const w = 0.14;
  const mark = (p, q, r, s) => cap(out, 'paint', rect(p, q, r, s), y, C.line);
  const mx = (a + b) / 2;
  const mz = (c + d) / 2;
  mark(a, a + w, c, d);
  mark(b - w, b, c, d);
  mark(a + w, b - w, c, c + w);
  mark(a + w, b - w, d - w, d);
  mark(a + w, b - w, mz - w / 2, mz + w / 2);
  const arc = (cx, cz, r, t0, t1, k) => {
    const p = (i, q) => [cx + Math.cos(t0 + ((t1 - t0) * i) / k) * q, y + 0.004, cz - Math.sin(t0 + ((t1 - t0) * i) / k) * q];
    for (let i = 0; i < k; i++) quad4(out, 'paint', p(i, r - w), p(i, r), p(i + 1, r), p(i + 1, r - w), C.line);
  };
  arc(mx, mz, 9.15, 0, Math.PI * 2, 32);
  for (const [z, s] of [[c, 1], [d, -1]]) {
    for (const [half, deep] of [[20.16, 16.5], [9.16, 5.5]]) {
      const [u, v] = [z + s * w, z + s * deep];
      mark(mx - half, mx - half + w, Math.min(u, v), Math.max(u, v));
      mark(mx + half - w, mx + half, Math.min(u, v), Math.max(u, v));
      mark(mx - half + w, mx + half - w, Math.min(v - s * w, v), Math.max(v - s * w, v));
    }
    const t = Math.acos(5.5 / 9.15);
    arc(mx, z + s * 11, 9.15, (s > 0 ? -Math.PI / 2 : Math.PI / 2) - t, (s > 0 ? -Math.PI / 2 : Math.PI / 2) + t, 12);
    // goals
    for (const x of [mx - 3.72, mx + 3.72]) {
      rod(out, 'paint', [x, 0, z], [x, 2.5, z], 0.12, C.white);
      rod(out, 'paint', [x, 2.5, z], [x, 0, z - s * 2], 0.05, C.white);
    }
    rod(out, 'paint', [mx - 3.78, 2.5, z], [mx + 3.78, 2.5, z], 0.12, C.white, true);
    rod(out, 'paint', [mx - 3.72, 0.06, z - s * 2], [mx + 3.72, 0.06, z - s * 2], 0.05, C.white);
  }
  // boards around the pitch
  const board = (p, q, k = 1) => {
    const W = line(p, q);
    rib(out, 'paint', W, 0, W.l, 0, 1, -0.18, 0, k ? C.banner : C.redDark);
    quad4(out, 'paint', W.P(W.l, 0, -0.18), W.P(0, 0, -0.18), W.P(0, 1, -0.18), W.P(W.l, 1, -0.18), C.banner);
  };
  board([-61.6, 44], [-61.6, -5.2]);
  board([-61.6, -17.8], [-61.6, -66.5]);
  board([-60, -67.6], [-37, -67.6], 0);
  board([-12, -67.6], [11, -67.6], 0);
  board([12.8, -66.5], [12.8, 44]);
  board([11, 45.4], [-9, 45.4], 0);
  board([-40, 45.4], [-60, 45.4], 0);
}

// ---- west side ----------------------------------------------------------------------------------
const WEST_BENTS = [-79, -69, -56, -43, -30, -17, -4, 9, 22, 35, 48, 55.4];
const westRoof = (x) => 36.31 + 0.1748 * x;
const westNorth = (x) => -79.3 + (x + 82) * 0.4;
const westSouth = (x) => 56 - (x + 82) * 0.28;

/** Folded metal roof with seams, pale above and dark below. */
function canopy(out, L, x0, x1, y, zn, zs) {
  const t = 0.35;
  const p = (x, z, d = 0) => [x, y(x) + d, z];
  const [a, b, c, d] = [[x0, zs(x0)], [x1, zs(x1)], [x1, zn(x1)], [x0, zn(x0)]];
  const q = [a, b, c, d];
  quad4(out, 'roof', ...q.map(([x, z]) => p(x, z)), C.roof);
  quad4(out, 'roof', ...q.map(([x, z]) => p(x, z, -t)).reverse(), C.soffit);
  q.forEach((v, i) => {
    const w = q[(i + 1) % 4];
    quad4(out, 'steel', p(...v, -t), p(...w, -t), p(...w), p(...v), C.steel);
  });
}
/** Solar array lying on a canopy, split into tables. */
function array(out, L, x0, x1, z0, z1, y) {
  const e = 0.14;
  const p = (x, z) => [x, y(x) + e, z];
  if (L < 2) {
    quad4(out, 'glass', p(x0, z1), p(x1, z1), p(x1, z0), p(x0, z0), C.solar);
    return;
  }
  const n = Math.max(1, Math.round((z1 - z0) / 2.1));
  for (let i = 0; i < n; i++) {
    const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n - 0.12];
    quad4(out, 'glass', p(x0, b), p(x1, b), p(x1, a), p(x0, a), C.solar);
  }
}

function westSide(out, L) {
  canopy(out, L, -82.1, -64, westRoof, westNorth, westSouth);
  if (L)
    for (const [a, b] of [[-68.5, -59.7], [-59, -48.8], [-48.1, -38], [15, 25.8], [26.6, 36.6], [37.6, 45.5]]) array(out, L, -79.4, -71.6, a, b, westRoof);
  if (L > 1) {
    const size = 3.4;
    const P = (u, v) => [-77.9 + v, westRoof(-77.9 + v) + 0.06, -13 + u];
    const first = measure('AUDI', size);
    letters(out, 'paint', 'AUDI', 0, size, P, C.red, 0.15);
    letters(out, 'paint', 'FIELD', first + 0.5 * size, size, P, C.zinc, 0.15);
  }
  const outline = L > 1
    ? [[-83.2, -2.4], [-82.45, -2.4], [-82.2, 13], [-81.7, 18.6], [-80.3, 20.2], [-64.3, 24.25], [-64.3, 24.6], [-82, 21.55], [-83.6, 21.3]]
    : [[-83.2, -2.4], [-82.4, -2.4], [-82.2, 18.8], [-64.3, 24.25], [-64.3, 24.6], [-83.5, 21.3]];
  WEST_BENTS.forEach((z, i) => {
    if (!L) return i % 4 === 0 || i === 11 ? box(out, 'steel', -83.4, -82.4, -2.4, 21.4, z - 0.4, z + 0.4, C.steel, { top: null }) : 0;
    plate(out, outline, i === 0 ? (x) => westNorth(x) + 0.3 : i === 11 ? (x) => westSouth(x) - 0.3 : z, 0.45, C.steel);
    if (L < 2) return 0;
    if (i % 2) for (const s of [-0.42, 0.42]) rod(out, 'steel', [-82.75, -2.4, z + s], [-82.75, 20.6, z + s], [0.9, 0.12], C.steelLight);
    return 0;
  });
  // printed screens between the columns
  for (let i = 0; i < WEST_BENTS.length - 1; i++) {
    const [a, b] = [WEST_BENTS[i] + 0.6, WEST_BENTS[i + 1] - 0.6];
    if (b - a < 6 || !L) continue;
    face(out, 'steel', [-82.5, a], [-82.5, b], 16.1, 20.2, C.banner);
    face(out, 'steel', [-82.38, b], [-82.38, a], 16.1, 20.2, C.banner);
    if (L < 2) continue;
    for (const y of [11.7, 6]) rod(out, 'steel', [-82.7, y, WEST_BENTS[i]], [-82.7, y, WEST_BENTS[i + 1]], 0.3, C.steel);
    rod(out, 'steel', [-81.2, 19.6, a - 0.4], [-76, 21.6, (a + b) / 2], 0.22, C.steel);
    rod(out, 'steel', [-81.2, 19.6, b + 0.4], [-76, 21.6, (a + b) / 2], 0.22, C.steel);
    // flood lights below the canopy
    if (i > 0 && i < 10) for (const x of [-70.4, -69.3]) box(out, 'paint', x, x + 0.5, westRoof(x) - 1.25, westRoof(x) - 0.75, a + 1.2, b - 1.2, C.lamp, { bottom: true });
  }
  if (L > 1) {
    const size = 2;
    const w = measure('AUDI FIELD', size);
    letters(out, 'paint', 'AUDI FIELD', 0, size, (u, v) => [-82.33, 17.1 + v, -10.5 + w / 2 - u], C.letter, 0.14);
  }
  for (const x of L > 1 ? [-79, -74, -69.5, -65.4] : []) rod(out, 'steel', [x, westRoof(x) - 0.55, westSouth(x) - 0.4], [x, westRoof(x) - 0.55, westNorth(x) + 0.4], 0.3, C.steel);
  // raking beams of the stand, concession row and the wall along Second Street
  if (L > 1)
    for (const z of WEST_BENTS.slice(1, 11)) {
      rod(out, 'steel', [west(3.8), 2.1, z], [-81.6, 11.6, z], [0.45, 0.9], C.steel);
      rod(out, 'steel', [-74.5, -0.4, z], [-74.5, 7, z], 0.45, C.steel);
      rod(out, 'steel', [-82.5, 6, z], [-74.5, 6, z], 0.35, C.steel);
    }
  if (L) {
    face(out, 'steel', [-81.7, -79], [-81.7, 77.6], -0.3, 2.3, C.fence);
    face(out, 'steel', [-81.66, 77.6], [-81.66, -79], -0.3, 2.3, C.fence);
  }
  if (L) box(out, 'paint', -76.5, -70.5, -0.4, 3.1, -68, 47, C.white, { top: 'membrane', topColor: C.membrane });
  if (L > 1) {
    const W = line([-76.5, -68], [-76.5, 47]);
    for (let i = 0; i < 8; i++) pane(out, 'steel', W, 4 + i * 14, 12 + i * 14, 0.6, 2.7, 0.05, i % 2 ? C.redDark : C.banner);
  }
  // clubs at pitch level under the first row
  if (L > 1) {
    const F = line([west(BASE) + 0.04, 44], [west(BASE) + 0.04, -64]);
    for (let i = 0; i < 8; i++) {
      const s = 5 + i * 13;
      pane(out, 'glass', F, s, s + 6, 0.2, 2.5, 0.03, C.glass2);
      for (let k = 0; k <= 4; k++) pane(out, 'paint', F, s + k * 1.5 - 0.06, s + k * 1.5 + 0.06, 0.2, 2.5, 0.065, C.white);
    }
  }
}

// ---- east side ----------------------------------------------------------------------------------
const EAST_BENTS = [-83.6, -69, -56, -43, -30, -17, -4, 9, 22, 35, 48.6, 61.8];
const eastRoof = (x) => 31.02 - 0.0476 * x;
const eastNorth = (x) => -67.6 - (x - 18) * 0.505;
const eastSouth = (x) => 51.8 + (x - 18) * 0.375;
const endLine = (x) => -56.6 - 0.55 * x; // the cut that closes the northern ends of the eastern tiers

/** A straight tier facing the pitch, rows from x0 upward and backward. */
function tier(out, L, { x0, y0, run, rise, rows, zn, zs, cuts, tones, deep = 0.7 }) {
  const n = L > 1 ? rows : 1;
  const k = rows / n;
  for (let i = 0; i < n; i++) {
    const [xa, ya, xb, yb] = [x0 + i * k * run, y0 + i * k * rise, x0 + (i + 1) * k * run, y0 + (i + 1) * k * rise];
    const xm = xa + run * 0.45;
    const p = (x, y, z) => [x, y, z];
    if (L > 1) quad4(out, 'concrete', p(xa, ya, zn(xa)), p(xa, ya, zs(xa)), p(xm, ya, zs(xm)), p(xm, ya, zn(xm)), C.tread);
    const q = [zn(xa), ...(L && tones.length > 1 ? cuts : []), zs(xa)];
    for (let j = 0; j + 1 < q.length; j++) {
      const tone = tones[j % tones.length];
      const end = (x, s, f) => (j === f ? s(x) : q[j + (f ? 1 : 0)]);
      const zl = (x) => end(x, zn, 0);
      const zr = (x) => (j === q.length - 2 ? zs(x) : q[j + 1]);
      if (L > 1) {
        quad4(out, 'paint', p(xm, ya, zl(xm)), p(xm, ya, zr(xm)), p(xm, ya + 0.4, zr(xm)), p(xm, ya + 0.4, zl(xm)), tone);
        quad4(out, 'paint', p(xm, ya + 0.4, zl(xm)), p(xm, ya + 0.4, zr(xm)), p(xb, yb, zr(xb)), p(xb, yb, zl(xb)), tone);
      } else quad4(out, 'paint', p(xa, ya + 0.25, zl(xa)), p(xa, ya + 0.25, zr(xa)), p(xb, yb + 0.25, zr(xb)), p(xb, yb + 0.25, zl(xb)), tone);
    }
  }
  const [xe, ye] = [x0 + rows * run, y0 + rows * rise];
  if (L > 1)
    for (const z of cuts) quad4(out, 'concrete', [x0, y0 + 0.5, z - 0.62], [x0, y0 + 0.5, z + 0.62], [xe, ye + 0.5, z + 0.62], [xe, ye + 0.5, z - 0.62], C.aisle);
  if (!L) return;
  quad4(out, 'concrete', [x0, y0 - deep, zs(x0)], [x0, y0 - deep, zn(x0)], [xe, ye - deep, zn(xe)], [xe, ye - deep, zs(xe)], C.concreteDark);
  if (L > 1) face(out, 'concrete', [xe, zs(xe)], [xe, zn(xe)], ye - deep, ye, C.concreteDark);
  for (const [z, flip] of [[zn, 0], [zs, 1]]) {
    const c = [[x0, y0 - deep, z(x0)], [x0, y0 + 0.5, z(x0)], [xe, ye + 0.5, z(xe)], [xe, ye - deep, z(xe)]];
    quad4(out, 'concrete', ...(flip ? c.reverse() : c), C.concreteLight);
    if (L > 1) quad4(out, 'concrete', ...c.reverse(), C.concreteLight);
  }
}

function eastSide(out, L) {
  canopy(out, L, 18, 49, eastRoof, eastNorth, eastSouth);
  if (L) {
    const tables = L > 1
      ? [[27.8, 37.4, -65, -43.2], [38, 47.1, -69.5, -43.2], [27.8, 32.3, -42.4, -26], [42.5, 47.1, -42.4, -26], [27.8, 32.3, -25, -10.2], [42.5, 47.1, -25, -10.2],
        [27.8, 32.3, -8.2, 8.7], [42.5, 47.1, -8.2, 8.7], [27.8, 32.3, 10.8, 23], [42.5, 47.1, 10.8, 23], [27.8, 37.4, 23.8, 46.5], [38, 47.1, 23.8, 53]]
      : [[27.8, 47.1, -67, -43.2], [27.8, 32.3, -42.4, 23], [42.5, 47.1, -42.4, 23], [27.8, 47.1, 23.8, 50]];
    for (const [a, b, c, d] of tables) array(out, L, a, b, c, d, eastRoof);
  }
  if (L > 1) {
    const size = 4.4;
    const w = measure('AUDI', size);
    const P = (u, v) => [40.2 - v, eastRoof(40.2 - v) + 0.06, -4.6 - u];
    letters(out, 'paint', 'AUDI', 0, size, P, C.red, 0.15);
    letters(out, 'paint', 'FIELD', w + 0.5 * size, size, P, C.zinc, 0.15);
  }
  // open bracing behind the roof
  const back = 53.7;
  if (L) {
    const zAt = (z, x) => Math.max(eastNorth(x) + 0.2, Math.min(eastSouth(x) - 0.2, z));
    rod(out, 'steel', [back, 28.2, eastNorth(back)], [back, 28.2, eastSouth(back)], 0.45, C.steel);
    for (const z of EAST_BENTS) {
      const [a, b] = [zAt(z, 49), z < -80 ? eastNorth(back) : z > 60 ? eastSouth(back) : z];
      if (L > 1) rod(out, 'steel', [49, 28.3, a], [back, 28.2, b], 0.35, C.steel);
      const y0 = z < -80 || z > 52 ? 22 : 21.5;
      const skew = z < -80 ? (x) => eastNorth(x) + 0.3 : z > 60 ? (x) => eastSouth(x) - 0.3 : z;
      const tip = z === -69 ? 21.4 : 18.4;
      plate(out, [[48.6, y0], [50, y0], [50.4, 26], [49.6, 28.15], [tip, 29.55], [tip, 29.2], [46.6, 26.2], [48.2, 25]], skew, 0.45, C.steel);
      if (L > 1) rod(out, 'steel', [back, y0, b], [back, 28.1, b], 0.4, C.steel);
      if (L > 1) rod(out, 'steel', [50, 23, a], [back, 28, b], 0.28, C.steel);
    }
    if (L > 1)
      for (let i = 0; i + 1 < EAST_BENTS.length; i++) {
        const [a, b] = [EAST_BENTS[i], EAST_BENTS[i + 1]];
        const m = (a + b) / 2;
        rod(out, 'steel', [49.1, 28.35, zAt(a, 49)], [back, 28.2, m], 0.22, C.steel);
        rod(out, 'steel', [back, 28.2, m], [49.1, 28.35, zAt(b, 49)], 0.22, C.steel);
        rod(out, 'steel', [49.3, 23, zAt(a, 49)], [49.3, 28, m], 0.22, C.steel);
        rod(out, 'steel', [49.3, 28, m], [49.3, 23, zAt(b, 49)], 0.22, C.steel);
        if (i > 0 && i < 10) for (const x of [30.6, 31.7]) box(out, 'paint', x, x + 0.5, eastRoof(x) - 1.7, eastRoof(x) - 1.2, a + 2, b - 2, C.lamp, { bottom: true });
      }
    if (L > 1) for (const x of [20, 25, 36, 42]) rod(out, 'steel', [x, eastRoof(x) - 0.55, eastSouth(x) - 0.4], [x, eastRoof(x) - 0.55, eastNorth(x) + 0.4], 0.3, C.steel);
  }

  // rows on the pitch, lower tier, suites and upper tier
  const cuts = [-56, -43, -30, -17, -4, 9, 22, 35];
  const redTones = [C.seatRed];
  const greyTones = [C.seatDark, C.seatGrey];
  const lowNorth = (x) => endLine(x) + (x - 19.3) * 0.1;
  const flush = (z) => () => z;
  if (L > 1) {
    tier(out, L, { x0: 14.6, y0: 0.55, run: 0.9, rise: 0.22, rows: 4, zn: flush(-62), zs: flush(42), cuts: cuts.map((z) => z + 3), tones: redTones, deep: 0.6 });
    face(out, 'concrete', [14.6, -62], [14.6, 42], -0.1, 0.6, C.concrete);
    face(out, 'paint', [19.2, -66], [19.2, 46], -0.1, 3.4, C.black);
    face(out, 'paint', [19.24, 46], [19.24, -66], -0.1, 3.1, C.concreteDark);
  }
  tier(out, L, { x0: 19.3, y0: 3.7, run: 0.85, rise: 0.425, rows: 13, zn: lowNorth, zs: flush(46), cuts, tones: redTones });
  face(out, 'concrete', [19.3, lowNorth(19.3)], [19.3, 46], L ? 2.9 : -0.1, 4.3, C.concreteLight);
  if (L > 1) face(out, 'concrete', [19.3, 46], [19.3, lowNorth(19.3)], 3.7, 4.3, C.concreteLight);
  if (!L) face(out, 'concrete', [19.35, 46], [19.35, lowNorth(19.3)], -0.1, 3.7, C.concreteDark);
  if (L) {
    // suite level: a slab with two rows, glazed fronts between white piers
    const [n, s] = [-72.6, 40];
    const y = 9.4;
    box(out, 'concrete', 26, 26.12, y, y + 1.35, n, s, C.concreteLight);
    quad4(out, 'concrete', [26, y, s], [26, y, n], [31, y, n], [31, y, s], C.concreteDark);
    face(out, 'concrete', [31, n], [26, n], y, y + 1.35, C.concreteLight);
    face(out, 'concrete', [26, s], [31, s], y, y + 1.35, C.concreteLight);
    face(out, 'steel', [30.4, lowNorth(30.4)], [30.4, 46], 7.5, y, C.black);
    face(out, 'steel', [30.4, 46], [30.4, lowNorth(30.4)], 7.5, y, C.concreteDark);
    box(out, 'paint', 30, 31, y, 13.4, n + 0.05, s - 0.05, C.hall, { skip: [3] });
    face(out, 'glass', [30, n], [30, s], y + 0.4, 13.4, C.glassDark);
    quad4(out, 'concrete', [26, y + 0.4, n], [26, y + 0.4, s], [30, y + 0.4, s], [30, y + 0.4, n], C.tread);
    if (L > 1) {
      tier(out, L, { x0: 26.6, y0: y + 0.45, run: 0.85, rise: 0.35, rows: 2, zn: flush(-70), zs: flush(38), cuts: [], tones: redTones, deep: 0.05 });
      const F = line([30, n], [30, s]);
      for (let i = 0; i <= 26; i++) pane(out, 'paint', F, (F.l * i) / 26 - (i === 26 ? 0.9 : i ? 0.45 : 0), (F.l * i) / 26 + (i === 26 ? 0 : i ? 0.45 : 0.9), y + 0.4, 13.4, 0.06, C.white);
      // dark bridge with the control room above the halfway line
      const G = line([28.6, -9], [28.6, 21]);
      rib(out, 'steel', G, 0, 30, 10.9, 14.6, -1.2, 0, C.banner);
      pane(out, 'glass', G, 6, 12, 11.6, 13.6, 0.04, C.glass2);
      box(out, 'steel', 23.6, 28.6, 12.6, 13, 24, 40, C.banner, { bottom: true });
      mass(out, 'steel', [[25.4, -72.4], [30, -72.4], [30, -75.6], [25.4, -73.3]], y, 14, C.zinc, { bottom: true });
    }
  }
  const high = (x) => endLine(x);
  tier(out, L, { x0: 31, y0: 14, run: 0.82, rise: 0.56, rows: 7, zn: high, zs: flush(53), cuts, tones: greyTones });
  face(out, 'concrete', [31, high(31)], [31, 53], 13.3, 14.6, C.concreteLight);
  if (L > 1) face(out, 'concrete', [31, 53], [31, high(31)], 14, 14.6, C.concreteLight);
  const x2 = 31 + 7 * 0.82;
  const y2 = 14 + 7 * 0.56;
  quad4(out, 'concrete', [x2, y2, high(x2)], [x2, y2, 54], [x2 + 1.2, y2, 54], [x2 + 1.2, y2, high(x2 + 1.2)], C.concrete);
  face(out, 'paint', [x2 + 1.2, high(x2 + 1.2)], [x2 + 1.2, 54], y2 - 0.6, y2 + 1.3, L > 1 ? C.seatDark : C.white);
  if (L > 1) face(out, 'paint', [x2 + 1.2, 54], [x2 + 1.2, 56], y2 + 0.5, y2 + 1.3, C.seatDark);
  if (L) {
    face(out, 'paint', [x2 + 1.25, 54], [x2 + 1.25, high(x2 + 1.2)], y2 - 0.6, y2 + 1.3, C.concreteDark);
    quad4(out, 'concrete', [x2 - 0.4, y2 - 0.6, 54], [x2 - 0.4, y2 - 0.6, high(x2)], [x2 + 1.2, y2 - 0.6, high(x2 + 1.2)], [x2 + 1.2, y2 - 0.6, 54], C.concreteDark);
  }
  tier(out, L, { x0: x2 + 1.2, y0: y2 + 1.2, run: 0.8, rise: 0.52, rows: 10, zn: high, zs: flush(56), cuts, tones: greyTones });
  if (L > 1)
    for (const z of [-66, ...cuts]) {
      // entrances to the upper tier with their pale aprons
      box(out, 'paint', x2 - 0.2, x2 + 1.2, y2 + 0.1, y2 + 1, z + 2, z + 6, C.white);
      const q = x2 + 1.2;
      box(out, 'paint', q - 0.05, q + 1.9, y2 + 1, y2 + 2.75, z + 2.4, z + 5.6, C.black);
    }
  const xr = x2 + 1.2 + 8;
  const yr = y2 + 1.2 + 5.2;
  // back wall and the halls behind the tier
  const open = 30.5;
  mass(out, 'paint', [[xr, open], [53.8, open], [53.8, -62.6], [48, -83], [xr, high(xr)]], -0.1, 22.1, C.hall, { top: 'membrane', topColor: C.membrane, skip: [0] });
  if (L) face(out, 'paint', [xr, open], [53.8, open], -0.1, 15, C.hall);
  mass(out, 'paint', [[xr, 56], [53.8, 63.6], [53.8, open], [xr, open]], L ? 15 : -0.1, 22.1, C.hall, { top: 'membrane', topColor: C.membrane, bottom: L > 0, skip: [2] });
  if (L) {
    face(out, 'paint', [46, 53.05], [46, open], -0.1, 15, C.zinc);
    face(out, 'paint', [46, open], [46, 53.05], -0.1, 15, C.zinc);
    box(out, 'paint', 48.5, 53.7, -0.1, 15, open, 43.6, C.concreteLight, { top: null, skip: [3] });
    for (const y of [4.6, 9.6]) box(out, 'steel', 46.1, 53.4, y - 0.9, y, 43.6, 59, C.banner, { bottom: true });
    for (const [x, z] of [[53.2, 60.6], [53.2, 51.6], [47, 55.6]]) box(out, 'steel', x - 0.35, x + 0.35, -0.4, 15, z - 0.35, z + 0.35, C.steel, { top: null });
  }
  if (L > 1) {
    for (const z of [51.6, 59.6]) rod(out, 'steel', [47, 9.6, z - 4], [53.2, 15, z], 0.45, C.steel);
    rod(out, 'steel', [53.2, 4.6, 59.6], [53.2, 9.6, 51.6], 0.35, C.steel);
    rod(out, 'steel', [53.2, 10.7, 43.6], [53.2, 10.7, 59], 0.08, C.steel);
  }
  face(out, 'concrete', [xr, high(xr)], [xr, 56], 22, yr + 1.1, C.concrete);
  face(out, 'concrete', [xr + 0.25, 56], [xr + 0.25, high(xr)], 22, yr + 1.1, C.concrete);
  quad4(out, 'concrete', [xr, yr + 1.1, high(xr)], [xr, yr + 1.1, 56], [xr + 0.25, yr + 1.1, 56], [xr + 0.25, yr + 1.1, high(xr)], C.concrete);
  if (L) {
    // pale box above the roof with its open terrace
    box(out, 'paint', 48.9, 58.6, 14, 24.4, -32.3, 10.2, C.screen, { top: 'membrane', topColor: C.membrane, skip: [1] });
    const W = line([58.6, 10.2], [58.6, -32.3]);
    wall(out, 'paint', W, 0, W.l, 14, 24.4, C.screen, [[6, 26.6, 15.4, 23.1, 3, 'glass', C.glassDark, C.hall]]);
    pane(out, 'paint', W, 27, 37.8, 15.4, 23.1, 0.04, C.hall);
    if (L > 1) pane(out, 'paint', W, 6, 17, 19.6, 23.1, -2.95, C.banner);
  }
  if (!L) {
    const [n, m] = [lowNorth(19.3), high(xr)];
    quad4(out, 'paint', [19.3, -0.1, 46.05], [xr, -0.1, 56.05], [xr, 22, 56.05], [19.3, 4, 46.05], C.zinc);
    quad4(out, 'paint', [xr, -0.1, m - 0.05], [19.3, -0.1, n - 0.05], [19.3, 4, n - 0.05], [xr, 22, m - 0.05], C.panel);
  }
  // southern end wall of the tiers beside the open corner
  if (L) quad4(out, 'paint', [19.3, -0.1, 46.05], [31, -0.1, 46.05], [31, 8.8, 46.05], [19.3, 3.2, 46.05], C.zinc);
  if (L) box(out, 'paint', 31, 46, -0.1, 14, 52.95, 53.05, C.zinc);
}

// ---- club building on the east ------------------------------------------------------------------
const TOWER = [[54, -62.8], [80.4, -77.2], [71.8, -95.4], [48.5, -83.3]];
const CURVE = [[73.4, -5], [75.6, -8], [78.9, -18], [81.3, -29.2], [82.6, -43], [82.2, -57.2], [80.6, -69], [80.4, -77.2]];

function eastBuilding(out, L) {
  const base = -2.2;
  // tower at the north-eastern corner: a pierced metal screen with a large opening, a red portal to the plaza
  cap(out, 'membrane', TOWER, 23.1, C.membrane);
  face(out, 'steel', TOWER[0], TOWER[1], 6.8, 23.1, C.zinc);
  const N = line([71.8, -95.4], [24.6, -70.9]);
  const E = line([80.4, -77.2], [71.8, -95.4]);
  if (!L) {
    pane(out, 'paint', N, 0, 26.3, 5.2, 23.1, 0, C.mesh);
    pane(out, 'paint', E, 0, E.l, base, 5.3, 0, C.white);
    pane(out, 'paint', E, 0, E.l, 5.3, 23.1, 0, C.zinc);
    pane(out, 'glass', E, 1.4, E.l - 0.2, 6.6, 21.7, 0.06, C.glassDark);
    pane(out, 'glass', N, 5.2, 25.3, 8.6, 15.6, 0.06, C.glassDark);
  } else {
    // screen: straight head to 32 m, then falling to the end of the lower tier
    const head = (s) => (s < 32 ? 23.1 : 23.1 - ((s - 32) * 8.2) / 12.3);
    const foot = (s) => (s < 47 ? 5.2 : 5.2 + (s - 47) * 0.2);
    const strip = (s0, s1, lo, hi) => {
      const f = [N.P(s0, lo(s0)), N.P(s1, lo(s1)), N.P(s1, hi(s1)), N.P(s0, hi(s0))];
      quad4(out, 'paint', ...f, C.mesh);
      const b = [N.P(s1, lo(s1), -0.3), N.P(s0, lo(s0), -0.3), N.P(s0, hi(s0), -0.3), N.P(s1, hi(s1), -0.3)];
      quad4(out, 'paint', ...b, C.screenLine);
    };
    const c = (v) => () => v;
    strip(0, 5.2, foot, head);
    strip(5.2, 25.3, foot, c(8.4));
    strip(5.2, 25.3, c(15.6), head);
    strip(25.3, 31, foot, head);
    strip(31, 32, foot, c(8.2));
    strip(31, 32, c(15.2), head);
    strip(32, 43.8, foot, c(8.2));
    strip(32, 43.8, c(15.2), head);
    strip(43.8, 53.2, foot, (s) => (s < 44 ? 15.2 : Math.max(8.2, 15.2 - (s - 43.8) * 0.75)));
    const edge = (s0, s1, y0, y1) => quad4(out, 'paint', N.P(s0, y0), N.P(s1, y1), N.P(s1, y1, -0.3), N.P(s0, y0, -0.3), C.mesh);
    edge(5.2, 25.3, 8.4, 8.4);
    edge(25.3, 5.2, 15.6, 15.6);
    quad4(out, 'paint', N.P(5.2, 8.4), N.P(5.2, 8.4, -0.3), N.P(5.2, 15.6, -0.3), N.P(5.2, 15.6), C.screen);
    quad4(out, 'paint', N.P(25.3, 8.4, -0.3), N.P(25.3, 8.4), N.P(25.3, 15.6), N.P(25.3, 15.6, -0.3), C.screen);
    quad4(out, 'paint', N.P(5.2, 5.5, -0.3), N.P(5.2, 5.5, -4.2), N.P(5.2, 16.4, -4.2), N.P(5.2, 15.6, -0.3), C.panel);
    edge(32, 44.3, 23.1, 14.9);
    // the hall seen through the opening
    pane(out, 'paint', N, 5.2, 27, 5.2, 16.5, -4.2, C.glassDark);
    quad4(out, 'paint', N.P(5.2, 16.4, -4.2), N.P(25.3, 16.4, -4.2), N.P(25.3, 15.6, -0.3), N.P(5.2, 15.6, -0.3), C.panel);
    quad4(out, 'concrete', N.P(0, 5.2, -4.2), N.P(47, 5.2, -4.2), N.P(47, 5.2, 0), N.P(0, 5.2, 0), C.concreteDark);
    quad4(out, 'concrete', N.P(0, 5.5, 0), N.P(47, 5.5, 0), N.P(47, 5.5, -4.2), N.P(0, 5.5, -4.2), C.concrete);
    // glazed room that stands out of the screen
    const R = [31, 44.6, 8.2, 15.2];
    rib(out, 'paint', N, ...R, -2, 1.6, C.zinc);
    quad4(out, 'paint', N.P(R[1], R[2], -2), N.P(R[0], R[2], -2), N.P(R[0], R[3], -2), N.P(R[1], R[3], -2), C.zinc);
    pane(out, 'glass', N, 33.6, 44, 9, 14.3, 1.65, C.glass2);
    if (L > 1) {
      pane(out, 'paint', N, 31.1, 33.2, 8.4, 15, 1.65, C.wood);
      for (let i = 0; i <= 6; i++) pane(out, 'paint', N, 33.6 + i * 1.72 - 0.05, 33.6 + i * 1.72 + 0.05, 9, 14.3, 1.7, C.white);
      // panel joints of the screen
      for (let s = 1.3; s < 43.5; s += 1.3) {
        const y1 = head(s) - 0.05;
        const parts = s > 5.2 && s < 25.3 ? [[5.2, 8.4], [15.6, y1]] : s > 31 && s < 44.6 ? [[5.2, 8.1], [15.3, y1]] : [[5.2, y1]];
        for (const [a, b] of parts) if (b - a > 0.4) pane(out, 'paint', N, s - 0.05, s + 0.05, a, b, 0.035, C.screenLine);
      }
      // red cone of the lobby, stairs and braces behind the opening
      pane(out, 'paint', N, 6, 11.5, 8.4, 14.6, -4.1, C.red);
      for (const [a, b, y0, y1] of [[13, 24, 8.6, 14.8], [13, 19, 14.8, 9.4]]) rod(out, 'paint', N.P(a, y0, -2.6), N.P(b, y1, -2.6), [0.3, 0.9], C.white);
      for (const s of [10.6, 17.8]) rod(out, 'paint', N.P(s, 5.5, -1), N.P(s, 16, -1), 0.35, C.white);
      rod(out, 'steel', N.P(17.8, 9, -1.4), N.P(25, 15.6, -1.4), 0.25, C.steelLight);
    }
    // walls and piers under the screen
    pane(out, 'paint', N, 0, 9.5, base, 5.2, 0, C.white);
    const back = 7;
    pane(out, 'paint', N, 9.5, 40, -0.2, 5.2, -back, C.black);
    quad4(out, 'paint', N.P(40, -0.2, -back - 0.05), N.P(9.5, -0.2, -back - 0.05), N.P(9.5, 5.2, -back - 0.05), N.P(40, 5.2, -back - 0.05), C.hall);
    quad4(out, 'paint', N.P(9.5, -0.2, 0), N.P(9.5, -0.2, -back), N.P(9.5, 5.2, -back), N.P(9.5, 5.2, 0), C.panel);
    if (L > 1) {
      for (const s of [23.5, 36.5]) {
        const p = N.P(s - 0.7, 0, -1);
        rod(out, 'paint', [p[0], -0.4, p[2]], [p[0], 5.2, p[2]], 1.2, C.white);
      }
    }
    // portal towards the plaza: a dark metal frame around a timber lined hall
    const w = E.l;
    wall(out, 'steel', E, 0, w, 5.3, 23.1, C.zinc, [[1.4, w - 0.2, 6.6, 21.7, 4, 'paint', C.black, C.timber, C.steelLight]]);
    quad4(out, 'paint', E.P(w - 0.25, 6.6, -4), E.P(w - 0.25, 6.6, -0.05), E.P(w - 0.25, 21.7, -0.05), E.P(w - 0.25, 21.7, -4), C.screenLine);
    pane(out, 'glass', E, 1.5, 8, 6.65, 21.65, -3.92, C.glass);
    pane(out, 'paint', E, 8, 9.2, 6.65, 21.65, -3.9, C.red);
    if (L > 1) {
      for (const s of [3.1, 4.7, 6.3]) pane(out, 'steel', E, s - 0.05, s + 0.05, 6.65, 21.65, -3.87, C.zincLine);
      for (const y of [9.2, 12.4, 16]) pane(out, 'steel', E, 1.5, 8, y - 0.05, y + 0.05, -3.85, C.zincLine);
      for (const s of [11, 17.6]) rod(out, 'steel', E.P(s, 6.6, -3), E.P(s, 21.7, -3), 0.4, C.steel);
      rod(out, 'steel', E.P(10.4, 11.5, -3.2), E.P(19.6, 11.5, -3.2), [0.9, 0.5], C.steelLight);
      rod(out, 'concrete', E.P(16.8, 6.8, -3.4), E.P(12.6, 11.4, -3.4), [0.8, 0.45], C.concrete);
      rib(out, 'steel', E, 1.4, w - 0.2, 7.6, 7.7, -0.3, -0.2, C.steelLight);
    }
    wall(out, 'paint', E, 0, w, base, 5.3, C.white, [[1.6, 3.9, -0.1, 3.6, 0.3, 'glass', C.glassDark], [5.1, 18.4, 0.5, 3.6, 0.3, 'glass', C.glassDark]]);
    if (L > 1) for (let i = 1; i < 10; i++) pane(out, 'steel', E, 5.1 + i * 1.33 - 0.05, 5.1 + i * 1.33 + 0.05, 0.5, 3.6, -0.26, C.steel);
  }

  // lower block, terrace on the curved front, southern wing
  const block = [[53.8, 9.9], [75.4, 9.9], [75.4, -5], [73, -5], [73, -73.2], [54, -62.8]];
  mass(out, 'paint', block, 6.4, 15.2, C.panel, { top: 'membrane', topColor: C.membrane, skip: [0, 1, 2, 3, 4, 5] });
  if (L) {
    // upper front: pale panels, the recessed club terrace between timber cheeks and a glazed bay beside the tower
    const T = line([73, -5], [73, -73.2]);
    wall(out, 'paint', T, 0, T.l, 6.6, 15.8, C.screen, [[25.8, 49.6, 6.9, 13.7, 2, 'glass', C.glassDark, C.timber, C.concreteLight], [50.2, 65.7, 6.9, 13.3, 0.15, 'glass', C.glass, C.zincLine]]);
    pane(out, 'paint', T, 25.8, 49.6, 9.9, 13.7, -1.95, C.hall);
    face(out, 'paint', [72.7, -73.2], [72.7, -5], 15.2, 15.8, C.panel);
    quad4(out, 'paint', [72.7, 15.8, -5], [73, 15.8, -5], [73, 15.8, -73.2], [72.7, 15.8, -73.2], C.panel);
    if (L > 1) {
      for (const y of [8.4, 10.2, 12, 13.8]) pane(out, 'paint', T, 0, 25.8, y - 0.03, y + 0.03, 0.035, C.screenLine);
      for (let s = 1; s < 10; s++) pane(out, 'steel', T, 50.2 + s * 1.55 - 0.04, 50.2 + s * 1.55 + 0.04, 6.9, 13.3, -0.11, C.zincLine);
    }
    // glazed room at the southern end above the open gate passage
    const G = line([75.4, 9.9], [75.4, -5]);
    wall(out, 'steel', G, 0, G.l, 5.4, 15.8, C.zinc, [[1.6, 14.3, 6.9, 14.2, 1.2, 'glass', C.glass, C.timber]]);
    wall(out, 'paint', G, 0, G.l, base, 5.4, C.screen, [[0.3, 13, 0, 4.6, 9, 'paint', C.black, C.panel]]);
    pane(out, 'steel', G, 13.1, 14.3, base, 4.8, 0.04, C.zinc);
    if (L > 1) {
      for (let i = 1; i < 9; i++) pane(out, 'steel', G, 1.6 + i * 1.41 - 0.04, 1.6 + i * 1.41 + 0.04, 6.9, 14.2, -1.16, C.white);
      pane(out, 'steel', G, 1.6, 14.3, 10.4, 10.5, -1.14, C.white);
    }
    face(out, 'steel', [75.4, -5], [73, -5], base, 15.8, C.zinc);
    for (const [a, b] of [[[75.1, -5], [75.1, 9.6]], [[75.1, 9.6], [53.8, 9.6]]]) face(out, 'paint', a, b, 15.2, 15.8, C.panel);
    cap(out, 'paint', [[53.8, 9.9], [75.4, 9.9], [75.4, -5], [75.1, -5], [75.1, 9.6], [53.8, 9.6]], 15.8, C.panel);
    face(out, 'steel', [66, 9.9], [75.4, 9.9], 5.4, 15.8, C.zinc);
    face(out, 'paint', [53.8, 9.9], [66, 9.9], 5.4, 15.8, C.hall);
    face(out, 'paint', [66, 9.9], [75.4, 9.9], base, 5.4, C.screen);
  } else {
    face(out, 'paint', [73, -5], [73, -73.2], 6.4, 15.2, C.screen);
    face(out, 'paint', [75.4, 9.9], [75.4, -5], base, 15.2, C.zinc);
    face(out, 'paint', [75.4, -5], [73, -5], base, 15.2, C.zinc);
    face(out, 'paint', [53.8, 9.9], [75.4, 9.9], base, 15.2, C.hall);
  }
  const terrace = [[73, -5], ...(L ? CURVE : [CURVE[0], CURVE[3], CURVE[5], CURVE[7]]), [73, -73.2]];
  cap(out, 'membrane', terrace, 6.8, C.concreteLight);
  const rim = terrace.slice(1, -1);
  for (let i = 0; i + 1 < rim.length; i++) {
    const W = line(rim[i], rim[i + 1]);
    const last = L > 0 && i === rim.length - 2;
    if (!L) {
      pane(out, 'paint', W, 0, W.l, base, 4.4, 0, C.zinc);
      pane(out, 'paint', W, 0, W.l, 4.4, 7.9, 0, C.screen);
      continue;
    }
    // pale band over a timber strip and dark walls between piers; masonry with the club entrance beside the tower
    pane(out, 'paint', W, 0, W.l, 4.5, 7.9, 0, C.screen);
    const end = last && L > 1 ? W.l - 5.9 : W.l;
    pane(out, 'paint', W, 0, end, 3.7, 4.5, 0, C.wood);
    pane(out, 'paint', W, 0, end, base, 3.7, 0, C.zincLine);
    if (L < 2) continue;
    quad4(out, 'paint', W.P(0, 7.9, 0), W.P(W.l, 7.9, 0), W.P(W.l, 7.9, -0.35), W.P(0, 7.9, -0.35), C.screen);
    quad4(out, 'paint', W.P(W.l, 6.8, -0.35), W.P(0, 6.8, -0.35), W.P(0, 7.9, -0.35), W.P(W.l, 7.9, -0.35), C.screen);
    pane(out, 'steel', W, 0.05, 0.75, base, 4.5, 0.05, C.zinc);
    if (i === 4) pane(out, 'glass', W, 3, 6, 0, 3.6, 0.04, C.glass);
    if (!last) continue;
    pane(out, 'paint', W, end, end + 1.1, base, 4.5, 0, C.wood);
    wall(out, 'paint', W, end + 1.1, W.l, base, 4.5, C.white, [[W.l - 4, W.l - 0.6, 0, 3.6, 0.25, 'glass', C.glassDark]]);
  }
  // wing roof over the drive south of the club
  const wing = [[54.2, 50.6], [65.2, 19.6], [68.9, 9.9], [53.8, 9.9]];
  mass(out, 'paint', wing, L ? 5 : base, 6.9, C.screen, { top: 'membrane', topColor: C.membrane, bottom: L > 0, skip: L ? [2] : [2, 3] });
  if (L) {
    face(out, 'steel', [54, 44.6], [65.9, 10], base, 5, C.zincLine);
    face(out, 'steel', [65.9, 10], [54, 44.6], base, 5, C.zincLine);
    for (const [x, z] of L > 1 ? [[56.4, 42.6], [60, 32.4], [63.6, 22.2], [67, 13]] : []) rod(out, 'steel', [x, -1.4, z], [x, 5, z], 0.6, C.zinc);
  }
  if (L > 1) {
    // plant and the long dark roof screen
    for (const [x, z, w, d, h] of [[58, -46, 3, 6, 1.7], [64, -55, 4, 4, 2.4], [64, -38, 3.5, 3, 2.1], [66, -20, 4, 3, 1.8], [64.5, -2, 4, 6, 2.2], [69, -31.5, 0.6, 75, 2.3]])
      box(out, 'steel', x, x + w, 15.2, 15.2 + h, z - d / 2, z + d / 2, d > 50 ? C.zinc : C.unit);
    for (let i = 0; i < 9; i++) box(out, 'steel', 75.2 + (i % 2) * 2.6, 76.6 + (i % 2) * 2.6, 6.8, 7.55, -62 + i * 4.6, -60.6 + i * 4.6, C.steel);
  }
}

// ---- north-eastern pavilion, shop and gate roofs ------------------------------------------------
function pavilion(out, L) {
  const deck = [[-11.6, -80], [11, -80], [16.6, -77], [26, -82.8], [26, -95], [-11.6, -95]];
  const base = -1.4;
  if (!L) {
    mass(out, 'paint', deck, base, 11.5, C.white, { top: 'membrane', topColor: C.membrane });
    mass(out, 'paint', rect(-9.5, 24.5, -93.4, -83), 11.5, 15.5, C.white, { top: 'membrane', topColor: C.membrane });
    return;
  }
  cap(out, 'membrane', deck, 11.4, C.concreteLight);
  // front to the plaza: pale panels with a long recessed gallery over a white ground floor
  const N = line([26, -95], [-18.7, -95]);
  wall(out, 'paint', N, 0, N.l, 5.2, 11.6, C.panel, [[7.4, 41.6, 6.4, 9.7, 2.2, 'paint', C.steelLight, C.zinc]]);
  box(out, 'paint', -18.7, -11.6, 5.2, 11.6, -95, -92.6, C.panel, { skip: [1, 2], bottom: true });
  face(out, 'paint', [-18.7, -94.35], [-11.6, -94.35], base, 5.2, C.white);
  wall(out, 'paint', line([26, -94.7], [-18.7, -94.7]), 4.6, 44.7, base, 5.2, C.white, L > 1
    ? [[5.8, 8.8, -0.2, 2.9, 0.25, 'steel', C.black], [10, 13.6, -0.2, 2.9, 0.25, 'glass', C.glassDark], [19.7, 23.5, 0.6, 2.9, 0.25, 'glass', C.glassDark], [38.6, 39.8, -0.2, 2.2, 0.2, 'steel', C.black], [41.4, 42.6, -0.2, 2.2, 0.2, 'steel', C.red]]
    : [[5.8, 13.6, -0.2, 2.9, 0.25, 'glass', C.glassDark]]);
  quad4(out, 'paint', [26, 5.2, -82.8], [21.4, 5.2, -82.8], [21.4, 5.2, -95], [26, 5.2, -95], C.zinc);
  face(out, 'paint', [21.4, -80], [21.4, -94.7], base, 5.2, C.white);
  for (const z of L > 1 ? [-83.6, -89, -94.2] : []) rod(out, 'steel', [25.6, base, z], [25.6, 5.2, z], 0.35, C.steel);
  // open stair and galleries on the side of the gate
  const E = line([26, -82.8], [26, -95]);
  wall(out, 'paint', E, 0, E.l, 5.2, 11.6, C.zinc, [[1, 8.6, 6, 10.8, 2.6, 'paint', C.black]]);
  // side to the pitch: white base, terrace of red seats, dark glazing, roof deck
  const S = [line([-11.6, -80], [11, -80]), line([11, -80], [16.6, -77]), line([16.6, -77], [26, -82.8])];
  S.forEach((W, i) => {
    const last = i === 2;
    pane(out, 'paint', W, 0, last ? W.l * 0.51 : W.l, base, 4.4, 0, C.white);
    wall(out, 'paint', W, 0, W.l, 4.4, 11.6, C.white, last ? [] : [[i ? 0.2 : 6, W.l - 0.2, 5.4, 9.4, 1.8, 'glass', C.glassDark, C.zinc]]);
    pane(out, 'steel', W, 0, W.l, 10.7, 11.65, 0.06, C.zinc);
    if (L > 1 && !last) pane(out, 'paint', W, i ? 0.4 : 6.4, W.l - 0.4, 5.45, 6.6, -0.6, C.seatRed);
  });
  if (L > 1) pane(out, 'glass', S[0], 10, 21.6, 0.1, 3, 0.05, C.glassDark);
  face(out, 'paint', [-11.6, -94.7], [-11.6, -80], base, 5.2, C.white);
  face(out, 'paint', [-11.6, -92.6], [-11.6, -80], 5.2, 11.6, C.white);
  // pavilion on the deck under a wide green-edged roof
  const roof = [[-10.4, -83.8], [2, -82.6], [14.5, -80.2], [25.2, -84.6], [25.2, -94.2], [-10.4, -94.2]];
  const room = (x0, x1) => mass(out, 'paint', rect(x0, x1, -93.2, -85), 11.4, 15, C.white, { top: null });
  room(-8.8, 0.6);
  room(9.4, 21.5);
  mass(out, 'paint', roof, 15, 15.55, C.green, { top: 'membrane', topColor: C.membrane, bottom: true });
  if (L > 1) {
    face(out, 'glass', [0.6, -88.5], [9.4, -88.5], 11.4, 15, C.glassDark);
    face(out, 'glass', [9.4, -88.6], [0.6, -88.6], 11.4, 15, C.glassDark);
    for (const [x, z] of [[-9.6, -84.4], [3, -83.4], [14.2, -81.2], [24, -85.2]]) rod(out, 'steel', [x, 11.4, z], [x, 15, z], 0.25, C.steel);
    const guard = [[-11.4, -80.2], [11, -80.2], [16.5, -77.3], [25.8, -83], [25.8, -94.8], [-11.4, -94.8]];
    guard.forEach((p, i) => {
      const q = guard[(i + 1) % guard.length];
      for (const y of [12.1, 12.7]) rod(out, 'steel', up(p, y), up(q, y), 0.06, C.steel);
      const W = line(p, q);
      for (let s = 0; s < W.l; s += 3) rod(out, 'steel', W.P(s, 11.4), W.P(s, 12.7), 0.06, C.steel);
    });
    box(out, 'steel', 18.6, 22, 15.55, 17.3, -91.4, -88.4, C.zinc);
    box(out, 'steel', 12.6, 15.8, 15.55, 17, -92, -89, C.unit);
    box(out, 'steel', -6.4, -3.4, 15.55, 16.6, -91, -88.6, C.unit);
    for (const [x, y] of [[-1.5, 22.5], [0.6, 25], [2, 22.5], [4, 21]]) rod(out, 'paint', [x, 15.5, -90], [x, y, -90], 0.12, C.white);
    // stair in front of the ground floor
    rod(out, 'steel', [-11, 5.1, -96.2], [-1.3, -0.1, -96.2], [1.5, 0.35], C.steelLight);
    rod(out, 'steel', [-11, 6.1, -96.95], [-1.3, 0.9, -96.95], 0.07, C.steel);
    box(out, 'concrete', -19, -11, 4.8, 5.2, -97, -95, C.concrete, { bottom: true });
    rod(out, 'steel', [-18.6, -1, -96.7], [-18.6, 5, -96.7], 0.3, C.steel);
  }
  lightTower(out, L, [17.4, -84.7], [9.8, -82.3], 15.5, 27.3);

  // team shop
  const shop = [[-12.4, -104.3], [26.1, -104.3], [26.1, -117.6], [0.2, -117.6]];
  mass(out, 'paint', shop, base, 5.8, C.zinc, { top: 'membrane', topColor: C.membrane });
  const F = line([26.1, -117.6], [0.2, -117.6]);
  pane(out, 'glass', F, 6.4, F.l - 0.6, 0.1, 3.9, 0.05, C.glass);
  const G = line([26.1, -104.3], [26.1, -117.6]);
  pane(out, 'glass', G, 0.6, 9, 0.1, 3.9, 0.05, C.glass);
  if (L > 1) {
    for (let i = 0; i <= 12; i++) pane(out, 'paint', F, 6.4 + i * 1.57 - 0.05, 6.5 + i * 1.57, 0.1, 3.9, 0.09, C.white);
    for (let i = 0; i <= 5; i++) pane(out, 'paint', G, 0.6 + i * 1.66 - 0.05, 0.7 + i * 1.66, 0.1, 3.9, 0.09, C.white);
    pane(out, 'paint', line([0.2, -117.6], [-12.4, -104.3]), 0, 18.3, base, 4, 0.05, C.white);
    pane(out, 'paint', line([-12.4, -104.3], [26.1, -104.3]), 0, 38.5, base, 5, 0.05, C.white);
    for (const W of [line([5.6, -107.2], [13.6, -107.2]), line([13.6, -107.2], [13.6, -115]), line([13.6, -115], [5.6, -115]), line([5.6, -115], [5.6, -107.2])]) {
      pane(out, 'paint', W, 0, W.l, 5.8, 8.1, 0, C.screenLine);
      quad4(out, 'paint', W.P(W.l, 5.8, -0.1), W.P(0, 5.8, -0.1), W.P(0, 8.1, -0.1), W.P(W.l, 8.1, -0.1), C.screenLine);
    }
    box(out, 'steel', 7.4, 11.6, 5.8, 7.2, -113, -109.4, C.unit);
  }
  mass(out, 'paint', [[20.2, -113.4], [26.5, -113.4], [26.5, -118.1], [20.2, -118.1]], base, 8.1, C.wood, { topColor: C.zinc });
  if (L > 1) {
    pane(out, 'paint', line([26.5, -118.1], [20.2, -118.1]), 2.6, 6, 3.4, 7.8, 0.05, C.black);
    pane(out, 'glass', line([26.5, -118.1], [20.2, -118.1]), 3.2, 5.2, -0.1, 2.7, 0.06, C.glass2);
  }
  // roofs over the gates
  if (L > 1) {
    const gate = (q, y) => {
      mass(out, 'roof', q, y, y + 0.22, C.roof, { bottom: true });
      const c = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];
      for (const p of q) rod(out, 'steel', up(mix(p, c, 0.12), -1.6), up(mix(p, c, 0.12), y), 0.22, C.steel);
    };
    gate([[60.2, -90.9], [66.2, -94], [57, -112.2], [51.2, -109.4]], 3.5);
    gate([[-68.6, -95], [-59.4, -104.6], [-63.8, -110], [-75.2, -100.4]], 3.5);
  }
}

/** Flood light frame between two feet. */
function lightTower(out, L, a, b, y0, y1) {
  const t = L > 1 ? 0.55 : 0.7;
  for (const p of [a, b]) rod(out, 'steel', up(p, y0), up(p, y1 - 0.4), t, C.steel);
  const W = line(a, b);
  const c = [W.P(-0.8, 0, 0.9), W.P(W.l + 0.8, 0, 0.9), W.P(W.l + 0.8, 0, -0.9), W.P(-0.8, 0, -0.9)].map((p) => [p[0], p[2]]);
  mass(out, 'steel', c, y1 - 2.1, y1 - 1.9, C.steel, { bottom: true });
  if (L < 2) {
    mass(out, 'steel', c, y1 - 1.9, y1, C.steelLight);
    return;
  }
  const m = mix(a, b, 0.5);
  for (const p of [a, b]) rod(out, 'steel', up(p, y0 + 0.4), up(m, y1 - 2.2), 0.28, C.steel);
  for (const d of [-0.9, 0.9]) rod(out, 'steel', W.P(-0.8, y1, d), W.P(W.l + 0.8, y1, d), 0.14, C.steel);
  for (const y of [y1 - 1.75, y1 - 0.85]) {
    rib(out, 'steel', W, -0.6, W.l + 0.6, y, y + 0.7, -0.35, 0.25, C.steelLight);
    for (let i = 0; i < 7; i++) {
      const s = -0.3 + ((W.l + 0.6) * (i + 0.5)) / 7;
      pane(out, 'paint', W, s - 0.36, s + 0.36, y + 0.06, y + 0.64, 0.3, C.lamp);
    }
    pane(out, 'steel', line(b, a), -0.6, W.l + 0.6, y, y + 0.7, 0.36, C.steelLight);
  }
}

// ---- scoreboard and lights over the ends ---------------------------------------------------------
function boards(out, L) {
  // northern scoreboard: screen to the pitch, printed mesh to the plaza
  const [x0, x1, y0, y1] = [-52.5, -26.4, 18.6, 31.6];
  if (L < 2) box(out, 'steel', x0, x1, y0, y1, -98, -95.6, C.banner, { bottom: L > 0 });
  else {
    const Sx = line([x0, -95.6], [x1, -95.6]);
    pane(out, 'steel', Sx, 0, 26.1, y0, y1, 0, C.black);
    pane(out, 'glass', Sx, 0.5, 25.6, y0 + 0.6, y1 - 1.6, 0.05, C.redDark);
    const back = line([x1, -98], [x0, -98]);
    pane(out, 'steel', back, 0, 26.1, y0, y1, 0, C.banner);
    face(out, 'steel', [x0, -97.95], [x1, -97.95], y0, y1, C.steelLight);
    face(out, 'steel', [x1, -95.65], [x0, -95.65], y0, y1, C.steelLight);
    for (const y of [y0, 20.4, 23.2, 26, 28.8, y1]) box(out, 'steel', x0, x1, y - 0.12, y, -98, -95.6, C.steel, { bottom: true });
    for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [-97.8, -95.8]) rod(out, 'steel', [x, y0, z], [x, y1, z], 0.3, C.steel);
    const size = 3.1;
    const w = measure('AUDI FIELD', size);
    const from = measure('AUDI', size) + 0.35 * size;
    const P = (u, v) => back.P(13.05 - w / 2 + u, 25.6 + v, 0.05);
    letters(out, 'paint', 'AUDI FIELD', 0, size, P, (u) => (u < from ? C.red : C.letter), 0.15);
    const small = 2.3;
    const w2 = measure('D.C. UNITED', small);
    const split = measure('D.C.', small) + 0.3 * small;
    letters(out, 'paint', 'D.C. UNITED', 0, small, (u, v) => back.P(13.05 - w2 / 2 + u, 21.4 + v, 0.05), (u) => (u < split ? C.red : C.letter), 0.16);
    const s2 = 0.95;
    const w3 = measure('AUDI FIELD', s2);
    letters(out, 'paint', 'AUDI FIELD', 0, s2, (u, v) => Sx.P(13.05 - w3 / 2 + u, y1 - 1.28 + v, 0.05), C.letter, 0.15);
  }
  if (L) for (const x of [-46, -32.5]) rod(out, 'steel', [x, 15, -97], [x, y0 + 0.1, -97], 0.7, C.steel);
  lightTower(out, L, [-61.9, -96.9], [-69.8, -94.6], 15.4, 27.4);
  lightTower(out, L, [-63.2, 83.2], [-72.6, 80.4], 23.4, 33.9);
  lightTower(out, L, [23.2, 80.6], [13.4, 83.3], 23.4, 33.9);
  // name board over the southern rim
  if (L) {
    const [a, b] = [-39.2, -12.4];
    box(out, 'steel', a, b, 25.9, 28.7, 82.2, 83.1, C.banner, { bottom: true });
    for (const x of [-34, -26, -18]) rod(out, 'steel', [x, 22.6, 82.9], [x, 26, 82.9], 0.45, C.steel);
    if (L > 1) {
      const size = 1.9;
      const w = measure('AUDI FIELD', size);
      const from = measure('AUDI', size) + 0.35 * size;
      const tone = (u) => (u < from ? C.red : C.letter);
      letters(out, 'paint', 'AUDI FIELD', 0, size, (u, v) => [-25.8 - w / 2 + u, 26.35 + v, 83.15], tone, 0.15);
      letters(out, 'paint', 'AUDI FIELD', 0, size, (u, v) => [-25.8 + w / 2 - u, 26.35 + v, 82.15], tone, 0.15);
    }
  }
}

// ---- building behind the southern stand and rooms under the northern one --------------------------
function southBuilding(out, L) {
  const base = -2.6;
  const [x0, x1, z0, z1] = [-82, 22.2, 77.8, 100.4];
  const top = 10.45;
  if (!L) {
    mass(out, 'steel', rect(x0, x1, z0, z1), base, top, C.zinc, { top: 'membrane', topColor: C.membrane });
    const W = line([x0, z1], [x1, z1]);
    pane(out, 'paint', W, 0, 67, base, 3.9, 0.06, C.white);
    pane(out, 'glass', W, 0.3, 66, 5.75, 8.5, 0.06, C.glass);
    pane(out, 'glass', W, 68.4, W.l, 5.7, 10.3, 0.06, C.glass);
    pane(out, 'paint', W, 68.4, W.l, 3.8, 5.7, 0.06, C.white);
    pane(out, 'paint', W, 13, 21.9, base, 11.7, 0.12, C.wood);
    return;
  }
  // timber lined entrance of the club, a little higher than the roof
  const [a, b] = [-69, -60.1];
  const deep = z1 - 2.2;
  cap(out, 'membrane', [[x0, z1], [a, z1], [a, deep], [b, deep], [b, z1], [x1, z1], [x1, z0], [x0, z0]], top, C.membrane);
  const inner = z1 - 1.2;
  const bay = [[a, z1], [-68.2, z1], [-65.9, inner], [-61.3, inner], [-61.3, z1], [b, z1]];
  bay.slice(1).forEach((p, i) => face(out, 'paint', bay[i], p, base, 11.7, i === 1 || i === 3 ? C.woodDark : C.wood));
  face(out, 'paint', [b, z1], [b, deep], top, 11.7, C.wood);
  face(out, 'paint', [b, deep], [a, deep], top, 11.7, C.wood);
  face(out, 'paint', [a, deep], [a, z1], top, 11.7, C.wood);
  cap(out, 'paint', [...bay, [b, deep], [a, deep]], 11.7, C.woodDark);
  box(out, 'steel', -68.1, -61.4, 3.9, 5.75, inner + 0.1, z1 + 0.05, C.black, { bottom: true });
  // two storeys of dark panels with a ribbon of glass over white masonry
  const posts = (W, s0, s1, y0, y1, d, step, color = C.white) => {
    const n = Math.round((s1 - s0) / step);
    if (L > 1) for (let i = 1; i < n; i++) pane(out, 'steel', W, s0 + ((s1 - s0) * i) / n - 0.04, s0 + ((s1 - s0) * i) / n + 0.04, y0, y1, d, color);
  };
  const dark = (W, s0, s1, low, holes = []) => {
    wall(out, 'steel', W, 0, W.l, 3.9, top, C.zinc, [[s0, s1, 5.75, 8.5, 0.3, 'glass', C.glass]]);
    posts(W, s0, s1, 5.75, 8.5, -0.26, 1.55);
    wall(out, 'paint', W, low, W.l, base, 3.9, C.white, holes);
    if (L > 1) for (const y of [4.8, 9.4]) pane(out, 'steel', W, 0, W.l, y - 0.03, y + 0.03, 0.035, C.zincLine);
  };
  const shop = line([x0, z1], [a, z1]);
  dark(shop, 0.3, 12.4, 0, [[0.8, 12.4, -0.55, 3.75, 0.4, 'glass', C.glassDark]]);
  posts(shop, 0.8, 12.4, -0.55, 3.75, -0.36, 1.9);
  dark(line([b, z1], [-15, z1]), 0.5, 44.2, 0);
  dark(line([x0, z0], [x0, z1]), 3.1, 22.3, 7.9);
  // the upper storey reaches over the yard behind the western stand
  const yard = [-74, 85.7];
  quad4(out, 'steel', [x0, 3.9, z0], [yard[0], 3.9, z0], [yard[0], 3.9, yard[1]], [x0, 3.9, yard[1]], C.concreteDark);
  face(out, 'paint', [yard[0], yard[1]], [x0, yard[1]], base, 3.9, C.white);
  face(out, 'paint', [yard[0], z0], yard, base, 3.9, C.white);
  face(out, 'steel', [x1, z0], [yard[0], z0], base, top, C.zinc);
  face(out, 'steel', [yard[0], z0], [x0, z0], 3.9, top, C.zinc);
  // glazed eastern end between timber fins
  const glazed = (W, s0, s1, doors) => {
    pane(out, 'glass', W, s0, s1, 5.7, 10.2, 0, C.glass2);
    pane(out, 'steel', W, s0, s1, 10.2, top, 0, C.steelLight);
    pane(out, 'paint', W, s0, s1, 3.8, 5.7, 0, C.white);
    pane(out, 'paint', W, s0, s1, 2.9, 3.8, 0, C.wood);
    wall(out, 'paint', W, s0, s1, base, 2.9, C.steelLight, [[...doors, -1.1, 2.7, 0.3, 'glass', C.glassDark]]);
    posts(W, s0, s1, 5.7, 10.2, 0.035, 1.5);
    posts(W, ...doors, -1.1, 2.7, -0.26, 1.3, C.zincLine);
    if (L > 1) pane(out, 'steel', W, s0, s1, 8.55, 8.63, 0.05, C.white);
  };
  const front = line([-15, z1], [x1, z1]);
  pane(out, 'paint', front, 0, 1.4, base, top, 0, C.wood);
  glazed(front, 1.4, front.l, [2.8, 10.7]);
  const side = line([x1, z1], [x1, z0]);
  glazed(side, 0, 21.2, [10.3, 18.4]);
  pane(out, 'paint', side, 21.2, side.l, base, top, 0, C.wood);
  if (L > 1) {
    const W = line([a, z1 + 0.05], [b, z1 + 0.05]);
    const width = measure('D.C. UNITED', 0.92);
    letters(out, 'paint', 'D.C. UNITED', 0, 0.92, (u, v) => W.P(3.4 + (u * 4) / width, 5.1 + v, 0.06), C.letter, 0.2);
    letters(out, 'paint', 'OFFICE', 0, 0.5, (u, v) => W.P(5.1 + (u * 2.2) / measure('OFFICE', 0.5), 4.3 + v, 0.05), C.letter, 0.18);
    const D = line(bay[2], bay[3]);
    pane(out, 'steel', D, 0.7, 3, -1, 3.9, 0.04, C.white);
    for (const [s, e, y0, y1] of [[0.85, 2.85, 1.7, 3.8], [0.95, 1.8, -0.9, 1.5], [1.9, 2.75, -0.9, 1.5]]) pane(out, 'glass', D, s, e, y0, y1, 0.08, C.glassDark);
    for (let y = 6.6; y < 11.6; y += 0.6) pane(out, 'paint', D, 0, D.l, y, y + 0.035, 0.035, C.woodDark);
  }
  // solar tables and plant on the roof
  const tables = L > 1 ? [[-80.4, -74.5, 89.4, 97.6], [-73, -59, 88.4, 91.4], [-66, -57, 92, 97.6], [-56.4, -41, 89.6, 97.6], [-40.4, -22, 90.6, 97.6], [-18.8, 0.6, 90.6, 97.6], [1.2, 20.4, 89.6, 97.6]] : [[-80, -22, 90, 97.6], [-18.8, 20.4, 90, 97.6]];
  for (const [a, b, c, d] of tables) array(out, L, a, b, c, d, () => top - 0.02);
  if (L > 1)
    for (const [x, w, z, d] of [[-38.2, 10.4, 84.6, 2.6], [-25, 6, 84, 2.4], [-18.4, 2.6, 86, 1.8], [6.6, 3.4, 86, 2.6], [-60, 2.4, 86.6, 1.6]]) box(out, 'steel', x, x + w, top, top + 1.5, z, z + d, C.unit);
}

function northRooms(out, L) {
  // white service rooms and stands under the northern bank
  const y = 3.1;
  const plan = [[-61, -85], [-22.4, -85], [-22.4, -92], [-61, -92]];
  mass(out, 'paint', plan, -0.4, y, C.white, { top: 'membrane', topColor: C.membrane });
  if (L < 2) return;
  const W = line([-22.4, -92], [-61, -92]);
  for (const [s, w] of [[10.5, 7], [24, 6.5]]) {
    pane(out, 'steel', W, s, s + w, 0.6, 2.4, 0.05, C.black);
    rib(out, 'paint', W, s - 0.2, s + w + 0.2, 2.45, 3.3, -0.1, 0.35, C.red);
  }
  for (const s of [3.5, 6.4, 19.6, 21.6, 33, 35.4]) pane(out, 'steel', W, s, s + 1.3, -0.1, 2.3, 0.05, C.zinc);
  // stair between the bank and the pavilion
  rod(out, 'concrete', [-19, 8.2, -92], [-12.6, 0.1, -76], [2.6, 0.5], C.concrete);
}

function build(out, L) {
  pitch(out, L);
  bowl(out, L);
  westSide(out, L);
  eastSide(out, L);
  eastBuilding(out, L);
  pavilion(out, L);
  boards(out, L);
  southBuilding(out, L);
  if (L) northRooms(out, L);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildModel = (out) => build(out, 2);

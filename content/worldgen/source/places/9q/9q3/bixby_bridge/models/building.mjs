/**
 * Bixby Creek Bridge, Big Sur (C. H. Purcell and F. W. Panhorst, 1932): an open-spandrel concrete arch of 320 ft
 * (97.5 m) and 714 ft (218 m) in all, 260 ft (79 m) over the creek, on Highway 1. Two arch ribs carry ten pairs
 * of columns; a tall buttressed pylon stands at each end of the arch, five bents carry the northern approach,
 * which curves toward the sea, and two the southern one; the ends rest on walls of rough granite.
 *
 * Frame (footprint.json): origin under the crown of the arch, +X north along the arch, +Z inland, Y above sea
 * level. LINE is the middle of the road, from the USGS lidar of 2018; its ends come onto the mapped highway.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const PALE = rgb('c9bfa8'),
  TOWER = rgb('c3baa6'),
  SIDE = rgb('b5aa94'),
  PANEL = rgb('a89c86'),
  DARK = rgb('8b806c'),
  SOFFIT = rgb('9d927e'),
  RIB = rgb('c0b59d'),
  RAIL = rgb('cabd9f');
const ROAD = rgb('b0aa9e'),
  ROCK = rgb('b9ae9b'),
  YELLOW = rgb('d9a92e'),
  WHITE = rgb('e6e3da');

/** The middle of the road: x, z, height above the sea. */
const LINE = [
  [-112.2, -16.9, 80.9], [-106, -13.5, 80.9], [-100, -11.2, 80.92], [-94, -9.3, 80.95], [-86, -7.15, 81], [-78, -5.2, 81.1], [-70, -3.3, 81.2],
  [-62, -1.7, 81.35], [-55, -0.4, 81.52], [-48, 0, 81.65], [0, 0, 82.55], [48, 0, 83.5], [56, 0, 83.65], [66, -0.6, 83.82], [78, -2.5, 84.08],
  [90, -5.6, 84.33], [102, -10, 84.56], [110, -13.6, 84.75], [118, -17.7, 84.95], [126, -21.6, 85.2], [134, -25.2, 85.5], [142, -28.8, 85.75], [149, -32.6, 85.9],
];
const HALF = 4.25;
/** Columns on the arch and bents of the approaches, by x; their feet stand in the World's hillsides. */
const SPANDREL = [-40.5, -31.5, -22.5, -13.5, -4.5, 4.5, 13.5, 22.5, 31.5, 40.5];
const BENTS = [[-65, 49], [-77.6, 63], [65, 42], [77.6, 52], [90, 58], [102, 63], [113.4, 68]];
const TOWERS = [[-52, 35.5], [52, 29.5]];
const ABUTMENTS = [-90, 121];
const DEPTH = 2;

const face = (out, key, points, dir, color) => {
  const u = points[1].map((v, i) => v - points[0][i]),
    w = points[2].map((v, i) => v - points[0][i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
};

/** The road's middle line in steps of at most `step` metres; the arch's stretch is straight. */
export function road(step) {
  const out = [];
  const spline = (i, t, c) => {
    const [a, b, d, e] = [LINE[Math.max(i - 1, 0)], LINE[i], LINE[i + 1], LINE[Math.min(i + 2, LINE.length - 1)]].map((p) => p[c]);
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  };
  for (let i = 0; i + 1 < LINE.length; i++) {
    const [a, b] = [LINE[i], LINE[i + 1]],
      straight = a[1] === 0 && b[1] === 0,
      n = straight ? 1 : Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step - 0.2));
    for (let k = 0; k < n; k++) out.push(straight ? { x: a[0], z: 0, y: a[2] } : { x: spline(i, k / n, 0), z: spline(i, k / n, 1), y: a[2] + ((b[2] - a[2]) * k) / n });
  }
  const last = LINE.at(-1);
  out.push({ x: last[0], z: last[1], y: last[2] });
  let s = 0;
  return out.map((p, i) => {
    const [a, b] = [out[Math.max(i - 1, 0)], out[Math.min(i + 1, out.length - 1)]],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    if (i) s += Math.hypot(p.x - out[i - 1].x, p.z - out[i - 1].z);
    return { ...p, s, n: [-(b.z - a.z) / l, (b.x - a.x) / l] };
  });
}
const FINE = road(2);
const mixed = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t, n: [a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t] });
/** The road at a value of `key` ('x' or 's'). */
const where = (key, v) => {
  const i = Math.max(1, FINE.findIndex((p) => p[key] >= v) === -1 ? FINE.length - 1 : FINE.findIndex((p) => p[key] >= v)),
    [a, b] = [FINE[i - 1], FINE[i]];
  return mixed(a, b, (v - a[key]) / (b[key] - a[key]));
};
/** The stretch of a line between two values of x. */
const stretch = (ps, x0, x1) => [where('x', x0), ...ps.filter((p) => p.x > x0 + 0.05 && p.x < x1 - 0.05), where('x', x1)];
const at = (p, b, y) => [p.x + p.n[0] * b, p.y + y, p.z + p.n[1] * b];

/** Faces swept along a line: `a` and `b` are distances across, `y0` and `y1` heights over the road. */
function sweep(out, ps) {
  const side = (a, y0, y1, dir, key, color) => {
    for (let i = 1; i < ps.length; i++) face(out, key, [at(ps[i - 1], a, y0), at(ps[i], a, y0), at(ps[i], a, y1), at(ps[i - 1], a, y1)], [ps[i].n[0] * dir, 0, ps[i].n[1] * dir], color);
  };
  const level = (a, b, y, up, key, color) => {
    for (let i = 1; i < ps.length; i++) face(out, key, [at(ps[i - 1], a, y), at(ps[i], a, y), at(ps[i], b, y), at(ps[i - 1], b, y)], [0, up, 0], color);
  };
  const cap = (end, a, b, y0, y1, key, color) => {
    const p = end ? ps.at(-1) : ps[0],
      d = end ? 1 : -1;
    face(out, key, [at(p, a, y0), at(p, b, y0), at(p, b, y1), at(p, a, y1)], [d * p.n[1], 0, -d * p.n[0]], color);
  };
  const beam = (a, b, y0, y1, key, color, { top = true, bottom = false, ends = true, under = color } = {}) => {
    side(a, y0, y1, -1, key, color);
    side(b, y0, y1, 1, key, color);
    if (top) level(a, b, y1, 1, key, color);
    if (bottom) level(a, b, y0, -1, key, under);
    if (ends) for (const e of [0, 1]) cap(e, a, b, y0, y1, key, color);
  };
  return { side, level, cap, beam };
}

/**
 * A post or block between two rectangles: `low` and `high` are [y, x half, z half] about the axis (x, z) with
 * the road's direction in `n`; `shift` moves the upper one across.
 */
function block(out, key, [x, z], n, low, high, color, { top = false, bottom = false, sides = color, skip = [] } = {}) {
  const ring = ([y, a, b, off = 0]) => [[-a, off - b], [a, off - b], [a, off + b], [-a, off + b]].map(([u, v]) => [x + n[1] * u + n[0] * v, y, z - n[0] * u + n[1] * v]);
  const [A, B] = [ring(low), ring(high)];
  const dirs = [[-n[0], -n[1]], [n[1], -n[0]], [n[0], n[1]], [-n[1], n[0]]];
  dirs.forEach(([dx, dz], i) => {
    if (skip.includes(i)) return;
    const j = (i + 1) % 4;
    face(out, key, [A[i], A[j], B[j], B[i]], [dx, 0, dz], i % 2 ? sides : color);
  });
  if (top) face(out, key, B, [0, 1, 0], color);
  if (bottom) face(out, key, A, [0, -1, 0], SOFFIT);
}

const top = (x) => 79.2 - 0.0142 * x * x;
const low = (x) => 77.7 - 0.0156 * x * x;
const LEG = 2.9;

function deck(out, detail) {
  const ps = road([22, 9, 5, 3.2][detail]),
    main = stretch(ps, ABUTMENTS[0] - 6, ABUTMENTS[1] + 6),
    all = sweep(out, ps);
  all.level(-HALF, HALF, 0, 1, 'road', ROAD);
  const span = stretch(ps, ...ABUTMENTS),
    under = sweep(out, span);
  if (detail < 1) {
    all.side(-HALF, -DEPTH, 0, -1, 'concrete', SIDE);
    all.side(HALF, -DEPTH, 0, 1, 'concrete', SIDE);
    under.level(-HALF, HALF, -DEPTH, -1, 'concrete', SOFFIT);
  } else {
    all.side(-HALF, -0.5, 0, -1, 'concrete', PALE);
    all.side(HALF, -0.5, 0, 1, 'concrete', PALE);
    under.level(-HALF, HALF, -0.5, -1, 'concrete', SOFFIT);
    for (const s of [-1, 1]) under.beam(s * LEG - 0.4, s * LEG + 0.4, -DEPTH, -0.5, 'concrete', SIDE, { top: false, bottom: true, ends: false, under: SOFFIT });
  }
  for (const e of [0, 1]) all.cap(e, -HALF, HALF, -0.5, 0, 'concrete', PALE);
  // The parapets: a plinth, uprights and a rail, or a plain wall from afar.
  const [near, far] = [TOWERS[0][0], TOWERS[1][0]];
  const lengths = detail < 2 ? [main] : [stretch(main, main[0].x, near - 1.7), stretch(main, near + 1.7, far - 1.7), stretch(main, far + 1.7, main.at(-1).x)];
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [HALF - 0.4, HALF] : [-HALF, 0.4 - HALF];
    for (const line of lengths) {
      const rail = sweep(out, line);
      if (detail < 3) rail.beam(a, b, 0, 1.12, 'concrete', RAIL);
      else {
        rail.beam(a, b, 0, 0.32, 'concrete', RAIL);
        rail.beam(a - 0.06, b + 0.06, 0.92, 1.14, 'concrete', RAIL, { bottom: true });
      }
    }
  }
  if (detail > 1) {
    const paint = sweep(out, stretch(ps, -111.5, 148.5));
    paint.level(-0.17, 0.17, 0.02, 1, 'paint', YELLOW);
    if (detail > 2) for (const s of [-1, 1]) paint.level(s * 3.4 - 0.07, s * 3.4 + 0.07, 0.02, 1, 'paint', WHITE);
  }
  if (detail < 2) return;
  // Heavy posts stand over the columns; between them the wall opens in arched slots.
  const stands = [...BENTS.map(([x]) => x), ...SPANDREL, ...TOWERS.flatMap(([x]) => [x - 1.75, x + 1.75]), ...ABUTMENTS];
  const posts = [main[0], ...stands.map((x) => where('x', x)), main.at(-1)].sort((a, b) => a.s - b.s);
  posts.forEach((p, i) => {
    for (const s of [-1, 1]) {
      const c = at(p, s * (HALF - 0.2), 0);
      block(out, 'concrete', [c[0], c[2]], p.n, [p.y, 0.32, 0.3], [p.y + 1.22, 0.32, 0.3], RAIL, { top: true });
      const q = posts[i + 1];
      if (!q || detail < 3 || TOWERS.some(([x]) => x > p.x && x < q.x)) continue;
      const n = Math.max(2, Math.round((q.s - p.s) / 1.05)),
        gap = (q.s - p.s) / n;
      for (let k = 1; k < n; k++) {
        const m = where('s', p.s + k * gap),
          w = at(m, s * (HALF - 0.2), 0);
        const mid = [m.y + 0.72, 0.2, 0.13];
        block(out, 'concrete', [w[0], w[2]], m.n, [m.y + 0.32, 0.2, 0.13], mid, RAIL);
        block(out, 'concrete', [w[0], w[2]], m.n, mid, [m.y + 0.92, 0.38, 0.13], RAIL);
      }
    }
  });
}

/** Paving between the deck's edge and the end of the Old Coast Road, which joins the highway where the bridge ends. */
function junction(out) {
  const [y, foot] = [85.46, 83.2];
  const edge = [128.6, 132, 135.6, 139.4, 144.4].map((x) => at(where('x', x), HALF - 0.05, 0.004));
  const [a, b] = [[131.8, y, -18.9], [139.4, y, -18.9]];
  const fan = [[edge[0], edge[1], a], [edge[1], edge[2], a], [edge[2], b, a], [edge[2], edge[3], b], [edge[3], edge[4], b]];
  for (const t of fan) face(out, 'road', t, [0, 1, 0], ROAD);
  for (const [p, q, dir] of [[edge[0], a, [-0.9, 0, 0.4]], [a, b, [0, 0, 1]], [b, edge[4], [0.9, 0, 0.4]]])
    face(out, 'stone', [p, q, [q[0], foot, q[2]], [p[0], foot, p[2]]], dir, ROCK);
}

/** Two arch ribs, deeper toward the springings, with struts between them. */
function arch(out, detail) {
  const n = [8, 16, 24, 40][detail],
    X = 49.9;
  const xs = Array.from({ length: n + 1 }, (_, i) => X * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2) * 0.62) / Math.sin((Math.PI / 2) * 0.62));
  for (const s of [-1, 1]) {
    const [a, b] = [s * LEG - 0.7, s * LEG + 0.7];
    for (let i = 0; i < n; i++) {
      const [x, X1] = [xs[i], xs[i + 1]],
        m = (x + X1) / 2;
      face(out, 'concrete', [[x, low(x), b], [X1, low(X1), b], [X1, top(X1), b], [x, top(x), b]], [0, 0, 1], RIB);
      face(out, 'concrete', [[x, low(x), a], [X1, low(X1), a], [X1, top(X1), a], [x, top(x), a]], [0, 0, -1], RIB);
      face(out, 'concrete', [[x, top(x), a], [X1, top(X1), a], [X1, top(X1), b], [x, top(x), b]], [0.0284 * m, 1, 0], PALE);
      face(out, 'concrete', [[x, low(x), a], [X1, low(X1), a], [X1, low(X1), b], [x, low(x), b]], [-0.0312 * m, -1, 0], SOFFIT);
    }
  }
  for (const x of SPANDREL) {
    if (detail === 0 && Math.abs(x) < 20) continue;
    const p = where('x', x);
    column(out, p, top(Math.abs(x) + 0.5) - 0.3, detail);
    if (detail < 1) continue;
    // A strut ties the ribs under every pair of columns; the tall pairs have another half way up.
    const y = (top(x) + low(x)) / 2;
    if (detail > 1 || Math.abs(x) > 20) tie(out, x, y - 0.5, y + 0.5, 0.55);
    if (detail > 1 && Math.abs(x) > 30) tie(out, x, (top(x) + p.y - DEPTH) / 2 - 0.3, (top(x) + p.y - DEPTH) / 2 + 0.3, 0.3);
  }
}
function tie(out, x, y0, y1, h) {
  const z = LEG - 0.4;
  for (const d of [-1, 1]) face(out, 'concrete', [[x + d * h, y0, -z], [x + d * h, y0, z], [x + d * h, y1, z], [x + d * h, y1, -z]], [d, 0, 0], SIDE);
  face(out, 'concrete', [[x - h, y1, -z], [x + h, y1, -z], [x + h, y1, z], [x - h, y1, z]], [0, 1, 0], PALE);
  face(out, 'concrete', [[x - h, y0, -z], [x + h, y0, -z], [x + h, y0, z], [x - h, y0, z]], [0, -1, 0], SOFFIT);
}
/** A pair of columns under the girders, wider toward the foot, with brackets under the girders. */
function column(out, p, foot, detail) {
  const y = p.y - DEPTH,
    tall = y - foot;
  for (const s of [-1, 1]) {
    const c = at(p, s * LEG, 0);
    block(out, 'concrete', [c[0], c[2]], p.n, [foot, 0.42 + tall * 0.007, 0.42 + tall * 0.004], [y, 0.42, 0.42], PALE, { sides: SIDE });
    if (detail < 2 || tall < 3) continue;
    for (const d of [-1, 1]) {
      const u = (k, h, w) => [c[0] + p.n[1] * d * k + p.n[0] * w, y + h, c[2] - p.n[0] * d * k + p.n[1] * w];
      const steps = detail > 2 ? [[0.42, -1.1], [0.55, -0.5], [0.85, -0.18], [1.4, 0]] : [[0.42, -1.1], [0.7, -0.35], [1.4, 0]];
      for (const w of [-0.42, 0.42]) face(out, 'concrete', [u(0.42, 0, w), ...steps.map(([k, h]) => u(k, h, w))], [p.n[0] * w, 0, p.n[1] * w], PALE);
      for (let i = 1; i < steps.length; i++) face(out, 'concrete', [u(...steps[i - 1], -0.42), u(...steps[i - 1], 0.42), u(...steps[i], 0.42), u(...steps[i], -0.42)], [p.n[1] * d, -1, -p.n[0] * d], SOFFIT);
    }
  }
}
function bents(out, detail) {
  for (const [x, foot] of BENTS) {
    const p = where('x', x);
    column(out, p, foot, detail);
    if (detail < 1) continue;
    const drop = p.y - DEPTH - foot;
    for (const y of drop > 30 ? [5, 17, 29] : drop > 20 ? [5, 16] : [4.5]) {
      if (detail < 2 && y > 5) continue;
      const Y = p.y - DEPTH - y,
        n = p.n,
        P = (u, w, h) => [p.x + n[1] * u + n[0] * w, h, p.z - n[0] * u + n[1] * w],
        w = LEG - 0.4;
      for (const d of [-1, 1]) face(out, 'concrete', [P(d * 0.28, -w, Y - 0.35), P(d * 0.28, w, Y - 0.35), P(d * 0.28, w, Y + 0.35), P(d * 0.28, -w, Y + 0.35)], [n[1] * d, 0, -n[0] * d], SIDE);
      for (const d of [-1, 1]) face(out, 'concrete', [P(-0.28, -w, Y + d * 0.35), P(0.28, -w, Y + d * 0.35), P(0.28, w, Y + d * 0.35), P(-0.28, w, Y + d * 0.35)], [0, d, 0], d > 0 ? PALE : SOFFIT);
    }
  }
}

/** A pylon: two buttresses that widen downward in two steps, and a panelled wall between them, open at the top. */
function pylon(out, [x, foot], detail) {
  const Y = where('x', x).y,
    up = [0, 1],
    steps = [[detail < 2 ? Y + 1.42 : Y - 0.02, Y - 15, 1.95, 2.1, 0], [Y - 15, Y - 32.5, 2.12, 2.28, 0.25], [Y - 32.5, foot, 2.42, 2.55, 0.5]];
  if (detail < 1) return block(out, 'concrete', [x, 0], up, [foot, 2.5, 6.2], [Y + 1.4, 1.9, 5.7], TOWER, { top: true, sides: PANEL });
  for (const s of [-1, 1]) {
    for (const [y1, y0, h1, h0, more] of steps) {
      const half = (1.95 + more) / 2;
      block(out, 'concrete', [x, s * (3.7 + half)], up, [y0, h0, half], [y1, h1, half], TOWER, { top: true, sides: SIDE, skip: [s > 0 ? 0 : 2] });
      if (detail < 2 || more > 0.3) continue;
      // Two flat ribs on the outer face with a groove between them.
      for (const d of [-1, 1]) block(out, 'concrete', [x + d * 1.05, s * (3.7 + 1.95 + more + 0.1)], up, [y0, 0.72, 0.12], [y1, 0.66, 0.12], TOWER, { top: true, skip: [s > 0 ? 0 : 2] });
    }
    // The deck widens over each buttress into a bay with a solid parapet; a small dark window sits low down.
    if (detail > 1) {
      block(out, 'concrete', [x, s * 5.47], up, [Y - 0.02, 2, 0.2], [Y + 1.42, 2, 0.2], RAIL, { top: true });
      for (const d of [-1, 1]) block(out, 'concrete', [x + d * 1.8, s * 4.75], up, [Y - 0.02, 0.2, 0.52], [Y + 1.42, 0.2, 0.52], RAIL, { top: true, skip: [s > 0 ? 2 : 0] });
      const z = s * (3.7 + 1.95 + 0.25 + 0.06);
      face(out, 'concrete', [[x - 0.55, Y - 31.9, z], [x + 0.55, Y - 31.9, z], [x + 0.55, Y - 30.7, z], [x - 0.55, Y - 30.7, z]], [0, 0, s], rgb('3a352c'));
    }
  }
  // The wall between: pilasters beside a sunk panel, and an opening under the road.
  const [o1, o0] = [Y - DEPTH - 0.9, Y - DEPTH - 5];
  for (const s of [-1, 1]) block(out, 'concrete', [x, s * 2.95], up, [foot, 1.75, 0.75], [Y - 0.5, 1.5, 0.75], SIDE, { sides: SIDE, skip: [s > 0 ? 2 : 0] });
  block(out, 'concrete', [x, 0], up, [foot, 1.3, 2.2], [o0, 1.05, 2.2], PANEL, { top: true, skip: [0, 2] });
  block(out, 'concrete', [x, 0], up, [o1, 1.05, 2.2], [Y - 0.5, 1.05, 2.2], PANEL, { bottom: true, skip: [0, 2] });
  if (detail > 2) for (const y of [Y - 13, Y - 20, Y - 27, Y - 34]) block(out, 'concrete', [x, 0], up, [y - 0.25, 1.36, 2.2], [y + 0.25, 1.36, 2.2], SIDE, { top: true, bottom: true, skip: [0, 2] });
}

/** The ends: walls of rough stone under the deck, which stands on solid ground from there to the mapped road. */
function abutments(out, detail) {
  const ps = road([22, 9, 5, 3.2][detail]);
  for (const [a, b, end, foot] of [[LINE[0][0], ABUTMENTS[0], 1, 74], [ABUTMENTS[1], LINE.at(-1)[0], 0, 74]]) {
    const line = stretch(ps, a, b),
      wall = sweep(out, line),
      p = end ? line.at(-1) : line[0],
      y0 = foot - p.y,
      W = HALF - 0.12;
    wall.side(-W, y0, -0.5, -1, 'stone', ROCK);
    wall.side(W, y0, -0.5, 1, 'stone', ROCK);
    for (const e of [0, 1]) wall.cap(e, -W, W, y0, -0.5, 'stone', ROCK);
    if (detail < 2) continue;
    // A concrete bearing block crowns the stone.
    block(out, 'concrete', [p.x, p.z], p.n, [p.y - 1.5, 0.5, HALF + 0.12], [p.y - 0.5, 0.5, HALF + 0.12], PALE, { top: true, bottom: true });
  }
}

function build(out, detail) {
  deck(out, detail);
  arch(out, detail);
  for (const t of TOWERS) pylon(out, t, detail);
  bents(out, detail);
  abutments(out, detail);
  if (detail > 0) junction(out);
}
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = ['paint'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: OVER });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: OVER });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: OVER });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: OVER });

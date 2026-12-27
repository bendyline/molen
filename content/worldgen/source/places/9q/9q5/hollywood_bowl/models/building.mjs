/**
 * The Hollywood Bowl, Los Angeles: the white shell of 2004 (the arches of 1929 drawn larger) under its three speaker towers, and the
 * seating of six tiers laid out on the canyon's slope: boxes in the lower two, wooden benches in the four above, five blue walks between.
 *
 * Frame (footprint.json): origin under the front of the shell on the axis of the stage, +Z out to the audience and up the hill. Y = 0 is
 * 167.9 m, the ground at the shell. The ground under the seats is cut away; a planted wall round them holds the hill.
 * The seating is drawn between arcs: arc 0 runs round the stage, arcs 1 to 5 are the walks, arc 6 is the back; `s` 0 to 1 goes along a
 * tier from the left seen from the stage's back (west) to the right, `d` 0 to 1 up it.
 * Heights: the public lidar survey of 2016.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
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

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const PAINT = ['seats', 'step', 'mark', 'roof', 'shade', 'hedge', 'inner'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const WHITE = rgb('eeeeec'),
  WHITE2 = rgb('dcdedd'),
  INNER = rgb('d3d5d6'),
  REAR = rgb('a9acad'),
  DARK = rgb('2b2d30'),
  STAGE = rgb('4a4746'),
  WOOD = rgb('8d6a4c'),
  ROOF = rgb('9da39c'),
  PALE = rgb('d3cdc0'),
  CONC = rgb('b9b3a6'),
  BENCH = rgb('8f867b'),
  BENCH2 = rgb('746c63'),
  BOX = rgb('7f6c5f'),
  BOX2 = rgb('63554b'),
  CHAIR = rgb('2f6b52'),
  BLUE = rgb('3d6f9c'),
  HEDGE = rgb('49553a'),
  FENCE = rgb('4e6350'),
  TOWER = rgb('3f5a48'),
  STEEL = rgb('b8bcbd');

// ------------------------------------------------------------------------------------- the seating

/** The arcs: [z on the axis, radius, x of the middle, x left, x right]. */
const ARC = [null, [35, 48, 1.5, -35, 38], [61, 73, 0.5, -45.5, 49.5], [85, 100, -1, -56, 58.5], [109, 122, 1.5, -57.5, 61.5], [129, 142, 0.5, -46.5, 48], [140.3, 115, 0, -38, 38]];
const HW = 1.35;
/** Height of each walk, and of the floor at the front and the back of each tier. */
const WALK = [0.3, 3.1, 8.6, 15.5, 22.8, 30, 34.8];
const TIER = [[0.35, 2.7], [3.9, 7.9], [10, 14.9], [16.7, 22.2], [24.2, 29.4], [31.2, 34.5]];
/** A point of arc `k` at `s`, `m` metres farther up the hill. */
const arc = (k, s, m = 0) => {
  if (!k) { const x = -23.5 + 51 * s, q = 1 - (x / 17.4) * (x / 17.4); return [x, Math.max(3.4, q > 0 ? 12.9 * Math.sqrt(q) : 0) + m]; }
  const [z, r, c, a, b] = ARC[k], x = a + (b - a) * s;
  return [x, z + m - (r - Math.sqrt(r * r - (x - c) * (x - c)))];
};
const seat = (t, s, d) => lerp(arc(t, s, t ? HW : 0), arc(t + 1, s, t < 5 ? -HW : 0), d);
const V = ([x, z], y) => [x, y, z];

/** Aisles of each tier: how many bays of seats they part. */
const BAYS = [6, 5, 10, 10, 8, 6];
/** The cuts of a tier along `s`: [s, whether an aisle follows]. */
function cuts(t, detail) {
  const n = detail > 1 ? BAYS[t] : detail ? 5 : 3,
    w = detail > 1 ? 0.75 / (arc(t + 1, 1)[0] - arc(t + 1, 0)[0]) : 0,
    sub = pick(detail, 1, 1, t < 2 ? 2 : 1, t < 2 ? 4 : 2),
    L = [];
  for (const i of range(n)) {
    const [a, b] = [i / n + (i ? w : 0), (i + 1) / n - (i < n - 1 ? w : 0)];
    for (const j of range(sub)) L.push([a + ((b - a) * j) / sub, false]);
    if (w && i < n - 1) L.push([b, true]);
  }
  return [...L, [1, false]];
}
/** A strip between two heights of two lines across a tier, for one stretch of `s`. */
const strip = (out, slot, f, a, b, dir, color) => {
  const q = [f(a, 0), f(b, 0), f(b, 1), f(a, 1)];
  face(out, slot, q.slice(0, 3), dir, color);
  face(out, slot, [q[0], q[2], q[3]], dir, color);
};
const DOWN = [0, 0, -1];

function tier(out, t, detail) {
  const [y0, y1] = TIER[t], L = cuts(t, detail), boxes = t < 2;
  const n = pick(detail, 1, 1, [6, 6, 8, 8, 6, 4][t], [11, 11, 23, 22, 18, 10][t]);
  const y = (i) => y0 + ((y1 - y0) * i) / (n - 1 || 1);
  for (let k = 0; k + 1 < L.length; k++) {
    const [[a, aisle], [b]] = [L[k], L[k + 1]];
    if (n === 1) { strip(out, 'seats', (s, e) => V(seat(t, s, e), e ? y1 : y0), a, b, UP, boxes ? dim(BOX, 1.1) : BENCH); continue; }
    for (const i of range(n)) {
      const [d, e] = [i / n, (i + 1) / n];
      const tread = aisle ? (t ? PALE : rgb('5f7d97')) : detail > 2 ? (boxes ? rgb('8d857a') : BENCH2) : boxes ? BOX : BENCH;
      strip(out, 'step', (s, g) => V(seat(t, s, g ? e : d), y(i)), a, b, UP, tread);
      if (i) strip(out, 'step', (s, g) => V(seat(t, s, d), g ? y(i) : y(i - 1)), a, b, DOWN, aisle ? CONC : detail > 2 && !boxes ? CONC : BENCH2);
      if (aisle || detail < 2) continue;
      const line = (g, h) => (s) => V(seat(t, s, g), y(i) + h);
      const two = (p, q) => (s, g) => (g ? q : p)(s);
      if (boxes) {
        // The front of a row of boxes: a wooden wall with a flat rail.
        const h = 0.82, w = 0.12 / 25;
        strip(out, 'seats', two(line(d + 0.004, 0), line(d + 0.004, h)), a, b, DOWN, BOX);
        strip(out, 'seats', two(line(d + 0.004, h), line(d + 0.004 + w * 1.4, h)), a, b, UP, rgb('a39a8f'));
        strip(out, 'seats', two(line(d + 0.004 + w * 1.4, 0), line(d + 0.004 + w * 1.4, h)), a, b, [0, 0, 1], BOX2);
        if (detail < 3) continue;
        const cell = (g) => [d + 0.004 + w, d + ((e - d) * g)];
        // Walls between the boxes, and a pair of folding chairs in each.
        const wall = (s) => {
          const [p, q] = cell(0.96), [A, B] = [seat(t, s, p), seat(t, s, q)], k = 0.05;
          for (const m of [-k, k]) face(out, 'seats', [[A[0] + m, y(i), A[1]], [B[0] + m, y(i), B[1]], [B[0] + m, y(i) + h, B[1]], [A[0] + m, y(i) + h, A[1]]], [m, 0, 0], BOX);
          face(out, 'seats', [[A[0] - k, y(i) + h, A[1]], [A[0] + k, y(i) + h, A[1]], [B[0] + k, y(i) + h, B[1]], [B[0] - k, y(i) + h, B[1]]], UP, rgb('a39a8f'));
        };
        wall(a);
        if (L[k + 1][1] || k + 2 === L.length) wall(b);
        const c = (b - a) * 0.16, u = (g) => d + (e - d) * g;
        strip(out, 'mark', two(line(u(0.42), 0.45), line(u(0.66), 0.45)), a + c, b - c, UP, CHAIR);
        strip(out, 'mark', two(line(u(0.68), 0.4), line(u(0.72), 0.8)), a + c, b - c, DOWN, CHAIR);
      } else if (detail > 2) {
        // A plank bench on every step.
        const [p, q] = [d + (e - d) * 0.34, d + (e - d) * 0.78];
        strip(out, 'seats', two(line(p, 0.42), line(q, 0.42)), a, b, UP, BENCH);
        strip(out, 'seats', two(line(p, 0.1), line(p, 0.42)), a, b, DOWN, BENCH2);
      }
    }
  }
}

/** The walks between the tiers: blue, with the wall and hedge of the next tier behind and a wooden fence in front. */
function walks(out, detail) {
  for (let k = 1; k < 6; k++) {
    const n = pick(detail, 3, 5, 14, 24), y = WALK[k], S = range(n).map((i) => [i / n, (i + 1) / n]);
    const at = (m, h) => (s) => V(arc(k, s, m), h), two = (p, q) => (s, g) => (g ? q : p)(s);
    for (const [a, b] of S) {
      strip(out, 'step', two(at(-HW, y), at(HW, y)), a, b, UP, BLUE);
      strip(out, 'step', two(at(HW, y), at(HW, TIER[k][0])), a, b, DOWN, PALE);
      strip(out, 'step', two(at(-HW, TIER[k - 1][1]), at(-HW, y)), a, b, DOWN, BENCH2);
      if (detail < 2) continue;
      const top = y + 0.95;
      strip(out, 'mark', two(at(-HW, y), at(-HW, top)), a, b, DOWN, BENCH2);
      strip(out, 'mark', two(at(-HW, top), at(-HW + 0.12, top)), a, b, UP, BENCH);
      strip(out, 'mark', two(at(-HW + 0.12, y), at(-HW + 0.12, top)), a, b, [0, 0, 1], BENCH2);
      // The hedge along the front of the tier above, open where the stairs go up.
      const [c, e, h] = [a + (b - a) * 0.16, b - (b - a) * 0.16, TIER[k][0] + 0.75];
      const H = at(HW - 0.45, y + 0.55), I = at(HW - 0.45, h), J = at(HW + 0.12, h), K = at(HW + 0.12, y);
      strip(out, 'hedge', two(H, I), c, e, DOWN, HEDGE);
      strip(out, 'hedge', two(I, J), c, e, UP, dim(HEDGE, 1.2));
      if (detail > 2) {
        strip(out, 'hedge', two(H, at(HW, y + 0.55)), c, e, [0, -1, 0], dim(HEDGE, 0.7));
        strip(out, 'hedge', two(K, J), c, e, [0, 0, 1], HEDGE);
        for (const [s, m] of [[c, -1], [e, 1]]) face(out, 'hedge', [H(s), I(s), J(s), K(s)], [m, 0, 0], HEDGE);
      }
    }
  }
}

/** The World's ground beside the seats, by tier: [left front, left back, right front, right back] over Y = 0. */
const SIDE = [[1.4, 3.7, 0.4, 1.7], [4, 8, 2, 6.7], [8.2, 13.6, 7.5, 14.9], [14.2, 20.4, 15.6, 21.2], [21.2, 29.1, 21.7, 28.7], [30.3, 34.6, 29.3, 34.2]];
const DEEP = -3.2;

/** The planted wall round the seats, up to the hill outside and down below it. */
function rim(out, detail) {
  const W = 1.1;
  for (const [s, o] of [[0, -1], [1, 1]]) {
    const P = [];
    for (const t of range(6)) for (const d of t ? [0, 1] : [0, 1]) {
      const [x, z] = seat(t, s, d), g = SIDE[t][(s ? 2 : 0) + d], y = TIER[t][d];
      P.push([x, z, Math.max(y + (d ? 1 : 0.7), g + 0.5), Math.min(y, g) + DEEP]);
    }
    for (let i = 0; i + 1 < P.length; i++) {
      const [A, B] = [P[i], P[i + 1]], q = (p, m, y) => [p[0] + o * m, y, p[1]];
      const two = (a, b, dir, slot, c) => { face(out, slot, [a[0], a[1], b[1]], dir, c); face(out, slot, [a[0], b[1], b[0]], dir, c); };
      two([q(A, 0, A[3]), q(B, 0, B[3])], [q(A, 0, A[2]), q(B, 0, B[2])], [-o, 0, 0], 'hedge', HEDGE);
      two([q(A, 0, A[2]), q(B, 0, B[2])], [q(A, W, A[2]), q(B, W, B[2])], UP, 'hedge', dim(HEDGE, 1.2));
      two([q(A, W, A[3]), q(B, W, B[3])], [q(A, W, A[2]), q(B, W, B[2])], [o, 0, 0], 'hedge', HEDGE);
    }
    const [A, B] = [P[0], P[P.length - 1]];
    for (const [p, m] of [[A, -1], [B, 1]]) face(out, 'hedge', [[p[0], p[3], p[1]], [p[0] + o * W, p[3], p[1]], [p[0] + o * W, p[2], p[1]], [p[0], p[2], p[1]]], [0, 0, m], HEDGE);
  }
  // The walk behind the last row, the green fence and the planted foot of the hill behind it.
  const n = pick(detail, 3, 4, 8, 14), y = WALK[6], H = 36.7;
  const hill = (s) => { const T = [38.4, 38.7, 39.4, 40.2, 41.5, 41.8, 41.2, 39], g = Math.min(s, 0.999) * 7, i = Math.floor(g); return T[i] + (T[i + 1] - T[i]) * (g - i) + 0.4; };
  const at = (m, h) => (s) => { const [x, z] = arc(6, s, m); return [x, h ?? hill(s), z]; }, two = (p, q) => (s, g) => (g ? q : p)(s);
  for (const i of range(n)) {
    const [a, b] = [i / n, (i + 1) / n];
    strip(out, 'step', two(at(0, y), at(4.6, y)), a, b, UP, PALE);
    strip(out, 'step', two(at(0, TIER[5][1]), at(0, y)), a, b, DOWN, CONC);
    strip(out, 'hedge', two(at(4.6, y), at(4.6, H)), a, b, DOWN, FENCE);
    strip(out, 'hedge', two(at(4.6, H), at(9.4)), a, b, UP, HEDGE);
    strip(out, 'hedge', two(at(9.4, 32), at(9.4)), a, b, [0, 0, 1], HEDGE);
  }
  for (const [s, o] of [[0, -1], [1, 1]]) {
    const [p, q] = [at(0, 0)(s), at(9.4, 0)(s)], v = (z, h, m = 0) => [p[0] + o * m, h, z], g = p[2] + 4.6;
    for (const [m, d] of [[0, -o], [1.1, o]]) {
      face(out, 'hedge', [v(p[2], 28, m), v(g, 28, m), v(g, H, m), v(p[2], H, m)], [d, 0, 0], HEDGE);
      face(out, 'hedge', [v(g, 28, m), v(q[2], 28, m), v(q[2], hill(s), m), v(g, H, m)], [d, 0, 0], HEDGE);
    }
    face(out, 'hedge', [v(p[2], H), v(p[2], H, 1.1), v(g, H, 1.1), v(g, H)], UP, dim(HEDGE, 1.2));
    face(out, 'hedge', [v(g, H), v(g, H, 1.1), v(q[2], hill(s), 1.1), v(q[2], hill(s))], UP, dim(HEDGE, 1.2));
    face(out, 'hedge', [v(p[2], 28), v(p[2], 28, 1.1), v(p[2], H, 1.1), v(p[2], H)], DOWN, HEDGE);
    face(out, 'hedge', [v(q[2], 28), v(q[2], 28, 1.1), v(q[2], hill(s), 1.1), v(q[2], hill(s))], [0, 0, 1], HEDGE);
  }
}

/** Paving in front of the shell, the ring round the orchestra and the stage. */
function stage(out, detail) {
  const n = pick(detail, 6, 8, 16, 28), FLOOR = 1.35;
  const S = range(n + 1).map((i) => i / n), P = S.map((s) => arc(0, s));
  const poly = [[27.5, 0], [27.5, 3.4], ...P.slice().reverse(), [-23.5, 0]];
  extrude(out, 'step', poly, -1.5, 0.35, rgb('8a857c'));
  const oval = (a, b, c = 0) => range(n + 1).map((i) => { const t = (i / n) * Math.PI; return [a * Math.cos(t), c + b * Math.sin(t)]; });
  const slab = (R, y, Y, side, top, slot = 'mark') => extrude(out, slot, R, y, Y, side, { topSlot: slot, topColor: top });
  if (detail) {
    // The ring: a pale wall with a walk on it.
    const [A, B] = [oval(16.6, 12.2), oval(15.3, 10.9)];
    slab([...A, ...B.slice().reverse()], 0.2, 1.15, WHITE2, rgb('c6c4bf'));
  }
  // The stage floor back to the rear wall, with a curved wooden front.
  slab([...oval(14.2, 8.2), [-15.9, -0.4], [-9.4, -17], [9.4, -17], [15.9, -0.4]], 0.3, FLOOR, WOOD, STAGE);
}

// ------------------------------------------------------------------------------------- the shell

/** A half round in the plane z: half width, height and the level it springs from. */
const hoop = (n, w, h, z, y = 1.05, foot = 0) => {
  const R = range(n + 1).map((i) => { const t = Math.PI - (i / n) * Math.PI; return [w * Math.cos(t), y + h * Math.sin(t), z]; });
  return foot ? [[-w, -foot, z], ...R, [w, -foot, z]] : R;
};
function loft(out, slot, A, B, color, inside = false) {
  for (let i = 0; i + 1 < A.length; i++) {
    const [a, b, c, d] = [A[i], A[i + 1], B[i + 1], B[i]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (Math.abs(a[0] - b[0]) < 1e-6 ? -(a[1] + b[1]) / 2 : 0), 0];
    const dir = m.map((v) => (inside ? -v : v));
    face(out, slot, [a, b, c], dir, color);
    face(out, slot, [a, c, d], dir, color);
  }
}
const TOWERS = [-11.6, 0.5, 12.5];

function shell(out, detail) {
  const n = pick(detail, 10, 14, 24, 36), FR = 0.3, OUT = [20.4, 20.2], IN = [16.1, 16.2];
  const outer = hoop(n, ...OUT, FR, 0.6, 3), inner = hoop(n, ...IN, FR, 1.1, 3);
  // The broad white arch.
  for (let i = 0; i + 1 < outer.length; i++) { const q = [outer[i], outer[i + 1], inner[i + 1], inner[i]]; face(out, 'concrete', q.slice(0, 3), [0, 0, 1], WHITE); face(out, 'concrete', [q[0], q[2], q[3]], [0, 0, 1], WHITE); }
  loft(out, 'concrete', outer, hoop(n, ...OUT, -2.7, 0.6, 3), WHITE);
  const B = hoop(n, 19.5, 19.2, -2.7, 0.6, 3), A = hoop(n, ...OUT, -2.7, 0.6, 3);
  for (let i = 0; i + 1 < A.length; i++) { const q = [A[i], A[i + 1], B[i + 1], B[i]]; face(out, 'concrete', q.slice(0, 3), [0, 0, -1], WHITE2); face(out, 'concrete', [q[0], q[2], q[3]], [0, 0, -1], WHITE2); }
  // The roof behind it, lower and narrower toward the back.
  const R = [[19.5, 19.2, -2.7], [17.6, 18.9, -8], [14.6, 16.8, -14], [11.4, 15.4, -18.8]].map(([w, h, z]) => hoop(n, w, h, z, 0.6, 3));
  const RR = detail ? R : [R[0], R[3]];
  for (let i = 0; i + 1 < RR.length; i++) loft(out, 'roof', RR[i], RR[i + 1], ROOF);
  face(out, 'concrete', R[3], [0, 0, -1], WHITE2);
  // Rings of vaulting, each a little smaller than the one before.
  const K = pick(detail, [[16.1, 16.2, 0.3], [9.6, 11, -16.8]], [[16.1, 16.2, 0.3], [13.4, 13.6, -6], [9.6, 11, -16.8]],
    [[16.1, 16.2, 0.3], [14.7, 14.9, -2.6], [13.4, 13.7, -5.4], [12.2, 12.6, -8.2], [11.1, 11.6, -11], [10.1, 10.8, -13.8], [9.4, 10.2, -16.8]],
    [[16.1, 16.2, 0.3], [14.7, 14.9, -2.6], [13.4, 13.7, -5.4], [12.2, 12.6, -8.2], [11.1, 11.6, -11], [10.1, 10.8, -13.8], [9.4, 10.2, -16.8]]);
  for (let i = 0; i + 1 < K.length; i++) {
    const [[w, h, z], [w1, h1, z1]] = [K[i], K[i + 1]], y = 1.1, k = 1 - i * 0.045, foot = 0.4;
    const [a, b, c] = [hoop(n, w, h, z, y, foot), hoop(n, detail > 1 ? w * 0.985 : w1, detail > 1 ? h * 0.985 : h1, z1, y, foot), hoop(n, w1, h1, z1, y, foot)];
    loft(out, 'inner', a, b, dim(INNER, k), true);
    if (detail > 1) for (let j = 0; j + 1 < b.length; j++) { const q = [b[j], b[j + 1], c[j + 1], c[j]]; face(out, 'inner', q.slice(0, 3), [0, 0, 1], dim(WHITE2, k)); face(out, 'inner', [q[0], q[2], q[3]], [0, 0, 1], dim(WHITE2, k)); }
  }
  const [w, h, z] = K[K.length - 1];
  face(out, 'inner', hoop(n, w, h, z, 1.1, 0.4), [0, 0, 1], REAR);
  // Dark drapes across the lower rear wall.
  face(out, 'shade', [[-8.4, 1.3, z + 0.12], [8.4, 1.3, z + 0.12], [8.4, 6.2, z + 0.12], [-8.4, 6.2, z + 0.12]], [0, 0, 1], DARK);
  // The three speaker towers: a flat shaft let into the arch, its head leaning out over the front.
  const under = (x) => 1.1 + 16.2 * Math.sqrt(1 - (x / 16.1) * (x / 16.1)) + 0.05;
  for (const x of TOWERS) {
    const [a, b] = [x - 1.5, x + 1.5], F = facade([a, FR + 0.35], [1, 0]);
    const side = (u, dir) => {
      const g = 14.6;
      face(out, 'concrete', [[u, g, -1.8], [u, g, FR + 0.35], [u, 22, FR + 0.35], [u, 22, -1.8]], dir, WHITE);
      if (detail) face(out, 'concrete', [[u, 22, -1.8], [u, 22, FR + 0.35], [u, 23.1, 3], [u, 25.3, 3], [u, 25.3, -1.8]], dir, WHITE);
      else face(out, 'concrete', [[u, 22, -1.8], [u, 22, 2], [u, 25.3, 3], [u, 25.3, -1.8]], dir, WHITE);
      if (detail > 1) face(out, 'concrete', [[u, under(u), FR - 0.2], [u, under(u), FR + 0.35], [u, g, FR + 0.35], [u, g, FR - 0.2]], dir, WHITE2);
    };
    side(a, [-1, 0, 0]);
    side(b, [1, 0, 0]);
    face(out, 'concrete', [F.P(0, under(a), 0), F.P(3, under(b), 0), F.P(3, 22, 0), F.P(0, 22, 0)], [0, 0, 1], WHITE);
    const across = (p, q, dir, tint = WHITE) => face(out, 'concrete', [[a, ...p], [b, ...p], [b, ...q], [a, ...q]], dir, tint);
    across([14.6, -1.8], [25.3, -1.8], [0, 0, -1]);
    across([25.3, -1.8], [25.3, 3], UP, WHITE2);
    across([detail ? 23.1 : 22, detail ? 3 : 2], [25.3, 3], [0, 0, 1]);
    if (detail) across([22, FR + 0.35], [23.1, 3], [0, -1, 0], WHITE2);
    if (detail > 1) {
      // Joints of the panels, and the steel stay behind.
      for (const u of [1, 2]) fbox(out, 'mark', F, u - 0.03, u + 0.03, Math.max(under(a), under(b)) + 0.3, 21.8, 0, 0.05, rgb('c2c5c6'));
      for (const u of [a + 0.2, b - 0.2]) bar(out, 'mark', [u, 24, -1.7], [u, 17.6, -5.6], 0.22, WHITE2);
      if (detail > 2) for (const y of [18.4, 20.2, 22]) fbox(out, 'mark', facade([b + 0.6, -1.9], [-1, 0]), 0, 4.2, y, y + 0.1, 0, 1.1, STEEL, { bottom: true });
    }
  }
  if (detail < 2) return;
  // The rail and lamps along the crown of the roof.
  for (const s of [-1, 1]) { const Q = range(5).map((i) => { const x = s * (3 + i * 1.6), y = 0.6 + 19.2 * Math.sqrt(1 - (x / 19.5) * (x / 19.5)); return [x, y + 1.1, -4]; }); for (let i = 0; i < 4; i++) { bar(out, 'mark', Q[i], Q[i + 1], 0.12, STEEL); bar(out, 'mark', Q[i], [Q[i][0], Q[i][1] - 1.6, -4], 0.1, STEEL, 3); } }
  // Speakers hang from the outer towers down past the opening.
  for (const x of [TOWERS[0], TOWERS[2]]) {
    const m = detail > 2 ? 14 : 3, P = (i) => { const g = i / m; return [21.6 - 13 * g, 2.3 - (g > 0.6 ? (g - 0.6) * (g - 0.6) * 5 : 0)]; };
    for (const i of range(m)) { const [Y, a] = P(i), [y, b] = P(i + 1), F = facade([x - 0.65, (a + b) / 2], [1, 0]); fbox(out, 'mark', F, 0, 1.3, y + (detail > 2 ? 0.1 : 0), Y, -0.75, 0, i % 2 ? WHITE2 : rgb('c9cccd'), { bottom: true }); }
    bar(out, 'shade', [x, 23.4, 1.9], [x, 21.5, 1.9], 0.3, DARK, 3);
  }
}

/** The oval canopy of lamps and microphones over the stage, on raking struts from the arch. */
function halo(out, detail) {
  if (!detail) return;
  const n = pick(detail, 0, 12, 24, 36), [y, Y] = [12.1, 12.9], c = -2;
  const O = (a, b, h) => range(n).map((i) => { const t = (i / n) * 2 * Math.PI; return [a * Math.cos(t), h, c + b * Math.sin(t)]; });
  const [A, B, C, D] = [O(9.2, 5.9, y + 0.25), O(9.2, 5.9, Y), O(7.2, 4.3, y), O(7.2, 4.3, Y)];
  for (const i of range(n)) {
    const j = (i + 1) % n, m = [A[i][0] + A[j][0], 0, A[i][2] + A[j][2] - 2 * c], back = m.map((v) => -v);
    const q = (p, r, dir, tint, slot = 'mark') => { face(out, slot, [p[i], p[j], r[j]], dir, tint); face(out, slot, [p[i], r[j], r[i]], dir, tint); };
    q(A, B, m, rgb('cfcdc6'));
    q(A, C, [0, -1, 0], rgb('77777a'));
    q(B, D, UP, rgb('9a9a98'));
    q(C, D, back, rgb('5d5e61'));
    if (detail > 2 && i % 2) bar(out, 'mark', B[i], [B[i][0], Y + 0.9, B[i][2]], 0.07, STEEL, 3);
    if (detail > 2) bar(out, 'mark', [B[i][0], Y + 0.9, B[i][2]], [B[j][0], Y + 0.9, B[j][2]], 0.07, STEEL, 3);
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) for (const [a, b] of [[[5.4, Y, 2.2], [7, 15.2, 0]], [[5.4, Y, 2.2], [3.5, 16.6, 0]], [[4, Y, 2.6], [3.3, 16.7, 0]], [[6.4, Y, 1.7], [7.1, 15.1, 0]]]) bar(out, 'mark', [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], detail > 2 ? 0.26 : 0.34, WHITE, detail > 2 ? 6 : 3);
  // The bridge of lamps across the shell behind it.
  for (const [h, z] of [[13.4, -5.6], [15, -5.6]]) bar(out, 'mark', [-7.6, h, z], [7.6, h, z], 0.3, STEEL);
  if (detail > 2) for (const i of range(12)) { const x = -7.6 + (15.2 * i) / 12; bar(out, 'mark', [x, 13.4, -5.6], [x + 15.2 / 12, 15, -5.6], 0.12, STEEL, 3); }
}

// ------------------------------------------------------------------------------------- what stands beside the shell

const G = -5;
const block = (out, x0, z0, x1, z1, y, color = WHITE, top = WHITE2, g = G) => extrude(out, 'concrete', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], g, y, color, { topSlot: 'roof', topColor: top });

function beside(out, detail) {
  block(out, -33, -22, -19.6, -2.9, 9.6);
  block(out, 18.6, -21.6, 26.5, -2.4, 6.4);
  block(out, 26.5, -25, 41, 9.4, 5.9);
  if (detail) {
    block(out, -28, -24.2, 19, -19.2, 9.9);
    block(out, 20.6, -35, 43, -25.6, 6.1);
    extrude(out, 'step', [[-38, -37.6], [-12, -43], [20, -51.8], [20, -24], [-38, -24]], G, 1.95, CONC, { topColor: rgb('cfc8b8') });
    block(out, 29, -21, 38, -7, 8.2, WHITE, WHITE2, 5.8);
  }
  // Low walls either side of the arch with the big screens on them.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-28.4, -19.9] : [19.9, 30];
    block(out, a, -2.4, b, 1.4, 5.8);
    const x = s * 25.9 + (s > 0 ? 0.3 : 0), F = facade([x - 3.4, 0.9], [1, 0]);
    fbox(out, 'concrete', F, 0, 6.8, 6, 11.5, -0.9, 0, WHITE2, { bottom: true });
    face(out, 'shade', [F.P(0.35, 6.4, 0.08), F.P(6.45, 6.4, 0.08), F.P(6.45, 11.1, 0.08), F.P(0.35, 11.1, 0.08)], [0, 0, 1], rgb('55595e'));
    if (detail < 2) continue;
    for (const u of [0.4, 3.4, 6.4]) { const [p, , q] = F.P(u, 0, -0.9); bar(out, 'mark', [p, 11.2, q], [p, 5.8, q - 1.6], 0.2, WHITE2); }
    // A panel let into the wall, and the flagpole at the foot of the arch.
    const W = facade([a, 1.4], [1, 0]);
    face(out, 'mark', [W.P(1.2, 1.6, 0.06), W.P(b - a - 2, 1.6, 0.06), W.P(b - a - 2, 5, 0.06), W.P(1.2, 5, 0.06)], [0, 0, 1], WHITE2);
    bar(out, 'mark', [s * 21.6, 0, 2.2], [s * 21.6, 14.2, 2.2], detail > 2 ? 0.16 : 0.24, STEEL, detail > 2 ? 6 : 3);
  }
  // The green equipment towers among the seats.
  for (const [x, z, y, Y, w] of [[-34.6, 18.2, -1, 11.4, 2.3], [34.2, 19.6, -1, 11.4, 2.3], [-45.2, 41.5, 1, 17, 2.1], [46.4, 41.5, 2, 17, 2.1]]) {
    if (!detail && Y < 12) continue;
    extrude(out, 'mark', [[x - w, z - w], [x + w, z - w], [x + w, z + w], [x - w, z + w]], y, Y, TOWER, { topColor: dim(TOWER, 1.3) });
    if (detail < 2) continue;
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w, Y + 1.1, z + j * w]);
    for (const i of range(4)) { bar(out, 'mark', C[i], C[(i + 1) % 4], 0.1, STEEL, 3); bar(out, 'mark', [C[i][0], Y, C[i][2]], C[i], 0.1, STEEL, 3); }
    if (detail > 2) for (const h of [3.4, 6.2, 9]) if (h < Y - 1) for (const F of [facade([x - w, z + w], [1, 0]), facade([x + w, z - w], [-1, 0])]) fbox(out, 'mark', F, 0.2, 2 * w - 0.2, h, h + 0.12, 0, 0.08, dim(TOWER, 1.35));
  }
  // The two sound and camera booths at the front of the third tier.
  if (detail) for (const x of [-7.6, 9.8]) { const z = arc(2, 0.5)[1] + 3.6; extrude(out, 'mark', [[x - 3.9, z - 1.9], [x + 3.9, z - 1.9], [x + 3.9, z + 1.8], [x - 3.9, z + 1.8]], 9.2, 12.3, rgb('8b8479'), { topSlot: 'mark', topColor: rgb('eceae4') }); }
}

function build(out, detail) {
  for (const t of range(6)) tier(out, t, detail);
  walks(out, detail);
  rim(out, detail);
  stage(out, detail);
  shell(out, detail);
  halo(out, detail);
  beside(out, detail);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles, bowl: true, ground: ['hedge'] }), { over: ['shade', 'concrete', 'roof', 'inner', 'step', 'seats', 'hedge', 'mark'] }));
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

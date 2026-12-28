/**
 * The Rose Bowl, Pasadena: the oval of 1922 (closed at the south end in 1928), its lower half sunk below the street, with the press and
 * suite pavilion of 2013 on the west rim and the script sign with the red rose over the south gate.
 *
 * Frame (footprint.json): origin on the middle of the field, +Z along the field to the south gate, +X east. Y = 0 is 252.25 m, the street
 * west and east; the pitch lies at -7.3 in a hole cut into the ground.
 * Plan: three closed curves (front row, the walk half way up, the rim) matched by the direction they face; `d` 0 to 2 runs from one to the
 * next and `m` adds metres outward. The ring is cut in 28 bays, one to a tunnel, counted from the east clockwise seen from above.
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
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const PAINT = ['seats', 'turf', 'mark', 'roof', 'shade', 'white', 'bank'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const ROSE = rgb('ab8683'),
  ROSE2 = rgb('93706d'),
  ALU = rgb('d0cfca'),
  ALU2 = rgb('bbbab5'),
  CONC = rgb('b3aa98'),
  CONC2 = rgb('9c9485'),
  PALE = rgb('d6d1c5'),
  WHITE = rgb('e9e8e4'),
  DARK = rgb('3a3b3c'),
  MESH = rgb('8594a3'),
  GLASS = rgb('4d5f6b'),
  TURF = rgb('4c8a35'),
  TURF2 = rgb('5a9a3e'),
  HEDGE = rgb('38502f'),
  LINE = rgb('eef1ea'),
  EARTH = rgb('7d7354'),
  TILE = rgb('a4553f'),
  SCRIPT = rgb('2f4b3d'),
  RED = rgb('b8323a'),
  LAMP = rgb('cfd2d0');
const PIT = -7.3,
  RIM = 12.9;

/** One curve: half axes east, west, north, south and how square it is; gives the point that faces angle `a`. */
const curve = ([E, W, N, S, m]) => (a) => {
  const [c, q] = [Math.cos(a), Math.sin(a)],
    A = c > 0 ? E : W,
    B = q > 0 ? S : N,
    e = 1 / (m - 1),
    K = Math.pow(Math.pow(A * Math.abs(c), m * e) + Math.pow(B * Math.abs(q), m * e), 1 / m);
  return [(Math.sign(c) * A * Math.pow(A * Math.abs(c), e)) / K, (Math.sign(q) * B * Math.pow(B * Math.abs(q), e)) / K];
};
const FRONT = [45.5, 45.5, 69, 70, 3];
const CURVES = [FRONT, [68.5, 68, 98.5, 98.5, 2.15], [103, 101.5, 134, 132, 2.1]].map(curve);
/** Directions evenly spaced along the walk and the rim: the angle at each of 28 bays, `f` in bays from the east. */
const TURN = (() => {
  const m = 1400,
    s = [0],
    P = (i) => CURVES.slice(1).map((c) => c((i / m) * 2 * Math.PI + 1e-9));
  for (let i = 1; i <= m; i++) { const [p, q] = [P(i - 1), P(i)]; s.push(p.reduce((l, v, k) => l + Math.hypot(q[k][0] - v[0], q[k][1] - v[1]), s[i - 1])); }
  return (f) => {
    const v = (((f % 28) + 28) % 28 / 28) * s[m];
    let i = 0;
    while (i < m - 1 && s[i + 1] < v) i++;
    return ((i + (v - s[i]) / (s[i + 1] - s[i])) / m) * 2 * Math.PI + 1e-9;
  };
})();
/** A node of the ring; its front row lies straight in from the walk, so the aisles run square to it. */
const node = (f) => {
  const t = TURN(f), c = CURVES.map((g) => g(t)), u = [Math.cos(t), Math.sin(t)], [A, , N, S, m] = FRONT;
  const inside = (s) => { const [x, z] = [c[1][0] - u[0] * s, c[1][1] - u[1] * s]; return Math.pow(Math.abs(x) / A, m) + Math.pow(Math.abs(z) / (z > 0 ? S : N), m) <= 1; };
  let [a, b] = [0, 60];
  for (let i = 0; i < 40; i++) [a, b] = inside((a + b) / 2) ? [a, (a + b) / 2] : [(a + b) / 2, b];
  c[0] = [c[1][0] - u[0] * b, c[1][1] - u[1] * b];
  return { f, c, u };
};
const at = (p, d, m = 0) => { const i = d >= 1 ? 1 : 0, q = lerp(p.c[i], p.c[i + 1], d - i); return [q[0] + p.u[0] * m, q[1] + p.u[1] * m]; };
const on = (p, [d, m, y], e = 0) => { const q = at(p, d, m); return [q[0] + p.u[1] * e, y, q[1] - p.u[0] * e]; };
/** The nodes of a stretch of the ring from bay `a` to `b`, cut at the given shares of a bay. */
const stretch = (a, b, cuts) => {
  const F = [a];
  for (let k = Math.floor(a) - 1; k <= b; k++) for (const c of cuts) if (k + c > a + 0.02 && k + c < b - 0.02) F.push(k + c);
  return [...F, b].map(node);
};
/** Lofts [d, m, y, color?, slot?] along the nodes; `inward` turns the faces to the pitch. */
function shell(out, slot, L, profile, color, inward = false, skip = null) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [A, B] = [profile[k], profile[k + 1]],
      tint = B[3] ?? color,
      own = B[4] ?? slot;
    for (let i = 0; i + 1 < L.length; i++) {
      if (skip?.(L[i], L[i + 1], A, B)) continue;
      const q = [on(L[i + 1], A), on(L[i], A), on(L[i], B), on(L[i + 1], B)],
        p = inward ? [q[1], q[0], q[3], q[2]] : q,
        v = p.slice(1).map((e) => e.map((x, j) => x - p[0][j]));
      const det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
      const same = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1], p[a][2] - p[b][2]) < 1e-4;
      if (same(0, 1)) tri(out, own, p[1], p[2], p[3], tint);
      else if (same(2, 3)) tri(out, own, p[0], p[1], p[2], tint);
      else if (Math.abs(det) < 2e-3) quad4(out, own, ...p, tint);
      else { tri(out, own, p[0], p[1], p[2], tint); tri(out, own, p[0], p[2], p[3], tint); }
    }
  }
}
/** Closes the end of a stretch: the outline of [d, m, y] at p, looking `s` along the ring. */
const gable = (out, slot, p, outline, s, color) => face(out, slot, outline.map((v) => on(p, v)), [-p.u[1] * s, 0, p.u[0] * s], color);

// ------------------------------------------------------------------------------------- the stands

const HALF = 0.12; // half a tunnel's mouth, in bays
const isMouth = (p, q) => Math.abs(((p.f + q.f) / 2) % 1 - 0.5) < 0.02 && q.f - p.f < 0.3;
/** Rose seats along the sides, bare metal benches round the ends. */
const isRose = (f) => { const g = ((f % 14) + 14) % 14; return g < 3.38 || g > 14 - 3.38; };
/** The four tunnels at field level, by bay: [bay, how far through the lower stand]. */
const PITS = [[4.5, 0.94], [9.5, 0.94], [18.5, 0.4], [23.5, 0.4]];
const SLOT = 0.32; // depth of a tunnel's mouth in the upper stand (d)

/** Where the ring is cut within a bay; one list for everything that meets the rim, so no edge gapes. */
const CUTS = [[0], [0], [0, 0.5 - HALF, 0.5 + HALF], [0, 0.5 - 0.31, 0.5 - HALF, 0.5 + HALF, 0.5 + 0.31]];

function stands(out, detail) {
  const cuts = CUTS[detail];
  const L = stretch(0, 28, cuts);
  const low = [[0.02, 0, PIT + 1], [0.95, 0, -0.35]],
    high = [[1.06, 0, 0.7], [1.965, 0, 12.1]];
  const N = pick(detail, [1, 1], [1, 1], [6, 10], [13, 20]);
  const rake = ([[d0, , y0], [d1, , y1]], n) => {
    const s = [[d0, 0, y0]];
    if (n === 1) return [...s, [d1, 0, y1]];
    for (const i of range(n)) { const y = y0 + ((y1 - y0) * (i + 1)) / n; s.push([d0 + ((d1 - d0) * i) / n, 0, y, 'riser'], [d0 + ((d1 - d0) * (i + 1)) / n, 0, y]); }
    return s;
  };
  const cutLow = (p, q, A, B) => detail > 1 && isMouth(p, q) && PITS.some(([b, h]) => Math.abs((p.f + q.f) / 2 - b) < 0.1 && (A[0] + B[0]) / 2 < h);
  const cutHigh = (p, q, A, B) => detail > 1 && isMouth(p, q) && (A[0] + B[0]) / 2 < 1.06 + SLOT * 0.905 && B[0] > 1;
  // Neighbouring nodes of one colour are drawn together.
  for (let i = 0; i + 1 < L.length; ) {
    const rose = isRose((L[i].f + L[i + 1].f) / 2);
    let j = i + 1;
    while (j + 1 < L.length && isRose((L[j].f + L[j + 1].f) / 2) === rose) j++;
    const M = L.slice(i, j + 1), [a, b] = rose ? [ROSE, ROSE2] : [ALU, ALU2];
    const paint = (s) => s.map((v) => (v[3] ? [v[0], v[1], v[2], b] : v));
    shell(out, 'seats', M, paint(rake(low, N[0])), a, true, cutLow);
    shell(out, 'seats', M, paint(rake(high, N[1])), a, true, cutHigh);
    i = j;
  }
  shell(out, 'mark', L, [[0.02, 0, PIT - 0.2], [0.02, 0, PIT + 1]], CONC2, true, detail > 1 ? cutLow : null);
  shell(out, 'mark', L, detail > 1 ? [[0.95, 0, -0.35], [0.95, 0, 0], [1.06, 0, 0], [1.06, 0, 0.7]] : [[0.95, 0, -0.35], [1.06, 0, 0.7]], PALE, true, detail > 1 ? (p, q, A) => A[0] > 1 && isMouth(p, q) : null);
  shell(out, 'mark', L, [[1.965, 0, 12.1], [2, -0.35, RIM]], PALE, true);
  if (detail === 1) for (const k of range(28)) { const p = node(k + 0.5); face(out, 'shade', [on(p, [1.08, 0, 1.2], -1.8), on(p, [1.08, 0, 1.2], 1.8), on(p, [1.24, 0, 3.2], 1.8), on(p, [1.24, 0, 3.2], -1.8)], UP, DARK); }
  if (detail < 2) return;
  // Aisles: a pale strip up the steps, at the tunnels and between them.
  const f = ([[d0, , y0], [d1, , y1]], d, n) => y0 + ((y1 - y0) * (d - d0)) / (d1 - d0) + (y1 - y0) / n + 0.1;
  for (const k of range(28)) for (const [F, mouth] of [[k, false], [k + 0.5, true]]) {
    const p = node(F), w = detail > 2 ? 0.55 : 0.75, tint = isRose(F) ? PALE : rgb('a9a59a');
    for (const [r, n, a, b] of [[low, N[0], mouth && PITS.some(([q]) => q === F) ? PITS.find(([q]) => q === F)[1] + 0.02 : 0.04, 0.93 - 0.93 / N[0]], [high, N[1], mouth ? 1.06 + SLOT : 1.08, 1.93 - 0.9 / N[1]]]) {
      if (b - a < 0.1) continue;
      face(out, 'mark', [on(p, [a, 0, f(r, a, n)], -w), on(p, [a, 0, f(r, a, n)], w), on(p, [b, 0, f(r, b, n)], w), on(p, [b, 0, f(r, b, n)], -w)], UP, tint);
    }
  }
  // The tunnels' mouths: a level floor cut into the stand between two pale walls, dark at its end.
  const mouth = (F, a, b, y, top) => {
    const [p, q] = [node(F - HALF), node(F + HALF)];
    face(out, 'mark', [on(p, [a, 0, y]), on(q, [a, 0, y]), on(q, [b, 0, y]), on(p, [b, 0, y])], UP, CONC2);
    face(out, 'shade', [on(p, [b, 0, y]), on(q, [b, 0, y]), on(q, [b, 0, top(b) - 0.5]), on(p, [b, 0, top(b) - 0.5])], [-p.u[0], 0, -p.u[1]], DARK);
    face(out, 'white', [on(p, [b, 0, top(b) - 0.5]), on(q, [b, 0, top(b) - 0.5]), on(q, [b, 0, top(b) + 0.7]), on(p, [b, 0, top(b) + 0.7])], [-p.u[0], 0, -p.u[1]], PALE);
    for (const [n, s] of [[p, 1], [q, -1]]) {
      const W = (e) => [[a, 0, y], [b + 0.02, 0, y], [b + 0.02, 0, top(b) + 0.7], [a, 0, top(a) + 0.7]].map((v) => on(n, v, e)), t = [-n.u[1], 0, n.u[0]];
      face(out, 'white', W(0), t.map((v) => v * s), PALE);
      face(out, 'white', W(s * 0.4), t.map((v) => -v * s), PALE);
      const [i, o] = [W(0), W(s * 0.4)];
      face(out, 'white', [i[3], i[2], o[2], o[3]], UP, WHITE);
    }
  };
  for (const k of range(28)) mouth(k + 0.5, 1.06, 1.06 + SLOT, 0, (d) => f(high, d, N[1]) - 0.1);
  for (const [b, h] of PITS) mouth(b, 0.02, h, PIT + 0.02, (d) => f(low, d, N[0]) - 0.1);
}

/** Bays on the west rim that carry the pavilion. */
const [W0, W1] = [11.0, 17.0];
/** Height of the planted bank against the east side of the ring, and its width: [top, metres]. */
const bank = (f) => { const g = f > 14 ? f - 28 : f, z = Math.abs(g) / 3.75; return z >= 1 ? null : [9.2 - 7.6 * z * z, 15.5 - 5 * z]; };

function outside(out, detail) {
  const cuts = CUTS[detail];
  const L = stretch(W1, W0 + 28, cuts), G = -4;
  shell(out, 'concrete', L, [[2, 0, 9.9], [2, 0, RIM], [2, -0.35, RIM]], CONC);
  shell(out, 'concrete', L, [[2, 0, 9.9], [2, -7.5, 8]], CONC2, true);
  shell(out, 'shade', L, detail > 1 ? [[2, -7.5, G], [2, -7.5, 3.4], [2, -7.5, 8, CONC2, 'concrete']] : [[2, -7.5, G], [2, -7.5, 8]], rgb('55524d'));
  for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) gable(out, 'concrete', p, [[2, -7.5, G], [2, 0, G], [2, 0, RIM], [2, -7.5, 9.6]], s, CONC);
  if (detail) {
    // Columns under the rim, about 5.5 m apart near by.
    const n = pick(detail, 0, 1, 3, 5), w = pick(detail, 0, 2, 1.3, 1.15);
    for (let k = W1; k < W0 + 28; k++) for (const i of range(n)) {
      const f = k + (i + 0.5) / n, p = node(f), b = bank(f % 28);
      if (b && b[0] > 7.6) continue;
      const [x, , z] = on(p, [2, -1.1, 0]);
      bar(out, 'concrete', [x, G, z], [x, 9.65, z], w, PALE, detail > 2 ? 6 : 4);
      if (detail > 2) { const q = on(p, [2, -7.4, 8.05]); bar(out, 'concrete', [x, 9.3, z], [q[0], 7.7, q[2]], 0.7, CONC2); }
    }
  }
  const B = stretch(28 - 3.75, 28 + 3.75, CUTS[detail]);
  const T = (p, k) => { const [t, w] = bank(p.f % 28) ?? [1.6, 10.5]; return on(p, [2, 0.02 + w * k, k ? (k > 0.99 ? -2.2 : t * 0.42) : t]); };
  for (let i = 0; i + 1 < B.length; i++) for (const [a, b, c] of [[0, 0.55, EARTH], [0.55, 1, dim(EARTH, 1.08)]]) {
    const q = [T(B[i], a), T(B[i + 1], a), T(B[i + 1], b), T(B[i], b)];
    face(out, 'bank', [q[0], q[1], q[2]], UP, c);
    face(out, 'bank', [q[0], q[2], q[3]], UP, c);
  }
  for (const [p, s] of [[B[0], -1], [B[B.length - 1], 1]]) face(out, 'bank', [T(p, 0), T(p, 0.55), T(p, 1), on(p, [2, 0.02, -2.2])], [-p.u[1] * s, 0, p.u[0] * s], EARTH);
}

// ------------------------------------------------------------------------------------- the field

const DIGIT = {
  0: [[0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 1, 1], [0, 0, 0, 1]], 1: [[0.5, 0, 0.5, 1]], 2: [[0, 1, 1, 1], [1, 0.5, 1, 1], [0, 0.5, 1, 0.5], [0, 0, 0, 0.5], [0, 0, 1, 0]],
  3: [[0, 1, 1, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5], [0, 0, 1, 0]], 4: [[0, 0.5, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], 5: [[0, 1, 1, 1], [0, 0.5, 0, 1], [0, 0.5, 1, 0.5], [1, 0, 1, 0.5], [0, 0, 1, 0]],
};
function field(out, detail) {
  const L = stretch(0, 28, pick(detail, [], [0], [0, 0.5], [0, 0.25, 0.5, 0.75])).slice(1),
    base = detail ? L : range(20).map((i) => node((i * 28) / 20)),
    y = PIT;
  if (!detail) return face(out, 'turf', base.map((p) => on(p, [0.02, 0, y])), UP, TURF);
  face(out, 'mark', L.map((p) => on(p, [0.02, 0, y])), UP, rgb('a7a49b'));
  const T = L.map((p) => { const [x, z] = at(p, 0); return [x * 0.89, y + 0.08, z * 0.985]; });
  face(out, 'turf', T, UP, TURF);
  const R = (a, b, c, d, h, color, slot = 'mark') => face(out, slot, [[a, y + h, b], [a, y + h, d], [c, y + h, d], [c, y + h, b]], UP, color);
  const [hx, hz] = [24.4, 54.86];
  if (detail > 1) for (const i of range(10)) if (i % 2) R(-hx, -45.72 + i * 9.144, hx, -45.72 + (i + 1) * 9.144, 0.12, TURF2, 'turf');
  for (const s of [-1, 1]) R(-hx, s > 0 ? 45.72 : -hz, hx, s > 0 ? hz : -45.72, 0.12, rgb('3f6f5c'), 'turf');
  const w = pick(detail, 0, 0.3, 0.16, 0.1);
  for (const s of [-1, 1]) {
    R(s * hx - w * 3, -hz - 0.5, s * hx + w * 3, hz + 0.5, 0.17, LINE);
    R(-hx, s * hz - w * 3, hx, s * hz + w * 3, 0.17, LINE);
  }
  const step = detail > 1 ? 4.572 : 9.144;
  for (const i of range(Math.round(91.44 / step) + 1)) R(-hx, -45.72 + i * step - w, hx, -45.72 + i * step + w, 0.17, LINE);
  if (detail < 2) return;
  // The hedge along both sides of the grass, in front of the first row.
  for (const s of [0, 14]) {
    const H = (p, k, h) => { const [x, z] = at(p, 0); return [x * k, y + h, z * 0.985]; }, M = stretch(s - 2.2, s + 2.2, [0, 0.25, 0.5, 0.75].slice(0, detail > 2 ? 4 : 1));
    for (let i = 0; i + 1 < M.length; i++) {
      const [p, q] = [M[i], M[i + 1]], n = [-p.u[0], 0, -p.u[1]];
      face(out, 'bank', [H(p, 0.895, 0), H(q, 0.895, 0), H(q, 0.895, 1.1), H(p, 0.895, 1.1)], n, HEDGE);
      face(out, 'bank', [H(p, 0.895, 1.1), H(q, 0.895, 1.1), H(q, 0.915, 1.1), H(p, 0.915, 1.1)], UP, dim(HEDGE, 1.2));
      face(out, 'bank', [H(p, 0.915, 0), H(q, 0.915, 0), H(q, 0.915, 1.1), H(p, 0.915, 1.1)], n.map((v) => -v), HEDGE);
    }
  }
  for (const s of [-1, 1]) {
    const G = (x, h) => [x, y + h, s * hz], r = detail > 2 ? 0.16 : 0.24, C = rgb('e2c63e');
    bar(out, 'mark', [0, y, s * (hz + 2)], [0, y + 3.05, s * (hz + 2)], r * 1.4, C);
    bar(out, 'mark', [0, y + 3.05, s * (hz + 2)], [0, y + 3.05, s * hz], r, C);
    bar(out, 'mark', G(-2.9, 3.05), G(2.9, 3.05), r, C);
    for (const x of [-2.82, 2.82]) bar(out, 'mark', G(x, 3.05), G(x, 13.7), r, C);
  }
  if (detail > 2) for (const i of range(9)) for (const s of [-1, 1]) for (const [k, c] of [...String((5 - Math.abs(i - 4)) * 10)].entries()) for (const [a, b, e, f] of DIGIT[c]) {
    const q = (g, h) => [s * (15.4 - h * 1.8), -36.576 + i * 9.144 - s * (g * 1.1 - 0.55 + (k ? 0.75 : -0.75))], [x0, z0] = q(a, b), [x1, z1] = q(e, f);
    R(Math.min(x0, x1) - 0.12, Math.min(z0, z1) - 0.12, Math.max(x0, x1) + 0.12, Math.max(z0, z1) + 0.12, 0.17, LINE);
  }
}

// ------------------------------------------------------------------------------------- the pavilion on the west rim

function pavilion(out, detail) {
  const cuts = CUTS[detail], [C0, C1] = [13, 15];
  const back = 11.4, near = detail > 1;
  for (const [a, b, mid] of [[W0, C0, false], [C0, C1, true], [C1, W1, false]]) {
    const L = stretch(a, b, cuts), top = mid ? 30.2 : 26.6, dark = [GLASS, 'glass'];
    // Two open terraces, the suites and, over the middle, the press floor: white fronts, dark glass set back between them.
    const front = near
      ? [[2, -1.2, 10.6], [2, -1.2, 13.2], [2, 2.6, 13.2], [2, 2.6, 16.5, ...dark], [2, -0.7, 16.5], [2, -0.7, 17.9], [2, 2.6, 17.9], [2, 2.6, 21.1, ...dark], [2, -0.2, 21.1], [2, -0.2, 22.5], [2, 1.3, 22.5], [2, 1.3, 25.5, ...dark], [2, -1, 25.5], [2, -1, 26.6]]
      : [[2, -1.2, 10.6], [2, -1.2, 13.2], [2, 0, 13.2], [2, 0, 16.5, ...dark], [2, -0.6, 16.5], [2, -0.6, 17.9], [2, 0, 17.9], [2, 0, 21.1, ...dark], [2, -0.6, 22.5], [2, 0, 25.5, ...dark], [2, -1, 25.5], [2, -1, 26.6]];
    const far = [[2, -1.2, 10.6], [2, -1.2, 13.2], [2, 0, 21.1, ...dark], [2, 0, 26.6]];
    const upper = near ? [[2, 0.8, 26.6], [2, 0.8, 29.2, ...dark], [2, -0.8, 29.2], [2, -0.8, 30.2]] : [[2, -1, 29.2, ...dark], [2, -1, 30.2]];
    shell(out, 'white', L, [...(detail ? front : far), ...(mid ? upper : []), [2, back, top, rgb('dddcd8'), 'roof']], WHITE, true);
    shell(out, 'concrete', L, [[2, back, -4], [2, back, top]], PALE);
    if (detail) shell(out, 'glass', L, [[2, back + 0.12, 5.2], [2, back + 0.12, 7.6]], GLASS);
    if (near) for (const [y, Y] of [[10.6, 12.4], [15.4, 17.2], [20.2, 22]]) shell(out, 'glass', L, [[2, back + 0.12, y], [2, back + 0.12, Y]], GLASS);
    if (near) {
      const n = Math.round((b - a) * (detail > 2 ? 5 : 2.5));
      for (const i of range(n)) {
        const p = node(a + ((b - a) * (i + 0.5)) / n), w = detail > 2 ? 0.16 : 0.28, k = [-p.u[0], 0, -p.u[1]];
        const strip = (m, y, Y, dir, tint, e = w) => face(out, 'white', [on(p, [2, m, y], -e), on(p, [2, m, y], e), on(p, [2, m, Y], e), on(p, [2, m, Y], -e)], dir, tint);
        for (const [m, y, Y] of [[2.45, 13.2, 16.5], [2.45, 17.9, 21.1], [1.15, 22.5, 25.5], ...(mid ? [[0.65, 26.6, 29.2]] : [])]) strip(m, y, Y, k, dim(WHITE, 0.85));
        strip(back + 0.22, 4.6, 24.6, k.map((v) => -v), WHITE, w * 3.2);
      }
    }
  }
  // Ends: white walls with a panel of blue-grey mesh toward the street.
  for (const [f, s] of [[W0, -1], [W1, 1]]) {
    const p = node(f), t = [-p.u[1] * s, 0, p.u[0] * s];
    gable(out, 'white', p, [[2, -1.2, 10.6], [2, -1.2, 13.2], [2, -0.4, 26.6], [2, back, 26.6], [2, back, -4], [2, -7.5, -4], [2, -7.5, 9.6]], s, WHITE);
    if (detail) { const e = s * -0.15, M = (m, y) => on(p, [2, m, y], e); face(out, 'mark', [M(5.4, 1), M(back - 0.6, 1), M(back - 0.6, 24.6), M(5.4, 24.6)], t, MESH); }
  }
  for (const [f, s] of [[C0, -1], [C1, 1]]) gable(out, 'white', node(f), [[2, -0.8, 26.4], [2, -0.8, 30.2], [2, back, 30.2], [2, back, 26.4]], s, WHITE);
  // Lift block and stair towers behind.
  const box = (x0, z0, x1, z1, y, tint = PALE, G = -4) => extrude(out, 'concrete', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G, y, tint, { topSlot: 'roof', topColor: rgb('d8d7d2') });
  box(-135.8, -11.5, -109, 13.2, 26.6);
  box(-132.4, -5.2, -109, 6.6, 30.2, WHITE, 26.5);
  if (!detail) return;
  box(-118.6, -31.2, -106, -11.4, 26.55);
  for (const [z, Z] of [[-37, -31], [31, 37.5]]) box(-116.9, z, -104, Z, 22.8);
  box(-116.9, 13.1, -108, 31.2, 26.55);
  const F = facade([-135.8, -11.5], [0, 1]);
  const pane = (u0, u1, y0, y1) => face(out, 'glass', [F.P(u0, y0, 0.12), F.P(u1, y0, 0.12), F.P(u1, y1, 0.12), F.P(u0, y1, 0.12)], [-1, 0, 0], GLASS);
  for (const [a, b] of near ? [[2.6, 8.2], [9.2, 15.5], [16.5, 22.1]] : [[2.6, 22.1]]) for (const [y, Y] of [[-0.6, 3.6], [5.4, 24]]) pane(a, b, y, Y);
  if (near) for (const y of [9.6, 14, 18.4]) face(out, 'white', [F.P(2, y, 0.24), F.P(22.7, y, 0.24), F.P(22.7, y + 0.7, 0.24), F.P(2, y + 0.7, 0.24)], [-1, 0, 0], WHITE);
}

// ------------------------------------------------------------------------------------- signs, boards and lamps

/** The sign's script, drawn as pen strokes: [x, y] in capitals' heights. */
const PEN = {
  Rose: [[[0.15, 0], [0.3, 0.5], [0.42, 1]], [[0.02, 0.72], [0.12, 0.92], [0.42, 1.02], [0.72, 0.98], [0.8, 0.8], [0.66, 0.6], [0.36, 0.5]], [[0.36, 0.5], [0.56, 0.14], [0.76, 0], [0.98, 0.12]], [[1.26, 0.52], [1.08, 0.42], [1.02, 0.18], [1.14, 0.01], [1.34, 0.06], [1.44, 0.3], [1.36, 0.5], [1.26, 0.52]], [[1.44, 0.34], [1.62, 0.36], [1.78, 0.54]], [[1.78, 0.54], [1.86, 0.24], [1.78, 0.02], [1.58, 0.05]], [[1.8, 0.04], [2.0, 0.12], [2.24, 0.36], [2.26, 0.52], [2.1, 0.5], [2.02, 0.24], [2.12, 0.02], [2.36, 0.06], [2.56, 0.26]]],
  Bowl: [[[0.12, 0.02], [0.28, 0.5], [0.4, 1]], [[0.0, 0.74], [0.14, 0.94], [0.44, 1.02], [0.74, 0.94], [0.74, 0.72], [0.36, 0.54]], [[0.36, 0.54], [0.72, 0.46], [0.8, 0.24], [0.6, 0.02], [0.3, -0.02], [0.02, 0.1]], [[1.24, 0.52], [1.06, 0.42], [1.0, 0.18], [1.12, 0.01], [1.32, 0.06], [1.42, 0.3], [1.34, 0.5], [1.24, 0.52]], [[1.4, 0.4], [1.6, 0.52], [1.6, 0.16], [1.72, 0.01], [1.9, 0.14], [2.0, 0.5], [2.0, 0.14], [2.12, 0.01], [2.3, 0.16], [2.4, 0.5], [2.6, 0.42]], [[2.6, 0.42], [2.84, 0.7], [2.94, 0.98], [2.82, 1.0], [2.72, 0.6], [2.72, 0.14], [2.86, 0], [3.06, 0.16]]],
};
function pen(out, F, strokes, u, y, size, w, d, color) {
  for (const s of strokes) for (let i = 0; i + 1 < s.length; i++) {
    const [[a, b], [c, e]] = [s[i], s[i + 1]].map(([p, q]) => [u + p * size, y + q * size]),
      l = Math.hypot(c - a, e - b), [tx, ty] = [((c - a) / l) * w, ((e - b) / l) * w];
    face(out, 'mark', [[a - tx - ty, b - ty + tx], [a - tx + ty, b - ty - tx], [c + tx + ty, e + ty - tx], [c + tx - ty, e + ty + tx]].map(([p, q]) => F.P(p, q, d + i * 0.004)), [F.normal[0], 0, F.normal[1]], color);
  }
}
const petal = (out, F, u, y, r, d, color, n = 7) => face(out, 'mark', range(n).map((i) => F.P(u + Math.cos((i / n) * 2 * Math.PI) * r, y + Math.sin((i / n) * 2 * Math.PI) * r * 0.9, d)), [F.normal[0], 0, F.normal[1]], color);

function signs(out, detail) {
  // Over the south gate: the white board, stepped up in the middle under a strip of red tiles.
  const F = facade([1.1, 133.2], [1, 0]);
  fbox(out, 'white', F, -12.2, 12.2, 10.2, 17.4, -1, 0, WHITE, { bottom: true });
  fbox(out, 'white', F, -5.8, 5.8, 17.3, 19.4, -1, 0, WHITE);
  if (detail) {
    for (const s of [-1, 1]) fbox(out, 'white', F, s > 0 ? 12.1 : -17.6, s > 0 ? 17.6 : -12.1, 12.9, 17.4, -1.6, -0.5, WHITE, { bottom: true });
    const [a, b] = [19.4, 20.3];
    face(out, 'mark', [F.P(-6.1, a, 0.3), F.P(6.1, a, 0.3), F.P(6.1, b, -2.6), F.P(-6.1, b, -2.6)], UP, TILE);
    face(out, 'white', [F.P(-6.1, a - 0.3, -2.6), F.P(6.1, a - 0.3, -2.6), F.P(6.1, b, -2.6), F.P(-6.1, b, -2.6)], [0, 0, -1], WHITE);
    for (const s of [-1, 1]) face(out, 'white', [F.P(s * 6.1, a, 0.3), F.P(s * 6.1, b, -2.6), F.P(s * 6.1, a - 0.2, -2.6)], [s, 0, 0], WHITE);
    face(out, 'white', [F.P(-1.5, 19.3, 0.36), F.P(1.5, 19.3, 0.36), F.P(0, 20.7, 0.36)], [0, 0, 1], WHITE);
    for (const s of [-1, 1]) face(out, 'mark', [F.P(s * 1.7, 19.3, 0.4), F.P(0, 20.8, 0.4), F.P(0, 20.8, -2.4)], UP, dim(TILE, 0.9));
    const w = detail > 2 ? 0.14 : 0.22;
    pen(out, F, PEN.Rose, -10.6, 11.7, 3, w, 0.08, SCRIPT);
    pen(out, F, PEN.Bowl, 0.9, 11.7, 3, w, 0.08, SCRIPT);
    if (detail > 1) {
      pen(out, F, [[[-3.6, 15.5], [-1.6, 15.2], [0.6, 15.9], [2.4, 17]], [[-0.6, 15.5], [-1.2, 16.4]]], 0, 0, 1, 0.1, 0.08, HEDGE);
      for (const [u, y] of [[-0.4, 15.2], [0.7, 16.5], [-2.2, 15.9]]) petal(out, F, u, y, 0.55, 0.16, HEDGE, 5);
      petal(out, F, 3.1, 17.3, 1.25, 0.2, RED, 9);
      petal(out, F, 3.2, 17.5, 0.65, 0.27, dim(RED, 0.75), 6);
      petal(out, F, -1.3, 16.8, 0.6, 0.2, RED, 6);
    }
  } else fbox(out, 'mark', F, -10, 10, 12, 14.4, -0.1, 0.1, rgb('9fb0a4'));
  // Plain white panels on the south rim, the big screen and the low ones beside it on the north rim.
  const panel = (f, w, y, Y, t, slot, color) => { const p = node(f), [x, , z] = on(p, [2, -0.6, 0]); fbox(out, slot, facade([x, z], [-p.u[1], p.u[0]]), -w / 2, w / 2, y, Y, -t / 2, t / 2, color, { bottom: true }); };
  if (detail) for (const f of [5.05, 8.95]) panel(f, 8, 12.7, 16.5, 0.8, 'white', WHITE);
  const N = facade([-13.4, -133], [1, 0]);
  fbox(out, 'shade', N, 0, 24.6, 13.6, 24.6, -2.2, 0, DARK, { bottom: true });
  if (!detail) return;
  fbox(out, 'glass', N, 1, 23.6, 14.4, 23.8, -0.1, 0.12, rgb('2b3238'));
  for (const u of detail > 1 ? [2, 8.9, 15.7, 22.6] : [4, 20.6]) bar(out, 'shade', N.P(u, 1, -1.1), N.P(u, 13.8, -1.1), detail > 1 ? 0.6 : 1, DARK, detail > 1 ? 4 : 3);
  for (const f of [19.35, 19.8, 22.2, 22.65]) panel(f, 7.4, 13.3, 16.6, 1, 'shade', DARK);
}

/** Floodlight masts, where the aerial photograph shows them or their shadows. */
function masts(out, detail) {
  if (!detail) return;
  for (const [x, z] of [[114, -39], [115, 33], [86, -96], [-69, 104.5]]) {
    const k = Math.hypot(x, z), F = facade([x, z], [z / k, -x / k]), r = detail > 2 ? 0.7 : 1;
    bar(out, 'mark', [x, -3, z], [x, 36.6, z], r, rgb('a9aeae'), detail > 2 ? 6 : 3);
    if (detail < 2) { fbox(out, 'mark', F, -3.4, 3.4, 35, 38.4, -0.4, 0.4, LAMP, { bottom: true }); continue; }
    for (const y of [35.2, 36.7, 38.2]) {
      fbox(out, 'mark', F, -3.6, 3.6, y - 0.12, y + 0.12, -0.15, 0.15, rgb('8b9090'), { bottom: true });
      for (const i of range(detail > 2 ? 6 : 3)) { const w = detail > 2 ? 0.42 : 0.9, u = -3.6 + (7.2 * (i + 0.5)) / (detail > 2 ? 6 : 3); fbox(out, 'mark', F, u - w, u + w, y + 0.12, y + 1, -0.35, 0.35, LAMP); }
    }
    bar(out, 'mark', [x, 36, z], [x, 38.4, z], 0.4, rgb('8b9090'), 3);
  }
}

function build(out, detail) {
  field(out, detail);
  stands(out, detail);
  outside(out, detail);
  pavilion(out, detail);
  signs(out, detail);
  masts(out, detail);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles, bowl: true, ground: ['bank', 'turf'] }), { over: ['shade', 'concrete', 'white', 'glass', 'roof', 'seats', 'turf', 'mark'] }));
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

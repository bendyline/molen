/**
 * The Cathedral of Our Lady of the Angels, Los Angeles (Rafael Moneo, 2002): a folded mass of adobe-colored concrete with hardly a right
 * angle, its roof a valley between two raised sides, two chapels' towers standing out at the flanks, and over the plaza a wide canopy with
 * the glass lantern that holds the cross. North of it stands the campanile, on Temple Street the wall of bells over the lower gate.
 *
 * Frame (footprint.json): +Z looks south-east over the plaza, +X to the freeway; -X is Temple Street, -Z Grand Avenue. Y = 0 is 117.0 m, the
 * ground before the church; Grand Avenue lies two metres higher, the lower gate three metres deeper.
 * Heights: the public lidar survey of 2016, given here as metres over 108.94 m (`L`), as they were read; `y()` turns them into the model's.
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
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const PAINT = ['roof', 'mark', 'paving', 'shade'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const ADOBE = rgb('dcbb98'),
  ADOBE2 = rgb('d2b08c'),
  RIB = rgb('a98a6b'),
  SOFFIT = rgb('d8b792'),
  ROOF = rgb('74767a'),
  ROOF2 = rgb('666a6d'),
  LOUVRE = rgb('6b6e73'),
  LOUVRE2 = rgb('3f4247'),
  GLASS = rgb('46565a'),
  LEAD = rgb('2f3538'),
  CROSS = rgb('e6dcc4'),
  DARK = rgb('272523'),
  PAVE = rgb('cdab88'),
  PAVE2 = rgb('b4947a'),
  STEPS = rgb('9a948b'),
  BRONZE = rgb('5d7466'),
  GREEN = rgb('55683c');
const L0 = 8.06,
  DEEP = -4;
const y = (L) => L - L0;
/** A point given as [x, z, L]. */
const P = ([x, z, L]) => [x, y(L), z];

/** Outward normal of the wall from p to q for a ring that runs with the mass on its left seen from above. */
const outOf = (p, q) => { const [dx, dz] = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(dx, dz); return [-dz / l, 0, dx / l]; };

/**
 * A wall from p to q, each [x, z, top L], down to `foot` (model metres). `ribs` metres apart, shadowed lines run along it as the boards of the
 * formwork do on the building's side walls.
 */
function wall(out, p, q, foot, { color = ADOBE, ribs = 0, detail = 0, from = -Infinity, slot = 'concrete' } = {}) {
  const n = outOf(p, q), A = [p[0], p[1]], B = [q[0], q[1]], [a, b] = [y(p[2]), y(q[2])];
  if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 0.05) return;
  face(out, slot, [[A[0], foot, A[1]], [B[0], foot, B[1]], [B[0], b, B[1]], [A[0], a, A[1]]], n, color);
  if (!ribs || detail < 2) return;
  const step = detail > 2 ? ribs : ribs * 2, h = detail > 2 ? 0.1 : 0.17, d = 0.05, base = Math.max(foot, from);
  for (let v = Math.ceil((base + 0.3) / step) * step; v < Math.max(a, b) - 0.3; v += step) {
    // The rib ends where the sloping top cuts it.
    let [s, e] = [0, 1];
    if (a < v + 0.25) s = (v + 0.25 - a) / (b - a);
    if (b < v + 0.25) e = (v + 0.25 - a) / (b - a);
    if (e - s < 0.04) continue;
    const at = (k, u) => [A[0] + (B[0] - A[0]) * k + n[0] * d, u, A[1] + (B[1] - A[1]) * k + n[2] * d];
    face(out, 'mark', [at(s, v - h), at(e, v - h), at(e, v), at(s, v)], n, RIB);
  }
}
/** A closed block over a ring of [x, z, top L]. */
function block(out, ring, foot, opts = {}) {
  const r = area(ring) > 0 ? ring.slice().reverse() : ring;
  r.forEach((p, i) => { if (!opts.skip?.includes(ring.indexOf(p))) wall(out, p, r[(i + 1) % r.length], foot, opts); });
  if (opts.roof !== null) roof(out, ring, opts.roof ?? ROOF);
}
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
/** A roof over a convex ring, split in triangles where it is not plane. */
function roof(out, ring, color, slot = 'roof') {
  for (let i = 1; i + 1 < ring.length; i++) face(out, slot, [ring[0], ring[i], ring[i + 1]].map(P), UP, color);
}
/** A flat panel on the wall from p to q: `u` metres along, heights in L, `d` metres proud. */
function panel(out, slot, p, q, u0, u1, a, b, d, color, top1 = b) {
  const n = outOf(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), at = (u, L) => [p[0] + ((q[0] - p[0]) * u) / l + n[0] * d, y(L), p[1] + ((q[1] - p[1]) * u) / l + n[2] * d];
  face(out, slot, [at(u0, a), at(u1, a), at(u1, top1), at(u0, b)], n, color);
}

// ------------------------------------------------------------------------------------- the church

const A = [-28.7, -37.3, 39.7],
  B = [-22.8, 9.5, 39.7],
  C = [-12.4, 31.5, 40.1],
  D = [-11.6, 36.8, 40.6],
  E = [-6.4, 38.3, 41],
  F = [-4.3, 46.5, 41.6],
  G = [32.8, 29.3, 41.5],
  H = [26.4, 18.2, 39.8],
  I = [26.3, -5.8, 39.6],
  J = [8.7, -40.3, 39.6],
  K = [4.6, -41.4, 32.8],
  M = [2, -48.3, 32.7],
  V1 = [-11.6, -43.3, 32.5],
  V2 = [-12.2, 5.8, 35.4],
  V3 = [-12, 17.5, 37.7],
  V4 = [0, 17.5, 37.2],
  V5 = [13, 17.5, 38.2],
  V6 = [16.4, -5, 34.8],
  V7 = [-4, -40, 32.6];
/** Along the canopy's edge from F to G, `d` metres behind it. */
const EDGE = (u, d, L) => { const [dx, dz] = [G[0] - F[0], G[1] - F[1]], l = Math.hypot(dx, dz); return [F[0] + (dx * u + dz * d) / l, F[1] + (dz * u - dx * d) / l, L]; };

function nave(out, detail) {
  const rib = { ribs: 1.35, detail };
  // The roof: a valley between the raised sides, climbing to the edge over the plaza.
  roof(out, [A, V1, V2, B], ROOF2);
  roof(out, [V1, M, K, V7, V6, V5, V4, V3, V2], ROOF);
  roof(out, [V7, J, I, V6], ROOF2);
  roof(out, [V5, V6, I, H, G], ROOF);
  roof(out, [V4, V5, G, F], ROOF);
  roof(out, [V3, V4, F, E, D, C], ROOF);
  roof(out, [V2, V3, C, [-13.4, 12, 37]], ROOF);
  // Walls round by the south-west: Grand Avenue's gable, Temple Street, the corner to the plaza.
  wall(out, V1, A, DEEP, rib);
  wall(out, M, V1, DEEP, rib);
  wall(out, K, M, DEEP, rib);
  face(out, 'concrete', [J, V7, [...K.slice(0, 2), 32.7]].map(P), [0, 0, -1], ADOBE);
  wall(out, J, K, DEEP, rib);
  wall(out, A, B, DEEP, { color: ADOBE2 });
  wall(out, I, J, DEEP, { color: ADOBE2 });
  wall(out, C, D, DEEP, rib);
  wall(out, D, E, DEEP, rib);
  wall(out, E, F, DEEP, rib);
  if (detail > 1) panel(out, 'glass', C, D, 0.5, 2.2, 17.5, 38.6, 0.09, LEAD);
  // Sunscreens of dark slats over the alabaster windows of both long sides.
  const screen = (p, q, low, u0, u1) => {
    if (!detail) return panel(out, 'shade', p, q, u0, u1, low, 39.3, 0.12, LOUVRE);
    const n = pick(detail, 0, 5, 9, 14), N = outOf(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const at = (u, L, d) => [p[0] + ((q[0] - p[0]) * u) / l + N[0] * d, y(L), p[1] + ((q[1] - p[1]) * u) / l + N[2] * d];
    for (const i of range(n)) {
      const [a, b] = [low + ((39.5 - low) * i) / n, low + ((39.5 - low) * (i + 1)) / n];
      face(out, 'shade', [at(u0, a, 0.25), at(u1, a, 0.25), at(u1, b, 1.15), at(u0, b, 1.15)], [N[0], -0.3, N[2]], LOUVRE);
      face(out, 'shade', [at(u0, b, 1.15), at(u1, b, 1.15), at(u1, b, 0.25), at(u0, b, 0.25)], [0, i + 1 < n ? 1 : 1, 0], i + 1 < n ? LOUVRE2 : ROOF);
      if (detail > 1) for (const [u, s] of [[u0, -1], [u1, 1]]) face(out, 'shade', [at(u, a, 0.25), at(u, b, 1.15), at(u, b, 0.25)], [N[2] * -s, 0, N[0] * s], LOUVRE2);
    }
  };
  screen(A, B, 18.2, 0.4, 46.6);
  screen(I, J, 17.4, 0.8, 38);
}

/** The chapel towers at the flanks: roofs falling outward from a high inner edge. */
function flanks(out, detail) {
  const rib = { ribs: 1.35, detail };
  const W = [[-22.8, 10, 40], [-18.8, 34.6, 40.2], [-8.9, 28.6, 46.1], [-13.8, 5.4, 46.2]];
  block(out, W, DEEP, { ...rib, roof: ROOF2 });
  const X = [[16.6, -6, 46.9], [26, 18.4, 47], [40.6, 14.6, 39.8], [31.6, -4.2, 39.9]];
  block(out, X, DEEP, { ...rib, roof: ROOF2 });
  if (detail < 1) return;
  // Slits: one lit by alabaster toward the plaza on the west tower, dark glass where the towers part from the front.
  panel(out, 'mark', W[1], W[2], 2.6, 3.4, 22, 37, 0.1, CROSS);
  panel(out, 'glass', W[1], W[2], 9.6, 11.3, 17.6, 41, 0.1, LEAD);
  panel(out, 'glass', X[1], X[2], 0.5, 1.8, 16, 41, 0.1, LEAD);
}

/** The front over the plaza: a flat wall at the left, a fold behind it under the canopy, and the lantern with the cross. */
function front(out, detail) {
  const TOP = 40.7;
  const at = (u, d, L) => EDGE(u, d, L), edge = (u) => 41.6 - (0.1 * u) / 41;
  const wallTo = (p, q, color, opts = {}) => wall(out, p, q, DEEP, { color, ...opts });
  const f1 = 16.4, P1 = at(f1, 0, TOP), P2 = at(f1 + 0.9, 4.6, 36), P3 = at(38.6, 7.2, 35.6);
  const flat = (a, b, c, d) => face(out, 'concrete', [at(a, 0, c), at(b, 0, c), at(b, 0, d ?? edge(b)), at(a, 0, d ?? edge(a))].map(P), outOf(F, G), ADOBE);
  if (detail < 1) flat(0, f1, L0 + DEEP);
  else {
    // A deep opening at the corner, dark glass standing back in it.
    const [a, b, lo, back] = [1.3, 5.6, 31.4, 2.6], n = outOf(F, G);
    flat(0, a, L0 + DEEP);
    flat(b, f1, L0 + DEEP);
    flat(a, b, L0 + DEEP, lo);
    face(out, 'concrete', [at(a, 0, lo), at(b, 0, lo), at(b, back, lo + 1.6), at(a, back, lo + 1.6)].map(P), UP, SOFFIT);
    face(out, 'concrete', [at(a, 0, lo), at(a, back, lo + 1.6), at(a, back, 41.2), at(a, 0, 41.2)].map(P), [n[2], 0, -n[0]], ADOBE2);
    face(out, 'concrete', [at(b, 0, lo), at(b, back, lo + 1.6), at(b, back, 41.2), at(b, 0, 41.2)].map(P), [-n[2], 0, n[0]], ADOBE2);
    face(out, 'glass', [at(a, back, lo + 1.5), at(b, back, lo + 1.5), at(b, back, 41.3), at(a, back, 41.3)].map(P), n, GLASS);
    flat(a, b, 41, null);
    face(out, 'concrete', [at(a, 0, 41), at(b, 0, 41), at(b, back, 41), at(a, back, 41)].map(P), [0, -1, 0], SOFFIT);
    if (detail > 1) for (const i of range(5)) face(out, 'mark', [at(a, back - 0.08, 34.2 + i * 1.6), at(b, back - 0.08, 34.2 + i * 1.6), at(b, back - 0.08, 34.36 + i * 1.6), at(a, back - 0.08, 34.36 + i * 1.6)].map(P), n, LEAD);
    if (detail > 2) for (const i of range(3)) { const u = a + ((b - a) * (i + 1)) / 4; face(out, 'mark', [at(u - 0.07, back - 0.1, 33), at(u + 0.07, back - 0.1, 33), at(u + 0.07, back - 0.1, 41), at(u - 0.07, back - 0.1, 41)].map(P), n, LEAD); }
    // Joints of the big concrete lifts.
    if (detail > 1) for (const v of [13, 17.6, 22.2, 26.8, 31.4]) panel(out, 'mark', F, G, v > 31 ? b + 0.1 : 0.1, f1 - 0.1, v - 0.06, v + 0.06, 0.04, RIB);
  }
  wallTo([...P1.slice(0, 2), 40.7], P2, ADOBE2);
  wallTo(P2, P3, ADOBE2);
  wallTo(P3, H, ADOBE2);
  if (detail > 1) for (const v of [13, 17.6, 22.2, 26.8, 31.4]) panel(out, 'mark', P2, P3, 0.1, 21, v - 0.06, v + 0.06, 0.04, RIB);
  // The canopy: a thin edge, its underside running back and down to the wall.
  const e1 = at(41, 0, 40.7), n = outOf(F, G);
  face(out, 'concrete', [at(f1, 0, 40.7), e1, G, at(f1, 0, edge(f1))].map(P), n, ADOBE);
  const down = (r) => { for (let i = 1; i + 1 < r.length; i++) face(out, 'concrete', [r[0], r[i], r[i + 1]].map(P), [n[0] * 0.6, -1, n[2] * 0.6], SOFFIT); };
  down([P2, P3, e1, P1]);
  down([P3, [H[0], H[1], 38.9], e1]);
  face(out, 'concrete', [e1, [H[0], H[1], 38.9], H, G].map(P), [0.87, 0, -0.5], ADOBE);
  // The lantern: a box of dark glass hung through the canopy.
  const [u0, u1, bk, lo, hi] = [19.2, 28.6, 16, 26.6, 43.6], N = -0.5;
  const q = (u, d, L) => P(at(u, d, L));
  const Z = [n[2], 0, -n[0]];
  face(out, 'glass', [q(u0, N, lo), q(u1, N, lo), q(u1, N, hi), q(u0, N, hi)], n, GLASS);
  face(out, 'glass', [q(u0, N, lo), q(u0, 7, lo), q(u0, bk, 39.4), q(u0, N, hi)], Z.map((v) => -v), dim(GLASS, 0.85));
  face(out, 'glass', [q(u1, N, lo), q(u1, 7, lo), q(u1, bk, 39.4), q(u1, N, hi)], Z, dim(GLASS, 0.85));
  face(out, 'glass', [q(u0, N, lo), q(u1, N, lo), q(u1, 7, lo), q(u0, 7, lo)], [0, -1, 0], LEAD);
  face(out, 'roof', [q(u0, N, hi), q(u1, N, hi), q(u1, bk, 39.4), q(u0, bk, 39.4)], UP, rgb('8d9a98'));
  if (!detail) return;
  const strip = (a, b, c, d, color, m = 0.12) => face(out, 'mark', [q(a, N - m, c), q(b, N - m, c), q(b, N - m, d), q(a, N - m, d)], n, color);
  const mid = (u0 + u1) / 2;
  strip(mid - 0.55, mid + 0.55, lo, hi, CROSS);
  strip(u0, u1, hi - 3.3, hi - 2.4, CROSS, 0.14);
  if (detail < 2) return;
  const w = detail > 2 ? 0.07 : 0.12;
  for (const v of range(6)) strip(u0, u1, lo + 0.1 + v * 2.3, lo + 0.1 + v * 2.3 + 2 * w, LEAD, 0.06);
  for (const s of [0, 1.5, 3, 6.3, 7.8, 9.2]) strip(u0 + s, u0 + s + 2 * w, lo, hi, LEAD, 0.08);
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const dir = Z.map((v) => v * s), o = u + s * 0.06;
    for (const v of range(6)) { const c = lo + 0.1 + v * 2.3; face(out, 'mark', [q(o, N, c), q(o, 6.6, c), q(o, 6.6, c + 2 * w), q(o, N, c + 2 * w)], dir, LEAD); }
    for (const d of [0.9, 2.6, 4.3]) face(out, 'mark', [q(o, d, lo), q(o, d + 2 * w, lo), q(o, d + 2 * w, 41), q(o, d, 41)], dir, LEAD);
  }
}

/** The low parts round the foot of the church. */
function low(out, detail) {
  const rib = { ribs: 1.35, detail }, tops = (r, L) => r.map(([x, z]) => [x, z, L]);
  const PALE = { ...rib, roof: rgb('b8ada0') };
  if (!detail) {
    block(out, tops([[-33.6, -47.4], [-1.6, -54.6], [2, -48.3], [-28.7, -37.3]], 24), DEEP, PALE);
    block(out, tops([[-33, -37], [-28.7, -37.3], [-18.8, 34.6], [-19.4, 38.2], [-28.3, 38.6]], 17.45), DEEP, PALE);
    block(out, tops([[29, 17], [40.6, 14.6], [51.5, 36.2], [46, 47], [38.6, 28.5]], 15.6), DEEP, PALE);
    return;
  }
  // Grand Avenue: a tall block, a lower one at the corner with a dark window and a recessed door.
  block(out, tops([[-18.6, -50.9], [-1.6, -54.6], [2, -48.3], [-17.2, -41.3]], 27), DEEP, { roof: rgb('b8ada0'), color: ADOBE });
  const S = tops([[-33.8, -47.5], [-18.6, -50.9], [-17.2, -41.3], [-28.7, -37.3], [-33.2, -36.6]], 20.5);
  block(out, S, DEEP, PALE);
  roof(out, tops([[-24.5, -49], [-19.6, -50], [-18.8, -44.4], [-23.8, -43.4]], 20.56), DARK, 'shade');
  const dark = (p, q, u0, u1, a, b, slot = 'shade', c = DARK) => panel(out, slot, p, q, u0, u1, a, b, 0.09, c);
  dark(S[4], S[0], 5.6, 10, 11.6, 17.4, 'glass', LEAD);
  // Temple Street: the long low wall of the ambulatory, and the great door toward the plaza.
  const T = tops([[-33.2, -36.6], [-28.7, -37.3], [-22.8, 9.5], [-18.8, 34.6], [-19.4, 38.2], [-28.3, 38.7]], 17.45);
  block(out, T, DEEP, PALE);
  dark(T[0], T[5], 1.5, 5, 9.4, 14, 'shade');
  if (detail > 1) for (const u of [20, 34, 48, 62]) dark(T[0], T[5], u, u + 3.2, 14.2, 15.4, 'glass', LEAD);
  // A dark portal in a plain frame.
  dark(T[5], T[4], 1.1, 8.1, L0 - 0.4, 15.8);
  if (detail > 1) {
    const F0 = [T[5], T[4]];
    for (const [a, b, c, d] of [[0.8, 1.1, L0 - 0.4, 16.1], [8.1, 8.4, L0 - 0.4, 16.1], [1.1, 8.1, 15.8, 16.1]]) panel(out, 'mark', ...F0, a, b, c, d, 0.16, ADOBE2);
    panel(out, 'mark', ...F0, 1.1, 8.1, 12.8, 13, 0.14, rgb('6b5236'));
    for (const u of [2.9, 4.6, 6.3]) panel(out, 'mark', ...F0, u - 0.06, u + 0.06, L0 - 0.4, 12.8, 0.14, rgb('6b5236'));
  }
  // The garden side and the wing with offices, café and shop by the plaza.
  block(out, tops([[2, -48.3], [1.8, -53.9], [12.8, -53.9], [12.8, -37.2], [8.7, -40.3], [4.6, -41.4]], 16.5), DEEP, PALE);
  block(out, tops([[12.8, -53.9], [19.5, -53.9], [19.4, -38.3], [12.8, -37.2]], 13.4), DEEP, PALE);
  block(out, tops([[8.7, -40.3], [12.8, -37.2], [16.8, -35.6], [31.8, -4.6], [26.3, -5.8]], 16.5), DEEP, PALE);
  const Q = tops([[29, 17.2], [40.6, 14.6], [51.5, 36.2], [46, 47], [38.6, 28.5], [37, 24.5], [28.5, 25.4]], 15.6);
  block(out, Q.slice(0, 3).concat([Q[4], Q[5], Q[6]]), DEEP, PALE);
  block(out, [Q[2], Q[3], Q[4]], DEEP, PALE);
  const R = tops([[26, 26], [28.5, 25.4], [37, 24.5], [38.6, 28.5], [36.5, 32.1], [23.4, 39.7], [20.6, 33.4]], 13.2);
  block(out, R, DEEP, PALE);
  for (const u of [2.5, 9]) dark(R[5], R[4], u, u + 2.2, 9.4, 11.8);
  dark(Q[3], Q[4], 3, 13, 8.2, 12.2);
}

/** The campanile: a tapering shaft with an open belfry under a sloping top. */
function campanile(out, detail) {
  const S = [[30.6, -56.6, 53.2], [42.4, -56.7, 53.4], [44.1, -45.4, 56], [38.4, -41.6, 56]], r = area(S) > 0 ? S.slice().reverse() : S;
  block(out, S, DEEP - 2.5, { ribs: 2.7, detail, roof: ADOBE2 });
  extrude(out, 'concrete', [[41, -57], [43.8, -57], [44.6, -48.5], [41, -48.5]], DEEP - 2.5, y(20.2), ADOBE);
  if (!detail) return;
  const w = r.indexOf(S[0]) > r.indexOf(S[3]) || r.indexOf(S[3]) === 3 ? [S[3], S[0]] : [S[0], S[3]];
  const long = outOf(S[0], S[3])[0] < 0 ? [S[0], S[3]] : w, end = outOf(S[3], S[2])[2] > 0 ? [S[3], S[2]] : [S[2], S[3]];
  for (const [[p, q], u0, u1, a, b, b1] of [[long, 1.6, 11.6, 41.6, 51.8, 53.4], [end, 1.2, 5.6, 43, 53.6, 53.6]]) {
    panel(out, 'shade', p, q, u0, u1, a, b, 0.08, DARK, b1);
    if (detail < 2) continue;
    // Bells on their beams.
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = outOf(p, q), F0 = facade([p[0], p[1]], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    if (F0.normal[0] * n[0] + F0.normal[1] * n[2] < 0) continue;
    for (const L of [44.4, 47.4, 50.4]) {
      fbox(out, 'mark', F0, u0, u1, y(L), y(L) + 0.3, 0.1, 0.3, rgb('5a5148'), { bottom: true });
      if (detail > 2) for (let u = u0 + 1.1; u < u1 - 0.6; u += 1.9) fbox(out, 'mark', F0, u - 0.42, u + 0.42, y(L) - 1.05, y(L) - 0.05, 0.1, 0.32, BRONZE, { bottom: true });
    }
  }
  if (detail > 1) { const [x, z] = [32.4, -55.6], t = y(53.4); bar(out, 'mark', [x, t - 0.3, z], [x, t + 4.4, z], 0.2, rgb('8a7d63')); bar(out, 'mark', [x - 1.1, t + 3, z], [x + 1.1, t + 3, z], 0.2, rgb('8a7d63')); }
}

// ------------------------------------------------------------------------------------- the plaza

/** The plaza falls gently away from the church. */
const lawnless = (z) => 0.4 - (1.35 * (z - 36)) / 55;
function plaza(out, detail) {
  const at = (x, z, h = 0) => [x, lawnless(z) + h, z];
  const R = [[-30, 38], [-30, 91], [59.6, 91], [51.4, 36], [20, 27]];
  const top = (r, color, h = 0, slot = 'paving') => { for (let i = 1; i + 1 < r.length; i++) face(out, slot, [r[0], r[i], r[i + 1]].map(([x, z]) => at(x, z, h)), UP, color); };
  top(R, PAVE);
  const side = (p, q, dir) => face(out, 'concrete', [[p[0], -7, p[1]], [q[0], -7, q[1]], at(...q), at(...p)], dir, ADOBE2);
  side(R[0], R[1], [-1, 0, 0]);
  side(R[1], R[2], [0, 0, 1]);
  side(R[2], R[3], [1, 0, 0]);
  // The glazed walk along the freeway.
  const W = [[51.6, 45], [57, 45], [66, 111], [59.6, 111]].map(([x, z]) => [x, z, 10.55]);
  block(out, W, -7.5, { roof: rgb('b8ada0'), color: ADOBE });
  if (!detail) return;
  for (const i of range(detail > 1 ? 8 : 1)) { const l = detail > 1 ? 8.1 : 65, r = area(W) > 0 ? [W[2], W[1]] : [W[1], W[2]]; panel(out, 'glass', ...r, 0.8 + i * 8.2, 0.8 + i * 8.2 + l - 0.7, 7, 9.9, 0.1, rgb('6f8a86')); }
  // The wall of bells on Temple Street, over the gates to the lower court.
  const G0 = facade([-28.1, 94], [0, 1]), G1 = facade([-26.7, 118.6], [0, -1]);
  const wallBox = (u0, u1, a, b) => fbox(out, 'concrete', G0, u0, u1, a, b, -1.4, 0, ADOBE, { bottom: true });
  const gates = [[11, 15.4], [16.4, 20.8]], [p0, p1, q0, q1] = [12.2, 19.8, y(10.7), y(13.6)];
  wallBox(0, 9, -7, y(12));
  if (detail < 2) { wallBox(9, 24.6, -7, y(14.35)); }
  else {
    wallBox(9, 11, -7, y(14.35));
    wallBox(15.4, 16.4, -7, y(7.2));
    wallBox(20.8, 24.6, -7, y(14.35));
    wallBox(11, 20.8, y(7.2), q0);
    wallBox(11, p0, q0, q1);
    wallBox(p1, 20.8, q0, q1);
    wallBox(11, 20.8, q1, y(14.35));
    for (const F0 of [G0, G1]) for (const [a, b] of gates) { const [u0, u1] = F0 === G0 ? [a, b] : [24.6 - b, 24.6 - a]; face(out, 'shade', [F0.P(u0, -6, -0.6), F0.P(u1, -6, -0.6), F0.P(u1, y(7.2), -0.6), F0.P(u0, y(7.2), -0.6)], [F0.normal[0], 0, F0.normal[1]], rgb('6d645a')); }
    // Three rows of bells in the opening.
    for (const [i, L] of [13.3, 12.3, 11.4].entries()) {
      fbox(out, 'mark', G0, p0, p1, y(L), y(L) + 0.14, -0.85, -0.65, rgb('474b4c'), { bottom: true });
      const n = detail > 2 ? [7, 8, 9][i] : 4;
      for (const k of range(n)) { const u = p0 + 0.45 + ((p1 - p0 - 0.9) * k) / (n - 1), w = i ? 0.24 : 0.3; fbox(out, 'mark', G0, u - w, u + w, y(L) - (i ? 0.55 : 0.7), y(L), -0.95, -0.55, BRONZE, { bottom: true }); }
    }
    const X = (u0, u1, a, b) => face(out, 'mark', [G0.P(u0, a, 0.07), G0.P(u1, a, 0.07), G0.P(u1, b, 0.07), G0.P(u0, b, 0.07)], [G0.normal[0], 0, G0.normal[1]], CROSS);
    X(15.75, 16.15, y(8.1), y(10.2));
    X(15.1, 16.8, y(9.2), y(9.6));
  }
  // Steps down from the plaza to the lower court.
  const n = pick(detail, 0, 1, 4, 8), [z0, z1] = [91, 95.4], [h0, h1] = [lawnless(91), -3.1];
  for (const i of range(n)) { const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n], h = h0 + ((h1 - h0) * (i + 1)) / (n + 1); extrude(out, 'paving', [[-25, a - 0.05], [-1, a - 0.05], [-1, b], [-25, b]], -7, h, STEPS); }
  // The arbor along the street and planters.
  const roofAt = 2.3;
  for (const [a, b] of [[71.4, 78], [81, 91]]) {
    fbox(out, 'concrete', facade([-30, b], [1, 0]), 0, 8, roofAt, roofAt + 0.35, -(b - a), 0, ADOBE, { bottom: true });
    if (detail > 1) for (const x of [-29.4, -22.8]) for (const z of [a + 0.7, (a + b) / 2, b - 0.7]) extrude(out, 'concrete', [[x - 0.35, z - 0.35], [x + 0.35, z - 0.35], [x + 0.35, z + 0.35], [x - 0.35, z + 0.35]], -2, roofAt, ADOBE2, { top: false });
  }
  if (detail > 1) {
    for (const [x, z, w, d] of [[-13.4, 64, 2.2, 6], [-4, 73, 3.4, 3], [44, 64, 4.4, 4.4], [30, 66, 1, 1], [36, 76, 1, 1], [16, 80, 1, 1], [26, 82, 1, 1], [6, 58, 1, 1], [-20, 60, 1, 1]]) {
      const g = lawnless(z);
      extrude(out, 'concrete', [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]], g - 0.3, g + 0.6, ADOBE, { topSlot: 'paving', topColor: GREEN });
    }
    // Joints of the paving.
    const k = 0.09;
    const line = (r) => top(r, PAVE2, 0.05, 'mark');
    for (let x = -24; x < 50; x += detail > 2 ? 8 : 16) line([[x - k, 48], [x + k, 48], [x + k, 90.8], [x - k, 90.8]]);
    for (let z = 50; z < 90; z += detail > 2 ? 8 : 16) line([[-29.6, z - k], [50, z - k], [50, z + k], [-29.6, z + k]]);
  }
}

function build(out, detail) {
  nave(out, detail);
  flanks(out, detail);
  front(out, detail);
  low(out, detail);
  campanile(out, detail);
  plaza(out, detail);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'paving', 'glass', 'shade', 'mark'] }));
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

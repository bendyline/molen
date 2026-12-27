/**
 * Kauffman Stadium, Kansas City: the Royals' ballpark of 1973 (Kivett and Myers), sunk into its plaza: the sweeping upper deck that tapers to points
 * beyond both foul poles, its white roof with floodlights on the inner edge, the crown on the score board, the fountains and pools in the outfield,
 * and the lower buildings, ramps, gates and outfield plaza of the 2009 renewal.
 *
 * Frame (footprint.json): origin at home plate, -Z to center field, +X to right field. Y = 0 is the plaza at the main concourse (270.5 m); the
 * grass lies at -9.85 in a hole cut into the ground, and the outfield plaza at +0.7.
 * Plan: every curve is a chain of points for one half, mirrored; a node is a direction from a point behind the mound (degrees from the seats
 * behind home plate round to center field) and reads its distance to each curve. Plan and heights come from an open lidar survey of 2020.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

// ------------------------------------------------------------------------------------- vocabulary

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
/** Points from a to b in n steps. */
const seg = (a, b, n) => range(n + 1).map((i) => lerp(a, b, i / n));
/** A flat truss between two chords given as point lists of equal length. */
function lattice(out, slot, A, B, w, color, { web = w * 0.6, posts = true, zig = true, a = true, b = true, n = 4, alt = 0 } = {}) {
  for (let i = 0; i + 1 < A.length; i++) {
    if (a) bar(out, slot, A[i], A[i + 1], w, color, n);
    if (b) bar(out, slot, B[i], B[i + 1], w, color, n);
    if (zig) bar(out, slot, (i + alt) % 2 ? A[i] : B[i], (i + alt) % 2 ? B[i + 1] : A[i + 1], web, color, 3);
  }
  if (posts) for (const i of range(A.length)) bar(out, slot, A[i], B[i], web, color, 3);
}
/** Plan paths round the pitch: `p` a point, `u` the way out, `k` a tag; counterclockwise from above. */
const line = (a, b, u, n, k, last = false) => range(n + (last ? 1 : 0)).map((i) => ({ p: lerp(a, b, i / n), u, k }));
/** A corner round [x, z], from `from` to `to` degrees measured from +Z toward +X. */
const arc = (c, from, to, n, k, last = false, r = 1) =>
  range(n + (last ? 1 : 0)).map((i) => {
    const t = (from + ((to - from) * i) / n) * RAD;
    return { p: c, u: [Math.sin(t) * r, Math.cos(t) * r], k, t: t / RAD };
  });

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const PAINT = ['green', 'seats', 'turf', 'mark', 'roof', 'shade'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const CONC = rgb('b9b09f'),
  CONC2 = rgb('a79e8d'),
  FLOOR = rgb('b4afa5'),
  PANEL = rgb('a8957a'),
  WHITE = rgb('e4e6e4'),
  STEEL = rgb('dadddb'),
  SEAT = rgb('3b465a'),
  SEAT2 = rgb('46536a'),
  BLUE = rgb('2c3f6e'),
  GREEN = rgb('2f5a49'),
  GREEN2 = rgb('3b6b57'),
  ROCK = rgb('5b534b'),
  WATER = rgb('6f98a0'),
  JET = rgb('eef4f6'),
  TURF = rgb('4b8040'),
  TURF2 = rgb('568c49'),
  CLAY = rgb('a8694c'),
  DARK = rgb('2f3336'),
  GLASS = rgb('4c626c'),
  GOLD = rgb('c2a262'),
  SCREEN = rgb('1d2836'),
  POLE = rgb('e3c23f');
const PIT = -9.85,
  LAP = 0.7;

// ------------------------------------------------------------------------------------- plan

const CZ = -45;
/** One half of each curve, from behind home plate round to center field: [x, z] or [x, z, y]. */
const CURVES = {
  field: [[0, 17], [8, 16], [14, 12.5], [22, 5], [31, -9], [42.5, -24.4], [50.6, -36.4], [61, -53.7], [69.5, -69.5], [71.2, -73], [71.2, -82], [69.5, -84.5], [62.5, -94], [55.5, -101.3], [45, -108], [30, -115.5], [13.6, -123], [5, -127.2], [0, -127.4]],
  aisle: [[0, 32.5], [23, 28], [38, 17.5], [49.5, 2.5], [57, -9], [64.5, -21.5], [73.5, -36], [80.5, -53.7], [83.5, -68], [83.5, -80], [78, -88], [69, -97.6], [59.5, -105.5], [50, -112]],
  top: [[0, 49], [20, 45.5], [39, 35], [54, 18], [70, -7], [84, -32], [94, -55], [97, -72], [96, -84], [90, -92.5], [78, -105], [67.5, -118], [61.4, -123.5], [45, -135.5], [27, -143], [14, -146.5], [0, -148]],
  deck: [[0, 41], [10.3, 40.6], [20.7, 36.5], [31, 29.7], [40, 20.5], [49.4, 8.4], [56.3, -3], [64.4, -17], [73.6, -33], [82.8, -46.8], [89.7, -57.7], [97.1, -69.8]],
  rim: [[0, 75.3, 31.2], [19.5, 72.8, 31.2], [34.5, 68, 31.1], [49.4, 60, 31], [57.5, 53, 30.8], [69, 39.4, 30.4], [77, 26.8, 30], [82.8, 16.4, 29.2], [86.2, 6, 28], [89.7, -4.3, 26.4], [93, -18, 24.3], [95.4, -27, 22], [97, -38.7, 19.6], [98.3, -50, 16.4], [98.5, -61, 12.9], [97.8, -69.8, 9.9]],
  roof: [[0, 61], [15, 59.9], [30, 55], [42.5, 47], [50.6, 38.3], [58.6, 26.8], [65.5, 14], [70, 6.4], [73.2, -0.6], [75.6, -7.5], [77.2, -18], [80, -33]],
  outer: [[0, 103.3], [20.7, 100.5], [34.5, 94.8], [46, 88.9], [50, 85.2], [48.5, 68], [57.5, 61.8], [64.4, 55.5], [69, 51], [78, 39.8], [83.3, 38.8], [90.8, 25.6], [94.3, 17.6], [98.9, 5], [102.3, -6.5], [106.3, -22.6], [108.6, -35], [108, -45.6], [100.6, -56.6]],
  inset: [[0, 97.5], [10.3, 97], [14, 92.3], [33.3, 84.8], [39.7, 88.6], [50, 80]],
};
const RIDE = Object.fromEntries(Object.entries(CURVES).map(([k, P]) => [k, P.map(([x, z, y]) => ({ x, z, y, a: Math.atan2(x, z - CZ) / RAD }))]));
function reach(name, a) {
  const P = RIDE[name], q = Math.abs(a);
  let i = 0;
  while (i < P.length - 2 && P[i + 1].a < q) i++;
  const [A, B] = [P[i], P[i + 1]], [s, c] = [Math.sin(q * RAD), Math.cos(q * RAD)], [ex, ez] = [B.x - A.x, B.z - A.z];
  const r = (A.x * ez - (A.z - CZ) * ex) / (s * ez - c * ex), t = Math.abs(ex) > Math.abs(ez) ? (r * s - A.x) / ex : (r * c + CZ - A.z) / ez;
  return { r, y: A.y === undefined ? 0 : A.y + (B.y - A.y) * Math.max(0, Math.min(1, t)) };
}
const node = (a) => {
  const p = { a, u: [Math.sin(a * RAD), Math.cos(a * RAD)] };
  for (const k in CURVES) { const e = reach(k, a); p[k] = e.r; p[`${k}Y`] = e.y; }
  return p;
};
const at = (p, r, y, e = 0) => [p.u[0] * r + p.u[1] * e, y, CZ + p.u[1] * r - p.u[0] * e];
const [NOTCH, NOTCH2, LEVEL, ROOF, BLOCK, TIP, PEN, PEN2, EYE] = [21, 23.3, 56.2, 58.5, 96.8, 104.2, 122.3, 138.6, 171.5];
/** Directions of one half between two breaks, about `step` degrees apart. */
/** Far off, breaks that lie close together are taken as one. */
const FAR = new Map([[21, 23.3], [58.5, 56.2], [96.8, 104.2], [122.3, 138.6], [171.5, 180]]);
const ANGLES = [21, 16, 5.5, 3.2].map((step) => {
  const S = step > 20 ? [0, NOTCH2, LEVEL, TIP, PEN2, 180] : [0, NOTCH, NOTCH2, LEVEL, ROOF, BLOCK, TIP, PEN, PEN2, EYE, 180];
  return S.slice(1).flatMap((b, i) => { const n = Math.max(1, Math.round((b - S[i]) / step)); return range(n).map((k) => S[i] + ((b - S[i]) * k) / n); }).concat(180);
});
/** Nodes from `a` to `b` on one side (`s` = 1 right, -1 left), or both sides together when a = 0. */
const span = (detail, a, b, s = 0) => {
  if (!detail) [a, b] = [FAR.get(a) ?? a, FAR.get(b) ?? b];
  const A = ANGLES[detail].filter((q) => q >= a - 1e-6 && q <= b + 1e-6);
  return (s ? A.map((q) => q * s) : [...A.slice(1).reverse().map((q) => -q), ...A]).map(node);
};
/** Lofts [distance, height, color?, slot?] (functions of the node) along the nodes; `dir` = [away from the field, up] is the way it faces. */
function loft(out, slot, L, profile, color, dir) {
  for (let i = 0; i + 1 < L.length; i++) {
    const [p, q] = [L[i], L[i + 1]], m = [p.u[0] + q.u[0], p.u[1] + q.u[1]].map((v) => (v / 2) * dir[0]), D = [m[0], dir[1], m[1]];
    let [a, b] = profile[0](p).concat(profile[0](q)).reduce((s, v, k) => (s[k >> 1].push(v), s), [[], []]);
    for (const f of profile.slice(1)) {
      const [r, y, tint = color, own = slot] = f(p), [r2, y2] = f(q);
      const P = [at(p, ...a), at(q, ...b), at(q, r2, y2), at(p, r, y)];
      a = [r, y];
      b = [r2, y2];
      const v = P.slice(1).map((e) => e.map((x, j) => x - P[0][j])), det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
      if (Math.abs(det) < 2e-3) face(out, own, P, D, tint);
      else { face(out, own, [P[0], P[1], P[2]], D, tint); face(out, own, [P[0], P[2], P[3]], D, tint); }
    }
  }
}
/** The end of a sector: a flat outline of [distance, height] at one node, looking `s` along the ring. */
const gable = (out, slot, p, outline, s, color) => face(out, slot, outline.map(([r, y]) => at(p, r, y)), [p.u[1] * s, 0, -p.u[0] * s], color);
/** Rows of seats between two functions of the node, with pale aisles. */
function rows(out, L, detail, from, to, n, aisles = 0) {
  const N = pick(detail, 1, 1, Math.max(2, Math.round(n / 2)), n), S = [(p) => from(p)];
  const f = (p, t) => { const [a, b] = [from(p), to(p)]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  if (N === 1) S.push((p) => to(p));
  else for (const i of range(N)) S.push((p) => [f(p, i / N)[0], f(p, (i + 1) / N)[1], dim(SEAT, 0.85)], (p) => [f(p, (i + 1) / N)[0], f(p, (i + 1) / N)[1], i % 2 ? SEAT : SEAT2]);
  loft(out, 'seats', L, S, SEAT, [-0.6, 1]);
  if (aisles) for (const [i, p] of L.entries()) if (i % aisles === 0 && i && i < L.length - 1) {
    const [a, b] = [f(p, 0.01), f(p, 1 - 1 / N)], h = (b[1] - a[1]) / (N - 1 || 1) + 0.12, w = detail > 2 ? 0.45 : 0.7;
    face(out, 'mark', [at(p, a[0], a[1] + h, -w), at(p, a[0], a[1] + h, w), at(p, b[0], b[1] + h, w), at(p, b[0], b[1] + h, -w)], UP, FLOOR);
  }
}
/** Two edges of points joined into a thin canopy on posts, with stands under it. */
function canopy(out, detail, I, O, y, body, posts = 1) {
  const n = I.length - 1, step = detail > 1 ? 1 : 3, t = 0.5;
  for (let i = 0; i < n; i += step) {
    const j = Math.min(n, i + step), P = (e, h) => [e[0], h, e[1]], R = [I[i], I[j], O[j], O[i]];
    face(out, 'roof', R.map((e) => P(e, y)), UP, WHITE);
    face(out, 'roof', R.map((e) => P(e, y - t)), [0, -1, 0], STEEL);
    const mid = [0, 1].map((k) => (I[i][k] + I[j][k] - O[i][k] - O[j][k]) / 2);
    for (const [a, b, s] of [[I[i], I[j], 1], [O[i], O[j], -1]]) face(out, 'roof', [P(a, y - t), P(b, y - t), P(b, y), P(a, y)], [mid[0] * s, 0, mid[1] * s], WHITE);
    if (body) {
      const B = [body[0], body[1]].map((f) => [lerp(I[i], O[i], f), lerp(I[j], O[j], f)]);
      for (const [[a, b], s] of [[B[0], 1], [B[1], -1]]) {
        face(out, 'concrete', [P(a, -1.2), P(b, -1.2), P(b, y - t), P(a, y - t)], [mid[0] * s, 0, mid[1] * s], CONC);
        if (detail > 1) { const o = [0, 1].map((k) => (mid[k] / Math.hypot(...mid)) * 0.08 * s), q = (f, h) => { const e = lerp(a, b, f); return [e[0] + o[0], h, e[1] + o[1]]; }; face(out, 'shade', [q(0.14, 1), q(0.86, 1), q(0.86, 3), q(0.14, 3)], [mid[0] * s, 0, mid[1] * s], DARK); }
      }
      for (const [k, s] of [[i, -1], [j, 1]]) if ((k === 0 && s < 0) || k === n) { const [a, b] = [lerp(I[k], O[k], body[0]), lerp(I[k], O[k], body[1])]; face(out, 'concrete', [P(a, -1.2), P(b, -1.2), P(b, y - t), P(a, y - t)], [(I[j][0] - I[i][0]) * s, 0, (I[j][1] - I[i][1]) * s], CONC); }
    }
  }
  for (const k of [0, n]) { const m = k ? n - 1 : 1; face(out, 'roof', [[I[k][0], y - t, I[k][1]], [O[k][0], y - t, O[k][1]], [O[k][0], y, O[k][1]], [I[k][0], y, I[k][1]]], [I[k][0] - I[m][0], 0, I[k][1] - I[m][1]], WHITE); }
  if (detail > 1 && posts) for (const i of range(n + 1)) for (const f of body ? [0.12] : [0.15, 0.85]) { const e = lerp(I[i], O[i], f), r = detail > 2 ? 0.28 : 0.4; bar(out, 'mark', [e[0], -1, e[1]], [e[0], y - t, e[1]], r, STEEL, detail > 2 ? 4 : 3); }
}

// ------------------------------------------------------------------------------------- the field

function field(out, detail) {
  const L = span(detail, 0, 180).slice(1), R = (f, y) => L.map((p) => at(p, p.field - f, y));
  const ring = (pts, color) => { for (const [i, a] of pts.entries()) face(out, 'turf', [[0, a[1], CZ], a, pts[(i + 1) % pts.length]], UP, color); };
  ring(R(0, PIT), detail ? CLAY : TURF);
  if (!detail) return;
  ring(R(4.6, PIT + 0.06), TURF);
  if (detail > 1) {
    // Mown bands.
    const grass = R(4.9, 0), edge = (z) => { let x = 0; for (const [i, a] of grass.entries()) { const b = grass[i + 1]; if (b && a[0] > 0 && (a[2] - z) * (b[2] - z) <= 0 && a[2] !== b[2]) x = Math.max(x, a[0] + ((b[0] - a[0]) * (z - a[2])) / (b[2] - a[2])); } return x - 0.2; };
    for (const i of range(8)) { const [z, Z] = [-51 - i * 9, -55.5 - i * 9], [a, b] = [edge(z), edge(Z)]; if (Z > -122 && a > 3 && b > 3) face(out, 'turf', [[-a, PIT + 0.1, z], [a, PIT + 0.1, z], [b, PIT + 0.1, Z], [-b, PIT + 0.1, Z]], UP, TURF2); }
  }
  const hx = 0.5, P = (x, z, h) => [x + hx, PIT + h, z], disc = (x, z, r, h, color, n) => face(out, 'turf', range(n).map((i) => P(x + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI), h)), UP, color);
  const n = pick(detail, 0, 6, 10, 16), arc = range(n + 1).map((i) => { const t = (-18.2 - (143.6 * i) / n) * RAD; return P(28.96 * Math.cos(t), -18.44 + 28.96 * Math.sin(t), 0.14); });
  face(out, 'turf', [P(0, 1.6, 0.14), ...arc], UP, CLAY);
  const c = 4.2, g = [[0, -2.4], [17, -19.4], [0, -36.4], [-17, -19.4]];
  face(out, 'turf', g.flatMap((p, i) => { const [a, b] = [g[(i + 3) % 4], g[(i + 1) % 4]], l = 24.04; return [lerp(p, a, c / l), lerp(p, b, c / l)]; }).map(([x, z]) => P(x, z, 0.19)), UP, TURF);
  if (detail < 2) return;
  disc(0, -18.44, 2.74, 0.34, CLAY, detail > 2 ? 12 : 8);
  disc(0, 0, 3.96, 0.24, CLAY, detail > 2 ? 14 : 8);
  const w = detail > 2 ? 0.12 : 0.22, k = Math.SQRT1_2 * w;
  for (const s of [-1, 1]) face(out, 'mark', [P(s * (1 - k), -1 - k, 0.27), P(s * (1 + k), -1 + k, 0.27), P(s * (69.6 + k), -69.6 + k, 0.27), P(s * (69.6 - k), -69.6 - k, 0.27)], UP, WHITE);
  for (const [x, z] of [[19.4, -19.4], [0, -38.8], [-19.4, -19.4]]) face(out, 'mark', [P(x, z + 0.4, 0.3), P(x + 0.4, z, 0.3), P(x, z - 0.4, 0.3), P(x - 0.4, z, 0.3)], UP, WHITE);
  for (const s of [-1, 1]) bar(out, 'mark', [s * 71.4, PIT, -72.6], [s * 71.4, PIT + 13, -72.6], detail > 2 ? 0.3 : 0.45, POLE, 4);
}

// ------------------------------------------------------------------------------------- the stands

const soffit = (p, r) => 7.3 + ((p.rimY - 2.3 - 7.3) * (r - p.deck)) / Math.max(0.6, p.rim - p.deck);
/** Where a floor at height y meets the underside of the upper deck. */
const under = (p, y) => Math.min(p.rim - 0.05, p.deck + ((p.rim - p.deck) * (y - 7.3)) / (p.rimY - 9.6));

function stands(out, detail) {
  if (!detail) return farStands(out);
  const low = span(detail, 0, PEN), F = (p) => p.field;
  // Field wall, two tiers with a walk between them, and the concourse behind.
  loft(out, 'green', low, [(p) => [F(p), PIT - 0.3], (p) => [F(p), -8.6], (p) => [F(p) + 0.4, -8.6]], GREEN, [-1, 0.2]);
  rows(out, low, detail, (p) => [F(p) + 0.4, -8.7], (p) => [p.aisle, -4.8], 10, detail > 2 ? 2 : detail);
  loft(out, 'concrete', low, [(p) => [p.aisle, -4.8], (p) => [p.aisle + 2.6, -4.8, FLOOR], (p) => [p.aisle + 2.6, -2.9, CONC2]], CONC2, [-0.6, 1]);
  rows(out, low, detail, (p) => [p.aisle + 2.6, -2.9], (p) => [p.top, 0.12], 8, detail > 2 ? 2 : detail);
  const end = (p) => Math.max(p.top + 4, Math.abs(p.a) < BLOCK + 0.1 ? p.outer - 0.3 : p.top + 4);
  loft(out, 'concrete', low, [(p) => [p.top, 0.12], (p) => [end(p), 0.12]], FLOOR, [0, 1]);
  if (detail > 1) for (const s of [-1, 1]) {
    const L = span(detail, 24, 62, s);
    loft(out, 'shade', L, [(p) => [F(p) - 0.12, PIT], (p) => [F(p) - 0.12, -8.75]], DARK, [-1, 0]);
    loft(out, 'mark', L, [(p) => [F(p) - 0.5, -8.75], (p) => [F(p) - 0.5, -8.3], (p) => [F(p) + 3.2, -7.45]], BLUE, [-0.4, 1]);
  }
  // Upper deck: front, rows, rim and underside.
  const up = span(detail, 0, TIP);
  loft(out, 'concrete', up, [(p) => [p.deck, 7.3], (p) => [p.deck, 8], (p) => [p.deck, 9, BLUE, 'mark'], (p) => [p.deck + 0.4, 9]], CONC, [-1, 0.2]);
  const back = (p) => Math.max(p.deck + 0.5, p.rim - 0.5);
  rows(out, up, detail, (p) => [p.deck + 0.4, 8.2], (p) => [back(p), p.rimY - 1], 14, detail > 2 ? 2 : detail);
  loft(out, 'concrete', up, [(p) => [back(p), p.rimY - 1], (p) => [back(p), p.rimY], (p) => [p.rim, p.rimY]], CONC, [-0.6, 1]);
  loft(out, 'concrete', up, [(p) => [p.rim, p.rimY], (p) => [p.rim + 0.12, p.rimY - 2.3]], CONC, [1, 0]);
  loft(out, 'concrete', up, [(p) => [p.rim + 0.12, p.rimY - 2.3], (p) => [p.deck, 7.3]], CONC2, [0.3, -1]);
  // The levels between the two decks: open concourse, boxes behind a low front, windows.
  const mid = span(detail, 0, BLOCK), W = (p) => p.top + 1.5, cap = (p) => soffit(p, W(p));
  loft(out, 'shade', mid, [(p) => [W(p), 0.1], (p) => [W(p), 3.4]], DARK, [-1, 0]);
  loft(out, 'glass', mid, [(p) => [W(p), 3.4], (p) => [W(p), Math.max(4, cap(p))]], GLASS, [-1, 0]);
  const J = (p) => Math.min(W(p) - 0.6, p.deck + 3.2);
  if (detail) loft(out, 'concrete', mid, [(p) => [W(p), 3.4], (p) => [J(p), 3.4, CONC2], (p) => [J(p), 4.7, BLUE, 'mark'], (p) => [J(p) + 0.3, 4.7], (p) => [W(p), 5.9, SEAT, 'seats']], CONC2, [-1, 0.1]);
  if (detail > 1) for (const [i, p] of mid.entries()) if (i % 2 === 0) for (const y of [0.1]) bar(out, 'concrete', at(p, p.top + 0.6, y), at(p, p.top + 0.6, Math.min(3.5, cap(p))), detail > 2 ? 0.8 : 1, CONC, 4);
  if (detail) {
    const box = span(detail, 0, detail > 2 ? 11 : 12), Q = (p) => p.deck - 0.25;
    if (box.length > 1) {
      loft(out, 'mark', box, [(p) => [Q(p), 4.9], (p) => [Q(p), 5.5], (p) => [Q(p), 7.1, GLASS, 'glass'], (p) => [Q(p), 8.05]], STEEL, [-1, 0]);
      loft(out, 'mark', box, [(p) => [Q(p), 4.9], (p) => [J(p), 4.9]], STEEL, [0, -1]);
      for (const [p, s] of [[box[0], -1], [box[box.length - 1], 1]]) gable(out, 'mark', p, [[Q(p), 4.9], [J(p), 4.9], [J(p), 8.05], [Q(p), 8.05]], s, STEEL);
    }
  }
  roof(out, detail);
}

/** The same from far off: one rake for each deck. */
function farStands(out) {
  const low = span(0, 0, PEN), up = span(0, 0, TIP), W = (p) => p.top + 1.5;
  loft(out, 'seats', low, [(p) => [p.field, PIT], (p) => [p.top, 0.1]], SEAT, [-0.6, 1]);
  loft(out, 'concrete', low, [(p) => [p.top, 0.1], (p) => [p.top + 5, 0.1]], FLOOR, [0, 1]);
  loft(out, 'shade', up, [(p) => [W(p), 0], (p) => [W(p), Math.max(4, soffit(p, W(p)))]], DARK, [-1, 0]);
  loft(out, 'concrete', up, [(p) => [p.rim, p.rimY], (p) => [p.rim, p.rimY - 2.3], (p) => [p.deck, 7.3, CONC2]], CONC, [1, -0.9]);
  loft(out, 'seats', up, [(p) => [p.deck, 7.3], (p) => [p.deck, 9, BLUE, 'mark'], (p) => [Math.max(p.deck + 0.4, p.rim - 0.1), p.rimY]], SEAT, [-0.6, 1]);
  const L = span(0, 0, ROOF);
  loft(out, 'roof', L, [(p) => [p.roof, 35.6], (p) => [p.rim + 0.2, p.rimY + 1.1]], WHITE, [0, 1]);
  loft(out, 'roof', L, [(p) => [p.rim + 0.2, p.rimY + 1.1], (p) => [p.rim, p.rimY]], WHITE, [1, 0]);
  loft(out, 'roof', L, [(p) => [p.roof, 35], (p) => [p.rim, p.rimY]], rgb('8d9190'), [0, -1]);
  for (const s of [-1, 1]) for (const d of [-1, 1]) loft(out, 'mark', [28, 56, 81].map((a) => node(a * s)), [(p) => [p.roof + d * 0.3, 36.9], (p) => [p.roof + d * 0.3, 39.2]], STEEL, [d, 0]);
}

function roof(out, detail) {
  const L = span(detail, 0, ROOF), I = (p) => p.roof, E = (p) => p.rim + 0.25, H = (p) => p.rimY + 1.1;
  loft(out, 'roof', L, [(p) => [I(p), 36], (p) => [E(p), H(p)]], WHITE, [0, 1]);
  loft(out, 'roof', L, [(p) => [I(p), 34.7], (p) => [p.rim - 0.5, p.rimY + 0.05]], rgb('8d9190'), [0, -1]);
  loft(out, 'roof', L, [(p) => [I(p), 34.7], (p) => [I(p), 36]], STEEL, [-1, 0]);
  loft(out, 'roof', L, [(p) => [E(p), p.rimY + 0.05], (p) => [E(p), H(p)]], STEEL, [1, 0]);
  for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) gable(out, 'roof', p, [[I(p), 34.7], [E(p), p.rimY + 0.05], [E(p), H(p)], [I(p), 36]], s, WHITE);
  if (detail > 2) for (const [i, p] of L.entries()) if (i % 2 === 0) face(out, 'mark', [at(p, I(p) + 0.3, 36.02, -0.12), at(p, I(p) + 0.3, 36.02, 0.12), at(p, E(p) - 0.2, H(p) + 0.12, 0.12), at(p, E(p) - 0.2, H(p) + 0.12, -0.12)], UP, rgb('c3c8c7'));
  // Floodlights: along the inner edge, then out past the roof's end on slanting struts.
  for (const s of [-1, 1]) {
    const n = pick(detail, 2, 4, 8, 14), K = range(n + 1).map((i) => node(s * (27.5 + (53.5 * i) / n)));
    const T = [36.9, 39.2], r = pick(detail, 1, 0.7, 0.4, 0.26), q = (p, y, d = 0) => at(p, p.roof + d, y);
    if (!detail) loft(out, 'mark', K, [(p) => [p.roof, T[0]], (p) => [p.roof, T[1]]], STEEL, [-1, 0]);
    for (const i of range(n)) {
      if (detail) for (const y of T) bar(out, 'mark', q(K[i], y), q(K[i + 1], y), r, STEEL, detail > 2 ? 4 : 3);
      if (detail > 2) for (const y of T) bar(out, 'mark', q(K[i], y, 1.5), q(K[i + 1], y, 1.5), r, STEEL, 3);
      if (detail > 2) { bar(out, 'mark', q(K[i], T[0]), q(K[i + 1], T[1]), 0.16, STEEL, 3); bar(out, 'mark', q(K[i], T[1]), q(K[i], T[1], 1.5), 0.16, STEEL, 3); bar(out, 'mark', q(K[i], T[0]), q(K[i], T[0], 1.5), 0.16, STEEL, 3); }
      if (detail) for (const k of range(pick(detail, 0, 1, 2, 3))) {
        const m = pick(detail, 0, 1, 2, 3), f = (k + 0.5) / m, a = K[i].a + (K[i + 1].a - K[i].a) * f, p = node(a), w = (Math.hypot(...[0, 2].map((j) => q(K[i], 0)[j] - q(K[i + 1], 0)[j])) / m) * 0.36;
        for (const y of [37.35, 38.35]) loft(out, 'mark', [-1, 1].map((e) => node(a + ((e * w) / p.roof) / RAD)), [(e) => [e.roof - 0.35, y - 0.4], (e) => [e.roof - 0.35, y + 0.4], (e) => [e.roof + 0.3, y + 0.4]], rgb('f1f2ec'), [-1, 0.3]);
      }
    }
    if (detail) for (const i of range(5)) {
      const A = [[88, 3.8], [92, -3], [92.6, -12.3], [93.7, -21.5], [95.6, -29]][i], B = [[74.6, -3], [76.6, -10.5], [77.6, -18.6], [78.8, -26.4], [80, -32.8]][i], p = node((Math.atan2(A[0], A[1] - CZ) / RAD) * s);
      if (detail < 2 && i % 2) continue;
      bar(out, 'mark', at(p, p.rim - 0.4, p.rimY - 1.2), [B[0] * s, 37.2, B[1]], pick(detail, 0, 0.9, 0.7, 0.6), STEEL, detail > 1 ? 4 : 3);
    }
    if (detail > 1) for (const i of range(pick(detail, 0, 0, 3, 6))) { const p = node(s * (28 + (30 * i) / pick(detail, 1, 1, 2, 5))); bar(out, 'mark', at(p, p.roof + 0.5, 35.7), at(p, p.roof + 0.5, 37), 0.3, STEEL, 3); }
  }
}

// ------------------------------------------------------------------------------------- the ring outside

function ring(out, detail) {
  const O = (p) => p.outer, lean = (p, y) => O(p) + (y / 18) * 1.1;
  if (!detail) {
    const L = span(0, 0, NOTCH);
    loft(out, 'roof', L, [(p) => [under(p, 21.6), 21.7], (p) => [O(p) + 0.6, 19.4]], WHITE, [0, 1]);
    loft(out, 'glass', L, [(p) => [O(p) + 0.6, 19.4], (p) => [O(p), -2]], rgb('5e6d70'), [1, 0]);
    for (const s of [-1, 1]) {
      const M = span(0, NOTCH2, LEVEL, s), T = span(0, LEVEL, BLOCK, s).map((p) => (Math.abs(p.a) > 97 ? node(BLOCK * s) : p)), [a, b] = [T[0], T[T.length - 1]];
      loft(out, 'roof', M, [(p) => [under(p, 21), 21], (p) => [O(p), 20.4]], WHITE, [0, 1]);
      loft(out, 'concrete', M, [(p) => [O(p), 20.4], (p) => [O(p), -2]], dim(CONC, 0.72), [1, 0]);
      loft(out, 'concrete', T, [(p) => [under(p, 14), 14], (p) => [O(p), 14.8]], FLOOR, [0, 1]);
      loft(out, 'mark', T, [(p) => [O(p), 14.8], (p) => [O(p), -2]], PANEL, [1, 0]);
      gable(out, 'concrete', a, [[under(a, 21), 14], [O(a), 14], [O(a), 20.4], [under(a, 21), 21]], s, CONC);
      gable(out, 'concrete', b, [[W2(b), -2], [O(b), -2], [O(b), 14.8], [under(b, 14), 14]], s, CONC);
      ramp(out, 0, s);
    }
    return;
  }
  // The new building behind home plate: curtain wall, terrace, white roof.
  {
    const L = span(detail, 0, NOTCH), top = (p) => 21.6 - (0.9 * (p.inset - p.rim)) / 26;
    loft(out, 'roof', L, [(p) => [under(p, top(p)), 21.9], (p) => [p.inset, 20.6]], WHITE, [0, 1]);
    loft(out, 'mark', L, [(p) => [p.inset, 20.6], (p) => [p.inset, 18.3]], STEEL, [1, 0]);
    loft(out, 'concrete', L, [(p) => [p.inset, 18.3], (p) => [O(p) + 0.8, 18.3]], FLOOR, [0, 1]);
    loft(out, 'mark', L, [(p) => [O(p) + 0.8, 18.3], (p) => [O(p) + 0.8, 19.2], (p) => [O(p) + 1.1, 19.2]], STEEL, [-0.3, 1]);
    loft(out, 'concrete', L, [(p) => [O(p) - 0.5, -2.2], (p) => [O(p) - 0.5, 0.9], (p) => [O(p) - 0.5, 4.1, GLASS, 'glass']], CONC2, [1, 0]);
    loft(out, 'concrete', L, [(p) => [O(p) - 0.5, 4.1], (p) => [lean(p, 4.1), 4.1]], CONC2, [0, -1]);
    loft(out, 'concrete', L, [(p) => [lean(p, 4.1), 4.1], (p) => [lean(p, 5), 5], (p) => [lean(p, 16.6), 16.6, rgb('54666a'), 'glass'], (p) => [O(p) + 1.1, 19.2, STEEL, 'mark']], CONC, [1, 0]);
    if (detail > 1) {
      const n = detail > 2 ? 40 : 18;
      for (const i of range(n + 1)) { const p = node(-NOTCH + (2 * NOTCH * i) / n), w = 0.14; face(out, 'mark', [at(p, lean(p, 5) + 0.12, 5, -w), at(p, lean(p, 5) + 0.12, 5, w), at(p, lean(p, 16.6) + 0.12, 16.6, w), at(p, lean(p, 16.6) + 0.12, 16.6, -w)], [p.u[0], 0, p.u[1]], rgb('8b9a9b')); }
      loft(out, 'mark', L, [(p) => [lean(p, 10.6) + 0.1, 10.6], (p) => [lean(p, 11) + 0.1, 11]], rgb('8b9a9b'), [1, 0]);
      for (const i of range(detail > 2 ? 21 : 11)) { const p = node(-19.5 + (39 * i) / (detail > 2 ? 20 : 10)); bar(out, 'concrete', at(p, O(p) - 0.2, -1.5), at(p, O(p) - 0.2, 4.2), 0.7, CONC, 4); }
    }
    for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) {
      const r = under(p, 21.7), q = node(NOTCH2 * s).outer - 0.5;
      gable(out, 'concrete', p, [[r, -2.2], [O(p) - 0.5, -2.2], [O(p) - 0.5, 4.1], [lean(p, 4.1), 4.1], [O(p) + 1.1, 19.2], [O(p) + 0.8, 18.3], [p.inset, 18.3], [p.inset, 20.6], [r, 21.9]], s, CONC);
      if (detail > 1) face(out, 'glass', [[q + 1, 5], [O(p) - 1.5, 5], [O(p) - 1, 16], [q + 1, 16]].map(([r, y]) => at(p, r, y, 0.08 * s)), [p.u[1] * s, 0, -p.u[0] * s], GLASS);
    }
  }
  for (const s of [-1, 1]) {
    // Beside the ramps: storeys behind concrete bands under the white roof.
    const L = span(detail, NOTCH2, LEVEL, s), T = 20.5;
    loft(out, 'roof', L, [(p) => [under(p, T + 0.6), T + 0.6], (p) => [O(p) + 0.6, T]], WHITE, [0, 1]);
    loft(out, 'mark', L, [(p) => [O(p) + 0.6, T], (p) => [O(p) + 0.6, T - 0.9], (p) => [O(p), T - 0.9]], STEEL, [1, -0.3]);
    const S = [(p) => [O(p), -3], (p) => [O(p), 0.4]];
    for (const y of [4, 9, 14]) S.push((p) => [O(p), y - 0.2, detail ? DARK : CONC2, 'shade'], (p) => [O(p), y + 1.3]);
    S.push((p) => [O(p), T - 0.9, GLASS, 'glass']);
    loft(out, 'concrete', L, S, CONC, [1, 0]);
    if (detail > 1) for (const [i, p] of L.entries()) if (i && i < L.length - 1) face(out, 'concrete', [at(p, O(p) + 0.14, -2, -0.5), at(p, O(p) + 0.14, -2, 0.5), at(p, O(p) + 0.14, T - 0.9, 0.5), at(p, O(p) + 0.14, T - 0.9, -0.5)], [p.u[0], 0, p.u[1]], CONC);
    gable(out, 'concrete', L[0], [[under(L[0], T + 0.6), -2.5], [O(L[0]), -2.5], [O(L[0]), T], [under(L[0], T + 0.6), T + 0.6]], -s, CONC);
    // Along the foul lines: the terrace over a wall of tan metal.
    const M = span(detail, LEVEL, BLOCK, s), Y = 14;
    loft(out, 'concrete', M, [(p) => [under(p, Y), Y], (p) => [O(p) - 0.35, Y], (p) => [O(p) - 0.35, 15.1, CONC], (p) => [O(p), 15.1, CONC]], FLOOR, [-0.3, 1]);
    loft(out, 'concrete', M, [(p) => [O(p), 15.1], (p) => [O(p), 13.2], (p) => [O(p), 1.4, PANEL, 'mark'], (p) => [O(p), -3]], CONC, [1, 0]);
    if (detail > 1) for (const y of detail > 2 ? [4.4, 7.3, 10.2] : [7.3]) loft(out, 'mark', M, [(p) => [O(p) + 0.08, y], (p) => [O(p) + 0.08, y + 0.18]], dim(PANEL, 0.8), [1, 0]);
    if (detail > 2) for (const [i, p] of M.entries()) if (i) face(out, 'mark', [at(p, O(p) + 0.09, 1.4, -0.1), at(p, O(p) + 0.09, 1.4, 0.1), at(p, O(p) + 0.09, 13.2, 0.1), at(p, O(p) + 0.09, 13.2, -0.1)], [p.u[0], 0, p.u[1]], dim(PANEL, 0.8));
    const a = M[0], b = M[M.length - 1];
    gable(out, 'concrete', a, [[under(a, T + 0.6), Y], [O(a), Y], [O(a), T], [under(a, T + 0.6), T + 0.6]], s, CONC);
    gable(out, 'concrete', b, [[W2(b), -3], [O(b), -3], [O(b), 15.1], [O(b) - 0.35, 15.1], [O(b) - 0.35, Y], [under(b, Y), Y]], s, CONC);
    if (detail) { const [p, q] = [node(s * 65), node(s * 73)], r = (e) => O(e) - 6.6; loft(out, 'mark', [p, q], [(e) => [r(e), Y], (e) => [r(e), 18.6], (e) => [r(e) + 5, 18.6], (e) => [r(e) + 5, Y]], CONC, [0.01, 1]); for (const [e, d] of [[p, -s], [q, s]]) gable(out, 'mark', e, [[r(e), Y], [r(e) + 5, Y], [r(e) + 5, 18.6], [r(e), 18.6]], d, CONC); }
  }
  // Behind the ramps the stair wall closes the gap between the two buildings.
  for (const s of [-1, 1]) loft(out, 'concrete', span(detail, NOTCH, NOTCH2, s), [(p) => [under(p, 21), 21.1], (p) => [under(p, 21), -2.4]], dim(CONC, 0.8), [1, 0]);
  // Slanting concrete ribs carry the upper deck's rim.
  if (detail) for (const [i, p] of span(detail, 0, BLOCK).entries()) {
    if (detail === 1 && i % 2) continue;
    const y = Math.abs(p.a) < LEVEL ? 20.6 : 14, r = under(p, y) + (p.rim - under(p, y)) * 0.42;
    if (p.rimY - 2.3 - y > 1.2) bar(out, 'concrete', at(p, r, y - 0.3), at(p, p.rim - 0.9, p.rimY - 2.5), pick(detail, 0, 1.3, 1, 0.9), CONC, detail > 1 ? 4 : 3);
  }
  // Beyond the block the tips stand on two piers each.
  for (const s of [-1, 1]) for (const a of detail ? [99, 102] : [100]) { const p = node(a * s), r = (p.deck + p.rim) / 2; bar(out, 'concrete', at(p, r, -0.8), at(p, r, soffit(p, r) + 0.3), 1.3, CONC, 4); }
  for (const s of [-1, 1]) ramp(out, detail, s);
}
const W2 = (p) => p.top + 1.5;

/** A round ramp of three turns, joined to the terrace level. */
function ramp(out, detail, s) {
  const [cx, cz] = [62.6 * s, 70.5], [R, r] = [15.4, 6.6], TURN = 3.05, H = 14, n = pick(detail, 6, 8, 14, 24);
  const P = (d, t, y) => { const a = (-0.5 - s * 0.25 + s * t) * 2 * Math.PI; return [cx + d * Math.cos(a), y, cz + d * Math.sin(a)]; };
  if (!detail) { for (const i of range(n)) { const [a, b] = [i / n, (i + 1) / n]; face(out, 'concrete', [P(R, a, -1), P(R, b, -1), P(R, b, 13), P(R, a, 13)], sub(P(R, (a + b) / 2, 0), [cx, 0, cz]), CONC); face(out, 'concrete', [P(R, a, 13), P(R, b, 13), [cx, 13, cz]], UP, CONC); } return; }
  const N = Math.round(n * TURN), Y = (i) => H - (H * i) / N, tick = 0.55;
  for (const i of range(N)) {
    const [a, b, y, z] = [i / n, (i + 1) / n, Y(i), Y(i + 1)], m = sub(P(1, (a + b) / 2, 0), [cx, 0, cz]), back = m.map((v) => -v);
    for (const [q, up] of [[[P(r, a, y), P(R, a, y), P(R, b, z), P(r, b, z)], 1], [[P(r, a, y - tick), P(R, a, y - tick), P(R, b, z - tick), P(r, b, z - tick)], -1]].slice(0, detail > 1 ? 2 : 1)) for (const t of [[0, 1, 2], [0, 2, 3]]) face(out, 'concrete', t.map((k) => q[k]), [0, up, 0], up > 0 ? FLOOR : CONC2);
    for (const [d, e, dir, bk] of [[R, R - 0.25, m, back], [r, r + 0.25, back, m]]) {
      if (detail < 2) { face(out, 'concrete', [P(d, a, y - tick), P(d, b, z - tick), P(d, b, z + 1), P(d, a, y + 1)], dir, CONC); continue; }
      face(out, 'concrete', [P(d, a, y - tick), P(d, b, z - tick), P(d, b, z + 1.1), P(d, a, y + 1.1)], dir, CONC);
      face(out, 'concrete', [P(e, a, y), P(e, b, z), P(e, b, z + 1.1), P(e, a, y + 1.1)], bk, CONC);
      face(out, 'concrete', [P(d, a, y + 1.1), P(d, b, z + 1.1), P(e, b, z + 1.1), P(e, a, y + 1.1)], UP, CONC);
    }
  }
  const k = pick(detail, 0, 0, 8, 12);
  for (const i of range(k)) bar(out, 'concrete', P(R - 0.8, i / k, -1), P(R - 0.8, i / k, H - (H * ((i / k) * n)) / N - 0.4), detail > 1 ? 0.8 : 1.2, CONC2, 4);
  for (const i of range(Math.ceil(k / 2))) bar(out, 'concrete', P(r + 0.7, (i * 2) / k, -1), P(r + 0.7, (i * 2) / k, H - (H * (((i * 2) / k) * n)) / N - 0.4), detail > 1 ? 0.7 : 1, CONC2, 4);
  // The bridge from its top to the building.
  const e = P((R + r) / 2, 0, H), t = [48 * s, H, 66], w = 3.4;
  extrude(out, 'concrete', [[e[0] - s, e[2] - w], [e[0] - s, e[2] + w], [t[0], t[2] + w + 1], [t[0], t[2] - w]], H - 0.6, H + 0.02, FLOOR, { bottom: true });
}
const sub = (a, b) => a.map((v, i) => v - b[i]);

// ------------------------------------------------------------------------------------- the outfield

function outfield(out, detail) {
  const F = (p) => p.field, ROW = [6, 9.6];
  if (!detail) {
    for (const s of [-1, 1]) {
      const M = span(0, PEN2, 180, s);
      loft(out, 'seats', M, [(p) => [F(p), PIT], (p) => [F(p), -7.4, GREEN, 'green'], (p) => [p.top, LAP]], s < 0 ? SEAT : rgb('56707a'), [-0.6, 1]);
      loft(out, 'concrete', M, [(p) => [p.top, LAP], (p) => [p.top + 6, 0.62]], FLOOR, [0, 1]);
      floodlights(out, 0, s);
    }
    board(out, 0);
    return buildings(out, 0);
  }
  for (const s of [-1, 1]) {
    // Bullpen, seats behind it.
    const L = span(detail, PEN, PEN2, s), B = (p) => p.aisle;
    loft(out, 'turf', L, [(p) => [F(p), PIT + 0.03], (p) => [B(p), PIT + 0.03]], TURF, [0, 1]);
    loft(out, 'green', L, [(p) => [B(p), PIT - 0.3], (p) => [B(p), -6.4], (p) => [B(p), -4.9, s > 0 ? POLE : rgb('a8343a'), 'mark'], (p) => [B(p) + 0.4, -4.9]], GREEN, [-1, 0.2]);
    rows(out, L, detail, (p) => [B(p) + 0.4, -5], (p) => [p.top, -1.9], 7, detail > 1 ? 1 : 0);
    loft(out, 'concrete', L, [(p) => [p.top, -1.9], (p) => [p.top, 0.4], (p) => [p.top + 3, 0.4]], CONC, [-1, 0.2]);
    const [a, b] = [L[0], L[L.length - 1]];
    gable(out, 'green', a, [[F(a), PIT - 0.3], [B(a), PIT - 0.3], [B(a), -4.8], [F(a) + 0.4, -8.6], [F(a), -8.6]], s, GREEN);
    gable(out, 'green', b, [[F(b), PIT - 0.3], [B(b), PIT - 0.3], [B(b), -4.9], [F(b), -5.8]], -s, GREEN);
    if (detail > 1) { for (const i of range(L.length - 1)) for (const y of [-7.5, -8.7]) bar(out, 'green', at(L[i], F(L[i]), y), at(L[i + 1], F(L[i + 1]), y), 0.12, GREEN, 3); for (const p of L) bar(out, 'green', at(p, F(p), PIT), at(p, F(p), -7.5), 0.16, GREEN, 3); }
    // Fence, porch seats, the lower basin and the terrace or pool behind it.
    const M = span(detail, PEN2, EYE, s), high = s > 0 ? 0 : 162;
    loft(out, 'green', M, [(p) => [F(p), PIT - 0.3], (p) => [F(p), -9.1], (p) => [F(p), -7.9, BLUE, 'mark'], (p) => [F(p), -7.4], (p) => [F(p) + 0.4, -7.4]], GREEN, [-1, 0.2]);
    rows(out, M, detail, (p) => [F(p) + 0.4, -7.5], (p) => [F(p) + ROW[0], -5.7], 4);
    loft(out, 'shade', M, [(p) => [F(p) + ROW[0], -5.7], (p) => [F(p) + ROW[0], -4.9], (p) => [F(p) + ROW[0] + 0.5, -4.9]], ROCK, [-1, 0.2]);
    loft(out, 'shade', M, [(p) => [F(p) + ROW[0] + 0.5, -4.9], (p) => [F(p) + ROW[0] + 0.5, -7.7]], ROCK, [1, 0]);
    loft(out, 'glass', M, [(p) => [F(p) + ROW[0] + 0.5, -7.5], (p) => [F(p) + ROW[1], -7.5]], WATER, [0, 1]);
    loft(out, 'shade', M, [(p) => [F(p) + ROW[1], -7.7], (p) => [F(p) + ROW[1], -3.3], (p) => [F(p) + ROW[1] + 0.4, -3.3]], ROCK, [-1, 0.2]);
    const U = M.filter((p) => Math.abs(p.a) >= high - 1e-6), V = M.filter((p) => Math.abs(p.a) <= Math.abs(U[0].a) + 1e-6);
    if (U.length > 1) {
      loft(out, 'glass', U, [(p) => [F(p) + ROW[1] + 0.4, -3.4], (p) => [p.top, -3.4]], WATER, [0, 1]);
      loft(out, 'shade', U, [(p) => [p.top, -3.6], (p) => [p.top, LAP]], ROCK, [-1, 0]);
      if (detail > 1) falls(out, detail, U, F, ROW);
    }
    if (s < 0 && V.length > 1) {
      rows(out, V, detail, (p) => [F(p) + ROW[1] + 0.4, -3.4], (p) => [p.top, LAP], 8, detail > 1 ? 2 : 0);
      const p = U[0];
      gable(out, 'concrete', p, [[F(p) + ROW[1] + 0.4, -3.6], [p.top, -3.6], [p.top, LAP], [F(p) + ROW[1] + 0.4, -3]], s, CONC);
    }
    gable(out, 'concrete', M[0], [[F(M[0]) + ROW[0], -7.8], [M[0].top, -7.8], [M[0].top, LAP], [F(M[0]) + ROW[0], -5]], s, CONC);
    const all = span(detail, PEN2, 180, s);
    loft(out, 'concrete', all, [(p) => [p.top, LAP], (p) => [p.top + 6, 0.62]], FLOOR, [0, 1]);
    if (detail > 1) for (const i of range(M.length - 1)) bar(out, 'mark', at(M[i], M[i].top + 0.2, LAP + 1), at(M[i + 1], M[i + 1].top + 0.2, LAP + 1), 0.12, STEEL, 3);
  }
  // Center field: the green slope before the board.
  const G = [...span(detail, EYE, 180, 1), ...span(detail, EYE, 180, -1).reverse().slice(1)], step = 90 - 82;
  loft(out, 'green', G, [(p) => [F(p), PIT - 0.3], (p) => [F(p), -7.4], (p) => [F(p) + 0.5, -5.6], (p) => [F(p) + step, -5.6], (p) => [F(p) + step, -3.4], (p) => [p.top, -3.4], (p) => [p.top, LAP]], GREEN, [-1, 0.6]);
  for (const s of [-1, 1]) {
    const p = node(EYE * s), o = 3.2 * s, W = (r, y) => at(p, r, y, 0), q = (r, y) => { const e = W(r, y); return [e[0] + o * ((r - F(p)) / 14), e[1], e[2]]; };
    for (const d of [-1, 1]) face(out, 'green', [q(F(p) + 5, -7.8), q(F(p) + 18, -7.8), q(F(p) + 18, 0.6), q(F(p) + 12, -0.4), q(F(p) + 5, -4.6)].map((e) => [e[0] + d * 0.15, e[1], e[2]]), [d, 0, 0.1], GREEN2);
  }
  board(out, detail);
  for (const s of [-1, 1]) floodlights(out, detail, s);
  buildings(out, detail);
}

/** Water: sheets over the back wall and standing jets. */
function falls(out, detail, L, F, ROW) {
  for (let i = 0; i + 1 < L.length; i++) {
    const [p, q] = [L[i], L[i + 1]], mid = node((p.a + q.a) / 2), P = (e, r, y) => at(e, r, y);
    face(out, 'glass', [P(node(p.a + (q.a - p.a) * 0.12), p.top - 0.12, -3.4), P(node(p.a + (q.a - p.a) * 0.88), q.top - 0.12, -3.4), P(node(p.a + (q.a - p.a) * 0.88), q.top - 0.12, 0.2), P(node(p.a + (q.a - p.a) * 0.12), p.top - 0.12, 0.2)], [-mid.u[0], 0, -mid.u[1]], rgb('9fb9bf'));
    const h = [3.6, 5.2, 4.4, 6][i % 4];
    for (const f of detail > 2 ? [0.25, 0.75] : [0.5]) { const e = node(p.a + (q.a - p.a) * f), r = F(e) + ROW[1] + 3.5; jet(out, detail, at(e, r, -3.5), h * (f > 0.5 ? 0.85 : 1)); }
  }
}
function jet(out, detail, [x, y, z], h) {
  const n = 4;
  for (const i of range(n)) { const t = (k) => ((k / n) * 2 + 0.25) * Math.PI, P = (k, r, e) => [x + r * Math.cos(t(k)), y + e, z + r * Math.sin(t(k))], m = P(i + 0.5, 1, 0); face(out, 'mark', [P(i, 0.16, 0), P(i + 1, 0.16, 0), P(i + 1, 0.34, h * 0.8), P(i, 0.34, h * 0.8)], [m[0] - x, 0, m[2] - z], JET); face(out, 'mark', [P(i, 0.34, h * 0.8), P(i + 1, 0.34, h * 0.8), [x, y + h, z]], [m[0] - x, 0.3, m[2] - z], JET); }
}

/** The score board: a dark screen 84 ft wide under a gold crown with four balls, on a green stem. */
function board(out, detail) {
  const [z, X] = [-140.7, 12.8], S = facade([0, z], [1, 0]), T = 34.2, D = -7.2;
  const front = [[-X, 4.6], [0, 2.4], [X, 4.6], [X, T], [-X, T]];
  face(out, 'mark', front.map(([u, y]) => S.P(u, y, 0)), [0, 0, 1], rgb('4a4f52'));
  if (detail) face(out, 'glass', [[-X + 0.6, 5.2], [0, 3.1], [X - 0.6, 5.2], [X - 0.6, T - 0.5], [-X + 0.6, T - 0.5]].map(([u, y]) => S.P(u, y, 0.14)), [0, 0, 1], SCREEN);
  if (detail > 1) face(out, 'mark', [S.P(-X + 1, 5.6, 0.26), S.P(X - 1, 5.6, 0.26), S.P(X - 1, 8.4, 0.26), S.P(-X + 1, 8.4, 0.26)], [0, 0, 1], BLUE);
  // Sides draw in towards the back.
  const Q = [[-X, 0], [-7.5, D], [7.5, D], [X, 0]];
  for (const i of range(3)) { const [a, b] = [Q[i], Q[i + 1]]; face(out, 'mark', [S.P(a[0], 4.6, a[1]), S.P(b[0], 4.6, b[1]), S.P(b[0], T, b[1]), S.P(a[0], T, a[1])], [a[0] + b[0], 0, i === 1 ? -1 : -4], DARK); }
  face(out, 'mark', Q.map(([u, d]) => S.P(u, T, d)), UP, DARK);
  face(out, 'mark', Q.map(([u, d]) => S.P(u, 4.6, d)), [0, -1, 0], DARK);
  fbox(out, 'green', S, -6, 6, -4, 4.8, -5.6, -0.9, GREEN2);
  if (detail) fbox(out, 'green', S, -9.5, 9.5, -6.2, -1.6, -5.6, 1.4, GREEN);
  // Crown: three scallops between four points.
  const C = T + 0.02, m = pick(detail, 1, 2, 4, 8), low = 2.7, tall = 6.6, prof = [];
  for (const k of range(3)) for (const i of range(m)) { const f = i / m, u = -X + ((k + f) * 2 * X) / 3; prof.push([u, C + low + (tall - low) * Math.pow(Math.abs(2 * f - 1), 2.2)]); }
  prof.push([X, C + tall]);
  for (const [d, dir] of [[0.1, 1], [-0.7, -1]]) for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; face(out, 'mark', [S.P(a[0], C, d), S.P(b[0], C, d), S.P(b[0], b[1], d), S.P(a[0], a[1], d)], [0, 0, dir], GOLD); }
  for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; face(out, 'mark', [S.P(a[0], a[1], 0.1), S.P(b[0], b[1], 0.1), S.P(b[0], b[1], -0.7), S.P(a[0], a[1], -0.7)], UP, dim(GOLD, 0.85)); }
  for (const s of [-1, 1]) face(out, 'mark', [S.P(s * X, C, 0.1), S.P(s * X, C, -0.7), S.P(s * X, C + tall, -0.7), S.P(s * X, C + tall, 0.1)], [s, 0, 0], GOLD);
  if (detail) for (const k of range(4)) sphere(out, 'mark', S.P(-X + (k * 2 * X) / 3, C + tall + 0.8, -0.3), [0.95, 0.95, 0.95], GOLD, detail > 2 ? 10 : detail > 1 ? 7 : 5, detail > 2 ? 6 : 4);
}

/** Four tall white poles and the rack of lamps they carry, bent round the outfield. */
function floodlights(out, detail, s) {
  const K = [[12, -150.6], [27, -147.8], [39, -142.7], [49.4, -137.3]].map(([x, z]) => [x * s, z]), T = [42.9, 45.4], r = pick(detail, 0.9, 0.7, 0.42, 0.28), n = pick(detail, 1, 1, 2, 4);
  const along = (f) => { const t = Math.min(2.9999, f * 3), i = Math.floor(t); return lerp(K[i], K[i + 1], t - i); };
  for (const f of detail ? [0.04, 0.36, 0.68, 0.98] : [0.1, 0.9]) { const [x, z] = along(f); bar(out, 'mark', [x, LAP - 1, z - 0.9], [x, T[1], z - 0.9], pick(detail, 1.6, 1.3, 1.15, 1.1), WHITE, pick(detail, 3, 4, 6, 8)); }
  for (const i of range(3 * n)) {
    const [a, b] = [along(i / (3 * n)), along((i + 1) / (3 * n))], P = (e, y, d = 0) => [e[0], y, e[1] + d];
    for (const y of T) { bar(out, 'mark', P(a, y), P(b, y), r, STEEL, detail > 2 ? 4 : 3); if (detail > 1) bar(out, 'mark', P(a, y, -1.8), P(b, y, -1.8), r, STEEL, 3); }
    if (detail > 2) { bar(out, 'mark', P(a, T[0]), P(b, T[1]), 0.18, STEEL, 3); bar(out, 'mark', P(a, T[1]), P(a, T[1], -1.8), 0.18, STEEL, 3); bar(out, 'mark', P(a, T[0]), P(a, T[0], -1.8), 0.18, STEEL, 3); }
    const m = pick(detail, 1, 2, 2, 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), [lo, hi] = s > 0 ? [a, b] : [b, a], A = facade([lo[0], lo[1]], [(hi[0] - lo[0]) / l, (hi[1] - lo[1]) / l]);
    if (!detail) { fbox(out, 'mark', A, 0, l, T[0], T[1], -0.4, 0.3, STEEL, { bottom: true }); continue; }
    for (const k of range(m)) for (const y of detail > 1 ? [43.4, 44.6] : [44]) fbox(out, 'mark', A, (l * (k + 0.14)) / m, (l * (k + 0.86)) / m, y - 0.42, y + 0.42, 0.05, 0.6, rgb('f1f2ec'), { bottom: true });
  }
}

/** Halls and bars round the outfield plaza, and the canopies. */
function buildings(out, detail) {
  const B = (P, y0, y1, color = CONC, slot = 'concrete', top = WHITE) => { extrude(out, slot, P, y0, y1, color, { top: false }); fan(out, 'roof', turn(P).map(([x, z]) => [x, y1, z]), top); };
  /** A row of windows on the edge from a to b, facing right of a to b. */
  const glaze = (a, b, y0, y1, n, color = GLASS, slot = 'glass', d = 0.1, m = 0.35) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]); for (const i of range(n)) { const [u, v] = [(l * i) / n + m, (l * (i + 1)) / n - m]; quad4(out, slot, F.P(u, y0, d), F.P(v, y0, d), F.P(v, y1, d), F.P(u, y1, d), color); } };
  if (!detail) {
    B([[-100.5, -115.5], [-77.5, -130.8], [-67.5, -117.8], [-89.3, -92.3], [-106.5, -83.3], [-114.8, -88.5]], -4, 6, WHITE);
    B([[82.4, -124.5], [94.4, -120], [101.9, -111], [113.9, -87], [105.6, -82.5], [75.6, -113.3]], -4, 7.4, WHITE);
    B([[-69, -135], [-51, -144.8], [-34.5, -147], [-49.5, -136.5], [-66.8, -126]], -1, 5.4);
    B([[-102.5, -126.7], [-52.6, -152.1], [12.6, -159.3], [57.2, -149], [99.7, -125.8], [98.7, -139.7], [61.1, -159.3], [13, -170.3], [-56.4, -162.3], [-101.6, -140.5]], -1, 5.3, CONC);
    return;
  }
  // Left field.
  B([[-100.5, -115.5], [-77.5, -130.8], [-71.3, -122.3], [-91.5, -100.5], [-100.5, -106.5]], -2, 6.9, WHITE);
  B([[-71.3, -122.3], [-67.5, -117.8], [-89.3, -92.3], [-95.3, -94.5], [-91.5, -100.5]], -6, 4.6, WHITE);
  B([[-100.5, -106.5], [-94.5, -102], [-106.5, -83.3], [-114.8, -88.5], [-110.3, -96]], -2, 4.7, WHITE);
  // Right field.
  B([[82.4, -124.5], [94.4, -120], [101.9, -111], [102.6, -105], [98.9, -99], [94.4, -100.5], [80.9, -114], [78.6, -117]], -2, 8.9, WHITE);
  B([[75.6, -113.3], [78.6, -117], [80.9, -114], [94.4, -100.5], [90.6, -98.3]], -6, 6.5, CONC, 'concrete', FLOOR);
  B([[70.4, -123.8], [76.4, -131.3], [83, -127.3], [82.4, -124.5], [78.6, -117], [75.6, -114]], -2, 4.7);
  B([[93, -94], [98.9, -99], [102.6, -105], [113.9, -87], [105.6, -82.5]], -2, 4.7);
  // Bars on the plaza.
  B([[53, -136.5], [70.4, -127.5], [69.7, -123.8], [52.4, -132]], -2, 4.7);
  B([[-69, -135], [-51, -144.8], [-36, -149.3], [-34.5, -146.3], [-49.5, -136.5], [-66.8, -126]], -2, 5.4);
  if (detail) {
    const n = detail > 1 ? 10 : 7, C = range(n).map((i) => [-43.2 + 6.4 * Math.cos((i / n) * 2 * Math.PI), -133.6 + 6.4 * Math.sin((i / n) * 2 * Math.PI)]);
    extrude(out, 'roof', C, 5.6, 6.2, WHITE, { bottom: true });
    if (detail > 1) for (const i of range(n)) if (i % 2 === 0) bar(out, 'mark', [C[i][0] * 0.98 - 0.86, -3, C[i][1] * 0.98 - 2.67], [C[i][0] * 0.98 - 0.86, 5.7, C[i][1] * 0.98 - 2.67], 0.4, STEEL, 4);
    glaze([-89.3, -92.3], [-67.5, -117.8], -1.2, 1.6, detail > 1 ? 8 : 3);
    glaze([-89.3, -92.3], [-67.5, -117.8], 2.1, 4.2, 1, BLUE, 'mark');
    glaze([90.6, -98.3], [75.6, -113.3], 0.4, 2.6, 1, DARK, 'shade');
    glaze([90.6, -98.3], [75.6, -113.3], 3.5, 5.2, 1, BLUE, 'mark');
    glaze([94.4, -100.5], [80.9, -114], 6.7, 8.2, detail > 1 ? 6 : 2);
  }
  if (detail > 1) {
    glaze([-34.5, -146.3], [-49.5, -136.5], 1.2, 3.6, 5, DARK, 'shade');
    glaze([-36, -149.3].map((v, i) => [-51, -144.8][i]), [-69, -135], 1.2, 3.6, 5, DARK, 'shade');
    glaze([69.7, -123.8], [52.4, -132], 1.2, 3.4, 5, DARK, 'shade');
    glaze([53, -136.5], [70.4, -127.5], 1.2, 3.4, 5, DARK, 'shade');
    glaze([-77.5, -130.8], [-100.5, -115.5], 1, 4, 6);
    glaze([102.6, -105], [101.9, -111], 1, 4, 2);
    glaze([94.4, -120], [82.4, -124.5], 1, 4, 3);
  }
  canopy(out, detail, [[99.7, -125.8], [82.2, -137.1], [57.2, -149], [39.1, -154.8], [12.6, -159.3], [-15, -159.4], [-35.4, -156.6], [-52.6, -152.1], [-77.4, -141.9], [-102.5, -126.7]], [[98.7, -139.7], [85.6, -147.8], [61.1, -159.3], [38.1, -166.3], [13, -170.3], [-9.4, -170.8], [-41.1, -166.4], [-56.4, -162.3], [-74.9, -155.5], [-101.6, -140.5]], 5.5, [0.34, 0.9]);
  for (const s of [-1, 1]) {
    const M = (P) => P.map(([x, z]) => [x * s, z]);
    canopy(out, detail, M([[77.9, 94.2], [85.7, 90], [92.7, 85.2], [98.6, 79.9], [104.5, 73.7], [109.5, 66.9], [113.1, 60.8]]), M([[77.8, 101.1], [88.6, 95.7], [96.7, 90.2], [103.3, 84.4], [109.5, 77.4], [114.9, 70.4], [117, 66]]), 4.3, detail > 1 ? [0.4, 0.62] : null);
    canopy(out, detail, M([[127, -117.7], [122.4, -108.4], [119.8, -101.2], [116.9, -90.6]]), M([[131.9, -113.1], [125.8, -98.8], [123.9, -92], [121.5, -81.3]]), 4.2, detail > 1 ? [0.4, 0.62] : null);
  }
}
/** A ring of [x, z] whose fan faces up. */
const turn = (P) => { let a = 0; P.forEach(([x, z], i) => { const q = P[(i + 1) % P.length]; a += x * q[1] - q[0] * z; }); return a > 0 ? [...P].reverse() : P; };

// ------------------------------------------------------------------------------------- levels of detail

const build = (out, detail) => { field(out, detail); stands(out, detail); ring(out, detail); outfield(out, detail); };
export const parts = { field, stands, ring, outfield };
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shade', 'concrete', 'green', 'glass', 'roof', 'seats', 'turf', 'mark'] }));
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

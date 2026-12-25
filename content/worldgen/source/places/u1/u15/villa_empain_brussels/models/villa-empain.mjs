/**
 * Villa Empain: gray granite house with gilded edges. Plan from OpenStreetMap ways 159475646 and
 * 1089799188; heights and openings were read from open photographs whose cameras were solved on that
 * plan (reference-rights/open-review.md). +Z looks to the avenue, -Z to the garden, y 0 is the forecourt.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.62 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  paving: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  copper: { slot: 'roof', graph: 'metal_copper', metallic: 0.33, roughness: 0.69 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0, roughness: 0.6 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', metallic: 0.38, roughness: 0.5 },
  gold: { slot: 'trim', localRef: 'palette:#fffdf6', name: 'gilded brass beads', metallic: 0.25, roughness: 0.42 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.3 },
};
// Linear light, set beside the open photographs: multiplied with the mean of the shared texture.
const c = {
  granite: [0.44, 0.45, 0.44], coping: [0.38, 0.39, 0.385], rib: [0.41, 0.42, 0.405], plinth: [0.33, 0.35, 0.38], step: [0.4, 0.41, 0.41],
  deck: [0.32, 0.33, 0.32], paving: [0.58, 0.54, 0.46], gold: [0.52, 0.29, 0.04], dark: [0.035, 0.026, 0.02], canopy: [0.06, 0.038, 0.028],
  glass: [0.1, 0.125, 0.135], pale: [0.2, 0.215, 0.2], bronze: [0.16, 0.11, 0.055], copper: [0.27, 0.3, 0.28], timber: [0.11, 0.065, 0.043],
};
const BASE = -1.15, PLINTH = 1.09, SILL = 1.85, HEAD = 4.37, PARAPET = 6.31, DECK = 5.95, SILL2 = 6.33, HEAD2 = 8.48;
const SOFFIT = 9.8, CORNICE = 10.15, RIM = 11.02, ROOF_DECK = 10.55, ATTIC = 12.92, TOP = 13.18;
/** Middle axis of the house; the two halves of the street front mirror each other about it. */
const MID = 2.28;
const mirror = (x) => 2 * MID - x;
let lod = 3;

// ---- small helpers ----------------------------------------------------------------------------
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
const up = [0, 1, 0], down = [0, -1, 0];
/** One flat face with three or four corners, wound so that it looks along `dir`. */
function face(out, role, points, dir, color) {
  let n = normalFor(points[0], points[1], points[2]);
  if (dot(n, dir) < 0) { points = points.toReversed(); n = normalFor(points[0], points[1], points[2]); }
  if (points.length === 4) quad(out, role, points, n, color);
  else out.addTriangle(role, 'palette:#ffffff', points, n, [[0, 0], [1, 0], [0.5, 1]], color);
}
/** Flat convex polygon at one height. */
const flat = (out, role, ring, y, dir, color) => { for (let i = 2; i < ring.length; i++) face(out, role, [ring[0], ring[i - 1], ring[i]].map(([x, z]) => [x, y, z]), dir, color); };
/** Wall frame from A to B as seen from outside, left to right: p(u, y, d) with d outward. */
function frame(A, B) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-t[1], t[0]];
  const p = (u, y, d = 0) => [A[0] + t[0] * u + n[0] * d, y, A[1] + t[1] * u + n[1] * d];
  return Object.assign(p, { L, t: [t[0], 0, t[1]], n: [n[0], 0, n[1]], back: [-n[0], 0, -n[1]], left: [-t[0], 0, -t[1]] });
}
const panel = (out, role, p, u0, u1, y0, y1, d, color) => face(out, role, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], p.n, color);
/** Box on a wall between the depths d0 and d1; far away only its front. */
function bar(out, role, p, u0, u1, y0, y1, d0, d1, color) {
  panel(out, role, p, u0, u1, y0, y1, d1, color);
  if (lod < 2) return;
  face(out, role, [p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0)], p.left, color);
  face(out, role, [p(u1, y0, d0), p(u1, y0, d1), p(u1, y1, d1), p(u1, y1, d0)], p.t, color);
  face(out, role, [p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1)], up, color);
  face(out, role, [p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1)], down, color);
}
/** Closed box in model coordinates. */
function block(out, role, [x0, y0, z0], [x1, y1, z1], color, { bottom = true } = {}) {
  const q = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  q.forEach((a, i) => { const p = frame(a, q[(i + 1) % 4]); panel(out, role, p, 0, p.L, y0, y1, 0, color); });
  flat(out, role, q, y1, up, color); if (bottom) flat(out, role, q, y0, down, color);
}
/** Plain wall with rectangular holes {u0, u1, y0, y1}. */
function wall(out, p, y0, y1, holes = [], { left = 0, right = p.L, role = 'granite', color = c.granite } = {}) {
  const cut = lod > 1 ? holes : [];
  const ys = [y0, y1, ...cut.flatMap((h) => [h.y0, h.y1])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b).filter((y, i, a) => i === 0 || y - a[i - 1] > 1e-3);
  for (let i = 1; i < ys.length; i++) {
    let u = left;
    for (const h of cut.filter((o) => o.y0 <= ys[i - 1] + 1e-3 && o.y1 >= ys[i] - 1e-3).sort((a, b) => a.u0 - b.u0)) { if (h.u0 - u > 0.01) panel(out, role, p, u, h.u0, ys[i - 1], ys[i], 0, color); u = h.u1; }
    if (right - u > 0.01) panel(out, role, p, u, right, ys[i - 1], ys[i], 0, color);
  }
}
/**
 * Everything inside one opening: reveals, glass, dark bars, gilded surround and sill. `lights` are the
 * fractions where upright bars stand; `cornerL`/`cornerR` leave a side open where the window turns the corner.
 */
function opening(out, p, h) {
  const { u0, u1, y0, y1, D = 0.18, lights = [0.5], transom = 0.66, cornerL, cornerR, sill = true, fill = true } = h, g = 0.12;
  const a = cornerL ? u0 : u0 - g, b = cornerR ? u1 : u1 + g;
  if (lod < 2) { panel(out, 'gold', p, a, b, y0, y1 + g, 0.03, c.gold); if (fill) panel(out, 'glass', p, u0, u1, y0, y1, 0.06, c.glass); return; }
  const gl = cornerL ? u0 + D : u0, gr = cornerR ? u1 - D : u1;
  if (!cornerL) face(out, 'granite', [p(u0, y0, -D), p(u0, y0, 0), p(u0, y1, 0), p(u0, y1, -D)], p.t, c.rib);
  if (!cornerR) face(out, 'granite', [p(u1, y0, -D), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, -D)], p.left, c.rib);
  for (const [y, dir] of [[y0, up], [y1, down]]) face(out, 'granite', [p(gl, y, -D), p(gr, y, -D), p(u1, y, 0), p(u0, y, 0)], dir, c.rib);
  if (fill) {
    panel(out, 'glass', p, gl, gr, y0, y1, -D, c.glass);
    const f = 0.055, s = (l, r, v, w) => bar(out, 'metal', p, l, r, v, w, -D, -D + 0.05, c.dark);
    s(gl, gr, y1 - 2 * f, y1); s(gl, gr, y0, y0 + 2 * f); s(gl, gl + 2 * f, y0, y1); s(gr - 2 * f, gr, y0, y1);
    for (const t of lights) { const u = gl + (gr - gl) * t; s(u - f, u + f, y0, y1); }
    if (transom) { const y = y0 + (y1 - y0) * transom; s(gl, gr, y - f, y + f); }
  }
  bar(out, 'gold', p, a, b, y1, y1 + g, 0, 0.05, c.gold);
  if (!cornerL) bar(out, 'gold', p, u0 - g, u0, y0, y1, 0, 0.05, c.gold);
  if (!cornerR) bar(out, 'gold', p, u1, u1 + g, y0, y1, 0, 0.05, c.gold);
  if (sill) bar(out, 'granite', p, a - (cornerL ? 0 : 0.05), b + (cornerR ? 0 : 0.05), y0 - 0.1, y0, 0, 0.09, c.coping);
}
/** Upright stone ribs of a fluted pier. */
function flutes(out, p, u0, u1, y0, y1, d) {
  if (lod < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / 0.24));
  for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * (i + 0.2)) / n, b = u0 + ((u1 - u0) * (i + 0.8)) / n; bar(out, 'granite', p, a, b, y0, y1, d, d + 0.06, c.rib); }
}
/** Gilded bead on a corner of the house. */
const bead = (out, x, z, y0, y1, r = 0.06) => { if (lod > 0) block(out, 'gold', [x - r, y0, z - r], [x + r, y1, z + r], c.gold); };

// ---- outlines: from the left of the street front to the right, then round the house ---------------
const arc = (x, z, rx, rz, angles) => angles.map((a) => { const g = (a * Math.PI) / 180; return [x + rx * Math.cos(g), z + rz * Math.sin(g)]; });
/** Angles of the rounded street corners; the windows sit between 61 and 30.5 degrees. */
const turn = () => [[45, 0], [61, 30.5, 0], [75.5, 61, 45.75, 30.5, 15, 0], [80, 70.5, 61, 53.4, 45.75, 38.1, 30.5, 20, 10, 0]][lod];
const FRONT = 9.98, REAR = -11.59, RIGHT = 14.78, LEFT = mirror(14.78), R = 2.6;
const curveR = () => arc(RIGHT - R, FRONT - R, R, R, [90, ...turn()]), curveL = () => curveR().toReversed().map(([x, z]) => [mirror(x), z]);
const bay = [[-3.32, FRONT], [-3.32, 11.7], [7.88, 11.7], [7.88, FRONT]];
const upperRing = () => [...curveL().slice(-1), ...bay, ...curveR(), [RIGHT, REAR], [LEFT, REAR], ...curveL().slice(0, -1)];
/** Moves a closed outline outward by d (negative: inward). */
function offset(ring, d) {
  const n = ring.length, normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return ring.map((q, i) => { const s = normal(ring[(i + n - 1) % n], q), t = normal(q, ring[(i + 1) % n]), k = d / (1 + s[0] * t[0] + s[1] * t[1]); return [q[0] + (s[0] + t[0]) * k, q[1] + (s[1] + t[1]) * k]; });
}
const around = (ring, f) => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4) f(a, b, i); });
const rim = (out, role, ring, y0, y1, color, inward = false) => around(ring, (a, b) => { const p = frame(a, b); face(out, role, [p(0, y0), p(p.L, y0), p(p.L, y1), p(0, y1)], inward ? p.back : p.n, color); });
const strip = (out, role, inner, outer, y, dir, color) => inner.forEach((a, i) => { const k = (i + 1) % inner.length, q = [a, inner[k], outer[k], outer[i]]; for (const t of [[0, 1, 2], [0, 2, 3]]) { const [e, f, g] = t.map((j) => q[j]); if (Math.abs((f[0] - e[0]) * (g[1] - e[1]) - (g[0] - e[0]) * (f[1] - e[1])) > 1e-6) face(out, role, [e, f, g].map(([x, z]) => [x, y, z]), dir, color); } });

/**
 * Roof terrace of a low part: coping, parapet and deck. `isHouse` names the axis ('x' or 'z') on which a
 * corner touches the house wall, so that it keeps its place there.
 */
function terrace(out, ring, isHouse) {
  if (lod < 2) { flat(out, 'granite', ring, PARAPET, up, c.deck); return; }
  const moved = (d) => { const m = offset(ring, d); return ring.map((q, i) => { const e = isHouse(q); return [e === 'x' ? q[0] : m[i][0], e === 'z' ? q[1] : m[i][1]]; }); };
  const outer = moved(0.06), inner = moved(-0.32);
  strip(out, 'granite', inner, outer, PARAPET - 0.13, down, c.coping); rim(out, 'granite', outer, PARAPET - 0.13, PARAPET, c.coping);
  strip(out, 'granite', inner, outer, PARAPET, up, c.coping); rim(out, 'granite', inner, DECK, PARAPET, c.granite, true); flat(out, 'paving', inner, DECK, up, c.deck);
}

// ---- street front -----------------------------------------------------------------------------
// as wide as the straight part of the main body behind it, so that no slit stays open between them
const FX0 = -7.622, FX1 = 12.182, FZ = 15.554;
function streetBlock(out) {
  const F = frame([FX0, FZ], [FX1, FZ]), E = frame([FX1, FZ], [FX1, FRONT]), W = frame([FX0, FRONT], [FX0, FZ]), u = (x) => x - FX0;
  const right = { u0: u(7.44), u1: F.L, y0: SILL, y1: HEAD, D: 0.26, cornerR: true, lights: [] }, left = { u0: 0, u1: u(mirror(7.44)), y0: SILL, y1: HEAD, D: 0.26, cornerL: true, lights: [] };
  const door = { u0: u(0.44), u1: u(4.12), y0: PLINTH, y1: 4.33 };
  const east = { u0: 0, u1: 3.8, y0: SILL, y1: HEAD, D: 0.26, cornerL: true, lights: [] }, west = { u0: W.L - 3.8, u1: W.L, y0: SILL, y1: HEAD, D: 0.26, cornerR: true, lights: [] };
  for (const [p, holes] of [[F, [left, door, right]], [E, [east]], [W, [west]]]) {
    wall(out, p, BASE, PLINTH, [], { role: 'plinth', color: c.plinth }); wall(out, p, PLINTH, lod < 2 ? PARAPET : PARAPET - 0.13, holes);
    for (const h of holes) if (h !== door) opening(out, p, h);
  }
  // granite piers between the panes and the dark post on the corner
  for (const [p, a, b] of [[F, u(9.88), u(10.28)], [F, u(mirror(10.28)), u(mirror(9.88))], [E, 1.6, 2.1], [W, W.L - 2.1, W.L - 1.6]]) lod < 2 ? panel(out, 'granite', p, a, b, SILL, HEAD, 0.08, c.granite) : bar(out, 'granite', p, a, b, SILL, HEAD, -0.26, -0.03, c.granite);
  if (lod > 1) for (const x of [FX1 - 0.26, FX0 + 0.26]) block(out, 'metal', [x - 0.09, SILL, FZ - 0.35], [x + 0.09, HEAD, FZ - 0.17], c.dark);
  for (const x of [FX0, FX1]) { bead(out, x, FZ, HEAD + 0.12, PARAPET - 0.13); bead(out, x, FZ, PLINTH, SILL - 0.1); }
  portal(out, F, door); canopy(out); if (lod > 0) for (const x of [-1.25, mirror(-1.25)]) lamp(out, x); steps(out);
  terrace(out, [[FX0, FZ], [FX1, FZ], [FX1, FRONT], [FX0, FRONT]], ([, z]) => z === FRONT && 'z');
}
function portal(out, p, { u0, u1, y0, y1 }) {
  const D = lod < 2 ? -0.05 : 1.5, a = u0 + 0.12, b = u1 - 0.12, m = (u0 + u1) / 2, t = y1 - 0.12;
  if (lod < 2) { panel(out, 'gold', p, u0 - 0.12, u1 + 0.12, y0, y1 + 0.12, 0.03, c.gold); panel(out, 'bronze', p, u0, u1, y0, y1, 0.06, c.bronze); return; }
  face(out, 'granite', [p(u0, y0, -D), p(u0, y0, 0), p(u0, y1, 0), p(u0, y1, -D)], p.t, c.granite); face(out, 'granite', [p(u1, y0, -D), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, -D)], p.left, c.granite);
  face(out, 'granite', [p(u0, y1, -D), p(u1, y1, -D), p(u1, y1, 0), p(u0, y1, 0)], down, c.granite); face(out, 'paving', [p(u0, y0, -D), p(u1, y0, -D), p(u1, y0, 0), p(u0, y0, 0)], up, c.step);
  bar(out, 'gold', p, u0 - 0.12, u1 + 0.12, y1, y1 + 0.12, 0, 0.05, c.gold); bar(out, 'gold', p, u0 - 0.12, u0, y0, y1, 0, 0.05, c.gold); bar(out, 'gold', p, u1, u1 + 0.12, y0, y1, 0, 0.05, c.gold);
  panel(out, 'bronze', p, u0, u1, y0, y1, -D, c.bronze); const e = -D + 0.07, strip4 = (l, r, v, w, col, role = 'gold') => bar(out, role, p, l, r, v, w, -D, e, col);
  strip4(u0, u1, t, y1, c.gold); strip4(u0, a, y0, t, c.gold); strip4(b, u1, y0, t, c.gold);
  // double door with crossed bars in a field of small lozenges
  const dl = m - 0.8, dr = m + 0.8, dt = 3.05; strip4(dl - 0.07, dl, y0, dt, c.gold); strip4(dr, dr + 0.07, y0, dt, c.gold); strip4(dl - 0.07, dr + 0.07, dt, dt + 0.07, c.gold); strip4(m - 0.03, m + 0.03, y0, dt, c.gold);
  const line = (u, y, v, z, w, col) => { const l = Math.hypot(v - u, z - y), nx = (-(z - y) / l) * w, ny = ((v - u) / l) * w; face(out, 'gold', [p(u - nx, y - ny, e - 0.03), p(v - nx, z - ny, e - 0.03), p(v + nx, z + ny, e - 0.03), p(u + nx, y + ny, e - 0.03)], p.n, col); };
  for (const l of [dl, m]) for (let i = 0; i < 3; i++) { const v = y0 + 0.05 + (i * (dt - y0 - 0.1)) / 3, w = v + (dt - y0 - 0.1) / 3; line(l + 0.05, v, l + 0.75, w, 0.015, c.gold); line(l + 0.75, v, l + 0.05, w, 0.015, c.gold); }
  const s = lod > 2 ? 0.235 : 0.47, zig = (l, r, v, w) => { const n = Math.round((r - l) / s), k = Math.round((w - v) / (s * 1.6)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const x = l + ((r - l) * (i + 0.5)) / n, y = v + ((w - v) * (j + 0.5)) / k, q = s * 0.26; face(out, 'gold', [p(x - q, y, e - 0.04), p(x, y - q * 1.6, e - 0.04), p(x + q, y, e - 0.04), p(x, y + q * 1.6, e - 0.04)], p.n, c.gold); } };
  zig(a, dl - 0.07, y0, dt + 0.07); zig(dr + 0.07, b, y0, dt + 0.07); zig(a, b, dt + 0.07, t);
}
/** Dark metal canopy in two steps with patterned glass panes underneath. */
function canopy(out) {
  const x0 = -2.2, x1 = mirror(x0), m0 = -0.85, m1 = mirror(m0), z0 = FZ, z1 = 17.55, z2 = 18.0;
  const ring = (d) => [[x0 - d, z0], [x0 - d, z1 + d], [m0 - d, z1 + d], [m0 - d, z2 + d], [m1 + d, z2 + d], [m1 + d, z1 + d], [x1 + d, z1 + d], [x1 + d, z0]];
  const layers = lod < 2 ? [[0.1, 5.0, 5.34]] : [[0, 5.0, 5.12], [0.06, 5.12, 5.23], [0.12, 5.23, 5.34]];
  const cover = (r, y, dir) => { flat(out, 'metal', [r[0], r[1], r[6], r[7]], y, dir, c.canopy); flat(out, 'metal', [r[2], r[3], r[4], r[5]], y, dir, c.canopy); };
  layers.forEach(([d, a, b], i) => {
    const r = ring(d); r.forEach((q, k) => { if (k === 7) return; const p = frame(q, r[k + 1]); panel(out, 'metal', p, 0, p.L, a, b, 0, c.canopy); });
    if (i === 0) cover(r, a, down); else strip(out, 'metal', ring(layers[i - 1][0]), r, a, down, c.canopy);
  });
  cover(ring(layers.at(-1)[0]), 5.34, up);
  if (lod < 2) return;
  const panes = [[x0 + 0.3, m0 - 0.1, 17.25], [m0 + 0.2, 1.15, 17.7], [1.35, 3.21, 17.7], [3.41, m1 - 0.2, 17.7], [m1 + 0.1, x1 - 0.3, 17.25]];
  for (const [a, b, z] of panes) {
    const y = 4.985, lie = (x, w, v, u, col, role, h) => face(out, role, [[x, h, v], [w, h, v], [w, h, u], [x, h, u]], down, col);
    lie(a, b, 15.95, z, c.pale, 'glass', y); const mx = (a + b) / 2, mz = (15.95 + z) / 2, wx = (b - a) / 4, wz = (z - 15.95) / 4, t = 0.02, h = y - 0.012;
    if (lod < 3) { lie(mx - t, mx + t, 15.95, z, c.canopy, 'metal', h); lie(a, b, mz - t, mz + t, c.canopy, 'metal', h); continue; }
    const line = (e, f) => { const l = Math.hypot(f[0] - e[0], f[1] - e[1]), nx = (-(f[1] - e[1]) / l) * t, nz = ((f[0] - e[0]) / l) * t; face(out, 'metal', [[e[0] - nx, h, e[1] - nz], [f[0] - nx, h, f[1] - nz], [f[0] + nx, h, f[1] + nz], [e[0] + nx, h, e[1] + nz]], down, c.canopy); };
    const q = [[mx - wx, mz], [mx, mz - wz], [mx + wx, mz], [mx, mz + wz]]; q.forEach((e, i) => line(e, q[(i + 1) % 4]));
    line([a, 15.95], [mx - wx / 2, mz - wz / 2]); line([b, 15.95], [mx + wx / 2, mz - wz / 2]); line([a, z], [mx - wx / 2, mz + wz / 2]); line([b, z], [mx + wx / 2, mz + wz / 2]);
    line([a, mz], [mx - wx, mz]); line([mx + wx, mz], [b, mz]); line([mx, 15.95], [mx, mz - wz]); line([mx, mz + wz], [mx, z]);
  }
}
/** Stepped glass lantern under one end of the canopy. */
function lamp(out, x) {
  const tiers = [[0.53, 0.56], [0.42, 0.46], [0.32, 0.36], [0.21, 0.26]];
  tiers.forEach(([w, d], i) => {
    const y1 = 5.0 - i * 0.265, y0 = y1 - 0.265, z = FZ; block(out, 'glass', [x - w, y0 + 0.02, z], [x + w, y1, z + d], c.pale, { bottom: false });
    if (lod < 2) return;
    block(out, 'metal', [x - w - 0.02, y0 - 0.015, z], [x + w + 0.02, y0 + 0.02, z + d + 0.02], c.dark);
    const n = lod > 2 ? Math.round((2 * w) / 0.21) : 2; for (let j = 0; j <= n; j++) { const a = x - w + (2 * w * j) / n; block(out, 'metal', [a - 0.016, y0 + 0.02, z + d - 0.01], [a + 0.016, y1, z + d + 0.016], c.dark, { bottom: false }); }
  });
}
/** Flight of steps from the forecourt, each one longer than the step above it. */
function steps(out) {
  const n = 8, rise = 0.155, by = lod < 2 ? 4 : 1;
  for (let i = by; i <= n; i += by) {
    const y = PLINTH - rise * (i - by + 1), z = FZ + 0.34 * i, w = 0.26 * i, low = i + by > n ? BASE + 0.1 : y - rise * by, r = [[0.44 - w, FZ], [0.44 - w, z], [4.12 + w, z], [4.12 + w, FZ]];
    for (let k = 0; k < 3; k++) { const p = frame(r[k], r[k + 1]); panel(out, 'paving', p, 0, p.L, low, y, 0, c.step); }
    flat(out, 'paving', r, y, up, c.step);
  }
}

// ---- main body --------------------------------------------------------------------------------
function body(out) {
  const holesFront = [-0.76, 1.59, 3.94].map((x) => ({ u0: x + 3.32, u1: x + 3.32 + 1.36, y0: 6.85, y1: HEAD2 + 0.06, D: 0.16, lights: [0.5], transom: 0.42 }));
  const low = PARAPET - 0.45;
  for (const [a, b] of [[mirror(12.18), -3.32], [7.88, 12.18]]) wall(out, frame([a, FRONT], [b, FRONT]), low, SOFFIT);
  const B = frame(bay[1], bay[2]); wall(out, B, low, SOFFIT, holesFront); for (const h of holesFront) opening(out, B, h); wall(out, frame(bay[0], bay[1]), low, SOFFIT); wall(out, frame(bay[2], bay[3]), low, SOFFIT);
  for (const x of [-3.32, 7.88]) { bead(out, x, 11.7, PARAPET - 0.1, SOFFIT - 0.03); bead(out, x, 11.7, CORNICE, RIM - 0.09); }
  // rounded corners with one tall window on each floor
  const angles = [90, ...turn()];
  for (const right of [true, false]) {
    const ring = right ? curveR() : curveL(); ring.slice(1).forEach((b, i) => {
      const p = frame(ring[i], b), k = right ? i : ring.length - 2 - i, inside = angles[k] <= 61.1 && angles[k + 1] >= 30.4, first = Math.abs(angles[right ? k : k + 1] - (right ? 61 : 30.5)) < 0.1, last = Math.abs(angles[right ? k + 1 : k] - (right ? 30.5 : 61)) < 0.1;
      wall(out, p, BASE, PLINTH, [], { role: 'plinth', color: c.plinth });
      const holes = inside ? [[2.2, HEAD], [SILL2, HEAD2]].map(([y0, y1]) => ({ u0: 0, u1: p.L, y0, y1 })) : []; wall(out, p, PLINTH, SOFFIT, holes);
      for (const h of holes) curved(out, p, h, first, last, Math.abs(angles[right ? k + 1 : k] - 45.75) < 0.1);
    });
  }
  // north side: stair window, small lights and doors to the terrace (from the photographs)
  const E = frame([RIGHT, FRONT - R], [RIGHT, REAR]), z = (v) => FRONT - R - v, w = (z0, z1, y0, y1, more = {}) => ({ u0: z(z0), u1: z(z1), y0, y1, lights: [0.5], ...more });
  const north = [w(6.95, 5.45, 2.2, 4.28), w(4.2, 3.9, 2.2, 3.28, { lights: [], transom: 0 }), w(2.85, 2.5, 2.2, 3.28, { lights: [], transom: 0 }), w(1.1, -0.45, 2.2, 4.28), w(6.95, 5.75, 6.2, 8.28, { lights: [] }), w(4.08, 2.42, 4.95, 8.2, { transom: 0.7 }), w(0.8, -0.3, 6.2, 8.15, { lights: [] }), w(-5.75, -9.95, DECK + 0.05, 8.25, { sill: false, lights: [0.23, 0.5, 0.77], transom: 0.76 })];
  side(out, E, z(-4.1), north, true);
  // south side: only the terrace door is seen (from inside); the rest keeps the rhythm of the north side
  const W = frame([LEFT, REAR], [LEFT, FRONT - R]), v = (n) => n - REAR, s = (z0, z1, y0, y1, more = {}) => ({ u0: v(z0), u1: v(z1), y0, y1, lights: [0.5], ...more });
  const south = [...[-3.2, 0.1, 3.4].flatMap((a) => [s(a, a + 1.6, 2.2, 4.28), s(a, a + 1.6, 6.2, 8.28)]), s(-10.25, -6.05, DECK + 0.05, 8.25, { sill: false, lights: [0.23, 0.5, 0.77], transom: 0.76 })];
  side(out, W, v(-4.71), south, false);
  garden(out);
}
/** Side wall: beside the salon it starts above the salon's terrace. */
function side(out, p, at, holes, salonRight) {
  const [a, b, l, r] = salonRight ? [0, at, at, p.L] : [at, p.L, 0, at], inner = (h) => (h.u0 + h.u1) / 2 > l && (h.u0 + h.u1) / 2 < r;
  wall(out, p, BASE, PLINTH, [], { left: a, right: b, role: 'plinth', color: c.plinth });
  wall(out, p, PLINTH, SOFFIT, holes.filter((h) => !inner(h)), { left: a, right: b }); wall(out, p, DECK - 0.1, SOFFIT, holes.filter(inner), { left: l, right: r });
  for (const h of holes) opening(out, p, h);
}
/** One facet of a window that follows a rounded wall; `middle` sets an upright bar at its right end. */
function curved(out, p, h, first, last, middle = false) {
  const { y0, y1 } = h, D = 0.18, L = p.L, g = 0.12;
  if (lod < 2) { panel(out, 'gold', p, 0, L, y0, y1 + g, 0.03, c.gold); panel(out, 'glass', p, first ? g : 0, last ? L - g : L, y0, y1, 0.06, c.glass); return; }
  panel(out, 'glass', p, 0, L, y0, y1, -D, c.glass);
  for (const [y, dir] of [[y0, up], [y1, down]]) face(out, 'granite', [p(0, y, -D), p(L, y, -D), p(L, y, 0), p(0, y, 0)], dir, c.rib);
  if (first) { face(out, 'granite', [p(0, y0, -D), p(0, y0, 0), p(0, y1, 0), p(0, y1, -D)], p.t, c.rib); bar(out, 'gold', p, -g, 0, y0, y1 + g, -0.02, 0.05, c.gold); }
  if (last) { face(out, 'granite', [p(L, y0, -D), p(L, y0, 0), p(L, y1, 0), p(L, y1, -D)], p.left, c.rib); bar(out, 'gold', p, L, L + g, y0, y1 + g, -0.02, 0.05, c.gold); }
  bar(out, 'gold', p, 0, L, y1, y1 + g, 0, 0.05, c.gold); bar(out, 'granite', p, first ? -0.15 : 0, last ? L + 0.15 : L, y0 - 0.1, y0, 0, 0.09, c.coping);
  const f = 0.05, s = (l, r, v, w) => bar(out, 'metal', p, l, r, v, w, -D, -D + 0.05, c.dark), y = y0 + (y1 - y0) * 0.6;
  s(0, L, y0, y0 + 2 * f); s(0, L, y1 - 2 * f, y1); s(0, L, y - f, y + f); if (first) s(0, 2 * f, y0, y1); if (last) s(L - 2 * f, L, y0, y1); else if (middle) s(L - f, L, y0, y1);
}
/** Garden front: great doors, wide windows and the fluted band of four windows above. */
function garden(out) {
  const X0 = 15.55, p = frame([X0, REAR], [-11.1, REAR]), u = (x) => X0 - x, w = (a, b, y0, y1, more = {}) => ({ u0: u(a), u1: u(b), y0, y1, ...more });
  const door = w(6.4, -2.02, PLINTH, 4.42, { D: 0.3, lights: [], transom: 0, sill: false }), band = w(7.24, -2.82, 6.42, 8.55, { D: 0.3, lights: [], transom: 0.62 });
  const holes = [w(12.9, 9.05, 1.95, 4.42, { lights: [0.2, 0.8] }), door, w(mirror(9.05), mirror(12.9), 1.95, 4.42, { lights: [0.2, 0.8] }), w(12.92, 9.1, 6.42, 8.55, { lights: [0.2, 0.8] }), band, w(mirror(9.1), mirror(12.92), 6.42, 8.55, { lights: [0.2, 0.8] })];
  const a = u(RIGHT), b = u(LEFT);
  wall(out, p, BASE, PLINTH, [], { role: 'plinth', color: c.plinth }); wall(out, p, PLINTH, SOFFIT, holes, { left: a, right: b });
  for (const [l, r] of [[0, a], [b, p.L]]) wall(out, p, PLINTH, lod < 2 ? PARAPET : PARAPET - 0.13, [], { left: l, right: r });
  for (const h of holes) opening(out, p, h);
  const pier = (x0, x1, y0, y1) => { if (lod < 2) { panel(out, 'granite', p, u(x0), u(x1), y0, y1, 0.08, c.rib); return; } bar(out, 'granite', p, u(x0), u(x1), y0, y1, -0.3, -0.1, c.granite); flutes(out, p, u(x0), u(x1), y0, y1, -0.1); };
  pier(6.4, 5.62, PLINTH, 4.42); pier(mirror(5.62), -2.02, PLINTH, 4.42);
  if (lod > 1) {
    bar(out, 'granite', p, u(4.13), u(mirror(4.13)), PLINTH, 1.97, -0.3, -0.12, c.granite); // low stone panel between the two doors
    for (const x of [5.62, 4.13, mirror(4.13), mirror(5.62)]) bar(out, 'metal', p, u(x) - 0.06, u(x) + 0.06, PLINTH, 4.42, -0.3, -0.2, c.dark);
    for (const [x0, x1] of [[5.62, 4.13], [mirror(4.13), mirror(5.62)]]) { bar(out, 'metal', p, u(x0), u(x1), 3.6, 3.72, -0.3, -0.2, c.dark); bar(out, 'metal', p, (u(x0) + u(x1)) / 2 - 0.05, (u(x0) + u(x1)) / 2 + 0.05, PLINTH, 3.6, -0.3, -0.2, c.dark); }
  }
  const panes = [[6.34, 5.13], [3.97, 2.76], [mirror(2.76), mirror(3.97)], [mirror(5.13), mirror(6.34)]], cuts = [7.24, ...panes.flat(), -2.82];
  for (let i = 0; i < cuts.length; i += 2) pier(cuts[i], cuts[i + 1], 6.42, 8.55);
  if (lod > 1) for (const [x0, x1] of panes) for (const x of [x0, x1]) bar(out, 'gold', p, u(x) - 0.04, u(x) + 0.04, 6.42, 8.55, -0.3, -0.02, c.gold);
  for (const x of [RIGHT, LEFT]) { bead(out, x, REAR, PARAPET, SOFFIT - 0.03); bead(out, x, REAR, CORNICE, RIM - 0.09); }
}

// ---- cornice, roof terrace and attic ------------------------------------------------------------
function crown(out) {
  const U = upperRing(), O = offset(U, 0.8), I = offset(U, -0.3), n = U.length, edgeTop = CORNICE - (lod > 1 ? 0.05 : 0);
  rim(out, 'granite', O, SOFFIT, edgeTop, c.coping); strip(out, 'granite', U, O, SOFFIT, down, c.coping);
  if (lod > 1) { const e = offset(U, 0.83); rim(out, 'metal', e, edgeTop, CORNICE, c.dark); strip(out, 'metal', O, e, edgeTop, down, c.dark); strip(out, 'granite', U, e, CORNICE, up, c.deck); } else strip(out, 'granite', U, O, CORNICE, up, c.deck);
  if (lod > 2) { const m = offset(U, 0.08); rim(out, 'granite', m, SOFFIT - 0.09, SOFFIT, c.rib); strip(out, 'granite', U, m, SOFFIT - 0.09, down, c.rib); }
  rim(out, 'granite', U, CORNICE, RIM - 0.05, c.granite);
  if (lod > 1) { const e = offset(U, 0.04); rim(out, 'metal', e, RIM - 0.05, RIM, c.dark); strip(out, 'metal', U, e, RIM - 0.05, down, c.dark); strip(out, 'granite', I, e, RIM, up, c.coping); } else { rim(out, 'granite', U, RIM - 0.05, RIM, c.granite); strip(out, 'granite', I, U, RIM, up, c.coping); }
  rim(out, 'granite', I, ROOF_DECK, RIM, c.granite, true);
  // deck: the part over the middle bay and the convex rest
  flat(out, 'paving', I.slice(1, 5), ROOF_DECK, up, c.deck); flat(out, 'paving', [I[0], ...I.slice(5, n)], ROOF_DECK, up, c.deck);
  // attic with a flat copper roof
  const x0 = mirror(12.13), x1 = 12.13, z0 = -10.1, z1 = 7.3, A = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], P = offset(A, 0.42), f = (i) => frame(A[i], A[(i + 1) % 4]);
  const fr = f(0), re = f(2), sr = f(1), sl = f(3), top = 12.42, low = 11.15, h = (p, a, b, more = {}) => ({ u0: a, u1: b, y0: low, y1: top, lights: [0.5], transom: 0, sill: false, ...more });
  const X = (x) => x - x0, Y = (x) => x1 - x, attic = [[fr, [h(fr, X(-5.03), X(-3.72)), h(fr, X(-1.15), X(5.71), { lights: [0.2, 0.4, 0.6, 0.8] }), h(fr, X(mirror(-3.72)), X(mirror(-5.03)))]], [re, [h(re, Y(7.5), Y(-2.94), { D: 0.25, lights: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] })]], [sr, [h(sr, 4.2, 6.2), h(sr, 11.2, 13.2)]], [sl, [h(sl, 4.2, 6.2), h(sl, 11.2, 13.2)]]];
  for (const [p, holes] of attic) { wall(out, p, ROOF_DECK, ATTIC, holes); for (const q of holes) opening(out, p, q); }
  for (const [a, b] of [[7.5, 6.55], [mirror(6.55), -2.94]]) if (lod > 1) { bar(out, 'granite', re, Y(a), Y(b), low, top, -0.25, -0.08, c.granite); flutes(out, re, Y(a), Y(b), low, top, -0.08); }
  for (const [x, z] of A) bead(out, x, z, ROOF_DECK, ATTIC - 0.02);
  rim(out, 'granite', P, ATTIC, TOP - 0.06, c.coping); flat(out, 'granite', P, ATTIC, down, c.coping); rim(out, 'copper', P, TOP - 0.06, TOP, c.copper); flat(out, 'copper', P, TOP, up, c.copper);
  if (lod > 2) for (let x = P[0][0] + 0.65; x < P[1][0]; x += 0.65) { const s = frame([x, P[0][1]], [x, P[2][1]]); bar(out, 'copper', s, 0.12, s.L - 0.12, TOP, TOP + 0.03, -0.02, 0.02, c.copper); }
}

// ---- the two salons toward the garden, with their pergolas ------------------------------------------
function salons(out) {
  // square one on the north side, corners in three steps
  const inner = 16.05, z0 = -4.1, z1 = -4.54, x1 = 16.7, g0 = -10.95, gx = 15.55, chamfer = [[RIGHT, z0], [inner, z0], [x1, z1], [x1, g0], [gx, REAR], [RIGHT, REAR]];
  const ring = lod < 2 ? chamfer.slice(0, 5) : [[RIGHT, z0], [inner, z0], [inner, -4.32], [16.38, -4.32], [16.38, z1], [x1, z1], [x1, g0], [16.32, g0], [16.32, -11.16], [15.94, -11.16], [15.94, -11.38], [gx, -11.38], [gx, REAR]];
  const top = lod < 2 ? PARAPET : PARAPET - 0.13;
  ring.slice(1).forEach((b, i) => {
    const p = frame(ring[i], b), long = p.L > 4, holes = long ? [0.6, 2.55, 4.5].map((u0) => ({ u0, u1: u0 + 1.3, y0: 1.95, y1: 4.42 })) : [];
    wall(out, p, BASE, PLINTH, [], { role: 'plinth', color: c.plinth }); wall(out, p, PLINTH, top, holes); for (const h of holes) opening(out, p, h);
  });
  bead(out, 15.12, z0, PLINTH, top, 0.05); bead(out, inner, z0, PLINTH, top); bead(out, gx, REAR, PLINTH, top); bead(out, x1, g0, PLINTH, top); bead(out, x1, z1, PLINTH, top);
  terrace(out, chamfer, ([x]) => x === RIGHT && 'x');
  // round one on the south side with five windows between granite piers
  const cx = -11.1, cz = -8.15, rx = 3.28, rz = 3.44, turns = lod === 0 ? [0, 50, 90, 130, 180] : [0, 13, 35, 46, 68, 79, 101, 112, 134, 145, 167, 180], n = turns.length - 1;
  const onCurve = (g, r) => [cx - (rx + r) * Math.sin((g * Math.PI) / 180), cz - (rz + r) * Math.cos((g * Math.PI) / 180)], round = turns.map((g) => onCurve(g, 0));
  round.slice(1).forEach((b, i) => {
    const p = frame(round[i], b), holes = lod > 0 && i % 2 ? [{ u0: 0.02, u1: p.L - 0.02, y0: 1.95, y1: 4.42 }] : [];
    wall(out, p, BASE, PLINTH, [], { role: 'plinth', color: c.plinth }); wall(out, p, PLINTH, top, holes); for (const h of holes) opening(out, p, h);
  });
  const back = frame(round[n], [LEFT, round[n][1]]); wall(out, back, BASE, PLINTH, [], { role: 'plinth', color: c.plinth }); wall(out, back, PLINTH, top);
  bead(out, cx, REAR, PLINTH, top); bead(out, cx, round[n][1], PLINTH, top);
  terrace(out, [[LEFT, REAR], ...round, [LEFT, round[n][1]]], ([x]) => x === LEFT && 'x');
  if (lod === 0) return;
  // timber pergolas on round granite columns
  const post = (x, z) => { const k = [0, 4, 8, 12][lod], q = Array.from({ length: k }, (_, i) => { const g = (-2 * Math.PI * i) / k; return [x + 0.17 * Math.cos(g), z + 0.17 * Math.sin(g)]; }); rim(out, 'granite', q, DECK, 8.5, c.coping); flat(out, 'granite', q, 8.5, up, c.coping); if (lod > 1) rim(out, 'gold', offset(q, 0.015), 8.42, 8.5, c.gold); };
  for (const [x, z] of [[15.55, -4.75], [16.25, -4.95], [16.25, -6.9], [16.25, -8.8], [16.25, -10.7], [15.55, -10.95]]) post(x, z);
  for (const x of [16.25, 15.0]) block(out, 'timber', [x - 0.08, 8.5, -11.45], [x + 0.08, 8.68, -4.1], c.timber);
  const every = lod > 2 ? 0.42 : lod > 1 ? 0.6 : 1.2;
  for (let z = -11.3; z < -4.1; z += every) block(out, 'timber', [RIGHT, 8.68, z - 0.05], [17.0, 8.82, z + 0.05], c.timber);
  // over the round terrace beams spread like a fan from the house, with battens along the curve
  const cols = [15, 45, 75, 105, 135, 165], middle = [LEFT, cz], lerp = (q, f) => [middle[0] + (q[0] - middle[0]) * f, middle[1] + (q[1] - middle[1]) * f];
  const timber = (a, b, y0, y1, w) => { const p = frame(a, b); panel(out, 'timber', p, 0, p.L, y0, y1, w, c.timber); for (const [y, dir] of [[y1, up], [y0, down]]) face(out, 'timber', [p(0, y, -w), p(p.L, y, -w), p(p.L, y, w), p(0, y, w)], dir, c.timber); face(out, 'timber', [p(0, y0, -w), p(p.L, y0, -w), p(p.L, y1, -w), p(0, y1, -w)], p.back, c.timber); if (lod > 1) for (const [u, dir] of [[0, p.left], [p.L, p.t]]) face(out, 'timber', [p(u, y0, -w), p(u, y0, w), p(u, y1, w), p(u, y1, -w)], dir, c.timber); };
  for (const g of cols) { post(...onCurve(g, -0.45)); timber(middle, onCurve(g, 0.1), 8.5, 8.68, 0.07); }
  const rows = lod > 2 ? [0.34, 0.45, 0.56, 0.67, 0.78, 0.89, 1] : lod > 1 ? [0.4, 0.6, 0.8, 1] : [0.6, 1], stops = [2, ...cols, 178];
  for (const f of rows) for (let i = 1; i < stops.length; i++) timber(lerp(onCurve(stops[i - 1], 0.05), f), lerp(onCurve(stops[i], 0.05), f), 8.68, 8.8, 0.045);
}
/** Raised terrace before the garden doors, with steps between two low walls. */
function gardenTerrace(out) {
  const a = 7.43, b = mirror(a), z0 = REAR, zs = -13.05, zw = -13.5, x1 = 15.2, x0 = -10.95, wallTop = 1.95, t = 0.3;
  flat(out, 'paving', [[x0, z0], [x1, z0], [x1, zs], [x0, zs]], PLINTH, up, c.paving);
  for (const [l, r] of [[a, x1], [x0, b]]) {
    flat(out, 'paving', [[l, zs], [r, zs], [r, zw + t], [l, zw + t]], PLINTH, up, c.paving);
    block(out, 'granite', [l, BASE + 0.1, zw], [r, wallTop, zw + t], c.granite); // front wall
    const [s0, s1, e0, e1] = l === a ? [l, l + 0.85, r - t, r] : [r - 0.85, r, l, l + t];
    block(out, 'granite', [s0, BASE + 0.1, zw + t], [s1, wallTop, zs + 0.5], c.granite); block(out, 'granite', [e0, BASE + 0.1, zw + t], [e1, wallTop, z0 + 0.02], c.granite);
    if (lod > 1) { block(out, 'granite', [l - 0.05, wallTop, zw - 0.05], [r + 0.05, wallTop + 0.09, zw + t + 0.05], c.coping); block(out, 'granite', [s0 - 0.05, wallTop, zw + t + 0.05], [s1 + 0.05, wallTop + 0.09, zs + 0.55], c.coping); block(out, 'granite', [e0 - 0.05, wallTop, zw + t + 0.05], [e1 + 0.05, wallTop + 0.09, z0], c.coping); }
    for (const x of [s0, s1]) bead(out, x, zw, 0, wallTop, 0.05);
  }
  const n = 7, rise = 0.155, by = lod < 2 ? 7 : 1;
  for (let i = by; i <= n; i += by) { const y1 = PLINTH - rise * (i - by), y0 = i === n ? BASE + 0.1 : y1 - rise, z = zs - 0.33 * (i - by); for (const [x, s] of [[a, 1], [b, -1]]) face(out, 'paving', [[x, BASE + 0.1, zs + 0.5], [x, BASE + 0.1, z], [x, y1, z], [x, y1, zs + 0.5]].map((q) => (q[2] > z + 0.34 && i > by ? [q[0], q[1], z + 0.33] : q)), [s, 0, 0], c.step); face(out, 'paving', [[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], [0, 0, -1], c.step); if (i < n) face(out, 'paving', [[a, y0, z], [b, y0, z], [b, y0, z - 0.33], [a, y0, z - 0.33]], up, c.step); }
}

function villa(out, detail) {
  lod = detail;
  streetBlock(out); body(out); crown(out); salons(out); gardenTerrace(out);
}
export const buildSkyline = (out) => villa(out, 0);
export const buildDistrict = (out) => villa(out, 1);
export const buildStreet = (out) => villa(out, 2);
export const buildMaster = (out) => villa(out, 3);

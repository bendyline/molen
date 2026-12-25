/**
 * Tobolsk Kremlin: the white-plastered fortress on Trinity Cape above the Irtysh. St Sophia-Assumption Cathedral (1686) with
 * four blue domes round a gold one, the bell tower of 1799, the Intercession Cathedral, the gate church, the Bishop's House,
 * Remezov's Trading Arcades with four round towers, and the walls and towers of the bluff.
 *
 * Frame (footprint.json): +X east, +Z south, Y = 0 the level court (98 m over the sea). Every building stands in a frame of its
 * own (`placed`), set to its mapped outline. Heights come from cameras fitted together to six photographs at the mapped plan.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, course, cross, cut, facade, fan, fbox as box, flat, head, ngon, outline, pick, quad4, rect, rgb, shape, shifted, sidesOf, slope, surround, tri, turned, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  wood: { slot: 'roof', graph: 'wood_plain', roughness: 0.9 },
  blue: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.4 },
  gold: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.6 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WHITE = rgb('e4e3df'),
  SHADE = rgb('c3c2bd'),
  FOOT = rgb('cfccc4'),
  ROOF = rgb('454b52'),
  BLACK = rgb('34373a'),
  WOOD = rgb('7f7b77'),
  GREY = rgb('667284'),
  GREEN = rgb('4a7f59'),
  BROWN = rgb('6d5347'),
  BLUE = rgb('2347a8'),
  GOLD = rgb('d2a73f'),
  STAR = rgb('e6cf8c'),
  GLASS = rgb('2a3036'),
  BAR = rgb('7d6a4c'),
  DARK = rgb('1f1d1c'),
  DOOR = rgb('5d6f7e');

/** Level of the footings under every wall; the ground falls off outside the walls. */
const DEEP = -1.6;

/** Draws into `out` from a frame at [x, z] whose +X points `deg` clockwise from east on the map. */
function placed(out, [x, z], deg) {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const P = (p) => [x + p[0] * c - p[2] * s, p[1], z + p[0] * s + p[2] * c], N = (n) => [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c];
  const turn = (name) => (slot, ref, points, normal, ...rest) => out[name](slot, ref, points.map(P), N(normal), ...rest);
  return { addTriangle: turn('addTriangle'), addQuad: turn('addQuad'), addConvexPolygon: turn('addConvexPolygon') };
}
/** Two triangles for four corners that need not lie in one plane. */
const bent = (o, slot, a, b, c, d, color) => { tri(o, slot, a, b, c, color); tri(o, slot, a, c, d, color); };
/** A slab on a wall: the kit's fbox without its hidden back. */
function fbox(o, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom = false } = {}) {
  const p = F.P, [A, B, C, D] = [p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1)], [a, b, c, e] = [p(u0, y0, d0), p(u1, y0, d0), p(u1, y1, d0), p(u0, y1, d0)];
  quad4(o, slot, A, B, C, D, color); quad4(o, slot, a, A, D, e, color); quad4(o, slot, B, b, c, C, color); quad4(o, slot, D, C, c, e, color); if (bottom) quad4(o, slot, a, b, B, A, color);
}
/** A facade touching a cylinder at `turn` (from +Z towards +X), u = 0 at the touching line. */
const tangent = ([x, z], r, turn) => facade([x + r * Math.sin(turn), z + r * Math.cos(turn)], [Math.cos(turn), -Math.sin(turn)]);
const win = (u, y, w, h, kind = 'round', more = {}) => ({ u, y, w, h, head: kind, back: GLASS, bars: [1, 3], barColor: BAR, ...more });

/**
 * Four walls over a rectangle with openings per side: front (+Z), right (+X), back (−Z), left (−X). Openings carry `at`, the x
 * or z on that wall. `real` false lays them on the wall also from nearby.
 */
function walls(o, d, R, y0, y1, holes, { color = WHITE, depth = 0.35, n, frame, skip = [], real = d > 2 } = {}) {
  const [x0, z0, x1, z1] = R, S = sidesOf(rect(...R)), u = [(x) => x - x0, (z) => z1 - z, (x) => x1 - x, (z) => z - z0];
  S.forEach((F, i) => { if (skip.includes(i)) return; wall(o, real ? d : Math.min(d, 1), 'white', F, [0, F.length], y0, y1, d ? (holes[i] ?? []).map((h) => ({ ...h, u: u[i](h.at) })) : [], color, { depth, n: n ?? pick(d, 0, 0, 2, 4), frame: d > 2 ? frame : undefined }); });
}
/** A hipped or gabled roof over a rectangle: eaves `over` out at y, ridge at Y along the longer side or `axis`, hips of length `run`. */
function roof(o, d, R, y, Y, { over = 0.4, run, axis, color = ROOF, slot = 'roof', gable = [false, false], t = 0.16, wallColor = WHITE } = {}) {
  const [x0, z0, x1, z1] = R, alongX = (axis ?? (x1 - x0 > z1 - z0 ? 'x' : 'z')) === 'x', half = (alongX ? z1 - z0 : x1 - x0) / 2, k = run ?? half, m = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
  const E = [x0 - over, z0 - over, x1 + over, z1 + over], r0 = (alongX ? x0 : z0) + (gable[0] ? -over : k), r1 = (alongX ? x1 : z1) - (gable[1] ? -over : k), p = (v) => (alongX ? [v, Y, m] : [m, Y, v]), e = (x, z) => [x, y + t, z];
  const A = e(E[0], E[3]), B = e(E[2], E[3]), C = e(E[2], E[1]), D = e(E[0], E[1]);
  if (alongX) { quad4(o, slot, A, B, p(r1), p(r0), color); quad4(o, slot, C, D, p(r0), p(r1), color); if (!gable[1]) tri(o, slot, B, C, p(r1), color); if (!gable[0]) tri(o, slot, D, A, p(r0), color); }
  else { quad4(o, slot, B, C, p(r0), p(r1), color); quad4(o, slot, D, A, p(r1), p(r0), color); if (!gable[1]) tri(o, slot, A, B, p(r1), color); if (!gable[0]) tri(o, slot, C, D, p(r0), color); }
  if (d > 1) course(o, slot, rect(...R), [[0, y], [over, y], [over, y + t]], color);
  const W = rect(...R), top = y + ((Y - y - t) * half) / (half + over) + t;
  gable.forEach((g, i) => { if (!g) return; const [a, b] = alongX ? (i ? [W[1], W[2]] : [W[3], W[0]]) : i ? [W[0], W[1]] : [W[2], W[3]], F = wallFace(a, b), L = F.length; tri(o, 'white', F.P(0, y), F.P(L, y), F.P(L / 2, top), wallColor); if (d > 1) for (const s of [0, 1]) { const g0 = [L / 2, top - 0.05], e0 = [s ? L : 0, y + 0.1]; const q = [F.P(e0[0], e0[1], 0.12), F.P(g0[0], g0[1], 0.12), F.P(g0[0], g0[1] - 0.34, 0.12), F.P(s ? L - 0.7 : 0.7, e0[1], 0.12)]; quad4(o, 'trim', ...(s ? q : q.reverse()), wallColor); } });
}
/** A cornice under eaves round a rectangle. */
const cornice = (o, d, R, y, h, w, color = WHITE) => { if (d > 2) course(o, 'trim', rect(...R), [[0, y - h], [w * 0.45, y - h * 0.8], [w * 0.45, y - h * 0.45], [w, y - h * 0.2], [w, y], [0, y]], color); };
/** A white chimney with a dark cap: x, z its middle, half sizes a and b. */
function chimney(o, d, x, z, y0, y1, a, b) {
  if (d < 2) { fbox(o, 'white', facade([x - a, z], [1, 0]), 0, 2 * a, y0, y1 + 0.2, -b, b, WHITE); if (d) flat(o, 'white', facade([x + a, z - b], [-1, 0]), 0, 2 * a, y0, y1 + 0.2, 0, WHITE); return; }
  box(o, 'white', facade([x - a, z], [1, 0]), 0, 2 * a, y0, y1, -b, b, WHITE); slope(o, 'roof', rect(x - a - 0.22, z - b - 0.22, x + a + 0.22, z + b + 0.22), y1, rect(x - a * 0.6, z - b * 0.5, x + a * 0.6, z + b * 0.5), y1 + 0.45, BLACK, { top: true });
}
/** A string course. */
const band = (o, d, R, y, h = 0.25, w = 0.1, color = WHITE) => { if (d > 1) course(o, 'trim', rect(...R), [[0, y], [w, y + 0.05], [w, y + h], [0, y + h]], color); };
/** Evenly set marks. */
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** Ball, neck and cross over a small dome; `r` the ball's radius, from y to Y at the top of the cross. */
function finial(o, d, c, y, Y, r, along = [0, 1]) {
  const h = Y - y;
  if (d < 1) return turned(o, 'gold', c, [[y, r], [Y, 0]], 3, GOLD);
  const b = y + r * 1.9;
  if (d < 2 && r < 0.8) return turned(o, 'gold', c, [[y, r * 0.8], [Y, 0]], 4, GOLD);
  if (d < 2) return turned(o, 'gold', c, [[y, r * 0.35], [y + r, r], [b, r * 0.25], [Y, 0]], 4, GOLD);
  turned(o, 'gold', c, d < 3 ? [[y - 0.3 * r, r * 0.4], [y + 0.5 * r, r], [y + 1.2 * r, r * 0.9], [b, r * 0.2]] : [[y - 0.3 * r, r * 0.4], [y + 0.15 * r, r * 0.5], [y + 0.55 * r, r * 0.95], [y + 0.95 * r, r], [y + 1.4 * r, r * 0.7], [b, r * 0.2], [b + 0.12 * h, 0.05]], pick(d, 3, 4, 6, 12), GOLD);
  cross(o, d < 3 ? 1 : 3, c, b, Y - b, GOLD, { slot: 'gold', bars: d > 2 && r > 0.5 ? 3 : 1, along, t: pick(d, 0, 0, 0.045, 0.032) * (Y - b) });
}
/** Gilded lantern between a dome and its ball: rows [y, r], openings of `tint` in its middle. */
function lantern(o, d, c, rows, tint) {
  if (d < 1) return;
  turned(o, 'gold', c, pick(d, [], [rows[0], rows.at(-1)], rows.length > 5 ? [rows[0], rows[2], rows[3], rows.at(-1)] : rows, rows), pick(d, 4, 4, 8, 8), GOLD, { rotation: Math.PI / 8 });
  if (d > 2) { const [[a, ra], [b, rb]] = [rows[1], rows[2]], h = b - a; for (let i = 0; i < 8; i++) { const F = tangent(c, Math.min(ra, rb) * Math.cos(Math.PI / 8) + 0.05, (i * TAU) / 8), w = Math.min(ra, rb) * 0.4; shape(o, 'glass', F, outline({ u: 0, y: a + h * 0.16, w, h: h * 0.7, head: 'round' }, 2), 0.02, tint); } }
}
/** Gold stars in staggered rows on a dome given by rows [y, r]. */
function stars(o, d, c, rows, y0, y1, k, n, s) {
  if (d < 2) return;
  const at = (y) => { for (let i = 0; i + 1 < rows.length; i++) if (y <= rows[i + 1][0]) { const [a, b] = [rows[i], rows[i + 1]], t = (y - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return 0; };
  for (let j = 0; j < k; j++) { const y = y0 + ((y1 - y0) * j) / (k - 1), r = at(y), g = (at(y + 0.15) - at(y - 0.15)) / 0.3; for (let i = 0; i < n; i++) { const F = tangent(c, r + 0.05, ((i + (j % 2) / 2) * TAU) / n), P = (u, v) => F.P(u, y + v, g * v); quad4(o, 'gold', P(0, -s), P(s, 0), P(0, s), P(-s, 0), STAR); } }
}
/** Blind arches round a drum: thin shafts and round heads, `bays` of them; `lit(i)` says where a window opens. */
function arcature(o, d, c, r, y0, y1, bays, turn, lit, w, n = 2) {
  const step = TAU / bays, b = 2 * r * Math.sin(step / 2);
  for (let i = 0; i < bays; i++) {
    const F = tangent(c, r, turn + i * step), G = tangent(c, r, turn + (i + 0.5) * step);
    if (d > 2) { fbox(o, 'trim', G, -0.1, 0.1, y0, y1, -0.05, 0.1, WHITE); const a = { u: 0, y: y1, w: b - 0.34, h: (b - 0.34) / 2, head: 'round' }; const p = outline(a, n).slice(1, -1), q = outline(a, n, 0.16).slice(1, -1); for (let k = 0; k + 1 < p.length; k++) { quad4(o, 'trim', F.P(...q[k], 0.08), F.P(...p[k], 0.08), F.P(...p[k + 1], 0.08), F.P(...q[k + 1], 0.08), WHITE); quad4(o, 'trim', F.P(...p[k], 0.08), F.P(...p[k], -0.14), F.P(...p[k + 1], -0.14), F.P(...p[k + 1], 0.08), SHADE); } }
    if (d > 0 && lit(i)) { const O = { u: 0, y: y0 + 0.3, w, h: y1 - y0 + 0.1, head: 'round' }; shape(o, 'glass', F, outline(O, pick(d, 0, 0, 2, 4)), 0.03, GLASS); if (d > 2) surround(o, F, O, 4, { w: 0.09, d: 0.07, color: WHITE, base: -0.1 }); }
  }
}

/** A window of St Sophia: barred opening in a frame of thin shafts under a scalloped crest. */
function crest(o, d, F, u, y, w) {
  if (d < 2) return;
  if (d > 2) fbox(o, 'trim', F, u - w * 0.78, u + w * 0.78, y, y + 0.16, -0.05, 0.2, WHITE, { bottom: true });
  for (const [k, r, h] of d > 2 ? [[-0.5, 0.3, 0.42], [0.5, 0.3, 0.42], [0, 0.36, 0.72]] : [[0, 0.6, 0.72]]) { const O = { u: u + k * w, y: y + 0.16, w: 2 * r * w, h: h * w * 1.1, head: 'round', rise: h * w * 1.1 }; shape(o, 'trim', F, outline(O, d > 2 ? 3 : 2), 0.12, WHITE); if (d > 2) { const p = outline(O, 3); for (let i = 0; i + 1 < p.length; i++) quad4(o, 'trim', F.P(...p[i], 0), F.P(...p[i], 0.12), F.P(...p[i + 1], 0.12), F.P(...p[i + 1], 0), SHADE); } }
}

const MAIN = [2.54, 0.35], DX = 8.4, DZ = 7.33;
/** St Sophia-Assumption Cathedral. −Z is its north side, −X its west front. */
function cathedral(out, d) {
  const o = placed(out, [-78.11, -52.39], 15.48), R = [-15.7, -11.5, 15.6, 11.8], [x0, z0, x1, z1] = R, S = sidesOf(rect(...R));
  const north = [-10.35, -6.45, -1.5, 2.6].map((at) => ({ ...win(0, 8.3, 1.35, 2.85), at })), west = [...[-6.9, 0.3, 7.35].map((at) => ({ ...win(0, 8.3, 1.45, 2.85), at })), { ...win(0, 2.6, 1.4, 2.8), at: -6.9 }];
  walls(o, d, R, DEEP, 14.75, [[], [], north, west], { real: true, depth: 0.55, frame: { w: 0.24, d: 0.12, color: WHITE } });
  for (const [i, L] of [[2, north.map((h) => [x1 - h.at, h])], [3, west.map((h) => [h.at - z0, h])]]) for (const [u, h] of L) crest(o, d, S[i], u, h.y + h.h + 0.55, h.w);
  if (d) course(o, 'trim', rect(...R), pick(d, [], [[0, 14.7], [0.4, 15.6], [0.4, 16.15], [0, 16.2]], [[0, 14.75], [0.16, 14.85], [0.16, 15.1], [0.24, 15.55], [0.45, 15.8], [0.45, 16.1], [0, 16.2]], [[0, 14.75], [0.16, 14.85], [0.16, 15.05], [0.24, 15.1], [0.24, 15.55], [0.45, 15.8], [0.45, 16.1], [0, 16.2]]), WHITE);
  if (d > 1) for (const F of S) {
    for (const u of [0.45, F.length - 0.45]) fbox(o, 'trim', F, u - 0.45, u + 0.45, 0, 14.75, -0.05, 0.12, WHITE);
    if (d > 2) for (let u = 0.8; u < F.length - 0.6; u += 0.62) { tri(o, 'paint', F.P(u, 15.12, 0.26), F.P(u + 0.21, 15.5, 0.27), F.P(u - 0.21, 15.5, 0.27), SHADE); }
  }
  // Gables of the roof: three round-headed fields on every side under one dark edge.
  const X = [[10.75, 3.35], [1.7, 4.65], [-8.95, 5.15]], Z = [[-7, 3.3], [0.6, 3.55], [8.2, 3.35]], n = pick(d, 0, 2, 4, 7);
  S.forEach((F, i) => (i % 2 ? Z : X).forEach(([c, hw], j) => {
    const u = [c - x0, z1 - c, x1 - c, c - z0][i], arc = (h, rise) => (d ? head('round', h, n, rise) : [[-h, 0], [-0.7 * h, 0.84 * rise], [0.7 * h, 0.84 * rise], [h, 0]]).map(([a, b]) => [u + a, 16.15 + b]), A = arc(hw + 0.3, 3), B = arc(hw + 0.52, 3.26), I = arc(hw - 0.4, 2.45);
    if (d < 3) fan(o, 'white', A.slice().reverse().map(([a, b]) => F.P(a, b, 0)), WHITE);
    for (let k = 0; d && k + 1 < A.length; k++) {
      quad4(o, 'roof', F.P(...B[k], 0.4), F.P(...B[k + 1], 0.4), F.P(...B[k + 1], -5.4), F.P(...B[k], -5.4), BLACK);
      if (d > 1) quad4(o, 'roof', F.P(...B[k], 0.4), F.P(...A[k], 0.4), F.P(...A[k + 1], 0.4), F.P(...B[k + 1], 0.4), BLACK);
      if (d > 2) { quad4(o, 'roof', F.P(...A[k], 0.4), F.P(...A[k], -0.05), F.P(...A[k + 1], -0.05), F.P(...A[k + 1], 0.4), BLACK); quad4(o, 'white', F.P(...A[k], 0), F.P(...I[k], 0), F.P(...I[k + 1], 0), F.P(...A[k + 1], 0), WHITE); quad4(o, 'white', F.P(...I[k], 0), F.P(...I[k], -0.25), F.P(...I[k + 1], -0.25), F.P(...I[k + 1], 0), SHADE); }
    }
    if (d > 1) fan(o, 'white', I.slice().reverse().map(([a, b]) => F.P(a, b, d > 2 ? -0.25 : 0.05)), d > 2 ? WHITE : rgb('dbdad5'));
    if (d > 1 && j) { const v = u + (i < 2 ? (i ? 1 : -1) : i === 2 ? -1 : 1) * 0; const m = [[(X[0][0] - X[0][1] + X[1][0] + X[1][1]) / 2, (X[1][0] - X[1][1] + X[2][0] + X[2][1]) / 2], [(Z[0][0] + Z[0][1] + Z[1][0] - Z[1][1]) / 2, (Z[1][0] + Z[1][1] + Z[2][0] - Z[2][1]) / 2]][i % 2][j - 1], w = [m - x0, z1 - m, x1 - m, m - z0][i]; if (v) fbox(o, 'trim', F, w - 0.45, w + 0.45, 13.4, 14.8, -0.05, 0.16, WHITE, { bottom: true }); }
  }));
  slope(o, 'roof', shifted(rect(...R), 0.1, true), 16.2, rect(MAIN[0] - 4.7, MAIN[1] - 4.7, MAIN[0] + 4.7, MAIN[1] + 4.7), 21.8, ROOF, { top: d > 0 });
  // The gold dome on its drum of sixteen bays, a window in every other one.
  turned(o, 'white', MAIN, pick(d, [[21, 4.4], [29.3, 4.4]], [[21, 4.35], [28.7, 4.35], [29.4, 4.8]], [[21, 4.35], [28.5, 4.35], [28.8, 4.7], [29.3, 4.85], [29.45, 4.85]], [[21, 4.5], [21.9, 4.5], [22.05, 4.35], [28.45, 4.35], [28.6, 4.55], [28.9, 4.6], [29.1, 4.85], [29.45, 4.85]]), pick(d, 6, 9, 16, 32), WHITE);
  if (d > 0) arcature(o, d, MAIN, 4.35, 22.6, 27, 16, 0, (i) => i % 2 === 0, 0.85, 3);
  const G = [[29.45, 4.85], [29.8, 4.15], [30.4, 4.02], [31.2, 4.4], [32.3, 4.7], [33.3, 4.5], [34.3, 3.85], [35.2, 2.8], [36.3, 1.5]];
  turned(o, 'gold', MAIN, pick(d, [G[0], G[4], [38, 0]], [G[0], G[2], G[4], G[6], G[8]], G, G), pick(d, 6, 9, 16, 28), GOLD);
  lantern(o, d, MAIN, [[36.2, 1.7], [36.9, 1.3], [39.8, 1.25], [40, 1.65], [40.35, 1.65], [40.6, 1.05], [42, 0.95], [42.3, 0.5], [43.1, 0.4]], BAR);
  finial(o, d, MAIN, 43, 50.3, 1.07);
  // Four blue domes with gold stars.
  for (const [sx, sz] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) {
    const c = [MAIN[0] + sx * DX, MAIN[1] + sz * DZ], m = pick(d, 5, 7, 10, 16);
    turned(o, 'white', c, pick(d, [[18, 2.6], [26, 2.7]], [[18, 2.6], [26.1, 2.85]], [[18, 2.62], [21.2, 2.7], [25.3, 2.62], [25.9, 2.95], [26.1, 2.95]], [[18, 2.62], [20.7, 2.62], [20.8, 2.78], [21.2, 2.78], [21.35, 2.6], [25.2, 2.6], [25.4, 2.8], [25.7, 2.82], [25.9, 2.95], [26.1, 2.95]]), m, WHITE);
    if (d > 0) arcature(o, d, c, 2.6, 21.5, 24.2, 10, Math.PI / 2, (i) => i % 5 === 0, 0.7);
    if (d > 1) for (let i = 0; i < 10; i++) { const F = tangent(c, 2.7, Math.PI / 2 + ((i + 0.5) * TAU) / 10); shape(o, 'trim', F, outline({ u: 0, y: 19.3, w: 1.5, h: 1.75, head: 'keel', rise: 0.95 }, d > 2 ? 3 : 1), 0.06, WHITE); }
    const B = [[26.1, 2.95], [26.5, 2.35], [26.9, 2.08], [27.6, 2.12], [28.5, 2.24], [29.2, 2.18], [29.9, 1.8], [30.4, 1.25], [30.8, 0.7]];
    turned(o, 'blue', c, pick(d, [B[0], B[5], [31.8, 0]], [B[0], B[2], B[5], [31.6, 0.4]], [B[0], B[2], B[4], B[6], B[8]], B), m, BLUE);
    stars(o, d, c, B, 27, 30.1, pick(d, 0, 0, 3, 5), pick(d, 0, 0, 7, 12), pick(d, 0, 0, 0.16, 0.13));
    lantern(o, d, c, [[30.7, 0.85], [31, 0.72], [32, 0.7], [32.1, 0.92], [32.35, 0.9], [32.6, 0.5], [33.2, 0.3]], BLUE);
    if (d) finial(o, d, c, d > 1 ? 33.4 : 32.4, 38.4, 0.76);
  }
  // Three apses under dark half domes.
  for (const [z, r, y, h, wide] of [[-8.3, 3.35, 8.9, 2.5, 4.1], [-0.3, 4.6, 8.9, 3.9, 5.9], [8.3, 3.35, 8.9, 2.5, 4.1]]) {
    const m = pick(d, 2, 4, 7, 12), at = (k, e) => { const t = ((k / m) * Math.PI); return [x1 - 0.05 + (wide + e) * Math.sin(t), z + (r + e) * Math.cos(t)]; }, P = Array.from({ length: m + 1 }, (_, k) => at(k, 0));
    for (let k = 0; k < m; k++) { const F = wallFace(P[k], P[k + 1]); flat(o, 'white', F, 0, F.length, DEEP, y, 0, WHITE); }
    if (d > 1) course(o, 'trim', P, d < 3 ? [[0, y - 0.8], [0.35, y - 0.1], [0.35, y]] : [[0, y - 0.8], [0.12, y - 0.7], [0.12, y - 0.45], [0.35, y - 0.1], [0.35, y], [0, y]], WHITE, { closed: false });
    const K = pick(d, 1, 2, 3, 6), prof = Array.from({ length: K + 1 }, (_, j) => { const t = (j / K) * (Math.PI / 2); return [y + (d ? 0.02 : 0) + h * Math.sin(t), Math.cos(t)]; }), D = (k, j) => { const t = (k / m) * Math.PI, q = prof[j][1]; return [x1 - 0.05 + (wide + 0.4) * q * Math.sin(t), prof[j][0], z + (r + 0.4) * q * Math.cos(t)]; };
    for (let j = 0; j < K; j++) for (let k = 0; k < m; k++) if (j === K - 1) tri(o, 'roof', D(k, j), D(k + 1, j), D(k, K), BLACK); else bent(o, 'roof', D(k, j), D(k + 1, j), D(k + 1, j + 1), D(k, j + 1), BLACK);
    if (d) for (const t of r > 4 ? [0.27, 0.5, 0.73] : [0.42]) { const p = at(m * t, 0), q = at(m * t + 0.01, 0), F = facade(p, [q[0] - p[0], q[1] - p[1]]); const O = { u: 0, y: 1.6, w: 1.05, h: 2.6, head: 'round' }; shape(o, 'glass', F, outline(O, pick(d, 0, 0, 2, 4)), 0.1, GLASS); if (d > 1) { surround(o, F, O, d > 2 ? 4 : 2, { w: 0.22, d: 0.2, color: WHITE, base: -0.25, foot: true }); if (d > 2) { fbox(o, 'trim', F, -0.95, 0.95, 4.6, 4.8, -0.2, 0.25, WHITE, { bottom: true }); shape(o, 'trim', F, outline({ u: 0, y: 4.8, w: 1.75, h: 1.5, head: 'keel', rise: 1.4 }, 4), 0.16, WHITE); } } }
  }
  if (d) { turned(o, 'gold', [17.2, -0.3], [[12.4, 0.75], [13.4, 0.42]], pick(d, 4, 5, 8, 8), GOLD); finial(o, d, [17.2, -0.3], 13.6, 17, 0.5); }
  // Low range along the north side with two small cupolas.
  const a = [-13.7, -17.85, 16, z0], W = (at) => ({ ...win(0, 2.2, 1.5, 2.25, 'flat', { bars: [2, 3] }), at });
  walls(o, d, a, DEEP, 6.3, [[], [{ ...W(-14.7), w: 1.1 }], [-10, -6.1, -2.2, 6.5].map(W), []], { skip: [0], depth: 0.3 });
  const y1 = 8.25, k1 = 0.4; quad4(o, 'roof', [a[0] - k1, 6.38, a[1] - k1], [a[0] + 3.2, y1, z0], [a[2] + k1, y1, z0], [a[2] + k1, 6.38, a[1] - k1], ROOF); tri(o, 'roof', [a[0] - k1, 6.38, a[1] - k1], [a[0] - k1, 6.38, z0], [a[0] + 3.2, y1, z0], ROOF);
  tri(o, 'white', [a[2], 6.3, z0], [a[2], 6.3, a[1]], [a[2], y1 - 0.05, z0], WHITE);
  if (d) { course(o, 'roof', [[a[2], z0], [a[2], a[1]], [a[0], a[1]], [a[0], z0]], [[0, 6.2], [k1, 6.2], [k1, 6.38]], ROOF, { closed: false }); }
  if (d > 1) course(o, 'trim', [[a[2], z0], [a[2], a[1]], [a[0], a[1]], [a[0], z0]], [[0, 5.6], [0.12, 5.7], [0.28, 6.1], [0.28, 6.2]], WHITE, { closed: false });
  const N = facade([5.7, a[1]], [-1, 0]), V = facade([a[0], a[1]], [0, 1]);
  if (d) wall(o, d, 'white', N, [0, 6.8], DEEP, [[0, 6.35], [3.4, 8], [6.8, 6.35]], d ? [W(0)].map((h) => ({ ...h, u: 3.45, w: 1.9 })) : [], WHITE, { d: 0.35, depth: 0.35 });
  if (d) for (const s of [[0, -1], [6.8, 1]]) { const F = facade(N.P(s[0], 0, 0.35).filter((_, i) => i !== 1), s[1] > 0 ? [0, 1] : [0, -1]); if (s[1] > 0) flat(o, 'white', F, 0, 0.4, DEEP, 6.35, 0, WHITE); else flat(o, 'white', F, -0.4, 0, DEEP, 6.35, 0, WHITE); }
  if (d) { const r = (u, y, v) => N.P(u, y, v); quad4(o, 'roof', r(-0.35, 6.25, 0.7), r(3.4, 8.2, 0.7), r(3.4, 8.2, -6.2), r(-0.35, 6.25, -6.2), ROOF); quad4(o, 'roof', r(3.4, 8.2, 0.7), r(7.15, 6.25, 0.7), r(7.15, 6.25, -6.2), r(3.4, 8.2, -6.2), ROOF); }
  if (d > 1) { fbox(o, 'trim', N, 0, 6.8, 6, 6.3, 0.3, 0.55, WHITE, { bottom: true }); for (const u of [0.35, 1.3, 5.5, 6.45]) fbox(o, 'trim', N, u - 0.3, u + 0.3, 0, 6, 0.3, 0.47, WHITE); }
  // West end of the range: a door between pilasters under a low pediment.
  if (d) { flat(o, 'paint', V, 2.45, 4.1, 0.9, 3.15, 0.06, DOOR); }
  if (d > 1) { for (const u of [0.35, 1.7, 5.1, 6.0]) fbox(o, 'trim', V, u - 0.32, u + 0.32, 0, 5.6, -0.05, 0.16, WHITE); fbox(o, 'trim', V, 0, 6.3, 6.1, 6.35, -0.05, 0.36, WHITE, { bottom: true }); fan(o, 'white', [V.P(0.1, 6.35, 0.1), V.P(6.3, 6.35, 0.1), V.P(3.2, 7.4, 0.1)], WHITE); quad4(o, 'roof', V.P(-0.35, 6.3, 0.4), V.P(3.2, 7.5, 0.4), V.P(3.2, 7.5, -2), V.P(-0.35, 6.3, -2), ROOF); quad4(o, 'roof', V.P(3.2, 7.5, 0.4), V.P(6.35, 6.43, 0.4), V.P(6.35, 6.43, -2), V.P(3.2, 7.5, -2), ROOF); abox(o, 'white', [a[0] - 1.2, DEEP, a[1] + 1.9], [a[0], 0.85, a[1] + 4.6], FOOT); }
  const c1 = [2.2, -14.5], c2 = [12.9, -14.6], eight = pick(d, 4, 5, 8, 8);
  turned(o, 'roof', c1, d > 1 ? [[7, 3.4], [8.6, 2.2], [9.5, 1.65]] : [[7, 3.4], [9.5, 1.65]], eight, BLACK, { rotation: Math.PI / 8 }); turned(o, 'white', c1, [[9, 1.5], [12, 1.5]], eight, WHITE, { rotation: Math.PI / 8 }); turned(o, 'gold', c1, pick(d, [[12, 1.7], [13.9, 0]], [[11.9, 1.85], [12.7, 1.7], [13.9, 0.2]], [[11.8, 1.5], [11.9, 1.9], [12.15, 1.8], [12.7, 1.7], [13.3, 1], [13.9, 0.2]], [[11.8, 1.5], [11.9, 1.9], [12.15, 1.8], [12.7, 1.72], [13.1, 1.35], [13.5, 0.6], [13.9, 0.2]]), eight, GOLD, { rotation: Math.PI / 8 });
  if (d) finial(o, d, c1, 13.9, 16.5, 0.28);
  if (d > 1) for (let i = 0; i < 8; i += 2) flat(o, 'glass', tangent(c1, 1.5 * Math.cos(Math.PI / 8), (i * TAU) / 8), -0.3, 0.3, 9.9, 11.4, 0.03, GLASS);
  if (d) turned(o, 'white', c2, [[7, 0.75], [8.95, 0.75]], eight, WHITE, { rotation: Math.PI / 8 }); if (d) turned(o, 'gold', c2, d > 1 ? [[8.9, 0.98], [9.4, 0.6], [10.1, 0.35]] : [[8.9, 0.98], [10.7, 0]], eight, GOLD, { rotation: Math.PI / 8 }); if (d) finial(o, d, c2, 10.3, 13.4, 0.42);
  // West porch and the two sloping buttresses.
  const p = [-20.3, -2.2, x0, 4.4], f = facade([p[0], p[1]], [0, 1]), door = { u: 3.3, y: 0.95, w: 3.9, h: 4.4, head: 'round', back: WHITE, backSlot: 'white', depth: 0.8 };
  walls(o, d, p, DEEP, 6.1, [[{ ...win(0, 1.9, 1.05, 2.7), at: -18.2 }], [], [{ ...win(0, 1.9, 1.05, 2.7), at: -18.2 }], []], { skip: [1, 3], depth: 0.4 });
  wall(o, d, 'white', f, [0, 6.6], DEEP, 6.1, d ? [door] : [], WHITE, { n: pick(d, 0, 0, 4, 7) });
  if (d > 1) { const O = { u: 3.3, y: 0.95, w: 1.65, h: 3.3, head: 'round' }, e = d > 2 ? 6 : 3; shape(o, 'paint', f, outline(O, e), -0.74, DOOR); surround(o, f, O, e, { w: 0.35, d: -0.55, base: -0.8, color: WHITE }); surround(o, f, { ...O, w: 3.0, h: 3.95 }, e, { w: 0.28, d: -0.3, base: -0.8, color: WHITE }); shape(o, 'gold', f, outline({ u: 3.3, y: 6.35, w: 1.6, h: 0.8, head: 'round' }, 4), 0.06, GOLD); for (let k = 0; k < 4; k++) abox(o, 'white', [p[0] - 0.35 * (4 - k), DEEP, 0], [p[0] + 0.1, 0.23 * (k + 1), 2.2], FOOT); if (d > 2) for (const u of [0.3, 6.3]) fbox(o, 'trim', f, u - 0.3, u + 0.3, 0, 5.6, -0.05, 0.15, WHITE); }
  roof(o, d, p, 6.1, 8.15, { axis: 'x', gable: [true, true], color: BLACK, over: 0.45 }); cornice(o, d, p, 6.1, 0.6, 0.25);
  if (d) for (const z of [z0 + 0.1, z1 - 2.1]) { const q = (x, y, v) => [x, y, z + v * 2], top = 5.3, far = -19.6; quad4(o, 'roof', q(far, 0.4, 0), q(far, 0.4, 1), q(x0, top, 1), q(x0, top, 0), BLACK); fan(o, 'white', [q(far, DEEP, 1), q(x0, DEEP, 1), q(x0, top - 0.02, 1), q(far, 0.38, 1)], WHITE); fan(o, 'white', [q(x0, DEEP, 0), q(far, DEEP, 0), q(far, 0.38, 0), q(x0, top - 0.02, 0)], WHITE); quad4(o, 'white', q(far, DEEP, 0), q(far, DEEP, 1), q(far, 0.4, 1), q(far, 0.4, 0), WHITE); }
}

/** The bell tower of 1799: three diminishing storeys, a clock storey and a gilded dome with a lantern. */
function bellTower(out, d) {
  const o = placed(out, [-73.04, 5.75], 13.47), sq = (a, b = a) => [-a, -b, a, b];
  const belfry = (y, w, h) => (d ? [{ u: 0, at: 0, y, w, h, head: 'round', back: DARK, backSlot: 'paint', depth: 1.55 }] : []);
  const base = sq(7.77, 6.72), gate = (at) => ({ ...win(0, 0, 2.3, 6, 'round', { bars: [2, 4] }), at });
  walls(o, d, base, DEEP, 14.3, [[], [gate(0)], [], [gate(0)]], { depth: 0.6, n: pick(d, 0, 0, 3, 6), frame: { w: 0.3, d: 0.12, color: WHITE } });
  slope(o, 'roof', shifted(rect(...base), 0.45, true), 14.6, rect(...sq(6.2)), 15.9, BLACK);
  if (d) course(o, 'trim', rect(...base), d > 1 ? [[0, 13.2], [0.12, 13.3], [0.12, 13.7], [0.4, 14.1], [0.4, 14.3], [0.45, 14.45], [0.45, 14.6]] : [[0, 13.6], [0.45, 14.2], [0.45, 14.6]], WHITE);
  const top = (R, y, Y, r, color = BLACK) => slope(o, 'roof', shifted(rect(...R), r, true), y, rect(...R), Y, color);
  for (const [i, F] of sidesOf(rect(...base)).entries()) { const m = F.length / 2, e = 4.1; if (d) { tri(o, 'white', F.P(m - e, 14.55, 0.5), F.P(m + e, 14.55, 0.5), F.P(m, 16.3, 0.5), WHITE); quad4(o, 'roof', F.P(m - e - 0.5, 14.5, 0.65), F.P(m, 16.55, 0.65), F.P(m, 16.55, -1.6), F.P(m - e - 0.5, 14.5, -1.6), BLACK); quad4(o, 'roof', F.P(m, 16.55, 0.65), F.P(m + e + 0.5, 14.5, 0.65), F.P(m + e + 0.5, 14.5, -1.6), F.P(m, 16.55, -1.6), BLACK); }
    if (d > 1) for (const s of [0, 1]) for (let y = 0; y < 12.9; y += d > 2 ? 1.18 : 13) { const w = i % 2 ? 1.5 : 1.7; fbox(o, 'trim', F, s ? F.length - w : 0, s ? F.length : w, y + 0.05, y + (d > 2 ? 1.08 : 12.95), -0.05, 0.14, WHITE); } }
  const two = sq(5.95), pl = sq(6.25), three = sq(4.85), clock = sq(4.75);
  walls(o, d, pl, 15.2, 17.6, []); if (d) top(pl, 17.55, 17.85, 0.2);
  walls(o, d, two, d ? 17.6 : 15.2, d ? 26.4 : 28.9, [0, 1, 2, 3].map(() => belfry(18.9, 2.8, 6.1)), { real: true, n: pick(d, 0, 0, 3, 6) });
  if (d) course(o, 'trim', rect(...two), pick(d, [], [[0, 26.4], [0.12, 27.8], [0.65, 28.5], [0.65, 28.9]], [[0, 26.2], [0.15, 26.35], [0.15, 26.6], [0.08, 26.7], [0.08, 27.7], [0.3, 27.9], [0.65, 28.5], [0.65, 28.9]], [[0, 26.2], [0.15, 26.35], [0.15, 26.6], [0.08, 26.7], [0.08, 27.7], [0.3, 27.9], [0.3, 28.15], [0.65, 28.5], [0.65, 28.9]]), WHITE);
  const mid = sq(5.35); slope(o, 'roof', shifted(rect(...two), d ? 0.75 : 0.4, true), 28.9, rect(...mid), 29.4, BLACK);
  walls(o, d, mid, 29.2, 31.3, []); if (d) slope(o, 'roof', shifted(rect(...mid), 0.15, true), 31.25, rect(...three), 31.6, BLACK);
  walls(o, d, three, 31.3, d ? 40 : 41.9, [0, 1, 2, 3].map(() => belfry(32.3, 2.9, 6)), { real: true, n: pick(d, 0, 0, 3, 6) });
  if (d) course(o, 'trim', rect(...three), pick(d, [], [[0, 39.9], [0.12, 41], [0.55, 41.6], [0.55, 41.85]], [[0, 39.9], [0.14, 40.05], [0.14, 40.3], [0.08, 40.4], [0.08, 41], [0.25, 41.15], [0.55, 41.6], [0.55, 41.85]], [[0, 39.9], [0.14, 40.05], [0.14, 40.3], [0.08, 40.4], [0.08, 41], [0.25, 41.15], [0.25, 41.3], [0.55, 41.6], [0.55, 41.85]]), WHITE);
  if (d) top(three, 41.85, 42.15, 0.6);
  walls(o, d, clock, 41.8, 45.6, []);
  const eave = shifted(rect(...clock), 0.85, true);
  slope(o, 'roof', eave, 45.75, rect(...sq(4.5)), 46.6, BLACK);
  if (d > 1) course(o, 'roof', rect(...clock), [[0, 45.3], [0.3, 45.45], [0.85, 45.55], [0.85, 45.75]], BLACK);
  // Openings: frames, bells, pilasters; dentils under the cornices; clocks.
  if (d > 1) for (const [R, y, w, h, y0, y1, P] of [[two, 18.9, 2.8, 6.1, 17.8, 26.2, [1.05, 2.2]], [three, 32.3, 2.9, 6, 31.7, 39.9, [0.75, 1.9]]]) for (const F of sidesOf(rect(...R))) {
    const m = F.length / 2, O = { u: m, y, w, h, head: 'round' };
    if (d > 2) { surround(o, F, O, 6, { w: 0.3, d: 0.1, color: WHITE }); const c = F.P(m, 0, -0.75); turned(o, 'paint', [c[0], c[2]], [[y + h * 0.42, 0.7], [y + h * 0.5, 0.54], [y + h * 0.66, 0.44], [y + h * 0.72, 0.16]], 10, BAR); for (let u = 0.3; u < F.length - 0.2; u += 0.75) fbox(o, 'trim', F, u, u + 0.36, R === two ? 27.9 : 41.15, R === two ? 28.2 : 41.38, 0.2, 0.46, WHITE, { bottom: true }); }
    for (const p of P) for (const u of [p, F.length - p]) { fbox(o, 'trim', F, u - 0.4, u + 0.4, y0, y1, -0.05, 0.13, WHITE); if (d > 2) { fbox(o, 'trim', F, u - 0.48, u + 0.48, y1 - 0.95, y1 - 0.1, -0.05, 0.22, WHITE, { bottom: true }); fbox(o, 'trim', F, u - 0.48, u + 0.48, y0, y0 + 0.5, -0.05, 0.2, WHITE); } }
  }
  if (d) for (const F of sidesOf(rect(...clock))) { const c = (r) => ngon([4.75, 43.75], r * Math.cos(Math.PI / pick(d, 6, 6, 10, 16)), pick(d, 6, 6, 10, 16)).map(([u, y]) => F.P(u, y, r > 0.9 ? 0.1 : 0.14)).reverse(); fan(o, 'gold', c(1.08), GOLD); fan(o, 'blue', c(0.85), BLUE); if (d > 2) { flat(o, 'gold', F, 4.72, 4.78, 43.75, 44.45, 0.17, GOLD); flat(o, 'gold', F, 4.4, 4.75, 43.72, 43.78, 0.17, GOLD); } if (d > 2) for (const u of [1.1, 2.3, 7.2, 8.4]) fbox(o, 'trim', F, u - 0.38, u + 0.38, 42.8, 45, -0.05, 0.12, WHITE, { bottom: true }); }
  const D = [[46.45, 5.0], [47.6, 4.85], [49.1, 4.65], [50.4, 4.2], [51.6, 3.45], [52.6, 2.6], [53.3, 2.05]], rows = pick(d, [D[0], D[3], D[6]], [D[0], D[2], D[4], D[6]], D, D);
  for (let i = 0; i + 1 < rows.length; i++) { const q = ([, r]) => (d ? cut([0, 0], r, r * 0.34) : rect(-r, -r, r, r)); slope(o, 'gold', q(rows[i]), rows[i][0], q(rows[i + 1]), rows[i + 1][0], GOLD); }
  const lan = sq(1.85); if (d) walls(o, d, sq(2.02), 53, 54.4, []); walls(o, d, lan, d ? 54.3 : 53, 58.4, [0, 1, 2, 3].map(() => (d ? [{ ...win(0, 54.7, 1.15, 2.8, 'round', { bars: [2, 4], barColor: SHADE }), at: 0 }] : [])), { depth: 0.35 });
  if (d > 1) course(o, 'trim', rect(...lan), [[0, 57.9], [0.08, 58], [0.18, 58.3], [0.18, 58.42], [0, 58.42]], WHITE);
  const L = [[58.4, 2.4], [58.75, 1.95], [59.7, 1.75], [60.6, 1.35], [61.6, 0.55]], lr = pick(d, [L[0], L[4]], [L[0], L[2], L[4]], L, L);
  for (let i = 0; i + 1 < lr.length; i++) { const q = ([, r]) => (d ? cut([0, 0], r, r * 0.3) : rect(-r, -r, r, r)); slope(o, 'gold', q(lr[i]), lr[i][0], q(lr[i + 1]), lr[i + 1][0], GOLD); }
  if (d > 1) turned(o, 'gold', [0, 0], [[61.5, 0.55], [62.6, 0.5], [62.9, 0.24], [63.3, 0.2]], pick(d, 4, 5, 8, 12), GOLD);
  finial(o, d, [0, 0], d > 1 ? 63.2 : 61.6, 68.1, d ? 0.56 : 0.7);
}

/** Gate church of St Sergius and the sacristy between the bell tower and the cathedral. */
function gateChurch(out, d) {
  const o = placed(out, [-73.04, 5.75], 13.47), E = (at, y, w, h, k = 'round') => ({ ...win(0, y, w, h, k), at });
  // Gate.
  const g = [-7.7, -13.6, 5.8, -6.8], gate = { u: 0, at: -9.8, y: 0, w: 3.9, h: 4.8, head: 'round', back: DARK, backSlot: 'paint', depth: 0.7 };
  walls(o, d, g, DEEP, 10.6, [[], [gate, E(-8.5, 7.1, 0.85, 1.2), E(-11, 7.1, 0.85, 1.2)], [], [gate, E(-8.5, 7.1, 0.85, 1.2), E(-11, 7.1, 0.85, 1.2)]], { skip: [0, 2], n: pick(d, 0, 0, 3, 5), frame: { w: 0.22, d: 0.1, color: WHITE } });
  roof(o, d, [g[0], g[1] - 1, g[2], g[3] + 1], 10.6, 12.2, { axis: 'z', run: 0.5, over: 0.35 });
  // Church: a tall block with a round gable on every side.
  const c = [-7.7, -23.6, 5.8, -13.4], win3 = (z) => [E(z, 9, 0.95, 1.8), E(z, 0.95, 1.4, 2.2)], six = [-15.9, -18.35, -20.8].flatMap(win3);
  walls(o, d, c, DEEP, 13.9, [[], six, [], six], { frame: { w: 0.2, d: 0.08, color: WHITE } });
  const n = pick(d, 1, 2, 4, 7);
  if (d) for (const F of sidesOf(rect(...c))) { const m = F.length / 2, arc = (h, r) => head('round', h, n, r).map(([a, b]) => [m + a, 13.9 + b]), A = arc(2.6, 2.2), B = arc(2.85, 2.45); fan(o, 'white', A.slice().reverse().map((p) => F.P(...p, 0)), WHITE); for (let k = 0; k + 1 < A.length; k++) { quad4(o, 'roof', F.P(...B[k], 0.35), F.P(...B[k + 1], 0.35), F.P(...B[k + 1], -5), F.P(...B[k], -5), BLACK); if (d > 1) quad4(o, 'roof', F.P(...B[k], 0.35), F.P(...A[k], 0.35), F.P(...A[k + 1], 0.35), F.P(...B[k + 1], 0.35), BLACK); } }
  roof(o, d, c, 13.9, 16.3, { run: 5.2, axis: 'x', color: BLACK, over: 0.35 }); cornice(o, d, c, 13.9, 0.5, 0.2);
  const k = [-0.9, -18.6], m = pick(d, 4, 6, 8, 16); turned(o, 'white', k, d > 1 ? [[14.5, 1.55], [19.9, 1.55], [20.1, 1.7]] : [[14.5, 1.55], [20.1, 1.6]], m, WHITE); turned(o, 'gold', k, d > 1 ? [[20.05, 1.85], [20.3, 1.65], [21, 1.5], [21.6, 0.95], [22, 0.35], [22.9, 0.1]] : [[20.05, 1.85], [21, 1.5], [22.6, 0]], m, GOLD); finial(o, d, k, 22.8, 25.5, 0.24);
  if (d > 1) for (let i = 0; i < 6; i++) flat(o, 'glass', tangent(k, 1.55, (i * TAU) / 6 + 0.4), -0.14, 0.14, 17, 18.7, 0.03, GLASS);
  // Sacristy.
  const s = [-7, -42.9, 5, -23.6], S = sidesOf(rect(...s));
  walls(o, d, s, DEEP, 10.3, [[], [E(-27.8, 7.35, 0.95, 1.2, 'flat'), E(-30.4, 7.35, 0.95, 1.2, 'flat'), E(-33, 7.35, 0.95, 1.2, 'flat'), E(-27.6, 1.15, 0.95, 1.95), E(-30.1, 1.15, 0.95, 1.95), { u: 0, at: -38.7, y: 0, w: 1.4, h: 2.75, head: 'round', back: DARK, backSlot: 'paint' }], [E(-1, 7.2, 1.6, 1.4, 'flat')], []], { frame: { w: 0.18, d: 0.08, color: WHITE } });
  roof(o, d, s, 10.3, 13, { axis: 'z', gable: [true, false], run: 2 }); cornice(o, d, s, 10.3, 0.5, 0.2);
  if (d > 1) { const F = S[1], u = -23.6 + 38.9; fan(o, 'glass', ngon([u, 8], 0.55, d > 2 ? 14 : 8).map(([a, y]) => F.P(a, y, 0.04)).reverse(), GLASS); const O = { u: u - 0.2, y: 3.7, w: 3.3, h: 1.35, head: 'round', rise: 1.35 }, p = outline(O, 5).slice(1, -1); for (let i = 0; i + 1 < p.length; i++) { quad4(o, 'roof', F.P(...p[i], 0), F.P(...p[i], 0.9), F.P(...p[i + 1], 0.9), F.P(...p[i + 1], 0), BLACK); } for (const v of [0.5, 11.5, 18.6]) for (let y = 0; y < 9.8; y += d > 2 ? 1.23 : 9.8) fbox(o, 'trim', F, v - 0.5, v + 0.5, y + 0.05, y + (d > 2 ? 1.12 : 9.7), -0.05, 0.1, WHITE); }
}

/** The Intercession Cathedral: a cross-gabled block between two apses, with a blue dome and two gold cupolas. */
function intercession(out, d) {
  const o = placed(out, [-63, 31], 21.9), W = (at, y = 0.95, w = 1.05, h = 2.05) => ({ ...win(0, y, w, h, 'seg'), at }), fr = { w: 0.2, d: 0.09, color: WHITE };
  const t = [1.4, -16, 10.9, 14.2], nave = [-13.15, -12.6, 1.6, 6.5], aisle = [-13.1, 6.3, -5.1, 18.2], mid = [10.7, -9.9, 15.95, 8.1];
  walls(o, d, t, DEEP, 7.7, [[W(4), W(8.3)], [W(-12.6), W(11.1)], [W(3.2, 1, 1.15, 2.8), W(9.1, 1, 1.15, 2.8)], []], { frame: fr });
  roof(o, d, t, 7.7, 11.9, { axis: 'z', gable: [true, true], color: BLACK }); cornice(o, d, t, 7.7, 0.8, 0.25);
  walls(o, d, nave, DEEP, 7, [[], [], [-10.6, -6.6, -2.6].map((x) => W(x, 1, 1.35, 2.7)), [W(-9), W(4.6)]], { skip: [1], frame: fr }); roof(o, d, [nave[0], nave[1], t[0] + 2, nave[3]], 7, 11.3, { axis: 'x', gable: [true, false], run: 0.2, color: BLACK }); cornice(o, d, nave, 7, 0.7, 0.22);
  walls(o, d, aisle, DEEP, 7, [[W(-9.1)], [W(9.5), W(14.5)], [], [W(9.5), W(14.5)]], { skip: [2], frame: fr }); roof(o, d, [aisle[0], 2, aisle[2], aisle[3]], 7, 10.4, { axis: 'z', gable: [false, true], run: 0.2, color: BLACK }); cornice(o, d, aisle, 7, 0.7, 0.22);
  if (d) { walls(o, d, mid, DEEP, 7.8, [], { skip: [3] }); roof(o, d, [t[0] + 5, mid[1], mid[2], mid[3]], 7.8, 11.6, { axis: 'x', gable: [true, false], run: 5.5, color: BLACK }); cornice(o, d, mid, 7.8, 0.8, 0.25); }
  // North porch and the eight-sided windows over it.
  const p = [3.7, -18.3, 8.7, -15.9]; if (d) walls(o, d, p, DEEP, 4.1, [], { skip: [0] }); if (d) roof(o, d, p, 4.1, 5, { axis: 'x', run: 1.8, color: BLACK, over: 0.3 });
  if (d) { const F = facade([10.9, -16], [-1, 0]); for (const [u, y, r] of [[4.7, 6, 0.75], [2.1, 5.3, 0.55], [7.3, 5.3, 0.55]]) { fan(o, 'glass', ngon([u, y], r, 8).map(([a, b]) => F.P(a, b, 0.05)).reverse(), GLASS); if (d > 2) { const k = ngon([u, y], r, 8), q = ngon([u, y], r + 0.14, 8); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; quad4(o, 'paint', F.P(...k[i], 0.09), F.P(...k[j], 0.09), F.P(...q[j], 0.09), F.P(...q[i], 0.09), BAR); } } } }
  // Apses with half domes, a small gold cupola on each.
  for (const [x, z, s, r, long, h] of [[13.9, -0.95, 1, 5.2, 5.3, 4.4], [-13.1, -0.45, -1, 4.85, 5.95, 3.6]]) {
    const m = pick(d, 3, 5, 8, 14), y = s > 0 ? 8.2 : 7, at = (k, e = 0) => { const a = (k / m) * Math.PI; return [x + s * (long + e) * Math.sin(a), z + s * (r + e) * Math.cos(a)]; }, P = Array.from({ length: m + 1 }, (_, k) => at(k));
    for (let k = 0; k < m; k++) { const F = wallFace(P[k], P[k + 1]); flat(o, 'white', F, 0, F.length, DEEP, y, 0, WHITE); }
    if (d > 1) course(o, 'trim', P, d < 3 ? [[0, y - 0.8], [0.35, y - 0.1], [0.35, y]] : [[0, y - 0.8], [0.14, y - 0.65], [0.14, y - 0.4], [0.35, y - 0.08], [0.35, y], [0, y]], WHITE, { closed: false });
    const K = pick(d, 1, 2, 4, 6), D = (k, j) => { const a = (k / m) * TAU, q = Math.cos((j / K) * (Math.PI / 2)); return [x + s * (long + 0.45) * q * Math.sin(a), y + 0.03 + h * Math.sin((j / K) * (Math.PI / 2)), z + s * (r + 0.45) * q * Math.cos(a)]; };
    for (let j = 0; j < K; j++) for (let k = 0; k < m; k++) if (j === K - 1) tri(o, 'roof', D(k, j), D(k + 1, j), D(k, K), BLACK); else bent(o, 'roof', D(k, j), D(k + 1, j), D(k + 1, j + 1), D(k, j + 1), BLACK);
    if (d) for (const q of [0.28, 0.5, 0.72]) { const a = at(m * q), b = at(m * q + 0.01), F = facade(a, [b[0] - a[0], b[1] - a[1]]), O = { u: 0, y: 1, w: 1, h: 2.1, head: 'seg' }; shape(o, 'glass', F, outline(O, d > 1 ? 2 : 0), 0.1, GLASS); if (d > 1) { surround(o, F, O, 2, { w: 0.22, d: 0.2, color: WHITE, base: -0.25, foot: true }); if (d > 2) shape(o, 'trim', F, outline({ u: 0, y: 3.9, w: 1.9, h: 1.4, head: 'keel', rise: 1.3 }, 4), 0.16, WHITE); } }
    const c = [x, z]; if (d) lantern(o, d, c, [[y + h - 0.1, 0.75], [y + h + 0.3, 0.6], [y + h + 1.7, 0.5], [y + h + 1.85, 0.75], [y + h + 2.1, 0.7], [y + h + 2.5, 0.25]], BAR); finial(o, d, c, y + h + (d ? 2.6 : 0), y + h + 5.7, 0.62);
  }
  const c = [6.15, -0.9], m = pick(d, 5, 8, 14, 20);
  turned(o, 'roof', c, d > 1 ? [[10, 4.1], [12.4, 2.4], [13.9, 1.85]] : [[10, 3.8], [13.9, 1.85]], d ? 8 : 6, BLACK, { rotation: Math.PI / 8 }); if (d > 1) turned(o, 'trim', c, [[13.7, 1.85], [13.9, 2.1], [14.1, 2.1]], m, WHITE);
  const B = [[14.1, 2.15], [14.45, 1.78], [15, 1.72], [15.7, 1.55], [16.2, 1.1], [16.5, 0.6]]; turned(o, 'blue', c, d > 1 ? B : [B[0], B[2], [17, 0]], m, BLUE); stars(o, d, c, B, 14.7, 16, d > 2 ? 4 : 3, d > 2 ? 12 : 9, 0.12);
  lantern(o, d, c, [[16.3, 1.05], [16.7, 0.8], [18.6, 0.72], [18.8, 1.02], [19.1, 1], [19.5, 0.55], [20.2, 0.3]], BAR); finial(o, d, c, d ? 20.2 : 16.4, 25.2, 0.85);
}

/** Bishop's House: three storeys under a hipped roof, a domed chapel apse at its east end. */
function bishopsHouse(out, d) {
  const o = placed(out, [-37.5, 76.2], 23.1), R = [-25.5, -9.3, 25.5, 9.3], mid = [-11, -9.3, 14.1, 9.75];
  const col = (at) => [...(d > 1 ? [{ ...win(0, 2.7, 1.15, 2, 'flat', { bars: [1, 2] }), at }] : []), { ...win(0, 7.7, 1.15, 2.5, 'flat', { bars: [1, 2] }), at }, { ...win(0, 12.5, 1.15, 1.6, 'flat', { bars: [1, 1] }), at }];
  const w = [-21, -16.6, -12.6], e = [16.3, 21], c = [-8, -3.9, 1.4, 6.7, 11];
  walls(o, d, R, DEEP, 16.6, [[...w, ...e].flatMap(col), [6.2].flatMap(col), (d > 1 ? spread(-24, 24, 11) : []).flatMap(col), spread(-8, 8, 4).flatMap(col)], { depth: 0.25 });
  if (d) walls(o, d, [mid[0], 8.5, mid[2], mid[3]], DEEP, 16.6, [c.flatMap(col)], { skip: [2], depth: 0.25, frame: { w: 0.18, d: 0.08, color: WHITE } });
  roof(o, d, R, 16.75, 21.6, { run: 11.7, color: ROOF, over: 0.75 });
  const ring = [[-25.5, 9.3], [-11, 9.3], [-11, 9.75], [14.1, 9.75], [14.1, 9.3], [25.5, 9.3], [25.5, -9.3], [-25.5, -9.3]];
  if (d) course(o, 'trim', d > 1 ? ring : rect(...R), d > 1 ? [[0, 14.7], [0.12, 14.8], [0.12, 15.1], [0.05, 15.15], [0.05, 16], [0.35, 16.45], [0.35, 16.7], [0, 16.75]] : [[0, 15.6], [0.4, 16.4], [0.4, 16.75]], WHITE);
  if (d > 1) { const F = facade([-25.5, 9.3], [1, 0]), G = facade([-25.5, 9.75], [1, 0]); for (const x of [-24.8, -18.8, -14.6]) fbox(o, 'trim', F, x + 25, x + 26, 0, 14.7, -0.05, 0.1, WHITE); for (const x of [-10.4, -5.9, -1.7, 4.6, 8.9, 13.5]) fbox(o, 'trim', G, x + 25, x + 26, 0, 14.7, -0.05, 0.1, WHITE); band(o, d, R, 6.2, 0.35, 0.14); fbox(o, 'paint', G, 24.6, 29.2, 7.4, 7.55, 0, 1.3, DARK, { bottom: true }); if (d > 2) for (let i = 0; i <= 12; i++) box(o, 'paint', G, 24.6 + i * 0.375, 24.66 + i * 0.375, 7.55, 8.5, 1.2, 1.26, DARK); if (d > 2) box(o, 'paint', G, 24.6, 29.2, 8.5, 8.56, 1.18, 1.28, DARK); }
  if (d) for (const [x, z] of [[-13.5, 2.2], [-8.5, 4.6], [-6, -2.6], [1.5, 4.4], [3, -2.6], [8.5, 4.6], [10.4, -2.4], [18, 3.6]]) { const y = 21.6 - (Math.abs(z) / 10) * 4.85; chimney(o, d, x, z, y - 1, y + 2.1, 0.6, 0.45); }
  const x = 25.4, z = -3.4, r = 5.85, long = 7, m = pick(d, 4, 6, 10, 14), y = 11.8, at = (k, q = 0) => { const a = (k / m) * Math.PI; return [x + (long + q) * Math.sin(a), z + (r + q) * Math.cos(a)]; }, P = Array.from({ length: m + 1 }, (_, k) => at(k));
  for (let k = 0; k < m; k++) { const F = wallFace(P[k], P[k + 1]); flat(o, 'white', F, 0, F.length, DEEP, y, 0, WHITE); }
  if (d > 1) course(o, 'trim', P, d < 3 ? [[0, y - 0.8], [0.4, y - 0.1], [0.4, y]] : [[0, y - 0.8], [0.14, y - 0.65], [0.14, y - 0.35], [0.4, y - 0.05], [0.4, y], [0, y]], WHITE, { closed: false });
  const K = pick(d, 2, 3, 5, 7), D = (k, j) => { const a = (k / m) * Math.PI, q = Math.cos((j / K) * (Math.PI / 2)); return [x + (long + 0.6) * q * Math.sin(a), y + 0.03 + 4.1 * Math.sin((j / K) * (Math.PI / 2)), z + (r + 0.6) * q * Math.cos(a)]; };
  for (let j = 0; j < K; j++) for (let k = 0; k < m; k++) if (j === K - 1) tri(o, 'roof', D(k, j), D(k + 1, j), D(k, K), BLACK); else bent(o, 'roof', D(k, j), D(k + 1, j), D(k + 1, j + 1), D(k, j + 1), BLACK);
  if (d) { for (const q of [0.2, 0.4, 0.6, 0.8]) for (const [v, h] of [[2.7, 2], [7.7, 2.6]]) { const a = at(m * q), b = at(m * q + 0.01), F = facade(a, [b[0] - a[0], b[1] - a[1]]); flat(o, 'glass', F, -0.6, 0.6, v, v + h, 0.1, GLASS); } turned(o, 'white', [27.4, z], [[15, 0.45], [16.5, 0.45]], pick(d, 4, 5, 8, 8), WHITE); }
  finial(o, d, [27.4, z], 16.4, 20, 0.6);
}

/** A framed slit window with a gabled head laid on a round tower. */
function gabled(o, d, F, y, w, h) {
  if (d < 1) return;
  if (d > 1) { fan(o, 'trim', [F.P(-w * 0.85, y - 0.12, 0.08), F.P(w * 0.85, y - 0.12, 0.08), F.P(w * 0.85, y + h + 0.1, 0.08), F.P(0, y + h + w * 1.1, 0.08), F.P(-w * 0.85, y + h + 0.1, 0.08)], WHITE); if (d > 2) { const r = [[-w * 0.85, y - 0.12], [w * 0.85, y - 0.12], [w * 0.85, y + h + 0.1], [0, y + h + w * 1.1], [-w * 0.85, y + h + 0.1]]; r.forEach((a, i) => { const b = r[(i + 1) % 5]; quad4(o, 'trim', F.P(...a, -0.1), F.P(...b, -0.1), F.P(...b, 0.08), F.P(...a, 0.08), SHADE); }); } }
  shape(o, 'glass', F, outline({ u: 0, y, w: w * 0.72, h, head: 'round' }, d > 2 ? 3 : 0), 0.11, GLASS);
}
/** A round tower with a corbelled upper stage of slits and a boarded cone on wide eaves. */
function roundTower(o, d, c, { r, R, y0 = DEEP, low = [], corbel, slit, top, over, foot, apex, arches, color = WOOD, slot = 'wood', turn = 0, windows = [], vane = DARK, bays = 16 }) {
  const n = pick(d, 5, 6, Math.min(12, bays), bays), opt = { rotation: Math.PI / 2 - turn + Math.PI / n };
  if (d < 2) turned(o, 'white', c, d ? [[y0, r + 0.1], [corbel, r], [corbel + 0.02, R], [top, R]] : [[y0, r], [top, R]], n, WHITE, opt);
  const lower = d < 3 ? [[y0, r], ...low.slice(-1).flatMap(([y, h]) => [[y, r], [y + 0.05, r + 0.14], [y + h, r + 0.14]]), [corbel, r - 0.05]] : [[y0, r + 0.12], ...low.flatMap(([y, h]) => [[y, r], [y + 0.06, r + 0.12], [y + h, r + 0.12]]), [corbel, r - 0.05]];
  if (d > 1) {
    turned(o, 'white', c, lower, n, WHITE, opt);
    const P = ngon(c, R * Math.cos(Math.PI / n), n, turn), S = sidesOf(P), b = S[0].length;
    course(o, 'white', P, [[-(R - r) - 0.3, corbel], [0, corbel]], SHADE);
    S.forEach((F) => {
      const hole = [{ u: b / 2, y: slit[0], w: b * 0.2, h: slit[1] - slit[0], back: DARK, backSlot: 'paint' }, ...(arches ? [{ u: b / 2, y: corbel, w: b * 0.46, h: arches - corbel, head: 'round', open: true, back: SHADE, backSlot: 'white', depth: 0.32 }] : [])];
      wall(o, d, 'white', F, [0, b], corbel, top, d > 2 ? hole : [], WHITE, { depth: 0.4, n: 2 }); if (d < 3) flat(o, 'paint', F, b * 0.4, b * 0.6, slit[0], slit[1], 0.03, DARK);
      if (d === 2 && arches) shape(o, 'paint', F, outline({ u: b / 2, y: arches - 0.55, w: b * 0.4, h: 0.5, head: 'round' }, 1), 0.03, DARK);
      if (d > 2 && arches) { shape(o, 'paint', F, outline({ u: b / 2, y: arches - 0.62, w: b * 0.4, h: 0.52, head: 'round' }, 2), -0.29, DARK); }
      if (d > 2 && low.length) for (const u of [0.2, 0.5, 0.8]) tri(o, 'paint', F.P(u * b, 7.16, -(R - r) + 0.13), F.P(u * b + 0.13, 7.46, -(R - r) + 0.13), F.P(u * b - 0.13, 7.46, -(R - r) + 0.13), SHADE);
      if (d > 2 && slit[0] - (arches ?? 0) > 1) for (const u of [0.5]) fbox(o, 'trim', F, u * b - 0.22, u * b + 0.22, slit[0] - 0.75, slit[0] - 0.45, -0.05, 0.12, WHITE, { bottom: true });
    });
    if (arches && d > 2) course(o, 'trim', P, [[0, slit[0] - 0.45], [0.14, slit[0] - 0.4], [0.14, slit[0] - 0.15], [0, slit[0] - 0.08]], WHITE);
  }
  // Eaves, skirt and cone.
  const e = R + over; turned(o, slot, c, pick(d, [[top, R + over * 0.45], [apex, 0]], [[top - 0.2, e], [foot[0], foot[1]], [apex, 0]], [[top, R - 0.1], [top - 0.3, e], [top - 0.14, e], [foot[0], foot[1]], [apex, 0]], [[top, R - 0.1], [top - 0.3, e], [top - 0.14, e], [foot[0], foot[1]], [foot[0] + 0.02, foot[1] - 0.25], [foot[0] + (apex - foot[0]) * 0.55, (foot[1] - 0.25) * 0.47], [foot[0] + (apex - foot[0]) * 0.56, (foot[1] - 0.25) * 0.42], [apex, 0]]), n, color, opt);
  if (d) turned(o, 'paint', c, d > 1 ? [[apex - 0.15, 0.06], [apex + 0.25, 0.24], [apex + 0.5, 0.05], [apex + 1.6, 0.03]] : [[apex - 0.3, 0.2], [apex + 1.4, 0]], pick(d, 3, 3, 5, 8), vane);
  if (d > 1) { const F = facade(c, [1, 0]), q = [F.P(0, apex + 1.15), F.P(0.75, apex + 1.15), F.P(0.75, apex + 1.55), F.P(0, apex + 1.55)]; quad4(o, 'paint', ...q, vane); quad4(o, 'paint', ...q.slice().reverse(), vane); }
  for (const [a, y, w, h, kind] of windows) { const F = tangent(c, (r - 0.02) * Math.cos(Math.PI / n), a); if (kind === 'round') { if (d > 1) { fan(o, 'trim', ngon([0, y], 0.42, 10).map(([u, v]) => F.P(u, v, 0.09)).reverse(), WHITE); fan(o, 'glass', ngon([0, y], 0.22, 8).map(([u, v]) => F.P(u, v, 0.12)).reverse(), DARK); } } else if (kind === 'flat') { if (d) flat(o, 'glass', F, -w / 2, w / 2, y, y + h, 0.08, GLASS); } else gabled(o, d, F, y, w, h); }
}

/** The Trading Arcades: four ranges round a court, a round tower on each corner, a gate tower to the west and a porch to the east. */
function arcades(out, d) {
  const o = placed(out, [-1.7, -114.6], 23.9), R = [-34.65, -24.9, 34.7, 24.65], C = [-23.5, -14.6, 22.5, 14.6], A = rect(...R), I = rect(...C), S = sidesOf(A), Y = 7.2;
  const up = (at) => ({ ...win(0, 4, 0.7, 1.3), at }), low = (at) => ({ ...win(0, 0.55, 0.6, 1.05), at }), big = (at) => ({ ...win(0, 3.6, 0.95, 1.5, 'flat'), at });
  const H = [[-28.5, -21].concat(17, 27).map(up), [18.7, 15.35, 10.7, 6.6, 4.6, 1.1, -1.1, -4.7, -6.6, -8.7, -12.9, -14.9, -18.9].map(up).concat([-18.8, 18.6].map(low)), (d > 1 ? spread(-31, 31, 15) : spread(-31, 31, 7)).map(big), [-19.8, -15.8, -11, -6.2, 6.8, 11, 15.4, 20].map(up).concat([-19.6, 20].map(low))];
  walls(o, d, R, DEEP, Y - 0.05, H, { n: 2, depth: 0.3 });
  if (d > 1) S.forEach((F, i) => { const at = [(x) => x - R[0], (z) => R[3] - z, (x) => R[2] - x, (z) => z - R[1]][i]; if (i !== 2 && d > 2) for (const h of H[i]) { const u = at(h.at), G = { P: (a, y, v) => F.P(u + a, y, v) }, w = h.w * 0.95, y = h.y - 0.25, t = h.y + h.h + 0.15; const r = [[-w, y], [w, y], [w, t], [0, t + 0.62], [-w, t]], q = r.map(([a, b], k) => [a * (1 + 0.16 / w) * (k === 3 ? 0 : 1), b + (k === 3 ? 0.2 : k > 1 ? 0.06 : -0.14)]); for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; quad4(o, 'trim', G.P(...r[k], 0.09), G.P(...q[k], 0.09), G.P(...q[j], 0.09), G.P(...r[j], 0.09), WHITE); if (d > 2) quad4(o, 'trim', G.P(...q[k], 0), G.P(...q[j], 0), G.P(...q[j], 0.09), G.P(...q[k], 0.09), WHITE); } }
    const L = F.length; for (const u of spread(3, L - 3, Math.round(L / 5.2))) if (d > 2 && !(i === 3 && Math.abs(u - 25) < 5)) fbox(o, 'trim', F, u - 0.11, u + 0.11, 0.5, 6.2, -0.03, 0.07, WHITE);
    if (d > 2) for (let u = 3.3; u < L - 3.3; u += 0.46) for (const [y, s] of [[6.12, 0], [6.55, 0.23]]) tri(o, 'paint', F.P(u + s, y, 0.13), F.P(u + s + 0.17, y + 0.26, 0.13), F.P(u + s - 0.17, y + 0.26, 0.13), SHADE); });
  if (d > 2) for (const [y, h] of [[0.55, 0.16], [3, 0.2]]) course(o, 'trim', A, [[0, y], [0.1, y + 0.03], [0.1, y + h], [0, y + h]], WHITE);
  // Ring roof with its ridge in the middle of the ranges, and the walls of the court.
  const ridge = rect(-29.1, -19.8, 28.7, 19.7), eaves = [[0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0], [1, 0, 0, 1]].flatMap(([p, q, u, v], i) => [[A[i][0] + 2.4 * p, A[i][1] + 2.4 * q], [A[i][0] + 2.4 * u, A[i][1] + 2.4 * v]]), E = shifted(eaves, 0.5, true), J = rect(C[0] + 0.45, C[1] + 0.45, C[2] - 0.45, C[3] - 0.45);
  slope(o, 'roof', E, Y, ridge.flatMap((p) => [p, p]), 9.15, ROOF); slope(o, 'roof', ridge, 9.15, J, Y - 0.1, ROOF); if (d) course(o, 'roof', eaves, d > 1 ? [[0, Y - 0.12], [0.5, Y - 0.12], [0.5, Y]] : [[0.5, Y - 0.12], [0.5, Y]], ROOF);
  if (d) course(o, 'trim', eaves, d > 1 ? [[0, 5.95], [0.1, 6], [0.1, 6.85], [0.3, 7.02], [0.3, 7.15]] : [[0, 6.6], [0.3, 7.15]], WHITE);
  I.map((p, i) => wallFace(I[(i + 1) % 4], p)).forEach((F) => { const L = F.length, k = Math.round(L / 4.2), H2 = spread(0, L, d > 1 ? k : k >> 1).flatMap((u) => [{ u, y: 0, w: 2.3, h: 2.9, head: 'round', back: GLASS, depth: 0.5 }, { u, y: 4, w: 1.1, h: 1.6, head: 'round', back: GLASS, depth: 0.3 }]); wall(o, d > 2 ? 2 : Math.min(d, 1), 'white', F, [0, L], DEEP, Y - 0.05, d > 1 ? H2.filter((_, q) => q % 2 === 0) : d ? H2.filter((_, q) => q % 2 === 0) : [], WHITE, { n: d > 1 ? 2 : 0 }); if (d > 2) for (const h of H2) if (h.y > 1) shape(o, 'glass', F, outline(h, 2), 0.04, GLASS); });
  if (d) for (const [x0, z0, x1, z1] of [[1.8, C[1] - 0.2, 6.7, -7.6], [-5.4, 9.6, -0.6, C[3] + 0.2]]) { const q = [x0, z0, x1, z1]; walls(o, d, q, DEEP, 5.6, []); roof(o, d, q, 5.6, 7.2, { axis: 'z', gable: [true, true], over: 0.3 }); }
  // Towers.
  for (const [i, c] of [[-32.55, 23.4], [32.75, 22.8], [32.6, -23.2], [-32.85, -23.1]].entries()) { const t0 = [-0.25, 0.25, 0.75, 1.25][i] * Math.PI; roundTower(o, d, c, { r: 2.8, R: 3.2, low: [[0.55, 0.16], [3, 0.2], [6.95, 0.6]], corbel: 9.9, arches: 11.5, slit: [12.75, 13.75], top: 13.95, over: 1, foot: [14.95, 2.65], apex: 19.1, windows: d > 1 ? [-0.95, 0, 0.95].flatMap((k) => [[t0 + k, 4.9, 0.55, 0.85], [t0 + k * 1.02 + 0.03, 8.95, 0, 0, 'round'], [t0 + k * 1.02, 0.8, 0.65, 0.75, 'flat']]) : [] }); }
  if (d) for (const [x, z] of [[-14, 21.2], [2, 21.2], [15, 21.2], [30.2, 12], [30.2, 3], [30.2, -7], [30.2, -13], [-14, -21.4], [6, -21.4], [-30.8, -14], [-30.8, 12]]) chimney(o, d, x, z, 8, 9.9, 0.55, 0.4);
  // Gate tower with a balcony over the arch.
  const g = [-35.2, -4.4, -26.6, 4.4], G = sidesOf(rect(...g)), arch = (u) => ({ u, y: 9.55, w: 1.75, h: 1.25, head: 'round', back: SHADE, backSlot: 'white', depth: 0.2 }), pass = { u: 4.4, y: 0, w: 3.2, h: 3.7, head: 'round', back: DARK, backSlot: 'paint', depth: 0.42 };
  G.forEach((F, i) => wall(o, d > 2 ? 3 : Math.min(d, 1), 'white', F, [0, F.length], i === 3 ? DEEP : 6, 11.6, d ? [...(d > 2 ? [1.75, 4.35, 6.95].map((u) => arch(Math.min(u, F.length - 1.4))) : []), ...(i === 3 ? [pass, ...(d > 1 ? [win(4.4, 7.3, 0.7, 1.3, 'flat'), win(2.1, 5.8, 0.7, 1.3), win(6.7, 5.8, 0.7, 1.3), win(4.4, 5.5, 1, 1.5)] : [])] : [])] : [], WHITE, { n: pick(d, 0, 0, 2, 4) }));
  if (d > 1) course(o, 'trim', rect(...g), [[0, 8.75], [0.14, 8.8], [0.14, 9.05], [0.06, 9.1], [0.06, 9.3], [0.16, 9.35], [0.16, 9.5], [0, 9.55]], WHITE);
  const q = shifted(rect(...g), 1.25, true), k = rect(-34.4, -3.6, -27.4, 3.6), v = rect(-34.2, -3.4, -27.6, 3.4), hub = [-30.9, 0], tip = rect(hub[0], 0, hub[0], 0);
  if (d) { slope(o, 'wood', q, 11.55, k, 12.75, WOOD); slope(o, 'wood', v, 12.75, tip, 20.2, WOOD); } else slope(o, 'wood', shifted(rect(...g), 0.4, true), 11.5, tip, 20.2, WOOD); if (d) { course(o, 'wood', rect(...g), [[0, 11.55], [1.25, 11.4], [1.25, 11.55]], WOOD); finial(o, d, hub, 20.1, 22, 0.26); }
  const b = [-37.4, -2.9, -35.1, 2.9], B = facade([b[0], b[1]], [0, 1]);
  if (d) walls(o, d, b, 3.95, 6.2, [], { skip: [1] }); if (d) { abox(o, 'white', [b[0], 3.9, b[1]], [b[2], 3.97, b[3]], WHITE); for (const z of [b[1] + 0.6, b[3] - 0.6]) abox(o, 'white', [b[0], DEEP, z - 0.6], [b[2], 3.95, z + 0.6], WHITE); if (d > 1) fan(o, 'white', [[b[0], 5, b[3]], [b[2], 5, b[3]], [b[2], 5, b[1]], [b[0], 5, b[1]]], FOOT); }
  if (d > 1) { fbox(o, 'trim', B, -0.08, 5.88, 6.1, 6.28, -0.3, 0.1, ROOF, { bottom: true }); for (let u = 0.35; u < 5.6; u += 0.72) fbox(o, 'trim', B, u, u + 0.28, 5.2, 6.1, -0.02, 0.12, WHITE, { bottom: true }); fbox(o, 'trim', B, -0.05, 5.85, 4.85, 5.1, -0.02, 0.16, WHITE, { bottom: true }); }
  // East porch.
  if (!d) return;
  const p = [34.8, -3.7, 36.6, 3.7], T = facade([36.6, 3.7], [0, -1]);
  wall(o, d, 'white', T, [0, 7.4], DEEP, 3.95, d ? [{ u: 3.7, y: 0, w: 3.5, h: 3.4, head: 'round', back: DARK, backSlot: 'paint', depth: 1.5 }] : [], WHITE, { n: pick(d, 0, 0, 3, 5) });
  flat(o, 'white', facade([34.8, 3.7], [1, 0]), 0, 1.8, DEEP, 3.95, 0, WHITE); flat(o, 'white', facade([36.6, -3.7], [-1, 0]), 0, 1.8, DEEP, 3.95, 0, WHITE);
  { const e = [p[2] + 0.5, 3.95], f = [34.8, 4.9], z = 4.3; quad4(o, 'roof', [e[0], e[1], z], [e[0], e[1], -z], [f[0], f[1], -z], [f[0], f[1], z], GREY); if (d) { tri(o, 'white', [f[0], 3.95, 3.7], [36.6, 3.95, 3.7], [f[0], 4.8, 3.7], WHITE); tri(o, 'white', [36.6, 3.95, -3.7], [f[0], 3.95, -3.7], [f[0], 4.8, -3.7], WHITE); } }
}

/** Crenellated wall on a line of points [x, z, top]: outside on the facing side, `t` thick. */
function rampart(o, d, path, y0, t = 1.5) {
  const line = path.map(([x, z]) => [x, z]), inner = shifted(line, -t), walk = shifted(line, -0.5), H = 1.3;
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(line[i], line[i + 1]), L = F.length, [Y, Z] = [path[i][2], path[i + 1][2]], y = (u) => Y + ((Z - Y) * u) / L, p = (q, h) => [q[0], h, q[1]], [a, b, e, g, m, k] = [line[i], line[i + 1], inner[i], inner[i + 1], walk[i], walk[i + 1]], body = d > 2 ? H : 0;
    quad4(o, 'white', p(a, y0), p(b, y0), p(b, Z - body), p(a, Y - body), WHITE);
    if (d < 1) { quad4(o, 'white', p(g, y0), p(e, y0), p(a, Y), p(b, Z), WHITE); continue; }
    quad4(o, 'white', p(g, y0), p(e, y0), p(e, Y - H), p(g, Z - H), WHITE); bent(o, 'trim', p(m, Y - H), p(k, Z - H), p(g, Z - H), p(e, Y - H), FOOT);
    if (d < 3) { quad4(o, 'white', p(k, Z - H), p(m, Y - H), p(m, Y), p(k, Z), WHITE); bent(o, 'white', p(a, Y), p(b, Z), p(k, Z), p(m, Y), WHITE); }
    else bent(o, 'trim', p(a, Y - H), p(b, Z - H), p(k, Z - H), p(m, Y - H), FOOT);
    if (d < 2) continue;
    const n = Math.max(1, Math.round(L / 1.19)), w = L / n;
    for (let j = 0; j < n; j++) {
      if (d < 3) { if (j) flat(o, 'paint', F, j * w - 0.08, j * w + 0.08, y(j * w) - 1.2, y(j * w) - 0.05, 0.03, SHADE); continue; }
      const u0 = j * w + 0.09, u1 = (j + 1) * w - 0.09, c = (u0 + u1) / 2, l = y(c) - H, h = y(c), q = (u, v, z) => F.P(u, v, z);
      fan(o, 'white', [q(u0, l - 0.15, 0), q(u1, l - 0.15, 0), q(u1, h, 0), q(u0, h, 0)], WHITE); fan(o, 'white', [q(u1, l - 0.05, -0.5), q(u0, l - 0.05, -0.5), q(u0, h, -0.5), q(u1, h, -0.5)], WHITE);
      quad4(o, 'white', q(u0, l - 0.05, -0.5), q(u0, l - 0.05, 0), q(u0, h, 0), q(u0, h, -0.5), SHADE); quad4(o, 'white', q(u1, l - 0.05, 0), q(u1, l - 0.05, -0.5), q(u1, h, -0.5), q(u1, h, 0), SHADE);
      quad4(o, 'white', q(u0, h, 0), q(u1, h, 0), q(u1, h, -0.5), q(u0, h, -0.5), WHITE);
      for (const s of [-1, 1]) { const m0 = c + s * w * 0.22; fan(o, 'trim', [q(m0 - 0.2, h, 0.05), q(m0, h + 0.13, 0.05), q(m0 + 0.2, h, 0.05)].reverse(), WHITE); }
    }
    course(o, 'trim', [a, b], [[0, 0], [0.08, 0.02], [0.08, 0.14], [0, 0.16]].map(([z, v]) => [z, Math.min(Y, Z) - H - 0.45 + v]), WHITE, { closed: false });
  }
}
/** A plain lower wall with a metal coping, and pillars every `step` metres. */
function fence(o, d, path, h, { t = 0.6, step = 0, cap = GREY } = {}) {
  if (d < 1) return;
  const inner = shifted(path, -t), n = path.length, back = inner.slice().reverse(), ring = [...path, ...back], c = shifted(path, 0.15), e = shifted(path, -t - 0.15), m = shifted(path, -t / 2);
  course(o, 'white', ring, [[0, DEEP], [0, h]], WHITE);
  for (let i = 0; i + 1 < n; i++) { const p = (q, y) => [q[0], y, q[1]]; quad4(o, 'roof', p(c[i], h), p(c[i + 1], h), p(m[i + 1], h + 0.4), p(m[i], h + 0.4), cap); quad4(o, 'roof', p(e[i + 1], h), p(e[i], h), p(m[i], h + 0.4), p(m[i + 1], h + 0.4), cap); if (step && d > 1) { const L = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]), k = Math.max(1, Math.round(L / step)), F = wallFace(path[i], path[i + 1]); for (let j = 0; j < k; j++) { const u = (L * j) / k; box(o, 'trim', F, u - 0.4, u + 0.4, DEEP, h + 0.45, -t - 0.12, 0.12, WHITE); const q = [F.P(u - 0.55, h + 0.45, 0.27), F.P(u + 0.55, h + 0.45, 0.27), F.P(u + 0.55, h + 0.45, -t - 0.27), F.P(u - 0.55, h + 0.45, -t - 0.27)], a = F.P(u, h + 1.1, -t / 2); for (let s = 0; s < 4; s++) tri(o, 'roof', q[s], q[(s + 1) % 4], a, cap); } } }
}

/** A square tower with a steep pyramid roof on flared eaves. */
function squareTower(o, d, R, y0, top, apex, { over = 0.6, flare = 0.8, holes = [], color = BLACK, slits = 0 } = {}) {
  const [x0, z0, x1, z1] = R, c = [(x0 + x1) / 2, (z0 + z1) / 2], a = shifted(rect(...R), over, true), f = 0.2 * Math.min(x1 - x0, z1 - z0), b = rect(x0 + f * 0.6, z0 + f * 0.6, x1 - f * 0.6, z1 - f * 0.6);
  walls(o, d, R, y0, top, holes, { depth: 0.4, n: 2 }); if (!d) return slope(o, 'roof', shifted(rect(...R), over * 0.4, true), top, rect(...c, ...c), apex, color);
  slope(o, 'roof', a, top + 0.1, b, top + 0.1 + flare, color); slope(o, 'roof', b, top + 0.1 + flare, rect(...c, ...c), apex, color);
  if (d > 1) { course(o, 'roof', rect(...R), [[0, top], [over, top - 0.06], [over, top + 0.1]], color); turned(o, 'gold', c, [[apex - 0.1, 0.08], [apex + 0.2, 0.18], [apex + 0.4, 0.04], [apex + 1.2, 0.02]], pick(d, 3, 4, 6, 8), GOLD); }
  if (d > 1 && slits) for (const F of sidesOf(rect(...R))) for (const u of spread(0.6, F.length - 0.6, slits)) flat(o, 'paint', F, u - 0.13, u + 0.13, top - 1.35, top - 0.25, 0.03, DARK);
}

/** Walls and towers along the edge of the bluff. */
function ramparts(out, d) {
  const south = [[-83.6, 89.9, 5.4], [-54.35, 93.9, 5.4], [-30.9, 98.9, 5.3], [-25.7, 111.2, 5.2], [-22, 115, 5.1]], west = [[-19.5, 116.6, 5.1], [6.8, 137.7, 4.9], [35.3, 154.3, 4.4]], east = [[41.6, 155.1, 4.3], [87.8, 135.2, 3.3]], side = [[95.85, 130, 3.2], [99.95, 65.4, 2.4], [101.2, 53, 1.8]];
  rampart(out, d, south, -4); rampart(out, d, west, -5); rampart(out, d, east, -5); rampart(out, d, side, -9, 1.2); rampart(out, d, [[100.6, 41, 2], [101.5, 34, 2], [103, 11.25, 2.6]], -8); rampart(out, d, [[104.75, -11.6, 2.6], [105.35, -20.6, 2.6]], -7);
  if (d) { const F = wallFace(east[0], east[1]), u = F.length * 0.8; shape(out, 'paint', F, outline({ u, y: -1.5, w: 2.6, h: 3, head: 'round' }, pick(d, 0, 0, 3, 5)), 0.05, DARK); }
  const slits = { color: BLACK, slot: 'roof' };
  roundTower(out, d, [-23.1, 118], { ...slits, r: 4.4, R: 4.7, y0: -6, low: [], corbel: 10, slit: [10.5, 11.6], top: 12, over: 0.65, foot: [13.05, 3.7], apex: 20.7, vane: GOLD, windows: [[-0.35, 6.9, 0.75, 1], [0.95, 6.9, 0.75, 1], [-0.1, 5.8, 0, 0, 'round'], [-1.05, 5.4, 0, 0, 'round'], [1.1, 5.5, 0, 0, 'round'], [-0.3, 3.3, 0.7, 1, 'flat']] });
  roundTower(out, d, [107.7, -25.3], { ...slits, r: 4.75, R: 5, y0: -8, low: [], corbel: 8.9, slit: [9.4, 10.5], top: 10.9, over: 0.65, foot: [11.9, 4], apex: 19, windows: [[0.9, 5, 0.75, 1], [2, 5, 0.75, 1], [0, 5, 0.75, 1]] });
  // South-east tower: a round drum under a brown dome.
  { const c = [91.6, 132.6], n = pick(d, 5, 8, 12, 24); turned(out, 'white', c, d > 1 ? [[-9, 4.2], [6.9, 4.1], [7, 4.3], [8.3, 4.3], [8.4, 4.5], [8.65, 4.5]] : [[-9, 4.2], [8.6, 4.3]], n, WHITE); turned(out, 'roof', c, d > 1 ? [[8.6, 4.55], [9.1, 3.9], [10.2, 3.4], [11.2, 2.2], [11.8, 0.5], [11.9, 0]] : [[8.6, 4.5], [10.4, 3.3], [11.9, 0]], n, BROWN); if (d) for (let i = 0; i < 6; i++) gabled(out, d, tangent(c, 4.05, (i * TAU) / 6 + 0.3), 4.6, 0.8, 1.3); }
  // South corner tower, the wall's west gate tower and the small tower by the Intercession Cathedral.
  { const o = placed(out, [38.2, 155.2], 25.4); squareTower(o, d, [-3.05, -2.75, 3.05, 2.75], -6, 4.8, 9.6, { over: 0.45, flare: 0.7, holes: [[{ ...win(0, 1, 0.7, 1.1), at: 0 }], [{ ...win(0, 1, 0.7, 1.1), at: 0 }], [], []] }); }
  { const o = placed(out, [-86.75, 87.1], 19.5), R = [-2.85, -2.7, 2.85, 2.7], N = (at) => ({ u: 0, at, y: 2.3, w: 1.6, h: 2.4, head: 'round', back: WHITE, backSlot: 'white', depth: 0.25 }); walls(o, d, R, -5, 6.6, [[N(0)], [N(0)], [N(0)], [N(0)]], { frame: { w: 0.26, d: 0.1, color: WHITE } }); slope(o, 'roof', shifted(rect(...R), 0.75, true), 6.6, rect(-1.75, -1.75, 1.75, 1.75), 7.9, BLACK); if (d > 1) { walls(o, d, [-1.6, -1.6, 1.6, 1.6], 7.6, 8.7, [], { color: BLACK }); slope(o, 'roof', rect(-2, -2, 2, 2), 8.6, rect(-1.05, -1.05, 1.05, 1.05), 9.3, BLACK); } slope(o, 'roof', d > 1 ? rect(-1.05, -1.05, 1.05, 1.05) : rect(-1.75, -1.75, 1.75, 1.75), d > 1 ? 9.3 : 7.9, rect(0, 0, 0, 0), 13, BLACK); if (d > 1) { course(o, 'roof', rect(...R), [[0, 6.45], [0.75, 6.45], [0.75, 6.6]], BLACK); turned(o, 'paint', [0, 0], [[12.7, 0.14], [12.95, 0.18], [13.2, 0.04], [14.2, 0.02]], pick(d, 3, 4, 6, 8), DARK); } if (d > 1) for (const F of sidesOf(rect(...R))) for (const u of [0.35, F.length - 0.35]) fbox(o, 'trim', F, u - 0.35, u + 0.35, 0, 5.9, -0.05, 0.12, WHITE); cornice(o, d, R, 6.45, 0.6, 0.3); }
  { const c = [-83.6, 49.2], n = pick(d, 5, 7, 12, 18); turned(out, 'white', c, d > 1 ? [[-7, 4.3], [6, 4.2], [6.2, 4.45], [6.8, 4.45]] : [[-7, 4.3], [6.8, 4.3]], n, WHITE); turned(out, 'roof', c, d > 1 ? [[6.7, 5], [8.2, 2.1], [8.9, 1.7], [9, 1.2], [11.4, 0]] : [[6.7, 5], [8.6, 1.8], [11.4, 0]], n, BLACK); if (d) for (let i = 0; i < 5; i++) gabled(out, d, tangent(c, 4.2, (i * TAU) / 5), 2.5, 0.75, 1); }
  // Square tower of the east wall.
  { const o = placed(out, [93.1, 46.85], -1.4), w = [-3.2, 0, 3.2]; squareTower(o, d, [-5.8, -6.4, 5.8, 6.4], -11, 7.5, 16.8, { over: 0.7, flare: 0.9, slits: 9, holes: [w.map((at) => ({ ...win(0, 3.4, 0.95, 1.4), at })), w.map((at) => ({ ...win(0, 3.4, 0.95, 1.4), at })), [], w.map((at) => ({ ...win(0, 3.4, 0.95, 1.4), at }))] }); }
}

/** House north of the court, the Holy Gate beside it, the low range to the north-east tower and the outer fences. */
function northSide(out, d) {
  const f = (at, y, h = 2.2, w = 1.1) => ({ ...win(0, y, w, h, 'flat', { bars: [2, 3], barColor: BAR }), at }), two = (L) => L.flatMap((at) => (d > 1 ? [f(at, 0.5, 2), f(at, 4.55)] : [f(at, 4.55)]));
  { const o = placed(out, [45, -49], 24.6), M = [-17.5, -6.9, 12.75, 4.8], Y = 7.95;
    walls(o, d, M, DEEP, Y, [two([-13.5]), [f(-5, 4.55), f(-5, 0.5, 1.4)], [...[-14, -11, -7.6, -5, -2.4, 3.5, 6.5, 9.5].flatMap((at) => [f(at, 4.55), f(at, 0.7, 0.9)])], two([-3, 1.5])], { depth: 0.25 });
    for (const [q, h] of [[[-0.95, 4, 13, 8.15], [two([2, 5, 7.6, 11]), two([6.3]), [], []]], [[-9, 4, -0.9, 10.9], [two([-6.6, -3.4]), two([9.5]), [], two([7.8])]], [[12, -3.1, 16.85, 3.55], [[], [f(-1.4, 0, 2.6, 2.2), f(0.2, 4.55)], [f(14.8, 4.55)], []]]]) { walls(o, d, q, DEEP, Y, h, { depth: 0.25, skip: q[0] === 12 ? [3] : [2] }); }
    const r = { over: d ? 0.5 : 0.3 };
    roof(o, d, [-17.5, -6.9, 13, 8.15], Y, 10.6, { ...r, run: 7.5 }); roof(o, d, [-9, 2, -0.9, 10.9], Y, 9.7, { ...r, axis: 'z', run: 4 }); roof(o, d, [6, -3.1, 16.85, 3.55], Y, 9.5, { ...r, axis: 'x', run: 3.3 });
    for (const q of [M, [-0.95, 4, 13, 8.15], [-9, 4, -0.9, 10.9], [12, -3.1, 16.85, 3.55]]) { cornice(o, d, q, Y, 0.7, 0.22); band(o, d, q, 3.75); }
    if (d) { for (const [x, z] of [[-10, 2.4], [-3, 4.6], [0.5, 1.8], [6.5, -1.6], [8.6, 3.8], [-6, -2.5]]) chimney(o, d, x, z, 8.6, 12, 0.7, 0.5); abox(o, 'white', [4.4, Y, -7.0], [12.6, 9.4, -6.6], WHITE); }
    // Gateway in the wall at its west corner.
    if (d) { const F = facade([-22.4, 4.6], [1, 0]); wall(o, d, 'white', F, [0, 5], DEEP, 3.6, [{ u: 2.5, y: 0, w: 2.3, h: 2.9, head: 'round', back: DARK, backSlot: 'paint', depth: 0.5 }], WHITE, { n: 3 }); roof(o, d, [-22.4, 3.6, -17.4, 4.6], 3.6, 4.1, { axis: 'x', run: 0.3, over: 0.25 }); flat(o, 'white', facade([-17.4, 3.6], [-1, 0]), 0, 5, DEEP, 3.6, 0, WHITE); flat(o, 'white', facade([-22.4, 3.6], [0, 1]), 0, 1, DEEP, 3.6, 0, WHITE); }
  }
  // Holy Gate: a deep arch under a baroque gable with an icon and three gold cupolas.
  { const o = placed(out, [69.6, -44.5], 23.6), R = [-5.3, -1.55, 5.3, 1.6], G = sidesOf(rect(...R)), way = { u: 5.3, y: -0.6, w: 4.6, h: 4.2, head: 'round', back: DARK, backSlot: 'paint', depth: 0.9, bars: [7, 6], barColor: BAR, bar: 0.09 };
    G.forEach((F, i) => wall(o, d, 'white', F, [0, F.length], DEEP - 1, 4.9, d && i % 2 === 0 ? [way] : [], WHITE, { n: pick(d, 0, 0, 4, 7) }));
    slope(o, 'roof', shifted(rect(...R), 0.3, true), 4.95, rect(-4.9, -0.9, 4.9, 0.9), 5.2, BLACK, { top: true });
    if (d > 1) course(o, 'trim', rect(...R), [[0, 4.3], [0.25, 4.8], [0.3, 4.95]], WHITE); if (d > 2) { for (const F of [G[0], G[2]]) surround(o, F, { ...way, w: 5.2, h: 4.5 }, d > 2 ? 7 : 4, { w: 0.3, d: 0.12, color: WHITE }); }
    // The gable as steps of volutes, thinner than the gate.
    const v = [[-4.9, 5.1], [-4.9, 6.1], [-4.4, 6.5], [-4.05, 6.5], [-4.05, 6.9], [-2.95, 6.9], [-2.75, 6.3], [-2.2, 6.3], [-1.75, 7.1], [-1.35, 7.6], [-1, 8.7], [-0.7, 9], [-0.55, 9.3], [0, 9.3]], v0 = d > 1 ? v : d ? [v[0], v[3], v[5], v[7], v[9], v[12], v[13]] : [v[0], v[3], v[8], v[13]], L = [...v0, ...v0.slice(0, -1).reverse().map(([u, y]) => [-u, y])], a = facade([0, -0.55], [-1, 0]), b = facade([0, 0.55], [1, 0]);
    const cols = L;
    for (let i = 0; i + 1 < cols.length; i++) { const [p, q] = [cols[i], cols[i + 1]]; if (q[0] - p[0] > 1e-6) for (const F of [a, b]) quad4(o, 'white', F.P(p[0], 5, 0), F.P(q[0], 5, 0), F.P(...q, 0), F.P(...p, 0), WHITE); const P = (r, z) => [r[0], r[1], z]; quad4(o, 'roof', P(p, 0.6), P(q, 0.6), P(q, -0.6), P(p, -0.6), BROWN); }
    if (d) for (const F of [a]) { fan(o, 'paint', ngon([0, 7.05], 0.95, pick(d, 6, 8, 12, 20)).map(([u, y]) => F.P(u, y, 0.08)).reverse(), BAR); fan(o, 'paint', ngon([0, 7.05], 0.78, pick(d, 6, 6, 10, 14)).map(([u, y]) => F.P(u, y, 0.12)).reverse(), BROWN); if (d > 1) fan(o, 'gold', ngon([0, 7.2], 0.36, 8).map(([u, y]) => F.P(u, y, 0.15)).reverse(), GOLD); }
    for (const [x, y, k] of [[0, 9.2, 1], [-3.5, 6.85, 0.85], [3.5, 6.85, 0.85]].slice(0, d ? 3 : 1)) { if (d) turned(o, 'white', [x, 0], [[y, 0.38], [y + 0.95 * k, 0.33]], d > 2 ? 8 : 4, WHITE); turned(o, 'gold', [x, 0], pick(d, [[y + 0.8 * k, 0.5], [y + 2.4 * k, 0]], [[y + 0.9 * k, 0.45], [y + 1.6 * k, 0.55], [y + 3.2 * k, 0]], [[y + 0.9 * k, 0.52], [y + 1.1 * k, 0.34], [y + 1.35 * k, 0.4], [y + 1.6 * k, 0.6], [y + 1.9 * k, 0.32], [y + 2.3 * k, 0.05]], [[y + 0.9 * k, 0.52], [y + 1.1 * k, 0.34], [y + 1.35 * k, 0.4], [y + 1.6 * k, 0.6], [y + 1.9 * k, 0.32], [y + 2.3 * k, 0.05]]), pick(d, 4, 4, 8, 8), GOLD); if (d > 1) cross(o, d < 3 ? 1 : 3, [x, 0], y + 2.2 * k, 1.3, GOLD, { slot: 'gold', along: [1, 0], bars: 2 }); }
  }
  // Low range between the gate and the north-east tower.
  { const o = placed(out, [92.8, -31.1], 23.6), R = [-12.3, -4.1, 11.5, 4.1]; walls(o, d, R, -5, 3.4, [spread(-11, 8, 7).map((at) => f(at, 1, 1.5, 1)), [], [], [f(0, 1, 1.5, 1)]], { depth: 0.25 }); roof(o, d, R, 3.4, 5.3, { run: 3, color: BROWN }); }
  // Fences: gate to range, gate to house, and the pillared wall to the arcades.
  fence(out, d, [[80.8, -34.7], [74.6, -42.4]].reverse().map((p) => p).reverse(), 3); fence(out, d, [[64.9, -47.2], [59.7, -49.9]], 3);
  fence(out, d, [[64.6, -49.4], [62.8, -56.4], [57.5, -62], [40, -70.6], [22.8, -78.9]], 2.5, { step: 5.8 });
}

/** The two-storey range on the court, the building by the east wall, a small belfry and the gate beside St Sophia. */
function court(out, d) {
  const w = (at, y, h = 1.75) => ({ ...win(0, y, 1, h, 'flat', { bars: [1, 2] }), at }), two = (L) => L.flatMap((at) => (d > 1 ? [w(at, 1), w(at, 4.4)] : [w(at, 4.4)]));
  // One range in two parts that meet at a blunt angle, and a gabled wing across its south end.
  const parts = [[[48.75, 14.1], 116.4, 35.6, 12], [[32.8, 45.6], 110.7, 35.2, 12]];
  for (const [i, [c, deg, L, W]] of parts.entries()) { const o = placed(out, c, deg), R = [i ? -2 : 0, -W / 2, L, W / 2]; walls(o, d, R, DEEP, 7, [two(spread(2, L - 1, 9)), [], two(spread(2, L - 1, 9)), i ? [] : two([-3, 3])], { depth: 0.22, skip: i ? [1, 3] : [1] }); roof(o, d, R, 7, 10, { axis: 'x', gable: i ? [false, false] : [true, false], run: 0.3, color: GREY, slot: 'roof' }); cornice(o, d, R, 7, 0.4, 0.2); if (d) for (const x of spread(3, L - 2, 5)) for (const s of [-1, 1]) { const q = [x - 0.8, s > 0 ? 2.4 : -5, x + 0.8, s > 0 ? 5 : -2.4]; if (d > 2) abox(o, 'white', [q[0], 7.4, q[1]], [q[2], 8.7, q[3]], WHITE, { bottom: false }); else flat(o, 'white', facade([x, s * 5], [s, 0]), -0.8, 0.8, 7.4, 8.8, 0, WHITE); if (d > 1) flat(o, 'glass', facade([x, s * 5], [s, 0]), -0.45, 0.45, 7.8, 8.5, 0.03, GLASS); const F = facade([x, s * 5.15], [s, 0]); quad4(o, 'roof', F.P(-1, 8.6, 0), F.P(0, 9.15, 0), F.P(0, 9.15, -3), F.P(-1, 8.6, -3), GREY); quad4(o, 'roof', F.P(0, 9.15, 0), F.P(1, 8.6, 0), F.P(1, 8.6, -3), F.P(0, 9.15, -3), GREY); if (d > 1) tri(o, 'white', F.P(-0.8, 8.65, -0.12), F.P(0.8, 8.65, -0.12), F.P(0, 9.05, -0.12), WHITE); } }
  { const o = placed(out, [31.36, 75.85], 23), R = [-15.2, -6.5, 15.2, 6.4]; walls(o, d, R, DEEP, 7, [two(spread(-14, 14, 8)), [...two([-3.6, 0, 3.6]), w(0, 7.6, 1.2)], two([6, 9, 12]), two([-3.6, 0, 3.6])], { depth: 0.22 }); roof(o, d, R, 7, 10.1, { axis: 'x', gable: [true, true], color: GREY }); cornice(o, d, R, 7, 0.4, 0.2); }
  { const o = placed(out, [96.65, -0.75], 94.4), R = [-11.4, -7.2, 11.4, 7.2]; walls(o, d, R, -6, 5.7, [spread(-10, 10, 6).flatMap((at) => [w(at, 0.6, 1.4), w(at, 3.2, 1.6)]), spread(-6, 6, 3).flatMap((at) => [w(at, 0.6, 1.4), w(at, 3.2, 1.6)]), [], spread(-6, 6, 3).flatMap((at) => [w(at, 0.6, 1.4), w(at, 3.2, 1.6)])], { depth: 0.22 }); roof(o, d, R, 5.7, 9.2, { color: GREEN, run: 6.5 }); cornice(o, d, R, 5.7, 0.4, 0.2); }
  // Low house south of it and the small wing in the angle of the range.
  { const o = placed(out, [22.4, 95.67], 21.8), R = [-8, -4.3, 8, 4.3]; walls(o, d, R, -5, 4, [spread(-7, 7, 5).map((at) => w(at, 1.2, 1.5)), [w(0, 1.2, 1.5)], [], [w(0, 1.2, 1.5)]], { depth: 0.22 }); roof(o, d, R, 4, 6.4, { color: BROWN }); }
  if (d) { const o = placed(out, [46.5, 38.08], 28), R = [-3.4, -2.95, 2.85, 2.95]; walls(o, d, R, DEEP, 3.4, [[w(0, 1, 1.4)], [w(0, 1, 1.4)], [], []], { depth: 0.22, skip: [3] }); roof(o, d, R, 3.4, 4.6, { axis: 'x', run: 1.5, color: GREY }); }
  // Belfry with open arches on four sides.
  if (d) { const o = placed(out, [2.93, 85.55], 22), R = [-2.4, -2.2, 2.4, 2.2]; sidesOf(rect(...R)).forEach((F) => { const u = F.length / 2; wall(o, d > 2 ? 3 : Math.min(d, 1), 'white', F, [0, F.length], DEEP, 6.6, d ? [{ u, y: 3.6, w: 2.2, h: 2.2, head: 'round', back: DARK, backSlot: 'paint', depth: 0.6 }, { u, y: 0, w: 1.6, h: 2.4, head: 'round', back: WHITE, backSlot: 'white', depth: 0.2 }] : [], WHITE, { n: pick(d, 0, 0, 3, 4) }); }); slope(o, 'roof', shifted(rect(...R), 0.6, true), 6.6, rect(-0.1, -0.1, 0.1, 0.1), 9.2, BROWN); if (d) { if (d > 1) course(o, 'roof', rect(...R), [[0, 6.45], [0.6, 6.45], [0.6, 6.6]], BROWN); if (d > 1) finial(o, d, [0, 0], 9.1, 10.6, 0.16); } band(o, d, R, 3); }
  // Gate and wall from St Sophia to the arcades, with a small building against it.
  if (d) { const o = placed(out, [-78.11, -52.39], 15.48);
    const R = [17.2, -48.4, 24.3, -32.1]; walls(o, d, R, DEEP, 3.7, [[], spread(-47, -33, 5).map((at) => w(at, 1, 1.5)), [], []], { depth: 0.2 }); roof(o, d, R, 3.7, 5.2, { color: GREEN, run: 2.5 }); if (d) { const q = [24, -37.4, 27.3, -33.6]; walls(o, d, q, DEEP, 3.3, [[], [{ u: 0, at: -35.5, y: 0, w: 1.6, h: 2.4, head: 'round', back: DARK, backSlot: 'paint' }]], { skip: [3] }); roof(o, d, q, 3.3, 4.2, { axis: 'x', color: GREEN, run: 0.8, over: 0.25 }); }
    if (!d) return;
    const g = [16.4, -27.4, 18.2, -21.6], F = sidesOf(rect(...g)); F.forEach((f, i) => wall(o, d > 2 ? 3 : Math.min(d, 1), 'white', f, [0, f.length], DEEP, 4.9, d && i % 2 ? [{ u: 2.9, y: 0, w: 3.2, h: 4.2, head: 'round', back: DARK, backSlot: 'paint', depth: 0.8 }] : [], WHITE, { n: pick(d, 0, 0, 3, 5) })); roof(o, d, g, 4.9, 6.2, { axis: 'x', gable: [true, true], over: 0.3 }); if (d > 1) for (const f of [F[1], F[3]]) for (const u of [0.4, 5.4]) fbox(o, 'trim', f, u - 0.35, u + 0.35, 0, 4.6, -0.05, 0.14, WHITE);
    const wallAt = (z0, z1) => { const q = [16.9, z0, 17.8, z1]; if (!d) return; walls(o, d, q, DEEP, 3, [[], [], [], (z1 - z0 > 3.9 ? [{ u: 0, at: (z0 + z1) / 2, y: 0, w: 1.5, h: 2.1, head: 'round', back: DARK, backSlot: 'paint' }] : [])], { skip: [0, 2] }); roof(o, d, q, 3, 3.4, { axis: 'z', run: 0.01, over: 0.25, color: GREY }); }; wallAt(-32.2, -27.3); wallAt(-21.7, -17.7);
    fence(o, d, [[20.6, -48.3], [21.1, -57.9]], 3);
  }
}

const parts = [cathedral, bellTower, gateChurch, intercession, bishopsHouse, arcades, ramparts, northSide, court];
const draw = (out, detail) => { for (const part of parts) part(out, detail); };
const wrap = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['white', 'trim', 'roof', 'wood', 'blue', 'gold', 'glass', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);

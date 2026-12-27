/**
 * Kansas City Union Station (1914, Jarvis Hunt): the Beaux-Arts Grand Hall with three great arches between giant columns, its two-storey wings,
 * the waiting room running north over the tracks and Science City's sawtooth roof beside it.
 *
 * Frame (footprint.json): origin inside the Grand Hall, +Z the front on Pershing Road (south), +X toward Main Street. Y = 0 is the pavement at
 * the front (242.9 m); the ground falls 5 m to the tracks in the north, where the walls go deeper. Axis of the station: x = `AX`.
 * Plan from the map; heights scaled over a frontal photograph from the mapped 80.8 m front.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const STONE = rgb('c7bfae'),
  SHADE = rgb('b5ad9c'),
  CAP = rgb('d4cbb9'),
  GRANITE = rgb('9b958c'),
  TILE = rgb('b9b09b'),
  FLAT = rgb('9a968e'),
  GLASS = rgb('27333a'),
  STEEL = rgb('2c3b39'),
  BRONZE = rgb('6d5631'),
  GREY = rgb('8b9192'),
  SKY = rgb('6c8d95'),
  WHITE = rgb('c8c9c5');
const G = -6.2,
  AX = 3.6,
  FRONT = 18;
const N = (z) => ({ F: facade([0, z], [-1, 0]), s: -1 }),
  S = (z) => ({ F: facade([0, z], [1, 0]), s: 1 }),
  E = (x) => ({ F: facade([x, 0], [0, -1]), s: -1 }),
  W = (x) => ({ F: facade([x, 0], [0, 1]), s: 1 });
const box = (out, slot, [a, b, c, d], y, Y, color, opt) => extrude(out, slot, [[Math.min(a, b), c], [Math.max(a, b), c], [Math.max(a, b), d], [Math.min(a, b), d]], y, Y, color, opt);
const strip = (out, slot, w, a, b, y, Y, d0, d1, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); fbox(out, slot, w.F, u, v, y, Y, d0, d1, color, { bottom: true }); };
const pane = (out, slot, w, a, b, y, Y, d, color) => { const [u, v] = [w.s * a, w.s * b].sort((p, q) => p - q); quad4(out, slot, w.F.P(u, y, d), w.F.P(v, y, d), w.F.P(v, Y, d), w.F.P(u, Y, d), color); };
function win(out, detail, w, c, y, width, height, { head = 'flat', mull = 0, trans = 0, glass = GLASS, fw = 0.24 } = {}) {
  if (detail < 2) { pane(out, 'glass', w, c - width / 2, c + width / 2, y, y + height * (head === 'round' ? 0.93 : 1), 0.14, glass); return; }
  opening(out, w.F, w.s * c, y, width, height, { head, frameSlot: 'stone', glass, frame: CAP, frameWidth: detail > 2 ? fw : 0, frameDepth: 0.16, sill: detail > 2, mullions: detail > 2 ? mull : 0, transoms: detail > 2 ? trans : 0, mullionColor: STEEL, d: 0.07 });
}
/** Raised courses that leave the shadow joints of rustication between them. */
const courses = (out, detail, w, a, b, y, Y, h = 1.55) => { if (detail < 3) return; const n = Math.round((Y - y) / h), s = (Y - y) / n; for (const i of range(n)) strip(out, 'stone', w, a, b, y + i * s + 0.14, y + (i + 1) * s, -0.02, 0.1, STONE); };

const [L, R, BACK] = [-36.8, 44, -38.4];
const ENT = 24.2,
  CORNICE = 29.6,
  ATTIC = 32.2,
  RIDGE = 40,
  RZ = -10.2;
const ARCH = { r: 5.4, spring: 14.1, base: 0 };

/** One great arch: deep reveal, a flat ring, steel window with its grid and the transom band. */
function great(out, detail, c, plane, sill) {
  const { r, spring } = ARCH, w = S(plane), n = detail > 2 ? 20 : detail > 1 ? 12 : 6, half = 10.65, at = (q) => roundArch(q, n).map(([x, y]) => [c + x, spring + y]);
  if (detail < 2) { fan(out, 'glass', [w.F.P(c - r, sill, 0.1), w.F.P(c + r, sill, 0.1), ...at(r).slice().reverse().map(([x, y]) => w.F.P(x, y, 0.1))], GLASS); return; }
  const O = at(r + 1.7), M = at(r + 0.75), I = at(r), P = (A, i, d) => w.F.P(A[i][0], A[i][1], d), quad = (a, b, cc, d, color) => quad4(out, 'stone', a, b, cc, d, color);
  // Wall round the arch, up to the entablature.
  for (const i of range(n)) {
    quad(P(O, i, 0), P(O, i + 1, 0), w.F.P(O[i + 1][0], ENT, 0), w.F.P(O[i][0], ENT, 0), STONE);
    quad(P(O, i, -0.35), P(O, i + 1, -0.35), P(O, i + 1, 0), P(O, i, 0), SHADE);
    quad(P(M, i, -0.35), P(M, i + 1, -0.35), P(O, i + 1, -0.35), P(O, i, -0.35), CAP);
    quad(P(M, i, -0.8), P(M, i + 1, -0.8), P(M, i + 1, -0.35), P(M, i, -0.35), SHADE);
    quad(P(I, i, -0.8), P(I, i + 1, -0.8), P(M, i + 1, -0.8), P(M, i, -0.8), STONE);
    quad(P(I, i, -2), P(I, i + 1, -2), P(I, i + 1, -0.8), P(I, i, -0.8), SHADE);
  }
  for (const s of [-1, 1]) {
    const o = c + s * (r + 1.7), m = c + s * (r + 0.75), e = c + s * r, k = (a, d, b, D, color) => { const q = [w.F.P(a, G, d), w.F.P(b, G, D), w.F.P(b, spring, D), w.F.P(a, spring, d)]; quad4(out, 'stone', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), color); };
    k(o, 0, o, -0.35, SHADE); k(o, -0.35, m, -0.35, CAP); k(m, -0.35, m, -0.8, SHADE); k(m, -0.8, e, -0.8, STONE); k(e, -0.8, e, -2, SHADE);
    strip(out, 'stone', w, c + s * (r + 1.2) - 0.9, c + s * (r + 1.2) + 0.9, spring - 0.35, spring + 0.25, -0.8, 0.12, CAP);
    pane(out, 'stone', w, c + s * (r + 1.7), c + s * half, G, ENT, 0, STONE);
  }
  const g = S(plane - 1.95);
  fan(out, 'glass', [g.F.P(c - r, G, 0), g.F.P(c + r, G, 0), ...I.slice().reverse().map(([x, y]) => g.F.P(x, y, 0))], GLASS);
  // Steel: outer ring, posts, transoms, the band over the doors.
  const J = at(r - 0.4), K = at(r - 1.45);
  const thin = detail > 2;
  for (const i of range(n)) { quad4(out, 'paint', g.F.P(...J[i], 0.12), g.F.P(...J[i + 1], 0.12), g.F.P(...I[i + 1], 0.12), g.F.P(...I[i], 0.12), STEEL); if (thin) quad4(out, 'paint', g.F.P(...K[i], 0.1), g.F.P(...K[i + 1], 0.1), g.F.P(...at(r - 1.2)[i + 1], 0.1), g.F.P(...at(r - 1.2)[i], 0.1), STEEL); }
  for (const s of [-1, 1]) for (const [q, t] of thin ? [[r - 0.2, 0.2], [r - 1.32, 0.13]] : [[r - 0.2, 0.2]]) pane(out, 'paint', g, c + s * q - t, c + s * q + t, sill, spring, 0.12, STEEL);
  for (const i of range(thin ? 7 : 3)) { const x = (i - (thin ? 3 : 1)) * (thin ? 1.02 : 2.2), Y = spring + Math.sqrt(Math.max(0, 15.6 - x * x)); pane(out, 'paint', g, c + x - 0.06, c + x + 0.06, sill + 3.2, Y, 0.08, STEEL); }
  for (const y of thin ? [9.6, 11.4, 13.2, 15, 16.8] : [11, 14]) pane(out, 'paint', g, c - r + 0.3, c + r - 0.3, y - 0.06, y + 0.06, 0.1, STEEL);
  strip(out, 'paint', g, c - r, c + r, 6.4, 8.2, -0.05, 0.45, STEEL);
}

/** The Grand Hall. */
function hall(out, detail) {
  const wall = FRONT - 2.4, pier = [[L, -27.4], [34.6, R]];
  // Shell behind the arcade, corner piers, back and sides.
  box(out, 'stone', [L, R, BACK, detail > 1 ? wall - 2.2 : wall], G, CORNICE, STONE);
  for (const [a, b] of pier) box(out, 'stone', [a, b, 0, FRONT], G, ENT + 0.1, STONE);
  box(out, 'stone', [L, R, 0, FRONT], ENT, CORNICE - 1, SHADE, { bottom: true });
  const o = 1.5;
  box(out, 'stone', [L - 0.7, R + 0.7, BACK - 0.7, FRONT + 0.7], CORNICE - 1.05, CORNICE - 0.35, CAP, { bottom: true });
  box(out, 'stone', [L - o, R + o, BACK - o, FRONT + o], CORNICE - 0.4, CORNICE + 0.25, CAP, { bottom: true });
  // Attic with its blocks.
  for (const z of [FRONT - 1.6, BACK + 0.4]) box(out, 'stone', [L + 0.5, R - 0.5, z - 0.6, z + 1.2], CORNICE + 0.2, ATTIC, STONE);
  for (const [a, b] of [[L + 0.4, L + 9.6], [R - 9.6, R - 0.4]]) for (const [c, d] of [[8.8, FRONT - 0.3], [BACK + 0.3, -29.4]]) {
    box(out, 'stone', [a, b, c, d], CORNICE + 0.2, ATTIC + 0.5, STONE);
    box(out, 'stone', [a + 1, b - 1, c + 1, d - 1], ATTIC + 0.4, ATTIC + 1.6, CAP);
    box(out, 'stone', [a + 1.6, b - 1.6, c + 1.7, d - 1.7], ATTIC + 1.5, ATTIC + 3, STONE, { topSlot: 'stone', topColor: CAP });
  }
  // Tiled gable roof between broad stone ends.
  const zf = 9, zb = -29.4, y0 = CORNICE + 1.1, [p, q] = [L + 9.3, R - 9.3];
  quad4(out, 'tile', [p, y0, zf], [q, y0, zf], [q, RIDGE, RZ], [p, RIDGE, RZ], TILE);
  quad4(out, 'tile', [q, y0, zb], [p, y0, zb], [p, RIDGE, RZ], [q, RIDGE, RZ], TILE);
  quad4(out, 'paint', [L + 9, ATTIC - 0.6, 16.2], [R - 9, ATTIC - 0.6, 16.2], [R - 9, y0 + 0.02, zf - 0.05], [L + 9, y0 + 0.02, zf - 0.05], FLAT);
  quad4(out, 'paint', [R - 9, ATTIC - 0.6, BACK + 1.2], [L + 9, ATTIC - 0.6, BACK + 1.2], [L + 9, y0 + 0.02, zb + 0.05], [R - 9, y0 + 0.02, zb + 0.05], FLAT);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? L + 0.3 : R - 0.3, x1 = s < 0 ? p + 0.4 : q - 0.4, Y = RIDGE + 0.8, base = CORNICE + 0.2, A = [[x0, FRONT - 0.5], [x0, BACK + 0.5]];
    const face = (P, color, slot = 'stone') => quad4(out, slot, ...P, color);
    const T = [[x0, base, FRONT - 0.5], [x0, base, BACK + 0.5], [x0, Y, RZ]], U = T.map(([, y, z]) => [x1, y, z]);
    if (s < 0) { tri(out, 'stone', T[1], T[0], T[2], STONE); tri(out, 'stone', U[0], U[1], U[2], STONE); face([T[0], U[0], U[2], T[2]], CAP); face([U[1], T[1], T[2], U[2]], CAP); }
    else { tri(out, 'stone', T[0], T[1], T[2], STONE); tri(out, 'stone', U[1], U[0], U[2], STONE); face([U[0], T[0], T[2], U[2]], CAP); face([T[1], U[1], U[2], T[2]], CAP); }
    box(out, 'stone', [x0 - s * 1, x0 - s * 7.6, RZ - 2.6, RZ + 2.6], RIDGE - 2, RIDGE + 2.6, STONE, { topSlot: 'stone', topColor: CAP });
    if (detail > 1) box(out, 'stone', [x0 - s * 0.7, x0 - s * 7.9, RZ - 2.9, RZ + 2.9], RIDGE + 1.6, RIDGE + 2.05, CAP, { bottom: true });
  }
  if (detail > 2) {
    // Ribs over the tiles.
    for (const i of [0, 1, 2, 3]) { const x = p + 0.5 + ((q - p - 1) * i) / 3, h = 0.35; for (const [za, zc] of [[zf, RZ]]) { const d = 0.45; quad4(out, 'tile', [x - d, y0 + h, za], [x + d, y0 + h, za], [x + d, RIDGE + h, zc], [x - d, RIDGE + h, zc], CAP); quad4(out, 'tile', [x - d, y0, za], [x - d, y0 + h, za], [x - d, RIDGE + h, zc], [x - d, RIDGE, zc], SHADE); quad4(out, 'tile', [x + d, y0 + h, za], [x + d, y0, za], [x + d, RIDGE, zc], [x + d, RIDGE + h, zc], SHADE); } }
    box(out, 'tile', [p, q, RZ - 0.4, RZ + 0.4], RIDGE - 0.2, RIDGE + 0.45, CAP);
  }
  // The three arches.
  for (const i of [-1, 0, 1]) great(out, detail, AX + i * 21.3, wall, i ? 5 : 1);
  if (detail < 1) return;
  // Podium and columns: two pairs and one at each end.
  const xs = [[-10.65 - 1.75, 1], [-10.65 + 1.75, 1], [10.65 - 1.75, 1], [10.65 + 1.75, 1], [-30.6, 0], [30.6, 0]], zc = FRONT - 1.6, n = detail > 2 ? 20 : detail > 1 ? 10 : 6;
  for (const c of [-1, 1]) box(out, 'stone', [AX + c * 10.65 - 3.4, AX + c * 10.65 + 3.4, wall - 0.1, FRONT + 0.6], G, 3.9, GRANITE, { topSlot: 'stone', topColor: CAP });
  for (const c of [-1, 1]) box(out, 'stone', [AX + c * 30.6 - 1.7, AX + c * 30.6 + 1.7, wall - 0.1, FRONT + 0.4], G, 3.9, GRANITE);
  for (const [dx] of xs) {
    const x = AX + dx, P = [[3.8, 1.42, 1.42], [4.4, 1.42, 1.42]];
    if (detail > 2) for (const k of range(5)) P.push([4.5 + k * 1.5, 1.12, 1.12], [4.6 + k * 1.5, 1.34, 1.34], [5.75 + k * 1.5, 1.34, 1.34], [5.85 + k * 1.5, 1.12, 1.12]);
    P.push([12.1, 1.18, 1.18], [ENT - 1.4, 0.98, 0.98]);
    if (detail > 1) P.push([ENT - 1.35, 1.16, 1.16], [ENT - 1.05, 1.16, 1.16], [ENT - 0.45, 1.45, 1.45]);
    lathe(out, 'stone', [x, zc], detail > 1 ? P : [[3.8, 1.25, 1.25], [ENT, 1.05, 1.05]], n, STONE);
    if (detail > 1) { box(out, 'stone', [x - 1.45, x + 1.45, zc - 1.45, zc + 1.45], ENT - 0.5, ENT + 0.02, CAP, { bottom: true }); box(out, 'stone', [x - 1.5, x + 1.5, zc - 1.5, zc + 1.5], 3.85, 4.1, CAP); }
  }
  // Frieze: discs, triglyph-like blocks under the cornice.
  const fr = [[S(FRONT), L, R], [W(L), -38, FRONT], [E(R), -38, FRONT]];
  for (const [w, a, b] of fr) {
    if (detail > 1) { strip(out, 'stone', w, a - 0.05, b + 0.05, ENT + 0.95, ENT + 1.3, -0.05, 0.22, CAP); }
    const m = Math.round((b - a) / 2.9);
    if (detail > 2) for (const i of range(m)) {
      const u = w.s * (a + ((b - a) * (i + 0.5)) / m), k = 10;
      if (i % 2) strip(out, 'stone', w, w.s * u - 0.32, w.s * u + 0.32, ENT + 1.5, CORNICE - 1.35, -0.02, 0.16, CAP);
      else { const c = (q, d, color) => fan(out, 'stone', range(k).map((j) => w.F.P(u + q * Math.cos((j / k) * 2 * Math.PI), ENT + 2.85 + q * Math.sin((j / k) * 2 * Math.PI), d)), color); c(0.95, 0.1, CAP); c(0.66, 0.17, SHADE); }
      for (const t of [-0.75, 0.75]) strip(out, 'stone', w, w.s * u + t - 0.28, w.s * u + t + 0.28, CORNICE - 0.75, CORNICE - 0.38, -0.05, 1.25, SHADE);
    }
  }
  if (detail > 1) for (const [a, b] of [[AX - 14, AX - 5], [AX + 5, AX + 14], [L + 14, L + 21], [R - 21, R - 14]]) strip(out, 'stone', S(FRONT - 0.4), a, b, CORNICE + 0.2, ATTIC + 0.35, -1.2, 0.25, CAP);
  // Corner piers: window, wreathed oculus, small door.
  for (const [a, b] of pier) {
    const c = (a + b) / 2, w = S(FRONT);
    courses(out, detail, w, a, b, 4, ENT - 1.2);
    win(out, detail, w, c, 9, 2.4, 2.6, { mull: 1, trans: 1 });
    if (detail > 1) { const u = c, k = detail > 2 ? 16 : 8, d = (q, e, slot, color) => fan(out, slot, range(k).map((j) => w.F.P(u + q * Math.cos((j / k) * 2 * Math.PI), 6.3 + q * Math.sin((j / k) * 2 * Math.PI), e)), color); d(1.25, 0.16, 'stone', CAP); d(0.68, 0.22, 'glass', GLASS); pane(out, 'paint', w, c - 0.65, c + 0.65, 0.1, 2.9, 0.16, BRONZE); strip(out, 'stone', w, c - 1.1, c + 1.1, 2.95, 3.35, 0, 0.5, CAP); strip(out, 'stone', w, a - 0.08, b + 0.08, G, 1.5, -0.05, 0.22, GRANITE); }
  }
  for (const w of [W(L), E(R)]) {
    courses(out, detail, w, 1.6, FRONT, 4, ENT - 1.2); courses(out, detail, w, BACK, -21, 4, ENT - 1.2);
    win(out, detail, w, RZ, 9.5, 9, 12.5, { mull: 5, trans: 5, fw: 0.7 });
  }
  if (detail > 1) for (const i of [-1, 0, 1]) win(out, detail, N(BACK), AX + i * 21.3, 14, 9, 9, { mull: 5, trans: 4, fw: 0.6 });
  // Iron canopies over the outer doors, doors under them; the stone clock plinth in the middle.
  for (const s of [-1, 1]) {
    const c = AX + s * 21.3;
    box(out, 'paint', [c - 6.9, c + 6.9, wall - 1.5, 23.1], 4.3, 5.2, STEEL, { bottom: true, topSlot: 'paint', topColor: rgb('8f9a90') });
    if (detail < 2) continue;
    for (const t of [-5.6, 5.6]) box(out, 'paint', [c + t - 0.22, c + t + 0.22, 21.9, 22.34], G, 4.4, STEEL);
    if (detail > 2) for (const i of range(23)) box(out, 'paint', [c - 6.75 + i * 0.6, c - 6.45 + i * 0.6, 23, 23.16], 3.85, 4.35, rgb('41544f'), { bottom: true });
    const w = S(wall - 1.9);
    for (const i of range(6)) { const x = c - 4.5 + i * 1.8; pane(out, 'paint', w, x - 0.8, x + 0.8, 0.1, 3.3, 0.1, BRONZE); if (detail > 2) for (const t of [-0.38, 0.38]) pane(out, 'glass', w, x + t - 0.24, x + t + 0.24, 0.8, 2.9, 0.16, GLASS); }
  }
  if (detail > 1) {
    for (const [h, d, y, e] of [[4.4, 3.6, 1.1, 0], [3.8, 3, 2.4, 0.2], [2.9, 2.6, 6.2, 0.4], [1.9, 2.3, 7.4, 0.7]]) box(out, 'stone', [AX - h, AX + h, wall - 1.4 + e, wall + d], G, y, y === 6.2 ? SHADE : CAP);
    for (const i of range(3)) box(out, 'stone', [AX - 5.6 - i * 0.1, AX + 5.6 + i * 0.1, wall + 3.4 + i * 0.4, wall + 3.8 + i * 0.4], G, 0.6 - i * 0.18, i % 2 ? CAP : GRANITE);
    box(out, 'paint', [12.9, 13.15, 21, 21.25], G, 3.6, STEEL); lathe(out, 'paint', [13.02, 21.12], [[3.5, 0.2, 0.2], [3.75, 0.52, 0.3], [4.5, 0.52, 0.3], [4.75, 0.15, 0.15]], 10, WHITE, { capTop: true, capBottom: true });
  }
}

/** The wings: five bays and an end pavilion; `s` is -1 for the west, 1 for the east. */
function wing(out, detail, s) {
  const X = (d) => AX + s * d, [i0, i1, e] = [40.4, 66.2, 77.4], zf = 13.4, zp = 15, back = -28, w = S(zf), end = s < 0 ? W(X(e)) : E(X(e));
  box(out, 'stone', [X(i0 - 0.2), X(i1 + 0.2), back, zf], G, 12.6, STONE);
  box(out, 'stone', [X(i1), X(e), back - 1, zp], G, 13, STONE);
  // Tile lean-to behind the parapet, flat roof with a clerestory.
  box(out, 'stone', [X(i0 - 0.2), X(i1 + 0.2), zf - 1, zf], 12.5, 14, STONE);
  const [p, q] = [X(i0 - 0.2), X(i1 + 0.1)].sort((a, b) => a - b);
  quad4(out, 'tile', [p, 13.3, zf - 0.9], [q, 13.3, zf - 0.9], [q, 17, 3.4], [p, 17, 3.4], TILE);
  for (const [x, f] of [[p, 0], [q, 1]]) { const T = [[x, 13.3, zf - 0.9], [x, 17, 3.4], [x, 12.7, 3.4], [x, 12.7, zf - 0.9]]; quad4(out, 'stone', ...(f ? T.reverse() : T), STONE); }
  // A light court in the middle of the flat roof.
  const [ca, cb] = [X(42.2), X(59.4)].sort((a, b) => a - b), court = [[ca, -15.1], [cb, -15.1], [cb, -2], [ca, -2]];
  box(out, 'stone', [p, q, back + 2, 3.45], 12.5, 15.6, SHADE, { topSlot: 'paint', topColor: FLAT, holes: detail ? [court] : [] });
  if (detail) quad4(out, 'paint', [ca, 12.7, -2], [cb, 12.7, -2], [cb, 12.7, -15.1], [ca, 12.7, -15.1], rgb('4a4743'));
  quad4(out, 'paint', [q, 15.5, 3.4], [p, 15.5, 3.4], [p, 17, 3.4], [q, 17, 3.4], GREY);
  // Pavilion attic and lantern.
  box(out, 'stone', [X(i1 + 0.4), X(e - 0.4), back - 0.6, zp - 0.4], 12.9, 15, STONE, { topSlot: 'paint', topColor: FLAT });
  for (const [a, b] of [[zp - 9.4, zp - 1.4], [back + 0.4, back + 8.4]]) { box(out, 'stone', [X(i1 + 1.6), X(e - 1.6), a, b], 14.9, 16.6, CAP); box(out, 'stone', [X(i1 + 2.6), X(e - 2.6), a + 1, b - 1], 16.5, 18, SHADE, { topSlot: 'stone', topColor: CAP }); }
  if (!detail) return;
  const bays = range(5).map((k) => i0 + 3.4 + k * 4.75);
  const rows = [[0.7, 2.1], [4.5, 2.6], [8.9, 2.5]];
  strip(out, 'stone', w, X(i0), X(i1), 12, 12.65, -0.05, 0.6, CAP);
  for (const b of bays) for (const [y, h] of rows) win(out, detail, w, X(b), y, y < 1 ? 1.5 : 2.5, h, { mull: y < 1 ? 0 : 1, trans: 1 });
  const px = X((i1 + e) / 2);
  for (const [y, h] of rows) win(out, detail, S(zp), px, y, y < 1 ? 1.5 : 2.5, h, { mull: 1, trans: 1 });
  for (const k of range(8)) for (const [y, h] of rows.slice(1)) win(out, detail, end, back + 2.8 + k * 5.2, y, 2.4, h, { mull: 1, trans: 1 });
  for (const k of range(5)) for (const [y, h] of [[-1, 3], ...rows.slice(1)]) win(out, detail, N(back), X(bays[k]), y, 2.5, h, { mull: 1, trans: 1 });
  if (detail < 2) return;
  for (const [ww, a, b, z] of [[S(zp), X(i1), X(e)], [end, back - 1, zp]]) { strip(out, 'stone', ww, a, b, 12.3, 13.1, -0.05, 0.75, CAP); strip(out, 'stone', ww, a, b, 11.2, 11.5, -0.05, 0.2, CAP); strip(out, 'stone', ww, a, b, G, 0.6, -0.05, 0.2, GRANITE); }
  strip(out, 'stone', w, X(i0), X(i1), 11.2, 11.5, -0.05, 0.2, CAP); strip(out, 'stone', w, X(i0), X(i1), 7.6, 7.95, -0.05, 0.25, CAP); strip(out, 'stone', w, X(i0), X(i1), G, 0.6, -0.05, 0.2, GRANITE);
  // Two columns before the pavilion, pediments over the low windows.
  for (const t of [-3.5, 3.5]) lathe(out, 'stone', [px + t, zp + 0.1], [[0.9, 0.75, 0.75], [1.3, 0.62, 0.62], [10.6, 0.54, 0.54], [11.2, 0.8, 0.8]], detail > 2 ? 14 : 8, STONE, { capTop: true });
  for (const [ww, x] of [...bays.map((b) => [w, X(b)]), [S(zp), px]]) { const u = x, P = (a, y, d) => ww.F.P(u + a, y, d); strip(out, 'stone', ww, x - 1.25, x + 1.25, 2.95, 3.2, -0.05, 0.4, CAP); tri(out, 'stone', P(-1.3, 3.2, 0.36), P(1.3, 3.2, 0.36), P(0, 3.95, 0.36), CAP); quad4(out, 'stone', P(1.3, 3.2, 0.36), P(1.3, 3.2, 0), P(0, 3.95, 0), P(0, 3.95, 0.36), CAP); quad4(out, 'stone', P(-1.3, 3.2, 0), P(-1.3, 3.2, 0.36), P(0, 3.95, 0.36), P(0, 3.95, 0), CAP); }
  // Courses between the openings, low wall before the basement, plant on the roof.
  const gaps = [i0, ...bays, i1];
  if (detail > 2) for (const k of range(6)) { const a = gaps[k] + (k ? 1.55 : 0.05), b = gaps[k + 1] - (k < 5 ? 1.55 : 0); if (b - a > 0.5) for (const y of [0.7, 2.4, 4.1, 5.8, 8.1, 9.6]) strip(out, 'stone', w, X(a), X(b), y + 0.1, y + 1.5, -0.02, 0.08, STONE); }
  box(out, 'stone', [X(i0 + 1), X(i1 + 6), 18.6, 19], G, 0.9, CAP);
  for (const [d, z] of [[48, -20.5], [57, -20.5], [62.4, -8]]) box(out, 'paint', [X(d - 2.4), X(d + 2.4), z - 1.8, z + 1.8], 15.5, 17.4, WHITE);
}

/** The waiting room over the tracks: tall three-light arched windows, a low tiled roof, stone ends. */
function waiting(out, detail) {
  const [a, b, c, d] = [-21.7, 28.8, -156.6, BACK + 0.4], eave = 17.6, m = (a + b) / 2, top = 24.4;
  box(out, 'stone', [a, b, c, d], G, eave, STONE);
  const [z0, z1] = [c + 9, d - 0.2];
  quad4(out, 'tile', [b - 1.4, eave + 1, z1], [b - 1.4, eave + 1, z0], [m, top, z0], [m, top, z1], TILE);
  quad4(out, 'tile', [a + 1.4, eave + 1, z0], [a + 1.4, eave + 1, z1], [m, top, z1], [m, top, z0], TILE);
  tri(out, 'stone', [a + 1.4, eave + 1, z1], [b - 1.4, eave + 1, z1], [m, top, z1], STONE);
  // Stone north end, a little higher.
  tri(out, 'stone', [b, eave, c], [a, eave, c], [m, top + 1, c], STONE);
  tri(out, 'stone', [a, eave, z0 + 0.1], [b, eave, z0 + 0.1], [m, top + 1, z0 + 0.1], STONE);
  quad4(out, 'stone', [a, eave, z0 + 0.1], [m, top + 1, z0 + 0.1], [m, top + 1, c], [a, eave, c], CAP);
  quad4(out, 'stone', [m, top + 1, z0 + 0.1], [b, eave, z0 + 0.1], [b, eave, c], [m, top + 1, c], CAP);
  for (const x of [a, b]) box(out, 'stone', [x === a ? a : b - 1.5, x === a ? a + 1.5 : b, z0, d], eave - 0.1, eave + 1.3, CAP, { bottom: true });
  if (!detail) return;
  const walls = [[E(b), 1], [W(a), 1]];
  for (const [w] of walls) {
    strip(out, 'stone', w, c, d, eave - 0.9, eave - 0.2, -0.05, 0.7, CAP);
    for (const i of range(8)) {
      const z = c + 13.5 + i * 13;
      if (w.s > 0 && z > -30) continue;
      if (detail > 1) for (const t of [-2.7, 0, 2.7]) win(out, detail, w, z + t, 6.6, 2.1, t ? 6.6 : 7.6, { head: 'round', mull: 1, trans: 4 });
      else pane(out, 'glass', w, z - 3.8, z + 3.8, 6.6, 13.4, 0.14, GLASS);
      if (detail > 1) strip(out, 'stone', w, z - 6.9, z - 5.9, G, eave - 0.9, -0.05, 0.45, CAP);
      pane(out, 'glass', w, z - 3.4, z + 3.4, -3.4, 2.4, 0.14, GLASS);
    }
  }
  for (const i of [-1, 0, 1]) win(out, detail, N(c), m + i * 13, 6.6, 6.4, 8.4, { head: detail > 1 ? 'round' : 'flat', mull: 5, trans: 4, fw: 0.5 });
}

/** Science City west of the waiting room, the low theater block and its glass pyramid. */
function science(out, detail) {
  const [a, b, c, d] = [-57, -21.6, -143, -28.5], wall = 9.6, h = 4, teeth = [-141.6, -128, -114.5, -101, -87.5, -74, -60.5, -41.5];
  box(out, 'paint', [a, b, c, d], G, wall, rgb('a9a79f'), { topSlot: 'paint', topColor: GREY });
  // Seven sawteeth: a glazed north face and a long gray slope each, a strip of skylight in four of them.
  for (const i of range(7)) {
    const [z0, z1] = [teeth[i], teeth[i + 1]];
    quad4(out, 'glass', [b - 0.6, wall, z0 + 0.1], [a + 0.6, wall, z0 + 0.1], [a + 0.6, wall + h, z0 + 0.4], [b - 0.6, wall + h, z0 + 0.4], SKY);
    quad4(out, 'paint', [a + 0.6, wall, z1], [b - 0.6, wall, z1], [b - 0.6, wall + h, z0 + 0.4], [a + 0.6, wall + h, z0 + 0.4], GREY);
    tri(out, 'paint', [a + 0.6, wall, z0 + 0.1], [a + 0.6, wall, z1], [a + 0.6, wall + h, z0 + 0.4], WHITE);
    tri(out, 'paint', [b - 0.6, wall, z1], [b - 0.6, wall, z0 + 0.1], [b - 0.6, wall + h, z0 + 0.4], WHITE);
    if (detail && i > 0 && i < 5) { const y = (z) => wall + 0.12 + (h * (z1 - z)) / (z1 - z0), [u, v] = [z0 + 1.2, z1 - 1]; quad4(out, 'glass', [-39.6, y(v), v], [-37.2, y(v), v], [-37.2, y(u), u], [-39.6, y(u), u], SKY); }
  }
  if (detail) for (const i of range(10)) pane(out, 'glass', W(a), c + 7 + i * 9, c + 12 + i * 9, 2, 6, 0.12, SKY);
  if (detail > 1) strip(out, 'paint', W(a), c, d, 8.8, 9.75, -0.05, 0.3, WHITE);
  // Theater block with a wide white canopy roof.
  box(out, 'paint', [-104, -73.2, -26, 2.2], G, 4.6, rgb('6f7472'));
  box(out, 'paint', [-106.4, -73, -28, 4.2], 4.5, 5.9, WHITE, { bottom: true, topSlot: 'paint', topColor: rgb('b5b5ae'), holes: detail ? [[[-96.3, -18.2], [-84.7, -18.2], [-84.7, -6.7], [-96.3, -6.7]]] : [] });
  if (detail) quad4(out, 'glass', [-96.3, 5.1, -6.7], [-84.7, 5.1, -6.7], [-84.7, 5.1, -18.2], [-96.3, 5.1, -18.2], rgb('4d5a5e'));
  // The six-sided glass tent north of it.
  const A = [[-77.4, -45.2], [-63.4, -53.4], [-63.8, -67.4], [-78, -75.4], [-91, -67.3], [-90.5, -52.8]], m = [-77.4, -60.2], B = A.map(([x, z]) => [m[0] + (x - m[0]) * 0.2, m[1] + (z - m[1]) * 0.2]);
  extrude(out, 'paint', A, G, -2, WHITE);
  for (const i of range(6)) { const j = (i + 1) % 6; quad4(out, 'glass', [A[i][0], -2.02, A[i][1]], [A[j][0], -2.02, A[j][1]], [B[j][0], 8.6, B[j][1]], [B[i][0], 8.6, B[i][1]], SKY); }
  fan(out, 'paint', B.map(([x, z]) => [x, 8.6, z]), GREY);
  if (detail > 1) for (const w of [S(2.2), W(-104)]) for (const i of range(5)) { const x = w.s > 0 && w.F.normal[1] > 0.5 ? -100 + i * 5.6 : -23 + i * 5.6; pane(out, 'glass', w, x - 2, x + 2, -1.5, 3.6, 0.12, GLASS); }
}

const parts = { hall, west: (o, d) => wing(o, d, -1), east: (o, d) => wing(o, d, 1), waiting, science };
export { parts };
const build = (out, detail) => { for (const f of Object.values(parts)) f(out, detail); };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'tile', 'stone', 'glass'] });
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

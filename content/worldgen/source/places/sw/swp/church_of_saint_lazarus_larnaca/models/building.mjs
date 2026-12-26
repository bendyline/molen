/**
 * Church of Saint Lazarus in Larnaca: a Byzantine church of about 900 with three aisles, whose three domes were taken
 * down to low round drums. Three cross arms with round gables stand on each side of the tiled nave, three apses close
 * the east end, a Gothic portico runs along the south side, and the square bell tower of 1857 stands on the south apse.
 *
 * Frame (footprint.json): origin on the axis at the east gable, +X north, +Z east (the apses). Y = 0 is the paving of
 * the square. Sizes come from cameras fitted together to four photographs, scaled so that the church is 31.5 m long
 * from the main apse to the west wall, as published.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, arcSides, arcade, course, facade, fan, fbox, flat, outline, pick, quad4, rect, rgb, sector, shape, sidesOf, slope, surround, tri, turned, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  floor: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('dccaa1'),
  TOWER = rgb('cfc19c'),
  PALE = rgb('cabd9c'),
  COPE = rgb('b9ae98'),
  SHADE = rgb('8d7f64'),
  PORT = rgb('c9b68d'),
  DRUM = rgb('b5a88f'),
  TILE = rgb('a9866b'),
  RIB = rgb('b8947a'),
  EDGE = rgb('6f4f3d'),
  METAL = rgb('dccb9c'),
  DARK = rgb('24272a'),
  GRILLE = rgb('4a4c4b'),
  WOOD = rgb('6b4630'),
  IRON = rgb('3a3b3d'),
  BRONZE = rgb('55695f'),
  PAVE = rgb('a99c8b');

const N = 3.6, // half the nave
  A = 8.1, // outside of the aisles
  G = 7.95, // face of the round gables over them
  L = -28.75, // west wall
  ARM = 3.05, // half a cross arm
  BAYS = [-6.3, -14.2, -22.1],
  LOW = 4.2,
  BASE = -1.2,
  P = -14.75, // south face of the portico
  PE = -1.75;

/** Line of a round gable: level shoulders, then an arc; [u, y] from left to right. */
function crown(half, arc, y0, y1, n) {
  const h = y1 - y0 - 0.06, r = (arc * arc + h * h) / (2 * h), t = Math.asin(Math.min(1, arc / r));
  const c = Array.from({ length: n + 1 }, (_, i) => { const a = -t + (2 * t * i) / n; return [r * Math.sin(a), y1 - r + r * Math.cos(a)]; });
  return half - arc < 0.05 ? c : [[-half, y0], ...c, [half, y0]];
}
/** A tiled vault on F from d0 back to d1, over the line `p`; its eaves reach out over the walls. */
function vault(out, detail, F, p, d0, d1, over = 0.22) {
  const line = p.map(([u, y], i) => [u + (i === 0 ? -over : i === p.length - 1 ? over : 0), y - 0.04]), len = d0 - d1;
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; quad4(out, 'tile', F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), TILE); }
  if (detail < 1) return;
  for (const [e, s] of [[line[0], -1], [line.at(-1), 1]]) {
    const G2 = { P: (d, y) => F.P(e[0], y, d) }, [a, b] = s < 0 ? [d1, d0] : [d0, d1];
    quad4(out, 'tile', G2.P(a, e[1] - 0.12), G2.P(b, e[1] - 0.12), G2.P(b, e[1]), G2.P(a, e[1]), EDGE);
    quad4(out, 'tile', F.P(e[0] - s * (over + 0.02), e[1] - 0.12, b), F.P(e[0] - s * (over + 0.02), e[1] - 0.12, a), F.P(e[0], e[1] - 0.12, a), F.P(e[0], e[1] - 0.12, b), EDGE);
  }
  if (detail < 3) return;
  const m = Math.max(1, Math.round(len / 0.44)), w = 0.1, k = 0.075;
  for (let j = 0; j < m; j++) {
    const d = d0 - ((j + 0.5) * len) / m;
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * k, ny = ((b[0] - a[0]) / l) * k, R = (q, e, f) => F.P(q[0] + nx * f, q[1] + ny * f, d + e);
      quad4(out, 'tile', R(a, w, 0), R(b, w, 0), R(b, 0, 1), R(a, 0, 1), RIB);
      quad4(out, 'tile', R(a, 0, 1), R(b, 0, 1), R(b, -w, 0), R(a, -w, 0), RIB);
    }
  }
}
/** The gable wall under such a line, with its stone coping. */
function gable(out, detail, F, p, y0, holes, color = STONE) {
  wall(out, detail, 'stone', F, [p[0][0], p.at(-1)[0]], y0, p, holes, color, { cheek: PALE });
  const lo = (q) => [q[0], q[1] - 0.17], hi = (q) => [q[0], q[1] + 0.05], d = 0.14;
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    quad4(out, 'trim', F.P(...lo(a), d), F.P(...lo(b), d), F.P(...hi(b), d), F.P(...hi(a), d), COPE);
    quad4(out, 'trim', F.P(...hi(a), d), F.P(...hi(b), d), F.P(...hi(b), -0.32), F.P(...hi(a), -0.32), COPE);
    if (detail > 0) quad4(out, 'trim', F.P(...lo(b), d), F.P(...lo(a), d), F.P(...lo(a), 0), F.P(...lo(b), 0), COPE);
  }
  if (detail > 0) for (const [q, s] of [[p[0], -1], [p.at(-1), 1]]) { const [e, f] = s < 0 ? [-0.32, d] : [d, -0.32]; quad4(out, 'trim', F.P(...lo(q), e), F.P(...lo(q), f), F.P(...hi(q), f), F.P(...hi(q), e), COPE); }
}
const barred = (u, y, w, h, kind = 'seg', depth = 0.28) => ({ u, y, w, h, head: kind, depth, back: DARK, bars: [3, 6], barColor: GRILLE, bar: 0.035 });
const frames = (out, detail, F, list, w = 0.26, d = 0.03) => { if (detail > 1) for (const o of list) surround(out, F, o, pick(detail, 0, 0, 2, 5), { w, d, color: PALE, foot: true }); };

function church(out, detail) {
  const n = pick(detail, 3, 4, 6, 12), nave = crown(N, 2.65, 7.1, 8.65, n), arm = crown(ARM, 2.6, 7.15, 8.75, n), aisle = crown(2.25, 1.75, 4.42, 5.35, pick(detail, 2, 4, 6, 10));
  // Nave.
  const E = facade([0, 0], [1, 0]), W = facade([0, L], [-1, 0]);
  gable(out, detail, E, nave, detail > 0 ? 3 : BASE, []);
  const west = detail > 0 ? [barred(0, 4.5, 0.95, 1.85, 'round')] : [];
  gable(out, detail, W, nave, BASE, [...west, ...(detail > 1 ? [{ u: 0, y: 0, w: 1.5, h: 2.35, depth: 0.35, back: WOOD, backSlot: 'paint' }] : [])]);
  frames(out, detail, W, west);
  vault(out, detail, E, nave, -0.3, L + 0.3);
  for (const s of [1, -1]) {
    const F = facade([s * N, 0], [0, -s]);
    for (const [a, b] of [[0, BAYS[0] + ARM], [BAYS[0] - ARM, BAYS[1] + ARM], [BAYS[1] - ARM, BAYS[2] + ARM], [BAYS[2] - ARM, L]]) flat(out, 'stone', F, ...(s > 0 ? [-a, -b] : [b, a]), 4, 7.1, 0, STONE);
  }
  // Cross arms: gables to the north and south, their side walls and vaults.
  for (const s of [1, -1]) for (const c of BAYS) {
    const F = facade([s * G, c], [0, -s]), o = detail > 0 ? [barred(0, 5.05, 0.95, 2.1, 'round')] : [];
    gable(out, detail, F, arm, s > 0 ? LOW - 0.05 : 4.9, o);
    frames(out, detail, F, o, 0.22);
    vault(out, detail, F, arm, -0.3, -G + (detail > 2 ? 2.2 : 1.5));
    for (const e of [1, -1]) { const H = facade([0, c + e * ARM], [e, 0]); flat(out, 'stone', H, ...(e * s > 0 ? [N, G] : [-G, -N]), 4, 7.15, 0, STONE); }
  }
  // The stumps of the three domes.
  for (const c of BAYS) {
    const m = pick(detail, 8, 10, 16, 28);
    turned(out, 'stone', [0, c], [[7.6, 2.5], [9.6, 2.45], [9.75, 2.2]], m, DRUM);
    turned(out, 'trim', [0, c], [[9.75, 2.2], [9.95, 0]], m, COPE);
    if (detail > 1) turned(out, 'tile', [0, c], [[8.55, 2.48], [8.6, 2.72], [8.75, 2.46]], m, EDGE);
  }
  // Aisles: the north wall, their end walls and low vaults.
  const F = facade([A, 0], [0, -1]), win = detail > 0 ? [[3.85, 1.0], [7.35, 1.0], [10.85, 1.0], [18.6, 1.08], [22.3, 1.12], [26.35, 1.2]].map(([u, w]) => barred(u, 1.36, w, 1.6)) : [], door = { u: 14.2, y: 0, w: 1.35, h: 2.2, depth: 0.35, back: WOOD, backSlot: 'paint' };
  wall(out, detail, 'stone', F, [0, -L], BASE, LOW, [...win, ...(detail > 0 ? [door] : [])], STONE, { cheek: PALE });
  frames(out, detail, F, win);
  if (detail > 0) course(out, 'trim', [[A, 0], [A, L]], pick(detail, 0, [[0, LOW - 0.22], [0.16, LOW]], [[0, LOW - 0.26], [0.16, LOW - 0.06], [0.16, LOW + 0.02]], [[0, LOW - 0.28], [0.06, LOW - 0.24], [0.08, LOW - 0.14], [0.17, LOW - 0.06], [0.17, LOW + 0.02]]), COPE, { closed: false });
  quad4(out, 'trim', [A + 0.16, LOW, 0], [A + 0.16, LOW, L], [G - 0.3, LOW + 0.1, L], [G - 0.3, LOW + 0.1, 0], COPE);
  north(out, detail, F, 14.2);
  const x = (N + A) / 2, gaps = [[-0.3, BAYS[0] + ARM], [BAYS[0] - ARM, BAYS[1] + ARM], [BAYS[1] - ARM, BAYS[2] + ARM], [BAYS[2] - ARM, L + 0.3]];
  for (const s of [1, -1]) {
    const [Fe, Fw] = [facade([s * x, 0], [1, 0]), facade([s * x, L], [-1, 0])], slit = detail > 1 ? [{ u: 0.1, y: 2.75, w: 0.55, h: 1.4, depth: 0.3, back: DARK }] : [];
    if (s > 0) gable(out, detail, Fe, aisle, BASE, []);
    gable(out, detail, Fw, aisle, BASE, slit);
    frames(out, detail, Fw, slit, 0.2);
    for (const [a, b] of gaps) if (s > 0 || a < -1) vault(out, detail, Fe, aisle, a, b, 0.12);
  }
  flat(out, 'stone', facade([-A, 0], [0, 1]), L, PE - 0.05, BASE, 5.3, 0, STONE);
  front(out, detail, W);
}
/** North door: a pale surround under a raking pediment, a lunette and a small tiled canopy. */
function north(out, detail, F, u) {
  if (detail < 1) return;
  const h = 2.02, y = 3.6, top = 4.72, d = 0.36;
  if (detail > 1) { flat(out, 'trim', F, u - 1.55, u - 0.68, 0, 2.35, 0.03, PALE); flat(out, 'trim', F, u + 0.68, u + 1.55, 0, 2.35, 0.03, PALE); }
  fan(out, 'stone', [F.P(u - h, y - 0.3, 0.05), F.P(u + h, y - 0.3, 0.05), F.P(u + h, y, 0.05), F.P(u, top, 0.05), F.P(u - h, y, 0.05)], STONE);
  for (const s of [1, -1]) {
    const a = [u + s * (h + 0.12), y - 0.08], b = [u, top + 0.04], up = 0.2, q = (...v) => quad4(out, 'trim', ...(s > 0 ? v.reverse() : v), COPE);
    q(F.P(...a, d), F.P(...b, d), F.P(b[0], b[1] + up, d), F.P(a[0], a[1] + up, d));
    q(F.P(a[0], a[1] + up, d), F.P(b[0], b[1] + up, d), F.P(b[0], b[1] + up, 0), F.P(a[0], a[1] + up, 0));
    q(F.P(...a, 0), F.P(...b, 0), F.P(...b, d), F.P(...a, d));
    if (detail > 1) { quad4(out, 'trim', F.P(a[0], a[1], s > 0 ? d : 0), F.P(a[0], a[1], s > 0 ? 0 : d), F.P(a[0], a[1] + up, s > 0 ? 0 : d), F.P(a[0], a[1] + up, s > 0 ? d : 0), COPE); fbox(out, 'trim', F, ...(s > 0 ? [u + h - 0.4, u + h] : [u - h, u - h + 0.4]), y - 0.42, y - 0.06, 0, 0.3, PALE, { bottom: true }); }
  }
  if (detail > 1) { const o = { u, y: 3.1, w: 1.9, h: 0.72, head: 'seg', rise: 0.5 }; surround(out, F, o, pick(detail, 0, 0, 3, 7), { w: 0.2, d: 0.13, color: PALE }); shape(out, 'paint', F, [[u - 0.22, 3.18], [u - 0.22, 3.62], [u + 0.22, 3.62], [u + 0.22, 3.18]], 0.07, rgb('8fa9b8')); }
  canopy(out, detail, F, u, 1.75, 2.62, 0.85);
}
function canopy(out, detail, F, u, half, y, d) {
  quad4(out, 'tile', F.P(u - half, y, d), F.P(u + half, y, d), F.P(u + half, y + 0.28, 0), F.P(u - half, y + 0.28, 0), TILE);
  fbox(out, 'paint', F, u - half, u + half, y - 0.1, y - 0.005, d - 0.1, d, WOOD, { bottom: true });
  if (detail < 2) return;
  quad4(out, 'paint', F.P(u + half, y - 0.02, d), F.P(u - half, y - 0.02, d), F.P(u - half, y + 0.26, 0), F.P(u + half, y + 0.26, 0), WOOD);
  for (const s of [1, -1]) { const H = [u + s * (half - 0.12)], t = 0.05; for (const e of [t, -t]) quad4(out, 'paint', F.P(H[0] + e, y - 0.85, 0), F.P(H[0] + e, y - 0.7, 0), F.P(H[0] + e, y - 0.02, d - 0.1), F.P(H[0] + e, y - 0.14, d - 0.1), WOOD); }
  if (detail > 2) for (let i = 0; i <= 14; i++) { const v = u - half + (2 * half * i) / 14; for (const e of [1, -1]) quad4(out, 'tile', ...(e > 0 ? [F.P(v, y + 0.08, d + 0.02), F.P(v + 0.08, y, d + 0.02), F.P(v + 0.08, y + 0.28, 0), F.P(v, y + 0.36, 0)] : [F.P(v - 0.08, y, d + 0.02), F.P(v, y + 0.08, d + 0.02), F.P(v, y + 0.36, 0), F.P(v - 0.08, y + 0.28, 0)]), RIB); }
}
/** West front: a stone balcony with blind balusters over the door. */
function front(out, detail, F) {
  if (detail < 1) return;
  const d = 0.34;
  fbox(out, 'trim', F, -1.45, 1.45, 2.95, 4.05, 0, d, PALE, { bottom: true });
  if (detail > 1) { fbox(out, 'trim', F, -1.62, 1.62, 4.05, 4.28, 0, d + 0.2, COPE, { bottom: true }); fbox(out, 'trim', F, -1.55, 1.55, 2.75, 2.95, 0, d + 0.1, COPE, { bottom: true }); }
  if (detail > 2) for (let i = 0; i < 9; i++) { const u = -1.2 + i * 0.3; turned(out, 'trim', (() => { const p = F.P(u, 0, d + 0.02); return [p[0], p[2]]; })(), [[2.98, 0.07], [3.2, 0.1], [3.45, 0.05], [3.75, 0.08], [4.03, 0.08]], 6, PALE); }
  if (detail > 1) { for (const s of [1, -1]) fbox(out, 'trim', F, ...(s > 0 ? [0.76, 1.12] : [-1.12, -0.76]), 0, 2.6, 0, 0.06, PALE); canopy(out, detail, F, 0, 1.5, 2.3, 0.75); }
}
/** A half dome of tiles on an apse: rows [y, r], from the wall out. */
function hood(out, detail, c, rows, squash, nTiles) {
  const n = pick(detail, 5, 6, 10, 20), H = Math.PI / 2, P3 = ([y, r], t, f = 0) => [c[0] + (r + f) * Math.sin(t), y + f * 0.6, c[1] + (r + f) * squash * Math.cos(t)];
  for (let i = 0; i < n; i++) { const a = -H + (Math.PI * i) / n, b = a + Math.PI / n; for (let j = 0; j + 1 < rows.length; j++) quad4(out, 'tile', P3(rows[j], a), P3(rows[j], b), P3(rows[j + 1], b), P3(rows[j + 1], a), j ? TILE : EDGE); }
  if (detail < 3) return;
  for (let i = 0; i < nTiles; i++) {
    const t = -H + (Math.PI * (i + 0.5)) / nTiles;
    for (let j = 1; j + 1 < rows.length; j++) { const [p, q] = [rows[j], rows[j + 1]], w = (r) => (0.36 * Math.PI) / nTiles; if (q[1] < 0.25) continue; quad4(out, 'tile', P3(p, t - w(p)), P3(p, t, 0.08), P3(q, t, 0.08), P3(q, t - w(q)), RIB); quad4(out, 'tile', P3(p, t, 0.08), P3(p, t + w(p)), P3(q, t + w(q)), P3(q, t, 0.08), RIB); }
  }
}
function apses(out, detail) {
  // Main apse: five sides, windows in the three outer ones.
  const sides = arcSides([0, 0], 3, -Math.PI / 2, Math.PI / 2, 5), foot = arcSides([0, 0], 3.12, -Math.PI / 2, Math.PI / 2, 5);
  sides.forEach((F, i) => {
    const m = F.length / 2, o = detail > 0 && i > 0 && i < 4 ? [{ ...barred(m, 2.55, 0.78, 1.42, 'flat') }] : [];
    wall(out, detail, 'stone', F, [0, F.length], detail > 1 ? 0.5 : BASE, 5.78, o, STONE, { cheek: PALE });
    frames(out, detail, F, o, 0.3);
    if (detail > 1 && i === 2) { const q = { u: m, y: 4.62, w: 0.46, h: 0.32, depth: 0.12 }; surround(out, F, q, 0, { w: 0.13, d: 0.05, color: PALE, foot: true }); flat(out, 'trim', F, m - 0.23, m + 0.23, 4.62, 4.94, 0.012, SHADE); }
    if (detail > 1) { const K = foot[i]; flat(out, 'stone', K, 0, K.length, BASE, 0.5, 0, STONE); quad4(out, 'stone', K.P(0, 0.5, 0), K.P(K.length, 0.5, 0), F.P(F.length, 0.5, 0), F.P(0, 0.5, 0), PALE); }
  });
  hood(out, detail, [0, 0], pick(detail, [[5.7, 3.05], [5.75, 3.25], [6.5, 2.2], [7.25, 0.15]], [[5.7, 3.05], [5.75, 3.25], [6.5, 2.2], [7.25, 0.15]], [[5.62, 3.0], [5.62, 3.26], [6.35, 2.45], [6.95, 1.4], [7.25, 0.15]], [[5.62, 3.0], [5.62, 3.26], [6.05, 2.85], [6.55, 2.2], [6.95, 1.4], [7.25, 0.15]]), 1, 24);
  if (detail > 1) for (const F of sides) flat(out, 'tile', F, 0, F.length, 5.62, 5.8, 0.02, EDGE);
  // The rose of the east gable.
  if (detail > 0) {
    const F = facade([0, 0], [1, 0]), n = pick(detail, 0, 8, 10, 20), ring = (r) => Array.from({ length: n }, (_, i) => [r * Math.sin((i / n) * TAU), 7.72 + r * Math.cos((i / n) * TAU)]);
    shape(out, detail > 2 ? 'trim' : 'glass', F, ring(0.42), 0.03, detail > 2 ? COPE : GRILLE);
    if (detail > 1) { const [a, b] = [ring(0.42), ring(0.6)]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad4(out, 'trim', F.P(...b[i], 0.02), F.P(...a[i], 0.1), F.P(...a[j], 0.1), F.P(...b[j], 0.02), PALE); } }
    if (detail > 2) for (let k = 0; k < 9; k++) { const t = (k / 8) * TAU, [u, y, r] = k < 8 ? [0.27 * Math.sin(t), 7.72 + 0.27 * Math.cos(t), 0.075] : [0, 7.72, 0.12]; shape(out, 'glass', F, Array.from({ length: 6 }, (_, i) => [u + r * Math.sin((i / 6) * TAU), y + r * Math.cos((i / 6) * TAU)]), 0.045, DARK); }
  }
  // Side apses: three sides each.
  for (const [cx, z0, top] of [[5.65, 0, 4.95], [-5.5, -0.2, 4.72]]) {
    const path = [[-2.25, 0], [-0.88, 1.68], [0.88, 1.68], [2.25, 0]].map(([x, z]) => [cx + x, z0 + z]);
    for (let i = 0; i < 3; i++) { const F = wallFace(path[i], path[i + 1]), o = detail > 0 && i === 1 ? [barred(F.length / 2, 1.8, 0.74, 1.15, 'flat')] : []; wall(out, detail, 'stone', F, [0, F.length], BASE, 4.14, o, STONE, { cheek: PALE }); frames(out, detail, F, o, 0.28); if (detail > 1) flat(out, 'tile', F, 0, F.length, 4, 4.16, 0.02, EDGE); }
    hood(out, detail, [cx, z0], pick(detail, [[4.05, 2.3], [4.1, 2.46], [top, 0.12]], [[4.05, 2.3], [4.1, 2.46], [top, 0.12]], [[4, 2.2], [4, 2.46], [4.5, 1.5], [top, 0.12]], [[4, 2.2], [4, 2.46], [4.35, 1.85], [4.62, 1.1], [top, 0.12]]), 0.8, 18);
  }
  // The wall between the apses, and the small door at the foot of the main one.
  if (detail > 0) { const F = facade([0, 0], [1, 0]); flat(out, 'stone', F, 2.9, N, BASE, 3, 0, STONE); flat(out, 'stone', F, -N, -2.9, BASE, 3, 0, STONE); }
  if (detail > 1) { const F = sides[0], u = F.length - 0.75; flat(out, 'paint', F, u - 0.36, u + 0.36, 0.05, 1.95, 0.14, rgb('b9b2a4')); fbox(out, 'trim', F, u - 0.55, u + 0.55, 1.98, 2.14, 0, 0.42, EDGE, { bottom: true }); }
}

/** One side of the bell tower over the roofs: columns, blind doors and a window in each storey. */
function belfry(out, detail, F, h, bell) {
  const q = 0.29 * h, cols = [-h + 0.12, -q, q, h - 0.12], mid = [-(h + q) / 2, 0, (h + q) / 2], w = h * 0.36, S1 = 9.1, S2 = 13.05, S3 = 17.6;
  const storey = (y0, y1, wy, wh, ny, nh) => {
    const lit = { u: 0, y: wy, w: w * 0.92, h: wh, head: 'seg', rise: 0.16, depth: detail > 2 ? 0.8 : 0.45, back: DARK };
    wall(out, detail, 'trim', F, [-h, h], y0, y1, detail > 0 ? [lit] : [], TOWER, { cheek: SHADE });
    if (detail < 2) { if (detail > 0) for (const u of [mid[0], mid[2]]) flat(out, 'trim', F, u - w / 2, u + w / 2, ny, ny + nh * 0.8, 0.04, PALE); return; }
    const m = pick(detail, 0, 0, 2, 5);
    for (const u of mid) {
      const o = { u, y: ny, w: w * 1.02, h: nh, head: 'point', rise: w * 0.92 };
      surround(out, F, o, m, { w: 0.1, d: 0.09, color: PALE });
      const spring = ny + nh - w * 0.92;
      if (u) { fbox(out, 'trim', F, u - w * 0.42, u + w * 0.42, ny, spring, 0, 0.045, PALE); if (detail > 2) { flat(out, 'trim', F, u - 0.02, u + 0.02, ny, spring, 0.055, SHADE); for (let k = 0; k < 4; k++) for (const e of [1, -1]) flat(out, 'trim', F, u + e * w * 0.21 - 0.1, u + e * w * 0.21 + 0.1, ny + 0.15 + k * (spring - ny) * 0.24, ny + 0.32 + k * (spring - ny) * 0.24, 0.06, y0 > 12 ? SHADE : PALE); } }
      const t = Math.max(spring, u ? 0 : wy + wh) + 0.05; shape(out, 'trim', F, [[u - w * 0.36, t], [u - w * 0.22, t + w * 0.42], [u, t + w * 0.66], [u + w * 0.22, t + w * 0.42], [u + w * 0.36, t]], 0.035, SHADE);
    }
  };
  storey(S1, S2 - 0.05, 9.42, 1.45, 9.35, 2.3);
  storey(S2, S3 - 0.1, 13.22, 1.5, 13.25, 2.35);
  if (detail < 1) return;
  // Columns with capitals, and the brackets under the eaves.
  for (const u of cols) {
    const r = 0.12;
    for (const [a, b] of [[S1, 12.1], [S2, 16.05]]) {
      if (detail > 2) { const c = F.P(u, 0, 0), t = Math.atan2(F.P(0, 0, 1)[0] - F.P(0, 0, 0)[0], F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]); sector(out, 'trim', [c[0], c[2]], [[a + 0.28, r], [b, r * 0.94]], t - Math.PI / 2, t + Math.PI / 2, 5, TOWER); } else fbox(out, 'trim', F, u - r, u + r, a, b, 0, 0.11, PALE);
      if (detail > 1) { fbox(out, 'trim', F, u - 0.17, u + 0.17, a, a + 0.28, 0, 0.17, TOWER); fbox(out, 'trim', F, u - 0.16, u + 0.16, b, b + 0.3, 0, 0.17, PALE, { bottom: true }); fbox(out, 'trim', F, u - 0.21, u + 0.21, b + 0.3, b + 0.5, 0, 0.23, PALE, { bottom: true }); }
    }
    if (detail > 1) { fbox(out, 'trim', F, u - 0.22, u + 0.22, 12.6, 12.84, 0, 0.3, TOWER, { bottom: true }); fbox(out, 'trim', F, u - 0.24, u + 0.24, 16.55, 16.95, 0, 0.3, PALE, { bottom: true }); fbox(out, 'trim', F, u - 0.27, u + 0.27, 16.95, 17.4, 0, 0.42, TOWER, { bottom: true }); fbox(out, 'trim', F, u - 0.17, u + 0.17, 8.3, 8.78, 0, 0.16, PALE, { bottom: true }); }
  }
  if (detail > 2) {
    for (const u of mid) { const c = 16.0; shape(out, 'trim', F, Array.from({ length: 8 }, (_, i) => [u + 0.2 * Math.sin((i / 8) * TAU), c + 0.2 * Math.cos((i / 8) * TAU)]), 0.05, SHADE); fbox(out, 'trim', F, u - 0.24, u + 0.24, 12.05, 12.4, 0, 0.07, PALE, { bottom: true }); for (const e of [1, -1]) fbox(out, 'trim', F, u + e * w * 0.6 - 0.09, u + e * w * 0.6 + 0.09, 11.55, 11.73, 0, 0.13, SHADE, { bottom: true }); for (let k = 0; k < 4; k++) flat(out, 'trim', F, u - 0.18 + k * 0.12 - 0.02, u - 0.18 + k * 0.12 + 0.02, 12.12, 12.34, 0.08, SHADE); }
    if (bell) { const c = F.P(0, 0, -0.42); turned(out, 'paint', [c[0], c[2]], [[13.4, 0.3], [13.48, 0.26], [13.75, 0.17], [13.98, 0.14], [14.08, 0.03]], 12, BRONZE); fbox(out, 'paint', F, -0.36, 0.36, 14.08, 14.2, -0.48, -0.36, WOOD, { bottom: true }); }
  }
}
function tower(out, detail) {
  const [x0, x1, z0, z1] = [-7.85, -3.15, -4.4, -0.2], path = rect(x0, z0, x1, z1), c = [(x0 + x1) / 2, (z0 + z1) / 2], half = [2.35, 2.1, 2.35, 2.1];
  const faces = [facade([c[0], z1], [1, 0]), facade([x1, c[1]], [0, -1]), facade([c[0], z0], [-1, 0]), facade([x0, c[1]], [0, 1])];
  faces.forEach((F, i) => {
    const h = half[i], east = i === 0, o = detail > 0 && (east || i === 3) ? [east ? { ...barred(0, 6.28, 0.76, 1.2), rise: 0.18 } : { ...barred(0.9, 5.6, 0.42, 1, 'round') }] : [];
    wall(out, detail, 'stone', F, [-h, h], east || i === 3 ? BASE : 4, 9.05, o, TOWER, { cheek: PALE });
    if (east) frames(out, detail, F, o, 0.24, 0.05);
    if (detail > 1) for (const s of [1, -1]) fbox(out, 'trim', F, ...(s > 0 ? [h - 0.95, h] : [-h, -h + 0.95]), east ? 4 : 6.1, 8.85, 0, 0.07, TOWER);
    if (detail > 1 && east) {
      const g = { u: 0, y: 7.55, w: 2 * h - 1.9, h: 0.42, head: 'seg', rise: 0.42 }, r = outline(g, pick(detail, 0, 0, 4, 8)).slice(1, -1);
      for (let k = 0; k + 1 < r.length; k++) quad4(out, 'trim', F.P(...r[k], 0.07), F.P(...r[k + 1], 0.07), F.P(r[k + 1][0], 8.85, 0.07), F.P(r[k][0], 8.85, 0.07), TOWER);
      for (let k = 0; k + 1 < r.length; k++) quad4(out, 'trim', F.P(...r[k + 1], 0.07), F.P(...r[k], 0.07), F.P(...r[k], 0), F.P(...r[k + 1], 0), SHADE);
      const m = pick(detail, 0, 0, 10, 24), ring = (q) => Array.from({ length: m }, (_, k) => [q * Math.sin((k / m) * TAU), 5.3 + q * Math.cos((k / m) * TAU)]), [a, b] = [ring(0.5), ring(0.63)];
      shape(out, 'trim', F, a, 0.03, rgb('c3a77e')); for (let k = 0; k < m; k++) { const j = (k + 1) % m; quad4(out, 'trim', F.P(...b[k], 0.02), F.P(...a[k], 0.12), F.P(...a[j], 0.12), F.P(...b[j], 0.02), TOWER); }
      if (detail > 2) for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU, e = 0.13; tri(out, 'trim', F.P(0.1 * Math.sin(t), 5.3 + 0.1 * Math.cos(t), 0.045), F.P(0.44 * Math.sin(t - e), 5.3 + 0.44 * Math.cos(t - e), 0.045), F.P(0.44 * Math.sin(t + e), 5.3 + 0.44 * Math.cos(t + e), 0.045), SHADE); }
    }
    belfry(out, detail, F, h, i < 2);
  });
  if (detail > 0) course(out, 'trim', path, [[0, 6.02], [0.12, 6.08], [0.12, 6.16], [0, 6.2]].slice(0, detail > 1 ? 4 : 3), PALE);
  // Cornices of the storeys and the eaves.
  for (const [y, k] of [[9.1, 0.3], [13.05, 0.32]]) course(out, 'trim', path, pick(detail, [[0, y - 0.3], [k, y - 0.08], [k, y], [0, y + 0.03]], [[0, y - 0.3], [k, y - 0.08], [k, y], [0, y + 0.03]], [[0, y - 0.34], [k * 0.5, y - 0.2], [k, y - 0.1], [k, y], [0, y + 0.03]], [[0, y - 0.36], [k * 0.35, y - 0.32], [k * 0.45, y - 0.2], [k * 0.85, y - 0.14], [k, y - 0.1], [k, y - 0.02], [0, y + 0.03]]), PALE);
  course(out, 'trim', path, pick(detail, [[0, 16.9], [0.42, 17.5]], [[0, 16.6], [0.42, 17.5]], [[0, 16.45], [0.12, 16.95], [0.4, 17.45], [0.42, 17.55]], [[0, 16.35], [0.05, 16.7], [0.16, 17.05], [0.38, 17.42], [0.45, 17.46], [0.45, 17.55]]), TOWER);
  const rim = path.map(([x, z]) => [x + Math.sign(x - c[0]) * 0.56, z + Math.sign(z - c[1]) * 0.56]), mid = path.map(([x, z]) => [x - Math.sign(x - c[0]) * 0.3, z - Math.sign(z - c[1]) * 0.3]);
  course(out, 'tile', path, [[0.4, 17.55], [0.56, 17.55], [0.56, 17.65]], EDGE);
  slope(out, 'tile', rim, 17.65, mid, 17.95, TILE);
  if (detail > 2) for (const F of sidesOf(rim)) for (let i = 0; i < Math.round(F.length / 0.26); i++) { const u = 0.13 + i * 0.26, e = Math.min(1, Math.min(u, F.length - u) / 0.86); quad4(out, 'tile', F.P(u - 0.07, 17.655, 0.03), F.P(u + 0.07, 17.655, 0.03), F.P(u + 0.05, 17.68 + 0.3 * e, -0.86 * e), F.P(u - 0.05, 17.68 + 0.3 * e, -0.86 * e), RIB); }
  mid.forEach((p, i) => { const r = mid[(i + 1) % 4]; tri(out, 'trim', [p[0], 17.9, p[1]], [r[0], 17.9, r[1]], [c[0], 19.95, c[1]], METAL); });
  // Iron cross of open rings, and the lightning rod.
  const F = facade(c, [1, 0]), t = pick(detail, 0.07, 0.06, 0.04, 0.025);
  fbox(out, 'paint', F, -t, t, 19.85, 21.4, -t, t, IRON);
  fbox(out, 'paint', F, -0.46, 0.46, 20.78 - t, 20.78 + t, -t, t, IRON, { bottom: true });
  if (detail > 2) {
    for (const [u, y] of [[0, 21.22], [0, 20.35], [0.34, 20.78], [-0.34, 20.78], [0, 20.78]]) for (const s of [1, -1]) { const K = facade(c, [s, 0]), r = 0.15; for (let i = 0; i < 4; i++) { const p = [[r, 0], [0, r], [-r, 0], [0, -r]], [a, b] = [p[i], p[(i + 1) % 4]], v = s * u; quad4(out, 'paint', K.P(v + a[0], y + a[1], 0.03), K.P(v + b[0], y + b[1], 0.03), K.P(v + b[0] * 0.72, y + b[1] * 0.72, 0.03), K.P(v + a[0] * 0.72, y + a[1] * 0.72, 0.03), IRON); } }
    turned(out, 'paint', [c[0] + 1.1, c[1] + 0.2], [[18.4, 0.03], [21.5, 0.012]], 4, rgb('a5a6a2'));
  }
}

/** The Gothic portico: six pointed arches to the south, one at each end, a flat roof behind a moulded coping. */
function portico(out, detail) {
  const x1 = -A, zw = L, top = 5.32, spring = 2.6, len = PE - zw, m = 6, pier = 1.05, bay = (len - 1.5 - 0.95) / m;
  const S = facade([P, 0], [0, 1]), E = facade([0, PE], [1, 0]), W = facade([0, zw], [-1, 0]), us = Array.from({ length: m + 1 }, (_, i) => zw + 0.95 - pier / 2 + 0.05 + i * bay + (i === m ? 0.2 : 0));
  const T = 0.85, hole = (u, w, h) => ({ u, y: 0, w, h, head: 'point', rise: h - spring, open: true, depth: T });
  const arches = us.slice(0, -1).map((a, i) => hole((a + us[i + 1]) / 2 + 0.05, us[i + 1] - a - pier, 4.42)), end = hole((P + x1) / 2 + 0.55, 3.95, 4.6), endW = { ...end, u: -end.u };
  if (detail < 2) {
    const flatArch = (F, u0, u1, o) => { flat(out, 'stone', F, u0, u1, 4.0, top, 0, PORT); let a = u0; for (const q of o) { flat(out, 'stone', F, a, q.u - q.w / 2, BASE, 4.0, 0, PORT); if (detail > 0) for (const s of [1, -1]) tri(out, 'stone', ...(s < 0 ? [F.P(q.u - q.w / 2, 2.8, 0), F.P(q.u - q.w * 0.2, 4.0, 0), F.P(q.u - q.w / 2, 4.0, 0)] : [F.P(q.u + q.w / 2, 2.8, 0), F.P(q.u + q.w / 2, 4.0, 0), F.P(q.u + q.w * 0.2, 4.0, 0)]), PORT); a = q.u + q.w / 2; } flat(out, 'stone', F, a, u1, BASE, 4.0, 0, PORT); };
    flatArch(S, zw, PE, arches); flatArch(E, P, x1, [end]); flatArch(W, -x1, -P, [endW]);
    for (const q of detail > 0 ? arches : []) for (const s of [1, -1]) quad4(out, 'stone', ...[[0, BASE], [-T, BASE], [-T, 4.0], [0, 4.0]].map(([d, y]) => S.P(q.u + (s * q.w) / 2, y, d)), SHADE);
    quad4(out, 'stone', [P + 0.1, 4.6, zw], [x1, 4.6, zw], [x1, 4.6, PE], [P + 0.1, 4.6, PE], SHADE);
  } else {
    const n = pick(detail, 0, 0, 3, 7);
    wall(out, detail, 'stone', S, [zw, PE], BASE, top, arches.map((o) => ({ ...o, y: 0 })), PORT, { depth: T, n });
    wall(out, detail, 'stone', E, [P, x1], BASE, top, [end], PORT, { depth: T, n });
    wall(out, detail, 'stone', W, [-x1, -P], BASE, top, [endW], PORT, { depth: T, n });
    // Inner faces and the cross arches under the vault.
    const I = facade([P + T, 0], [0, -1]);
    wall(out, detail, 'stone', I, [-PE, -zw], 0, top - 0.1, arches.map((o) => ({ ...o, u: -o.u, depth: 0.001 })), PORT, { n });
    wall(out, detail, 'stone', facade([0, PE - T], [-1, 0]), [-x1, -P - T], 0, top - 0.1, [{ ...endW, depth: 0.001 }], PORT, { n });
    wall(out, detail, 'stone', facade([0, zw + T], [1, 0]), [P + T, x1], 0, top - 0.1, [{ ...end, depth: 0.001 }], PORT, { n });
    for (const z of us.slice(1, -1).map((v) => v + 0.05)) for (const s of [1, -1]) { const K = facade([0, z + s * 0.26], [s, 0]), a = s > 0 ? [P + T, x1] : [-x1, -P - T]; wall(out, detail, 'stone', K, a, 0, top - 0.1, [{ ...hole((s * (P + T + x1)) / 2, x1 - P - T - 0.4, 4.7), depth: 0.52 * (s > 0 ? 1 : 0.002) }], PORT, { n }); }
    quad4(out, 'stone', [P + T, 5.15, zw], [x1, 5.15, zw], [x1, 5.15, PE], [P + T, 5.15, PE], SHADE);
    for (const o of [end, endW]) { const F = o === end ? E : W; surround(out, F, { ...o, y: spring - 0.35, h: o.h - spring + 0.35, w: o.w + 0.75, rise: o.rise + 0.28 }, n, { w: 0.13, d: 0.16, color: PALE }); }
    // Piers stand a little forward between the arches, under a string and a spout.
    for (const u of us.slice(1, -1).map((v) => v + 0.05)) {
      fbox(out, 'stone', S, u - 0.36, u + 0.36, 0, 4.98, 0, 0.2, PORT);
      fbox(out, 'trim', S, u - 0.48, u + 0.48, spring - 0.12, spring + 0.08, 0, 0.27, PALE, { bottom: true });
      if (detail > 2) fbox(out, 'trim', S, u - 0.13, u + 0.13, 4.18, 4.42, 0.2, 0.85, PALE, { bottom: true });
      if (detail > 2) fbox(out, 'stone', S, u - 0.42, u + 0.42, BASE, 0.35, 0, 0.27, PORT);
    }
    // Windows of the church in the shade of the portico.
    const C = facade([-A, 0], [0, 1]), list = [-5.4, -9.2, -13, -18.4, -22, -26].map((z) => barred(z, 1.3, 0.95, 1.55));
    if (detail > 2) { for (const o of list) { shape(out, 'glass', C, outline(o, 4), 0.03, DARK); surround(out, C, o, 4, { w: 0.22, d: 0.07, color: PALE, foot: true }); } }
    else for (const o of list) shape(out, 'glass', C, outline(o, 0), 0.03, DARK);
    fbox(out, 'paint', C, -16.5, -15, 0, 2.3, 0, 0.05, WOOD);
  }
  course(out, 'trim', [[x1, zw], [P, zw], [P, PE], [x1, PE]].reverse().map((p) => p), pick(detail, [[0, top - 0.2], [0.18, top], [0.18, top + 0.13]], [[0, top - 0.2], [0.18, top], [0.18, top + 0.13]], [[0, top - 0.24], [0.1, top - 0.14], [0.2, top], [0.2, top + 0.13]], [[0, top - 0.28], [0.07, top - 0.24], [0.09, top - 0.1], [0.18, top - 0.04], [0.21, top + 0.05], [0.21, top + 0.13]]), COPE, { closed: false });
  quad4(out, 'floor', [P - 0.2, top + 0.13, PE + 0.2], [x1 + 0.1, top + 0.13, PE + 0.2], [x1 + 0.1, top + 0.13, zw - 0.2], [P - 0.2, top + 0.13, zw - 0.2], PAVE);
  if (detail > 0) quad4(out, 'floor', [P + 0.05, 0.05, PE - 0.02], [x1, 0.05, PE - 0.02], [x1, 0.05, zw + 0.02], [P + 0.05, 0.05, zw + 0.02], PAVE);
  if (detail > 1) { turned(out, 'paint', [P + 0.75, PE - 0.5], [[5.4, 0.07], [11.2, 0.04]], pick(detail, 3, 3, 4, 6), rgb('d9d9d6')); for (const s of [1, -1]) { const F = facade([P + 0.8, PE - 0.5], [s, 0]); quad4(out, 'paint', ...(s > 0 ? [[0, 10], [0.85, 9.7], [1.1, 10.75], [0, 11]] : [[-1.1, 10.75], [-0.85, 9.7], [0, 10], [0, 11]]).map(([u, y]) => F.P(u, y, 0.01)), rgb('d9a51f')); } }
}

function build(out, detail) {
  church(out, detail);
  apses(out, detail);
  tower(out, detail);
  portico(out, detail);
}
const over = ['floor', 'stone', 'trim', 'tile', 'glass', 'paint'];
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward((out) => build(out, 3), { maxTriangles: 64000 }), { over });

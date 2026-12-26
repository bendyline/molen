/**
 * Imperial Ancestral Temple (Taimiao), Beijing: the Hall for Worship of Ancestors with its double-eaved hipped roof on
 * three tiers of marble, the Middle and Rear Halls behind it on the axis, and the Halberd Gate in the south.
 *
 * Frame (footprint.json): origin in the middle of the Hall for Worship, +Z along the axis to the south; Y = 0 is the
 * level of the courts. Terraces, stairs and eaves follow the mapped outlines. Published: hall 68.2 by 30.2 m, 32.46 m
 * high, on 3.46 m of terraces; Middle Hall 62.31 by 20.54 m, 21.95 m high; Rear Hall 61.99 by 20.33 m. Heights between
 * those are measured in frontal photographs. palace.mjs, terrace.mjs, hall.mjs and wa.mjs hold the parts.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { bayWall, columns, roof, shape } from './hall.mjs';
import { beams, board, body, colonnade, marks, skirt, skirtRoof } from './palace.mjs';
import { rail, stair, tier } from './terrace.mjs';
import { around, box, flat, frame, pick, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.5 },
  stone: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const C = {
  tile: rgb('b98948'),
  rib: rgb('d0a05c'),
  disc: rgb('dfae58'),
  edge: rgb('a56c30'),
  ridge: rgb('c58d42'),
  horn: rgb('cf9845'),
  soffit: rgb('25403c'),
  board: rgb('8e2f24'),
  rafter: rgb('35645a'),
  tip: rgb('cba44d'),
  gable: rgb('93402f'),
  wall: rgb('a9493a'),
  sill: rgb('8b8a86'),
  wood: rgb('a03a2b'),
  leaf: rgb('ab402f'),
  frame: rgb('8f3126'),
  lattice: rgb('b9553f'),
  pane: rgb('642e25'),
  deep: rgb('140e0c'),
  gilt: null,
  column: rgb('ab3a2a'),
  green: rgb('33589c'),
  blue: rgb('2f8478'),
  pale: rgb('c3cad0'),
  gold: rgb('3a6cb4'),
  under: rgb('23373a'),
  marble: rgb('ded9ce'),
  stone: rgb('c8c1b3'),
  pave: rgb('a6a399'),
  carved: rgb('bdb6a8'),
  frameGold: rgb('9a5c33'),
  boardBlue: rgb('1f5674'),
  arm: rgb('5c6156'),
  brace: rgb('57606c'),
};
/** The great hall's beams are paler: white and gold line work on blue. */
const M = { ...C, green: rgb('5f7ba6'), blue: rgb('5a8a94'), gold: rgb('8d9ab6'), pale: rgb('d3d6d4'), low: rgb('a3adbd') };
/** The gate's paint is older and paler. */
const G = { ...C, tile: rgb('a88b62'), rib: rgb('bb9b70'), disc: rgb('c69a55'), ridge: rgb('b08a55'), horn: rgb('b98a48'), green: rgb('9daaaa'), blue: rgb('6f939d'), gold: rgb('8aa3a8'), pale: rgb('c0c7c4'), low: rgb('a9b1ae'), arm: rgb('586a66'), brace: rgb('586874'), under: rgb('223c3a'), wall: rgb('a44437') };
const YELLOW = rgb('b99a63'),
  LETTER = rgb('d9b04f'),
  CORBEL = rgb('9db0a6');
const range = (n) => Array.from({ length: n }, (_, i) => i);
const O = frame(0, 0, 0);
const IN = 0.3;

/** Rails along the front (or back) edge z of a tier between x0 and x1, open at each stair [x, half]. */
function frontRail(out, x0, x1, z, y, stairs, detail, back = false) {
  let from = x0;
  const runs = [];
  for (const [x, half] of stairs) {
    runs.push([from, x - half - 0.18]);
    from = x + half + 0.18;
  }
  runs.push([from, x1]);
  for (const [a, b] of runs) rail(out, O, [back ? b : a, z, y], [back ? a : b, z, y], detail, C, { spout: 0.28 });
}
const run = (out, a, b, y, detail, o) => rail(out, O, [...a, y], [...b, y], detail, C, o);

// --------------------------------------------------------------------------- the three tiers

const FLIGHTS = [[-7.9, 1.75], [0, 2.25], [7.9, 1.75]];
function terraces(out, detail) {
  const T = [[41, 22.35, 30.4, 40.45, 0], [38.6, 20.4, 27.7, 37.64, 1.15], [36.2, 18.15, 23.95, 33.63, 2.3]];
  T.forEach(([x, z, fx, fz, y0], i) => {
    const y = i === 2 ? 3.46 : y0 + 1.15;
    tier(out, O, [[-fx, fz], [fx, fz], [fx, z], [x, z], [x, -z], [-x, -z], [-x, z], [-fx, z]], (() => {
      const w = detail > 1 ? 0.45 : 0;
      // Floors only where they show: before the next tier, and the whole of the top one.
      if (i === 2) return [[-x + w, -z + w, x - w, z - w], [-fx + w, z - w, fx - w, fz - w]];
      const [nx, nz, gx, gz] = T[i + 1];
      return [[-fx + w, gz, fx - w, fz - w], [-fx + w, z - w, -gx, gz], [gx, z - w, fx - w, gz], [-x + w, nz, x - w, z - w], [-x + w, -nz, -nx, nz], [nx, -nz, x - w, nz], [-x + w, -z + w, x - w, -nz]];
    })(), y0, y, detail, C, { deep: i ? 0 : 1.6 });
    // Balustrades.
    const [a, b, g, h] = [x - IN, z - IN, fx - IN, fz - IN];
    frontRail(out, -g, g, h, y, FLIGHTS, detail);
    const o = { first: false };
    for (const s of [1, -1]) {
      const pts = [[s * g, h], [s * g, b], [s * a, b], [s * a, -b]];
      for (let j = 0; j + 1 < pts.length; j++) s > 0 ? run(out, pts[j], pts[j + 1], y, detail, o) : run(out, pts[j + 1], pts[j], y, detail, { last: false });
      // Behind, up to the neck that leads to the Middle Hall.
      if (i < 2) s > 0 ? run(out, [a, -b], [30.7, -b], y, detail, o) : run(out, [-30.7, -b], [-a, -b], y, detail, { last: false });
    }
    if (i === 2) frontRail(out, -a, a, -b, y, [[0, 2.25]], detail, true);
    for (const [q, half] of FLIGHTS) stair(out, O, q, half, fz, y, y0, detail, C, { run: 0.33, ramp: q ? 0 : 0.95 });
  });
  stair(out, O, 0, 2.25, -18.15, 3.46, 2.27, detail, C, { run: 0.33, facing: -1 });
}

// --------------------------------------------------------------------------- the halls

/** Lattice lights over the doors and windows of a wall, three to a bay. */
function transom(out, S, list, kinds, y0, y1, detail, c) {
  if (detail < 2) return;
  for (let i = 0; i + 1 < list.length; i++) {
    if (kinds[i] === 'wall') continue;
    const [a, b] = [list[i], list[i + 1]],
      n = b - a > 4 ? 3 : 1,
      w = (b - a - 0.9) / n;
    flat(out, 'paint', S, a, b, y0, y1, 0.02, c.leaf);
    slab(out, 'paint', S, a, b, y0 - 0.1, y0 + 0.1, 0, 0.14, c.frame, { ends: false });
    for (let j = 0; j < n; j++) {
      const p = a + 0.45 + w * j + 0.14,
        q = p + w - 0.28,
        [v, u] = [y0 + 0.3, y1 - 0.24];
      flat(out, 'dark', S, p, q, v, u, 0.04, c.pane);
      if (detail < 3) continue;
      for (const t of [1, 2, 3]) flat(out, 'paint', S, p + ((q - p) * t) / 4 - 0.03, p + ((q - p) * t) / 4 + 0.03, v, u, 0.065, c.lattice);
      flat(out, 'paint', S, p, q, (v + u) / 2 - 0.03, (v + u) / 2 + 0.03, 0.07, c.lattice);
    }
  }
}
/** Walls between columns on a low step, with a transom `band` high over the doors. */
function hallBody(out, f, W, D, y0, head, at, front, back, detail, { r = 0.36, band = 1.35 } = {}) {
  box(out, 'stone', f, [-W - 0.9, y0 - 0.5, -D - 0.9], [W + 0.9, y0, D + 0.9], C.marble, { topColor: C.pave });
  if (detail < 2) return body(out, f, W, D, y0, head, at, [front, 'wall', back, 'wall'], detail, C);
  const S = around(f, W, D);
  body(out, f, W, D, y0, head - band, at, [front, 'none', back, 'none'].map((k) => (k === 'none' ? at[1].slice(1).map(() => 'none') : k)), detail, C, { posts: false, sill: 1.25, leaves: 4 });
  for (const k of [1, 3]) flat(out, 'plaster', S[k], 0, S[k].length, y0, head, 0, C.wall);
  for (const [k, kinds] of [[0, front], [2, back]]) {
    if (band) transom(out, S[k], at[0], kinds, head - band, head, detail, C);
    if (band) kinds.forEach((q, i) => q === 'wall' && flat(out, 'plaster', S[k], at[0][i], at[0][i + 1], head - band, head, 0, C.wall));
    columns(out, S[k], at[0], y0, head, r, detail, C.column, { base: C.marble });
  }
}
/** The name board: a carved gilt frame, a blue field, 太廟 in the right column and Manchu in the left. */
function plaque(out, S, u, y, detail) {
  const [w, h, d] = [2.9, 3.6, 1.75];
  board(out, S, u, y, w, h, d, detail, C);
  if (detail < 3) return;
  const P = (a, b, e = 0.09) => S.q(u + a, y + b, d + e + (b / h) * 0.28);
  const bar = ([a, b], [p, q], t) => {
    const l = Math.hypot(p - a, q - b),
      n = [(-(q - b) / l) * t, ((p - a) / l) * t],
      pts = [[a - n[0], b - n[1]], [p - n[0], q - n[1]], [p + n[0], q + n[1]], [a + n[0], b + n[1]]],
      turn = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[1][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[1][0]);
    if (turn < 0) pts.reverse();
    quad(out, 'paint', S.f, ...pts.map((q2) => P(...q2)), LETTER);
  };
  // 太 (upper left) and 廟 (lower left), as the photograph shows them, with the Manchu name to their right.
  for (const [a, b] of [[[-1.0, 2.65], [-0.1, 2.75]], [[-0.55, 3.1], [-0.55, 2.7]], [[-0.55, 2.7], [-0.98, 2.05]], [[-0.55, 2.7], [-0.08, 2.05]], [[-0.62, 2.2], [-0.48, 2.08]]]) bar(a, b, 0.055);
  for (const [a, b] of [[[-0.95, 1.55], [-0.08, 1.6]], [[-0.92, 1.55], [-1.02, 0.45]], [[-0.55, 1.75], [-0.55, 1.6]], [[-0.78, 1.36], [-0.4, 1.36]], [[-0.6, 1.5], [-0.6, 0.45]], [[-0.78, 1.1], [-0.42, 1.1]], [[-0.78, 0.82], [-0.42, 0.82]], [[-0.8, 0.66], [-0.4, 0.66]], [[-0.3, 1.36], [-0.32, 0.5]], [[-0.3, 1.36], [-0.08, 1.36]], [[-0.08, 1.36], [-0.08, 0.45]], [[-0.3, 1.08], [-0.1, 1.08]], [[-0.3, 0.8], [-0.1, 0.8]]]) bar(a, b, 0.045);
  for (const [a, b] of [[[0.55, 3.1], [0.55, 1.9]], [[0.55, 1.65], [0.55, 0.45]], [[0.55, 2.9], [0.85, 3.0]], [[0.55, 2.6], [0.82, 2.45]], [[0.55, 2.3], [0.25, 2.2]], [[0.55, 1.45], [0.85, 1.5]], [[0.55, 1.1], [0.25, 1.05]], [[0.55, 0.75], [0.85, 0.65]]]) bar(a, b, 0.06);
}
function worshipHall(out, detail) {
  const f = frame(0, 0.06, 0),
    [W, D] = [34.1, 15.1],
    y0 = 3.66,
    at = [marks(W, [3.1, 6.5, 6.5, 6.5, 6.5, 9.3, 6.5, 6.5, 6.5, 6.5, 3.1]), marks(D, [3.1, 5.6, 6.3, 6.3, 5.6, 3.1])],
    [l, p] = ['leaf', 'wall'];
  hallBody(out, f, W, D, y0, detail ? 8.95 : 12.1, at, at[0].slice(1).map(() => l), [p, p, p, p, p, l, p, p, p, p, p], detail, { r: 0.42, band: 0 });
  beams(out, f, W, D, [8.95, 11, 12.1], 2, detail, at, M, { step: 1.65 });
  const o = { c: C, gap: 0.8, ridge: 0.85, hip: 0.5, horn: 2.9, rafters: 0.8, beasts: 7, thick: 0.46, band: 0.45, cols: pick(detail, 1, 2, 4, 8) };
  skirtRoof(out, f, skirt({ hx: 37.15, hz: 18.25, tx: 31.3, tz: 12.3, yE: 12.35, yT: 15.7, lift: 0.7, swing: 0.3 }), detail, { ...o, wall: [W + 1.95, D + 1.95, 12.07] });
  const [U, V] = [31.2, 12.2],
    up = [marks(U, [6.7, 6.5, 6.5, 6.5, 9.3, 6.5, 6.5, 6.5, 6.7]), marks(V, [6, 6.2, 6.2, 6])];
  if (detail) around(f, U, V).forEach((S) => flat(out, 'paint', S, 0, S.length, 15.3, 15.95, 0, C.under));
  else body(out, f, U, V, 15.3, 19, up, ['', '', '', ''], 0, { ...C, wood: C.green });
  beams(out, f, U, V, [15.9, 17.5, 18.95], 2, detail, up, M, { two: false, step: 1.65 });
  const S = around(f, U, V)[0];
  roof(out, f, { ...shape({ hx: 34.75, hz: 15.8, yE: 19.25, yR: 29.35, tx: 19.9, sag: 0.34, lift: 0.8, swing: 0.3 }), fine: true }, detail, { ...o, wall: [U + 1.95, V + 1.95, 18.92] });
  plaque(out, S, U, 15.45, detail);
}
/** The Middle and the Rear Hall: nine bays, one hipped roof. F is the floor of the terrace. */
function nineBays(out, x, z, F, detail) {
  const f = frame(x, z, 0),
    [W, D] = [31.1, 10.2],
    y0 = F + 0.2,
    at = [marks(W, [6.6, 6.6, 6.6, 6.6, 9.3, 6.6, 6.6, 6.6, 6.6]), marks(D, [4.4, 5.8, 5.8, 4.4])],
    [w, l, p] = ['window', 'leaf', 'wall'],
    k = F - 2.3;
  hallBody(out, f, W, D, y0, detail ? 8.55 + k : 11 + k, at, [w, w, l, l, l, l, l, w, w], [p, p, p, p, l, p, p, p, p], detail, { band: 1.45 });
  beams(out, f, W, D, [8.55 + k, 9.85 + k, 11 + k], 1.95, detail, at, C, { two: false, step: 1.65 });
  roof(out, f, { ...shape({ hx: 34, hz: 13, yE: 11.25 + k, yR: 19.45 + k, tx: 20.6, sag: 0.34, lift: 0.7, swing: 0.3 }), fine: true }, detail, { c: C, gap: 0.8, ridge: 0.75, hip: 0.46, horn: 2.3, rafters: 0.8, beasts: 6, thick: 0.44, cols: pick(detail, 1, 2, 4, 8), wall: [W + 1.9, D + 1.9, 10.97 + k] });
}
/** The neck and the Middle Hall's terrace, one tall tier. */
function middleTerrace(out, detail) {
  const y = 2.27,
    w = detail > 1 ? 0.45 : 0;
  tier(out, O, [[-30.4, -20.2], [30.4, -20.2], [30.4, -31.15], [33.9, -31.15], [33.9, -57], [-33.9, -57], [-33.9, -31.15], [-30.4, -31.15]], [[-30.4 + w, -31.15 - w, 30.4 - w, -20.2 - w], [-33.9 + w, -57 + w, 33.9 - w, -31.15 - w]], 0, y, detail, C, { deep: 1.6 });
  for (const s of [1, -1]) {
    const pts = [[30.1, -24.42], [30.1, -20.4]].map(([a, b]) => [s * a, b]),
      go = (a, b, o) => (s > 0 ? run(out, a, b, y, detail, o) : run(out, b, a, y, detail, o));
    go(pts[1], pts[0], {});
    go([s * 30.1, -27.98], [s * 30.1, -31.45], {});
    go([s * 30.1, -31.45], [s * 33.6, -31.45], s > 0 ? { first: false } : { last: false });
    go([s * 33.6, -31.45], [s * 33.6, -56.7], s > 0 ? { first: false } : { last: false });
    stair(out, frame(0, -26.2, 0, [s, 0]), 0, 1.4, 30.4, y, 0, detail, C, { run: 0.29 });
  }
  frontRail(out, -33.6, 33.6, -56.7, y, [], detail, true);
}
function rearTerrace(out, detail) {
  const y = 2,
    w = detail > 1 ? 0.45 : 0,
    [x0, x1, a, b] = [-34.9, 32.75, -18.75, 16.2];
  tier(out, O, [[a, -71.95], [b, -71.95], [b, -80.45], [x1, -80.45], [x1, -106.4], [x0, -106.4], [x0, -80.45], [a, -80.45]], [[a + w, -80.45 - w, b - w, -71.95 - w], [x0 + w, -106.4 + w, x1 - w, -80.45 - w]], 0, y, detail, C, { deep: 1.6 });
  const three = [[-9.2, 1.45], [-0.9, 1.65], [6.95, 1.45]];
  frontRail(out, a + IN, b - IN, -72.25, y, three, detail);
  for (const [x, h] of three) stair(out, O, x, h, -71.95, y, 0, detail, C, { run: 0.24, ramp: x === -0.9 ? 0.6 : 0 });
  run(out, [b - IN, -72.25], [b - IN, -77.25], y, detail, { first: false });
  run(out, [a + IN, -77.25], [a + IN, -72.25], y, detail, { last: false });
  stair(out, frame(0, -78.45, 0, [1, 0]), 0, 0.85, b, y, 0, detail, C, { run: 0.25 });
  stair(out, frame(0, -78.45, 0, [-1, 0]), 0, 0.85, -a, y, 0, detail, C, { run: 0.25 });
  run(out, [b - IN, -80.75], [x1 - IN, -80.75], y, detail);
  run(out, [x0 + IN, -80.75], [a + IN, -80.75], y, detail);
  run(out, [x1 - IN, -80.75], [x1 - IN, -106.1], y, detail, { first: false });
  run(out, [x0 + IN, -106.1], [x0 + IN, -80.75], y, detail, { last: false });
  frontRail(out, x0 + IN, x1 - IN, -106.1, y, [], detail, true);
}
/** The Halberd Gate: five bays, open before and behind the wall with its three doors. */
function halberdGate(out, detail) {
  const f = frame(1.34, 103.9, 0),
    [W, D] = [18.55, 7.1],
    F = 1.6,
    [px, pz] = [19.95, 8.95],
    [low, head, top] = [5.6, 6.3, 7.45],
    at = [marks(W, [6.8, 6.8, 9.8, 6.8, 6.8]), marks(D, [1, 1])],
    doors = [[-8.3, 1.6], [0, 2.1], [8.3, 1.6]],
    w = detail > 1 ? 0.45 : 0,
    q = (a, b) => [1.34 + a, 103.9 + b];
  tier(out, f, [[-px, pz], [px, pz], [px, -pz], [-px, -pz]], [[-px + w, -pz + w, px - w, pz - w]], 0, F, detail, G, { deep: 1.6 });
  for (const s of [1, -1]) {
    frontRail(out, 1.34 - px + IN, 1.34 + px - IN, 103.9 + s * (pz - IN), F, doors.map(([x, h]) => [1.34 + x, h]), detail, s < 0);
    for (const [x, h] of doors) stair(out, f, x, h, s * pz, F, 0, detail, G, { run: 0.31, rise: 0.17, ramp: x ? 0 : 0.8, facing: s });
    // The ends, as far as the garden walls that join there.
    const e = [q(s * (px - IN), pz - IN), q(s * (px - IN), 1.7)],
      g = [q(s * (px - IN), -0.6), q(s * (px - IN), -pz + IN)];
    for (const [a, b] of [e, g]) s > 0 ? run(out, a, b, F, detail) : run(out, b, a, F, detail);
  }
  if (detail < 1) body(out, f, W, D, F, 8.6, at, ['', 'wall', '', 'wall'], 0, G);
  else {
    for (const e of [-1, 1]) {
      box(out, 'plaster', f, [e > 0 ? W - 0.75 : -W - 0.1, F, -D + 0.1], [e > 0 ? W + 0.1 : -W + 0.75, head, D - 0.1], G.wall, { top: false });
      flat(out, 'plaster', e > 0 ? side(f, [W - 0.77, -D + 0.1], [W - 0.77, D - 0.1]) : side(f, [-W + 0.77, D - 0.1], [-W + 0.77, -D + 0.1]), 0, 2 * D - 0.2, F, head, 0, YELLOW);
    }
    // The wall of the doors, seen from both courts.
    for (const s of [1, -1]) {
      const S = s > 0 ? side(f, [-W + 0.75, 0.2], [W - 0.75, 0.2]) : side(f, [W - 0.75, -0.2], [-W + 0.75, -0.2]),
        list = at[0].map((u) => Math.max(0, Math.min(2 * W - 1.5, u - 0.75)));
      for (const i of [0, 4]) flat(out, 'plaster', S, list[i], list[i + 1], F, head, 0, YELLOW);
      if (detail < 2) for (const i of [1, 3]) flat(out, 'paint', S, list[i], list[i + 1], F, head, 0, G.leaf);
      else bayWall(out, S, list, ['none', 'plank', 'none', 'plank', 'none'], F, head, detail, { ...G, nail: LETTER }, { post: 1.4, head: 3.5, frame: 0.2 });
      const [a, b] = [list[2], list[3]],
        m = (a + b) / 2;
      for (const [p, r] of [[a, m - 1.9], [m + 1.9, b]]) flat(out, 'paint', S, p, r, F, head, 0, G.leaf);
      flat(out, 'paint', S, m - 1.9, m + 1.9, F + 3.6, head, 0, G.leaf);
      if (detail < 2) flat(out, 'dark', S, m - 1.9, m + 1.9, F, F + 3.6, -0.2, G.deep);
      else for (const [u, v] of [[m - 2.1, m - 1.9], [m + 1.9, m + 2.1]]) slab(out, 'paint', S, u, v, F, F + 3.8, -0.4, 0.1, G.frame, { bottom: false });
      if (detail > 1) slab(out, 'paint', S, m - 2.1, m + 2.1, F + 3.55, F + 3.8, -0.4, 0.1, G.frame);
    }
    box(out, 'paint', f, [-W, head, -D], [W, head + 0.05, D], G.under, { bottom: true, top: false });
    colonnade(out, f, W, D, F, head, at, detail, G, { r: 0.36, sides: [0, 2], base: G.marble, corbel: CORBEL, corbelAt: { r: 1.5, h: 0.5 } });
  }
  // A second beam under the first in the end bays and along the ends.
  if (detail)
    around(f, W, D).forEach((S, k) => {
      for (const [a, b] of k % 2 ? [[0, 2 * D]] : [[at[0][0], at[0][1]], [at[0][4], at[0][5]]]) {
        slab(out, 'paint', S, a, b, low, head + 0.05, -0.1, 0.12, G.low, { top: false });
        if (detail > 1) for (const [p, q, col] of [[0.16, 0.3, G.blue], [0.38, 0.62, G.gold], [0.7, 0.84, G.blue]]) flat(out, 'paint', S, a + (b - a) * p, a + (b - a) * q, low + 0.1, head - 0.08, 0.135, col);
      }
    });
  beams(out, f, W, D, [head, top, 8.65], 1.6, detail, at, G, { step: 1.55, two: false });
  roof(out, f, { ...shape({ hx: 20.85, hz: 9.4, yE: 8.8, yR: 16.3, tx: 12.2, sag: 0.34, lift: 0.7, swing: 0.3 }), fine: true }, detail, { c: G, gap: 0.62, ridge: 0.7, hip: 0.42, horn: 1.85, rafters: 0.7, beasts: 6, thick: 0.4, cols: pick(detail, 1, 2, 2, 6), wall: [W + 1.55, D + 1.55, 8.62] });
}

function build(out, detail) {
  terraces(out, detail);
  worshipHall(out, detail);
  middleTerrace(out, detail);
  nineBays(out, -0.05, -44.05, 2.27, detail);
  rearTerrace(out, detail);
  nineBays(out, -1.07, -93.45, 2, detail);
  halberdGate(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'tile', 'paint', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);

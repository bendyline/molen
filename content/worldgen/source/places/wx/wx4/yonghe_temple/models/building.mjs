/**
 * Yonghe Temple (the Lama Temple), Beijing: the halls on the axis, from the gate hall in the south to the Pavilion of Ten
 * Thousand Happinesses with its two side pavilions and their bridges in the north, all under amber glazed tiles.
 *
 * Frame (footprint.json): origin in the middle of the Hall of the Wheel of the Law, +Z along the axis to the south;
 * Y = 0 is the level of the courts. Eaves follow the mapped outlines. Heights of the gate hall, the stele pavilion and
 * the great pavilion are scaled from photographs, those of the main hall from its front behind the stele pavilion; the
 * two halls between them follow in proportion, their form comes from published descriptions. palace.mjs, hall.mjs and wa.mjs hold the parts.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { roof, shape } from './hall.mjs';
import { balcony, balustrade, beams, board, body, colonnade, marks, platform, skirt, skirtRoof, steps, topRoof } from './palace.mjs';
import { around, box, flat, frame, lathe, pick, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.5 },
  stone: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  gilt: { slot: 'door', graph: 'metal_painted', roughness: 0.35 },
};

const C = {
  tile: rgb('b57f45'),
  rib: rgb('cd9552'),
  disc: rgb('dca54c'),
  edge: rgb('a56c30'),
  ridge: rgb('c4873d'),
  horn: rgb('cf9340'),
  soffit: rgb('2c463d'),
  board: rgb('8e2f24'),
  rafter: rgb('3c6b58'),
  tip: rgb('cba44d'),
  gable: rgb('93402f'),
  barge: rgb('8a3226'),
  stud: rgb('cfa44c'),
  wall: rgb('954a40'),
  sill: rgb('8f9397'),
  wood: rgb('8e4136'),
  leaf: rgb('954237'),
  frame: rgb('7e352c'),
  lattice: rgb('a84c3b'),
  pane: rgb('331d19'),
  deep: rgb('140e0c'),
  gilt: rgb('c99c4a'),
  over: rgb('7e352c'),
  column: rgb('9c4336'),
  green: rgb('3f7b6b'),
  blue: rgb('3b5f93'),
  pale: rgb('aebdab'),
  gold: rgb('b99a55'),
  under: rgb('2b3f3a'),
  flame: rgb('a5432d'),
  fascia: rgb('8f2b22'),
  cloud: rgb('dbab4c'),
  marble: rgb('d8d5cc'),
  stone: rgb('b8b3a8'),
  pave: rgb('9b9890'),
  frameGold: rgb('b98c3e'),
  boardBlue: rgb('2a4bb0'),
};
const GILT = rgb('d0a243'),
  BRONZE = rgb('4c564c'),
  SLAB = rgb('55595a');
const range = (n) => Array.from({ length: n }, (_, i) => i);
const RIDGE = { gap: 0.92, ridge: 0.62, hip: 0.34, horn: 1.25, rafters: 0.9, beasts: 3 };
const five = [3.6, 4.4, 5.4, 4.4, 3.6],
  gate = [4, 3.95, 5.45, 3.95, 4];

// --------------------------------------------------------------------------- the gate hall

/** A bay of planks with an opening under a pointed, curving arch in a gilt frame. */
function archBay(out, S, a, b, y0, y1, w, h, sill, detail) {
  const m = (a + b) / 2,
    y = y0 + sill,
    half = detail === 3 ? [[1, 0], [1, 0.54], [0.95, 0.66], [0.78, 0.78], [0.5, 0.87], [0.2, 0.93], [0, 1]] : [[1, 0], [1, 0.56], [0.75, 0.8], [0, 1]],
    left = half.map(([u, v]) => [m - u * w, y + v * h]),
    curve = [...left, ...half.slice(0, -1).reverse().map(([u, v]) => [m + u * w, y + v * h])];
  flat(out, 'paint', S, a, m - w, y0, y1, 0, C.wood);
  flat(out, 'paint', S, m + w, b, y0, y1, 0, C.wood);
  if (sill) flat(out, 'paint', S, m - w, m + w, y0, y, 0, C.wood);
  const f = S.f,
    q = ([u, v], d) => S.q(u, v, d);
  for (let i = 1; i + 2 < curve.length; i++) {
    const [p, r] = [curve[i], curve[i + 1]];
    quad(out, 'paint', f, q(p, 0), q(r, 0), q([r[0], y1], 0), q([p[0], y1], 0), C.wood);
  }
  for (let i = 0; i + 1 < curve.length; i++) {
    const [p, r] = [curve[i], curve[i + 1]],
      l = Math.hypot(r[0] - p[0], r[1] - p[1]),
      n = [(-(r[1] - p[1]) / l) * 0.13, ((r[0] - p[0]) / l) * 0.13];
    quad(out, 'paint', f, q(p, -0.35), q(r, -0.35), q(r, 0.05), q(p, 0.05), C.frame);
    quad(out, 'paint', f, q(p, 0.05), q(r, 0.05), q([r[0] + n[0], r[1] + n[1]], 0.05), q([p[0] + n[0], p[1] + n[1]], 0.05), C.cloud);
  }
  fan(out, 'dark', curve.map((p) => f.p(...q(p, -0.35))).reverse(), C.deep);
  if (detail < 3) return;
  // The gilt crest over the point.
  const t = y + h;
  fan(out, 'paint', [[m - 0.3, t - 0.02], [m, t + 0.08], [m + 0.3, t - 0.02], [m + 0.12, t + 0.24], [m, t + 0.52], [m - 0.12, t + 0.24]].map((p) => f.p(...q(p, 0.06))), C.cloud);
  // Battens of the planks.
  const n = Math.round((b - a) / 0.34);
  for (let i = 1; i < n; i++) {
    const u = a + ((b - a) * i) / n;
    let v = y0;
    if (Math.abs(u - m) < w + 0.16) {
      const k = curve.findIndex((p, j) => j + 1 < curve.length && p[0] <= u && curve[j + 1][0] >= u && curve[j + 1][0] > p[0]);
      const [p, r] = k < 0 ? [[u, y + h * 0.6], [u + 1, y + h * 0.6]] : [curve[k], curve[k + 1]];
      v = p[1] + ((r[1] - p[1]) * (u - p[0])) / (r[0] - p[0]) + 0.2;
      if (Math.abs(u - m) < 0.32) v += 0.4;
    }
    flat(out, 'paint', S, u - 0.03, u + 0.03, v, y1, 0.025, C.frame);
  }
}
function gateHall(out, detail) {
  const f = frame(0.45, 117.6, 0),
    [wx, wz] = [10.75, 5.9],
    y0 = 1.0,
    head = 4.65,
    at = [marks(wx, gate), marks(wz, [3.2, 5.4, 3.2])];
  platform(out, f, [-wx - 0.95, -wz - 0.95, wx + 0.95, wz + 1.15], y0, detail, C);
  // On the skyline level no beams are drawn: walls run up to the roof there, here and in the other halls.
  if (detail < 2) body(out, f, wx, wz, y0, detail ? head : 7, at, [five, 'wall', five, 'wall'], detail, C, { posts: false });
  else {
    body(out, f, wx, wz, y0, head, at, [five.map(() => 'none'), 'wall', ['wall', 'leaf', 'open', 'leaf', 'wall'], 'wall'], detail, C, { dado: 1.05 });
    const S = around(f, wx, wz)[0];
    five.forEach((_, i) => {
      const [a, b] = [at[0][i], at[0][i + 1]],
        end = i % 4 === 0;
      archBay(out, S, a, b, y0, head, end ? 0.62 : i === 2 ? 1.28 : 1.02, end ? 1.45 : i === 2 ? 3.1 : 2.65, end ? 1.15 : 0.05, detail);
      if (end) slab(out, 'stone', S, a, b, y0, y0 + 1.0, 0, 0.1, C.sill, { bottom: false });
    });
  }
  if (detail === 1) {
    const S = around(f, wx, wz)[0];
    for (const [i, w, h, s] of [[0, 0.62, 1.45, 1.15], [1, 1.02, 2.6, 0], [2, 1.28, 3.1, 0], [3, 1.02, 2.6, 0], [4, 0.62, 1.45, 1.15]]) {
      const m = (at[0][i] + at[0][i + 1]) / 2;
      flat(out, 'dark', S, m - w, m + w, y0 + s, y0 + s + h * 0.9, 0.1, C.deep);
    }
  }
  beams(out, f, wx, wz, [head, 5.95, 6.6], 0.85, detail, at, C);
  // The planks of the three middle bays run up over the lower beam.
  if (detail) {
    const S = around(f, wx, wz)[0],
      top = head + 0.6;
    slab(out, 'paint', S, at[0][1], at[0][4], head - 0.06, top, 0, 0.19, C.wood);
    if (detail > 1) for (const u of at[0].slice(1, 5)) slab(out, 'paint', S, u - 0.2, u + 0.2, head - 0.06, top + 0.03, 0.1, 0.3, C.column);
    if (detail === 3) {
      slab(out, 'paint', S, at[0][1], at[0][4], top - 0.08, top + 0.02, 0.1, 0.23, C.frame);
      for (let i = 1; i < 40; i++) flat(out, 'paint', S, at[0][1] + ((at[0][4] - at[0][1]) * i) / 40 - 0.03, at[0][1] + ((at[0][4] - at[0][1]) * i) / 40 + 0.03, head - 0.06, top - 0.08, 0.21, C.frame);
    }
  }
  topRoof(out, f, { hx: 12.75, hz: 7.95, yE: 6.8, yR: 10.75, gv: 9.7, sag: 0.34, lift: 0.5, swing: 0.25 }, detail, { ...RIDGE, gap: 0.7, ridge: 0.5, wall: [wx + 0.8, wz + 0.8, 6.58], c: C });
  board(out, around(f, wx, wz)[0], wx, 5.4, 1.35, 1.35, 0.95, detail, C);
  if (detail) {
    steps(out, f, [[-5, 1.95], [0, 2.35], [5, 1.95]], wz + 1.15, y0, 0, detail, C);
    steps(out, f, [[0, 2.35]], wz + 0.95, y0, 0, detail, C, { facing: -1 });
  }
  if (detail > 1) for (const e of [-1, 1]) lion(out, frame(0.45 + e * 9.4, 129.6, 0), e, detail);
}
/** A seated bronze lion on its two plinths, turned a little to the middle. */
function lion(out, f, e, detail) {
  box(out, 'stone', f, [-1.05, -1, -1.35], [1.05, 1.0, 1.35], C.marble);
  box(out, 'gilt', f, [-0.85, 1.0, -1.1], [0.85, 1.75, 1.1], BRONZE);
  const n = detail === 3 ? 8 : 5;
  const blob = (x, z, list) => lathe(out, 'gilt', f.xz(x, z), list.map(([y, r, s = 1]) => [y, r, r * s]), n, BRONZE);
  blob(0, -0.42, [[1.75, 0.62, 1.05], [2.15, 0.68, 1], [2.55, 0.55, 0.9], [2.95, 0.36, 0.9]]);
  blob(0, 0.05, [[2.3, 0.5, 0.9], [2.75, 0.55, 0.85], [3.05, 0.5, 0.9]]);
  blob(0, 0.2, [[2.95, 0.46, 1], [3.25, 0.62, 1], [3.6, 0.6, 0.95], [3.88, 0.36, 0.9], [3.98, 0.1]]);
  if (detail < 3) return;
  blob(0, 0.68, [[3.12, 0.24, 0.8], [3.3, 0.3, 0.8], [3.5, 0.24, 0.8]]);
  for (const s of [-1, 1]) blob(s * 0.42, 0.62, [[1.75, 0.27, 1.2], [1.95, 0.2], [2.5, 0.2], [2.8, 0.24]]);
  blob(e * -0.42, 0.95, [[1.76, 0.12], [1.9, 0.26], [2.08, 0.3], [2.26, 0.2], [2.34, 0.05]]);
}

// --------------------------------------------------------------------------- the stele pavilion

function stelePavilion(out, detail) {
  const f = frame(0.15, 94.4, 0),
    [wx, wz] = [3.95, 3.6],
    y0 = 0.35,
    at = [marks(wx, [2.4, 3, 2.4]), marks(wz, [2.2, 2.8, 2.2])],
    c = { ...C, wall: rgb('a14c44') };
  platform(out, f, [-wx - 0.7, -wz - 0.7, wx + 0.7, wz + 0.7], y0, detail, C);
  around(f, wx, wz).forEach((S, k) => {
    const L = S.length,
      [a, b] = [at[k % 2][1], at[k % 2][2]];
    if (detail < 2) {
      flat(out, 'plaster', S, 0, L, y0, detail ? 5.0 : 6.1, 0, c.wall);
      if (detail) flat(out, 'dark', S, a, b, y0, 3.7, 0.05, C.deep);
      return;
    }
    for (const [p, q] of [[0, a], [b, L]]) {
      slab(out, 'stone', S, p, q, y0, 1.6, -0.9, 0.14, C.marble, { bottom: false });
      slab(out, 'plaster', S, p, q, 1.6, 3.65, -0.9, 0.1, c.wall, { bottom: false });
      quad(out, 'stone', f, S.q(p, 3.65, 0.1), S.q(q, 3.65, 0.1), S.q(q, 3.9, -0.1), S.q(p, 3.9, -0.1), SLAB);
      flat(out, 'paint', S, p, q, 3.65, 4.3, -0.01, C.green);
    }
    // The open bay with its red fence.
    flat(out, 'dark', S, a - 1.9, b + 1.9, y0, 5.75, -1.6, C.deep);
    for (const u of [a, b]) slab(out, 'paint', S, u - 0.18, u + 0.18, y0, 3.95, -0.2, 0.16, C.column, { bottom: false, top: false });
    if (detail < 3) return;
    for (const v of [0.35, 1.75]) slab(out, 'paint', S, a, b, y0 + v - 0.06, y0 + v + 0.06, -0.1, 0.02, C.column, { ends: false });
    const n = 13;
    for (let i = 1; i < n; i++) flat(out, 'paint', S, a + ((b - a) * i) / n - 0.05, a + ((b - a) * i) / n + 0.05, y0 + 0.05, y0 + 2.05, 0.03, C.column);
  });
  beams(out, f, wx, wz, [3.95, 5.0, 5.75], 0.85, detail, at, C, { step: 1.4 });
  const s = { wall: [wx + 0.8, wz + 0.8, 5.72], c: C, thick: 0.28, gap: 0.66, hip: 0.3, rafters: 0.8, beasts: 3 };
  skirtRoof(out, f, skirt({ hx: 5.7, hz: 5.2, tx: 3.35, tz: 3.0, yE: 5.8, yT: 7.2, lift: 0.8 }), detail, s);
  const up = 3.1,
    uz = 2.75;
  if (detail) around(f, up, uz).forEach((S) => flat(out, 'paint', S, 0, S.length, 7.1, 7.6, 0, C.under));
  else body(out, f, up, uz, 7.0, 9.1, at, ['', '', '', ''], 0, C);
  beams(out, f, up, uz, [7.45, 8.05, 8.7], 0.75, detail, [marks(up, [1]), marks(uz, [1])], C, { step: 1.2, two: false });
  roof(out, f, shape({ hx: 4.75, hz: 4.35, yE: 8.85, yR: 12.6, tx: 0.02, sag: 0.4, lift: 0.5 }), detail, { ...s, wall: [up + 0.7, uz + 0.7, 8.68] });
  lathe(out, 'gilt', f.xz(0, 0), pick(detail, [[12.2, 0.5], [14, 0.4]], [[12.3, 0.62], [12.9, 0.35], [14, 0.4]], [[12.3, 0.7], [12.7, 0.5], [12.95, 0.32], [13.1, 0.42], [13.9, 0.42]], [[12.3, 0.75], [12.55, 0.72], [12.7, 0.5], [12.95, 0.32], [13.05, 0.32], [13.1, 0.45], [13.25, 0.38], [13.85, 0.46], [13.98, 0.4]]).map(([y, r]) => [y, r, r]), pick(detail, 4, 5, 8, 14), C.horn);
}

// --------------------------------------------------------------------------- the halls of the middle

/** A long hall with one roof; with `porch` the front wall stands that far behind the columns. */
function hall(out, { x, z, eave: [ex, ez], wall: [wx, wz], y0, head, beam, y2, yE, yR, gv, bays, front, back, porch = 0, reach = 0.85, ends = [3, 5, 3] }, detail) {
  const f = frame(x, z, 0),
    g = frame(x, z - porch / 2, 0),
    at = [marks(wx, bays), marks(wz, ends)];
  platform(out, f, [-wx - 0.95, -wz - 0.95, wx + 0.95, wz + 1.1], y0, detail, C);
  body(out, g, wx, wz - porch / 2, y0, detail ? head : y2, [at[0], marks(wz - porch / 2, ends)], [front, 'wall', back, 'wall'], detail, C, { dado: 1.05 });
  if (porch) {
    for (const e of [-1, 1]) box(out, 'plaster', f, [e > 0 ? wx - 0.7 : -wx, y0, wz - porch], [e > 0 ? wx : -wx + 0.7, detail ? head : y2, wz + 0.1], C.wall);
    colonnade(out, f, wx, wz, y0, head, at, detail, C, { sides: [0] });
    if (detail > 1) flat(out, 'paint', side(f, [-wx, wz - porch], [wx, wz - porch]), 0, 2 * wx, head, y2, 0.05, C.under);
    if (detail) box(out, 'paint', f, [-wx, head + 0.02, wz - porch], [wx, head + 0.07, wz], C.under, { bottom: true, top: false });
  }
  beams(out, f, wx, wz, [head, beam, y2], reach, detail, at, C);
  topRoof(out, f, { hx: ex, hz: ez, yE, yR, gv, sag: 0.34, lift: 0.5, swing: 0.25 }, detail, { ...RIDGE, wall: [wx + reach - 0.05, wz + reach - 0.05, y2 - 0.02], c: C });
  return f;
}
function mainHall(out, detail) {
  const w = 'window',
    l = 'leaf';
  const f = hall(out, { x: 0.5, z: 66.45, eave: [17.45, 9.6], wall: [15.3, 7.5], y0: 1.45, head: 5.35, beam: 6.75, y2: 7.6, yE: 7.8, yR: 14.5, gv: 14.4, bays: [4, 4.2, 4.6, 5.2, 4.6, 4.2, 4], front: [w, w, l, 'open', l, w, w], back: ['wall', 'wall', 'wall', 'open', 'wall', 'wall', 'wall'], porch: 2.9, ends: [2.9, 4, 4, 2.9] }, detail);
  board(out, around(f, 15.3, 7.5)[0], 15.3, 6.0, 1.5, 1.7, 1.0, detail, C);
  // The moon terrace, its parapet of openwork tiles, and the bronze Mount Sumeru before it.
  const z0 = 8.6,
    z1 = 16;
  box(out, 'stone', f, [-10.5, -2, z0 - 0.2], [10.5, 0.75, z1], C.stone, { topColor: C.pave });
  if (!detail) return;
  steps(out, f, [[-4.8, 1.7], [0, 2.2], [4.8, 1.7]], z0, 1.45, 0.75, detail, C, { wall: 0.3 });
  steps(out, f, [[0, 2.4]], z1, 0.75, 0, detail, C);
  for (const run of [[[-10.4, z0 + 0.6], [-10.4, z1 - 0.12], [-3.1, z1 - 0.12]], [[3.1, z1 - 0.12], [10.4, z1 - 0.12], [10.4, z0 + 0.6]]])
    for (let i = 0; i < 2; i++) {
      const S = side(f, run[i], run[i + 1]),
        L = S.length;
      if (detail < 2) {
        flat(out, 'tile', S, 0, L, 0.75, 1.65, 0, C.tile);
        continue;
      }
      slab(out, 'tile', S, 0, L, 0.75, 1.5, -0.14, 0.14, C.tile, { bottom: false });
      slab(out, 'tile', S, -0.05, L + 0.05, 1.5, 1.68, -0.24, 0.24, C.disc);
      if (detail < 3) continue;
      const n = Math.round(L / 0.42);
      for (let j = 0; j < n; j++) for (const [v, d] of [[0.85, 0.15], [1.08, 0.15], [1.3, 0.15]]) if ((j + Math.round(v * 10)) % 2) flat(out, 'tile', S, ((j + 0.1) / n) * L, ((j + 0.9) / n) * L, v - 0.09, v + 0.09, d, j % 3 ? rgb('2f6a4c') : rgb('cfc7a6'));
    }
  if (detail < 2) return;
  const p = f.xz(0, 20.6),
    n = detail === 3 ? 14 : 8,
    L = (list, c, slot = 'gilt', k = n) => lathe(out, slot, p, list.map(([y, r]) => [y, r, r]), k, c);
  L([[-0.5, 1.15], [0.75, 1.15], [0.85, 1.05]], C.stone, 'stone', 8);
  L([[0.8, 1.05], [1.2, 1.5], [1.3, 1.5], [1.3, 1.2]], C.marble, 'stone');
  L([[1.25, 0.85], [1.75, 0.66], [2.2, 0.42], [2.45, 0.27], [2.6, 0.2], [2.8, 0.26], [2.95, 0.5], [3.1, 0.52], [3.12, 0.3], [3.3, 0.26], [3.4, 0.14], [3.75, 0.04]], BRONZE);
}
function yongyou(out, detail) {
  const f = hall(out, { x: -0.05, z: 39.3, eave: [10.95, 6.7], wall: [9.2, 4.75], y0: 1.0, head: 4.55, beam: 5.75, y2: 6.4, yE: 6.6, yR: 10.7, gv: 8.8, bays: five, front: ['window', 'leaf', 'open', 'leaf', 'window'], back: ['wall', 'wall', 'open', 'wall', 'wall'], reach: 0.8 }, detail);
  board(out, around(f, 9.2, 4.75)[0], 9.2, 5.25, 1.3, 1.35, 0.9, detail, C);
  if (detail) steps(out, f, [[0, 2.2]], 5.85, 1.0, 0, detail, C);
}

/** The Hall of the Wheel of the Law: a cross in plan, five lanterns with gilt stupas on its roofs. */
function wheelHall(out, detail) {
  const z = -0.45,
    f = frame(0, z, 0),
    seven = [4.1, 4.2, 4.6, 5.2, 4.6, 4.2, 4.1],
    y0 = 1.5,
    head = 5.2,
    beam = 6.45,
    y2 = 7.2,
    at = [marks(15.9, seven), marks(7.6, [3, 4, 4, 3])];
  platform(out, f, [-16.8, -8.5, 16.8, 8.5], y0, detail, C);
  if (detail < 1) body(out, f, 15.9, 7.6, y0, y2, at, ['', '', '', ''], 0, C);
  else {
    body(out, f, 15.9, 7.6, y0, head, at, [seven.map((_, i) => (i % 6 ? 'none' : 'window')), 'wall', seven.map((_, i) => (i % 6 ? 'none' : 'wall')), 'wall'], detail, C, { dado: 1.05 });
    beams(out, f, 15.9, 7.6, [head, beam, y2], 0.85, detail, at, C);
  }
  topRoof(out, f, { hx: 17.9, hz: 9.55, yE: 7.4, yR: 13.3, gv: 14.7, sag: 0.34, lift: 0.5, swing: 0.25 }, detail, { ...RIDGE, wall: [16.7, 8.4, 7.18], c: C });
  for (const s of [1, -1]) {
    // The porches: a roof of its own before and behind the main one, running in under it.
    const zo = s > 0 ? 14.5 : 14.53,
      zi = 4.4,
      g = frame(0, (s * (zo + zi)) / 2, 0, [0, s]),
      hz = (zo - zi) / 2,
      wz = hz - 1.9,
      a5 = marks(11.1, [4, 4.6, 5.2, 4.6, 4]);
    platform(out, g, [-12, 0, 12, wz + 1.05], y0 + 0.01, detail, C);
    body(out, g, 11.1, wz, y0, detail ? head : y2, [a5, marks(wz, [1])], [s > 0 ? ['leaf', 'leaf', 'open', 'leaf', 'leaf'] : ['wall', 'leaf', 'open', 'leaf', 'wall'], 'wall', 'wall', 'wall'], detail, C, { dado: 1.05 });
    beams(out, g, 11.1, wz, [head, beam, y2], 0.85, detail, [a5, marks(wz, [1])], C, { keep: (k) => k !== 2 });
    topRoof(out, g, { hx: 13.0, hz, yE: 7.35, yR: 10.4, gv: 11.4, sag: 0.3, lift: 0.45, swing: 0.2 }, detail, { ...RIDGE, ridge: 0.34, horn: 0.55, wall: [11.9, wz + 0.8, 7.18], c: C });
    if (detail) steps(out, g, [[0, 2.3], ...(s > 0 ? [[-5, 1.8], [5, 1.8]] : [])], wz + 1.05, y0, 0, detail, C);
    for (const x of [-6.6, 6.6]) lantern(out, x, (s * (zo + zi)) / 2, 9.4, [1.15, 1.0], 12.0, 13.2, 0.62, detail);
    if (s > 0) board(out, around(g, 11.1, wz)[0], 11.1, 5.9, 1.5, 1.35, 1.0, detail, C);
  }
  lantern(out, 0, z, 12.0, [2.7, 1.7], 15.3, 17.0, 1, detail);
}
/** A small tiled house on the roof that lets in light, with a gilt stupa on its ridge. */
function lantern(out, x, z, y, [wx, wz], yE, yR, k, detail) {
  const f = frame(x, z, 0),
    big = k === 1;
  if (detail < 1) return lathe(out, 'tile', [x, z], [[y, wx, wz], [yE, wx, wz], [yE, wx * 1.7, wz * 1.7], [yR, wx * 0.5, 0.4], [yR + 2.4 * k, 0, 0]].map(([h, a, b]) => [h, a * 1.41, b * 1.41]), 4, C.rib, { rotation: Math.PI / 4 });
  if (detail < 2) box(out, 'paint', f, [-wx, y, -wz], [wx, yE, wz], C.wood, { top: false });
  else {
    const at = [marks(wx, big ? [1, 1.3, 1] : [1]), marks(wz, [1])];
    body(out, f, wx, wz, y, yE - 0.75, at, big ? [['window', 'window', 'window'], ['window'], ['window', 'window', 'window'], ['window']] : [['window'], ['window'], ['window'], ['window']], detail, { ...C, sill: C.wood }, { r: 0.13, sill: (yE - 0.75 - y) * 0.45, base: null });
    beams(out, f, wx, wz, [yE - 0.75, yE - 0.4, yE - 0.1], 0.35, detail, at, C, { step: 1.3, two: false });
  }
  topRoof(out, f, { hx: wx + 1.0 * k + 0.1, hz: wz + 0.95 * k + 0.1, yE, yR, gv: wx + 0.2 * k, sag: 0.3, lift: 0.25, swing: 0.1 }, detail, { gap: 0.62, cols: pick(detail, 1, 1, 2, 4), ridge: 0.3 * k, hip: 0.18, horn: 0.6 * k, rafters: 0, beasts: 0, thick: 0.2, wall: [wx + 0.3, wz + 0.3, yE - 0.1], c: { ...C, verge: 0.2, stud: null } });
  // The stupa: base, vase, spire, disc and jewel.
  const s = 0.95 * k + 0.1,
    b = yR + 0.2 * k,
    list = pick(detail, [[0, 0.62], [1.1, 0.5], [2.5, 0.05]], [[0, 0.62], [0.9, 0.62], [1.2, 0.25], [2.5, 0.05]], [[0, 0.72], [0.35, 0.6], [0.5, 0.45], [0.95, 0.62], [1.2, 0.3], [1.9, 0.16], [2.0, 0.36], [2.12, 0.1], [2.5, 0.03]], [[0, 0.78], [0.2, 0.78], [0.22, 0.6], [0.42, 0.6], [0.45, 0.42], [0.75, 0.56], [1.0, 0.6], [1.15, 0.5], [1.22, 0.24], [1.32, 0.3], [1.9, 0.14], [1.95, 0.38], [2.05, 0.36], [2.08, 0.1], [2.25, 0.17], [2.5, 0.02]]);
  lathe(out, 'gilt', f.xz(0, 0), list.map(([h, r]) => [b + h * s, r * s, r * s]), pick(detail, 4, 5, 8, big ? 16 : 12), GILT);
}

// --------------------------------------------------------------------------- the great pavilion

function greatPavilion(out, detail) {
  const f = frame(0.9, -36.05, 0),
    y0 = 1.4,
    [wx, wz] = [13.4, 10.3],
    ground = [1.65, 3.8, 5.05, 5.8, 5.05, 3.8, 1.65],
    deep = [1.65, 4.9, 5.2, 4.9, 1.65],
    at = [marks(wx, ground), marks(wz, deep)],
    core = [wx - at[0][1], wz - 2.6];
  platform(out, f, [-wx - 1.05, -wz - 1.05, wx + 1.05, wz + 1.15], y0, detail, C);
  // Ground floor: a gallery all round, doors behind it.
  const doors = ['window', 'open', 'open', 'open', 'window'];
  body(out, f, core[0], core[1], y0, detail ? 5.4 : 7, [marks(core[0], ground.slice(1, -1)), marks(core[1], [1, 1, 1])], [doors, 'wall', ['wall', 'wall', 'open', 'wall', 'wall'], 'wall'], detail, C, { dado: 1.05, posts: false });
  if (detail > 1) box(out, 'paint', f, [-wx, 5.4, -wz], [wx, 5.46, wz], C.under, { bottom: true, top: false });
  colonnade(out, f, wx, wz, y0, 5.4, at, detail, C, { r: 0.3 });
  beams(out, f, wx, wz, [5.4, 6.45, 7.0], 0.95, detail, at, C);
  const o = { ...RIDGE, c: C };
  skirtRoof(out, f, skirt({ hx: 15.6, hz: 12.5, tx: 12.25, tz: 9.15, yE: 7.2, yT: 8.95, lift: 0.75 }), detail, { ...o, wall: [wx + 0.9, wz + 0.9, 6.98] });
  // Painted wall under the balcony, the balcony, the gallery of the upper floor.
  const [ux, uz] = [12.6, 9.5],
    U = [marks(ux, [1.6, 3.15, 5.0, 5.75, 5.0, 3.15, 1.6]), marks(uz, [1.6, 4.65, 5, 4.65, 1.6])];
  if (detail > 1) beams(out, f, 12.05, 8.95, [8.8, 9.75, 9.95], 0.3, 2, U, C, { step: 3 });
  else body(out, f, 12.05, 8.95, 8.6, 10, U, ['', '', '', ''], 0, { ...C, wood: C.green });
  balcony(out, f, 13.25, 10.15, 9.9, 11, detail, C, { gaps: { 1: [6.95, 11.15], 3: [9.7, 13.9] } });
  const inner = [marks(11, [3.15, 5.0, 5.75, 5.0, 3.15]), marks(7.9, [1, 1, 1])];
  body(out, f, 11, 7.9, 11, detail ? 13.8 : 14.6, inner, [['leaf', 'leaf', 'leaf', 'leaf', 'leaf'], ['leaf', 'leaf', 'leaf'], ['leaf', 'leaf', 'leaf', 'leaf', 'leaf'], ['leaf', 'leaf', 'leaf']], detail, { ...C, gilt: null }, { posts: false });
  if (detail > 1) box(out, 'paint', f, [-ux, 13.8, -uz], [ux, 13.85, uz], C.under, { bottom: true, top: false });
  colonnade(out, f, ux, uz, 11, 13.8, U, detail, C, { r: 0.23, base: null, corbelAt: { h: 0.32 } });
  beams(out, f, ux, uz, [13.8, 14.4, 14.65], 0.7, detail, U, C, { two: false, step: 2 });
  skirtRoof(out, f, skirt({ hx: 13.95, hz: 10.85, tx: 9.35, tz: 6.25, yE: 14.8, yT: 17.35, lift: 1.0 }), detail, { ...o, wall: [ux + 0.65, uz + 0.65, 14.62] });
  // The upper of the two eaves on top.
  const [vx, vz] = [9.2, 6.1],
    V = [marks(vx, [2.8, 5, 5.75, 5, 2.8]), marks(vz, [1, 1])];
  if (detail) around(f, vx, vz).forEach((S) => flat(out, 'paint', S, 0, S.length, 17, 18.05, 0, C.under));
  else body(out, f, vx, vz, 17, 20, V, ['', '', '', ''], 0, C);
  beams(out, f, vx, vz, [18.0, 18.9, 19.85], 0.85, detail, V, C, { two: false });
  topRoof(out, f, { hx: 10.8, hz: 7.7, yE: 20.05, yR: 24.2, gv: 8.4, sag: 0.34, lift: 0.95, swing: 0.25 }, detail, { ...o, horn: 1.35, wall: [vx + 0.8, vz + 0.8, 19.82] });
  const front = around(f, wx, wz)[0];
  board(out, front, wx, 5.9, 1.35, 1.5, 1.1, detail, C);
  board(out, around(f, ux, uz)[0], ux, 13.95, 2.7, 1.1, 0.85, detail, C);
  if (detail > 1) board(out, around(f, vx, vz)[0], vx, 18.55, 2.6, 0.95, 0.8, detail, C);
  if (!detail) return;
  steps(out, f, [[-5.6, 2.35], [0, 2.6], [5.6, 2.35]], wz + 1.15, y0, 0, detail, C);
  if (detail < 2) return;
  // Blue couplet boards on the middle columns, and the two inscribed pillars before the steps.
  for (const e of [3, 4]) flat(out, 'paint', front, at[0][e] - 0.22, at[0][e] + 0.22, 2.55, 5.1, 0.36, C.boardBlue);
  for (const e of [-1, 1]) {
    const p = frame(0.9 + e * 11.3, -21.2, 0);
    box(out, 'stone', p, [-0.85, -1, -0.85], [0.85, 0.85, 0.85], C.marble);
    box(out, 'stone', p, [-0.55, 0.85, -0.55], [0.55, 3.1, 0.55], SLAB);
    box(out, 'stone', p, [-0.64, 3.1, -0.64], [0.64, 4.0, 0.64], C.marble);
  }
}
/** One of the two side pavilions, two storeys, and its covered bridge to the great pavilion. e: -1 west, 1 east. */
function sidePavilion(out, e, x, z, detail) {
  const f = frame(x, z, 0),
    w = 4.15,
    at = [marks(w, [2.4, 3.2, 2.4]), marks(w, [2.4, 3.2, 2.4])],
    y0 = 0.9;
  platform(out, f, [-w - 0.8, -w - 0.8, w + 0.8, w + 0.8], y0, detail, C);
  body(out, f, w, w, y0, detail ? 5.2 : 6.9, at, [['window', 'leaf', 'window'], 'wall', 'wall', 'wall'], detail, C, { dado: 1, leaves: 2 });
  beams(out, f, w, w, [5.2, 6.2, 6.85], 0.75, detail, at, C, { two: false, step: 2 });
  const o = { c: C, gap: 0.84, hip: 0.28, rafters: 0.95, beasts: 2, ridge: 0.5, horn: 1.0, thick: 0.3 };
  skirtRoof(out, f, skirt({ hx: 5.8, hz: 5.75, tx: 4.05, tz: 4.05, yE: 7.05, yT: 8.1, lift: 0.55 }), detail, { ...o, wall: [w + 0.7, w + 0.7, 6.83] });
  const u = 4.0,
    top = 9.85,
    A = [marks(u, [1, 2.8, 1]), marks(u, [1, 2.8, 1])];
  body(out, f, 3.85, 3.85, 7.9, 9.05, A, ['', '', '', ''], 0, { ...C, wood: C.green });
  balcony(out, f, 4.6, 4.6, 8.95, top, detail, C, { gaps: { [e < 0 ? 1 : 3]: [2.7, 6.5] } });
  body(out, f, 2.8, 2.8, top, detail ? 12.75 : 13.6, [marks(2.8, [1]), marks(2.8, [1])], [['leaf'], ['leaf'], ['leaf'], ['leaf']], detail, { ...C, gilt: null }, { posts: false, leaves: 6 });
  if (detail > 1) box(out, 'paint', f, [-u, 12.75, -u], [u, 12.79, u], C.under, { bottom: true, top: false });
  colonnade(out, f, u, u, top, 12.75, A, detail, C, { r: 0.17, base: null, corbelAt: { h: 0.26, r: 0.45 } });
  beams(out, f, u, u, [12.75, 13.35, 13.75], 0.55, detail, A, C, { two: false, step: 2 });
  topRoof(out, f, { hx: 5.5, hz: 5.5, yE: 13.9, yR: 17.3, gv: 3.7, sag: 0.34, lift: 0.7, swing: 0.2 }, detail, { ...o, wall: [u + 0.5, u + 0.5, 13.73] });
  // The bridge, on a painted beam.
  const x0 = Math.min(x - e * 4.1, 0.9 + e * 12.9),
    x1 = Math.max(x - e * 4.1, 0.9 + e * 12.9),
    L = (x1 - x0) / 2,
    g = frame((x0 + x1) / 2, z + (e < 0 ? 0 : 0.1), 0);
  box(out, 'paint', g, [-L, 8.9, -2.1], [L, top, 2.1], C.fascia, { bottom: true });
  if (detail) box(out, 'paint', g, [-L, 8.0, -1.75], [L, 8.92, 1.75], C.blue, { bottom: true, top: false });
  for (const S of [side(g, [-L, 2.1], [L, 2.1]), side(g, [L, -2.1], [-L, -2.1])]) {
    if (detail < 2) {
      if (detail) flat(out, 'paint', S, 0, 2 * L, top, 12.3, -0.3, C.wood);
      continue;
    }
    flat(out, 'paint', S, 0, 2 * L, top, 12.3, -0.9, C.wood);
    flat(out, 'dark', S, 0.4, 2 * L - 0.4, 10.7, 11.8, -0.87, C.pane);
    slab(out, 'paint', S, 0, 2 * L, 10.5, 10.6, -0.2, -0.1, C.wood, { ends: false });
    slab(out, 'paint', S, 0, 2 * L, 11.9, 12.35, -0.15, 0.02, C.green, { ends: false });
    flat(out, 'paint', S, 0, 2 * L, 9.05, 9.65, 0.04, C.cloud);
    if (detail === 3) flat(out, 'paint', S, L * 0.4, L * 1.6, 8.25, 8.7, -0.32, C.gold);
    for (let i = 0; i <= 3; i++) slab(out, 'paint', S, 0.15 + ((2 * L - 0.3) * i) / 3 - 0.1, 0.15 + ((2 * L - 0.3) * i) / 3 + 0.1, top, 11.95, -0.22, -0.02, C.column, { bottom: false, top: false });
    if (detail === 3) for (let i = 1; i < 16; i++) flat(out, 'paint', S, (i / 16) * 2 * L - 0.04, (i / 16) * 2 * L + 0.04, top, 10.55, -0.12, C.green);
  }
  roof(out, g, shape({ hx: L, hz: 2.95, yE: 12.45, yR: 13.7, tx: L, gable: 1, gv: L, sag: 0.25, lift: 0 }), detail, { ...o, ridge: 0.3, horn: 0.3, rafters: 0, wall: [L, 2.1, 12.33], thick: 0.22 });
}

function build(out, detail) {
  gateHall(out, detail);
  stelePavilion(out, detail);
  mainHall(out, detail);
  yongyou(out, detail);
  wheelHall(out, detail);
  greatPavilion(out, detail);
  sidePavilion(out, -1, -24.3, -34.4, detail);
  sidePavilion(out, 1, 25.05, -35.0, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'tile', 'paint', 'dark', 'gilt'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);

/**
 * Beijing Temple of Confucius (Kong Miao): the Hall of Great Accomplishment (Dacheng Hall) with its double-eaved hipped
 * roof, the Dacheng Gate and the street gate (Xianshi Gate) south of it on the axis, and the eleven stele pavilions of the
 * main court.
 *
 * Frame (footprint.json): origin in the middle of the Dacheng Hall, +Z along the axis to the south; Y = 0 is the level of
 * the courts. Eaves and terraces follow the mapped outlines. Published: bays and roof forms. Heights are measured in
 * frontal photographs. palace.mjs, terrace.mjs, hall.mjs and wa.mjs hold the parts.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { bayWall, columns, roof, shape } from './hall.mjs';
import { beams, board, body, colonnade, marks, platform, skirt, skirtRoof, steps, topRoof } from './palace.mjs';
import { rail, stair } from './terrace.mjs';
import { around, box, flat, frame, patch, pick, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.5 },
  stone: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

/** The great hall: orange tiles, bright red joinery with gilt fittings, beams faded to grey green. */
const H = {
  tile: rgb('b3794c'),
  rib: rgb('c88d5c'),
  disc: rgb('d79a55'),
  edge: rgb('a0633a'),
  ridge: rgb('bf7f49'),
  horn: rgb('c07b43'),
  soffit: rgb('27443d'),
  board: rgb('9a2e24'),
  rafter: rgb('3a6a5c'),
  tip: rgb('b9b08a'),
  gable: rgb('a3392c'),
  barge: rgb('8f3126'),
  stud: rgb('cfa44c'),
  wall: rgb('b14a3b'),
  sill: rgb('cdc5b5'),
  wood: rgb('b5302a'),
  leaf: rgb('b8322a'),
  frame: rgb('a52a24'),
  lattice: rgb('c1574a'),
  pane: rgb('56302a'),
  deep: rgb('140e0c'),
  column: rgb('bb322a'),
  green: rgb('93a294'),
  blue: rgb('7f9a94'),
  pale: rgb('b4b9a6'),
  gold: rgb('a3a98f'),
  under: rgb('2b3f39'),
  marble: rgb('ddd7ca'),
  stone: rgb('8f8a80'),
  pave: rgb('a6a198'),
  carved: rgb('b3aa99'),
  frameGold: rgb('b3271f'),
  boardBlue: rgb('1f63b4'),
};
/** The gate and the pavilions: repainted beams of blue and green with gilt. */
const G = { ...H, tile: rgb('b98a52'), rib: rgb('cd9e61'), disc: rgb('dbaa5a'), edge: rgb('a9723a'), ridge: rgb('c38d4c'), horn: rgb('c98e45'), green: rgb('2f7a70'), blue: rgb('31589f'), pale: rgb('c5d0cf'), gold: rgb('c4a75c'), under: rgb('26404a'), flame: rgb('a5432d'), frameGold: rgb('c29a48'), boardBlue: rgb('22418e') };
/** The street gate: paler tiles, beams weathered to grey green, dark brackets. */
const X = { ...H, tile: rgb('b39a68'), rib: rgb('c9b07c'), disc: rgb('d0b37a'), edge: rgb('a07f4c'), ridge: rgb('c0a46a'), horn: rgb('c3a25c'), green: rgb('8f9b84'), blue: rgb('77907f'), gold: rgb('9da087'), pale: rgb('a9b09a'), under: rgb('22332f'), gable: rgb('8c3c30') };
const PAVILION = { ...G, tile: rgb('bb8245'), rib: rgb('cf9752'), ridge: rgb('c98740'), horn: rgb('d09340'), wall: rgb('b9503f') };
const YELLOW = rgb('c9a45a'),
  GILT = rgb('d0a243'),
  GREY = rgb('8a8b88'),
  BLOCK = rgb('a9a498');

/** A rail along x at depth z from a to b, open at each [x, half]; `out` side is +z, or -z when `back`. */
function railRun(out, f, a, b, z, y, gaps, detail, c, back = false) {
  let from = a;
  const runs = [];
  for (const [x, half] of gaps) {
    runs.push([from, x - half - 0.18]);
    from = x + half + 0.18;
  }
  runs.push([from, b]);
  for (const [p, q] of runs) rail(out, f, [back ? q : p, z, y], [back ? p : q, z, y], detail, c, { gap: 1.6 });
}
/** The brick base of a hall with its stone edge. At a distance only the block. */
function base(out, f, hx, hz, y, detail, c) {
  if (detail < 1) box(out, 'stone', f, [-hx, -1.6, -hz], [hx, y, hz], c.stone, { topColor: c.pave });
  else platform(out, f, [-hx, -hz, hx, hz], y, detail, c, { deep: 1.6, edge: 0.3 });
}

// --------------------------------------------------------------------------- the great hall

/** Strokes on a name board: S.q(u, y) of its lower middle, d how far it stands out, `lean` as board() has it. */
function strokes(out, S, u, y, h, d, list, color) {
  const P = (a, b) => S.q(u + a, y + b, d + 0.09 + (b / h) * 0.28);
  for (const [[a, b], [p, q], t] of list) {
    const l = Math.hypot(p - a, q - b),
      n = [(-(q - b) / l) * t, ((p - a) / l) * t],
      pts = [[a - n[0], b - n[1]], [p - n[0], q - n[1]], [p + n[0], q + n[1]], [a + n[0], b + n[1]]],
      turn = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[1][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[1][0]);
    if (turn < 0) pts.reverse();
    quad(out, 'paint', S.f, ...pts.map((k) => P(...k)), color);
  }
}
// 大, 成 (also under the gate) and 殿 / 門, each in a field of 1 by 1, strokes as line ends.
const GLYPH = {
  da: [[-0.42, 0.62, 0.42, 0.66], [0, 0.98, 0, 0.62], [0, 0.62, -0.42, 0.05], [0, 0.62, 0.42, 0.05]],
  cheng: [[-0.4, 0.74, 0.36, 0.76], [-0.36, 0.74, -0.44, 0.04], [-0.36, 0.5, -0.08, 0.5], [-0.1, 0.5, -0.12, 0.2], [0.02, 0.98, 0.42, 0.06], [0.34, 0.5, 0.0, 0.12], [0.2, 0.96, 0.32, 0.88]],
  dian: [[-0.42, 0.92, -0.02, 0.92], [-0.4, 0.92, -0.46, 0.06], [-0.36, 0.72, -0.02, 0.72], [-0.02, 0.92, -0.02, 0.72], [-0.36, 0.44, 0.0, 0.44], [-0.27, 0.6, -0.27, 0.28], [-0.1, 0.6, -0.1, 0.28], [-0.38, 0.27, 0.02, 0.27], [0.12, 0.92, 0.36, 0.92], [0.14, 0.92, 0.08, 0.6], [0.34, 0.92, 0.36, 0.62], [0.08, 0.46, 0.36, 0.46], [0.36, 0.46, 0.04, 0.05], [0.12, 0.42, 0.42, 0.05]],
  men: [[-0.4, 0.95, -0.4, 0.04], [0.4, 0.95, 0.4, 0.04], [-0.4, 0.95, -0.08, 0.95], [0.08, 0.95, 0.4, 0.95], [-0.08, 0.95, -0.08, 0.56], [0.08, 0.95, 0.08, 0.56], [-0.4, 0.76, -0.08, 0.76], [0.08, 0.76, 0.4, 0.76], [-0.4, 0.57, -0.08, 0.57], [0.08, 0.57, 0.4, 0.57]],
};
const glyphs = (names, x, top, size, gap, t) => names.flatMap((n, i) => GLYPH[n].map(([a, b, p, q]) => [[x + a * size, top - (i + 1) * size - i * gap + b * size], [x + p * size, top - (i + 1) * size - i * gap + q * size], t]));

/** Gilt fittings on the leaves of a bay: strips at the lattice's foot and at the panel, and a cloud on each panel. */
function gilding(out, S, a, b, y0, y1, door) {
  const p = a + 0.36,
    w = (b - a - 0.72) / 4,
    v0 = door ? y0 + 0.16 : y0 + 1.16,
    low = door ? v0 + (y1 - 0.14 - v0) * 0.42 : v0;
  for (let j = 0; j < 4; j++) {
    const [u, v] = [p + w * j + 0.07, p + w * (j + 1) - 0.07];
    flat(out, 'paint', S, u, v, low + 0.0, low + 0.09, 0.06, GILT);
    flat(out, 'paint', S, u, v, y1 - 0.26, y1 - 0.18, 0.06, GILT);
    if (!door) continue;
    flat(out, 'paint', S, u, v, low - 0.32, low - 0.24, 0.06, GILT);
    flat(out, 'paint', S, u, v, v0 + 0.1, v0 + 0.18, 0.06, GILT);
    const [m, c] = [(u + v) / 2, (v0 + low) / 2 - 0.08],
      r = (v - u) * 0.36;
    quad(out, 'paint', S.f, S.q(m - r, c, 0.05), S.q(m, c - r * 1.5, 0.05), S.q(m + r, c, 0.05), S.q(m, c + r * 1.5, 0.05), GILT);
    quad(out, 'paint', S.f, S.q(m - r * 0.62, c, 0.065), S.q(m, c - r * 0.95, 0.065), S.q(m + r * 0.62, c, 0.065), S.q(m, c + r * 0.95, 0.065), H.leaf);
  }
}
function dacheng(out, detail) {
  const f = frame(0, 0, 0),
    [W, D] = [20.4, 12.6],
    F = 2.5,
    [tx, tz] = [22.9, 15.45],
    at = [marks(W, [2.5, 4.9, 5.1, 5.1, 5.7, 5.1, 5.1, 4.9, 2.5]), marks(D, [2.5, 6.7, 6.8, 6.7, 2.5])],
    head = 7.05,
    [w, l, p] = ['window', 'leaf', 'wall'],
    front = [w, w, w, l, 'open', l, w, w, w];
  base(out, f, tx, tz, F, detail, H);
  if (detail < 2) body(out, f, W, D, F, detail ? head : 9.0, at, [front, p, [], p], detail, H);
  else {
    body(out, f, W, D, F, head, at, [front, p, [p, p, p, p, l, p, p, p, p], p], detail, H, { posts: false, sill: 1.0, leaves: 4 });
    const S = around(f, W, D);
    for (const k of [0, 2]) columns(out, S[k], at[0], F, head, 0.36, detail, H.column, { base: H.marble });
    if (detail > 2) front.forEach((k, i) => k !== 'open' && gilding(out, S[0], at[0][i], at[0][i + 1], F, head, k === l));
  }
  beams(out, f, W, D, [head, 8.1, 8.95], 2.0, detail, at, H, { step: 1.5 });
  const o = { c: H, gap: 0.6, ridge: 0.7, hip: 0.44, horn: 2.35, rafters: 0.74, beasts: 6, thick: 0.42, band: 0.45, cols: pick(detail, 1, 2, 4, 6) };
  skirtRoof(out, f, skirt({ hx: 23.3, hz: 15.5, tx: 18.0, tz: 10.2, yE: 9.2, yT: 11.45, lift: 0.6, swing: 0.25 }), detail, { ...o, wall: [W + 1.95, D + 1.95, 8.92] });
  const [U, V] = [17.9, 10.1],
    up = [marks(U, [4.9, 5.1, 5.1, 5.7, 5.1, 5.1, 4.9]), marks(V, [6.7, 6.8, 6.7])];
  if (detail) around(f, U, V).forEach((S) => flat(out, 'paint', S, 0, S.length, 11.1, 12.15, 0, H.under));
  else body(out, f, U, V, 11, 13.8, up, ['', '', '', ''], 0, { ...H, wood: H.green });
  beams(out, f, U, V, [12.1, 13.05, 13.75], 1.9, detail, up, H, { two: false, step: 1.5 });
  roof(out, f, { ...shape({ hx: 20.9, hz: 13.1, yE: 14.1, yR: 23.5, tx: 9.8, sag: 0.3, lift: 0.65, swing: 0.25 }), fine: true }, detail, { ...o, ridge: 0.8, horn: 2.6, wall: [U + 1.85, V + 1.85, 13.72] });
  // Boards: 大成殿 between the eaves, 万世师表 under the lower one.
  const A = around(f, U, V)[0],
    B = around(f, W, D)[0];
  board(out, A, U, 11.5, 1.85, 2.45, 1.75, detail, H);
  board(out, B, W, 7.0, 4.2, 1.75, 1.7, detail, { ...H, frameGold: rgb('a98a55') });
  if (detail > 2) {
    strokes(out, A, U, 11.5, 2.45, 1.75, glyphs(['da', 'cheng', 'dian'], 0, 2.2, 0.62, 0.06, 0.035), GILT);
    // 表 师 世 万 from left to right (read from the right), each as a few strokes.
    const four = [
      [[-0.4, 0.8, 0.4, 0.8], [-0.34, 0.62, 0.34, 0.62], [-0.45, 0.44, 0.45, 0.44], [0, 0.98, 0, 0.44], [0, 0.44, -0.45, 0.1], [-0.12, 0.36, -0.12, 0.02], [0.02, 0.4, 0.45, 0.04], [0.36, 0.34, 0.14, 0.2]],
      [[-0.3, 0.98, -0.38, 0.84], [-0.42, 0.84, -0.42, 0.06], [-0.42, 0.84, -0.12, 0.84], [-0.12, 0.84, -0.12, 0.56], [-0.42, 0.56, -0.12, 0.56], [-0.42, 0.36, -0.1, 0.36], [-0.1, 0.36, -0.1, 0.08], [-0.42, 0.08, -0.1, 0.08], [0, 0.88, 0.46, 0.88], [0.06, 0.66, 0.06, 0.2], [0.06, 0.66, 0.42, 0.66], [0.42, 0.66, 0.42, 0.22], [0.24, 0.88, 0.24, 0.0]],
      [[-0.46, 0.62, 0.46, 0.66], [-0.26, 0.9, -0.26, 0.1], [0.0, 0.95, 0.0, 0.34], [0.24, 0.92, 0.24, 0.34], [0, 0.34, 0.24, 0.34], [-0.26, 0.1, 0.42, 0.1]],
      [[-0.42, 0.86, 0.42, 0.86], [-0.16, 0.98, -0.16, 0.76], [0.16, 0.98, 0.16, 0.76], [-0.28, 0.7, 0.28, 0.7], [-0.28, 0.7, -0.28, 0.44], [0.28, 0.7, 0.28, 0.44], [-0.28, 0.57, 0.28, 0.57], [-0.28, 0.44, 0.28, 0.44], [0, 0.7, 0, 0.14], [-0.38, 0.32, 0.38, 0.32], [-0.38, 0.32, -0.38, 0.02], [0.38, 0.32, 0.38, 0.02]],
    ];
    strokes(out, B, W, 7.0, 1.75, 1.7, four.flatMap((g, i) => g.map(([a, b, p2, q]) => [[(i - 1.5) * 0.92 + a * 0.72, 0.5 + b * 0.78], [(i - 1.5) * 0.92 + p2 * 0.72, 0.5 + q * 0.78], 0.036])), GILT);
  }
  // Rails, and the flight with its carved ramp.
  const [rx, rz] = [tx - 0.25, tz - 0.25];
  if (detail) {
    railRun(out, f, -rx, rx, rz, F, [[0, 3.0]], detail, H);
    for (const s of [1, -1]) {
      // The galleries join at the middle of each end.
      for (const [a, b] of [[rz, 5.0], [-6.6, -rz]]) rail(out, f, s > 0 ? [rx, a, F] : [-rx, b, F], s > 0 ? [rx, b, F] : [-rx, a, F], detail, H, { gap: 1.6, first: s > 0 ? a !== rz : true, last: s > 0 ? true : a !== rz });
    }
    stair(out, f, 0, 3.0, tz, F, 0, detail, H, { run: 0.33, rise: 0.156, ramp: 1.15 });
  }
}

// --------------------------------------------------------------------------- the gates

/** Double-leaf red doors in a wall of boards between columns, on both faces of a door wall at depth z. */
function doorWall(out, f, half, z, y0, y1, list, open, detail, c, { h = 3.4 } = {}) {
  for (const s of [1, -1]) {
    const S = s > 0 ? side(f, [-half, z + 0.16], [half, z + 0.16]) : side(f, [half, z - 0.16], [-half, z - 0.16]),
      L = s > 0 ? list : [...list].reverse().map((u) => 2 * half - u),
      n = L.length - 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [L[i], L[i + 1]],
        kind = open(s > 0 ? i : n - 1 - i);
      if (kind === 'wall') flat(out, 'plaster', S, a, b, y0, y1, 0, c.wall);
      else if (detail < 2) {
        flat(out, 'paint', S, a, b, y0, y1, 0, c.leaf);
        if (kind === 'open') flat(out, 'dark', S, a + (b - a) * 0.28, b - (b - a) * 0.28, y0, y0 + h, 0.05, c.deep);
      } else if (kind === 'plank') bayWall(out, S, [a, b], ['plank'], y0, y1, detail, { ...c, nail: GILT }, { post: 0.5, head: h, frame: 0.18 });
      else {
        // The middle bay: a way through, with its leaves folded back against the frame.
        const m = (a + b) / 2,
          w = (b - a) * 0.27;
        for (const [p, q] of [[a, m - w], [m + w, b]]) flat(out, 'paint', S, p, q, y0, y1, 0, c.leaf);
        flat(out, 'paint', S, m - w, m + w, y0 + h, y1, 0, c.leaf);
        for (const [p, q] of [[m - w - 0.2, m - w], [m + w, m + w + 0.2]]) slab(out, 'paint', S, p, q, y0, y0 + h + 0.2, -0.17, 0.1, c.frame, { bottom: false });
        slab(out, 'paint', S, m - w - 0.2, m + w + 0.2, y0 + h, y0 + h + 0.2, -0.17, 0.1, c.frame);
      }
    }
  }
}
function dachengGate(out, detail) {
  const f = frame(-0.57, 100.94, 0),
    [tx, tz] = [14.6, 7.85],
    [W, D] = [12.2, 5.45],
    F = 1.65,
    [head, top] = [6.85, 7.7],
    at = [marks(W, [4.7, 4.85, 5.1, 4.85, 4.7]), marks(D, [1, 1])],
    flights = [[-6.2, 1.75], [0, 1.75], [6.2, 1.75]];
  base(out, f, tx, tz, F, detail, G);
  if (detail < 1) body(out, f, W, D, F, 8.5, at, ['', 'wall', '', 'wall'], 0, G);
  else {
    for (const s of [1, -1]) {
      railRun(out, f, -tx + 0.25, tx - 0.25, s * (tz - 0.25), F, flights, detail, G, s < 0);
      for (const [x, h] of flights) stair(out, f, x, h, s * tz, F, 0, detail, G, { run: 0.41, rise: 0.127, ramp: x ? h : 0.62, facing: s });
      // The end walls: red outside, yellow over a grey dado inside.
      const X0 = s * (W - 0.7),
        I = s > 0 ? side(f, [X0, -D + 0.1], [X0, D - 0.1]) : side(f, [X0, D - 0.1], [X0, -D + 0.1]);
      box(out, 'plaster', f, [s > 0 ? W - 0.68 : -W - 0.12, F, -D + 0.1], [s > 0 ? W + 0.12 : -W + 0.68, head, D - 0.1], G.wall, { top: false });
      flat(out, 'stone', I, 0, 2 * D - 0.2, F, F + 1.35, 0.02, GREY);
      flat(out, 'plaster', I, 0, 2 * D - 0.2, F + 1.35, head, 0, YELLOW);
    }
    doorWall(out, f, W - 0.68, 0, F, head, at[0].map((u) => Math.max(0, Math.min(2 * W - 1.36, u - 0.68))), (i) => ['wall', 'plank', 'open', 'plank', 'wall'][i], detail, { ...G, wall: G.leaf }, { h: 3.4 });
    box(out, 'paint', f, [-W, head, -D], [W, head + 0.05, D], G.under, { bottom: true, top: false });
    colonnade(out, f, W, D, F, head, at, detail, G, { r: 0.33, sides: [0, 2], base: G.marble, corbel: GILT, corbelAt: { r: 1.35, h: 0.55 } });
  }
  beams(out, f, W, D, [head - 0.02, top, 8.45], 2.05, detail, at, G, { step: 1.45, two: false });
  roof(out, f, { ...shape({ hx: 14.7, hz: 7.8, yE: 8.7, yR: 13.5, tx: 8.4, sag: 0.32, lift: 0.55, swing: 0.2 }), fine: true }, detail, { c: G, gap: 0.55, ridge: 0.62, hip: 0.38, horn: 1.75, rafters: 0.6, beasts: 5, thick: 0.38, cols: pick(detail, 1, 2, 2, 6), wall: [W + 2, D + 2, 8.42] });
  const S = around(f, W, D)[0];
  board(out, S, W, 5.6, 1.35, 1.95, 0.2, detail, G);
  if (detail > 2) strokes(out, S, W, 5.6, 1.95, 0.2, glyphs(['da', 'cheng', 'men'], 0, 1.72, 0.48, 0.03, 0.028), GILT);
}
function xianshiGate(out, detail) {
  const f = frame(-0.12, 150.5, 0),
    [W, D] = [6.4, 3.35],
    F = 0.3,
    [head, top] = [4.4, 5.05],
    at = [marks(W, [3.95, 4.85, 3.95]), marks(D, [1, 1])];
  base(out, f, 7.55, 4.55, F, detail, { ...X, stone: X.marble });
  // The paved slope down to the street.
  const [r0, r1] = [4.5, 7.4];
  quad(out, 'stone', f, [-6.9, 0.02, r1], [6.9, 0.02, r1], [6.9, F, r0], [-6.9, F, r0], X.pave);
  for (const s of [1, -1]) patch(out, 'stone', f, ...(s > 0 ? [[6.9, -0.3, r1], [6.9, -0.3, r0], [6.9, F, r0], [6.9, 0.02, r1]] : [[-6.9, -0.3, r0], [-6.9, -0.3, r1], [-6.9, 0.02, r1], [-6.9, F, r0]]), X.stone);
  quad(out, 'stone', f, [-6.9, -0.3, r1], [6.9, -0.3, r1], [6.9, 0.02, r1], [-6.9, 0.02, r1], X.stone);
  if (detail < 1) body(out, f, W + 0.9, D, F, 5.9, at, ['', 'wall', '', 'wall'], 0, X);
  else {
    for (const s of [1, -1]) {
      // End walls between piers of cut stone, yellow over grey inside.
      const o = s * (W + 1.05),
        i = s * (W + 0.1);
      // The wall stops short of the piers' inner face, which the flats below cover: two faces in one plane would open a slit.
      const n = i + s * 0.1;
      box(out, 'plaster', f, [Math.min(o - s * 0.05, n), F, -D + 0.3], [Math.max(o - s * 0.05, n), 4.5, D - 0.3], X.wall);
      for (const e of [1, -1]) {
        const [a, b] = e > 0 ? [D - 0.35, D + 0.42] : [-D - 0.42, -D + 0.35];
        box(out, 'stone', f, [Math.min(o, i), F, a], [Math.max(o, i), 4.0, b], BLOCK, { top: false });
        // The pier's sloping cap.
        const [p, q] = [Math.min(o, i), Math.max(o, i)];
        for (const [z, y] of [e > 0 ? [b, a] : [a, b]]) {
          patch(out, 'stone', f, [p, 4.0, z], [q, 4.0, z], [q, 4.35, y], [p, 4.35, y], GREY);
          patch(out, 'stone', f, [q, 4.0, z], [q, 4.0, y], [q, 4.35, y], [q, 4.35, y], GREY);
          patch(out, 'stone', f, [p, 4.0, y], [p, 4.0, z], [p, 4.35, y], [p, 4.35, y], GREY);
          patch(out, 'stone', f, [q, 4.0, y], [p, 4.0, y], [p, 4.35, y], [q, 4.35, y], GREY);
        }
      }
      const I = s > 0 ? side(f, [i, -D], [i, D]) : side(f, [i, D], [i, -D]);
      flat(out, 'stone', I, 0, 2 * D, F, F + 1.1, 0.03, GREY);
      flat(out, 'plaster', I, 0, 2 * D, F + 1.1, head, 0.01, YELLOW);
    }
    doorWall(out, f, W + 0.1, 0, F, head, at[0].map((u, i) => u + [0, 0.1, 0.1, 0.2][i]), (i) => ['plank', 'open', 'plank'][i], detail, X, { h: 3.0 });
    box(out, 'paint', f, [-W - 0.1, head, -D], [W + 0.1, head + 0.05, D], X.under, { bottom: true, top: false });
    colonnade(out, f, W, D, F, head, at, detail, X, { r: 0.27, sides: [0, 2], base: X.marble, corbel: X.gold, corbelAt: { r: 0.95, h: 0.42 } });
  }
  beams(out, f, W, D, [head - 0.02, top, 5.95], 1.75, detail, at, X, { step: 1.65, two: false });
  topRoof(out, f, { hx: 8.35, hz: 5.45, yE: 6.2, yR: 9.3, gv: 5.5, sag: 0.3, lift: 0.5, swing: 0.25 }, detail, { c: X, gap: 0.42, ridge: 0.5, hip: 0.3, horn: 1.2, rafters: 0.5, beasts: 4, thick: 0.32, wall: [W + 1.7, D + 1.7, 5.92] });
}

// --------------------------------------------------------------------------- the stele pavilions

/** Eleven pavilions as [x, z, half eave along x, half eave along z], after the map. */
const PAVILIONS = [
  [22.23, 41.74, 5.5, 4.5],
  [34.5, 42.05, 4.8, 4.5],
  [22.34, 59.38, 5.4, 5.0],
  [35.04, 59.6, 4.5, 5.0],
  [22.41, 79.2, 5.5, 5.5],
  [35.35, 79.45, 4.5, 5.5],
  [-25.6, 40.0, 5.3, 5.1],
  [-38.4, 39.5, 4.9, 5.5],
  [-24.72, 59.6, 4.7, 4.75],
  [-38.1, 59.3, 5.0, 4.8],
  [-24.9, 75.85, 5.1, 5.5],
];
function pavilion(out, [x, z, ex, ez], detail) {
  // The ridge runs along the longer side; the frame turns so that it is always local x.
  const turned = ez > ex + 0.3,
    f = turned ? frame(x, z, 0, [1, 0]) : frame(x, z, 0),
    [hx, hz] = turned ? [ez, ex] : [ex, ez],
    [wx, wz] = [hx - 1.55, hz - 1.55],
    F = 0.6,
    c = PAVILION,
    a3 = (w) => marks(w, [1, 1.15, 1]),
    at = [a3(wx), a3(wz)];
  if (detail < 1) {
    // Seen from afar: walls, a skirt, a neck and a hipped top.
    const ring = (slot, [a, b, y], [p, q, v], color) => around(f, a, b).forEach((S, k) => {
      const T = around(f, p, q)[k];
      quad(out, slot, f, S.q(0, y, 0), S.q(S.length, y, 0), T.q(T.length, v, 0), T.q(0, v, 0), color);
    });
    const [ux, uz] = [wx - 0.85, wz - 0.85];
    ring('plaster', [wx, wz, -1.5], [wx, wz, 5.6], c.wall);
    ring('tile', [hx, hz, 5.6], [ux, uz, 7.0], c.tile);
    quad(out, 'paint', f, [-hx, 5.6, -hz], [hx, 5.6, -hz], [hx, 5.6, hz], [-hx, 5.6, hz], c.under);
    ring('paint', [ux, uz, 7.0], [ux, uz, 8.3], c.blue);
    const [e, g, r] = [ux + 1.45, uz + 1.45, (ux + 1.45) * 0.62];
    for (const s of [1, -1]) {
      quad(out, 'tile', f, [-s * e, 8.3, s * g], [s * e, 8.3, s * g], [s * r, 11.2, 0], [-s * r, 11.2, 0], c.tile);
      patch(out, 'tile', f, [s * e, 8.3, s * g], [s * e, 8.3, -s * g], [s * r, 11.2, 0], [s * r, 11.2, 0], c.tile);
    }
    quad(out, 'paint', f, [-e, 8.3, -g], [e, 8.3, -g], [e, 8.3, g], [-e, 8.3, g], c.under);
    return;
  }
  platform(out, f, [-wx - 0.65, -wz - 0.65, wx + 0.65, wz + 0.65], F, detail, { ...c, stone: BLOCK }, { deep: 1.5 });
  around(f, wx, wz).forEach((S, k) => {
    const L = S.length,
      [a, b] = [at[k % 2][1], at[k % 2][2]];
    if (detail < 2) {
      flat(out, 'plaster', S, 0, L, F, 4.95, 0, c.wall);
      flat(out, 'dark', S, a, b, F, 3.75, 0.05, c.deep);
      return;
    }
    // Battered masonry in the corners: a stone dado, red plaster, a sloping top.
    for (const [p, q, e] of [[0, a, 0], [b, L, 1]]) {
      const [lo, mid, hi] = [0.36, 0.3, 0.14],
        P = (v, d, end) => S.q(end ? (e ? q + d : q) : e ? p : p - d, v, d);
      quad(out, 'stone', f, P(F, lo, 0), P(F, lo, 1), P(1.65, mid, 1), P(1.65, mid, 0), c.marble);
      quad(out, 'plaster', f, P(1.65, mid, 0), P(1.65, mid, 1), P(3.95, hi, 1), P(3.95, hi, 0), c.wall);
      quad(out, 'stone', f, P(3.95, hi, 0), P(3.95, hi, 1), P(4.12, 0, 1), P(4.12, 0, 0), BLOCK);
      // The reveal beside the open bay.
      const u = e ? b : a,
        r = [S.q(u, F, lo), S.q(u, F, -0.7), S.q(u, 4.12, -0.7), S.q(u, 4.12, 0), S.q(u, 3.95, hi), S.q(u, 1.65, mid)];
      if (e) r.reverse();
      for (let i = 1; i + 1 < r.length; i++) patch(out, 'plaster', f, r[0], r[i], r[i + 1], r[i + 1], c.wall);
    }
    flat(out, 'dark', S, a - 0.6, b + 0.6, F, 4.15, -0.7, c.deep);
    slab(out, 'paint', S, a - 0.02, b + 0.02, 3.95, 4.3, -0.7, 0.05, c.frame, { ends: false, top: false });
    for (const [p, q] of [[0, a], [b, L]]) flat(out, 'paint', S, p, q, 4.1, 4.3, 0, c.under);
    if (detail < 3) return;
    for (const u of [a + 0.14, b - 0.14]) slab(out, 'paint', S, u - 0.14, u + 0.14, F, 3.95, -0.2, 0.08, c.column, { bottom: false, top: false });
    for (const v of [0.35, 1.45]) slab(out, 'paint', S, a + 0.28, b - 0.28, F + v - 0.05, F + v + 0.05, -0.12, 0, c.column, { ends: false });
    for (let i = 1; i < 9; i++) flat(out, 'paint', S, a + 0.28 + ((b - a - 0.56) * i) / 9 - 0.05, a + 0.28 + ((b - a - 0.56) * i) / 9 + 0.05, F + 0.05, F + 1.7, 0.01, c.column);
  });
  beams(out, f, wx, wz, [4.25, 5.0, 5.55], 1.0, detail, [marks(wx, [1, 1.15, 1]), marks(wz, [1, 1.15, 1])], c, { step: 2.1, two: false });
  const o = { wall: [wx + 0.95, wz + 0.95, 5.52], c, thick: 0.28, gap: detail > 2 ? 0.95 : 1.1, hip: 0.28, rafters: 1.6, beasts: 2, cols: pick(detail, 1, 1, 2, 4) },
    [ux, uz] = [wx - 0.85, wz - 0.85];
  skirtRoof(out, f, skirt({ hx, hz, tx: ux + 0.1, tz: uz + 0.1, yE: 5.75, yT: 6.95, lift: 0.45 }), detail, o);
  around(f, ux, uz).forEach((S) => flat(out, 'paint', S, 0, S.length, 6.8, 7.2, 0, c.under));
  beams(out, f, ux, uz, [7.15, 7.7, 8.25], 0.95, detail, [marks(ux, [1]), marks(uz, [1])], c, { step: 2.1, two: false });
  topRoof(out, f, { hx: ux + 1.45, hz: uz + 1.45, yE: 8.45, yR: 11.0, gv: (ux + 1.45) * 0.62, sag: 0.3, lift: 0.45, swing: 0.2 }, detail, { ...o, ridge: 0.38, horn: 0.95, wall: [ux + 0.9, uz + 0.9, 8.22] });
  // Steps to the middle court.
  if (detail > 1) {
    const g = x > 0 ? frame(x, z, 0, [-1, 0]) : frame(x, z, 0, [1, 0]);
    steps(out, g, [[0, 1.15]], ex - 0.9, F, 0, detail, { ...c, stone: BLOCK }, { wall: 0.25 });
  }
}

function build(out, detail) {
  dacheng(out, detail);
  dachengGate(out, detail);
  xianshiGate(out, detail);
  for (const p of PAVILIONS) pavilion(out, p, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'tile', 'paint', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);

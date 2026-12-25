/**
 * The Gaocheng Observatory (1276): a brick tower with a slot in its north face, two small rooms on top that carry the
 * bar whose shadow was measured, stairs winding up both sides inside a leaning outer wall, and the shadow ruler, 31.19 m
 * of stone running north from the slot.
 *
 * Frame (footprint.json): origin at the middle of the tower, +Z to the north along the ruler, +X to the west; Y = 0 is
 * the paving. Heights 9.46 m (tower) and 12.62 m (with the rooms) are published; the shape between was measured in four
 * photographs whose cameras were solved together with the mapped base of 16 x 16.5 m.
 * Everything but the roof is mirrored about the axis: parts are drawn for +X by `Pen`, which flips them for -X.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, frame, patch, pick, rgb } from './wa.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  coping: { slot: 'door', graph: 'stone_sandstone', roughness: 0.9 },
};

const CORE = rgb('9a8371'),
  SHELL = rgb('8c7a6a'),
  PARAPET = rgb('9b8c7d'),
  EAST = rgb('97836f'),
  WEST = rgb('b08a63'),
  INNER = rgb('9c8b74'),
  LEDGE = rgb('66564a'),
  COPING = rgb('96705f'),
  STEP = rgb('7b5a4d'),
  FLOOR = rgb('8f867a'),
  SLOT = rgb('75655a'),
  ROOF = rgb('6a5f55'),
  RIB = rgb('7f7367'),
  DISC = rgb('a79788'),
  RED = rgb('5a2d26'),
  BEAM = rgb('5b5049'),
  RULER = rgb('b4aca4'),
  GROOVE = rgb('5f5954'),
  PAVE = rgb('ada196');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const G = frame(0, 0, 0);
const TOP = 9.33,
  DEEP = -2;

// ------------------------------------------------------------------------------------- shape

const between = (list, h) => {
  let i = 0;
  while (i + 2 < list.length && h > list[i + 1][0]) i++;
  const [[a, p], [b, q]] = [list[i], list[i + 1]];
  return p + ((q - p) * (h - a)) / (b - a);
};
/** Half width of the tower at height h: the faces lean in and steepen towards the top. */
const CORE_AT = [[-2, 6.9], [0, 6.42], [3.05, 5.69], [5.14, 5.2], [7, 4.78], [TOP, 4.28]];
const core = (h) => between(CORE_AT, h);
/** Half width of the slot, and the plane of its back wall. */
const slot = (h) => 0.48 + 0.19 * Math.pow(Math.max(0, h) / TOP, 2);
const BACK = 2.35;
/** Half sizes of the outer wall at height h. */
const LEAN = 0.21,
  outX = (h) => 8.23 - LEAN * h,
  outZ = (h) => 8.43 - LEAN * h;

/** A steady number from 0 to 1 for the cell (i, j). */
const speck = (i, j) => ((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(i * j + 3, 83492791)) >>> 5) % 97 / 96;
/** A brick face as cells of slightly different brick: old, relaid and rain-darkened patches. */
function weathered(P, a, b, c, d, [nu, nv], color, seed) {
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
    at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v);
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const t = speck(i + seed * 13 + (P.s > 0 ? 40 : 0), j + seed * 5),
        k = 0.97 + 0.06 * t,
        warm = 1 + 0.035 * (speck(j + 3, i + seed * 7) - 0.5),
        tone = [color[0] * k * warm, color[1] * k, (color[2] * k) / warm];
      P.q('brick', at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv), tone);
    }
}

/** Draws for the +X half (s = 1) or its mirror image; `flat` maps points and keeps faces turned outward. */
function Pen(out, s) {
  const m = ([x, y, z]) => [s * x, y, z];
  return {
    s,
    q: (surface, a, b, c, d, color) => (s > 0 ? patch(out, surface, G, a, b, c, d, color) : patch(out, surface, G, m(b), m(a), m(d), m(c), color)),
    box: (surface, a, b, color, o) => box(out, surface, G, s > 0 ? a : [-b[0], a[1], a[2]], s > 0 ? b : [-a[0], b[1], b[2]], color, o),
    fan: (surface, pts, color) => fan(out, surface, (s > 0 ? pts : pts.map(m).reverse()), color),
  };
}

// ------------------------------------------------------------------------------------- the tower

function tower(out, detail) {
  const H = [[DEEP, TOP], [DEEP, 3.05, TOP], [DEEP, 0, 3.05, 7, TOP], [DEEP, 0, 3.05, 5.14, 7, TOP]][detail];
  for (const s of [-1, 1]) {
    const P = Pen(out, s);
    for (let i = 0; i + 1 < H.length; i++) {
      const [a, b] = [H[i], H[i + 1]],
        [p, q] = [core(a), core(b)],
        [u, v] = [slot(a), slot(b)];
      const n = (w) => (detail < 2 || i === 0 ? [1, 1] : detail < 3 ? [w, 2] : [Math.round(w * 1.7), Math.round((b - a) / 0.24)]);
      weathered(P, [u, a, p], [p, a, p], [q, b, q], [v, b, q], n(3), CORE, i);
      weathered(P, [p, a, p], [p, a, -p], [q, b, -q], [q, b, q], n(6), CORE, i + 9);
      weathered(P, [p, a, -p], [0, a, -p], [0, b, -q], [q, b, -q], n(3), CORE, i + 18);
      P.q('brick', [u, a, BACK], [u, a, p], [v, b, q], [v, b, BACK], SLOT);
      P.q('brick', [0, a, BACK], [u, a, BACK], [v, b, BACK], [0, b, BACK], SLOT);
    }
    P.q('stone', [0, 0, 6.42], [0.48, 0, 6.42], [0.48, 0, BACK], [0, 0, BACK], FLOOR);
    // The low wall that closes the top of the slot.
    P.q('brick', [0, TOP, BACK], [0.67, TOP, BACK], [0.67, 10.19, BACK], [0, 10.19, BACK], SLOT);
    P.q('coping', [0, 10.19, BACK], [0.67, 10.19, BACK], [0.67, 10.19, 1.95], [0, 10.19, 1.95], COPING);
    P.q('brick', [0.67, TOP, 1.95], [0, TOP, 1.95], [0, 10.19, 1.95], [0.67, 10.19, 1.95], INNER);
    // The platform on top.
    P.q('stone', [0, TOP, 1.95], [0.67, TOP, 1.95], [0.67, TOP, -4.28], [0, TOP, -4.28], FLOOR);
    P.q('stone', [0.67, TOP, 3.8], [4.2, TOP, 3.8], [4.2, TOP, -4.28], [0.67, TOP, -4.28], FLOOR);
    if (detail > 1) {
      // The string course round the top.
      const [y0, y1, e] = [TOP - 0.1, TOP + 0.02, 4.36];
      P.box('brick', [0.67, y0, 4.2], [e, y1, e], LEDGE, { bottom: true });
      P.box('brick', [4.2, y0, -e], [e, y1, 4.2], LEDGE, { bottom: true });
      P.box('brick', [0, y0, -e], [4.2, y1, -4.2], LEDGE, { bottom: true });
    }
    // Parapet walls on the other three sides, open in the middle of the south.
    const wall = (a, b) => {
      P.box('brick', [a[0], TOP, a[1]], [b[0], 10.18, b[1]], EAST, { top: detail < 2 });
      if (detail > 1) P.box('coping', [a[0] - 0.04, 10.18, a[1] - 0.04], [b[0] + 0.04, 10.32, b[1] + 0.04], COPING, { bottom: true });
    };
    wall([3.84, -3.84], [4.26, 1.56]);
    wall([1.2, -4.26], [4.26, -3.84]);
  }
}

// ------------------------------------------------------------------------------------- the outer wall and stairs

/**
 * Nodes along the outer wall, from the foot of the north stair round the corner and up to the middle of the south side:
 * side, place along it (null at a corner), height of the ledge, height of the parapet.
 */
const NODES = [
  ['n', 1.77, 0, 1.18], ['n', 2.14, 0, 1.2], ['n', 5.96, 2, 3.12], ['n', null, 2, 3.12],
  ['e', null, 2, 3.12], ['e', 5.95, 2, 3.12], ['e', -4.78, 7.95, 9.07], ['e', -99, 7.95, 9.07],
  ['s', null, 7.95, 9.07], ['s', 4.3, 7.95, 9.07], ['s', 1.75, TOP, 10.45], ['s', 0, TOP, 10.45],
];
function place([side, t], h, inset = 0) {
  if (side === 'n') return [t ?? outX(h) - inset, h, outZ(h) - inset];
  if (side === 's') return [t ?? outX(h) - inset, h, -outZ(h) + inset];
  return [outX(h) - inset, h, t === null ? outZ(h) - inset : t < -90 ? -outZ(h) + inset : t];
}
function shell(out, detail) {
  const THICK = 0.42;
  for (const s of [-1, 1]) {
    const P = Pen(out, s);
    for (let i = 0; i + 1 < NODES.length; i++) {
      const [A, B] = [NODES[i], NODES[i + 1]];
      if (A[0] !== B[0]) continue;
      const lift = (n, k, d = 0, inset = 0) => place(n, n[k] + d, inset);
      const wide = (from, to, inset) => [place(A, from[0], inset), place(B, from[1], inset), place(B, to[1], inset), place(A, to[0], inset)];
      if (detail < 1) { P.q('brick', ...wide([DEEP, DEEP], [A[3], B[3]], 0), SHELL); P.q('brick', ...wide([A[2], B[2]], [A[3], B[3]], THICK).reverse(), PARAPET); P.q('coping', lift(A, 3), lift(B, 3), lift(B, 3, 0, THICK), lift(A, 3, 0, THICK), COPING); continue; }
      weathered(P, ...wide([DEEP, DEEP], [A[2], B[2]], 0), pick(detail, [1, 1], [1, 1], [i === 5 ? 4 : 1, 6], [i === 5 ? 9 : 2, 20]), SHELL, i + 30);
      P.q('brick', ...wide([A[2], B[2]], [A[3], B[3]], 0), PARAPET);
      P.q('brick', ...wide([A[2] - 0.35, B[2] - 0.35], [A[3], B[3]], THICK).reverse(), PARAPET);
      if (detail < 2) { P.q('coping', lift(A, 3), lift(B, 3), lift(B, 3, 0, THICK), lift(A, 3, 0, THICK), COPING); continue; }
      // A coping of reddish stones, and the ledge under the parapet.
      const strip = (k, d0, d1, i0, i1, surface, color, bottom) => {
        const [a, b, c, d] = [lift(A, k, d0, i0), lift(B, k, d0, i0), lift(B, k, d1, i0), lift(A, k, d1, i0)],
          [e, f, g, h] = [lift(A, k, d0, i1), lift(B, k, d0, i1), lift(B, k, d1, i1), lift(A, k, d1, i1)];
        P.q(surface, a, b, c, d, color);
        P.q(surface, d, c, g, h, color);
        if (bottom) P.q(surface, e, f, b, a, color);
        if (k === 3) P.q(surface, f, e, h, g, color);
      };
      strip(3, -0.03, 0.12, -0.05, THICK + 0.05, 'coping', COPING, true);
      if (i) strip(2, -0.06, 0.05, -0.07, 0, 'brick', LEDGE, true);
    }
    // The foot of the parapet beside the first step.
    const n = NODES[0],
      ends = [place(n, DEEP, THICK), place(n, DEEP), place(n, n[3] + 0.1), place(n, n[3] + 0.1, THICK)];
    P.q('brick', ...ends, PARAPET);
    if (detail > 2) {
      // Stone spouts in the shape of animal heads.
      for (const [x, y, z, along] of [[6.95, 2.04, outZ(2.04), 0], [outX(8) + 0.02, 7.98, -5.9, 1], [4.9, 8.0, -outZ(8), 2]]) {
        // Neck, head and jaws, reaching out from the wall.
        for (const [r, y0, y1, d0, d1] of [[0.1, -0.1, 0.08, -0.1, 0.16], [0.13, -0.08, 0.15, 0.12, 0.3], [0.08, 0.02, 0.1, 0.28, 0.42], [0.07, -0.08, -0.03, 0.28, 0.38]]) {
          const c = along === 0 ? [[x - r, y + y0, z + d0], [x + r, y + y1, z + d1]] : along === 1 ? [[x + d0, y + y0, z - r], [x + d1, y + y1, z + r]] : [[x - r, y + y0, z - d1], [x + r, y + y1, z - d0]];
          P.box('stone', ...c, rgb('9c8a72'), { bottom: true });
        }
      }
    }
  }
  stairs(out, detail);
}
function stairs(out, detail) {
  const IN = 0.4;
  for (const s of [-1, 1]) {
    const P = Pen(out, s);
    // Cross-sections of the path: at height h, the two ends of a step at place t.
    const N = (t, h) => [[t, h, outZ(h) - IN], [t, h, core(h) - 0.02]],
      E = (t, h) => [[outX(h) - IN, h, t], [core(h) - 0.02, h, t]],
      S = (t, h) => [[t, h, -outZ(h) + IN], [t, h, -core(h) + 0.02]];
    const flight = (F, [t0, h0], [t1, h1], count) => {
      const n = pick(detail, 1, 1, Math.ceil(count / 2), count);
      if (n === 1) { const [a, b] = F(t0, h0), [c, d] = F(t1, h1); P.q('coping', a, c, d, b, STEP); return; }
      for (let i = 0; i < n; i++) {
        const [t, u] = [t0 + ((t1 - t0) * i) / n, t0 + ((t1 - t0) * (i + 1)) / n],
          [g, h] = [h0 + ((h1 - h0) * i) / n, h0 + ((h1 - h0) * (i + 1)) / n];
        const [a, b] = F(t, g),
          [c, d] = F(t, h),
          [e, f] = F(u, h);
        P.q('coping', b, a, c, d, STEP);
        P.q('coping', c, e, f, d, rgb('8d6a5b'));
      }
    };
    flight(N, [1.95, 0], [5.96, 2], 10);
    flight(E, [5.95, 2], [-4.78, 7.95], 28);
    flight(S, [4.3, 7.95], [1.75, TOP], 7);
    P.q('stone', [5.9, 2, outZ(2) - IN], [outX(2) - IN, 2, outZ(2) - IN], [outX(2) - IN, 2, 5.95], [5.9, 2, 5.95], FLOOR);
    P.q('stone', [4.3, 7.95, -4.5], [outX(7.95) - IN, 7.95, -4.5], [outX(7.95) - IN, 7.95, -outZ(7.95) + IN], [4.3, 7.95, -outZ(7.95) + IN], FLOOR);
    P.q('stone', [0, TOP, -4.2], [1.75, TOP, -4.2], [1.75, TOP, -outZ(TOP) + IN], [0, TOP, -outZ(TOP) + IN], FLOOR);
  }
}

// ------------------------------------------------------------------------------------- the rooms on top

const EAVE = 11.55,
  RIDGE = 12.5,
  NORTH = 4.2,
  SOUTH = 1.5,
  MID = 2.85;
/** The roof's section from the north eave over the rounded ridge to the south eave: [z, y]. */
const SECTION = [[4.44, EAVE], [3.95, 11.8], [3.5, 12.13], [3.14, 12.39], [MID, RIDGE], [2.56, 12.39], [2.2, 12.13], [1.75, 11.8], [1.26, EAVE]];
const roofAt = (z) => { const l = SECTION.map(([a, b]) => [a, b]).reverse(); return between(l, z); };

/** A wall square to the axis with an arched window: `z` its plane, `e` +1 facing north. */
function pierced(P, z, e, [x0, x1], [y0, y1], [c, r, sill, spring], color, detail) {
  const put = (surface, pts, col) => { const q = pts.map(([x, y]) => [x, y, z]); P.q(surface, ...(e > 0 ? q : [q[1], q[0], q[3], q[2]]), col); };
  put('brick', [[x0, y0], [x1, y0], [x1, sill], [x0, sill]], color);
  put('brick', [[x0, sill], [c - r, sill], [c - r, y1], [x0, y1]], color);
  put('brick', [[c + r, sill], [x1, sill], [x1, y1], [c + r, y1]], color);
  const n = pick(detail, 2, 2, 4, 8),
    arc = range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [c + r * Math.cos(a), spring + r * Math.sin(a)]; });
  for (let i = 0; i < n; i++) put('brick', [arc[i], arc[i + 1], [arc[i + 1][0], y1], [arc[i][0], y1]], color);
  return arc;
}
function rooms(out, detail) {
  for (const s of [-1, 1]) {
    const P = Pen(out, s),
      color = s > 0 ? WEST : EAST,
      win = [2.44, 0.285, 10.38, 11.13];
    if (detail < 2) {
      P.q('brick', [0.67, TOP, NORTH], [NORTH, TOP, NORTH], [NORTH, EAVE, NORTH], [0.67, EAVE, NORTH], color);
      if (detail) P.q('dark', [2.15, 10.38, NORTH + 0.02], [2.73, 10.38, NORTH + 0.02], [2.73, 11.3, NORTH + 0.02], [2.15, 11.3, NORTH + 0.02], rgb('453b34'));
    } else {
      const a = pierced(P, NORTH, 1, [0.67, NORTH], [TOP, EAVE + 0.02], win, color, detail);
      pierced(P, 3.72, -1, [1.24, 3.72], [TOP, 11.95], win, INNER, detail);
      // The reveal of the window.
      const rim = [[2.155, 10.38], ...a, [2.725, 10.38]];
      for (let i = 0; i < rim.length; i++) { const [p, q] = [rim[i], rim[(i + 1) % rim.length]]; P.q('brick', [p[0], p[1], NORTH], [p[0], p[1], 3.72], [q[0], q[1], 3.72], [q[0], q[1], NORTH], INNER); }
      if (detail > 2) {
        const w = a.map(([x, y]) => [win[0] + (x - win[0]) * 1.36, win[3] + (y - win[3]) * 1.36]);
        for (let i = 0; i + 1 < a.length; i++) P.q('brick', [...a[i], NORTH + 0.015], [...a[i + 1], NORTH + 0.015], [...w[i + 1], NORTH + 0.015], [...w[i], NORTH + 0.015], rgb('b7a48f'));
      }
    }
    // End walls and the walls along the slot, up into the gables; both faces of each.
    const side = (x, e, col, [z0, z1] = [SOUTH, NORTH], y0 = TOP) => {
      const zs = detail > 1 ? [z0, 1.75, 2.2, MID, 3.5, 3.95, z1].filter((z, i, l) => z >= z0 && z <= z1 && l.indexOf(z) === i) : [z0, MID, z1];
      for (let i = 0; i + 1 < zs.length; i++) {
        const [a, b] = [zs[i], zs[i + 1]],
          q = [[x, y0, b], [x, y0, a], [x, roofAt(a) - 0.05, a], [x, roofAt(b) - 0.05, b]];
        P.q('brick', ...(e > 0 ? q : [q[1], q[0], q[3], q[2]]), col);
      }
    };
    side(NORTH, 1, color);
    side(0.67, -1, color);
    if (detail > 1) {
      side(3.72, -1, INNER, [SOUTH, 3.72]);
      side(1.24, 1, INNER, [SOUTH, 3.72]);
      for (const [a, b] of [[0.67, 1.24], [3.72, NORTH]]) P.q('brick', [b, TOP, SOUTH], [a, TOP, SOUTH], [a, 11.62, SOUTH], [b, 11.62, SOUTH], INNER);
      // The small window in the wall of the slot where the bar rests.
      P.q('dark', [0.655, 10.44, 2.75], [0.655, 10.44, 3.52], [0.655, 11.02, 3.52], [0.655, 11.02, 2.75], rgb('2b211c'));
    } else P.q('dark', [3.72, TOP, SOUTH + 0.02], [1.24, TOP, SOUTH + 0.02], [1.24, EAVE, SOUTH + 0.02], [3.72, EAVE, SOUTH + 0.02], rgb('4a4038'));
    if (detail < 2) for (const [a, b] of [[0.67, 1.24], [3.72, NORTH]]) P.q('brick', [b, TOP, SOUTH], [a, TOP, SOUTH], [a, EAVE, SOUTH], [b, EAVE, SOUTH], INNER);
  }
  if (detail) {
    // The bar that casts the shadow, and the timber over the slot.
    box(out, 'dark', G, [-0.7, 10.31, 3.45], [0.7, 10.4, 3.54], rgb('3a3633'), { bottom: true });
    box(out, 'paint', G, [-1.0, 11.38, 3.95], [1.0, EAVE + 0.02, NORTH + 0.03], BEAM, { bottom: true });
  }
  roof(out, detail);
}
/** Tiles running over a rounded ridge; the middle bay has its north slope only. */
function roof(out, detail) {
  const whole = pick(detail, [0, 4, 8], [0, 2, 4, 6, 8], range(9), range(9)).map((i) => SECTION[i]),
    half = whole.filter(([z]) => z > MID - 0.4);
  const END = 4.32,
    CUT = 0.6,
    thick = 0.13;
  const strip = (x0, x1, sec) => {
    const q = (surface, a, b, c, d, color) => patch(out, surface, G, a, b, c, d, color);
    for (let i = 0; i + 1 < sec.length; i++) {
      const [[z0, y0], [z1, y1]] = [sec[i], sec[i + 1]];
      q('tile', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], ROOF);
      if (detail) q('paint', [x1, y0 - thick, z0], [x0, y0 - thick, z0], [x0, y1 - thick, z1], [x1, y1 - thick, z1], RED);
      if (detail) for (const [x, e] of [[x0, -1], [x1, 1]]) if (Math.abs(x) > 4 || z1 < MID - 0.1) { const p = [[x, y0 - thick, z0], [x, y1 - thick, z1], [x, y1, z1], [x, y0, z0]]; if (e < 0) p.reverse(); q('tile', ...p, ROOF); }
    }
    for (const [i, e] of [[0, 1], [sec.length - 1, -1]]) { const [z, y] = sec[i], p = [[x0, y - thick, z], [x1, y - thick, z], [x1, y, z], [x0, y, z]]; if (e < 0) p.reverse(); q('tile', ...p, ROOF); }
  };
  if (detail < 1) return strip(-END, END, whole);
  strip(-END, -CUT, whole);
  strip(CUT, END, whole);
  strip(-CUT, CUT, half);
  if (detail < 2) return;
  // Rows of round tiles with their end discs.
  const n = pick(detail, 0, 0, 15, 30),
    w = (2 * END) / n;
  for (const i of range(n)) {
    const x = -END + (i + 0.5) * w,
      sec = Math.abs(x) < CUT ? half : whole,
      r = w * 0.27,
      h = 0.085;
    for (let j = 0; j + 1 < sec.length; j++) {
      const [[z0, y0], [z1, y1]] = [sec[j], sec[j + 1]];
      patch(out, 'tile', G, [x - r, y0 - 0.01, z0], [x, y0 + h, z0], [x, y1 + h, z1], [x - r, y1 - 0.01, z1], RIB);
      patch(out, 'tile', G, [x, y0 + h, z0], [x + r, y0 - 0.01, z0], [x + r, y1 - 0.01, z1], [x, y1 + h, z1], RIB);
    }
    if (detail < 3) continue;
    for (const [k, e] of [[0, 1], [sec.length - 1, -1]]) {
      const [z, y] = sec[k],
        ring = range(6).map((j) => { const a = (j * Math.PI) / 3; return [x + Math.cos(a) * r, y - 0.02 + Math.sin(a) * r, z + e * 0.02]; });
      fan(out, 'tile', e > 0 ? ring : ring.reverse(), DISC);
      // Drip tiles between the rows, and the rafter ends under the south eave.
      const d = [[x + r, y, z + e * 0.015], [x + w / 2, y - 0.14, z + e * 0.015], [x + w - r, y, z + e * 0.015]];
      if (i + 1 < n) fan(out, 'tile', e > 0 ? d : d.reverse(), RIB);
      if (e < 0 && Math.abs(x) > 1.2 && Math.abs(x) < 3.8) box(out, 'paint', G, [x - 0.05, y - 0.24, 1.24], [x + 0.05, y - 0.13, 1.9], rgb('7a4338'), { bottom: true });
    }
  }
  // Brick copings along the verges with a small beast at each lower end.
  for (const s of [-1, 1]) {
    const P = Pen(out, s),
      top = SECTION.slice(detail > 2 ? 1 : 2, detail > 2 ? 8 : 7);
    for (let i = 0; i + 1 < top.length; i++) {
      const [[z0, y0], [z1, y1]] = [top[i], top[i + 1]],
        [a, b, h] = [4.02, 4.3, 0.2];
      P.q('brick', [b, y0 - 0.05, z0], [b, y1 - 0.05, z1], [b, y1 + h, z1], [b, y0 + h, z0], LEDGE);
      P.q('brick', [a, y1 - 0.05, z1], [a, y0 - 0.05, z0], [a, y0 + h, z0], [a, y1 + h, z1], LEDGE);
      P.q('brick', [a, y0 + h, z0], [b, y0 + h, z0], [b, y1 + h, z1], [a, y1 + h, z1], rgb('8b7f72'));
    }
    for (const e of [1, -1]) {
      const [z, y] = e > 0 ? top[0] : top.at(-1);
      P.box('brick', [4.04, y - 0.05, z - 0.12], [4.28, y + 0.36, z + 0.12], LEDGE);
      if (detail > 2) { P.box('brick', [4.08, y + 0.32, z - 0.1 + e * 0.06], [4.24, y + 0.52, z + 0.1 + e * 0.1], rgb('7a6d61')); P.box('brick', [4.1, y + 0.36, z + e * 0.16 - 0.08], [4.22, y + 0.46, z + e * 0.16 + 0.1], rgb('7a6d61'), { bottom: true }); }
    }
  }
}

// ------------------------------------------------------------------------------------- the shadow ruler

function ruler(out, detail) {
  const [z0, z1] = [3.4, 34.59];
  box(out, 'stone', G, [-2.7, -1, 6.3], [2.7, 0.03, 36.2], PAVE);
  if (detail < 2) return box(out, 'stone', G, [-0.29, -1, z0], [0.29, 0.6, z1], RULER);
  box(out, 'brick', G, [-0.265, -1, z0], [0.265, 0.38, z1], CORE, { top: false });
  box(out, 'stone', G, [-0.29, 0.38, z0], [0.29, 0.6, z1], RULER, { bottom: true });
  const line = (a, b, c, d) => patch(out, 'dark', G, [a, 0.604, d], [b, 0.604, d], [b, 0.604, c], [a, 0.604, c], GROOVE);
  for (const x of [-0.085, 0.085]) line(x - 0.013, x + 0.013, z0 + 0.3, 33.6);
  if (detail < 3) return;
  // Channels joined at the north end into a basin, the joints between the 36 stones, and lines in the paving.
  line(-0.098, 0.098, 33.58, 33.62);
  line(-0.013, 0.013, 33.62, 34.1);
  line(-0.2, 0.2, 34.1, 34.22);
  for (const i of range(35)) { const z = z0 + ((i + 1) * (z1 - z0)) / 36; line(-0.29, 0.29, z - 0.005, z + 0.005); }
  for (const s of [-1, 1]) patch(out, 'stone', G, [s * 1.1 - 0.05, 0.036, 36.1], [s * 1.1 + 0.05, 0.036, 36.1], [s * 1.1 + 0.05, 0.036, 8.6], [s * 1.1 - 0.05, 0.036, 8.6], rgb('8b8077'));
}

function build(out, detail) {
  tower(out, detail);
  shell(out, detail);
  rooms(out, detail);
  ruler(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'stone', 'coping', 'tile', 'paint', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);

/**
 * The Great Buddha Hall of Nanchan Temple (782), the oldest timber hall in China, on its platform with the terrace,
 * front and side steps and the two water vats before it.
 *
 * Frame (footprint.json): origin at the middle of the hall, +Z to the south, where it faces; Y = 0 is the ground of the
 * court. Three bays by three between columns 11.75 x 10 m, columns 3.84 m high, one bracket set on each column and none
 * between, a very low hip-and-gable roof 16.6 x 14.4 m over the eaves. Sizes are published figures, the mapped outline or
 * scaled from photographs. hall.mjs draws the roof, dougong.mjs the bracket sets.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { block, brackets } from './dougong.mjs';
import { columns, roof, shape } from './hall.mjs';
import { around, bar, box, flat, frame, lathe, patch, pick, quad, rgb, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  brick: { slot: 'door', graph: 'brick', roughness: 0.92 },
};

const REDWALL = rgb('a05a46'),
  FOOT = rgb('94675a'),
  BRICK = rgb('a08b78'),
  SIDE = rgb('8f8069'),
  CAP = rgb('cdbfa3'),
  PAVE = rgb('b9b0a0'),
  CREAM = rgb('cdb98e'),
  WOOD = rgb('7a4a38'),
  PANEL = rgb('865040'),
  LOW = rgb('5c4035'),
  POST = rgb('5e4a3e'),
  BEAM = rgb('6d5744'),
  PALE = rgb('cfc9bd'),
  DEEP = rgb('17120f'),
  VAT = rgb('6e6049');
const TILES = {
  tile: rgb('85827b'),
  rib: rgb('a5a199'),
  disc: rgb('8d8a83'),
  edge: rgb('6f6c66'),
  ridge: rgb('8b877f'),
  horn: rgb('a09b91'),
  soffit: rgb('4c3226'),
  board: rgb('643d2e'),
  rafter: rgb('6f4736'),
  tip: rgb('94674f'),
  gable: rgb('5a3a2c'),
  barge: rgb('6b4333'),
  verge: 0.5,
};
const TIMBER = { wood: rgb('664a39'), tip: rgb('83634b'), white: CREAM, dark: rgb('6a4d3b') };

const range = (n) => Array.from({ length: n }, (_, i) => i);
const G = frame(0, 0, 0);
const H = [5.875, 5.0],
  FLOOR = 0.9,
  TERRACE = 0.78,
  HEAD = FLOOR + 3.84,
  FRONT = [0, 3.38, 8.37, 11.75],
  END = [0, 3.3, 6.7, 10];

/** Sets of five steps: two arms out, a cross arm under the purlin, and the wedge-shaped end of the beam between them. */
const SETS = {
  column: {
    w: 0.17,
    h: 0.23,
    block: [0.46, 0.27],
    out: [[0.15, 0.46], [0.44, 0.86]],
    cross: [[0.15, 0.02, 0.5], [0.72, 0.84, 0.56]],
    beaks: [[0.2, 0.72, 1.24, 0.72]],
    corner: [],
  },
  ties: [0.42, 0.76],
  beams: [[1.03, 0.84]],
  h: 0.22,
  top: 1.25,
  wall: 1.72,
};

// ------------------------------------------------------------------------------------- roof ornaments

/** The ridge-end ornament: a bird-like head with its beak to the middle of the ridge and a ribbed crest at its back. */
function owlTail(out, f, [x, y, z], e, h, detail, color) {
  const w = 0.17,
    dark = rgb('77736c');
  const P = ([u, v], d) => [x + e * u * h, y + v * h, z + d];
  const face = (pts, col, k = 1) => {
    for (let i = 1; i + 1 < pts.length; i++)
      for (const s of [-1, 1]) {
        const t = [P(pts[0], s * w * k), P(pts[i], s * w * k), P(pts[i + 1], s * w * k)];
        if (s * e < 0) t.reverse();
        patch(out, 'tile', f, t[0], t[1], t[2], t[2], col);
      }
  };
  // Points run anticlockwise as seen from the front at the ornament on the right.
  const neck = [[[-0.21, -0.1], [0.23, -0.1]], [[-0.21, 0.3], [0.22, 0.34]], [[-0.08, 0.38], [0.26, 0.42]], [[-0.08, 0.46], [0.25, 0.56]], [[-0.14, 0.56], [0.2, 0.68]]],
    beak = [[-0.47, 0.7], [-0.29, 0.66], [-0.14, 0.56], [0.2, 0.68], [0.14, 0.76], [0.0, 0.85], [-0.12, 0.88], [-0.28, 0.85], [-0.41, 0.79]],
    crest = [[[0.24, 0.34], [0.52, 0.34]], [[0.25, 0.56], [0.48, 0.64]], [[0.2, 0.68], [0.36, 0.86]], [[0.1, 0.78], [0.1, 1.0]], [[-0.1, 0.87], [-0.13, 0.985]]];
  neck.slice(1).forEach((r, i) => { const q = neck[i]; face([q[0], q[1], r[1], r[0]], color); });
  face(beak, color);
  const n = pick(detail, 1, 1, 1, 4),
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  crest.slice(1).forEach((r, i) => {
    const q = crest[i];
    for (const j of range(n)) {
      const [a, b, m] = [j / n, (j + 1) / n, (j + 0.5) / n];
      face([mix(q[0], r[0], a), mix(q[1], r[1], a), mix(q[1], r[1], m), mix(q[0], r[0], m)], color);
      face([mix(q[0], r[0], m), mix(q[1], r[1], m), mix(q[1], r[1], b), mix(q[0], r[0], b)], dark);
    }
  });
  // The rim all round.
  const rim = [...neck.map((r) => r[0]), ...beak.slice(1, 2), beak[0], ...beak.slice(6).reverse(), crest[4][0], ...crest.map((r) => r[1]).reverse(), crest[0][0], ...neck.slice(0, 2).map((r) => r[1]).reverse()];
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % rim.length],
      t = [P(p, -w), P(p, w), P(q, w), P(q, -w)];
    if (e < 0) t.reverse();
    quad(out, 'tile', f, ...t, color);
  });
}

// ------------------------------------------------------------------------------------- walls

/** A timber panel sunk between its rails. */
function panel(out, S, u, v, y0, y1, color, detail) {
  if (detail < 3) return flat(out, 'paint', S, u, v, y0, y1, 0.015, color);
  const d = -0.035,
    q = (a, b, c) => S.q(a, b, c);
  flat(out, 'paint', S, u, v, y0, y1, d, color);
  quad(out, 'paint', S.f, q(u, y0, 0), q(v, y0, 0), q(v, y0, d), q(u, y0, d), PANEL);
  quad(out, 'paint', S.f, q(u, y1, d), q(v, y1, d), q(v, y1, 0), q(u, y1, 0), LOW);
  quad(out, 'paint', S.f, q(u, y0, 0), q(u, y0, d), q(u, y1, d), q(u, y1, 0), LOW);
  quad(out, 'paint', S.f, q(v, y0, d), q(v, y0, 0), q(v, y1, 0), q(v, y1, d), LOW);
}
/** Boards between y0 and y1 with sunk panels: holes are [u, v, y0, y1]. */
function framed(out, S, a, b, y0, y1, holes, detail, color = WOOD) {
  if (detail < 3) return flat(out, 'paint', S, a, b, y0, y1, 0, color);
  // Rows of the grid between the tops and feet of the holes.
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < ys.length; i++) {
    const m = (ys[i] + ys[i + 1]) / 2,
      cut = holes.filter((h) => h[2] < m && h[3] > m).sort((p, q) => p[0] - q[0]);
    let u = a;
    for (const h of cut) { if (h[0] > u + 0.001) flat(out, 'paint', S, u, h[0], ys[i], ys[i + 1], 0, color); u = h[1]; }
    if (u < b - 0.001) flat(out, 'paint', S, u, b, ys[i], ys[i + 1], 0, color);
  }
}
function front(out, S, detail) {
  const y = (v) => FLOOR + v;
  if (detail < 1) return flat(out, 'paint', S, 0, S.length, FLOOR, HEAD, 0, WOOD);
  for (const i of [0, 2]) {
    // A brick sill wall, a window of upright bars between panels, three small panels above.
    const [a, b] = [FRONT[i], FRONT[i + 1]],
      m = (a + b) / 2,
      w = [m - 0.68, m + 0.68, y(1.6), y(2.78)];
    if (detail > 1) slab(out, 'brick', S, a, b, FLOOR, y(1.4), 0, 0.1, BRICK, { bottom: false, ends: false });
    else flat(out, 'brick', S, a, b, FLOOR, y(1.4), 0, BRICK);
    const small = [[a + 0.42, m - 0.62], [m - 0.44, m + 0.44], [m + 0.62, b - 0.42]].map(([p, q]) => [p, q, y(3.05), y(3.38)]),
      tall = [[a + 0.34, m - 0.92], [m + 0.92, b - 0.34]].map(([p, q]) => [p, q, y(1.62), y(2.86)]);
    framed(out, S, a, b, y(1.4), y(3.55), [w, ...small, ...tall], detail);
    if (detail < 2) { flat(out, 'dark', S, ...w, 0.03, PALE); continue; }
    slab(out, 'paint', S, a, b, y(1.4), y(1.52), 0, 0.13, LOW, { ends: false });
    for (const h of [...small, ...tall]) panel(out, S, ...h, PANEL, detail);
    flat(out, 'dark', S, w[0], w[1], w[2], w[3], detail > 2 ? -0.09 : 0.02, PALE);
    if (detail > 2) for (const [p, q, g, h] of [[w[0] - 0.13, w[0], w[2] - 0.08, w[3] + 0.1], [w[1], w[1] + 0.13, w[2] - 0.08, w[3] + 0.1], [w[0], w[1], w[3], w[3] + 0.1], [w[0], w[1], w[2] - 0.08, w[2]]]) slab(out, 'paint', S, p, q, g, h, -0.1, 0.05, WOOD);
    const n = pick(detail, 0, 0, 6, 9);
    for (const j of range(n)) { const u = w[0] + ((j + 1) / (n + 1)) * (w[1] - w[0]); if (detail > 2) slab(out, 'paint', S, u - 0.035, u + 0.035, w[2], w[3], -0.08, 0, WOOD, { top: false, bottom: false }); else flat(out, 'paint', S, u - 0.05, u + 0.05, w[2], w[3], 0.035, WOOD); }
  }
  // The middle bay: a wide doorway standing open, the leaves folded back inside.
  const [a, b] = [FRONT[1], FRONT[2]],
    m = (a + b) / 2,
    door = [m - 1.02, m + 1.02, y(0.26), y(2.72)];
  const small = [-1, 0, 1].map((k) => [m + k * 1.42 - 0.6, m + k * 1.42 + 0.6, y(3.05), y(3.38)]),
    tall = [[a + 0.46, m - 1.34], [m + 1.34, b - 0.46]].flatMap(([p, q]) => [[p, q, y(1.46), y(2.86)], [p, q, y(0.3), y(1.28)]]);
  framed(out, S, a, b, FLOOR, y(3.55), [door, ...small, ...tall], detail);
  if (detail < 2) return flat(out, 'dark', S, ...door, 0.03, DEEP);
  tall.forEach((h, k) => panel(out, S, ...h, k % 2 ? LOW : PANEL, detail));
  for (const h of small) panel(out, S, ...h, PANEL, detail);
  flat(out, 'dark', S, ...door, detail > 2 ? -0.6 : 0.03, DEEP);
  for (const [p, q, g, h] of [[door[0] - 0.17, door[0], FLOOR, door[3] + 0.16], [door[1], door[1] + 0.17, FLOOR, door[3] + 0.16], [door[0], door[1], door[3], door[3] + 0.16], [a, b, FLOOR, y(0.16)], [door[0], door[1], y(0.16), y(0.26)]]) slab(out, 'paint', S, p, q, g, h, -0.05, 0.09, g === FLOOR && h < y(1) ? LOW : WOOD, { bottom: false });
  if (detail < 3) return;
  // The reveal, the open leaves and their studs, and the two stone door sockets.
  for (const e of [-1, 1]) {
    const u = m + e * 1.02,
      q = [S.q(u, door[2], 0), S.q(u, door[2], -0.6), S.q(u, door[3], -0.6), S.q(u, door[3], 0)];
    if (e > 0) q.reverse();
    quad(out, 'paint', S.f, ...q, LOW);
    slab(out, 'stone', S, u - 0.16 + e * 0.08, u + 0.16 + e * 0.08, FLOOR, y(0.24), 0, 0.28, rgb('6e6358'));
  }
  quad(out, 'paint', S.f, S.q(door[0], door[3], -0.6), S.q(door[1], door[3], -0.6), S.q(door[1], door[3], 0), S.q(door[0], door[3], 0), LOW);
  quad(out, 'paint', S.f, S.q(door[0], door[2], 0), S.q(door[1], door[2], 0), S.q(door[1], door[2], -0.6), S.q(door[0], door[2], -0.6), LOW);
}
/** The masonry walls at the ends and behind: red plaster over a painted brick foot, a sloping top under the beam. */
function masonry(out, S, detail) {
  const L = S.length,
    a = 0.26,
    top = HEAD - 0.3,
    foot = FLOOR + 1.0;
  if (detail < 1) return flat(out, 'plaster', S, 0, L, FLOOR, HEAD, 0, REDWALL);
  flat(out, 'brick', S, -a, L + a, FLOOR, foot, a + 0.03, FOOT);
  if (detail > 1) for (const [u, k] of [[-a, 1], [L + a, -1]]) { const q = [S.q(u, FLOOR, 0), S.q(u, FLOOR, a + 0.03), S.q(u, foot, a + 0.03), S.q(u, foot, 0)]; if (k < 0) q.reverse(); quad(out, 'brick', S.f, ...q, FOOT); }
  quad(out, 'plaster', S.f, S.q(-a, foot, a + 0.03), S.q(L + a, foot, a + 0.03), S.q(L + a * 0.88, top, a * 0.88), S.q(-a * 0.88, top, a * 0.88), REDWALL);
  quad(out, 'plaster', S.f, S.q(-a * 0.88, top, a * 0.88), S.q(L + a * 0.88, top, a * 0.88), S.q(L, HEAD - 0.14, 0), S.q(0, HEAD - 0.14, 0), REDWALL);
}
/** The front end of an end wall, seen beside the corner column. */
function wallEnds(out, detail) {
  if (detail < 1) return;
  const S = around(G, ...H)[0],
    L = S.length,
    top = HEAD - 0.3,
    foot = FLOOR + 1.0;
  for (const [u, v, w] of [[-0.29, -0.23, 0], [L, L, 1]]) {
    const [o, i] = w ? [L + 0.29, L + 0.23] : [u, v],
      z = 0.1;
    const face = w ? [S.q(L, FLOOR, z), S.q(o, FLOOR, z), S.q(o, foot, z), S.q(L, foot, z)] : [S.q(o, FLOOR, z), S.q(0, FLOOR, z), S.q(0, foot, z), S.q(o, foot, z)];
    quad(out, 'brick', S.f, ...face, FOOT);
    const up = w ? [S.q(L, foot, z), S.q(o, foot, z), S.q(i, top, z), S.q(L, top, z)] : [S.q(o, foot, z), S.q(0, foot, z), S.q(0, top, z), S.q(i, top, z)];
    quad(out, 'plaster', S.f, ...up, REDWALL);
    // Close the gap between the end wall and this face.
    const E = w ? [S.q(o, FLOOR, z), S.q(o, FLOOR, -0.3), S.q(o, foot, -0.3), S.q(o, foot, z)] : [S.q(o, FLOOR, -0.3), S.q(o, FLOOR, z), S.q(o, foot, z), S.q(o, foot, -0.3)];
    quad(out, 'brick', S.f, ...E, FOOT);
    const F = w ? [S.q(o, foot, z), S.q(o, foot, -0.3), S.q(i, top, -0.3), S.q(i, top, z)] : [S.q(o, foot, -0.3), S.q(o, foot, z), S.q(i, top, z), S.q(i, top, -0.3)];
    quad(out, 'plaster', S.f, ...F, REDWALL);
  }
}

// ------------------------------------------------------------------------------------- platform

/** A brick platform with a stone kerb round its paving. */
function platform(out, [x0, x1, z0, z1], y, detail) {
  if (detail < 2) return box(out, 'brick', G, [x0, -2, z0], [x1, y, z1], SIDE, { topSlot: 'stone', topColor: PAVE });
  box(out, 'brick', G, [x0, -2, z0], [x1, y - 0.16, z1], SIDE, { top: false });
  const f = frame((x0 + x1) / 2, (z0 + z1) / 2, 0),
    h = [(x1 - x0) / 2, (z1 - z0) / 2];
  box(out, 'stone', f, [-h[0] - 0.04, y - 0.16, -h[1] - 0.04], [h[0] + 0.04, y, h[1] + 0.04], CAP, { bottom: true });
  quad(out, 'stone', f, [-h[0] + 0.42, y + 0.006, h[1] - 0.42], [h[0] - 0.42, y + 0.006, h[1] - 0.42], [h[0] - 0.42, y + 0.006, -h[1] + 0.42], [-h[0] + 0.42, y + 0.006, -h[1] + 0.42], PAVE);
}
/** Steps down along local +Z between flush stone cheeks. */
function steps(out, f, half, z0, z1, y, n, detail) {
  const m = pick(detail, 1, 1, 3, n),
    dz = (z1 - z0) / m,
    dy = y / m;
  if (m === 1) quad(out, 'stone', f, [-half, 0, z1], [half, 0, z1], [half, y, z0], [-half, y, z0], CAP);
  else
    for (const i of range(m)) {
      const [t, z] = [y - dy * i, z0 + dz * i];
      if (i) quad(out, 'stone', f, [-half, t, z], [half, t, z], [half, t, z - dz], [-half, t, z - dz], CAP);
      quad(out, 'stone', f, [-half, t - dy, z], [half, t - dy, z], [half, t, z], [-half, t, z], rgb('9b9078'));
    }
  for (const s of [-1, 1]) {
    const [l, r] = s > 0 ? [half, half + 0.36] : [-half - 0.36, -half];
    quad(out, 'stone', f, [l, 0.05, z1], [r, 0.05, z1], [r, y + 0.03, z0], [l, y + 0.03, z0], CAP);
    quad(out, 'stone', f, [r, -1, z1], [r, -1, z0], [r, y + 0.03, z0], [r, 0.05, z1], SIDE);
    quad(out, 'stone', f, [l, -1, z0], [l, -1, z1], [l, 0.05, z1], [l, y + 0.03, z0], SIDE);
    quad(out, 'stone', f, [l, -1, z1], [r, -1, z1], [r, 0.05, z1], [l, 0.05, z1], SIDE);
  }
}
function ground(out, detail) {
  platform(out, [-7.4, 7.4, -6.6, 6.6], FLOOR, detail);
  platform(out, [-7.1, 7.1, 6.5, 13.5], TERRACE, detail);
  if (detail < 1) return;
  steps(out, G, 0.98, 13.5, 14.95, TERRACE, 5, detail);
  steps(out, frame(0, 11, 0, [-1, 0]), 1.1, 7.1, 8.55, TERRACE, 5, detail);
  if (detail > 1) for (const x of [-1.95, 2.75]) {
    const n = pick(detail, 0, 0, 7, 14);
    lathe(out, 'tile', [x, 14.15], [[-0.3, 0.24, 0.24], [0.04, 0.27, 0.27], [0.34, 0.42, 0.42], [0.6, 0.46, 0.46], [0.63, 0.51, 0.51], [0.69, 0.51, 0.51], [0.69, 0.43, 0.43], [0.58, 0.41, 0.41]], n, VAT, { capTop: false });
    lathe(out, 'dark', [x, 14.15], [[0.56, 0.43, 0.43], [0.58, 0, 0]], n, DEEP, { capTop: false });
  }
}

// ------------------------------------------------------------------------------------- the hall

function hall(out, detail) {
  const S = around(G, ...H);
  front(out, S[0], detail);
  for (const k of [1, 2, 3]) masonry(out, S[k], detail);
  wallEnds(out, detail);
  if (detail > 1) {
    for (const [k, s] of S.entries()) slab(out, 'paint', s, 0, s.length, HEAD - 0.29, HEAD, -0.05, 0.1, BEAM, { ends: false, bottom: k === 0 });
    columns(out, S[0], FRONT, FLOOR, HEAD, 0.21, detail, POST, { d: 0.02 });
    columns(out, S[1], END.slice(1), HEAD - 0.4, HEAD, 0.2, detail, POST, { d: 0.02 });
    columns(out, S[2], FRONT.slice(1), HEAD - 0.4, HEAD, 0.2, detail, POST, { d: 0.02 });
    columns(out, S[3], END.slice(1, 3), HEAD - 0.4, HEAD, 0.2, detail, POST, { d: 0.02 });
  } else if (detail) columns(out, S[0], FRONT, FLOOR, HEAD, 0.21, detail, POST, { d: 0.02 });
  brackets(out, S, [FRONT, END, FRONT, END], HEAD, detail, TIMBER, SETS);
  if (detail > 2) S.forEach((s, k) => {
    // Small blocks between the two tie beams, beside each set and in the middle of the wide bay.
    const m = k % 2 ? END : FRONT;
    for (const u of [...m.flatMap((v) => [v - 0.86, v + 0.86]), s.length / 2]) if (u > 0 && u < s.length) block(out, s, u, HEAD + 0.63, 0.04, 0.27, 0.14, TIMBER.tip);
  });
  const o = shape({ hx: 8.0, hz: 6.9, yE: FLOOR + 4.98, yR: FLOOR + 7.7, tx: 4, gable: 0.41, gv: 4.0, sag: 0.16, lift: 0.24, swing: 0.15, power: 2.4, rise: 0.16 });
  roof(out, G, o, detail, { wall: [H[0] - 0.02, H[1] - 0.02, FLOOR + 5.52], c: TILES, gap: 0.29, thick: 0.24, ridge: 0.46, hip: 0.36, horn: 1.42, rafters: 0.29, beasts: 0, round: 0.068, ends: owlTail });
  if (detail < 2) return;
  // The corner beams with their wind bells, and the end tiles of the verge ridges.
  for (const k of [0, 2])
    for (const e of [-1, 1]) {
      const p = o.at(k, 1, e),
        d = [Math.sign(p[0]) * Math.SQRT1_2, Math.sign(p[2]) * Math.SQRT1_2],
        q = [Math.sign(p[0]) * (H[0] + 0.3), FLOOR + 5.12, Math.sign(p[2]) * (H[1] + 0.3)],
        t = [p[0] + d[0] * 0.12, p[1] - 0.46, p[2] + d[1] * 0.12];
      bar(out, 'paint', G, q, t, 0.22, 0.26, TILES.rafter, 0.02);
      const v = [o.X(o.gable) * Math.sign(p[0]) - Math.sign(p[0]) * 0.18, o.Y(o.gable), Math.sign(p[2]) * o.hz * o.gable];
      box(out, 'tile', G, [v[0] - 0.17, v[1] - 0.1, v[2] - 0.12], [v[0] + 0.17, v[1] + 0.5, v[2] + 0.12], rgb('5f5c57'));
      if (detail > 2) lathe(out, 'dark', [t[0] - d[0] * 0.35, t[2] - d[1] * 0.35], [[t[1] - 0.42, 0.075, 0.075], [t[1] - 0.24, 0.05, 0.05], [t[1] - 0.2, 0.012, 0.012], [t[1] + 0.02, 0.012, 0.012]], 5, rgb('4b4a46'));
    }
}

function build(out, detail) {
  ground(out, detail);
  hall(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'brick', 'stone', 'tile', 'paint', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);

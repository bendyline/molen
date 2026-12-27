/**
 * The Acllahuasi of Pachacamac (Inca, about 1470-1533, called Mamacona; dug out and rebuilt in adobe from 1938 on): the house of the chosen women below
 * the northern slope. A terrace with a dark adobe front carries two wings of two storeys round a court, both with rows of tall narrow
 * openings, the upper storey set back; the end of the west wing is left broken. A long platform of rubble stone and the stone-lined
 * baths run south from it; rows of cane-roofed shades stand in front.
 *
 * Frame (footprint.json, heading 27.6 degrees): +Z faces south-southeast, down to the lookout of the visitors' road; Y = 0 is the level
 * ground in front. The terrace is at Y = 4. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall under a skyline given as [u, y] points from left to right: front, back, top and both ends. */
function plate(out, slot, F, pts, y0, d0, d1, color, { back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y] = pts[i],
      [b, Y] = pts[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, y0, d1), F.P(b, y0, d1), F.P(b, Y, d1), F.P(a, y, d1), color);
    if (back) quad4(out, slot, F.P(b, y0, d0), F.P(a, y0, d0), F.P(a, y, d0), F.P(b, Y, d0), color);
    quad4(out, slot, F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0), color);
  }
  const [a, y] = pts[0],
    [b, Y] = pts.at(-1);
  if (y > y0 + 1e-4) quad4(out, slot, F.P(a, y0, d0), F.P(a, y0, d1), F.P(a, y, d1), F.P(a, y, d0), color);
  if (Y > y0 + 1e-4) quad4(out, slot, F.P(b, y0, d1), F.P(b, y0, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_drywall', roughness: 0.95 },
  sand: { slot: 'roof', graph: 'stucco', roughness: 0.98 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
};

const ADOBE = rgb('b19572'),
  FRONT = rgb('a48663'),
  STONE = rgb('ad9670'),
  SAND = rgb('c2ab84'),
  WOOD = rgb('7d6a55'),
  CANE = rgb('a89a80'),
  DARK = rgb('4d3d2b');
const FLOOR = 4;

const hash = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const noise = (s, run, k) => {
  const i = Math.floor(s / run),
    f = s / run - i,
    w = f * f * (3 - 2 * f);
  return hash(i, k) * (1 - w) + hash(i + 1, k) * w;
};

/** A wall from a to b with an uneven top; +d of its face looks out to the right of a → b seen from above, as in wallFace. */
function run(out, slot, a, b, y0, y1, thick, color, detail, { seed = 1, wear = 0.35, cap = 'sand' } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = wallFace(a, b),
    n = detail > 2 ? Math.max(1, Math.round(l / 2.4)) : detail > 1 ? Math.max(1, Math.round(l / 8)) : 1;
  const top = (u) => y1 - (detail > 1 ? wear * noise(u, 4.2, seed) : wear / 2);
  for (const i of range(n)) {
    const u = (l * i) / n,
      v = (l * (i + 1)) / n,
      p = top(u),
      q = top(v),
      c = color.map((w) => w * (0.93 + 0.12 * hash(i, seed)));
    quad4(out, slot, F.P(u, y0, 0), F.P(v, y0, 0), F.P(v, q, 0), F.P(u, p, 0), c);
    quad4(out, slot, F.P(v, y0, -thick), F.P(u, y0, -thick), F.P(u, p, -thick), F.P(v, q, -thick), c);
    quad4(out, cap, F.P(u, p, 0), F.P(v, q, 0), F.P(v, q, -thick), F.P(u, p, -thick), SAND);
    if (i === 0) quad4(out, slot, F.P(u, y0, -thick), F.P(u, y0, 0), F.P(u, p, 0), F.P(u, p, -thick), c);
    if (i === n - 1) quad4(out, slot, F.P(v, y0, 0), F.P(v, y0, -thick), F.P(v, q, -thick), F.P(v, q, 0), c);
  }
}

/**
 * The face of a wall with trapezoid openings, wider at the foot than at the lintel, 0.8 m deep. `holes` = [u, foot half width, top half
 * width, sill, head], from left to right.
 */
function pierced(out, F, u0, u1, y0, y1, holes, detail, color = ADOBE) {
  if (detail < 2) {
    quad4(out, 'adobe', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
    if (detail > 0) for (const [u, a, b, s, h] of holes) quad4(out, 'adobe', F.P(u - a, s, 0.05), F.P(u + a, s, 0.05), F.P(u + b, h, 0.05), F.P(u - b, h, 0.05), DARK);
    return;
  }
  const q = (a, b, c, d) => quad4(out, 'adobe', F.P(...a, 0), F.P(...b, 0), F.P(...c, 0), F.P(...d, 0), color);
  let from = u0;
  const deep = -0.8;
  for (const [u, a, b, s, h] of holes) {
    q([from, y0], [u - a, y0], [u - a, y1], [from, y1]);
    if (s > y0 + 0.01) q([u - a, y0], [u + a, y0], [u + a, s], [u - a, s]);
    q([u - a, h], [u + a, h], [u + a, y1], [u - a, y1]);
    if (a > b) {
      tri(out, 'adobe', F.P(u - a, s, 0), F.P(u - b, h, 0), F.P(u - a, h, 0), color);
      tri(out, 'adobe', F.P(u + a, s, 0), F.P(u + a, h, 0), F.P(u + b, h, 0), color);
    }
    quad4(out, 'adobe', F.P(u - a, s, 0), F.P(u - a, s, deep), F.P(u - b, h, deep), F.P(u - b, h, 0), color);
    quad4(out, 'adobe', F.P(u + a, s, deep), F.P(u + a, s, 0), F.P(u + b, h, 0), F.P(u + b, h, deep), color);
    quad4(out, 'adobe', F.P(u - b, h, 0), F.P(u - b, h, deep), F.P(u + b, h, deep), F.P(u + b, h, 0), color);
    quad4(out, 'sand', F.P(u - a, s, 0), F.P(u + a, s, 0), F.P(u + a, s, deep), F.P(u - a, s, deep), SAND);
    quad4(out, 'adobe', F.P(u - a, s, deep), F.P(u + a, s, deep), F.P(u + b, h, deep), F.P(u - b, h, deep), DARK);
    from = u + a;
  }
  q([from, y0], [u1, y0], [u1, y1], [from, y1]);
}

/** Tall openings at an even pitch, with small niches between them in the upper row. */
const row = (n, u0, u1, s, h, small) =>
  range(small ? 2 * n - 1 : n).map((i) => {
    const pitch = (u1 - u0) / n,
      u = u0 + pitch * (small ? i / 2 + 0.5 : i + 0.5);
    return small && i % 2 ? [u, 0.3, 0.24, s + 1.1, s + 1.75] : [u, 0.72, 0.56, s, h];
  });

/** A wing of two storeys along F, `l` long and `deep` deep, its upper storey standing back 2.6 m behind a walk. */
function wing(out, F, l, deep, lower, upper, detail) {
  const [y0, y1, y2] = [FLOOR, 7.5, 11];
  pierced(out, F, 0, l, y0 - 0.4, y1, lower, detail);
  const G = { P: (u, y, d) => F.P(u, y, d - 2.6) };
  pierced(out, G, 0, l, y1, y2, upper, detail);
  quad4(out, 'sand', F.P(0, y1, 0), F.P(l, y1, 0), F.P(l, y1, -2.6), F.P(0, y1, -2.6), SAND);
  const B = { P: (u, y, d) => F.P(l - u, y, -deep - d) };
  quad4(out, 'adobe', B.P(0, y0 - 1, 0), B.P(l, y0 - 1, 0), B.P(l, y2, 0), B.P(0, y2, 0), ADOBE);
  for (const [u, s] of [[0, -1], [l, 1]]) {
    const e = (a, b, y, Y) => (s > 0 ? quad4(out, 'adobe', F.P(u, y, a), F.P(u, y, b), F.P(u, Y, b), F.P(u, Y, a), ADOBE) : quad4(out, 'adobe', F.P(u, y, b), F.P(u, y, a), F.P(u, Y, a), F.P(u, Y, b), ADOBE));
    e(0, -2.6, y0 - 1, y1);
    e(-2.6, -deep, y0 - 1, y2);
  }
  // The roof, sunk behind the tops of the walls near by.
  if (detail < 3) quad4(out, 'sand', F.P(0, y2, -2.6), F.P(l, y2, -2.6), F.P(l, y2, -deep), F.P(0, y2, -deep), SAND);
  else {
    const p = 0.6,
      q = (a, b, c, d, slot, col) => quad4(out, slot, a, b, c, d, col);
    const o = [[0, -2.6], [l, -2.6], [l, -deep], [0, -deep]],
      i = [[p, -2.6 - p], [l - p, -2.6 - p], [l - p, p - deep], [p, p - deep]];
    for (const k of range(4)) {
      const m = (k + 1) % 4;
      q(F.P(o[k][0], y2, o[k][1]), F.P(o[m][0], y2, o[m][1]), F.P(i[m][0], y2, i[m][1]), F.P(i[k][0], y2, i[k][1]), 'sand', SAND);
      q(F.P(i[k][0], y2, i[k][1]), F.P(i[m][0], y2, i[m][1]), F.P(i[m][0], y2 - 0.5, i[m][1]), F.P(i[k][0], y2 - 0.5, i[k][1]), 'adobe', ADOBE);
    }
    q(F.P(i[0][0], y2 - 0.5, i[0][1]), F.P(i[1][0], y2 - 0.5, i[1][1]), F.P(i[2][0], y2 - 0.5, i[2][1]), F.P(i[3][0], y2 - 0.5, i[3][1]), 'sand', SAND);
  }
}

/** A house of one storey with small windows; its rooms are open to the sky. */
function house(out, [x0, z0, x1, z1], y1, holes, cols, rows, detail, side = []) {
  const F = facade([x0, z1], [1, 0]),
    l = x1 - x0,
    w = z1 - z0;
  pierced(out, F, 0, l, FLOOR - 0.4, y1, holes, detail);
  pierced(out, facade([x1, z1], [0, -1]), 0, w, FLOOR - 0.4, y1, side, detail);
  for (const [o, a, n] of [[[x1, z0], [-1, 0], l], [[x0, z0], [0, 1], w]]) {
    const B = facade(o, a);
    quad4(out, 'adobe', B.P(0, FLOOR - 1, 0), B.P(n, FLOOR - 1, 0), B.P(n, y1, 0), B.P(0, y1, 0), ADOBE);
  }
  if (detail < 2) return void quad4(out, 'sand', F.P(0, y1, 0), F.P(l, y1, 0), F.P(l, y1, -w), F.P(0, y1, -w), SAND);
  const t = 0.8,
    low = y1 - 1.1;
  // The tops of the walls as a lattice, the rooms' floors lower.
  const xs = range(cols + 1).map((i) => x0 + ((l - t) * i) / cols),
    zs = range(rows + 1).map((i) => z0 + ((w - t) * i) / rows);
  const top = (a, b, c, d) => quad4(out, 'sand', [a, y1, d], [c, y1, d], [c, y1, b], [a, y1, b], SAND);
  for (const z of zs) top(x0, z, x1, z + t);
  for (const x of xs) for (const j of range(rows)) top(x, zs[j] + t, x + t, zs[j + 1]);
  for (const i of range(cols))
    for (const j of range(rows)) {
      const [a, b, c, d] = [xs[i] + t, zs[j] + t, xs[i + 1], zs[j + 1]];
      quad4(out, 'sand', [a, low, d], [c, low, d], [c, low, b], [a, low, b], SAND);
      const r = [[a, b], [c, b], [c, d], [a, d]];
      for (const k of range(4)) {
        const p = r[k],
          q = r[(k + 1) % 4];
        quad4(out, 'adobe', [p[0], low, p[1]], [q[0], low, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], ADOBE);
      }
    }
}

/** The terrace with its dark front, the sunken court in it. */
function terrace(out, detail) {
  run(out, 'adobe', [-70, 17], [45.6, 17.4], -1.5, FLOOR + 0.5, 1.1, FRONT, detail, { seed: 3, wear: 0.3 });
  run(out, 'adobe', [-71.6, -35.5], [-70, 17], -1.5, FLOOR + 0.5, 1.1, FRONT, detail, { seed: 4, wear: 0.3 });
  const y = FLOOR,
    [a, b, c, d] = [-9, -13, 24, 7];
  const top = (x0, z0, x1, z1) => quad4(out, 'sand', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], SAND);
  top(38.2, 2.8, 49, 16.5);
  // The edges behind, under the hillside.
  quad4(out, 'adobe', [38.2, -0.5, -35.4], [-70.6, -0.5, -35.4], [-70.6, y, -35.4], [38.2, y, -35.4], FRONT);
  quad4(out, 'adobe', [38.2, -0.5, 2.8], [38.2, -0.5, -35.4], [38.2, y, -35.4], [38.2, y, 2.8], FRONT);
  quad4(out, 'adobe', [49, -0.5, 16.5], [49, -0.5, 2.8], [49, y, 2.8], [49, y, 16.5], FRONT);
  quad4(out, 'adobe', [49, -0.5, 2.8], [38.2, -0.5, 2.8], [38.2, y, 2.8], [49, y, 2.8], FRONT);
  if (detail < 2) top(-70.6, -35.4, 38.2, 16.5);
  else {
    top(-70.6, -35.4, 38.2, b);
    top(-70.6, b, a, d);
    top(c, b, 38.2, d);
    top(-70.6, d, 38.2, 16.5);
    const low = 2.5,
      r = [[a, b], [c, b], [c, d], [a, d]];
    quad4(out, 'sand', [a, low, d], [c, low, d], [c, low, b], [a, low, b], SAND);
    for (const k of range(4)) {
      const p = r[k],
        q = r[(k + 1) % 4];
      quad4(out, 'adobe', [p[0], low, p[1]], [q[0], low, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], ADOBE);
    }
if (detail > 2) for (const i of range(4)) abox(out, 'stone', [4, low - 0.2, d - 2.4 + i * 0.6], [8, low + 0.3 * (i + 1), d - 1.8 + i * 0.6], STONE);
  }
  // What is left of rooms at the west end.
  if (detail > 0) {
    run(out, 'adobe', [-60, 3], [-46, 3], FLOOR - 0.4, FLOOR + 2.3, 0.9, ADOBE, detail, { seed: 6 });
    run(out, 'adobe', [-60, -10], [-60, 3], FLOOR - 0.4, FLOOR + 2, 0.9, ADOBE, detail, { seed: 7, wear: 0.7 });
    run(out, 'adobe', [-70.9, -19.2], [-48.9, -19.2], FLOOR - 0.4, FLOOR + 1.3, 0.9, ADOBE, detail, { seed: 8, wear: 0.6 });
  }
}

function wings(out, detail) {
  // The north wing looks down the court.
  wing(out, facade([-18, -20], [1, 0]), 55, 11, row(12, 0.6, 54.4, FLOOR + 0.35, FLOOR + 2.9), row(12, 0.6, 54.4, 7.9, 10.1, true), detail);
  // The west wing looks east into it.
  wing(out, facade([-18, -1.2], [0, -1]), 18.8, 13, row(5, 0.8, 18.4, FLOOR + 0.35, FLOOR + 2.9), row(4, 0.8, 18.4, 8.7, 9.7).map(([u, , , s, h]) => [u, 0.42, 0.34, s, h]), detail);
  // The corner where they meet.
  abox(out, 'adobe', [-31.2, FLOOR - 1, -31], [-17.98, 11.1, -19.9], ADOBE);
  if (detail < 1) return;
  // Its broken end: the wall falls to the one-storey house beside it.
  const F = facade([0, -0.2], [1, 0]);
  const step = detail > 1 ? [[-31.6, 8.1], [-30.6, 8.6], [-30, 9.7], [-28.8, 10], [-28.4, 10.9], [-27, 11.3], [-20.6, 11.4]] : [[-31.6, 8.1], [-28.4, 10.9], [-20.6, 11.4]];
  plate(out, 'adobe', F, step, FLOOR - 0.4, -1.1, 0, ADOBE);
  plate(out, 'adobe', F, [[-20.6, 7.6], [-18, 7.5]], FLOOR - 0.4, -1.1, 0, ADOBE);
  if (detail < 2) return;
  for (const [u, y] of [[-26.2, 8.8], [-22.6, 8.8]]) flat(out, 'adobe', F, u - 0.45, u + 0.45, y, y + 1, 0.05, DARK);
  scaffold(out, F, detail);
}

/** The props that hold the broken end up. */
function scaffold(out, F, detail) {
  const us = detail > 2 ? [-25.6, -24, -22.4, -20.8] : [-25.6, -20.8],
    ys = [5.6, 7.4, 9.2];
  const pole = (a, b, y0, y1, d0, d1) => fbox(out, 'wood', F, a, b, y0, y1, d0, d1, WOOD, { bottom: true });
  for (const u of us) for (const d of [0.5, 1.9]) pole(u - 0.07, u + 0.07, FLOOR - 0.2, 10.2, d, d + 0.14);
  for (const y of ys) {
    for (const d of [0.44, 1.98]) pole(-26, -20.4, y, y + 0.12, d, d + 0.12);
    if (detail > 2) fbox(out, 'wood', F, -25.8, -20.6, y + 0.12, y + 0.18, 0.5, 2, CANE, { bottom: true });
  }
}

function houses(out, detail) {
  house(out, [-46, -14, -31.4, 0], 8.2, range(5).map((i) => [2 + i * 2.65, 0.36, 0.3, 6.2, 7.1]), 3, 2, detail);
  house(out, [29, 3.4, 48.6, 15.4], 8, [3.4, 9.4, 15.4].map((u) => [u, 0.42, 0.34, 5.8, 6.9]), 4, 2, detail, [[3, 0.42, 0.34, 5.8, 6.9], [9, 0.42, 0.34, 5.8, 6.9]]);
}

/** The long platform of rubble stone, flush with the terrace. */
function platform(out, detail) {
  const p = [[47.7, 75.9], [63, 75.3], [62.8, 58], [59.8, 14.3], [49.1, 15.8], [45.4, 17.4]],
    y = (z) => 4.15 - Math.max(0, z - 17) * 0.009;
  const top = p.map(([x, z]) => [x, y(z) - 0.15, z]);
  for (const i of [1, 2, 3, 4]) tri(out, 'sand', top[0], top[i], top[i + 1], SAND);
  const wall = (a, b, seed) => run(out, 'stone', a, b, -1.5, y((a[1] + b[1]) / 2) + 0.12, 0.8, STONE, detail, { seed, wear: 0.25, cap: 'stone' });
  wall([45.4, 17.4], p[0], 21);
  wall(p[0], p[1], 22);
  wall(p[1], p[2], 23);
  wall(p[2], p[3], 24);
  // The hillside is held by a wall of its own beyond the terrace.
  if (detail < 1) return;
  run(out, 'adobe', [49, 15.6], [48.6, 3], FLOOR - 1, FLOOR + 1.6, 0.8, ADOBE, detail, { seed: 25 });
  run(out, 'adobe', [38, 2.6], [37.6, -20], FLOOR - 1, FLOOR + 2, 0.8, ADOBE, detail, { seed: 26 });
}

/** The baths: a stone-lined basin in two levels behind a long wall, with a passage beside it. */
function baths(out, detail) {
  if (detail < 1) return;
  const wall = (a, b, y0, y1, seed, thick = 0.8) => run(out, 'stone', a, b, y0, y1, thick, STONE, detail, { seed, wear: 0.25, cap: 'stone' });
  wall([62.9, 75.3], [79, 74.5], -1.5, 2.5, 31);
  wall([81.4, 74.4], [94, 73.8], -1.5, 2.3, 32);
  wall([94, 73.8], [97.2, 88], -1.5, 1.3, 33);
  // Walls toward the hill: their faces look at the basin.
  wall([77.2, 73], [76.6, 45], -1, 4.4, 34);
  wall([76.6, 45], [62, 44], -1, 4.4, 35);
  wall([95, 70.6], [77.4, 71], -1, 3.4, 36);
  const slab = (x0, z0, x1, z1, y) => quad4(out, 'sand', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], SAND);
  slab(61.8, 44.4, 77, 57.6, 2.4);
  slab(61.8, 57.6, 77, 75, 0.7);
  slab(76.5, 70.8, 95, 74.4, 0.3);
  wall([62.6, 58.4], [77, 58.4], 0, 2.7, 37);
  if (detail < 2) return;
  wall([66.4, 51], [77, 51], 1.8, 3.2, 38, 0.6);
  wall([66, 66.4], [73, 66.4], 0.3, 1.3, 39, 0.6);
  wall([73, 66.4], [73, 74.6], 0.3, 1.5, 40, 0.6);
  for (const i of range(3)) abox(out, 'stone', [79.2 + 0.02, 0.2, 71.6 + i * 0.7], [81.2, 1.6 - i * 0.42, 72.3 + i * 0.7], STONE);
}

/** Rows of modern shades round the garden in front: posts under roofs of cane. */
function shades(out, detail) {
  if (detail < 1) return;
  const [x0, z0, x1, z1] = [-24, 27, 38, 43],
    w = 2.6,
    y = 2.7;
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + w], [x0, z1 - w, x1, z1], [x0, z0 + w, x0 + w, z1 - w], [x1 - w, z0 + w, x1, z1 - w]]) {
    const long = c - a > d - b,
      l = long ? c - a : d - b;
    if (detail < 3) abox(out, 'wood', [a, y, b], [c, y + 0.18, d], CANE);
    else {
      const n = Math.round(l / 1.2);
      for (const i of range(n)) {
        const s = (l * (i + 0.09)) / n,
          e = (l * (i + 0.91)) / n,
          t = (hash(i, 51) - 0.5) * 0.12;
        abox(out, 'wood', long ? [a + s, y + t, b] : [a, y + t, b + s], long ? [a + e, y + t + 0.16, d] : [c, y + t + 0.16, b + e], CANE.map((v) => v * (0.88 + 0.2 * hash(i, 52))));
      }
    }
    if (detail < 2) continue;
    const m = Math.round(l / (detail > 2 ? 3 : 8));
    for (const i of range(m + 1))
      for (const s of [0.15, w - 0.27]) {
        const p = (i * (l - 0.14)) / m,
          x = long ? a + p : a + s,
          z = long ? b + s : b + p;
        abox(out, 'wood', [x, -0.6, z], [x + 0.13, y, z + 0.13], WOOD);
      }
  }
}

function build(out, detail) {
  terrace(out, detail);
  wings(out, detail);
  houses(out, detail);
  platform(out, detail);
  baths(out, detail);
  shades(out, detail);
}

export const parts = { terrace, wings, houses, platform, baths, shades };

/** From kilometers away: the terrace, the two wings and the platform. */
function skyline(out) {
  terrace(out, 0);
  wings(out, 0);
  houses(out, 0);
  platform(out, 0);
}

const OVER = ['wood', 'sand', 'stone', 'adobe'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);


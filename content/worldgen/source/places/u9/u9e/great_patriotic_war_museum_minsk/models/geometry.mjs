/**
 * Belarusian State Museum of the History of the Great Patriotic War, Minsk, drawn from open sources: the
 * mapped outline and dome (OpenStreetMap, ODbL), the published descriptions and open photographs of
 * the main front, two of whose cameras were solved against that outline. See reference-rights/open-review.md.
 * +Z faces the obelisk on Heroes Square, +X the park; units are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { dome, foundation, land, outline, parkDoor, rays } from './plan.mjs';

export const surfaces = {
  panel: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.4, metallic: 0.18 },
  glass: { localRef: 'palette:#ffffff', name: 'tinted glass', slot: 'window', roughness: 0.28, metallic: 0.05 },
  textile: { localRef: 'palette:#ffffff', name: 'flag fabric', slot: 'trim', roughness: 0.94 },
};
const STONE = rgb('aeaa9c'),
  STONE_DARK = rgb('938f83'),
  STONE_PALE = rgb('c3bfb2'),
  ROOF_GREEN = rgb('88907c'),
  PAVING = rgb('b7b4a9'),
  SILVER = rgb('c3ccd9'),
  SILVER_SIDE = rgb('8f9489'),
  SILVER_BACK = rgb('a4abb0'),
  GOLD = rgb('c79f45'),
  GOLD_PALE = rgb('d8b660'),
  RELIEF = rgb('7f8083'),
  RELIEF_DARK = rgb('5c5e61'),
  SMOKE = rgb('38403f'),
  MIRROR = rgb('6f8a92'),
  FRAME = rgb('5d625f'),
  PARK_GLASS = rgb('50625f'),
  BLUE = rgb('62798f'),
  BLUE_DEEP = rgb('4a6484'),
  BLUE_PALE = rgb('8295a6'),
  SAND = rgb('b4ad93'),
  SAND_GREY = rgb('989382'),
  RIB = rgb('dfe3e2'),
  RED = rgb('b8322b');

const GROUND = 1.03;
const at = (F, u, y, d = 0) => F.P(u, y, d);
const poly = (out, slot, F, points, d, color) => fan(out, slot, points.map(([u, y]) => F.P(u, y, d)), color);
/** Wall between two corners of the outline, `u` running to the viewer's right. */
const edge = (i) => wallFace(outline[(i + 1) % outline.length], outline[i]);

/** Plane through three points [x, z, height]. */
function plane([a, b, c]) {
  const d1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    d2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    det = d1[0] * d2[1] - d1[1] * d2[0],
    kx = (d1[2] * d2[1] - d1[1] * d2[2]) / det,
    kz = (d1[0] * d2[2] - d1[2] * d2[0]) / det;
  return ([x, z]) => a[2] + (x - a[0]) * kx + (z - a[1]) * kz;
}
/** Two freestanding wall slabs end the wings beside the rays; their inner edges lean away from the rays. */
const LEFT_WALL = edge(1),
  RIGHT_WALL = edge(21),
  LEFT_CUT = LEFT_WALL.length - 3.2,
  RIGHT_CUT = 2.3,
  SLAB = 1.2;
const flat = (p) => [p[0], p[2]];
const v = outline;
/** The glass front stands on a wider arc behind the rays, round the same centre as the mapped one. */
const arc = (degrees) => {
  const t = (degrees * Math.PI) / 180,
    r = 28.8;
  return [10.74 + r * (0.937 * Math.sin(t) - 0.35 * Math.cos(t)), 42.97 - r * (0.35 * Math.sin(t) + 0.937 * Math.cos(t))];
};
const INNER = 1.5,
  leftIn = flat(LEFT_WALL.P(LEFT_CUT - INNER, 0, -SLAB)),
  rightIn = flat(RIGHT_WALL.P(RIGHT_CUT + INNER, 0, -SLAB)),
  g = [-57, -37, -14, 9, 26, 43, 57].map(arc);
const blocks = {
  west: { ring: [flat(LEFT_WALL.P(LEFT_CUT, 0, 0)), flat(LEFT_WALL.P(LEFT_CUT, 0, -SLAB)), leftIn, g[0], v[3], v[2]], h: plane([[-13.35, 43, 7.4], [-55.2, 34.5, 7], [-53.4, 18.9, 7.5]]) },
  slope: { ring: [g[0], g[1], v[5], v[4], v[3]], h: plane([[-11.4, 35, 6.9], [-53.4, 18.9, 8.4], [-38.25, -14.1, 8.6]]) },
  middle: { ring: [g[1], g[2], v[7], v[6], v[5]], h: plane([[-4, 24.6, 6.9], [-38.25, -14.1, 8], [-16.3, -32.8, 8.7]]) },
  north: { ring: [g[2], g[3], v[9], v[8], v[7]], h: plane([[3.6, 20.4, 6.9], [-16.3, -32.8, 7.8], [2.8, -42.7, 8.3]]) },
  hall: { ring: [g[3], g[4], g[5], g[6], rightIn, flat(RIGHT_WALL.P(RIGHT_CUT, 0, -SLAB)), flat(RIGHT_WALL.P(RIGHT_CUT, 0, 0)), v[21], v[20], v[19], v[18], v[17], v[16], v[15], v[14], v[13], v[12], v[11], v[10], v[9]], h: plane([[28.95, 27.3, 6.85], [36.4, 15.6, 6.6], [2.8, -42.7, 7]]) },
};

function cap(out, slot, ring, h, color) {
  const index = earcut(ring.flat(), []);
  for (let j = 0; j < index.length; j += 3) {
    const [a, b, c] = index.slice(j, j + 3).map((i) => ring[i]),
      up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
    tri(out, slot, ...(up ? [a, b, c] : [a, c, b]).map((p) => [p[0], h(p), p[1]]), color);
  }
}
/** Concrete wall of one outline edge up to its block's sloping roof. */
function wall(out, i, block, color) {
  const F = edge(i),
    h = blocks[block].h,
    y0 = h(outline[(i + 1) % outline.length]),
    y1 = h(outline[i]);
  poly(out, 'panel', F, [[0, foundation], [F.length, foundation], [F.length, y1], [0, y0]], 0, color);
  const a = land[(i + 1) % outline.length],
    b = land[i];
  return { F, top: (u) => y0 + ((y1 - y0) * u) / F.length, foot: (u) => a + ((b - a) * u) / F.length, length: F.length };
}
/** Slanted field of glass or darker stone let into a wall; `low` is one height or follows the wall. */
function field(out, W, [b0, b1, t1, t0], low, slot, color, d, L) {
  const y = (u) => W.top(u) - (slot === 'glass' ? 0.25 : 0.04),
    [l0, l1] = typeof low === 'function' ? [low(b0), low(b1)] : [low, low];
  poly(out, slot, W.F, [[b0, l0], [b1, l1], [t1, y(t1)], [t0, y(t0)]], d, color);
  if (slot !== 'glass' || L < 2) return;
  const rows = Math.max(4, Math.round((y(t0) - Math.max(l0, l1)) / 1.55)),
    base = Math.max(l0, l1);
  for (let k = 1; k < rows; k++) {
    const h = base + ((Math.min(y(t0), y(t1)) - base) * k) / rows,
      a = b0 + ((t0 - b0) * (h - l0)) / (y(t0) - l0),
      b = b1 + ((t1 - b1) * (h - l1)) / (y(t1) - l1);
    if (b - a > 0.3) poly(out, 'steel', W.F, [[a, h - 0.05], [b, h - 0.05], [b, h + 0.05], [a, h + 0.05]], d + 0.04, FRAME);
  }
}

function shell(out, L) {
  for (const [name, { ring, h }] of Object.entries(blocks)) cap(out, 'roof', ring, h, name === 'hall' ? PAVING : ROOF_GREEN);
  // Steps between the roofs of neighbouring blocks.
  for (const [i, j, a, b] of [[0, 3, 'west', 'slope'], [1, 5, 'slope', 'middle'], [2, 7, 'middle', 'north'], [3, 9, 'north', 'hall']]) {
    const p = g[i],
      q = v[j],
      y = (n, r) => blocks[n].h(r);
    for (const [F, s, t, flip] of [[wallFace(p, q), p, q, 1], [wallFace(q, p), q, p, -1]]) {
      const lo = (r) => Math.min(y(a, r), y(b, r)) - 0.3,
        hi = (r) => Math.max(y(a, r), y(b, r));
      if (flip && Math.abs(y(a, p) - y(b, p)) + Math.abs(y(a, q) - y(b, q)) > 0.05)
        poly(out, 'panel', F, [[0, lo(s)], [F.length, lo(t)], [F.length, hi(t)], [0, hi(s)]], 0, STONE_DARK);
    }
  }
  if (L >= 1) {
    // Glass roofs over the spaces between the four main blocks.
    for (const [i, j, a, b] of [[1, 5, 'slope', 'middle'], [2, 7, 'middle', 'north'], [3, 9, 'north', 'hall']]) {
      const F = wallFace(g[i], v[j]),
        w = 1.7,
        s = 0.5,
        e = F.length - 0.4,
        y = (u, d) => {
          const p = flat(F.P(u, 0, d));
          return Math.max(blocks[a].h(p), blocks[b].h(p));
        },
        lo = (u, d) => [F.P(u, y(u, d) + 0.05, d)][0],
        top = (u) => F.P(u, y(u, 0) + 1, 0);
      quad4(out, 'glass', lo(s, w), lo(e, w), top(e), top(s), MIRROR);
      quad4(out, 'glass', lo(e, -w), lo(s, -w), top(s), top(e), MIRROR);
      tri(out, 'glass', lo(e, w), lo(e, -w), top(e), MIRROR);
      tri(out, 'glass', lo(s, -w), lo(s, w), top(s), MIRROR);
      if (L < 2) continue;
      for (let u = s + 2; u < e; u += L === 3 ? 2 : 4)
        for (const k of [1, -1]) {
          const c = [lo(u - 0.06, w * k), lo(u + 0.06, w * k), top(u + 0.06), top(u - 0.06)].map(([x, h, z]) => [x, h + 0.05, z]);
          quad4(out, 'steel', ...(k > 0 ? c : [c[1], c[0], c[3], c[2]]), RIB);
        }
    }
    // Paved strips that carry the rays over the roof to the rear front.
    for (const [n, p, q] of [['west', [-19.5, 38.4], [-53.7, 25.8]], ['slope', [-15, 29.6], [-46.8, 9.6]], ['middle', [-6, 21], [-28.4, -20.8]], ['north', [2, 15.4], [-7.6, -35.7]]]) {
      const F = wallFace(p, q),
        h = blocks[n].h,
        c = [[0, 1.2], [F.length, 1.2], [F.length, -1.2], [0, -1.2]].map(([u, d]) => {
          const r = F.P(u, 0, d);
          return [r[0], h(flat(r)) + 0.06, r[2]];
        });
      quad4(out, 'roof', ...c, PAVING);
    }
  }
}

/** Slab wall beside the rays with its leaning edge, darker diagonal field and glass corner. */
function slabs(out, L) {
  const wh = blocks.west.h,
    hh = blocks.hall.h,
    A = LEFT_WALL,
    top = (u) => wh(flat(A.P(u, 0))),
    n = A.length,
    W = { F: A, top };
  poly(out, 'panel', A, [[0, foundation], [n, foundation], [n, 0.5], [LEFT_CUT, top(LEFT_CUT)], [0, top(0)]], 0, STONE);
  quad4(out, 'panel', at(A, n, 0.5), at(A, n, 0.5, -SLAB), at(A, LEFT_CUT, top(LEFT_CUT), -SLAB), at(A, LEFT_CUT, top(LEFT_CUT)), STONE_DARK);
  quad4(out, 'panel', at(A, n, foundation), at(A, n, foundation, -SLAB), at(A, n, 0.5, -SLAB), at(A, n, 0.5), STONE_DARK);
  fan(out, 'panel', [at(A, n, foundation, -SLAB), at(A, LEFT_CUT - INNER, foundation, -SLAB), at(A, LEFT_CUT - INNER, top(LEFT_CUT), -SLAB), at(A, LEFT_CUT, top(LEFT_CUT), -SLAB), at(A, n, 0.5, -SLAB)], STONE_DARK);
  field(out, W, [0.15, 6.9, 2.1, 0.15], -1.5, 'glass', SMOKE, 0.05, L);
  if (L >= 1) poly(out, 'panel', A, [[26, 0.2], [n - 0.35, 0.6], [LEFT_CUT - 0.05, top(LEFT_CUT) - 0.05], [8.8, top(8.8) - 0.05]], 0.03, STONE_DARK);
  if (L >= 2) {
    abox(out, 'steel', [-22.2, GROUND - 1, 40.9], [-20.6, 3.3, 41.55], FRAME);
    poly(out, 'steel', A, [[0.1, -1.5], [0.25, -1.5], [0.25, top(0) - 0.2], [0.1, top(0) - 0.2]], 0.1, FRAME);
  }
  const B = RIGHT_WALL,
    m = B.length,
    t = (u) => hh(flat(B.P(u, 0)));
  poly(out, 'panel', B, [[0, foundation], [m, foundation], [m, t(m)], [RIGHT_CUT, t(RIGHT_CUT)], [0, 0.5]], 0, STONE);
  quad4(out, 'panel', at(B, 0, 0.5, -SLAB), at(B, 0, 0.5), at(B, RIGHT_CUT, t(RIGHT_CUT)), at(B, RIGHT_CUT, t(RIGHT_CUT), -SLAB), STONE_PALE);
  quad4(out, 'panel', at(B, 0, foundation, -SLAB), at(B, 0, foundation), at(B, 0, 0.5), at(B, 0, 0.5, -SLAB), STONE_PALE);
  fan(out, 'panel', [at(B, RIGHT_CUT + INNER, foundation, -SLAB), at(B, 0, foundation, -SLAB), at(B, 0, 0.5, -SLAB), at(B, RIGHT_CUT, t(RIGHT_CUT), -SLAB), at(B, RIGHT_CUT + INNER, t(RIGHT_CUT), -SLAB)], STONE_DARK);
  if (L >= 1) poly(out, 'panel', B, [[0.4, 0.6], [4.6, 0.2], [m - 0.1, t(m) - 0.05], [RIGHT_CUT + 0.05, t(RIGHT_CUT) - 0.05]], 0.03, STONE_DARK);
  if (L >= 1) poly(out, 'glass', B, [[7.6, -0.4], [11.4, -0.45], [m - 0.05, 2.8], [m - 0.05, 5.6]], 0.06, SMOKE);
  if (L < 2) return;
  poly(out, 'glass', B, [[5.6, 3.6], [8.6, 5], [6.9, 5.1]], 0.08, GOLD);
  for (const y of [1.6, 2.8, 4]) {
    const u0 = 7.6 + ((m - 7.65) * (y + 0.4)) / 6,
      u1 = Math.min(m - 0.05, 11.4 + ((m - 11.45) * (y + 0.45)) / 3.25);
    poly(out, 'steel', B, [[u0, y - 0.05], [u1, y - 0.05], [u1, y + 0.05], [u0, y + 0.05]], 0.1, FRAME);
  }
}

/** Glass wall behind the rays, golden towards both ends, under the dark edge of the roof. */
function curtain(out, L) {
  const chain = [leftIn, ...g, rightIn],
    owner = ['west', 'slope', 'middle', 'north', 'hall', 'hall', 'hall', 'hall'];
  for (let i = 0; i + 1 < chain.length; i++) {
    const F = wallFace(chain[i], chain[i + 1]),
      h = blocks[owner[i]].h,
      y0 = h(chain[i]),
      y1 = h(chain[i + 1]),
      n = F.length,
      end = i === 0 || i === chain.length - 2;
    poly(out, 'panel', F, [[0, foundation], [n, foundation], [n, GROUND + 0.1], [0, GROUND + 0.1]], 0, STONE);
    poly(out, 'glass', F, [[0, GROUND + 0.1], [n, GROUND + 0.1], [n, y1 - 0.7], [0, y0 - 0.7]], 0, SMOKE);
    poly(out, 'steel', F, [[0, y0 - 0.7], [n, y1 - 0.7], [n, y1], [0, y0]], 0, FRAME);
    if (L < 1) continue;
    const bays = Math.max(2, Math.round(n / (L === 1 ? 4 : 1.7)));
    for (let k = 0; k < bays; k++) {
      const a = (n * k) / bays,
        b = (n * (k + 1)) / bays;
      if (k % 2 === 0 || end) poly(out, 'glass', F, [[a, GROUND + 0.1], [b, GROUND + 0.1], [b, 4.6], [a, 4.6]], 0.03, k % 2 ? GOLD_PALE : GOLD);
      if (L >= 2 && k) poly(out, 'steel', F, [[a - 0.05, GROUND + 0.1], [a + 0.05, GROUND + 0.1], [a + 0.05, Math.min(y0, y1) - 0.7], [a - 0.05, Math.min(y0, y1) - 0.7]], 0.07, FRAME);
    }
    if (L >= 2) for (const y of [2.8, 4.6]) poly(out, 'steel', F, [[0, y - 0.05], [n, y - 0.05], [n, y + 0.05], [0, y + 0.05]], 0.08, FRAME);
  }
  if (L < 1) return;
  // Ceremonial doors in the middle of the arc.
  const F = wallFace(g[2], g[3]);
  poly(out, 'glass', F, [[3.6, GROUND - 0.1], [7.8, GROUND - 0.1], [7.8, 3.7], [3.6, 3.7]], 0.12, SMOKE);
  if (L >= 2) for (let u = 3.6; u < 7.9; u += 1.05) poly(out, 'steel', F, [[u - 0.06, GROUND - 0.1], [u + 0.06, GROUND - 0.1], [u + 0.06, 3.75], [u - 0.06, 3.75]], 0.17, RIB);
}

/** Ten leaning steel rays with golden stripes and a band of relief. */
function salute(out, L) {
  for (const { base, along, face, gold } of rays) {
    const F = facade(base, along),
      [tl, tr, br, bl] = face,
      cut = (y, s) => {
        // Point at the share s of the width on the height y of the leaning face.
        const e = (p, q) => p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]),
          a = e(bl, tl),
          b = e(br, tr);
        return [a + (b - a) * s, y];
      },
      strip = (y0, y1, s0, s1, slot, color, d) => poly(out, slot, F, [cut(y0, s0), cut(y0, s1), cut(y1, s1), cut(y1, s0)], d, color),
      foot = [cut(-0.6, 0), cut(-0.6, 1)],
      D = -0.95,
      P = (p, d) => F.P(p[0], p[1], d);
    poly(out, 'steel', F, [bl, br, tr, tl], 0, SILVER);
    fan(out, 'steel', [P(br, D), P(bl, D), P(tl, D), P(tr, D)], SILVER_BACK);
    quad4(out, 'steel', P(bl, D), P(bl, 0), P(tl, 0), P(tl, D), SILVER_SIDE);
    quad4(out, 'steel', P(br, 0), P(br, D), P(tr, D), P(tr, 0), SILVER_SIDE);
    quad4(out, 'steel', P(tl, 0), P(tr, 0), P(tr, D), P(tl, D), SILVER);
    // Concrete foot under the blade down into the ground.
    quad4(out, 'panel', P(foot[0], 0), P(foot[1], 0), P(br, 0), P(bl, 0), STONE_DARK);
    quad4(out, 'panel', P(foot[1], 0), P(foot[1], D), P(br, D), P(br, 0), STONE_DARK);
    quad4(out, 'panel', P(foot[0], D), P(foot[0], 0), P(bl, 0), P(bl, D), STONE_DARK);
    if (L < 1) continue;
    const yt = Math.min(tl[1], tr[1]) - 0.06;
    if (gold[1] - gold[0] > 0.1 || L >= 2) {
      strip(4.15, yt, gold[0], gold[1], 'glass', GOLD, 0.04);
      strip(0.9, 2.65, gold[0], gold[1], 'glass', GOLD, 0.04);
    }
    strip(2.7, 4.1, 0, 1, 'steel', RELIEF, 0.05);
    if (L < 2) continue;
    // Raised figures of the relief as irregular plates.
    const n = L === 3 ? 9 : 4;
    for (let k = 0; k < n; k++) {
      const s0 = (k + 0.15) / n,
        s1 = (k + 0.85) / n,
        a = 2.8 + 0.18 * ((k * 7) % 3),
        b = 3.65 + 0.12 * ((k * 5) % 4);
      strip(a, b, s0, s1, 'steel', k % 2 ? RELIEF_DARK : SILVER_SIDE, 0.12);
    }
    if (L === 3)
      for (const y of [1.6, 5, 5.9, 6.8, 7.7, 8.5]) {
        const [p, q] = [cut(y, 0.01), cut(y, 0.99)];
        poly(out, 'steel', F, [[p[0], y - 0.015], [q[0], y - 0.015], [q[0], y + 0.015], [p[0], y + 0.015]], 0.06, SILVER_BACK);
      }
  }
}

/** Rear and park fronts: they stand on the falling ground, so the park side shows a storey more than the main front. */
function sides(out, L) {
  const over = (W, h) => (u) => W.foot(u) + h;
  // Heavy stepped blocks towards the west, each with a leaning dark field and a glass corner.
  for (const [k, [i, b]] of [[2, 'west'], [3, 'slope'], [4, 'slope'], [5, 'middle'], [6, 'middle'], [7, 'north'], [8, 'north']].entries()) {
    const W = wall(out, i, b, k % 2 ? STONE_DARK : STONE),
      n = W.length;
    if (L < 1 || n < 8) continue;
    field(out, W, [n * 0.3, n * 0.62, n * 0.98, n * 0.68], over(W, 0.2), 'panel', k % 2 ? STONE : STONE_DARK, 0.03, L);
    field(out, W, [0.2, Math.min(4.5, n * 0.28), Math.min(1.6, n * 0.1), 0.2], over(W, 0.5), 'glass', SMOKE, 0.06, L);
  }
  for (const [i, bays] of [[9, 3], [10, 2], [11, 0], [12, 0], [13, 2], [14, 0], [15, 1], [16, 3], [17, 2]]) {
    const W = wall(out, i, 'hall', STONE),
      w = W.length / Math.max(1, bays);
    if (L >= 1) for (let k = 0; k < bays; k++) field(out, W, [w * (k + 0.1), w * (k + 0.55), w * (k + 0.85), w * (k + 0.4)], over(W, 0.5), 'glass', MIRROR, 0.05, L);
  }
  // Down the slope from the terrace: a leaning field of glass, a slab of stone with leaning edges, and from
  // there mirror glass over both storeys, round the corner to the park entrance.
  const S = wall(out, 19, 'hall', STONE),
    [FOOT, HEAD] = [11.7, 15.1];
  if (L >= 1) field(out, S, [4.5, 7.6, 10.8, 7.9], over(S, 0.1), 'glass', SMOKE, 0.05, L);
  field(out, S, [FOOT, S.length, S.length, HEAD], over(S, 0.1), 'glass', PARK_GLASS, 0.05, 0);
  wall(out, 20, 'hall', STONE_DARK);
  // Mirror glass over both storeys towards the park, with the visitors' entrance in the lower one.
  const M = wall(out, 18, 'hall', STONE),
    n = M.length,
    sill = parkDoor + 0.2;
  field(out, M, [0, n - 0.6, n - 0.6, 0], sill, 'glass', PARK_GLASS, 0.05, 0);
  if (L < 1) return;
  const c = n / 2,
    door = parkDoor + 3;
  poly(out, 'glass', M.F, [[c - 4.6, parkDoor - 0.1], [c + 4.6, parkDoor - 0.1], [c + 4.6, door], [c - 4.6, door]], 0.12, SMOKE);
  const box = (u0, u1, y0, y1, d0, d1, color) => {
    const p = (u, y, d) => M.F.P(u, y, d);
    quad4(out, 'steel', p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1), color);
    quad4(out, 'steel', p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
    quad4(out, 'steel', p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
    quad4(out, 'steel', p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
    quad4(out, 'steel', p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  };
  box(c - 5.2, c + 5.2, door, door + 0.3, 0, 2.2, SILVER);
  if (L < 2) return;
  const m = L === 3 ? 13 : 7,
    bar = (u, y0, y1, d, color) => poly(out, 'steel', M.F, [[u - 0.05, y0], [u + 0.05, y0], [u + 0.05, y1], [u - 0.05, y1]], d, color);
  for (let k = 0; k < m; k++) bar(Math.max(0.15, (n * k) / m), sill, M.top((n * k) / m) - 0.25, 0.08, FRAME);
  // Three bands on both sides of the corner, 3 m apart as the photograph shows them.
  const lean = (y, y0, y1) => FOOT + ((HEAD - FOOT) * (y - y0)) / (y1 - y0),
    [e0, e1] = [S.foot(FOOT) + 0.1, S.top(HEAD) - 0.25],
    s = S.length;
  for (const y of [-1.5, 1.45, 4.4]) {
    const h = y === 1.45 ? 0.12 : 0.05;
    poly(out, 'steel', M.F, [[0.1, y - h], [n - 0.6, y - h], [n - 0.6, y + h], [0.1, y + h]], 0.1, FRAME);
    poly(out, 'steel', S.F, [[lean(y - h, e0, e1), y - h], [s - 0.1, y - h], [s - 0.1, y + h], [lean(y + h, e0, e1), y + h]], 0.1, FRAME);
  }
  const step = n / m;
  for (let u = s - 0.15; u > FOOT + 0.3; u -= step) {
    const y1 = u < HEAD ? e0 + ((e1 - e0) * (u - FOOT)) / (HEAD - FOOT) : S.top(u) - 0.25;
    if (y1 - S.foot(u) > 0.5) poly(out, 'steel', S.F, [[u - 0.05, S.foot(u) + 0.1], [u + 0.05, S.foot(u) + 0.1], [u + 0.05, y1], [u - 0.05, y1]], 0.08, FRAME);
  }
  for (let k = 0; k <= 8; k++) bar(c - 4.6 + 1.15 * k, parkDoor - 0.1, door, 0.18, RIB);
  poly(out, 'steel', M.F, [[c - 4.6, parkDoor + 2.2], [c + 4.6, parkDoor + 2.2], [c + 4.6, parkDoor + 2.32], [c - 4.6, parkDoor + 2.32]], 0.17, RIB);
}

/**
 * Dome of the Hall of Victory with its red flag. The white ribs lie on great circles that lean a few degrees out of the vertical, one set to
 * each side, so they cross in two rows; between them the panes are sand-coloured up to the first row
 * and grey-blue elsewhere. Count, lean and rows follow three open photographs.
 */
function hallOfVictory(out, L) {
  const [cx, cz] = dome.center,
    lobes = L ? 24 : 12,
    step = (2 * Math.PI) / lobes,
    crossing = 0.85,
    crown = 1.38,
    foot = 0.096,
    lean = Math.tan(crossing) / Math.sin(foot),
    rows = [
      [0, 0.45, 0.9, crown],
      [0, 0.45, crossing, crown],
      [0, 0.3, 0.6, crossing, 1.03, 1.21, crown],
      [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.73, crossing, 0.97, 1.09, 1.21, crown],
    ][L],
    P = (a, t, by = 0) => [cx + (dome.radius + by) * Math.cos(a) * Math.cos(t), dome.spring + (dome.apex - dome.spring + by) * Math.sin(t), cz + (dome.radius + by) * Math.sin(a) * Math.cos(t)],
    // Half the opening between the two ribs of one foot: positive below the crossing, negative above it.
    opening = (t) => foot - Math.asin(Math.min(1, Math.tan(t) / lean)),
    pane = (a0, b0, t0, a1, b1, t1, color) => {
      if (b1 - a1 < 0.002) tri(out, 'glass', P(b0, t0), P(a0, t0), P((a1 + b1) / 2, t1), color);
      else if (b0 - a0 < 0.002) tri(out, 'glass', P((a0 + b0) / 2, t0), P(a1, t1), P(b1, t1), color);
      else quad4(out, 'glass', P(b0, t0), P(a0, t0), P(a1, t1), P(b1, t1), color);
    };
  lathe(out, 'steel', dome.center, [[6.2, dome.radius + 0.2, dome.radius + 0.2], [7.7, dome.radius + 0.2, dome.radius + 0.2], [7.72, dome.radius - 0.1, dome.radius - 0.1]], [12, 24, 48, 48][L], RIB, { capTop: false });
  lathe(out, 'glass', dome.center, [[7.6, dome.radius, dome.radius], [dome.spring, dome.radius, dome.radius]], [12, 24, 48, 48][L], SAND_GREY, { capTop: false });
  for (let j = 0; j + 1 < rows.length; j++) {
    const t0 = rows[j],
      t1 = rows[j + 1];
    for (let k = 0; k < lobes; k++) {
      const a = k * step,
        shade = (k * 7 + j * 5) % 11,
        sky = shade < 2 ? BLUE_DEEP : shade < 4 ? BLUE_PALE : BLUE,
        half = (t) => Math.min(step / 2, Math.abs(opening(t)));
      if (L === 0 || (L === 1 && t0 >= crossing)) {
        pane(a - step / 2, a + step / 2, t0, a - step / 2, a + step / 2, t1, j === 0 ? SAND_GREY : BLUE);
        continue;
      }
      const w0 = half(t0),
        w1 = half(t1);
      pane(a - w0, a + w0, t0, a - w1, a + w1, t1, t0 < crossing ? (shade % 3 === 1 ? SAND_GREY : SAND) : sky);
      if (step / 2 - Math.min(w0, w1) > 0.001) pane(a + w0, a + step - w0, t0, a + w1, a + step - w1, t1, (k * 5 + j * 3) % 9 < 2 ? BLUE_DEEP : (k * 5 + j * 3) % 9 < 4 ? BLUE_PALE : BLUE);
    }
  }
  lathe(out, L ? 'steel' : 'glass', dome.center, [[P(0, crown)[1], 2.16, 2.16], [dome.apex + 0.05, 1.5, 1.5]], L ? 24 : 12, L ? SILVER_BACK : BLUE);
  if (L >= 2) {
    const w = L === 3 ? 0.075 : 0.1,
      e = (t) => w / (dome.radius * Math.max(0.19, Math.cos(t)));
    for (let k = 0; k < lobes; k++)
      for (const s of [-1, 1]) {
        const a = (t) => k * step + s * opening(t);
        cylinderRib(out, a, e, k * step + s * foot);
        for (let j = 0; j + 1 < rows.length; j++) {
          const t0 = rows[j],
            t1 = rows[j + 1];
          quad4(out, 'steel', P(a(t0) + e(t0), t0, 0.07), P(a(t0) - e(t0), t0, 0.07), P(a(t1) - e(t1), t1, 0.07), P(a(t1) + e(t1), t1, 0.07), RIB);
        }
      }
    if (L === 3) {
      for (const t of rows.slice(0, -1))
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * 2 * Math.PI,
            b = ((i + 1) / 48) * 2 * Math.PI;
          quad4(out, 'steel', P(b, t - 0.005, 0.05), P(a, t - 0.005, 0.05), P(a, t + 0.005, 0.05), P(b, t + 0.005, 0.05), SILVER_BACK);
        }
      crownLadder(out, P);
    }
  }
  const [mx, mz] = L >= 2 ? [cx - 0.85, cz + 0.3] : [cx, cz];
  abox(out, 'steel', [mx - 0.07, dome.apex - 0.3, mz - 0.07], [mx + 0.07, 23.8, mz + 0.07], RIB);
  const flag = [[mx - 0.07, 23.7, mz], [mx - 1.75, 22.35, mz + 0.25], [mx - 0.75, 21.2, mz + 0.2], [mx - 0.07, 22, mz]];
  fan(out, 'textile', flag.toReversed(), RED);
  fan(out, 'textile', flag, RED);
}
/** The foot of a rib on the upright glass below the springing line. */
function cylinderRib(out, a, e, at) {
  const [cx, cz] = dome.center,
    r = dome.radius + 0.07,
    w = e(0),
    p = (b, y) => [cx + r * Math.cos(b), y, cz + r * Math.sin(b)];
  quad4(out, 'steel', p(at + w, 7.72), p(at - w, 7.72), p(at - w, dome.spring), p(at + w, dome.spring), RIB);
}
/** The curved service ladder that leaves the crown towards the park, on the right in all three photographs. */
function crownLadder(out, P) {
  const az = Math.atan2(-0.333, 0.944),
    from = 1.52,
    to = 1.02,
    n = 7,
    at = (i) => from + ((to - from) * i) / n,
    side = 0.035,
    lift = (i) => 0.25 + 0.55 * Math.sin((Math.PI * i) / n),
    rail = (i, s) => {
      const t = at(i),
        spread = (s * 0.4) / (dome.radius * Math.max(0.06, Math.cos(t)));
      return P(az + Math.max(-1.2, Math.min(1.2, spread)), t, lift(i));
    };
  for (let i = 0; i <= n; i++) {
    const l = rail(i, -1),
      r = rail(i, 1);
    beam(out, l, r, side);
    if (i < n) for (const s of [-1, 1]) beam(out, rail(i, s), rail(i + 1, s), side);
    if (i % 2 === 0) for (const s of [-1, 1]) beam(out, rail(i, s), P(az, at(i), -0.05), side);
  }
}
/** A square bar between two points. */
function beam(out, a, b, r) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    u = d.map((v) => v / l),
    h = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
    x = [u[1] * h[2] - u[2] * h[1], u[2] * h[0] - u[0] * h[2], u[0] * h[1] - u[1] * h[0]],
    m = Math.hypot(...x),
    p = x.map((v) => (v / m) * r),
    q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]],
    c = (o, i) => o.map((v, k) => v + (i === 0 ? p[k] : i === 1 ? q[k] : i === 2 ? -p[k] : -q[k]));
  for (let i = 0; i < 4; i++) quad4(out, 'steel', c(a, i), c(a, (i + 1) % 4), c(b, (i + 1) % 4), c(b, i), SILVER_BACK);
}

function build(out, L) {
  shell(out, L);
  slabs(out, L);
  curtain(out, L);
  salute(out, L);
  sides(out, L);
  hallOfVictory(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });

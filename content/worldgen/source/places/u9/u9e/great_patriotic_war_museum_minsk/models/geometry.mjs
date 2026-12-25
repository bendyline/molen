/**
 * Belarusian State Museum of the History of the Great Patriotic War, Minsk, drawn from open sources: the
 * mapped outline and dome (OpenStreetMap, ODbL), the published descriptions and an open photograph of the
 * main front whose camera was solved against that outline. See reference-rights/open-review.md.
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
import { dome, foundation, outline, rays } from './plan.mjs';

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
  BLUE = rgb('6f9cc8'),
  BLUE_DEEP = rgb('5787b6'),
  SAND = rgb('cdc7a0'),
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
  return { F, top: (u) => y0 + ((y1 - y0) * u) / F.length, length: F.length };
}
/** Slanted field of glass or darker stone let into a wall. */
function field(out, W, [b0, b1, t1, t0], low, slot, color, d, L) {
  const y = (u) => W.top(u) - (slot === 'glass' ? 0.25 : 0.04);
  poly(out, slot, W.F, [[b0, low], [b1, low], [t1, y(t1)], [t0, y(t0)]], d, color);
  if (slot !== 'glass' || L < 2) return;
  const rows = 5;
  for (let k = 1; k < rows; k++) {
    const t = k / rows,
      h = low + (Math.min(y(t0), y(t1)) - low) * t,
      a = b0 + ((t0 - b0) * (h - low)) / (y(t0) - low),
      b = b1 + ((t1 - b1) * (h - low)) / (y(t1) - low);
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
  if (L >= 2) poly(out, 'glass', B, [[5.6, 3.6], [8.6, 5], [6.9, 5.1]], 0.08, GOLD);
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

/** Rear and park fronts. */
function sides(out, L) {
  const low = [1.5, 1, 0.5, 0, -0.5, -0.6];
  // Heavy stepped blocks towards the west, each with a leaning dark field and a glass corner.
  for (const [k, [i, b]] of [[2, 'west'], [3, 'slope'], [4, 'slope'], [5, 'middle'], [6, 'middle'], [7, 'north'], [8, 'north']].entries()) {
    const W = wall(out, i, b, k % 2 ? STONE_DARK : STONE),
      n = W.length;
    if (L < 1 || n < 8) continue;
    field(out, W, [n * 0.3, n * 0.62, n * 0.98, n * 0.68], 0.2, 'panel', k % 2 ? STONE : STONE_DARK, 0.03, L);
    field(out, W, [0.2, Math.min(4.5, n * 0.28), Math.min(1.6, n * 0.1), 0.2], low[Math.min(5, k)], 'glass', SMOKE, 0.06, L);
  }
  for (const [i, bays] of [[9, 3], [10, 2], [11, 0], [12, 0], [13, 2], [14, 0], [15, 1], [16, 3], [17, 2]]) {
    const W = wall(out, i, 'hall', STONE),
      w = W.length / Math.max(1, bays);
    if (L >= 1) for (let k = 0; k < bays; k++) field(out, W, [w * (k + 0.1), w * (k + 0.55), w * (k + 0.85), w * (k + 0.4)], -0.4, 'glass', MIRROR, 0.05, L);
  }
  // Leaning fields of glass between slabs of stone beside the park entrance.
  const S = wall(out, 19, 'hall', STONE);
  if (L >= 1) for (const u of [1.2, 7.6, 14]) field(out, S, [u, u + 3.6, u + 5.6, u + 2.2], -0.4, 'glass', SMOKE, 0.05, L);
  wall(out, 20, 'hall', STONE_DARK);
  // Mirror glass towards the park with the lower public entrance.
  const M = wall(out, 18, 'hall', STONE),
    n = M.length;
  field(out, M, [0.6, n - 0.6, n - 0.6, 0.6], 0.15, 'glass', MIRROR, 0.05, L);
  if (L < 1) return;
  const c = n / 2;
  poly(out, 'glass', M.F, [[c - 4.6, -0.05], [c + 4.6, -0.05], [c + 4.6, 3], [c - 4.6, 3]], 0.12, SMOKE);
  const box = (u0, u1, y0, y1, d0, d1, color) => {
    const p = (u, y, d) => M.F.P(u, y, d);
    quad4(out, 'steel', p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1), color);
    quad4(out, 'steel', p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
    quad4(out, 'steel', p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
    quad4(out, 'steel', p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
    quad4(out, 'steel', p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  };
  box(c - 5.2, c + 5.2, 3, 3.3, 0, 2.2, SILVER);
  if (L < 2) return;
  const m = L === 3 ? 13 : 7;
  for (let k = 1; k < m; k++) {
    const u = (n * k) / m;
    poly(out, 'steel', M.F, [[u - 0.05, 0.15], [u + 0.05, 0.15], [u + 0.05, 6.4], [u - 0.05, 6.4]], 0.08, FRAME);
  }
  for (let k = 0; k <= 8; k++) poly(out, 'steel', M.F, [[c - 4.6 + 1.15 * k - 0.05, -0.05], [c - 4.6 + 1.15 * k + 0.05, -0.05], [c - 4.6 + 1.15 * k + 0.05, 3], [c - 4.6 + 1.15 * k - 0.05, 3]], 0.18, RIB);
}

/** Dome of the Hall of Victory: pale pointed fields in blue glass under crossing white ribs, and the red flag. */
function hallOfVictory(out, L) {
  const [cx, cz] = dome.center,
    lobes = [12, 15, 30, 30][L],
    per = [1, 2, 2, 4][L],
    sides = lobes * per,
    rows = [3, 5, 8, 10][L],
    P = (a, t, by = 0) => [cx + (dome.radius + by) * Math.cos(a) * Math.cos(t), dome.spring + (dome.apex - dome.spring + by) * Math.sin(t), cz + (dome.radius + by) * Math.sin(a) * Math.cos(t)],
    A = (i) => (i / sides) * 2 * Math.PI,
    T = (j) => ((j / rows) * Math.PI) / 2;
  lathe(out, 'steel', dome.center, [[6.2, dome.radius + 0.2, dome.radius + 0.2], [7.7, dome.radius + 0.2, dome.radius + 0.2], [7.72, dome.radius - 0.1, dome.radius - 0.1]], Math.min(60, sides), RIB, { capTop: false });
  lathe(out, 'glass', dome.center, [[7.6, dome.radius, dome.radius], [dome.spring, dome.radius, dome.radius]], Math.min(60, sides), SAND, { capTop: false });
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < sides; i++) {
      const phase = Math.abs((((i % per) + 0.5) / per - 0.5) * 2),
        h = (j + 0.5) / rows,
        pale = L > 0 ? phase < 0.95 - h * 1.35 : j === 0,
        color = pale ? SAND : (i + j) % 3 ? BLUE : BLUE_DEEP;
      const q = [P(A(i + 1), T(j)), P(A(i), T(j)), P(A(i), T(j + 1)), P(A(i + 1), T(j + 1))];
      if (j === rows - 1) tri(out, 'glass', q[0], q[1], q[2], color);
      else quad4(out, 'glass', ...q, color);
    }
  if (L >= 2) {
    // Pairs of ribs that lean against each other and meet below the crown.
    const steps = L === 3 ? 7 : 4,
      w = L === 3 ? 0.075 : 0.1;
    for (let k = 0; k < lobes; k++)
      for (const s of [-1, 1])
        for (let j = 0; j < steps; j++) {
          const t0 = (j / steps) * 1.36,
            t1 = ((j + 1) / steps) * 1.36,
            a = (t) => ((k + 0.5 + s * 0.5 * (1 - t / 0.78)) / lobes) * 2 * Math.PI,
            e = (t) => w / (dome.radius * Math.max(0.25, Math.cos(t)));
          quad4(out, 'steel', P(a(t0) + e(t0), t0, 0.07), P(a(t0) - e(t0), t0, 0.07), P(a(t1) - e(t1), t1, 0.07), P(a(t1) + e(t1), t1, 0.07), RIB);
        }
    if (L === 3)
      for (let j = 1; j < 8; j++) {
        const t = (j / 9) * (Math.PI / 2);
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * 2 * Math.PI,
            b = ((i + 1) / 60) * 2 * Math.PI;
          quad4(out, 'steel', P(b, t - 0.004, 0.05), P(a, t - 0.004, 0.05), P(a, t + 0.004, 0.05), P(b, t + 0.004, 0.05), SILVER_BACK);
        }
      }
    lathe(out, 'steel', dome.center, [[dome.apex - 0.35, 2.1, 2.1], [dome.apex + 0.15, 2, 2], [dome.apex + 0.3, 0.4, 0.4]], 16, RIB);
  }
  abox(out, 'steel', [cx - 0.07, dome.apex - 0.3, cz - 0.07], [cx + 0.07, 23.8, cz + 0.07], RIB);
  const flag = [[cx - 0.07, 23.7, cz], [cx - 1.75, 22.35, cz + 0.25], [cx - 0.75, 21.2, cz + 0.2], [cx - 0.07, 22, cz]];
  fan(out, 'textile', flag.toReversed(), RED);
  fan(out, 'textile', flag, RED);
}

function build(out, L) {
  shell(out, L);
  slabs(out, L);
  curtain(out, L);
  salute(out, L);
  sides(out, L);
  hallOfVictory(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });

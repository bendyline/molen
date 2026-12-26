/**
 * Former terminal of La Sabana airport, San José, now the Museo de Arte Costarricense. The east side
 * follows open photographs: a white two-storey corner block, a wide dark glazed arch under a terrace,
 * the lettering hall with its low hipped roof, a flat round-ended wing, the long tiled hall behind and
 * the control tower with two round corner turrets, a gallery and a lantern room.
 * +X runs south along the front, -Z faces the east car park, y = 0 is sea level + anchor elevation.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { base, floor, front, northEnd, rear, rearGround, southEnd } from './terminal-plan.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  whitewash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  creamTrim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.89 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.13 },
  carvedOak: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  casement: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const white = rgb('e9e6de'),
  gutter = rgb('f1efe9'),
  soffit = rgb('d9d5cb'),
  plinth = rgb('a3a19c'),
  footing = rgb('99968f');
const clay = rgb('cf7245'),
  ridgeTile = rgb('b9603a'),
  steel = rgb('2f3231'),
  oak = rgb('5b3a28'),
  pane = rgb('2b2523'),
  smoked = rgb('1f2122'),
  ink = rgb('26282a');
const tint = (c, k) => c.map((n) => n * k);
/** Height over the entrance floor. */
const Y = (h) => floor + h;
/** Facade seen from the car park: u = -x. */
const eastward = (z) => facade([0, z], [-1, 0]);
const E = eastward(front);

function plane(out, slot, F, a, b, lo, hi, d, c) {
  quad4(out, slot, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
}
/** Round-headed or square dark opening in plain plaster, with wooden bars and a thin sill. */
function arched(out, F, u, lo, hi, w, tier, { square = false, bars = 1, sill = true, d = 0.05, color = pane } = {}) {
  const r = w / 2,
    n = tier > 2 ? 8 : tier > 1 ? 6 : 4,
    head = square
      ? [[r, hi], [-r, hi]]
      : Array.from({ length: n + 1 }, (_, i) => {
          const a = (Math.PI * i) / n;
          return [r * Math.cos(a), hi - r + r * Math.sin(a)];
        });
  const line = [[-r, lo], [r, lo], ...head].map(([x, y]) => F.P(u + x, y, d));
  fan(out, 'casement', line, color);
  if (tier < 2) return;
  const wood = (x0, x1, y0, y1) => fbox(out, 'carvedOak', F, u + x0, u + x1, y0, y1, d, d + 0.05, oak);
  wood(-r, -r + 0.07, lo, square ? hi : hi - r);
  wood(r - 0.07, r, lo, square ? hi : hi - r);
  for (let i = 1; i <= bars; i++) wood((w * i) / (bars + 1) - r - 0.03, (w * i) / (bars + 1) - r + 0.03, lo, hi - (square ? 0 : r * 0.16));
  if (tier > 2 && !square) wood(-r, r, hi - r - 0.04, hi - r + 0.04);
  if (sill) fbox(out, 'creamTrim', F, u - r - 0.12, u + r + 0.12, lo - 0.12, lo, 0, 0.16, gutter);
}
/** Iron railing with a top and bottom rail, posts and, close up, small rings. */
function railing(out, points, lo, tier, height = 1) {
  if (!tier) return;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]],
      F = wallFace(a, b),
      L = F.length;
    fbox(out, 'iron', F, 0, L, lo + height - 0.06, lo + height, -0.03, 0.03, steel);
    if (tier === 1) {
      fbox(out, 'iron', F, 0, L, lo + 0.3, lo + 0.36, -0.03, 0.03, steel);
      continue;
    }
    fbox(out, 'iron', F, 0, L, lo + 0.1, lo + 0.14, -0.03, 0.03, steel);
    const n = Math.max(1, Math.round(L / (tier > 2 ? 0.24 : 0.5)));
    for (let k = 0; k <= n; k++) {
      const u = (L * k) / n,
        w = k % 4 ? 0.013 : 0.025;
      for (const s of [-1, 1]) {
        const q = [F.P(u - w, lo, 0.01 * s), F.P(u + w, lo, 0.01 * s), F.P(u + w, lo + height, 0.01 * s), F.P(u - w, lo + height, 0.01 * s)];
        quad4(out, 'iron', ...(s > 0 ? q : q.reverse()), steel);
      }
    }
    if (tier > 2) fbox(out, 'iron', F, 0, L, lo + height * 0.68, lo + height * 0.71, -0.02, 0.02, steel);
  }
}
/** Tiled roof over a rectangle: hips run to the ridge a-b; `open` ends stop in a gable or a wall. */
function tiled(out, [x0, x1, z0, z1], eave, ridge, top, tier, { back = eave } = {}) {
  const [ra, rb, rz] = ridge;
  const A = [x0, eave, z0],
    B = [x1, eave, z0],
    C = [x1, back, z1],
    D = [x0, back, z1],
    R = [ra, top, rz],
    S = [rb, top, rz];
  const strips = tier > 1 ? 5 : 1;
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  for (const [p, q, r, s] of [[B, A, R, S], [D, C, S, R], [A, D, R, R], [C, B, S, S]])
    for (let i = 0; i < strips; i++) {
      const [t, v] = [i / strips, (i + 1) / strips];
      const [a, b, c, d] = [mix(p, s, t), mix(q, r, t), mix(q, r, v), mix(p, s, v)];
      const c0 = tint(clay, 0.97 + 0.03 * ((i * 2) % 3));
      if (Math.hypot(...c.map((n, j) => n - d[j])) < 0.001) tri(out, 'tile', a, b, c, c0);
      else quad4(out, 'tile', a, b, c, d, c0);
    }
  if (!tier) return;
  // White gutter and soffit under the tiles.
  const ring = [[A, B], [B, C], [C, D], [D, A]];
  for (const [p, q] of ring) quad4(out, 'creamTrim', [q[0], q[1] - 0.16, q[2]], [p[0], p[1] - 0.16, p[2]], p, q, gutter);
  quad4(out, 'creamTrim', ...[A, B, C, D].map(([x, y, z]) => [x, y - 0.16, z]), soffit);
  if (tier < 2) return;
  for (const [p, q] of [[A, R], [B, S], [C, S], [D, R], [R, S]])
    if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.2) beam(out, 'tile', p, q, 0.22, 0.14, ridgeTile);
}
/** Cut the corners of an open line so that mapped chords read as a curve. */
function rounded(line, times) {
  let q = line;
  for (let k = 0; k < times; k++)
    q = [
      q[0],
      ...q.slice(0, -1).flatMap((a, i) => {
        const b = q[i + 1],
          at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        return [at(0.25), at(0.75)];
      }),
      q.at(-1),
    ];
  return q;
}
function walls(out, slot, line, lo, hi, color, d = 0) {
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    if (F.length > 0.001) plane(out, slot, F, 0, F.length, lo, hi, d, color);
  }
}
/** Points moved outward along the mean normal of an open line. */
function offset(line, d) {
  return line.map((p, i) => {
    const a = wallFace(line[Math.max(0, i - 1)], line[Math.max(0, i - 1) + 1]).normal,
      j = Math.min(line.length - 2, i),
      b = wallFace(line[j], line[j + 1]).normal,
      n = [a[0] + b[0], a[1] + b[1]],
      k = d / Math.max(0.6, Math.hypot(...n) ** 2 / 2);
    return [p[0] + n[0] * k, p[1] + n[1] * k];
  });
}
/** Two-storey corner block with the balcony. */
function cornerBlock(out, tier) {
  const [x0, x1, z0, z1] = [-15.69, -7.1, front, -0.2];
  const ring = outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  extrude(out, 'whitewash', ring, Y(0.3), Y(8.6), white, { top: false });
  extrude(out, 'base', ring, base, Y(0.3), footing, { top: false });
  tiled(out, [x0 - 0.95, x1 + 0.95, z0 - 0.8, z1 + 0.8], Y(8.72), [-11.4, -11.4 + 0.02, -5.5], Y(10.8), tier);
  if (tier) plane(out, 'base', E, -x1, -x0, base, Y(0.3), 0.04, plinth);
  if (!tier) {
    for (const x of [-8.85, -13.95]) {
      plane(out, 'casement', E, -x - 0.85, -x + 0.85, Y(5.6), Y(7.5), 0.05, pane);
      plane(out, 'casement', E, -x - 0.85, -x + 0.85, Y(1.2), Y(3.6), 0.05, pane);
    }
    plane(out, 'casement', E, 10.9, 11.9, Y(4.3), Y(7.7), 0.05, pane);
    return;
  }
  for (const x of [-8.32, -9.42, -13.36, -14.48]) {
    arched(out, E, -x, Y(5.6), Y(7.58), 0.76, tier, { sill: false });
    arched(out, E, -x, Y(1.2), Y(3.68), 0.76, tier, { sill: false });
  }
  for (const x of [-8.87, -13.92]) {
    fbox(out, 'creamTrim', E, -x - 1.1, -x + 1.1, Y(5.46), Y(5.6), 0, 0.14, gutter);
    fbox(out, 'creamTrim', E, -x - 0.98, -x + 0.98, Y(0.98), Y(1.2), 0, 0.3, gutter);
    if (tier < 2) continue;
    // Wrought iron over each lower pair: bars, side scrolls and a crest.
    for (const s of [-1, 1]) {
      const at = (u, h) => E.P(-x + s * u, Y(h), 0.2);
      const line = [at(1.2, 1), at(1.02, 1.5), at(0.98, 3), at(0.96, 3.62), at(0.5, 4.02), at(0.18, 3.92), at(0, 4.2)];
      for (let i = 0; i + 1 < line.length; i++) beam(out, 'iron', line[i], line[i + 1], 0.045, 0.045, steel);
      if (tier > 2)
        for (const u of [0.28, 0.42, 0.56, 0.7, 0.84]) beam(out, 'iron', at(u, 1.2), at(u, 3.4), 0.022, 0.022, steel);
    }
    if (tier > 2) for (const h of [1.7, 2.6, 3.1]) fbox(out, 'iron', E, -x - 0.98, -x + 0.98, Y(h), Y(h + 0.03), 0.18, 0.21, steel);
  }
  arched(out, E, 11.4, Y(4.32), Y(7.75), 1.06, tier, { sill: false });
  arched(out, E, 11.4, Y(0.12), Y(2.88), 1.06, tier, { square: true, sill: false, color: oak });
  fbox(out, 'creamTrim', E, 10.55, 12.25, Y(4.05), Y(4.3), 0, 0.86, gutter, { bottom: true });
  railing(out, [E.P(10.62, 0, 0.03), E.P(10.62, 0, 0.8), E.P(12.18, 0, 0.8), E.P(12.18, 0, 0.03)].map(([x, , z]) => [x, z]), Y(4.3), tier, 1.25);
  const S = wallFace([x1, front], [x1, -3.2]).normal[0] > 0 ? wallFace([x1, front], [x1, -3.2]) : wallFace([x1, -3.2], [x1, front]);
  arched(out, S, S.length / 2, Y(5.6), Y(7.58), 0.76, tier, {});
  const N = facade([x0, front], [0, 1]);
  for (const u of [3, 7.4]) arched(out, N, u, Y(5.6), Y(7.58), 0.76, tier, {});
}
/** Terrace over the wide glazed arch of the entrance. */
function entrance(out, tier) {
  const [xa, xb] = [4, -7.1],
    mid = -1.67,
    half = 4.55,
    n = [6, 10, 18, 26][tier],
    slab = Y(3.55),
    deck = Y(3.85);
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const t = -Math.cos((Math.PI * i) / n);
    return [-mid + half * t * (1 + 0.012 * (1 - Math.abs(t))), Y(1.15 + 1.8 * (1 - t * t) ** 0.65)];
  });
  const depth = 0.55;
  plane(out, 'whitewash', E, -xa, curve[0][0], Y(0), slab, 0, white);
  plane(out, 'whitewash', E, curve[n][0], -xb, Y(0), slab, 0, white);
  plane(out, 'base', E, -xa, -xb, base, Y(0), 0, footing);
  const line = [[curve[0][0], Y(0)], ...curve, [curve[n][0], Y(0)]];
  for (let i = 0; i < n; i++) {
    const [p, q] = [curve[i], curve[i + 1]];
    quad4(out, 'whitewash', E.P(p[0], p[1], 0), E.P(q[0], q[1], 0), E.P(q[0], slab, 0), E.P(p[0], slab, 0), white);
  }
  if (tier) {
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]];
      quad4(out, 'whitewash', E.P(p[0], p[1], 0), E.P(p[0], p[1], -depth), E.P(q[0], q[1], -depth), E.P(q[0], q[1], 0), soffit);
    }
    quad4(out, 'base', E.P(-mid - half, Y(0), 0), E.P(-mid + half, Y(0), 0), E.P(-mid + half, Y(0), -depth), E.P(-mid - half, Y(0), -depth), plinth);
  }
  fan(out, 'casement', [...line.slice(1, -1).reverse(), line[0], line.at(-1)].map(([u, y]) => E.P(u, y, tier ? -depth : 0.05)), smoked);
  if (tier > 1) {
    const top = (u) => Y(1.15 + 1.8 * Math.max(0, 1 - ((u + mid) / half) ** 2) ** 0.65);
    for (const k of [-3, -2, -1, 0, 1, 2, 3]) {
      const u = -mid + k * 1.18;
      fbox(out, 'iron', E, u - 0.025, u + 0.025, Y(0), top(u) - 0.02, -depth, -depth + 0.06, ink);
    }
    fbox(out, 'iron', E, -mid - 4.3, -mid + 4.3, Y(2.12), Y(2.17), -depth, -depth + 0.05, ink);
    for (const s of [-0.09, 0.09]) fbox(out, 'iron', E, -mid + s - 0.02, -mid + s + 0.02, Y(0.85), Y(1.5), -depth + 0.06, -depth + 0.1, rgb('b9bcbc'));
  }
  // Terrace slab and deck back to the hall.
  const T = (u, y, z) => [-u, y, z];
  fbox(out, 'creamTrim', E, -xa - (tier ? 0.0 : 0), -xb, slab, deck, 0, 0.6, gutter, { bottom: true });
  quad4(out, 'base', T(-xa, deck, front), T(-xb, deck, front), T(-xb, deck, -3.2), T(-xa, deck, -3.2), plinth);
  railing(out, [[3.1, front - 0.5], [xb, front - 0.5]], deck, tier);
  const H = eastward(-3.2);
  for (const x of [-0.35, -1.36, -2.36]) arched(out, H, -x, deck + 0.05, Y(6.1), 0.7, tier, { sill: false });
  if (tier < 2) return;
  // Costa Rican flag on its pole at the terrace edge.
  const pole = [-1.7, front - 0.35];
  beam(out, 'iron', [pole[0], deck, pole[1]], [pole[0], Y(9), pole[1]], 0.05, 0.05, rgb('c9ccc9'));
  const bands = [['2b3f8c', 1], ['f0f0ee', 1], ['c0272d', 2], ['f0f0ee', 1], ['2b3f8c', 1]];
  let y = Y(8.9);
  for (const [hex, k] of bands) {
    const lo = y - 0.16 * k;
    for (const s of [-1, 1]) {
      const q = [[pole[0], lo], [pole[0] + 1.5, lo - 0.25], [pole[0] + 1.5, y - 0.25], [pole[0], y]].map(([a, b]) => [a, b, pole[1] + 0.01 * s]);
      quad4(out, 'iron', ...(s > 0 ? q : q.reverse()), rgb(hex));
    }
    y = lo;
  }
}
const strokes = {
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  U: [[0, 1, 0, 0.2], [0, 0.2, 0.25, 0.05], [0.25, 0.05, 0.65, 0.05], [0.65, 0.05, 0.9, 0.2], [0.9, 0.2, 0.9, 1]],
  S: [[0.85, 0.95, 0.1, 0.95], [0.1, 0.95, 0.1, 0.55], [0.1, 0.55, 0.85, 0.45], [0.85, 0.45, 0.85, 0.05], [0.85, 0.05, 0.05, 0.05]],
  E: [[0, 0, 0, 1], [0, 0.95, 0.75, 0.95], [0, 0.52, 0.65, 0.52], [0, 0.06, 0.75, 0.06]],
  O: [[0, 0.25, 0, 0.75], [0, 0.75, 0.28, 0.96], [0.28, 0.96, 0.67, 0.96], [0.67, 0.96, 0.95, 0.75], [0.95, 0.75, 0.95, 0.25], [0.95, 0.25, 0.67, 0.04], [0.67, 0.04, 0.28, 0.04], [0.28, 0.04, 0, 0.25]],
  D: [[0, 0, 0, 1], [0, 0.95, 0.55, 0.95], [0.55, 0.95, 0.9, 0.7], [0.9, 0.7, 0.9, 0.3], [0.9, 0.3, 0.55, 0.05], [0.55, 0.05, 0, 0.05]],
  A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.2, 0.35, 0.7, 0.35]],
  R: [[0, 0, 0, 1], [0, 0.95, 0.7, 0.95], [0.7, 0.95, 0.7, 0.52], [0.7, 0.52, 0, 0.52], [0.35, 0.52, 0.8, 0]],
  T: [[0, 0.95, 0.85, 0.95], [0.42, 0.95, 0.42, 0]],
  C: [[0.85, 0.95, 0.3, 0.95], [0.3, 0.95, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.3, 0.05], [0.3, 0.05, 0.85, 0.05]],
  I: [[0.1, 0, 0.1, 1]],
  N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
};
function lettering(out, F, text, u0, y, size, weight) {
  let u = u0;
  for (const ch of text) {
    const w = size * 0.72;
    for (const [a, b, c, e] of strokes[ch] ?? []) beam(out, 'iron', F.P(u + a * w, y + b * size, 0.05), F.P(u + c * w, y + e * size, 0.05), size * weight, 0.03, ink);
    u += size * (ch === ' ' ? 0.4 : ch === 'I' ? 0.36 : 0.92);
  }
  return u;
}
/** Low hall that carries the name, under a hipped tile roof. */
function nameHall(out, tier) {
  const [xa, xb] = [18.8, 4];
  plane(out, 'whitewash', E, -xa, -xb, Y(0.18), Y(4.2), 0, white);
  plane(out, 'base', E, -xa, -xb, base, Y(0.18), 0, plinth);
  for (const [x, along] of [[xa, [0, -1]], [xb, [0, 1]]]) {
    const F = facade([x, along[1] < 0 ? -3.2 : front], along);
    plane(out, 'whitewash', F, 0, 7.411, x === xa ? base : Y(3.8), Y(4.2), 0, white);
  }
  tiled(out, [2.8, 19.6, front - 0.7, -3.2], Y(4.28), [7.9, 15.1, -6.2], Y(6.05), tier, { back: Y(5.05) });
  if (tier < 2) return;
  // Thin line of the frieze.
  fbox(out, 'creamTrim', E, -xa + 0.4, -xb - 0.4, Y(3.72), Y(3.76), 0, 0.04, soffit);
  const start = -16.7;
  lettering(out, E, 'MUSEO', start, Y(3.12), 0.46, 0.2);
  const a = lettering(out, E, 'DE', start, Y(2.5), 0.24, 0.16);
  const b = lettering(out, E, 'ARTE', a + 0.12, Y(2.5), 0.42, 0.2);
  lettering(out, E, 'COSTARRICENSE', b + 0.14, Y(2.5), 0.4, 0.1);
  // Round mark of the museum.
  const c = [-6.45, Y(2.75)],
    k = tier > 2 ? 28 : 14;
  for (let i = 0; i < k; i++) {
    const [p, q] = [i, i + 1].map((j) => (2 * Math.PI * j) / k);
    const at = (r, t) => E.P(c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), 0.05);
    quad4(out, 'iron', at(0.74, p), at(0.83, p), at(0.83, q), at(0.74, q), ink);
  }
  fbox(out, 'iron', E, c[0] - 0.78, c[0] + 0.78, c[1] - 0.05, c[1] + 0.05, 0.03, 0.06, ink);
  fbox(out, 'iron', E, c[0] - 0.05, c[0] + 0.05, c[1] - 0.42, c[1] + 0.78, 0.03, 0.06, ink);
  fbox(out, 'iron', E, c[0] - 0.4, c[0] - 0.05, c[1] - 0.42, c[1] - 0.33, 0.03, 0.06, ink);
}
/** Flat-roofed wing with the porch, a round south end and a solid parapet. */
function southWing(out, tier) {
  const cut = [0, 1, 2, 2][tier],
    // From the garden side round to the name hall, so that the walls look out.
    run = [...rounded(southEnd, cut).toReversed(), [18.8, front]];
  const slab = Y(3.45),
    deck = Y(3.65),
    [pa, pb] = [27, 19.35];
  for (let i = 0; i + 1 < run.length; i++) {
    const F = wallFace(run[i], run[i + 1]);
    const isFront = Math.abs(run[i][1] - front) < 0.01 && Math.abs(run[i + 1][1] - front) < 0.01;
    plane(out, 'base', F, 0, F.length, base, Y(0), 0, footing);
    if (!isFront) plane(out, 'whitewash', F, 0, F.length, Y(0), slab, 0, white);
  }
  // Porch in the straight part of the front.
  const lim = southEnd[0][0],
    open = pa;
  if (tier) {
    plane(out, 'whitewash', E, -lim, -open, Y(0), slab, 0, white);
    plane(out, 'whitewash', E, -pb, -18.8, Y(0), slab, 0, white);
    const head = [[-open, Y(2.35)], [-open + 0.35, Y(2.72)], [-open + 1.1, Y(2.95)], [-pb - 1.1, Y(2.95)], [-pb - 0.35, Y(2.72)], [-pb, Y(2.35)]];
    for (let i = 0; i + 1 < head.length; i++) {
      const [p, q] = [head[i], head[i + 1]];
      quad4(out, 'whitewash', E.P(p[0], p[1], 0), E.P(q[0], q[1], 0), E.P(q[0], slab, 0), E.P(p[0], slab, 0), white);
      quad4(out, 'whitewash', E.P(p[0], p[1], 0), E.P(p[0], p[1], -2.6), E.P(q[0], q[1], -2.6), E.P(q[0], q[1], 0), soffit);
    }
    const back = eastward(front + 2.6);
    plane(out, 'whitewash', back, -open, -pb, Y(0), Y(2.95), 0, white);
    for (const [u, s] of [[-open, 1], [-pb, -1]]) {
      const q = [E.P(u, Y(0), 0), E.P(u, Y(0), -2.6), E.P(u, Y(2.35), -2.6), E.P(u, Y(2.35), 0)];
      quad4(out, 'whitewash', ...(s > 0 ? q : q.reverse()), tint(white, 0.96));
    }
    quad4(out, 'base', E.P(-open, Y(0), 0), E.P(-pb, Y(0), 0), E.P(-pb, Y(0), -2.6), E.P(-open, Y(0), -2.6), plinth);
    arched(out, back, -open + 0.75, Y(0.02), Y(2.45), 1.12, tier, { sill: false });
  } else plane(out, 'whitewash', E, -lim, -18.8, Y(0), slab, 0, white);
  // Slab, deck and the parapet that wraps the round end.
  const lip = offset(run, 0.35);
  walls(out, 'creamTrim', lip, slab, deck, gutter);
  if (tier)
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b, c, d] = [run[i], run[i + 1], lip[i + 1], lip[i]].map(([x, z]) => [x, slab, z]);
      quad4(out, 'creamTrim', a, b, c, d, soffit);
    }
  extrude(out, 'base', outwardRing([...lip, [18.8, -3], [15.4, -3]]), deck - 0.02, deck, plinth);
  const solid = lip.filter((p) => !(p[0] < 29.2 && p[1] < 0));
  walls(out, 'whitewash', solid, deck, Y(4.76), white);
  if (tier) {
    const inner = offset(solid, -0.22).toReversed();
    walls(out, 'whitewash', inner, deck, Y(4.76), white);
    for (let i = 0; i + 1 < solid.length; i++) {
      const j = solid.length - 1 - i;
      const [a, b, c, d] = [solid[i], solid[i + 1], inner[j - 1], inner[j]].map(([x, z]) => [x, Y(4.76), z]);
      quad4(out, 'whitewash', a, b, c, d, gutter);
    }
    const fence = lip.filter((p) => p[0] < 29.6 && p[1] < 0 && p[0] > 19.6);
    const first = solid.filter((p) => p[1] < 0).at(-1) ?? solid.at(-1);
    railing(out, [first, ...fence, [19.8, front - 0.35]].map(([x, z]) => [x, z + 0.1]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.05), deck, tier);
    // Garden side, not seen in open photographs: plain arched doors.
    for (let i = 0; i + 1 < southEnd.length; i++) {
      const [a, b] = [southEnd[i], southEnd[i + 1]];
      if (Math.min(a[1], b[1]) < 6 || tier < 1) continue;
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const k = run.reduce((best, p, j) => (j + 1 < run.length && Math.hypot((p[0] + run[j + 1][0]) / 2 - m[0], (p[1] + run[j + 1][1]) / 2 - m[1]) < best[0] ? [Math.hypot((p[0] + run[j + 1][0]) / 2 - m[0], (p[1] + run[j + 1][1]) / 2 - m[1]), j] : best), [Infinity, 0])[1];
      const F = wallFace(run[k], run[k + 1]);
      if (F.length > 1.6) arched(out, F, F.length / 2, Y(0.05), Y(2.55), 1.1, tier, { sill: false });
    }
  }
}
/** Long hall behind, its tiled roof and the small round room at the south end. */
function longHall(out, tier) {
  const [x0, x1, z0, z1] = [-7.1, 20.1, -3.2, rear];
  const eave = Y(6.92),
    top = Y(8.55),
    rz = 3.65,
    F = eastward(z0),
    B = facade([x0, z1], [1, 0]),
    S = facade([x1, z1], [0, -1]);
  plane(out, 'whitewash', F, -x1, -x0, Y(3.4), eave, 0, white);
  plane(out, 'whitewash', B, 0, x1 - x0, base, eave, 0, white);
  plane(out, 'whitewash', S, 0, z1 - z0, Y(3.4), eave, 0, white);
  tri(out, 'whitewash', S.P(0, eave, 0), S.P(z1 - z0, eave, 0), S.P(z1 - rz, top, 0), white);
  const N = facade([x0, -0.2], [0, 1]);
  plane(out, 'whitewash', N, 0, z1 + 0.2, Y(3.4), eave, 0, white);
  tri(out, 'whitewash', N.P(0, eave, 0), N.P(z1 + 0.2, eave, 0), N.P(rz + 0.2, top, 0), white);
  const o = 0.7,
    drop = 0.12,
    g = 0.3,
    strips = tier > 1 ? 5 : 1;
  const slope = (F2, lo, hi) => {
    for (let i = 0; i < strips; i++) {
      const [t, v] = [i / strips, (i + 1) / strips],
        at = (u, k) => F2.P(u, eave - drop + (top - eave + drop) * k, -(rz - z0 + o) * k + o);
      quad4(out, 'tile', at(lo, t), at(hi, t), at(hi, v), at(lo, v), tint(clay, 0.97 + 0.03 * ((i * 2) % 3)));
    }
  };
  slope(F, -x1 - g, -x0 + 0.5);
  const back = facade([0, 2 * rz - z0], [1, 0]);
  slope(back, x0 - 0.5, x1 + g);
  if (tier) {
    for (const [H, lo, hi] of [[F, -x1 - g, -x0 + 0.5], [back, x0 - 0.5, x1 + g]]) {
      fbox(out, 'creamTrim', H, lo, hi, eave - 0.28, eave - 0.1, o - 0.12, o + 0.04, gutter, { bottom: true });
      quad4(out, 'creamTrim', H.P(lo, eave - 0.2, 0), H.P(hi, eave - 0.2, 0), H.P(hi, eave - 0.2, o), H.P(lo, eave - 0.2, o), soffit);
    }
  }
  if (tier > 1) beam(out, 'tile', [x0 - 0.5, top + 0.02, rz], [x1 + g, top + 0.02, rz], 0.24, 0.14, ridgeTile);
  // Round room against the south gable.
  const c = [19.3, 1.6],
    r = 3.05,
    n = [6, 10, 18, 24][tier],
    ring = (q, y) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [c[0] + q * Math.sin(a), y, c[1] + q * Math.cos(a)];
    });
  const [w0, w1, e0, e1] = [ring(r, Y(3.6)), ring(r, Y(6.7)), ring(r + 0.35, Y(6.62)), ring(r + 0.35, Y(6.78))];
  for (let i = 0; i < n; i++) {
    quad4(out, 'whitewash', w0[i], w0[i + 1], w1[i + 1], w1[i], white);
    tri(out, 'tile', e1[i], e1[i + 1], [c[0], Y(7.7), c[1]], clay);
    if (!tier) continue;
    quad4(out, 'creamTrim', e0[i], e0[i + 1], e1[i + 1], e1[i], gutter);
    quad4(out, 'creamTrim', w1[i], w1[i + 1], e0[i + 1], e0[i], soffit);
  }
  if (tier) {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * (i + 0.5)) / count,
        rr = r * Math.cos(Math.PI / n / 2),
        H = facade([c[0] + rr * Math.sin(a), c[1] + rr * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
      arched(out, H, 0, Y(4.75), Y(6.2), 0.72, tier, { sill: false });
    }
  }
  // Garden front, not seen in open photographs: groups of arched windows like those over the terrace.
  if (!tier) return;
  for (let x = -4.6; x < 14; x += 4.6) {
    for (const s of tier > 1 ? [-1, 0, 1] : [0]) arched(out, B, x - x0 + s, Y(4.75), Y(6.35), tier > 1 ? 0.7 : 1.9, tier, { sill: false });
    const g0 = Math.max(Y(0), rearGround(x));
    if (g0 + 2.9 < Y(4.4)) arched(out, B, x - x0, g0 + 0.8, g0 + 2.7, 1.1, tier, {});
  }
}
/** Rounded low end behind the corner block, with the outside stair seen beside it. */
function northWing(out, tier) {
  const cut = [0, 1, 2, 2][tier],
    line = rounded(northEnd, cut),
    ring = outwardRing([...line, [-7.1, rear], [-7.1, 0]]);
  extrude(out, 'whitewash', ring, Y(0), Y(4.1), white, { topSlot: 'base', topColor: plinth });
  extrude(out, 'base', ring, base, Y(0), footing, { top: false });
  const S = facade([-15.75, 0.24], [-1, 0]);
  const steps = tier > 1 ? 6 : 2;
  for (let i = 0; i < steps; i++) {
    const [a, b] = [(4.4 * i) / steps, (4.4 * (i + 1)) / steps];
    fbox(out, 'whitewash', S, a, b, Y(3.9), Y(5.5 - 1.3 * ((i + 0.5) / steps)), -1.3, 0, white);
  }
  if (tier) arched(out, S, 1.7, 0.95, Y(3.2), 1.5, tier, { sill: false, d: 0.09 });
}
const turned = (c, r, a, y) => [c[0] + r * Math.sin(a), y, c[1] + r * Math.cos(a)];
function drum(out, slot, c, n, r0, r1, lo, hi, color) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(2 * Math.PI * i) / n, (2 * Math.PI * (i + 1)) / n];
    if (r1) quad4(out, slot, turned(c, r0, a, lo), turned(c, r0, b, lo), turned(c, r1, b, hi), turned(c, r1, a, hi), color);
    else tri(out, slot, turned(c, r0, a, lo), turned(c, r0, b, lo), [c[0], hi, c[1]], color);
  }
}
/** Control tower. */
function tower(out, tier) {
  const c = [5.85, 7.4],
    square = (r) => [[c[0] - r, c[1] - r], [c[0] + r, c[1] - r], [c[0] + r, c[1] + r], [c[0] - r, c[1] + r]],
    body = 2.48,
    room = 2.27,
    // Gallery with rounded corners.
    k = [1, 2, 4, 6][tier],
    soft = (r, q) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([sx, sz], j) =>
      Array.from({ length: k + 1 }, (_, i) => {
        const a = Math.PI + (Math.PI / 2) * (j + i / k);
        return [c[0] + sx * (r - q) + q * Math.cos(a), c[1] + sz * (r - q) + q * Math.sin(a)];
      }),
    );
  extrude(out, 'whitewash', square(body), Y(5), Y(13.4), white, { top: false });
  const slab = outwardRing(soft(3.12, 1)),
    neck = outwardRing(soft(body + 0.02, 0.3));
  extrude(out, 'creamTrim', slab, Y(13.98), Y(14.3), gutter, { topSlot: 'base', topColor: plinth });
  for (let i = 0; i < slab.length; i++) {
    const j = (i + 1) % slab.length;
    quad4(out, 'whitewash', [neck[i][0], Y(13.25), neck[i][1]], [neck[j][0], Y(13.25), neck[j][1]], [slab[j][0], Y(13.98), slab[j][1]], [slab[i][0], Y(13.98), slab[i][1]], white);
  }
  extrude(out, 'whitewash', square(room), Y(14.2), Y(17.45), white, { top: false });
  const e = 2.92;
  tiled(out, [c[0] - e, c[0] + e, c[1] - e, c[1] + e], Y(17.62), [c[0] - 0.01, c[0] + 0.01, c[1]], Y(18.68), tier);
  const rail = outwardRing(soft(3.02, 0.95));
  railing(out, [...rail, rail[0]], Y(14.3), tier, 0.95);
  const sides = [[c[0], c[1], [-1, 0]], [c[0], c[1], [1, 0]], [c[0], c[1], [0, 1]], [c[0], c[1], [0, -1]]];
  for (const [i, [x, z, along]] of sides.entries()) {
    const F0 = facade([x, z], along),
      at = (r) => facade([x + F0.normal[0] * r, z + F0.normal[1] * r], along),
      L = at(room),
      W = at(body);
    if (tier) {
      arched(out, L, 0, Y(14.32), Y(16.85), 0.92, tier, { square: true, sill: false });
      for (const s of [-1, 1]) {
        arched(out, L, s * 1.02, Y(15.35), Y(16.72), 0.42, tier, { square: true, sill: false, bars: 0 });
        arched(out, L, s * 1.72, Y(15.35), Y(16.76), 0.42, tier, { sill: false, bars: 0 });
      }
    } else plane(out, 'casement', L, -1.9, 1.9, Y(15.35), Y(16.75), 0.05, pane);
    if (i > 1 && tier < 1) continue;
    arched(out, W, 0, Y(10.5), Y(12.6), 0.95, tier, { sill: false });
    if (i !== 1) arched(out, W, 0, Y(8.1), Y(9.55), 0.95, tier, { sill: false });
    if (!tier) continue;
    fbox(out, 'creamTrim', W, -0.68, 0.68, Y(10.2), Y(10.42), 0, 0.42, gutter, { bottom: true });
    if (tier > 1) railing(out, [W.P(-0.64, 0, 0.02), W.P(-0.64, 0, 0.38), W.P(0.64, 0, 0.38), W.P(0.64, 0, 0.02)].map(([a, , b]) => [a, b]), Y(10.42), tier, 0.92);
  }
  // Round turrets on the two front corners.
  const n = [6, 8, 14, 18][tier];
  for (const s of [-1, 1]) {
    const p = [c[0] + s * 2.4, c[1] - 2.3];
    drum(out, 'whitewash', p, n, 0.63, 0.63, Y(6.5), Y(11), white);
    drum(out, 'creamTrim', p, n, 0.63, 0.92, Y(11), Y(11.35), gutter);
    drum(out, 'creamTrim', p, n, 0.92, 0.92, Y(11.35), Y(11.52), gutter);
    drum(out, 'tile', p, n, 0.95, 0, Y(11.52), Y(12.15), clay);
    if (tier > 1) drum(out, 'tile', p, 8, 0.14, 0, Y(12.02), Y(12.4), ridgeTile);
  }
}
function build(out, tier) {
  cornerBlock(out, tier);
  entrance(out, tier);
  nameHall(out, tier);
  southWing(out, tier);
  longHall(out, tier);
  northWing(out, tier);
  tower(out, tier);
}
const options = (maxTriangles) => ({ grade: floor, maxTriangles });
export const buildSkyline = outward((out) => build(out, 0), options(1000));
export const buildDistrict = outward((out) => build(out, 1), options(4000));
export const buildStreet = outward((out) => build(out, 2), options(16000));
export const buildMaster = outward((out) => build(out, 3), options(22000));

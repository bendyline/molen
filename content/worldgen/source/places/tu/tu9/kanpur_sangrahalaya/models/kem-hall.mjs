/**
 * Kanpur Sangrahalaya, the former King Edward Memorial Hall: a two-storey hall with arcades, a clock tower
 * and a carriage porch in the middle of the west front, and a tower with an open domed pavilion at each end
 * of that front. +Z is west, toward the park; +X is south. Meters, y = 0 at the forecourt. The plan follows
 * OpenStreetMap way 1033118968. Heights and the west front were measured on the photograph Kanpur
 * Sangrahalaya by Sunshineroshan (2009, CC BY-SA 3.0), scaled by the mapped plan. The east and south sides
 * are not on it; they repeat the arcades of the north side.
 */
import {
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roofing: { slot: 'roof', graph: 'plaster_lime', roughness: 0.92 },
  shadow: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const wall = rgb('e2cf9f'),
  shade = rgb('bba883'),
  trim = rgb('c9a47c'),
  pink = rgb('c48e77'),
  dome = rgb('8d7c69'),
  drum = rgb('c2ab84'),
  roof = rgb('a89a84'),
  deep = rgb('57524d'),
  dark = rgb('3f3a37'),
  dial = rgb('d9d6cb');
const FOOT = -2;
/** Height of the string course, the main cornice and the parapet above it. */
const STRING = 6,
  CORNICE = 11.4,
  PARAPET = 12.7;

const F = {
  west: (z) => facade([0, z], [1, 0]),
  east: (z) => facade([0, z], [-1, 0]),
  north: (x) => facade([x, 0], [0, 1]),
  south: (x) => facade([x, 0], [0, -1]),
};
const panel = (out, slot, f, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
/** A block on a wall, from depth d0 to d1 in front of it, without its back. */
function bar(out, slot, f, u0, u1, y0, y1, d0, d1, color) {
  const p = (u, y, d) => f.P(u, y, d);
  panel(out, slot, f, u0, u1, y0, y1, d1, color);
  quad4(out, slot, p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
  quad4(out, slot, p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  quad4(out, slot, p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
  quad4(out, slot, p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
}
/** An upright block with a top and, when asked for, a bottom. */
function block(out, slot, [x0, x1], [z0, z1], y0, y1, color, bottom = false) {
  panel(out, slot, F.west(z1), x0, x1, y0, y1, 0, color);
  panel(out, slot, F.east(z0), -x1, -x0, y0, y1, 0, color);
  panel(out, slot, F.north(x0), z0, z1, y0, y1, 0, color);
  panel(out, slot, F.south(x1), -z1, -z0, y0, y1, 0, color);
  lid(out, slot, [x0, x1], [z0, z1], y1, color);
  if (bottom) quad4(out, slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
const lid = (out, slot, [x0, x1], [z0, z1], y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
/** The four walls of a block as [facade, start, end]. */
const sides = ([x0, x1], [z0, z1]) => ({
  west: [F.west(z1), x0, x1],
  east: [F.east(z0), -x1, -x0],
  north: [F.north(x0), z0, z1],
  south: [F.south(x1), -z1, -z0],
});
/** Sloping stone eaves round a block. */
function eaves(out, [x0, x1], [z0, z1], y, over, color = trim) {
  const ring = (o, h) => [
    [x0 - o, h, z0 - o],
    [x1 + o, h, z0 - o],
    [x1 + o, h, z1 + o],
    [x0 - o, h, z1 + o],
  ];
  const [low, edge, top] = [ring(over, y - over * 0.3), ring(over, y - over * 0.3 + 0.12), ring(0, y + 0.18)];
  const under = ring(0, y - 0.05);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'trim', low[j], low[i], edge[i], edge[j], color);
    quad4(out, 'trim', edge[j], edge[i], top[i], top[j], color);
    quad4(out, 'trim', low[i], low[j], under[j], under[i], pink);
  }
}
/** A parapet with a row of small dark openings, closed on the inside. */
function parapet(out, f, u0, u1, y0, y1, tier, thick = 0.35) {
  if (!tier) {
    panel(out, 'pale', f, u0, u1, y0, y1, 0, wall);
    quad4(out, 'pale', f.P(u1, y0, -0.05), f.P(u0, y0, -0.05), f.P(u0, y1, 0), f.P(u1, y1, 0), shade);
    return;
  }
  bar(out, 'pale', f, u0, u1, y0, y1, -thick, 0, wall);
  quad4(out, 'pale', f.P(u1, y0, -thick), f.P(u0, y0, -thick), f.P(u0, y1, -thick), f.P(u1, y1, -thick), shade);
  if (tier === 2) bar(out, 'trim', f, u0, u1, y1 - 0.16, y1 + 0.04, 0, 0.1, trim);
  const n = Math.max(1, Math.round((u1 - u0) / (tier === 2 ? 0.75 : 3)));
  const step = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const c = u0 + step * (i + 0.5);
    panel(out, 'shadow', f, c - step * 0.3, c + step * 0.3, y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.72, 0.03, deep);
  }
}
function arch(c, w, spring, peak, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [c + w * Math.cos(a), spring + (peak - spring) * Math.sin(a)];
  });
}
/** A stretch of wall with one arched opening: cut out and lined up close, a dark field farther away. */
function bay(out, f, [u0, u1], [y0, y1], o, tier) {
  const { c = (u0 + u1) / 2, w, sill = y0, spring, peak, depth = 1.5, fill = dark, through = false, posts = true } = o;
  const line = arch(c, w, spring, peak, tier === 2 ? 6 : 4);
  if (tier < 2 && !through) {
    panel(out, 'pale', f, u0, u1, y0, y1, 0, wall);
    const at = ([u, y]) => f.P(u, y, 0.05);
    quad4(out, 'shadow', at([c - w, sill]), at([c + w, sill]), at(line.at(-1)), at(line[0]), fill);
    for (let i = 1; i + 1 < line.length; i++) tri(out, 'shadow', at(line[0]), at(line[i + 1]), at(line[i]), fill);
    return;
  }
  panel(out, 'pale', f, u0, c - w, y0, y1, 0, wall);
  panel(out, 'pale', f, c + w, u1, y0, y1, 0, wall);
  if (sill > y0) {
    panel(out, 'pale', f, c - w, c + w, y0, sill, 0, wall);
    quad4(out, 'pale', f.P(c - w, sill, 0), f.P(c + w, sill, 0), f.P(c + w, sill, -depth), f.P(c - w, sill, -depth), shade);
  }
  const lined = [[c - w, sill], ...line, [c + w, sill]];
  for (let i = 1; i < lined.length; i++) {
    const [a, b] = [lined[i - 1], lined[i]];
    if (i > 1 && i < lined.length - 1)
      quad4(out, 'pale', f.P(a[0], a[1], 0), f.P(b[0], b[1], 0), f.P(b[0], y1, 0), f.P(a[0], y1, 0), wall);
    quad4(out, 'pale', f.P(a[0], a[1], -depth), f.P(b[0], b[1], -depth), f.P(b[0], b[1], 0), f.P(a[0], a[1], 0), shade);
  }
  // Slim reddish columns at both sides of the opening.
  if (tier === 2 && posts)
    for (const s of [-1, 1]) {
      const u = c + s * (w - 0.09);
      const post = (h, y2, y3, d, color) => {
        const at = (a, y, b) => f.P(u + a, y, b);
        quad4(out, 'trim', at(-h, y2, d), at(h, y2, d), at(h, y3, d), at(-h, y3, d), color);
        quad4(out, 'trim', at(-h, y2, -0.3), at(-h, y2, d), at(-h, y3, d), at(-h, y3, -0.3), color);
        quad4(out, 'trim', at(h, y2, d), at(h, y2, -0.3), at(h, y3, -0.3), at(h, y3, d), color);
      };
      post(0.1, Math.max(sill, 0), spring - 0.12, 0.06, pink);
      post(0.18, spring - 0.12, spring + 0.1, 0.12, trim);
    }
  if (through) return;
  const at = ([u, y]) => f.P(u, y, -depth);
  quad4(out, 'shadow', at(lined[0]), at(lined.at(-1)), at(line.at(-1)), at(line[0]), fill);
  for (let i = 1; i + 1 < line.length; i++) tri(out, 'shadow', at(line[0]), at(line[i + 1]), at(line[i]), fill);
}
/** Two storeys (or one of them) of `n` arches between a start and an end. */
function arcade(out, [f, u0, u1], n, tier, { rows = [0, 1], w = 1.15, foot = FOOT, depth = 1.5 } = {}) {
  const levels = [
    [foot, STRING, { w, depth, sill: 0, spring: 2.9, peak: 4 }],
    [STRING, CORNICE, { w, depth, sill: STRING + 0.95, spring: 8.9, peak: 10 }],
  ];
  if (!tier) {
    // One joined band of openings a storey.
    for (const r of rows) {
      const [y0, y1, o] = levels[r];
      panel(out, 'pale', f, u0, u1, y0, y1, 0, wall);
      const step = (u1 - u0) / n;
      const m = Math.max(1, Math.round(n / 2));
      for (let i = 0; i < m; i++) {
        const c = u0 + ((u1 - u0) * (i + 0.5)) / m;
        const half = (step * n) / m / 2 - 0.55;
        panel(out, 'shadow', f, c - half, c + half, o.sill, o.peak - 0.3, 0.06, dark);
      }
    }
    return;
  }
  const step = (u1 - u0) / n;
  for (const r of rows) {
    const [y0, y1, o] = levels[r];
    for (let i = 0; i < n; i++) {
      const [a, b] = [u0 + i * step, u0 + (i + 1) * step];
      bay(out, f, [a, b], [y0, y1], o, tier);
      if (r && tier === 2) bar(out, 'trim', f, (a + b) / 2 - w, (a + b) / 2 + w, o.sill - 0.75, o.sill, 0, 0.06, trim);
    }
  }
}
/** The string course and the main cornice along a wall. */
function courses(out, [f, u0, u1], tier, { string = true, main = true, extend = 0 } = {}) {
  if (!tier) {
    if (main) panel(out, 'trim', f, u0, u1, CORNICE - 0.25, CORNICE + 0.2, 0.08, trim);
    return;
  }
  if (string) bar(out, 'trim', f, u0 - extend * 0.6, u1 + extend * 0.6, STRING - 0.12, STRING + 0.12, 0, 0.32, trim);
  if (main) bar(out, 'trim', f, u0 - extend, u1 + extend, CORNICE - 0.14, CORNICE + 0.14, 0, 0.5, trim);
}
/** A small window with a hood on brackets and a sill. */
function hooded(out, f, u, y, tier, w = 0.42, h = 1.25) {
  panel(out, 'shadow', f, u - w, u + w, y, y + h, 0.05, dark);
  if (tier < 2) return;
  bar(out, 'trim', f, u - w * 2.1, u + w * 2.1, y + h + 0.12, y + h + 0.32, 0, 0.5, pink);
  bar(out, 'trim', f, u - w * 1.5, u + w * 1.5, y + h + 0.32, y + h + 0.75, 0, 0.1, trim);
  bar(out, 'trim', f, u - w * 1.6, u + w * 1.6, y - 0.24, y - 0.06, 0, 0.2, pink);
  for (const s of [-1, 1]) panel(out, 'trim', f, u + s * w * 1.3 - 0.1, u + s * w * 1.3 + 0.1, y - 0.06, y + h + 0.12, 0.06, trim);
}
/** Onion-shaped dome with its drum and finial; `y` is the foot and `h` the height to the tip. */
function cupola(out, center, y, r, h, tier) {
  const n = [6, 10, 18][tier];
  profile(
    out,
    [
      [y, r, r],
      [y + h * 0.17, r, r, 'roofing', drum],
      ...(tier ? [[y + h * 0.19, r * 1.12, r * 1.12, 'trim', drum]] : []),
      ...(tier ? [[y + h * 0.24, r * 1.02, r * 1.02, 'trim', drum]] : []),
      [y + h * 0.38, r * 1.04, r * 1.04, 'roofing', dome],
      ...(tier ? [[y + h * 0.52, r * 0.85, r * 0.85, 'roofing', dome]] : []),
      [y + h * 0.63, r * 0.52, r * 0.52, 'roofing', dome],
      ...(tier === 2
        ? [
            [y + h * 0.66, r * 0.6, r * 0.6, 'trim', dome],
            [y + h * 0.69, r * 0.42, r * 0.42, 'trim', drum],
          ]
        : []),
      [y + h * 0.74, r * 0.13, r * 0.13, 'roofing', dome],
      ...(tier === 2
        ? [
            [y + h * 0.8, r * 0.2, r * 0.2, 'trim', drum],
            [y + h * 0.86, r * 0.07, r * 0.07, 'trim', drum],
          ]
        : []),
      [y + h, r * 0.02, r * 0.02, 'trim', drum],
    ],
    n,
    center,
  );
}
/** Tiny domed pavilion on a parapet or gable. */
function finial(out, [x, z], y, tier, s = 0.5, h = 2.3) {
  if (!tier) {
    profile(out, [[y - 0.2, s, s], [y + h * 0.8, 0.05, 0.05, 'trim', trim]], 4, [x, z]);
    return;
  }
  if (tier === 2) {
    block(out, 'trim', [x - s, x + s], [z - s, z + s], y, y + h * 0.2, trim);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [cx, cz] = [x + a * s * 0.72, z + b * s * 0.72];
      block(out, 'trim', [cx - 0.08, cx + 0.08], [cz - 0.08, cz + 0.08], y + h * 0.2, y + h * 0.52, pink);
    }
  } else block(out, 'trim', [x - s * 0.7, x + s * 0.7], [z - s * 0.7, z + s * 0.7], y, y + h * 0.52, pink);
  profile(
    out,
    [
      [y + h * 0.5, s * 1.5, s * 1.5],
      [y + h * 0.56, s * 1.5, s * 1.5, 'trim', trim],
      [y + h * 0.6, s * 0.9, s * 0.9, 'trim', trim],
      [y + h * 0.74, s * 0.85, s * 0.85, 'roofing', dome],
      [y + h * 0.85, s * 0.3, s * 0.3, 'roofing', dome],
      [y + h, 0.03, 0.03, 'trim', trim],
    ],
    tier === 2 ? 8 : 5,
    [x, z],
  );
}

/** One of the two end towers of the west front, with its open pavilion and dome. */
function endTower(out, xs, zs, faces, tier) {
  const all = sides(xs, zs);
  const [cx, cz] = [(xs[0] + xs[1]) / 2, (zs[0] + zs[1]) / 2];
  for (const key of ['west', 'north', 'south']) {
    const [f, u0, u1] = all[key];
    panel(out, 'pale', f, u0, u1, FOOT, CORNICE, 0, wall);
    courses(out, all[key], tier, { extend: key === 'west' ? 0.4 : 0 });
    if (!tier || !faces.includes(key)) continue;
    for (const y of [1.7, 7.5]) hooded(out, f, (u0 + u1) / 2, y, tier);
    if (tier === 2) for (const u of [u0, u1 - 0.32]) bar(out, 'pale', f, u, u + 0.32, 0, CORNICE - 0.14, 0, 0.07, wall);
  }
  lid(out, 'pale', xs, zs, CORNICE - 0.02, wall);
  const [half, top] = [(xs[1] - xs[0]) / 2 - 0.25, 13.5];
  const at = [
    [cx - half, cx + half],
    [cz - half, cz + half],
  ];
  block(out, 'pale', ...at, CORNICE, top - 0.2, wall);
  const rim = [
    [cx - half - 0.3, cx + half + 0.3],
    [cz - half - 0.3, cz + half + 0.3],
  ];
  block(out, 'trim', ...rim, top - 0.35, top, pink, true);
  if (!tier) block(out, 'shadow', ...at.map(([a, b]) => [a + 0.3, b - 0.3]), top, 16.7, deep);
  else {
    // Four columns a side carry the roof; one can look through.
    for (const [f, u0, u1] of Object.values(sides(...rim))) {
      bar(out, 'trim', f, u0, u1, top, top + 0.75, -0.18, 0, pink);
      quad4(out, 'trim', f.P(u1, top, -0.18), f.P(u0, top, -0.18), f.P(u0, top + 0.75, -0.18), f.P(u1, top + 0.75, -0.18), pink);
    }
    for (const [f, u0, u1] of Object.values(sides(...at))) {
      const n = tier === 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const u = u0 + ((u1 - u0) * i) / n + 0.02;
        const s = tier === 2 ? 0.2 : 0.4;
        block3(out, f, u, u + s, top, 15.7, s, pink);
      }
      bar(out, 'trim', f, u0, u1, 15.6, 16.5, -0.3, 0, trim);
      quad4(out, 'trim', f.P(u1, 15.6, -0.3), f.P(u0, 15.6, -0.3), f.P(u0, 16.5, -0.3), f.P(u1, 16.5, -0.3), trim);
    }
    quad4(out, 'trim', [at[0][0], 16.45, at[1][0]], [at[0][1], 16.45, at[1][0]], [at[0][1], 16.45, at[1][1]], [at[0][0], 16.45, at[1][1]], shade);
  }
  eaves(out, ...at, 16.65, tier ? 0.85 : 0.6);
  block(out, 'pale', ...at, 16.7, 17.55, drum);
  if (tier === 2)
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const [x, z] = [at[0][a] + (a ? -0.6 : 0), at[1][b] + (b ? -0.6 : 0)];
        block(out, 'pale', [x, x + 0.6], [z, z + 0.6], 17.55, 18.1, drum);
      }
  cupola(out, [cx, cz], 17.5, 1.85, 4.7, tier);
}
/** A square post behind a wall line. */
function block3(out, f, u0, u1, y0, y1, thick, color) {
  const ring = [
    [u0, 0],
    [u1, 0],
    [u1, -thick],
    [u0, -thick],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    quad4(out, 'trim', f.P(a[0], y0, a[1]), f.P(b[0], y0, b[1]), f.P(b[0], y1, b[1]), f.P(a[0], y1, a[1]), color);
  });
}

const BODY = { x: [-20.3, 21.6], z: [-11, 13.4] };
const MIDDLE = { x: [-5.8, 7.4], z: [13.4, 17.6] };
const PORCH = { x: [-1.4, 5.9], z: [17.6, 21.4] };
const NORTH = [
    [-20.3, -15.3],
    [13.4, 19],
  ],
  SOUTH = [
    [15.8, 21.4],
    [13.4, 19],
  ];

function clockTower(out, tier) {
  const [xs, zs] = [
    [-3.6, 1.2],
    [11.6, 16.4],
  ];
  const [cx, cz] = [(xs[0] + xs[1]) / 2, (zs[0] + zs[1]) / 2];
  const square = (h) => [
    [cx - h, cx + h],
    [cz - h, cz + h],
  ];
  block(out, 'pale', xs, zs, CORNICE, 17.2, wall);
  eaves(out, xs, zs, 17.1, 0.6);
  block(out, 'pale', ...square(2.36), 17.05, 19.7, wall);
  block(out, 'trim', ...square(2.62), 19.5, 19.9, pink, true);
  if (tier)
    for (const [f, u0, u1] of Object.values(sides(...square(2.62)))) {
      bar(out, 'trim', f, u0, u1, 19.9, 20.75, -0.2, 0, trim);
      quad4(out, 'trim', f.P(u1, 19.9, -0.2), f.P(u0, 19.9, -0.2), f.P(u0, 20.75, -0.2), f.P(u1, 20.75, -0.2), trim);
      const w = 0.42;
      if (tier === 2) panel(out, 'shadow', f, (u0 + u1) / 2 - w * 2, (u0 + u1) / 2 + w * 2, 20.12, 20.45, 0.03, deep);
    }
  block(out, 'pale', ...square(2.08), 19.9, 24.4, wall);
  for (const [f, u0, u1] of Object.values(sides(...square(2.08)))) {
    const c = (u0 + u1) / 2;
    const ring = (r, d, n) =>
      Array.from({ length: n }, (_, i) => f.P(c + r * Math.cos((2 * Math.PI * i) / n), 22.35 + r * Math.sin((2 * Math.PI * i) / n), d));
    const n = [6, 8, 16][tier];
    const disk = (r, d, color, slot = 'shadow') => {
      const q = ring(r, d, n);
      for (let i = 1; i + 1 < n; i++) tri(out, slot, q[0], q[i], q[i + 1], color);
    };
    disk(1.22, 0.06, dark);
    if (!tier) continue;
    disk(0.62, 0.09, dial);
    if (tier < 2) continue;
    // Light hour marks on the dark ring, and two hands.
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      const p = (r, s) => f.P(c + r * Math.cos(a) - s * Math.sin(a), 22.35 + r * Math.sin(a) + s * Math.cos(a), 0.1);
      quad4(out, 'shadow', p(0.76, -0.07), p(1.08, -0.07), p(1.08, 0.07), p(0.76, 0.07), dial);
    }
    for (const [a, l] of [
      [2.1, 0.62],
      [0.5, 0.95],
    ]) {
      const p = (r, s) => f.P(c + r * Math.cos(a) - s * Math.sin(a), 22.35 + r * Math.sin(a) + s * Math.cos(a), 0.12);
      quad4(out, 'shadow', p(-0.15, -0.05), p(l, -0.05), p(l, 0.05), p(-0.15, 0.05), dark);
    }
    for (const u of [u0, u1 - 0.34]) bar(out, 'pale', f, u, u + 0.34, 20.75, 24.2, 0, 0.08, wall);
  }
  eaves(out, ...square(2.08), 24.35, tier ? 0.72 : 0.5);
  block(out, 'pale', ...square(2.15), 24.4, 25.5, drum);
  if (tier === 2)
    for (const a of [-1, 0, 1])
      for (const b of [-1, 0, 1]) {
        if (!a && !b) continue;
        const [x, z] = [cx + a * 1.8, cz + b * 1.8];
        block(out, 'pale', [x - 0.33, x + 0.33], [z - 0.33, z + 0.33], 25.5, 25.95, drum);
      }
  cupola(out, [cx, cz], 25.4, 1.95, 5.6, tier);
  if (!tier) return;
  const [f, u0, u1] = sides(xs, zs).west;
  hooded(out, f, (u0 + u1) / 2, 13.1, tier, 0.42, 0.9);
  for (const key of ['west', 'north', 'south']) {
    const [g, a, b] = sides(xs, zs)[key];
    if (tier === 2) panel(out, 'trim', g, (a + b) / 2 - 0.5, (a + b) / 2 + 0.5, 15.5, 16, 0.05, pink);
  }
}

function middle(out, tier) {
  const { x, z } = MIDDLE;
  const all = sides(x, z);
  const [f] = all.west;
  // Left of the porch a plain bay with two windows, right of it the entrance under a terrace.
  panel(out, 'pale', f, x[0], x[1], FOOT, STRING, 0, wall);
  panel(out, 'pale', f, x[0], -1.8, STRING, CORNICE, 0, wall);
  if (tier) {
    const rows = [
      [-1.8, 0.1, 0.62],
      [0.1, 2, 0.62],
    ];
    for (const [a, b, w] of rows)
      bay(out, f, [a, b], [STRING, CORNICE], { w, sill: STRING + 0.2, spring: 8.4, peak: 9.2, posts: false }, tier);
    panel(out, 'pale', f, 2, x[1], STRING, CORNICE, 0, wall);
    for (const y of [1.7, 7.5]) hooded(out, f, -3.9, y, tier);
    hooded(out, f, 4.7, 7.3, tier);
    hooded(out, f, 3.4, 1.7, tier);
    if (tier === 2) for (const u of [x[0], -2, x[1] - 0.32]) bar(out, 'pale', f, u, u + 0.32, 0, CORNICE - 0.14, 0, 0.08, wall);
  } else panel(out, 'pale', f, -1.8, x[1], STRING, CORNICE, 0, wall);
  for (const key of ['north', 'south']) {
    const [g, a, b] = all[key];
    panel(out, 'pale', g, a, b, FOOT, CORNICE, 0, wall);
    if (tier) for (const y of [1.7, 7.5]) hooded(out, g, (a + b) / 2, y, tier);
    courses(out, all[key], tier);
    parapet(out, g, a, b, CORNICE, PARAPET, tier);
  }
  courses(out, all.west, tier, { extend: 0.4 });
  parapet(out, f, x[0], x[1], CORNICE, PARAPET, tier);
  lid(out, 'roofing', x, z, CORNICE + 0.05, roof);
  finial(out, [x[0] + 0.55, z[1] - 0.55], PARAPET, tier, 0.55, 2.5);

  // The porch: an open arch on three sides, a terrace with a balustrade and two small pavilions.
  const open = sides(PORCH.x, PORCH.z);
  for (const key of ['west', 'north', 'south']) {
    const [g, a, b] = open[key];
    const o = { w: key === 'west' ? 1.85 : 1.2, sill: FOOT, spring: 2.9, peak: 4.9, depth: 0.6, through: true, posts: false };
    if (tier) bay(out, g, [a, b], [FOOT, STRING], o, tier);
    else bay(out, g, [a, b], [FOOT, STRING], { ...o, sill: 0, through: false }, 0);
    if (tier === 2) quad4(out, 'pale', g.P(b, STRING - 0.1, -0.7), g.P(a, STRING - 0.1, -0.7), g.P(a, 5, -0.7), g.P(b, 5, -0.7), shade);
    courses(out, [g, a, b], tier, { main: false, extend: key === 'west' ? 0.4 : 0 });
    parapet(out, g, a, b, STRING, STRING + 1.25, tier);
  }
  lid(out, 'roofing', PORCH.x, PORCH.z, STRING + 0.08, roof);
  if (tier) quad4(out, 'pale', [PORCH.x[0], 5.4, PORCH.z[0]], [PORCH.x[1], 5.4, PORCH.z[0]], [PORCH.x[1], 5.4, PORCH.z[1]], [PORCH.x[0], 5.4, PORCH.z[1]], shade);
  for (const px of [PORCH.x[0] + 0.5, PORCH.x[1] - 0.5]) finial(out, [px, PORCH.z[1] - 0.5], STRING + 1.25, tier, 0.5, 2.1);
}

/** The raised hall with its low gabled roof and the little pavilions on both gables. */
function hall(out, tier) {
  const [x0, x1] = [-17.9, 21.2];
  const [z0, z1] = [-8.4, 11];
  const [ridge, low, high] = [(z0 + z1) / 2, 14.4, 16.6];
  panel(out, 'pale', F.west(z1), x0, x1, CORNICE, low, 0, wall);
  panel(out, 'pale', F.east(z0), -x1, -x0, CORNICE, low, 0, wall);
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const f = s < 0 ? F.north(x) : F.south(x);
    const at = (z, y, d = 0) => f.P(s < 0 ? z : -z, y, d);
    // From left to right as seen from outside.
    const [left, right] = s < 0 ? [z0, z1] : [z1, z0];
    const line = [
      [left, low],
      [ridge, high],
      [right, low],
    ];
    quad4(out, 'pale', at(left, CORNICE), at(right, CORNICE), at(right, low), at(left, low), wall);
    tri(out, 'pale', at(left, low), at(right, low), at(ridge, high), wall);
    for (let i = 1; i < 3; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const up = 0.4;
      quad4(out, 'trim', at(a[0], a[1], 0.15), at(b[0], b[1], 0.15), at(b[0], b[1] + up, 0.15), at(a[0], a[1] + up, 0.15), trim);
      if (!tier) continue;
      quad4(out, 'trim', at(b[0], b[1] - 0.1, -0.3), at(a[0], a[1] - 0.1, -0.3), at(a[0], a[1] + up, -0.3), at(b[0], b[1] + up, -0.3), trim);
      quad4(out, 'trim', at(a[0], a[1] + up, 0.15), at(b[0], b[1] + up, 0.15), at(b[0], b[1] + up, -0.3), at(a[0], a[1] + up, -0.3), trim);
    }
    const t = 0.62;
    const spots = [
      [z0, low],
      [z0 + (ridge - z0) * t, low + (high - low) * t],
      [z1 - (z1 - ridge) * t, low + (high - low) * t],
      [z1, low],
    ];
    for (const [z, y] of spots) finial(out, [x - s * 0.2, Math.min(z1 - 0.4, Math.max(z0 + 0.4, z))], y + 0.3, Math.min(tier, tier === 2 ? 2 : 0), 0.42, 2.3);
    if (tier === 2)
      for (const z of [-3.6, 1.3, 6.2]) panel(out, 'shadow', f, (s < 0 ? z : -z) - 0.5, (s < 0 ? z : -z) + 0.5, 13, 14.2, 0.05, deep);
  }
  quad4(out, 'roofing', [x0, low, z1], [x1, low, z1], [x1, high, ridge], [x0, high, ridge], roof);
  quad4(out, 'roofing', [x1, low, z0], [x0, low, z0], [x0, high, ridge], [x1, high, ridge], roof);
}

/** A low wing at one end: one storey of arches under a terrace and a set-back room. `s` is -1 at the north. */
function wing(out, s, tier) {
  const [far, near, behind] = s < 0 ? [-32, -20.3, -14.7] : [30.7, 21.6, 17.2];
  const [z0, z1, step] = [-19.7, s < 0 ? 6.9 : 7.3, -11];
  const xs = (a, b) => (a < b ? [a, b] : [b, a]);
  const west = [F.west(z1), ...xs(far, near)];
  const span = xs(far, behind);
  const east = [F.east(z0), -span[1], -span[0]];
  const end = s < 0 ? [F.north(far), z0, z1] : [F.south(far), -z1, -z0];
  const inner = s < 0 ? [F.south(behind), -step, -z0] : [F.north(behind), z0, step];
  const width = Math.abs(far - near);
  for (const [side, n] of [
    [west, Math.round(width / 3.3)],
    [east, Math.round((span[1] - span[0]) / 3.3)],
    [end, 8],
    [inner, 3],
  ]) {
    arcade(out, side, n, tier, { rows: [0], depth: 0.45 });
    courses(out, side, tier, { main: false });
    parapet(out, side[0], side[1], side[2], STRING, STRING + 1.05, tier);
  }
  lid(out, 'roofing', xs(far, near), [step, z1], STRING + 0.05, roof);
  lid(out, 'roofing', span, [z0, step], STRING + 0.05, roof);
  // The room on the terrace.
  const room = [s < 0 ? [-30.6, -20.3] : [21.6, 29.4], [-15.5, 3.5]];
  const [top, ledge] = [9.2, 9.75];
  for (const [f, u0, u1] of Object.values(sides(...room))) {
    panel(out, 'pale', f, u0, u1, STRING, top, 0, wall);
    parapet(out, f, u0, u1, top, ledge, tier === 2 ? 1 : 0);
    if (!tier) continue;
    const n = Math.round((u1 - u0) / 3.6);
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
      panel(out, 'shadow', f, u - 0.5, u + 0.5, 7.2, 8.5, 0.05, dark);
    }
  }
  lid(out, 'roofing', ...room, top, roof);
}

function build(out, tier) {
  const [x0, x1] = BODY.x;
  const [z0, z1] = BODY.z;
  // West front between the towers.
  const recess = [
    [NORTH[0][1], MIDDLE.x[0], 3],
    [MIDDLE.x[1], SOUTH[0][0], 3],
  ];
  recess.forEach(([a, b, n], i) => {
    const side = [F.west(z1), a, b];
    arcade(out, side, n, tier, { rows: i ? [0] : [0, 1] });
    if (i) {
      // South of the porch the upper floor is walled up: blind arches with small windows.
      panel(out, 'pale', side[0], a, b, STRING, CORNICE, 0, wall);
      const step = (b - a) / n;
      for (let k = 0; k < n && tier; k++) {
        const c = a + step * (k + 0.5);
        panel(out, 'shadow', side[0], c - 0.55, c + 0.55, 7.3, 8.5, 0.06, dark);
        if (tier < 2) continue;
        const [p, q] = [arch(c, 1, 9, 9.95, 6), arch(c, 1.16, 9, 10.12, 6)];
        for (let m = 1; m < p.length; m++)
          quad4(out, 'trim', ...[p[m - 1], p[m], q[m], q[m - 1]].map(([u, y]) => side[0].P(u, y, 0.05)), trim);
      }
    }
    courses(out, side, tier);
    parapet(out, side[0], a, b, CORNICE, PARAPET, tier);
  });
  // The front runs on for a short way past the south tower to the corner of the hall.
  panel(out, 'pale', F.west(z1), SOUTH[0][1] - 0.05, x1, FOOT, CORNICE, 0, wall);
  // The other three sides; the wings and the east porch cover parts of the lower storey.
  const north = [F.north(x0), z0, z1];
  const south = [F.south(x1), -z1, -z0];
  const east = [F.east(z0), -x1, -x0];
  for (const [side, n] of [
    [north, 7],
    [south, 7],
    [east, 12],
  ]) {
    arcade(out, side, n, tier, { rows: [1] });
    courses(out, side, tier, { string: false });
    parapet(out, side[0], side[1], side[2], CORNICE, PARAPET, tier);
  }
  arcade(out, [F.north(x0), 6.9, z1], 2, tier, { rows: [0], w: 0.95 });
  arcade(out, [F.south(x1), -z1, -7.3], 2, tier, { rows: [0], w: 0.95 });
  arcade(out, [F.east(z0), -17.2, -5.7], 3, tier, { rows: [0] });
  arcade(out, [F.east(z0), 3.2, 14.7], 3, tier, { rows: [0] });
  lid(out, 'roofing', BODY.x, BODY.z, CORNICE + 0.05, roof);
  hall(out, tier);
  endTower(out, ...NORTH, ['west', 'north', 'south'], tier);
  endTower(out, ...SOUTH, ['west', 'north', 'south'], tier);
  middle(out, tier);
  clockTower(out, tier);
  wing(out, -1, tier);
  wing(out, 1, tier);
  // The east porch.
  const back = sides([-3.2, 5.7], [-19.6, z0]);
  for (const [key, n] of [
    ['east', 3],
    ['north', 3],
    ['south', 3],
  ]) {
    arcade(out, back[key], n, tier, { rows: [0], w: 1.05, depth: 0.45 });
    courses(out, back[key], tier, { main: false });
    parapet(out, ...back[key], STRING, STRING + 1.05, tier);
  }
  lid(out, 'roofing', [-3.2, 5.7], [-19.6, z0], STRING + 0.05, roof);
}

export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });

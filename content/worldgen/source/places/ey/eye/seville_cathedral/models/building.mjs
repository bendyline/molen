/**
 * Seville Cathedral with the Giralda: the five-aisled Gothic hall under flat brick and mortar terraces, its
 * cross-shaped high vessel with cresting, pinnacles and two tiers of flying buttresses, the square
 * cimborrio; the west, south and north portals; the domed Royal Chapel with its round apse; the Great
 * Sacristy's brick dome under its ring of flyers and the Chapter House behind balustrades and tall
 * finials; the church of the Sagrario; the Almohad minaret with its lattice panels, twin windows and
 * Renaissance belfry up to the bronze Giraldillo; and the Court of the Oranges with its trees, channels,
 * fountain, arcades and the Puerta del Perdon.
 *
 * Frame (footprint.json): the crossing stands at the origin, +X runs to the Royal Chapel in the east, +Z
 * to the south. Plan and part heights are the mapped ones; storeys, bays and ornament are read from the
 * photographs in reference-observations.json. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.92 },
  leaf: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const STONE = rgb('e6d8bb'),
  PALE = rgb('eee5d1'),
  WARM = rgb('dbcaa8'),
  SHADE = rgb('b5a588'),
  DARK_STONE = rgb('c2b294'),
  WHITE = rgb('f1ebde'),
  MORTAR = rgb('dccfb8'),
  VAULT = rgb('bcb6aa'),
  VAULT_DARK = rgb('a69e96'),
  VAULT_PALE = rgb('e3d4c2'),
  PAVING = rgb('b9b3a8'),
  FLOOR = rgb('c4b3a1');
const BRICK = rgb('e2c2a0'),
  BRICK_DEEP = rgb('c99f7b'),
  BRICK_PALE = rgb('edd6b8'),
  TERRACE = rgb('dcbf9f'), // roof colours from the orthophoto
  AISLES = rgb('b8a48f'),
  CHAPELS = rgb('d2b496'),
  OFFICES = rgb('ad9b8a'),
  DOME = rgb('b9957a'),
  PLASTER = rgb('e6d5ad');
const TILE = rgb('b0977f'),
  BLUE = rgb('7694ae'),
  TILE_WHITE = rgb('eae8df');
const GLASS = rgb('3f4245'),
  DEEP = rgb('4a3f33'),
  DOOR = rgb('4f5a4c'),
  BRONZE = rgb('5d6a5c'),
  BELL = rgb('57564a'),
  IRON = rgb('3b3a38'),
  WATER = rgb('6b8a86');
const LEAVES = ['688a3c', '5d7d35', '789846', '557431'].map(rgb),
  TRUNK = rgb('6b5a48');

const pick = (L, ...values) => values[L];
const FOOT = -1.2;
const W = (x, z = 0) => facade([x, z], [0, 1]); // a wall that faces west; +u runs south
const E = (x, z = 0) => facade([x, z], [0, -1]);
const S = (x, z) => facade([x, z], [1, 0]);
const N = (x, z) => facade([x, z], [-1, 0]);
/** The same wall plane seen from behind: u and d change sign. */
const turned = (F) => ({ P: (u, y, d = 0) => F.P(-u, y, -d) });
const xz = ([x, , z]) => [x, z];
const pairs = (list) => list.slice(1).map((b, i) => [list[i], b]);
const CORNERS = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, x0, z0, x1, z1, y, Y, color, bottom = false) => abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom });
/** A horizontal rectangle that looks up. */
const slab = (out, slot, x0, z0, x1, z1, y, color) => quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
/** A projecting course: front, top and underside. */
function course(out, F, a, b, y, Y, d, color = PALE, slot = 'stone') {
  flat(out, slot, F, a, b, y, Y, d, color);
  quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, -0.2), F.P(a, Y, -0.2), color);
  quad4(out, slot, F.P(a, y, -0.1), F.P(b, y, -0.1), F.P(b, y, d), F.P(a, y, d), color);
}
/** A pilaster strip with its cheeks. */
function strip(out, slot, F, u, w, y, Y, d, color, L) {
  const a = u - w / 2,
    b = u + w / 2;
  flat(out, slot, F, a, b, y, Y, d, color);
  if (L < 3) return;
  quad4(out, slot, F.P(a, y, 0), F.P(a, y, d), F.P(a, Y, d), F.P(a, Y, 0), color);
  quad4(out, slot, F.P(b, y, d), F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, d), color);
}

// ---------------------------------------------------------------------------------- arches, windows

/** Outline of an arched opening from its left foot over the head to its right foot; round without a rise. */
function arch(u, half, low, spring, rise, steps) {
  const head = rise === undefined ? roundArch(half, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
const pane = (out, slot, F, path, d, color) =>
  fan(
    out,
    slot,
    path
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4;
/** The band between two matching outlines, the outer at depth d, the inner at depth D. */
function band(out, slot, F, a, b, d, D, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    if (same(a[i], a[i + 1]) && same(b[i], b[i + 1])) continue;
    quad4(out, slot, F.P(...a[i], d), F.P(...b[i], D), F.P(...b[i + 1], D), F.P(...a[i + 1], d), color);
  }
}
/** The cheeks of an opening from depth 0 back to -t. */
function cheeks(out, slot, F, path, t, color) {
  for (let i = 0; i + 1 < path.length; i++) if (!same(path[i], path[i + 1])) quad4(out, slot, F.P(...path[i], 0), F.P(...path[i], -t), F.P(...path[i + 1], -t), F.P(...path[i + 1], 0), color);
}
/** Wall panel [a,b]x[y,Y] with one arched hole in it. */
function pierced(out, slot, F, [a, b], [y, Y], path, d, color) {
  const inner = path.slice(1, -1),
    [l, low] = path[0],
    r = path.at(-1)[0];
  if (l > a) flat(out, slot, F, a, l, y, Y, d, color);
  if (b > r) flat(out, slot, F, r, b, y, Y, d, color);
  if (low > y + 0.01) flat(out, slot, F, l, r, y, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [u, h] = inner[i],
      [v, k] = inner[i + 1];
    if (v - u > 1e-4) quad4(out, slot, F.P(u, h, d), F.P(v, k, d), F.P(v, Y, d), F.P(u, Y, d), color);
  }
}
const sill = (out, slot, F, u, half, y, d, D, color) => quad4(out, slot, F.P(u - half, y, d), F.P(u + half, y, d), F.P(u + half, y, D), F.P(u - half, y, D), color);

/** A flat bar lying on a wall. */
function bar(out, F, a, b, d, width, color, slot = 'stone') {
  const [p, q] = b[0] < a[0] || (b[0] === a[0] && b[1] < a[1]) ? [b, a] : [a, b];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    u = (-(q[1] - p[1]) / l) * (width / 2),
    y = ((q[0] - p[0]) / l) * (width / 2);
  quad4(out, slot, F.P(p[0] - u, p[1] - y, d), F.P(q[0] - u, q[1] - y, d), F.P(q[0] + u, q[1] + y, d), F.P(p[0] + u, p[1] + y, d), color);
}
function ringOf(out, F, u, y, r, d, n, w, color, slot = 'stone') {
  const at = (i, q) => F.P(u + q * Math.cos((i / n) * 2 * Math.PI), y + q * Math.sin((i / n) * 2 * Math.PI), d);
  for (let i = 0; i < n; i++) quad4(out, slot, at(i, r - w / 2), at(i, r + w / 2), at(i + 1, r + w / 2), at(i + 1, r - w / 2), color);
}
const disc = (out, slot, F, u, y, r, d, n, color) =>
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)),
    color,
  );
/** Tall window with splayed frame, mullions, two sub-arches and an oculus. */
function tracery(out, F, u, half, low, spring, L, { rise = half * 1.35, d = 0, lights = 2, color = PALE } = {}) {
  const steps = pick(L, 1, 1, 2, 3);
  const o = arch(u, half, low, spring, rise, steps);
  if (L < 2) return pane(out, 'glass', F, o, d + 0.12, GLASS);
  const wide = arch(u, half + 0.42, low - 0.25, spring, rise + 0.5, steps);
  if (L < 3) {
    pane(out, 'stone', F, wide, d + 0.06, color);
    pane(out, 'glass', F, o, d + 0.12, GLASS);
    return flat(out, 'stone', F, u - 0.12, u + 0.12, low, spring + rise * 0.4, d + 0.18, color);
  }
  pane(out, 'glass', F, o, d + 0.05, GLASS);
  band(out, 'stone', F, wide, o, d + 0.22, d + 0.06, color);
  for (let i = 0; i + 1 < wide.length; i++) if (!same(wide[i], wide[i + 1])) quad4(out, 'stone', F.P(...wide[i], d), F.P(...wide[i], d + 0.22), F.P(...wide[i + 1], d + 0.22), F.P(...wide[i + 1], d), color);
  const w = (2 * half) / lights;
  for (let i = 1; i < lights; i++) flat(out, 'stone', F, u - half + w * i - 0.08, u - half + w * i + 0.08, low, spring + (i === lights / 2 ? 0 : 0.2), d + 0.14, color);
  for (const s of [-1, 1]) {
    const p = pointedArch(half * 0.48, half * 0.62, 2).map(([a, y]) => [u + (s * half) / 2 + a, spring - half * 0.35 + y]);
    for (const [a, b] of pairs(p)) bar(out, F, a, b, d + 0.15, 0.15, color);
  }
  ringOf(out, F, u, spring + half * 0.62, half * 0.36, d + 0.15, 8, 0.14, color);
}
/** A rose: glass, moulded rim, and twelve spokes with a ring between. */
function rose(out, F, u, y, r, d, L, color = PALE) {
  const n = pick(L, 6, 8, 16, 32);
  disc(out, 'glass', F, u, y, r, d + 0.06, n, GLASS);
  if (L < 2) return;
  ringOf(out, F, u, y, r + 0.3, d + 0.2, n, 0.7, color);
  if (L < 3) return;
  ringOf(out, F, u, y, r + 0.95, d + 0.34, n, 0.5, color);
  ringOf(out, F, u, y, r * 0.45, d + 0.14, 16, 0.16, color);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI,
      p = (q) => [u + q * Math.cos(a), y + q * Math.sin(a)];
    bar(out, F, p(r * 0.12), p(r * 0.98), d + 0.13, 0.12, color);
  }
}

// ---------------------------------------------------------------------------------- pinnacles, parapets, flyers

/** Crocketed Gothic pinnacle on a square shaft of half-width r, from y to `top`. */
function pinnacle(out, [x, z], r, y, top, L, color = DARK_STONE, rich = true) {
  const h = top - y,
    q = r * Math.SQRT2;
  const at = (k, m) => [y + h * k, q * m, q * m];
  const rings =
    L > 2 && rich
      ? [at(0, 1), at(0.36, 1.02), at(0.375, 1.25), at(0.42, 0.86), at(0.55, 0.84), at(0.58, 0.58), at(0.71, 0.58), at(0.74, 0.36), at(0.87, 0.34), at(0.9, 0.15), at(1, 0)]
      : L > 2
        ? [at(0, 1), at(0.36, 1.02), at(0.38, 1.25), at(0.43, 0.8), at(0.66, 0.66), at(0.7, 0.42), at(1, 0)]
        : L > 1
          ? [at(0, 1), at(0.38, 1.1), at(1, 0)]
          : [at(0, 1.1), at(1, 0)];
  lathe(out, 'stone', [x, z], rings, 4, color, { rotation: Math.PI / 4, capBottom: L > 1 });
}
/** Renaissance finial: a tall baluster on a square pedestal; small ones are drawn plainer. */
function finial(out, [x, y, z], h, L, color = PALE) {
  const r = h * 0.128,
    full = L > 2 && h > 3.2;
  if (L < 2 && h < 3.2) return;
  const profile = full
    ? [
        [0, 1.25],
        [0.17, 1.25],
        [0.18, 0.7],
        [0.32, 1.1],
        [0.62, 0.42],
        [0.66, 0.78],
        [0.72, 0.55],
        [1, 0],
      ]
    : L > 2
      ? [
          [0, 1.1],
          [0.34, 1.1],
          [0.64, 0.42],
          [0.7, 0.75],
          [1, 0],
        ]
      : L > 1
        ? [
            [0, 1.1],
            [0.45, 0.95],
            [1, 0],
          ]
        : [
            [0, 1.5],
            [1, 0],
          ];
  lathe(
    out,
    'stone',
    [x, z],
    profile.map(([k, m]) => [y + h * k, r * m, r * m]),
    full ? 6 : 4,
    color,
    { rotation: Math.PI / 4, capBottom: L > 1 },
  );
}
/** Pierced Gothic parapet with fleur cresting along a wall top. */
function cresting(out, F, a, b, y, Y, L, { d = 0.1, color = WARM } = {}) {
  const t = 0.4,
    top = L > 2 ? Y - 0.75 : Y;
  flat(out, 'stone', F, a, b, y, top, d, color);
  if (L < 2) return;
  flat(out, 'stone', turned(F), -b, -a, y, top, t - d, color);
  quad4(out, 'stone', F.P(a, top, d), F.P(b, top, d), F.P(b, top, d - t), F.P(a, top, d - t), color);
  if (L < 3) return;
  const n = Math.max(1, Math.round((b - a) / 1.25)),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5),
      m = (y + top) / 2 + 0.05,
      h = (top - y) * 0.3;
    fan(out, 'glass', [F.P(u, m - h, d + 0.05), F.P(u + 0.3, m, d + 0.05), F.P(u, m + h, d + 0.05), F.P(u - 0.3, m, d + 0.05)], DEEP);
    // the leaf, seen from both sides
    const p = [F.P(u - 0.3, top - 0.02, d - t / 2), F.P(u + 0.3, top - 0.02, d - t / 2), F.P(u, Y, d - t / 2)];
    tri(out, 'stone', ...p, color);
    tri(out, 'stone', p[1], p[0], p[2], color);
  }
}
/** Stone balustrade between posts. */
function balustrade(out, F, a, b, y, Y, L, { d = 0, bay = 3.6, step = 1.02, color = PALE } = {}) {
  const t = 0.36,
    B = turned(F);
  if (L < 3) {
    flat(out, 'stone', F, a, b, y, Y, d, color);
    if (L < 2) return;
    flat(out, 'stone', B, -b, -a, y, Y, t - d, color);
    quad4(out, 'stone', F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - t), F.P(a, Y, d - t), color);
    return;
  }
  fbox(out, 'stone', F, a, b, y, y + 0.25, d - t, d, color);
  fbox(out, 'stone', F, a, b, Y - 0.22, Y, d - t, d + 0.05, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / bay));
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n,
      l = Math.max(a, u - 0.4),
      r = Math.min(b, u + 0.4);
    flat(out, 'stone', F, l, r, y + 0.23, Y - 0.2, d - 0.03, color);
    flat(out, 'stone', B, -r, -l, y + 0.23, Y - 0.2, t - d - 0.03, color);
    if (i === n) break;
    const from = u + 0.4,
      to = a + ((b - a) * (i + 1)) / n - 0.4,
      m = Math.max(1, Math.floor((to - from) / step));
    for (let k = 0; k < m; k++) {
      const c = from + ((to - from) * (k + 0.5)) / m;
      flat(out, 'stone', F, c - 0.15, c + 0.15, y + 0.25, Y - 0.22, d - t / 2, color);
      flat(out, 'stone', B, -c - 0.15, -c + 0.15, y + 0.25, Y - 0.22, t / 2 - d, color);
    }
  }
}
/** Flying buttress in the plane of F's normal at u: from depth d0 at height y0 up to depth d1 at y1. */
function flyer(out, F, u, [d0, y0], [d1, y1], L, { t = 0.5, deep = 1.5, drop = 3.2, color = STONE } = {}) {
  const n = pick(L, 1, 1, 2, 5);
  const top = (k) => [d0 + (d1 - d0) * k, y0 + (y1 - y0) * k];
  // a quarter arch underneath: thick at the pier, thin at the wall
  const under = (k) => {
    const [d, y] = top(k);
    return [d, y - deep - drop * (1 - Math.sin((k * Math.PI) / 2)) * (L > 1 ? 1 : 0.4)];
  };
  const q = (k, f, e) => {
    const [d, y] = f(k);
    return F.P(u + e, y, d);
  };
  const flip = d1 > d0;
  const face = (...p) => quad4(out, 'stone', ...(flip ? p.reverse() : p), color);
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    face(q(a, under, t), q(b, under, t), q(b, top, t), q(a, top, t));
    face(q(b, under, -t), q(a, under, -t), q(a, top, -t), q(b, top, -t));
    if (L > 1) face(q(a, under, -t), q(b, under, -t), q(b, under, t), q(a, under, t));
  }
  const p = [q(0, top, -t), q(0, top, t), q(1, top, t), q(1, top, -t)];
  quad4(out, 'stone', ...(flip ? p.reverse() : p), L > 1 ? MORTAR : color);
}
/** One vault bay seen from above: a shallow mortar hump between its ribs. */
function hump(out, x0, z0, x1, z1, y, rise, L, slot = 'stone', color = MORTAR) {
  const n = L > 2 ? 4 : 2;
  const p = (i, j) => {
    const a = (i / n) * 2 - 1,
      b = (j / n) * 2 - 1;
    return [x0 + ((x1 - x0) * i) / n, y + rise * (1 - a * a) * (1 - b * b), z0 + ((z1 - z0) * j) / n];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const [a, b, c, d] = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)];
      if ((i < n / 2) === (j < n / 2)) {
        tri(out, slot, a, b, c, color);
        tri(out, slot, a, c, d, color);
      } else {
        tri(out, slot, a, b, d, color);
        tri(out, slot, b, c, d, color);
      }
    }
}
function figure(out, [x, y, z], h, color, slot = 'stone') {
  const r = h * 0.15;
  lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.74, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h, r * 0.3, r * 0.3]], 4, color);
}
/** Recessed portal under a crocketed gable: splayed orders, tympanum, door, jamb figures. */
function portal(out, F, u, half, apex, door, L, { d = 0, depth = 2.6, gable = apex + 5, color = PALE, wall } = {}) {
  const steps = pick(L, 1, 1, 3, 6),
    spring = apex - half * 1.25,
    slot = 'stone';
  const o = (k) => {
    const h = half + (door - half) * k;
    return arch(u, h, 0, spring, (apex - spring) * (h / half), steps);
  };
  if (L < 2) {
    pane(out, 'glass', F, o(0.35), d + 0.12, DEEP);
    return;
  }
  if (wall) pierced(out, slot, F, wall[0], wall[1], o(0), d, wall[2]);
  const orders = L > 2 ? (depth < 1 || half < 3 ? 2 : 4) : 1;
  for (let i = 0; i < orders; i++) {
    const p = d - (depth * i) / orders,
      q = d - (depth * (i + 1)) / orders;
    band(out, slot, F, o(i / orders), o((i + 0.55) / orders), p, p - 0.1, color);
    band(out, slot, F, o((i + 0.55) / orders), o((i + 1) / orders), p - 0.1, q, SHADE);
    if (L < 3) continue;
    const h = half + (door - half) * ((i + 0.55) / orders);
    for (const s of [-1, 1]) figure(out, F.P(u + s * h, 1.9, p - depth / orders / 2 + 0.1), 2.1, color);
  }
  const back = o(1);
  pane(out, slot, F, [[u - door, spring - 0.4], ...back.slice(1, -1), [u + door, spring - 0.4]], d - depth, color);
  flat(out, 'glass', F, u - door, u + door, 0, spring - 0.4, d - depth, DOOR);
  if (L > 2) for (const k of [-0.7, 0, 0.7]) figure(out, F.P(u + k * door * 0.9, spring + 0.1, d - depth + 0.25), k ? 1.2 : 1.5, color);
  // the gable: a broad raking frame with crockets over a field of tracery
  const foot = spring + (apex - spring) * 0.1,
    e = half + 0.75,
    top = gable + 0.4,
    inner = apex + 0.55,
    w = 0.62;
  for (const s of [-1, 1]) {
    const at = (a, y, q) => F.P(u + s * a, y, d + q);
    const face = (c, ...q) => quad4(out, slot, ...(s > 0 ? q : q.reverse()), c);
    const l = Math.hypot(e, top - foot),
      x = (w * l) / (top - foot),
      y = (w * l) / e;
    face(color, at(e - x, foot, 0.5), at(e, foot, 0.5), at(0, top, 0.5), at(0, top - y, 0.5));
    face(color, at(e, foot, 0.5), at(e, foot, 0), at(0, top, 0), at(0, top, 0.5));
    face(SHADE, at(e - x, foot, 0), at(e - x, foot, 0.5), at(0, top - y, 0.5), at(0, top - y, 0));
    if (L < 3) continue;
    // tracery bars standing in the darker field over the arch
    for (const k of [0.16, 0.42]) {
      const h = top - y - ((top - y - foot) * k * e) / (e - x),
        low = inner - k * k * half * 1.6;
      if (h - low > 0.6) flat(out, slot, F, u + s * k * e - 0.09, u + s * k * e + 0.09, low, h, d + 0.16, color);
    }
    for (let i = 1; i < 6; i++) {
      const c = [e * (1 - i / 6), foot + ((top - foot) * i) / 6];
      const f = [at(c[0] - 0.1, c[1] - 0.3, 0.3), at(c[0] + 0.5, c[1] + 0.25, 0.3), at(c[0] - 0.1, c[1] + 0.45, 0.3)];
      tri(out, slot, ...(s > 0 ? f : f.reverse()), color);
    }
  }
  const field = top - (0.62 * Math.hypot(e, top - foot)) / e,
    reach = ((e - 0.7) * (field - apex - 0.2)) / (field - foot);
  tri(out, slot, F.P(u - reach, apex + 0.2, d + 0.06), F.P(u + reach, apex + 0.2, d + 0.06), F.P(u, field, d + 0.06), WARM);
  if (L > 2) ringOf(out, F, u, inner + (top - inner) * 0.42, Math.min(1, (top - inner) * 0.2), d + 0.16, 10, 0.18, color);
  if (L > 2) pinnacle(out, xz(F.P(u, 0, d + 0.25)), 0.26, gable, gable + 2.4, 3, color, false);
}

// ---------------------------------------------------------------------------------- the Gothic church

const HALF = 8.7; // half width of nave and transept
const WALL = 34.3,
  CREST = 36.9; // wall head and cresting of the high vessel
const AISLE = 25; // terraces over the aisles
const MID = 19.7,
  OUT = 30.7,
  EDGE = 38.2; // lines of the piers between, outside and beyond the aisles
const NAVE = [-56.4, -44.6, -32.8, -21];
const CHOIR = [20, 30.8];
const WEST = -69.3,
  EASTEND = 41.5;

function church(out, L) {
  // aisles and chapels in the four quarters
  for (const [x0, x1, s] of [
    [-68, -HALF, -1],
    [-68, -HALF, 1],
    [HALF, 49.6, -1],
    [HALF, 49.6, 1],
  ]) {
    const block = (a, b, y, Y, color) => box(out, 'stone', x0, Math.min(s * a, s * b), x1, Math.max(s * a, s * b), y, Y, color);
    const lid = (a, b, y, color) => slab(out, 'brick', x0, Math.min(s * a, s * b), x1, Math.max(s * a, s * b), y, color);
    const west = x0 < 0;
    block(HALF - 0.1, OUT, FOOT, AISLE, STONE);
    if (L > 0) block(OUT - 0.1, EDGE, FOOT, 15.2, STONE);
    const F = s > 0 ? S(0, OUT) : N(0, -OUT),
      G = s > 0 ? S(0, EDGE) : N(0, -EDGE),
      span = s > 0 ? [x0, x1] : [-x1, -x0];
    lid(HALF, OUT, AISLE + 0.04, AISLES);
    if (L > 1) lid(OUT, EDGE, 15.24, CHAPELS);
    cresting(out, F, ...span, AISLE - 0.2, AISLE + 1.7, L, { d: 0.15 });
    if (L < 1) continue;
    cresting(out, G, ...span, 15, 16.6, Math.min(L, 2), { d: 0.12 });
    const stops = west ? [-68, ...NAVE, -HALF] : [HALF, ...CHOIR, 41.5, 49.6];
    for (const [a, b] of pairs(stops)) {
      const u = (s * (a + b)) / 2;
      tracery(out, F, u, Math.min(2.3, (b - a) * 0.25), 16.6, 20.6, L, { lights: 4 });
      if (L > 1) tracery(out, G, u, 1.1, 8.2, 11.2, L > 2 ? 2 : 1);
    }
    for (const x of west ? NAVE : [...CHOIR, 41.5]) pier(out, x, s, L);
  }
  transeptFlyers(out, L);
  // the high vessel: nave, choir and the two arms
  const vessel = (x0, z0, x1, z1) => box(out, 'stone', x0, z0, x1, z1, AISLE - 1, WALL, STONE);
  vessel(WEST, -HALF, EASTEND, HALF);
  vessel(-HALF, -41, HALF, -HALF);
  vessel(-HALF, HALF, HALF, 41.4);
  const west = [WEST + 0.6, ...NAVE, -HALF],
    east = [HALF, ...CHOIR, EASTEND],
    arm = [HALF, MID, OUT, 41];
  if (L > 1) {
    const cover = (a, b, c, d, color = VAULT) => hump(out, a + 0.55, b + 0.6, c - 0.55, d - 0.6, WALL - 0.03, 1.8, L, 'stone', color);
    for (const [a, b] of [...pairs(west), ...pairs(east)]) cover(a, -HALF, b, HALF);
    for (const [a, b] of pairs(arm)) {
      cover(-HALF, a, HALF, b, VAULT_DARK);
      cover(-HALF, -b, HALF, -a, VAULT_PALE);
    }
  } else {
    slab(out, 'stone', WEST, -HALF, EASTEND, HALF, WALL + 0.05, VAULT);
    slab(out, 'stone', -HALF, HALF, HALF, 41.4, WALL + 0.05, VAULT_DARK);
    slab(out, 'stone', -HALF, -41, HALF, -HALF, WALL + 0.05, VAULT_PALE);
  }
  const run = (F, stops) => {
    cresting(out, F, stops[0], stops.at(-1), WALL, CREST, L);
    if (L < 1) return;
    if (L > 1) course(out, F, stops[0], stops.at(-1), WALL - 0.55, WALL + 0.05, 0.35, WARM);
    for (const [p, q] of pairs(stops)) tracery(out, F, (p + q) / 2, Math.min(2.15, (q - p) * 0.22), 26.6, 30.4, L, { lights: 4 });
    for (const u of stops.slice(1, -1)) {
      strip(out, 'stone', F, u, 1.3, AISLE, WALL - 0.5, 0.55, STONE, L);
      pinnacle(out, xz(F.P(u, 0, 0.1)), 0.5, WALL - 0.4, 41.4, L, DARK_STONE);
    }
  };
  const mirror = (list) => list.map((v) => -v).reverse();
  for (const list of [west, east]) {
    run(S(0, HALF), list);
    run(N(0, -HALF), mirror(list));
  }
  for (const list of [arm, mirror(arm)]) {
    run(W(-HALF), list);
    run(E(HALF), list);
  }
  cimborrio(out, L);
  westFront(out, L);
  transeptFront(out, L, -1);
  transeptFront(out, L, 1);
  eastWalls(out, L);
}

/** The piers of one bay line: over the aisles, at their edge and before the chapels, with the flyers between. */
function pier(out, x, s, L) {
  const F = s > 0 ? S(x, HALF) : N(x, -HALF); // depth runs outward from the nave wall
  const m = MID - HALF,
    o = OUT - HALF,
    e = EDGE - HALF;
  if (L < 1) {
    lathe(out, 'stone', xz(F.P(0, 0, m)), [[AISLE - 0.2, 1.2, 1.2], [37.6, 0, 0]], 4, DARK_STONE, { rotation: Math.PI / 4 });
    lathe(out, 'stone', xz(F.P(0, 0, o)), [[AISLE - 6, 1.6, 1.6], [34.6, 0, 0]], 4, DARK_STONE, { rotation: Math.PI / 4 });
    return flyer(out, F, 0, [m, 30], [0, 33.4], 0);
  }
  fbox(out, 'stone', F, -0.85, 0.85, AISLE - 0.2, 29.6, m - 1.3, m + 1.3, STONE);
  pinnacle(out, xz(F.P(0, 0, m)), 0.72, 29.6, 37.6, L);
  flyer(out, F, 0, [m, 30], [0, 33.4], L);
  if (L > 1) flyer(out, F, 0, [o, 26.8], [m, 29.8], L);
  fbox(out, 'stone', F, -0.9, 0.9, AISLE - 1, 27.2, o - 0.9, o + 1.2, STONE);
  pinnacle(out, xz(F.P(0, 0, o + 0.2)), 0.7, 27.2, 34.6, L, DARK_STONE, false);
  if (L < 2) return;
  // stepped buttress between the chapels
  fbox(out, 'stone', F, -0.95, 0.95, FOOT, 17.5, e - 1.4, e + 1.5, STONE);
  fbox(out, 'stone', F, -0.75, 0.75, 17.5, 21, e - 1.4, e + 0.4, STONE);
  pinnacle(out, xz(F.P(0, 0, e - 0.5)), 0.62, 21, 28.4, L, DARK_STONE, false);
  if (L > 2) flyer(out, F, 0, [e - 1.2, 20.4], [o, 24], L, { deep: 1.1, drop: 1.6, t: 0.42 });
}
/** Flyers that hold the transept arms from the grid of piers east and west of them. */
function transeptFlyers(out, L) {
  if (L < 2) return;
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const a = Math.abs(e > 0 ? CHOIR[0] : NAVE[3]) - HALF,
        b = Math.abs(e > 0 ? CHOIR[1] : NAVE[2]) - HALF;
      const wall = (z) => (e > 0 ? E(HALF, z) : W(-HALF, z));
      flyer(out, wall(s * MID), 0, [a, 30], [0, 33.4], L);
      flyer(out, wall(s * MID), 0, [b, 29.4], [a, 29.9], L, { deep: 1.2, drop: 1.8 });
      flyer(out, wall(s * OUT), 0, [a, 28], [0, 33], L);
    }
}

function cimborrio(out, L) {
  const h = 8.75;
  box(out, 'stone', -h, -h, h, h, WALL, 41.4, STONE);
  if (L > 0) slab(out, 'brick', -h, -h, h, h, 41.45, TERRACE);
  if (L > 1) {
    hump(out, -h + 0.6, -h + 0.6, h - 0.6, h - 0.6, 41.4, 1.3, L, 'brick', TERRACE);
  }
  const steps = pick(L, 1, 1, 2, 4);
  for (const F of [W(-h), E(h), S(0, h), N(0, -h)]) {
    cresting(out, F, -h, h, 41.4, 44.3, L);
    pinnacle(out, xz(F.P(0, 0, 0.05)), 0.48, 41.2, 47.6, L, DARK_STONE, false);
    if (L < 1) continue;
    for (const [u, w, r] of [
      [-2.7, 0.75, 38.4],
      [0, 0.95, 39],
      [2.7, 0.75, 38.4],
    ]) {
      const o = arch(u, w, 36.9, r - 0.4, w * 1.25, steps);
      pane(out, 'glass', F, o, 0.08, GLASS);
      if (L > 1) band(out, 'stone', F, arch(u, w + 0.35, 36.7, r - 0.4, w * 1.25 + 0.42, steps), o, 0.24, 0.1, PALE);
    }
    if (L > 1) course(out, F, -h, h, 40.8, 41.45, 0.35, WARM);
    if (L > 2) for (const u of [-4.6, 4.6]) pinnacle(out, xz(F.P(u, 0, 0.05)), 0.34, 41.2, 46, L, DARK_STONE, false);
  }
  for (const [i, j] of CORNERS) {
    // a clustered pinnacle on each corner
    const c = [i * 8.9, j * 8.9];
    lathe(out, 'stone', c, [[WALL, 1.45, 1.45], [43, 1.35, 1.35]], L > 1 ? 8 : 4, STONE, { rotation: Math.PI / 8 });
    pinnacle(out, c, 0.92, 43, 50.6, L);
    if (L > 2) for (const [p, q] of CORNERS) pinnacle(out, [c[0] + p, c[1] + q], 0.3, 42.2, 46.4, 2);
  }
}

/** Round stair turret with a crown of small gables and a needle. */
function turret(out, [x, z], r, y, Y, top, L, twist = 0) {
  const n = pick(L, 3, 4, 6, 9);
  lathe(out, 'stone', [x, z], [[y, r, r], [Y, r, r]], n, STONE, { capTop: false });
  if (L < 2) return lathe(out, 'stone', [x, z], [[Y, r * 1.1, r * 1.1], [top, 0, 0]], 4, DARK_STONE);
  const mid = y + (Y - y) * 0.45;
  lathe(out, 'stone', [x, z], [[mid, r * 1.02, r * 1.02], [mid + 0.25, r * 1.22, r * 1.22], [mid + 0.7, r * 1.22, r * 1.22], [mid + 0.9, r, r]], n, WARM, { capTop: false });
  lathe(out, 'stone', [x, z], [[Y - 0.1, r, r], [Y + 0.25, r * 1.28, r * 1.28], [Y + 0.8, r * 1.28, r * 1.28], [Y + 0.85, r * 0.9, r * 0.9], [Y + 1.6, r * 0.82, r * 0.82], [Y + 1.7, r * 0.72, r * 0.72]], n, WARM);
  pinnacle(out, [x, z], r * 0.62, Y + 1.6, top, L);
  if (L < 3) return;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * Math.PI;
    pinnacle(out, [x + r * 1.05 * Math.cos(a), z + r * 1.05 * Math.sin(a)], 0.17, Y + 0.7, Y + 2.9, 2, DARK_STONE);
  }
  if (!twist) return;
  // the spiral ribs of the south transept's eastern turret
  for (let k = 0; k < 4; k++) {
    const p = (j) => {
      const t = j / 9,
        a = (k / 4) * 2 * Math.PI + t * twist;
      return [x + r * 1.04 * Math.cos(a), mid + 1 + (Y - mid - 1.1) * t, z + r * 1.04 * Math.sin(a)];
    };
    for (let i = 0; i < 9; i++) beam(out, 'stone', p(i), p(i + 1), 0.42, 0.34, PALE);
  }
}

function transeptFront(out, L, s) {
  const color = s < 0 ? WHITE : PALE,
    zf = s > 0 ? 42.4 : -42,
    F = s > 0 ? S(0, zf) : N(0, zf),
    U = s > 0 ? S(0, 41.4) : N(0, -41),
    zi = s * 37;
  // lower block with the portal between two ribbed towers
  const block = (x0, x1, a, b, y, Y, c, bottom = false) => box(out, 'stone', x0, Math.min(a, b), x1, Math.max(a, b), y, Y, c, bottom);
  if (L < 2) block(-12.2, 12.2, zi, zf, FOOT, 27, STONE);
  else {
    block(-12.2, -5.7, zi, zf, FOOT, 27, STONE);
    block(5.7, 12.2, zi, zf, FOOT, 27, STONE);
    block(-5.7, 5.7, zi, zf - s * 3.1, FOOT, 27, color);
    block(-5.7, 5.7, zf - s * 3.2, zf, 24.4, 27, color, true);
  }
  portal(out, F, 0, 4.4, 12.6, 1.9, L, { depth: 3, gable: 19.4, color, wall: [[-5.7, 5.7], [FOOT, 24.4], s < 0 ? rgb('dcd3c0') : STONE] });
  for (const e of [-1, 1]) {
    // towers of clustered shafts
    lathe(out, 'stone', [e * 7.9, zf], [[FOOT, 2.2, 2.2], [27, 2.1, 2.1]], pick(L, 4, 6, 8, 10), L > 1 ? WARM : STONE, { rotation: Math.PI / 8 });
    if (L > 2)
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * (0.14 + 0.24 * i) * s,
          p = [e * 7.9 + 2.15 * Math.cos(a), zf + 2.15 * Math.sin(a)];
        beam(out, 'stone', [p[0], 0.5, p[1]], [p[0], 26.6, p[1]], 0.3, 0.3, color);
        pinnacle(out, p, 0.24, 26.6, 31, L, color, false);
      }
    turret(out, [e * 9.7, s > 0 ? 40.6 : -40.4], 1.45, 26, 39.6, 47.4, L, s > 0 && e > 0 ? 4.4 : 0);
  }
  rose(out, U, 0, 30.9, 2.75, 0, L);
  cresting(out, U, -HALF, HALF, WALL, CREST, L);
  if (L < 2) return;
  // an openwork gallery and a row of statues over the portal
  course(out, F, -5.7, 5.7, 23.2, 24.5, 0.3, color);
  cresting(out, F, -6, 6, 27, 29.3, L, { d: 0.1, color });
  course(out, U, -HALF, HALF, WALL - 0.55, WALL + 0.05, 0.35, WARM);
  for (const u of [-3, 3]) pinnacle(out, xz(U.P(u, 0, 0)), 0.42, WALL, 41.6, L, DARK_STONE, false);
  if (L < 3) return;
  for (const u of spread(-5.2, 5.2, 9)) figure(out, F.P(u, 20.9, 0.3), 1.9, SHADE);
  fbox(out, 'stone', F, -5.5, 5.5, 20.4, 20.9, 0, 0.6, color, { bottom: true });
  for (const u of [-4.2, 4.2]) pinnacle(out, xz(F.P(u, 0, 0.1)), 0.3, 28, 32.5, L, color, false);
  // branching relief round the rose
  for (const e of [-1, 1])
    for (const [a, b, r] of [
      [5.4, 33, 0.95],
      [5.6, 29, 1.1],
      [5.2, 31.2, 0.6],
    ])
      ringOf(out, U, e * a, b, r, 0.2, 8, 0.24, PALE);
}

function westFront(out, L) {
  const F = W(WEST);
  // buttress masses either side of the main portal and at the corners (mapped steps drawn as blocks)
  for (const s of [-1, 1]) {
    const seg = (x, a, b, y, Y) => box(out, 'stone', x, Math.min(s * a, s * b), -66, Math.max(s * a, s * b), y, Y, STONE);
    seg(-73.4, 10, 19.2, FOOT, L > 0 ? 17 : 33.6);
    if (L > 0) {
      seg(-72.7, 10.4, 18.8, 17, 28.4);
      seg(-71.6, 11, 18.2, 28.4, 33.6);
      seg(-70.4, 19.2, 23, FOOT, 24.4);
      seg(-71.9, 29, EDGE, FOOT, 18);
      seg(-71.2, 29.6, EDGE - 0.4, 18, 27.6);
      seg(-69.2, 23, 29, FOOT, 23.4);
    } else seg(-71.4, 19, EDGE, FOOT, 26);
    seg(-75.4, 6.4, 10.1, FOOT, 19);
    for (const [z, y, top, r] of [
      [12, 33.6, 44.4, 0.85],
      [16.9, 33.6, 45.8, 0.95],
      [31, 27.6, 38, 0.8],
      [36, 27.6, 39.4, 0.9],
    ])
      if (L > 0 || z > 16) pinnacle(out, [-70.6, s * z], r, y, top, L);
    turret(out, [-68.9, s * 9.9], 1.5, 24, 38.4, 45.6, L);
    if (L < 1) continue;
    pinnacle(out, [-74.2, s * 8.2], 0.95, 19, 27.6, L);
    const P = W(-69.2, s * 26);
    portal(out, P, 0, 2.55, 9.6, 1.35, L, { depth: 0, gable: 15.4 });
    rose(out, P, 0, 19.4, 1.6, 0, L);
    if (L < 2) continue;
    cresting(out, P, -3, 3, 23.4, 25.2, L, { d: 0.12 });
    const across = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    course(out, W(-73.4), ...across(10, 19.2), 16.5, 17.05, 0.25, WARM);
    course(out, W(-71.9), ...across(29, EDGE), 17.5, 18.05, 0.25, WARM);
    if (L < 3) continue;
    cresting(out, W(-71.6), ...across(11, 18.2), 33.6, 35.4, L);
    cresting(out, W(-71.2), ...across(29.6, 37.8), 27.6, 29.4, L);
    // clustered shafts and saints on the buttresses' faces
    for (const [x, list, top, r] of [
      [-73.5, [11.2, 14.6, 18], 24, 0.5],
      [-72, [30.4, 33.6, 36.8], 19, 0.45],
    ])
      for (const z of list) {
        beam(out, 'stone', [x, 0.5, s * z], [x, top, s * z], r, r, PALE);
        pinnacle(out, [x, s * z], r * 0.68, top, top + 5.4, L, PALE, false);
      }
    for (const z of [12.9, 16.3]) for (const y of [3.2, 8.6]) figure(out, [-73.75, y, s * z], 2.1, WARM);
  }
  // main portal, relieving arch, rose and the stepped gable with its cross
  const M = W(-72.4),
    steps = pick(L, 1, 1, 3, 6);
  if (L > 1) box(out, 'stone', -72.4, -6.5, -66, 6.5, 17.6, 20.6, STONE, true);
  else box(out, 'stone', -72.4, -6.5, -66, 6.5, FOOT, 20.6, STONE);
  portal(out, M, 0, 4.6, 13.4, 2.1, L, { depth: 3, gable: 20.8, wall: [[-6.5, 6.5], [FOOT, 17.6], STONE] });
  if (L > 1) {
    cresting(out, M, -6.4, 6.4, 20.6, 22.6, L);
    band(out, 'stone', F, arch(0, 5.6, 22, 27.4, 5.1, steps), arch(0, 4.9, 22, 27.4, 4.4, steps), 0.5, 0.12, PALE);
  }
  rose(out, F, 0, 27.6, 3.4, 0, L);
  cresting(out, F, -HALF, HALF, WALL, CREST, L);
  if (L < 1) return;
  tri(out, 'stone', F.P(-4.6, WALL, 0.12), F.P(4.6, WALL, 0.12), F.P(0, 39.6, 0.12), STONE);
  tri(out, 'stone', F.P(4.6, WALL, -0.6), F.P(-4.6, WALL, -0.6), F.P(0, 39.6, -0.6), STONE);
  for (const s of [-1, 1]) {
    const q = [F.P(s * 4.6, WALL, 0.12), F.P(s * 4.6, WALL, -0.6), F.P(0, 39.6, -0.6), F.P(0, 39.6, 0.12)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), WARM);
    if (L > 1) pinnacle(out, [WEST, s * 5.4], 0.4, WALL, 41.4, L, DARK_STONE, false);
  }
  if (L < 2) return;
  box(out, 'glass', WEST - 0.1, -0.1, WEST + 0.1, 0.1, 39.4, 42.4, IRON);
  box(out, 'glass', WEST - 0.08, -0.7, WEST + 0.08, 0.7, 41.2, 41.42, IRON, true);
}

/** East ends of the aisles with the Puerta de Palos and the Campanillas door. */
function eastWalls(out, L) {
  if (L < 1) return;
  for (const s of [-1, 1]) {
    const F = E(49.6, s * 24.6);
    portal(out, F, 0, 2.5, 8.6, 1.4, L, { d: 0.6, depth: 0.5, gable: 13.4 });
    tracery(out, F, 0, 1.9, 15.6, 19.4, L, { lights: 4 });
    cresting(out, F, -6.1, 5.4, AISLE - 0.2, AISLE + 1.7, L, { d: 0.12 });
    for (const u of [-5.4, 5]) {
      fbox(out, 'stone', F, u - 0.9, u + 0.9, FOOT, 20, 0, 1.4, STONE);
      fbox(out, 'stone', F, u - 0.7, u + 0.7, 20, 26.4, 0, 0.9, STONE);
      pinnacle(out, xz(F.P(u, 0, 0.3)), 0.7, 26.4, 36.4, L);
    }
  }
}

// ---------------------------------------------------------------------------------- Royal Chapel

/** Half or whole drum between two angles, radius r at y and R at Y, seen from outside. */
function drum(out, slot, [x, z], r, y, Y, a0, a1, n, color, R = r) {
  const p = (i, q, h) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [x + q * Math.cos(a), h, z + q * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) quad4(out, slot, p(i + 1, r, y), p(i, r, y), p(i, R, Y), p(i + 1, R, Y), color);
}
/** A cornice round a drum: face, top and (up close) underside. */
function roll(out, c, r, y, Y, p, a0, a1, n, L, color = PALE) {
  drum(out, 'stone', c, r + p, y, Y, a0, a1, n, color);
  drum(out, 'stone', c, r + p, Y, Y + 0.01, a0, a1, n, color, r - 0.3);
  if (L > 2) drum(out, 'stone', c, r - 0.1, y - 0.01, y, a0, a1, n, color, r + p);
}
function royalChapel(out, L) {
  if (L < 1) {
    box(out, 'stone', 40.5, -9.6, 57.6, 9.6, FOOT, 32.6, STONE);
    box(out, 'stone', 44, -19, 57, 19, FOOT, 18.4, STONE);
    lathe(out, 'stone', [57.4, 0], [[FOOT, 7.6, 7.6], [23.6, 7.6, 7.6], [28.6, 0, 0]], 6, STONE);
    lathe(out, 'stone', [49.6, -0.2], [[32.4, 7.9, 7.9], [36.8, 3.2, 3.2]], 6, SHADE);
    lantern(out, [49.6, -0.2], 2.45, 36.8, 41.6, 44.4, 0);
    for (const s of [-1, 1]) lathe(out, 'stone', [57.2, s * 11.4], [[18, 2, 2], [34.8, 2, 2], [41.3, 0, 0]], 4, WARM, { rotation: Math.PI / 4 });
    return;
  }
  const n = pick(L, 4, 5, 8, 20);
  // apse: two storeys of pilasters and niches, balustrade, half dome
  const c = [57.4, 0],
    r = 7.6,
    a0 = -Math.PI / 2,
    a1 = Math.PI / 2;
  drum(out, 'stone', c, r, FOOT, 22.4, a0, a1, n, STONE);
  if (L > 1) {
    roll(out, c, r, 12.4, 13.4, 0.5, a0, a1, n, L);
    roll(out, c, r, 21.2, 22.4, 0.7, a0, a1, n, L);
    drum(out, 'stone', c, r + 0.25, 22.4, 24, a0, a1, n, PALE);
  }
  if (L > 1) {
    if (L > 2) roll(out, c, r, 0.8, 1.4, 0.3, a0, a1, n, 2);
    drum(out, 'stone', c, r - 0.1, 24, 22.4, a0, a1, n, PALE);
    drum(out, 'stone', c, r + 0.25, 24, 24.01, a0, a1, n, PALE, r - 0.1);
  }
  for (const [[q, y], [Q, Y]] of pairs(L > 1 ? [[7.4, 22.3], [6.9, 24.6], [5.6, 26.4], [3.6, 27.9], [1.4, 28.6], [0.05, 28.7]] : [[7.6, 22.3], [5.2, 26.6], [0.05, 28.7]])) drum(out, 'stone', c, q, y, Y, a0, a1, n, WARM, Q);
  const face = (o, q, a) => facade([o[0] + q * Math.cos(a), o[1] + q * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
  for (let i = 0; i < (L > 1 ? 7 : 0); i++) {
    const a = a0 + ((i + 0.5) / 7) * Math.PI,
      F = face(c, r, a),
      e = face(c, r, a - 0.22);
    if (i)
      for (const [y, Y] of [
        [1.4, 12.4],
        [13.4, 21.2],
      ])
        for (const u of L > 2 ? [-0.55, 0.55] : [0]) strip(out, 'stone', e, u, L > 2 ? 0.6 : 1.6, y, Y, 0.3, PALE, L);
    if (i % 2) flat(out, 'glass', F, -0.75, 0.75, 15.4, 18.6, 0.14, GLASS);
    if (L < 3) continue;
    finial(out, F.P(1.6, 24, 0.05), 2.6, 3);
    if (i % 2)
      for (const [p, q, y, Y] of [
        [-1.1, -0.75, 15, 19],
        [0.75, 1.1, 15, 19],
        [-1.3, 1.3, 19, 19.5],
        [-1.3, 1.3, 14.6, 15],
      ])
        flat(out, 'stone', F, p, q, y, Y, 0.3, PALE);
    else {
      ringOf(out, F, 0, 17, 1.15, 0.25, 12, 0.35, PALE);
      disc(out, 'stone', F, 0, 17, 1, 0.16, 12, WARM);
    }
  }
  // the lower rounded chapels at its sides
  for (const s of [-1, 1]) {
    const q = [51.6, s * 12.6],
      R = 6.6,
      m = Math.ceil(n * 0.7),
      b0 = s > 0 ? -0.35 : -Math.PI / 2,
      b1 = s > 0 ? Math.PI / 2 : 0.35;
    drum(out, 'stone', q, R, FOOT, 17.4, b0, b1, m, STONE);
    box(out, 'stone', 44, Math.min(s * 6, s * 19.2), 51.6, Math.max(s * 6, s * 19.2), FOOT, 17.4, STONE);
    for (const [u, y, U, Y] of [
      [6.4, 17.3, 3.6, 19.6],
      [3.6, 19.6, 0.05, 20.4],
    ])
      drum(out, 'stone', q, u, y, Y, b0, b1, m, WARM, U);
    drum(out, 'stone', q, R + 0.2, 17.4, 19, b0, b1, m, PALE);
    if (L < 2) continue;
    roll(out, q, R, 12.4, 13.4, 0.4, b0, b1, m, L);
    roll(out, q, R, 16.4, 17.4, 0.55, b0, b1, m, L);
    drum(out, 'stone', q, R + 0.2, 19, 19.01, b0, b1, m, PALE, R - 0.2);
    drum(out, 'stone', q, R - 0.2, 19, 17.4, b0, b1, m, PALE);
    for (const k of [0.25, 0.75]) {
      const F = face(q, R, b0 + (b1 - b0) * k);
      for (const u of [-1.9, 1.9]) strip(out, 'stone', F, u, 0.8, 1, 12.4, 0.25, PALE, L);
      if (L < 3) continue;
      flat(out, 'stone', F, -1.1, 1.1, 5, 9.4, 0.14, WARM);
      ringOf(out, F, 0, 14.9, 0.8, 0.2, 10, 0.25, PALE);
    }
  }
  // the square body, its corner pavilions, stepped dome and tiled lantern
  box(out, 'stone', 40.5, -9.6, 57.6, 9.6, AISLE - 9, 31.4, STONE);
  const Fe = E(57.6),
    Fs = S(49, 9.6),
    Fn = N(49, -9.6);
  for (const [F, a, b] of L > 0
    ? [
        [Fe, -9.6, 9.6],
        [Fs, -8.4, 8.6],
        [Fn, -8.6, 8.4],
      ]
    : []) {
    course(out, F, a, b, 30.4, 31.45, 0.6);
    if (L > 1) course(out, F, a, b, 25.6, 26.4, 0.35);
    balustrade(out, F, a, b, 31.4, 33, L, { d: 0.1 });
  }
  if (L > 1) {
    tracery(out, Fe, 0, 2.6, 24.4, 27, L, { rise: 2.4, lights: 4 });
    for (const F of [Fs, Fn]) for (const u of [-4, 4]) disc(out, 'glass', F, u, 28.4, 0.9, 0.1, 10, GLASS);
    slab(out, 'brick', 41, -9.4, 57.4, 9.4, 31.48, TERRACE);
  }
  for (const s of [-1, 1]) {
    const p = [57.2, s * 11.4];
    const cube = (k, y, Y, color, bottom) => box(out, 'stone', p[0] - k, p[1] - k, p[0] + k, p[1] + k, y, Y, color, bottom);
    cube(1.55, 16, 30.6, STONE);
    cube(1.9, 30.6, 31.3, PALE, L > 1);
    if (L > 1) for (const [i, j] of CORNERS) box(out, 'stone', p[0] + i * 1.15 - 0.35, p[1] + j * 1.15 - 0.35, p[0] + i * 1.15 + 0.35, p[1] + j * 1.15 + 0.35, 31.3, 34.4, PALE);
    else cube(1.3, 31.3, 34.4, PALE);
    cube(1.55, 34.4, 35, PALE, true);
    lathe(out, 'stone', p, L > 1 ? [[35, 2.1, 2.1], [40.6, 0.16, 0.16], [40.7, 0.5, 0.5], [41.2, 0.4, 0.4], [41.3, 0, 0]] : [[35, 2.1, 2.1], [41.3, 0, 0]], 4, WARM, { rotation: Math.PI / 4 });
    if (L < 3) continue;
    box(out, 'glass', p[0] - 0.07, p[1] - 0.07, p[0] + 0.07, p[1] + 0.07, 41.2, 43.4, IRON);
    box(out, 'glass', p[0] - 0.06, p[1] - 0.5, p[0] + 0.06, p[1] + 0.5, 42.4, 42.56, IRON, true);
  }
  const d = [49.6, -0.2],
    m = pick(L, 6, 8, 14, 36);
  const turn = (rings, sides, color, opt) => lathe(out, 'stone', d, rings.map(([y, q]) => [y, q, q]), sides, color, opt);
  turn(L > 1 ? [[31.4, 8.3], [32, 8.3], [32.01, 7.9], [32.6, 7.9], [32.61, 7.5], [33.2, 7.5]] : [[31.4, 8.3], [33.2, 7.5]], m, rgb('c8b295'), { capTop: false });
  turn(L > 1 ? [[33.2, 7.5], [34.4, 6.9], [35.4, 5.9], [36.2, 4.6], [36.7, 3.4]] : [[33.2, 7.5], [35.4, 5.9], [36.7, 3.4]], m, rgb('d3bb9c'), { capTop: false });
  turn([[36.7, 3.7], [37.1, 3.7], [37.11, 3], [37.4, 3]], pick(L, 6, 8, 12, 24), PALE);
  lantern(out, d, 2.45, 37.4, 41.6, 44.4, L);
}
/** Arched drum under a dome of blue and white tiles. */
function lantern(out, c, r, y, Y, top, L, windows = 8) {
  if (L < 2) {
    lathe(out, 'stone', c, [[y, r, r], [Y, r, r]], L ? 5 : 4, PALE);
    return lathe(out, 'tile', c, [[Y, r, r], [top - 0.6, 0.2, 0.2]], L ? 5 : 4, BLUE);
  }
  const n = L > 2 ? 12 : 8;
  lathe(out, 'stone', c, [[y, r, r], [Y - 0.4, r, r], [Y - 0.35, r * 1.16, r * 1.16], [Y, r * 1.16, r * 1.16]], n, PALE);
  const bands = pick(L, 1, 1, 3, 7),
    h = top - 0.9 - Y;
  const p = (k) => [Y + h * Math.sin((k / bands) * (Math.PI / 2)), r * Math.cos((k / bands) * (Math.PI / 2)) + 0.05];
  for (let i = 0; i < bands; i++) {
    const [a, q] = p(i),
      [b, w] = p(i + 1);
    lathe(out, 'tile', c, [[a, q, q], [b, w, w]], n, i % 2 ? TILE_WHITE : BLUE, { capTop: false });
  }
  lathe(out, 'stone', c, [[top - 0.95, 0.3, 0.3], [top - 0.6, 0.16, 0.16], [top - 0.4, 0.34, 0.34], [top, 0, 0]], L > 1 ? 6 : 3, PALE);
  if (L < 2) return;
  for (let i = 0; i < windows; i++) {
    const a = (i / windows) * 2 * Math.PI,
      F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]),
      w = (r * Math.PI) / windows,
      lo = y + (Y - y) * 0.16,
      hi = y + (Y - y) * 0.62;
    const o = arch(0, w * 0.52, lo, hi, undefined, L > 2 ? 3 : 1);
    pane(out, 'glass', F, o, 0.1, GLASS);
    if (L < 3) continue;
    band(out, 'stone', F, arch(0, w * 0.52 + 0.14, lo - 0.05, hi, undefined, 3), o, 0.16, 0.12, PALE);
    const b = a + Math.PI / windows;
    finial(out, [c[0] + r * 1.05 * Math.cos(b), Y, c[1] + r * 1.05 * Math.sin(b)], (top - Y) * 0.42, 2);
  }
}

// ---------------------------------------------------------------------------------- Renaissance south side

/** Walls, pilasters, windows, cornice, balustrade and finials along a run of an annex. */
function annexWall(out, a, b, Y, L, { bays, kind = 'window', tall = 5 } = {}) {
  if (L < 1) return;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    grand = Y > 11;
  if (L > 1) course(out, F, 0, len, 0.2, 1.1, 0.35, WARM);
  course(out, F, 0, len, Y - 1, Y, 0.6);
  balustrade(out, F, 0, len, Y, Y + 1.7, L, { d: 0.1, bay: len / Math.max(1, bays) });
  for (let i = 0; i <= bays; i++) {
    const v = Math.max(0.7, Math.min(len - 0.7, (len * i) / bays));
    if (L > 1) for (const e of L > 2 && grand ? [-0.5, 0.5] : [0]) strip(out, 'stone', F, v + e, L > 2 && grand ? 0.62 : 1.1, 1.1, Y - 1, 0.3, PALE, grand ? 2 : L);
    if ((i < bays || bays === 1) && (L > 1 || i % 2 === 0)) finial(out, F.P(v, Y + 1.7, -0.08), tall, L);
  }
  if (L < 2) return;
  for (let i = 0; i < bays; i++) {
    const u = (len * (i + 0.5)) / bays,
      w = 0.85,
      n = L > 2 ? 14 : 8;
    if (kind === 'blank') continue;
    if (kind === 'mixed' && i % 3 === 2) {
      disc(out, 'glass', F, u, Y - 4, 1.05, 0.08, n, GLASS);
      ringOf(out, F, u, Y - 4, 1.3, 0.2, n, 0.42, PALE);
      continue;
    }
    const y = Y * 0.48,
      T = y + (grand ? 2.9 : 2.5);
    flat(out, 'glass', F, u - w, u + w, y, T, 0.1, GLASS);
    if (L < 3) {
      flat(out, 'stone', F, u - w - 0.4, u + w + 0.4, T, T + 0.6, 0.35, PALE);
      continue;
    }
    for (const [p, q, h, H] of [
      [u - w - 0.35, u - w, y - 0.3, T + 0.3],
      [u + w, u + w + 0.35, y - 0.3, T + 0.3],
      [u - w, u + w, T, T + 0.3],
    ])
      flat(out, 'stone', F, p, q, h, H, 0.22, PALE);
    fbox(out, 'stone', F, u - w - 0.55, u + w + 0.55, T + 0.3, T + 0.55, 0, 0.5, PALE, { bottom: true });
    fan(
      out,
      'stone',
      Array.from({ length: 6 }, (_, k) => F.P(u + (w + 0.5) * Math.cos((Math.PI * k) / 5), T + 0.55 + 0.6 * Math.sin((Math.PI * k) / 5), 0.42)),
      PALE,
    );
    for (const k of [-0.4, 0, 0.4]) flat(out, 'glass', F, u + k - 0.05, u + k + 0.05, y, T, 0.16, IRON);
    fbox(out, 'stone', F, u - w - 0.5, u + w + 0.5, y - 0.55, y - 0.3, 0, 0.42, PALE, { bottom: true });
  }
}

function southRanges(out, L) {
  // chapels of the alabaster and their court, south of the nave
  const west = [
    [-69.2, 38],
    [-69.3, 45],
    [-56.7, 45.1],
    [-56.7, 61.4],
    [-52.2, 65.8],
    [-13.2, 65.8],
    [-9.2, 62],
    [-9.4, 53.6],
    [-9.8, 38],
  ];
  const hole = [
    [-41.5, 39.5],
    [-29.2, 39.5],
    [-29.2, 50.8],
    [-41.5, 50.8],
  ];
  extrude(out, 'stone', west, FOOT, 9.8, STONE, { holes: L > 1 ? [hole] : [], topSlot: 'brick', topColor: OFFICES });
  if (L > 1) box(out, 'stone', -41.6, 39.4, -29.1, 50.9, FOOT, 0.45, FLOOR);
  for (const [i, bays] of [2, 3, 4, 1, 9, 1, 2].entries()) annexWall(out, west[i], west[i + 1], 9.8, L, { bays, tall: 3.6 });
  // great sacristy, chapter house and their offices
  const east = [
    [9.6, 38],
    [9.6, 65.7],
    [57, 65.6],
    [61.5, 60.4],
    [61.7, 28.3],
    [49.4, 28.3],
    [49.4, 38],
  ];
  extrude(out, 'stone', east, FOOT, 12, STONE, { topSlot: 'brick', topColor: rgb('c2ab95') });
  for (const [i, [bays, kind]] of [
    [5, 'blank'],
    [11, 'mixed'],
    [1, 'blank'],
    [7, 'mixed'],
    [2, 'blank'],
  ].entries())
    annexWall(out, east[i], east[i + 1], 12, L, { bays, kind });
  sacristy(out, L);
  // chapter house: low oval dome with a small lantern
  const c = [54.7, 48.2];
  lathe(out, 'brick', c, L > 1 ? [[12, 4.6, 6.6], [13, 4.6, 6.6], [13.6, 4.2, 6], [15, 2.9, 4.2], [15.8, 1.2, 1.4]] : [[12, 4.6, 6.6], [16, 0.8, 1]], pick(L, 5, 6, 12, 24), DOME);
  if (L > 0) lantern(out, c, 1.05, 15.7, 17.6, 19.4, L, 6);
}

/** Great Sacristy: a square block, a brick dome held by twelve little flyers, and a tiled lantern. */
function sacristy(out, L) {
  const c = [31.6, 49.4],
    round = (rings) => rings.map(([y, r]) => [y, r, r]);
  box(out, 'stone', 20.6, 38.4, 42.8, 60.2, 11, 19.4, STONE);
  for (const F of L > 0 ? [S(c[0], 60.2), N(c[0], 38.4), W(20.6, c[1]), E(42.8, c[1])] : []) {
    course(out, F, -11, 11, 18.6, 19.45, 0.45);
    if (L < 2) continue;
    for (const u of [-9.6, -3.4, 3.4, 9.6]) strip(out, 'stone', F, u, 1, 12, 18.6, 0.3, PALE, L);
    flat(out, 'glass', F, -1.1, 1.1, 14.4, 16.8, 0.1, GLASS);
  }
  if (L > 1) slab(out, 'brick', 20.6, 38.4, 42.8, 60.2, 19.48, OFFICES);
  lathe(out, 'brick', c, round(L > 1 ? [[19.4, 8], [21, 8], [21.05, 7.6], [22.8, 7.2], [24.6, 6.3], [26.2, 5], [27.4, 3.5], [28.1, 2.2]] : [[19.4, 8], [24.6, 6.3], [28.1, 2.2]]), pick(L, 6, 8, 14, 32), DOME);
  lantern(out, c, 1.75, 28, 31.4, 33.6, L, 6);
  const count = pick(L, 0, 6, 8, 12);
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * 2 * Math.PI,
      p = [c[0] + 9.6 * Math.cos(a), c[1] + 9.6 * Math.sin(a)];
    finial(out, [p[0], L > 1 ? 23.4 : 19.4, p[1]], L > 1 ? 4.6 : 8, L);
    if (L < 2) continue;
    box(out, 'stone', p[0] - 0.75, p[1] - 0.75, p[0] + 0.75, p[1] + 0.75, 19.4, 23.4, STONE);
    // a slim rib rising from the pier over the dome to the lantern
    const steps = L > 2 ? 3 : 1;
    const at = (t) => {
      const r = 9.4 - 7.2 * t;
      return [c[0] + r * Math.cos(a), 22.6 + 8.2 * Math.sin((t * Math.PI) / 2), c[1] + r * Math.sin(a)];
    };
    for (let k = 0; k < steps; k++) beam(out, 'stone', at(k / steps), at((k + 1) / steps), 0.42, 0.55, PALE);
  }
}

// ---------------------------------------------------------------------------------- Sagrario

function sagrario(out, L) {
  const x0 = -72,
    x1 = -51.4,
    z0 = -95.4,
    z1 = -38.1,
    Y = 23.6;
  box(out, 'stone', x0, z0, x1, z1, FOOT, Y, STONE);
  for (const [F, a, b, n] of [
    [W(x0), z0, z1, 9],
    [E(x1), -z1, -z0, 9],
    [N(0, z0), -x1, -x0, 3],
  ]) {
    if (L < 1) {
      flat(out, 'stone', F, a, b, Y, Y + 1.8, 0.1, PALE);
      continue;
    }
    for (const [y, H, d] of L > 1
      ? [
          [8.6, 9.6, 0.5],
          [16, 17, 0.5],
          [22.4, Y + 0.05, 0.75],
        ]
      : [[22.4, Y + 0.05, 0.5]])
      course(out, F, a, b, y, H, d);
    balustrade(out, F, a, b, Y, Y + 1.6, L, { d: 0.1, bay: (b - a) / n, step: 1.1 });
    for (let i = 0; i <= n; i++) {
      const u = Math.max(a + 0.7, Math.min(b - 0.7, a + ((b - a) * i) / n));
      if (L > 1 || i % 2 === 0) finial(out, F.P(u, Y + 1.6, -0.1), 3, L);
      if (L > 1)
        for (const [y, H] of [
          [1, 8.6],
          [9.6, 16],
          [17, 22.4],
        ])
          strip(out, 'stone', F, u, 1.1, y, H, 0.2, PALE, 2);
    }
    if (L < 2) continue;
    for (const u of spread(a, b, n))
      for (const [y, H, w] of [
        [4.6, 6.4, 0.75],
        [11.6, 13.6, 0.8],
        [18.4, 20.6, 0.8],
      ]) {
        if (L > 2) flat(out, 'stone', F, u - w - 0.3, u + w + 0.3, y - 0.3, H + 0.35, 0.08, PALE);
        flat(out, 'glass', F, u - w, u + w, y, H, 0.14, GLASS);
      }
  }
  // the court door of the Sagrario and the street door in the north
  for (const [F, u] of L > 1
    ? [
        [E(x1), 62],
        [N(0, z0), 61.7],
      ]
    : []) {
    flat(out, 'glass', F, u - 1.4, u + 1.4, 0, 5.6, 0.3, DOOR);
    fbox(out, 'stone', F, u - 2.6, u + 2.6, 6, 7, 0, 1, PALE, { bottom: true });
    for (const k of [-2, 2]) fbox(out, 'stone', F, u + k - 0.45, u + k + 0.45, 0, 6, 0, 0.8, PALE);
    tri(out, 'stone', F.P(u - 2.6, 7, 0.9), F.P(u + 2.6, 7, 0.9), F.P(u, 8.5, 0.9), PALE);
  }
  // stepped terraces, then the crossing's tiled dome in the north
  if (L > 0) {
    slab(out, 'brick', x0, z0, x1, z1, Y + 0.05, TERRACE);
    for (let i = 0; i < 3; i++) {
      const a = -66 + i * 8.6;
      box(out, 'stone', x0 + 3.4, a, x1 - 3.4, a + 8, Y, Y + 1.5, L > 1 ? PALE : TERRACE);
      if (L > 1) slab(out, 'brick', x0 + 3.9, a + 0.5, x1 - 3.9, a + 7.5, Y + 1.54, TERRACE);
    }
  }
  const c = [-62.2, -78.4],
    n = pick(L, 4, 6, 8, 8),
    round = (rings) => rings.map(([y, r]) => [y, r, r]);
  if (L > 1) box(out, 'tile', x0 + 1.6, c[1] - 8.8, x1 - 1.6, c[1] + 8.8, Y, 24.7, TILE);
  lathe(out, 'stone', c, round(L > 1 ? [[Y, 8.8], [26.4, 8.6], [26.5, 9], [27, 9]] : [[Y, 8.8], [27, 9]]), n, PALE, { rotation: Math.PI / 8 });
  lathe(out, 'tile', c, round(L > 1 ? [[27, 8.5], [28.8, 7.6], [30.4, 6.2], [31.6, 4.4], [32.3, 2.6]] : [[27, 8.5], [30.4, 6.2], [32.3, 2.6]]), L > 2 ? 24 : n, TILE, { rotation: Math.PI / 8 });
  lathe(out, 'stone', c, round(L > 1 ? [[32.2, 2.5], [32.8, 2.5], [32.85, 1.7], [36.4, 1.7], [36.45, 2.2], [36.9, 2.2], [37, 1.6], [38.4, 0.9], [39.4, 0.5], [41, 0]] : [[32.2, 2], [37, 2], [41, 0]]), L > 1 ? 8 : 4, PALE, { rotation: Math.PI / 8 });
  if (L < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      F = facade([c[0] + 1.58 * Math.cos(a), c[1] + 1.58 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    pane(out, 'glass', F, arch(0, 0.36, 33.4, 35.2, undefined, L > 2 ? 2 : 1), 0.08, GLASS);
    if (L > 2) finial(out, [c[0] + 8.6 * Math.cos(a + Math.PI / 8), 27, c[1] + 8.6 * Math.sin(a + Math.PI / 8)], 1.9, 2);
  }
  box(out, 'glass', c[0] - 0.07, c[1] - 0.07, c[0] + 0.07, c[1] + 0.07, 40.6, 43, IRON);
  box(out, 'glass', c[0] - 0.06, c[1] - 0.5, c[0] + 0.06, c[1] + 0.5, 42, 42.16, IRON, true);
}

// ---------------------------------------------------------------------------------- Giralda

const GX = 50,
  GZ = -39.8;
const around = (k) => [W(GX - k, GZ), S(GX, GZ + k), E(GX + k, GZ), N(GX, GZ - k)];
function giralda(out, L) {
  const h = 6.8;
  const bx = (slot, k, y, Y, color, bottom = false) => box(out, slot, GX - k, GZ - k, GX + k, GZ + k, y, Y, color, bottom);
  if (L > 0) bx('stone', h + 0.25, FOOT, 2.2, SHADE);
  bx('brick', h, L > 0 ? 2 : FOOT, 52, BRICK);
  for (const F of around(h)) minaretFace(out, F, L);
  // base of the belfry
  if (L > 0) {
    bx('stone', h + 0.35, 52, 52.6, BRICK_PALE, L > 1);
    bx('stone', h + 0.4, 53.8, 54.2, PALE, L > 1);
  }
  bx('brick', h + 0.1, 52, 53.9, BRICK_PALE);
  belfry(out, L);
  // corner pillars with the bronze lilies
  for (const [i, j] of CORNERS) {
    const p = [GX + i * 6.1, GZ + j * 6.1];
    lathe(out, 'stone', p, L > 1 ? [[65.4, 0.75, 0.75], [67.5, 0.75, 0.75], [67.6, 1, 1], [68, 1, 1], [68.1, 0.45, 0.45], [69.4, 0.2, 0.2]] : [[65.4, 0.9, 0.9], [72, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    if (L < 2) continue;
    lathe(out, 'glass', p, [[69.4, 0.12, 0.12], [69.9, 0.38, 0.38], [70.4, 0.12, 0.12], [73.4, 0.06, 0.06]], 4, IRON);
    if (L < 3) continue;
    for (const [y, r] of [
      [71, 0.95],
      [72.1, 0.6],
    ])
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        beam(out, 'glass', [p[0], y - 0.45, p[1]], [p[0] + a * r, y + 0.25, p[1] + b * r], 0.16, 0.16, IRON);
  }
  // clock stage: brick piers round a bell arch, entablature
  const k = 3.55,
    steps = pick(L, 1, 1, 2, 4);
  bx('brick', k, 64, 73, BRICK);
  if (L > 1) bx('stone', k + 0.35, 72.2, 72.7, PALE, true);
  bx('stone', k + 0.15, 72.7, 73.7, BRICK_PALE);
  bx('stone', k + 0.75, 73.7, 74.4, PALE, L > 1);
  for (const F of around(k)) {
    const o = arch(0, 1.15, 66.6, 69.6, undefined, steps);
    pane(out, 'glass', F, o, 0.08, DEEP);
    if (L < 2) continue;
    band(out, 'stone', F, arch(0, 1.6, 66.6, 69.6, undefined, steps), o, 0.22, 0.08, PALE);
    for (const u of [-2.9, 2.9]) lathe(out, 'brick', xz(F.P(u, 0, 0.15)), [[66.2, 0.42, 0.42], [71.8, 0.4, 0.4], [71.85, 0.58, 0.58], [72.2, 0.58, 0.58]], L > 2 ? 7 : 4, BRICK_PALE, { capTop: false });
    balustrade(out, F, -k - 0.6, k + 0.6, 74.4, 75.5, L, { d: 0.6, bay: 4.2, step: 0.7 });
    if (L > 2) for (const u of [-1.4, 0, 1.4]) finial(out, F.P(u, 75.5, 0.4), 1.2, 2);
  }
  if (L > 1) for (const [i, j] of CORNERS) finial(out, [GX + i * 3.8, 75.3, GZ + j * 3.8], 2.6, L);
  // round stage of the stars, a second smaller one, the dome and the globe
  const c = [GX, GZ],
    n = pick(L, 5, 6, 8, 18),
    m = pick(L, 4, 5, 6, 14);
  const turn = (rings, sides, color, slot = 'stone', opt) => lathe(out, slot, c, rings.map(([y, r]) => [y, r, r]), sides, color, opt);
  if (L < 1) turn([[74.4, 2.7], [80.8, 2.9], [81, 1.6], [87, 0.6], [90.4, 0.3]], 4, PALE);
  else {
    turn([[74.4, 2.05], [79.6, 2.05]], n, DEEP, 'glass', { capTop: false });
    turn(L > 1 ? [[74.4, 2.7], [75.2, 2.7], [75.25, 2.1]] : [[74.4, 2.6], [75.2, 2.6]], n, PALE);
    turn(L > 1 ? [[79.4, 2.1], [79.45, 2.7], [80.2, 2.75], [80.25, 3.05], [80.8, 3.1], [81, 2.4]] : [[79.4, 2.7], [80.8, 3]], n, PALE, 'stone', { capBottom: L > 1 });
    turn([[80.9, 1.3], [84, 1.3]], m, DEEP, 'glass', { capTop: false });
    turn([[83.9, 1.35], [84, 1.75], [84.5, 1.8]], m, PALE, 'stone', { capBottom: L > 1 });
    turn(L > 1 ? [[84.5, 1.55], [85.2, 1.5], [85.9, 1.2], [86.4, 0.75], [86.7, 0.45], [87, 0.45]] : [[84.5, 1.55], [86.7, 0.45]], m, BRICK_PALE);
    turn(L > 1 ? [[87, 0.3], [87.4, 0.3], [87.6, 0.75], [88.2, 1], [88.8, 0.75], [89, 0.35], [90.4, 0.3]] : [[87, 0.7], [88.4, 0.9], [90.4, 0.3]], pick(L, 4, 4, 8, 14), BRONZE, 'glass');
  }
  for (let i = 0; i < (L > 1 ? 8 : 0); i++) {
    const a = ((i + 0.5) / 8) * 2 * Math.PI,
      p = (r) => [GX + r * Math.cos(a), GZ + r * Math.sin(a)];
    lathe(out, 'stone', p(2.38), [[75.2, 0.36, 0.36], [79.5, 0.32, 0.32]], L > 2 ? 6 : 4, PALE, { capTop: false });
    lathe(out, 'stone', p(1.45), [[81, 0.2, 0.2], [84, 0.2, 0.2]], 4, PALE, { capTop: false });
    if (L > 2) finial(out, [p(2.75)[0], 80.8, p(2.75)[1]], 1.5, 2);
  }
  giraldillo(out, L);
}
/** The turning bronze figure of Faith with her shield and palm. */
function giraldillo(out, L) {
  const y = 90.3,
    p = [GX, GZ];
  lathe(out, 'glass', p, L > 1 ? [[y, 0.55, 0.55], [y + 1.2, 0.42, 0.42], [y + 2.2, 0.36, 0.36], [y + 2.9, 0.5, 0.5], [y + 3.3, 0.18, 0.18], [y + 3.5, 0.27, 0.27], [y + 3.9, 0.25, 0.25], [y + 4.1, 0, 0]] : [[y, 0.55, 0.55], [y + 4.1, 0, 0]], L > 1 ? 7 : 4, BRONZE);
  if (L < 1) return;
  // shield to one side, palm to the other
  const d = [0.8, -0.6],
    n = L > 2 ? 12 : 6;
  const at = (a, h) => [GX - d[0] * a, h, GZ - d[1] * a];
  const shield = Array.from({ length: n }, (_, i) => at(1.75 + 1.35 * Math.cos((i / n) * 2 * Math.PI), y + 2.5 + Math.sin((i / n) * 2 * Math.PI)));
  fan(out, 'glass', shield, BRONZE);
  fan(out, 'glass', shield.slice().reverse(), BRONZE);
  if (L < 2) return;
  for (const [a, h, b, k, w] of [
    [0.2, 2.8, 1.6, 2.6, 0.2],
    [1.9, 1.2, 1.9, 4.3, 0.12],
    [-0.2, 2.8, -1, 2.2, 0.2],
    [-0.9, 2.2, -2.7, 3.1, 0.34],
  ])
    beam(out, 'glass', at(a, y + h), at(b, y + k), w, 0.14, BRONZE);
}

/** One face of the minaret: three bands, twin windows with balconies between lattice panels, the blind arcade. */
function minaretFace(out, F, L) {
  if (L < 1) {
    for (const u of [-3.95, 3.95]) flat(out, 'brick', F, u - 1.5, u + 1.5, 27, 48, 0.12, BRICK_DEEP);
    flat(out, 'glass', F, -0.7, 0.7, 27, 47, 0.12, DEEP);
    return;
  }
  for (const u of [-3.95, 3.95]) {
    lattice(out, F, u, 1.5, 27.2, 38.2, L);
    lattice(out, F, u, 1.5, 39.2, 48, L);
  }
  // blind arcade under the belfry
  flat(out, 'brick', F, -5.6, 5.6, 49.2, 51.6, L > 1 ? 0.05 : 0.12, BRICK_DEEP);
  if (L > 1) {
    const n = L > 2 ? 10 : 5,
      w = 11.2 / n;
    for (let i = 0; i <= n; i++) flat(out, 'stone', F, -5.6 + w * i - 0.09, -5.6 + w * i + 0.09, 49.2, 50.4, 0.14, PALE);
    for (let i = 0; i < n; i++) for (const [p, q] of pairs(pointedArch(w / 2, w * 0.7, L > 2 ? 2 : 1).map(([a, y]) => [-5.6 + w * (i + 0.5) + a, 50.4 + y]))) bar(out, F, p, q, 0.14, 0.24, BRICK_PALE, 'brick');
    course(out, F, -6.8, 6.8, 48.6, 48.95, 0.18, BRICK_PALE, 'brick');
  }
  // twin windows one above another
  for (const [y, h] of [
    [9.6, 3.4],
    [22, 2.8],
    [27.3, 3.6],
    [33, 3.5],
    [38.9, 3],
    [43.3, 3.1],
  ])
    twin(out, F, y, h, L);
  for (const u of [-1.35, 1.35]) {
    if (L > 2) lattice(out, F, u, 0.85, 17.9, 20, 2);
    pane(out, 'glass', F, arch(u, 0.42, 14.9, 16.3, undefined, L > 2 ? 2 : 1), 0.1, DEEP);
  }
  if (L > 2)
    for (const [u, y] of [
      [-3.4, 9],
      [3.4, 9],
      [0, 6.2],
    ])
      flat(out, 'glass', F, u - 0.18, u + 0.18, y, y + 1.1, 0.08, DEEP);
}
/** A pair of horseshoe windows under one arch, with a white balcony. */
function twin(out, F, y, h, L) {
  const w = 1.35;
  if (L < 2) return flat(out, 'glass', F, -0.9, 0.9, y + 0.6, y + h - 0.7, 0.14, DEEP);
  flat(out, 'brick', F, -w, w, y, y + h, 0.06, BRICK_DEEP);
  for (const s of [-0.46, 0.46]) pane(out, 'glass', F, arch(s, 0.36, y + 0.55, y + 1.45, undefined, L > 2 ? 3 : 1), 0.12, DEEP);
  if (L < 3) return flat(out, 'stone', F, -w, w, y, y + 0.7, 0.3, WHITE);
  for (const [p, q] of pairs(pointedArch(w - 0.12, 1.15, 3).map(([a, k]) => [a, y + h - 1.4 + k]))) bar(out, F, p, q, 0.2, 0.26, BRICK_PALE, 'brick');
  for (const s of [-1, 0, 1]) flat(out, 'stone', F, s * (w - 0.1) - 0.08, s * (w - 0.1) + 0.08, y + 0.5, y + (s ? h - 1.4 : 1.45), 0.18, WHITE);
  fbox(out, 'stone', F, -w - 0.1, w + 0.1, y - 0.25, y, 0, 0.55, WHITE, { bottom: true });
  fbox(out, 'stone', F, -w - 0.1, w + 0.1, y + 0.72, y + 0.86, 0.35, 0.55, WHITE, { bottom: true });
  for (const k of [-1.3, -0.65, 0, 0.65, 1.3]) flat(out, 'stone', F, k - 0.09, k + 0.09, y, y + 0.72, 0.5, WHITE);
}
/** Sebka: a net of raised brick lozenges over a deeper ground, ending in two small arches below. */
function lattice(out, F, u, half, y, Y, L) {
  flat(out, 'brick', F, u - half, u + half, y, Y, L > 1 ? 0.04 : 0.12, BRICK_DEEP);
  if (L < 2) return;
  const small = Y - y < 3,
    low = small ? y : y + (Y - y) * 0.24,
    cols = L > 2 ? 3 : 2,
    w = (2 * half) / cols,
    rows = Math.max(1, Math.round((Y - low) / (w * (L > 2 ? 1.3 : 1.9)))),
    h = (Y - low) / rows,
    t = small ? 0.12 : L > 2 ? 0.2 : 0.24;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = u - half + w * c,
        b = low + h * r;
      // each cell carries the four sides of its lozenge
      for (const [p, q] of [
        [[a, b + h / 2], [a + w / 2, b + h]],
        [[a + w / 2, b + h], [a + w, b + h / 2]],
        [[a, b + h / 2], [a + w / 2, b]],
        [[a + w / 2, b], [a + w, b + h / 2]],
      ])
        bar(out, F, p, q, 0.13, t, BRICK_PALE, 'brick');
    }
  if (small || L < 3) return;
  for (const s of [-1, 0, 1]) flat(out, 'stone', F, u + s * (half - 0.08) - 0.09, u + s * (half - 0.08) + 0.09, y, low, 0.16, PALE);
}

/** Bell stage: a tall arch between four square-headed openings a side, oculi, balustrade. */
function belfry(out, L) {
  const h = 6.55,
    y = 54.2,
    Y = 61.2,
    t = 1.5,
    ring = (slot, k, a, b, color, bottom = false) => box(out, slot, GX - k, GZ - k, GX + k, GZ + k, a, b, color, bottom);
  if (L < 2) {
    ring('brick', h, L ? y : 53.8, Y, BRICK);
    for (const F of around(h))
      for (const [u, w, T] of L
        ? [
            [-4.6, 0.65, 59.2],
            [-2.6, 0.65, 59.2],
            [0, 1.05, 60.6],
            [2.6, 0.65, 59.2],
            [4.6, 0.65, 59.2],
          ]
        : [[0, 5, 59.6]])
        flat(out, 'glass', F, u - w, u + w, y + 0.6, T, 0.12, DEEP);
  } else {
    // dark core, so that nobody sees through the ramp
    ring('brick', h - t, y, Y, DEEP);
    for (const F of around(h)) belfryFace(out, F, L, h, y, Y, t);
  }
  if (L > 0) ring('stone', h + 0.5, Y, 61.9, PALE, L > 1);
  ring('brick', h, L ? 61.9 : Y, 63.6, BRICK);
  ring('stone', h + 0.7, 63.6, 64.2, PALE, L > 1);
  for (const F of L > 0 ? around(h) : []) {
    if (L > 1) for (const u of spread(-5.8, 5.8, 5)) disc(out, 'glass', F, u, 62.7, 0.38, 0.06, L > 2 ? 8 : 5, DEEP);
    if (L > 2) for (const u of spread(-5.8, 5.8, 5)) ringOf(out, F, u, 62.7, 0.47, 0.12, 8, 0.18, PALE);
    balustrade(out, F, -h - 0.4, h + 0.4, 64.2, 65.6, L, { d: 0.45, bay: 3.4, step: 0.7 });
    if (L > 2) for (const u of [-3.4, 0, 3.4]) finial(out, F.P(u, 65.6, 0.25), 1.5, 2);
  }
}
function belfryFace(out, F, L, h, y, Y, t) {
  const steps = L > 2 ? 4 : 2,
    o = arch(0, 1.1, y + 0.9, 59.2, undefined, steps);
  pierced(out, 'brick', F, [-1.75, 1.75], [y, Y], o, 0, BRICK);
  band(out, 'stone', F, arch(0, 1.42, y + 0.9, 59.2, undefined, steps), o, 0.18, 0.04, PALE);
  cheeks(out, 'brick', F, o, t, BRICK_DEEP);
  sill(out, 'stone', F, 0, 1.1, y + 0.9, 0, -t, PALE);
  for (const [p, q] of [
    [-5.25, -3.95],
    [-3.35, -2.05],
    [2.05, 3.35],
    [3.95, 5.25],
  ]) {
    const m = (p + q) / 2;
    cheeks(out, 'brick', F, [[p, y + 0.9], [p, 58.9], [q, 58.9], [q, y + 0.9]], t, BRICK_DEEP);
    flat(out, 'brick', F, p, q, y, y + 0.9, 0, BRICK);
    flat(out, 'brick', F, p, q, 58.9, Y, 0, BRICK);
    sill(out, 'stone', F, m, (q - p) / 2, y + 0.9, 0, -t, PALE);
    disc(out, 'glass', F, m, 60.25, 0.42, 0.06, L > 2 ? 10 : 6, DEEP);
    if (L < 3) continue;
    flat(out, 'stone', F, p - 0.25, q + 0.25, 58.9, 59.3, 0.16, PALE);
    ringOf(out, F, m, 60.25, 0.52, 0.14, 10, 0.18, PALE);
  }
  for (const [p, q] of [
    [-h, -5.25],
    [-3.95, -3.35],
    [-2.05, -1.75],
    [1.75, 2.05],
    [3.35, 3.95],
    [5.25, h],
  ])
    flat(out, 'brick', F, p, q, y, Y, 0, BRICK);
  if (L > 2) for (const u of [-5.75, -3.65, -1.9, 1.9, 3.65, 5.75]) flat(out, 'stone', F, u - 0.15, u + 0.15, y + 0.9, 58.9, 0.14, PALE);
  // bells in the openings
  for (const [u, r, b] of L > 2
    ? [
        [0, 0.72, 57.2],
        [-2.7, 0.42, 57],
        [2.7, 0.42, 57],
        [-4.6, 0.42, 57],
        [4.6, 0.42, 57],
      ]
    : [[0, 0.72, 57.2]]) {
    lathe(out, 'glass', xz(F.P(u, 0, -0.7)), [[b, r, r], [b + r * 0.4, r * 0.8, r * 0.8], [b + r * 1.3, r * 0.55, r * 0.55], [b + r * 1.6, 0, 0]], L > 2 ? 8 : 5, BELL, { capBottom: true });
    if (L > 2) beam(out, 'glass', F.P(u - (u ? 0.65 : 1.1), b + r * 1.7, -0.7), F.P(u + (u ? 0.65 : 1.1), b + r * 1.7, -0.7), 0.22, 0.3, IRON);
  }
}

// ---------------------------------------------------------------------------------- Court of the Oranges

function orangeTree(out, x, z, i, L) {
  const j = (k) => {
    const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5;
    return v - Math.floor(v);
  };
  const s = 0.92 + 0.26 * j(1),
    ox = x + (j(2) - 0.5) * 0.5,
    oz = z + (j(3) - 0.5) * 0.5,
    n = L > 2 ? 6 : 5,
    color = LEAVES[Math.floor(j(4) * 4)];
  lathe(out, 'leaf', [ox, oz], [[0.2, 0.17, 0.17], [2.4, 0.13, 0.13]], L > 2 ? 4 : 3, TRUNK, { capTop: false });
  const profile =
    L > 2
      ? [
          [2.2, 1.85],
          [3.4, 2.62],
          [4.7, 1.75],
        ]
      : [
          [2.4, 2.1],
          [4.1, 2.2],
        ];
  const rows = profile.map(([y, r], k) =>
    Array.from({ length: n }, (_, a) => {
      const t = -((a + (k % 2) * 0.5) / n) * 2 * Math.PI + j(5),
        q = r * s * (0.86 + 0.3 * j(10 + k * 7 + a));
      return [ox + q * Math.cos(t), 0.2 + (y + 0.22 * (j(60 + k * 7 + a) - 0.5)) * s, oz + q * Math.sin(t)];
    }),
  );
  const t3 = (a, b, c) => tri(out, 'leaf', a, b, c, color);
  for (let k = 0; k + 1 < rows.length; k++)
    for (let a = 0; a < n; a++) {
      const b = (a + 1) % n,
        [p, q] = [rows[k], rows[k + 1]];
      if (k % 2) {
        t3(p[a], p[b], q[b]);
        t3(p[a], q[b], q[a]);
      } else {
        t3(p[a], p[b], q[a]);
        t3(p[b], q[b], q[a]);
      }
    }
  const top = [ox, 0.2 + 5.25 * s, oz],
    foot = [ox, 0.2 + 1.75 * s, oz];
  for (let a = 0; a < n; a++) {
    t3(rows.at(-1)[a], rows.at(-1)[(a + 1) % n], top);
    t3(rows[0][(a + 1) % n], rows[0][a], foot);
  }
}

const COURT = [-51.3, -83.7, 26.7, -38.2];
const EAVE = 11,
  RIDGE = 13.6;
function court(out, L) {
  const [x0, z0, x1, z1] = COURT;
  if (L > 0) box(out, 'stone', x0, z0, x1, z1, FOOT, 0.45, FLOOR);
  const cols = Array.from({ length: 11 }, (_, i) => -43.2 + 6.5 * i),
    rows = Array.from({ length: 6 }, (_, i) => -46.1 - 6.5 * i);
  if (L > 1) {
    // brick paths and the narrow channels from tree to tree
    for (const z of rows) {
      slab(out, 'brick', x0 + 3, z - 0.9, x1 - 2, z + 0.9, 0.5, BRICK_PALE);
      if (L > 2) slab(out, 'glass', x0 + 3, z - 0.14, x1 - 2, z + 0.14, 0.55, DEEP);
    }
    if (L > 2) for (const x of cols) for (const [a, b] of pairs(rows)) slab(out, 'stone', x - 0.1, b + 0.9, x + 0.1, a - 0.9, 0.5, SHADE);
  }
  if (L < 1) slab(out, 'leaf', x0 + 4, z0 + 3, x1 - 3, z1 - 5, 3, LEAVES[0]);
  for (const [a, x] of L > 0 ? cols.entries() : [])
    for (const [b, z] of rows.entries()) {
      // the fountain takes the middle; the way from the great gate stays clear
      if ((a === 7 && (b === 2 || b === 3)) || (a === 5 && b === 5)) continue;
      const i = a * 6 + b + 1;
      if (L < 2) lathe(out, 'leaf', [x, z], [[1.4, 3, 3], [6, 0, 0]], 4, LEAVES[i % 4], { rotation: Math.PI / 4 });
      else if (L < 3) lathe(out, 'leaf', [x, z], [[1.7, 1.8, 1.8], [3.4, 2.75, 2.75], [5.6, 0, 0]], 5, LEAVES[i % 4], { rotation: i });
      else orangeTree(out, x, z, i, L);
    }
  if (L > 1) fountain(out, L);
  // the ranges in the north and east under tiled roofs
  box(out, 'stone', -51.4, -94.9, 42.8, -83.7, FOOT, EAVE, PLASTER);
  box(out, 'stone', 26.7, -83.8, 42.9, -37.5, FOOT, EAVE, PLASTER);
  tiled(out, [-83.2, -94.2, -89.6], RIDGE, 'x', -51.4, 42.8);
  if (L < 1) return tiled(out, [26.2, 43, 34.6], RIDGE, 'z', -88, -46);
  tiled(out, [26.2, 34.8, 30.6], RIDGE - 0.4, 'z', -88, -37.6);
  tiled(out, [34.8, 43, 38.9], RIDGE - 0.4, 'z', -88, -47);
  arcade(out, S(0, -83.7), -50.8, -18, 5, L);
  arcade(out, S(0, -83.7), -9, 26.6, 6, L);
  arcade(out, W(26.7), -83.4, -38.6, 7, L);
  streetWall(out, N(0, -94.9), -42.8, 9.2, 7, L);
  streetWall(out, N(0, -94.9), 17.9, 51.3, 5, L);
  streetWall(out, E(42.9), 46.8, 94.9, 6, L);
  puertaDelPerdon(out, L);
}
/** Round basin with the old bowl in the middle of the court. */
function fountain(out, L) {
  const c = [2.3, -62.3],
    n = L > 2 ? 24 : 10;
  lathe(out, 'stone', c, [[0.4, 2.3, 2.3], [1.05, 2.3, 2.3], [1.06, 2, 2], [0.8, 2, 2]], n, PALE, { capTop: false });
  fan(
    out,
    'glass',
    Array.from({ length: n }, (_, k) => [c[0] + 2.02 * Math.cos((-k / n) * 2 * Math.PI), 0.85, c[1] + 2.02 * Math.sin((-k / n) * 2 * Math.PI)]),
    WATER,
  );
  lathe(out, 'stone', c, [[0.8, 0.35, 0.35], [1.5, 0.28, 0.28], [1.7, 0.95, 0.95], [2, 1.05, 1.05], [2.01, 0.8, 0.8], [1.9, 0, 0]], L > 2 ? 12 : 6, WHITE);
}
/** Two tiled slopes from the eaves p and q up to a ridge at m, along a..b on the given axis. */
function tiled(out, [p, q, m], Y, axis, a, b) {
  const v = (e, t, h) => (axis === 'x' ? [t, h, e] : [e, h, t]),
    y = EAVE + 0.05;
  const f = (...k) => {
    const [A, B, C] = k,
      up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
    quad4(out, 'tile', ...(up > 0 ? k : k.reverse()), TILE);
  };
  for (const e of [p, q]) f(v(e, a, y), v(e, b, y), v(m, b, Y), v(m, a, Y));
  for (const t of [a, b]) tri(out, 'stone', v(p, t, y), v(q, t, y), v(m, t, Y), PLASTER);
}
/** Pointed brick arches with piers and small twin openings above them. */
function arcade(out, F, a, b, n, L) {
  const w = (b - a) / n,
    steps = pick(L, 1, 1, 2, 4);
  for (const u of spread(a, b, n)) {
    const o = arch(u, w * 0.3, 0.45, 5.2, w * 0.34, steps);
    pane(out, 'glass', F, o, 0.1, rgb('6a5842'));
    if (L < 2) continue;
    band(out, 'brick', F, arch(u, w * 0.3 + 0.45, 0.45, 5.2, w * 0.34 + 0.5, steps), o, 0.24, 0.12, BRICK);
    strip(out, 'brick', F, u - w / 2, 1.1, 0.45, EAVE - 0.6, 0.5, BRICK, L);
    if (L < 3) continue;
    flat(out, 'glass', F, u - 0.5, u + 0.5, 8.2, 9.6, 0.08, DEEP);
    for (const k of [-0.62, 0.62]) flat(out, 'brick', F, u + k - 0.1, u + k + 0.1, 8, 9.8, 0.14, BRICK_PALE);
  }
}
/** The old mosque wall towards the street: buttresses, barred windows and stepped merlons. */
function streetWall(out, F, a, b, n, L) {
  const top = EAVE + 1.4;
  flat(out, 'stone', F, a, b, EAVE - 0.05, top, 0.05, PLASTER);
  if (L < 2) return;
  flat(out, 'stone', turned(F), -b, -a, EAVE - 0.05, top, 0.55, PLASTER);
  quad4(out, 'stone', F.P(a, top, 0.05), F.P(b, top, 0.05), F.P(b, top, -0.55), F.P(a, top, -0.55), PLASTER);
  for (let k = 0; k <= n; k++) {
    const u = a + ((b - a) * k) / n;
    if (L > 2) fbox(out, 'stone', F, Math.max(a, u - 0.9), Math.min(b, u + 0.9), FOOT, EAVE - 0.8, 0, 0.9, PLASTER);
    else flat(out, 'stone', F, Math.max(a, u - 0.9), Math.min(b, u + 0.9), 0, EAVE - 0.8, 0.12, WARM);
  }
  for (const u of spread(a, b, n)) {
    if (L > 2) flat(out, 'stone', F, u - 1.1, u + 1.1, 5.3, 8.5, 0.08, WARM);
    flat(out, 'glass', F, u - 0.8, u + 0.8, 5.6, 8.2, 0.14, GLASS);
  }
  if (L < 3) return;
  for (const u of spread(a, b, Math.round((b - a) / 2))) {
    fbox(out, 'stone', F, u - 0.5, u + 0.5, top, top + 0.95, -0.5, 0, PLASTER);
  }
}

function puertaDelPerdon(out, L) {
  const c = -13.45,
    F = N(c, -95.3);
  box(out, 'stone', c - 4.4, -95.3, c + 4.4, -83.3, FOOT, 16.6, PLASTER);
  course(out, F, -4.4, 4.4, 15.8, 16.65, 0.45);
  if (L > 1) slab(out, 'tile', c - 4.2, -93.8, c + 4.2, -83.5, 16.68, TILE);
  // bell gable with three arches
  box(out, 'stone', c - 3.9, -95.2, c + 3.9, -94, 16.6, L > 1 ? 17.4 : 21.6, PLASTER);
  if (L > 1) {
    for (const u of [-2.4, 0, 2.4]) {
      const o = arch(u, 0.78, 17.4, 20, undefined, L > 2 ? 4 : 2);
      pierced(out, 'stone', N(c, -95.2), [u - 1.2, u + 1.2], [17.4, 21.6], o, 0, PLASTER);
      pierced(out, 'stone', S(c, -94), [-u - 1.2, -u + 1.2], [17.4, 21.6], o.map(([a, y]) => [-a, y]).reverse(), 0, PLASTER);
      cheeks(out, 'stone', N(c, -95.2), o, 1.2, WARM);
      if (u) lathe(out, 'glass', [c - u, -94.6], [[18.4, 0.5, 0.5], [18.7, 0.38, 0.38], [19.4, 0.26, 0.26], [19.5, 0, 0]], L > 2 ? 8 : 5, BELL, { capBottom: true });
    }
    flat(out, 'stone', E(c + 3.6, -94.6), -0.6, 0.6, 17.4, 21.6, 0, PLASTER);
    flat(out, 'stone', W(c - 3.6, -94.6), -0.6, 0.6, 17.4, 21.6, 0, PLASTER);
  }
  box(out, 'stone', c - 4, -95.4, c + 4, -93.8, 21.6, 22.2, PALE, L > 1);
  box(out, 'stone', c - 1.6, -95.1, c + 1.6, -94.1, 22.2, 23.6, PLASTER);
  if (L > 1) for (const u of [-3.4, 0, 3.4]) finial(out, [c + u, u ? 22.2 : 23.6, -94.6], 1.8, L);
  // the horseshoe gate on both fronts, reliefs above it
  const steps = pick(L, 1, 1, 3, 6);
  for (const G of [F, S(c, -83.3)]) {
    const o = arch(0, 2.05, 0, 5.4, 2.5, steps);
    pane(out, 'glass', G, o, 0.1, rgb('54483a'));
    if (L < 2) continue;
    band(out, 'stone', G, arch(0, 2.7, 0, 5.4, 3.2, steps), o, 0.34, 0.12, PALE);
    if (L < 3) continue;
    fbox(out, 'stone', G, -1.5, 1.5, 9.9, 13.3, 0, 0.2, PALE);
    flat(out, 'brick', G, -1.15, 1.15, 10.2, 13, 0.26, BRICK_DEEP);
    for (const u of [-3.6, 3.6]) {
      figure(out, G.P(u, 4.8, 0.45), 2.6, WARM);
      fbox(out, 'stone', G, u - 0.5, u + 0.5, 4.3, 4.8, 0, 0.9, PALE, { bottom: true });
    }
  }
}

// ---------------------------------------------------------------------------------- platform

/** The stepped pavement round the whole building and its ring of old column shafts (mapped chain line). */
export const RIM = [
  [-76.7, -53.6],
  [-76.9, -97.4],
  [-73.9, -100.8],
  [-10.1, -100.7],
  [44.4, -100.7],
  [48.9, -97.1],
  [48.6, -68.2],
  [49.8, -60],
  [56.6, -51.3],
  [61.9, -46.5],
  [64.9, -42.5],
  [65.3, -22.8],
  [65.6, -10.5],
  [68.2, -5.7],
  [69.1, -0.3],
  [68.3, 4.8],
  [65.7, 9.8],
  [65.6, 59.2],
  [64, 63.3],
  [60.9, 67.3],
  [56.6, 69.3],
  [-51.2, 69.6],
  [-55, 67.6],
  [-57.6, 65.3],
  [-60.1, 62.9],
  [-60.4, 48.7],
  [-72, 48.8],
  [-76.2, 36.4],
];
/** The rim moved outward (or inward) by d metres. */
export const rim = (d, ring = RIM) => {
  const m = [-5, -16];
  return ring.map(([x, z]) => {
    const l = Math.hypot(x - m[0], z - m[1]);
    return [x + ((x - m[0]) / l) * d, z + ((z - m[1]) / l) * d];
  });
};
function platform(out, L) {
  if (L > 2) extrude(out, 'stone', rim(0.8), FOOT, 0.2, PAVING);
  extrude(out, 'stone', L > 1 ? RIM : RIM.filter((_, i) => [0, 1, 4, 6, 8, 10, 14, 17, 20, 21, 24, 25, 26].includes(i)), FOOT, 0.4, PAVING);
  if (L < 3) return;
  const line = rim(-0.5);
  for (const [i, a] of line.entries()) {
    const b = line[(i + 1) % line.length],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      lathe(out, 'stone', [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [[0.3, 0.3, 0.3], [2, 0.26, 0.26]], 5, WHITE);
    }
  }
}

// ---------------------------------------------------------------------------------- levels

function build(out, L) {
  platform(out, L);
  church(out, L);
  royalChapel(out, L);
  southRanges(out, L);
  sagrario(out, L);
  court(out, L);
  giralda(out, L);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'brick', 'tile', 'leaf', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

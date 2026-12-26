/**
 * Yangon City Hall: a white three-storey block with an attic around a courtyard, the entrance
 * pavilion with three tall cusped arches under a three-tiered hall roof, pyatthat towers on the
 * corner piers and a concave front of three arches toward the Sule Pagoda.
 *
 * Frame: the outline and the courtyard are relation 5677100 (fit-plan.json); +Z is the south front on
 * Maha Bandula Road, +X is east. Y = 0 is the pavement at the front. Heights are measured in open
 * photographs with the mapped widths as scale (reference-rights/open-review.md). One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { readFileSync } from 'node:fs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.74, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'Shaded openings', roughness: 0.7 },
};

const WHITE = rgb('e9e6de'),
  PALE = rgb('dcdad6'),
  LACE = rgb('b4b5bd'),
  STONE = rgb('a9a9a6'),
  SLATE = rgb('8f9190'),
  SHEET = rgb('a9b7a9'),
  BASE = rgb('86665a'),
  FOOT = rgb('8c857c'),
  SHADE = rgb('3a4047'),
  DEEP = rgb('2b3036'),
  LOGGIA = rgb('b9b8b4'),
  BRONZE = rgb('4f8a78');

const fit = JSON.parse(readFileSync(new URL('./fit-plan.json', import.meta.url), 'utf8'));
const pick = (t, ...values) => values[t];

// Heights in metres over the pavement.
const FOUND = -5,
  BELT = 4.55,
  FLOOR = 5.5,
  SILL = 6,
  HEAD = 13.7,
  SLAB = 15.1,
  ATTIC = 15.9,
  CORNICE = 18.6,
  TOP = 20.2,
  PIER = 20.9,
  EAVE = 19.3,
  RIDGE = 23.5;
const EAST = 59.55,
  WEST = -59.55,
  NORTH = -42.8,
  SOUTH = 36.55,
  CX = 6.6;

// The concave southwest front: five facets between the two corner piers.
const D = [-41.28, SOUTH],
  E = [WEST, 20.03];
const ARC = [0, 0.19, 0.396, 0.604, 0.81, 1].map((t) => {
  const s = 5.2 * t * (1 - t);
  return [D[0] + (E[0] - D[0]) * t + 0.6656 * s, D[1] + (E[1] - D[1]) * t - 0.7466 * s];
});
const WALLS = [
  [EAST, NORTH],
  [EAST, 29.83],
  [52.56, SOUTH],
  ...ARC,
  [WEST, NORTH],
];
const RIDGES = [
  [51.8, -33.3],
  [51.8, 25],
  [49, 27.8],
  [-41, 27.8],
  [-42.7, 26.6],
  [-44.4, 25.4],
  [-46.1, 24.2],
  [-47.8, 23],
  [-49.5, 21.8],
  [-49.5, -33.3],
];
const COURT = { x0: -39.29, x1: 43.84, z0: -23.73, z1: 19.16 };

/** A wall from u0 to u1 and y0 to y1 with rectangular recesses [a, b, low, high, depth, back color]. */
function pierced(out, F, u0, u1, y0, y1, holes, color, slot = 'wall') {
  const sheet = (a, b, c, d) => {
    if (b - a > 1e-3 && d - c > 1e-3) quad4(out, slot, F.P(a, c), F.P(b, c), F.P(b, d), F.P(a, d), color);
  };
  let at = u0;
  for (const [a, b, low, high, depth, back, backSlot = 'dark'] of holes) {
    sheet(at, a, y0, y1);
    sheet(a, b, y0, low);
    sheet(a, b, high, y1);
    const P = (u, y) => F.P(u, y, -depth);
    quad4(out, backSlot, P(a, low), P(b, low), P(b, high), P(a, high), back);
    quad4(out, slot, F.P(a, low), F.P(b, low), P(b, low), P(a, low), color);
    quad4(out, slot, P(a, high), P(b, high), F.P(b, high), F.P(a, high), color);
    quad4(out, slot, F.P(a, low), P(a, low), P(a, high), F.P(a, high), color);
    quad4(out, slot, P(b, low), F.P(b, low), F.P(b, high), P(b, high), color);
    at = b;
  }
  sheet(at, u1, y0, y1);
}

/** The outline of a pointed arch from its left foot over the apex to its right foot. */
function archLine(u, w, y0, spring, apex, steps, cusp = 0) {
  const points = [[u - w, y0]];
  for (let i = 0; i <= 2 * steps; i++) {
    const s = i / steps - 1,
      a = Math.abs(s);
    const height = (apex - spring) * Math.sqrt(1 - a * a) * (0.86 + 0.14 * (1 - a));
    const k = i % 2 && i > 0 && i < 2 * steps && Math.abs(i - steps) > 1 ? 1 - cusp : 1;
    points.push([u + s * w * k, spring + height * k]);
  }
  points.push([u + w, y0]);
  return points;
}
const flat = (out, slot, F, points, d, color) => fan(out, slot, [...points].reverse().map(([u, y]) => F.P(u, y, d)), color);

/** One bay of the facades: barred ground window, tall panel with lace round an arch, open attic. */
function bay(out, F, c, m, t) {
  const h = 1.55,
    d = -0.35;
  const ground = [c - 0.85, c + 0.85, 1.2, 3.6, 0.45, SHADE];
  const panel = [c - h, c + h, SILL, HEAD, 0.35, LACE, 'trim'];
  const loft = [c - 0.8, c + 0.8, ATTIC + 0.2, 17.95, 0.7, DEEP];
  const u0 = c - m / 2,
    u1 = c + m / 2;
  if (t < 2) {
    const q = (slot, a, b, y, Y, e, color) => quad4(out, slot, F.P(a, y, e), F.P(b, y, e), F.P(b, Y, e), F.P(a, Y, e), color);
    q('trim', c - h, c + h, SILL, HEAD, 0.06, LACE);
    q('dark', c - 1.05, c + 1.05, SILL, 12.6, 0.12, SHADE);
    q('dark', c - 1.1, c + 1.1, ATTIC + 0.2, 17.95, 0.06, DEEP);
    if (t) q('dark', c - 0.85, c + 0.85, 1.2, 3.6, 0.06, SHADE);
    if (t) q('wall', c - 1.05, c + 1.05, 8.2, 9.7, 0.18, PALE);
    return;
  }
  pierced(out, F, u0, u1, 0, BELT, [ground], WHITE);
  pierced(out, F, u0, u1, FLOOR, SLAB, [panel], WHITE);
  pierced(out, F, u0, u1, ATTIC, CORNICE, [loft], WHITE);
  // The opening behind the lace: a room below, a balcony front, the arched loggia over it.
  const line = archLine(c, 1.05, 9.75, 11.7, 13.25, t === 3 ? 5 : 3);
  flat(out, 'dark', F, line, d + 0.05, SHADE);
  const pane = (slot, a, b, y, Y, e, color) => quad4(out, slot, F.P(a, y, e), F.P(b, y, e), F.P(b, Y, e), F.P(a, Y, e), color);
  pane('dark', c - 1.2, c + 1.2, SILL + 0.04, 8.2, d + 0.05, SHADE);
  pane('wall', c - 1.2, c + 1.2, 8.2, 9.75, d + 0.12, PALE);
  // The medallion at the bay line, between two narrow slots.
  for (const s of [-1, 1]) pane('dark', c + s * (m / 2 - 1.12) - 0.16, c + s * (m / 2 - 1.12) + 0.16, ATTIC + 0.2, 17.95, 0.04, DEEP);
  if (t < 3) return;
  const ring = Array.from({ length: 8 }, (_, i) => [u1 + 0.56 * Math.cos(((i + 0.5) * Math.PI) / 4), 17.02 + 0.56 * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  fan(out, 'trim', ring.map(([u, y]) => F.P(u, y, 0.05)), LACE);
  // Pierced lace, balcony rail and window bars.
  for (const s of [-1, 1])
    for (const [u, y] of [[1.3, 6.6], [1.3, 7.7], [1.3, 8.8], [1.3, 9.9], [1.3, 11], [1.27, 12.1], [0.95, 12.85], [1.28, 13.2], [0.5, 13.4]]) {
      const r = 0.13,
        v = c + s * u;
      fan(out, 'dark', [F.P(v - r, y, d + 0.05), F.P(v, y - r * 1.4, d + 0.05), F.P(v + r, y, d + 0.05), F.P(v, y + r * 1.4, d + 0.05)], DEEP);
    }
  for (const y of [9.95, 10.35, 10.75]) pane('trim', c - 1.05, c + 1.05, y, y + 0.09, d + 0.1, STONE);
  for (let i = -2; i <= 2; i++) pane('trim', c + i * 0.34 - 0.045, c + i * 0.34 + 0.045, 1.2, 3.6, -0.39, STONE);
  pane('trim', c - 0.85, c + 0.85, 2.75, 2.88, -0.35, STONE);
  // Frame of the panel and the paired brackets under the cornice.
  for (const s of [-1, 1]) fbox(out, 'trim', F, c + s * (h + 0.16) - 0.1, c + s * (h + 0.16) + 0.1, SILL, HEAD + 0.3, 0, 0.1, LACE);
  fbox(out, 'trim', F, c - h - 0.26, c + h + 0.26, HEAD + 0.1, HEAD + 0.35, 0, 0.16, LACE);
  for (const s of [-1, 1]) {
    const u = c + s * (m / 2 - 0.35);
    const p = (y, e, v) => F.P(u + v, y, e);
    for (const v of [-0.13, 0.13]) {
      const side = [p(SLAB, 0, v), p(13.7, 0, v), p(14.5, 0.3, v), p(SLAB, 0.85, v)];
      fan(out, 'wall', v < 0 ? side : side.reverse(), WHITE);
    }
    quad4(out, 'wall', p(13.7, 0, -0.13), p(13.7, 0, 0.13), p(14.5, 0.3, 0.13), p(14.5, 0.3, -0.13), WHITE);
    quad4(out, 'wall', p(14.5, 0.3, -0.13), p(14.5, 0.3, 0.13), p(SLAB, 0.85, 0.13), p(SLAB, 0.85, -0.13), WHITE);
  }
}

/** Belts, cornice slab and parapet along a wall, from u0 to u1. */
function courses(out, F, u0, u1, t, { top = TOP, slab = true, motif = true } = {}) {
  if (t < 2) {
    if (slab) fbox(out, 'trim', F, u0, u1, SLAB, ATTIC, 0, 1.05, PALE, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u0, u1, BELT, FLOOR, -0.1, 0.18, LACE, { bottom: true });
  if (t > 2) for (const y of [BELT - 0.06, FLOOR - 0.12]) fbox(out, 'wall', F, u0, u1, y, y + 0.18, -0.1, 0.32, WHITE, { bottom: true });
  if (slab) {
    fbox(out, 'wall', F, u0, u1, SLAB, SLAB + 0.35, 0, 1.1, WHITE, { bottom: true });
    fbox(out, 'trim', F, u0, u1, SLAB + 0.35, ATTIC, 0, 0.95, STONE);
  }
  fbox(out, 'wall', F, u0, u1, CORNICE - 0.05, CORNICE + 0.22, -0.1, 0.3, PALE, { bottom: true });
  if (t < 3 || !motif) return;
  // Crescents in relief on the parapet.
  const n = Math.max(1, Math.round((u1 - u0) / 1.35)),
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w;
    const y = top - 0.35;
    fan(out, 'trim', [F.P(u - 0.5, y, 0.05), F.P(u - 0.3, y - 0.62, 0.05), F.P(u + 0.3, y - 0.62, 0.05), F.P(u + 0.5, y, 0.05), F.P(u, y - 0.3, 0.05)].slice(0, 4), LACE);
    fan(out, 'wall', [F.P(u - 0.27, y + 0.02, 0.09), F.P(u, y - 0.4, 0.09), F.P(u + 0.27, y + 0.02, 0.09)], WHITE);
  }
}

/** A stretch of facade from a to b with n bays, or one plain bay with small windows. */
function run(out, a, b, n, t, { from = 0, to = 0, plain = false } = {}) {
  const F = wallFace(a, b),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u0 = from,
    u1 = L - to;
  quad4(out, 'trim', F.P(u0, FOUND), F.P(u1, FOUND), F.P(u1, 0), F.P(u0, 0), FOOT);
  if (t < 2) quad4(out, 'wall', F.P(u0, 0), F.P(u1, 0), F.P(u1, TOP), F.P(u0, TOP), WHITE);
  else {
    quad4(out, 'wall', F.P(u0, BELT), F.P(u1, BELT), F.P(u1, FLOOR), F.P(u0, FLOOR), WHITE);
    quad4(out, 'wall', F.P(u0, SLAB), F.P(u1, SLAB), F.P(u1, ATTIC), F.P(u0, ATTIC), WHITE);
    quad4(out, 'wall', F.P(u0, CORNICE), F.P(u1, CORNICE), F.P(u1, TOP), F.P(u0, TOP), WHITE);
    fbox(out, 'trim', F, u0, u1, 0, 0.7, 0, 0.12, BASE);
  }
  courses(out, F, u0, u1, t);
  if (plain) return void smallWindows(out, F, u0, u1, (u0 + u1) / 2, t);
  const m = (u1 - u0) / n;
  for (let i = 0; i < n; i++) bay(out, F, u0 + (i + 0.5) * m, m, t);
}

/** A column of small windows, one a storey. */
function smallWindows(out, F, u0, u1, c, t) {
  const rows = [[1.3, 3.3], [6.5, 8.7], [10.6, 12.9], [ATTIC + 0.25, 17.8]];
  if (t < 2) {
    if (t) for (const [y, Y] of rows) quad4(out, 'dark', F.P(c - 0.5, y, 0.05), F.P(c + 0.5, y, 0.05), F.P(c + 0.5, Y, 0.05), F.P(c - 0.5, Y, 0.05), SHADE);
    return;
  }
  const bands = [[0, BELT], [FLOOR, 9.6], [9.6, SLAB], [ATTIC, CORNICE]];
  for (const [i, [y, Y]] of rows.entries()) pierced(out, F, u0, u1, ...bands[i], [[c - 0.5, c + 0.5, y, Y, 0.35, SHADE]], WHITE);
}

/** A sheet along a tier's eave that rises to horns at the corners and a gable in the middle. */
function crest(out, a, b, y, h, t, horn, gable) {
  const n = pick(t, 1, 2, 6, 14);
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const at = (s) => [a[0] + (b[0] - a[0]) * s, a[2] + (b[2] - a[2]) * s];
  const rise = (s) => {
    const e = Math.abs(2 * s - 1);
    return h + horn * e ** 7 + (t > 1 ? gable * Math.max(0, 1 - (e * L) / (2 * gable + 0.01)) : 0);
  };
  for (let i = 0; i < n; i++) {
    const s = i / n,
      S = (i + 1) / n;
    const [x, z] = at(s),
      [X, Z] = at(S);
    quad4(out, 'trim', [x, y, z], [X, y, Z], [X, y + rise(S), Z], [x, y + rise(s), z], STONE);
    if (t < 3) continue;
    const m = at((s + S) / 2),
      k = 0.32 + 0.1 * h;
    tri(out, 'trim', [x, y + rise(s) - 0.03, z], [X, y + rise(S) - 0.03, Z], [m[0], y + (rise(s) + rise(S)) / 2 + k, m[1]], LACE);
  }
}
const square = ([x, z], w, d, y) => [
  [x - w, y, z + d],
  [x + w, y, z + d],
  [x + w, y, z - d],
  [x - w, y, z - d],
];
function band(out, slot, p, q, color) {
  for (let i = 0; i < 4; i++) quad4(out, slot, p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], color);
}

/** One tier: flared soffit, crest and a steep roof up to the next wall. */
function tier(out, c, [bw, bd], [w, d], [iw, id], y, rise, t, horn, gable) {
  const low = square(c, w, d, y);
  if (t) band(out, 'trim', square(c, bw, bd, y - 0.45), low, STONE);
  band(out, 'roof', low, square(c, iw, id, y + rise), SLATE);
  if (t) for (let i = 0; i < 4; i++) crest(out, low[i], low[(i + 1) % 4], y - 0.12, 0.42, t, horn, gable);
}

/** A corner tower over its pier: a white cell, three tiers and the ringed spire with its umbrella. */
function pyatthat(out, c, y, t) {
  const cell = 2.45;
  band(out, 'wall', square(c, cell, cell, y - 0.8), square(c, cell, cell, y + 2.85), WHITE);
  if (t > 1)
    for (let i = 0; i < 4; i++) {
      const p = square(c, cell, cell, 0);
      const F = wallFace([p[i][0], p[i][2]], [p[(i + 1) % 4][0], p[(i + 1) % 4][2]]);
      pane2(out, F, cell - 0.55, cell + 0.55, y + 0.5, y + 2.2, PALE);
    }
  const e = y + 2.85;
  if (t) {
    tier(out, c, [cell, cell], [3.3, 3.3], [2, 2], e, 1.35, t, 0.75, 0.75);
    band(out, 'wall', square(c, 1.8, 1.8, e + 1.3), square(c, 1.8, 1.8, e + 1.75), WHITE);
    tier(out, c, [1.8, 1.8], [2.35, 2.35], [1.35, 1.35], e + 1.85, 1.15, t, 0.6, 0.55);
    band(out, 'wall', square(c, 1.15, 1.15, e + 2.95), square(c, 1.15, 1.15, e + 3.3), WHITE);
    tier(out, c, [1.15, 1.15], [1.55, 1.55], [0.7, 0.7], e + 3.35, 0.9, t, 0.45, 0.4);
  } else {
    band(out, 'roof', square(c, 3.3, 3.3, e), square(c, 0.6, 0.6, e + 4.25), STONE);
    fan(out, 'trim', [...square(c, 3.3, 3.3, e)].reverse(), STONE);
  }
  spire(out, c, e + 4.2, 0.72, 5.2, t);
}
const pane2 = (out, F, a, b, y, Y, color) => quad4(out, 'wall', F.P(a, y, 0.05), F.P(b, y, 0.05), F.P(b, Y, 0.05), F.P(a, Y, 0.05), color);

function spire(out, c, y, r, h, t) {
  const at = (rows, slot, color, sides) => lathe(out, slot, c, rows.map(([k, s]) => [y + k * h, r * s, r * s]), sides, color, { rotation: Math.PI / 4 });
  if (t < 2) return at([[0, 0.9], [1, 0]], 'trim', PALE, t ? 4 : 3);
  const sides = t === 3 ? 8 : 5;
  at([[-0.02, 1], [0.1, 0.82], [0.2, 0.52], [0.5, 0.3], [0.62, 0.2]], 'wall', WHITE, sides);
  at([[0.6, 0.34], [0.63, 0.62], [0.7, 0.4], [0.75, 0.46], [0.8, 0.18], [1, 0]], 'trim', STONE, sides);
}

/** A corner pier: plan ring, taller parapet, one column of small windows on its open faces. */
function pier(out, ring, faces, t, high = PIER) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const F = wallFace(a, b),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const open = faces.some(([nx, nz]) => F.normal[0] * nx + F.normal[1] * nz > 0.9) && L > 3;
    quad4(out, 'trim', F.P(0, FOUND), F.P(L, FOUND), F.P(L, 0), F.P(0, 0), FOOT);
    if (!open || t < 2) quad4(out, 'wall', F.P(0, 0), F.P(L, 0), F.P(L, high), F.P(0, high), WHITE);
    else {
      quad4(out, 'wall', F.P(0, BELT), F.P(L, BELT), F.P(L, FLOOR), F.P(0, FLOOR), WHITE);
      quad4(out, 'wall', F.P(0, SLAB), F.P(L, SLAB), F.P(L, ATTIC), F.P(0, ATTIC), WHITE);
      quad4(out, 'wall', F.P(0, CORNICE), F.P(L, CORNICE), F.P(L, high), F.P(0, high), WHITE);
    }
    if (open) smallWindows(out, F, 0, L, L / 2, t);
    if (faces.some(([nx, nz]) => F.normal[0] * nx + F.normal[1] * nz > 0.5) && t > 1) {
      courses(out, F, 0, L, t, { top: high, slab: false });
      fbox(out, 'trim', F, 0, L, 0, 0.7, 0, 0.12, BASE);
    }
  }
  fan(out, 'trim', [...r].map(([x, z]) => [x, high, z]), PALE);
}

function wings(out, t) {
  const r = outwardRing(WALLS);
  const south = (a, b, n) => run(out, a, b, n, t);
  // Named by their ends, in the order that faces out.
  const forward = r.findIndex((p, i) => p === WALLS[1] && r[(i + 1) % r.length] === WALLS[0]) >= 0;
  const go = (a, b) => (forward ? [b, a] : [a, b]);
  run(out, ...go(WALLS[0], WALLS[1]), pick(t, 6, 12, 12, 12), t, { from: 7, to: 6.5 });
  run(out, ...go([WEST, 20.03], [WEST, NORTH]), pick(t, 5, 9, 9, 9), t, { from: 6.5, to: 7 });
  run(out, ...go([WEST, NORTH], [EAST, NORTH]), pick(t, 7, 20, 20, 20), t, { from: 6.5, to: 6.5 });
  run(out, ...go(WALLS[1], WALLS[2]), 1, t, { plain: true });
  south(...go([46.2, SOUTH], [23.1, SOUTH]), pick(t, 3, 5, 5, 5));
  south(...go([-9.9, SOUTH], [-34.6, SOUTH]), pick(t, 3, 5, 5, 5));
  for (let i = 0; i < 5; i++) run(out, ...go(ARC[i], ARC[i + 1]), 1, t, { plain: i === 0 || i === 4 });

  const h = 0.45;
  pier(out, [[-34.5, SOUTH + h], [-42.3, SOUTH + h], [-44, SOUTH - 1.1], [-41, 31], [-34.5, 31]], [[0, 1]], t);
  pier(out, [[WEST - h, 13.4], [WEST - h, 21.1], [WEST + 1.1, 22.7], [-54, 19.6], [-54, 13.4]], [[-1, 0]], t);
  pier(out, [[46.1, SOUTH + h], [53, SOUTH + h], [54.4, SOUTH - 0.9], [51.5, 31], [46.1, 31]], [[0, 1]], t);
  pier(out, [[EAST + h, 23.2], [EAST + h, 30.1], [EAST - 0.9, 31.6], [54, 28], [54, 23.2]], [[1, 0]], t);
  pier(out, [[WEST - h, NORTH - h], [-53, NORTH - h], [-53, -36], [WEST - h, -36]], [[-1, 0], [0, -1]], t);
  pier(out, [[EAST + h, NORTH - h], [53, NORTH - h], [53, -36], [EAST + h, -36]], [[1, 0], [0, -1]], t);
  for (const c of [[-38.8, 33], [-56.2, 17.2], [49.8, 33], [56.2, 26.6], [-56.4, -39.6], [56.4, -39.6]]) pyatthat(out, c, PIER, t);
}

/** Pitched sheet roofs behind the parapets and the plain walls of the courtyard. */
function roofs(out, t) {
  const n = WALLS.length;
  const inner = [
    [COURT.x1, COURT.z0],
    [COURT.x1, COURT.z1],
    [COURT.x1, COURT.z1],
    ...ARC.map(() => [COURT.x0, COURT.z1]),
    [COURT.x0, COURT.z0],
  ];
  const mid = [0, 0];
  const edge = WALLS.map(([x, z], i) => {
    // The gutter line behind the parapet, half a metre in.
    const p = WALLS[(i + n - 1) % n],
      q = WALLS[(i + 1) % n];
    const unit = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const u = unit(p, [x, z]),
      v = unit([x, z], q);
    const side = Math.sign((mid[0] - x) * -u[1] + (mid[1] - z) * u[0]) || 1;
    const a = [-u[1] * side, u[0] * side],
      b = [-v[1] * side, v[0] * side];
    const k = 0.5 / (1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
  });
  const up = (p, q, r, s) => {
    const face = (a, b, c) => {
      const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      if (Math.abs(ny) > 1e-3) tri(out, 'roof', a, ...(ny > 0 ? [b, c] : [c, b]), SHEET);
    };
    face(p, q, r);
    if (s) face(p, r, s);
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const at = ([x, z], y) => [x, y, z];
    up(at(edge[i], EAVE), at(edge[j], EAVE), at(RIDGES[j], RIDGE), at(RIDGES[i], RIDGE));
    up(at(RIDGES[i], RIDGE), at(RIDGES[j], RIDGE), at(inner[j], EAVE), at(inner[i], EAVE));
    // Inside and top of the parapet.
    if (t) {
      const [a, b] = [WALLS[i], WALLS[j]];
      quad4(out, 'wall', at(edge[i], EAVE), at(edge[j], EAVE), at(edge[j], TOP), at(edge[i], TOP), PALE);
      up2(out, at(a, TOP), at(b, TOP), at(edge[j], TOP), at(edge[i], TOP));
    }
  }
  const court = outwardRing(fit.court).reverse();
  if (!t) {
    abox(out, 'wall', [-10, FOUND, COURT.z1 - 8], [22, EAVE, 30], PALE);
    for (const [a, b] of [[[COURT.x0, COURT.z0], [COURT.x1, COURT.z0]], [[COURT.x1, COURT.z0], [COURT.x1, COURT.z1]], [[COURT.x1, COURT.z1], [COURT.x0, COURT.z1]], [[COURT.x0, COURT.z1], [COURT.x0, COURT.z0]]]) {
      const F = wallFace(a, b);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      quad4(out, 'wall', F.P(0, FOUND), F.P(L, FOUND), F.P(L, EAVE), F.P(0, EAVE), PALE);
    }
    return;
  }
  for (let i = 0; i < court.length; i++) {
    const a = court[i],
      b = court[(i + 1) % court.length],
      F = wallFace(a, b);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    quad4(out, 'wall', F.P(0, FOUND), F.P(L, FOUND), F.P(L, EAVE), F.P(0, EAVE), PALE);
    if (t < 2 || L < 4) continue;
    const m = Math.round(L / 4.6);
    for (let k = 0; k < m; k++)
      for (const [y, Y] of [[1.2, 3.8], [6.2, 9], [11, 13.8], [16, 17.8]]) {
        const u = ((k + 0.5) * L) / m;
        quad4(out, 'dark', F.P(u - 1, y, 0.05), F.P(u + 1, y, 0.05), F.P(u + 1, Y, 0.05), F.P(u - 1, Y, 0.05), SHADE);
      }
  }
  // Flat roofs where the courtyard's edge steps out of the straight line.
  extrude(out, 'wall', [[-10.13, 19.27], [-10.13, 12.04], [-0.86, 12.03], [-0.85, 8.11], [13.04, 8.12], [13.03, 12.93], [22.2, 12.94], [22.2, 19.27]], EAVE - 1, EAVE + 0.15, PALE, { topSlot: 'roof', topColor: SHEET });
  extrude(out, 'wall', [[-2.57, -23.9], [-2.57, -22.02], [15.96, -22], [15.96, -23.9]], EAVE - 1, EAVE + 0.15, PALE, { topSlot: 'roof', topColor: SHEET });
}
function up2(out, a, b, c, d) {
  const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  quad4(out, 'wall', ...(ny > 0 ? [a, b, c, d] : [a, d, c, b]), PALE);
}

/** The entrance pavilion: porch, three cusped arches, balcony ledge and the tiered hall roof. */
function pavilion(out, t) {
  const at = (x) => CX + x;
  const front = 43.1,
    high = 25.3,
    half = 10.5;
  const F = facade([CX, front], [1, 0]);
  // Side, back and top of the main block.
  for (const s of [-1, 1]) {
    const G = facade([at(s * half), 34], [0, -s]);
    quad4(out, 'wall', G.P(-9.1, FOUND), G.P(9.1, FOUND), G.P(9.1, high), G.P(-9.1, high), WHITE);
  }
  const B = facade([CX, 24.9], [-1, 0]);
  quad4(out, 'wall', B.P(-half, 15), B.P(half, 15), B.P(half, high), B.P(-half, high), WHITE);
  quad4(out, 'trim', [at(-half), high, front], [at(half), high, front], [at(half), high, 24.9], [at(-half), high, 24.9], PALE);
  const deep = 5.6;
  if (t < 2) {
    quad4(out, 'wall', F.P(-half, FOUND), F.P(half, FOUND), F.P(half, high), F.P(-half, high), WHITE);
    for (const u of [-5.55, 0, 5.55]) {
      flat(out, 'dark', F, archLine(u, 1.72, deep, 12.7, 15.6, t + 1), 0.08, SHADE);
    }
  } else {
    // Three loggias: a square-headed frame, the cusped arch in it and a pale back wall.
    const rows = [-5.55, 0, 5.55];
    const steps = t === 3 ? 7 : 4;
    quad4(out, 'wall', F.P(-half, FOUND), F.P(half, FOUND), F.P(half, deep), F.P(-half, deep), WHITE);
    quad4(out, 'wall', F.P(-half, 16.7), F.P(half, 16.7), F.P(half, high), F.P(-half, high), WHITE);
    let last = -half;
    for (const u of rows) {
      quad4(out, 'wall', F.P(last, deep), F.P(u - 2.05, deep), F.P(u - 2.05, 16.7), F.P(last, 16.7), WHITE);
      last = u + 2.05;
      const line = archLine(u, 1.72, deep, 12.6, 15.6, steps, 0.07);
      const e = -0.25,
        E2 = -1.5;
      // From the arch to its square frame, both sides of the apex.
      const frame = line.map(([x, y], i) => {
        if (i === 0) return [u - 2.05, deep];
        if (i === line.length - 1) return [u + 2.05, deep];
        const k = (i - 1) / (line.length - 3);
        if (k <= 0.25) return [u - 2.05, 12.6 + (4.1 * k) / 0.25];
        if (k >= 0.75) return [u + 2.05, 12.6 + (4.1 * (1 - k)) / 0.25];
        return [u - 2.05 + (4.1 * (k - 0.25)) / 0.5, 16.7];
      });
      for (let i = 0; i + 1 < line.length; i++) {
        const [p, q, P, Q] = [line[i], line[i + 1], frame[i], frame[i + 1]];
        tri(out, 'trim', F.P(...P, e), F.P(...p, e), F.P(...q, e), PALE);
        tri(out, 'trim', F.P(...P, e), F.P(...q, e), F.P(...Q, e), PALE);
        quad4(out, 'trim', F.P(...p, e), F.P(...p, E2), F.P(...q, E2), F.P(...q, e), LACE);
      }
      for (const [a, b] of [[[u - 2.05, deep], [u - 2.05, 16.7]], [[u - 2.05, 16.7], [u + 2.05, 16.7]], [[u + 2.05, 16.7], [u + 2.05, deep]]]) quad4(out, 'wall', F.P(...a, 0), F.P(...a, e), F.P(...b, e), F.P(...b, 0), WHITE);
      // The loggia behind it.
      const D2 = -4;
      quad4(out, 'wall', F.P(u - 2.3, deep, D2), F.P(u + 2.3, deep, D2), F.P(u + 2.3, 16, D2), F.P(u - 2.3, 16, D2), LOGGIA);
      quad4(out, 'dark', F.P(u - 1.9, 11.5, D2 + 0.06), F.P(u + 1.9, 11.5, D2 + 0.06), F.P(u + 1.9, 13, D2 + 0.06), F.P(u - 1.9, 13, D2 + 0.06), DEEP);
      quad4(out, 'dark', F.P(u - 0.8, deep, D2 + 0.06), F.P(u + 0.8, deep, D2 + 0.06), F.P(u + 0.8, 8.2, D2 + 0.06), F.P(u - 0.8, 8.2, D2 + 0.06), DEEP);
      quad4(out, 'wall', F.P(u - 2.3, deep, D2), F.P(u - 2.3, 16, D2), F.P(u - 2.3, 16, E2), F.P(u - 2.3, deep, E2), LOGGIA);
      quad4(out, 'wall', F.P(u + 2.3, deep, E2), F.P(u + 2.3, 16, E2), F.P(u + 2.3, 16, D2), F.P(u + 2.3, deep, D2), LOGGIA);
      quad4(out, 'wall', F.P(u - 2.3, 16, E2), F.P(u - 2.3, 16, D2), F.P(u + 2.3, 16, D2), F.P(u + 2.3, 16, E2), LOGGIA);
      quad4(out, 'trim', F.P(u - 2.3, deep, 0), F.P(u + 2.3, deep, 0), F.P(u + 2.3, deep, D2), F.P(u - 2.3, deep, D2), PALE);
      if (t > 2) fbox(out, 'trim', F, u - 2.05, u + 2.05, 16.75, 17.15, 0, 0.14, LACE, { bottom: true });
    }
    quad4(out, 'wall', F.P(last, deep), F.P(half, deep), F.P(half, 16.7), F.P(last, 16.7), WHITE);
    // The frieze over the balcony ledge and the dark panels under it.
    quad4(out, 'trim', F.P(-7.8, 21.95, 0.08), F.P(7.8, 21.95, 0.08), F.P(7.8, 23.25, 0.08), F.P(-7.8, 23.25, 0.08), LACE);
    quad4(out, 'trim', F.P(-7.8, 18.1, 0.08), F.P(7.8, 18.1, 0.08), F.P(7.8, 20, 0.08), F.P(-7.8, 20, 0.08), STONE);
    if (t > 2) {
      for (let i = 0; i < 12; i++) {
        const u = -7.15 + i * 1.3;
        fan(out, 'wall', [F.P(u - 0.5, 22.6, 0.12), F.P(u, 22.15, 0.12), F.P(u + 0.5, 22.6, 0.12), F.P(u, 23.05, 0.12)], WHITE);
      }
      for (let i = 0; i < 5; i++) quad4(out, 'trim', F.P(-7.3 + i * 3, 18.45, 0.12), F.P(-4.7 + i * 3, 18.45, 0.12), F.P(-4.7 + i * 3, 19.65, 0.12), F.P(-7.3 + i * 3, 19.65, 0.12), LACE);
    }
  }
  fbox(out, 'wall', F, -9.2, 9.2, 20.5, 21, 0, 1.45, WHITE, { bottom: true });
  if (t > 1) {
    fbox(out, 'trim', F, -9.2, 9.2, 21, 21.65, 1.2, 1.38, LACE);
    for (let i = 0; i < 6; i++) fbox(out, 'wall', F, -7.65 + i * 3 - 0.2, -7.65 + i * 3 + 0.2, 19.7, 20.5, 0, 1.05, WHITE, { bottom: true });
    fbox(out, 'wall', F, -half - 0.1, half + 0.1, high - 0.25, high + 0.12, -0.3, 0.16, PALE, { bottom: true });
  }

  // Buttresses on both sides: a chamfered pier with lace strips, a small pier at the wing.
  for (const s of [-1, 1]) {
    const ring = [[10.3, 42.3], [13.6, 42.3], [15.6, 40.3], [15.6, 37.8], [16.57, 37.8], [16.57, 34], [10.3, 34]].map(([x, z]) => [at(s * x), z]);
    const top = 21.4;
    extrude(out, 'trim', ring, FOUND, 0, FOOT, { top: false });
    extrude(out, 'wall', ring, 0, top, WHITE, { topColor: PALE });
    const r = outwardRing(ring);
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        G = wallFace(a, b),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (G.normal[1] < -0.3 || (G.normal[1] < 0.3 && G.normal[0] * s < 0)) continue;
      if (t > 1) {
        courses(out, G, 0, L, t, { top, slab: false });
        fbox(out, 'trim', G, 0, L, 0, 0.7, 0, 0.12, BASE);
      }
      if (L < 2.5 || (t > 0 && G.normal[1] < 0.3)) continue;
      const lace = (y, Y, w) => {
        quad4(out, 'trim', G.P(L / 2 - w, y, 0.06), G.P(L / 2 + w, y, 0.06), G.P(L / 2 + w, Y, 0.06), G.P(L / 2 - w, Y, 0.06), LACE);
        if (t < 3) return;
        for (let k = y + 0.5; k < Y - 0.2; k += 0.62) for (const q of [-0.22, 0.22]) fan(out, 'dark', [G.P(L / 2 + q - 0.15, k, 0.11), G.P(L / 2 + q, k - 0.2, 0.11), G.P(L / 2 + q + 0.15, k, 0.11), G.P(L / 2 + q, k + 0.2, 0.11)], DEEP);
      };
      lace(6.6, 13.5, 0.52);
      if (t) lace(16.6, 17.7, 0.52);
      if (t > 1) quad4(out, 'dark', G.P(L / 2 - 0.55, 1.2, 0.06), G.P(L / 2 + 0.55, 1.2, 0.06), G.P(L / 2 + 0.55, 3.4, 0.06), G.P(L / 2 - 0.55, 3.4, 0.06), SHADE);
    }
    // The stepped stage behind it with its small tower, and the stair head on the wing.
    abox(out, 'wall', [Math.min(at(s * 10.3), at(s * 15.9)), 18, 31], [Math.max(at(s * 10.3), at(s * 15.9)), 23.4, 40.2], WHITE, { bottom: false });
    abox(out, 'wall', [Math.min(at(s * 15.7), at(s * 20.3)), 18, 26.5], [Math.max(at(s * 15.7), at(s * 20.3)), 22.9, 33.5], WHITE, { bottom: false });
    small(out, [at(s * 13), 37.2], 23.4, t);
  }

  // The hall roof: three receding tiers with horned eaves.
  const c = [CX, 33.4];
  tier(out, c, [9.6, 7], [10.2, 7.5], [8.5, 5.8], high + 0.75, 1.35, t, 1.3, 1.5);
  band(out, 'wall', square(c, 9.6, 7, high), square(c, 9.6, 7, high + 0.35), WHITE);
  band(out, 'wall', square(c, 8, 5.3, high + 2), square(c, 8, 5.3, high + 2.45), WHITE);
  tier(out, c, [8, 5.3], [8.15, 5.45], [6, 3.6], high + 2.85, 1.45, t, 1.2, 1.4);
  band(out, 'wall', square(c, 5.2, 2.9, high + 4), square(c, 5.2, 2.9, high + 4.7), WHITE);
  const e = square(c, 5.4, 3.1, high + 5),
    y = high + 7;
  if (t) band(out, 'trim', square(c, 5.2, 2.9, high + 4.6), e, STONE);
  const ridge = [[c[0] - 4.9, y, c[1]], [c[0] + 4.9, y, c[1]]];
  quad4(out, 'roof', e[0], e[1], ridge[1], ridge[0], SLATE);
  quad4(out, 'roof', e[2], e[3], ridge[0], ridge[1], SLATE);
  tri(out, 'trim', e[1], e[2], ridge[1], STONE);
  tri(out, 'trim', e[3], e[0], ridge[0], STONE);
  if (t) {
    for (let i = 0; i < 4; i++) crest(out, e[i], e[(i + 1) % 4], high + 4.88, 0.42, t, 0.9, i % 2 ? 0 : 1.2);
    crest(out, ridge[0], ridge[1], y - 0.1, 0.4, t, 1.25, 0.9);
  }
  // Dark dormer mouths in the middle of the front eaves.
  if (t > 1)
    for (const [d, yy] of [[7.5, high + 0.75], [5.45, high + 2.85], [3.1, high + 5]])
      tri(out, 'dark', [c[0] - 0.5, yy + 0.1, c[1] + d + 0.06], [c[0] + 0.5, yy + 0.1, c[1] + d + 0.06], [c[0], yy + 0.95, c[1] + d + 0.06], DEEP);

  porch(out, t);
}

/** The small towers on the buttresses: a cell with arched windows, two tiers and a bell spire. */
function small(out, c, y, t) {
  const w = 1.95;
  band(out, 'wall', square(c, w, w, y), square(c, w, w, y + 2), WHITE);
  if (t > 1)
    for (let i = 0; i < 4; i++) {
      const p = square(c, w, w, 0);
      const F = wallFace([p[i][0], p[i][2]], [p[(i + 1) % 4][0], p[(i + 1) % 4][2]]);
      flat(out, 'dark', F, archLine(w, 0.3, y + 0.35, y + 0.95, y + 1.35, 2), 0.05, DEEP);
    }
  if (t) {
    tier(out, c, [w, w], [2.4, 2.4], [1.45, 1.45], y + 2.1, 0.85, t, 0.5, 0.45);
    band(out, 'wall', square(c, 1.25, 1.25, y + 2.9), square(c, 1.25, 1.25, y + 3.4), WHITE);
    tier(out, c, [1.25, 1.25], [1.65, 1.65], [0.9, 0.9], y + 3.5, 0.7, t, 0.4, 0.35);
  } else band(out, 'roof', square(c, 2.4, 2.4, y + 2), square(c, 0.7, 0.7, y + 4.2), STONE);
  spire(out, c, y + 4.15, 0.85, 4.9, t);
}

/** The carriage porch: open on three sides, a terrace on top with the peacock and two naga. */
function porch(out, t) {
  const half = 9.3,
    z0 = 43.1,
    z1 = 48.2,
    top = 6.8,
    floor = 5.6;
  const F = facade([CX, z1], [1, 0]);
  const sides = [-1, 1].map((s) => facade([CX + s * half, (z0 + z1) / 2], [0, -s]));
  const reach = (z1 - z0) / 2;
  if (t < 2) {
    quad4(out, 'wall', F.P(-half, FOUND), F.P(half, FOUND), F.P(half, top), F.P(-half, top), WHITE);
    for (const G of sides) quad4(out, 'wall', G.P(-reach, FOUND), G.P(reach, FOUND), G.P(reach, top), G.P(-reach, top), WHITE);
    quad4(out, 'trim', F.P(-half, top), F.P(half, top), F.P(half, top, z0 - z1), F.P(-half, top, z0 - z1), PALE);
    if (t) for (const u of [-5.8, 0, 5.8]) quad4(out, 'dark', F.P(u - 2, 0.1, 0.06), F.P(u + 2, 0.1, 0.06), F.P(u + 2, 3.7, 0.06), F.P(u - 2, 3.7, 0.06), DEEP);
    return;
  }
  // Piers, the beam over them, the drive under it and the far wall in shadow.
  const legs = [-half, -3.8 - 0.05, 1.95, half - 1.55];
  for (const u of legs) for (const d of [-1.3, z0 - z1]) fbox(out, 'wall', F, u, u + (u === -half || u === legs[3] ? 1.55 : 1.9), FOUND, 3.75, d, d + 1.3, WHITE);
  fbox(out, 'trim', F, -half, half, FOUND, 0.12, z0 - z1, 0.35, FOOT);
  quad4(out, 'dark', F.P(-half + 1.5, 0.1, z0 - z1 + 0.06), F.P(half - 1.5, 0.1, z0 - z1 + 0.06), F.P(half - 1.5, 3.7, z0 - z1 + 0.06), F.P(-half + 1.5, 3.7, z0 - z1 + 0.06), SHADE);
  fbox(out, 'wall', F, -half, half, 3.7, floor, z0 - z1, 0, WHITE, { bottom: true });
  for (const [G, L] of [[F, half], [sides[0], reach], [sides[1], reach]]) {
    fbox(out, 'wall', G, -L, L, floor - 0.1, top, -0.35, 0, WHITE);
    fbox(out, 'trim', G, -L, L, BELT, FLOOR, 0, 0.16, LACE, { bottom: true });
    fbox(out, 'wall', G, -L, L, top - 0.15, top + 0.05, -0.4, 0.14, PALE, { bottom: true });
  }
  // The peacock in the middle of the terrace front.
  const p = (u, y, d = 0.02) => F.P(u, y, d - 0.2);
  const tail = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1.1 - (i * 1.2) / 8);
    return p(Math.cos(a) * 1.05, top + 0.85 + Math.sin(a) * 1.05);
  });
  fan(out, 'trim', [...tail].reverse(), BRONZE);
  fbox(out, 'trim', F, -0.22, 0.22, top, top + 1.35, -0.18, 0.12, BRONZE);
  // The two naga: a crested head toward the street and the tail raised behind it in a hook.
  for (const s of [-1, 1]) {
    const G = facade([CX + s * 8.35, 44.6], [0, 1]);
    fbox(out, 'trim', G, -0.95, 0.8, floor, floor + 1, -0.5, 0.5, BRONZE);
    tube(out, G, [[-0.5, 0.8, 0.45], [-0.55, 2, 0.5], [-0.55, 3, 0.36], [-0.5, 4.4, 0.2], [-0.4, 5.15, 0.17], [-0.05, 5.45, 0.16], [0.2, 5.1, 0.15], [0.12, 4.4, 0.06]].map(([u, y, r]) => [u, floor + y, r]));
    tube(out, G, [[0.4, 0.8, 0.5], [0.25, 1.7, 0.36], [0.55, 2.05, 0.32], [1, 1.95, 0.2]].map(([u, y, r]) => [u, floor + y, r]));
    fan(out, 'trim', [G.P(0.15, floor + 2, 0), G.P(0.8, floor + 2.1, 0), G.P(0.85, floor + 2.7, 0), G.P(0.75, floor + 3.4, 0)], BRONZE);
  }
}

/** A square tube along points [u, y, radius] of a facade frame. */
function tube(out, G, line) {
  const rings = line.map(([u, y, r], i) => {
    const p = line[Math.max(0, i - 1)],
      q = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      nu = ((p[1] - q[1]) / l) * r,
      ny = ((q[0] - p[0]) / l) * r;
    return [G.P(u + nu, y + ny, r), G.P(u - nu, y - ny, r), G.P(u - nu, y - ny, -r), G.P(u + nu, y + ny, -r)];
  });
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < 4; k++) quad4(out, 'trim', rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k], BRONZE);
  fan(out, 'trim', rings.at(-1), BRONZE);
}

function build(out, t) {
  wings(out, t);
  roofs(out, t);
  pavilion(out, t);
}

export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -3 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -3 }));

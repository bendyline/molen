/**
 * Rotes Rathaus (Red Town Hall), Berlin: Hermann Friedrich Waesemann's city hall of 1861–1869, a block of
 * red clinker brick and terracotta filling the whole square between Rathausstrasse and Jüdenstrasse. Four
 * round-arched fronts with corner pavilions close round courts and halls; over the great portal stands the
 * 74 m tower with open columned corners, four clocks and an iron flag mast.
 *
 * Frame (footprint.json): origin under the tower, +Z is the front on Rathausstrasse (north-west), +X runs to
 * Spandauer Strasse. Y = 0 is the pavement, levelled at 40.3 m in the World like the square round the
 * television tower (the true street lies at 33.7 m). Plan from the mapped outline and Berlin's true
 * orthophoto, main heights from the LoD2 model, parts from photographs (reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  terra: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  stone: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const BRICK = rgb('a45943'),
  BRICK_LIGHT = rgb('b0654c'),
  TERRA = rgb('934d3b'),
  TERRA_DARK = rgb('713a2c'),
  STONE = rgb('aaa69b'),
  STONE_DARK = rgb('86827a'),
  PLINTH = rgb('a7a297'),
  FRAME = rgb('b9ae93'),
  COLUMN = rgb('7c776a'),
  GLASS = rgb('3a4750'),
  VOID = rgb('2a1d19'),
  IRON = rgb('4c5b5c'),
  DECK = rgb('828d88'),
  GREEN = rgb('74836a'),
  PALE = rgb('d3cfc2'),
  PANEL = rgb('4a5f7c'),
  CLOCK = rgb('ccd1cd'),
  GOLD = rgb('c99b34'),
  LEAD = rgb('5f6664'),
  YARD = rgb('5c5a57'),
  RED = rgb('c8352c'),
  WHITE = rgb('eeeeea');

const DEEP = -2.5,
  FOOT = 2.9,
  BELT = 7.6,
  FLOOR = 8.9,
  SILL = 18.3,
  FRIEZE = 23.3,
  CORNICE = 24.5,
  ROOF = 25.4,
  RAIL = 26.8;
const pick = (detail, ...v) => v[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const arch = (u, y, w, h, steps) =>
  [
    [u - w / 2, y],
    [u + w / 2, y],
    ...roundArch(w / 2, steps)
      .reverse()
      .map(([a, b]) => [u + a, y + h - w / 2 + b]),
  ].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);
const shape = (out, slot, F, points, d, color) => fan(out, slot, points.map(([a, b]) => F.P(a, b, d)), color);
const disc = (out, slot, F, u, y, r, d, color, n = 12) =>
  shape(out, slot, F, Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]), d, color);

// ------------------------------------------------------------------------------------- plan

// The outline, front left to right, then round; an entry's third part describes the wall that starts there.
const PLAN = [
  [-49.6, 5.1, ['pavilion', 1]], [-49.6, 10.2], [-48.5, 11.2, ['pavilion', 1]], [-43.6, 11.2], [-42.6, 10.2], [-42.6, 9.4, ['front', 9]],
  [-9.3, 9.4], [-9.3, 11.7], [-8.4, 12.6], [-7.2, 12.6], [-6.2, 11.7], [-6.2, 11, ['portal', 1]],
  [6.1, 11], [6.1, 11.7], [7.1, 12.6], [8.2, 12.6], [9.1, 11.7], [9.1, 9.4, ['front', 9]],
  [42.4, 9.4], [42.4, 10.1], [43.4, 11.1, ['pavilion', 1]], [48.2, 11.1], [49.3, 10, ['pavilion', 1]], [49.3, 5], [48, 3.9, ['side', 6]],
  [48, -18.4], [49, -18.4], [49.9, -19.3], [49.9, -21.4], [49, -22.3], [48.4, -22.3, ['centre', 5]],
  [48.4, -44.8], [49, -44.8], [49.9, -45.7], [49.9, -48], [49, -48.9], [48, -48.9, ['side', 6]],
  [48, -71.1], [49.3, -72.2, ['pavilion', 1]], [49.3, -77.2], [48.2, -78.2, ['pavilion', 1]], [43.3, -78.2], [42.2, -77.2], [42.2, -76.6, ['side', 10]],
  [5.9, -76.6], [5.9, -77.2], [4.9, -78.2, ['side', 3]], [-5.2, -78.2], [-6.2, -77.2], [-6.2, -76.6, ['side', 10]],
  [-42.6, -76.6], [-42.6, -77.2], [-43.6, -78.2, ['pavilion', 1]], [-48.5, -78.2], [-49.6, -77.2, ['pavilion', 1]], [-49.6, -72], [-48.2, -70.9, ['side', 8]],
  [-48.2, -42], [-48.8, -42], [-49.7, -41.1], [-49.7, -39.6], [-49, -39.6, ['centre', 3]],
  [-49, -27.2], [-49.7, -27.2], [-49.7, -25.8], [-48.8, -24.9], [-48.2, -24.9, ['side', 8]], [-48.2, 4],
];
const RING = PLAN.map(([x, z]) => [x, z]);
const PLAIN = [[-49, 10.6], [-42.6, 10.6], [-42.6, 9.4], [-9.2, 9.4], [-9.2, 12], [9, 12], [9, 9.4], [42.4, 9.4], [42.4, 10.6], [48.8, 10.6], [48.8, -77.6], [-49, -77.6]];
// Raised corners and flank turrets of the parapet.
const RAISED = [[-49.6, -42.6, 4.6, 11.2], [42.4, 49.3, 4.4, 11.1], [42.2, 49.3, -78.2, -71.7], [-49.6, -42.6, -78.2, -71.5], [46.6, 49.9, -22.3, -18.4], [46.6, 49.9, -48.9, -44.8], [-49.7, -46.8, -27.2, -24.9], [-49.7, -46.8, -42, -39.6]];
const WEST = [
  [-34.4, -7.4], [-9.9, -7.4], [-9.9, -25.6], [-11.7, -25.6], [-11.7, -41.5], [-9.9, -41.5], [-9.9, -62.6], [-34.6, -62.6], [-34.6, -46.5], [-28.6, -46.5],
  [-27.6, -45.4], [-27.7, -41], [-28.6, -39.9], [-29.6, -39.8], [-29.6, -27.1], [-28.6, -27.1], [-27.6, -26.2], [-27.7, -21.5], [-28.5, -20.4], [-34.4, -20.4],
];
const EAST = [[9.7, -7.6], [26.6, -7.6], [26.6, -62.6], [9.7, -62.6]];
const COURTS = [WEST, EAST];

/** The ring moved out by d, corners mitred. */
function grow(ring, d) {
  const n = ring.length;
  const normal = (i) => {
    const a = ring[i],
      b = ring[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  };
  return ring.map((p, i) => {
    const m = normal((i + n - 1) % n),
      q = normal(i),
      k = d / (1 + m[0] * q[0] + m[1] * q[1]);
    return [p[0] + (m[0] + q[0]) * k, p[1] + (m[1] + q[1]) * k];
  });
}

/** A moulding round a ring: face, top and underside, standing `d` out from the wall (`D` at the top). */
function band(out, slot, ring, y0, y1, d, color, { D = d, inner = 0, top = true, bottom = true } = {}) {
  const A = grow(ring, d),
    T = D === d ? A : grow(ring, D),
    I = inner ? grow(ring, inner) : ring;
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length,
      at = (r, k, y) => [r[k][0], y, r[k][1]];
    quad4(out, slot, at(A, i, y0), at(A, j, y0), at(T, j, y1), at(T, i, y1), color);
    if (top) quad4(out, slot, at(T, i, y1), at(T, j, y1), at(I, j, y1), at(I, i, y1), color);
    if (bottom) quad4(out, slot, at(I, i, y0), at(I, j, y0), at(A, j, y0), at(A, i, y0), color);
    if (inner) quad4(out, slot, at(I, j, y0), at(I, i, y0), at(I, i, y1), at(I, j, y1), color);
  }
}

// ------------------------------------------------------------------------------------- parts

/** Archivolt and jambs standing proud of the wall round an arched opening. */
function surround(out, slot, F, u, y, spring, r0, r1, d0, d1, color, steps, outer = true) {
  const line = (r) => [[u + r, y], ...roundArch(r, steps).reverse().map(([a, b]) => [u + a, spring + b]), [u - r, y]].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);
  const I = line(r0),
    O = line(r1);
  for (let i = 0; i + 1 < I.length; i++) {
    const p = (q, d) => F.P(q[0], q[1], d);
    quad4(out, slot, p(I[i], d1), p(O[i], d1), p(O[i + 1], d1), p(I[i + 1], d1), color);
    quad4(out, slot, p(I[i + 1], d0), p(I[i], d0), p(I[i], d1), p(I[i + 1], d1), color);
    if (outer) quad4(out, slot, p(O[i], d0), p(O[i + 1], d0), p(O[i + 1], d1), p(O[i], d1), color);
  }
}

/** The round-arched window of two lights and an eye in a stone frame, with a transom when tall. */
function lights(out, F, u, y, w, h, detail, { d = 0, transom = 0, archivolt = 0.5 } = {}) {
  if (detail < 2) {
    shape(out, 'glass', F, [[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h - w * 0.4], [u, y + h], [u - w / 2, y + h - w * 0.4]], d + 0.13, GLASS);
    return;
  }
  const steps = pick(detail, 1, 1, 3, 7),
    spring = y + h - w / 2;
  if (detail === 2) {
    shape(out, 'terra', F, arch(u, y, w + archivolt * 1.4, h + archivolt * 0.7, steps), d + 0.06, TERRA);
    shape(out, 'glass', F, arch(u, y, w, h, steps), d + 0.14, GLASS);
    flat(out, 'stone', F, u - 0.09, u + 0.09, y, y + h - w * 0.45, d + 0.24, FRAME);
    if (transom) flat(out, 'stone', F, u - w / 2, u + w / 2, transom - 0.2, transom + 0.2, d + 0.25, FRAME);
    return;
  }
  surround(out, 'terra', F, u, y, spring, w / 2 + 0.1, w / 2 + 0.1 + archivolt * 0.55, d, d + 0.16, TERRA, steps, false);
  surround(out, 'brick', F, u, y, spring, w / 2 + 0.1 + archivolt * 0.55, w / 2 + 0.1 + archivolt, d, d + 0.3, BRICK_LIGHT, steps);
  shape(out, 'stone', F, arch(u, y, w + 0.2, h + 0.1, steps), d + 0.05, FRAME);
  const lw = w / 2 - 0.2,
    head = spring + 0.05;
  for (const s of [-1, 1]) {
    const c = u + s * (w / 4);
    if (transom) {
      shape(out, 'glass', F, arch(c, y + 0.12, lw, transom - 0.3 - y, 4), d + 0.11, GLASS);
      shape(out, 'glass', F, arch(c, transom + 0.2, lw, head - transom - 0.2, 4), d + 0.11, GLASS);
    } else shape(out, 'glass', F, arch(c, y + 0.12, lw, head - y - 0.12, 4), d + 0.11, GLASS);
    for (let k = 1; k < 3; k++) {
      const Y = y + ((head - y) * k) / 3;
      flat(out, 'stone', F, c - lw / 2, c + lw / 2, Y - 0.025, Y + 0.025, d + 0.16, STONE_DARK);
    }
  }
  disc(out, 'glass', F, u, spring + w * 0.24, w * 0.14, d + 0.11, GLASS, 8);
  fbox(out, 'stone', F, u - 0.06, u + 0.06, y, head - w * 0.12, d + 0.05, d + 0.2, FRAME);
}

/** A segment-headed ground floor window behind iron bars, or a gate. */
function low(out, F, u, w, detail, gate) {
  const y = gate ? 0.15 : 3.15,
    Y = 5.5,
    rise = 0.55,
    n = pick(detail, 1, 1, 2, 4);
  const top = (g) => Array.from({ length: n + 1 }, (_, i) => [u + (w / 2 + g) * (1 - (2 * i) / n), Y + g * 0.5 + rise * (1 - (1 - (2 * i) / n) ** 2)]);
  const color = gate ? TERRA_DARK : GLASS;
  if (detail === 3) shape(out, 'terra', F, [[u - w / 2 - 0.35, y], [u + w / 2 + 0.35, y], ...top(0.35)], 0.07, TERRA);
  const d = gate ? 0.32 : 0.14;
  shape(out, gate ? 'terra' : 'glass', F, [[u - w / 2, y], [u + w / 2, y], ...top(0)], d, color);
  if (detail < 3) return;
  for (let k = 1; k < 5; k++) flat(out, 'metal', F, u - w / 2 + (w * k) / 5 - 0.03, u - w / 2 + (w * k) / 5 + 0.03, y, Y + 0.2, d + 0.06, gate ? VOID : LEAD);
  if (!gate) for (const q of [3.9, 5.1]) flat(out, 'metal', F, u - w / 2, u + w / 2, q - 0.03, q + 0.03, d + 0.06, LEAD);
}

/** The terracotta frieze of Berlin's history: a balcony on stone corbels and flat arches. */
function balcony(out, F, a, b, n, detail) {
  const d = 1.05,
    s = (b - a) / n;
  fbox(out, 'terra', F, a, b, BELT, FLOOR - 0.15, 0, d, TERRA, { bottom: true });
  if (detail > 1) fbox(out, 'stone', F, a - 0.05, b + 0.05, FLOOR - 0.15, FLOOR + 0.05, 0, d + 0.12, STONE, { bottom: true });
  if (detail < 2) return;
  if (detail === 3) fbox(out, 'stone', F, a - 0.04, b + 0.04, BELT - 0.08, BELT + 0.12, 0, d + 0.1, STONE_DARK, { bottom: true });
  for (let i = 0; i <= n; i++) {
    const u = a + i * s,
      l = Math.max(a, u - 0.35),
      r = Math.min(b, u + 0.35);
    fbox(out, 'stone', F, l, r, 5.9, 6.65, 0, d - 0.1, STONE_DARK, { bottom: true });
    if (detail === 3) fbox(out, 'stone', F, Math.max(a, u - 0.22), Math.min(b, u + 0.22), BELT + 0.1, FLOOR - 0.12, d - 0.1, d + 0.12, STONE);
    if (i === n) break;
    const steps = pick(detail, 1, 1, 3, 5),
      at = (k) => [u + 0.3 + ((s - 0.6) * k) / steps, 6.65 + 0.75 * (1 - ((2 * k) / steps - 1) ** 2)];
    for (let k = 0; k < steps; k++) {
      const p = at(k),
        q = at(k + 1);
      quad4(out, 'brick', F.P(p[0], p[1], d - 0.1), F.P(q[0], q[1], d - 0.1), F.P(q[0], BELT + 0.02, d - 0.1), F.P(p[0], BELT + 0.02, d - 0.1), BRICK);
      quad4(out, 'brick', F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(q[0], q[1], d - 0.1), F.P(p[0], p[1], d - 0.1), TERRA);
    }
    flat(out, 'brick', F, Math.max(a, u - 0.3), u + 0.3, 6.6, BELT + 0.02, d - 0.1, BRICK);
    if (detail === 3) for (let k = 0; k < 5; k++) fbox(out, 'terra', F, u + 0.4 + (k * (s - 0.8)) / 5, u + 0.7 + (k * (s - 0.8)) / 5, BELT + 0.25, BELT + 0.95 - (k % 3) * 0.12, d, d + 0.08, BRICK_LIGHT);
  }
}

function wall(out, F, [kind, n], detail) {
  const L = F.length,
    s = L / n;
  if (kind === 'front' || kind === 'pavilion' || kind === 'centre') balcony(out, F, kind === 'pavilion' ? 0.2 : 0, kind === 'pavilion' ? L - 0.2 : L, kind === 'pavilion' ? 1 : n, detail);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * s;
    if (kind === 'pavilion') {
      lights(out, F, u, FLOOR + 0.2, 1.3, 7, detail, { transom: 12.4 });
      lights(out, F, u, SILL + 0.15, 1.4, 3, detail);
      low(out, F, u, 1.7, detail, false);
      continue;
    }
    lights(out, F, u, FLOOR + 0.15, 1.95, 7, detail, { transom: 12.3 });
    if (kind === 'centre') for (const k of [-1, 0, 1]) lights(out, F, u + (k * s) / 3, SILL + 0.5, 0.8, 3, Math.min(detail, 2), { archivolt: 0.3 });
    else lights(out, F, u, SILL + 0.15, 1.45, 2.95, detail);
    low(out, F, u, 1.7, detail, kind === 'centre' && i > 0 && i < n - 1);
    if (detail === 3 && kind !== 'centre') flat(out, 'glass', F, u - 0.5, u + 0.5, 0.9, 1.7, 0.26, GLASS);
  }
  if (detail === 3 && kind !== 'pavilion') for (let i = 0; i <= n; i++) for (const y of [14.9, 20.1]) flat(out, 'terra', F, Math.max(0, i * s - 0.45), Math.min(L, i * s + 0.45), y, y + 0.22, 0.07, TERRA_DARK);
}

/** A row of round arches on the line of a wall, `t` thick, standing on whatever carries them. */
function arcade(out, slot, F, a, b, n, spring, top, t, color, detail) {
  const s = (b - a) / n,
    steps = pick(detail, 1, 1, 3, 6);
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * s,
      r = Math.min(s / 2 - 0.12, top - spring - 0.1);
    const line = [[a + i * s, spring], ...roundArch(r, steps).map(([x, y]) => [c + x, spring + y]), [a + (i + 1) * s, spring]];
    for (let k = 0; k + 1 < line.length; k++) {
      const p = line[k],
        q = line[k + 1];
      if (q[0] - p[0] > 1e-3) {
        flat2(out, slot, F, p, q, top, 0, color);
        quad4(out, slot, F.P(q[0], q[1], -t), F.P(p[0], p[1], -t), F.P(p[0], top, -t), F.P(q[0], top, -t), color);
      }
      quad4(out, slot, F.P(p[0], p[1], -t), F.P(q[0], q[1], -t), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0), color);
    }
  }
}
const flat2 = (out, slot, F, p, q, top, d, color) => quad4(out, slot, F.P(p[0], p[1], d), F.P(q[0], q[1], d), F.P(q[0], top, d), F.P(p[0], top, d), color);

function column(out, x, z, y0, y1, r, detail) {
  if (detail < 3) {
    lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r]], 4, COLUMN, { capTop: false, capBottom: false, rotation: Math.PI / 4 });
    return;
  }
  lathe(out, 'stone', [x, z], [[y0, r * 1.5, r * 1.5], [y0 + 0.35, r * 1.05, r * 1.05], [y1 - 0.5, r * 0.95, r * 0.95], [y1, r * 1.6, r * 1.6]], 6, COLUMN, { capTop: true, capBottom: false });
}

// ------------------------------------------------------------------------------------- portal

function portal(out, F, detail) {
  const L = F.length,
    c = L / 2,
    w = detail > 1 ? 5 : 0,
    back = -2.4,
    spring = 13.9;
  if (detail < 2) {
    flat(out, 'brick', F, 0, L, FOOT, RAIL - 0.6, 0, BRICK);
    shape(out, 'terra', F, [[c - 2.6, 0.9], [c + 2.6, 0.9], [c + 2.6, 14.6], [c, 16.6], [c - 2.6, 14.6]], 0.14, TERRA_DARK);
    if (detail) shape(out, 'glass', F, [[c - 1.9, 8.8], [c + 1.9, 8.8], [c + 1.9, 13.4], [c, 14.9], [c - 1.9, 13.4]], 0.28, GLASS);
  } else {
    const steps = pick(detail, 1, 1, 6, 12),
      line = roundArch(w / 2, steps).map(([x, y]) => [c + x, spring + y]),
      top = RAIL - 0.6;
    flat(out, 'brick', F, 0, c - w / 2, FOOT, top, 0, BRICK);
    flat(out, 'brick', F, c + w / 2, L, FOOT, top, 0, BRICK);
    for (const [a, b] of [[0, c - w / 2], [c + w / 2, L]]) fbox(out, 'base', F, a, b, DEEP, FOOT, -0.5, 0.18, PLINTH);
    for (let k = 0; k < steps; k++) {
      flat2(out, 'brick', F, line[k], line[k + 1], top, 0, BRICK);
      quad4(out, 'terra', F.P(...line[k], back), F.P(...line[k + 1], back), F.P(...line[k + 1], 0), F.P(...line[k], 0), BRICK_LIGHT);
    }
    quad4(out, 'terra', F.P(c - w / 2, 0.8, 0), F.P(c - w / 2, 0.8, back), F.P(c - w / 2, spring, back), F.P(c - w / 2, spring, 0), BRICK_LIGHT);
    quad4(out, 'terra', F.P(c + w / 2, 0.8, back), F.P(c + w / 2, 0.8, 0), F.P(c + w / 2, spring, 0), F.P(c + w / 2, spring, back), BRICK_LIGHT);
    shape(out, 'terra', F, arch(c, 0.8, w, spring + w / 2 - 0.8, steps), back, TERRA);
    surround(out, 'terra', F, c, FOOT, spring, w / 2, w / 2 + 0.75, 0, 0.28, BRICK_LIGHT, steps);
    if (detail === 3) {
      for (let k = 0; k < 9; k++) for (const s of [-1, 1]) fbox(out, 'terra', F, c + s * (w / 2 + 0.38) - 0.2, c + s * (w / 2 + 0.38) + 0.2, 3.3 + k * 1.18, 4.1 + k * 1.18, 0.28, 0.36, TERRA);
      surround(out, 'terra', F, c, 8.8, 12.7, 2.05, 2.35, back, back + 0.3, TERRA_DARK, 10);
    }
    // Great window of the staircase, relief and doors at the back of the niche.
    shape(out, 'stone', F, arch(c, 8.8, 4.1, 5.95, steps), back + 0.07, TERRA_DARK);
    for (const s of [-1, 1]) shape(out, 'glass', F, arch(c + s * 0.98, 8.9, 1.75, 4.3, 6), back + 0.14, GLASS);
    disc(out, 'glass', F, c, 13.75, 0.6, back + 0.14, GLASS, 10);
    fbox(out, 'terra', F, c - 2.45, c + 2.45, BELT, FLOOR - 0.25, back, back + 0.5, TERRA, { bottom: true });
    fbox(out, 'stone', F, c - 2.48, c + 2.48, FLOOR - 0.25, FLOOR - 0.1, back, back + 0.6, STONE, { bottom: true });
    shape(out, 'terra', F, [[c - 1.55, 0.8], [c + 1.55, 0.8], [c + 1.55, 5.1], [c + 0.8, 5.65], [c, 5.8], [c - 0.8, 5.65], [c - 1.55, 5.1]], back + 0.1, VOID);
    flat(out, 'metal', F, c - 1.5, c - 0.15, 0.8, 5.1, back + 0.2, IRON);
    for (const s of [-1, 1]) {
      const u = c + s * 4.55;
      shape(out, 'terra', F, arch(u, 8.9, 1.7, 4.7, steps), 0.07, TERRA_DARK);
      if (detail === 3) surround(out, 'terra', F, u, 8.9, 12.75, 0.85, 1.05, 0, 0.16, TERRA, 8);
      disc(out, 'terra', F, u, 16.6, 0.85, 0.1, TERRA, 10);
      for (const y of [BELT - 0.1, FLOOR - 0.2]) fbox(out, 'stone', F, s < 0 ? 0 : c + w / 2 + 0.8, s < 0 ? c - w / 2 - 0.8 : L, y, y + 0.22, 0, 0.2, STONE, { bottom: true });
    }
  }
  if (!detail) return;
  for (let i = 0; i < 5; i++) lights(out, F, c + (i - 2) * 2.42, SILL + 0.15, 1.35, 3.1, detail, { archivolt: 0.35 });
  if (detail < 2) return;
  fbox(out, 'stone', F, 0, L, SILL - 0.25, SILL + 0.05, 0, 0.22, STONE, { bottom: true });
  for (let i = 0; i < 9; i++) fbox(out, 'terra', F, 0.35 + i * 1.3, 1.45 + i * 1.3, 22.9, 24.7, 0, 0.12, i % 2 ? TERRA : BRICK_LIGHT, { bottom: true });
  fbox(out, 'stone', F, 0, L, 25.2, 25.5, 0, 0.3, STONE, { bottom: true });
  fbox(out, 'terra', F, 0, L, 25.5, RAIL + 0.1, -0.4, 0.2, TERRA);
  if (detail === 3) for (let i = 0; i < 12; i++) disc(out, 'terra', F, 0.5 + i * 1.03, 26.15, 0.3, 0.27, TERRA_DARK, 6);
}

/** The two octagonal stair turrets beside the portal, open lanterns of columns at the top. */
function turrets(out, detail) {
  for (const x of [-7.75, 7.6]) {
    const o = [x, 11.05],
      r = 1.72,
      rot = Math.PI / 8,
      oct = (y0, y1, q, slot, color, caps = false) => lathe(out, slot, o, [[y0, q, q], [y1, q, q]], 8, color, { capTop: caps, capBottom: caps, rotation: rot });
    if (detail < 2) {
      oct(24, 34, r, 'brick', BRICK, true);
      continue;
    }
    oct(FRIEZE, 27.4, r, 'brick', BRICK, true);
    oct(27.4, 27.65, r + 0.15, 'stone', STONE, true);
    oct(27.6, 31.9, 0.85, 'terra', TERRA_DARK);
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      column(out, x + (r - 0.22) * Math.cos(a), o[1] + (r - 0.22) * Math.sin(a), 27.6, 31, 0.14, detail);
      if (detail === 3) {
        const p = (k) => [x + (r - 0.05) * Math.cos(rot + (k * Math.PI) / 4), o[1] + (r - 0.05) * Math.sin(rot + (k * Math.PI) / 4)];
        const F = wallFace(p(i + 1), p(i));
        arcade(out, 'terra', F, 0, F.length, 1, 31, 31.8, 0.35, TERRA, detail);
      }
    }
    oct(detail === 3 ? 31.8 : 31, 33, r, 'terra', TERRA, true);
    oct(33, 33.25, r + 0.18, 'stone', STONE, true);
    oct(33.25, 34.2, r + 0.05, 'terra', TERRA, true);
  }
  // The gallery behind them: arches before the tower's foot, carrying a terrace.
  const top = [[-6.9, 10.4], [-4.5, 8.5], [4.4, 8.5], [6.8, 10.4], [6.8, 6.5], [-6.9, 6.5]];
  const deck = [top[5], top[0], top[1], top[2], top[3], top[4]];
  extrude(out, 'terra', deck, detail > 1 ? 32 : 26, 33.6, detail > 1 ? TERRA : BRICK, { bottom: true });
  if (detail < 2) return;
  for (const [a, b, n] of [[top[0], top[1], 2], [top[1], top[2], 6], [top[2], top[3], 2]]) {
    const F = wallFace(a, b);
    arcade(out, 'terra', F, 0, F.length, n, 31, 32.02, 0.5, TERRA, detail);
    for (let i = n === 6 ? 0 : 1; i <= (n === 6 ? n : n - 1); i++) {
      const p = F.P((i * F.length) / n, 0, -0.25);
      column(out, p[0], p[2], 26.4, 31, 0.17, detail);
    }
    fbox(out, 'stone', F, 0, F.length, 32.5, 32.75, 0, 0.15, STONE, { bottom: true });
  }
}

// ------------------------------------------------------------------------------------- tower

const T = [-0.2, -0.4];
/** Plan of the tower: walls `w` out, five-sided corner bays reaching `o`. */
function plan(w, o, a = 4.9) {
  const q = [[a, w], [a + 0.8, o - 0.05], [o, o], [o - 0.05, a + 0.8], [w, a]],
    out = [];
  for (let k = 0; k < 4; k++) for (let [x, z] of q) {
    for (let i = 0; i < k; i++) [x, z] = [z, -x];
    out.push([T[0] + x, T[1] + z]);
  }
  return out;
}
const square = (h) => [[-h, h], [h, h], [h, -h], [-h, -h]].map(([x, z]) => [T[0] + x, T[1] + z]);
const tilt = (h, c) => [[-c, h], [c, h], [h, c], [h, -c], [c, -h], [-c, -h], [-h, -c], [-h, c]].map(([x, z]) => [T[0] + x, T[1] + z]);

function tower(out, detail) {
  if (detail === 0) {
    extrude(out, 'brick', square(7.9), ROOF - 0.5, 42, BRICK);
    extrude(out, 'brick', square(7.4), 42, 69, BRICK);
    extrude(out, 'brick', square(8.2), 69, 74, TERRA, { bottom: true });
    for (const s of ['+z', '+x', '-z', '-x']) side(out, s, 6.95, detail);
    pyramid(out, detail);
    return;
  }
  const solid = (r, y0, y1, slot, color, more) => extrude(out, slot, r, y0, y1, color, more);
  solid(plan(7.05, 8.2), ROOF - 0.5, 42, 'brick', BRICK);
  solid(plan(6.75, 7.75), 42, 45.6, 'brick', BRICK);
  const core = plan(6.7, 7.7);
  if (detail === 1) solid(core, 45.6, 69, 'brick', BRICK);
  else {
    band(out, 'stone', plan(7.05, 8.2), 33.35, 33.6, 0.25, STONE, { bottom: detail > 2 });
    band(out, 'terra', plan(7.05, 8.2), 32.6, 33.35, 0.12, TERRA, { top: false, bottom: detail > 2 });
    band(out, 'stone', plan(7.05, 8.2), 41.7, 42.1, 0.18, STONE_DARK, { D: 0.05 });
    band(out, 'stone', plan(6.75, 7.75), 45.6, 46.7, 0.35, STONE, { D: 0.05 });
    solid(core, 45.5, 48, 'brick', TERRA);
    solid(tilt(6.65, 4.9), 48, 67.6, 'brick', BRICK, { top: false });
    solid(core, 56.3, 60.1, 'brick', BRICK, { bottom: true });
    band(out, 'stone', core, 58.5, 58.75, 0.2, STONE);
    band(out, 'terra', core, 58.75, 59.8, 0.1, TERRA);
    band(out, 'stone', core, 59.8, 60.1, 0.18, STONE);
    solid(core, 67.3, 69.4, 'brick', TERRA, { bottom: true });
    band(out, 'stone', core, 67.4, 67.65, 0.18, STONE);
    // Open corner bays: columns under round arches, one storey over the other.
    for (let k = 0; k < 4; k++) {
      const c = Array.from({ length: 5 }, (_, i) => core[k * 5 + i]),
        t = grow(core, -0.22).slice(k * 5, k * 5 + 5);
      for (const [y0, y1] of [[48, 55.2], [60.1, 66.3]]) {
        for (const p of detail === 3 ? t : [t[1], t[2], t[3]]) column(out, p[0], p[1], y0, y1, detail === 3 ? 0.24 : 0.28, detail);
        for (let i = 0; i < 4; i++) {
          const F = wallFace(c[i], c[i + 1]);
          arcade(out, 'terra', F, 0.05, F.length - 0.05, 1, y1, y1 + 1.12, 0.4, TERRA, detail);
          if (detail === 3) for (const y of [y0 + 0.5, y0 + 0.95]) fbox(out, 'metal', F, 0.2, F.length - 0.2, y, y + 0.06, -0.24, -0.18, IRON, { bottom: true });
        }
      }
    }
  }
  // Crown: frieze, corbel arcade, cornice and parapet, higher at the corners.
  solid(plan(6.95, 7.95), 69.4, 71.2, 'brick', detail > 1 ? TERRA_DARK : BRICK, { bottom: true });
  solid(plan(7.45, 8.4), 71.2, 72.5, 'terra', TERRA, { bottom: true });
  band(out, 'terra', plan(7.45, 8.4), 72.5, 73.6, -0.1, TERRA, { inner: -0.6, bottom: false });
  if (detail > 1) {
    band(out, 'stone', plan(7.45, 8.4), 72.4, 72.65, 0.12, STONE);
    band(out, 'stone', plan(6.95, 7.95), 69.3, 69.5, 0.12, STONE);
    const ring = plan(6.95, 7.95);
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
        n = detail === 2 ? 0 : Math.max(1, Math.round(F.length / 0.75));
      for (let k = 0; k < n; k++) fbox(out, 'terra', F, ((k + 0.28) * F.length) / n, ((k + 0.72) * F.length) / n, 69.7, 71.22, 0, 0.42, BRICK_LIGHT, { bottom: true });
    }
  }
  const high = plan(7.45, 8.4);
  for (let k = 0; k < 4; k++) {
    const c = high.slice(k * 5, k * 5 + 5);
    extrude(out, 'terra', [...c, [T[0] + (c[2][0] - T[0]) * 0.7, T[1] + (c[2][1] - T[1]) * 0.7]], 72.45, 74.4, TERRA);
  }
  for (const s of ['+z', '+x', '-z', '-x']) side(out, s, 6.65, detail);
  pyramid(out, detail);
}

/** One face of the tower: windows, blind panels and the clock. */
function side(out, dir, w, detail) {
  const h = { '+z': [[-1, 1], [1, 1]], '+x': [[1, 1], [1, -1]], '-z': [[1, -1], [-1, -1]], '-x': [[-1, -1], [-1, 1]] }[dir];
  const at = (q) => wallFace([T[0] + h[0][0] * q, T[1] + h[0][1] * q], [T[0] + h[1][0] * q, T[1] + h[1][1] * q]);
  const F = at(w),
    c = F.length / 2,
    G = at(7.05),
    g = G.length / 2;
  const n = pick(detail, 8, 10, 14, 28);
  if (detail === 0) {
    disc(out, 'glass', F, c, 62.4, 2.3, 0.65, CLOCK, n);
    for (const s of [-1, 1]) flat(out, 'glass', F, c + s * 1.3 - 0.7, c + s * 1.3 + 0.7, 48, 57, 0.65, GLASS);
    return;
  }
  for (const s of [-1, 1]) {
    lights(out, G, g + s * 1.65, 34.4, 1.45, 5.9, detail, { archivolt: 0.6 });
    lights(out, F, c + s * 1.28, 48.1, 1.4, 9.1, detail, { transom: 52.7, archivolt: 0.4, d: detail === 1 ? 0.05 : 0 });
  }
  if (detail === 1) {
    disc(out, 'terra', F, c, 62.4, 3.2, 0.12, TERRA_DARK, n);
    disc(out, 'glass', F, c, 62.4, 2.25, 0.24, CLOCK, n);
    return;
  }
  for (const s of [-1, 1]) {
    // Buttresses with the shield-bearing bears.
    fbox(out, 'brick', G, g + s * 3.95 - 0.5, g + s * 3.95 + 0.5, ROOF, 42.1, 0, 0.45, BRICK);
    fbox(out, 'stone', G, g + s * 3.95 - 0.6, g + s * 3.95 + 0.6, 42.1, 42.4, -0.4, 0.55, STONE, { bottom: true });
    const p = G.P(g + s * 3.95, 0, 0.1);
    lathe(out, 'stone', [p[0], p[2]], [[42.4, 0.5, 0.5], [43.4, 0.45, 0.45], [44.3, 0.42, 0.42], [44.6, 0.3, 0.3], [45.1, 0.34, 0.34], [45.4, 0.1, 0.1]], pick(detail, 4, 4, 5, 8), LEAD);
    if (dir !== '+z') {
      disc(out, 'terra', G, g + s * 1.65, 29.6, 0.95, 0.08, TERRA, 10);
      disc(out, 'glass', G, g + s * 1.65, 29.6, 0.6, 0.16, GLASS, 10);
    }
  }
  const H = at(6.75),
    q = H.length / 2;
  for (let i = 0; i < 6; i++) fbox(out, 'terra', H, q - 3 + i + 0.12, q - 3 + i + 0.88, 42.6, 45, 0, 0.14, i % 2 ? TERRA : TERRA_DARK, { bottom: true });
  surround(out, 'terra', F, c, 60.1, 62.5, 2.75, 3.45, 0, 0.3, TERRA, detail === 3 ? 16 : 8);
  shape(out, 'terra', F, arch(c, 60.15, 5.5, 5.1, detail === 3 ? 16 : 8), 0.07, TERRA_DARK);
  disc(out, 'stone', F, c, 62.45, 2.3, 0.15, STONE_DARK, n);
  disc(out, 'glass', F, c, 62.45, 2.12, 0.21, CLOCK, n);
  for (let i = 0; i < 9; i++) fbox(out, 'terra', F, c - 4.5 + i * 1.02, c - 3.8 + i * 1.02, 67.85, 69.1, 0, 0.24, TERRA_DARK, { bottom: true });
  const hand = (a, L, r) => {
    const [x, y] = [Math.sin(a), Math.cos(a)];
    shape(out, 'metal', F, [[c - y * r - x * 0.3, 62.45 + x * r - y * 0.3], [c + y * r - x * 0.3, 62.45 - x * r - y * 0.3], [c + x * L, 62.45 + y * L]], 0.32, GOLD);
  };
  hand(1.75, 1.75, 0.13);
  hand(5.4, 1.15, 0.18);
  if (detail < 3) return;
  for (let i = 0; i < 12; i++) disc(out, 'stone', F, c + 1.7 * Math.sin((i * Math.PI) / 6), 62.45 + 1.7 * Math.cos((i * Math.PI) / 6), 0.24, 0.27, LEAD, 6);
}

function pyramid(out, detail) {
  const B = square(4.7),
    P = square(2.45);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', [B[i][0], 72.4, B[i][1]], [B[j][0], 72.4, B[j][1]], [P[j][0], 77.2, P[j][1]], [P[i][0], 77.2, P[i][1]], LEAD);
  }
  extrude(out, 'roof', square(2.6), 77.1, 77.35, LEAD, { bottom: true });
  const y0 = 77.35,
    y1 = 85.4,
    [x, z] = T;
  if (detail < 2) {
    for (let i = 0; i < 4; i++) {
      const Q = square(1.4),
        j = (i + 1) % 4;
      tri(out, 'metal', [Q[i][0], y0, Q[i][1]], [Q[j][0], y0, Q[j][1]], [x, y1 + 1, z], IRON);
    }
    lathe(out, 'metal', T, [[y1, 0.18, 0.18], [94, 0.12, 0.12]], 4, IRON);
    return;
  }
  const t = detail === 3 ? 0.13 : 0.18;
  const leg = (k, f) => {
    const [a, b] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][k % 4],
      h = 1.35 * (1 - f) + 0.28 * f;
    return [x + a * h, y0 + (y1 - y0) * f, z + b * h];
  };
  for (let k = 0; k < 4; k++) {
    beam(out, 'metal', leg(k, 0), leg(k, 1), t, t, IRON);
    const m = detail === 3 ? 5 : 1;
    for (let i = 0; i < m; i++) {
      beam(out, 'metal', leg(k, (i + 0.5) / m), leg(k + 1, (i + 0.5) / m), t * 0.6, t * 0.6, IRON);
      if (detail === 3) beam(out, 'metal', leg(k, i / m), leg(k + 1, (i + 1) / m), t * 0.5, t * 0.5, IRON);
    }
  }
  const rail = (h, y, r) => {
    const Q = square(h);
    for (let i = 0; i < 4; i++) {
      const p = Q[i],
        q = Q[(i + 1) % 4],
        N = detail === 3 ? r : 1;
      for (const Y of detail === 3 ? [y + 0.5, y + 1] : [y + 1]) beam(out, 'metal', [p[0], Y, p[1]], [q[0], Y, q[1]], 0.08, 0.08, IRON);
      for (let k = 0; k < (detail === 3 ? N : 0); k++) beam(out, 'metal', [p[0] + ((q[0] - p[0]) * k) / N, y, p[1] + ((q[1] - p[1]) * k) / N], [p[0] + ((q[0] - p[0]) * k) / N, y + 1.05, p[1] + ((q[1] - p[1]) * k) / N], 0.07, 0.07, IRON);
    }
  };
  rail(2.5, y0, 8);
  extrude(out, 'metal', square(0.75), y1 - 0.1, y1 + 0.08, IRON, { bottom: true });
  if (detail === 3) rail(0.7, y1, 2);
  lathe(out, 'metal', T, [[y1, 0.16, 0.16], [94, 0.09, 0.09]], 6, IRON);
  // The city's flag: a bear on white between red bars; the bear is a small dark patch up close.
  for (const [a, b, color] of [[89.6, 90.1, RED], [90.1, 92.5, WHITE], [92.5, 93, RED]]) abox(out, 'stone', [x + 0.1, a, z - 0.03], [x + 5, b, z + 0.03], color);
  if (detail === 3) abox(out, 'stone', [x + 1.7, 90.4, z - 0.09], [x + 2.6, 92.2, z + 0.09], VOID);
}

// ------------------------------------------------------------------------------------- roofs and courts

function shed(out, x0, x1, z0, z1, y0, eave, ridge, color, detail) {
  abox(out, 'brick', [x0, y0, z0], [x1, eave, z1], TERRA, { bottom: false });
  const o = 0.25;
  const [a, b, c, d] = [x0 - o, x1 + o, z0 - o, z1 + o];
  const m = (a + b) / 2;
  quad4(out, 'roof', [a, eave, c], [a, eave, d], [m, ridge, d], [m, ridge, c], color);
  quad4(out, 'roof', [m, ridge, c], [m, ridge, d], [b, eave, d], [b, eave, c], color);
  tri(out, 'roof', [a, eave, d], [b, eave, d], [m, ridge, d], color);
  tri(out, 'roof', [b, eave, c], [a, eave, c], [m, ridge, c], color);
  if (detail < 2) return;
  abox(out, 'roof', [a, eave - 0.2, c], [b, eave, d], color);
}

function roofs(out, detail) {
  shed(out, -6.3, 5.8, -60.2, -41.9, ROOF - 0.5, 28.6, 29.6, PALE, detail);
  shed(out, -5, 4.6, -26, -9.4, ROOF - 0.5, 26.9, 27.9, PALE, detail);
  shed(out, 27.2, 47.2, -49.6, -18.4, ROOF - 0.5, 27, 27.8, PALE, detail);
  abox(out, 'brick', [-11.5, ROOF - 0.5, -41.7], [9.5, 28.3, -26], TERRA, { bottom: false });
  abox(out, 'roof', [-11, 28.3, -41.2], [9, 28.36, -26.5], DECK, { bottom: false });
  abox(out, 'roof', [9.7, 0, -43.1], [26.6, 19.5, -24.3], DECK, { bottom: false });
  if (detail < 1) return;
  abox(out, 'roof', [-46.8, ROOF, -75.4], [46.3, ROOF + 0.13, -65.2], GREEN, { bottom: false });
  abox(out, 'roof', [30, ROOF, -65.2], [46.3, ROOF + 0.13, -51], GREEN, { bottom: false });
  if (detail < 2) return;
  for (let i = 0; i < (detail === 3 ? 5 : 0); i++) {
    const z = -57.6 + i * 3.4;
    if (z < -43) abox(out, 'glass', [-2.4, 28.7, z - 0.4], [1.9, 29.75, z + 0.4], WHITE, { bottom: false });
    for (const x of [35.7, 38]) abox(out, 'glass', [x - 0.6, 27, -46.3 + i * 5.2], [x + 0.6, 28, -44.1 + i * 5.2], WHITE, { bottom: false });
  }
  // Solar panels on the planted roof stand in diagonal rows.
  const u = [0.75, 0.66],
    v = [-0.66, 0.75];
  for (let i = 0; i < (detail === 3 ? 26 : 13); i++) {
    const s = detail === 3 ? 1 : 2,
      cx = -41 + i * 3.35 * s,
      cz = -70.3,
      L = 5.2;
    const p = (a, b, y) => [cx + u[0] * a + v[0] * b, y, cz + u[1] * a + v[1] * b];
    quad4(out, 'glass', p(-L, 0.6 * s, ROOF + 0.35), p(L, 0.6 * s, ROOF + 0.35), p(L, -0.6 * s, ROOF + 1), p(-L, -0.6 * s, ROOF + 1), PANEL);
  }
  for (const x of [-22.4, 18.5]) {
    abox(out, 'metal', [x - 1.9, ROOF + 0.4, -14], [x - 0.6, ROOF + 1.6, 1], PALE);
    abox(out, 'metal', [x + 0.6, ROOF + 0.4, -14], [x + 1.9, ROOF + 1.6, 1], PALE);
    for (const z of [-58, -13]) {
      lathe(out, 'stone', [x, z], [[0, 4.6, 4.6], [3.9, 4.6, 4.6], [4.6, 2.4, 2.4]], detail === 3 ? 20 : 10, STONE_DARK, { capBottom: false });
    }
  }
}

function courts(out, detail) {
  if (!detail) return;
  for (const c of COURTS) extrude(out, 'base', c, 0, 0.3, YARD);
  if (detail < 2) return;
  for (const c of COURTS)
    for (let i = 0; i < c.length; i++) {
      const F = wallFace(c[(i + 1) % c.length], c[i]);
      if (F.length < 4) continue;
      const n = Math.round(F.length / 3.7);
      for (let k = 0; k < n; k++) {
        const w = ((k + 0.5) * F.length) / n;
        for (const [y, h] of [[3.2, 2.8], [9.1, 6.2], [18.5, 2.9]]) {
          if (detail === 2) flat(out, 'glass', F, w - 0.7, w + 0.7, y, y + h - 0.2, 0.13, GLASS);
          else shape(out, 'glass', F, arch(w, y, 1.5, h, 6), 0.1, GLASS);
          if (detail === 3) flat(out, 'stone', F, w - 0.05, w + 0.05, y, y + h - 0.1, 0.2, FRAME);
        }
      }
    }
}

// ------------------------------------------------------------------------------------- assembly

function build(out, detail) {
  if (detail === 0) {
    extrude(out, 'brick', PLAIN, DEEP, RAIL, BRICK, { holes: COURTS, topSlot: 'roof', topColor: DECK });
    for (const [a, b] of [[[-42.6, 9.4], [-9.2, 9.4]], [[9, 9.4], [42.4, 9.4]], [[48.8, 4], [48.8, -71]], [[42, -77.6], [-42, -77.6]], [[-49, -71], [-49, 4]]]) {
      const F = wallFace(a, b);
      for (const [y, Y] of [[3.2, 6], [9.4, 15.6], [18.7, 21.2]]) flat(out, 'terra', F, 1, F.length - 1, y, Y, 0.3, TERRA_DARK);
    }
    turrets(out, 0);
    tower(out, 0);
    roofs(out, 0);
    return;
  }
  const n = RING.length;
  for (let i = 0; i < n; i++) {
    const F = wallFace(RING[i], RING[(i + 1) % n]),
      spec = PLAN[i][2];
    if (spec?.[0] === 'portal') {
      if (detail < 2) flat(out, 'base', F, 0, F.length, DEEP, FOOT, 0, PLINTH);
      portal(out, F, detail);
      continue;
    }
    flat(out, 'brick', F, 0, F.length, FOOT, CORNICE, 0, BRICK);
    if (detail < 2) flat(out, 'base', F, 0, F.length, DEEP, FOOT, 0, PLINTH);
    if (spec) wall(out, F, spec, detail);
  }
  // Rings that run round the whole block except the open portal.
  const P = PLAN.findIndex((p) => p[2]?.[0] === 'portal'),
    walk = [...RING.slice(P + 1), ...RING.slice(0, P + 1)];
  const round = (slot, y0, y1, d, color, more = {}) => {
    // An open chain: drop the closing edge, which is the portal's.
    const A = grow(walk, d),
      B = grow(walk, more.D ?? d);
    for (let i = 0; i + 1 < walk.length; i++) {
      const p = (r, k, y) => [r[k][0], y, r[k][1]];
      quad4(out, slot, p(A, i, y0), p(A, i + 1, y0), p(B, i + 1, y1), p(B, i, y1), color);
      quad4(out, slot, p(B, i, y1), p(B, i + 1, y1), p(walk, i + 1, y1), p(walk, i, y1), color);
      if (!more.sits && detail === 3) quad4(out, slot, p(walk, i, y0), p(walk, i + 1, y0), p(A, i + 1, y0), p(A, i, y0), color);
    }
  };
  if (detail > 1) {
    round('base', DEEP, FOOT, 0.18, PLINTH, { sits: true });
    round('stone', SILL - 0.25, SILL + 0.05, 0.22, STONE);
    round('stone', FLOOR - 0.2, FLOOR + 0.03, 0.2, STONE);
    if (detail === 3) round('stone', BELT - 0.12, BELT + 0.1, 0.17, STONE_DARK);
    if (detail === 3) round('stone', FRIEZE - 0.2, FRIEZE, 0.14, STONE);
    for (let i = 0; i < n; i++) {
      if (PLAN[i][2]?.[0] === 'portal') continue;
      const F = wallFace(RING[i], RING[(i + 1) % n]);
      if (F.length < 1.2) continue;
      if (detail === 2) flat(out, 'terra', F, 0, F.length, FRIEZE, CORNICE, 0.08, TERRA_DARK);
      else {
        const m = Math.round(F.length / 1);
        for (let k = 0; k < m; k++) fbox(out, 'terra', F, ((k + 0.25) * F.length) / m, ((k + 0.75) * F.length) / m, FRIEZE + 0.15, CORNICE, 0, 0.32, TERRA, { bottom: true });
      }
    }
  }
  band(out, 'terra', RING, CORNICE - 0.02, 25.5, 0.5, TERRA, { inner: -0.7 });
  band(out, 'terra', RING, 25.5, RAIL, 0.18, detail > 1 ? TERRA : BRICK, { inner: -0.35, bottom: false });
  if (detail > 1) band(out, 'stone', RING, 25.4, 25.62, 0.6, STONE);
  if (detail === 3)
    for (let i = 0; i < n; i++) {
      const F = wallFace(RING[i], RING[(i + 1) % n]),
        m = Math.floor(F.length / 1.2);
      if (F.length < 1.2 || PLAN[i][2]?.[0] === 'portal') continue;
      for (let k = 0; k < m; k++) disc(out, 'terra', F, ((k + 0.5) * F.length) / m, 26.2, 0.3, 0.24, BRICK_LIGHT, 6);
    }
  for (const [x0, x1, z0, z1] of RAISED) {
    const e = 0.42;
    const s = (x0 + x1) / 2 < 0 ? -1 : 1,
      f = (z0 + z1) / 2 > -30 ? 1 : -1,
      corner = Math.abs(z0 - z1) > 5;
    const a = s < 0 ? x0 - e : x0,
      b = s < 0 ? x1 : x1 + e,
      c = corner ? (f > 0 ? z0 : z0 - e) : z0 - e,
      d = corner ? (f > 0 ? z1 + e : z1) : z1 + e;
    extrude(out, 'terra', [[a, c + 1], [a, d - 1], [a + 1, d], [b - 1, d], [b, d - 1], [b, c + 1], [b - 1, c], [a + 1, c]], CORNICE + 0.2, RAIL + 0.6, TERRA, { bottom: true, holes: detail > 1 && corner ? [[[a + 1.2, c + 1.2], [a + 1.2, d - 1.2], [b - 1.2, d - 1.2], [b - 1.2, c + 1.2]]] : [] });
  }
  extrude(out, 'roof', RING, ROOF - 0.4, ROOF, DECK, { holes: COURTS });
  for (const c of COURTS)
    for (let i = 0; i < c.length; i++) {
      const F = wallFace(c[(i + 1) % c.length], c[i]);
      flat(out, 'brick', F, 0, F.length, 0, ROOF, 0, BRICK);
      if (detail > 1) fbox(out, 'terra', F, 0, F.length, ROOF - 0.3, ROOF + 0.7, -0.4, 0.12, TERRA, { bottom: true });
    }
  turrets(out, detail);
  tower(out, detail);
  roofs(out, detail);
  courts(out, detail);
  // Shallow oval steps before the portal.
  const steps = detail === 1 ? [[16.6, 9.2, 0.6]] : [[16.8, 9.4, 0.3], [16.3, 8.9, 0.46], [14.9, 5.6, 0.62], [14.4, 5.1, 0.8]];
  for (const [z, w, y] of steps) {
    const m = detail === 3 ? 14 : 8,
      r = [];
    for (let i = 0; i <= m; i++) {
      const a = Math.PI * (1 - i / m);
      r.push([-0.05 + w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.5, 9.4 + (z - 9.4) * Math.sin(a) ** 0.5]);
    }
    const low0 = y === 0.8 ? [[2.5, 8.6], [-2.6, 8.6]] : [];
    const ring = low0.length ? [[-5.1, 11], ...r.slice(1, -1), [5, 11], [2.45, 11], ...low0, [-2.6, 11]] : r;
    extrude(out, 'base', ring.filter((p, i, all) => Math.hypot(p[0] - all[(i + all.length - 1) % all.length][0], p[1] - all[(i + all.length - 1) % all.length][1]) > 0.02), DEEP, y, STONE);
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['base', 'terra', 'stone', 'metal', 'roof', 'glass'] });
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

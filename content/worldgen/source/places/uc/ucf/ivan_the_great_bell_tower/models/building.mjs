/**
 * The Ivan the Great Bell Tower in the Moscow Kremlin with its belfry and annexe: Bon Fryazin's white
 * octagon of 1505-1508 in receding storeys, raised in 1600 to 81 m with a ring of kokoshniks, a round neck,
 * three gilded lines of inscription and a golden onion; Petrok Maly's Assumption Belfry of 1532-1543, four
 * storeys with bell arches cut through the top one and a drum with a golden dome; and Filaret's annexe of
 * 1624 with its tiled tent between white pinnacles. The porch and stairs of the square front stand before it.
 *
 * Frame (footprint.json): the axis of the tower is the origin, +X runs east to Ivanovskaya Square and +Z
 * south to the river; the belfry and the annexe follow each other to the north (-Z). Plans are the mapped
 * ones; heights were solved from two photographs against that plan and set to the published 81 m.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.05 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.82 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.3, metallic: 0.52 },
};

const WHITE = rgb('efece5'),
  PALE = rgb('f8f6f0'),
  SHADE = rgb('d3cfc6'),
  PLINTH = rgb('c3b8a4'),
  DARK = rgb('2a2928'),
  ROOF = rgb('565c5a'),
  TILE = rgb('6f9c8c'),
  TILE_B = rgb('57806f'),
  GOLD = rgb('e6ad3a'),
  GOLD_B = rgb('c99434'),
  GOLD_L = rgb('e2bf6a'),
  GOLD_D = rgb('75663c'),
  NAVY = rgb('2c2f3b'),
  SHEET = rgb('a3aca4'),
  GREEN = rgb('5c7350'),
  WOOD_D = rgb('4f2f1d'),
  BRONZE = rgb('49514b'),
  WOOD = rgb('7b4a2c');

const B0 = -1.6;

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
const T8 = Math.tan(Math.PI / 8);
/** Facade frame of face `i` of an octagon round `c` with apothem `a`; face 0 looks east, 2 south, 4 west. */
const face8 = (c, i, a) => {
  const t = (i * Math.PI) / 4;
  return facade([c[0] + a * Math.cos(t), c[1] + a * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
};
/** Facade frame touching a round drum at angle `t`. */
const faceR = (c, t, r) => facade([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);

/** An eight-sided shaft through the profile [[y, apothem], ...], ledges and cornices included. */
function octa(out, slot, c, prof, color) {
  for (let i = 0; i < 8; i++) {
    const F = face8(c, i, 0);
    for (let k = 0; k + 1 < prof.length; k++) {
      const [[y0, a0], [y1, a1]] = [prof[k], prof[k + 1]];
      if (a1 < 0.02) tri(out, slot, F.P(-a0 * T8, y0, a0), F.P(a0 * T8, y0, a0), F.P(0, y1, 0), color);
      else quad4(out, slot, F.P(-a0 * T8, y0, a0), F.P(a0 * T8, y0, a0), F.P(a1 * T8, y1, a1), F.P(-a1 * T8, y1, a1), color);
    }
  }
}

/** A sheet-iron ledge round the octagon: a thin dark edge at apothem `a`, the sheet sloping in to `b`. */
function drip(out, c, y, a, b, color, rise = 0.06) {
  octa(out, 'roof', c, [[y, a - 0.25], [y, a], [y + 0.08, a]], ROOF);
  octa(out, 'roof', c, [[y + 0.08, a], [y + 0.08 + rise, b]], color);
}

/** A solid along X with the outline `ring` of [z, y] points. */
function prismX(out, slot, ring, x0, x1, color) {
  const area = ring.reduce((s, [z, y], i) => { const [z1, y1] = ring[(i + 1) % ring.length]; return s + (-z * y1 + z1 * y); }, 0);
  const r = area > 0 ? ring : [...ring].reverse();
  for (let i = 1; i + 1 < r.length; i++) {
    tri(out, slot, [x1, r[0][1], r[0][0]], [x1, r[i][1], r[i][0]], [x1, r[i + 1][1], r[i + 1][0]], color);
    tri(out, slot, [x0, r[0][1], r[0][0]], [x0, r[i + 1][1], r[i + 1][0]], [x0, r[i][1], r[i][0]], color);
  }
  r.forEach(([z, y], i) => {
    const [z1, y1] = r[(i + 1) % r.length];
    if (y <= B0 && y1 <= B0) return;
    quad4(out, slot, [x1, y, z], [x0, y, z], [x0, y1, z1], [x1, y1, z1], color);
  });
}

/** A rectangle of wall with one arched opening cut `depth` into it, closed by darkness unless `open`. */
function archWall(out, F, u0, u1, y0, y1, { u, hw, sill, spring, rise = hw }, depth, n, color = WHITE, open = false) {
  const A = archPts(hw, rise, n).map(([a, b]) => [u + a, spring + b]);
  const [l, r] = [u - hw, u + hw];
  if (sill > y0 + 0.01) pane(out, 'stone', F, u0, u1, y0, sill, 0, color);
  pane(out, 'stone', F, u0, l, sill, y1, 0, color);
  pane(out, 'stone', F, r, u1, sill, y1, 0, color);
  for (let i = 0; i < n; i++) {
    const [a, b] = [A[i], A[i + 1]];
    quad4(out, 'stone', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], y1, 0), F.P(a[0], y1, 0), color);
    if (depth) quad4(out, 'stone', F.P(a[0], a[1], -depth), F.P(b[0], b[1], -depth), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), SHADE);
  }
  if (!depth) return;
  quad4(out, 'stone', F.P(l, sill, 0), F.P(l, sill, -depth), F.P(l, spring, -depth), F.P(l, spring, 0), WHITE);
  quad4(out, 'stone', F.P(r, sill, -depth), F.P(r, sill, 0), F.P(r, spring, 0), F.P(r, spring, -depth), WHITE);
  quad4(out, 'stone', F.P(l, sill, 0), F.P(r, sill, 0), F.P(r, sill, -depth), F.P(l, sill, -depth), SHADE);
  if (!open) archPane(out, 'paint', F, u, sill, hw, spring, rise, n, -depth, DARK);
}

/** A flat disc on a wall. */
function disc(out, F, u, y, r, d, color) {
  const p = (i) => F.P(u + r * Math.cos((i * TAU) / 8), y + r * Math.sin((i * TAU) / 8), d);
  for (let i = 1; i < 7; i++) tri(out, color === DARK ? 'paint' : 'stone', p(0), p(i), p(i + 1), color);
}

/** A hanging bell, its lip at y and crown h above. */
function bell(out, F, u, y, d, r, h, detail) {
  const p = F.P(u, 0, d), s = detail === 3 ? 14 : 7;
  lathe(out, 'paint', [p[0], p[2]], [[y, r, r], [y + h * 0.12, r * 0.9, r * 0.9], [y + h * 0.4, r * 0.62, r * 0.62], [y + h * 0.8, r * 0.52, r * 0.52], [y + h, r * 0.2, r * 0.2]], s, BRONZE, { capTop: true, capBottom: true });
  fbox(out, 'paint', F, u - r * 1.35, u + r * 1.35, y + h, y + h + 0.25, d - 0.2, d + 0.2, DARK, { bottom: true });
}

/** An arched window in a flat frame, with an optional keel arch over it; `blind` leaves it walled up. */
function win(out, F, u, y0, y1, w, detail, { d = 0, frame = 0.24, blind = false, sill = true } = {}) {
  const color = blind ? SHADE : DARK;
  if (detail < 2) return blind ? undefined : pane(out, 'paint', F, u - w * 0.5, u + w * 0.5, y0, y1, d + 0.12, color);
  const r = w / 2, m = detail === 3 ? 8 : 3;
  archPane(out, blind ? 'stone' : 'paint', F, u, y0, r, y1 - r, r, m, d + 0.06, color);
  if (detail < 3) return;
  archivolt(out, 'stone', F, u, y1 - r, archPts(r, r, m), archPts(r + frame, r + frame, m), d + 0.16, d, PALE, true);
  for (const s of [-1, 1]) strip(out, 'stone', F, u + s * (r + frame / 2) - frame / 2, u + s * (r + frame / 2) + frame / 2, y0, y1 - r, d, d + 0.16, PALE);
  if (sill) fbox(out, 'stone', F, u - r - 0.4, u + r + 0.4, y0 - 0.22, y0, d - 0.05, d + 0.3, PALE, { bottom: true });
}

/** A square window between little pilasters under a pediment, with a fluted shell above when asked. */
function aedicule(out, F, u, y0, y1, w, detail, shell = false) {
  pane(out, 'paint', F, u - w / 2, u + w / 2, y0, y1, 0.1, DARK);
  if (detail < 2) return;
  const o = w / 2 + 0.38;
  if (detail === 3) for (const s of [-1, 1]) strip(out, 'stone', F, u + s * (w / 2 + 0.19) - 0.17, u + s * (w / 2 + 0.19) + 0.17, y0 - 0.1, y1 + 0.1, 0, 0.2, PALE);
  fbox(out, 'stone', F, u - o - 0.1, u + o + 0.1, y0 - 0.45, y0 - 0.1, -0.05, 0.36, PALE, { bottom: true });
  fbox(out, 'stone', F, u - o - 0.1, u + o + 0.1, y1 + 0.1, y1 + 0.55, -0.05, 0.36, PALE, { bottom: true });
  pediment(out, F, u, y1 + 0.55, o + 0.25, 0.62, 0.42);
  if (!shell) return;
  const n = detail === 3 ? 11 : 5, r = w / 2 + 0.75, y = y1 + 0.75;
  const pt = (t, k, d) => F.P(u - Math.cos(Math.PI * t) * r * k, y + Math.sin(Math.PI * t) * r * k, d);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [i / n, (i + 0.5) / n, (i + 1) / n];
    tri(out, 'stone', pt(b, 0, 0.1), pt(b, 1, 0.3), pt(a, 1, 0.06), SHADE);
    tri(out, 'stone', pt(b, 0, 0.1), pt(c, 1, 0.06), pt(b, 1, 0.3), PALE);
  }
  if (detail === 3) archivolt(out, 'stone', F, u, y, archPts(r, r, 14), archPts(r + 0.26, r + 0.26, 14), 0.3, 0, PALE, true);
}

/** A low triangular gable standing off a wall. */
function pediment(out, F, u, y, hw, rise, d) {
  const [a, b, c] = [[u - hw, y], [u + hw, y], [u, y + rise]], P = (p, k) => F.P(p[0], p[1], k);
  tri(out, 'stone', P(a, d), P(b, d), P(c, d), WHITE);
  quad4(out, 'roof', P(a, d), P(c, d), P(c, 0), P(a, 0), ROOF);
  quad4(out, 'roof', P(c, d), P(b, d), P(b, 0), P(c, 0), ROOF);
  quad4(out, 'stone', P(a, 0), P(b, 0), P(b, d), P(a, d), SHADE);
}

/** A strip of rusticated quoins. */
function quoins(out, F, u, w, y0, y1, detail) {
  fbox(out, 'stone', F, u - w / 2, u + w / 2, y0, y1, -0.1, 0.14, WHITE);
  if (detail < 3) return;
  const n = Math.max(1, Math.round((y1 - y0) / 1.75)), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) fbox(out, 'stone', F, u - w / 2 - 0.14, u + w / 2 + 0.14, y0 + (i + 0.3) * h, y0 + (i + 0.8) * h, -0.05, 0.27, PALE, { bottom: true });
}

/** A string course or cornice right round a block [x0, z0, x1, z1]. */
const course = (out, [x0, z0, x1, z1], y0, y1, d, color = PALE, slot = 'stone') => abox(out, slot, [x0 - d, y0, z0 - d], [x1 + d, y1, z1 + d], color, { bottom: true });

const TOWER = [0, 0];
const dome = (out, c, prof, sides) => lathe(out, 'gold', c, prof.map(([y, r]) => [y, r, r]), sides, GOLD);

/** An Orthodox cross with its wide bar high up, as on all three tops here; broad side to the west. */
function kreuz(out, [x, z], y0, y1, detail) {
  const h = y1 - y0, t = Math.max(0.07, h * 0.026);
  if (detail < 2) {
    lathe(out, 'gold', [x, z], [[y0, t * 1.6, t * 1.6], [y1, t, t]], 3, GOLD);
    if (detail) abox(out, 'gold', [x - t, y1 - h * 0.26, z - h * 0.32], [x + t, y1 - h * 0.19, z + h * 0.32], GOLD);
    return;
  }
  abox(out, 'gold', [x - t, y0, z - t], [x + t, y1, z + t], GOLD);
  for (const [v, w] of [[0.24, 0.33], [0.12, 0.13]]) abox(out, 'gold', [x - t * 0.8, y1 - h * v, z - h * w], [x + t * 0.8, y1 - h * v + t * 1.7, z + h * w], GOLD, { bottom: true });
  if (detail < 3) return;
  const y = y0 + h * 0.22, w = h * 0.13;
  for (const s of [-1, 1]) quad4(out, 'gold', ...((q) => (s > 0 ? q : q.reverse()))([[x + s * t * 1.05, y, z + w], [x + s * t * 1.05, y + w * 0.6, z - w], [x + s * t * 1.05, y + w * 0.6 + t * 1.7, z - w], [x + s * t * 1.05, y + t * 1.7, z + w]]), GOLD);
}

/** Outline of a keel arch with a round belly, [u, y] from left to right, scaled to half-width and height. */
const KEEL = [[0.88, 0], [1, 0.2], [0.9, 0.35], [0.62, 0.46], [0.34, 0.58], [0.16, 0.76]];
const keelPts = (hw, h, near) => {
  const half = (near ? KEEL : [KEEL[0], KEEL[1], KEEL[3]]).map(([u, y]) => [u * hw, y * h]);
  return [...half.map(([u, y]) => [-u, y]), [0, h], ...[...half].reverse()];
};

function tower(out, detail) {
  const c = TOWER, near = detail > 1, n = detail === 3 ? 12 : 5;
  if (!near) {
    octa(out, 'stone', c, detail ? [[B0, 7.5], [24, 7.2], [25.2, 7.7], [25.5, 7.35], [26.6, 7.4]] : [[B0, 7.5], [24, 7.2], [26, 7.65]], WHITE);
    octa(out, 'roof', c, detail ? [[26.6, 7.4], [26.9, 5.3]] : [[26, 7.65], [26.7, 5.3]], SHEET);
    octa(out, 'stone', c, detail ? [[26.7, 5.35], [39.2, 5.3], [40, 5.75], [40.3, 5.05], [45.5, 5], [46.6, 5.5], [47, 5.25], [48.1, 5.25]] : [[26.7, 5.35], [47.9, 5.25]], WHITE);
    octa(out, 'roof', c, [[detail ? 48.1 : 47.9, 5.25], [48.25, 4.25]], SHEET);
    octa(out, 'stone', c, [[48.1, 4.3], [53.5, 4.25], [53.6, 4.05]], WHITE);
    for (let i = 0; i < 8; i++) {
      if (!detail && i % 2) continue;
      archPane(out, 'paint', face8(c, i, 7.2), 0, 18, 1.5, 21.4, 1.5, detail ? 4 : 2, 0.14, DARK);
      if (detail) archPane(out, 'paint', face8(c, i, 5), 0, 40.45, 0.88, 43.4, 0.88, 3, 0.14, DARK);
      if (detail) pane(out, 'paint', face8(c, i, 4.3), -0.5, 0.5, 48.2, 49.5, 0.12, DARK);
    }
  } else {
    octa(out, 'stone', c, [[B0, 7.65], [1.2, 7.6], [1.25, 7.4], [17.3, 7.2], [17.3, 7.45], [17.7, 7.45], [17.7, 7.2]], WHITE);
    octa(out, 'stone', c, [[23.85, 7.2], [23.85, 7.36], [24.4, 7.36], [24.4, 7.55], [24.95, 7.62], [24.95, 7.8], [25.3, 7.8]], PALE);
    drip(out, c, 25.3, 7.92, 7.35, ROOF);
    octa(out, 'stone', c, [[25.46, 7.38], [26.5, 7.38]], WHITE);
    drip(out, c, 26.5, 7.48, 5.3, SHEET, 0.35);
    octa(out, 'stone', c, [[26.8, 5.35], [38.9, 5.3], [38.9, 5.46], [39.4, 5.46], [39.4, 5.62], [39.85, 5.68], [39.85, 5.8], [40.15, 5.8]], WHITE);
    drip(out, c, 40.15, 5.92, 4.95, SHEET, 0.15);
    octa(out, 'stone', c, [[45.6, 5], [45.6, 5.14], [46.1, 5.14], [46.1, 5.32], [46.5, 5.38], [46.5, 5.52], [46.75, 5.52]], WHITE);
    drip(out, c, 46.75, 5.64, 5.2, ROOF);
    octa(out, 'stone', c, [[46.95, 5.24], [48, 5.24]], WHITE);
    drip(out, c, 48, 5.34, 4.25, SHEET, 0.12);
    octa(out, 'stone', c, [[48.1, 4.3], [53.1, 4.25], [53.1, 4.42], [53.35, 4.46], [53.4, 4.56], [53.55, 4.56], [53.6, 4]], WHITE);
    for (let i = 0; i < 8; i++) {
      const F = face8(c, i, 7.2), G = face8(c, i, 5), M = face8(c, i, 5.32), K = face8(c, i, 4.3);
      archWall(out, F, -7.2 * T8, 7.2 * T8, 17.7, 23.85, { u: 0, hw: 1.5, sill: 18, spring: 21.4 }, 2.2, n);
      bell(out, F, 0, 18.9, -1.15, 1.02, 1.8, detail);
      archWall(out, G, -5 * T8, 5 * T8, 40.35, 45.6, { u: 0, hw: 0.88, sill: 40.45, spring: 43.4 }, 1.5, n);
      if (detail === 3) bell(out, G, 0, 41.4, -0.8, 0.58, 1.2, 2);
      if (i % 2 === 0) win(out, M, 0, 31.75, 33.8, 0.66, detail, { d: 0.04, sill: false });
      win(out, F, 0, 11, 12.9, 0.6, detail, { d: 0.1, sill: false });
      if (i % 2) win(out, F, 0, 5.4, 8.4, 0.5, detail, { d: 0.14, sill: false });
      archPane(out, 'paint', K, 0, 48.2, 0.55, 49.05, 0.55, detail === 3 ? 8 : 4, 0.08, DARK);
      if (detail < 3) continue;
      // Corner strips and sunken panels, impost bands, and the arcaded corbel table.
      for (const s of [-1, 1]) {
        fbox(out, 'stone', M, s * 1.72 - 0.45, s * 1.72 + 0.45, 27, 38.5, -0.1, 0.12, WHITE);
        fbox(out, 'stone', F, s * 2.4 - 0.52, s * 2.4 + 0.52, 1.3, 17, -0.05, 0.26, WHITE);
        fbox(out, 'stone', F, s * 2.24 - 0.72, s * 2.24 + 0.72, 20.8, 21.1, -0.05, 0.14, PALE, { bottom: true });
        fbox(out, 'stone', G, s * 1.48 - 0.58, s * 1.48 + 0.58, 43.1, 43.35, -0.05, 0.13, PALE, { bottom: true });
      }
      fbox(out, 'stone', F, -2.9, 2.9, 16.55, 17.3, -0.05, 0.28, PALE, { bottom: true });
      // Strips of little brick teeth over the openings, drawn as a shaded recess with a pale lip.
      for (const [P, w, y] of [[F, 1.9, 23.2], [M, 1.27, 38.4], [G, 1.25, 44.75]]) {
        pane(out, 'stone', P, -w, w, y, y + 0.36, 0.03, SHADE);
        fbox(out, 'stone', P, -w - 0.05, w + 0.05, y + 0.36, y + 0.46, -0.05, 0.12, PALE, { bottom: true });
      }
      for (const u of [-1.24, 0, 1.24]) archivolt(out, 'stone', F, u, 15.7, archPts(0.46, 0.46, 6), archPts(0.62, 0.85, 6), 0.26, 0.05, WHITE, true);
      archivolt(out, 'stone', K, 0, 49.05, archPts(0.55, 0.55, 8), archPts(0.72, 0.72, 8), 0.12, 0, PALE, true);
      pane(out, 'stone', K, -0.85, 0.85, 50.15, 50.45, 0.03, SHADE);
      fbox(out, 'stone', K, -0.9, 0.9, 50.45, 50.55, -0.05, 0.1, PALE, { bottom: true });
    }
    // The door of the ground-floor church, on the square, up a flight of stone steps.
    const W = face8(c, 4, 7.4);
    archPane(out, 'paint', W, 0, 1.2, 1.35, 4.85, 1.35, n, 0.1, DARK);
    pane(out, 'paint', W, -1.3, 1.3, 1.2, 4.05, 0.16, WOOD);
    if (detail === 3) for (const [u0, u1, y0, y1] of [[-1.35, 1.35, 4.02, 4.2], [-0.06, 0.06, 1.2, 6.1], [-0.72, -0.64, 4.2, 5.9], [0.64, 0.72, 4.2, 5.9]]) pane(out, 'paint', W, u0, u1, y0, y1, 0.2, WOOD_D);
    archivolt(out, 'stone', W, 0, 4.85, archPts(1.35, 1.35, n), archPts(1.65, 1.65, n), 0.34, 0, PALE, true);
    for (const s of [-1, 1]) fbox(out, 'stone', W, s * 1.5 - 0.15, s * 1.5 + 0.15, 1.2, 4.85, 0, 0.34, PALE);
    for (let i = 0; i < 4; i++) abox(out, 'stone', [-8.1 - i * 0.42, B0, -1.5], [-7.3, 1.2 - i * 0.3, 2.4 + i * 0.42], PLINTH, { bottom: false });
  }
  // Round neck: a ring of keel arches with gold stars, triangles behind them, slit windows under small gables.
  const sides = pick(detail, 8, 14, 24, 40), R = 4.07;
  lathe(out, 'stone', c, [[53.4, R, R], [60.45, R, R]], sides, WHITE);
  if (detail === 1) {
    lathe(out, 'stone', c, [[53.55, 4.42, 4.42], [56.2, R, R]], sides, PALE);
    for (let i = 0; i < 8; i++) {
      const F = faceR(c, ((i + 0.5) / 8) * TAU, 4.36);
      tri(out, 'paint', F.P(-0.6, 53.6, 0.14), F.P(0.6, 53.6, 0.14), F.P(0, 54.9, 0.02), NAVY);
      pane(out, 'paint', faceR(c, ((i + 0.5) / 8) * TAU, R), -0.24, 0.24, 57, 59.6, 0.05, DARK);
    }
  }
  if (near) {
    const fine = detail === 3;
    lathe(out, 'roof', c, [[53.5, 4.32, 4.32], [54.85, 4.25, 4.25], [54.95, 4, 4]], sides, ROOF);
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * TAU, F = faceR(c, a, 4.3), G = faceR(c, (i / 16) * TAU, R), S = faceR(c, a, R);
      const outer = keelPts(0.82, 2.4, fine), inner = keelPts(0.5, 1.3, fine);
      for (let j = 0; j + 1 < inner.length; j++) tri(out, 'paint', F.P(0, 53.55, 0.1), F.P(inner[j + 1][0], 53.55 + inner[j + 1][1], 0.1), F.P(inner[j][0], 53.55 + inner[j][1], 0.1), NAVY);
      archivolt(out, 'stone', F, 0, 53.55, inner, outer, 0.3, 0, PALE, true);
      const T = (w, y, h, d) => [[-w, 0], [0, h], [w, 0]].map(([u, v]) => G.P(u, y + v, d));
      const [p, t, q] = T(0.6, 54.85, 1.55, 0.05);
      tri(out, 'stone', p, q, t, SHADE);
      archivolt(out, 'stone', G, 0, 54.85, [[-0.34, 0], [0, 0.9], [0.34, 0]], [[-0.62, 0], [0, 1.58], [0.62, 0]], 0.22, 0, PALE, fine);
      for (const o of fine ? [0, Math.PI / 4] : [Math.PI / 4]) {
        const s = (j) => F.P(0.31 * Math.cos(o + (j * Math.PI) / 2), 54.08 + 0.31 * Math.sin(o + (j * Math.PI) / 2), o ? 0.2 : 0.16);
        quad4(out, 'gold', s(0), s(1), s(2), s(3), GOLD);
      }
      pane(out, 'paint', S, -0.17, 0.17, 56.9, 59.55, 0.05, DARK);
      if (!fine) continue;
      for (const s of [-1, 1]) strip(out, 'stone', S, s * 0.27 - 0.1, s * 0.27 + 0.1, 56.75, 59.6, -0.05, 0.13, PALE);
      const g = [[-0.42, 59.6], [0.42, 59.6], [0, 60.1]].map(([u, y]) => S.P(u, y, 0.15));
      tri(out, 'stone', ...g, PALE);
      tri(out, 'stone', g[1], g[0], S.P(0, 59.6, -0.05), SHADE);
    }
    lathe(out, 'stone', c, [[56.5, R, R], [56.52, R + 0.1, R + 0.1], [56.66, R + 0.1, R + 0.1], [56.7, R, R]], sides, PALE);
  }
  // Three lines of gilded letters on dark blue, between twisted ropes: strokes that spell nothing.
  if (near) {
    lathe(out, 'paint', c, [[60.4, R, R], [60.42, 4.14, 4.14], [63.45, 4.14, 4.14]], sides, NAVY);
    for (const y of [60.42, 61.4, 62.42]) lathe(out, 'gold', c, [[y - 0.09, 4.12, 4.12], [y, 4.25, 4.25], [y + 0.09, 4.12, 4.12]], sides, GOLD_B);
    if (detail === 3) {
      // Uprights of uneven height with short ticks between them, as the ligature script reads from the ground.
      const MARKS = [[0, 1, 0.62], [0, 0.58, 0], [0.36, 1, 0.3], [0, 1, 0.9], [0.12, 0.88, 0.5], [0, 0.46, 0.4], [0.5, 1, 0]];
      for (const [r, y] of [60.6, 61.6, 62.62].entries()) for (let i = 0; i < 84; i++) {
        const [a, b, tick] = MARKS[(i * 5 + r * 3 + ((i * i) >> 3)) % 7], h = 0.66, w = i % 3 ? 0.045 : 0.075;
        if ((i * 7 + r * 4) % 13 === 0) continue;
        const L = faceR(c, ((i + r * 0.37) / 84) * TAU, 4.14);
        pane(out, 'gold', L, -w, w, y + a * h, y + b * h, 0.02, GOLD_L);
        if (tick) pane(out, 'gold', L, w, w + 0.13, y + tick * h - 0.06, y + tick * h + 0.05, 0.02, GOLD_L);
      }
    } else for (const y of [60.65, 61.66, 62.68]) lathe(out, 'paint', c, [[y, 4.16, 4.16], [y + 0.56, 4.16, 4.16]], sides, GOLD_D);
    lathe(out, 'stone', c, [[63.4, 4.12, 4.12], [63.5, 4.2, 4.2], [63.8, 4.22, 4.22]], sides, WHITE);
    lathe(out, 'gold', c, [[63.75, 4.1, 4.1], [63.78, 4.32, 4.32], [63.88, 4.32, 4.32], [64.3, 3.84, 3.84]], sides, GOLD);
  } else lathe(out, 'paint', c, [[60.4, 4.14, 4.14], [63.8, 4.2, 4.2]], sides, GOLD_D);
  dome(out, c, pick(detail, [[63.8, 4.25], [66.4, 4.6], [68.6, 3.9], [70.6, 1.3], [74.6, 0.3]], [[63.8, 4.2], [65.4, 4.45], [66.7, 4.57], [68.2, 4.1], [69.4, 3.05], [70.4, 1.45], [71.4, 0.8], [74.6, 0.32]], [[64.25, 3.86], [65.3, 4.42], [66.6, 4.57], [67.6, 4.36], [68.5, 3.92], [69.2, 3.3], [69.9, 2.18], [70.5, 1.33], [71.3, 0.82], [72.6, 0.46], [74.6, 0.3]],
    [[64.25, 3.86], [64.75, 4.18], [65.3, 4.42], [66, 4.54], [66.6, 4.57], [67.1, 4.5], [67.6, 4.36], [68.1, 4.14], [68.6, 3.86], [69.05, 3.46], [69.45, 2.98], [69.75, 2.48], [70.05, 1.94], [70.35, 1.5], [70.7, 1.15], [71.1, 0.92], [71.6, 0.71], [72.5, 0.48], [73.5, 0.33], [74.6, 0.3]]), sides);
  if (near) lathe(out, 'gold', c, [[74.3, 0.3, 0.3], [74.5, 0.52, 0.52], [74.85, 0.72, 0.72], [75.25, 0.74, 0.74], [75.6, 0.52, 0.52], [75.85, 0.14, 0.14]], detail === 3 ? 16 : 9, GOLD);
  kreuz(out, c, near ? 75.7 : 74.6, 81, detail);
}

const LOW = [-6.9, -33.4, 6.9, -8], HIGH = [-7, -32.5, 6, -8.6], LEDGE = 24.6, TOP = 34.7;
/** The five openings of the bell storey, in Z: two lunettes over small arches and the great middle arch. */
const OPEN = { n: [-32.5, -24.2, -28.1], m: [-24.2, -16.7, -20.4], s: [-16.7, -8.6, -12.6] };

function belfry(out, detail) {
  const near = detail > 1, n = detail === 3 ? 14 : 6;
  const W = facade([LOW[0], 0], [0, 1]), E = facade([LOW[2], 0], [0, -1]);
  abox(out, 'stone', [LOW[0], B0, LOW[1]], [LOW[2], LEDGE - 0.4, LOW[3]], WHITE, { bottom: false });
  course(out, LOW, LEDGE - 0.9, LEDGE - 0.35, detail > 1 ? 0.22 : 0.3);
  if (detail === 1) course(out, LOW, LEDGE - 0.35, LEDGE, 0.5, GREEN, 'roof');
  if (near) {
    course(out, LOW, LEDGE - 0.35, LEDGE - 0.12, 0.45);
    course(out, LOW, LEDGE - 0.12, LEDGE, 0.6, GREEN, 'roof');
  } else abox(out, 'stone', [HIGH[0], LEDGE - 0.4, HIGH[1]], [HIGH[2], TOP, HIGH[3]], WHITE);
  // Bell storey, west and east.
  for (const [side, X, s] of [['w', HIGH[0], 1], ['e', HIGH[2], -1]]) {
    const F = facade([X, 0], [0, s]);
    for (const k of ['n', 'm', 's']) {
      const [a, b, m] = OPEN[k], [u0, u1, u] = s > 0 ? [a, b, m] : [-b, -a, -m];
      const big = { u, hw: 2.9, sill: side === 'e' ? 25.2 : 26.4, spring: 30.2 }, moon = { u, hw: 2.1, sill: 30.8, spring: 31.65 }, small = { u, hw: 0.92, sill: 26.45, spring: 28.75 };
      if (!near) {
        const e = detail ? 6 : 3;
        for (const o of k === 'm' ? [big] : [moon, ...(detail ? [small] : [])]) archPane(out, 'paint', F, o.u, o.sill, o.hw, o.spring, o.hw, e, 0.14, DARK);
        continue;
      }
      if (k === 'm') {
        archWall(out, F, u0, u1, LEDGE - 0.4, TOP, big, 3.2, n + 2);
        bell(out, F, u, 27.2, -1.9, side === 'e' ? 1.75 : 1.3, side === 'e' ? 3.1 : 2.3, detail);
      } else {
        archWall(out, F, u0, u1, 30.1, TOP, moon, 2, n);
        archWall(out, F, u0, u1, LEDGE - 0.4, 30.1, small, 1.6, n);
        if (detail === 3) bell(out, F, u, 27.3, -0.85, 0.5, 0.95, 2);
      }
      if (detail < 3) continue;
      if (k !== 'm') archivolt(out, 'stone', F, u, small.spring, archPts(0.92, 0.92, n), archPts(1.27, 1.27, n), 0.14, 0, PALE);
      const o = k === 'm' ? big : small;
      strip(out, 'paint', F, u - o.hw, u + o.hw, o.sill + 0.95, o.sill + 1.05, -0.3, -0.18, DARK, true);
      strip(out, 'paint', F, u - o.hw, u + o.hw, o.sill + 0.05, o.sill + 0.95, -0.28, -0.22, BRONZE);
      // String at half the height of the small arches, broken by the openings.
      for (const [p, q] of [[u0, u - o.hw - 0.1], [u + o.hw + 0.1, u1]]) fbox(out, 'stone', F, p, q, 27.7, 27.95, -0.1, 0.15, PALE, { bottom: true });
      if (side === 'e') continue;
      // Pairs of blind keel gables at the foot, with round eyes in the outer pairs, under a flat arch.
      for (const g of { n: [-29.7, -26.9], m: [-21.8, -19.2], s: [-14.1, -11.2] }[k]) {
        archivolt(out, 'stone', F, g, 24.75, archPts(0.9, 1.15, 8, 0.6), archPts(1.12, 1.5, 8, 0.6), 0.16, 0, PALE, true);
        if (k === 'm') archPane(out, 'stone', F, g, 24.95, 0.22, 25.3, 0.22, 4, 0.05, SHADE);
        else for (const [r, d, col] of [[0.36, 0.06, PALE], [0.24, 0.1, DARK]]) disc(out, F, g, 25.2, r, d, col);
      }
      const v = { n: -28.3, m: -20.5, s: -12.65 }[k];
      archivolt(out, 'stone', F, v, 24.95, archPts(2.55, 1.25, 12), archPts(2.75, 1.45, 12), 0.12, 0, PALE);
    }
  }
  if (near) for (const [z, s] of [[HIGH[3], 1], [HIGH[1], -1]]) {
    const F = facade([0, z], [s, 0]);
    pane(out, 'stone', F, s > 0 ? HIGH[0] : -HIGH[2], s > 0 ? HIGH[2] : -HIGH[0], LEDGE - 0.4, TOP, 0, WHITE);
  }
  // Eaves and the low sheet roof with its white pedestals; the gallery before the east arches.
  course(out, HIGH, TOP - 0.05, TOP + 0.2, near ? 0.35 : 0.2);
  if (!near) hip(out, 'roof', [HIGH[0] - 0.4, HIGH[1] - 0.4, HIGH[2] + 0.4, HIGH[3] + 0.4], [-3.4, -25.2, 2.6, -16], TOP + 0.21, TOP + 1, SHEET);
  if (near) {
    course(out, HIGH, TOP + 0.2, TOP + 0.32, 0.5, GREEN, 'roof');
    hip(out, 'roof', [HIGH[0] - 0.4, HIGH[1] - 0.4, HIGH[2] + 0.4, HIGH[3] + 0.4], [-3.4, -25.2, 2.6, -16], TOP + 0.32, TOP + 1, SHEET);
    for (const [x, z] of [[-6.4, -31.9], [5.4, -31.9], [-6.4, -9.2], [5.4, -9.2], [-6.4, -24.4], [5.4, -24.4], [-6.4, -16.6], [5.4, -16.6]]) abox(out, 'stone', [x - 0.42, TOP + 0.2, z - 0.42], [x + 0.42, TOP + 1.15, z + 0.42], PALE);
    for (const z of [-32.6, -24.4, -16.7, -9]) abox(out, 'stone', [6.2, LEDGE - 0.05, z - 0.4], [6.95, LEDGE + 1.25, z + 0.4], PALE);
    if (detail === 3) for (const [a, b] of [[-32.2, -24.8], [-24, -17.1], [-16.3, -9.4]]) {
      strip(out, 'paint', E, -b, -a, LEDGE + 1, LEDGE + 1.1, -0.45, -0.35, DARK, true);
      strip(out, 'paint', E, -b, -a, LEDGE + 0.05, LEDGE + 1, -0.42, -0.38, BRONZE);
    }
  }
  drum(out, detail);
  if (!detail) return;

  // Windows: the east front in four rows, the square front above the porch.
  for (const z of [-20, -24]) win(out, E, -z, 1.6, 4.3, 1.4, detail);
  for (const z of [-13.8, -20, -24, -30.1]) win(out, E, -z, 7.8, 10.4, 1.3, detail);
  for (const z of [-13.8, -20, -24, -30.1]) aedicule(out, E, -z, 13.9, 16.1, 1.25, detail, z === -20 || z === -24);
  for (const z of [-13.8, -20, -24, -30.1]) win(out, E, -z, 19.6, 21.8, 0.9, detail, { blind: z === -20 || z === -24 });
  for (const z of [-13.8, -30.1]) {
    pane(out, 'paint', E, -z - 0.65, -z + 0.65, 0.2, 2.5, 0.12, WOOD);
    archPane(out, 'paint', E, -z, 3, 0.75, 3.05, 0.75, near ? 6 : 3, 0.12, DARK);
    if (near) archivolt(out, 'stone', E, -z, 3.05, archPts(0.75, 0.75, 6), archPts(1.1, 1.1, 6), 0.24, 0, PALE, true);
  }
  for (const z of [-29.2, -11.8]) aedicule(out, W, z, 15.6, 17.4, 1.2, detail, true);
  for (const z of [-29.2, -11.8]) win(out, W, z, 20.4, 22.4, 0.9, detail);
  win(out, W, -11.8, 8, 10.6, 1.3, detail);
  if (!near) return;
  for (const z of [-22.2, -18.8]) win(out, W, z, 20, 21.9, 0.9, detail, { blind: true });
  for (const z of [-22.8, -20.6, -18.4]) win(out, W, z, 15.3, 16.7, 0.8, detail, { blind: z !== -20.6 });
  fbox(out, 'stone', W, -24, -17.2, 17.1, 17.7, -0.1, 0.4, PALE, { bottom: true });
  pediment(out, W, -20.6, 17.7, 3.6, 1.4, 0.45);
  for (const y of [6.4, 12.9]) course(out, LOW, y, y + 0.4, 0.24);
  course(out, LOW, B0, 0.9, 0.18, PLINTH);
  for (const z of [-8.6, -17.1, -26.6, -32.8]) quoins(out, E, -z, 0.95, 0.9, LEDGE - 1, detail);
  for (const z of [-8.6, -15.2, -25.8, -32.5]) quoins(out, W, z, 0.95, z === -8.6 ? 0.9 : 15, LEDGE - 1, detail);
}

function drum(out, detail) {
  const c = [-0.35, -20.7], sides = pick(detail, 8, 14, 24, 40), near = detail > 1, fine = detail === 3;
  const y0 = TOP - 0.1, R = 4.05;
  if (near) {
    lathe(out, 'stone', c, [[y0, 4.42, 4.42], [38.6, 4.42, 4.42]], sides, WHITE);
    lathe(out, 'stone', c, [[38.45, 4.4, 4.4], [38.6, 4.86, 4.86], [38.8, 4.9, 4.9]], 24, PALE);
    lathe(out, 'roof', c, [[38.8, 4.94, 4.94], [38.88, 4.94, 4.94], [39.05, 4.35, 4.35]], 24, ROOF);
    lathe(out, 'stone', c, [[38.9, 4.34, 4.34], [41.5, 4.34, 4.34], [41.6, R, R], [47.3, R, R], [47.35, 4.16, 4.16], [47.6, 4.16, 4.16], [47.65, R, R], [49.3, R, R], [49.4, 4.22, 4.22], [49.9, 4.36, 4.36]], sides, WHITE);
    lathe(out, 'gold', c, [[49.85, 4.3, 4.3], [49.92, 4.6, 4.6], [50.02, 4.6, 4.6], [50.35, 3.84, 3.84]], sides, GOLD);
    // Two rows of ringed half columns, the upper one under a crown of pointed gables.
    const k = 24;
    for (const [r, a, b, up] of [[4.42, y0, 38.5, 0], [4.34, 39, 41.5, 1]]) for (let i = 0; i < k; i++) {
      const F = faceR(c, (i / k) * TAU, r), G = faceR(c, ((i + 0.5) / k) * TAU, r), p = F.P(0, 0, 0), m = (a + b) / 2;
      lathe(out, 'stone', [p[0], p[2]], fine ? [[a, 0.24, 0.24], [m - 0.12, 0.24, 0.24], [m - 0.08, 0.33, 0.33], [m + 0.08, 0.33, 0.33], [m + 0.12, 0.24, 0.24], [b - 0.2, 0.24, 0.24], [b - 0.15, 0.32, 0.32], [b, 0.32, 0.32]] : [[a, 0.26, 0.26], [b, 0.26, 0.26]], fine ? 8 : 5, PALE);
      if (up) {
        const hw = (Math.PI * 4.68) / k, [q, w, t] = [[-hw, b], [hw, b], [0, b + 0.95]].map(([u, y]) => G.P(u, y, 0.36));
        const [qb, wb, tb] = [[-hw * 0.86, b + 0.05], [hw * 0.86, b + 0.05], [0, b + 0.95]].map(([u, y]) => G.P(u, y, -0.32));
        tri(out, 'stone', q, w, t, PALE);
        if (fine) archivolt(out, 'roof', G, 0, b, [[-hw + 0.13, 0.02], [0, 0.78], [hw - 0.13, 0.02]], [[-hw, 0], [0, 0.97], [hw, 0]], 0.42, 0.36, GREEN);
        quad4(out, 'roof', q, t, tb, qb, GREEN);
        quad4(out, 'roof', t, w, wb, tb, GREEN);
        quad4(out, 'stone', w, q, G.P(-hw * 0.95, b, 0), G.P(hw * 0.95, b, 0), SHADE);
      }
      if (fine) win(out, G, 0, up ? 39.6 : 36.2, up ? 40.7 : 37.6, up ? 0.4 : 0.44, 2, { blind: up || i % 3 !== 1 });
      else if (!up && i % 3 === 1) pane(out, 'paint', G, -0.22, 0.22, 36.2, 37.6, 0.06, DARK);
    }
    for (let i = 0; i < 8; i++) {
      const F = faceR(c, ((i + 0.5) / 8) * TAU, R);
      win(out, F, 0, 44.4, 45.8, 0.55, detail, { d: 0.02, frame: 0.2 });
      if (fine) fbox(out, 'stone', F, -0.62, 0.62, 46.1, 46.35, -0.1, 0.24, PALE, { bottom: true });
    }
  } else {
    lathe(out, 'stone', c, detail ? [[y0, 4.72, 4.72], [38.5, 4.72, 4.72], [38.8, 4.9, 4.9], [39, 4.65, 4.65], [41.5, 4.65, 4.65], [42.3, R, R], [49.4, R, R], [49.9, 4.4, 4.4]] : [[y0, 4.7, 4.7], [41.6, 4.65, 4.65], [42.3, R, R], [49.9, 4.2, 4.2]], sides, WHITE);
    if (detail) for (let i = 0; i < 8; i++) pane(out, 'paint', faceR(c, ((i + 0.5) / 8) * TAU, R), -0.3, 0.3, 44.4, 45.8, 0.06, DARK);
  }
  dome(out, c, pick(detail, [[49.9, 4.45], [51.8, 4.22], [53.4, 3.35], [55, 0.8], [58.2, 0.2]], [[49.9, 4.5], [50.6, 4], [51.8, 4.22], [53, 3.76], [54, 2.36], [54.9, 0.95], [55.8, 0.45], [58.2, 0.2]], [[50.3, 3.85], [51, 4.13], [51.8, 4.22], [52.6, 4], [53.2, 3.58], [53.8, 2.78], [54.4, 1.64], [54.9, 0.97], [55.6, 0.53], [57, 0.25], [58.2, 0.12]],
    [[50.3, 3.84], [50.65, 4], [51.1, 4.15], [51.6, 4.22], [52.1, 4.18], [52.55, 4.02], [53, 3.76], [53.4, 3.36], [53.75, 2.86], [54.05, 2.27], [54.35, 1.72], [54.65, 1.25], [55, 0.87], [55.5, 0.56], [56.1, 0.41], [57.05, 0.25], [58.2, 0.12]]), sides);
  if (near) lathe(out, 'gold', c, [[57.95, 0.13, 0.13], [58.15, 0.31, 0.31], [58.4, 0.38, 0.38], [58.65, 0.31, 0.31], [58.85, 0.1, 0.1]], fine ? 12 : 8, GOLD);
  kreuz(out, c, near ? 58.75 : 58.2, 62.9, detail);
}

const BAY = [-7.5, -41, 1.3, -32.6], NOOK = [-6.9, -45.7, 0.5, -40.9], BAY_TOP = 32.5, NOOK_TOP = 30.7;

function annexe(out, detail) {
  const near = detail > 1, n = detail === 3 ? 12 : 5;
  const W = facade([BAY[0], 0], [0, 1]), E = facade([BAY[2], 0], [0, -1]);
  const NW = facade([NOOK[0], 0], [0, 1]), NN = facade([0, NOOK[1]], [-1, 0]), NE = facade([NOOK[2], 0], [0, -1]);
  abox(out, 'stone', [NOOK[0], B0, NOOK[1]], [NOOK[2], NOOK_TOP, NOOK[3]], WHITE, { bottom: false });
  course(out, NOOK, NOOK_TOP - 0.1, NOOK_TOP + 0.2, 0.25);
  const high = { hw: 1.7, sill: 24.8, spring: 29.1 };
  if (near) {
    course(out, NOOK, NOOK_TOP + 0.2, NOOK_TOP + 0.32, 0.4, GREEN, 'roof');
    hip(out, 'roof', [NOOK[0] - 0.3, NOOK[1] - 0.3, NOOK[2] + 0.3, NOOK[3]], [NOOK[0] + 1.5, NOOK[3] - 0.7, NOOK[2] - 1.5, NOOK[3]], NOOK_TOP + 0.32, NOOK_TOP + 1.2, SHEET);
    abox(out, 'stone', [BAY[0], B0, BAY[1]], [BAY[2], LEDGE, BAY[3]], WHITE, { bottom: false });
    archWall(out, W, BAY[1], BAY[3], LEDGE, BAY_TOP, { ...high, u: -36.8 }, 2.6, n);
    archWall(out, E, -BAY[3], -BAY[1], LEDGE, BAY_TOP, { ...high, u: 36.9 }, 2.6, n);
    for (const [z, s] of [[BAY[1], -1], [BAY[3], 1]]) pane(out, 'stone', facade([0, z], [s, 0]), s > 0 ? BAY[0] : -BAY[2], s > 0 ? BAY[2] : -BAY[0], LEDGE, BAY_TOP, 0, WHITE);
  } else {
    abox(out, 'stone', [BAY[0], B0, BAY[1]], [BAY[2], BAY_TOP, BAY[3]], WHITE, { bottom: false });
    for (const [F, u] of [[W, -36.8], [E, 36.9]]) archPane(out, 'paint', F, u, high.sill, high.hw, high.spring, high.hw, detail ? 5 : 2, 0.14, DARK);
  }
  course(out, BAY, BAY_TOP - 0.05, BAY_TOP + 0.3, near ? 0.35 : 0.3);
  if (!near) for (const [b, y] of [[BAY, BAY_TOP + 0.31], [NOOK, NOOK_TOP + 0.21]]) quad4(out, 'roof', [b[0] - 0.4, y, b[3] + 0.4], [b[2] + 0.4, y, b[3] + 0.4], [b[2] + 0.4, y, b[1] - 0.4], [b[0] - 0.4, y, b[1] - 0.4], SHEET);
  if (near) course(out, BAY, BAY_TOP + 0.3, BAY_TOP + 0.42, 0.5, GREEN, 'roof');
  if (detail) for (const b of [BAY, NOOK]) {
    course(out, b, LEDGE - 0.6, LEDGE - 0.12, 0.3);
    if (near) course(out, b, LEDGE - 0.12, LEDGE, 0.45, GREEN, 'roof');
  }

  // Parapet with little piers, tower room with gables on four sides, corner turrets, the tiled tent.
  const c = [-3.1, -36.75], y = 34.1, h = 2.95, p0 = BAY_TOP + 0.35;
  if (near) {
    hip(out, 'roof', [BAY[0] - 0.4, BAY[1] - 0.4, BAY[2] + 0.4, BAY[3] + 0.4], [c[0] - 3.6, c[1] - 3.6, c[0] + 3.6, c[1] + 3.6], p0 + 0.05, p0 + 0.3, SHEET);
    abox(out, 'stone', [c[0] - 3.5, p0, c[1] - 3.5], [c[0] + 3.5, y - 0.1, c[1] + 3.5], WHITE);
    abox(out, 'roof', [c[0] - 3.85, y - 0.14, c[1] - 3.85], [c[0] + 3.85, y, c[1] + 3.85], ROOF, { bottom: true });
    if (detail === 3) for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, F = facade([c[0] + 3.5 * Math.cos(a), c[1] + 3.5 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      for (let j = 0; j < 6; j++) fbox(out, 'stone', F, -3.1 + j * 1.24 - 0.2, -3.1 + j * 1.24 + 0.2, p0, y - 0.14, -0.05, 0.18, PALE);
    }
  } else if (detail) abox(out, 'stone', [c[0] - 3.6, p0, c[1] - 3.6], [c[0] + 3.6, y, c[1] + 3.6], WHITE);
  abox(out, 'stone', [c[0] - h, detail ? y - 0.1 : BAY_TOP, c[1] - h], [c[0] + h, y + 2.8, c[1] + h], WHITE);
  const spike = (x, z, r, a, b, t, star) => {
    abox(out, 'stone', [x - r, a, z - r], [x + r, b, z + r], PALE);
    if (detail === 3) abox(out, 'stone', [x - r - 0.12, b - 0.22, z - r - 0.12], [x + r + 0.12, b, z + r + 0.12], PALE, { bottom: true });
    hip(out, 'stone', [x - r * 0.8, z - r * 0.8, x + r * 0.8, z + r * 0.8], [x - 0.05, z - 0.05, x + 0.05, z + 0.05], b, t, WHITE);
    if (star && near) for (const o of detail === 3 ? [0, 1] : [0]) {
      const q = (j) => [x + (o ? 0 : 0.3 * Math.cos((j * TAU) / 4)), t + 0.22 + 0.3 * Math.sin((j * TAU) / 4), z + (o ? 0.3 * Math.cos((j * TAU) / 4) : 0)];
      quad4(out, 'gold', q(0), q(1), q(2), q(3), GOLD);
      quad4(out, 'gold', q(3), q(2), q(1), q(0), GOLD);
    }
  };
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    spike(c[0] + s * 3.15, c[1] + t * 3.15, detail ? 0.6 : 0.65, detail ? y - 0.1 : BAY_TOP, y + 2.9, y + 6.7, true);
    // Four small pinnacles stand round each corner turret.
    if (detail === 3) for (const [a, b] of [[0.55, 0.55], [0.55, -0.55], [-0.55, 0.55], [-0.55, -0.55]]) hip(out, 'stone', [c[0] + s * 3.15 + a - 0.16, c[1] + t * 3.15 + b - 0.16, c[0] + s * 3.15 + a + 0.16, c[1] + t * 3.15 + b + 0.16], [c[0] + s * 3.15 + a * 0.9 - 0.02, c[1] + t * 3.15 + b * 0.9 - 0.02, c[0] + s * 3.15 + a * 0.9 + 0.02, c[1] + t * 3.15 + b * 0.9 + 0.02], y + 2.85, y + 4.5, PALE);
  }
  if (detail) for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, F = facade([c[0] + h * Math.cos(a), c[1] + h * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    if (near) {
      tri(out, 'stone', F.P(-2.3, y + 2.8, 0.12), F.P(2.3, y + 2.8, 0.12), F.P(0, y + 3.75, 0.12), WHITE);
      quad4(out, 'roof', F.P(-2.3, y + 2.82, 0.22), F.P(0, y + 3.8, 0.22), F.P(0, y + 3.8, -2.6), F.P(-2.3, y + 2.82, -2.6), GREEN);
      quad4(out, 'roof', F.P(0, y + 3.8, 0.22), F.P(2.3, y + 2.82, 0.22), F.P(2.3, y + 2.82, -2.6), F.P(0, y + 3.8, -2.6), GREEN);
      for (const u of [-1.5, 1.5]) { const p = F.P(u, 0, -0.35); spike(p[0], p[2], 0.24, y + 2.9, y + 4.1, y + 5.8, false); }
      fbox(out, 'stone', F, -2.75, 2.75, y + 2.5, y + 2.8, -0.1, 0.24, PALE, { bottom: true });
      if (detail === 3) for (const u of [-1.7, 1.7]) fbox(out, 'stone', F, u - 0.2, u + 0.2, y, y + 2.5, -0.05, 0.18, PALE);
    }
    win(out, F, 0, y + 0.15, y + 1.75, 0.75, detail);
  }
  if (near) {
    octa(out, 'roof', c, [[y + 2.8, 2.6], [y + 3.6, 2.28], [y + 9, 0.77]], TILE);
    if (detail === 3) for (let i = 0; i < 8; i++) {
      const F = face8(c, i, 0);
      for (const s of [-1, 1]) quad4(out, 'roof', ...((q) => (s > 0 ? q : q.reverse()))([[y + 3.6, 2.32, 0.74], [y + 3.6, 2.32, 1], [y + 9, 0.81, 1], [y + 9, 0.81, 0.74]].map(([v, a, k]) => F.P(s * a * T8 * k, v, a))), TILE_B);
    }
    lathe(out, 'roof', c, [[y + 8.9, 0.75, 0.75], [y + 9, 1.12, 1.12], [y + 9.12, 1.12, 1.12], [y + 9.25, 0.6, 0.6]], detail === 3 ? 16 : 10, ROOF);
    lathe(out, 'stone', c, [[y + 9.15, 0.62, 0.62], [y + 10, 0.48, 0.48], [y + 10.6, 0.46, 0.46], [y + 10.7, 0.62, 0.62], [y + 10.8, 0.62, 0.62]], detail === 3 ? 14 : 8, PALE);
    lathe(out, 'gold', c, [[y + 10.78, 0.68, 0.68], [y + 11, 0.62, 0.62], [y + 11.2, 0.42, 0.42], [y + 11.4, 0.14, 0.14], [y + 11.6, 0.1, 0.1], [y + 11.75, 0.2, 0.2], [y + 11.9, 0.06, 0.06]], detail === 3 ? 14 : 8, GOLD, { capBottom: true });
  } else octa(out, 'roof', c, detail ? [[y + 2.8, 2.6], [y + 3.6, 2.28], [y + 9, 0.85], [y + 11.4, 0.3]] : [[y + 2.8, 2.6], [y + 11, 0.01]], TILE);
  kreuz(out, c, y + 11.2, 48.1, detail);
  if (!detail) return;

  const moon = (F, u) => {
    archPane(out, 'paint', F, u, 28.4, 1.4, 28.45, 1.35, near ? n : 4, 0.1, DARK);
    if (near) archivolt(out, 'stone', F, u, 28.45, archPts(1.4, 1.35, n), archPts(1.75, 1.75, n), 0.26, 0, PALE, true);
  };
  for (const [F, u] of [[NW, -43.4], [NN, 3.2], [NE, 43.4]]) {
    moon(F, u);
    win(out, F, u, 25.6, 27.1, 0.7, detail, { sill: false });
    win(out, F, u, 19.6, 21.6, 0.9, detail);
    if (F === NN) aedicule(out, F, u, 13.9, 16.3, 1.2, detail);
    else win(out, F, u, 14.2, 16.4, 1, detail);
    win(out, F, u, 7.9, 10.4, 1.05, detail);
    win(out, F, u, 1.8, 3.8, 1, detail, { blind: true });
  }
  win(out, W, -36.8, 19.4, 21.4, 0.9, detail);
  for (const y0 of [7.9, 13.9, 19.4]) win(out, E, 37.2, y0, y0 + 2.3, 0.95, detail);
  if (!near) return;
  for (const y0 of [6.4, 12.9]) for (const b of [BAY, NOOK]) course(out, b, y0, y0 + 0.4, 0.24);
  for (const b of [BAY, NOOK]) course(out, b, B0, 1.4, 0.18, PLINTH);
  for (const [F, u] of [[NW, -45.2], [NN, 6.4], [NN, 0], [NE, 45.2]]) quoins(out, F, u, 0.9, 1.4, LEDGE - 0.6, detail);
  for (const [F, a, b] of [[W, -40.4, -33.2], [E, 33.2, 40.4]]) for (const u of [a, b]) {
    quoins(out, F, u, 0.95, F === W ? 15 : 1.4, LEDGE - 0.6, detail);
    quoins(out, F, u, 0.95, LEDGE, BAY_TOP - 0.1, detail);
  }
  course(out, NOOK, 27.95, 28.2, 0.16);
  for (const [F, u] of [[W, -36.8], [E, 36.9]]) {
    const s = 29.1;
    archivolt(out, 'stone', F, u, s, archPts(1.7, 1.7, n), archPts(2.15, 2.15, n), 0.24, 0, PALE, true);
    for (const t of [-1, 1]) {
      fbox(out, 'stone', F, u + t * 2.05 - 0.35, u + t * 2.05 + 0.35, LEDGE, s, -0.05, 0.24, PALE);
      fbox(out, 'stone', F, u + t * 2.1 - 0.55, u + t * 2.1 + 0.55, s - 0.4, s, -0.05, 0.42, PALE, { bottom: true });
      if (detail === 3) disc(out, F, u + t * 2.75, 31.3, 0.45, 0.12, PALE);
    }
    strip(out, 'paint', F, u - 1.7, u + 1.7, LEDGE + 1.2, LEDGE + 1.32, -0.3, -0.18, DARK, true);
    strip(out, 'paint', F, u - 1.7, u + 1.7, LEDGE + 0.3, LEDGE + 1.2, -0.28, -0.22, BRONZE);
  }
}

const PORCH = [-13.05, -39, -6.9, -15.6];
/** Porch before the belfry, the long stair to its roof, and the low terrace with its steps. */
function porch(out, detail) {
  const [x0, z0, x1, z1] = PORCH, near = detail > 1, n = pick(detail, 3, 4, 8, 16);
  const W = facade([x0, 0], [0, 1]), N = facade([0, z0], [-1, 0]);
  const arches = [{ u: -35.2, hw: 1.9, spring: 10.3 }, { u: -27.3, hw: 4.3, spring: 9.6, rise: 2.7 }, { u: -19.4, hw: 1.9, spring: 10.3 }];
  if (!detail) abox(out, 'stone', [x0, B0, z0], [x1, 15, z1], WHITE, { bottom: false });
  if (detail === 1) for (const a of arches) archPane(out, 'paint', W, a.u, 1, a.hw, a.spring, a.rise ?? a.hw, n, 0.14, SHADE);
  if (detail === 1) abox(out, 'stone', [x0, B0, z0], [x1, 15, z1], WHITE, { bottom: false });
  if (near) {
    const t = 1.5, cuts = [z0, -32.4, -22.2, z1], I = facade([x0 + t, 0], [0, -1]), J = facade([0, z0 + t], [1, 0]);
    abox(out, 'stone', [x0 - 0.1, B0, z0 - 0.1], [x1, 0.7, z1], PLINTH, { bottom: false });
    arches.forEach((a, i) => {
      const o = { sill: 1.9, ...a };
      archWall(out, W, cuts[i], cuts[i + 1], 0.6, 13.1, o, t, n, WHITE, true);
      archWall(out, I, -cuts[i + 1], -cuts[i], 0.6, 13.1, { ...o, u: -o.u }, 0, n);
      if (detail === 3) archivolt(out, 'stone', W, a.u, a.spring, archPts(a.hw, a.rise ?? a.hw, n), archPts(a.hw + 0.4, (a.rise ?? a.hw) + 0.4, n), 0.14, 0, PALE);
    });
    const door = { u: 10.1, hw: 1.9, sill: 0.7, spring: 10.3 };
    archWall(out, N, -x1, -x0, 0.7, 13.1, door, t, n, WHITE, true);
    archWall(out, J, x0 + t, x1, 0.7, 13.1, { ...door, u: -10.1 }, 0, n);
    abox(out, 'stone', [x0, 13, z0], [x1, 13.9, z1], WHITE, { bottom: true });
    abox(out, 'stone', [x0 - 0.35, 13.5, z0 - 0.35], [x1, 13.9, z1 + 0.1], PALE, { bottom: true });
    // Parapet with panels; the inner wall with its doors and windows.
    fbox(out, 'stone', W, z0, z1, 13.9, 15.1, -0.4, 0, WHITE);
    fbox(out, 'stone', N, -x1, -x0 - 0.4, 13.9, 15.1, -0.4, 0, WHITE);
    fbox(out, 'stone', W, z0 - 0.1, z1 + 0.05, 15.1, 15.3, -0.5, 0.12, PALE, { bottom: true });
    fbox(out, 'stone', N, -x1, -x0, 15.1, 15.3, -0.5, 0.12, PALE, { bottom: true });
    for (const u of [-38.05, -32.4, -22.2, -16.6]) {
      fbox(out, 'stone', W, u - (u < -38 || u > -17 ? 0.8 : 0.6), u + (u < -38 || u > -17 ? 0.8 : 0.6), 0.7, 13.4, -0.1, 0.22, WHITE);
      if (detail === 3) for (const y of [1.8, 6.2, 10]) fbox(out, 'stone', W, u - 0.95, u + 0.95, y, y + 0.35, -0.05, 0.36, PALE, { bottom: true });
    }
    if (detail === 3) for (let i = 0; i < 9; i++) strip(out, 'stone', W, -38.6 + i * 2.55, -36.6 + i * 2.55, 14.15, 14.85, 0, 0.09, PALE, true);
    const B = facade([LOW[0], 0], [0, 1]), D = facade([BAY[0], 0], [0, 1]);
    archPane(out, 'paint', B, -22.6, 0.7, 0.95, 2.5, 0.95, n, 0.14, WOOD);
    archivolt(out, 'stone', B, -22.6, 2.5, archPts(0.95, 0.95, n), archPts(1.5, 1.5, n), 0.3, 0, PLINTH, true);
    for (const s of [-1, 1]) fbox(out, 'stone', B, -22.6 + s * 1.22 - 0.27, -22.6 + s * 1.22 + 0.27, 0.6, 2.5, 0, 0.3, PLINTH);
    for (const z of [-30, -26, -18.6]) win(out, B, z, 8, 10.3, 1.2, detail);
    pane(out, 'paint', D, -36.4, -35.2, 0.7, 3, 0.12, WOOD);
    for (const [k, y] of [[0, 0.7], [1, 0.35]]) abox(out, 'stone', [-11.9, B0, z0 - 0.1 - (k + 1) * 0.9], [-7.6, y, z0 - 0.05 - k * 0.9], PLINTH, { bottom: false });
  }
  // The long stair down along the belfry towards the tower.
  const flight = (z) => lerp(14, 4.3, (z + 15.6) / 10.7);
  if (detail < 3) prismX(out, 'stone', [[-15.7, B0], [-4.9, B0], [-4.9, 4.3], [-15.7, 14.09]], -12.1, x1, SHADE);
  else for (let i = 0; i < 40; i++) abox(out, 'stone', [-12.1, B0, -15.6 + i * 0.2675], [x1, 13.9 - i * 0.2425, -15.6 + (i + 1) * 0.2675 + 0.02], SHADE, { bottom: false });
  prismX(out, 'stone', [[-15.6, B0], [-4.7, B0], [-4.7, 5.4], [-5.6, 5.4], [-15.6, 15.1]], x0, -12.05, WHITE);
  if (near) {
    prismX(out, 'stone', [[-15.6, 15.05], [-15.6, 15.3], [-5.5, 5.6], [-4.6, 5.6], [-4.6, 5.35], [-5.6, 5.35]], x0 - 0.12, -11.95, PALE);
    const V = facade([x0, 0], [0, 1]);
    if (detail === 3) for (let i = 0; i < 4; i++) {
      const [a, b] = [-15 + i * 2.35, -13.1 + i * 2.35];
      quad4(out, 'stone', V.P(a, flight(a) - 2.2, 0.1), V.P(b, flight(b) - 2.2, 0.1), V.P(b, flight(b) - 0.2, 0.1), V.P(a, flight(a) - 0.2, 0.1), PALE);
    }
    win(out, V, -13.6, 5.4, 6.7, 0.7, 2);
  }
  // Terrace, its parapet, the second flight to the north and the landing at its foot.
  abox(out, 'stone', [-20.1, B0, -9.2], [x0, 4.3, -1.6], WHITE, { bottom: false });
  abox(out, 'stone', [x0 - 0.1, B0, -4.9], [-7.35, 4.3, -1.6], WHITE, { bottom: false });
  if (!detail) return;
  abox(out, 'stone', [-20.1, 4.2, -9.2], [-19.6, 5.4, -1.6], WHITE);
  abox(out, 'stone', [-19.6, 4.2, -2.1], [-7.5, 5.4, -1.6], WHITE);
  prismX(out, 'stone', [[-9.1, B0], [-9.1, 5.4], [-12, 2.3], [-12, B0]], -19.6, -19.1, WHITE);
  if (detail < 3) prismX(out, 'stone', [[-9.1, B0], [-9.1, 4.3], [-12, 1], [-12, B0]], -19.15, x0, SHADE);
  else for (let i = 0; i < 14; i++) abox(out, 'stone', [-19.15, B0, -9.1 - (i + 1) * 0.215], [x0, 4.06 - i * 0.235, -9.08 - i * 0.215], SHADE, { bottom: false });
  abox(out, 'stone', [-19.6, B0, -15.7], [x0, 1, -11.95], PLINTH, { bottom: false });
  abox(out, 'stone', [-19.6, B0, -16.4], [x0, 2.3, -15.65], PLINTH, { bottom: false });
  abox(out, 'stone', [-20.6, B0, -15], [-19.55, 0.5, -12.4], PLINTH, { bottom: false });
  if (!near) return;
  abox(out, 'stone', [-20.25, 5.4, -9.35], [-19.45, 5.6, -1.45], PALE, { bottom: true });
  abox(out, 'stone', [-19.45, 5.4, -2.25], [-7.55, 5.6, -1.45], PALE, { bottom: true });
  const Q = facade([-20.1, 0], [0, 1]);
  pane(out, 'paint', Q, -7.4, -6.2, 0.1, 2.2, 0.1, WOOD);
  fbox(out, 'stone', Q, -9.2, -1.6, B0, 0.6, -0.05, 0.12, PLINTH);
}

function build(out, detail) {
  tower(out, detail);
  belfry(out, detail);
  annexe(out, detail);
  porch(out, detail);
  // The bridge between the tower and the belfry at the height of the bells.
  if (detail > 1) abox(out, 'paint', [-0.6, 24.1, -8.4], [0.6, 24.35, -7], DARK, { bottom: true });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'paint', 'gold'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

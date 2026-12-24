/**
 * The Spasskaya Tower of the Moscow Kremlin and the wall on either side of it: the brick gate tower of
 * Pietro Antonio Solari (1491) with its barbican, and above it Bazhen Ogurtsov and Christopher Galloway's
 * crown of 1624-1625 in white stone: gallery of gablets, corner spirelets, the four clock faces, the open
 * belfry, the green tiled tent and the ruby star. The wall runs north-west to the Senate Tower and south,
 * past the little Tsar's Tower on its fat balusters, to the Alarm Tower; neither end tower is drawn here.
 *
 * Frame (footprint.json): the tower's axis is the origin, +Z faces Red Square and +X runs along the wall
 * towards the Senate Tower. Tiers, piers and pinnacles follow the building parts mapped in OpenStreetMap.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.42, metallic: 0.25 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const BRICK = rgb('b05c4c'),
  BRICK_D = rgb('8f4438'),
  BRICK_L = rgb('bd6a58'),
  WALK = rgb('9a8a7c'),
  WHITE = rgb('f1ece1'),
  SHADE = rgb('cfc8b9'),
  GREEN = rgb('4f8a6c'),
  GREEN_D = rgb('3c6b56'),
  TENT = rgb('5c9173'),
  GOLD = rgb('e0ac44'),
  RUBY = rgb('b5202b'),
  DARK = rgb('2b2826'),
  FACE = rgb('24262a');

const HX = 8.3, HZ = 7.6;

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
/** An ogee: a round body that turns up into a point. */
const FLICK = [[0, 1], [0.05, 0.93], [0.14, 0.85], [0.3, 0.77], [0.5, 0.68], [0.7, 0.55], [0.86, 0.38], [0.96, 0.2], [1, 0]];
function flick(hw, rise, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI), a = Math.min(1, Math.abs(c));
    let k = 0;
    while (k < FLICK.length - 2 && FLICK[k + 1][0] < a) k++;
    const t = (a - FLICK[k][0]) / (FLICK[k + 1][0] - FLICK[k][0]);
    return [hw * c, Math.max(0, rise * lerp(FLICK[k][1], FLICK[k + 1][1], t))];
  });
}

/** Frames of the four sides of a rectangle: front (Red Square), +X, back, -X. */
const sides = (hx, hz) => [facade([0, hz], [1, 0]), facade([hx, 0], [0, -1]), facade([0, -hz], [-1, 0]), facade([-hx, 0], [0, 1])];
const ringBox = (out, slot, hx, hz, y0, y1, color, bottom = true) => abox(out, slot, [-hx, y0, -hz], [hx, y1, hz], color, { bottom });

/** An open arch in a thin slab under an ogee gablet. */
function gablet(out, F, u, hw, spring, inner, outer, d0, d1, detail, { color = WHITE, top = GREEN, foot = 0.35 } = {}) {
  const n = pick(detail, 2, 4, 6, 10);
  const a = archPts(hw, inner, n), b = flick(hw + foot, outer, n);
  const p = (q, d) => F.P(u + q[0], spring + q[1], d);
  for (let i = 0; i < n; i++) {
    quad4(out, 'stone', p(a[i], d1), p(a[i + 1], d1), p(b[i + 1], d1), p(b[i], d1), color);
    quad4(out, 'stone', p(a[i + 1], d0), p(a[i], d0), p(b[i], d0), p(b[i + 1], d0), color);
    quad4(out, 'stone', p(a[i], d0), p(a[i + 1], d0), p(a[i + 1], d1), p(a[i], d1), SHADE);
    quad4(out, 'metal', p(b[i], d1), p(b[i + 1], d1), p(b[i + 1], d0), p(b[i], d0), top);
  }
}

/** Roof with an ogee section running from front to back (or side to side). */
function keelRoof(out, axis, hw, y, rise, a, b, n, color, ends) {
  const p = flick(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], q[0]] : [q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, 'metal', ...(axis === 'x' ? v.reverse() : v), color);
    for (const [k, s] of [[a, -1], [b, 1]]) {
      const t = [at([0, 0], k), at(p[i], k), at(p[i + 1], k)];
      const flip = (axis === 'x') === (s > 0);
      if (i && i < n - 1) tri(out, 'brick', ...(flip ? t : [t[0], t[2], t[1]]), ends);
      else tri(out, 'brick', ...(flip ? t : [t[0], t[2], t[1]]), ends);
    }
  }
}

const slit = (out, F, u, y0, y1, w, detail, d = 0.07) =>
  detail < 2 ? pane(out, 'paint', F, u - w / 2, u + w / 2, y0, y1, 0.13, DARK) : archPane(out, 'paint', F, u, y0, w / 2, y1 - w / 2, w / 2, detail === 3 ? 6 : 2, d, DARK);

/** A slender white pinnacle standing on (x, z). */
function pinnacle(out, [x, z], y0, y1, r, detail, vane = false) {
  const s = pick(detail, 3, 4, 6, 8), h = y1 - y0;
  if (detail < 2) lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r * 0.12, r * 0.12]], s, WHITE);
  else lathe(out, 'stone', [x, z], [[y0, r * 0.9, r * 0.9], [y0 + h * 0.08, r, r], [y0 + h * 0.12, r * 0.72, r * 0.72], [y0 + h * 0.9, r * 0.16, r * 0.16], [y1, r * 0.14, r * 0.14]], s, WHITE);
  if (vane && detail > 1) lathe(out, 'metal', [x, z], [[y1 - 0.05, 0.05, 0.05], [y1 + 0.12, 0.2, 0.2], [y1 + 0.3, 0.05, 0.05], [y1 + 0.95, 0.04, 0.04]], detail === 3 ? 6 : 4, GOLD);
}

/** Swallow-tailed merlons along a wall frame, from u0 to u1, standing at depth d0..d1. */
function merlons(out, F, u0, u1, pitch, w, y0, y1, d0, d1, detail) {
  if (detail === 0) return fbox(out, 'brick', F, u0, u1, y0 - 0.1, lerp(y0, y1, 0.72), d0, d1, BRICK);
  const p = detail === 1 ? pitch * 2.5 : pitch, W = detail === 1 ? w * 2.6 : w;
  const n = Math.max(1, Math.round((u1 - u0 + pitch - w) / p)), step = n > 1 ? (u1 - u0 - W) / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const a = u0 + i * step, b = a + W, c = (a + b) / 2, y = y0 - 0.05;
    if (detail === 1) {
      fbox(out, 'brick', F, a, b, y, y1, d0, d1, BRICK);
      continue;
    }
    const notch = y1 - w * 0.36;
    for (const [d, s] of [[d1, 1], [d0, -1]]) {
      const pts = [[b, y], [b, y1], [c, notch], [a, y1], [a, y]].map(([u, v]) => F.P(u, v, d));
      const o = F.P(c, y, d);
      for (let k = 0; k < 4; k++) tri(out, 'brick', o, ...(s > 0 ? [pts[k], pts[k + 1]] : [pts[k + 1], pts[k]]), BRICK);
    }
    quad4(out, 'brick', F.P(a, y, d0), F.P(a, y, d1), F.P(a, y1, d1), F.P(a, y1, d0), BRICK);
    quad4(out, 'brick', F.P(b, y, d1), F.P(b, y, d0), F.P(b, y1, d0), F.P(b, y1, d1), BRICK);
    quad4(out, 'stone', F.P(a, y1, d1), F.P(c, notch, d1), F.P(c, notch, d0), F.P(a, y1, d0), WHITE);
    quad4(out, 'stone', F.P(c, notch, d1), F.P(b, y1, d1), F.P(b, y1, d0), F.P(c, notch, d0), WHITE);
  }
}

/** One length of the Kremlin wall: outer face at d = 0, 4 m thick, blind arches on the inner side. */
function wallRun(out, F, G, u0, u1, L, detail, plinth) {
  fbox(out, 'brick', F, u0, u1, -6, 12, -4, 0, BRICK, { topColor: WALK });
  if (detail === 0) return merlons(out, F, u0, u1, 2.1, 1.5, 12, 14.5, -0.75, 0.02, 0);
  quad4(out, 'stone', F.P(u0, 12.06, -0.7), F.P(u1, 12.06, -0.7), F.P(u1, 12.06, -3.5), F.P(u0, 12.06, -3.5), WALK);
  merlons(out, F, u0 + 0.3, u1 - 0.3, 2.1, 1.5, 12, 14.5, -0.72, 0.02, detail);
  fbox(out, 'brick', F, u0, u1, 11.9, 12.7, -4, -3.6, BRICK);
  for (const [a, b, y] of plinth) fbox(out, 'stone', F, a, b, -6, y, -0.2, 0.16, WHITE);
  if (detail > 1) fbox(out, 'brick', F, u0, u1, 11.7, 12, -0.2, 0.14, BRICK_L, { bottom: true });
  // The inner side: a row of tall blind arches (G runs the other way, so u becomes L - u).
  const n = Math.max(1, Math.round((u1 - u0) / 7)), w = (u1 - u0) / n, m = pick(detail, 2, 3, 6, 10);
  for (let i = 0; i < n; i++) {
    const c = L - (u0 + (i + 0.5) * w);
    archPane(out, 'brick', G, c, -0.5, 2.3, 7.4, 2.3, m, detail === 1 ? 0.13 : 0.05, BRICK_D);
    if (detail < 2) continue;
    archivolt(out, 'brick', G, c, 7.4, archPts(2.3, 2.3, m), archPts(2.75, 2.75, m), 0.3, 0, BRICK_L, true);
    for (const s of [-1, 1]) fbox(out, 'brick', G, c + s * 2.9 - 0.6, c + s * 2.9 + 0.6, -1.5, 7.4, 0, 0.3, BRICK);
  }
  if (detail > 1) fbox(out, 'brick', G, L - u1, L - u0, 11, 11.4, -0.2, 0.25, BRICK_L, { bottom: true });
}

/** The small Tsar's Tower standing on the wall at u, centred 2 m behind its face. */
function tsarTower(out, F, u, detail) {
  const at = (a, d) => { const p = F.P(u + a, 0, d - 2); return [p[0], p[2]]; };
  const box = (slot, a, y0, y1, d, color, bottom = true) => fbox(out, slot, F, u - a, u + a, y0, y1, -2 - d, -2 + d, color, { bottom });
  box('brick', 2.4, -6, 15.1, 2.3, BRICK, false);
  const s = pick(detail, 4, 6, 10, 16);
  if (detail === 0) box('brick', 1.9, 15, 20, 1.9, BRICK, false);
  else {
    for (const y of [12.4, 14.7]) box('stone', 2.52, y, y + 0.4, 2.42, WHITE);
    for (const a of [-1, 1]) for (const d of [-1, 1]) {
      const c = at(a * 1.75, d * 1.65);
      lathe(out, 'brick', c, detail === 1 ? [[15.1, 0.6, 0.6], [18.1, 0.55, 0.55]] : [[15.1, 0.5, 0.5], [15.5, 0.5, 0.5], [16.1, 0.74, 0.74], [16.5, 0.78, 0.78], [17.1, 0.55, 0.55], [17.5, 0.5, 0.5], [18, 0.62, 0.62]], s, BRICK, { capTop: false });
      if (detail > 1) for (const y of [15.35, 17.35]) lathe(out, 'stone', c, [[y, 0.62, 0.62], [y + 0.25, 0.62, 0.62]], s, WHITE, { capTop: true, capBottom: true });
    }
    box('brick', 2.45, 18.6, 20.1, 2.35, BRICK);
    const Fs = [facade(at(0, 2.35), dir(F, 1)), facade(at(0, -2.35), dir(F, -1)), facade(at(2.45, 0), side(F, -1)), facade(at(-2.45, 0), side(F, 1))];
    for (const S of Fs) {
      for (const k of [-1, 1]) gablet(out, S, k * 0.62, 0.45, 18, 0.45, 0.75, -0.4, 0.06, Math.max(1, detail - 1), { foot: 0.17, top: WHITE });
      if (detail > 1) archivolt(out, 'stone', S, 0, 18.6, archPts(1.55, 1.3, 8, 0.2), archPts(1.8, 1.6, 8, 0.25), 0.14, 0, WHITE);
      if (detail === 3) lathe(out, 'stone', [S.P(0, 0, -0.2)[0], S.P(0, 0, -0.2)[2]], [[17.2, 0.05, 0.05], [17.5, 0.16, 0.16], [17.7, 0.1, 0.1], [18.05, 0.2, 0.2]], 6, WHITE);
    }
    for (const a of [-1, 1]) for (const d of [-1, 1]) {
      pinnacle(out, at(a * 2, d * 1.9), 20, 22.4, 0.42, detail, true);
    }
  }
  lathe(out, 'metal', at(0, 0), [[20, 2.55, 2.55], [24.5, 0.18, 0.18]], pick(detail, 4, 8, 8, 8), GREEN_D, { rotation: Math.PI / 8 });
  if (detail) lathe(out, 'metal', at(0, 0), [[24.4, 0.1, 0.1], [24.7, 0.28, 0.28], [25, 0.08, 0.08], [26.2, 0.06, 0.06]], 6, GOLD);
}
const dir = (F, s) => { const a = F.P(0, 0, 0), b = F.P(s, 0, 0); return [b[0] - a[0], b[2] - a[2]]; };
const side = (F, s) => { const a = F.P(0, 0, 0), b = F.P(0, 0, s); return [b[0] - a[0], b[2] - a[2]]; };

/** Clock face: black dial, gold rim, twelve numerals and the two hands. */
function clock(out, F, detail) {
  const y = 38, R = 3.06, n = pick(detail, 8, 12, 20, 32);
  const p = (a, r, d) => F.P(Math.sin(a) * r, y + Math.cos(a) * r, d);
  const d = 0.55;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU;
    tri(out, 'metal', F.P(0, y, d), p(b, R - 0.25, d), p(a, R - 0.25, d), FACE);
    quad4(out, 'metal', p(a, R - 0.25, d + 0.1), p(b, R - 0.25, d + 0.1), p(b, R, d + 0.1), p(a, R, d + 0.1), GOLD);
    quad4(out, 'metal', p(a, R, d + 0.1), p(b, R, d + 0.1), p(b, R, -0.3), p(a, R, -0.3), GOLD);
    if (detail > 1) quad4(out, 'metal', p(b, R - 0.25, d + 0.1), p(a, R - 0.25, d + 0.1), p(a, R - 0.25, d), p(b, R - 0.25, d), GOLD);
  }
  const bar = (a, r0, r1, w0, w1, D) => {
    const o = (r, w) => F.P(Math.sin(a) * r + Math.cos(a) * w, y + Math.cos(a) * r - Math.sin(a) * w, D);
    quad4(out, 'metal', o(r0, w0), o(r1, w1), o(r1, -w1), o(r0, -w0), GOLD);
  };
  if (detail > 1) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    if (detail === 2) bar(a, 2.1, 2.65, 0.1, 0.14, d + 0.06);
    else for (const k of [-1, 0, 1].slice(0, i % 3 ? 3 : 2)) bar(a + k * 0.075, 2.08, 2.66, 0.045, 0.06, d + 0.06);
  }
  if (detail) {
    bar((10 / 12 + 1 / 72) * TAU, -0.5, 1.8, 0.16, 0.06, d + 0.1);
    bar((10 / 60) * TAU, -0.6, 2.4, 0.12, 0.04, d + 0.14);
  }
}

/** The five-pointed star, faceted on both faces. */
function star(out, y, R, detail) {
  const q = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, r = i % 2 ? R * 0.4 : R; return [Math.sin(a) * r, y + Math.cos(a) * r, 0]; });
  for (let i = 0; i < 10; i++) {
    const [a, b] = [q[i], q[(i + 1) % 10]];
    tri(out, 'metal', [0, y, 0.34], b, a, i % 2 ? RUBY : rgb('d0303a'));
    tri(out, 'metal', [0, y, -0.34], a, b, i % 2 ? RUBY : rgb('d0303a'));
  }
  if (detail > 1) lathe(out, 'metal', [0, 0], [[66.4, 0.3, 0.3], [66.8, 0.42, 0.42], [67.1, 0.16, 0.16], [y - R * 0.36, 0.12, 0.12]], 8, GOLD);
}

function lower(out, detail) {
  const [f, px, k, nx] = sides(HX, HZ), gate = detail ? 2 : 0;
  // Shaft, open at the gate passage.
  if (gate) {
    for (const s of [-1, 1]) abox(out, 'brick', s < 0 ? [-HX, -1.5, -HZ] : [gate, -1.5, -HZ], s < 0 ? [-gate, 5.3, HZ] : [HX, 5.3, HZ], BRICK, { bottom: false });
    abox(out, 'brick', [-HX, 5.25, -HZ], [HX, 27.8, HZ], BRICK);
  } else ringBox(out, 'brick', HX, HZ, -1.5, 27.8, BRICK, false);
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const c = [s * 8.15, t * 7.7];
    abox(out, 'brick', [c[0] - 0.95, -1.5, c[1] - 0.95], [c[0] + 0.95, 27.8, c[1] + 0.95], BRICK, { bottom: false });
    if (detail > 1) for (const [y0, y1] of [[-1.5, 1.3], [10.4, 10.65], [14.8, 15.05]]) abox(out, 'stone', [c[0] - 1.08, y0, c[1] - 1.08], [c[0] + 1.08, y1, c[1] + 1.08], WHITE, { bottom: y0 > 0 });
  }
  if (detail > 1) ringBox(out, 'stone', HX + 0.12, HZ + 0.12, 20.3, 20.55, WHITE);
  ringBox(out, 'stone', 9.45, 9, 27.7, 28.5, WHITE);
  if (detail > 1) ringBox(out, 'brick', 9.25, 8.8, 27.3, 27.72, BRICK_L);
  if (detail === 0) return;
  // Loopholes and blind windows.
  for (const F of [px, nx]) {
    for (const u of [-5.2, -2.6, 0, 2.6, 5.2]) {
      slit(out, F, u, 24, 26.2, 0.85, detail);
      if (detail > 1) slit(out, F, u, 21.2, 22.2, 0.7, detail);
    }
    for (const u of [-3.5, 3.5]) slit(out, F, u, 17.2, 18.2, 0.5, detail);
  }
  for (const F of [f, k]) {
    for (const s of [-1, 1]) {
      slit(out, F, s * 5.4, 24, 26.2, 0.85, detail);
      if (detail > 1) slit(out, F, s * 5.2, 21.2, 22.2, 0.7, detail);
    }
    slit(out, F, 0, 16.6, 17.8, 0.5, detail);
    // The white shelf, its two columns and the ogee they carry.
    fbox(out, 'stone', F, -3.5, 3.5, 21.2, 22, 0, 0.75, WHITE, { bottom: true });
    if (detail > 1) fbox(out, 'stone', F, -3.2, 3.2, 20.8, 21.2, 0, 0.4, SHADE, { bottom: true });
    for (const s of [-1, 1]) {
      const c = F.P(s * 2.75, 0, 0.35);
      if (detail === 1) fbox(out, 'stone', F, s * 2.75 - 0.3, s * 2.75 + 0.3, 22, 27.7, 0, 0.6, WHITE);
      else lathe(out, 'stone', [c[0], c[2]], [[22, 0.42, 0.42], [23.2, 0.42, 0.42], [23.3, 0.3, 0.3], [26.7, 0.28, 0.28], [26.9, 0.44, 0.44], [27.8, 0.5, 0.5]], detail === 3 ? 10 : 6, WHITE, { capTop: false });
    }
    if (detail > 1) for (const [a, b] of [[-1.3, 1.3]]) archPane(out, 'brick', F, (a + b) / 2, 24.6, 0.45, 25.8, 0.45, 4, 0.05, BRICK_D);
  }
  // Inner side: icon case over the gate.
  const n = detail === 3 ? 12 : 6;
  archPane(out, 'paint', k, 0, 5.2, 2, 5.2, 0.9, n, 0.1, DARK);
  fbox(out, 'stone', k, -3.6, 3.6, 6.3, 7.3, 0, 0.6, WHITE, { bottom: true });
  archPane(out, 'brick', k, 0, 7.3, 1.35, 10.4, 1.5, n, 0.08, BRICK_D);
  if (detail > 1) {
    archivolt(out, 'stone', k, 0, 10.2, archPts(1.35, 1.6, n, 0.3), archPts(1.95, 2.5, n, 0.55), 0.4, 0, WHITE, true);
    for (const s of [-1, 1]) fbox(out, 'stone', k, s * 1.65 - 0.3, s * 1.65 + 0.3, 7.3, 10.2, 0, 0.4, WHITE);
    for (const s of [-1, 1]) fbox(out, 'stone', k, s * 4.6 - 2.4, s * 4.6 + 2.4, -1.5, 1.1, 0, 0.15, WHITE);
  }
}

function barbican(out, detail) {
  const z0 = 7.4, z1 = 16.4, x = 5.15;
  if (detail) {
    for (const s of [-1, 1]) abox(out, 'brick', [s < 0 ? -x : 2, -1.5, z0], [s < 0 ? -2 : x, 5.3, z1], BRICK, { bottom: false });
    abox(out, 'brick', [-x, 5.25, z0], [x, 14, z1], BRICK);
    // The lining of the passage, front to back.
    for (const s of [-1, 1]) {
      const q = [[s * 1.94, -0.3, z1 - 0.1], [s * 1.94, -0.3, -HZ + 0.1], [s * 1.94, 5.2, -HZ + 0.1], [s * 1.94, 5.2, z1 - 0.1]];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), SHADE);
    }
  } else abox(out, 'brick', [-x, -1.5, z0], [x, 14, z1], BRICK, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'brick', [s < 0 ? -5.65 : 3.7, detail ? 5 : -1.5, z1 - 1.5], [s < 0 ? -3.7 : 5.65, 14, z1 + 0.4], BRICK, { bottom: detail > 0 });
  if (detail) for (const s of [-1, 1]) abox(out, 'brick', [s < 0 ? -5.65 : 3.7, -1.5, z1 - 1.5], [s < 0 ? -3.7 : 5.65, 5.05, z1 + 0.4], BRICK, { bottom: false });
  const F = facade([0, z1 + 0.4], [1, 0]), W = facade([-x, 0], [0, 1]), E = facade([x, 0], [0, -1]);
  const m = (G, a, b) => merlons(out, G, a, b, 1.25, 0.85, 14, 16.5, -0.72, 0.02, detail);
  m(F, -5.65, 5.65);
  m(W, z0 + 1.4, z1 - 0.6);
  m(E, -(z1 - 0.6), -(z0 + 1.4));
  hip(out, 'metal', [-3.3, 8.6, 3.3, 14.9], [0, 11.75, 0, 11.75], 14, 17, GREEN_D);
  if (detail === 0) return;
  const G = facade([0, z1], [1, 0]), n = detail === 3 ? 14 : pick(detail, 0, 4, 8);
  archPane(out, 'paint', G, 0, 5.2, 2, 5.4, 1.9, n, 0.13, DARK);
  if (detail > 1) {
    archivolt(out, 'stone', G, 0, 5.4, archPts(2, 1.9, n), archPts(2.5, 2.45, n), 0.42, 0, WHITE, true);
    for (const s of [-1, 1]) fbox(out, 'stone', G, s * 2.24 - 0.24, s * 2.24 + 0.24, 3.4, 5.4, 0, 0.42, WHITE);
  }
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s < 0 ? -5.8 : 2, s < 0 ? -2 : 5.8, -1.5, 3.4, -1.7, 0.16, WHITE);
    if (detail > 1) pane(out, 'paint', F, s * 3.9 - 0.5, s * 3.9 + 0.5, 1.6, 2.5, 0.22, DARK);
  }
  // Framed icon over the gate, string courses, loopholes.
  if (detail > 1) {
    fbox(out, 'stone', G, -1.25, 1.25, 9.4, 12.6, 0, 0.18, WHITE, { bottom: true });
    pane(out, 'paint', G, -0.95, 0.95, 9.7, 12.3, 0.24, rgb('a98d63'));
    fbox(out, 'stone', F, -5.65, -3.7, 9.2, 9.4, -0.1, 0.1, WHITE, { bottom: true });
    fbox(out, 'stone', F, 3.7, 5.65, 9.2, 9.4, -0.1, 0.1, WHITE, { bottom: true });
    for (const H of [W, E]) for (const t of [9.5, 11.5, 13.5]) {
      const u = H === W ? t : -t;
      slit(out, H, u, 9.6, 10.4, 0.45, detail);
      slit(out, H, u, 3.6, 4.8, 0.45, detail);
    }
  }
}

/** The gallery of gablets round the foot of the upper tower. */
function gallery(out, detail) {
  ringBox(out, 'brick', 4.6, 4.7, 28.4, 35, BRICK, false);
  keelRoof(out, 'z', 3, 28.45, 4.6, -7.7, 7.7, pick(detail, 2, 4, 8, 14), GREEN, BRICK);
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * 8, b * 7.65]);
  for (const c of corners) {
    if (detail < 2) abox(out, 'brick', [c[0] - 0.95, 28.4, c[1] - 0.95], [c[0] + 0.95, 31.4, c[1] + 0.95], BRICK, { bottom: false });
    else {
      abox(out, 'brick', [c[0] - 0.55, 28.4, c[1] - 0.55], [c[0] + 0.55, 31.4, c[1] + 0.55], BRICK, { bottom: false });
      for (const a of [-0.78, 0.78]) for (const b of [-0.78, 0.78]) lathe(out, 'stone', [c[0] + a, c[1] + b], [[28.45, 0.22, 0.22], [29.2, 0.22, 0.22], [29.25, 0.15, 0.15], [31.4, 0.15, 0.15]], detail === 3 ? 8 : 4, WHITE, { capTop: false });
    }
    abox(out, 'stone', [c[0] - 1.1, 31.35, c[1] - 1.1], [c[0] + 1.1, 31.95, c[1] + 1.1], WHITE);
    pinnacle(out, c, 31.9, 36.8, 0.8, detail, true);
  }
  // The ogees of front and back.
  const n = pick(detail, 2, 4, 8, 14);
  for (const z of [1, -1]) {
    const F = facade([0, z * 7.7], [z, 0]);
    archivolt(out, 'stone', F, 0, 28.45, flick(2.35, 3.5, n), flick(3.15, 4.9, n), 0.75, -0.3, WHITE, true);
    if (detail > 1) archPane(out, 'paint', F, 0, 29.1, 0.35, 30, 0.35, 4, 0.08, DARK);
  }
  if (detail === 0) {
    for (const F of sides(8.6, 8.2)) fbox(out, 'stone', F, -7, 7, 31.2, 31.9, -1, -0.2, WHITE, { bottom: true });
    return;
  }
  // Piers of the gallery and the little gables between them.
  const run = (F, piers, spans) => {
    for (const u of piers) {
      fbox(out, 'brick', F, u - 0.42, u + 0.42, 28.4, 31.3, -1.4, -0.35, BRICK);
      if (detail > 1) for (const s of [-1, 1]) {
        const c = F.P(u + s * 0.45, 0, -0.1);
        lathe(out, 'stone', [c[0], c[2]], [[28.45, 0.2, 0.2], [29.2, 0.2, 0.2], [29.25, 0.14, 0.14], [30.9, 0.14, 0.14]], detail === 3 ? 6 : 4, WHITE, { capTop: false });
      }
      fbox(out, 'stone', F, u - 0.8, u + 0.8, 30.8, 31.4, -1.1, 0.15, WHITE, { bottom: true });
      const c = F.P(u, 0, -0.45);
      if (detail > 1) lathe(out, 'stone', [c[0], c[2]], [[31.35, 0.4, 0.4], [31.8, 0.4, 0.4], [31.9, 0.22, 0.22], [32.5, 0.34, 0.34], [33, 0.14, 0.14], [33.3, 0.2, 0.2], [33.5, 0.05, 0.05]], detail === 3 ? 7 : 5, WHITE);
    }
    for (const [a, b] of spans) {
      gablet(out, F, (a + b) / 2, (b - a) / 2 - 0.2, 30.8, (b - a) * 0.42, (b - a) * 0.42 + 0.9, -0.9, 0.02, detail, { foot: 0.4 });
      if (detail > 1) fbox(out, 'stone', F, a, b, 28.45, 29.15, -0.5, -0.15, WHITE);
      if (detail === 3) {
        const c = F.P((a + b) / 2, 0, -0.45), y = 30.8 + (b - a) * 0.42 + 0.85;
        lathe(out, 'stone', [c[0], c[2]], [[y - 0.1, 0.2, 0.2], [y + 0.35, 0.24, 0.24], [y + 0.5, 0.1, 0.1], [y + 0.75, 0.16, 0.16], [y + 0.9, 0.04, 0.04]], 6, WHITE);
      }
    }
  };
  const [f, px, k, nx] = sides(8.75, 8.35);
  for (const F of [f, k]) run(F, [-3.75, 3.75], [[-7.1, -4.4], [4.4, 7.1]]);
  run(nx, [-4.2, -0.45, 3.4], [[-6.8, -4.8], [-3.6, -1.05], [0.15, 2.8], [4, 6.8]]);
  run(px, [4.2, 0.45, -3.4], [[4.8, 6.8], [1.05, 3.6], [-2.8, -0.15], [-6.8, -4]]);
}

function upper(out, detail) {
  // Clock tier.
  ringBox(out, 'brick', 4.1, 4.1, 34.9, 41, BRICK, false);
  ringBox(out, 'stone', 4.75, 4.85, 34.6, 35.2, WHITE);
  const n = pick(detail, 2, 4, 8, 14);
  for (const axis of ['x', 'z']) keelRoof(out, axis, 3.3, 39.3, 5, -4.15, 4.15, n, GREEN, BRICK);
  for (const F of sides(4.15, 4.15)) {
    clock(out, F, detail);
    if (detail) archivolt(out, 'stone', F, 0, 39.3, flick(3.1, 4, n), flick(3.45, 5.3, n), 0.5, 0, WHITE, detail > 1);
    if (detail > 1) for (const s of [-1, 1]) {
      fbox(out, 'stone', F, s < 0 ? -4 : 3.05, s < 0 ? -3.05 : 4, 40.4, 41.3, -0.25, 0.1, WHITE, { bottom: true });
    }
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const c = [a * 4.2, b * 4.2];
    if (detail > 1) lathe(out, 'stone', c, [[35.1, 0.5, 0.5], [36, 0.5, 0.5], [36.1, 0.3, 0.3], [39.8, 0.28, 0.28], [40, 0.5, 0.5], [40.6, 0.55, 0.55]], detail === 3 ? 10 : 6, WHITE);
    else abox(out, 'stone', [c[0] - 0.4, 35, c[1] - 0.4], [c[0] + 0.4, 40.6, c[1] + 0.4], WHITE);
    if (detail) pinnacle(out, c, 40.5, 44, 0.5, detail);
  }
  // Octagon, cornice, open belfry.
  const c8 = 1 / Math.cos(Math.PI / 8), rot = { rotation: Math.PI / 8 };
  lathe(out, 'brick', [0, 0], [[40.9, 4 * c8, 4 * c8], [45.2, 4 * c8, 4 * c8]], 8, BRICK, { ...rot, capTop: false });
  lathe(out, 'stone', [0, 0], [[44.7, 4 * c8, 4 * c8], [45.4, 4.55 * c8, 4.55 * c8], [45.95, 4.55 * c8, 4.55 * c8]], 8, WHITE, rot);
  lathe(out, 'brick', [0, 0], [[45.9, 4.15 * c8, 4.15 * c8], [47.05, 4.15 * c8, 4.15 * c8]], 8, BRICK, rot);
  const oct = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU; return [Math.cos(a), Math.sin(a), facade([4.1 * Math.cos(a), 4.1 * Math.sin(a)], [Math.sin(a), -Math.cos(a)])]; });
  if (detail === 0) {
    lathe(out, 'paint', [0, 0], [[47, 3.6, 3.6], [51.3, 3.6, 3.6]], 8, BRICK_D, { ...rot, capTop: false });
    lathe(out, 'metal', [0, 0], [[51.1, 4.5 * c8, 4.5 * c8], [53, 2.9, 2.9], [66.6, 0.25, 0.25]], 8, TENT, { ...rot, capBottom: true });
    return star(out, 69.15, 1.85, 0);
  }
  for (const [, , F] of oct) {
    if (detail > 1) {
      pane(out, 'stone', F, -1.25, 1.25, 46.15, 46.85, 0.14, WHITE);
      for (const u of [-0.75, 0.75]) archPane(out, 'brick', F, u, 42.4, 0.42, 43.6, 0.42, 4, 0, BRICK_D);
    }
    gablet(out, F, 0, 1.15, 49.6, 1.15, 2.75, -0.55, 0.12, detail, { foot: 0.5 });
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU, r = 3.95 * c8, q = [Math.cos(a) * r, Math.sin(a) * r];
    const F = facade(q, [Math.sin(a), -Math.cos(a)]);
    fbox(out, 'brick', F, -0.48, 0.48, 46.9, 51.2, -0.55, 0.12, BRICK, { bottom: false });
    fbox(out, 'stone', F, -0.62, 0.62, 47.1, 47.9, -0.6, 0.3, WHITE, { bottom: true });
    if (detail > 1) {
      for (const s of [-1, 1]) {
        const c = F.P(s * 0.62, 0, 0.05);
        lathe(out, 'stone', [c[0], c[2]], [[47.9, 0.17, 0.17], [49.5, 0.16, 0.16]], detail === 3 ? 6 : 4, WHITE, { capTop: false });
      }
      fbox(out, 'stone', F, -0.85, 0.85, 49.4, 49.9, -0.6, 0.32, WHITE, { bottom: true });
    }
    const p = F.P(0, 0, 0.2);
    pinnacle(out, [p[0], p[2]], 51, 53.2, 0.4, detail, detail === 3);
  }
  if (detail > 1) {
    for (const [x, z, r] of [[0, 0, 0.85], [1.9, 0.6, 0.5], [-1.7, -0.9, 0.5], [0.3, -2, 0.45], [-0.6, 2, 0.45]])
      lathe(out, 'paint', [x, z], [[48.2, r, r], [48.5, r * 0.8, r * 0.8], [49.2, r * 0.6, r * 0.6], [49.6, r * 0.2, r * 0.2], [51, 0.05, 0.05]], detail === 3 ? 10 : 6, DARK, { capBottom: true });
  }
  lathe(out, 'metal', [0, 0], [[51.1, 3.95 * c8, 3.95 * c8], [51.3, 3.95 * c8, 3.95 * c8], [53.2, 2.95, 2.95], [66.6, 0.26, 0.26]], 8, TENT, { ...rot, capBottom: true });
  // Glazed crockets climbing the eight ribs of the tent.
  const k = pick(detail, 0, 1, 1, 15);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU, F = facade([0, 0], [Math.sin(a), -Math.cos(a)]);
    for (let j = 0; j < k; j++) {
      const t0 = j / k, t1 = (j + (k > 1 ? 0.62 : 1)) / k, y0 = lerp(53.2, 66.2, t0), y1 = lerp(53.2, 66.2, t1), r0 = lerp(2.95, 0.3, t0), r1 = lerp(2.95, 0.3, t1);
      const w = lerp(0.17, 0.07, t0) * (detail === 1 ? 1.5 : 1), lift = detail === 3 ? 0.2 : 0.14, col = detail === 3 && j % 2 ? rgb('d59a86') : WHITE;
      const A = F.P(-w, y0, r0 - 0.04), B = F.P(w, y0, r0 - 0.04), C = F.P(w, y1, r1 - 0.04), D = F.P(-w, y1, r1 - 0.04);
      const e = F.P(0, y0, r0 + lift), g = F.P(0, y1, r1 + lift * (1 - 0.5 * t1));
      quad4(out, 'stone', A, e, g, D, col);
      quad4(out, 'stone', e, B, C, g, col);
      if (detail === 3) tri(out, 'stone', D, g, C, col);
    }
  }
  star(out, 69.15, 1.85, detail);
}

/** The guard house in the angle between barbican and southern wall. */
function guardHouse(out, detail) {
  const ring = [[-18, -6.7], [-8.9, -2.5], [-9, 7], [-5.6, 7.7], [-5.4, 9], [-21, 8], [-20, 2.1]];
  extrude(out, 'brick', ring, -2, 4.6, BRICK, { topColor: WALK });
  if (detail === 0) return;
  const S = facade([-13.2, 8.5], [15.6, 1]), W = facade([-20.5, 5.05], [1, 5.9]);
  for (const [F, a, b] of [[S, -7.8, 7.8], [W, -3, 3]]) {
    fbox(out, 'brick', F, a, b, 4.1, 5, -0.4, 0.14, BRICK_L, { bottom: true });
    fbox(out, 'stone', F, a, b, -2, 0.7, -0.2, 0.12, WHITE);
  }
  for (const u of [-5, -3.4, 4.8]) {
    if (detail > 1) fbox(out, 'stone', S, u - 0.6, u + 0.6, 1.5, 3, -0.1, 0.1, WHITE, { bottom: true });
    pane(out, 'paint', S, u - 0.42, u + 0.42, 1.7, 2.8, detail > 1 ? 0.16 : 0.13, DARK);
  }
  pane(out, 'paint', S, 0.6, 2.2, 0.7, 3.1, 0.13, DARK);
  if (detail > 1) {
    fbox(out, 'stone', S, 0, 2.8, 3.3, 3.55, 0, 1.2, WHITE, { bottom: true });
    for (let i = 0; i < 3; i++) fbox(out, 'stone', S, 0.2 - i * 0.2, 2.6 + i * 0.2, i ? -1 : -1, 0.66 - i * 0.22, 0, 0.9 + i * 0.4, SHADE);
    for (const u of [-2, -0.7, 0.7, 2]) {
      fbox(out, 'stone', W, u - 0.45, u + 0.45, 1.5, 3, -0.1, 0.1, WHITE, { bottom: true });
      pane(out, 'paint', W, u - 0.3, u + 0.3, 1.7, 2.8, 0.16, DARK);
    }
  }
}

function build(out, detail) {
  lower(out, detail);
  barbican(out, detail);
  gallery(out, detail);
  upper(out, detail);
  guardHouse(out, detail);
  // The wall to the Senate Tower.
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  const inner = (F, L) => { const o = F.P(L, 0, -4), p = F.P(0, 0, -4); return facade([o[0], o[2]], [p[0] - o[0], p[2] - o[2]]); };
  {
    const a = [8, -2.52], b = [152.3, 7.5], [ux, uz, L] = unit(a, b), F = facade(a, [ux, uz]);
    wallRun(out, F, inner(F, L), 0, L, L, detail, [[0, L, 0.7]]);
  }
  {
    const a = [-72.1, -32.9], b = [-8.2, -1.92], [ux, uz, L] = unit(a, b), F = facade(a, [ux, uz]);
    wallRun(out, F, inner(F, L), 0, 44.6, L, detail, [[0, 26, -0.1], [26, 44.6, 0.8]]);
    wallRun(out, F, inner(F, L), 48.8, L, L, detail, [[48.8, L, 0.9]]);
    tsarTower(out, F, 46.7, detail);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'stone', 'metal', 'paint'] });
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

/**
 * The Cathedral of the Archangel in the Moscow Kremlin, Alevisio Novy, 1505-1508: a white box in two
 * storeys of pilasters and full Renaissance entablatures under round gables filled with scallop shells,
 * one tall gilded dome and four silver ones, a deep painted porch in the west front, five apses with two
 * round chapels at their feet, and the raking buttresses and vaulted annexe on the river side.
 *
 * Frame (footprint.json): the central dome stands at the origin, +X runs east to the apses and +Z south to
 * the river. Plan, uneven bays and drums are the mapped ones; storey and drum heights are read from the
 * photographs in reference-observations.json. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.34, metallic: 0.5 },
};

const STONE = rgb('eee7da'),
  PALE = rgb('f7f2e8'),
  SHADE = rgb('c9c0b0'),
  PLINTH = rgb('d6cbb8'),
  COPPER = rgb('4b524c'),
  COPPER_B = rgb('3d433f'),
  GOLD = rgb('e6ae3e'),
  GOLD_B = rgb('cd9a42'),
  SILVER = rgb('aab0b4'),
  DARK = rgb('2f2c2a'),
  RUST = rgb('7c5140'),
  OCHRE = rgb('9b7a50'),
  STEP = rgb('b8a892');

const X0 = -18.5, X1 = 8, Z0 = -11.5, Z1 = 11.2;
const PX = [-18.1, -14.55, -9.05, -3.35, 3.05, 7.6];
const PZ = [-11.1, -4.45, 4.2, 10.8];
const SPRING = 18.4;
const RISE_X = [2.4, 3, 3.1, 3.5, 2.7], RISE_Z = [3.7, 4.5, 3.6];
const LOGGIA = { z: -0.13, hw: 2.95, spring: 6.3, depth: 3.4 };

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
/** The ogee outline of a gable, half-width 1 and height 1. */
const OGEE = [[0, 1], [0.35, 0.92], [0.6, 0.8], [0.8, 0.62], [0.92, 0.42], [0.985, 0.2], [1, 0]];
function ogee(hw, rise, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI), a = Math.abs(c);
    let k = 0;
    while (k < OGEE.length - 2 && OGEE[k + 1][0] < a) k++;
    const t = (a - OGEE[k][0]) / (OGEE[k + 1][0] - OGEE[k][0]);
    return [hw * c, rise * lerp(OGEE[k][1], OGEE[k + 1][1], Math.min(1, t))];
  });
}

/** A round gable: white front, moulded arch, scallop shell or roundels. */
function gable(out, F, u, hw, rise, detail, roundels = false) {
  const n = pick(detail, 4, 6, 10, 18);
  const o = ogee(hw, rise, n);
  const p = (q, d = 0) => F.P(u + q[0], SPRING + q[1], d);
  if (detail < 2) {
    for (let i = 0; i < n; i++) {
      if (i === 0) tri(out, 'stone', p([o[0][0], 0]), p([o[1][0], 0]), p(o[1]), STONE);
      else if (i === n - 1) tri(out, 'stone', p([o[i][0], 0]), p([o[n][0], 0]), p(o[i]), STONE);
      else quad4(out, 'stone', p([o[i][0], 0]), p([o[i + 1][0], 0]), p(o[i + 1]), p(o[i]), STONE);
    }
    if (detail && !roundels) archPane(out, 'stone', F, u, SPRING + 0.1, hw * 0.68, SPRING + 0.1, rise * 0.62, 6, 0.12, SHADE);
    if (detail && roundels) pane(out, 'paint', F, u - 0.6, u + 0.6, SPRING + 0.7, SPRING + 1.9, 0.12, DARK);
    return;
  }
  const inner = archPts(hw * 0.72, rise * 0.68, n);
  for (let i = 0; i < n; i++) quad4(out, 'stone', p(inner[i]), p(inner[i + 1]), p(o[i + 1]), p(o[i]), STONE);
  // Two mouldings round the arch.
  archivolt(out, 'stone', F, u, SPRING, inner, archPts(hw * 0.79, rise * 0.75, n), 0.42, 0, PALE, true);
  if (detail === 3) archivolt(out, 'stone', F, u, SPRING, archPts(hw * 0.86, rise * 0.82, n), archPts(hw * 0.92, rise * 0.87, n), 0.24, 0, PALE, true);
  if (roundels) {
    archPane(out, 'stone', F, u, SPRING, hw * 0.72, SPRING, rise * 0.68, n, 0, STONE);
    for (const [x, y, r] of [[0, 1.05, 0.62], [-1.35, 1.25, 0.42], [1.35, 1.25, 0.42], [-0.05, 2.35, 0.42]]) {
      const m = detail === 3 ? 16 : 8;
      const at = (k, R, d) => F.P(u + x + R * Math.cos((k / m) * TAU), SPRING + y + R * Math.sin((k / m) * TAU), d);
      for (let k = 0; k < m; k++) {
        tri(out, 'paint', F.P(u + x, SPRING + y, 0.08), at(k, r, 0.08), at(k + 1, r, 0.08), DARK);
        if (detail === 3) quad4(out, 'stone', at(k, r, 0.2), at(k, r + 0.22, 0.2), at(k + 1, r + 0.22, 0.2), at(k + 1, r, 0.2), PALE);
        if (detail === 3) quad4(out, 'stone', at(k, r + 0.22, 0.2), at(k, r + 0.22, 0), at(k + 1, r + 0.22, 0), at(k + 1, r + 0.22, 0.2), PALE);
      }
    }
    return;
  }
  // The shell: flutes fanning out of a hub low in the middle, hollow towards it.
  const m = pick(detail, 0, 0, 7, hw > 3 ? 13 : 11);
  const pt = (t, k, d) => {
    const a = Math.PI * t;
    return F.P(u - Math.cos(a) * hw * 0.73 * k, SPRING + 0.02 + Math.sin(a) * rise * 0.69 * k, d);
  };
  for (let i = 0; i < m; i++) {
    const [a, b, c] = [i / m, (i + 0.5) / m, (i + 1) / m];
    const k = 0.2;
    quad4(out, 'stone', pt(a, k, 0.06), pt(b, k, 0.1), pt(b, 1, 0.38), pt(a, 1, 0.08), SHADE);
    quad4(out, 'stone', pt(b, k, 0.1), pt(c, k, 0.06), pt(c, 1, 0.08), pt(b, 1, 0.38), PALE);
  }
  archPane(out, 'stone', F, u, SPRING, hw * 0.17, SPRING, rise * 0.17, detail === 3 ? 8 : 4, 0.14, PALE);
  archPane(out, 'stone', F, u, SPRING, hw * 0.72, SPRING, rise * 0.68, n, 0, SHADE);
}

/** A tall round-headed slit in a pale splayed frame. */
function slit(out, F, u, y0, y1, w, detail, d = 0) {
  if (detail < 2) return pane(out, 'paint', F, u - w * 0.7, u + w * 0.7, y0, y1, d + 0.12, DARK);
  archPane(out, 'paint', F, u, y0, w / 2, y1 - w / 2, w / 2, detail === 3 ? 6 : 2, d + 0.06, DARK);
  if (detail < 3) return;
  const y = y1 - w / 2;
  archivolt(out, 'stone', F, u, y, archPts(w / 2, w / 2, 6), archPts(w * 1.05, w * 1.05, 6), d + 0.13, d, SHADE);
  for (const s of [-1, 1]) strip(out, 'stone', F, u + s * w * 0.775 - w * 0.275, u + s * w * 0.775 + w * 0.275, y0 - 0.25, y, d, d + 0.13, SHADE);
}

/** Mouldings of one full entablature between u0 and u1. */
function entablature(out, F, u0, u1, y0, y1, detail, d = 0) {
  if (detail < 2) return fbox(out, 'stone', F, u0, u1, y1 - 0.5, y1, -0.1, d + 0.6, PALE, { bottom: true });
  const h = y1 - y0;
  fbox(out, 'stone', F, u0, u1, y0, y0 + h * 0.24, -0.1, d + 0.2, PALE, { bottom: true });
  if (detail === 3) fbox(out, 'stone', F, u0, u1, y0 + h * 0.6, y0 + h * 0.74, -0.1, d + 0.3, SHADE, { bottom: true });
  fbox(out, 'stone', F, u0, u1, y0 + h * 0.74, y1, -0.1, d + 0.62, PALE, { bottom: true });
}

/** A pilaster in two storeys, with the entablatures breaking forward over it. */
function pilaster(out, F, u, w, detail) {
  if (detail < 2) return fbox(out, 'stone', F, u - w, u + w, -1.6, SPRING, -0.2, 0.45, STONE);
  fbox(out, 'stone', F, u - w, u + w, 2.4, SPRING - 0.1, -0.2, 0.42, STONE);
  fbox(out, 'stone', F, u - w - 0.16, u + w + 0.16, -1.6, 2.4, -0.2, 0.7, PLINTH);
  for (const [y0, y1] of [[9.1, 10.2], [15.7, 16.9]]) {
    if (detail === 3) {
      // Capital: a bell of leaves and a wide abacus.
      const W = w + 0.2, m = 3;
      for (let i = 0; i < m; i++) {
        const c = u + (i - 1) * w * 0.72, q = w * 0.3;
        for (const s of [-1, 1]) quad4(out, 'stone', ...(s < 0 ? [F.P(c - q, y0, 0.45), F.P(c, y0, 0.62), F.P(c, y1 - 0.3, 0.78), F.P(c - q, y1 - 0.3, 0.5)] : [F.P(c, y0, 0.62), F.P(c + q, y0, 0.45), F.P(c + q, y1 - 0.3, 0.5), F.P(c, y1 - 0.3, 0.78)]), s < 0 ? PALE : SHADE);
      }
      fbox(out, 'stone', F, u - W, u + W, y1 - 0.3, y1, -0.1, 0.8, PALE, { bottom: true });
      fbox(out, 'stone', F, u - w - 0.06, u + w + 0.06, y0 - 0.16, y0, -0.1, 0.52, PALE, { bottom: true });
    } else fbox(out, 'stone', F, u - w - 0.12, u + w + 0.12, y1 - 0.55, y1, -0.1, 0.65, PALE, { bottom: true });
  }
  entablature(out, F, u - w - 0.1, u + w + 0.1, 10.2, 11.9, detail, 0.42);
  entablature(out, F, u - w - 0.1, u + w + 0.1, 16.9, SPRING, detail, 0.42);
  if (detail === 3) {
    for (const y of [2.4, 11.9]) fbox(out, 'stone', F, u - w - 0.12, u + w + 0.12, y, y + 0.4, -0.1, 0.62, PALE);
    fbox(out, 'copper', F, u + w + 0.12, u + w + 0.3, 0.6, SPRING, 0.02, 0.2, SHADE);
  }
}

/** One bay of wall between two pilasters: the panel above, the blind arch below. */
function bay(out, F, a, b, detail, { upper = 'slit', lower = 'slit' } = {}) {
  const u = (a + b) / 2, hw = (b - a) / 2 - 0.62;
  if (upper === 'slit') slit(out, F, u, 13.1, 15.3, 0.75, detail, detail === 3 ? 0.04 : 0);
  if (upper === 'pair') {
    for (const s of [-1, 1]) {
      const c = u + s * 1.32;
      archPane(out, 'paint', F, c, 12, 0.95, 14.4, 0.95, pick(detail, 0, 2, 6, 12), 0.13, DARK);
      if (detail < 2) continue;
      const m = detail === 3 ? 12 : 6;
      archivolt(out, 'stone', F, c, 14.4, archPts(0.95, 0.95, m), archPts(1.3, 1.3, m), 0.3, 0, PALE, true);
      for (const k of [-1, 1]) fbox(out, 'stone', F, c + k * 1.12 - 0.17, c + k * 1.12 + 0.17, 11.9, 14.4, 0, 0.3, PALE);
      if (detail === 3) {
        for (const y of [12.75, 13.55, 14.35]) strip(out, 'stone', F, c - 0.95, c + 0.95, y - 0.05, y + 0.05, 0.13, 0.19, SHADE);
        for (const x of [-0.32, 0.32]) strip(out, 'stone', F, c + x - 0.05, c + x + 0.05, 12, 15, 0.13, 0.19, SHADE);
      }
    }
  }
  if (detail > 1 && upper && hw > 1) {
    // Frame of the sunken panel, drawn proud.
    const [x0, x1, y0, y1] = [u - hw + 0.05, u + hw - 0.05, 12.3, 16.5];
    for (const q of [[x0, x1, y1 - 0.2, y1], [x0, x0 + 0.2, y0, y1 - 0.2], [x1 - 0.2, x1, y0, y1 - 0.2]]) strip(out, 'stone', F, ...q, 0, 0.14, PALE, detail === 3);
  }
  if (!lower) return;
  const r = Math.min(hw * 0.9, 2.45), y = 9.7 - r;
  if (detail > 1) {
    const m = detail === 3 ? 14 : 6;
    archivolt(out, 'stone', F, u, y, archPts(r - 0.42, r - 0.42, m), archPts(r, r, m), 0.24, 0, PALE, detail === 3);
    for (const s of [-1, 1]) {
      const q = u + s * (r - 0.21);
      strip(out, 'stone', F, q - 0.21, q + 0.21, 2.4, y - 0.25, 0, 0.17, PALE);
      strip(out, 'stone', F, q - 0.33, q + 0.33, y - 0.25, y, 0, 0.32, PALE, true);
    }
  }
  if (lower === 'portal') {
    // The north door under its dark ogee hood.
    const m = pick(detail, 0, 3, 8, 14);
    pane(out, 'paint', F, u - 1.25, u + 1.25, 0.5, 3.1, 0.14, DARK);
    archPane(out, 'paint', F, u, 3.1, 1.25, 3.1, 1.5, m, 0.14, DARK, 0.4);
    if (detail > 1) {
      archivolt(out, 'stone', F, u, 3.1, archPts(1.25, 1.5, m, 0.4), archPts(1.8, 2.05, m, 0.4), 0.5, 0, SHADE, true);
      for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 1.52 - 0.28, u + s * 1.52 + 0.28, 0, 3.1, 0, 0.5, SHADE);
      archivolt(out, 'copper', F, u, 3.1, archPts(1.8, 2.05, m, 0.4), archPts(2.05, 2.4, m, 0.4), 1.05, 0, COPPER_B, true);
      fbox(out, 'stone', F, u - 2.3, u + 2.3, -1.2, 0.3, 0, 2.2, STEP);
      fbox(out, 'stone', F, u - 1.9, u + 1.9, 0.2, 0.55, 0, 1.5, STEP);
    }
    if (detail) slit(out, F, u, 5.9, 8.3, 0.85, detail, 0.02);
    return;
  }
  slit(out, F, u, 5.2, 8.1, hw < 1.4 ? 0.6 : 0.85, detail, 0.02);
  if (lower === 'door' && detail > 1) {
    const m = detail === 3 ? 10 : 6;
    fbox(out, 'stone', F, u - 0.75, u + 0.75, 0, 2.6, 0, 0.75, PLINTH);
    archPane(out, 'paint', F, u, 0.4, 0.42, 2, 0.42, m, 0.82, DARK);
    archivolt(out, 'stone', F, u, 2.55, archPts(0.62, 0.7, m, 0.5), archPts(1.1, 1.5, m, 0.6), 0.9, 0, COPPER_B, true);
    archPane(out, 'stone', F, u, 2.5, 0.63, 2.55, 0.7, m, 0.7, PLINTH, 0.5);
  }
}

function wallRow(out, F, posts, rises, detail, opts) {
  for (let i = 0; i + 1 < posts.length; i++) {
    const [a, b] = [posts[i], posts[i + 1]];
    const last = i + 2 === posts.length;
    const A = i ? a : a - 0.45, B = last ? b + 0.45 : b;
    gable(out, F, (A + B) / 2, (B - A) / 2, rises[i], detail, opts[i]?.roundels);
    if (detail) bay(out, F, a, b, detail, opts[i]);
  }
  for (const p of posts) pilaster(out, F, p, 0.55, detail);
  const [a, b] = [posts[0], posts.at(-1)];
  if (detail > 0) {
    entablature(out, F, a, b, 10.2, 11.9, detail);
    entablature(out, F, a, b, 16.9, SPRING, detail);
  }
}

/** Copper over each gable, running through from wall to wall. */
function roofs(out, detail) {
  const n = pick(detail, 4, 6, 8, 12);
  const run = (axis, c, a, b, hw, rise) => {
    const p = ogee(hw + 0.02, rise + 0.16, n);
    const at = (q, k) => (axis === 'x' ? [k, SPRING + q[1], c + q[0]] : [c + q[0], SPRING + q[1], k]);
    for (let i = 0; i < n; i++) {
      const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
      quad4(out, 'copper', ...(axis === 'x' ? v.reverse() : v), COPPER);
    }
    if (detail < 2) return;
    // The edge of the roof, seen as a dark line round each gable.
    const o = ogee(hw + 0.02, rise + 0.16, n), q = ogee(hw * 0.955, rise * 0.95, n);
    for (const [k, s] of [[a, -1], [b, 1]])
      for (let i = 0; i < n; i++) {
        const v = [at(q[i], k), at(q[i + 1], k), at(o[i + 1], k), at(o[i], k)];
        const flip = (axis === 'x') === (s > 0);
        quad4(out, 'copper', ...(flip ? v.reverse() : v), COPPER_B);
        const w = [at(q[i], k), at(q[i], k - s * 0.6), at(q[i + 1], k - s * 0.6), at(q[i + 1], k)];
        quad4(out, 'copper', ...((axis === 'x') === (s > 0) ? w : w.reverse()), COPPER_B);
      }
  };
  for (let i = 0; i < 5; i++) {
    const a = i ? PX[i] : PX[0] - 0.36, b = i === 4 ? PX[5] + 0.36 : PX[i + 1];
    run('z', (a + b) / 2, Z0 - 0.4, Z1 + 0.4, (b - a) / 2, RISE_X[i]);
  }
  for (let i = 0; i < 3; i++) {
    const a = i ? PZ[i] : PZ[0] - 0.36, b = i === 2 ? PZ[3] + 0.36 : PZ[i + 1];
    run('x', (a + b) / 2, X0 - 0.4, X1 + 0.4, (b - a) / 2, RISE_Z[i]);
  }
  hip(out, 'copper', [-13, -9, 6, 9], [-4, -3, 3, 3], SPRING + 2.2, 25, COPPER);
}

function drum(out, [x, z], r, y0, y1, detail, main) {
  const sides = pick(detail, 7, 12, 20, 32);
  lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r]], sides, PALE, { capTop: detail === 0 });
  if (detail > 1) {
    lathe(out, 'stone', [x, z], [[y1 - 1.5, r * 1.01, r * 1.01], [y1 - 1.3, r * 1.06, r * 1.06], [y1 - 0.7, r * 1.06, r * 1.06], [y1 - 0.4, r * 1.12, r * 1.12], [y1, r * 1.15, r * 1.15]], sides, STONE, { capTop: true });
    lathe(out, 'copper', [x, z], [[y0 + (main ? 3.2 : 2.2), r * 1.35, r * 1.35], [y0 + (main ? 4 : 3), r * 1.01, r * 1.01]], sides, COPPER, { capTop: false });
  }
  if (detail > 0) {
    const w = detail === 1 ? 4 : 8;
    for (let i = 0; i < w; i++) {
      const a = ((i + 0.5) / w) * TAU;
      const F = facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      slit(out, F, 0, y1 - (main ? 6.4 : 4.4), y1 - 1.9, main ? 0.62 : 0.5, Math.min(detail, 2), 0.06);
      if (detail === 3) {
        for (const s of [-1, 1]) strip(out, 'stone', F, s * 0.5 - 0.09, s * 0.5 + 0.09, y1 - (main ? 6.6 : 4.6), y1 - 1.6, -0.05, 0.15, STONE);
        archivolt(out, 'stone', F, r * Math.tan(Math.PI / 8) * 0.98, y1 - 1.7, archPts(0.3, 0.3, 4), archPts(0.44, 0.44, 4), 0.02, undefined, STONE);
      }
    }
  }
  if (main) {
    onion(out, 'gold', [x, z], 3.8, y1 - 0.05, y1 + 9.2, sides, GOLD, detail, { lip: 0.86 });
    if (detail === 3) lathe(out, 'gold', [x, z], [[y1 - 0.35, 3.45, 3.45], [y1 - 0.2, 3.85, 3.85], [y1 + 0.05, 3.85, 3.85]], sides, GOLD_B);
    cross(out, 'gold', [x, z], y1 + 9, 3.9, GOLD, detail);
    return;
  }
  // The silver helmet, its gilded neck and cross.
  const b = 2.82, h = 3.5;
  const pr = pick(detail, [0, 0.45, 1], [0, 0.45, 0.8, 1], [0, 0.2, 0.45, 0.68, 0.86, 1], [0, 0.12, 0.26, 0.42, 0.58, 0.73, 0.86, 0.95, 1]);
  const at = (t) => { const k = b * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 0.52) + 0.16 * t; return [y1 + t * h, Math.max(0.2, k), Math.max(0.2, k)]; };
  lathe(out, 'copper', [x, z], pr.map(at), sides, SILVER);
  if (detail > 1) lathe(out, 'copper', [x, z], [[y1 - 0.12, b * 0.98, b * 0.98], [y1, b * 1.08, b * 1.08], [y1 + 0.14, b * 1.08, b * 1.08]], sides, SILVER);
  if (detail) lathe(out, 'gold', [x, z], [[y1 + h - 0.3, 0.62, 0.62], [y1 + h + 0.35, 0.3, 0.3], [y1 + h + 1.3, 0.13, 0.13]], detail === 3 ? 12 : 6, GOLD);
  cross(out, 'gold', [x, z], y1 + h + (detail ? 1.2 : 0), detail ? 2.7 : 3.9, GOLD, detail);
}

/** A half-round apse against x = X1 with a domed copper cap. */
function apse(out, z, r, reach, top, rise, detail, peaked) {
  const n = pick(detail, r > 3 ? 4 : 2, 4, 8, r > 3 ? 18 : 12);
  const on = (a, k = 1, dx = 0) => [X1 + Math.cos(a) * reach * k + dx, z + Math.sin(a) * r * k];
  const ang = (i) => -Math.PI / 2 + (i / n) * Math.PI;
  const m = pick(detail, 1, 2, 4, 6);
  const at = (i, j) => {
    const t = j / m, k = 1.06 * (peaked ? Math.pow(1 - t, 0.62) : Math.cos((t * Math.PI) / 2));
    const [x, zz] = on(ang(i), k);
    return [x, top + rise * (peaked ? t : Math.sin((t * Math.PI) / 2)), zz];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [on(ang(i)), on(ang(i + 1))];
    quad4(out, 'stone', [b[0], -1.6, b[1]], [a[0], -1.6, a[1]], [a[0], top, a[1]], [b[0], top, b[1]], STONE);
    for (let j = 0; j < m; j++) {
      const q = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)];
      if (j === m - 1) tri(out, 'copper', q[0], q[1], q[2], COPPER);
      else quad4(out, 'copper', ...q, COPPER);
    }
    if (detail > 1) {
      const [c, e] = [at(i, 0), at(i + 1, 0)];
      quad4(out, 'copper', [a[0], top - 0.12, a[1]], c, e, [b[0], top - 0.12, b[1]], COPPER_B);
      const [A, B] = [on(ang(i), 1, 0.16), on(ang(i + 1), 1, 0.16)];
      quad4(out, 'stone', [B[0], top - 0.9, B[1]], [A[0], top - 0.9, A[1]], [A[0], top - 0.3, A[1]], [B[0], top - 0.3, B[1]], PALE);
    }
  }
  if (detail) for (const a of r > 3 ? [-0.75, 0, 0.75] : [0]) {
    const F = facade(on(a), [Math.sin(a), -Math.cos(a)]);
    slit(out, F, 0, top - 5, top - 2.4, 0.7, detail, 0.06);
  }
}

/** One of the round chapels at the feet of the apses. */
function chapel(out, z, detail) {
  const c = [11.75, z], r = 3.5, sides = pick(detail, 7, 10, 18, 28);
  abox(out, 'stone', [X1 - 0.3, -1.6, z - 2.9], [11.75, 6.1, z + 2.9], STONE, { bottom: false });
  lathe(out, 'stone', c, [[-1.6, r + 0.2, r + 0.2], [1.6, r + 0.2, r + 0.2], [1.7, r, r], [6.3, r, r]], sides, STONE, { capTop: false });
  const cap = pick(detail, [[6.2, 1.05], [8.6, 0.12]], [[6.2, 1.07], [7.6, 0.72], [8.7, 0.12]], [[6.15, 1.08], [6.9, 0.95], [7.7, 0.7], [8.4, 0.4], [8.8, 0.14]], [[6.15, 1.08], [6.7, 1], [7.25, 0.86], [7.75, 0.69], [8.2, 0.49], [8.55, 0.3], [8.8, 0.14]]);
  lathe(out, 'copper', c, cap.map(([y, k]) => [y, r * k, r * k]), sides, COPPER, { capTop: true });
  if (detail === 0) return;
  // Ridge of roof back to the wall, then the little cupola.
  hip(out, 'copper', [X1 - 0.2, z - 3.1, 11.75, z + 3.1], [X1 - 0.2, z - 0.2, 11.75, z + 0.2], 6.1, 8.5, COPPER);
  lathe(out, 'stone', c, [[8.3, 0.62, 0.62], [10, 0.62, 0.62], [10.15, 0.74, 0.74]], detail === 3 ? 14 : 8, PALE);
  onion(out, 'copper', c, 0.78, 10.1, 11.9, detail === 3 ? 14 : 8, COPPER_B, Math.min(detail, 2));
  if (detail) cross(out, 'gold', c, 11.8, 1.3, GOLD, Math.min(detail, 2));
  if (detail < 2) return;
  const m = detail === 3 ? 16 : 10;
  for (let i = 0; i < m; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / m) * Math.PI;
    const F = facade([c[0] + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    archPane(out, 'stone', F, 0, 6, (Math.PI * r) / m / 2, 6.25, 0.5, detail === 3 ? 6 : 3, 0.34, PALE);
    if (i % 4 === 2) slit(out, F, 0, 2.8, 4.4, 0.5, Math.min(detail, 2), 0.06);
  }
  lathe(out, 'stone', c, [[5.2, r + 0.1, r + 0.1], [5.5, r + 0.16, r + 0.16], [5.6, r + 0.02, r + 0.02]], sides, PALE, { capTop: false });
}

/** A raking buttress against the south wall, from (z0, y0) down to (z1, y1). */
function buttress(out, x0, x1, z0, y0, z1, y1) {
  const b = -1.6;
  const L = [[x0, b, z0], [x0, b, z1], [x0, y1, z1], [x0, y0, z0]], R = L.map(([, y, z]) => [x1, y, z]);
  quad4(out, 'stone', ...L, STONE);
  quad4(out, 'stone', R[3], R[2], R[1], R[0], STONE);
  quad4(out, 'stone', L[3], L[2], R[2], R[3], PALE);
  if (y1 > b + 0.1) quad4(out, 'stone', L[1], R[1], R[2], L[2], STONE);
  quad4(out, 'stone', R[0], L[0], L[3], R[3], STONE);
}

/** The vaulted annexe on the river side. */
function south(out, detail) {
  // Eastern part: a wall with arches under a lean-to roof.
  abox(out, 'stone', [-8.6, -1.6, Z1 - 0.3], [8.4, 7.9, 16.9], STONE, { bottom: false });
  const lo = [[-8.9, 7.9, 17.25], [8.7, 7.9, 17.25]], hi = [[-8.9, 10.5, Z1 - 0.1], [8.7, 10.5, Z1 - 0.1]];
  quad4(out, 'copper', lo[0], lo[1], hi[1], hi[0], COPPER);
  quad4(out, 'copper', [-8.9, 7.7, 17.25], [8.7, 7.7, 17.25], lo[1], lo[0], COPPER_B);
  quad4(out, 'copper', [-8.9, 7.7, Z1 - 0.1], [8.7, 7.7, Z1 - 0.1], [8.7, 7.7, 17.25], [-8.9, 7.7, 17.25], COPPER_B);
  tri(out, 'stone', [8.4, 7.7, Z1 - 0.1], [8.4, 10.35, Z1 - 0.1], [8.4, 7.7, 16.9], STONE);
  quad4(out, 'copper', [8.7, 7.7, Z1 - 0.1], hi[1], lo[1], [8.7, 7.7, 17.25], COPPER_B);
  tri(out, 'stone', [-8.6, 7.7, 16.9], [-8.6, 10.35, Z1 - 0.1], [-8.6, 7.7, Z1 - 0.1], STONE);
  quad4(out, 'copper', [-8.9, 7.7, 17.25], lo[0], hi[0], [-8.9, 7.7, Z1 - 0.1], COPPER_B);
  // Western part: a barrel vault with its gable to the river.
  abox(out, 'stone', [-15, -1.6, Z1 - 0.3], [-8.5, 6.4, 17], STONE, { bottom: false });
  const n = pick(detail, 4, 6, 8, 14);
  barrel(out, 'copper', 'z', -11.75, Z1 - 0.2, 17.05, 3.45, 6.35, 3.2, n, COPPER);
  const S = facade([0, 17], [1, 0]);
  archPane(out, 'stone', S, -11.75, 6.35, 3.3, 6.35, 3.05, n, 0.02, PALE);
  buttress(out, -8.2, -4.6, Z1 - 0.2, 15.6, 14.6, 8.6);
  buttress(out, 3.8, 7.3, Z1 - 0.2, 16.4, 16, 8.2);
  buttress(out, 8.1, 10.3, Z1 - 2.4, 14.8, 18.2, -0.4);
  if (detail === 0) return;
  if (detail > 1) {
    archivolt(out, 'stone', S, -11.75, 6.35, archPts(2.6, 2.4, n), archPts(3.3, 3.05, n), 0.3, 0, PALE, true);
    archivolt(out, 'copper', S, -11.75, 6.35, archPts(3.3, 3.05, n), archPts(3.5, 3.25, n), 0.45, 0, COPPER_B, true);
    fbox(out, 'stone', S, -15.05, -8.45, 6.1, 6.4, -0.1, 0.22, PALE, { bottom: true });
    for (const [x, hw, h] of [[-11.75, 0.42, 1.9], [-13, 0.35, 0.9], [-10.5, 0.35, 0.9]]) archPane(out, 'paint', S, x, 6.55, hw, 6.55 + h * 0.6, h * 0.4, detail === 3 ? 6 : 3, 0.09, DARK);
    for (const x of [-15, -8.75]) fbox(out, 'stone', S, x, x + 0.55, -1.6, 6.1, -0.1, 0.16, PALE);
  }
  for (const x of [-12.9, -10.8]) pane(out, 'paint', S, x - 0.4, x + 0.4, 2, 4, 0.12, DARK);
  const W = facade([-15, 14.2], [0, 1]);
  pane(out, 'paint', W, -0.4, 0.4, 2, 4, 0.12, DARK);
  if (detail === 3) for (const x of [-12.9, -10.8]) {
    for (const s of [-1, 1]) strip(out, 'stone', S, x + s * 0.55 - 0.12, x + s * 0.55 + 0.12, 1.7, 4.3, 0, 0.14, PALE);
    archivolt(out, 'stone', S, x, 4.3, archPts(0.43, 0.5, 6, 0.5), archPts(0.67, 0.85, 6, 0.5), 0.14, 0, PALE);
  }
  // Arched openings and the south door under its canopy.
  for (const [x, hw, y0, sp] of [[-6.2, 1.15, 4.4, 5.6], [-0.9, 1.5, 4.6, 5.5], [2.9, 0.95, 4.4, 5.7]]) {
    archPane(out, 'paint', S, x, y0, hw, sp, hw, pick(detail, 0, 3, 6, 12), 0.03, DARK);
    if (detail > 1) archivolt(out, 'stone', S, x, sp, archPts(hw, hw, n), archPts(hw + 0.3, hw + 0.3, n), 0.12, -0.1, PALE);
  }
  const m = pick(detail, 0, 3, 6, 10);
  archPane(out, 'paint', S, -0.7, 0.2, 0.95, 2.1, 1.1, m, 0.1, DARK, 0.4);
  if (detail > 1) {
    archivolt(out, 'stone', S, -0.7, 2.1, archPts(0.95, 1.1, m, 0.4), archPts(1.5, 1.7, m, 0.4), 0.4, 0, SHADE, true);
    for (const s of [-1, 1]) fbox(out, 'stone', S, -0.7 + s * 1.22 - 0.28, -0.7 + s * 1.22 + 0.28, -1.6, 2.1, 0, 0.4, SHADE);
    const c = [-2.6, 1.2], P = (x, y, d) => S.P(x, y, d);
    quad4(out, 'copper', P(c[0], 4.05, 1.9), P(c[1], 4.05, 1.9), P(c[1], 4.6, 0), P(c[0], 4.6, 0), COPPER);
    quad4(out, 'copper', P(c[0], 4.5, 0), P(c[1], 4.5, 0), P(c[1], 3.95, 1.9), P(c[0], 3.95, 1.9), COPPER_B);
    quad4(out, 'copper', P(c[0], 3.95, 1.9), P(c[1], 3.95, 1.9), P(c[1], 4.05, 1.9), P(c[0], 4.05, 1.9), COPPER_B);
    fbox(out, 'stone', S, -2.4, 1, -1.6, 0.2, 0, 1.3, STEP);
  }
}

/** The painted porch cut deep into the west front, and the copper hood before it. */
function loggia(out, F, detail) {
  const { z, hw, spring, depth } = LOGGIA, n = pick(detail, 3, 4, 8, 16);
  const p = archPts(hw, hw, n), P = (q, d) => F.P(z + q[0], spring + q[1], d);
  // Wall face round the arch, up to the box above it.
  for (let i = 0; i < n; i++) quad4(out, 'stone', P(p[i], 0), P(p[i + 1], 0), F.P(z + p[i + 1][0], 10, 0), F.P(z + p[i][0], 10, 0), STONE);
  for (let i = 0; i < n; i++) quad4(out, 'paint', P(p[i], -depth), P(p[i + 1], -depth), P(p[i + 1], 0), P(p[i], 0), i % 2 ? RUST : OCHRE);
  for (const s of [-1, 1]) {
    const h = s * (hw - 0.06), q = [F.P(z + h, 0.4, -depth), F.P(z + h, 0.4, 0.03), F.P(z + h, spring, 0.03), F.P(z + h, spring, -depth)];
    quad4(out, 'paint', ...(s < 0 ? q : q.reverse()), OCHRE);
  }
  pane(out, 'paint', F, z - hw, z + hw, 0.4, spring, -depth, RUST);
  archPane(out, 'paint', F, z, spring, hw, spring, hw, n, -depth, OCHRE);
  archPane(out, 'paint', F, z, 0.4, 1.05, 3.2, 1.05, pick(detail, 2, 3, 8, 12), -depth + 0.14, DARK);
  fbox(out, 'stone', F, z - hw, z + hw, -1.6, 0.4, -depth, 0.1, STEP);
  if (detail) {
    // Hood on brackets.
    const o = archPts(hw + 0.95, hw + 0.75, n), w = archPts(hw + 0.75, hw + 0.55, n), D = 1.9;
    for (let i = 0; i < n; i++) {
      quad4(out, 'copper', P(o[i], D), P(o[i + 1], D), P(o[i + 1], 0), P(o[i], 0), COPPER);
      if (detail > 1) quad4(out, 'copper', P(w[i], 0), P(w[i + 1], 0), P(w[i + 1], D), P(w[i], D), COPPER_B);
      if (detail > 1) quad4(out, 'copper', P(w[i], D), P(w[i + 1], D), P(o[i + 1], D), P(o[i], D), COPPER_B);
    }
    if (detail > 1) for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [z - hw - 0.95, z - hw - 0.75] : [z + hw + 0.75, z + hw + 0.95];
      fbox(out, 'copper', F, a, b, spring - 0.25, spring, 0, D, COPPER_B, { bottom: true });
    }
  }
  if (detail < 2) return;
  archivolt(out, 'stone', F, z, 3.2, archPts(1.05, 1.05, n), archPts(1.75, 1.75, n), -depth + 0.4, -depth, SHADE, true);
  for (const s of [-1, 1]) fbox(out, 'stone', F, z + s * 1.4 - 0.35, z + s * 1.4 + 0.35, 0.4, 3.2, -depth, -depth + 0.4, SHADE);
  if (detail === 3) {
    // Fresco bands: standing figures on the side walls of the porch and scenes over the door.
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (const y of [1, 3.7]) {
      const G = facade(F.P(z + s * (hw - 0.12), 0, -2.4 + k * 1.5).filter((_, i) => i !== 1), s < 0 ? [1, 0] : [-1, 0]);
      pane(out, 'paint', G, -0.35, 0.35, y, y + 1.7, 0.02, k ? RUST : DARK);
      archPane(out, 'gold', G, 0, y + 1.75, 0.2, y + 1.95, 0.2, 5, 0.02, GOLD_B);
    }
    for (const x of [-1.9, -0.65, 0.65, 1.9]) pane(out, 'paint', F, z + x - 0.32, z + x + 0.32, 5.6, 7.3, -depth + 0.08, RUST);
  }
  for (let i = 0; i < 3; i++) fbox(out, 'stone', F, z - 4.2 + i * 0.35, z + 4.2 - i * 0.35, i ? i * 0.14 - 0.05 : -1.6, 0.14 * (i + 1), -0.1, 2.4 - i * 0.55, STEP);
}

function build(out, detail) {
  const { z, hw, depth } = LOGGIA, xi = X0 + depth;
  // The body, open where the west porch cuts in.
  abox(out, 'stone', [detail ? xi : X0, -1.6, Z0], [X1, SPRING, Z1], STONE, { bottom: false });
  if (detail) {
    abox(out, 'stone', [X0, -1.6, Z0], [xi + 0.1, SPRING, z - hw], STONE, { bottom: false });
    abox(out, 'stone', [X0, -1.6, z + hw], [xi + 0.1, SPRING, Z1], STONE, { bottom: false });
    abox(out, 'stone', [X0, 10, z - hw - 0.1], [xi + 0.1, SPRING, z + hw + 0.1], STONE);
  }
  const S = facade([0, Z1], [1, 0]), N = facade([0, Z0], [-1, 0]), W = facade([X0, 0], [0, 1]), E = facade([X1, 0], [0, -1]);
  const plain = { lower: null };
  wallRow(out, S, PX, RISE_X, detail, [{}, plain, { upper: null, lower: null }, plain, { upper: null, lower: null }]);
  wallRow(out, N, PX.map((x) => -x).reverse(), [...RISE_X].reverse(), detail, [{}, { lower: 'portal' }, {}, {}, {}]);
  wallRow(out, W, PZ, RISE_Z, detail, [{ lower: 'door' }, { upper: 'pair', lower: null, roundels: true }, { lower: 'door' }]);
  wallRow(out, E, PZ.map((x) => -x).reverse(), [...RISE_Z].reverse(), detail, [plain, { upper: null, lower: null }, plain]);
  if (detail) loggia(out, W, detail);
  else archPane(out, 'paint', W, z, 0, hw, LOGGIA.spring, hw, 4, 0.12, RUST);
  roofs(out, detail);
  apse(out, -0.25, 3.75, 3.4, 13.4, 3.9, detail, true);
  for (const c of [-9.4, -6.05, 5.6, 8.95]) apse(out, c, 1.62, 1.75, 10.6, 1.6, detail, false);
  chapel(out, -7.35, detail);
  chapel(out, 7.35, detail);
  south(out, detail);
  if (detail > 1) for (const [F, a, b] of [[S, PX[0], PX[1]], [N, -PX[5], -PX[3] - 2.4], [N, -PX[3] + 2.4 - 0.1, -PX[0]], [W, PZ[0], PZ[1]], [W, PZ[2], PZ[3]]]) fbox(out, 'stone', F, a, b, -1.6, 2.3, -0.2, 0.36, PLINTH);
  drum(out, [0.1, 0], 3.2, 20.5, 32, detail, true);
  for (const c of [[-6.4, -7.1], [5.2, -7.1], [-6.4, 6.8], [5.2, 6.8]]) drum(out, c, 2.45, 19.5, 27.8, detail, false);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'paint', 'gold'] });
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

/**
 * Bode Museum, the northern tip of Berlin's Museum Island: Ernst von Ihne's neo-baroque museum of
 * 1898–1904. A round, columned front under a great copper dome looks up the Spree; two long pilastered
 * wings run back along the water to the Stadtbahn viaduct, tied together by galleries, a basilica and a
 * second, smaller dome round five courts. The walls rise straight out of the river on a rusticated basement.
 *
 * Frame (footprint.json): origin on the axis between the domes, +X runs along it from the entrance (at -X,
 * WNW) to the viaduct, -Z is the Spree side, +Z the Kupfergraben. Y = 0 is the pavement at the entrance,
 * 36.0 m above sea level, some 5 m over the river. Plan from the mapped parts, heights from Berlin's LoD2
 * model (balustrade 56.3 m, domes 79.6 and 68.6 m) and photographs (reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  statue: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('a99f8d'),
  STONE_LIGHT = rgb('bab09d'),
  STONE_DARK = rgb('7f7668'),
  WARM = rgb('b59e85'),
  BASE = rgb('a08f80'),
  BASE_DARK = rgb('766a60'),
  WET = rgb('5b564e'),
  COPPER = rgb('5a504c'),
  COPPER_LIGHT = rgb('6e615b'),
  GREEN = rgb('6fa593'),
  GOLD = rgb('cfa545'),
  ROOF = rgb('c4c5c0'),
  ROOF_DARK = rgb('7d8486'),
  DECK = rgb('8b8780'),
  GLASS = rgb('35404a'),
  FRAME = rgb('d6d1c3'),
  VOID = rgb('29241f'),
  COURT = rgb('8d8a78'),
  FIGURE = rgb('5f584e');

const FOOT = 2.3,
  CAP = 14.2,
  CORNICE = 17.4,
  RAIL = 20.3,
  DEEP = -11;
const pick = (detail, ...v) => v[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const arch = (u, y, w, h, steps) => [
  [u - w / 2, y],
  [u + w / 2, y],
  ...roundArch(w / 2, steps).reverse().map(([a, b]) => [u + a, y + h - w / 2 + b]),
].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);

// ------------------------------------------------------------------------------------- plan

const C = [-39.6, 0.5],
  R = 22.9,
  BAYS = 7,
  A0 = (249 * Math.PI) / 180,
  A1 = (111 * Math.PI) / 180;
const onArc = (t, r = R) => {
  const a = A0 + (A1 - A0) * t;
  return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
};
const arcPoints = (detail) => {
  const out = [];
  for (let i = 0; i < BAYS; i++) for (const k of detail > 1 ? [0, 0.2, 0.8] : [0]) out.push(onArc((i + k) / BAYS));
  out.push(onArc(1));
  return out;
};
// Counterclockwise from above is not needed: wallFace(a, b) faces the water for this order.
const REST = [
  [-48.2, 22.9], [-34, 27.9], [-33.4, 27.2], [18.8, 45.4], [18.6, 46.5], [32.8, 51.5], [33.9, 50.4], [48.4, 12.9],
  [49.1, 13.2], [56.4, -5.2], [55.7, -5.6], [69.8, -43.1], [67.4, -44.1], [69, -49.5], [67.3, -53.8], [62.3, -56.6],
  [34, -46.6], [33.2, -49], [18.8, -44.3], [19, -43.7], [-33.4, -25.6], [-34, -26.5], [-48.2, -21.9],
];
// Index in REST → [bays, kind].
const EDGES = {
  0: [3, 'pavilion'], 2: [11, 'wing'], 4: [3, 'pavilion'], 6: [8, 'wing'], 8: [4, 'wing'], 10: [8, 'wing'],
  12: [1, 'wing'], 13: [1, 'wing'], 14: [1, 'wing'], 15: [6, 'wing'], 17: [3, 'pavilion'], 19: [11, 'wing'], 21: [3, 'pavilion'],
};
const COURTS = [
  [[26.4, -27.4], [4.2, -19.4], [7.8, -8.9], [33.1, -8.7]],
  [[7.3, 15.5], [3.4, 26.6], [8, 28.1], [11.3, 24.6], [21.8, 28.4], [22.6, 33.3], [27, 34.8], [36, 10.2], [9.5, 10]],
  [[-7.8, -18.9], [-21.3, -14.4], [-20.9, -3.7], [-2.4, -3.7]],
  [[-21.1, 4.9], [-21.1, 14.6], [-8, 19.8], [-2.6, 4.9]],
  [[49.7, -39.1], [36.8, -34.6], [42, -20.3], [45.9, -21.7], [49.2, -20.4], [52.6, -29.8]],
];

// ------------------------------------------------------------------------------------- parts

/** A window: pale frame, dark glass, one mullion and two transoms up close. */
function sash(out, F, u, y, w, h, detail, { round = false, d = 0.1, frame = STONE_LIGHT } = {}) {
  const D = d + (detail < 2 ? 0.06 : 0);
  const steps = pick(detail, 1, 1, 4, 8);
  const shape = (g, Y0) => (round ? arch(u, Y0, w + g * 2, h + g, steps) : [[u - w / 2 - g, Y0], [u + w / 2 + g, Y0], [u + w / 2 + g, y + h + g], [u - w / 2 - g, y + h + g]]);
  if (detail === 3) fan(out, 'stone', shape(0.3, y - 0.15).map(([a, b]) => F.P(a, b, D - 0.05)), frame);
  fan(out, 'glass', shape(0, y).map(([a, b]) => F.P(a, b, D)), GLASS);
  if (detail < 3) return;
  const top = round ? y + h - w / 2 : y + h;
  flat(out, 'statue', F, u - 0.05, u + 0.05, y, y + h - 0.05, D + 0.05, FRAME);
  for (const k of round ? [0.5, 1] : [0.5]) flat(out, 'statue', F, u - w / 2, u + w / 2, y + (top - y) * k - 0.05, y + (top - y) * k + 0.05, D + 0.05, FRAME);
}

/** Entablature and balustrade along one wall. */
function crown(out, F, L, detail, posts, { ext = 0, rail = true } = {}) {
  const e = (d) => ext * d;
  const box = (y0, y1, d, color, slot = 'stone', d0 = -0.3) => fbox(out, slot, F, -e(d), L + e(d), y0, y1, d0, d, color, { bottom: true });
  if (detail === 0) {
    if (L > 6) fbox(out, 'stone', F, -e(0.5), L + e(0.5), 16.4, rail ? RAIL - 0.4 : CORNICE, -0.8, 0.5, STONE_DARK, { bottom: true });
    return;
  }
  if (detail > 1) box(CAP, CAP + 0.8, 0.45, STONE);
  if (detail > 2) box(16.2, 16.75, 0.7, STONE_DARK);
  box(detail > 2 ? 16.75 : 16.4, CORNICE + 0.05, 1.2, detail > 1 ? STONE : STONE_DARK);
  if (detail === 3) {
    const n = Math.max(1, Math.round(L / 1.15));
    for (let i = 0; i < n; i++) fbox(out, 'stone', F, ((i + 0.3) * L) / n, ((i + 0.7) * L) / n, 16.45, 16.77, 0.6, 1.05, STONE_DARK, { bottom: true });
  }
  if (!rail) return;
  if (detail === 1) {
    fbox(out, 'stone', F, 0, L, CORNICE, RAIL - 0.2, -0.5, 0.1, STONE_DARK);
    return;
  }
  fbox(out, 'stone', F, 0, L, CORNICE, 18.4, -0.55, 0.15, STONE_DARK);
  fbox(out, 'stone', F, 0, L, 19.85, RAIL - 0.1, -0.5, 0.1, STONE_DARK, { bottom: true });
  for (const u of posts) fbox(out, 'stone', F, u - 0.55, u + 0.55, 18.3, RAIL, -0.6, 0.2, STONE);
  const n = Math.round(L / pick(detail, 1, 1, 2.6, 0.62));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * L) / n,
      r = detail === 3 ? 0.14 : 0.45;
    if (posts.some((p) => Math.abs(p - u) < 0.7)) continue;
    fbox(out, 'stone', F, u - r, u + r, 18.35, 19.9, -0.2 - r, -0.2 + r, STONE_LIGHT);
  }
}

function basement(out, F, L, bays, detail, ext = 0) {
  if (detail === 0) return flat(out, 'base', F, 0, L, DEEP, FOOT, 0.25, BASE);
  fbox(out, 'base', F, -0.35 * ext, L + 0.35 * ext, DEEP, FOOT - 0.3, -0.3, 0.35, BASE);
  if (detail === 1) return;
  fbox(out, 'stone', F, -0.5 * ext, L + 0.5 * ext, FOOT - 0.35, FOOT, -0.3, 0.55, STONE_LIGHT, { bottom: true });
  fbox(out, 'base', F, -0.5 * ext, L + 0.5 * ext, DEEP, -4.2, -0.3, 0.5, WET);
  if (detail === 3) for (let y = -3.6; y < 1.6; y += 0.72) flat(out, 'base', F, 0, L, y, y + 0.07, 0.41, BASE_DARK);
  for (let i = 0; i < bays; i++) {
    const u = ((i + 0.5) * L) / bays;
    if (detail > 1) flat(out, 'base', F, u - 1.05, u + 1.05, -1.5, 1.3, 0.46, BASE_DARK);
    flat(out, 'glass', F, u - 0.75, u + 0.75, -1.2, 0.6, 0.52, GLASS);
  }
}

/** Giant pilaster (or half column) with Corinthian capital. */
function order(out, F, u, detail, column) {
  if (detail === 0) return;
  if (!column) {
    const w = 0.62;
    if (detail === 1) return flat(out, 'stone', F, u - w, u + w, FOOT, CAP, 0.25, STONE_LIGHT);
    if (detail > 2) fbox(out, 'stone', F, u - w - 0.2, u + w + 0.2, FOOT, FOOT + 1, 0, 0.5, STONE_DARK);
    fbox(out, 'stone', F, u - w, u + w, FOOT, 12.9, 0, 0.32, STONE_LIGHT);
    if (detail > 1) fbox(out, 'stone', F, u - w - 0.22, u + w + 0.22, 12.8, CAP, 0, 0.52, STONE_DARK, { bottom: true });
    return;
  }
  const [x, , z] = F.P(u, 0, 0.55),
    r = 0.78,
    n = pick(detail, 4, 4, 8, 18);
  if (detail === 1) return lathe(out, 'stone', [x, z], [[FOOT, r * 1.2, r * 1.2], [CAP, r, r]], n, STONE_LIGHT, { capBottom: false });
  lathe(out, 'stone', [x, z], [[FOOT - 0.1, r * 1.35, r * 1.35], [FOOT + 0.5, r * 1.3, r * 1.3], [FOOT + 0.9, r, r], [12.7, r * 0.86, r * 0.86]].filter((_, i) => detail > 2 || i !== 1), n, STONE, { capBottom: false });
  lathe(out, 'stone', [x, z], [[12.6, r * 0.9, r * 0.9], [13.9, r * 1.35, r * 1.35], [CAP, r * 1.4, r * 1.4]], n, STONE_DARK, { capBottom: true });
}

/** A standing figure on a pedestal: robe, shoulders, head. */
function figure(out, [x, z], y, h, detail, color = FIGURE) {
  const n = pick(detail, 3, 4, 5, 9);
  lathe(out, 'statue', [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.45, h * 0.13, h * 0.13], [y + h * 0.74, h * 0.17, h * 0.13], [y + h * 0.82, h * 0.06, h * 0.06]], n, color);
  if (detail > 1) lathe(out, 'statue', [x, z], [[y + h * 0.8, h * 0.05, h * 0.05], [y + h * 0.9, h * 0.075, h * 0.075], [y + h, h * 0.02, h * 0.02]], n, color);
}

function wing(out, F, L, bays, detail) {
  basement(out, F, L, bays, detail);
  const s = L / bays;
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * s;
    if (detail === 0) {
      if (i % 2 === 0) flat(out, 'glass', F, u - 1, u + s + 1 > L ? L - 0.4 : u + s + 1, 3.2, 13.2, 0.12, rgb('6d685f'));
      continue;
    }
    sash(out, F, u, 2.8, 2.1, 5.3, detail, { round: true });
    sash(out, F, u, 10.5, 1.95, 3, detail);
    if (detail > 1) {
      fbox(out, 'stone', F, u - 1.4, u + 1.4, 10.05, 10.35, 0, 0.3, STONE_LIGHT, { bottom: true });
      if (detail > 2) fbox(out, 'statue', F, u - 0.3, u + 0.3, 8.1, 9.3, 0, 0.34, STONE_DARK, { bottom: true });
      else flat(out, 'statue', F, u - 0.35, u + 0.35, 8.1, 9.3, 0.2, STONE_DARK);
    }
  }
  for (let i = bays > 1 ? 0 : 1; i <= bays; i++) order(out, F, Math.min(L - 0.7, Math.max(0.7, i * s)), detail, false);
  crown(out, F, L, detail, Array.from({ length: bays + 1 }, (_, i) => Math.min(L - 0.55, Math.max(0.55, i * s))));
}

/** Pedimented pavilion: paired columns either side of a tall window bay. */
function pavilion(out, F, L, detail) {
  basement(out, F, L, 3, detail);
  const m = L / 2;
  if (detail > 0) {
    for (const u of [1.1, 3.2, L - 3.2, L - 1.1]) order(out, F, u, detail, true);
    sash(out, F, m, 2.8, 3, 5.6, detail, { round: true });
    sash(out, F, m, 10.2, 2.9, 3.3, detail);
    if (detail > 1) {
      for (const [a, b] of [[0.1, 4.3], [L - 4.3, L - 0.1]]) fbox(out, 'stone', F, a, b, FOOT - 1.8, FOOT, 0, 1.5, STONE_DARK);
      fbox(out, 'stone', F, m - 2, m + 2, 9.4, 10, 0, 0.5, STONE_LIGHT, { bottom: true });
      fbox(out, 'stone', F, 0, L, CAP, CORNICE, 0, 0.55, STONE);
    }
  }
  crown(out, F, L, detail, [], { rail: false });
  // Pediment with a dark field and roof running back.
  const d = detail ? 1.2 : 0.8,
    Y = CORNICE,
    G = Y + 4.1,
    back = -4.5;
  // Both walls reach the roof planes.
  tri(out, 'stone', F.P(-0.3, Y, d - 0.35), F.P(L + 0.3, Y, d - 0.35), F.P(m, G, d - 0.35), STONE_LIGHT);
  tri(out, 'stone', F.P(L + 0.3, Y, back), F.P(-0.3, Y, back), F.P(m, G, back), STONE_DARK);
  quad4(out, 'roof', F.P(L + 0.3, Y, d), F.P(L + 0.3, Y, back), F.P(m, G, back), F.P(m, G, d), DECK);
  quad4(out, 'roof', F.P(-0.3, Y, back), F.P(-0.3, Y, d), F.P(m, G, d), F.P(m, G, back), DECK);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const p = (k, dy, e) => F.P(m + s * (m + 0.3) * (1 - k), Y + (G - Y) * k + dy, e);
    const q = [p(0, 0, d), p(0, 0.6, d), p(1, 0.6, d), p(1, 0, d)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), STONE_DARK);
    const t = [p(0, 0.6, d), p(0, 0.6, d - 1), p(1, 0.6, d - 1), p(1, 0.6, d)];
    quad4(out, 'stone', ...(s > 0 ? t : t.reverse()), STONE_DARK);
    const u = [p(0, 0, d - 1), p(1, 0, d - 1), p(1, 0.6, d - 1), p(0, 0.6, d - 1)];
    quad4(out, 'stone', ...(s > 0 ? u.reverse() : u), STONE_DARK);
  }
  if (detail > 1) {
    // Seated groups at the corners, one figure on the ridge, a flagpole behind.
    for (const u of [0.6, L - 0.6]) {
      const [x, , z] = F.P(u, 0, -0.4);
      abox(out, 'stone', [x - 0.8, Y, z - 0.8], [x + 0.8, Y + 1.7, z + 0.8], STONE_DARK, { bottom: false });
      figure(out, [x, z], Y + 1.6, 2.7, detail);
      const [a, , b] = F.P(u + (u < m ? 1 : -1) * 0.9, 0, -0.2);
      figure(out, [a, b], Y + 0.6, 2, detail);
    }
    const [x, , z] = F.P(m, 0, -2.6);
    beam(out, 'statue', [x, G - 0.5, z], [x, G + 9, z], 0.16, 0.16, FRAME);
  }
}

/** One arcade bay of the round entrance front. */
function archBay(out, i, detail) {
  const [a, b] = detail > 1 ? [onArc((i + 0.2) / BAYS), onArc((i + 0.8) / BAYS)] : [onArc(i / BAYS), onArc((i + 1) / BAYS)];
  const F = wallFace(a, b),
    L = F.length,
    m = L / 2;
  const steps = pick(detail, 2, 3, 6, 12);
  if (detail > 1) {
    flat(out, 'stone', F, 0, L, FOOT, CAP, 0.05, WARM);
    fan(out, 'stone', arch(m, 0.4, 4.4, 7.3, steps).map(([u, y]) => F.P(u, y, 0.14)), STONE_LIGHT);
  }
  fan(out, 'glass', arch(m, 0.4, 3.5, 6.8, steps).map(([u, y]) => F.P(u, y, 0.22)), VOID);
  if (detail === 0) return;
  sash(out, F, m, 10.3, 2.3, 3.1, detail, { d: 0.16, frame: WARM });
  if (detail < 2) return;
  fbox(out, 'stone', F, m - 1.9, m + 1.9, 8.5, 8.9, 0, 1, WARM, { bottom: true });
  fbox(out, 'stone', F, m - 1.7, m + 1.7, 9.7, 9.95, 0.6, 0.95, WARM, { bottom: true });
  for (let k = 0; k < (detail === 3 ? 7 : 3); k++) {
    const u = m - 1.5 + (3 * k) / (detail === 3 ? 6 : 2);
    fbox(out, 'stone', F, u - 0.1, u + 0.1, 8.85, 9.75, 0.68, 0.88, STONE_LIGHT);
  }
  fbox(out, 'statue', F, m - 0.4, m + 0.4, 7.1, 8.3, 0.1, 0.5, WARM, { bottom: true });
  fbox(out, 'stone', F, m - 1.7, m + 1.7, 13.55, 13.95, 0, 0.45, WARM, { bottom: true });
  // Iron gate under the arch.
  if (detail === 3) {
    for (let k = 0; k < 8; k++) flat(out, 'statue', F, m - 1.62 + k * 0.45, m - 1.56 + k * 0.45, 0.4, 2.2, 0.3, rgb('4a4a48'));
    flat(out, 'statue', F, m - 1.72, m + 1.72, 1.9, 1.98, 0.32, rgb('4a4a48'));
  }
}

function rotunda(out, detail) {
  const pts = detail === 2 ? Array.from({ length: 15 }, (_, i) => onArc(i / 14)) : arcPoints(detail);
  for (let i = 0; i + 1 < pts.length; i++) {
    const F = wallFace(pts[i], pts[i + 1]),
      L = F.length,
      e = 0.16;
    if (detail > 0) fbox(out, 'base', F, -0.1, L + 0.1, DEEP, 0.2, -0.3, 0.3, BASE);
    crown(out, F, L, detail, detail === 2 ? [i % 2 === 0 ? 0 : L] : detail > 2 && L < 3 ? [i % 3 === 0 ? 0 : L] : [], { ext: e });
  }
  for (let i = 0; i < BAYS; i++) archBay(out, i, detail);
  if (detail > 0)
    for (let i = 0; i <= BAYS; i++) {
      const p = onArc(i / BAYS, R - 0.05),
        q = onArc(i / BAYS, R + 1),
        n = [q[0] - p[0], q[1] - p[1]],
        k = Math.hypot(n[0], n[1]),
        F = facade(p, [n[1] / k, -n[0] / k]);
      const G = F.normal[0] * n[0] + F.normal[1] * n[1] > 0 ? F : facade(p, [-n[1] / k, n[0] / k]);
      order(out, G, 0, detail, true);
      if (detail > 1) fbox(out, 'stone', G, -1.15, 1.15, -0.5, FOOT, -0.3, 1.5, STONE_DARK);
      if (detail > 1) {
        const s = onArc(i / BAYS, R - 0.2);
        figure(out, s, RAIL - 0.05, 3, detail);
      }
    }
  // Three steps up from the terrace of the bridge, in front of the three middle arches. The outer arches
  // stand over the river, so the steps end where the quay walls of the terrace meet the building.
  for (const [r, y] of detail > 1 ? [[R + 3.6, 0.17], [R + 3.1, 0.33], [R + 2.6, 0.5]] : [[R + 3, 0.45]]) {
    const n = pick(detail, 3, 3, 6, 12);
    const ring = [...Array.from({ length: n + 1 }, (_, i) => onArc((2 + (3 * i) / n) / BAYS, r)), [C[0], C[1]]];
    extrude(out, 'base', ring, -1.2, y, DECK, {});
  }
  // Rooflights round the dome.
  if (detail > 1)
    for (let i = 1; i < 6; i++) {
      const p = onArc((i + 0.5) / BAYS, 20),
        q = onArc((i + 0.5) / BAYS, 17.6);
      beam(out, 'roof', [p[0], 17.9, p[1]], [q[0], 17.9, q[1]], 4.4, 1.6, ROOF);
    }
}

/** Copper dome on a stone drum with bull's-eyes, ribs, crowned lucarnes and an urned lantern platform. */
function greatDome(out, detail) {
  const n = pick(detail, 10, 14, 26, 56);
  lathe(out, 'stone', C, [[CORNICE - 0.4, 16.3, 16.3], [26.6, 16, 16], [26.7, 16.5, 16.5], [27.3, 16.5, 16.5], [27.35, 16, 16], [28.3, 15.9, 15.9], [28.8, 16.5, 16.5], [29, 16.4, 16.4]].filter((_, i) => detail > 1 || [0, 1, 7].includes(i)), n, STONE);
  const profile = [[28.9, 15.9], [31, 15.6], [33.2, 14.85], [35.4, 13.6], [37.4, 11.8], [39.2, 9.3], [40.3, 6.7]];
  lathe(out, 'copper', C, profile.filter((_, i) => detail > 1 || i % 2 === 0).map(([y, r]) => [y, r, r]), n, COPPER);
  const at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
  const rAt = (y) => {
    for (let i = 0; i + 1 < profile.length; i++) if (y <= profile[i + 1][0]) return profile[i][1] + ((profile[i + 1][1] - profile[i][1]) * (y - profile[i][0])) / (profile[i + 1][0] - profile[i][0]);
    return 6.7;
  };
  lathe(out, 'copper', C, [[40.2, 6.9, 6.9], [40.9, 6.7, 6.7], [41, 5.9, 5.9], [42, 5.7, 5.7], [42.05, 6.1, 6.1], [43.5, 6, 6], [43.55, 5.4, 5.4], [42.6, 5.2, 5.2]].filter((_, i) => detail > 1 || [0, 5, 7].includes(i)), n, COPPER);
  lathe(out, 'glass', C, [[42.5, 5.2, 5.2], [43.6, 0, 0]], pick(detail, 6, 8, 16, 24), rgb('8d989c'));
  if (detail === 0) return;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const on = (ang, r) => facade(at(ang, r), [Math.sin(ang), -Math.cos(ang)]);
    // Bull's-eyes between buttress strips.
    const F = on(a, 16.05),
      k = pick(detail, 6, 6, 12, 24);
    const oval = (g, d) => Array.from({ length: k }, (_, j) => F.P((1.75 + g) * Math.cos((j / k) * Math.PI * 2), 23 + (1.45 + g) * Math.sin((j / k) * Math.PI * 2), d));
    if (detail > 1) fan(out, 'stone', oval(0.4, 0.14), STONE_LIGHT);
    fan(out, 'glass', oval(0, detail > 1 ? 0.22 : 0.16), GLASS);
    for (const s of [-1, 1]) {
      const G = on(a + s * 0.27, 16);
      if (detail > 1) fbox(out, 'stone', G, -0.6, 0.6, CORNICE, 26.7, -0.3, 0.35, STONE_DARK);
      // Ribs in pairs up the copper.
      const b = a + s * 0.27;
      for (let j = 0; j + 1 < profile.length; j += detail > 1 ? 1 : 2) {
        const [p, q] = [profile[j], profile[Math.min(j + (detail > 1 ? 1 : 2), profile.length - 1)]];
        const wing2 = (r, y, t, d) => [C[0] + (r + d) * Math.cos(b) - t * Math.sin(b), y, C[1] + (r + d) * Math.sin(b) + t * Math.cos(b)];
        const [w0, w1] = [0.55 * (p[1] / 16) + 0.1, 0.55 * (q[1] / 16) + 0.1];
        quad4(out, 'copper', wing2(p[1], p[0], w0, 0.16), wing2(p[1], p[0], -w0, 0.16), wing2(q[1], q[0], -w1, 0.16), wing2(q[1], q[0], w1, 0.16), COPPER_LIGHT);
      }
    }
    // Lucarne with its gilded crown.
    const y = 33.2,
      r = rAt(y);
    const D = on(a, r - 1.6);
    fbox(out, 'copper', D, -0.95, 0.95, y - 0.6, y + 2.3, 0, 2, COPPER_LIGHT, { bottom: true });
    if (detail > 1) {
      flat(out, 'glass', D, -0.45, 0.45, y, y + 1.6, 2.08, GLASS);
      tri(out, 'copper', D.P(-1.15, y + 2.3, 2.15), D.P(1.15, y + 2.3, 2.15), D.P(0, y + 3, 2.15), COPPER);
      quad4(out, 'copper', D.P(1.15, y + 2.3, 2.15), D.P(1.15, y + 2.3, 0), D.P(0, y + 3, 0), D.P(0, y + 3, 2.15), COPPER);
      quad4(out, 'copper', D.P(-1.15, y + 2.3, 0), D.P(-1.15, y + 2.3, 2.15), D.P(0, y + 3, 2.15), D.P(0, y + 3, 0), COPPER);
      const c = D.P(0, 0, 1.4);
      lathe(out, 'statue', [c[0], c[2]], [[y + 2.7, 0.45, 0.45], [y + 3.3, 0.55, 0.55], [y + 3.9, 0.12, 0.12]], detail === 3 ? 8 : 5, GOLD);
    }
    // Verdigris urns on the platform.
    const u = at((i / 8) * Math.PI * 2, 5.8);
    lathe(out, 'copper', u, [[43.4, 0.4, 0.4], [44, 0.22, 0.22], [44.9, 0.55, 0.55], [45.5, 0.3, 0.3], [46.1, 0.05, 0.05]], pick(detail, 3, 4, 6, 10), GREEN);

  }
}

function smallDome(out, detail) {
  const c = [41.4, 0.1],
    n = pick(detail, 8, 10, 20, 40);
  lathe(out, 'stone', c, [[CORNICE - 0.4, 10.2, 10.2], [22, 10.1, 10.1], [22.1, 10.5, 10.5], [22.8, 10.5, 10.5]].filter((_, i) => detail > 1 || i % 2 === 0), n, STONE);
  lathe(out, 'copper', c, [[22.7, 10.2, 10.2], [25.3, 9.7, 9.7], [27.8, 8.3, 8.3], [29.8, 6.1, 6.1], [30.9, 3.7, 3.7], [31, 3.9, 3.9], [31.8, 3.8, 3.8]].filter((_, i) => detail > 1 || i % 2 === 0), n, COPPER);
  lathe(out, 'glass', c, [[31.7, 3.5, 3.5], [32.6, 0, 0]], pick(detail, 5, 8, 14, 20), rgb('a5b0b2'));
  if (detail < 1) return;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2,
      F = facade([c[0] + 10.1 * Math.cos(a), c[1] + 10.1 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    sash(out, F, 0, 18.6, 2.1, 2.7, Math.min(detail, 2), { round: true, d: 0.12 });
    if (detail > 1) {
      const b = (i / 8) * Math.PI * 2;
      for (const [y, r, Y, q] of [[22.8, 10.2, 25.3, 9.7], [25.3, 9.7, 27.8, 8.3], [27.8, 8.3, 29.8, 6.1], [29.8, 6.1, 30.9, 3.7]])
        beam(out, 'copper', [c[0] + r * Math.cos(b), y, c[1] + r * Math.sin(b)], [c[0] + q * Math.cos(b), Y, c[1] + q * Math.sin(b)], 0.35, 0.3, COPPER_LIGHT);
    }
  }
}

/** Low rooflight ridge over a gallery: centre line a → b, width w. */
function ridge(out, a, b, w, y0, y1, color, detail) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(b[0] - a[0]) / L, (b[1] - a[1]) / L]),
    h = L / 2,
    k = w / 2,
    hip = Math.min(k, h * 0.5);
  const P = F.P;
  if (y0 > CORNICE + 0.3) for (const [p, q] of [[P(-h, 0, k), P(h, 0, k)], [P(h, 0, k), P(h, 0, -k)], [P(h, 0, -k), P(-h, 0, -k)], [P(-h, 0, -k), P(-h, 0, k)]])
    quad4(out, 'stone', [p[0], CORNICE - 0.2, p[2]], [q[0], CORNICE - 0.2, q[2]], [q[0], y0, q[2]], [p[0], y0, p[2]], STONE);
  quad4(out, 'roof', P(-h, y0, k), P(h, y0, k), P(h - hip, y1, 0), P(-h + hip, y1, 0), color);
  quad4(out, 'roof', P(h, y0, -k), P(-h, y0, -k), P(-h + hip, y1, 0), P(h - hip, y1, 0), color);
  tri(out, 'roof', P(h, y0, k), P(h, y0, -k), P(h - hip, y1, 0), color);
  tri(out, 'roof', P(-h, y0, -k), P(-h, y0, k), P(-h + hip, y1, 0), color);
  if (detail === 3) {
    const n = Math.round((L - 2 * hip) / 2.4);
    for (let i = 0; i <= n; i++) {
      const u = -h + hip + ((L - 2 * hip) * i) / Math.max(1, n);
      for (const s of [-1, 1]) beam(out, 'roof', P(u, y0 + 0.05, s * k), P(u, y1 + 0.05, 0), 0.14, 0.1, ROOF_DARK);
    }
  }
}

function roofs(out, detail) {
  const y0 = CORNICE - 0.1,
    y1 = 20;
  const list = [
    [[-29, -23.2], [20.4, -39.4], 6.2, ROOF], [[-26, -18], [-9.5, -23.2], 5, ROOF], [[1.6, -26], [23.4, -33.6], 5.4, ROOF],
    [[-4.6, -26.6], [2.8, -6.6], 8.6, ROOF], [[3.2, 7.6], [-4.2, 27.2], 10, ROOF], [[-27.6, 24.2], [21, 41], 5.6, ROOF],
    [[-25.2, 17.4], [-11, 22.2], 5, ROOF], [[9, 29.4], [19.6, 33.2], 5, ROOF], [[41.4, 12.6], [30.8, 40], 9, ROOF],
    [[23, 43], [32.4, 46.2], 6, ROOF], [[26.6, -44.8], [39.2, -10.8], 9, ROOF], [[35, -40.4], [63.4, -51], 8.4, ROOF],
    [[64.8, -41], [52.4, -8.8], 6.4, ROOF],
  ];
  for (const [a, b, w, color] of detail === 0 ? list.filter((r) => r[2] > 5.5) : list) ridge(out, a, b, w, y0, y1, color, detail);
  // The basilica and the hall that leads to it, under plain ridge roofs.
  ridge(out, [-19, 0.4], [-0.5, 0.4], 7.4, 18.2, 20.4, ROOF, detail);
  ridge(out, [7.6, 0.4], [32, 0.4], 16.8, 18, 21.6, ROOF_DARK, detail);
}

function mass(out, detail) {
  const ring = [...arcPoints(detail), ...REST];
  // The courts are cut only where they can be seen; from afar they are dark pits painted on the roof.
  extrude(out, 'stone', ring, DEEP, CORNICE, STONE, { topSlot: 'roof', topColor: DECK, holes: detail === 0 ? COURTS.slice(0, 2) : COURTS });
  for (const c of detail === 0 ? COURTS.slice(0, 2) : COURTS) extrude(out, 'base', c, -1, 0.35, COURT, {});
  REST.forEach((a, i) => {
    const e = EDGES[i];
    if (!e) return;
    const F = wallFace(a, REST[i + 1]);
    (e[1] === 'pavilion' ? pavilion : wing)(out, F, F.length, e[1] === 'pavilion' ? detail : e[0], e[1] === 'pavilion' ? undefined : detail);
  });
  if (detail > 1)
    for (const c of COURTS)
      c.forEach((a, i) => {
        // Court walls: plain rows of windows.
        const b = c[(i + 1) % c.length];
        let F = wallFace(a, b);
        const mid = c.reduce((m, p) => [m[0] + p[0] / c.length, m[1] + p[1] / c.length], [0, 0]);
        if ((mid[0] - a[0]) * F.normal[0] + (mid[1] - a[1]) * F.normal[1] < 0) F = wallFace(b, a);
        const n = Math.floor(F.length / 4.6);
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) * F.length) / n;
          for (const [y, h] of [[3, 4.6], [10.4, 3]]) sash(out, F, u, y, 1.9, h, Math.min(detail, 2), { d: 0.08 });
        }
      });
  if (detail > 0) {
    // Goods porch toward the viaduct.
    const F = facade([64.4, -28.6], [0.36, -0.933]);
    fbox(out, 'stone', F, -3, 3, DEEP, 10.6, -1, 4.8, STONE);
    fbox(out, 'stone', F, -3.2, 3.2, 10.4, 11, -1, 5, STONE_DARK, { bottom: true });
    if (detail > 1) for (const u of [-1.4, 1.4]) sash(out, F, u, 5.4, 1.3, 2.8, 2, { d: 4.9 });
  }
}

function build(out, detail) {
  mass(out, detail);
  rotunda(out, detail);
  roofs(out, detail);
  greatDome(out, detail);
  smallDome(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['base', 'stone', 'roof', 'copper', 'statue', 'glass'] });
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

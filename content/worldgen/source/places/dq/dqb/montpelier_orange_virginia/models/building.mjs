/**
 * Montpelier, the house of James and Dolley Madison near Orange, Virginia, as restored to its look of
 * 1820: a two-story house of Flemish-bond brick about 27 m long under a hipped shingle roof, the great
 * Tuscan portico of the front with four white columns and a lunette in its pediment, a one-story wing with
 * a railed flat roof at each end, and the colonnade of the garden front with its terrace.
 *
 * Frame (footprint.json): the origin lies in the middle of the house, +X runs southwest along the front and
 * +Z northwest, out of the portico toward the Blue Ridge; Y 0 is the leveled ground. Plan from OpenStreetMap,
 * heights scaled from a square-on photograph (reference-observations.json). Levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const BRICK = rgb('c08673'),
  BRICK2 = rgb('b47a69'),
  SHINGLE = rgb('8f8880'),
  PAINT = rgb('ece7da'),
  WHITE = rgb('f6f4ef'),
  STEP = rgb('dcd8cc');
const GLASS = rgb('46525a'),
  SHUTTER = rgb('2f5a48'),
  SHUTTER2 = rgb('295040'),
  DOOR = rgb('d3a25c'),
  DOOR2 = rgb('a98a70');

/** Convex plate standing off a wall. `points` are [u, y], counterclockwise seen from the front. */
function plate(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    quad4(out, slot, F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), color);
  }
}

/** Half disc or half ellipse on the wall, its flat side at height y. */
const lunette = (u, y, w, h, n) =>
  Array.from({ length: n + 1 }, (_, i) => [u + w * Math.cos((Math.PI * i) / n), y + h * Math.sin((Math.PI * i) / n)]);

/** A sash window with its painted frame, glazing bars and, where asked, shutters. */
function sash(out, L, F, u, y, w, h, { shutters = false, closed = false, cols = 3, rows = 4, frame = 0.13, sill = true } = {}) {
  if (L === 0) {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, -0.1, 0.14, closed ? SHUTTER : GLASS, { bottom: true });
    return;
  }
  const d = L > 1 ? 0.07 : 0.12;
  fbox(out, 'trim', F, u - w / 2 - frame, u + w / 2 + frame, y - 0.08, y + h + frame, -0.1, d, PAINT, { bottom: true });
  if (closed) {
    for (const s of L > 1 ? [-1, 1] : [0]) {
      const c = u + (s * w) / 4,
        half = s ? w / 4 - 0.015 : w / 2;
      fbox(out, 'dark', F, c - half, c + half, y, y + h, d - 0.02, d + 0.06, SHUTTER, { bottom: true });
      if (L > 2) for (const [a, b] of [[0.06, 0.48], [0.53, 0.95]]) fbox(out, 'dark', F, c - half + 0.07, c + half - 0.07, y + h * a, y + h * b, d + 0.06, d + 0.08, SHUTTER2, { bottom: true });
    }
  } else {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, d - 0.02, d + 0.05, GLASS, { bottom: true });
    if (L > 1) {
      const bars = L > 2 ? cols : 2,
        rails = L > 2 ? rows : 2,
        e = d + 0.05,
        t = L > 2 ? 0.022 : 0.03;
      for (let i = 1; i < bars; i++) fbox(out, 'trim', F, u - w / 2 + (w * i) / bars - t, u - w / 2 + (w * i) / bars + t, y, y + h, e, e + 0.03, PAINT);
      for (let i = 1; i < rails; i++) {
        const k = i * 2 === rails ? 1.7 : 1;
        fbox(out, 'trim', F, u - w / 2, u + w / 2, y + (h * i) / rails - t * k, y + (h * i) / rails + t * k, e, e + 0.035, PAINT, { bottom: true });
      }
    }
  }
  if (sill && L > 1) fbox(out, 'trim', F, u - w / 2 - frame - 0.06, u + w / 2 + frame + 0.06, y - 0.2, y - 0.06, -0.1, d + 0.09, PAINT, { bottom: true });
  if (shutters)
    for (const s of [-1, 1]) {
      const c = u + s * (w / 2 + frame + w / 4 + 0.02);
      fbox(out, 'dark', F, c - w / 4, c + w / 4, y - 0.02, y + h + 0.04, -0.1, d + 0.03, SHUTTER, { bottom: true });
      if (L > 2) for (const [a, b] of [[0.05, 0.48], [0.53, 0.96]]) fbox(out, 'dark', F, c - w / 4 + 0.07, c + w / 4 - 0.07, y + h * a, y + h * b, d + 0.03, d + 0.055, SHUTTER2, { bottom: true });
    }
}

/** A panelled door in its frame with a light over it. */
function door(out, L, F, u, y, w, h, { light = 0.45, color = DOOR, frame = 0.16 } = {}) {
  const d = L > 1 ? 0.08 : 0.13;
  if (L > 0) fbox(out, 'trim', F, u - w / 2 - frame, u + w / 2 + frame, y, y + h + frame, -0.1, d, PAINT, { bottom: true });
  const top = y + h - (L > 1 ? light : 0);
  fbox(out, 'dark', F, u - w / 2, u + w / 2, y + 0.02, top, d - 0.02, d + 0.05, color, { bottom: true });
  if (L > 1 && light > 0) {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, top + 0.07, y + h, d - 0.02, d + 0.04, GLASS, { bottom: true });
    if (L > 2) for (let i = 1; i < 4; i++) fbox(out, 'trim', F, u - w / 2 + (w * i) / 4 - 0.02, u - w / 2 + (w * i) / 4 + 0.02, top + 0.07, y + h, d + 0.04, d + 0.07, PAINT);
  }
  if (L > 2)
    for (const s of [-1, 1])
      for (const [a, b] of [[0.05, 0.36], [0.42, 0.8], [0.85, 0.96]]) {
        const c = u + (s * w) / 4;
        fbox(out, 'dark', F, c - w / 4 + 0.09, c + w / 4 - 0.07, y + (top - y) * a, y + (top - y) * b, d + 0.05, d + 0.075, color.map((v) => v * 0.9), { bottom: true });
      }
}

/** Slab with a rectangular plan, `proud` of the given walls on every side. */
const course = (out, slot, [x0, x1, z0, z1], y0, y1, proud, color) => abox(out, slot, [x0 - proud, y0, z0 - proud], [x1 + proud, y1, z1 + proud], color);

/** Row of small blocks under a cornice. */
function dentils(out, F, u0, u1, y0, y1, d0, d1, pitch, width, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - width / 2, u + width / 2, y0, y1, d0, d1, color, { bottom: true });
  }
}

/** Hipped roof over a rectangle; the ridge runs along the longer side. */
function hipRoof(out, slot, [x0, x1, z0, z1], eave, ridge, color) {
  const alongX = x1 - x0 >= z1 - z0,
    k = Math.min(x1 - x0, z1 - z0) / 2,
    r0 = alongX ? [x0 + k, ridge, (z0 + z1) / 2] : [(x0 + x1) / 2, ridge, z0 + k],
    r1 = alongX ? [x1 - k, ridge, (z0 + z1) / 2] : [(x0 + x1) / 2, ridge, z1 - k];
  const a = [x0, eave, z1],
    b = [x1, eave, z1],
    c = [x1, eave, z0],
    d = [x0, eave, z0];
  if (alongX) {
    quad4(out, slot, a, b, r1, r0, color);
    quad4(out, slot, c, d, r0, r1, color);
    tri(out, slot, b, c, r1, color);
    tri(out, slot, d, a, r0, color);
  } else {
    tri(out, slot, a, b, r1, color);
    tri(out, slot, c, d, r0, color);
    quad4(out, slot, b, c, r0, r1, color);
    quad4(out, slot, d, a, r1, r0, color);
  }
}

/** Brick chimney with its corbelled cap. */
function chimney(out, L, x, z, w, d, y0, y1) {
  abox(out, 'brick', [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], BRICK, { bottom: false });
  if (L < 1) return;
  abox(out, 'brick', [x - w / 2 - 0.1, y1 - 0.55, z - d / 2 - 0.1], [x + w / 2 + 0.1, y1 - 0.2, z + d / 2 + 0.1], BRICK2);
  if (L > 1) abox(out, 'dark', [x - w / 2 + 0.16, y1 - 0.1, z - d / 2 + 0.16], [x + w / 2 - 0.16, y1 + 0.05, z + d / 2 - 0.16], GLASS, { bottom: false });
}

/** Tuscan or Doric column with its base, tapered shaft and square cap. */
function column(out, L, slot, x, z, y0, y1, r, color) {
  if (L === 0) {
    abox(out, slot, [x - r, y0, z - r], [x + r, y1, z + r], color);
    return;
  }
  const h = y1 - y0,
    sides = [4, 6, 10, 20][L],
    rows = L > 1 ? [[y0, r * 1.22], [y0 + 0.16, r * 1.22], [y0 + 0.2, r], [y0 + h * 0.4, r * 0.97], [y1 - 0.42, r * 0.8], [y1 - 0.36, r * 0.9], [y1 - 0.3, r * 0.82], [y1 - 0.18, r * 1.06]] : [[y0, r], [y1 - 0.15, r * 0.84]];
  lathe(out, slot, [x, z], rows.map(([y, q]) => [y, q, q]), sides, color);
  abox(out, slot, [x - r * 1.12, y1 - 0.18, z - r * 1.12], [x + r * 1.12, y1, z + r * 1.12], color);
}

const C = -0.8,
  MAIN = [C - 13.5, C + 13.5, -6.6, 6],
  EAVE = 8.35,
  RIDGE = 11.9,
  FLOOR = 1.45;

/** Railing of crossed laths between posts, round the flat roofs. */
function railing(out, L, a, b, y) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.9)),
    at = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[2] + (b[2] - a[2]) * t],
    w = L > 2 ? 0.055 : 0.08;
  beam(out, 'trim', at(0, 0.78), at(1, 0.78), 0.1, 0.09, PAINT);
  beam(out, 'trim', at(0, 0.12), at(1, 0.12), 0.08, 0.08, PAINT);
  for (let i = 0; i <= n; i++) if (L > 1 || i % 2 === 0) beam(out, 'trim', at(i / n, 0), at(i / n, 0.84), 0.11, 0.11, PAINT);
  if (L < 2) return;
  for (let i = 0; i < n; i++) {
    const s = (k) => (i + k) / n;
    if (L > 2) {
      beam(out, 'trim', at(s(0.03), 0.14), at(s(0.64), 0.76), w, w, PAINT);
      beam(out, 'trim', at(s(0.36), 0.14), at(s(0.97), 0.76), w, w, PAINT);
      beam(out, 'trim', at(s(0.03), 0.76), at(s(0.64), 0.14), w, w, PAINT);
      beam(out, 'trim', at(s(0.36), 0.76), at(s(0.97), 0.14), w, w, PAINT);
    } else {
      beam(out, 'trim', at(s(0.03), 0.14), at(s(0.97), 0.76), w, w, PAINT);
      beam(out, 'trim', at(s(0.03), 0.76), at(s(0.97), 0.14), w, w, PAINT);
    }
  }
}

function mainBlock(out, L) {
  const [x0, x1, z0, z1] = MAIN;
  abox(out, 'brick', [x0, -1.4, z0], [x1, EAVE - 0.1, z1], BRICK, { bottom: false });
  const front = facade([C, z1], [1, 0]),
    back = facade([C, z0], [-1, 0]),
    right = facade([x1, -0.3], [0, -1]),
    left = facade([x0, -0.3], [0, 1]);
  if (L > 0) {
    course(out, 'trim', MAIN, EAVE - 0.55, EAVE - 0.2, L > 1 ? 0.1 : 0.14, PAINT);
    if (L > 1)
      for (const [F, h] of [[front, 13.5], [back, 13.5], [right, 6.3], [left, 6.3]]) {
        if (F === front) for (const s of [-1, 1]) dentils(out, F, Math.min(s * 13.5, s * 8.2), Math.max(s * 13.5, s * 8.2), EAVE - 0.34, EAVE - 0.18, 0.05, 0.3, L > 2 ? 0.42 : 0.8, L > 2 ? 0.2 : 0.4, PAINT);
        else dentils(out, F, -h, h, EAVE - 0.34, EAVE - 0.18, 0.05, 0.3, L > 2 ? 0.42 : 0.8, L > 2 ? 0.2 : 0.4, PAINT);
      }
  }
  course(out, 'trim', MAIN, EAVE - 0.2, EAVE, 0.5, PAINT);
  hipRoof(out, 'roof', [x0 - 0.52, x1 + 0.52, z0 - 0.52, z1 + 0.52], EAVE - 0.02, RIDGE, SHINGLE);
  // Water table and vents of the cellar.
  if (L > 1) {
    course(out, 'brick', MAIN, -1.4, 1.05, 0.06, BRICK2);
    for (const u of [-11, 11]) for (const F of [front, back]) fbox(out, 'trim', F, u - 0.5, u + 0.5, 0.35, 1, 0, 0.12, PAINT, { bottom: true });
  }
  for (const u of [-11.3, -8.75, 8.75, 11.3]) {
    sash(out, L, front, u, 2.2, 1, 2.1, { shutters: true, frame: 0.11 });
    sash(out, L, front, u, 5.95, 0.98, 1.55, { shutters: true, frame: 0.11 });
  }
  for (const u of [-10.6, 10.6]) {
    sash(out, L, back, u, 2.2, 1.15, 2.1, { shutters: true });
    sash(out, L, back, u, 5.95, 1.1, 1.55, { shutters: true, closed: false });
  }
  for (const u of [-5.4, -1.9, 1.9, 5.4]) sash(out, L, back, u, 5.85, 1.1, 1.65, { shutters: L > 0 });
  if (L > 0)
    for (const F of [right, left])
      for (const u of [-5.25, 5.25]) {
        sash(out, L, F, u, 2.2, 0.95, 2.1, { shutters: L > 1 });
        sash(out, L, F, u, 5.95, 0.95, 1.55, { shutters: L > 1 });
      }
  // Chimneys: a tall pair at the northeast end, one by the portico roof, one at the southwest end.
  chimney(out, L, x0 + 0.75, 2.6, 1, 1.5, EAVE - 1, 13.4);
  chimney(out, L, x0 + 0.95, -2.7, 1, 1.5, EAVE - 1, 13.1);
  chimney(out, L, C - 4.6, -1.8, 1.1, 1.3, RIDGE - 2.4, 13.3);
  chimney(out, L, x1 - 1.6, -0.6, 1.1, 1.4, EAVE, 13);
}

function portico(out, L) {
  const z1 = 13.1,
    F = facade([C, z1], [1, 0]),
    W = facade([C, 6], [1, 0]),
    half = 7.9;
  // Deck and the wide flight of wooden steps.
  abox(out, 'trim', [C - half - 0.2, -1.2, 5.9], [C + half + 0.2, FLOOR, z1 + 0.3], STEP, { bottom: false });
  const steps = [2, 3, 7, 7][L];
  for (let i = 0; i < steps; i++) {
    const y = FLOOR - (FLOOR * (i + 1)) / (steps + 0.6);
    abox(out, 'trim', [C - half - 0.5, -1.2, z1 + 0.2 + (2.1 * i) / steps], [C + half + 0.5, y, z1 + 0.3 + (2.1 * (i + 1)) / steps], i % 2 ? STEP : PAINT, { bottom: false });
  }
  if (L > 1)
    for (const u of [-half - 0.35, 0, half + 0.35]) {
      beam(out, 'dark', F.P(u, FLOOR + 0.9, 0.3), F.P(u, 0.95, 2.2), 0.05, 0.05, GLASS);
      beam(out, 'dark', F.P(u, 0, 2.2), F.P(u, 0.95, 2.2), 0.05, 0.05, GLASS);
      beam(out, 'dark', F.P(u, FLOOR, 0.3), F.P(u, FLOOR + 0.9, 0.3), 0.05, 0.05, GLASS);
    }
  // Four columns in front, a pair standing back beside them and half columns on the wall.
  const top = 7.35;
  for (const x of [-7.35, -2.45, 2.45, 7.35]) column(out, L, 'trim', C + x, 12.55, FLOOR, top, 0.54, WHITE);
  if (L > 0) for (const x of [-7.35, 7.35]) column(out, L, 'trim', C + x, 6.45, FLOOR, top, 0.5, WHITE);
  // Entablature, hollow behind: three beams and a ceiling.
  const e = [C - half, C + half, 5.9, z1];
  if (L > 0) {
    abox(out, 'trim', [e[0], top, z1 - 1.15], [e[1], 8.45, z1], PAINT);
    for (const s of [0, 1]) abox(out, 'trim', s ? [e[1] - 1.15, top, 5.9] : [e[0], top, 5.9], s ? [e[1], 8.45, z1 - 1.1] : [e[0] + 1.15, 8.45, z1 - 1.1], PAINT);
    abox(out, 'trim', [e[0] + 1, 7.75, 5.9], [e[1] - 1, 8.4, z1 - 1], STEP);
  } else abox(out, 'trim', [e[0], top, 5.9], [e[1], 8.5, z1], PAINT);
  if (L > 1) {
    fbox(out, 'trim', F, -half, half, top + 0.42, top + 0.5, 0, 0.09, WHITE, { bottom: true });
    dentils(out, F, -half, half, 8.32, 8.47, 0, 0.24, L > 2 ? 0.4 : 0.8, L > 2 ? 0.19 : 0.4, PAINT);
    const S = [facade([e[0], 9.5], [0, 1]), facade([e[1], 9.5], [0, -1])];
    for (const G of S) dentils(out, G, -3.4, 3.4, 8.32, 8.47, 0, 0.24, L > 2 ? 0.4 : 0.8, L > 2 ? 0.19 : 0.4, PAINT);
  }
  abox(out, 'trim', [e[0] - 0.4, 8.45, 5.9], [e[1] + 0.4, 8.68, z1 + 0.45], PAINT);
  // Pediment with its raking cornice and lunette; its roof runs back into the main ridge.
  const apex = 11.85,
    base = 8.66,
    w = half + 0.42;
  const zf = z1 + 0.45;
  plate(out, 'trim', F, [[-w + 0.5, base], [w - 0.5, base], [0, apex - 0.2]], -0.6, 0, WHITE);
  for (const s of [-1, 1]) {
    // Raking cornice as a sloping box.
    const p = (x, y, z) => [C + s * x, y, z];
    const a = p(w, base, zf),
      b = p(0, apex, zf),
      a2 = p(w, base + 0.32, zf),
      b2 = p(0, apex + 0.34, zf),
      k = z1 - 0.3,
      A = p(w, base, k),
      Bq = p(0, apex, k);
    if (s > 0) quad4(out, 'trim', a, a2, b2, b, PAINT);
    else quad4(out, 'trim', a, b, b2, a2, PAINT);
    if (s > 0) quad4(out, 'trim', a, b, Bq, A, PAINT);
    else quad4(out, 'trim', b, a, A, Bq, PAINT);
    // Roof plane over it, from the front edge back to the main ridge.
    const r = [p(w + 0.06, base + 0.3, zf + 0.05), p(0, apex + 0.36, zf + 0.05), p(0, RIDGE - 0.02, -0.55), p(w + 0.06, base + 0.3, 2)];
    quad4(out, 'roof', ...(s > 0 ? [r[0], r[3], r[2], r[1]] : [r[0], r[1], r[2], r[3]]), SHINGLE);
    quad4(out, 'trim', ...(s > 0 ? [p(w, base, 5), p(w, base + 0.3, 5), p(w, base + 0.3, zf), p(w, base, zf)] : [p(w, base, 5), p(w, base, zf), p(w, base + 0.3, zf), p(w, base + 0.3, 5)]), PAINT);
    if (L > 1) {
      const n = L > 2 ? 20 : 9;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        beam(out, 'trim', p(w * (1 - t), base + (apex - base) * t - 0.08, z1 - 0.02), p(w * (1 - t), base + (apex - base) * t - 0.08, z1 + 0.27), L > 2 ? 0.18 : 0.36, 0.15, PAINT);
      }
    }
  }
  if (L > 0) {
    plate(out, 'trim', F, lunette(0, 9.3, 1.42, 1.32, L > 2 ? 16 : 8), -0.1, 0.07, PAINT);
    plate(out, 'dark', F, lunette(0, 9.4, 1.17, 1.07, L > 2 ? 16 : 8), 0.05, 0.12, GLASS);
    if (L > 1)
      for (let i = 1; i < (L > 2 ? 8 : 4); i++) {
        const a = (Math.PI * i) / (L > 2 ? 8 : 4);
        beam(out, 'trim', F.P(0.15 * Math.cos(a), 9.4 + 0.15 * Math.sin(a), 0.13), F.P(1.15 * Math.cos(a), 9.4 + 1.05 * Math.sin(a), 0.13), 0.04, 0.04, PAINT);
      }
    fbox(out, 'trim', F, -1.55, 1.55, 9.16, 9.32, -0.1, 0.16, PAINT, { bottom: true });
  }
  // Wall behind: the great door with its fan and side lights, two plain doors and the upper windows.
  if (L === 0) {
    fbox(out, 'dark', W, -1.3, 1.3, FLOOR, 4.6, -0.1, 0.14, DOOR, { bottom: true });
    return;
  }
  for (const u of [-4.8, 4.8]) {
    door(out, L, W, u, FLOOR, 1.15, 2.85, {});
    sash(out, L, W, u, 5.95, 1.1, 1.55, {});
  }
  sash(out, L, W, 0, 5.95, 1.05, 1.55, {});
  for (const u of [-1.2, 1.2]) sash(out, L, W, u, 5.95, 0.5, 1.55, { cols: 2 });
  plate(out, 'trim', W, [[-1.75, FLOOR], [1.75, FLOOR], [1.75, 4.45], [0, 5.35], [-1.75, 4.45]], -0.1, 0.2, PAINT);
  plate(out, 'dark', W, lunette(0, 3.75, 1.32, 0.78, L > 1 ? 12 : 6), 0.18, 0.26, rgb('8e9a9c'));
  fbox(out, 'dark', W, -0.58, 0.58, FLOOR + 0.02, 3.62, 0.18, 0.28, DOOR, { bottom: true });
  for (const s of [-1, 1]) {
    fbox(out, 'dark', W, s * 1.02 - 0.27, s * 1.02 + 0.27, 2.25, 3.62, 0.18, 0.26, rgb('8e9a9c'), { bottom: true });
    if (L > 1) {
      beam(out, 'trim', W.P(s * 1.95, 4.42, 0.26), W.P(0, 5.42, 0.26), 0.2, 0.34, PAINT);
      fbox(out, 'trim', W, s * 1.6 - 0.14, s * 1.6 + 0.14, FLOOR, 4.42, 0.1, 0.3, WHITE, {});
    }
  }
  if (L > 2) for (let i = 1; i < 8; i++) beam(out, 'trim', W.P(0, 3.76, 0.28), W.P(1.3 * Math.cos((Math.PI * i) / 8), 3.76 + 0.76 * Math.sin((Math.PI * i) / 8), 0.28), 0.035, 0.035, PAINT);
}

function wing(out, L, s) {
  const inner = C + s * 13.4,
    outer = C + s * 24.1,
    x0 = Math.min(inner, outer),
    x1 = Math.max(inner, outer),
    R = [x0, x1, -4.2, 3];
  const wall = 4.65,
    top = 5.2;
  abox(out, 'brick', [x0, -1.6, R[2]], [x1, wall, R[3]], BRICK, { bottom: false });
  abox(out, 'trim', [s > 0 ? x0 : x0 - 0.08, wall - 0.05, R[2] - 0.08], [s > 0 ? x1 + 0.08 : x1, top - 0.18, R[3] + 0.08], PAINT);
  abox(out, 'trim', [s > 0 ? x0 : x0 - 0.34, top - 0.18, R[2] - 0.34], [s > 0 ? x1 + 0.34 : x1, top, R[3] + 0.34], PAINT);
  const front = facade([C, R[3]], [1, 0]),
    back = facade([C, R[2]], [-1, 0]),
    end = facade([outer, -0.6], s > 0 ? [0, -1] : [0, 1]);
  if (L > 0) {
    abox(out, 'roof', [x0 + 0.2, top, R[2] + 0.2], [x1 - 0.2, top + 0.06, R[3] - 0.2], SHINGLE);
    const e = outer - s * 0.12,
      a = [inner, top, R[3] - 0.1],
      b = [e, top, R[3] - 0.1],
      c = [e, top, R[2] + 0.1],
      d = [inner, top, R[2] + 0.1];
    railing(out, L, a, b, top);
    railing(out, L, b, c, top);
    railing(out, L, c, d, top);
  }
  chimney(out, L, outer - s * 1.1, -0.6, 1, 1.3, wall, 7);
  for (const u of [15.2, 18.4, 21.6]) sash(out, L, front, s * u, 2.15, 1.05, 2.05, { shutters: true });
  sash(out, L, back, -s * 15.3, 2.15, 1.05, 2.05, { shutters: true });
  sash(out, L, back, -s * 21.4, 2.15, 1.05, 2.05, { shutters: true });
  if (L < 1) return;
  for (const u of [-1.9, 1.9]) sash(out, L, end, u, 2.15, 1, 2.05, { shutters: L > 1 });
  // Cellar lights and the arched cellar doors, in whitewashed brick.
  const disc = L > 1 ? 12 : 6;
  for (const [F, k] of [[front, 1], [back, -1]])
    for (const u of [18.4, 21.6]) {
      if (F === back && u === 18.4) continue;
      plate(out, 'trim', F, lunette(k * s * u, 0.1, 0.85, 0.95, disc), -0.1, 0.08, WHITE);
      plate(out, 'dark', F, lunette(k * s * u, 0.16, 0.6, 0.66, disc), 0.06, 0.13, GLASS);
    }
  const arch = [[-0.85, -0.2], [0.85, -0.2], ...lunette(0, 0.45, 0.85, 0.85, disc)].map(([u, y]) => [s * 15.4 + u, y]);
  plate(out, 'trim', front, arch, -0.1, 0.08, WHITE);
  plate(out, 'dark', front, [[-0.58, -0.2], [0.58, -0.2], ...lunette(0, 0.45, 0.58, 0.58, disc)].map(([u, y]) => [s * 15.4 + u, y]), 0.06, 0.13, rgb('c9c6bb'));
  // Garden door up its own steps.
  const u = -s * 18.3;
  door(out, L, back, u, FLOOR, 1.05, 2.75, { color: DOOR2, light: 0.5 });
  for (let i = 0; i < (L > 1 ? 6 : 2); i++) {
    const n = L > 1 ? 6 : 2,
      y = FLOOR - (FLOOR * i) / n;
    fbox(out, 'trim', back, u - 0.75, u + 0.75, -0.9, y - 0.02, i ? 0.6 + (1.7 * i) / n - 0.02 : 0, 0.62 + (1.7 * (i + 1)) / n, i % 2 ? STEP : PAINT, {});
  }
}

function colonnade(out, L) {
  const z0 = -9.45,
    x0 = C - 6.9,
    x1 = C + 6.9,
    back = facade([C, -6.6], [-1, 0]);
  abox(out, 'trim', [x0 + 0.05, -1.2, z0 + 0.12], [x1 - 0.05, FLOOR - 0.3, -6.5], STEP, { bottom: false });
  const top = 4.4,
    n = 6;
  for (let i = 0; i < n; i++) {
    const x = x0 + 0.4 + ((x1 - x0 - 0.8) * i) / (n - 1);
    if (L > 1) abox(out, 'trim', [x - 0.36, -1.2, z0 + 0.02], [x + 0.36, FLOOR - 0.29, z0 + 0.74], WHITE, { bottom: false });
    column(out, L, 'trim', x, z0 + 0.38, FLOOR - 0.3, top, 0.27, WHITE);
  }
  abox(out, 'trim', [x0, top, z0], [x1, 4.95, -6.5], PAINT);
  abox(out, 'trim', [x0 - 0.35, 4.95, z0 - 0.35], [x1 + 0.35, 5.15, -6.5], PAINT);
  if (L < 1) return;
  const y = 5.15;
  railing(out, L, [x1 + 0.1, y, -6.6], [x1 + 0.1, y, z0 - 0.1], y);
  railing(out, L, [x1 + 0.1, y, z0 - 0.1], [x0 - 0.1, y, z0 - 0.1], y);
  railing(out, L, [x0 - 0.1, y, z0 - 0.1], [x0 - 0.1, y, -6.6], y);
  for (const u of [-5, 5]) door(out, L, back, u, FLOOR - 0.3, 1.15, 2.95, { color: DOOR2 });
  for (const u of [-1.75, 0, 1.75]) sash(out, L, back, u, FLOOR - 0.2, 1.1, 2.75, { rows: 6, sill: false });
  if (L > 1)
    for (const u of [-3.85, 3.85])
      for (let i = 0; i < 4; i++) abox(out, 'trim', [C + u - 1, -1.2, z0 - 0.25 - 0.3 * i], [C + u + 1, 0.92 - 0.24 * i, z0 + 0.1], i % 2 ? STEP : PAINT, { bottom: false });
}

function build(out, L) {
  mainBlock(out, L);
  portico(out, L);
  for (const s of [-1, 1]) wing(out, L, s);
  colonnade(out, L);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['dark', 'trim'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['dark', 'trim'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['dark', 'trim'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['dark', 'trim'] });

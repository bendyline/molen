/**
 * Virginia State Capitol in Richmond: the temple Thomas Jefferson and Charles-Louis Clérisseau drew after
 * the Maison Carrée at Nîmes, begun in 1785, all in white stucco. Six Ionic columns and a pediment look down
 * the south lawn from a deep portico; pilasters run along the sides. The wings of 1904 to 1906 for the House
 * and the Senate stand at both sides on low links, each a block with an attic and small Ionic pavilions.
 *
 * Frame (footprint.json): the origin lies in the temple, +X runs southeast along the front and +Z southwest,
 * out of the portico; Y 0 is the leveled ground and the main floor lies 4.2 m above it. Plan from
 * OpenStreetMap, heights scaled from square-on photographs (reference-observations.json). Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WALL = rgb('f0eee7'),
  WHITE = rgb('f7f6f2'),
  BASE = rgb('e9e7e0'),
  PANEL = rgb('e4e2da'),
  STEP = rgb('cfccc4'),
  STEP2 = rgb('c4c1b9');
const ROOF = rgb('a0a7a9'),
  ROOF2 = rgb('959d9f'),
  FLAT = rgb('5f686d'),
  LIGHT = rgb('a9bcb8');
const GLASS = rgb('3f4c55'),
  DOOR = rgb('8f98a1'),
  IRON = rgb('2f3436'),
  FLAGRED = rgb('b5474b'),
  FLAGBLUE = rgb('3a4c86');

const C = -1.4,
  FLOOR = 4.2,
  TEMPLE = [C - 12.6, C + 12.6, -25.2, 11.2],
  CAP = 16.75,
  EAVE = 19.7,
  APEX = 25;

/** Slab with a rectangular plan, `proud` of the given walls on every side. */
const course = (out, slot, [x0, x1, z0, z1], y0, y1, proud, color) => abox(out, slot, [x0 - proud, y0, z0 - proud], [x1 + proud, y1, z1 + proud], color);

/** Row of blocks under a cornice. */
function blocks(out, F, u0, u1, y0, y1, d0, d1, pitch, width) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - width / 2, u + width / 2, y0, y1, d0, d1, WHITE, { bottom: true });
  }
}

/** Ionic column: base, tapered shaft, and a capital whose scrolls lie along the facade frame `F`. */
function ionic(out, L, F, u, d, y0, y1, r) {
  const [x, , z] = F.P(u, 0, d);
  if (L === 0) {
    abox(out, 'trim', [x - r * 0.9, y0, z - r * 0.9], [x + r * 0.9, y1, z + r * 0.9], WHITE, { bottom: false });
    return;
  }
  const h = y1 - y0,
    k = r / 0.72,
    sides = [4, 6, r < 0.6 ? 8 : 12, 24][L];
  const small = L < 3 && r < 0.6;
  const rows =
    L > 1 && !small
      ? [[y0, 1.32], [y0 + 0.24 * k, 1.32], [y0 + 0.3 * k, 1.12], [y0 + 0.42 * k, 1.2], [y0 + 0.54 * k, 1], [y0 + h * 0.35, 0.99], [y1 - 0.72 * k, 0.84], [y1 - 0.62 * k, 0.92], [y1 - 0.5 * k, 1]]
      : [[y0, small && L > 1 ? 1.3 : 1.05], ...(small && L > 1 ? [[y0 + 0.4 * k, 1.05]] : []), [y1 - 0.4 * k, 0.85]];
  lathe(out, 'trim', [x, z], rows.map(([y, q]) => [y, r * q, r * q]), sides, WHITE);
  fbox(out, 'trim', F, u - r * 1.25, u + r * 1.25, y1 - 0.2 * k, y1, d - r * 1.15, d + r * 1.15, WHITE, { bottom: true });
  fbox(out, 'trim', F, u - r * 1.1, u + r * 1.1, y1 - (L > 1 ? 0.62 : 0.55) * k, y1 - 0.18 * k, d - r * 0.95, d + r * 0.95, WHITE, { bottom: true });
  if (L < 2 || (L < 3 && r < 0.6)) return;
  // Scrolls: short drums lying from front to back at each side.
  const n = L > 2 ? 12 : 6,
    q = 0.37 * k,
    half = r * 1.02;
  for (const s of [-1, 1]) {
    const at = (i, e) => F.P(u + s * r * 1.17 + Math.cos((2 * Math.PI * i) / n) * q, y1 - 0.52 * k + Math.sin((2 * Math.PI * i) / n) * q, d + e);
    for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, half), at(i, -half), at(i + 1, -half), at(i + 1, half), i % 2 ? WHITE : BASE);
    fan(out, 'trim', Array.from({ length: n }, (_, i) => at(i, half)), WHITE);
    fan(out, 'trim', Array.from({ length: n }, (_, i) => at(n - i, -half)), WHITE);
    if (L > 2) for (const e of [half, -half - 0.05]) fbox(out, 'trim', F, u + s * r * 1.17 - 0.1 * k, u + s * r * 1.17 + 0.1 * k, y1 - 0.62 * k, y1 - 0.42 * k, d + e, d + e + 0.05, PANEL, { bottom: true });
  }
}

/** Pilaster with its base and plain capital. */
function pilaster(out, L, F, u, y0, y1, w, d = 0.24) {
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y0, y1, -0.1, d, WHITE, {});
  if (L < 2) return;
  if (L > 2) fbox(out, 'trim', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y0, y0 + 0.45, -0.1, d + 0.1, WHITE, {});
  fbox(out, 'trim', F, u - w / 2 - 0.22, u + w / 2 + 0.22, y1 - 0.62, y1 - 0.2, -0.1, d + 0.14, BASE, { bottom: true });
  if (L > 2) fbox(out, 'trim', F, u - w / 2 - 0.14, u + w / 2 + 0.14, y1 - 0.2, y1, -0.1, d + 0.18, WHITE, { bottom: true });
}

/** Sash window in a plain surround, with a hood on request. */
function sash(out, L, F, u, y, w, h, { hood = false, cols = 3, rows = 4 } = {}) {
  if (L < 2) {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, -0.1, 0.14, GLASS, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.12, y + h + 0.2, -0.1, 0.1, WHITE, { bottom: true });
  fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, 0.05, 0.16, GLASS, { bottom: true });
  if (L > 2) {
    for (let i = 1; i < cols; i++) fbox(out, 'trim', F, u - w / 2 + (w * i) / cols - 0.025, u - w / 2 + (w * i) / cols + 0.025, y, y + h, 0.16, 0.195, WHITE);
    for (let i = 1; i < rows; i++) {
      const t = i * 2 === rows ? 0.045 : 0.025;
      fbox(out, 'trim', F, u - w / 2, u + w / 2, y + (h * i) / rows - t, y + (h * i) / rows + t, 0.16, 0.2, WHITE, { bottom: true });
    }
  } else fbox(out, 'trim', F, u - w / 2, u + w / 2, y + h / 2 - 0.05, y + h / 2 + 0.05, 0.16, 0.2, WHITE, { bottom: true });
  if (L > 2) fbox(out, 'trim', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.3, y - 0.1, -0.1, 0.24, WHITE, { bottom: true });
  if (hood) {
    if (L > 2) fbox(out, 'trim', F, u - w / 2 - 0.25, u + w / 2 + 0.25, y + h + 0.2, y + h + 0.55, -0.1, 0.14, WHITE, { bottom: true });
    fbox(out, 'trim', F, u - w / 2 - 0.42, u + w / 2 + 0.42, y + h + 0.55, y + h + 0.75, -0.1, 0.34, WHITE, { bottom: true });
  }
}

/** A sunk panel, drawn as a thin frame. */
function panel(out, L, F, u, y, w, h, d = 0) {
  if (L < 2) return;
  if (L < 3) {
    fbox(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, d - 0.05, d + 0.08, PANEL, { bottom: true });
    return;
  }
  for (const [a, b, c, e] of [[u - w / 2, u + w / 2, y, y + 0.1], [u - w / 2, u + w / 2, y + h - 0.1, y + h], [u - w / 2, u - w / 2 + 0.1, y + 0.1, y + h - 0.1], [u + w / 2 - 0.1, u + w / 2, y + 0.1, y + h - 0.1]]) fbox(out, 'trim', F, a, b, c, e, d - 0.05, d + 0.08, PANEL, { bottom: true });
}

/**
 * Pediment on facade frame `F` with its raking cornices and blocks. `half` is half its width at the eaves,
 * `lip` how far the cornice stands out, `back` how far its roof runs behind the wall.
 */
function pediment(out, L, F, half, base, apex, lip, back, scale, slot = 'roof') {
  const t = 0.62 * scale;
  const tri3 = [[-half + 0.8 * scale, base], [half - 0.8 * scale, base], [0, apex - 0.25]];
  fan(out, 'stucco', tri3.map(([u, y]) => F.P(u, y, 0)), WALL);
  for (const s of [-1, 1]) {
    const p = (u, y, d) => F.P(s * u, y, d),
      face = (sl, a, b, c, d, color) => (s > 0 ? quad4(out, sl, a, b, c, d, color) : quad4(out, sl, b, a, d, c, color));
    face('trim', p(half, base, lip), p(half, base + t, lip), p(0, apex + t, lip), p(0, apex, lip), WHITE);
    face('trim', p(half, base, -0.2), p(half, base, lip), p(0, apex, lip), p(0, apex, -0.2), BASE);
    face(slot, p(half + 0.02, base + t, lip + 0.02), p(half + 0.02, base + t, -back), p(0, apex + t + 0.03, -back), p(0, apex + t + 0.03, lip + 0.02), ROOF);
    face('trim', p(half, base, lip), p(half, base, -back), p(half, base + t, -back), p(half, base + t, lip), WHITE);
    if (L > 1) {
      const n = Math.round((L > 2 ? 14 : 8) * Math.max(1, half / 9));
      for (let i = 1; i < n; i++) {
        const k = i / n,
          u = half * (1 - k),
          y = base + (apex - base) * k - 0.16 * scale;
        beam(out, 'trim', p(u, y, -0.05), p(u, y, lip * 0.8), (L > 2 ? 0.34 : 0.55) * scale, 0.34 * scale, WHITE);
      }
      // Moulding under the blocks.
      if (L > 2 || half > 9) beam(out, 'trim', p(half - 1.1 * scale, base + 0.12 * scale, 0.1), p(0, apex - 0.62 * scale, 0.1), 0.24, 0.3 * scale, WHITE);
    }
  }
}

function temple(out, L) {
  const [x0, x1, zb, zf] = TEMPLE;
  abox(out, 'stucco', [x0, -3, zb], [x1, EAVE - 0.6, zf], WALL, { bottom: false });
  course(out, 'stucco', [x0, x1, zb, zf - 0.6], -3, FLOOR, 0.45, BASE);
  if (L > 1) course(out, 'stucco', [x0, x1, zb, zf - 0.6], -3, 1.2, 0.6, BASE);
  // Platform and steps of the portico between their sloping cheeks.
  const zp = 20.95;
  abox(out, 'stucco', [C - 13.05, -3, zf - 0.7], [C + 13.05, FLOOR - 0.02, zp], BASE, { bottom: false });
  abox(out, 'stone', [C - 12.8, FLOOR - 0.1, zf], [C + 12.8, FLOOR + 0.02, zp + 0.05], STEP);
  const n = [2, 6, 13, 25][L];
  for (let i = 0; i < n; i++) abox(out, 'stone', [C - 11.3, -3, zp - 0.3 + (8.2 * i) / n], [C + 11.3, FLOOR - (FLOOR * (i + 1)) / (n + 1), zp + (8.2 * (i + 1)) / n], i % 2 ? STEP : STEP2, { bottom: false });
  for (const s of [-1, 1]) {
    const xa = C + s * 11.3,
      xb = C + s * 13.05,
      lo = Math.min(xa, xb),
      hi = Math.max(xa, xb);
    abox(out, 'stucco', [lo, -3, zp + 4.5], [hi, 2.7, zp + 8.2], WHITE, { bottom: false });
    if (L > 1) abox(out, 'trim', [lo - 0.12, 2.45, zp + 4.45], [hi + 0.12, 2.75, zp + 8.32], WHITE);
    const q = (x, y, z) => [x, y, z];
    quad4(out, 'stucco', q(hi, -3, zp + 4.55), q(hi, -3, zp), q(hi, FLOOR, zp), q(hi, 2.7, zp + 4.55), WHITE);
    quad4(out, 'stucco', q(lo, -3, zp), q(lo, -3, zp + 4.55), q(lo, 2.7, zp + 4.55), q(lo, FLOOR, zp), WHITE);
    quad4(out, 'stucco', q(lo, 2.7, zp + 4.55), q(hi, 2.7, zp + 4.55), q(hi, FLOOR, zp), q(lo, FLOOR, zp), WHITE);
    if (L > 1) {
      // Lamps with white globes.
      const x = (xa + xb) / 2,
        z = zp + 6.4;
      lathe(out, 'dark', [x, z], [[2.7, 0.42, 0.42], [3, 0.3, 0.3], [3.3, 0.12, 0.12], [5.7, 0.09, 0.09]], L > 2 ? 10 : 6, IRON);
      for (const [a, b, y] of L > 2 ? [[0, 0, 6.1], [0.5, 0, 5.75], [-0.5, 0, 5.75], [0, 0.5, 5.75], [0, -0.5, 5.75]] : [[0, 0, 5.9]])
        lathe(out, 'trim', [x + a, z + b], [[y - 0.26, 0.05, 0.05], [y - 0.12, 0.24, 0.24], [y + 0.12, 0.24, 0.24], [y + 0.26, 0.05, 0.05]], L > 2 ? 8 : 6, WHITE);
      if (L > 2) for (const [a, b] of [[1, 0], [0, 1]]) beam(out, 'dark', [x - 0.5 * a, 5.45, z - 0.5 * b], [x + 0.5 * a, 5.45, z + 0.5 * b], 0.06, 0.06, IRON);
    }
  }
  const front = facade([C, zf], [1, 0]),
    face = facade([C, 20.7], [1, 0]),
    back = facade([C, zb], [-1, 0]),
    east = facade([x1, 0], [0, -1]),
    west = facade([x0, 0], [0, 1]);
  // Columns: six in front, one more behind each corner.
  for (let i = 0; i < 6; i++) ionic(out, L, face, -11.9 + i * 4.76, -0.78, FLOOR, CAP, 0.73);
  for (const s of [-1, 1]) ionic(out, L, face, s * 11.9, -5.4, FLOOR, CAP, 0.73);
  // Entablature: beams round the portico, a band on the walls, then the cornice.
  abox(out, 'trim', [C - 12.75, CAP, 19.15], [C + 12.75, EAVE - 0.9, 20.7], WHITE);
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(C + s * 12.75, C + s * 11.2), CAP, zf - 0.4], [Math.max(C + s * 12.75, C + s * 11.2), EAVE - 0.9, 19.2], WHITE);
  if (L > 0) abox(out, 'stucco', [C - 11.3, CAP + 0.35, zf - 0.2], [C + 11.3, CAP + 1, 19.2], PANEL);
  course(out, 'trim', [x0, x1, zb, zf], CAP, EAVE - 0.9, 0.15, WHITE);
  if (L > 1) abox(out, 'trim', [C - 12.88, CAP + 0.68, zb - 0.28], [C + 12.88, CAP + 0.82, 20.83], WHITE);
  if (L > 0) abox(out, 'trim', [C - 13, EAVE - 1.25, zb - 0.4], [C + 13, EAVE - 0.9, 20.95], BASE);
  abox(out, 'trim', [C - 13.85, EAVE - 0.55, zb - 1.2], [C + 13.85, EAVE, 21.8], WHITE);
  if (L > 0) abox(out, 'trim', [C - 13, EAVE - 0.95, zb - 0.4], [C + 13, EAVE - 0.5, 20.95], BASE);
  if (L > 1) {
    const pitch = L > 2 ? 0.95 : 2.3,
      w = L > 2 ? 0.36 : 0.7;
    blocks(out, face, -12.9, 12.9, EAVE - 0.9, EAVE - 0.55, 0.2, 0.95, pitch, w);
    blocks(out, back, -12.9, 12.9, EAVE - 0.9, EAVE - 0.55, 0.35, 1.05, pitch, w);
    blocks(out, facade([C + 12.75, 0], [0, -1]), -20.7, 25.4, EAVE - 0.9, EAVE - 0.55, 0.2, 0.95, pitch, w);
    blocks(out, facade([C - 12.75, 0], [0, 1]), -25.4, 20.7, EAVE - 0.9, EAVE - 0.55, 0.2, 0.95, pitch, w);
  }
  pediment(out, L, face, 13.85, EAVE, APEX, 1.1, 23.2, 1);
  pediment(out, L, facade([C, zb - 0.1], [-1, 0]), 13.85, EAVE, APEX, 1.1, 22.8, 1);

  // Wall behind the portico: five bays, the door in the middle.
  if (L > 0) {
    for (const s of [-1, 1]) pilaster(out, L, front, s * 11.9, FLOOR, CAP, 1.35);
    for (const u of [-9.8, -5.1, 0, 5.1, 9.8]) {
      sash(out, L, front, u, 12.8, 1.35, 2.9, { rows: 4 });
      panel(out, L, front, u, 10.6, 2, 1.1);
      if (u) sash(out, L, front, u, FLOOR + 0.7, 1.35, 3.9, { hood: true, rows: 6 });
    }
    fbox(out, 'trim', front, -1.45, 1.45, FLOOR, 8.9, -0.1, 0.12, WHITE, {});
    fbox(out, 'dark', front, -1.08, 1.08, FLOOR + 0.02, 7.2, 0.05, 0.2, DOOR, { bottom: true });
    fbox(out, 'dark', front, -1.08, 1.08, 7.35, 8.6, 0.05, 0.18, GLASS, { bottom: true });
    if (L > 1) {
      fbox(out, 'trim', front, -1.8, 1.8, 9.25, 9.5, -0.1, 0.4, WHITE, { bottom: true });
      fbox(out, 'dark', front, -0.03, 0.03, FLOOR + 0.02, 7.2, 0.2, 0.23, IRON);
      for (const s of [-1, 1]) for (const [a, b] of [[4.5, 5.6], [5.8, 7]]) fbox(out, 'dark', front, s * 0.55 - 0.36, s * 0.55 + 0.36, a, b, 0.2, 0.235, DOOR.map((v) => v * 0.88), { bottom: true });
      if (L > 2) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) beam(out, 'trim', front.P(-1.08 + i * 0.54, s > 0 ? 7.35 : 8.6, 0.2), front.P(-0.54 + i * 0.54, s > 0 ? 8.6 : 7.35, 0.2), 0.04, 0.04, WHITE);
    }
  } else fbox(out, 'dark', front, -1.1, 1.1, FLOOR, 8.6, -0.1, 0.14, DOOR, {});
  // Sides: eight pilasters, seven bays of windows; the links hide the lower ones in the middle.
  const bay = 4.98;
  for (const [F, s] of [[east, -1], [west, 1]]) {
    if (L > 0) for (let i = 0; i < 8; i++) pilaster(out, L, F, s * (10.45 - i * bay), FLOOR, CAP, 1.3);
    for (let i = 0; i < 7; i++) {
      const z = 10.45 - bay * (i + 0.5),
        hidden = z > -15.5 && z < 1.6;
      sash(out, L, F, s * z, 12.8, 1.35, 2.9, {});
      if (hidden || L < 1) continue;
      sash(out, L, F, s * z, FLOOR + 1, 1.35, 3.6, { hood: true, rows: 6 });
      panel(out, L, F, s * z, 10.6, 2, 1.1);
      if (L > 1) sash(out, L, F, s * z, 1.5, 1.25, 1.6, { rows: 2 });
    }
  }
  // North end.
  if (L > 0) for (let i = 0; i < 6; i++) pilaster(out, L, back, -11.9 + i * 4.76, FLOOR, CAP, 1.3);
  for (let i = 0; i < 5; i++) {
    const u = -9.52 + i * 4.76;
    sash(out, L, back, u, 12.8, 1.35, 2.9, {});
    if (L < 1) continue;
    sash(out, L, back, u, FLOOR + 1, 1.35, 3.6, { hood: true, rows: 6 });
    panel(out, L, back, u, 10.6, 2, 1.1);
    if (i !== 2 && L > 1) sash(out, L, back, u, 1.5, 1.25, 1.6, { rows: 2 });
  }
  if (L > 0) fbox(out, 'dark', back, -0.95, 0.95, -0.4, 2.8, -0.1, 0.66, DOOR, {});
  // Skylight on the ridge, four hatches and the two flags near the front.
  if (L > 0) {
    abox(out, 'roof', [C - 2, APEX - 1, -9.2], [C + 2, APEX + 1.15, -4], ROOF2, { bottom: false });
    const rim = [[C - 2, APEX + 1.15, -4], [C + 2, APEX + 1.15, -4], [C + 2, APEX + 1.15, -9.2], [C - 2, APEX + 1.15, -9.2]],
      top = [[C - 0.1, APEX + 2, -5.8], [C + 0.1, APEX + 2, -5.8], [C + 0.1, APEX + 2, -7.4], [C - 0.1, APEX + 2, -7.4]];
    for (let i = 0; i < 4; i++) quad4(out, 'roof', rim[i], rim[(i + 1) % 4], top[(i + 1) % 4], top[i], LIGHT);
    fan(out, 'roof', top, LIGHT);
    if (L > 1) for (const s of [-1, 1]) for (const z of [-20, 4]) abox(out, 'roof', [C + s * 6.4 - 0.8, 21, z - 0.7], [C + s * 6.4 + 0.8, 23.5, z + 0.7], ROOF2, { bottom: false });
    for (const [s, color] of [[-1, FLAGRED], [1, FLAGBLUE]]) {
      beam(out, 'trim', [C + s * 1.9, APEX - 1, 8], [C + s * 1.9, APEX + 4.4, 8], 0.12, 0.12, WHITE);
      if (L < 2) continue;
      abox(out, 'dark', [C + s * 1.9 + 0.08, APEX + 2.9, 7.97], [C + s * 1.9 + 1.7, APEX + 3.9, 8.03], color);
      if (s < 0) abox(out, 'dark', [C + s * 1.9 + 0.08, APEX + 3.4, 7.95], [C + s * 1.9 + 0.75, APEX + 3.92, 8.05], FLAGBLUE);
    }
  }
}

const LOW = 4.1,
  TOP = 12,
  CORNICE = 13.6;

/** Shallow pavilion of four Ionic columns on its basement, set against a wing's wall at u = 0 of `F`. */
function pavilion(out, L, F, { glazed = true, door = false } = {}) {
  fbox(out, 'stucco', F, -6.1, 6.1, -3, LOW, -0.4, 2.2, BASE, {});
  if (L > 1) fbox(out, 'stucco', F, -6.25, 6.25, -3, 1.2, -0.4, 2.35, BASE, {});
  if (L > 0) for (let i = 0; i < 4; i++) ionic(out, L, F, -5.05 + i * 3.37, 1.3, LOW, TOP, 0.47);
  else if (glazed) for (const u of [-5.05, 5.05]) ionic(out, L, F, u, 1.3, LOW, TOP, 0.47);
  fbox(out, 'trim', F, -5.7, 5.7, TOP, CORNICE - 0.4, -0.2, 1.85, WHITE, { bottom: true });
  fbox(out, 'trim', F, -6.4, 6.4, CORNICE - 0.4, CORNICE, -0.2, 2.6, WHITE, { bottom: true });
  if (L > 1) blocks(out, F, -5.7, 5.7, CORNICE - 0.66, CORNICE - 0.4, 1.8, 2.4, L > 2 ? 0.62 : 1.45, L > 2 ? 0.26 : 0.5);
  pediment(out, L, facade([F.P(0, 0, 1.85)[0], F.P(0, 0, 1.85)[2]], F.along), 6.4, CORNICE, 16.3, 0.75, 2.6, 0.62);
  if (L < 1) return;
  for (const u of [-3.37, 0, 3.37]) {
    if (glazed) sash(out, L, F, u, LOW + 1.3, 1.4, 3.1, { hood: true });
    else if (L > 1) {
      panel(out, L, F, u, LOW + 0.9, 2, 4.9);
      fbox(out, 'trim', F, u - 1.2, u + 1.2, LOW + 6, LOW + 6.25, -0.1, 0.3, WHITE, { bottom: true });
    }
    if (glazed) panel(out, L, F, u, LOW + 5.9, 1.9, 1.4);
  }
  const B = facade([F.P(0, 0, 2.2)[0], F.P(0, 0, 2.2)[2]], F.along);
  if (door) {
    fbox(out, 'trim', B, -1.5, 1.5, -1, 3.6, -0.1, 0.24, WHITE, {});
    fbox(out, 'dark', B, -1, 1, -1, 3.1, 0.1, 0.32, DOOR, {});
  }
  for (const u of door ? [-3.37, 3.37] : [-3.37, 0, 3.37]) sash(out, L, B, u, 1.5, 1.4, 1.6, { rows: 2 });
}

function wing(out, L, s) {
  const W = C + s * 28.5,
    R = [W - 8.1, W + 8.1, -18.6, 4.9];
  abox(out, 'stucco', [R[0], -3, R[2]], [R[1], CORNICE - 0.3, R[3]], WALL, { bottom: false });
  course(out, 'stucco', R, -3, LOW, 0.25, BASE);
  course(out, 'trim', R, TOP, CORNICE - 0.4, 0.14, WHITE);
  course(out, 'trim', R, CORNICE - 0.4, CORNICE, 0.85, WHITE);
  const south = facade([W, R[3]], [1, 0]),
    north = facade([W, R[2]], [-1, 0]),
    outer = facade([W + s * 8.1, -8.25], [0, -s]);
  // Attic with its parapet, the dark roof behind it and the long skylight.
  const A = [W - 7.5, W + 7.5, -18, 4.3];
  if (L > 0) {
    for (const [a, b] of [[[A[0], A[2]], [A[1], A[2] + 0.8]], [[A[0], A[3] - 0.8], [A[1], A[3]]], [[A[0], A[2] + 0.8], [A[0] + 0.8, A[3] - 0.8]], [[A[1] - 0.8, A[2] + 0.8], [A[1], A[3] - 0.8]]]) {
      abox(out, 'stucco', [a[0], CORNICE - 0.1, a[1]], [b[0], 16.3, b[1]], WALL, { bottom: false });
      abox(out, 'trim', [a[0] - 0.15, 16.3, a[1] - 0.15], [b[0] + 0.15, 16.6, b[1] + 0.15], WHITE);
    }
    abox(out, 'roof', [A[0] + 0.7, CORNICE, A[2] + 0.7], [A[1] - 0.7, 15.7, A[3] - 0.7], FLAT, { bottom: false });
    abox(out, 'roof', [W - 3.2, 15.6, -13.6], [W + 3.2, 16.9, -0.6], LIGHT, { bottom: false });
  } else abox(out, 'stucco', [A[0], CORNICE - 0.1, A[2]], [A[1], 16.5, A[3]], WALL, { bottom: false });
  if (L > 1) {
    const pitch = L > 2 ? 0.62 : 1.7,
      w = L > 2 ? 0.26 : 0.5;
    for (const F of [south, north]) for (const [a, b] of [[-8.1, -6.4], [6.4, 8.1]]) blocks(out, F, a, b, CORNICE - 0.66, CORNICE - 0.4, 0.1, 0.72, pitch, w);
    for (const [a, b] of s > 0 ? [[-13.1, -6.4], [6.4, 10.3]] : [[-10.3, -6.4], [6.4, 13.1]]) blocks(out, outer, a, b, CORNICE - 0.66, CORNICE - 0.4, 0.1, 0.72, pitch, w);
  }
  pavilion(out, L, south, { glazed: true });
  pavilion(out, L, north, { glazed: L > 0 });
  pavilion(out, L, outer, { glazed: false, door: true });
  if (L < 1) return;
  for (const F of [south, north]) for (const u of [-7.45, 7.45]) pilaster(out, L, F, u, LOW, TOP, 0.95, 0.18);
  const o = (z) => -s * (z + 8.25);
  for (const z of [4.25, -17.95]) pilaster(out, L, outer, o(z), LOW, TOP, 0.95, 0.18);
  for (const z of [1.2, -16.2]) {
    sash(out, L, outer, o(z), LOW + 1.5, 1.4, 3.1, { hood: true });
    sash(out, L, facade([W + s * 8.35, -8.25], [0, -s]), o(z), 1.5, 1.4, 1.6, { rows: 2 });
  }
}

function link(out, L, s) {
  const a = C + s * 12.4,
    b = C + s * 20.6,
    x0 = Math.min(a, b),
    x1 = Math.max(a, b);
  abox(out, 'stucco', [x0, -3, -14.3], [x1, 10.8, 0.6], WALL, { bottom: false });
  if (L > 0) abox(out, 'stucco', [x0, -3, -14.55], [x1, 2.6, 0.85], BASE, { bottom: false });
  abox(out, 'trim', [x0, 10.4, -14.75], [x1, 10.85, 1.05], WHITE);
  if (L > 0) abox(out, 'roof', [x0, 10.8, -14.2], [x1, 11, 0.5], FLAT, { bottom: false });
  const F = facade([C + s * 16.6, 0.6], [1, 0]),
    G = facade([C + s * 16.6, -14.3], [-1, 0]);
  if (L < 1) return;
  for (const H of [F, G]) {
    sash(out, L, H, 0, 5, 1.15, 2.1, {});
    panel(out, L, H, 0, 8, 1.9, 1.2);
  }
}

function build(out, L) {
  temple(out, L);
  for (const s of [-1, 1]) {
    wing(out, L, s);
    link(out, L, s);
  }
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

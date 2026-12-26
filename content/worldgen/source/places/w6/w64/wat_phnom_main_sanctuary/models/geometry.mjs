/**
 * Wat Phnom, main sanctuary: a Khmer hall on a red plinth, a gallery of square columns all round it,
 * three low skirt roofs and a steep gabled roof above them. The middle of every roof stands 0.9 m
 * higher than its two ends, so each end shows a second gable behind the first.
 *
 * Frame: the outline is way 269798573, the edge of the lowest eave; +Z is the east front with the
 * stairs and the two lions. Y = 0 is the brick paving at the foot of the plinth. Sizes come from
 * two open photographs solved together (reference-rights/open-review.md). The west gable carries a
 * standing figure instead of the elephant; the plinth below it repeats the east end without stairs.
 * One recipe draws four levels: 0 skyline to 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.84 },
  carved: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  red: { slot: 'foundation', graph: 'stucco', roughness: 0.86 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'Timber, bronze and openings', roughness: 0.82 },
};
const PLASTER = rgb('d6b7a0'),
  WALL = rgb('c79f88'),
  RED = rgb('86392f'),
  DEEP = rgb('642a25'),
  LEDGE = rgb('96483c'),
  FASCIA = rgb('bb9c84'),
  OCHRE = rgb('bf8a5c'),
  BARGE = rgb('dcb594'),
  FLAME = rgb('e6c4a8'),
  LEAF = rgb('d9bfa6'),
  LEAF2 = rgb('d4a67c'),
  TILE = rgb('9a7c50'),
  GLAZE = rgb('ab8248'),
  EDGE = rgb('66727a'),
  WHITE = rgb('e4dcd0'),
  LION = rgb('ddb08b'),
  MANE = rgb('d39d74'),
  BRICK = rgb('a06a54'),
  FLOOR = rgb('b08d78'),
  TIMBER = rgb('43322a'),
  BRONZE = rgb('6f452f'),
  RELIEF = rgb('87593a'),
  STELE = rgb('525746'),
  GOLD = rgb('b98a45'),
  VOID = rgb('2f2622');

const FOUND = -2.5;
const F0 = 1.69; // the gallery floor, top of the plinth
const RAISE = 0.9; // the middle of each roof above its ends
const BREAK = 5.75;
const EAVE = F0 + 4.37;
// Column centres: 0.62 m shafts; the end bays are narrower.
const ROWX = [-6.37, -4.68, -2.51, 0, 2.51, 4.68, 6.37];
const ROWZ = [9.6, 7.65, 4.65, 1.55, -1.55, -4.65, -7.65, -9.6];
const CX = 6.37,
  CZ = 11.55;
const HALL = [4.95, 10.15];
/** Skirt roofs from below: outer half size and top edge, inner half size and height, fascia depth. */
const SKIRTS = [
  { X: 7.65, Z: 12.6, y: EAVE, x: 5.35, z: 10.3, Y: F0 + 5.3, f: 0.37, edge: 'pale' },
  { X: 5.8, Z: 10.93, y: F0 + 5.91, x: 3.4, z: 8.53, Y: F0 + 6.78, f: 0.35, edge: 'ochre' },
  { X: 3.71, Z: 9.15, y: F0 + 7.27, x: 2.8, z: 8.6, Y: F0 + 7.56, f: 0.3, edge: 'ochre' },
];
// Steep roof: half width at the foot, a slight sag, the ridge.
const FOOT = [2.9, F0 + 7.5],
  SAG = [1.4, F0 + 9.93],
  RIDGE = F0 + 12.42;
const GABLE = 8.95;
const pick = (t, ...v) => v[t];
const mix = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k);

/** Rows [y, left, right] drawn as a flat carved figure of some thickness, in a vertical plane. */
function carved(out, slot, at, dir, rows, thick, color) {
  const [dx, dz] = dir,
    n = [-dz * thick * 0.5, dx * thick * 0.5];
  const p = (u, y, s) => [at[0] + dx * u + n[0] * s, at[1] + y, at[2] + dz * u + n[1] * s];
  for (let i = 1; i < rows.length; i++) {
    const [y, l, r] = rows[i - 1],
      [Y, L, R] = rows[i];
    quad4(out, slot, p(l, y, 1), p(r, y, 1), p(R, Y, 1), p(L, Y, 1), color);
    quad4(out, slot, p(r, y, -1), p(l, y, -1), p(L, Y, -1), p(R, Y, -1), color);
    quad4(out, slot, p(l, y, -1), p(l, y, 1), p(L, Y, 1), p(L, Y, -1), color);
    quad4(out, slot, p(r, y, 1), p(r, y, -1), p(R, Y, -1), p(R, Y, 1), color);
  }
  const [y, l, r] = rows[0],
    [Y, L, R] = rows.at(-1);
  quad4(out, slot, p(l, y, -1), p(r, y, -1), p(r, y, 1), p(l, y, 1), color);
  quad4(out, slot, p(L, Y, 1), p(R, Y, 1), p(R, Y, -1), p(L, Y, -1), color);
}
/** A naga end: a flame that stands on a roof corner and leans outward. */
const NAGA = [[-0.06, -0.42, 0.12], [0.16, -0.24, 0.2], [0.34, -0.1, 0.1], [0.48, -0.02, 0.2], [0.66, 0, 0.13], [0.8, 0.06, 0.2], [1, 0.13, 0.17]];
function naga(out, at, dir, size, t) {
  const L = Math.hypot(...dir),
    d = [dir[0] / L, dir[1] / L];
  const rows = (t === 3 ? NAGA : t === 2 ? [0, 1, 3, 6].map((i) => NAGA[i]) : [NAGA[0], NAGA[6]]).map((r) => r.map((v) => v * size));
  carved(out, 'carved', at, d, rows, 0.13 * size + 0.02, FLAME);
}

function plinth(out, t) {
  const X = 9.7,
    Z = 14.55,
    back = -13.6;
  const notch = 1.83,
    top = 13.7;
  const parts = [[-X, -notch, Z], [notch, X, Z], [-notch, notch, top]];
  if (t) for (const [x0, x1, z1] of parts) abox(out, 'red', [x0, FOUND, back], [x1, F0 - 0.02, z1], RED);
  else {
    // The farthest level draws the walls only, so that nothing lies just under the paving.
    const ring = [[-X, back], [-X, Z], [-notch, Z], [-notch, top], [notch, top], [notch, Z], [X, Z], [X, back]];
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      quad4(out, 'red', [a[0], FOUND, a[1]], [b[0], FOUND, b[1]], [b[0], F0, b[1]], [a[0], F0, a[1]], RED);
    }
  }
  // Paving of the gallery, then the two mouldings that run round the plinth.
  quad4(out, 'red', [-X, F0, top], [X, F0, top], [X, F0, back], [-X, F0, back], FLOOR);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -X : notch,
      b = s < 0 ? -notch : X;
    quad4(out, 'red', [a, F0, Z], [b, F0, Z], [b, F0, top], [a, F0, top], FLOOR);
  }
  const bands = t > 1 ? [[0.98, 1.34, 0.24, LEDGE], [1.34, F0, 0.08, RED], [0, 0.22, 0.08, DEEP]] : t ? [[0.98, 1.34, 0.24, LEDGE]] : [];
  for (const [y, Y, d, c] of bands) {
    abox(out, 'red', [-X - d, y, Z], [-notch, Y, Z + d], c);
    abox(out, 'red', [notch, y, Z], [X + d, Y, Z + d], c);
    abox(out, 'red', [-X - d, y, back], [-X, Y, Z], c);
    abox(out, 'red', [X, y, back], [X + d, Y, Z], c);
    abox(out, 'red', [-X - d, y, back - d], [X + d, Y, back], c);
  }
  // Seven brick steps between the lion pedestals, then a painted one.
  const n = pick(t, 1, 3, 7, 7);
  const z0 = 15.95,
    H = 1.33;
  if (t > 1) abox(out, 'red', [-notch, 0, top], [notch, 1.51, top + 0.28], RED);
  for (let i = 0; i < n; i++) {
    const a = z0 - ((z0 - top - 0.28) * i) / n,
      Y = (H * (i + 1)) / n;
    abox(out, 'red', [-notch, FOUND, top], [notch, Y, a], BRICK, { bottom: false });
  }
  // The flight runs on below the paving, so that it still meets ground that lies a little lower.
  const m = pick(t, 0, 1, 5, 5);
  for (let i = 1; i <= m; i++) {
    const k = (i / m) * 5;
    abox(out, 'red', [-notch, FOUND, z0], [notch, -0.16 * k, z0 + 0.25 * k], BRICK, { bottom: false });
  }
  for (const s of [-1, 1]) {
    const x0 = Math.min(s * notch, s * 3.02),
      x1 = Math.max(s * notch, s * 3.02);
    abox(out, 'red', [x0, FOUND, Z], [x1, 1.34, z0], RED);
    if (t > 1) abox(out, 'red', [x0 - 0.13, 1.16, Z + 0.24], [x1 + 0.13, 1.5, z0 + 0.13], LEDGE);
    abox(out, 'red', [x0, 1.34, Z], [x1, F0 + 0.02, z0], RED);
    lion(out, s * 2.43, t);
  }
}

/** The small spirit house on a turned post at each front corner of the plinth. */
function spiritHouse(out, x, z, t) {
  const n = t === 3 ? 10 : 6;
  const post = [[0, 0.17], [0.16, 0.17], [0.2, 0.12], [0.42, 0.12], [0.46, 0.17], [0.54, 0.17], [0.58, 0.12], [0.84, 0.12], [0.88, 0.17], [0.96, 0.17], [1.0, 0.12], [1.22, 0.2]];
  lathe(out, 'plaster', [x, z], (t === 3 ? post : [[0, 0.15], [1.22, 0.15]]).map(([y, r]) => [F0 + y, r, r]), n, PLASTER, { capTop: false });
  abox(out, 'plaster', [x - 0.48, F0 + 1.22, z - 0.48], [x + 0.48, F0 + 1.32, z + 0.48], FLAME);
  abox(out, 'plaster', [x - 0.22, F0 + 1.32, z - 0.22], [x + 0.22, F0 + 1.66, z + 0.22], PLASTER, { bottom: false });
  if (t === 3) abox(out, 'dark', [x - 0.09, F0 + 1.36, z - 0.25], [x + 0.09, F0 + 1.58, z + 0.25], VOID);
  lathe(out, 'dark', [x, z], [[F0 + 1.64, 0.42, 0.42], [F0 + 1.7, 0.42, 0.42], [F0 + 1.84, 0.2, 0.2], [F0 + 1.92, 0.22, 0.22], [F0 + 2.05, 0.06, 0.06], [F0 + 2.42, 0, 0]], 4, GOLD, { capBottom: true, rotation: Math.PI / 4 });
}

/** Seated lion, 2.6 m high, looking east. */
function lion(out, x, t) {
  const y = F0 + 0.02;
  if (t === 0) {
    abox(out, 'carved', [x - 0.5, y, 14.3], [x + 0.5, y + 1.3, 15.7], LION);
    abox(out, 'carved', [x - 0.45, y + 1.3, 15], [x + 0.45, y + 2.6, 15.8], LION);
    return;
  }
  const n = pick(t, 0, 6, 8, 14);
  // Rings [y, z, half width, half depth] up the body, chest, mane and head.
  const ring = ([Y, z, w, d], tilt = 0) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    return [x + w * Math.cos(a), y + Y + tilt * Math.sin(a), z + d * Math.sin(a)];
  });
  const body = (rows, color, slot = 'carved') => {
    const rings = rows.map((r) => ring(r));
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        quad4(out, slot, rings[j - 1][k], rings[j - 1][i], rings[j][i], rings[j][k], color);
      }
    fan(out, slot, rings.at(-1).slice().reverse(), color);
    fan(out, slot, rings[0], color);
  };
  body([[0, 14.62, 0.5, 0.5], [0.42, 14.62, 0.6, 0.58], [0.85, 14.75, 0.54, 0.55], [1.25, 15.02, 0.45, 0.45], [1.6, 15.25, 0.38, 0.36]], LION);
  body([[0.72, 15.4, 0.3, 0.2], [1.0, 15.42, 0.45, 0.33], [1.45, 15.42, 0.5, 0.36], [1.9, 15.4, 0.52, 0.34], [2.3, 15.36, 0.46, 0.36], [2.55, 15.32, 0.28, 0.26], [2.62, 15.3, 0.12, 0.12]], t > 1 ? MANE : LION);
  for (const s of [-1, 1]) {
    abox(out, 'carved', [x + s * 0.3 - 0.13, y, 15.36], [x + s * 0.3 + 0.13, y + 1.05, 15.64], LION);
    if (t > 1) {
      abox(out, 'carved', [x + s * 0.3 - 0.18, y, 15.5], [x + s * 0.3 + 0.18, y + 0.18, 15.88], LION);
      abox(out, 'carved', [x + s * 0.5 - 0.14, y, 14.6], [x + s * 0.5 + 0.14, y + 0.2, 15.25], LION);
    }
  }
  if (t < 2) return;
  // Round face in a ring of curls, muzzle with an open mouth.
  sphere(out, 'carved', [x, y + 2.08, 15.62], [0.41, 0.42, 0.26], LION, pick(t, 0, 0, 8, 14), pick(t, 0, 0, 5, 8));
  abox(out, 'carved', [x - 0.3, y + 1.92, 15.66], [x + 0.3, y + 2.08, 15.99], LION);
  abox(out, 'dark', [x - 0.27, y + 1.83, 15.66], [x + 0.27, y + 1.92, 15.94], DEEP);
  abox(out, 'carved', [x - 0.26, y + 1.72, 15.6], [x + 0.26, y + 1.83, 15.95], LION);
  if (t === 3)
    for (const s of [-1, 1]) {
      sphere(out, 'carved', [x + s * 0.17, y + 2.2, 15.83], [0.085, 0.075, 0.07], LION, 8, 5);
      abox(out, 'dark', [x + s * 0.17 - 0.04, y + 2.18, 15.88], [x + s * 0.17 + 0.04, y + 2.215, 15.915], TIMBER);
      abox(out, 'carved', [x + Math.min(s * 0.05, s * 0.3), y + 2.27, 15.7], [x + Math.max(s * 0.05, s * 0.3), y + 2.33, 15.88], MANE);
      // Curls round the face.
      for (let j = 0; j < 7; j++) {
        const a = -0.55 + j * 0.33;
        sphere(out, 'carved', [x + s * 0.47 * Math.cos(a), y + 2.08 + 0.5 * Math.sin(a), 15.52], [0.1, 0.1, 0.09], MANE, 6, 4);
      }
      // Rows of curls on the breast.
      for (let j = 0; j < 4; j++) {
        const Y = y + 1.0 + j * 0.17,
          w = 0.42 - 0.03 * (3 - j);
        for (let i = 0; i < 3; i++) {
          const u = x + s * (0.07 + (i * w) / 3.2);
          abox(out, 'carved', [u - 0.055, Y, 15.62 + 0.1 * (1 - i / 3)], [u + 0.055, Y + 0.1, 15.8 - 0.06 * i], LION);
        }
      }
    }
}

const dirs = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
function column(out, x, z, dir, t) {
  const inside = Math.abs(z) < BREAK;
  const head = F0 + 4.2 + (inside ? RAISE : 0);
  const w = 0.31;
  if (t < 2) {
    const F = [[[x - w, z + w], [x + w, z + w]], [[x + w, z + w], [x + w, z - w]], [[x + w, z - w], [x - w, z - w]], [[x - w, z - w], [x - w, z + w]]];
    for (const [a, b] of F) quad4(out, 'plaster', [a[0], F0, a[1]], [b[0], F0, b[1]], [b[0], head, b[1]], [a[0], head, a[1]], PLASTER);
    if (t) abox(out, 'red', [x - 0.4, F0 + 3.36, z - 0.4], [x + 0.4, F0 + 3.7, z + 0.4], RED);
    return;
  }
  abox(out, 'plaster', [x - w, F0 + 0.3, z - w], [x + w, F0 + 3.42, z + w], PLASTER, { bottom: false });
  abox(out, 'plaster', [x - 0.26, F0 + 3.6, z - 0.26], [x + 0.26, head, z + 0.26], PLASTER, { bottom: false });
  // Red base and capital in steps.
  const slabs = t === 3 ? [[0, 0.27, 0.45], [0.27, 0.4, 0.38], [3.34, 3.44, 0.35], [3.44, 3.56, 0.385], [3.56, 3.7, 0.42]] : [[0, 0.36, 0.44], [3.36, 3.7, 0.4]];
  for (const [y, Y, r] of slabs) abox(out, 'red', [x - r, F0 + y, z - r], [x + r, F0 + Y, z + r], y < 1 ? LEDGE : RED);
  // Red lines down the corners of the shaft.
  if (t === 3)
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]])
      abox(out, 'red', [x + a * w - 0.05, F0 + 0.38, z + b * w - 0.05], [x + a * w + 0.05, F0 + 3.36, z + b * w + 0.05], RED, { bottom: false });
  for (const d of dir) bracket(out, x, z, d, inside ? RAISE : 0, t);
}

/** A kinnari with raised arms carries the eave from every column. */
function bracket(out, x, z, d, lift, t) {
  const L = Math.hypot(...d),
    [dx, dz] = [d[0] / L, d[1] / L],
    long = L > 1.2 ? 1.36 : 1;
  const base = L > 1.2 ? 0.44 : 0.31;
  const p = (u, y, s = 0) => [x + dx * (base + u * long) - dz * s, F0 + y + lift, z + dz * (base + u * long) + dx * s];
  beam(out, 'red', p(0.02, 2.72), p(0.1, 3.0), 0.2, 0.18, RED);
  beam(out, 'carved', p(0.06, 2.95), p(0.24, 3.36), 0.15, 0.15, FLAME);
  beam(out, 'carved', p(0.22, 3.3), p(0.42, 3.68), 0.25, 0.2, FLAME);
  for (const s of [-1, 1]) {
    if (t === 3) {
      beam(out, 'carved', p(0.38, 3.62, s * 0.08), p(0.5, 3.76, s * 0.25), 0.1, 0.1, FLAME);
      beam(out, 'carved', p(0.5, 3.74, s * 0.25), p(0.66, 4.02, s * 0.16), 0.09, 0.09, FLAME);
      beam(out, 'carved', p(0.24, 3.36, s * 0.1), p(0.12, 3.5, s * 0.24), 0.07, 0.13, FLAME);
    } else beam(out, 'carved', p(0.36, 3.6, s * 0.06), p(0.66, 4.02, s * 0.2), 0.1, 0.1, FLAME);
  }
  if (t === 3) {
    beam(out, 'carved', p(0.42, 3.66), p(0.5, 3.86), 0.16, 0.16, FLAME);
    beam(out, 'carved', p(0.5, 3.84), p(0.54, 3.98), 0.07, 0.07, FLAME);
  }
}

function rail(out, a, b, t) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = wallFace(a, b);
  const [u0, u1] = [0.3, L - 0.3];
  const P = F.P;
  const slab = (y, Y, d0, d1, color) => {
    const q = (u, v, d) => P(u, F0 + v, d);
    quad4(out, 'plaster', q(u0, y, d1), q(u1, y, d1), q(u1, Y, d1), q(u0, Y, d1), color);
    quad4(out, 'plaster', q(u1, y, d0), q(u0, y, d0), q(u0, Y, d0), q(u1, Y, d0), color);
    quad4(out, 'plaster', q(u0, Y, d1), q(u1, Y, d1), q(u1, Y, d0), q(u0, Y, d0), color);
    if (y > 0) quad4(out, 'plaster', q(u0, y, d0), q(u1, y, d0), q(u1, y, d1), q(u0, y, d1), color);
  };
  slab(0, 1.08, -0.08, 0.08, WALL);
  if (t < 2) return;
  slab(1.04, 1.18, -0.13, 0.13, PLASTER);
  const n = Math.max(2, Math.round((u1 - u0) / 0.48));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    for (const s of t === 3 ? [1, -1] : [1]) {
      const d = s * 0.115;
      const patch = (l, r, y, Y) => {
        const c = [P(l, F0 + y, d), P(r, F0 + y, d), P(r, F0 + Y, d), P(l, F0 + Y, d)];
        quad4(out, 'dark', ...(s > 0 ? c : c.reverse()), TIMBER);
      };
      patch(u - 0.075, u + 0.075, 0.36, 0.84);
      if (t === 3) {
        patch(u - 0.13, u - 0.075, 0.48, 0.66);
        patch(u + 0.075, u + 0.13, 0.48, 0.66);
      }
    }
  }
}

function gallery(out, t) {
  for (const s of [1, -1])
    for (const x of ROWX) {
      const d = [[0, s]];
      if (Math.abs(x) > 6) d.push([Math.sign(x), s], [Math.sign(x), 0]);
      column(out, x, s * CZ, d, t);
    }
  for (const x of [-CX, CX]) for (const z of ROWZ) column(out, x, z, [[Math.sign(x), 0]], t);
  if (!t) return;
  // Balustrades: closed bays in front of the bronze reliefs and at the corners, open at the doors.
  for (const s of [1, -1]) {
    const bays = [[-6.37, -4.68], [-2.51, 0], [0, 2.51], [4.68, 6.37]];
    for (const [a, b] of bays) rail(out, s > 0 ? [a, CZ] : [b, -CZ], s > 0 ? [b, CZ] : [a, -CZ], t);
  }
  const z = [CZ, ...ROWZ, -CZ];
  for (let i = 1; i < z.length; i++) {
    rail(out, [CX, z[i - 1]], [CX, z[i]], t);
    rail(out, [-CX, z[i]], [-CX, z[i - 1]], t);
  }
  if (t < 2) return;
  // Dark roof timbers: a plate along the columns and ties back to the hall.
  const y = F0 + 3.86;
  for (const s of [1, -1]) {
    abox(out, 'dark', [-CX, y, s * CZ - 0.08], [CX, y + 0.2, s * CZ + 0.08], TIMBER);
    abox(out, 'dark', [s * CX - 0.08, y, -CZ], [s * CX + 0.08, y + 0.2, CZ], TIMBER);
    for (const x of ROWX) abox(out, 'dark', [x - 0.07, y - 0.24, Math.min(s * CZ, s * HALL[1])], [x + 0.07, y - 0.06, Math.max(s * CZ, s * HALL[1])], TIMBER);
    for (const Z of ROWZ) abox(out, 'dark', [Math.min(s * CX, s * HALL[0]), y - 0.24, Z - 0.07], [Math.max(s * CX, s * HALL[0]), y - 0.06, Z + 0.07], TIMBER);
  }
}

function hall(out, t) {
  const [X, Z] = HALL;
  const c = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]];
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      b = c[(i + 1) % 4],
      F = wallFace(a, b),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const sheet = (slot, u, v, y, Y, d, color) =>
      quad4(out, slot, F.P(u, F0 + y, d), F.P(v, F0 + y, d), F.P(v, F0 + Y, d), F.P(u, F0 + Y, d), color);
    sheet('plaster', 0, L, 0, 5.6, 0, WALL);
    const pointed = (u, w, y, h, d, color) => {
      fan(out, 'dark', [F.P(u - w, F0 + y, d), F.P(u + w, F0 + y, d), F.P(u + w * 0.62, F0 + y + h * 0.42, d), F.P(u, F0 + y + h, d), F.P(u - w * 0.62, F0 + y + h * 0.42, d)], color);
    };
    if (!t) continue;
    if (i % 2 === 0) {
      // Two doors under gilt pediments, two bronze reliefs between them.
      for (const s of [-1, 1]) {
        const u = L / 2 + s * 3.58;
        if (t > 1) sheet('red', u - 0.86, u + 0.86, 0, 3.32, 0.06, DEEP);
        sheet('dark', u - 0.66, u + 0.66, 0, 3.12, 0.1, VOID);
        if (t > 1) pointed(u, 0.98, 3.3, 1.05, 0.14, GOLD);
        sheet('dark', L / 2 + s * 1.32 - 0.68, L / 2 + s * 1.32 + 0.68, 1.3, 3.66, 0.06, BRONZE);
        if (t === 3)
          for (let j = 0; j < 5; j++)
            for (const k of [-1, 0, 1]) sheet('dark', L / 2 + s * 1.32 + k * 0.4 - 0.15, L / 2 + s * 1.32 + k * 0.4 + 0.15, 1.42 + j * 0.45, 1.77 + j * 0.45, 0.1, RELIEF);
      }
    } else
      for (const z of [8.62, 6.15, 3.1, 0, -3.1, -6.15, -8.62]) {
        const u = L / 2 + z;
        if (t > 1) sheet('dark', u - 0.62, u + 0.62, 0.9, 2.85, 0.06, GOLD);
        sheet('dark', u - 0.46, u + 0.46, 1.02, 2.72, 0.1, VOID);
        if (t > 1) pointed(u, 0.72, 2.85, 1.0, 0.1, GOLD);
      }
    if (t < 2) continue;
    // Pilasters behind the columns.
    const at = i % 2 === 0 ? [-4.68, -2.4, 0, 2.4, 4.68] : [9.6, 7.5, 4.65, 1.55, -1.55, -4.65, -7.5, -9.6];
    for (const v of at) {
      const u = L / 2 + v,
        e = F.P(u - 0.24, F0, 0.16),
        g = F.P(u + 0.24, F0, 0),
        lo = (y) => [Math.min(e[0], g[0]), F0 + y, Math.min(e[2], g[2])],
        hi = (y) => [Math.max(e[0], g[0]), F0 + y, Math.max(e[2], g[2])];
      abox(out, 'plaster', lo(0), hi(4.4), PLASTER, { bottom: false });
      const m = F.P(u - 0.32, F0, 0.26),
        n = F.P(u + 0.32, F0, 0);
      abox(out, 'red', [Math.min(m[0], n[0]), F0 + 3.42, Math.min(m[2], n[2])], [Math.max(m[0], n[0]), F0 + 3.7, Math.max(m[2], n[2])], RED);
    }
  }
}

/** One skirt roof: hipped ends at eave height and a raised middle that overlaps them. */
function skirt(out, S, i, t) {
  const { X, Z, y, x, z, Y, f } = S;
  const edge = S.edge === 'pale' ? FASCIA : OCHRE,
    tint = i === 0 ? GLAZE : TILE;
  const band = (a, b, y0) => {
    // The fascia: a board, and on the near levels its carved lower half.
    quad4(out, 'carved', [a[0], y0 - f, a[1]], [b[0], y0 - f, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], edge);
    if (t < 2) return;
    const F = wallFace(a, b),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    quad4(out, 'tile', F.P(0, y0 - 0.02, 0.07), F.P(L, y0 - 0.02, 0.07), F.P(L, y0 + 0.05, 0.07), F.P(0, y0 + 0.05, 0.07), TILE);
    quad4(out, 'tile', F.P(0, y0 + 0.05, 0.07), F.P(L, y0 + 0.05, 0.07), F.P(L, y0 + 0.05, -0.1), F.P(0, y0 + 0.05, -0.1), TILE);
    if (t < 3) return;
    const n = Math.round(L / 0.34);
    for (let k = 0; k < n; k++) {
      const u = (L * k) / n,
        v = (L * (k + 1)) / n;
      tri(out, 'carved', F.P(u + 0.03, y0 - f * 0.45, 0.04), F.P((u + v) / 2, y0 - f * 0.96, 0.04), F.P(v - 0.03, y0 - f * 0.45, 0.04), S.edge === 'pale' ? LEAF : LEAF2);
    }
  };
  for (const s of [1, -1]) {
    // Slope over the end wall, then a return along each side.
    const E = [[-X, y, s * Z], [X, y, s * Z], [x, Y, s * z], [-x, Y, s * z]];
    const low = (p) => [p[0], p[1] - f, p[2]];
    const put = (slot, q, color, up) => {
      const flip = s < 0 !== !up;
      quad4(out, slot, ...(flip ? q.slice().reverse() : q), color);
    };
    put('tile', E, tint, true);
    put('dark', E.map(low), TIMBER, false);
    band(s > 0 ? [-X, Z] : [X, -Z], s > 0 ? [X, Z] : [-X, -Z], y);
    const stop = s * (BREAK - 0.3);
    for (const e of [1, -1]) {
      const R = [[e * X, y, s * Z], [e * X, y, stop], [e * x, Y, stop], [e * x, Y, s * z]];
      const turn = s * e > 0;
      quad4(out, 'tile', ...(turn ? R : R.slice().reverse()), tint);
      quad4(out, 'dark', ...(turn ? R.slice().reverse() : R).map(low), TIMBER);
      band(turn ? [e * X, s * Z] : [e * X, stop], turn ? [e * X, stop] : [e * X, s * Z], y);
      if (t) {
        beam(out, 'carved', [e * X, y + 0.05, s * Z], [e * x, Y + 0.05, s * z], 0.17, 0.12, FLAME);
        if (i < 2) naga(out, [e * (X - 0.12), y + 0.05, s * (Z - 0.12)], [e, s], i ? 0.9 : 0.98, t);
        else if (t === 3) for (const k of [0.1, 0.42]) carved(out, 'dark', [e * (X - k), y + 0.02, s * (Z - 0.06)], [1, 0], [[0, -0.09, 0.09], [0.14, -0.08, 0.08], [0.26, -0.01, 0.01]], 0.07, EDGE);
      }
    }
  }
  // The raised middle, one strip on each side.
  const h = RAISE,
    B = BREAK,
    W = X + 0.08;
  for (const e of [1, -1]) {
    const T = [[e * W, y + h, B], [e * W, y + h, -B], [e * x, Y + h, -B], [e * x, Y + h, B]];
    const face = (slot, q, color, on) => quad4(out, slot, ...(on ? q : q.slice().reverse()), color);
    face('tile', T, tint, e > 0);
    face('dark', T.map((p) => [p[0], p[1] - f, p[2]]), TIMBER, e < 0);
    band(e > 0 ? [W, B] : [-W, -B], e > 0 ? [W, -B] : [-W, B], y + h);
    for (const s of [1, -1]) {
      const g = s * B,
        k = s * (B - 0.28);
      face('carved', [[e * W, y + h - f, g], [e * W, y + h, g], [e * x, Y + h, g], [e * x, Y + h - f, g]], BARGE, e * s < 0);
      // Between the two roofs the end is a red board.
      const board = (z) => [[e * X, y - f, z], [e * X, y + h - f, z], [e * x, Y + h - f, z], [e * x, Y - f, z]];
      face('red', board(k), DEEP, e * s < 0);
      face('red', board(k - s * 0.12), DEEP, e * s > 0);
      if (!t) continue;
      const a = [e * W, y + h, g - s * 0.09],
        b = [e * x, Y + h, g - s * 0.09];
      beam(out, 'carved', [a[0], a[1] + 0.04, a[2]], [b[0], b[1] + 0.04, b[2]], 0.18, 0.12, BARGE);
      naga(out, [e * (W - 0.12), y + h + 0.05, a[2]], [e, 0], i === 2 ? 0.7 : 0.85, t);
      if (t === 3) teeth(out, a, b, i === 2 ? 3 : 7, e);
    }
  }
}

/** Flames along a barge board, from its foot a to its head b. */
function teeth(out, a, b, n, side, curled = false) {
  const run = [b[0] - a[0], b[1] - a[1]],
    L = Math.hypot(...run),
    d = [run[0] / L, run[1] / L];
  let up = [-d[1], d[0]];
  if (up[1] < 0) up = [-up[0], -up[1]];
  for (let k = 1; k <= n; k++) {
    const u = (L * (k - 0.35)) / (n + 0.3),
      w = Math.min(0.13, (L / n) * 0.42);
    const p = (v, h, z) => [a[0] + d[0] * v + up[0] * h, a[1] + d[1] * v + up[1] * h, a[2] + z];
    let base = [p(u - w, 0.04, 0.05), p(u + w, 0.04, 0.05), p(u + w, 0.04, -0.05), p(u - w, 0.04, -0.05)];
    const tip = p(u + w * 1.5, curled ? 0.38 : 0.33, 0);
    if (curled) {
      // A flame: it leaves the board square and curls up the slope.
      const mid = [p(u - w * 0.75, 0.2, 0.04), p(u + w * 0.35, 0.18, 0.04), p(u + w * 0.35, 0.18, -0.04), p(u - w * 0.75, 0.2, -0.04)];
      for (let j = 0; j < 4; j++) {
        const i = (j + 1) % 4;
        if (side < 0) quad4(out, 'carved', base[j], base[i], mid[i], mid[j], FLAME);
        else quad4(out, 'carved', base[i], base[j], mid[j], mid[i], FLAME);
      }
      base = mid;
    }
    for (let j = 0; j < 4; j++) {
      const A = base[j],
        B = base[(j + 1) % 4];
      if (side < 0) tri(out, 'carved', A, B, tip, FLAME);
      else tri(out, 'carved', B, A, tip, FLAME);
    }
  }
}

/** The steep roof: section, both slopes, and a dressed gable at each end. */
function steep(out, half, lift, t) {
  const sec = [[FOOT[0], FOOT[1] + lift], [SAG[0], SAG[1] + lift], [0, RIDGE + lift]].filter((_, i) => t || i !== 1);
  const back = half - 0.34;
  for (const e of [1, -1])
    for (let i = 1; i < sec.length; i++) {
      const [a, b] = [sec[i - 1], sec[i]];
      const q = [[e * a[0], a[1], half], [e * a[0], a[1], -half], [e * b[0], b[1], -half], [e * b[0], b[1], half]];
      quad4(out, 'tile', ...(e > 0 ? q : q.reverse()), TILE);
      if (t > 1 && i === sec.length - 1) {
        // The dark tiles beside the ridge.
        const m = mix(b, a, 0.17),
          o = (p, z) => [e * (p[0] + 0.035), p[1] + 0.02, z];
        const r = [o(m, back), o(m, -back), o(b, -back), o(b, back)];
        quad4(out, 'tile', ...(e > 0 ? r : r.reverse()), EDGE);
      }
      // Dark border of tiles along each gable.
      if (t > 1)
        for (const s of [1, -1]) {
          const o = (p, z) => [e * (p[0] + 0.032), p[1] + 0.018, s * z];
          const m = i === sec.length - 1 ? mix(b, a, 0.17) : b;
          const r = [o(a, back - 0.06), o(a, back - 0.42), o(m, back - 0.42), o(m, back - 0.06)];
          quad4(out, 'tile', ...(e * s > 0 ? r : r.reverse()), EDGE);
        }
    }
  const y0 = FOOT[1] + lift - 0.25;
  quad4(out, 'dark', [-FOOT[0], y0, -half], [FOOT[0], y0, -half], [FOOT[0], y0, half], [-FOOT[0], y0, half], TIMBER);
  for (const e of [1, -1]) {
    const q = [[e * FOOT[0], y0, half], [e * FOOT[0], y0, -half], [e * FOOT[0], FOOT[1] + lift, -half], [e * FOOT[0], FOOT[1] + lift, half]];
    quad4(out, 'carved', ...(e > 0 ? q : q.reverse()), OCHRE);
  }
  if (t) abox(out, 'carved', [-0.09, RIDGE + lift - 0.12, -half + 0.1], [0.09, RIDGE + lift + 0.12, half - 0.1], BARGE);
  // The ridge sweeps up to the horns.
  if (t > 1)
    for (const s of [1, -1])
      for (const [z0, h0, z1, h1] of [[2.3, 0.02, 1.2, 0.12], [1.2, 0.12, 0.3, 0.34]])
        beam(out, 'carved', [0, RIDGE + lift + h0, s * (half - z0)], [0, RIDGE + lift + h1, s * (half - z1)], 0.15, 0.24, BARGE);
  for (const s of [1, -1]) {
    const g = s * back,
      P = (x, y, d) => [s * x, y + lift, g + s * d];
    const top = RIDGE;
    // The field of the gable stands behind the barge boards.
    const field = [P(-FOOT[0], y0 - lift, 0), P(FOOT[0], y0 - lift, 0), ...sec.map(([x, y]) => P(x, y - lift, 0)), ...sec.slice(0, -1).reverse().map(([x, y]) => P(-x, y - lift, 0))];
    const mid = [P(0, y0 - lift, 0)];
    for (let i = 0; i < field.length; i++) {
      const a = field[i],
        b = field[(i + 1) % field.length];
      if (i) tri(out, 'red', mid[0], a, b, RED);
    }
    // Barge boards: pale outside, red inside.
    for (const e of [1, -1]) {
      const run = sec.map(([x, y]) => [x, y - lift]);
      const board = (inner, w, d0, d1, slot, color) => {
        for (let i = 1; i < run.length; i++) {
          const [a, b] = [run[i - 1], run[i]];
          const drop = (p, h) => [e * Math.max(0, p[0] - h * 0.86), p[1] - h * (p[0] === 0 ? 1.75 : 0.5)];
          const [A, B, C, D] = [drop(a, inner), drop(b, inner), drop(b, inner + w), drop(a, inner + w)];
          const f4 = [P(A[0], A[1], d1), P(B[0], B[1], d1), P(C[0], C[1], d1), P(D[0], D[1], d1)];
          quad4(out, slot, ...(e > 0 ? f4 : f4.slice().reverse()), color);
          const under = [P(D[0], D[1], d1), P(C[0], C[1], d1), P(C[0], C[1], d0), P(D[0], D[1], d0)];
          quad4(out, slot, ...(e > 0 ? under : under.slice().reverse()), color);
        }
      };
      board(0, 0.36, 0, 0.34, 'carved', BARGE);
      if (t) board(0.36, 0.3, 0, 0.18, 'red', RED);
      if (!t) continue;
      // Foot of the board: closed end, naga.
      const at = P(e * (FOOT[0] - 0.02), FOOT[1] - 0.02, 0.24);
      naga(out, at, [s * e, 0], 1, t);
      if (t > 1)
        for (let i = 1; i < run.length; i++) {
          const [a, b] = [run[i - 1], run[i]];
          teeth(out, P(e * a[0], a[1], 0.27), P(e * b[0], b[1], 0.27), pick(t, 0, 0, 5, 10), s * e, t === 3);
        }
    }
    tympanum(out, P, t, s > 0);
    chofa(out, P, top, t);
  }
}

/** White carving on the red field: in the east the elephant with parasols, in the west a figure. */
function tympanum(out, P, t, east) {
  if (!t) return;
  const y = FOOT[1] + 0.12;
  const flat = (pts, d, slot = 'carved', color = WHITE) => fan(out, slot, pts.map(([x, Y]) => P(x, y + Y, d)), color);
  flat([[-2.06, -0.06], [2.06, -0.06], [1.96, 0.14], [-1.96, 0.14]], 0.09);
  if (t < 3) {
    // Farther levels keep the light middle of the field.
    flat([[-1.62, 0.3], [1.62, 0.3], [0.62, 1.95], [-0.62, 1.95]], 0.05, 'carved', rgb('c9b3a6'));
    flat([[-0.62, 1.95], [0.62, 1.95], [0, 3.05]], 0.05, 'carved', rgb('c9b3a6'));
    return;
  }
  const mirror = (pts, d) => {
    flat(pts, d);
    flat(pts.map(([x, Y]) => [-x, Y]).reverse(), d);
  };
  if (east) {
    // Elephant seen from the front: three heads, legs, trunk; parasols beside it, plaque above.
    flat([[-0.3, 0.72], [0.3, 0.72], [0.34, 1.12], [0.16, 1.34], [-0.16, 1.34], [-0.34, 1.12]], 0.12);
    mirror([[0.12, 0.14], [0.28, 0.14], [0.28, 0.72], [0.12, 0.72]], 0.1);
    mirror([[0.3, 0.8], [0.62, 0.86], [0.6, 1.08], [0.3, 1.24]], 0.13);
    mirror([[0.62, 0.86], [0.74, 0.98], [0.7, 1.16], [0.6, 1.08]], 0.13);
    flat([[-0.06, 0.5], [0.06, 0.5], [0.09, 0.95], [-0.09, 0.95]], 0.17);
    flat([[-0.3, 1.62], [0.3, 1.62], [0.3, 1.92], [-0.3, 1.92]], 0.12);
    flat([[-0.1, 1.34], [0.1, 1.34], [0.06, 1.6], [-0.06, 1.6]], 0.08);
    mirror([[0.76, 0.14], [0.8, 0.14], [0.8, 1.2], [0.76, 1.2]], 0.13);
    for (const [w, y0, y1] of [[0.16, 1.2, 1.36], [0.1, 1.4, 1.52], [0.06, 1.56, 1.78]])
      mirror([[0.78 - w, y0], [0.78 + w, y0], [0.78 + w * 0.7, y1], [0.78 - w * 0.7, y1]], 0.13);
  } else {
    // Standing figure with raised hands and a pointed crown on a low base.
    flat([[-0.42, 0.14], [0.42, 0.14], [0.36, 0.42], [-0.36, 0.42]], 0.12);
    flat([[-0.3, 0.42], [0.3, 0.42], [0.2, 1.02], [-0.2, 1.02]], 0.14);
    flat([[-0.17, 1.02], [0.17, 1.02], [0.25, 1.44], [-0.25, 1.44]], 0.14);
    flat([[-0.12, 1.48], [0.12, 1.48], [0.11, 1.72], [-0.11, 1.72]], 0.15);
    mirror([[0.25, 1.42], [0.42, 1.2], [0.5, 1.26], [0.27, 1.5]], 0.12);
    mirror([[0.42, 1.22], [0.5, 1.26], [0.38, 1.74], [0.31, 1.7]], 0.12);
    flat([[-0.14, 1.72], [0.14, 1.72], [0.05, 1.92], [-0.05, 1.92]], 0.12);
  }
  flat([[-0.12, 1.98], [0.12, 1.98], [0.05, 2.36], [-0.05, 2.36]], 0.12);
  // Scrolls and leaves in rows that follow the slope of the field; a second set fills the gaps.
  const rows = [
    [0.34, [0.5, 0.82, 1.14, 1.42, 1.66]],
    [0.68, [0.5, 0.8, 1.12, 1.42]],
    [1.02, [0.62, 0.92, 1.22]],
    [1.36, [0.54, 0.8, 1.02]],
    [1.7, [0.48, 0.84]],
    [2.02, [0.3, 0.64]],
    [2.34, [0.2, 0.45]],
    [2.64, [0.14, 0.28]],
    [2.92, [0.1]],
  ];
  const shade = rgb('d6c5b8');
  const reach = (Y) => 1.86 - Y * 0.605;
  for (const [j, [Y, xs]] of rows.entries())
    for (const [i, x] of xs.entries())
      for (const s of [-1, 1]) {
        const at = (u, v) => [s * (x + u), Y + v];
        const put = (pts, d, color = WHITE) => flat(s > 0 ? pts : pts.slice().reverse(), d, 'carved', color);
        // Broad leaf behind, leaning outward like the stems.
        const m = Math.min(0.2, Math.max(0.1, reach(Y) - x));
        put([at(-0.17, -0.16), at(0.03, -0.18), at(m, -0.03), at(m * 0.6, 0.15), at(-0.04, 0.19), at(-0.18, 0.05)], 0.05, shade);
        if ((i + j) % 2 === 0) {
          const q = 0.165 - 0.006 * j;
          for (let k = 0; k < 7; k++) {
            const a0 = 0.5 + k * 0.72,
              a1 = a0 + 0.74,
              r0 = q * (1 - k * 0.055),
              r1 = q * (1 - (k + 1) * 0.055);
            put([[a0, r0], [a1, r1], [a1, r1 * 0.55], [a0, r0 * 0.55]].map(([w, R]) => at(R * Math.cos(w), R * Math.sin(w))), 0.09);
          }
          put([at(-0.05, 0), at(0, -0.055), at(0.05, 0), at(0, 0.055)], 0.1);
        } else {
          put([at(-0.13, -0.13), at(0.02, -0.17), at(0.02, 0.0)], 0.09);
          put([at(-0.02, -0.12), at(0.14, -0.05), at(0.03, 0.05)], 0.09);
          put([at(-0.12, -0.05), at(0.02, 0.0), at(0.04, 0.18), at(-0.08, 0.12)], 0.09);
        }
      }
}

/** The horn on the head of a gable: it bows forward, then rises to a thin tip. */
function chofa(out, P, top, t) {
  const all = [
    [-0.98, 0.3, 0.1, 0.05],
    [-0.72, 0.45, 0.17, 0.13],
    [-0.35, 0.47, 0.17, 0.15],
    [0, 0.5, 0.12, 0.12],
    [0.35, 0.65, 0.09, 0.1],
    [0.7, 0.83, 0.075, 0.08],
    [1.05, 0.95, 0.06, 0.06],
    [1.28, 0.95, 0.05, 0.05],
    [1.39, 0.85, 0.045, 0.045],
    [1.46, 0.78, 0.04, 0.04],
    [1.62, 0.83, 0.025, 0.025],
  ];
  const rows = t === 3 ? all : (t === 2 ? [0, 1, 3, 5, 7, 9, 10] : [0, 3, 6, 10]).map((i) => all[i]);
  const ring = ([y, d, w, k]) => [P(-w, top + y, d), P(0, top + y - k * 0.4, d + k), P(w, top + y, d), P(0, top + y + k * 0.4, d - k)];
  const R = rows.map(ring);
  for (let j = 1; j < R.length; j++)
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad4(out, 'carved', R[j - 1][i], R[j - 1][k], R[j][k], R[j][i], FLAME);
    }
  fan(out, 'carved', R.at(-1), FLAME);
  fan(out, 'carved', R[0].slice().reverse(), FLAME);
}

/** The walls that carry one roof on the next: only a dark strip of them is seen. */
function drums(out) {
  for (const [x, z, y, Y] of [[5.3, 10.25, 5.0, 5.78], [3.35, 8.48, 6.3, 7.12]]) {
    abox(out, 'red', [-x, F0 + y, -z], [x, F0 + Y, z], DEEP);
    abox(out, 'red', [-x, F0 + Y - 0.1, -BREAK + 0.35], [x, F0 + Y + RAISE, BREAK - 0.35], DEEP);
  }
  abox(out, 'red', [-2.75, F0 + 7, -8.5], [2.75, F0 + 7.4, 8.5], DEEP);
  abox(out, 'red', [-2.75, F0 + 7.4, -5.3], [2.75, F0 + 7.4 + RAISE, 5.3], DEEP);
}

function build(out, t) {
  plinth(out, t);
  gallery(out, t);
  hall(out, t);
  for (const [i, S] of SKIRTS.entries()) skirt(out, S, i, t);
  drums(out);
  steep(out, GABLE, 0, t);
  steep(out, BREAK, RAISE, t);
  if (t > 1) {
    for (const x of [-9.25, 9.25]) spiritHouse(out, x, 14.05, t);
    // Bronze stele before the middle column.
    abox(out, 'plaster', [-0.46, F0, 11.95], [0.46, F0 + 0.36, 12.45], PLASTER);
    carved(out, 'dark', [0, F0 + 0.36, 12.2], [1, 0], [[0, -0.42, 0.42], [0.14, -0.36, 0.36], [1.3, -0.4, 0.4], [1.75, -0.32, 0.32], [2.15, -0.03, 0.03]], 0.26, STELE);
  }
}

export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -1, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -1, maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -1, maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -1, maxTriangles: 64000 }));

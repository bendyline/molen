/**
 * Arch of Titus, Rome: the single marble archway of AD 81 on the Velia, over the Via Sacra. The middle (the
 * archway with its winged Victories, the fluted columns beside it, the inscription to the deified Titus) is
 * ancient Pentelic marble; the plain outer parts are Valadier's travertine of 1822. Inside are the coffered
 * vault and the two reliefs of the Jewish triumph: the spoils with the menorah, and Titus in his chariot.
 *
 * Frame (footprint.json): the middle of the arch at the origin, +Z to the Colosseum (the front with the old
 * inscription), -Z to the Forum, +X along the arch to the north. Y = 0 is the paving. Published overall sizes,
 * everything between them measured in photographs. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  letter: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const MARBLE = rgb('d3c9b7'),
  WARM = rgb('c2b49c'),
  AGED = rgb('a3947d'),
  SOOT = rgb('77705f'),
  NEW = rgb('d6c9b1'), // Valadier's travertine
  NEW_WARM = rgb('c9b99d'),
  RELIEF = rgb('cabda7'),
  GROUND = rgb('9f8f77'),
  ROUGH = rgb('b9ad96'),
  VAULT = rgb('b09c7e'),
  COFFER = rgb('86745a'),
  INK = rgb('6d6353'),
  PAVE = rgb('8b867b');

const LOW = -1.4;
const PX = 6.68; // podium, half length and half depth
const PZ = 2.68;
const WX = 5.8; // walls between the columns
const WZ = 1.98;
const CX = [3.3, 6]; // column axes
const CZ = 2.2;
const HALF = 2.68; // the archway
const SPRING = 6.1;
const PODIUM = 3.32;
const HEAD = 9.85; // under the architrave
const ROOFLINE = 11.55;
const TOP = 15.4;
const OVER = ['marble', 'stone', 'trim', 'letter'];

const FRONT = facade([0, 0], [1, 0]); // u = +X, looks +Z
const BACK = facade([0, 0], [-1, 0]); // u = -X, looks -Z
const EAST = facade([0, 0], [0, -1]); // u = -Z, looks +X
const WEST = facade([0, 0], [0, 1]); // u = +Z, looks -X
const ENDS = [EAST, WEST];
const FRONTS = [FRONT, BACK];
// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps, rise = 1) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with an arched hole. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The inside faces of a hole between two depths. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** A flat band between two outlines, b outside a, with its outer edge. */
function band(out, slot, F, a, b, d, color, back) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (back !== undefined)
      quad4(out, slot, F.P(...b[i], back), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], back), color);
  }
}

/** A stone figure of height h: robe, shoulders, head and arms. */
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.1, wide = 1 } = {}) {
  const r = h * 0.15 * wide;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], Math.min(n, 5), color, { rotation: turn });
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.1], [y + h * 0.3, r * 0.95, r * 0.85], [y + h * 0.52, r * 0.74, r * 0.66], [y + h * 0.7, r * 1.02, r * 0.72], [y + h * 0.82, r * 0.7, r * 0.5], [y + h * 0.87, r * 0.3, r * 0.3]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.93, z], [h * 0.064, h * 0.075, h * 0.064], color, 6, 4);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2, y + h * (0.74 + lift), z + s * r * 2], r * 0.4, r * 0.4, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.5, y + h * 0.5, z - s * r * 1.5 + r * 0.4], r * 0.4, r * 0.4, color);
}

/** Capital letters as strokes on a 2 by 4 grid. */
const LETTERS = {
  A: ['0,0 1,4 2,0', '0.4,1.4 1.6,1.4'],
  B: ['0,0 0,4 1.6,3.6 1.4,2.2 0,2.1', '1.4,2.1 1.8,1 1.5,0.1 0,0'],
  C: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.6'],
  D: ['0,0 0,4 1.3,3.8 2,2.6 2,1.4 1.3,0.2 0,0'],
  E: ['1.8,4 0,4 0,0 1.8,0', '0,2.1 1.4,2.1'],
  F: ['1.8,4 0,4 0,0', '0,2.1 1.4,2.1'],
  G: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.5 2,1.8 1.2,1.8'],
  I: ['1,0 1,4'],
  L: ['0,4 0,0 1.8,0'],
  M: ['0,0 0.2,4 1,1.2 1.8,4 2,0'],
  N: ['0,0 0,4 2,0 2,4'],
  O: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0'],
  P: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2 0,1.9'],
  Q: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0', '1,1 2.2,-0.6'],
  R: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2.1 0,2', '1,2 2,0'],
  S: ['1.9,3.5 1.1,4 0.2,3.4 0.4,2.4 1.6,1.7 1.9,0.7 1.1,0 0,0.5'],
  T: ['0,4 2,4', '1,4 1,0'],
  V: ['0,4 1,0 2,4'],
  X: ['0,0 2,4', '0,4 2,0'],
  '.': ['0.7,1.7 1.3,2.3'],
};
/** Letters cut on a wall: flat strokes, centred on u, `height` tall. */
function text(out, slot, F, words, u, y, height, width, d, color) {
  const k = height / 4,
    step = width / words.length;
  [...words].forEach((c, i) => {
    const x = u - width / 2 + step * (i + 0.5);
    for (const stroke of LETTERS[c] ?? []) {
      const p = stroke.split(' ').map((q) => q.split(',').map(Number));
      for (let j = 0; j + 1 < p.length; j++) {
        const [a, b] = [p[j], p[j + 1]].map(([m, n]) => [x + (m - 1) * step * 0.34, y + n * k]),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          t = height * 0.055,
          o = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t];
        facing(out, slot, [F.P(a[0] - o[0], a[1] - o[1], d), F.P(b[0] - o[0], b[1] - o[1], d), F.P(b[0] + o[0], b[1] + o[1], d), F.P(a[0] + o[0], a[1] + o[1], d)], [F.normal[0], 0, F.normal[1]], color);
      }
    }
  });
}

/**
 * A column with a leafy capital, plinth to abacus. n: facets of the shaft; flutes: grooves instead.
 * `lower` is where the abacus corners point when the capital is turned.
 */
function corinthian(out, detail, x, z, y, Y, r, { slot = 'trim', color, dark, flutes = 0, volutes = false, cap = 2.3 } = {}) {
  const base = r * 0.95,
    top = Y - r * cap;
  if (detail < 2) {
    const rows = [[y, r * 1.05, r * 1.05], [top, r * 0.92, r * 0.92], [Y, r * 1.35, r * 1.35]];
    if (detail) lathe(out, slot, [x, z], [[y, r * 1.35, r * 1.35], [y + r * 0.7, r * 1.1, r * 1.1], ...rows.slice(1)], 6, color, { capTop: false });
    else lathe(out, slot, [x, z], [rows[0], [Y, r, r]], 4, color, { capTop: false, rotation: Math.PI / 4 });
    return;
  }
  const n = detail > 2 ? 12 : 8;
  box(out, slot, [x - r * 1.36, y, z - r * 1.36], [x + r * 1.36, y + r * 0.34, z + r * 1.36], color);
  if (detail > 2) lathe(out, slot, [x, z], [[y + r * 0.34, r * 1.33, r * 1.33], [y + r * 0.56, r * 1.33, r * 1.33], [y + r * 0.62, r * 1.12, r * 1.12], [y + r * 0.78, r * 1.18, r * 1.18], [base + y, r * 1.02, r * 1.02]], n, color, { capTop: false });
  else lathe(out, slot, [x, z], [[y + r * 0.34, r * 1.3, r * 1.3], [y + base, r * 1.02, r * 1.02]], n, color, { capTop: false });
  if (flutes && detail > 2) {
    const ring = (h, q) =>
      Array.from({ length: flutes * 3 }, (_, i) => {
        const a = (-(Math.floor(i / 3) + [0, 0.22, 0.61][i % 3]) / flutes) * Math.PI * 2,
          k = i % 3 === 2 ? q * 0.915 : q;
        return [x + k * Math.cos(a), h, z + k * Math.sin(a)];
      });
    loft(out, slot, [ring(y + base, r), ring(top, r * 0.86)], color, { cap: false });
  } else lathe(out, slot, [x, z], [[y + base, r, r], [top, r * 0.86, r * 0.86]], n, color, { capTop: false });
  const H = Y - top,
    lid = r * 0.22;
  lathe(out, slot, [x, z], [[top, r * 0.95, r * 0.95], [top + r * 0.12, r * 0.95, r * 0.95], [top + H * 0.62, r * 0.98, r * 0.98], [Y - lid, r * 1.3, r * 1.3]], 8, dark ?? color, { capTop: false });
  box(out, slot, [x - r * 1.36, Y - lid, z - r * 1.36], [x + r * 1.36, Y, z + r * 1.36], color, true);
  if (detail < 3) {
    lathe(out, slot, [x, z], [[top + H * 0.02, r * 0.98, r * 0.98], [top + H * 0.34, r * 1.2, r * 1.2], [top + H * 0.36, r * 0.98, r * 0.98]], 8, color, { capTop: false, rotation: 0.39 });
    return;
  }
  const leaf = (a, foot, high, w, out2) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      P = (q, h, t) => [x + c * q - s * t, h, z + s * q + c * t];
    const A = [P(r * 0.96, foot, -w), P(r * 0.96, foot, w)],
      B = [P(r * 1.08, foot + high * 0.72, -w * 0.95), P(r * 1.08, foot + high * 0.72, w * 0.95)],
      T = P(r * out2, foot + high * 0.93, 0),
      D = [c, 0.25, s];
    facing(out, slot, [A[0], A[1], B[1], B[0]], D, color);
    facing(out, slot, [B[0], B[1], T], D, color);
    const U = P(r * 0.98, foot + high * 0.78, 0);
    facing(out, slot, [B[0], T, U], [s, 1, -c], color);
    facing(out, slot, [B[1], T, U], [-s, 1, c], color);
  };
  for (let i = 0; i < 8; i++) {
    leaf(((i + 0.5) / 8) * Math.PI * 2, top + r * 0.1, H * 0.36, r * 0.31, 1.32);
    leaf((i / 8) * Math.PI * 2, top + H * 0.3, H * 0.36, r * 0.27, 1.4);
  }
  if (volutes)
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) / 2) * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      beam(out, slot, [x + c * r * 1.02, top + H * 0.58, z + s * r * 1.02], [x + c * r * 1.62, Y - lid * 1.5, z + s * r * 1.62], r * 0.3, r * 0.34, color);
    }
}
/** A closed block from eight corners: the four below, then the four above in the same order. */
function brick(out, slot, p, color, bottom = false) {
  const mid = [0, 1, 2].map((i) => p.reduce((t, q) => t + q[i], 0) / 8);
  for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], ...(bottom ? [[0, 1, 2, 3]] : [])]) {
    const q = f.map((i) => p[i]);
    facing(out, slot, q, [0, 1, 2].map((i) => q.reduce((t, c) => t + c[i], 0) / 4 - mid[i]), color);
  }
}
/** A limb swept along points [x, y, half breadth across z, half depth] in the plane z = side. */
function limb(out, slot, path, n, color, side = 0) {
  const rings = path.map(([x, y, w, d], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: n }, (_, j) => {
      const q = ((j + 0.5) / n) * Math.PI * 2,
        c = Math.cos(q) * d;
      return [x - t[1] * c, y + t[0] * c, side + Math.sin(q) * w];
    });
  });
  const mid = (r) => [0, 1, 2].map((i) => r.reduce((t, p) => t + p[i], 0) / n);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]],
      m = mid([...A, ...B].slice(0, 2 * n)).map((v) => v / 2);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        q = [A[j], A[k], B[k], B[j]],
        dir = [0, 1, 2].map((v) => (q[0][v] + q[1][v] + q[2][v] + q[3][v]) / 4 - m[v]);
      facing(out, slot, [q[0], q[1], q[2]], dir, color);
      facing(out, slot, [q[0], q[2], q[3]], dir, color);
    }
  }
  for (const [r, o] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) facing(out, slot, r, less(mid(r), mid(o)), color);
}
/** A horse of life size, 1.6 m at the withers, walking along +x; `raised` lifts one foreleg. */
function horse(out, slot, n, color, { raised = 1, rider = false, mane = true } = {}) {
  limb(out, slot, [[-0.8, 1.12, 0.2, 0.26], [-0.55, 1.2, 0.32, 0.36], [-0.1, 1.14, 0.31, 0.34], [0.35, 1.16, 0.3, 0.37], [0.68, 1.26, 0.2, 0.3]], n, color);
  limb(out, slot, [[0.45, 1.25, 0.18, 0.32], [0.82, 1.65, 0.13, 0.23], [0.98, 1.98, 0.1, 0.16]], n, color);
  limb(out, slot, [[0.88, 2.05, 0.1, 0.12], [1.12, 1.96, 0.105, 0.14], [1.48, 1.66, 0.06, 0.08]], n, color);
  const m = Math.max(3, n - 2);
  for (const s of [-1, 1]) {
    limb(out, slot, [[-0.6, 1.15, 0.13, 0.22], [-0.55 - s * 0.05, 0.74, 0.09, 0.12], [-0.76 - s * 0.08, 0.5, 0.055, 0.07], [-0.7 - s * 0.1, 0.08, 0.05, 0.06], [-0.62 - s * 0.1, 0, 0.08, 0.09]], m, color, s * 0.18);
    if (raised && s > 0) limb(out, slot, [[0.5, 1.05, 0.12, 0.17], [0.86, 0.88, 0.07, 0.09], [0.84, 0.5, 0.05, 0.055], [0.72, 0.4, 0.07, 0.07]], m, color, s * 0.17);
    else limb(out, slot, [[0.48, 1.05, 0.12, 0.17], [0.52, 0.56, 0.065, 0.075], [0.5, 0.1, 0.045, 0.05], [0.55, 0, 0.07, 0.08]], m, color, s * 0.17);
    facing(out, slot, [[0.86, 2.12, s * 0.07], [0.96, 2.12, s * 0.03], [0.94, 2.3, s * 0.07]], [0.3, 0, s], color);
  }
  limb(out, slot, [[-0.82, 1.32, 0.05, 0.06], [-1.06, 1.02, 0.09, 0.1], [-1.08, 0.42, 0.05, 0.05]], m, color);
  if (mane) limb(out, slot, [[0.28, 1.56, 0.04, 0.09], [0.62, 1.88, 0.05, 0.12], [0.8, 2.2, 0.04, 0.08]], 4, color);
  if (!rider) return;
  limb(out, slot, [[-0.06, 1.42, 0.24, 0.22], [-0.02, 1.7, 0.19, 0.15], [0, 2, 0.26, 0.17], [0.02, 2.14, 0.09, 0.09]], n, color);
  sphere(out, slot, [0.04, 2.27, 0], [0.12, 0.15, 0.11], color, Math.max(5, n), 4);
  for (const s of [-1, 1]) {
    limb(out, slot, [[0.02, 1.48, 0.1, 0.13], [0.32, 1.2, 0.08, 0.1], [0.16, 0.75, 0.06, 0.07], [0.34, 0.66, 0.05, 0.05]], m, color, s * 0.36);
    limb(out, slot, s > 0 ? [[0, 1.98, 0.08, 0.09], [0.1, 1.7, 0.07, 0.07], [0.42, 1.78, 0.05, 0.05]] : [[0, 1.98, 0.08, 0.09], [0.08, 1.68, 0.07, 0.07], [0.4, 1.6, 0.05, 0.05]], m, color, s * 0.31);
  }
}
/** Weathering: single blocks in other tones, laid just over a flat wall. Closeup only. */
let fine = false;
let seed = 0;
const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
function grain(out, slot, F, u, U, y, Y, d, color, n, [wide, high] = [1.1, 0.55]) {
  if (!fine) return;
  for (let i = 0; i < n; i++) {
    const s = seed + i,
      w = Math.min(U - u, wide * (0.6 + dice(s) * 0.8)),
      h = high * (0.6 + 0.6 * dice(s + 0.7)),
      a = u + dice(s + 0.3) * (U - u - w),
      b = y + dice(s + 0.5) * (Y - y - h);
    if (b >= y) flat(out, slot, F, a, a + w, b, b + h, d + 0.02 + (i % 3) * 0.006, shade(color, 0.86 + 0.22 * dice(s + 0.9)));
  }
  seed += n;
}
/** A wedge of an arch: angles a..b from the right foot, radii r..R, depths d..D. */
function wedge(out, slot, F, r, R, a, b, d, D, color) {
  const P = (q, t, w) => F.P(q * Math.cos(t), SPRING + q * Math.sin(t), w);
  brick(out, slot, [P(r, a, d), P(r, b, d), P(r, b, D), P(r, a, D), P(R, a, d), P(R, b, d), P(R, b, D), P(R, a, D)], color, true);
}
/** A mitred frame on a wall. */
function frame(out, slot, F, u, U, y, Y, w, d, D, color) {
  for (const [a, b, c, e] of [[u, U, y, y + w], [u, U, Y - w, Y], [u, u + w, y + w, Y - w], [U - w, U, y + w, Y - w]]) fbox(out, slot, F, a, b, c, e, d, D, color, { bottom: true });
}

/** Two podiums with their rough footings, and the paving between. */
function podium(out, detail) {
  for (const s of [-1, 1]) {
    const x = (a, b) => [s * a, s * b].sort((p, q) => p - q),
      block = (slot, a, g, y, Y, color, bottom = false) => {
        const [p, q] = x(HALF + a, PX + g);
        box(out, slot, [p, y, -PZ - g], [q, Y, PZ + g], color, bottom);
      };
    block('stone', 0, 0, LOW, 3.06, NEW);
    if (!detail) continue;
    block('stone', -0.16, 0.36, LOW, 1.1, ROUGH);
    if (detail < 2) {
      block('trim', -0.05, 0.2, 3, PODIUM, NEW_WARM, true);
      continue;
    }
    block('trim', -0.1, 0.26, 1.08, 1.22, NEW);
    block('trim', -0.06, 0.14, 1.2, 1.36, NEW_WARM);
    block('trim', -0.02, 0.06, 1.34, 1.5, NEW);
    block('trim', -0.02, 0.06, 2.92, 3.02, NEW_WARM, true);
    block('trim', -0.05, 0.13, 3, 3.12, NEW, true);
    block('trim', -0.08, 0.23, 3.1, PODIUM, AGED, true);
    // Worn blocks of the footing.
    const n = detail > 2 ? 7 : 4,
      k = (i) => (detail > 2 ? 0.12 * Math.sin(i * 3.7 + s) : 0);
    for (const e of [-1, 1])
      for (let i = 0; i < n; i++) {
        const [a, b] = x(HALF - 0.34 + ((PX + 0.8 - HALF) * i) / n, HALF - 0.34 + ((PX + 0.8 - HALF) * (i + 1)) / n),
          [c, d] = [e * (PZ - 0.2), e * (PZ + 0.72 + k(i + e))].sort((p, q) => p - q);
        box(out, 'trim', [a + 0.02, LOW, c], [b - 0.02, 0.5 + k(i * 1.7 + 2) * 0.8, d], shade(ROUGH, 0.86 + 0.16 * dice(i + s * 3 + e)));
      }
    for (let i = 0; i < 4; i++) {
      const [a, b] = x(PX - 0.2, PX + 0.8 + k(i + 4)),
        w = (2 * PZ - 0.4) / 4;
      box(out, 'trim', [a, LOW, -PZ + 0.2 + i * w + 0.02], [b, 0.48 + k(i) * 0.7, -PZ + 0.2 + (i + 1) * w - 0.02], shade(ROUGH, 0.86 + 0.16 * dice(i + s * 5)));
      const [c, d] = x(HALF - 0.36 - k(i + 6) * 0.5, HALF + 0.1);
      box(out, 'trim', [c, LOW, -PZ + 0.2 + i * w + 0.02], [d, 0.44 + k(i + 9) * 0.6, -PZ + 0.2 + (i + 1) * w - 0.02], shade(ROUGH, 0.84 + 0.14 * dice(i + s * 7)));
    }
    if (detail < 3) continue;
    // Joints of the slabs, blocks of other tones, the broken marble by the archway.
    for (const F of FRONTS) {
      const m = F === FRONT ? s : -s,
        [a, b] = [m * HALF, m * PX].sort((p, q) => p - q);
      for (const t of [0.24, 0.47, 0.74]) flat(out, 'stone', F, a + (b - a) * t - 0.012, a + (b - a) * t + 0.012, 1.5, 2.92, PZ + 0.03, AGED);
      grain(out, 'stone', F, a + 0.05, b - 0.05, 1.52, 2.9, PZ, NEW, 9, [0.9, 0.7]);
      const [c, d] = [m * (HALF - 0.02), m * (HALF + 1)].sort((p, q) => p - q);
      brick(out, 'marble', [F.P(c, 1.4, PZ - 0.1), F.P(d, 1.4, PZ - 0.1), F.P(d, 1.4, PZ + 0.16), F.P(c, 1.4, PZ + 0.1), F.P(c + 0.08, 2.86, PZ - 0.1), F.P(d - 0.1, 2.95, PZ - 0.1), F.P(d - 0.16, 2.9, PZ + 0.1), F.P(c + 0.14, 2.8, PZ + 0.07)], WARM, true);
    }
    const E = s > 0 ? EAST : WEST;
    for (const t of [-1.45, -0.55, 0.35, 1.15, 1.9]) flat(out, 'stone', E, t - 0.012, t + 0.012, 1.5, 2.92, PX + 0.03, AGED);
    grain(out, 'stone', E, -PZ + 0.05, PZ - 0.05, 1.52, 2.9, PX, NEW, 14, [0.9, 0.8]);
  }
  box(out, 'trim', [-HALF - 0.1, LOW, -PZ - 0.4], [HALF + 0.1, 0.03, PZ + 0.4], PAVE);
  if (detail < 3) return;
  // Basalt slabs of the Via Sacra.
  for (let i = 0; i < 60; i++) {
    const x = -2.1 + (i % 6) * 0.84 + 0.2 * Math.sin(i * 1.9),
      z = -2.75 + Math.floor(i / 6) * 0.6 + 0.12 * Math.sin(i * 2.7);
    fan(out, 'trim', Array.from({ length: 6 }, (_, k) => [x - 0.38 * Math.cos(k * 1.047 + 0.3 * Math.sin(i)), 0.05, z + 0.29 * Math.sin(k * 1.047 + 0.3 * Math.sin(i))]).reverse(), shade(PAVE, 0.72 + 0.3 * dice(i)));
  }
}

/** Walls from the podium to the architrave, the archway and its vault. */
function walls(out, detail) {
  const n = pick(detail, 5, 8, 14, 26);
  const hole = arch(0, HALF, PODIUM - 0.3, SPRING, n);
  for (const F of FRONTS) {
    const f = detail > 1 ? 3.62 : WX;
    pierced(out, 'marble', F, [-f, f], [PODIUM - 0.3, HEAD], hole, WZ, MARBLE);
    if (f < WX) for (const s of [-1, 1]) flat(out, 'stone', F, Math.min(s * f, s * WX), Math.max(s * f, s * WX), PODIUM - 0.3, HEAD, WZ, NEW);
  }
  for (const F of ENDS) flat(out, 'stone', F, -WZ, WZ, PODIUM - 0.3, HEAD, WX, NEW);
  const curve = hole.slice(1, -1),
    lift = detail > 1 ? curve.map(([a, y]) => [a * 1.05, SPRING + (y - SPRING) * 1.05]) : curve;
  reveal(out, 'marble', FRONT, lift, lift, WZ, -WZ, detail > 1 ? COFFER : VAULT);
  for (const s of [-1, 1]) {
    const F = facade([s * HALF, 0], [0, s]); // looks at the axis
    flat(out, 'marble', F, -WZ, WZ, PODIUM - 0.3, SPRING, 0, WARM);
    flat(out, 'marble', F, -PZ, PZ, LOW, PODIUM, 0.01, WARM);
    if (detail) inside(out, detail, F, s);
  }
}

/** One side of the passage: pilasters with foliage, the great relief, the impost. */
function inside(out, detail, F, s) {
  const y = 3.72,
    Y = 5.66,
    half = 1.62;
  flat(out, 'marble', F, -half, half, y, Y, 0.03, GROUND);
  if (detail < 2) {
    fbox(out, 'marble', F, -WZ, WZ, 5.76, SPRING + 0.04, 0, 0.2, WARM, { bottom: true });
    return;
  }
  fbox(out, 'marble', F, -WZ - 0.12, WZ + 0.12, 5.74, 5.88, 0, 0.12, WARM, { bottom: true });
  fbox(out, 'marble', F, -WZ - 0.2, WZ + 0.2, 5.86, 5.98, 0, 0.2, RELIEF, { bottom: true });
  fbox(out, 'marble', F, -WZ - 0.28, WZ + 0.28, 5.96, SPRING + 0.04, 0, 0.3, WARM, { bottom: true });
  fbox(out, 'marble', F, -half - 0.04, half + 0.04, y - 0.12, y, 0, 0.1, WARM, { bottom: true });
  for (const e of [-1, 1]) {
    const [a, b] = [e * (half + 0.03), e * WZ].sort((p, q) => p - q);
    fbox(out, 'marble', F, a, b, PODIUM, 5.76, 0, 0.09, WARM);
    if (detail > 2)
      for (let i = 0; i < 9; i++) {
        // Curled leaves up the pilaster.
        const h = PODIUM + 0.2 + i * 0.25,
          c = (a + b) / 2,
          q = i % 2 ? 1 : -1;
        beam(out, 'marble', F.P(c - q * 0.09, h, 0.1), F.P(c + q * 0.08, h + 0.17, 0.1), 0.07, 0.06, RELIEF);
        sphere(out, 'marble', F.P(c + q * 0.07, h + 0.05, 0.1), [0.05, 0.05, 0.05], RELIEF, 5, 3);
      }
  }
  if (detail > 2) {
    for (const h of [1.5, 2.45]) flat(out, 'marble', F, -PZ, PZ, h - 0.012, h + 0.012, 0.04, AGED);
    for (const [u, h] of [[-1.6, 0.9], [0.4, 0.9], [-0.6, 2], [1.4, 2], [-1.3, 2.9], [0.6, 2.9]]) flat(out, 'marble', F, u - 0.012, u + 0.012, h - 0.42, h + 0.42, 0.04, AGED);
    grain(out, 'marble', F, -PZ + 0.1, PZ - 0.1, 0.6, 3.3, 0.02, WARM, 16);
  }
  // Marching men, two deep.
  const deep = detail > 2 ? 2 : 1;
  for (let r = 0; r < deep; r++) {
    const m = detail > 2 ? 11 : 8;
    for (let i = 0; i < m; i++) {
      const u = -half + 0.14 + ((2 * half - 0.28) * (i + r * 0.5)) / m,
        h = 1.24 + 0.09 * Math.sin(i * 2.1 + r),
        p = F.P(u, y, 0.07 + r * 0.09);
      if (s < 0 && u > 0.55 && u < 1.5) continue; // the horses' place
      if (detail > 2) figure(out, 'marble', p[0], y + 0.02, p[2], h, shade(RELIEF, 0.86 + 0.18 * dice(i + r * 9)), { n: 7, arm: i % 2, turn: Math.PI / 2, wide: 0.9, lift: 0.2 });
      else fbox(out, 'marble', F, u - 0.12, u + 0.12, y, y + h, 0, 0.16, i % 2 ? RELIEF : WARM);
    }
  }
  const thick = 0.075;
  if (s > 0) {
    // The spoils: the seven branches of the menorah, the table of the shewbread with the trumpets, the arch at the end.
    const c = 0.35,
      b = y + 1.18,
      at = (u, h, d = 0.24) => F.P(u, h, d);
    beam(out, 'marble', at(c, b), at(c, b + 0.66), thick, thick, MARBLE);
    fbox(out, 'marble', F, c - 0.16, c + 0.16, b - 0.12, b + 0.02, 0.16, 0.32, MARBLE, { bottom: true });
    for (const r of detail > 2 ? [0.14, 0.26, 0.38] : [0.26, 0.38]) {
      const k = detail > 2 ? 8 : 4,
        q = Array.from({ length: k + 1 }, (_, i) => [c - r * Math.cos((i / k) * Math.PI), b + 0.6 - r * 1.05 * Math.sin((i / k) * Math.PI)]);
      for (let i = 0; i < k; i++) beam(out, 'marble', at(...q[i]), at(...q[i + 1]), thick * 0.8, thick * 0.8, MARBLE);
    }
    flat(out, 'marble', F, c - 0.42, c + 0.42, b + 0.6, b + 0.66, 0.29, MARBLE);
    fbox(out, 'marble', F, -0.98, -0.42, b - 0.02, b + 0.08, 0.14, 0.32, MARBLE, { bottom: true });
    fbox(out, 'marble', F, -0.9, -0.5, b + 0.06, b + 0.34, 0.14, 0.24, RELIEF);
    for (const q of [-1, 1]) beam(out, 'marble', at(-0.7 - q * 0.26, b + 0.06, 0.3), at(-0.7 + q * 0.22, b + 0.6, 0.3), 0.05, 0.05, MARBLE);
    for (const u of [-1.3, 1.1]) fbox(out, 'marble', F, u - 0.17, u + 0.17, b + 0.3, b + 0.58, 0.12, 0.2, WARM, { bottom: true });
    fbox(out, 'marble', F, 1.32, 1.6, y, y + 1.7, 0.02, 0.24, WARM);
  } else {
    // Titus in the chariot behind four horses, Victory with the wreath.
    for (let i = 0; i < (detail > 2 ? 4 : 2); i++) {
      const u = 0.62 + i * 0.13,
        d = 0.12 + i * 0.05,
        P = (a, h) => F.P(u + a, y + h, d);
      beam(out, 'marble', P(-0.1, 0.72), P(0.62, 0.8), 0.32, 0.12, shade(RELIEF, 0.9 + i * 0.04));
      beam(out, 'marble', P(0.56, 0.84), P(0.72, 1.3), 0.17, 0.1, RELIEF);
      beam(out, 'marble', P(0.7, 1.32), P(0.88, 1.14), 0.12, 0.09, RELIEF);
      for (const a of [0, 0.5]) beam(out, 'marble', P(a, 0.66), P(a + 0.1, 0.02), 0.07, 0.06, RELIEF);
    }
    const p = F.P(-0.28, y, 0.22),
      q = F.P(-0.62, y, 0.16);
    fbox(out, 'marble', F, -0.62, 0.02, y + 0.28, y + 0.78, 0.06, 0.32, MARBLE, { bottom: true });
    figure(out, 'marble', p[0], y + 0.5, p[2], 1.3, MARBLE, { n: detail > 2 ? 8 : 5, turn: Math.PI / 2 });
    if (detail > 2) {
      figure(out, 'marble', q[0], y + 0.55, q[2], 1.25, RELIEF, { n: 7, turn: Math.PI / 2, lift: 0.3 });
      const c = (r) => Array.from({ length: 13 }, (_, i) => [-0.02 - r * Math.cos((i / 12) * Math.PI * 2), y + 0.36 + r * Math.sin((i / 12) * Math.PI * 2)]);
      band(out, 'marble', F, c(0.24), c(0.31), 0.38, WARM, 0.3);
      for (let i = 0; i < 4; i++) beam(out, 'marble', F.P(-0.02 - 0.27 * Math.cos(i * 0.785), y + 0.36 - 0.27 * Math.sin(i * 0.785), 0.35), F.P(-0.02 + 0.27 * Math.cos(i * 0.785), y + 0.36 + 0.27 * Math.sin(i * 0.785), 0.35), 0.03, 0.03, WARM);
      for (let i = 0; i < 6; i++) beam(out, 'marble', F.P(0.2 + i * 0.2, y + 1.25 + 0.05 * Math.sin(i), 0.06), F.P(0.24 + i * 0.2, y + 1.9, 0.06), 0.03, 0.03, RELIEF);
    }
  }
}

/** Ribs, coffers with rosettes, the framed panel with the deified Titus at the crown. */
function vault(out, detail) {
  if (detail < 2) return;
  const n = 11,
    m = 7,
    R = HALF * 1.05 + 0.02,
    z = (j) => -WZ - 0.02 + ((2 * WZ + 0.04) * j) / m,
    a = (i) => (Math.PI * i) / n,
    k = detail > 2 ? 22 : 11,
    w = 0.075;
  for (let j = 0; j <= m; j++) for (let i = 0; i < k; i++) wedge(out, 'marble', FRONT, HALF - (j % m ? 0 : 0.03), R, (i / k) * Math.PI, ((i + 1) / k) * Math.PI, z(j) - (j ? w : 0), z(j) + (j < m ? w : 0), VAULT);
  for (let i = 0; i <= n; i++) wedge(out, 'marble', FRONT, HALF, R, a(i) - (i ? 0.032 : 0), a(i) + (i < n ? 0.032 : 0), z(0), z(m), VAULT);
  const mid = (i, j) => j > 1 && j < 5 && i === 5;
  wedge(out, 'marble', FRONT, HALF - 0.05, R, a(5) - 0.02, a(6) + 0.02, z(2) - 0.05, z(5) + 0.05, WARM);
  if (detail < 3) return;
  sphere(out, 'marble', [0, SPRING + HALF - 0.04, 0], [0.24, 0.09, 0.42], RELIEF, 8, 5);
  frame3(out, a(5) + 0.03, a(6) - 0.03, z(2) + 0.02, z(5) - 0.02);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if (mid(i, j)) continue;
      const q = (a(i) + a(i + 1)) / 2,
        c = (z(j) + z(j + 1)) / 2,
        r = HALF * 1.05;
      // A step inside each coffer and its rosette.
      for (const [t0, t1, z0, z1] of [[a(i) + 0.03, a(i) + 0.07, z(j) + w, z(j + 1) - w], [a(i + 1) - 0.07, a(i + 1) - 0.03, z(j) + w, z(j + 1) - w], [a(i) + 0.07, a(i + 1) - 0.07, z(j) + w, z(j) + w + 0.08], [a(i) + 0.07, a(i + 1) - 0.07, z(j + 1) - w - 0.08, z(j + 1) - w]])
        wedge(out, 'marble', FRONT, HALF + 0.07, R, t0, t1, z0, z1, WARM);
      sphere(out, 'marble', [(r - 0.03) * Math.cos(q), SPRING + (r - 0.03) * Math.sin(q), c], [0.1, 0.1, 0.1], VAULT, 6, 3);
    }
}
const frame3 = (out, a, b, c, d) => {
  for (const [p, q, r, s] of [[a, b, c, c + 0.07], [a, b, d - 0.07, d], [a, a + 0.03, c, d], [b - 0.03, b, c, d]]) wedge(out, 'marble', FRONT, HALF - 0.1, HALF, p, q, r, s, RELIEF);
};

/** Archivolt, keystone with its figure, Victories, blind windows and panels. */
function dress(out, detail) {
  if (!detail) return;
  const n = pick(detail, 5, 8, 14, 26);
  for (const F of FRONTS) {
    const O = (r) => arch(0, r, SPRING, SPRING, n).slice(1, -1);
    band(out, 'marble', F, O(HALF), O(HALF + 0.52), WZ + 0.12, MARBLE, WZ - 0.02);
    reveal(out, 'marble', F, O(HALF), O(HALF), WZ + 0.12, WZ - 0.02, MARBLE);
    if (detail > 1) {
      band(out, 'marble', F, O(HALF + 0.38), O(HALF + 0.54), WZ + 0.19, WARM, WZ + 0.1);
      reveal(out, 'marble', F, O(HALF + 0.38), O(HALF + 0.38), WZ + 0.19, WZ + 0.1, WARM);
      if (detail > 2) band(out, 'marble', F, O(HALF + 0.16), O(HALF + 0.26), WZ + 0.15, WARM, WZ + 0.1);
    }
    const y = SPRING + HALF,
      P = (u, h, d) => F.P(u, h, WZ + d);
    // Console keystone; on it Roma or the Genius of the Roman people.
    brick(out, 'marble', [P(-0.3, y - 0.04, 0), P(0.3, y - 0.04, 0), P(0.3, y - 0.04, 0.42), P(-0.3, y - 0.04, 0.42), P(-0.42, HEAD, 0), P(0.42, HEAD, 0), P(0.42, HEAD, 0.62), P(-0.42, HEAD, 0.62)], WARM, true);
    if (detail > 1) {
      const p = P(0, 0, 0.56);
      figure(out, 'marble', p[0], y + 0.14, p[2], 0.88, MARBLE, { n: detail > 2 ? 8 : 5, turn: F === FRONT ? 0 : Math.PI });
      for (const s of [-1, 1]) {
        fbox(out, 'marble', F, s * 0.34 - 0.06, s * 0.34 + 0.06, y + 0.1, HEAD, WZ + 0.3, WZ + 0.68, MARBLE, { bottom: true });
        victory(out, detail, F, s);
        // Imposts of the archway on the front.
        const [a, b] = [s * (HALF - 0.28), s * (HALF + 0.32)].sort((p2, q) => p2 - q);
        for (const [h, H, d] of [[5.74, 5.88, 0.1], [5.86, 5.98, 0.18], [5.96, SPRING + 0.04, 0.27]]) fbox(out, 'marble', F, a, b, h, H, WZ - 0.05, WZ + d, WARM, { bottom: true });
      }
    }
    for (const s of [-1, 1]) {
      const c = s * 4.66,
        [a, b] = [s * 3.62, s * 5.7].sort((p, q) => p - q);
      // Blind window under its little cornice, the long panel over it.
      flat(out, 'stone', F, c - 0.29, c + 0.29, 4.12, 5.62, WZ + (detail > 1 ? 0.03 : 0.08), detail > 1 ? NEW_WARM : AGED);
      if (detail < 2) continue;
      frame(out, 'stone', F, c - 0.52, c + 0.52, 3.94, 5.82, 0.13, WZ - 0.02, WZ + 0.14, NEW);
      if (detail > 2) frame(out, 'stone', F, c - 0.39, c + 0.39, 4.06, 5.7, 0.1, WZ - 0.02, WZ + 0.08, NEW_WARM);
      fbox(out, 'stone', F, c - 0.58, c + 0.58, 5.82, 5.98, WZ - 0.02, WZ + 0.12, NEW, { bottom: true });
      fbox(out, 'trim', F, c - 0.68, c + 0.68, 5.96, 6.12, WZ - 0.02, WZ + 0.26, AGED, { bottom: true });
      frame(out, 'stone', F, a, b, 6.18, 7, 0.1, WZ - 0.02, WZ + 0.1, NEW);
      if (detail > 2) {
        frame(out, 'stone', F, a + 0.16, b - 0.16, 6.33, 6.85, 0.05, WZ - 0.02, WZ + 0.06, NEW_WARM);
        flat(out, 'stone', F, a, b, 8.86, 8.93, WZ + 0.05, AGED);
        for (const [h, t] of [[7.85, 0.35], [7.85, 0.75]]) flat(out, 'stone', F, a, b, h - 0.01, h + 0.01, WZ + 0.045, shade(AGED, 1.1 - t * 0.1));
        grain(out, 'stone', F, a, b, 7.05, 8.84, WZ, NEW, 10);
        grain(out, 'stone', F, a, c - 0.6, 3.96, 6.1, WZ, NEW, 4, [0.4, 0.5]);
        grain(out, 'stone', F, c + 0.6, b, 3.96, 6.1, WZ, NEW, 4, [0.4, 0.5]);
      }
    }
  }
  for (const F of ENDS) {
    if (detail < 2) continue;
    const a = 1.86;
    frame(out, 'stone', F, -a, a, 6.18, 7, 0.1, WX - 0.02, WX + 0.1, NEW);
    fbox(out, 'stone', F, -a, a, 8.86, 8.95, WX - 0.02, WX + 0.08, AGED, { bottom: true });
    if (detail < 3) continue;
    frame(out, 'stone', F, -a + 0.16, a - 0.16, 6.33, 6.85, 0.05, WX - 0.02, WX + 0.06, NEW_WARM);
    for (const h of [5.6, 4.55, 7.9]) flat(out, 'stone', F, -a, a, h - 0.01, h + 0.01, WX + 0.045, AGED);
    for (const [u, h] of [[-0.4, 9.4], [0.55, 9.4], [0, 8.4], [-0.45, 5.05], [0.75, 5.05], [0.2, 4.2]]) flat(out, 'stone', F, u - 0.01, u + 0.01, h - 0.42, h + 0.42, WX + 0.045, AGED);
    grain(out, 'stone', F, -a, a, 7.05, 8.84, WX, NEW, 16);
    grain(out, 'stone', F, -a, a, 3.96, 6.14, WX, NEW, 18);
    grain(out, 'stone', F, -a, a, 8.98, HEAD, WX, NEW, 7);
  }
  if (detail < 2) return;
  // The moulded foot of the walls between the columns.
  const foot = (F, a, b, d) => {
    fbox(out, 'stone', F, a, b, PODIUM - 0.02, 3.62, d - 0.02, d + 0.16, NEW);
    fbox(out, 'trim', F, a, b, 3.6, 3.76, d - 0.02, d + 0.22, NEW_WARM);
    fbox(out, 'trim', F, a, b, 3.74, 3.9, d - 0.02, d + 0.1, NEW);
  };
  for (const F of FRONTS) for (const s of [-1, 1]) foot(F, Math.min(s * 3.5, s * 5.8), Math.max(s * 3.5, s * 5.8), WZ);
  for (const F of ENDS) foot(F, -1.95, 1.95, WX);
}

/** A winged Victory flying to the keystone over the archivolt; s is the side. */
function victory(out, detail, F, s) {
  const R = HALF + 0.62,
    P = (a, r, d) => F.P(s * r * Math.cos(a), SPRING + r * Math.sin(a), WZ + d);
  const strip = (pts, color, d) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      brick(out, 'marble', [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], d), P(a[0], a[1], d), P(a[0], a[2], 0), P(b[0], b[2], 0), P(b[0], b[2], d), P(a[0], a[2], d)], color, true);
    }
  };
  // Robe, body, wing, banner, and the globe under the feet.
  strip([[0.42, R, R + 0.14], [0.6, R, R + 0.34], [0.8, R, R + 0.5], [0.98, R + 0.02, R + 0.42], [1.1, R + 0.08, R + 0.36]], RELIEF, 0.2);
  strip([[0.62, R + 0.36, R + 0.5], [0.74, R + 0.48, R + 1.25], [0.86, R + 0.46, R + 1.02], [0.98, R + 0.42, R + 0.6]], MARBLE, 0.13);
  if (detail < 3) return;
  for (let i = 0; i < 5; i++) strip([[0.66 + i * 0.05, R + 0.5, R + 0.62 + 0.1 * i], [0.69 + i * 0.05, R + 0.5, R + 1.02 - Math.abs(i - 2) * 0.12]], i % 2 ? RELIEF : WARM, 0.17);
  for (let i = 0; i < 4; i++) strip([[0.5 + i * 0.13, R + 0.02, R + 0.05], [0.66 + i * 0.11, R + 0.22, R + 0.27]], WARM, 0.25);
  sphere(out, 'marble', P(1.15, R + 0.36, 0.16), [0.13, 0.15, 0.13], MARBLE, 7, 5);
  strip([[1.08, R + 0.14, R + 0.24], [1.3, R + 0.2, R + 0.29]], MARBLE, 0.18);
  strip([[1.12, R + 0.02, R + 0.08], [1.36, R + 0.36, R + 0.42]], RELIEF, 0.12);
  sphere(out, 'marble', P(0.36, R + 0.06, 0.12), [0.15, 0.15, 0.15], MARBLE, 7, 5);
}

/** Eight engaged columns with composite capitals: fluted beside the archway, plain at the corners. */
function columns(out, detail) {
  for (const e of [-1, 1])
    for (const s of [-1, 1])
      for (const c of CX) {
        const x = s * c,
          z = e * CZ,
          r = 0.29,
          inner = c < 4,
          color = inner ? MARBLE : NEW,
          y = 3.62;
        if (detail) {
          const w = 0.44;
          const zs = [e * (WZ - 0.05), e * (CZ + w)].sort((p, q) => p - q),
            xs = inner ? [x - w, x + w] : [s * (WX - 0.05), s * (c + w)].sort((p, q) => p - q);
          box(out, inner ? 'marble' : 'stone', [xs[0], PODIUM - 0.02, zs[0]], [xs[1], y, zs[1]], color);
          if (!inner) box(out, 'stone', [x - w, PODIUM - 0.02, z - w], [x + w, y, z + w], color);
        }
        corinthian(out, detail, x, z, detail ? y - 0.1 : PODIUM - 0.05, HEAD, r, { slot: inner ? 'marble' : 'stone', color, dark: inner ? WARM : NEW_WARM, flutes: inner ? 18 : 0, volutes: true, cap: 2.95 });
      }
}

/** Architrave, frieze and cornice, then the attic: each layer breaks forward over the columns and the middle. */
function upper(out, detail) {
  const layer = (slot, y, Y, g, color, [cx, cz, bx, bz, mx] = [WX, WZ, 0.34, CZ + 0.3, 3.62]) => {
    box(out, slot, [-cx - g, y, -cz - g], [cx + g, Y, cz + g], color, true);
    for (const e of [-1, 1]) {
      const z = [e * (cz - 0.3), e * (bz + g)].sort((p, q) => p - q);
      box(out, slot, [-mx - g, y, z[0]], [mx + g, Y, z[1]], color, true);
      for (const s of [-1, 1]) box(out, slot, [s * 6 - bx - g, y, z[0]], [s * 6 + bx + g, Y, z[1]], color, true);
    }
  };
  const A = [5.72, WZ - 0.08, 0.34, 2.24, 3.52]; // the attic's plan
  if (!detail) {
    layer('trim', HEAD, 10.7, 0, WARM);
    layer('trim', 10.7, ROOFLINE, 0.4, WARM);
    layer('trim', ROOFLINE, 14.7, 0, NEW, A);
    layer('trim', 14.7, TOP, 0.25, AGED, A);
    return;
  }
  layer('marble', HEAD, 10.02, 0, MARBLE);
  layer('marble', 10, 10.18, 0.035, WARM);
  layer('trim', 10.16, 10.3, 0.13, WARM);
  layer('marble', 10.28, 10.74, 0, detail > 1 ? GROUND : WARM);
  layer('trim', 10.72, detail > 1 ? 10.84 : 11.07, detail > 1 ? 0.1 : 0.2, WARM);
  if (detail > 1) layer('trim', 10.82, 10.97, 0.14, AGED);
  if (detail > 1) layer('trim', 10.95, 11.07, 0.26, WARM);
  layer('trim', 11.05, 11.22, detail > 1 ? 0.3 : 0.4, AGED);
  layer('trim', 11.2, 11.4, 0.55, AGED);
  layer('trim', 11.38, ROOFLINE, 0.64, SOOT);
  // Attic: base, walls, cornice.
  layer('trim', ROOFLINE - 0.02, 12, 0.3, detail > 1 ? AGED : WARM, A);
  if (detail > 1) layer('trim', 11.98, 12.12, 0.14, NEW_WARM, A);
  layer('stone', 11.9, 14.7, 0, NEW, A);
  layer('trim', 14.66, detail > 1 ? 14.86 : 15.02, 0.08, NEW_WARM, A);
  if (detail > 1) layer('trim', 14.84, 15.02, 0.17, NEW, A);
  layer('trim', 15, 15.24, 0.3, AGED, A);
  layer('trim', 15.22, TOP, 0.38, SOOT, A);
  if (detail < 2) {
    for (const F of FRONTS) flat(out, 'letter', F, -3.05, 3.05, 12.35, 14.4, A[3] + 0.06, WARM);
    return;
  }
  // Dentils and modillions.
  const run = (F, a, b, d) => {
    const teeth = (gap, w, y, Y, from, to, color) => {
      const n = Math.max(1, Math.round((b - a) / gap));
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n;
        fbox(out, 'trim', F, u - w, u + w, y, Y, d + from, d + to, color, { bottom: true });
      }
    };
    if (detail > 2) teeth(0.17, 0.05, 10.84, 10.96, 0.12, 0.23, WARM);
    teeth(detail > 2 ? 0.44 : 0.7, 0.085, 11.07, 11.21, 0.26, 0.52, WARM);
  };
  for (const F of FRONTS) {
    run(F, -3.62, 3.62, CZ + 0.3);
    for (const s of [-1, 1]) {
      run(F, s * 6 - 0.36, s * 6 + 0.36, CZ + 0.3);
      run(F, Math.min(s * 3.95, s * 5.4), Math.max(s * 3.95, s * 5.4), WZ);
    }
  }
  for (const F of ENDS) {
    run(F, -1.75, 1.75, WX);
    for (const e of [-1, 1]) run(F, Math.min(e * 1.72, e * 2.5), Math.max(e * 1.72, e * 2.5), 6.34);
  }
  // The triumph on the frieze, ancient and only towards the Colosseum.
  const m = detail > 2 ? 46 : 20;
  for (let i = 0; i < m; i++) {
    const u = -3.5 + (7 * (i + 0.5)) / m,
      h = 0.34 + 0.05 * Math.sin(i * 2.7),
      p = FRONT.P(u, 10.3, CZ + 0.33);
    if (detail > 2 && i % 7 !== 3) figure(out, 'marble', p[0], 10.31, p[2], h, i % 3 ? RELIEF : MARBLE, { n: 5 });
    else fbox(out, 'marble', FRONT, u - 0.09, u + 0.09, 10.32, 10.3 + h * 0.8, CZ + 0.28, CZ + 0.4, RELIEF);
  }
  flat(out, 'marble', BACK, -3.62, 3.62, 10.31, 10.71, CZ + 0.34, NEW);
  // Inscriptions in their frames.
  for (const F of FRONTS) {
    const d = A[3];
    frame(out, 'stone', F, -3.38, 3.38, 12.2, 14.6, 0.2, d - 0.02, d + 0.13, NEW);
    frame(out, 'trim', F, -3.18, 3.18, 12.4, 14.4, 0.09, d - 0.02, d + 0.08, NEW_WARM);
    flat(out, 'letter', F, -3.09, 3.09, 12.49, 14.31, d + 0.03, F === FRONT ? WARM : NEW_WARM);
    const lines =
      F === FRONT
        ? [['SENATVS', 13.86, 0.36, 2.7], ['POPVLVSQVEROMANVS', 13.42, 0.34, 5.7], ['DIVOTITODIVIVESPASIANIF', 13, 0.32, 5.9], ['VESPASIANOAVGVSTO', 12.58, 0.32, 5.7]]
        : [['INSIGNE.RELIGIONIS.ATQVE.ARTIS.MONVMENTVM', 14.02, 0.19, 5.9], ['VETVSTATE.FATISCENS', 13.72, 0.19, 3], ['PIVS.SEPTIMVS.PONTIFEX.MAX', 13.38, 0.24, 5.2], ['NOVIS.OPERIBVS.PRISCVM.EXEMPLAR.IMITANTIBVS', 13.08, 0.19, 5.9], ['FVLCIRI.SERVARIQVE.IVSSIT', 12.8, 0.19, 3.8], ['ANNO.SACRI.PRINCIPATVS.EIVS.XXIIII', 12.54, 0.17, 4.6]];
    for (const [words, y, h, w] of lines)
      if (detail > 2) text(out, 'letter', F, words, 0, y, h, w, d + 0.06, INK);
      else flat(out, 'letter', F, -w / 2, w / 2, y + h * 0.25, y + h * 0.75, d + 0.06, shade(INK, 1.35));
  }
  if (detail < 3) return;
  for (const F of FRONTS) for (const s of [-1, 1]) grain(out, 'stone', F, Math.min(s * 3.6, s * 5.6), Math.max(s * 3.6, s * 5.6), 12.14, 14.64, A[1], NEW, 14);
  for (const F of ENDS) {
    grain(out, 'stone', F, -1.88, 1.88, 12.14, 14.64, A[0], NEW, 22);
    for (const h of [12.95, 14]) flat(out, 'stone', F, -1.88, 1.88, h - 0.01, h + 0.01, A[0] + 0.045, AGED);
    for (const [u, h] of [[0.4, 12.55], [-0.35, 13.45], [0.9, 13.45], [0.1, 14.3]]) flat(out, 'stone', F, u - 0.01, u + 0.01, h - 0.38, h + 0.38, A[0] + 0.045, AGED);
  }
  // The little door to the stair, high on the south side.
  flat(out, 'letter', WEST, -0.22, 0.22, 11.6, 11.98, A[0] + 0.33, rgb('2d2a26'));
}

function model(out, detail) {
  fine = detail > 2;
  seed = 0;
  podium(out, detail);
  walls(out, detail);
  vault(out, detail);
  dress(out, detail);
  columns(out, detail);
  upper(out, detail);
}

export const raw = {
  skyline: (out) => model(out, 0),
  district: (out) => model(out, 1),
  street: (out) => model(out, 2),
  closeup: (out) => model(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

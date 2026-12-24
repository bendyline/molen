/**
 * Arch of Septimius Severus, Rome: the triple marble arch of AD 203 at the north-west corner of the Forum, below
 * the Capitol. Eight free fluted columns on tall carved pedestals, four large reliefs of the Parthian wars in tiers
 * over the side arches, winged Victories with trophies beside the middle one, coffered vaults, small arched
 * passages through the piers between the bays, and a high attic covered on both faces by the inscription.
 *
 * Frame (footprint.json): the middle of the arch at the origin, +Z to the Forum (east-south-east), -Z to the Capitol,
 * +X along the arch to the Curia (north-north-east). Y = 0 is the paving in front. Published width, depth and
 * openings; everything between them measured in photographs. The bronze group on top is long lost and not drawn.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
  letter: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const MARBLE = rgb('d5cec1'),
  WARM = rgb('c7bcaa'),
  AGED = rgb('aea595'),
  SOOT = rgb('8a8274'),
  RELIEF = rgb('cbc1b0'),
  GROUND = rgb('a79c8a'),
  VAULT = rgb('b7aa93'),
  COFFER = rgb('8f8471'),
  TRAVERTINE = rgb('b5ada0'),
  GREY = rgb('97948b'), // the weathered plinths
  INK = rgb('7a7263'),
  DARK = rgb('3b3731'),
  PAVE = rgb('9d968a'),
  BASALT = rgb('77746d');

const LOW = -1.5;
const BASE = 0.3;
const WX = 11.65; // the block, half length and half depth
const WZ = 3.83;
const CX = [4.7, 10.35]; // column axes
const CZ = 4.72;
const R = 0.45;
const MID = { half: 3.4, spring: 8.6 };
const SIDE = 7.5;
const SIDES = { half: 1.52, spring: 6.25 };
const PED = 4.9; // pedestals
const HEAD = 13.4; // under the architrave
const CORNICE = 15.3;
const AX = 11.55; // attic
const AZ = 3.6;
const TOP = 20.88;
const OVER = ['marble', 'trim', 'stone', 'letter'];

const FRONT = facade([0, 0], [1, 0]); // u = +X, looks +Z (the Forum)
const BACK = facade([0, 0], [-1, 0]); // u = -X, looks -Z (the Capitol)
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
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.74, r, r * 0.8], [y + h * 0.83, r * 0.34, r * 0.34], [y + h * 0.93, r * 0.5, r * 0.5], [y + h, r * 0.24, r * 0.24]], Math.min(n, 5), color, { rotation: turn });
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
  H: ['0,0 0,4', '2,0 2,4', '0,2 2,2'],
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
  Y: ['0,4 1,2 2,4', '1,2 1,0'],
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
/** Weathering: single blocks in other tones, laid just over a flat wall. Closeup only. */
let fine = false;
let seed = 0;
const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
function grain(out, slot, F, u, U, y, Y, d, color, n, [wide, high] = [1.6, 0.7]) {
  if (!fine) return;
  for (let i = 0; i < n; i++) {
    const s = seed + i,
      w = Math.min(U - u, wide * (0.6 + dice(s) * 0.8)),
      h = high * (0.6 + 0.6 * dice(s + 0.7)),
      a = u + dice(s + 0.3) * (U - u - w),
      b = y + dice(s + 0.5) * (Y - y - h);
    if (b >= y) flat(out, slot, F, a, a + w, b, b + h, d + 0.02 + (i % 3) * 0.008, shade(color, 0.86 + 0.2 * dice(s + 0.9)));
  }
  seed += n;
}
/** A mitred frame on a wall. */
function frame(out, slot, F, u, U, y, Y, w, d, D, color) {
  for (const [a, b, c, e] of [[u, U, y, y + w], [u, U, Y - w, Y], [u, u + w, y + w, Y - w], [U - w, U, y + w, Y - w]]) fbox(out, slot, F, a, b, c, e, d, D, color, { bottom: true });
}

const span = (a, b) => (a < b ? [a, b] : [b, a]);

/** A relief field between u..U, y..Y: a dark ground and people in front of it. */
function crowd(out, detail, F, u, U, y, Y, d, { slot = 'marble', gap = 0.42, tall = 0.62, rows = 2, riders = 0, turn = 0, back = GROUND, fine: full = true } = {}) {
  flat(out, slot, F, u, U, y, Y, d + (detail > 1 ? 0.05 : 0.12), back);
  if (detail < 2) return;
  const H = Y - y,
    base = turn + Math.atan2(-F.along[1], F.along[0]);
  for (let r = 0; r < rows; r++) {
    const m = Math.max(detail > 2 ? 2 : 1, Math.round((U - u) / (detail > 2 ? gap : gap * 1.9)));
    for (let i = 0; i < m; i++) {
      const k = i * 1.7 + r * 5.3 + u,
        a = u + ((U - u) * (i + 0.5)) / m + (r ? 0.12 : 0),
        h = H * tall * (0.9 + 0.12 * Math.sin(k * 3.1)),
        b = y + r * H * (0.96 - tall),
        w = Math.min(0.17 * h, gap * 0.42),
        c = shade(RELIEF, 0.88 + 0.18 * dice(k));
      if (detail > 2 && !(r && i % 3 === 1)) {
        const p = F.P(a, b, d + (rows - r) * 0.055);
        figure(out, slot, p[0], b, p[2], h, c, { n: r || gap < 0.3 || !full ? 5 : 7, arm: (i + r) % 2, turn: base, wide: Math.min(1, w / (h * 0.15)), lift: 0.25 });
      } else if (detail < 3) fbox(out, slot, F, a - w, a + w, b + 0.02, b + h, d, d + 0.16 - r * 0.04, c, { bottom: true });
    }
  }
  if (detail > 2)
    for (let i = 0; i < riders; i++) {
      const c = u + ((U - u) * (i + 0.6)) / riders,
        P = (a, h, q = 0.2) => F.P(c + a * H * 0.24, y + h * H, d + q);
      beam(out, slot, P(-0.8, 0.4), P(0.7, 0.44), H * 0.17, 0.2, MARBLE);
      beam(out, slot, P(0.6, 0.46), P(1.05, 0.72), H * 0.1, 0.16, MARBLE);
      beam(out, slot, P(1, 0.73), P(1.4, 0.62), H * 0.07, 0.13, MARBLE);
      for (const [a, b] of [[-0.75, -1], [-0.6, -0.4], [0.6, 0.9], [0.65, 1.3]]) beam(out, slot, P(a, 0.36), P(b, 0.06), H * 0.05, 0.1, MARBLE);
      const p = P(-0.1, 0.42);
      figure(out, slot, p[0], y + H * 0.44, p[2], H * 0.48, MARBLE, { n: 7, turn: base, lift: 0.35 });
    }
}

/** Victories with trophies over the middle arch, river gods over the side ones: robe, body, raised wing. */
function spandrel(out, detail, F, u, r0, spring, crown, k) {
  for (const s of [-1, 1]) {
    const P = (a, r, d) => F.P(u + s * r * Math.cos(a), Math.min(crown - 0.04, spring + r * Math.sin(a)), WZ + d);
    const strip = (pts, color, d) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        brick(out, 'marble', [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], d), P(a[0], a[1], d), P(a[0], a[2], 0), P(b[0], b[2], 0), P(b[0], b[2], d), P(a[0], a[2], d)], color, true);
      }
    };
    strip([[0.5, r0, r0 + 0.2 * k], [0.68, r0, r0 + 0.5 * k], [0.86, r0, r0 + 0.68 * k], [1.04, r0 + 0.03, r0 + 0.52 * k], [1.16, r0 + 0.1 * k, r0 + 0.44 * k]], RELIEF, 0.24);
    strip([[0.6, r0 + 0.5 * k, r0 + 0.8 * k], [0.74, r0 + 0.66 * k, r0 + 1.5 * k], [0.86, r0 + 0.66 * k, r0 + 1.2 * k]], MARBLE, 0.16);
    if (detail < 3 || u) continue;
    for (let i = 0; i < 5; i++) strip([[0.62 + i * 0.05, r0 + 0.6 * k, r0 + (0.8 + 0.1 * i) * k], [0.65 + i * 0.05, r0 + 0.6 * k, r0 + (1.3 - Math.abs(i - 2) * 0.12) * k]], i % 2 ? RELIEF : WARM, 0.2);
    for (let i = 0; i < 4; i++) strip([[0.56 + i * 0.13, r0 + 0.02, r0 + 0.06], [0.7 + i * 0.11, r0 + 0.28 * k, r0 + 0.34 * k]], WARM, 0.29);
    sphere(out, 'marble', P(1.2, r0 + 0.42 * k, 0.18), [0.17 * k, 0.2 * k, 0.17 * k], MARBLE, 7, 5);
    strip([[1.12, r0 + 0.12 * k, r0 + 0.2 * k], [1.32, r0 + 0.26 * k, r0 + 0.34 * k]], MARBLE, 0.2);
  }
}


// ------------------------------------------------------------------------------ the arch

const BAYS = [{ u: -SIDE, ...SIDES }, { u: 0, ...MID }, { u: SIDE, ...SIDES }];

function platform(out, detail) {
  const [x, z] = [13.1, 6.4];
  box(out, 'stone', [-x, LOW, -z], [x, BASE, z], TRAVERTINE);
  if (!detail) return;
  // The road through the middle and two low steps on the Forum side.
  box(out, 'trim', [-MID.half + 0.1, 0, -z - 0.6], [MID.half - 0.1, BASE + 0.08, z + 1.4], PAVE);
  for (const s of [-1, 1]) {
    const [a, b] = span(s * 5.6, s * 12);
    box(out, 'stone', [a, LOW, z - 0.1], [b, 0.2, z + 0.5], shade(TRAVERTINE, 0.93));
    if (detail > 1) box(out, 'stone', [a + 0.2, LOW, z + 0.4], [b - 0.3, 0.1, z + 0.95], shade(TRAVERTINE, 0.86));
  }
  if (detail < 3) return;
  for (let i = 0; i < 75; i++) {
    const x0 = -2.9 + (i % 5) * 1.32 + 0.2 * Math.sin(i * 1.9),
      z0 = -6.4 + Math.floor(i / 5) * 0.93 + 0.12 * Math.sin(i * 2.7),
      r = 0.5 + 0.08 * Math.sin(i * 4.1);
    fan(out, 'trim', Array.from({ length: 6 }, (_, k) => [x0 - r * 1.1 * Math.cos(k * 1.047 + 0.3 * Math.sin(i)), BASE + 0.13, z0 + r * 0.8 * Math.sin(k * 1.047 + 0.3 * Math.sin(i))]).reverse(), shade(BASALT, 0.86 + 0.28 * dice(i)));
  }
  for (let i = 0; i < 40; i++) {
    const s = i % 2 ? 1 : -1,
      a = s * (3.6 + dice(i) * 8.3),
      c = -z + 0.4 + dice(i + 0.4) * (2 * z - 1.9),
      w = 0.7 + dice(i + 0.2) * 0.9,
      l = 0.5 + dice(i + 0.6) * 0.6,
      y = BASE + 0.045 + (i % 3) * 0.01;
    facing(out, 'stone', [[a, y, c], [a + s * w * 0.6, y, c], [a + s * w * 0.6, y, c + l], [a, y, c + l]], [0, 1, 0], shade(TRAVERTINE, 0.84 + 0.22 * dice(i + 0.8)));
  }
}

/** The block, its three bays and the two small passages through the piers between them. */
function walls(out, detail) {
  const n = pick(detail, 4, 8, 14, 26),
    parts = [[-WX, -CX[0]], [-CX[0], CX[0]], [CX[0], WX]];
  BAYS.forEach(({ u, half, spring }, i) => {
    const m = u ? Math.max(2, n - 2) : n,
      h = arch(u, half, BASE, spring, m),
      g = arch(-u, half, BASE, spring, m),
      inner = h.slice(1, -1);
    pierced(out, 'marble', FRONT, parts[i], [BASE - 0.1, HEAD + 0.05], h, WZ, MARBLE);
    pierced(out, 'marble', BACK, parts[2 - i], [BASE - 0.1, HEAD + 0.05], g, WZ, MARBLE);
    const ribbed = detail > 1,
      up = ribbed ? inner.map(([a, y]) => [u + (a - u) * (1 + 0.14 / half), spring + (y - spring) * (1 + 0.14 / half)]) : inner;
    reveal(out, 'marble', FRONT, up, up, WZ, -WZ, ribbed ? COFFER : VAULT);
    if (ribbed) coffers(out, detail, u, half, spring);
    for (const s of [-1, 1]) {
      const F = facade([u + s * half, 0], [0, s]), // looks at the axis of the bay
        open = detail && (!u || s === -Math.sign(u)); // the inner piers are pierced
      const tall = u ? 3.6 : 4.1;
      if (open) pierced(out, 'marble', F, [-WZ, WZ], [BASE - 0.1, spring], arch(0, 1.05, BASE, tall - 1.05, Math.max(4, n / 3)), 0, WARM);
      else flat(out, 'marble', F, -WZ, WZ, BASE - 0.1, spring, 0, WARM);
    }
  });
  if (detail)
    for (const s of [-1, 1]) {
      const m = Math.max(4, Math.floor(pick(detail, 4, 8, 14, 26) / 3)),
        a = arch(0, 1.05, BASE, 4.1 - 1.05, m),
        F = facade([s * MID.half, 0], [0, s]),
        b = arch(0, 1.05, BASE, 3.6 - 1.05, m);
      reveal(out, 'marble', F, a, b, 0, -(SIDE - SIDES.half - MID.half), GROUND);
    }
  for (const F of ENDS) flat(out, 'marble', F, -WZ, WZ, BASE - 0.1, HEAD + 0.05, WX, MARBLE);
}

/** Ribs across and along a vault, with a rosette in every coffer of the middle one. */
function coffers(out, detail, u, half, spring) {
  const k = u ? 5 : 8, // rows of coffers through the vault
    m = u ? 7 : 11, // coffers round it
    seg = detail > 2 ? (u ? 8 : 18) : u ? 5 : 11,
    r = half,
    Q = half + 0.16,
    w = u ? 0.07 : 0.1;
  const wedge = (a, b, z0, z1, slot, color) => {
    const P = (q, t, z) => [u + q * Math.cos(t), spring + q * Math.sin(t), z];
    brick(out, slot, [P(r, a, z0), P(r, b, z0), P(r, b, z1), P(r, a, z1), P(Q, a, z0), P(Q, b, z0), P(Q, b, z1), P(Q, a, z1)], color, true);
  };
  for (let j = 0; j <= k; j++) {
    const z = -WZ + (2 * WZ * j) / k;
    for (let i = 0; i < seg; i++) wedge((i / seg) * Math.PI, ((i + 1) / seg) * Math.PI, Math.max(-WZ, z - w), Math.min(WZ, z + w), 'marble', VAULT);
  }
  if (detail < 3) return;
  for (let i = 0; i <= m; i++) wedge(Math.max(0, (i / m) * Math.PI - w / half), Math.min(Math.PI, (i / m) * Math.PI + w / half), -WZ, WZ, 'marble', VAULT);
  if (u) return;
  for (let j = 0; j < k; j++)
    for (let i = 0; i < m; i++) {
      const t = ((i + 0.5) / m) * Math.PI;
      sphere(out, 'marble', [u + (Q - 0.02) * Math.cos(t), spring + (Q - 0.02) * Math.sin(t), -WZ + (2 * WZ * (j + 0.5)) / k], [0.13, 0.13, 0.13], VAULT, 5, 3);
    }
}

/** Archivolts, keystones, spandrels, the great reliefs in tiers and the little triumph frieze under them. */
function dress(out, detail) {
  const n = pick(detail, 4, 8, 14, 26);
  FRONTS.forEach((F, side) => {
    for (const s of [-1, 1]) {
      const [a, b] = span(s * 5.5, s * 9.55);
      if (!detail) {
        flat(out, 'trim', F, a, b, 8.8, 13.2, WZ + 0.12, AGED);
        continue;
      }
      // The war reliefs: four strips of people, a besieged town in each.
      const tier = (13.2 - 9.62) / 4;
      if (detail < 2) flat(out, 'marble', F, a, b, 9.62, 13.2, WZ + 0.12, GROUND);
      else {
        flat(out, 'marble', F, a, b, 9.62, 13.2, WZ + 0.05, GROUND);
        for (let i = 0; i < 4; i++) {
          const y = 9.62 + i * tier;
          crowd(out, detail, F, a + 0.05, b - 0.05, y + 0.1, y + tier - 0.02, WZ + 0.02, { gap: 0.38, tall: 0.84, rows: 1, riders: detail > 2 && (i + side + s) % 4 === 1 ? 1 : 0 });
          fbox(out, 'marble', F, a, b, y, y + 0.1, WZ, WZ + 0.2, WARM, { bottom: true });
          const c = (a + b) / 2 + (((i * 7 + side * 3 + s) % 5) - 2) * 0.62;
          fbox(out, 'marble', F, c - 0.42, c + 0.42, y + 0.1, y + tier * 0.78, WZ, WZ + 0.22, RELIEF, { bottom: true });
          if (detail > 2) for (const t of [-0.32, 0, 0.32]) fbox(out, 'marble', F, c + t - 0.11, c + t + 0.11, y + tier * 0.78, y + tier * 0.92, WZ, WZ + 0.24, MARBLE, { bottom: true });
        }
      }
      if (detail > 1) frame(out, 'marble', F, a - 0.08, b + 0.08, 9.5, 13.32, 0.12, WZ - 0.02, WZ + 0.2, MARBLE);
      crowd(out, detail, F, a, b, 8.86, 9.4, WZ, { gap: 0.29, tall: 0.84, rows: 1 });
      fbox(out, 'trim', F, a, b, 9.38, 9.52, WZ - 0.02, WZ + 0.28, WARM, { bottom: true });
      fbox(out, 'trim', F, a, b, 8.74, 8.88, WZ - 0.02, WZ + 0.16, AGED, { bottom: true });
    }
    if (!detail) return;
    for (const { u, half, spring } of BAYS) {
      const w = u ? 0.42 : 0.74,
        crown = u ? 8.74 : HEAD,
        m = u ? Math.max(4, n - 4) : n,
        O = (r) => arch(u, r, spring, spring, m).slice(1, -1);
      band(out, 'marble', F, O(half), O(half + w), WZ + 0.14, MARBLE, WZ);
      reveal(out, 'marble', F, O(half), O(half), WZ + 0.14, WZ - 0.02, WARM);
      if (detail > 1) {
        band(out, 'marble', F, O(half + w * 0.72), O(half + w * 1.04), WZ + 0.23, WARM, WZ + 0.1);
        reveal(out, 'marble', F, O(half + w * 0.72), O(half + w * 0.72), WZ + 0.23, WZ + 0.12, WARM);
      }
      if (detail > 2) band(out, 'marble', F, O(half + w * 0.32), O(half + w * 0.46), WZ + 0.18, WARM, WZ + 0.12);
      const k = u ? 0.24 : 0.36,
        P = (a, h, d) => F.P(u + a, h, WZ + d);
      brick(out, 'marble', [P(-k, spring + half - 0.05, 0), P(k, spring + half - 0.05, 0), P(k, spring + half - 0.05, 0.4), P(-k, spring + half - 0.05, 0.4), P(-k * 1.35, crown, 0), P(k * 1.35, crown, 0), P(k * 1.35, crown, u ? 0.5 : 0.72), P(-k * 1.35, crown, u ? 0.5 : 0.72)], WARM, true);
      if (detail < 2) continue;
      const p = P(0, 0, u ? 0.4 : 0.6);
      figure(out, 'marble', p[0], spring + half + 0.1, p[2], u ? 0.75 : 1.15, MARBLE, { n: detail > 2 ? 8 : 5, turn: side ? Math.PI : 0 });
      spandrel(out, detail, F, u, half + w * 1.04, spring, crown, u ? 0.56 : 1);
      const H = u ? 0.42 : 0.66;
      for (const s of [-1, 1]) {
        const [a, b] = span(u + s * (half - 0.02), u + s * (u ? half + 0.6 : half + 0.76));
        fbox(out, 'trim', F, a, b, spring - H, spring - H * 0.45, WZ - 0.02, WZ + 0.14, WARM, { bottom: true });
        fbox(out, 'trim', F, a, b, spring - H * 0.45, spring + 0.02, WZ - 0.02, WZ + 0.3, AGED, { bottom: true });
      }
    }
  });
  if (!detail) return;
  // Imposts inside the bays.
  for (const { u, half, spring } of BAYS)
    for (const s of [-1, 1]) {
      const F = facade([u + s * half, 0], [0, s]);
      if (detail > 1) fbox(out, 'trim', F, -WZ, WZ, spring - (u ? 0.42 : 0.66), spring - (u ? 0.19 : 0.3), 0, 0.13, WARM, { bottom: true });
      fbox(out, 'trim', F, -WZ - 0.02, WZ + 0.02, spring - (u ? 0.19 : 0.3), spring + 0.02, 0, 0.27, AGED, { bottom: true });
      if (detail < 3) continue;
      // Rows of dowel holes and worn blocks.
      for (let i = 0; i < 9; i++) flat(out, 'letter', F, -3.4 + i * 0.84, -3.3 + i * 0.84, spring - 1.5, spring - 1.4, 0.05, DARK);
      grain(out, 'marble', F, -WZ, -1.2, 0.6, spring - 0.8, 0, WARM, 8);
      grain(out, 'marble', F, 1.2, WZ, 0.6, spring - 0.8, 0, WARM, 8);
      if (!u || s === -Math.sign(u)) {
        const tall = (u ? 3.6 : 4.1) - 1.05,
          O = (r) => arch(0, r, tall, tall, 10).slice(1, -1);
        band(out, 'marble', F, O(1.05), O(1.3), 0.08, MARBLE, 0);
      }
    }
  for (const F of ENDS) {
    if (detail < 2) continue;
    for (const y of [9.4, 6]) fbox(out, 'trim', F, -WZ, WZ, y, y + 0.14, WX - 0.02, WX + 0.1, AGED, { bottom: true });
    grain(out, 'marble', F, -WZ, WZ, 0.6, 5.9, WX, MARBLE, 30, [1.9, 1]);
    grain(out, 'marble', F, -WZ, WZ, 6.2, 9.3, WX, MARBLE, 18, [1.7, 0.8]);
    grain(out, 'marble', F, -WZ, WZ, 9.6, HEAD, WX, MARBLE, 20, [1.7, 0.8]);
    if (detail > 2) for (let i = 0; i < 11; i++) flat(out, 'letter', F, -3 + i * 0.58, -2.84 + i * 0.58, 12.2, 12.36, WX + 0.05, DARK);
  }
  // The door of the stair, high in the south end.
  flat(out, 'letter', WEST, 1.05, 2.3, 7, 9.2, WX + 0.13, DARK);
}

/** Pedestals with legionaries and prisoners, fluted columns, the pilasters behind them. */
function columns(out, detail) {
  FRONTS.forEach((F) => {
    for (const s of [-1, 1])
      for (const c of CX) {
        const u = s * c,
          D = CZ + 0.72,
          p = F.P(u, 0, CZ);
        const block = (slot, w, y, Y, g, color, bottom = false) => fbox(out, slot, F, u - w, u + w, y, Y, WZ - 0.05, D + g, color, { bottom });
        if (!detail) {
          block('marble', 0.92, BASE - 0.1, PED, 0.1, MARBLE);
          lathe(out, 'marble', [p[0], p[2]], [[PED, R, R], [HEAD, R, R]], 4, WARM, { capTop: false, rotation: Math.PI / 4 });
          continue;
        }
        block('stone', 1.12, BASE - 0.1, 1.5, 0.22, GREY);
        block('marble', 0.8, 1.45, PED - 0.4, 0, RELIEF);
        block('trim', 1.08, PED - 0.42, PED, 0.24, AGED, true);
        if (detail > 1) {
          block('trim', 1.05, 1.48, 1.78, 0.16, WARM);
          block('trim', 0.94, 1.76, 2.05, 0.08, WARM);
          block('trim', 0.92, PED - 0.66, PED - 0.4, 0.1, WARM, true);
          crowd(out, detail, F, u - 0.68, u + 0.68, 2.12, 4.2, D, { gap: 0.62, tall: 0.88, rows: 1, back: AGED });
          if (detail > 2)
            for (const e of [-1, 1]) {
              const q = F.P(u + e * 0.8, 0, 0),
                E = facade([q[0], q[2]], [-e * F.normal[0], -e * F.normal[1]]),
                m = e * (D - 0.75);
              crowd(out, detail, E, -m - 0.5, -m + 0.5, 2.12, 4.2, 0, { gap: 0.55, tall: 0.86, rows: 1, back: AGED, fine: false });
            }
        }
        corinthian(out, detail, p[0], p[2], PED - 0.02, HEAD, R, { slot: 'marble', color: MARBLE, dark: WARM, flutes: 20, volutes: true, cap: 2.5 });
        if (detail < 2) continue;
        fbox(out, 'marble', F, u - 0.5, u + 0.5, PED - 0.05, HEAD - 1.05, WZ - 0.02, WZ + 0.17, WARM);
        fbox(out, 'trim', F, u - 0.56, u + 0.56, PED - 0.05, PED + 0.4, WZ - 0.02, WZ + 0.27, WARM);
        fbox(out, 'trim', F, u - 0.55, u + 0.55, HEAD - 1.07, HEAD - 0.6, WZ - 0.02, WZ + 0.26, AGED, { bottom: true });
        fbox(out, 'trim', F, u - 0.64, u + 0.64, HEAD - 0.62, HEAD + 0.02, WZ - 0.02, WZ + 0.32, WARM, { bottom: true });
        if (detail > 2) for (let i = 0; i < 4; i++) flat(out, 'marble', F, u - 0.41 + i * 0.235, u - 0.3 + i * 0.235, PED + 0.5, HEAD - 1.15, WZ + 0.2, AGED);
      }
    if (detail < 3) return;
    for (const s of [-1, 1]) {
      grain(out, 'marble', F, ...span(s * 5.6, s * 5.95), 1, 8.6, WZ, MARBLE, 5, [0.4, 0.7]);
      grain(out, 'marble', F, ...span(s * 9.05, s * 9.5), 1, 8.6, WZ, MARBLE, 5, [0.4, 0.7]);
    }
  });
}

/** Entablature and attic: the layers break forward over the columns below, over the corner piers above. */
function upper(out, detail) {
  const layer = (slot, y, Y, g, color, [bx, bz, hw, fz, axes] = [WX, WZ, 0.62, CZ + 0.46, CX], bottom = true) => {
    box(out, slot, [-bx - g, y, -bz - g], [bx + g, Y, bz + g], color, bottom);
    for (const F of FRONTS) for (const s of [-1, 1]) for (const c of axes) fbox(out, slot, F, s * c - hw - g, s * c + hw + g, y, Y, bz - 0.3, fz + g, color, { bottom });
  };
  const A = [AX, AZ, 0.52, AZ + 0.4, [CX[1]]];
  if (!detail) {
    layer('trim', HEAD, 14.6, 0, WARM);
    layer('trim', 14.6, CORNICE, 0.6, AGED);
    box(out, 'marble', [-AX, CORNICE, -AZ], [AX, 20.1, AZ], MARBLE);
    for (const F of FRONTS) for (const s of [-1, 1]) fbox(out, 'marble', F, s * CX[1] - 0.6, s * CX[1] + 0.6, CORNICE, TOP, AZ - 0.1, AZ + 0.6, WARM);
    box(out, 'trim', [-AX - 0.45, 20.1, -AZ - 0.45], [AX + 0.45, TOP, AZ + 0.45], AGED, true);
    for (const F of FRONTS) flat(out, 'letter', F, -9.5, 9.5, 16.8, 19.9, AZ + 0.12, WARM);
    return;
  }
  const f = detail > 1;
  layer('marble', HEAD, f ? 13.7 : 14.1, 0, WARM);
  if (f) layer('marble', 13.68, 13.98, 0.05, RELIEF);
  if (f) layer('trim', 13.96, 14.12, 0.16, WARM);
  layer('marble', 14.1, f ? 14.5 : 14.6, 0, RELIEF);
  if (f) layer('trim', 14.48, 14.62, 0.14, AGED);
  if (f) layer('trim', 14.6, 14.8, 0.24, WARM);
  layer('trim', f ? 14.78 : 14.58, f ? 14.96 : 15, 0.42, AGED);
  if (f) layer('trim', 14.94, 15.14, 0.6, AGED);
  layer('trim', f ? 15.12 : 14.98, CORNICE, 0.74, SOOT);
  // Attic: stepped foot, the corner piers, the cornice, the flat protective roof of today.
  layer('marble', CORNICE - 0.05, 16.2, 0.2, MARBLE, A);
  if (f) layer('trim', 16.18, 16.4, 0.3, WARM, A);
  if (f) layer('trim', 16.38, 16.6, 0.12, RELIEF, A);
  layer('marble', 16.1, 20.05, 0, MARBLE, A);
  layer('trim', f ? 20.02 : 20.05, f ? 20.16 : 20.4, 0.12, WARM, A);
  if (f) layer('trim', 20.14, 20.4, 0.28, AGED, A);
  layer('trim', 20.38, 20.66, 0.48, SOOT, A);
  box(out, 'trim', [-AX - 0.1, 20.6, -AZ - 0.1], [AX + 0.1, TOP, AZ + 0.1], shade(AGED, 1.08));
  if (f) for (const F of FRONTS) for (const s of [-1, 1]) fbox(out, 'trim', F, s * CX[1] - 0.6, s * CX[1] + 0.6, 20.6, 21.1, AZ - 0.4, AZ + 0.6, AGED);
  FRONTS.forEach((F, side) => {
    flat(out, 'letter', F, -9.55, 9.55, 16.78, 19.92, AZ + (f ? 0.05 : 0.12), WARM);
    if (!f) return;
    frame(out, 'marble', F, -9.72, 9.72, 16.62, 20.04, 0.17, AZ - 0.02, AZ + 0.13, MARBLE);
    const lines = [
      ['IMP.CAES.LVCIO.SEPTIMIO.M.FIL.SEVERO.PIO.PERTINACI.AVG.PATRI.PATRIAE.PARTHICO.ARABICO.ET', 18.4],
      ['PARTHICO.ADIABENICO.PONTIFIC.MAXIMO.TRIBVNIC.POTEST.XI.IMP.XI.COS.III.PROCOS.ET', 17],
      ['IMP.CAES.M.AVRELIO.L.FIL.ANTONINO.AVG.PIO.FELICI.TRIBVNIC.POTEST.VI.COS.PROCOS.P.P', 18.4],
      ['OPTIMIS.FORTISSIMISQVE.PRINCIPIBVS', 8.6],
      ['OB.REM.PVBLICAM.RESTITVTAM.IMPERIVMQVE.POPVLI.ROMANI.PROPAGATVM', 18.2],
      ['INSIGNIBVS.VIRTVTIBVS.EORVM.DOMI.FORISQVE.S.P.Q.R', 13.4],
    ];
    lines.forEach(([words, w], i) => {
      const y = 19.36 - i * 0.49;
      if (detail > 2) text(out, 'letter', F, words, 0, y, 0.36, w, AZ + 0.09, INK);
      else flat(out, 'letter', F, -w / 2, w / 2, y + 0.08, y + 0.27, AZ + 0.13, shade(INK, 1.4));
    });
    if (detail < 3) return;
    // The window of the attic rooms, on the Capitoline side and the front.
    flat(out, 'letter', F, side ? -0.9 : -0.35, side ? -0.25 : 0.3, 16.95, 18.1, AZ + 0.16, DARK);
    grain(out, 'marble', F, -9.6, 9.6, CORNICE + 0.05, 16.15, AZ + 0.2, MARBLE, 24, [2.2, 0.5]);
  });
  for (const F of ENDS) {
    if (!f) continue;
    frame(out, 'marble', F, -AZ + 0.1, AZ - 0.1, 16.62, 20.04, 0.2, AX - 0.02, AX + 0.13, MARBLE);
    grain(out, 'marble', F, -AZ + 0.4, AZ - 0.4, 16.85, 19.8, AX, MARBLE, 22, [1.7, 0.8]);
  }
  flat(out, 'letter', WEST, -2.15, -1.45, 16.75, 17.75, AX + 0.17, DARK);
  if (!f) return;
  const run = (F, a, b, d, attic) => {
    const teeth = (gap, w, y, Y, from, to, color) => {
      const n = Math.max(1, Math.round((b - a) / gap));
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n;
        fbox(out, 'trim', F, u - w, u + w, y, Y, d + from, d + to, color, { bottom: true });
      }
    };
    if (attic) return teeth(detail > 2 ? 0.5 : 0.9, 0.13, 20.17, 20.37, 0.26, 0.42, RELIEF);
    teeth(detail > 2 ? 0.4 : 0.7, 0.12, 14.79, 14.95, 0.4, 0.56, RELIEF);
  };
  for (const F of FRONTS) {
    run(F, -9.7, 9.7, AZ, true);
    run(F, -3.7, 3.7, WZ);
    for (const s of [-1, 1]) {
      run(F, ...span(s * 5.7, s * 9.4), WZ);
      for (const c of CX) run(F, s * c - 0.62, s * c + 0.62, CZ + 0.46);
    }
  }
  for (const F of ENDS) run(F, -WZ, WZ, WX);
}

function model(out, detail) {
  fine = detail > 2;
  seed = 0;
  platform(out, detail);
  walls(out, detail);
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

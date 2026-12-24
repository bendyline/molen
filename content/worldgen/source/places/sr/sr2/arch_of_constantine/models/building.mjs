/**
 * Arch of Constantine, Rome: the triple marble arch of AD 315 between the Palatine and the Colosseum. Eight
 * free columns of yellow marble on tall carved pedestals, round reliefs of Hadrian's hunts over the side arches
 * (set in porphyry on the north-west), the narrow Constantinian frieze that runs round the ends, the reliefs of
 * Trajan inside the middle arch, and an attic with the inscription, eight reliefs of Marcus Aurelius and eight
 * statues of Dacian captives.
 *
 * Frame (footprint.json): the middle of the arch at the origin, +Z to the south (Via di San Gregorio), -Z to the
 * Colosseum square, +X along the arch to the east. Y = 0 is the square; the arch stands on a low marble-kerbed
 * platform. Published overall sizes, everything between them measured in photographs. The railing of today is
 * left out so that people can walk through. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  column: { slot: 'foundation', graph: 'stone_marble', roughness: 0.7 },
  letter: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const MARBLE = rgb('cdc4b4'),
  WARM = rgb('bfb19b'),
  AGED = rgb('a79c8a'),
  SOOT = rgb('857c6d'),
  RELIEF = rgb('c6baa5'),
  GROUND = rgb('a59a89'),
  GIALLO = rgb('cbb896'),
  GREY = rgb('9c9a90'), // cipollino bases of the captives
  PAVONAZZETTO = rgb('c3b8a8'),
  HEAD_WHITE = rgb('ddd8cc'),
  PORPHYRY = rgb('5b4a4c'),
  VAULT = rgb('b09f84'),
  INK = rgb('746a59'),
  PAVE = rgb('aca495'),
  KERB = rgb('cbc6b9');

const LOW = -1.3;
const BASE = 0.3; // the platform
const WX = 12.45; // the block, half length and half depth
const WZ = 3.55;
const CX = [4.72, 11.2]; // column axes
const CZ = WZ + 0.95;
const R = 0.42;
const MID = { u: 0, half: 3.27, spring: 8.2 };
const SIDE = 7.95;
const SIDES = { half: 1.68, spring: 5.75 };
const PED = 4.3; // pedestals
const HEAD = 12.95; // under the architrave
const CORNICE = 15.2;
const AX = 12.2; // attic
const AZ = 3.4;
const TOP = 21;
const OVER = ['marble', 'trim', 'column', 'letter'];

const FRONT = facade([0, 0], [1, 0]); // u = +X, looks +Z (south)
const BACK = facade([0, 0], [-1, 0]); // u = -X, looks -Z (north)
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

// ------------------------------------------------------------------------------ the arch

const span = (a, b) => (a < b ? [a, b] : [b, a]);
const holes = (n) => [
  arch(-SIDE, SIDES.half, BASE, SIDES.spring, Math.max(2, n - 2)),
  arch(0, MID.half, BASE, MID.spring, n),
  arch(SIDE, SIDES.half, BASE, SIDES.spring, Math.max(2, n - 2)),
];
const circle = (u, y, r, n) => Array.from({ length: n + 1 }, (_, i) => [u - r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);

function platform(out, detail) {
  const [x, z] = [16.8, 10];
  box(out, 'trim', [-x + 0.4, LOW, -z + 0.4], [x - 0.4, BASE, z - 0.4], PAVE);
  if (!detail) return;
  for (const e of [-1, 1]) {
    const [a, b] = span(e * (z - 0.4), e * z),
      [c, d] = span(e * (x - 0.4), e * x);
    box(out, 'marble', [-x, LOW, a], [x, BASE + 0.08, b], KERB);
    box(out, 'marble', [c, LOW, -z + 0.4], [d, BASE + 0.08, z - 0.4], KERB);
  }
  if (detail < 3) return;
  // Worn slabs of other tones.
  for (let i = 0; i < 70; i++) {
    const a = -x + 0.8 + dice(i) * (2 * x - 3.4),
      c = -z + 0.8 + dice(i + 0.4) * (2 * z - 2.8),
      w = 0.8 + dice(i + 0.2) * 1,
      l = 0.6 + dice(i + 0.6) * 0.7,
      y = BASE + 0.05 + (i % 3) * 0.01;
    facing(out, 'trim', [[a, y, c], [a + w, y, c], [a + w, y, c + l], [a, y, c + l]], [0, 1, 0], shade(PAVE, 0.86 + 0.22 * dice(i + 0.8)));
  }
}

/** The block with its three passages. */
function walls(out, detail) {
  const n = pick(detail, 4, 8, 14, 26),
    H = holes(n),
    parts = [[-WX, -CX[0]], [-CX[0], CX[0]], [CX[0], WX]];
  for (const F of FRONTS) parts.forEach((p, i) => pierced(out, 'marble', F, p, [BASE - 0.1, HEAD + 0.05], H[i], WZ, MARBLE));
  for (const F of ENDS) flat(out, 'marble', F, -WZ, WZ, BASE - 0.1, HEAD + 0.05, WX, MARBLE);
  H.forEach((h) => {
    const inner = h.slice(1, -1);
    reveal(out, 'marble', FRONT, inner, inner, WZ, -WZ, VAULT);
    for (const [a, b] of [[h[0], h[1]], [h.at(-2), h.at(-1)]]) reveal(out, 'marble', FRONT, [a, b], [a, b], WZ, -WZ, WARM);
  });
}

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
        figure(out, slot, p[0], b, p[2], h, c, { n: r || gap < 0.3 || (!full && i % 2) ? 5 : 7, arm: (i + r) % 2, turn: base, wide: Math.min(1, w / (h * 0.15)), lift: 0.25 });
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

/** A round relief: ring, ground and a hunt or a sacrifice. */
function rondel(out, detail, F, u, y, r, d, k) {
  const n = pick(detail, 6, 8, 12, 28),
    c = circle(u, y, r, n);
  if (detail < 2) {
    fan(out, 'marble', c.slice(0, -1).reverse().map(([a, b]) => F.P(a, b, d + 0.14)), detail ? AGED : WARM);
    return;
  }
  fan(out, 'marble', c.slice(0, -1).reverse().map(([a, b]) => F.P(a, b, d + 0.07)), GROUND);
  const I = circle(u, y, r * 0.86, n);
  band(out, 'marble', F, I, c, d + 0.2, MARBLE, d);
  reveal(out, 'marble', F, I, I, d + 0.2, d, WARM);
  if (detail > 2) band(out, 'marble', F, circle(u, y, r * 0.9, n), circle(u, y, r * 0.96, n), d + 0.235, WARM, d + 0.2);
  const m = detail > 2 ? 4 - (k % 2) : 3,
    turn = Math.atan2(-F.along[1], F.along[0]);
  fbox(out, 'marble', F, u - r * 0.72, u + r * 0.72, y - r * 0.56, y - r * 0.46, d, d + 0.17, RELIEF, { bottom: true });
  for (let i = 0; i < m; i++) {
    const a = u + r * 0.92 * ((i + 0.5) / m - 0.5) * 1.2,
      h = r * (1.02 - 0.12 * ((i + k) % 3)),
      c2 = shade(RELIEF, 0.94 + 0.14 * dice(i + k));
    if (detail > 2) {
      const p = F.P(a, 0, d + 0.12);
      figure(out, 'marble', p[0], y - r * 0.46, p[2], h, c2, { n: i % 2 ? 7 : 5, arm: (i + k) % 2, turn, lift: 0.3 });
    } else fbox(out, 'marble', F, a - 0.13, a + 0.13, y - r * 0.46, y - r * 0.46 + h, d, d + 0.17, c2, { bottom: true });
  }
  if (detail > 2 && k % 2) {
    // A horse beside the hunters.
    const P = (a, h, q = 0.17) => F.P(u + a * r, y + h * r, d + q);
    beam(out, 'marble', P(-0.5, -0.02), P(0.36, 0.04), r * 0.3, 0.16, MARBLE);
    beam(out, 'marble', P(0.32, 0.06), P(0.5, 0.44), r * 0.17, 0.13, MARBLE);
    beam(out, 'marble', P(0.48, 0.44), P(0.7, 0.28), r * 0.11, 0.11, MARBLE);
  }
}

/** Archivolts, keystones, spandrels, friezes, rondels and the two ledges between the columns. */
function dress(out, detail) {
  if (!detail) {
    for (const F of FRONTS) for (const s of [-1, 1]) flat(out, 'trim', F, ...span(s * 5.5, s * 10.4), 8.4, 9.4, WZ + 0.12, AGED);
    return;
  }
  const n = pick(detail, 4, 8, 14, 26);
  FRONTS.forEach((F, side) => {
    for (const [u, half, spring, w, crown] of [[-SIDE, SIDES.half, SIDES.spring, 0.46, 8.3], [0, MID.half, MID.spring, 0.72, HEAD], [SIDE, SIDES.half, SIDES.spring, 0.46, 8.3]]) {
      const m = u ? Math.max(4, n - 4) : n,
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
      brick(out, 'marble', [P(-k, spring + half - 0.05, 0), P(k, spring + half - 0.05, 0), P(k, spring + half - 0.05, 0.36), P(-k, spring + half - 0.05, 0.36), P(-k * 1.35, crown, 0), P(k * 1.35, crown, 0), P(k * 1.35, crown, u ? 0.45 : 0.62), P(-k * 1.35, crown, u ? 0.45 : 0.62)], WARM, true);
      if (detail > 1) spandrel(out, detail, F, u, half + w * 1.04, spring, crown, u ? 0.62 : 1);
    }
    for (const s of [-1, 1]) {
      const c = s * SIDE,
        [a, b] = span(s * 5.42, s * 10.5);
      // On the north-west the rondels keep their porphyry ground.
      if (side === 1 && s === 1) flat(out, 'letter', F, a, b, 9.44, 12.2, WZ + 0.05, PORPHYRY);
      fbox(out, 'trim', F, a, b, 8.28, 8.42, WZ - 0.02, WZ + 0.18, AGED, { bottom: true });
      crowd(out, detail, F, a, b, 8.42, 9.36, WZ, { gap: 0.27, tall: 0.82, rows: 1 });
      fbox(out, 'trim', F, a, b, 9.34, 9.46, WZ - 0.02, WZ + 0.16, AGED, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, a, b, 12.2, 12.36, WZ - 0.02, WZ + 0.14, WARM, { bottom: true });
      for (const e of [-1, 1]) rondel(out, detail, F, c + e * 1.28, 10.82, 1.2, WZ + (side === 1 && s === 1 ? 0.03 : 0), side * 2 + s + e + 4);
      grain(out, 'marble', F, a, b, 12.36, HEAD, WZ, MARBLE, 5, [1.4, 0.4]);
    }
    if (detail < 2) return;
    // Imposts of the arches, on the front.
    for (const [u, half, spring, H] of [[-SIDE, SIDES.half, SIDES.spring, 0.42], [0, MID.half, MID.spring, 0.62], [SIDE, SIDES.half, SIDES.spring, 0.42]])
      for (const s of [-1, 1]) {
        const [a, b] = span(u + s * (half - 0.02), u + s * (u ? half + 0.62 : half + 0.72));
        fbox(out, 'trim', F, a, b, spring - H, spring - H * 0.45, WZ - 0.02, WZ + 0.14, WARM, { bottom: true });
        fbox(out, 'trim', F, a, b, spring - H * 0.45, spring + 0.02, WZ - 0.02, WZ + 0.28, AGED, { bottom: true });
      }
  });
  for (const F of ENDS) {
    // The ends: the frieze runs on, Sun and Moon in one round relief each.
    fbox(out, 'trim', F, -WZ, WZ, 8.28, 8.42, WX - 0.02, WX + 0.16, AGED, { bottom: true });
    crowd(out, detail, F, -WZ + 0.05, WZ - 0.05, 8.42, 9.36, WX, { gap: 0.27, tall: 0.82, rows: 1, riders: 0 });
    if (detail > 1) frame(out, 'marble', F, -1.42, 1.42, 9.62, 12.3, 0.16, WX - 0.02, WX + 0.08, WARM);
    rondel(out, detail, F, 0, 10.92, 1.2, WX, F === EAST ? 1 : 3);
    if (detail < 2) continue;
    fbox(out, 'trim', F, -WZ, WZ, 5.62, 5.78, WX - 0.02, WX + 0.12, AGED, { bottom: true });
    grain(out, 'marble', F, -WZ, WZ, 4.35, 5.6, WX, MARBLE, 12);
    grain(out, 'marble', F, -WZ, WZ, 5.8, 8.26, WX, MARBLE, 22);
    grain(out, 'marble', F, -WZ, -1.5, 9.5, HEAD, WX, MARBLE, 7);
    grain(out, 'marble', F, 1.5, WZ, 9.5, HEAD, WX, MARBLE, 7);
  }
}

/** Victories over the middle arch, river gods over the side ones: robe, body, raised wing. */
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
    if (detail < 3) continue;
    for (let i = 0; i < 5; i++) strip([[0.62 + i * 0.05, r0 + 0.6 * k, r0 + (0.8 + 0.1 * i) * k], [0.65 + i * 0.05, r0 + 0.6 * k, r0 + (1.3 - Math.abs(i - 2) * 0.12) * k]], i % 2 ? RELIEF : WARM, 0.2);
    for (let i = 0; i < 4; i++) strip([[0.56 + i * 0.13, r0 + 0.02, r0 + 0.06], [0.7 + i * 0.11, r0 + 0.28 * k, r0 + 0.34 * k]], WARM, 0.29);
    sphere(out, 'marble', P(1.2, r0 + 0.42 * k, 0.18), [0.17 * k, 0.2 * k, 0.17 * k], MARBLE, 7, 5);
    strip([[1.12, r0 + 0.12 * k, r0 + 0.2 * k], [1.32, r0 + 0.26 * k, r0 + 0.34 * k]], MARBLE, 0.2);
  }
}

/** Inside the passages: Trajan's battle reliefs, imposts, the ribs of the vaults, busts in the side arches. */
function inside(out, detail) {
  if (!detail) return;
  for (const s of [-1, 1]) {
    const F = facade([s * MID.half, 0], [0, s]); // looks at the axis
    crowd(out, detail, F, -2.45, 2.45, 3.3, 6.45, 0, { gap: 0.44, tall: 0.55, rows: 2, riders: 2 });
    fbox(out, 'trim', F, -WZ, WZ, MID.spring - 0.62, MID.spring - 0.3, 0, 0.14, WARM, { bottom: true });
    fbox(out, 'trim', F, -WZ - 0.02, WZ + 0.02, MID.spring - 0.3, MID.spring + 0.02, 0, 0.3, AGED, { bottom: true });
    if (detail < 2) continue;
    frame(out, 'marble', F, -2.6, 2.6, 3.15, 6.6, 0.15, 0, 0.14, WARM);
    if (detail > 2) {
      text(out, 'letter', F, s < 0 ? 'LIBERATORIVRBIS' : 'FVNDATORIQVIETIS', 0, 6.86, 0.42, 4.6, 0.04, INK);
      grain(out, 'marble', F, -WZ, WZ, 0.6, 3.1, 0, WARM, 16);
      for (const y of [1.3, 2.25]) flat(out, 'marble', F, -WZ, WZ, y - 0.012, y + 0.012, 0.045, AGED);
    }
  }
  for (const c of [-SIDE, SIDE])
    for (const s of [-1, 1]) {
      const F = facade([c + s * SIDES.half, 0], [0, s]);
      fbox(out, 'trim', F, -WZ, WZ, SIDES.spring - 0.4, SIDES.spring + 0.02, 0, 0.22, AGED, { bottom: true });
      if (detail < 2) continue;
      // The worn imperial busts in their sunk panels.
      for (const e of [-1, 1]) {
        frame(out, 'marble', F, e * 1.5 - 0.72, e * 1.5 + 0.72, 3.5, 4.95, 0.12, 0, 0.1, WARM);
        flat(out, 'marble', F, e * 1.5 - 0.62, e * 1.5 + 0.62, 3.6, 4.85, 0.05, GROUND);
        if (detail > 2) {
          sphere(out, 'marble', F.P(e * 1.5, 4.42, 0.08), [0.15, 0.2, 0.15], RELIEF, 7, 5);
          sphere(out, 'marble', F.P(e * 1.5, 3.92, 0.05), [0.34, 0.26, 0.34], RELIEF, 7, 4);
        }
      }
      grain(out, 'marble', F, -WZ, WZ, 0.6, 3.4, 0, WARM, 7);
    }
}

/** A captive in tunic, trousers and long cloak, hands crossed before him. */
function captive(out, detail, F, u, y, d, h, k) {
  const p = F.P(u, y, d),
    [ax, az] = F.along,
    turn = Math.atan2(-az, ax),
    at = (a, b, c) => F.P(u + a * h, y + b * h, d + c * h);
  if (detail < 2) {
    lathe(out, 'marble', [p[0], p[2]], [[y, h * 0.16, h * 0.16], [y + h * 0.8, h * 0.13, h * 0.13], [y + h, h * 0.05, h * 0.05]], 4, PAVONAZZETTO, { rotation: turn + Math.PI / 4 });
    return;
  }
  const n = detail > 2 ? 10 : 5;
  // Cloak down the back, tunic, legs, arms, bearded head with the soft cap.
  const q = F.P(u, y, d - 0.035 * h);
  lathe(out, 'marble', [q[0], q[2]], [[y, h * 0.17, h * 0.1], [y + h * 0.4, h * 0.155, h * 0.1], [y + h * 0.76, h * 0.15, h * 0.1], [y + h * 0.85, h * 0.06, h * 0.06]], n, shade(PAVONAZZETTO, 0.9), { rotation: turn });
  lathe(out, 'marble', [p[0], p[2]], [[y + h * 0.3, h * 0.12, h * 0.1], [y + h * 0.52, h * 0.09, h * 0.08], [y + h * 0.74, h * 0.115, h * 0.085], [y + h * 0.84, h * 0.045, h * 0.045]], n, PAVONAZZETTO, { rotation: turn });
  for (const s of [-1, 1]) {
    beam(out, 'marble', at(s * 0.055, 0, 0.04), at(s * 0.05, 0.34, 0.03), h * 0.07, h * 0.075, PAVONAZZETTO);
    if (detail < 3) continue;
    beam(out, 'marble', at(s * 0.12, 0.76, 0.01), at(s * 0.13, 0.58, 0.04), h * 0.06, h * 0.06, PAVONAZZETTO);
    beam(out, 'marble', at(s * 0.13, 0.59, 0.05), at(-s * 0.03, 0.56 + (s > 0 ? 0.05 : 0), 0.11), h * 0.05, h * 0.05, k % 2 ? HEAD_WHITE : PAVONAZZETTO);
    beam(out, 'marble', at(s * 0.055, 0.015, 0.03), at(s * 0.065, 0.015, 0.12), h * 0.06, h * 0.035, PAVONAZZETTO);
    beam(out, 'marble', at(s * 0.13, 0.62, 0.02), at(s * 0.15, 0.08, 0), h * 0.035, h * 0.09, shade(PAVONAZZETTO, 0.94));
  }
  const c = at(0, 0.915, 0.01);
  sphere(out, 'marble', c, [h * 0.05, h * 0.062, h * 0.05], HEAD_WHITE, detail > 2 ? 8 : 5, detail > 2 ? 6 : 4);
  if (detail < 3) return;
  sphere(out, 'marble', at(0, 0.88, 0.035), [h * 0.034, h * 0.04, h * 0.034], shade(HEAD_WHITE, 0.9), 6, 4);
  sphere(out, 'marble', at(0, 0.955, -0.005), [h * 0.053, h * 0.045, h * 0.056], shade(HEAD_WHITE, 0.94), 8, 4);
}

/** Pedestals with their carved faces, columns, the pilasters behind them. */
function columns(out, detail) {
  FRONTS.forEach((F, side) => {
    for (const s of [-1, 1])
      for (const c of CX) {
        const u = s * c,
          D = CZ + 0.62,
          p = F.P(u, 0, CZ);
        const block = (slot, w, y, Y, g, color, bottom = false) => fbox(out, slot, F, u - w, u + w, y, Y, WZ - 0.05, D + g, color, { bottom });
        if (!detail) {
          block('marble', 0.98, BASE - 0.1, PED, 0.1, MARBLE);
          lathe(out, 'column', [p[0], p[2]], [[PED, R, R], [HEAD, R, R]], 4, GIALLO, { capTop: false, rotation: Math.PI / 4 });
          continue;
        }
        block('marble', 0.86, BASE - 0.1, PED, 0, RELIEF);
        block('trim', 1.12, BASE - 0.1, 0.72, 0.26, AGED);
        block('trim', 1.12, 3.95, PED, 0.26, AGED, true);
        if (detail > 1) {
          block('trim', 1.0, 0.7, 0.98, 0.14, WARM);
          block('trim', 0.95, 3.66, 3.97, 0.1, WARM, true);
          // Victories and prisoners on the three faces.
          crowd(out, detail, F, u - 0.72, u + 0.72, 1.1, 3.6, D, { gap: 0.72, tall: 0.86, rows: 1, back: AGED });
          if (detail > 2)
            for (const e of [-1, 1]) {
              const q = F.P(u + e * 0.86, 0, 0),
                E = facade([q[0], q[2]], [-e * F.normal[0], -e * F.normal[1]]);
              const m = e * (D - 0.75);
              crowd(out, detail, E, -m - 0.5, -m + 0.5, 1.1, 3.6, 0, { gap: 0.6, tall: 0.84, rows: 1, back: AGED, fine: false });
            }
        }
        const color = side === 1 && s < 0 && c > 10 ? RELIEF : GIALLO;
        corinthian(out, detail, p[0], p[2], PED - 0.02, HEAD, R, { slot: 'column', color, dark: WARM, flutes: 20, volutes: true, cap: 2.35 });
        if (detail < 2) continue;
        fbox(out, 'marble', F, u - 0.5, u + 0.5, PED - 0.05, HEAD - 0.95, WZ - 0.02, WZ + 0.17, WARM);
        fbox(out, 'trim', F, u - 0.56, u + 0.56, PED - 0.05, PED + 0.4, WZ - 0.02, WZ + 0.27, WARM);
        fbox(out, 'trim', F, u - 0.55, u + 0.55, HEAD - 0.97, HEAD - 0.55, WZ - 0.02, WZ + 0.26, AGED, { bottom: true });
        fbox(out, 'trim', F, u - 0.64, u + 0.64, HEAD - 0.57, HEAD + 0.02, WZ - 0.02, WZ + 0.32, WARM, { bottom: true });
        if (detail > 2) for (let i = 0; i < 4; i++) flat(out, 'marble', F, u - 0.41 + i * 0.235, u - 0.3 + i * 0.235, PED + 0.5, HEAD - 1.05, WZ + 0.2, AGED);
      }
    if (detail < 2) return;
    // The foot of the piers between the pedestals.
    for (const [a, b] of [[-WX, -11.2], [-10.3, -SIDE - SIDES.half], [-SIDE + SIDES.half, -5.4], [-4, -MID.half], [MID.half, 4], [5.4, SIDE - SIDES.half], [SIDE + SIDES.half, 10.3], [11.2, WX]]) {
      fbox(out, 'trim', F, a, b, BASE - 0.1, 0.72, WZ - 0.05, WZ + 0.16, AGED);
      fbox(out, 'trim', F, a, b, 3.95, PED, WZ - 0.05, WZ + 0.16, AGED, { bottom: true });
    }
  });
  if (detail < 2) return;
  for (const F of ENDS) {
    fbox(out, 'trim', F, -WZ - 0.1, WZ + 0.1, BASE - 0.1, 0.95, WX - 0.05, WX + 0.3, AGED);
    fbox(out, 'trim', F, -WZ - 0.1, WZ + 0.1, 3.95, PED, WX - 0.05, WX + 0.18, AGED, { bottom: true });
    grain(out, 'marble', F, -WZ, WZ, 1, 3.9, WX, MARBLE, 24);
  }
}

/** Entablature and attic: every layer breaks forward over the columns. */
function upper(out, detail) {
  const layer = (slot, y, Y, g, color, [bx, bz, hw, fz] = [WX, WZ, 0.6, CZ + 0.42], bottom = true) => {
    box(out, slot, [-bx - g, y, -bz - g], [bx + g, Y, bz + g], color, bottom);
    for (const F of FRONTS) for (const s of [-1, 1]) for (const c of CX) fbox(out, slot, F, s * c - hw - g, s * c + hw + g, y, Y, bz - 0.3, fz + g, color, { bottom });
  };
  const A = [AX, AZ, 0.72, AZ + 0.32];
  if (!detail) {
    layer('trim', HEAD, 14.3, 0, WARM);
    box(out, 'trim', [-WX - 0.7, 14.3, -WZ - 0.7], [WX + 0.7, CORNICE, WZ + 0.7], AGED);
    for (const F of FRONTS) for (const s of [-1, 1]) for (const c of CX) {
      fbox(out, 'trim', F, s * c - 1.2, s * c + 1.2, 14.3, CORNICE, WZ, CZ + 1.1, AGED, { bottom: true });
      fbox(out, 'trim', F, s * c - 0.88, s * c + 0.88, CORNICE, 16.65, AZ - 0.1, CZ + 0.48, GREY);
    }
    box(out, 'marble', [-AX, CORNICE, -AZ], [AX, 20.4, AZ], MARBLE);
    box(out, 'trim', [-AX - 0.5, 20.4, -AZ - 0.5], [AX + 0.5, TOP, AZ + 0.5], AGED, true);
    for (const F of FRONTS) flat(out, 'letter', F, -3.9, 3.9, 16.9, 20.1, AZ + 0.12, WARM);
    return;
  }
  const f = detail > 1;
  layer('marble', HEAD, f ? 13.24 : 13.7, 0, RELIEF);
  if (f) layer('marble', 13.22, 13.52, 0.05, RELIEF);
  if (f) layer('trim', 13.5, 13.7, 0.16, WARM);
  layer('marble', 13.68, f ? 14.22 : 14.36, 0, WARM);
  if (f) layer('trim', 14.2, 14.36, 0.14, AGED);
  if (f) layer('trim', 14.34, 14.58, 0.24, WARM);
  layer('trim', f ? 14.56 : 14.34, f ? 14.78 : 14.86, 0.44, AGED);
  if (f) layer('trim', 14.76, 15, 0.66, AGED);
  layer('trim', f ? 14.98 : 14.84, CORNICE, 0.8, SOOT);
  // Attic.
  box(out, 'marble', [-AX - 0.22, CORNICE - 0.05, -AZ - 0.22], [AX + 0.22, 16.4, AZ + 0.22], RELIEF);
  if (f) box(out, 'trim', [-AX - 0.3, 16.38, -AZ - 0.3], [AX + 0.3, 16.62, AZ + 0.3], WARM);
  layer('marble', 16.3, 20.3, 0, MARBLE, A);
  layer('trim', f ? 20.26 : 20.3, f ? 20.44 : 20.6, 0.12, WARM, A);
  if (f) layer('trim', 20.42, 20.66, 0.28, AGED, A);
  layer('trim', f ? 20.64 : 20.58, f ? 20.86 : TOP, 0.5, AGED, A);
  if (f) {
    layer('trim', 20.84, TOP, 0.4, SOOT, A);
    box(out, 'trim', [-AX + 0.6, TOP - 0.05, -AZ + 0.6], [AX - 0.6, TOP + 0.12, AZ - 0.6], shade(AGED, 0.92));
  }
  FRONTS.forEach((F, side) => {
    for (const s of [-1, 1])
      for (const c of CX) {
        const u = s * c;
        fbox(out, 'trim', F, u - 0.84, u + 0.84, CORNICE - 0.05, 16.5, AZ, CZ + 0.42, GREY);
        if (f) {
          fbox(out, 'trim', F, u - 0.94, u + 0.94, CORNICE - 0.05, 15.46, AZ, CZ + 0.54, GREY);
          fbox(out, 'trim', F, u - 0.94, u + 0.94, 16.42, 16.66, AZ, CZ + 0.54, GREY, { bottom: true });
        }
        captive(out, detail, F, u, f ? 16.66 : 16.5, CZ - 0.12, 3.2, side * 4 + c + s);
      }
    // Reliefs of Marcus Aurelius, two and two, and the inscription.
    for (const s of [-1, 1])
      for (const [a, b] of [[5.72, 7.88], [8.08, 10.24]]) {
        const [u, U] = span(s * a, s * b);
        crowd(out, detail, F, u + 0.1, U - 0.1, 17, 20, AZ, { gap: 0.44, tall: 0.62, rows: 2, riders: a > 6 && side ? 1 : 0 });
        if (f) frame(out, 'marble', F, u - 0.02, U + 0.02, 16.86, 20.14, 0.13, AZ - 0.02, AZ + 0.2, MARBLE);
      }
    flat(out, 'letter', F, -3.72, 3.72, 16.92, 20.06, AZ + (f ? 0.05 : 0.12), WARM);
    if (!f) return;
    frame(out, 'marble', F, -3.88, 3.88, 16.78, 20.2, 0.17, AZ - 0.02, AZ + 0.12, MARBLE);
    const lines = ['IMP.CAES.FL.CONSTANTINO.MAXIMO', 'P.F.AVGVSTO.S.P.Q.R', 'QVOD.INSTINCTV.DIVINITATIS.MENTIS', 'MAGNITVDINE.CVM.EXERCITV.SVO', 'TAM.DE.TYRANNO.QVAM.DE.OMNI.EIVS', 'FACTIONE.VNO.TEMPORE.IVSTIS', 'REMPVBLICAM.VLTVS.EST.ARMIS', 'ARCVM.TRIVMPHIS.INSIGNEM.DICAVIT'];
    lines.forEach((words, i) => {
      const y = 19.66 - i * 0.375,
        w = Math.min(7.1, words.length * 0.235);
      if (detail > 2) text(out, 'letter', F, words, 0, y, 0.27, w, AZ + 0.09, INK);
      else flat(out, 'letter', F, -w / 2, w / 2, y + 0.06, y + 0.2, AZ + 0.13, shade(INK, 1.4));
    });
    if (detail > 2) {
      // The little openings of the attic room.
      for (const u of side ? [1.3, -8.4] : [-1.3, 8.4]) flat(out, 'letter', F, u - 0.28, u + 0.28, 15.75, 16.3, AZ + 0.26, rgb('3a352e'));
      grain(out, 'marble', F, -AX, AX, CORNICE + 0.1, 16.35, AZ + 0.22, RELIEF, 20, [1.8, 0.5]);
    }
  });
  for (const F of ENDS) {
    crowd(out, detail, F, -2.12, 2.12, 17, 20, AX, { gap: 0.44, tall: 0.55, rows: 2, riders: 2 });
    if (!f) continue;
    frame(out, 'marble', F, -2.28, 2.28, 16.86, 20.14, 0.16, AX - 0.02, AX + 0.2, MARBLE);
    grain(out, 'marble', F, -AZ, -2.35, 16.8, 20.2, AX, MARBLE, 5, [0.9, 0.8]);
    grain(out, 'marble', F, 2.35, AZ, 16.8, 20.2, AX, MARBLE, 5, [0.9, 0.8]);
    grain(out, 'marble', F, -AZ, AZ, CORNICE + 0.1, 16.35, AX + 0.22, RELIEF, 6, [1.6, 0.5]);
  }
  if (!f) return;
  // Dentils and modillions.
  const run = (F, a, b, d) => {
    const teeth = (gap, w, y, Y, from, to, color) => {
      const n = Math.max(1, Math.round((b - a) / gap));
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n;
        fbox(out, 'trim', F, u - w, u + w, y, Y, d + from, d + to, color, { bottom: true });
      }
    };
    if (detail > 2) teeth(0.34, 0.1, 14.36, 14.56, 0.22, 0.36, RELIEF);
    teeth(detail > 2 ? 0.62 : 1.05, 0.13, 14.77, 14.97, 0.42, 0.76, RELIEF);
  };
  for (const F of FRONTS) {
    run(F, -3.6, 3.6, WZ);
    for (const s of [-1, 1]) {
      run(F, ...span(s * 5.8, s * 10.1), WZ);
      for (const c of CX) run(F, s * c - 0.6, s * c + 0.6, CZ + 0.42);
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
  inside(out, detail);
  columns(out, detail);
  upper(out, detail);
  if (!detail) for (const F of FRONTS) for (const s of [-1, 1]) for (const c of CX) captive(out, 0, F, s * c, 16.65, CZ - 0.12, 3.2, 0);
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

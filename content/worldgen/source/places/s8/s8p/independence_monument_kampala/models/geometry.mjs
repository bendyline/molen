/**
 * Independence Monument, Kampala. All proportions come from open photographs whose cameras were
 * solved together, scaled to the published height of 29 feet. +Z is the inscription side,
 * south-south-west. y = 0 is the paved square at the white curb.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  figure: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.88, metallic: 0 },
};
const C = {
  figure: rgb('b3a184'),
  fold: rgb('a18f73'),
  groove: rgb('7d6e57'),
  skin: rgb('b8a78c'),
  hair: rgb('7f7362'),
  face: rgb('5a4f41'),
  slab: rgb('dedacd'),
  letter: rgb('23211f'),
  stones: [rgb('a87c57'), rgb('b98d64'), rgb('96704f'), rgb('b0855f'), rgb('a07a5c')],
  mortar: rgb('5f4a38'),
  soil: rgb('6b5a3e'),
  leaf: [rgb('55713a'), rgb('6a8647'), rgb('47632f')],
  curb: rgb('e3dfd2'),
};
const REF = 'palette:#ffffff';
const quad = (out, slot, points, normal, color) =>
  unitQuad(out, slot, points, normalize(normal), color);
const up = ([x, z], y) => [x, y, z];

/** Horizontal lid on a plan outline, cut into triangles so that inward corners stay open. */
function lid(out, slot, ring, y, color, down = false) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => s + cross([0, 0], p, ring[(i + 1) % ring.length]), 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const n3 = [0, down ? -1 : 1, 0];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (cross(a, b, c) <= 1e-9) return false;
      const inside = (p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      return !left.some((p) => p !== a && p !== b && p !== c && inside(p));
    });
    const i = Math.max(0, ear);
    const three = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (ear >= 0)
      out.addConvexPolygon(
        slot,
        REF,
        three.map((p) => up(p, y)),
        n3,
        (p) => p,
        color,
      );
    left.splice(i, 1);
  }
}
/** A vertical working plane: `a` runs along it from `from` to `to`, `d` stands off it outward. */
function plane(from, to, side) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const u = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const n = [u[1] * side, -u[0] * side];
  const at = (a, y, d) => [from[0] + u[0] * a + n[0] * d, y, from[1] + u[1] * a + n[1] * d];
  return { length, u, n, at };
}
/** Flat panel on a plane. */
function rect(out, slot, p, a0, a1, y0, y1, d, color) {
  const q = [p.at(a0, y0, d), p.at(a1, y0, d), p.at(a1, y1, d), p.at(a0, y1, d)];
  quad(out, slot, q, [p.n[0], 0, p.n[1]], color);
}
/** Box standing out of a plane from `d0` to `d1`; `skip` names faces that nothing can see. */
function slab(out, slot, p, a0, a1, y0, y1, d0, d1, color, skip = '') {
  if (!skip.includes('f')) rect(out, slot, p, a0, a1, y0, y1, d1, color);
  for (const [key, a, s] of [
    ['l', a0, -1],
    ['r', a1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a, y0, d0), p.at(a, y0, d1), p.at(a, y1, d1), p.at(a, y1, d0)],
        [p.u[0] * s, 0, p.u[1] * s],
        color,
      );
  for (const [key, y, s] of [
    ['b', y0, -1],
    ['t', y1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a0, y, d0), p.at(a1, y, d0), p.at(a1, y, d1), p.at(a0, y, d1)],
        [0, s, 0],
        color,
      );
}
const GLYPHS = {
  D: [[0, 0, 0, 1], [0, 1, 0.9, 0.66], [0.9, 0.66, 0.9, 0.34], [0.9, 0.34, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.85, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.85, 0]],
  I: [[0.2, 0, 0.2, 1]],
  N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  O: [[0, 0.15, 0, 0.85], [0, 0.85, 0.45, 1], [0.45, 1, 0.9, 0.85], [0.9, 0.85, 0.9, 0.15], [0.9, 0.15, 0.45, 0], [0.45, 0, 0, 0.15]],
  P: [[0, 0, 0, 1], [0, 1, 0.85, 0.78], [0.85, 0.78, 0, 0.48]],
  C: [[0.9, 0.9, 0.3, 1], [0.3, 1, 0, 0.75], [0, 0.75, 0, 0.25], [0, 0.25, 0.3, 0], [0.3, 0, 0.9, 0.1]],
  T: [[0.45, 0, 0.45, 1], [0, 1, 0.9, 1]],
  U: [[0, 1, 0, 0.12], [0, 0.12, 0.9, 0.12], [0.9, 0.12, 0.9, 1]],
};
const FOOT = -1.5;
/** Top of the plinth, where the figure stands. */
const BASE = 1.15;
const TIP = 8.84;
const WIDE = [1.545, 1.45];
const rect4 = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]];
const sides = (ring) => ring.map((p, i) => plane(p, ring[(i + 1) % ring.length], 1));

/** Triangle that faces away from `from`. */
function tri(out, slot, a, b, c, from, color) {
  const [u, v] = [b.map((k, i) => k - a[i]), c.map((k, i) => k - a[i])];
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (Math.hypot(...n) < 1e-7) return;
  const mid = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3 - from[i]);
  if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] < 0) n = n.map((k) => -k);
  out.addConvexPolygon(slot, REF, [a, b, c], normalize(n), (p) => p, color);
}
/** Skin through rings of 3D points; `ends` closes the first and the last ring. */
function loft(out, slot, rings, color, ends = 'ab') {
  const n = rings[0].length;
  const mid = rings.map((r) => [0, 1, 2].map((k) => r.reduce((s, p) => s + p[k], 0) / n));
  for (let i = 0; i + 1 < rings.length; i++) {
    const from = mid[i].map((k, j) => (k + mid[i + 1][j]) / 2);
    const paint = typeof color === 'function' ? color(i) : color;
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      const [a, b, c, d] = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]];
      tri(out, slot, a, b, c, from, paint);
      tri(out, slot, a, c, d, from, paint);
    }
  }
  const last = rings.length - 1;
  const paint = typeof color === 'function' ? color(last - 1) : color;
  if (ends.includes('a')) for (let k = 0; k < n; k++) tri(out, slot, mid[0], rings[0][k], rings[0][(k + 1) % n], mid[1], paint);
  if (ends.includes('b')) for (let k = 0; k < n; k++) tri(out, slot, mid[last], rings[last][k], rings[last][(k + 1) % n], mid[last - 1], paint);
}
/** Level ring with rounded corners; `tilt` lifts its left side against its right side. */
const slice = (y, [cx, cz], [a, b], n, tilt = 0, square = 0.72) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    const soft = (v) => Math.sign(v) * Math.abs(v) ** square;
    const x = a * soft(Math.cos(t));
    return [cx + x, BASE + y + (tilt * x) / a, cz + b * soft(Math.sin(t))];
  });
/** Round limb along a path of [x, height above the plinth, z, radius across, radius deep]. */
function limb(out, path, n, color, ends = 'ab') {
  const rings = path.map(([x, y, z, r, q = r], i) => {
    const [p0, p1] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
    const d = normalize([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const side = Math.abs(d[1]) > 0.5 ? normalize([d[1], -d[0], 0]) : normalize([d[2], 0, -d[0]]);
    const deep = [side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0]];
    return Array.from({ length: n }, (_, k) => {
      const t = ((k + 0.5) / n) * 2 * Math.PI;
      const [c, s] = [Math.cos(t) * r, Math.sin(t) * q];
      return [x + side[0] * c + deep[0] * s, BASE + y + side[1] * c + deep[1] * s, z + side[2] * c + deep[2] * s];
    });
  });
  loft(out, 'figure', rings, color, ends);
}
const mix = (table, y) => {
  const i = Math.max(1, table.findIndex((r) => r[0] >= y));
  const [p, q] = table[i] ? [table[i - 1], table[i]] : [table.at(-1), table.at(-1)];
  const k = q[0] === p[0] ? 0 : (y - p[0]) / (q[0] - p[0]);
  return p.map((v, j) => v + (q[j] - v) * Math.min(1, Math.max(0, k)));
};
/** Height, outer half width, front and rear face of the wrapped body. */
const BODY = [
  [0.1, 0.89, 0.3, -0.52], [0.58, 0.83, 0.36, -0.6], [1.26, 0.7, 0.38, -0.68], [1.84, 0.64, 0.38, -0.7], [2.43, 0.58, 0.38, -0.7],
  [3, 0.525, 0.38, -0.7], [3.6, 0.455, 0.38, -0.68], [4.1, 0.415, 0.36, -0.64], [4.55, 0.4, 0.33, -0.58],
];
/** Wrapped solid: every turn of cloth steps out at its lower edge. */
function wrapped(out, turns, at, n, detail, ends) {
  const rings = [];
  const paint = [];
  let below = turns[0][2];
  for (const [y0, y1, tilt] of turns) {
    const step = detail > 1 ? 0.04 : 0;
    rings.push(at(y0, step, below, n), at(y1 - 0.03, 0.004, tilt, n));
    paint.push(C.figure, C.groove);
    below = tilt;
  }
  loft(out, 'figure', rings, (i) => paint[i] ?? C.figure, ends);
}
const TRUNK = [
  [2.36, 2.68, 0.1], [2.68, 2.92, 0.06], [2.92, 3.14, -0.05], [3.14, 3.45, -0.12], [3.45, 3.66, -0.05], [3.66, 3.86, 0.05],
  [3.86, 4.1, 0.07], [4.1, 4.32, 0.02], [4.32, 4.56, 0],
];
const LEG = [
  [0.14, 0.42, 0.02], [0.42, 0.74, 0.05], [0.74, 1.02, -0.04], [1.02, 1.3, 0.05], [1.3, 1.62, -0.05], [1.62, 1.9, 0.04], [1.9, 2.16, -0.04], [2.16, 2.46, 0.03],
];
function wrap(out, detail) {
  const n = [8, 12, 20][detail];
  const pick = (list) => (detail > 1 ? list : [[list[0][0], list[Math.floor(list.length / 2)][0], 0], [list[Math.floor(list.length / 2)][0], list.at(-1)[1], 0]]);
  wrapped(out, pick(TRUNK), (y, step, tilt, k) => {
    const [, w, f, r] = mix(BODY, y);
    return slice(y, [0, (f + r) / 2], [w + step, (f - r) / 2 + step], k, tilt);
  }, n, detail, 'ab');
  for (const s of [-1, 1]) {
    wrapped(out, pick(LEG), (y, step, tilt, k) => {
      const [, w, f, r] = mix(BODY, y);
      const inner = 0.3 - 0.065 * y;
      const [a, b] = [w + step, (f - r) / 2 + step];
      const end = Math.acos((inner / a) ** (1 / 0.72));
      return Array.from({ length: k }, (_, i) => {
        const v = end * ((2 * i) / (k - 1) - 1);
        const z = b * Math.sign(v) * Math.abs(Math.sin(v)) ** 0.72;
        return [s * a * Math.cos(v) ** 0.72, BASE + y + tilt * (z / b), (f + r) / 2 + z];
      });
    }, detail > 1 ? 14 : 8, detail, 'ab');
    foot(out, s, detail);
  }
  if (!detail) {
    // The far level closes the slits, which are narrower than a pixel there.
    for (const [z, sign] of [[0.2, 1], [-0.45, -1]]) {
      const pts = [[-0.3, 0.75], [0.3, 0.75], [0.24, 2.4], [-0.24, 2.4]].map(([x, y]) => [x, BASE + y, z]);
      quad(out, 'figure', pts, [0, 0, sign], C.groove);
    }
    return;
  }
  // Cloth strips that cross the slit: height on the left side, height on the right side, width.
  const front = [[0.34, 1.04, 0.3], [1.02, 0.52, 0.27], [1.78, 0.94, 0.42], [2.12, 1.48, 0.29], [2.44, 1.98, 0.2], [2.62, 2.3, 0.18]];
  const rear = [[1.16, 0.34, 0.28], [0.36, 1.12, 0.3], [1.16, 1.72, 0.26], [1.6, 2.14, 0.22], [2.08, 2.46, 0.2]];
  for (const [list, face] of [[front, 1], [rear, -1]]) for (const [k, b] of list.entries()) strip(out, b, face, k, detail);
}
/** Strip that hugs the body from one side to the other. */
function strip(out, [y0, y1, w], face, k, detail) {
  const n = detail > 1 ? 9 : 3;
  const soft = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
  const rings = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const turn = Math.PI * (0.93 - 0.86 * t);
    const y = y0 + (y1 - y0) * (0.5 + 0.5 * soft(Math.cos(turn)));
    const [, a, f, r] = mix(BODY, y);
    const half = (w / 2) * (1 - 0.14 * Math.sin(Math.PI * t));
    const at = (grow) => [
      (a + grow) * soft(Math.cos(turn)),
      (f + r) / 2 + face * ((f - r) / 2 + grow) * soft(Math.sin(turn)),
    ];
    const [o, m] = [at(0.05 + 0.014 * (k % 3)), at(-0.16)];
    rings.push([[m[0], BASE + y - half, m[1]], [m[0], BASE + y + half, m[1]], [o[0], BASE + y + half * 0.8, o[1]], [o[0], BASE + y - half * 0.8, o[1]]]);
  }
  loft(out, 'figure', rings, k % 2 ? C.fold : C.figure);
}
function foot(out, s, detail) {
  const n = detail > 1 ? 10 : 6;
  const ring = (z, x, half, h) =>
    Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) / n) * 2 * Math.PI;
      return [s * x + half * Math.cos(t), BASE + Math.max(0, h * 0.35 + h * 0.65 * Math.sin(t)), z];
    });
  loft(out, 'figure', [ring(-0.46, 0.6, 0.18, 0.3), ring(-0.1, 0.62, 0.25, 0.42), ring(0.32, 0.67, 0.28, 0.36), ring(0.58, 0.71, 0.29, 0.19)], C.skin);
  if (detail < 2) return;
  for (let i = 0; i < 5; i++) {
    const x = s * (0.49 + i * 0.11);
    const long = 0.74 - i * 0.03;
    const toe = (z, h) => [[x - 0.049, BASE, z], [x + 0.049, BASE, z], [x + 0.041, BASE + h, z], [x - 0.041, BASE + h, z]];
    loft(out, 'figure', [toe(0.5, 0.16), toe(long - 0.05, 0.12), toe(long, 0.05)], C.skin, 'b');
  }
}
function woman(out, detail) {
  const n = [6, 10, 16][detail];
  // Bare back and shoulders behind the child.
  const torso = [
    [4.4, 0.37, -0.36, 0.2], [4.8, 0.38, -0.36, 0.19], [5.25, 0.44, -0.36, 0.18], [5.6, 0.5, -0.35, 0.17], [5.8, 0.49, -0.35, 0.15], [5.91, 0.36, -0.35, 0.12],
  ];
  loft(out, 'figure', (detail ? torso : [torso[0], torso[3], torso[5]]).map(([y, a, z, b]) => slice(y, [0, z], [a, b], n)), C.skin, 'b');
  const m = [5, 6, 10][detail];
  for (const s of [-1, 1]) {
    limb(out, [[s * 0.41, 5.78, -0.31, 0.1], [s * 0.42, 5.55, -0.24, 0.13], [s * 0.37, 5.05, -0.06, 0.115], [s * 0.3, 4.5, 0.12, 0.1]], m, C.skin);
    if (detail) limb(out, [[s * 0.24, 4.45, 0.12, 0.11, 0.12], [s * 0.2, 5.2, 0.1, 0.09, 0.11], [s * 0.165, 5.9, 0.08, 0.07, 0.11], [s * 0.155, 6.2, 0.08, 0.06, 0.12]], m, C.skin);
  }
  const k = [6, 8, 14][detail];
  limb(out, [[0, 5.78, -0.36, 0.17], [0, 6.12, -0.34, 0.14]], k, C.skin, '');
  head(out, [0, 6.38, -0.35], [0.225, 0.32, 0.255], k, detail, 0.24, C.hair);
}
/** Head with a cap of hair; `up` turns the face towards the sky. */
function head(out, [x, y, z], [a, h, b], n, detail, up, hair) {
  const rows = detail > 1 ? 8 : 4;
  const turn = ([p, q, r]) => {
    const [c, s] = [Math.cos(up), Math.sin(up)];
    return [x + p, BASE + y + q * c + r * s, z + r * c - q * s];
  };
  const rings = [];
  for (let i = 0; i <= rows; i++) {
    const t = -Math.PI / 2 + (Math.PI * (i + 0.35)) / (rows + 0.7);
    const wide = Math.cos(t) * (t < 0 ? 0.92 : 1);
    rings.push(Array.from({ length: n }, (_, k) => {
      const v = ((k + 0.5) / n) * 2 * Math.PI;
      return turn([a * wide * Math.cos(v), h * Math.sin(t), b * wide * Math.sin(v)]);
    }));
  }
  loft(out, 'figure', rings, (i) => (i > rows * 0.62 ? hair : C.skin));
  if (detail < 2) return;
  const bit = (pts, color) => loft(out, 'figure', pts.map((r) => r.map(turn)), color);
  // Nose, lips, brow and the closed eyes, each a small solid in the face.
  const f = b * 0.9;
  bit([[[-0.02, 0.06, f], [0.02, 0.06, f], [0, 0.06, f + 0.035]], [[-0.045, -0.06, f - 0.02], [0.045, -0.06, f - 0.02], [0, -0.06, f + 0.075]]].map((r) => r.map(([p, q, w]) => [p * (a / 0.225), q * (h / 0.32), w])), C.skin);
  const box = (px, py, w, t, d, color) => {
    const at = (dz) => [[px - w, py - t, dz], [px + w, py - t, dz], [px + w, py + t, dz], [px - w, py + t, dz]];
    bit([at(f - 0.09), at(f + d)], color);
  };
  const [u, v] = [a / 0.225, h / 0.32];
  for (const s of [-1, 1]) {
    box(s * 0.085 * u, 0.055 * v, 0.045 * u, 0.018 * v, -0.012, C.face);
    box(s * 0.085 * u, 0.095 * v, 0.055 * u, 0.016 * v, 0.012, C.skin);
  }
  box(0, -0.125 * v, 0.055 * u, (up > 0.3 ? 0.04 : 0.016) * v, -0.012, C.face);
  // Locks of hair around the crown and the back of the head.
  const locks = Math.round(n * 0.9);
  for (let i = 0; i < locks; i++) {
    const q = -0.3 + ((Math.PI + 0.6) * i) / (locks - 1);
    const [c, s] = [Math.cos(q), Math.sin(q)];
    const w = (Math.PI * a) / locks;
    const at = (py, r) => [[c * a * r - s * w, py, -s * b * r - c * w], [c * a * r + s * w, py, -s * b * r + c * w], [c * a * (r + 0.13), py, -s * b * (r + 0.13)]];
    bit([at(-0.02 * v - 0.05 * v * (i % 2), 0.95), at(0.17 * v, 0.84)], hair);
  }
}
function child(out, detail) {
  const n = [5, 7, 12][detail];
  for (const s of [-1, 1]) {
    limb(out, [[s * 0.165, 4.45, 0.31, 0.105], [s * 0.14, 5.3, 0.27, 0.09], [s * 0.095, 6.1, 0.22, 0.085], [s * 0.085, 6.6, 0.18, 0.09]], n, C.skin);
    const tip = TIP - BASE - (s < 0 ? 0.01 : 0);
    const palm = tip - 0.16;
    limb(out, [[s * 0.14, 7, 0.1, 0.09], [s * 0.2, 7.2, 0.09, 0.062], [s * 0.285, 7.46, 0.09, 0.046], [s * 0.315, palm, 0.1, 0.055]], n, C.skin);
    // Open hand.
    const at = (y, w, d) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([p, q]) => [s * (0.315 + (y - palm) * 0.35) + p, BASE + y, 0.1 + q]);
    loft(out, 'figure', [at(palm - 0.03, 0.045, 0.045), at(palm + 0.06, 0.068, 0.04), at(tip, 0.052, 0.025)], C.skin);
  }
  const torso = [[6.44, 0.155, 0.17, 0.115], [6.62, 0.165, 0.165, 0.12], [6.8, 0.155, 0.15, 0.12], [7, 0.185, 0.12, 0.115], [7.1, 0.12, 0.11, 0.09]];
  loft(out, 'figure', (detail ? torso : [torso[0], torso[4]]).map(([y, a, z, b]) => slice(y, [0, z], [a, b], n, 0, 0.85)), C.skin);
  head(out, [0, 7.22, 0.14], [0.135, 0.19, 0.15], detail > 1 ? 12 : detail ? 7 : 5, detail, 0.42, C.hair);
}
function plinth(out, detail) {
  const [a, b] = WIDE;
  const low = rect4(a - 0.03, b - 0.03);
  for (const p of sides(low)) rect(out, 'stone', p, 0, p.length, FOOT, 0.74, 0, detail > 1 ? C.mortar : C.stones[0]);
  for (const p of sides(rect4(a, b))) rect(out, 'trim', p, 0, p.length, 0.735, BASE, 0, C.slab);
  lid(out, 'trim', rect4(a, b), BASE, C.slab);
  lid(out, 'trim', rect4(a, b), 0.735, C.slab, true);
  const [u, v] = [2.48, 2.33];
  const [outer, inner] = [rect4(u, v), rect4(u - 0.2, v - 0.2)];
  for (const p of sides(outer)) rect(out, 'trim', p, 0, p.length, FOOT, 0.09, 0, C.curb);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, 'trim', [up(outer[i], 0.09), up(outer[j], 0.09), up(inner[j], 0.09), up(inner[i], 0.09)], [0, 1, 0], C.curb);
    quad(out, 'trim', [up(inner[i], 0.02), up(inner[j], 0.02), up(inner[j], 0.09), up(inner[i], 0.09)], [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][i], C.curb);
  }
  lid(out, 'stone', inner, 0.03, detail ? C.soil : C.leaf[2]);
  if (!detail) return;
  // Rubble facing: courses of uneven flat stones that stand proud of the dark joints.
  if (detail > 1)
    for (const [f, p] of sides(low).entries()) {
      const rows = [[0.05, 0.25], [0.28, 0.49], [0.52, 0.72]];
      for (const [r, [y0, y1]] of rows.entries()) {
        const cuts = [0.02];
        for (let i = 0; cuts.at(-1) < p.length - 0.42; i++) cuts.push(cuts.at(-1) + 0.24 + 0.05 * ((i * 7 + r * 5 + f * 3) % 5));
        cuts[cuts.length - 1] = p.length - 0.02;
        for (let i = 0; i + 1 < cuts.length; i++) {
          const j = 0.02 * (((i * 5 + r * 3 + f) % 5) - 2);
          const [x0, x1] = [cuts[i] + 0.015, cuts[i + 1] - 0.015];
          const pts = [[x0, y0 + 0.02 + j / 2], [x1, y0 - j / 2 + 0.01], [x1 - 0.01, y1 + j / 2 - 0.01], [x0 + 0.01, y1 - j / 2 - 0.01]];
          quad(out, 'stone', pts.map(([x, y]) => p.at(x, y, 0.028)), [p.n[0], 0, p.n[1]], C.stones[(i * 3 + r * 2 + f) % 5]);
        }
      }
    }
  name(out, detail);
  plants(out, detail);
}
function name(out, detail) {
  const p = plane([-WIDE[0], WIDE[1]], [WIDE[0], WIDE[1]], -1);
  const text = 'INDEPENDENCE MONUMENT';
  const size = 0.235;
  if (detail < 2) {
    for (const [a0, a1] of [[0.13, 1.74], [1.86, 2.96]]) rect(out, 'trim', p, a0, a1, 0.87, 1.01, 0.04, C.letter);
    return;
  }
  const step = (c) => (c === 'I' ? 0.062 : c === ' ' ? 0.08 : c === 'M' ? 0.172 : 0.14);
  const total = [...text].reduce((s, c) => s + step(c), 0);
  let a = (p.length - total) / 2;
  for (const c of text) {
    const wide = step(c) - 0.04;
    for (const [x0, y0, x1, y1] of GLYPHS[c] ?? []) {
      const [w, h] = [(x1 - x0) * wide, (y1 - y0) * size];
      const d = Math.hypot(w, h);
      const [nx, ny] = [(-h / d) * 0.016, (w / d) * 0.016];
      const at = (k, e) => p.at(a + x0 * wide + w * k + nx * e, 0.825 + y0 * size + h * k + ny * e, 0.03);
      quad(out, 'trim', [at(0, -1), at(1, -1), at(1, 1), at(0, 1)], [p.n[0], 0, p.n[1]], C.letter);
    }
    a += step(c);
  }
}
/** Low tufts of leaves in the bed. */
function plants(out, detail) {
  const spots = [];
  const count = detail > 1 ? [9, 8] : [5, 4];
  for (let i = 0; i < count[0]; i++) for (const s of [-1, 1]) spots.push([-2.0 + (4 * i) / (count[0] - 1), s * 1.83]);
  for (let i = 1; i < count[1] - 1; i++) for (const s of [-1, 1]) spots.push([s * 1.93, -1.8 + (3.6 * i) / (count[1] - 1)]);
  for (const [k, [x, z]] of spots.entries()) {
    const n = detail > 1 ? 7 : 4;
    const [cx, cz] = [x + 0.05 * ((k % 3) - 1), z + 0.03 * (((k * 2) % 5) - 2)];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * Math.PI + k;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const r = 0.2 + 0.02 * ((i + k) % 3);
      const tip = [cx + c * r, 0.3 + 0.04 * ((i * 3 + k) % 4), cz + s * r];
      const root = [[c * 0.1, s * 0.1], [-s * 0.07, c * 0.07], [s * 0.07, -c * 0.07]].map(([p, q]) => [cx + p, 0.02, cz + q]);
      const from = [0, 1, 2].map((j) => (root[0][j] + root[1][j] + root[2][j] + tip[j]) / 4);
      for (let j = 0; j < 3; j++) tri(out, 'stone', root[j], root[(j + 1) % 3], tip, from, C.leaf[(i + k) % 3]);
    }
  }
}
function build(out, detail) {
  plinth(out, detail);
  wrap(out, detail);
  woman(out, detail);
  child(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);

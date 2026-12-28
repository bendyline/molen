import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  ledge: { slot: 'trim', graph: 'brick', roughness: 0.95 },
  rock: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trunk: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const brick = ['928e88', '9d9690', '9d9991', 'a6a095', '918e8a', '9f9790'].map(rgb);
const column = rgb('9e9080'),
  ledge = rgb('aba18f'),
  footing = rgb('aba79a');
const shadow = ['5f5c52', '696458', '656055'].map(rgb);
const foliage = ['4e6748', '546d4d', '546544', '486544', '63754f'].map(rgb);
const profile = [
  [0.55, 4.02],
  [4.67, 3.83],
  [9.2, 3.64],
  [13.51, 3.53],
  [17.53, 3.41],
  [21.28, 3.33],
  [24.71, 3.23],
  [28, 3.15],
];
const rotation = Math.PI / 6;
const vertex = (i, y, r) => [
  r * Math.cos(rotation - (i * 2 * Math.PI) / 6),
  y,
  r * Math.sin(rotation - (i * 2 * Math.PI) / 6),
];
function nicheFace(out, i, j, detail) {
  const [y, r] = profile[j],
    [Y, R] = profile[j + 1];
  const h = Y - y;
  const at = (f, t, off = 0) => {
    const base = vertex(i, y, r),
      end = vertex(i + 1, y, r);
    const top = vertex(i, Y, R),
      tip = vertex(i + 1, Y, R);
    const a = base.map((v, k) => v + (top[k] - v) * t),
      b = end.map((v, k) => v + (tip[k] - v) * t);
    const p = a.map((v, k) => v + (b[k] - v) * f);
    const ang = rotation - ((i + 0.5) * Math.PI) / 3;
    return [p[0] + Math.cos(ang) * off, p[1], p[2] + Math.sin(ang) * off];
  };
  const tint = brick[(i + 2 * j) % 6];
  if (detail === 'skyline') {
    quad4(out, 'brick', at(0, 0), at(1, 0), at(1, 1), at(0, 1), tint);
    return;
  }
  const left = 0.345,
    right = 0.655,
    low = 0.24,
    base = 0.64,
    depth = -0.46;
  quad4(out, 'brick', at(0, 0), at(1, 0), at(1, low), at(0, low), tint);
  quad4(out, 'brick', at(0, low), at(left, low), at(left, 1), at(0, 1), brick[(i + j) % 6]);
  quad4(out, 'brick', at(right, low), at(1, low), at(1, 1), at(right, 1), tint);
  const segments = detail === 'master' ? 10 : 5;
  const curve = (angle, offset) =>
    at(0.5 + (right - left) * 0.5 * Math.cos(angle), base + 0.18 * Math.sin(angle), offset);
  for (let s = 0; s < segments; s++) {
    const a = (s * Math.PI) / segments,
      b = ((s + 1) * Math.PI) / segments;
    const pa = curve(a, 0),
      pb = curve(b, 0),
      A = curve(a, depth),
      B = curve(b, depth);
    const q = at(0.5 + (right - left) * 0.5 * Math.cos(a), 1),
      p = at(0.5 + (right - left) * 0.5 * Math.cos(b), 1);
    quad4(out, 'brick', pb, pa, q, p, tint);
    quad4(out, 'ledge', pa, pb, B, A, column);
    tri(out, 'brick', at(0.5, base, depth), A, B, shadow[(j + i) % 3]);
  }
  for (const t of [left, right]) {
    const a = at(t, low),
      b = at(t, base),
      c = at(t, base, depth),
      d = at(t, low, depth);
    if (t === left) quad4(out, 'ledge', a, b, c, d, column);
    else quad4(out, 'ledge', b, a, d, c, column);
  }
  quad4(
    out,
    'brick',
    at(left, low, depth),
    at(right, low, depth),
    at(right, base, depth),
    at(left, base, depth),
    shadow[(j + 1) % 3],
  );
  quad4(
    out,
    'ledge',
    at(left, low),
    at(right, low),
    at(right, low, depth),
    at(left, low, depth),
    ledge,
  );
  if (detail === 'master') {
    for (const f of [0.08, 0.92])
      beam(out, 'ledge', at(f, 0.12, 0.021), at(f, 0.84, 0.023), h * 0.026, h * 0.024, column);
  }
}
function crownTree(out, detail) {
  const branches = [
    [[0.22, 27.05, -0.27], [0.38, 31.9, -0.17], 0.27],
    [[0.35, 29.83, -0.18], [-0.94, 32.15, -0.13], 0.16],
    [[0.38, 30.1, -0.07], [1.75, 32.29, 0.2], 0.17],
    [[-0.6, 31.2, -0.1], [-1.88, 32.4, -0.82], 0.1],
  ];
  const wood = rgb('777161');
  const settle = ([x, y, z]) => [x, 27.05 + (y - 27.05) * 0.63, z];
  for (const [a, b, w] of branches) beam(out, 'trunk', settle(a), settle(b), w, w, wood);
  const lobes = [
    [-1.56, 32.47, -0.6, 1.53],
    [-0.57, 33.3, -0.41, 1.88],
    [1.1, 33.27, 0.32, 1.7],
    [2.01, 32.4, 0.19, 1.13],
    [0.14, 32.35, 1.21, 1.45],
  ];
  for (let i = 0; i < lobes.length; i++) {
    const [x, y, z, r] = lobes[i];
    if (detail === 'skyline' && i >= 3) continue;
    sphere(
      out,
      'leaf',
      settle([x, y, z]),
      [r * 1.4, r * 0.73, r * 1.2],
      foliage[i],
      detail === 'master' ? 10 : 7,
      detail === 'master' ? 6 : 4,
    );
  }
}
function make(out, detail) {
  const plinth = [
    [-2, 4.2, 4.2],
    [0.24, 4.2, 4.2],
    [0.55, 4.05, 4.05],
  ];
  lathe(out, 'rock', [0, 0], plinth, 6, footing, { rotation });
  for (let j = 0; j < profile.length - 1; j++) {
    for (let i = 0; i < 6; i++) nicheFace(out, i, j, detail);
    const [h, r] = profile[j + 1];
    const cap = j === profile.length - 2;
    const y = h - (cap ? 0.31 : 0.29);
    lathe(
      out,
      'ledge',
      [0, 0],
      [
        [y, r + 0.03, r + 0.03],
        [y + 0.15, r + 0.215, r + 0.215],
        [h, r + 0.09, r + 0.09],
      ],
      6,
      ledge,
      { rotation, capTop: false },
    );
  }
  for (let i = 0; i < 6; i++) {
    const a = vertex(i, 28, 3.24),
      b = vertex(i + 1, 28, 3.24);
    const c = vertex(i + 1, 27.99, 1.28),
      d = vertex(i, 27.99, 1.28);
    quad4(out, 'ledge', a, b, c, d, ledge);
    quad4(out, 'brick', c, d, vertex(i, 27.42, 1.27), vertex(i + 1, 27.42, 1.27), shadow[1]);
  }
  for (let j = 0; j < 6; j++)
    tri(out, 'brick', [0, 27.42, 0], vertex(j, 27.42, 1.27), vertex(j + 1, 27.42, 1.27), shadow[0]);
  crownTree(out, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));

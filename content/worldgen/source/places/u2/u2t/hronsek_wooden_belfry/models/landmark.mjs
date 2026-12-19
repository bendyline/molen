import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};
const {
  frame: { east, south },
  footprintUV,
  gradeGrid,
} = site;
const ring = outwardRing(footprintUV);
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([u, v], y) => [u, y, v];
const subtract = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const tint = (c, f) => c.map((v) => v * f);
const shingle = rgb('5e534a'),
  timber = rgb('775d46'),
  board = rgb('58483b'),
  shadow = rgb('342a22');
const stone = rgb('a9a18b'),
  iron = rgb('4d4d43'),
  gold = rgb('b8a269'),
  bronze = rgb('736248');

function local(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), P(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), P(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, c),
  };
}
function grade(u, v) {
  const { center, values } = gradeGrid;
  const a = u + center,
    b = v + center,
    i = Math.floor(a),
    j = Math.floor(b),
    p = a - i,
    q = b - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}
function pitch(out, points, color) {
  const [a, b, c] = points;
  const along = normalize(subtract(b, a));
  const n0 = normalize(cross(along, subtract(c, a)));
  const flip = n0[1] < 0,
    n = flip ? n0.map((x) => -x) : n0,
    p = flip ? [...points].reverse() : points;
  const side = cross(n, along);
  const uv = p.map((q) => [dot(subtract(q, a), along), Math.abs(dot(subtract(q, a), side))]);
  const order = p.length === 3 ? 'addTriangle' : 'addQuad';
  out[order]('roof', 'metric:uv', p, n, uv, color);
  const under = p.map(([u, y, v]) => [u, y - 0.093, v]).reverse();
  if (under.length === 4) quad4(out, 'frame', ...under, shadow);
  else tri(out, 'frame', ...under, shadow);
}
function hipSkirt(out, low, high, y0, y1, level) {
  const square = (r) => [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ];
  const a = square(low),
    b = square(high);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    pitch(
      out,
      [at(a[i], y0), at(a[j], y0), at(b[j], y1), at(b[i], y1)],
      tint(shingle, i % 2 ? 0.94 : 1),
    );
    if (level > 0) beam(out, 'frame', at(a[i], y0), at(a[j], y0), 0.096, 0.103, shadow);
  }
}
function edgeSkirt(out, F, y, d, level, gap) {
  const e = y - d * 0.57;
  const spans = gap
    ? [
        [0, gap[0]],
        [gap[1], F.length],
      ]
    : [[0, F.length]];
  for (const [a, b] of spans) {
    pitch(out, [F.P(a, e, d), F.P(b, e, d), F.P(b, y), F.P(a, y)], shingle);
    if (level > 0)
      fbox(out, 'frame', F, a, b, e - 0.047, e + 0.005, d - 0.062, d + 0.022, tint(timber, 0.64));
  }
}

function wall(out, F, level) {
  const stairGap = F.normal[1] > 0.9 ? [0.83, 2.47] : null;
  quad4(
    out,
    'stone',
    F.P(0, grade(...F.P(0, 0).filter((_, i) => i !== 1)) - 0.14),
    F.P(F.length, grade(...F.P(F.length, 0).filter((_, i) => i !== 1)) - 0.14),
    F.P(F.length, 0.5),
    F.P(0, 0.5),
    stone,
  );
  quad4(out, 'wall', F.P(0, 0.49), F.P(F.length, 0.49), F.P(F.length, 3.91), F.P(0, 3.91), board);
  const y = [0.57, 1.6, 2.78, 3.98];
  for (const [i, t] of y.entries())
    edgeSkirt(out, F, t, i === 3 ? 0.36 : 0.29, level, t > 1.5 && t < 3 ? stairGap : null);
  if (level === 0) return;
  for (const u of [0.06, F.length * 0.5, F.length - 0.06]) {
    if (stairGap && u > stairGap[0] && u < stairGap[1]) continue;
    fbox(out, 'frame', F, u - 0.068, u + 0.068, 0.52, 3.76, 0.008, 0.113, timber);
  }
  for (let j = 1; j < y.length; j++) {
    for (let i = 0; i < 2; i++) {
      const a = (i + 0.03) * F.length * 0.5,
        b = (i + 0.94) * F.length * 0.5;
      if (stairGap && j > 1 && a < stairGap[1] && b > stairGap[0]) continue;
      const t = y[j - 1] + 0.075,
        h = y[j] - 0.21;
      beam(out, 'frame', F.P(a, t, 0.051), F.P(b, h, 0.051), 0.105, 0.116, timber);
      if (level > 1)
        beam(out, 'frame', F.P(b, t, 0.056), F.P(a, h, 0.056), 0.078, 0.087, tint(timber, 0.88));
    }
  }
}
function openArcades(out, F, level) {
  const floor = 3.92;
  const spring = 5.14,
    top = 6.32;
  const bay = F.length / 4;
  const hw = bay * 0.387;
  for (let i = 0; i < 4; i++) {
    const u = bay * (i + 0.5),
      left = bay * i,
      right = bay * (i + 1);
    const shape = roundArch(hw, level === 0 ? 2 : level === 1 ? 6 : level === 2 ? 9 : 12);
    for (const [a, b] of [
      [left, u - hw],
      [u + hw, right],
    ]) {
      fbox(out, 'frame', F, a + 0.002, b - 0.002, floor, top, -0.225, 0.095, timber, {
        bottom: true,
      });
    }
    for (let j = 0; j + 1 < shape.length; j++) {
      const [a, h] = shape[j],
        [b, k] = shape[j + 1];
      const a0 = u + a,
        b0 = u + b,
        y = spring + h,
        w = spring + k;
      quad4(
        out,
        'wall',
        F.P(a0, y, 0.073),
        F.P(b0, w, 0.073),
        F.P(b0, top, 0.073),
        F.P(a0, top, 0.073),
        board,
      );
      quad4(
        out,
        'frame',
        F.P(b0, w, -0.179),
        F.P(a0, y, -0.179),
        F.P(a0, top, -0.179),
        F.P(b0, top, -0.179),
        shadow,
      );
      quad4(
        out,
        'frame',
        F.P(b0, w, 0.073),
        F.P(a0, y, 0.073),
        F.P(a0, y, -0.179),
        F.P(b0, w, -0.179),
        timber,
      );
    }
    if (level < 2) continue;
    for (const s of [-1, 1]) {
      beam(
        out,
        'frame',
        F.P(u + s * hw, floor + 0.06, -0.11),
        F.P(u + s * (hw - 0.18), floor + 0.27, -0.14),
        0.076,
        0.086,
        tint(timber, 0.8),
      );
    }
  }
  if (level > 0) fbox(out, 'frame', F, 0, F.length, top - 0.2, top - 0.075, 0.04, 0.126, timber);
  if (level > 1)
    for (const u of [F.length * 0.23, F.length * 0.77])
      fbox(out, 'frame', F, u - 0.15, u + 0.15, 5.95, 6.057, 0.075, 0.087, shadow);
}
function stair(out, level) {
  const ul = -1.44,
    ur = 0.1,
    v0 = 2.27,
    v1 = v0 + 11 * 0.25, // Generic 0.25 m going for the eleven photographed steps.
    y = 0.53;
  const count = level === 0 ? 7 : 11;
  const rise = 1.441 / count;
  for (let i = 0; i < count; i++) {
    const t = i / count,
      r = (i + 1) / count;
    const a = v1 - (v1 - v0) * r,
      b = v1 - (v1 - v0) * t;
    abox(
      out,
      'frame',
      [ul, 0.034 + i * rise - 0.093, a],
      [ur, 0.034 + (i + 1) * rise, b],
      tint(timber, 0.74 + 0.015 * (i % 3)),
    );
  }
  const a = [ul - 0.17, 3.09, 2.21],
    b = [ur + 0.17, 3.09, 2.21],
    c = [ur + 0.17, 1.8, v1 + 0.08],
    d = [ul - 0.17, 1.8, v1 + 0.08];
  pitch(out, [d, c, b, a], shingle);
  for (const x of [ul - 0.02, ur + 0.02]) {
    beam(out, 'frame', [x, -0.032, v1], [x, 1.42, v0], 0.091, 0.149, shadow);
    beam(
      out,
      'frame',
      [x, grade(x, v1 - 0.24) - 0.09, v1 - 0.2],
      [x, 1.92, v1 - 0.2],
      0.09,
      0.087,
      timber,
    );
    if (level > 0) {
      beam(out, 'frame', [x, 1.48, v0], [x, 0.32, v1], 0.071, 0.096, timber);
      const mid = (v0 + v1) / 2 + 0.21;
      beam(
        out,
        'frame',
        [x, grade(x, mid + 0.01) - 0.13, mid],
        [x, 2.39, mid],
        0.086,
        0.091,
        timber,
      );
    }
  }
  if (level > 0) {
    const F = wallFace([ul, 2.315], [ur, 2.315]);
    fbox(out, 'frame', F, 0.21, F.length - 0.17, y + 1.0, y + 2.08, 0.02, 0.058, shadow);
    beam(out, 'frame', d, c, 0.079, 0.095, timber);
  }
}
function onion(out, level) {
  const y0 = 7.48;
  const profile =
    level === 0
      ? [
          [y0, 0.35],
          [7.95, 0.91],
          [8.39, 1.05],
          [8.99, 0.68],
          [9.32, 0.05],
        ]
      : [
          [y0, 0.31],
          [7.64, 0.48],
          [7.85, 0.77],
          [8.08, 1.01],
          [8.36, 1.05],
          [8.56, 0.99],
          [8.75, 0.87],
          [8.96, 0.68],
          [9.13, 0.41],
          [9.3, 0.065],
        ];
  const sides = level < 2 ? 8 : level === 2 ? 12 : 16;
  let distance = 0;
  for (const [j, [y, r]] of profile.entries()) {
    if (j === profile.length - 1) break;
    const [h, s] = profile[j + 1];
    const v = Math.hypot(h - y, s - r);
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * Math.PI) / sides + Math.PI / 8,
        b = ((i + 1) * 2 * Math.PI) / sides + Math.PI / 8;
      const p = (z, m, t) => [m * Math.cos(t), z, m * Math.sin(t)];
      const A = p(y, r, a),
        B = p(h, s, a),
        C = p(h, s, b),
        D = p(y, r, b);
      const n = normalize(cross(subtract(B, A), subtract(C, A)));
      const scroll = (i * (r + s) * Math.PI) / sides,
        width = ((r + s) * Math.PI) / sides;
      out.addQuad(
        'roof',
        'metric:uv',
        [A, B, C, D],
        n,
        [
          [scroll, distance],
          [scroll, distance + v],
          [scroll + width, distance + v],
          [scroll + width, distance],
        ],
        tint(shingle, 0.94 + (i % 3) * 0.03),
      );
    }
    distance += v;
  }
  if (level > 0) {
    beam(out, 'metal', [0, 9.28, 0], [0, 9.79, 0], 0.038, 0.038, iron);
    beam(out, 'metal', [0, 9.7, 0], [0, 10.24, 0], 0.042, 0.042, gold);
    beam(out, 'metal', [-0.205, 10.02, 0], [0.205, 10.02, 0], 0.036, 0.039, gold);
  }
}
function bells(out, level) {
  const bays =
    level === 0
      ? [[0, 0, 0.35]]
      : [
          [-0.93, 0.39, 0.32],
          [0.04, -0.49, 0.36],
          [0.9, 0.56, 0.26],
        ];
  for (const [u, z, r] of bays) {
    lathe(
      out,
      'metal',
      [u, z],
      [
        [4.4, r, r],
        [4.47, r * 0.97, r * 0.97],
        [4.68, r * 0.72, r * 0.72],
        [4.89, r * 0.6, r * 0.6],
        [4.92, r * 0.24, r * 0.24],
      ],
      level > 1 ? 12 : 6,
      bronze,
    );
    if (level > 1) beam(out, 'metal', [u, 4.89, z], [u, 5.54, z], 0.054, 0.055, iron);
  }
  if (level > 0) beam(out, 'frame', [-2.25, 5.56, 0], [2.27, 5.56, 0], 0.13, 0.17, timber);
}
function build(out, level) {
  const o = local(out);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    wall(o, F, level);
    openArcades(o, F, level);
  }
  hipSkirt(o, 2.61, 0.59, 6.27, 7.55, level);
  abox(o, 'frame', [-0.595, 7.29, -0.595], [0.595, 7.55, 0.595], shadow);
  onion(o, level);
  bells(o, level);
  stair(o, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;

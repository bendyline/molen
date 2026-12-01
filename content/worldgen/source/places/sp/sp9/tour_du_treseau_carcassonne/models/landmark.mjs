import { createRequire } from 'node:module';
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const requireWorldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = requireWorldgen('earcut');
const { axis, front, shape } = site;
const { outlineUv, ground, foundation, shell, gable, roof } = shape;
const X = ([u, v]) => [axis[0] * u + front[0] * v, axis[1] * u + front[1] * v];
const P = (u, y, v) => {
  const [x, z] = X([u, v]);
  return [x, y, z];
};
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};
const tones = ['ae9e80', 'ac9c81', 'b09f83', 'b2a186', 'ae9e84', 'ab9a7e', 'b39f81'].map(rgb);
const cap = rgb('b3a186'),
  base = rgb('99886d'),
  tile = rgb('ae795b'),
  ridge = rgb('aa775c');
const dim = rgb('8f8068'),
  stone = rgb('b9a88a'),
  dark = rgb('362f2d'),
  wood = rgb('594837');
function face(out, slot, ps, color, desired) {
  const [a, b, c] = ps;
  const n = [
    (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
    (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
  ];
  const yes = n.reduce((d, q, i) => d + q * desired[i], 0) > 0;
  if (ps.length === 3) tri(out, slot, a, ...(yes ? [b, c] : [c, b]), color);
  else quad4(out, slot, a, ...(yes ? [b, c, ps[3]] : [ps[3], c, b]), color);
}
function plane(out, F, lo, hi, y0, y1, d, slot, color) {
  if (hi - lo < 1e-5 || y1 - y0 < 1e-5) return;
  quad4(out, slot, F.P(lo, y0, d), F.P(hi, y0, d), F.P(hi, y1, d), F.P(lo, y1, d), color);
}
function opening(out, F, extent, window, level, color) {
  const [lo, hi, y0, y1] = extent;
  const { u, w, height, sill, leaf } = window;
  const a = u - w * 0.5,
    b = u + w * 0.5,
    apex = sill + height,
    d = leaf ? -0.24 : -0.154;
  const shape = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, height - w * 0.36],
    [0.236, height - w * 0.078],
    [0, height],
    [-0.236, height - w * 0.078],
    [-0.5, height - w * 0.36],
  ].map(([x, y]) => [u + x * w, sill + y]);
  plane(out, F, lo, a, y0, y1, 0, 'stone', color);
  plane(out, F, b, hi, y0, y1, 0, 'stone', color);
  plane(out, F, a, b, y0, sill, 0, 'stone', color);
  plane(out, F, a, b, apex, y1, 0, 'stone', color);
  for (const [i, [x, y]] of shape.slice(2, 6).entries()) {
    const [x1, y1] = shape[i + 3];
    const corners = [F.P(x, y), F.P(x1, y1), F.P(x1, apex)];
    if (Math.abs(y1 - apex) > 1e-7) corners.push(F.P(x, apex));
    else corners[2] = F.P(x, apex);
    if (Math.abs(y - apex) < 1e-7 && corners.length === 4) corners.pop();
    face(out, 'stone', corners, color, [F.normal[0], 0, F.normal[1]]);
  }
  for (let i = 1; i + 1 < shape.length; i++) {
    const rim = [shape[0], shape[i], shape[i + 1]];
    tri(out, leaf ? 'wood' : 'shade', ...rim.map(([s, h]) => F.P(s, h, d)), leaf ? wood : dark);
  }
  for (const [i, [x, y]] of shape.entries()) {
    const [x1, y1] = shape[(i + 1) % shape.length];
    quad4(
      out,
      'ashlar',
      F.P(x, y),
      F.P(x1, y1),
      F.P(x1, y1, d),
      F.P(x, y, d),
      i === 0 ? stone : dim,
    );
    if (level < 2) continue;
    const n = [y1 - y, x - x1],
      k = 0.095 / Math.hypot(...n);
    quad4(
      out,
      'ashlar',
      F.P(x, y, 0.011),
      F.P(x1, y1, 0.011),
      F.P(x1 + n[0] * k, y1 + n[1] * k, 0.011),
      F.P(x + n[0] * k, y + n[1] * k, 0.011),
      i === 0 ? stone : cap,
    );
  }
}
const rearEdge = ([a, b]) => a[1] < -8 && b[1] < -8;
function wall(out, F, a, b, index, level) {
  const color = tones[(index * 3) % tones.length];
  const foot0 = a[2] + 0.312,
    foot1 = b[2] + 0.312;
  const footMax = Math.max(...ground) + 0.621;
  quad4(
    out,
    'base',
    F.P(0, foundation),
    F.P(F.length, foundation),
    F.P(F.length, foot1),
    F.P(0, foot0),
    base,
  );
  quad4(
    out,
    'stone',
    F.P(0, foot0),
    F.P(F.length, foot1),
    F.P(F.length, footMax),
    F.P(0, footMax),
    color,
  );
  const rear = rearEdge([a, b]);
  const midpoint = (a[1] + b[1]) * 0.5;
  const windows = [];
  if (rear && level > 0) {
    const u = F.length * 0.511;
    windows.push(
      { u, w: 1.46, sill: 2.411, height: 2.733, leaf: true },
      { u: u - 2.807, w: 1.061, sill: 9.617, height: 2.03 },
      { u: u + 2.163, w: 1.173, sill: 14.389, height: 2.575 },
      { u: u + 0.687, w: 1.051, sill: 17.889, height: 2.125 },
    );
  } else if (level > 0 && midpoint > 2.5 && F.length > 1.32 && index % 3 === 1) {
    const u = F.length * 0.53;
    windows.push(
      { u, w: 0.627, sill: 9.11 + (index % 4) * 0.889, height: 1.532 },
      { u: u - 0.086, w: 0.729, sill: 17.16 + (index % 4) * 0.295, height: 1.711 },
    );
  }
  let y = footMax;
  for (const [i, w] of windows.entries()) {
    const upper = i + 1 === windows.length ? shell.course : w.sill + w.height + 0.145;
    opening(out, F, [0, F.length, y, upper], w, level, color);
    y = upper;
  }
  plane(out, F, 0, F.length, y, shell.course, 0, 'stone', color);
  plane(out, F, 0, F.length, shell.course, shell.walk, 0, 'ashlar', cap);
  if (rear) return;
  const degree = (a[1] + b[1]) * 0.5;
  if (degree < -2.5) return;
  plane(out, F, 0, F.length, shell.walk, shell.parapet, 0, 'ashlar', cap);
  if (F.length > 0.6) {
    fbox(
      out,
      'ashlar',
      F,
      0,
      F.length,
      shell.course - 0.108,
      shell.course + 0.054,
      -0.06,
      0.127,
      dim,
      { bottom: true },
    );
    const count = F.length > 2.48 ? 2 : 1;
    const size = F.length / count;
    for (let i = 0; i < count; i++) {
      fbox(
        out,
        'ashlar',
        F,
        (i + 0.08) * size,
        (i + 0.746) * size,
        shell.parapet - 0.035,
        shell.parapet + 0.647,
        -0.457,
        0,
        stone,
      );
      if (level > 1)
        plane(
          out,
          F,
          (i + 0.315) * size,
          (i + 0.388) * size,
          shell.walk + 0.229,
          shell.walk + 0.399,
          0.012,
          'shade',
          dark,
        );
    }
  }
}
function topDeck(out, ring) {
  const rs = ring.map(X),
    is = earcut(rs.flat());
  for (let i = 0; i < is.length; i += 3) {
    face(
      out,
      'stone',
      is.slice(i, i + 3).map((j) => [rs[j][0], shell.walk, rs[j][1]]),
      cap,
      [0, 1, 0],
    );
  }
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if ((a[1] + b[1]) * 0.5 < -2.5) continue;
    const [p, q] = [a, b].map(([u, v]) => [u * 0.94, v * 0.94]);
    const inward = P(-(a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2);
    face(
      out,
      'ashlar',
      [
        P(p[0], shell.walk, p[1]),
        P(q[0], shell.walk, q[1]),
        P(q[0], shell.parapet, q[1]),
        P(p[0], shell.parapet, p[1]),
      ],
      cap,
      inward,
    );
    face(
      out,
      'ashlar',
      [
        P(a[0], shell.parapet, a[1]),
        P(b[0], shell.parapet, b[1]),
        P(q[0], shell.parapet, q[1]),
        P(p[0], shell.parapet, p[1]),
      ],
      cap,
      [0, 1, 0],
    );
  }
}
function hip(out, level) {
  const { eaves, ridge: top, half, frontHalf, rearV, hipV, ridgeV } = roof;
  const A = P(-half, eaves, rearV),
    B = P(half, eaves, rearV),
    C = P(frontHalf, eaves, hipV),
    D = P(-frontHalf, eaves, hipV);
  const M = P(0.155, top, rearV),
    N = P(0.155, top, ridgeV);
  face(out, 'tile', [A, D, N, M], tile, [0, 1, 0]);
  face(out, 'tile', [B, C, N, M], rgb('a7795c'), [0, 1, 0]);
  face(out, 'tile', [D, C, N], rgb('ab795b'), [0, 1, 0]);
  face(out, 'tile', [A, B, C, D], dim, [0, -1, 0]);
  if (level > 1) {
    const [x, y, z] = N;
    abox(
      out,
      'metal',
      [x - 0.05, y - 0.112, z - 0.052],
      [x + 0.05, y + 1.342, z + 0.052],
      rgb('615f54'),
    );
    const d = 0.074;
    const L = P(0.155 - d, top - 0.077, rearV),
      R = P(0.155 + d, top - 0.077, rearV);
    const U = P(0.155 - d, top - 0.077, ridgeV),
      V = P(0.155 + d, top - 0.077, ridgeV);
    face(out, 'tile', [L, U, N, M], ridge, [0, 1, 0]);
    face(out, 'tile', [R, V, N, M], ridge, [0, 1, 0]);
  }
}
function cityGable(out, level) {
  const { u0, u1, v, base: bottom, pinnacle, ridge: rise } = gable;
  const F = wallFace(X([u1, v]), X([u0, v]));
  const W = u1 - u0;
  const silhouette = [
    [0, 0.82, pinnacle],
    [0.82, 1.437, pinnacle - 0.68],
    [1.437, 2.381, pinnacle + 0.036],
    [2.381, 3.637, rise - 4.51],
    [3.637, 4.547, rise - 3.053],
    [4.547, 5.623, rise - 1.904],
    [5.623, 6.709, rise - 0.968],
    [6.709, 8.329, rise + 0.151],
    [8.329, 9.417, rise - 0.892],
    [9.417, 10.55, rise - 1.811],
    [10.55, 11.69, rise - 3.092],
    [11.69, W - 2.417, rise - 4.391],
    [W - 2.417, W - 1.351, pinnacle - 0.197],
    [W - 1.351, W - 0.75, pinnacle - 0.897],
    [W - 0.75, W, pinnacle - 0.148],
  ];
  for (const [i, [l, r, y]] of silhouette.entries())
    fbox(out, 'stone', F, l, r, bottom, y, -gable.depth, 0, tones[(i + 3) % tones.length]);
  if (level > 0) {
    for (const u of [1.142, W - 1.19]) {
      plane(
        out,
        F,
        u - 0.098,
        u + 0.098,
        shell.walk + 3.172,
        pinnacle - 1.778,
        0.014,
        'shade',
        dark,
      );
      if (level > 1)
        fbox(
          out,
          'ashlar',
          F,
          u - 0.189,
          u + 0.195,
          shell.walk + 3.088,
          shell.walk + 3.214,
          -0.036,
          0.048,
          cap,
        );
    }
  }
}
const rawRing = outwardRing(outlineUv.map((p, i) => [...p, ground[i]]));
function build(out, level) {
  const ring = level === 0 ? rawRing.filter((p, i) => p[1] < -1.8 || i % 2 === 0) : rawRing;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    wall(out, wallFace(X(a), X(b)), a, b, i, level);
  }
  topDeck(out, ring);
  hip(out, level);
  cityGable(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

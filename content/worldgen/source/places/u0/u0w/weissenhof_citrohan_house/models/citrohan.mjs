import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  concrete: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  wood: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.89 },
};
const c = {
  white: rgb('eee8de'),
  west: rgb('d9c8bd'),
  cream: rgb('f4efe5'),
  terracotta: rgb('825745'),
  gray: rgb('687e81'),
  ink: rgb('535650'),
  frame: rgb('654e40'),
  glass: rgb('748b93'),
  lightGlass: rgb('91a2a4'),
  floor: rgb('adafa8'),
  soffit: rgb('cccac0'),
  door: rgb('77604d'),
};
const { u, v } = site.axes;
const world = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, points, n, uv, color) {
    out.addQuad(slot, ref, points.map(world), world(n), uv, color);
  },
  addTriangle(slot, ref, points, n, uv, color) {
    out.addTriangle(slot, ref, points.map(world), world(n), uv, color);
  },
});
const L = -3.344,
  R = 3.344,
  N = -5.652,
  S = 5.652,
  plinth = 2.46,
  terrace = 7.97,
  apex = 10.26;
const south = wallFace([L, S], [R, S]),
  north = wallFace([R, N], [L, N]);
const east = wallFace([R, S], [R, N]),
  west = wallFace([L, N], [L, S]);
function face(out, slot, f, a, b, y, Y, d, palette) {
  if (b - a < 0.004 || Y - y < 0.004) return;
  const vertices = [f.P(a, y, d), f.P(b, y, d), f.P(b, Y, d), f.P(a, Y, d)];
  if (slot === 'glass')
    out.addQuad(
      slot,
      'metric:uv',
      vertices,
      [f.normal[0], 0, f.normal[1]],
      [
        [0.19, 0.23],
        [0.81, 0.23],
        [0.81, 0.81],
        [0.19, 0.81],
      ],
      palette,
    );
  else quad4(out, slot, ...vertices, palette);
}
function window(out, f, a, b, y, Y, detail, cols, split) {
  const d = -0.135,
    w = (b - a) / cols;
  face(out, 'metal', f, a, b, y, Y, d - 0.036, c.frame);
  for (let i = 0; i < cols; i++) {
    const x = a + i * w,
      X = x + w;
    if (split) {
      const h = y + (Y - y) * 0.48;
      face(
        out,
        'glass',
        f,
        x + 0.042,
        X - 0.042,
        y + 0.045,
        h - 0.025,
        d,
        i % 3 === 1 ? c.lightGlass : c.glass,
      );
      face(
        out,
        'glass',
        f,
        x + 0.042,
        X - 0.042,
        h + 0.025,
        Y - 0.048,
        d,
        i % 3 === 2 ? c.lightGlass : c.glass,
      );
    } else
      face(
        out,
        'glass',
        f,
        x + 0.04,
        X - 0.04,
        y + 0.041,
        Y - 0.045,
        d,
        i % 2 ? c.lightGlass : c.glass,
      );
    if (detail >= 2 && i > 0)
      fbox(out, 'metal', f, x - 0.023, x + 0.026, y, Y, d - 0.014, d + 0.016, c.frame);
  }
  if (detail === 0) return;
  for (const [x, X] of [
    [a, a + 0.046],
    [b - 0.046, b],
  ])
    fbox(out, 'wall', f, x, X, y, Y, d - 0.014, 0, c.soffit);
  for (const h of [y, Y - 0.047]) fbox(out, 'wall', f, a, b, h, h + 0.047, d - 0.02, 0, c.soffit);
}
function facade(out, f, y, Y, openings, detail, shade) {
  let lastY = y;
  for (const [bottom, top, bays] of openings) {
    face(out, 'wall', f, 0, f.length, lastY, bottom, 0, shade);
    let left = 0;
    for (const [a, b, cols, split = false] of bays) {
      face(out, 'wall', f, left, a, bottom, top, 0, shade);
      window(out, f, a, b, bottom, top, detail, cols, split);
      left = b;
    }
    face(out, 'wall', f, left, f.length, bottom, top, 0, shade);
    lastY = top;
  }
  face(out, 'wall', f, 0, f.length, lastY, Y, 0, shade);
}
function pole(out, slot, x, z, lo, hi, r, n, shade) {
  for (let k = 0; k < n; k++) {
    const a = (-2 * Math.PI * k) / n,
      b = (-2 * Math.PI * (k + 1)) / n;
    const A = x + Math.cos(a) * r,
      B = x + Math.cos(b) * r,
      Z = z + Math.sin(a) * r,
      ZZ = z + Math.sin(b) * r;
    quad4(out, slot, [A, lo, Z], [B, lo, ZZ], [B, hi, ZZ], [A, hi, Z], shade);
  }
}
function railing(out, f, a, b, y, detail) {
  const n = detail === 0 ? 2 : detail === 1 ? 4 : Math.ceil((b - a) / 0.9);
  const bars = detail < 2 ? [0.3, 0.83] : [0.12, 0.29, 0.47, 0.64, 0.82];
  for (const level of bars)
    if (detail === 0) face(out, 'metal', f, a, b, y + level, y + level + 0.04, 0, c.ink);
    else fbox(out, 'metal', f, a, b, y + level, y + level + 0.028, -0.012, 0.015, c.ink);
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    if (detail === 0) face(out, 'metal', f, x - 0.02, x + 0.02, y, y + 0.85, 0, c.ink);
    else fbox(out, 'metal', f, x - 0.015, x + 0.015, y, y + 0.85, -0.014, 0.016, c.ink);
  }
}
function base(out, detail) {
  // The southern edge sits lower than the hedge-side entry. Both slabs meet the archive grade.
  abox(out, 'concrete', [L + 0.07, -0.82, 2.46], [R - 0.08, -0.37, S - 0.02], c.floor);
  abox(out, 'concrete', [L + 0.07, -0.31, N + 0.02], [R - 0.08, 0.052, 2.46], c.floor);
  abox(out, 'concrete', [L, plinth - 0.23, N], [R, plinth, S], c.soffit);
  const w = wallFace([-2.54, -4.67], [-2.54, 3.24]);
  facade(out, w, -0.45, plinth - 0.23, [[0.38, 1.79, [[2.73, 3.57, 1]]]], detail, c.terracotta);
  const e = wallFace([1.94, 3.24], [1.94, -4.67]);
  facade(out, e, -0.46, plinth - 0.23, [[0.5, 1.66, [[2.83, 4.84, 4]]]], detail, c.gray);
  face(
    out,
    'wall',
    wallFace([1.94, -4.67], [-2.54, -4.67]),
    0,
    4.48,
    -0.33,
    plinth - 0.23,
    0,
    c.gray,
  );
  const curve = detail === 0 ? 4 : detail === 1 ? 7 : detail === 2 ? 10 : 14;
  // The base's brown hall terminates in the photographed curved face below the tall bay.
  const center = -0.3,
    r = 2.24,
    z = 3.24;
  for (let i = 0; i < curve; i++) {
    const a = Math.PI * (1 - i / curve),
      b = Math.PI * (1 - (i + 1) / curve);
    const f = wallFace(
      [center + r * Math.cos(a), z + 0.94 * Math.sin(a)],
      [center + r * Math.cos(b), z + 0.94 * Math.sin(b)],
    );
    const windows = i >= Math.floor(curve * 0.2) && i < Math.ceil(curve * 0.68);
    facade(
      out,
      f,
      -0.43,
      plinth - 0.23,
      windows ? [[0.58, 1.62, [[0.008, f.length - 0.008, 1]]]] : [],
      detail,
      c.terracotta,
    );
  }
  const posts = [
    [-2.8, 5.03],
    [2.87, 5.03],
    [2.87, 1.55],
    [2.87, -1.38],
    [2.87, -4.87],
    [-2.8, -4.87],
  ];
  for (const [x, z] of posts)
    pole(
      out,
      'metal',
      x,
      z,
      -0.67,
      plinth - 0.212,
      0.104,
      detail === 0 ? 4 : detail === 1 ? 6 : detail === 2 ? 8 : 12,
      c.gray,
    );
  const entry = wallFace([-2.53, 3.49], [-1.67, 3.49]);
  fbox(out, 'wood', entry, 0.1, 0.83, -0.4, 1.88, -0.081, -0.012, c.door);
  if (detail > 1) fbox(out, 'metal', entry, 0.67, 0.76, 0.67, 0.72, -0.011, 0.024, c.ink);
}
function shell(out, detail) {
  facade(
    out,
    south,
    plinth,
    terrace,
    [
      [
        2.7,
        4.67,
        [
          [0.38, 1.22, 1],
          [1.69, 6.25, 3, true],
        ],
      ],
      [5.01, 7.01, [[1.69, 6.25, 3, true]]],
    ],
    detail,
    c.white,
  );
  facade(
    out,
    north,
    plinth,
    apex,
    [
      [2.83, 4.18, [[0.7, 6.25, 4]]],
      [5.28, 6.64, [[0.7, 6.25, 4]]],
      [7.95, 9.21, [[0.7, 6.25, 4]]],
    ],
    detail,
    c.white,
  );
  facade(
    out,
    east,
    plinth,
    7.94,
    [
      [3.01, 4.06, [[6.16, 8.42, 2]]],
      [5.4, 6.44, [[6.16, 8.42, 2]]],
    ],
    detail,
    c.cream,
  );
  facade(
    out,
    west,
    plinth,
    apex,
    [
      [3.01, 4.09, [[2.45, 4.85, 2]]],
      [5.49, 5.8, [[2.83, 3.095, 1]]],
    ],
    detail,
    c.west,
  );
  // The recessed southwest balcony has a short opaque cheek and an open horizontal guard.
  abox(out, 'concrete', [L + 0.2, 2.67, S - 0.19], [-1.94, 2.83, S + 0.74], c.soffit);
  abox(out, 'wall', [L + 0.2, 2.82, S + 0.68], [-1.94, 4.03, S + 0.77], c.white);
  const side = wallFace([-1.94, S + 0.73], [-1.94, S + 0.025]);
  if (detail > 0) railing(out, side, 0.025, 0.68, 2.92, detail);
}
function roof(out, detail) {
  abox(out, 'concrete', [L, terrace - 0.28, -0.29], [R, apex - 0.05, -0.05], c.soffit, {
    bottom: false,
  });
  abox(out, 'concrete', [L + 0.14, terrace - 0.14, -0.11], [R - 0.12, terrace, S - 0.13], c.floor);
  abox(out, 'concrete', [L, apex - 0.19, N], [R, apex, -0.13], c.white);
  abox(out, 'wall', [L, apex - 0.36, S - 0.32], [R, apex, S], c.white);
  abox(out, 'wall', [R - 0.25, apex - 0.36, -0.17], [R, apex, S - 0.31], c.white);
  abox(out, 'wall', [R - 0.23, terrace, -0.15], [R, terrace + 0.31, S], c.white);
  abox(out, 'wall', [L, terrace, S - 0.18], [R, terrace + 0.39, S], c.white);
  const high = wallFace([R, S], [R, -0.12]);
  railing(out, high, 0.08, high.length - 0.04, terrace + 0.3, detail);
  railing(out, south, 0.17, south.length - 0.16, terrace + 0.39, detail);
  const end = wallFace([R, -0.15], [R, N]);
  facade(out, end, 7.94, apex, [[8.47, 9.63, [[0.51, 2.76, 2]]]], detail, c.cream);
  if (detail >= 1) {
    pole(out, 'metal', 2.88, 5.35, terrace + 0.21, apex - 0.35, 0.057, detail === 1 ? 5 : 8, c.ink);
    abox(out, 'concrete', [0.71, terrace, 0.96], [1.06, apex - 0.24, 1.33], c.soffit);
    if (detail >= 2) abox(out, 'metal', [0.68, apex - 0.25, 0.93], [1.09, apex - 0.2, 1.36], c.ink);
  }
  if (detail === 3) {
    const tiles = wallFace([R - 0.28, -0.01], [L + 0.29, -0.01]);
    for (const x of [-2.28, -1.06, 0.16, 1.38, 2.6]) {
      abox(
        out,
        'concrete',
        [x, terrace + 0.001, 0.13],
        [x + 0.014, terrace + 0.005, S - 0.2],
        c.soffit,
        { bottom: false },
      );
    }
    for (const z of [1.15, 2.39, 3.62, 4.84]) {
      abox(
        out,
        'concrete',
        [L + 0.24, terrace + 0.002, z],
        [R - 0.24, terrace + 0.006, z + 0.014],
        c.soffit,
        { bottom: false },
      );
    }
    fbox(out, 'metal', tiles, 1.75, 2.53, terrace + 0.018, terrace + 0.06, -0.012, 0.022, c.gray);
  }
}
function build(out, detail) {
  const mesh = rotate(out);
  base(mesh, detail);
  shell(mesh, detail);
  roof(mesh, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
});
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = buildCloseup;

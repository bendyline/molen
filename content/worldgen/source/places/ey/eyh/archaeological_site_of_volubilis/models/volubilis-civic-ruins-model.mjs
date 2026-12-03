import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  rough: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.99 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
};
const C = {
  stone: rgb('ae9e81'),
  rough: rgb('ac9a79'),
  aged: rgb('8e8068'),
  pale: rgb('b6a58a'),
  trim: rgb('a89779'),
  base: rgb('aa9a7e'),
  voussoirs: ['b7a485', 'b09e82', 'b8a98b', 'ad9a7c', 'a6957c'].map(rgb),
};
const lerp = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const box = (out, slot, F, [a, b, c, d], y, Y, color, options) =>
  fbox(out, slot, F, a, b, y, Y, c, d, color, options);
const centerFrame = (part) => facade(part.origin, part.axis);

function portal(
  out,
  F,
  center,
  radius,
  spring,
  top,
  left,
  right,
  front,
  back,
  base,
  level,
  { ringWidth = 0 } = {},
) {
  if (center - radius - left > 0.02)
    box(out, 'stone', F, [left, center - radius, back, front], base, top, C.stone);
  if (right - center - radius > 0.02)
    box(out, 'stone', F, [center + radius, right, back, front], base, top, C.stone);
  const n = [3, 6, 10, 14][level];
  const points = roundArch(radius, n).map(([x, y]) => [center + x, spring + y]);
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1],
      [b, Y] = points[i];
    quad4(
      out,
      'stone',
      F.P(a, y, front),
      F.P(b, Y, front),
      F.P(b, top, front),
      F.P(a, top, front),
      C.stone,
    );
    quad4(
      out,
      'stone',
      F.P(b, Y, back),
      F.P(a, y, back),
      F.P(a, top, back),
      F.P(b, top, back),
      C.stone,
    );
    quad4(
      out,
      'rough',
      F.P(b, Y, front),
      F.P(a, y, front),
      F.P(a, y, back),
      F.P(b, Y, back),
      C.aged,
    );
    if (level >= 2 && ringWidth > 0) {
      const A = ((a - center) * (radius + ringWidth)) / radius + center;
      const B = ((b - center) * (radius + ringWidth)) / radius + center;
      const H = ((y - spring) * (radius + ringWidth)) / radius + spring;
      const K = ((Y - spring) * (radius + ringWidth)) / radius + spring;
      const d = front + 0.039,
        c = back - 0.038;
      const color = C.voussoirs[i % C.voussoirs.length];
      quad4(out, 'trim', F.P(a, y, d), F.P(b, Y, d), F.P(B, K, d), F.P(A, H, d), color);
      quad4(out, 'trim', F.P(b, Y, c), F.P(a, y, c), F.P(A, H, c), F.P(B, K, c), color);
    }
  }
  quad4(
    out,
    'stone',
    F.P(center - radius, top, front),
    F.P(center + radius, top, front),
    F.P(center + radius, top, back),
    F.P(center - radius, top, back),
    C.stone,
  );
}

function column(out, F, u, v, g, h, r, level, { flank = false } = {}) {
  const p = xz(F.P(u, 0, v)),
    cap = flank ? r * 1.35 : r * 1.52;
  const high = g + h,
    collar = Math.min(1, h / 1.7);
  const f = facade(p, F.along);
  if (level === 0) {
    lathe(
      out,
      'trim',
      p,
      [
        [g, r * 1.2, r * 1.2],
        [high - 0.19 * collar, r * 0.86, r * 0.86],
      ],
      6,
      C.pale,
    );
    box(out, 'trim', f, [-cap, cap, -cap, cap], high - 0.21 * collar, high, C.trim);
    return;
  }
  const radii = [0, 9, 13, 20][level];
  const start = g + 0.49 * collar,
    end = high - 0.42 * collar;
  lathe(
    out,
    'trim',
    p,
    [
      [g, r * 1.5, r * 1.5],
      [g + 0.17 * collar, r * 1.64, r * 1.64],
      [g + 0.34 * collar, r * 1.25, r * 1.25],
      [start, r, r],
      [end, r * 0.8, r * 0.8],
      [high - 0.22 * collar, cap, cap],
    ],
    radii,
    C.pale,
  );
  box(out, 'trim', f, [-cap, cap, -cap, cap], high - 0.23 * collar, high, C.trim);
  if (level >= 2 && h > 1.65) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        x = Math.cos(a) * r * 1.08,
        z = Math.sin(a) * r * 1.08;
      box(
        out,
        'trim',
        f,
        [x - 0.076, x + 0.076, z - 0.076, z + 0.076],
        high - 0.43,
        high - 0.2,
        C.voussoirs[i % 5],
      );
    }
  }
}

function arch(out, level) {
  const p = site.arch,
    F = centerFrame(p);
  const [a, b, c, d] = p.bounds,
    width = b - a,
    middle = (a + b) * 0.5;
  const g = p.grade,
    front = d - 0.08,
    back = c + 0.08,
    radius = width * 0.143,
    spring = g + 4.11,
    top = g + 8.35;
  portal(
    out,
    F,
    middle,
    radius,
    spring,
    top,
    a + 0.18,
    b - 0.18,
    front,
    back,
    p.foundation,
    level,
    { ringWidth: 0.38 },
  );
  for (const side of [-1, 1]) {
    const [l, r] = [middle + side * (width * 0.5 - 0.07), middle + side * (radius + 0.19)].sort(
      (A, B) => A - B,
    );
    box(out, 'base', F, [l, r, back - 0.07, front + 0.07], p.foundation, g + 0.58, C.base);
    box(out, 'trim', F, [l, r, back - 0.05, front + 0.05], g + 7.89, g + 8.39, C.trim);
    if (level === 0) continue;
    for (const face of [front + 0.08, back - 0.06]) {
      for (const k of [0.178, 0.38]) {
        const u = middle + side * width * k;
        const h = k > 0.3 ? 7.08 : 6.81;
        column(out, F, u, face, g + 0.77, h, 0.23, level, { flank: true });
        box(
          out,
          'base',
          F,
          [u - 0.39, u + 0.39, face - 0.27, face + 0.27],
          g + 0.51,
          g + 1.04,
          C.base,
        );
      }
      const u = middle + side * width * 0.255,
        f = wallFace(xz(F.P(u - 0.8, 0, face)), xz(F.P(u + 0.8, 0, face)));
      const U = f.length * 0.5,
        y = g + 1.39,
        Y = g + 3.68,
        z = face > 0 ? 0.115 : -0.122;
      box(out, 'rough', f, [U - 0.53, U + 0.53, Math.min(z, 0), Math.max(z, 0)], y, Y, C.aged);
      const point = (u, y) => f.P(U + u, y, z * 1.02);
      tri(out, 'trim', point(-0.7, Y), point(0.7, Y), point(0, Y + 0.58), C.trim);
      tri(out, 'trim', point(0.7, Y), point(-0.7, Y), point(0, Y + 0.58), C.trim);
    }
  }
  box(
    out,
    'trim',
    F,
    [middle - 3.36, middle + 3.36, back - 0.08, front + 0.08],
    g + 8.32,
    g + 8.61,
    C.trim,
  );
  box(
    out,
    'stone',
    F,
    [middle - 3.15, middle + 3.15, back + 0.25, front - 0.24],
    g + 8.59,
    g + 9.82,
    C.stone,
  );
  if (level >= 2)
    for (const v of [back + 0.21, front - 0.2]) {
      for (let i = 0; i < 4; i++) {
        const u = middle - 2.76 + i * 1.84;
        box(out, 'trim', F, [u - 0.74, u + 0.74, v - 0.043, v + 0.044], g + 8.79, g + 9.47, C.pale);
      }
    }
}

function lowWall(out, points, height, width, level) {
  for (let i = 1; i < points.length; i++) {
    const [a, b, g] = points[i - 1],
      [c, d, G] = points[i],
      F = wallFace([a, b], [c, d]);
    if (F.length < 0.07) continue;
    const y = g + height + (i % 3) * 0.071,
      Y = G + height + ((i + 1) % 3) * 0.071;
    quad4(
      out,
      'rough',
      F.P(0, g - 0.31, width),
      F.P(F.length, G - 0.31, width),
      F.P(F.length, Y, width),
      F.P(0, y, width),
      C.rough,
    );
    quad4(
      out,
      'rough',
      F.P(F.length, G - 0.31, -width),
      F.P(0, g - 0.31, -width),
      F.P(0, y, -width),
      F.P(F.length, Y, -width),
      C.rough,
    );
    quad4(
      out,
      'rough',
      F.P(0, y, width),
      F.P(F.length, Y, width),
      F.P(F.length, Y, -width),
      F.P(0, y, -width),
      C.base,
    );
    quad4(
      out,
      'rough',
      F.P(0, g - 0.31, -width),
      F.P(0, g - 0.31, width),
      F.P(0, y, width),
      F.P(0, y, -width),
      C.aged,
    );
    if (level >= 2)
      quad4(
        out,
        'rough',
        F.P(F.length, G - 0.31, width),
        F.P(F.length, G - 0.31, -width),
        F.P(F.length, Y, -width),
        F.P(F.length, Y, width),
        C.aged,
      );
  }
}

function basilica(out, level) {
  const p = site.basilica,
    F = centerFrame(p),
    g = p.grade;
  const count = 8,
    pitch = (p.east - 3.38) / count,
    start = 1.69;
  const base = g + 0.47,
    spring = g + 4.26,
    top = g + 6.72;
  for (let i = 0; i < count; i++) {
    const u = start + pitch * i;
    portal(
      out,
      F,
      u + pitch * 0.5,
      pitch * 0.365,
      spring,
      top,
      u,
      u + pitch,
      0.58,
      -0.65,
      p.foundation,
      level,
      { ringWidth: 0.19 },
    );
  }
  for (const u of [0.85, p.east - 0.85]) {
    box(
      out,
      'stone',
      F,
      [u - 0.75, u + 0.75, -0.76, 0.84],
      p.foundation,
      g + (u < 2 ? 7.27 : 8.51),
      C.stone,
    );
    box(out, 'trim', F, [u - 0.79, u + 0.79, -0.83, 0.91], top - 0.09, top + 0.23, C.trim);
  }
  for (const [i, wall] of p.sideWalls.entries()) {
    const h = [1.16, 1.58, 0.91][i];
    lowWall(
      out,
      wall.map(([x, z]) => [x, z, g]),
      h,
      0.41,
      level,
    );
  }
  const W = p.westV;
  column(out, F, 2.34, W - 1.55, base, 5.35, 0.36, level);
  column(out, F, 5.64, W - 1.58, base, 5.14, 0.34, level);
  if (level >= 1) {
    for (const [u, h] of [
      [11.26, 2.02],
      [15.07, 0.87],
      [21.38, 1.52],
      [25.22, 2.26],
    ])
      column(out, F, u, W - 1.58, base, h, 0.28, level, { flank: true });
  }
}

function capitol(out, level) {
  const p = site.capitol,
    F = centerFrame(p),
    g = p.grade;
  const [a, b, c, d] = p.bounds,
    w = b - a,
    top = g + 1.63;
  box(out, 'base', F, [a, b, c + 0.71, d], p.foundation, top, C.base);
  const n = [4, 7, 9, 11][level];
  for (let i = 0; i < n; i++) {
    const s = i / n;
    box(
      out,
      'base',
      F,
      [a + w * 0.08, b - w * 0.08, lerp(c - 3.88, c + 0.78, s), c + 0.97],
      g - 0.33,
      lerp(g - 0.03, top, (i + 1) / n),
      C.trim,
    );
  }
  for (let i = 0; i < 4; i++)
    column(
      out,
      F,
      lerp(a + w * 0.12, b - w * 0.11, i / 3),
      c + 1.63,
      top,
      5.66 + ((i * 3) % 5) * 0.081,
      0.31,
      level,
    );
  for (const [u, v, h] of [
    [a + w * 0.12, c + 6.0, 5.73],
    [a + w * 0.12, c + 10.64, 5.24],
  ])
    column(out, F, u, v, top, h, 0.306, level);
  const start = b - 0.45,
    far = d - 0.4;
  for (let i = 0; i < 5; i++) {
    box(
      out,
      'rough',
      F,
      [start - 0.47, start + 0.29, far - 3.45 + i * 0.62, far - 2.76 + i * 0.62],
      top - 0.08,
      top + 0.7 + (0.36 * i * i) / 2,
      C.rough,
    );
  }
  if (level >= 2)
    for (const [u, v] of [
      [a + 1.18, d - 2.5],
      [b - 1.4, d - 1.9],
      [b - 2.8, c + 5.3],
    ])
      column(out, F, u, v, top, 0.65, 0.245, level, { flank: true });
}

function build(out, level) {
  arch(out, level);
  basilica(out, level);
  capitol(out, level);
  const frequency = level === 0 ? 5 : level === 1 ? 2 : 1;
  for (let i = 0; i < site.ruins.length; i += frequency) {
    const wall = site.ruins[i];
    lowWall(out, wall.points, wall.height, 0.34 + (wall.way % 3) * 0.09, level);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

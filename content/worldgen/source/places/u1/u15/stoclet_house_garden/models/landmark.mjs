import { createRequire } from 'node:module';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  foliage: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.09 },
};
const stone = rgb('d8d6c8'),
  rim = rgb('bfb7a4'),
  gravel = rgb('b9ad91'),
  wood = rgb('a29a7f');
const turf = rgb('6a834d'),
  darkGreen = rgb('426d36'),
  brightGreen = rgb('738c49'),
  pool = rgb('537976');
const scaled = (color, amount) => color.map((c) => c * amount);
const variation = (n) => Math.sin(n * 1.632) * 0.68 + Math.cos(n * 6.288) * 0.32;
const lerp = (a, b, t) => a + (b - a) * t;
const p = (u, y, v) => [
  u * site.axis[0] + v * site.back[0],
  y,
  u * site.axis[1] + v * site.back[1],
];
function grade(u, v) {
  const { start, step, values } = site.gradeGrid;
  const x = (u - start) / step,
    z = (v - start) / step;
  const i = Math.floor(x),
    j = Math.floor(z);
  return lerp(
    lerp(values[j][i], values[j][i + 1], x - i),
    lerp(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}
function box(out, slot, u0, u1, v0, v1, y0, y1, color) {
  beam(
    out,
    slot,
    p(u0, (y0 + y1) / 2, (v0 + v1) / 2),
    p(u1, (y0 + y1) / 2, (v0 + v1) / 2),
    v1 - v0,
    y1 - y0,
    color,
  );
}
function top(out, slot, poly, height, color) {
  const i = earcut(poly.flat());
  const verts = poly.map(([u, v]) => p(u, height(u, v), v));
  for (let k = 0; k < i.length; k += 3) {
    const a = verts[i[k]],
      b = verts[i[k + 1]],
      c = verts[i[k + 2]];
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    tri(out, slot, a, up > 0 ? b : c, up > 0 ? c : b, color);
  }
}
function tiledSurface(out, slot, [[u0, v0], [u1, v1]], spacing, lift, color) {
  const cols = Math.ceil((u1 - u0) / spacing),
    rows = Math.ceil((v1 - v0) / spacing);
  for (let z = 0; z < rows; z++)
    for (let x = 0; x < cols; x++) {
      const a = lerp(u0, u1, x / cols),
        b = lerp(u0, u1, (x + 1) / cols);
      const c = lerp(v0, v1, z / rows),
        d = lerp(v0, v1, (z + 1) / rows);
      top(
        out,
        slot,
        [
          [a, c],
          [b, c],
          [b, d],
          [a, d],
        ],
        (u, v) => grade(u, v) + lift,
        scaled(color, 1 + 0.027 * variation(x + 7 * z)),
      );
    }
}
function line(out, slot, path, width, thickness, lift, color, segments, bevel = 0) {
  const points = path.flatMap((a, i) => {
    if (i === path.length - 1) return [a];
    const b = path[i + 1],
      n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / segments);
    return Array.from({ length: n }, (_, k) => [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  });
  const sides = points.map(([u, v], i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)];
    const du = b[0] - a[0],
      dv = b[1] - a[1],
      span = Math.hypot(du, dv);
    return [
      [u + (dv * width) / (2 * span), v - (du * width) / (2 * span)],
      [u - (dv * width) / (2 * span), v + (du * width) / (2 * span)],
    ];
  });
  const crown = sides.map(([a, b], i) => {
    const t = (bevel / width) * (1 + 0.12 * variation(i));
    return [
      [lerp(a[0], b[0], t), lerp(a[1], b[1], t)],
      [lerp(b[0], a[0], t), lerp(b[1], a[1], t)],
    ];
  });
  const U = ([u, v], extra) => p(u, grade(u, v) + lift + extra, v);
  for (let i = 1; i < sides.length; i++) {
    const [a, b] = sides[i - 1],
      [c, d] = sides[i];
    const [aa, bb] = crown[i - 1],
      [cc, dd] = crown[i];
    const tone = scaled(color, 1 + 0.055 * variation(i + sides.length));
    top(out, slot, [aa, cc, dd, bb], (u, v) => grade(u, v) + lift, tone);
    if (thickness > 0) {
      const ac = [U(a, -thickness), U(c, -thickness), U(c, -bevel), U(a, -bevel)];
      const bd = [U(d, -thickness), U(b, -thickness), U(b, -bevel), U(d, -bevel)];
      quad4(out, slot, ...ac.reverse(), scaled(tone, 0.91));
      quad4(out, slot, ...bd.reverse(), scaled(tone, 0.95));
      if (bevel > 0) {
        quad4(out, slot, U(a, -bevel), U(aa, 0), U(cc, 0), U(c, -bevel), scaled(tone, 1.02));
        quad4(out, slot, U(d, -bevel), U(dd, 0), U(bb, 0), U(b, -bevel), scaled(tone, 1.06));
      }
    }
  }
  if (thickness > 0)
    for (const i of [0, sides.length - 1]) {
      const [a, b] = i === 0 ? sides[i] : [...sides[i]].reverse();
      const [aa, bb] = i === 0 ? crown[i] : [...crown[i]].reverse();
      quad4(out, slot, U(a, -thickness), U(b, -thickness), U(b, -bevel), U(a, -bevel), color);
      if (bevel > 0) quad4(out, slot, U(a, -bevel), U(b, -bevel), U(bb, 0), U(aa, 0), color);
    }
}

function terrace(out, detail) {
  const { polygon } = site.terrace;
  top(out, 'paving', polygon, () => 0.51, stone);
  for (let i = 0; i < polygon.length; i++) {
    const [u, v] = polygon[i],
      [x, z] = polygon[(i + 1) % polygon.length];
    quad4(
      out,
      'paving',
      p(x, grade(x, z) - 0.19, z),
      p(u, grade(u, v) - 0.19, v),
      p(u, 0.51, v),
      p(x, 0.51, z),
      rim,
    );
  }
  if (detail > 0) {
    const [[u0, v0], [u1]] = site.basin.rect;
    for (let i = 0; i < 4; i++)
      box(
        out,
        'paving',
        u0 - 0.18,
        u1 + 0.18,
        v0 - 1.44 + i * 0.3,
        v0 - 1.14 + i * 0.3,
        Math.min(-0.1, grade((u0 + u1) / 2, v0) - 0.12),
        0.49 - i * 0.095,
        scaled(stone, 0.99 - 0.015 * i),
      );
  }
}
function basin(out, level) {
  const {
    rect: [[u0, v0], [u1, v1]],
    column: [u, v],
  } = site.basin;
  const lift = 0.15;
  const cap = 0.235 + lift,
    r = 0.22;
  for (const [a, b, c, d] of [
    [u0 - r, u1 + r, v0 - r, v0 + r],
    [u0 - r, u1 + r, v1 - r, v1 + r],
    [u0 - r, u0 + r, v0 + r, v1 - r],
    [u1 - r, u1 + r, v0 + r, v1 - r],
  ]) {
    box(out, 'marble', a, b, c, d, -0.24, cap, stone);
    if (level > 1)
      box(out, 'marble', a - 0.027, b + 0.027, c - 0.027, d + 0.027, cap, cap + 0.055, rim);
  }
  top(
    out,
    'water',
    [
      [u0 + r, v0 + r],
      [u1 - r, v0 + r],
      [u1 - r, v1 - r],
      [u0 + r, v1 - r],
    ],
    () => 0.164 + lift,
    pool,
  );
  const [x, , z] = p(u, 0, v);
  lathe(
    out,
    'marble',
    [x, z],
    [
      [0.154, 0.39, 0.39],
      [0.36, 0.39, 0.39],
      [0.47, 0.23, 0.23],
      [1.72, 0.21, 0.21],
      [1.81, 0.34, 0.34],
      [1.86, 0.32, 0.32],
    ].map(([y, rx, rz]) => [y + lift, rx, rz]),
    8,
    rim,
  );
  if (level > 1)
    lathe(
      out,
      'water',
      [x, z],
      [
        [1.79, 0.36, 0.36],
        [1.72, 0.5, 0.5],
        [1.61, 0.68, 0.68],
        [1.42, 0.79, 0.79],
      ].map(([y, rx, rz]) => [y + lift, rx, rz]),
      12,
      scaled(pool, 1.24),
    );
}
function pergola(out, { rect: [[u0, v0], [u1, v1]], bays }, level) {
  const cap = 2.87,
    w = 0.18;
  const columns = level === 0 ? [0, bays / 2, bays] : Array.from({ length: bays + 1 }, (_, i) => i);
  for (const i of columns)
    for (const u of [u0 + 0.25, u1 - 0.25]) {
      const v = lerp(v0 + 0.27, v1 - 0.27, i / bays),
        bottom = grade(u, v) + 0.15;
      box(out, 'marble', u - w, u + w, v - w, v + w, bottom - 0.25, cap, stone);
      if (level > 1) {
        box(
          out,
          'marble',
          u - 0.24,
          u + 0.24,
          v - 0.24,
          v + 0.24,
          bottom - 0.1,
          bottom + 0.19,
          rim,
        );
        box(out, 'marble', u - 0.24, u + 0.24, v - 0.24, v + 0.24, cap - 0.18, cap, rim);
      }
    }
  for (const u of [u0 + 0.25, u1 - 0.25])
    box(out, 'marble', u - 0.18, u + 0.18, v0, v1, cap, cap + 0.27, stone);
  const count = [6, 12, 24, 32][level];
  for (let i = 0; i <= count; i++) {
    const z = lerp(v0, v1, i / count);
    box(
      out,
      i % (level > 0 ? 4 : 2) === 0 ? 'marble' : 'timber',
      u0 - 0.14,
      u1 + 0.14,
      z - 0.075,
      z + 0.075,
      cap + 0.26,
      cap + 0.405,
      wood,
    );
  }
  if (level > 0) {
    for (let i = 1; i <= 4; i++) {
      const u = lerp(u0, u1, i / 5);
      box(out, 'timber', u - 0.058, u + 0.058, v0, v1, cap + 0.405, cap + 0.5, wood);
    }
    for (const u of [u0 + 0.4, u1 - 0.4])
      line(
        out,
        'gravel',
        [
          [u, v0],
          [u, v1],
        ],
        0.78,
        0,
        0.22,
        gravel,
        2.0,
      );
  }
}
function plant(out, [u, v], i, level) {
  const ground = grade(u, v) + 0.045;
  const [x, , z] = p(u, 0, v);
  const h = 1.25 + 0.7 * (0.5 + 0.5 * variation(i));
  const r = 0.32 + 0.21 * (0.5 + 0.5 * variation(i * 0.87));
  const profile = [
    [ground, r * 0.42, r * 0.42],
    [ground + 0.26, r, r * 0.94],
    [ground + h * 0.63, r * 0.72, r * 0.67],
    [ground + h * 0.92, r * 0.29, r * 0.28],
    [ground + h, r * 0.11, r * 0.11],
  ];
  lathe(
    out,
    'foliage',
    [x, z],
    profile,
    [5, 6, 8, 12][level],
    scaled(i % 5 === 0 ? brightGreen : darkGreen, 1 + 0.08 * variation(i)),
  );
}
function build(out, level) {
  terrace(out, level);
  basin(out, level);
  for (const pg of site.pergolas) pergola(out, pg, level);
  for (const { path, width } of site.walks)
    line(out, 'gravel', path, width, 0, 0.23, gravel, [10, 6, 2.75, 1.85][level]);
  for (const { rect } of site.lawns)
    tiledSurface(out, 'lawn', rect, [24, 7, 3.6, 2.7][level], 0.19, turf);
  for (const { path, width, height } of site.hedges)
    line(
      out,
      'foliage',
      path,
      width,
      height + 0.15,
      height,
      height < 0.45 ? brightGreen : darkGreen,
      [28, 10, 3.5, 1.12][level],
      level > 0 ? Math.min(height * 0.24, width * 0.18) : 0,
    );
  for (const [i, position] of site.cones.entries())
    if (level > 0 || i % 5 === 0) plant(out, position, i, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

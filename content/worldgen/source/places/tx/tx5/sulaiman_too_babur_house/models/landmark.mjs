import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_flemish', 0.94),
  detail: surface('trim', 'brick_longformat', 0.91),
  ganch: surface('wall', 'plaster_lime', 0.96),
  stone: surface('foundation', 'stone_limestone_weathered', 0.94),
  zinc: surface('roof', 'metal_standing_seam', 0.64, 0.27),
  wood: surface('door', 'wood_vertical', 0.88),
  metal: surface('trim', 'metal_painted', 0.76, 0.17),
};
const C = palette({
  brick: 'b39773',
  light: 'c5ab84',
  gold: 'b39872',
  dark: '937759',
  joint: '92775e',
  trim: 'c8b292',
  warm: 'bca079',
  plaster: 'ddd9ce',
  chalk: 'ece6d7',
  shape: 'd2cbbb',
  ganchShade: 'c3b9a8',
  wall: 'ad9272',
  foot: 'aba299',
  stone: 'b5aa9e',
  oak: '79634f',
  wood: '926f50',
  darker: '5f5144',
  zinc: 'b9c0bd',
  age: 'a0a8a5',
  edge: '929c97',
  screen: '686966',
});
const {
  axis: [U, V],
  shell,
  threshold: G,
  frontZ: Z,
  wallBottom,
  frontGrades,
  valueAtStairs,
} = JSON.parse(readFileSync(new URL('../babur-plan.json', import.meta.url), 'utf8'));
const UPPER = G + 3.62,
  HALF = 1.059;
const FRONT = [0, 0, 1],
  BACK = [0, 0, -1],
  UP = [0, 1, 0];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const shade = (a, b, f) => a.map((m, i) => mix(m, b[i], f));
const p = (x, y, d = 0) => [x, y, Z + d];
const wall = { p, normal: FRONT };
const width = 0.707,
  archSpring = G + 1.72,
  archRise = 1.115,
  d = 0.345;
const silhouette = (t) => Math.sqrt(1 - t * t) * (1 - 0.231 * Math.abs(t));
function rotated(out) {
  const add = (method) => (slot, palette, points, norm, uv, color) =>
    out[method](slot, palette, points.map(world), world(norm), uv, color);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}
const q = (out, slot, coords, normal, color) =>
  face(
    out,
    slot,
    coords.map((u) => p(...u)),
    normal,
    color,
  );

function body(out, lod) {
  const far = (shell[0][1] + shell[1][1]) / 2;
  const tops = [
    [far, G + 1.67],
    [-0.39, G + 1.77],
    [0.14, G + 1.81],
    [0.38, G + 2.28],
    [0.61, G + 2.69],
    [0.87, G + 3.12],
    [Z - 0.1, UPPER],
    [Z, UPPER],
  ];
  for (const [i, [z, y]] of tops.slice(0, -1).entries()) {
    const [a, b] = tops[i + 1];
    const end = i > 1 && i < 6 ? y : b;
    for (const dir of [-1, 1]) {
      const x = dir * HALF;
      face(
        out,
        'brick',
        [
          [x, wallBottom, z],
          [x, wallBottom, a],
          [x, end, a],
          [x, y, z],
        ],
        [dir, 0, 0],
        shade(C.brick, C.light, (i % 3) * 0.1),
      );
      if (lod > 0 && i > 1)
        face(
          out,
          'detail',
          [
            [x + dir * 0.01, y - 0.04, z],
            [x + dir * 0.01, end - 0.04, a],
            [x + dir * 0.01, end + 0.026, a],
            [x + dir * 0.01, y + 0.026, z],
          ],
          [dir, 0, 0],
          C.warm,
        );
    }
    face(
      out,
      'zinc',
      [
        [-HALF, y + 0.009, z],
        [HALF, y + 0.009, z],
        [HALF, end + 0.009, a],
        [-HALF, end + 0.009, a],
      ],
      UP,
      C.zinc,
    );
    if (end !== b)
      face(
        out,
        'brick',
        [
          [-HALF, end, a],
          [HALF, end, a],
          [HALF, b, a],
          [-HALF, b, a],
        ],
        BACK,
        C.brick,
      );
    if (lod > 1 && i < 3)
      for (const x of [-0.76, -0.35, 0.08, 0.52, 0.89])
        beam(out, 'zinc', [x, y + 0.015, z], [x, end + 0.015, a], 0.026, 0.027, C.age);
  }
  face(
    out,
    'brick',
    [
      [-HALF, wallBottom, far],
      [HALF, wallBottom, far],
      [HALF, tops[0][1], far],
      [-HALF, tops[0][1], far],
    ],
    BACK,
    C.brick,
  );
  for (const s of [-1, 1]) {
    const x = s * (HALF + 0.005);
    const b = G + 0.6;
    const points = [
      [-0.83, b],
      [-0.54, b],
      [-0.54, b + 0.25],
      [-0.686, b + 0.38],
      [-0.83, b + 0.25],
    ];
    face(
      out,
      'detail',
      points.map(([z, y]) => [x, y, z]),
      [s, 0, 0],
      C.dark,
    );
    const window = points.map(([z, y]) => [x + 0.006 * s, y, (z + 0.685) * 0.785 - 0.685]);
    face(out, 'metal', window, [s, 0, 0], C.screen);
    if (lod > 1)
      for (const xz of [-0.754, -0.691, -0.628])
        beam(
          out,
          'ganch',
          [x + s * 0.015, b + 0.03, xz],
          [x + s * 0.015, b + 0.235, xz],
          0.019,
          0.019,
          C.ganchShade,
        );
  }
}

function platform(out, lod) {
  const stepProfiles = valueAtStairs;
  const lipZ = Z + 0.29;
  const floorForPath = Math.min(...frontGrades) - 0.156;
  const n = lod === 0 ? 2 : 4;
  const end = Z + 1.2;
  for (let j = 0; j < n; j++) {
    const k = j / n,
      l = (j + 1) / n;
    const from = mix(end, lipZ, l),
      to = mix(end, lipZ, k);
    const y = mix(Math.max(...stepProfiles[4].grade) + 0.055, G + 0.009, j / (n - 1));
    const floor =
      Math.min(
        floorForPath,
        ...stepProfiles[Math.min(stepProfiles.length - 1, Math.floor((1 - k) * 5))].grade,
      ) - 0.13;
    const half = mix(0.668, 0.755, l);
    block(out, 'stone', -half, floor, from, 2 * half, y - floor, to - from, C.stone);
  }
  block(out, 'stone', -0.946, floorForPath, Z - 0.01, 1.89, G - floorForPath + 0.014, 0.3, C.foot);
  for (const x of [-0.95, 0.773])
    block(out, 'brick', x, floorForPath, Z + 0.003, 0.175, G - floorForPath + 0.17, 0.388, C.brick);
}

function iwan(out, lod) {
  const n = [6, 10, 18, 24][lod];
  const pad = 0.179;
  const top = UPPER - 0.038;
  const t = seq(-1, 1, n);
  const upl = (z) => archSpring + archRise * silhouette(z);
  const outer = (z) => upl(z) + pad * silhouette(z);
  const rx = width + pad;
  for (const [a, b] of [
    [-HALF, -rx],
    [rx, HALF],
  ])
    panel(out, 'brick', wall, a, b, wallBottom, top, 0, C.brick);
  for (const s of [-1, 1]) {
    const range = [s * width, s * rx].sort((a, b) => a - b);
    panel(out, 'detail', wall, range[0], range[1], wallBottom, archSpring, 0, C.light);
    const x = s * width;
    q(
      out,
      'ganch',
      [
        [x, G, 0],
        [x, G, -d],
        [x, archSpring, -d],
        [x, archSpring, 0],
      ],
      [-s, 0, 0],
      C.ganchShade,
    );
  }
  for (let i = 0; i < n; i++) {
    const a = t[i],
      b = t[i + 1],
      y = upl(a),
      z = upl(b),
      u = outer(a),
      v = outer(b);
    q(
      out,
      'brick',
      [
        [a * rx, u, 0],
        [b * rx, v, 0],
        [b * rx, top, 0],
        [a * rx, top, 0],
      ],
      FRONT,
      C.brick,
    );
    q(
      out,
      'detail',
      [
        [a * width, y, 0],
        [b * width, z, 0],
        [b * rx, v, 0],
        [a * rx, u, 0],
      ],
      FRONT,
      shade(C.light, C.trim, (i % 5) * 0.071),
    );
    q(
      out,
      'ganch',
      [
        [a * width, y, 0],
        [b * width, z, 0],
        [b * width, z, -d],
        [a * width, y, -d],
      ],
      [0, -1, 0],
      shade(C.plaster, C.ganchShade, (i % 3) * 0.13),
    );
  }
  q(
    out,
    'ganch',
    t.map((v) => [v * width, upl(v), -d]),
    FRONT,
    C.plaster,
  );
  const plasterStart = G + 0.88;
  panel(out, 'ganch', wall, -width, width, plasterStart, archSpring, -d, C.plaster);
  const doorCenter = -0.115,
    doorHalf = 0.244;
  for (const [a, b] of [
    [-width, doorCenter - doorHalf],
    [doorCenter + doorHalf, width],
  ])
    panel(out, 'brick', wall, a, b, wallBottom, plasterStart, -d, C.wall);
  const l = doorCenter - doorHalf,
    r = doorCenter + doorHalf;
  panel(out, 'detail', wall, l - 0.032, l, G, plasterStart + 0.019, -d + 0.011, C.trim);
  panel(out, 'detail', wall, r, r + 0.032, G, plasterStart + 0.019, -d + 0.011, C.trim);
  panel(
    out,
    'stone',
    wall,
    l - 0.07,
    r + 0.075,
    plasterStart - 0.024,
    plasterStart + 0.023,
    -d + 0.04,
    C.stone,
  );
  panel(
    out,
    'wood',
    wall,
    l - 0.014,
    r + 0.017,
    G + 0.003,
    plasterStart - 0.026,
    -d - 0.147,
    C.darker,
  );
  for (const [x, s] of [
    [l, 1],
    [r, -1],
  ])
    q(
      out,
      'detail',
      [
        [x, G, -d],
        [x, G, -d - 0.158],
        [x, plasterStart, -d - 0.158],
        [x, plasterStart, -d],
      ],
      [s, 0, 0],
      C.dark,
    );
  if (lod > 0)
    for (const x of [l + 0.075, doorCenter, r - 0.077])
      panel(
        out,
        'wood',
        wall,
        x - 0.022,
        x + 0.024,
        G + 0.06,
        plasterStart - 0.064,
        -d - 0.141,
        C.wood,
      );
  q(
    out,
    'stone',
    [
      [-width, G, 0],
      [width, G, 0],
      [width, G, -d - 0.17],
      [-width, G, -d - 0.17],
    ],
    UP,
    C.stone,
  );
  for (const [base, hi, w, c] of [
    [UPPER - 0.045, UPPER + 0.033, 1.099, C.edge],
    [UPPER - 0.152, UPPER - 0.111, 1.089, C.zinc],
    [UPPER - 0.225, UPPER - 0.169, 1.069, C.light],
  ]) {
    block(out, 'zinc', -w, base, Z - 0.14, w * 2, hi - base, 0.192, c);
  }
}

function line(out, slot, a, b, w, d, c) {
  const t = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (t < 0.007) return;
  const x = ((a[1] - b[1]) * w) / (2 * t),
    y = ((b[0] - a[0]) * w) / (2 * t);
  q(
    out,
    slot,
    [
      [a[0] + x, a[1] + y, d],
      [b[0] + x, b[1] + y, d],
      [b[0] - x, b[1] - y, d],
      [a[0] - x, a[1] - y, d],
    ],
    FRONT,
    c,
  );
}
function star(out, slot, x, y, r, n, w, depth, color) {
  const points = seq(0, Math.PI * 2, n * 2).map((a, i) => {
    const b = i % 2 ? r * 0.62 : r;
    return [x + b * Math.cos(a), y + b * Math.sin(a)];
  });
  for (let i = 1; i < points.length; i++)
    line(out, slot, points[i - 1], points[i], w, depth, color);
}

function plasterPatterns(out, lod) {
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.928, s * 0.989].sort((a, b) => a - b);
    panel(out, 'detail', wall, a, b, G + 0.048, UPPER - 0.217, 0.014, C.trim);
    if (lod > 0)
      for (const y of seq(G + 0.16, UPPER - 0.39, lod === 1 ? 10 : lod === 2 ? 19 : 29))
        star(out, 'detail', (a + b) * 0.5, y, 0.025, 4, 0.008, 0.024, C.dark);
  }
  for (const [y, w, h] of [
    [UPPER - 0.37, 1.035, 0.031],
    [UPPER - 0.48, 0.978, 0.027],
    [UPPER - 0.644, 0.889, 0.034],
  ])
    panel(out, 'detail', wall, -w, w, y - h, y, 0.015, C.trim);
  if (lod === 0) return;
  for (const [i, x] of [-0.326, 0.308].entries()) {
    const left = x - 0.173,
      right = x + 0.173,
      base = G + 0.943,
      spring = G + 1.365,
      h = 0.296;
    const pts = seq(-1, 1, lod === 1 ? 6 : 12).map((u) => [
      x + u * 0.174,
      spring + h * silhouette(u),
    ]);
    panel(out, 'ganch', wall, left, right, base, spring, -d + 0.009, C.shape);
    q(
      out,
      'ganch',
      pts.map(([x, y]) => [x, y, -d + 0.009]),
      FRONT,
      C.shape,
    );
    for (let j = 1; j < pts.length; j++)
      line(out, 'ganch', pts[j - 1], pts[j], 0.016, -d + 0.015, C.chalk);
    for (const xx of [left, right])
      line(out, 'ganch', [xx, base], [xx, spring], 0.016, -d + 0.016, C.chalk);
    if (i === 0 && lod > 1)
      for (let r = 0; r < 6; r++)
        for (let c = 0; c < 4; c++) {
          const x0 = x - 0.106 + c * 0.07,
            y0 = base + 0.052 + r * 0.083;
          if (y0 + 0.033 > spring + h * silhouette(Math.min(0.998, Math.abs(x0 - x) / 0.174)))
            continue;
          star(
            out,
            'ganch',
            x0,
            y0,
            0.027,
            5,
            0.005,
            -d + 0.017,
            shade(C.shape, C.chalk, (r % 3) * 0.22),
          );
        }
    if (i === 1 && lod > 1) {
      for (let y = 0; y < 5; y++)
        for (let j = 0; j < 4; j++) {
          const u = x - 0.117 + j * 0.08,
            v = base + 0.067 + y * 0.078;
          if (v > spring + h * silhouette(Math.min(0.998, Math.abs(u - x) / 0.174)) - 0.04)
            continue;
          q(
            out,
            'metal',
            [
              [u - 0.021, v, -d + 0.02],
              [u, v - 0.023, -d + 0.02],
              [u + 0.023, v, -d + 0.02],
              [u, v + 0.023, -d + 0.02],
            ],
            FRONT,
            C.screen,
          );
        }
    }
  }
  const n = lod === 1 ? 4 : lod === 2 ? 7 : 9;
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      const x = mix(-0.627, 0.626, (col + 0.5) / n),
        y = G + 1.615 + row * (lod === 1 ? 0.245 : lod === 2 ? 0.146 : 0.126);
      const m = archSpring + archRise * silhouette(x / width);
      if (y + 0.073 >= m || (y < G + 1.7 && Math.abs(x) > 0.118)) continue;
      const size = lod === 1 ? 0.074 : lod === 2 ? 0.056 : 0.047;
      star(
        out,
        'ganch',
        x,
        y,
        size,
        6,
        0.009,
        -d + 0.017,
        shade(C.ganchShade, C.chalk, ((row * 3 + col) % 7) * 0.088),
      );
    }
  if (lod > 1)
    for (const x of seq(-1.015, 1.015, lod === 2 ? 23 : 42)) {
      const y = UPPER - 0.073;
      q(
        out,
        'metal',
        [
          [x - 0.008, y, 0.044],
          [x, y - 0.017, 0.044],
          [x + 0.008, y, 0.044],
          [x, y + 0.017, 0.044],
        ],
        FRONT,
        C.screen,
      );
    }
}

function dome(out, lod) {
  const points = [
    [1.518, 0.67],
    [1.61, 0.67],
    [1.69, 0.658],
    [1.83, 0.632],
    [2.01, 0.532],
    [2.19, 0.39],
    [2.31, 0.26],
    [2.42, 0.14],
    [2.47, 0.037],
  ];
  const blend =
    lod === 0 ? [0, 2, 4, 6, 8] : lod === 1 ? [0, 2, 3, 4, 5, 6, 8] : points.map((_, i) => i);
  const n = [10, 18, 30, 42][lod];
  const pt = (angle, y, r) => [r * Math.cos(angle) + 0.018, G + y, -0.605 + r * Math.sin(angle)];
  for (let j = 1; j < blend.length; j++) {
    const [y, r] = points[blend[j - 1]],
      [h, s] = points[blend[j]];
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        b = ((i + 1) * Math.PI * 2) / n,
        m = (a + b) * 0.5;
      face(
        out,
        'zinc',
        [pt(a, y, r), pt(b, y, r), pt(b, h, s), pt(a, h, s)],
        [Math.cos(m), 0.45, Math.sin(m)],
        shade(C.zinc, C.age, ((i + j) % 4) * 0.076),
      );
      if (lod >= 2 && i % 3 === 0)
        beam(out, 'zinc', pt(a, y, r + 0.004), pt(a, h, s + 0.004), 0.019, 0.019, C.age);
    }
  }
  block(out, 'zinc', -0.026, G + 2.46, -0.633, 0.085, 0.058, 0.058, C.age);
}

function build(output, lod) {
  const out = rotated(output);
  body(out, lod);
  iwan(out, lod);
  plasterPatterns(out, lod);
  platform(out, lod);
  dome(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

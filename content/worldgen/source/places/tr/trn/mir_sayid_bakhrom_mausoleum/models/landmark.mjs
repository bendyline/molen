import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  antique: surface('wall', 'brick_longformat', 0.95),
  fret: surface('trim', 'brick_stack', 0.94),
  stucco: surface('wall', 'plaster_lime', 0.98),
  timber: surface('trim', 'wood_plain', 0.87),
  plank: surface('door', 'wood_vertical', 0.9),
  stone: surface('foundation', 'stone_limestone_raw', 0.96),
  metal: surface('trim', 'metal_bronze_cast', 0.78, 0.23),
};
const c = palette({
  brick: 'bca68e',
  dark: '947f68',
  plain: 'c2ac96',
  edge: 'cab5a0',
  repair: 'aa9988',
  relief: 'dbc7ae',
  wood: '926c50',
  grain: 'a28162',
  end: '785941',
  door: 'a07d5a',
  shadow: '64594e',
  paving: 'bab0a1',
  lime: 'c4ae97',
  trim: 'bb9f81',
  bronze: '827b61',
});
const {
  axis: [U, V],
  lowerStep,
} = JSON.parse(readFileSync(new URL('../bakhrom-plan.json', import.meta.url), 'utf8'));
const base = -0.46,
  sill = lowerStep + 0.164,
  top = 6.09,
  half = 3.058,
  ft = 3.113,
  bk = -3.014;
const F = [0, 0, 1],
  B = [0, 0, -1],
  UP = [0, 1, 0];
const rot = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function orient(o) {
  const wrap = (k) => (s, r, p, n, u, t) => o[k](s, r, p.map(rot), rot(n), u, t);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rnd = (i, j) => ((((401 * i + 719 * j + 67 * i * j + 737) % 1481) + 1481) % 1481) / 1481;
const xy =
  (z) =>
  ([x, y]) => [x, y, z];
const R = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outline, holes, plane, n, shade) {
  const points = outline.concat(...holes);
  let i = outline.length;
  const indices = earcut(
    points.flat(),
    holes.map((t) => {
      const j = i;
      i += t.length;
      return j;
    }),
  );
  for (let j = 0; j < indices.length; j += 3) {
    face(
      out,
      slot,
      indices.slice(j, j + 3).map((k) => plane(points[k])),
      n,
      shade,
    );
  }
}
function quad(out, slot, p, z, t, n = F) {
  face(out, slot, p.map(xy(z)), n, t);
}
function arch(w, b, s, h, n) {
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [w * (1 - t), mix(s, h, mix(Math.sqrt(1 - (1 - t) * (1 - t)), Math.pow(t, 0.63), 0.62))];
  });
  return [
    [-w, b],
    [w, b],
    ...p,
    ...p
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function around(out, slot, a, b, za, zb, t) {
  for (let i = 1; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(
      out,
      slot,
      [xy(za)(a[i]), xy(za)(a[j]), xy(zb)(b[j]), xy(zb)(b[i])],
      [-a[i][0] - a[j][0], -0.62, za === zb ? 1 : 0],
      lerp(t, c.dark, rnd(i, 5) * 0.33),
    );
  }
}
function rail(out, a, b, z, w, slot, t) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    inv = w / Math.hypot(dx, dy);
  const x = -dy * inv,
    y = dx * inv;
  quad(
    out,
    slot,
    [
      [a[0] + x, a[1] + y],
      [a[0] - x, a[1] - y],
      [b[0] - x, b[1] - y],
      [b[0] + x, b[1] + y],
    ],
    z,
    t,
  );
}
function line(out, p, z, w, slot, t) {
  for (let j = 0; j < p.length - 1; j++) rail(out, p[j], p[j + 1], z, w, slot, t);
}
function circular(out, slot, x, z, profile, steps, tint) {
  const p = (a, y, r) => [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
  for (let j = 0; j < profile.length - 1; j++) {
    const [y, r] = profile[j],
      [h, q] = profile[j + 1];
    for (let i = 0; i < steps; i++) {
      const a = (i * Math.PI * 2) / steps,
        b = ((i + 1) * Math.PI * 2) / steps,
        a0 = (a + b) / 2;
      const p0 = p(a, y, r),
        p1 = p(b, y, r),
        p2 = p(b, h, q);
      face(
        out,
        slot,
        q === 0 ? [p0, p1, p2] : [p0, p1, p2, p(a, h, q)],
        [Math.sin(a0), 0.42, Math.cos(a0)],
        lerp(tint, c.repair, rnd(i, 22 + j) * 0.14),
      );
    }
  }
}
function screen(out, lod) {
  const z = ft - 0.18;
  const n = [4, 7, 10, 15][lod];
  const window = arch(0.485, sill + 2.06, sill + 2.31, sill + 2.72, n);
  const outer = arch(0.604, sill + 2.02, sill + 2.38, sill + 2.88, n);
  around(out, 'fret', outer, window, z, z, c.edge);
  const rings = [
    [-0.25, 2.2],
    [-0.09, 2.2],
    [0.09, 2.2],
    [0.25, 2.2],
    [-0.17, 2.35],
    [0, 2.35],
    [0.17, 2.35],
    [-0.08, 2.51],
    [0.08, 2.51],
    [0, 2.62],
  ];
  const holes = rings.map(([x, y], i) =>
    Array.from({ length: lod < 2 ? 5 : 9 }, (_, j) => {
      const a = (j * Math.PI * 2) / (lod < 2 ? 5 : 9),
        r = i > 6 ? 0.038 : 0.048;
      return [x + r * Math.cos(a), y + sill + r * Math.sin(a)];
    }),
  );
  fill(out, 'stucco', window, holes, xy(z + 0.014), F, c.lime);
  fill(out, 'antique', window, [], xy(z - 0.1), F, c.shadow);
  block(out, 'stone', -0.54, sill + 2.02, z - 0.035, 1.08, 0.072, 0.072, c.repair);
}
function carvedDoor(out, lod) {
  const z = ft - 0.139;
  block(out, 'plank', -0.587, sill, z - 0.024, 1.174, 1.91, 0.024, c.wood);
  block(out, 'timber', -0.67, sill + 1.89, z - 0.035, 1.34, 0.12, 0.105, c.end);
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 0.019 : -0.553;
    block(out, 'plank', x, sill + 0.09, z, 0.537, 1.73, 0.018, c.door);
    if (lod === 0) continue;
    const x0 = x + 0.087,
      x1 = x + 0.45;
    const lines = [
      [
        [x0, sill + 0.28],
        [x0, sill + 1.52],
        [x1, sill + 1.52],
        [x1, sill + 0.28],
        [x0, sill + 0.28],
      ],
    ];
    for (const p of lines) line(out, p, z + 0.021, 0.014, 'timber', c.end);
    if (lod > 1) {
      line(
        out,
        [
          [x0 + 0.08, sill + 0.35],
          [x0 + 0.08, sill + 1.37],
          [x1 - 0.08, sill + 1.37],
          [x1 - 0.08, sill + 0.35],
          [x0 + 0.08, sill + 0.35],
        ],
        z + 0.027,
        0.013,
        'timber',
        c.grain,
      );
      block(out, 'metal', x + 0.26, sill + 0.84, z + 0.022, 0.041, 0.21, 0.03, c.bronze);
    }
  }
}
function patterns(out, lod) {
  for (const [w, low, h, r] of [
    [2.57, sill + 0.13, 5.59, 0.035],
    [2.38, sill + 0.14, 5.39, 0.04],
    [1.96, sill + 0.21, 5.09, 0.037],
    [1.82, sill + 0.27, 4.94, 0.026],
  ]) {
    line(
      out,
      [
        [-w, low],
        [-w, h],
        [w, h],
        [w, low],
      ],
      ft + 0.021,
      r,
      'fret',
      c.relief,
    );
  }
  if (lod === 0) return;
  const y0 = sill + 0.19,
    rows = lod === 1 ? 11 : 24;
  for (const s of [-1, 1]) {
    const x = s * 2.18;
    quad(out, 'antique', R(x - 0.18, x + 0.18, y0, 5.44), ft + 0.011, c.dark);
    for (let j = 0; j < rows; j++) {
      const a = mix(y0 + 0.08, 5.32, j / rows),
        h = lod === 1 ? 0.28 : 0.18,
        d = (j % 2 ? 1 : -1) * s;
      const points = [
        [x - 0.137, a],
        [x + 0.135, a],
        [x + 0.135, a + h * 0.61],
        [x - 0.036 * d, a + h * 0.61],
        [x - 0.036 * d, a + h],
        [x - 0.139, a + h],
      ];
      line(out, points, ft + 0.042, 0.031, 'fret', lerp(c.edge, c.relief, rnd(j, 7) * 0.72));
      if (lod > 1) {
        rail(
          out,
          [x - 0.147, a + h * 0.28],
          [x + 0.094, a + h * 0.28],
          ft + 0.039,
          0.014,
          'fret',
          c.brick,
        );
        const d0 = R(x - 0.048, x + 0.048, a + h * 0.75, a + h * 0.94);
        quad(out, 'antique', d0, ft + 0.038, c.repair);
      }
    }
  }
  const across = lod === 1 ? 16 : 30;
  for (let j = 0; j < across; j++) {
    const x = mix(-2.28, 2.18, j / across);
    line(
      out,
      [
        [x, 5.31],
        [x, 5.5],
        [x + 0.125, 5.5],
        [x + 0.125, 5.37],
        [x + 0.065, 5.37],
        [x + 0.065, 5.48],
      ],
      ft + 0.041,
      0.019,
      'fret',
      c.edge,
    );
  }
  if (lod < 2) return;
  const lineCount = lod === 2 ? 33 : 53;
  const a = arch(1.3, sill + 0.78, 3.48, 4.22, lineCount);
  const b = arch(1.52, sill + 0.78, 3.57, 4.42, lineCount);
  for (let j = 2; j < a.length - 1; j++) {
    const x0 = mix(a[j][0], b[j][0], 0.2),
      x1 = mix(a[j][0], b[j][0], 0.81);
    const y0 = mix(a[j][1], b[j][1], 0.2),
      y1 = mix(a[j][1], b[j][1], 0.81);
    rail(
      out,
      [x0, y0],
      [x1, y1],
      ft + 0.029,
      0.015,
      'fret',
      lerp(c.repair, c.relief, rnd(j, 10) * 0.68),
    );
  }
}
function tomb(out, lod) {
  const n = [4, 7, 12, 19][lod];
  const a = arch(1.11, sill, 3.19, 4.07, n),
    b = arch(1.0, sill, 3.14, 3.93, n),
    e = arch(1.32, sill, 3.29, 4.27, n);
  fill(out, 'antique', R(-half, half, base, top), [a], xy(ft), F, c.brick);
  around(out, 'antique', a, b, ft, ft - 0.245, c.plain);
  quad(out, 'antique', R(-half, half, base, top), bk, c.plain, B);
  for (const s of [-1, 1]) {
    const x = s * half;
    face(
      out,
      'antique',
      [
        [x, base, bk],
        [x, base, ft],
        [x, top, ft],
        [x, top, bk],
      ],
      [s, 0, 0],
      c.brick,
    );
  }
  face(
    out,
    'antique',
    [
      [-half, top, bk],
      [half, top, bk],
      [half, top, ft],
      [-half, top, ft],
    ],
    UP,
    c.plain,
  );
  fill(out, 'antique', b, [], xy(ft - 0.252), F, c.plain);
  around(out, 'fret', a, e, ft + 0.011, ft + 0.011, c.edge);
  block(
    out,
    'stone',
    -half - 0.027,
    base,
    ft - 0.087,
    2 * half + 0.054,
    sill + 0.098 - base,
    0.118,
    c.repair,
  );
  block(out, 'stone', -0.796, base, ft + 0.028, 1.592, sill - base, 0.51, c.paving);
  block(
    out,
    'stone',
    -0.847,
    base,
    ft + 0.5,
    1.694,
    (sill + lowerStep) * 0.5 - base,
    0.3,
    c.paving,
  );
  for (const s of [-1, 1]) {
    const x = s * 2.75;
    circular(
      out,
      'fret',
      x,
      ft - 0.065,
      [
        [sill + 0.04, 0.191],
        [sill + 0.2, 0.176],
        [5.56, 0.176],
        [5.66, 0.218],
        [5.75, 0.218],
      ],
      [5, 8, 12, 16][lod],
      c.edge,
    );
    block(out, 'stone', x - 0.22, sill - 0.014, ft - 0.083, 0.44, 0.17, 0.31, c.repair);
  }
  block(out, 'fret', -3.085, 5.72, ft - 0.04, 6.17, 0.367, 0.183, c.brick);
  circular(
    out,
    'antique',
    0,
    0.08,
    [
      [5.91, 2.54],
      [6.12, 2.48],
      [6.33, 2.22],
      [6.54, 1.82],
      [6.73, 1.31],
      [6.85, 0.7],
      [6.92, 0],
    ],
    [12, 22, 36, 54][lod],
    c.edge,
  );
  const finial = lod === 0 ? 0.08 : 0.04;
  block(
    out,
    lod === 0 ? 'fret' : 'metal',
    -finial,
    6.911,
    0.08 - finial,
    2 * finial,
    0.749,
    2 * finial,
    c.bronze,
  );
  if (lod > 0) {
    const circle = Array.from({ length: 15 }, (_, i) => {
      const a = 0.27 + (i / 14) * 4.65;
      return [0.11 * Math.cos(a), 7.78 + 0.113 * Math.sin(a)];
    });
    line(out, circle, 0.082, 0.022, 'metal', c.bronze);
  }
  screen(out, lod);
  carvedDoor(out, lod);
  patterns(out, lod);
}
function gallery(out, lod) {
  const roof = 4.34;
  const galleryY = sill + 0.04;
  block(out, 'stone', 3.05, base, -3.43, 12.33, galleryY - base, 6.67, c.paving);
  block(out, 'stucco', 4.36, base, -13.72, 11.03, 4.22 - base, 11.38, c.lime);
  block(out, 'stucco', 3.045, base, -3.47, 8.98, 4.12 - base, 3.58, c.lime);
  block(out, 'fret', 4.34, 4.18, -13.73, 11.06, 0.18, 11.52, c.repair);
  block(out, 'timber', 3.04, 4.115, -2.34, 12.36, 0.17, 5.46, c.wood);
  block(out, 'antique', 3.04, roof - 0.061, -2.39, 12.36, 0.13, 5.54, c.brick);
  for (const x of [3.32, 6.23, 9.13, 12.11, 15.18]) {
    block(out, 'stone', x - 0.215, galleryY - 0.016, 2.641, 0.43, 0.22, 0.43, c.paving);
    circular(
      out,
      'timber',
      x,
      2.86,
      [
        [galleryY + 0.204, 0.14],
        [galleryY + 0.43, 0.13],
        [3.66, 0.094],
        [3.88, 0.184],
        [4.086, 0.19],
      ],
      [5, 7, 10, 14][lod],
      c.wood,
    );
    if (lod < 1) continue;
    for (const s of [-1, 1]) {
      const h = s === 1 ? [x + 0.04, x + 0.588] : [x - 0.588, x - 0.04];
      fill(
        out,
        'timber',
        [
          [h[0], 3.79],
          [h[1], 3.79],
          [h[1], 4.04],
          [h[0], 4.04],
        ],
        [],
        xy(2.96),
        F,
        c.grain,
      );
      line(
        out,
        [
          [x, 3.53],
          [x + s * 0.26, 3.72],
          [x + s * 0.46, 3.82],
        ],
        2.945,
        0.035,
        'timber',
        c.grain,
      );
    }
  }
  for (const [x, w] of [
    [3.628, 0.39],
    [6.54, 1.2],
    [9.08, 0.42],
    [11.21, 0.41],
  ]) {
    const p = R(x, x + w, galleryY + 0.38, galleryY + 2.69);
    quad(out, w > 0.8 ? 'plank' : 'stucco', p, 0.121, w > 0.8 ? c.door : c.shadow);
    line(
      out,
      [
        [x - 0.06, galleryY + 0.39],
        [x - 0.06, galleryY + 2.79],
        [x + w + 0.06, galleryY + 2.79],
        [x + w + 0.06, galleryY + 0.39],
      ],
      0.173,
      0.044,
      'timber',
      c.grain,
    );
    if (lod > 1) {
      for (let i = 1; i < 5; i++) {
        const u = x + (i * w) / 5;
        rail(out, [u, galleryY + 0.69], [u, galleryY + 2.54], 0.179, 0.012, 'timber', c.end);
      }
    }
  }
  if (lod < 2) return;
  for (let i = 0; i < 70; i++) {
    const x = 3.21 + i * 0.172;
    block(
      out,
      'timber',
      x,
      4.04,
      3.103,
      0.087,
      0.108,
      0.092,
      lerp(c.wood, c.grain, rnd(i, 7) * 0.45),
    );
  }
  for (const x of [4.88, 5.93, 8.14, 9.68, 10.88]) {
    line(
      out,
      [
        [x - 0.44, 0.52],
        [x - 0.44, 2.96],
        [x + 0.44, 2.96],
        [x + 0.44, 0.52],
      ],
      0.132,
      0.026,
      'timber',
      c.grain,
    );
  }
}
function build(out, lod) {
  out = orient(out);
  tomb(out, lod);
  gallery(out, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;

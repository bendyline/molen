import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.74 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.84 },
  water: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const C = {
  plaster: rgb('e0ddd2'),
  stone: rgb('dad6c7'),
  ivory: rgb('eeeadd'),
  base: rgb('ada99a'),
  roof: rgb('656864'),
  modern: rgb('c9c6bb'),
  deep: rgb('777d76'),
  glass: rgb('697170'),
  dark: rgb('4e5655'),
  bronze: rgb('575845'),
  water: rgb('626e68'),
  lawn: rgb('858e6b'),
};
const G = site.grade;
const F = facade(site.frame.origin, site.frame.axis);
const P = (u, y, d) => F.P(u, G + y, d);
const xz = ([x, , z]) => [x, z];
const ring = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(([u, z]) => xz(P(u, 0, z)));
const box = (o, slot, a, b, y, h, c, d, color) => fbox(o, slot, F, a, b, G + y, G + h, c, d, color);
const local = (p) =>
  [F.along, F.normal].map((v) => v[0] * (p[0] - F.origin[0]) + v[1] * (p[1] - F.origin[1]));
const courtyard = site.court.map(local);
const center = courtyard.reduce((a, p) => a.map((v, i) => v + p[i] / courtyard.length), [0, 0]);
const expandedCourt = courtyard.map((p) =>
  xz(P(center[0] + (p[0] - center[0]) * 1.41, 0, center[1] + (p[1] - center[1]) * 1.187)),
);

function volume(out, polygons, y, h, color, slot = 'plaster', top = true) {
  for (const [p, ...holes] of polygons)
    extrude(out, slot, p, G + y, G + h, color, { holes, top, topSlot: slot, topColor: color });
}

function column(out, p, base, height, r, level) {
  const n = [6, 8, 10, 12][level];
  const rows = [
    [base, r * 1.2],
    [base + 0.19, r],
    [base + height - 0.28, r * 0.82],
    [base + height - 0.11, r * 1.17],
    [base + height, r * 1.17],
  ];
  const silhouette = level === 0 ? [rows[0], rows[4]] : rows;
  lathe(
    out,
    'stone',
    p,
    silhouette.map(([y, x]) => [G + y, x, x]),
    n,
    C.ivory,
    { capTop: false },
  );
}

function pediment(out, a, b, d, depth, y, rise, color = C.ivory) {
  const u = (a + b) * 0.5;
  tri(out, 'plaster', P(a, y, d), P(b, y, d), P(u, y + rise, d), color);
  quad4(
    out,
    'roof',
    P(a, y, d - depth),
    P(a, y, d),
    P(u, y + rise, d),
    P(u, y + rise, d - depth),
    C.roof,
  );
  quad4(
    out,
    'roof',
    P(u, y + rise, d - depth),
    P(u, y + rise, d),
    P(b, y, d),
    P(b, y, d - depth),
    C.roof,
  );
  box(out, 'stone', a - 0.24, b + 0.24, y - 0.26, y + 0.07, d - depth, d + 0.08, C.ivory);
  for (const [u0, h0, u1, h1] of [
    [a, y, u, y + rise],
    [u, y + rise, b, y],
  ]) {
    quad4(
      out,
      'stone',
      P(u0, h0 - 0.09, d + 0.065),
      P(u1, h1 - 0.09, d + 0.065),
      P(u1, h1 + 0.115, d + 0.065),
      P(u0, h0 + 0.115, d + 0.065),
      C.ivory,
    );
  }
}

function window(
  out,
  W,
  u,
  y,
  w,
  h,
  level,
  { round = false, dark = C.dark, shutters = false } = {},
) {
  opening(out, W, u, G + y, w, h, {
    head: round ? 'round' : 'flat',
    glassSlot: 'glass',
    glass: dark,
    frameSlot: 'stone',
    frame: C.stone,
    frameWidth: level > 0 ? 0.105 : 0,
    frameDepth: 0.155,
    sill: level > 1,
    mullions: level > 1 ? 1 : 0,
  });
  if (!shutters || level < 2) return;
  for (const side of [-1, 1])
    for (let j = 1; j <= 5; j++) {
      const e = G + y + (j * h) / 6;
      fbox(
        out,
        'glass',
        W,
        u + side * w * 0.41 - 0.14,
        u + side * w * 0.41 + 0.14,
        e - 0.031,
        e + 0.031,
        0.034,
        0.073,
        C.deep,
      );
    }
}

function historical(out, level) {
  const walls = site.old.map(([p, ...holes]) => [p, ...holes.map(() => expandedCourt)]);
  volume(out, walls, site.foundation - G, 0.62, C.base, 'base', false);
  volume(out, walls, 0.62, 8.98, C.plaster, 'plaster', false);
  for (const { polygon, plane } of site.roof) {
    const [r, ...holes] = polygon;
    const h = (p) => {
      const [u, d] = local(p);
      return G + plane[0] + plane[1] * u + plane[2] * d;
    };
    if (!out.addCap('roof', surfaces.roof.graph, r, holes, h, [0, 1, 0], (p) => p, C.roof))
      throw Error('Historic wing roof has an invalid mapped outline');
  }
  box(out, 'plaster', -10.74, 10.74, 8.79, 14.15, -34.3, -7.31, C.plaster);
  pediment(out, -11.11, 11.11, -7.24, 26.9, 14.16, 3.11);
  const hall = facade(xz(P(0, 0, -7.26)), F.along);
  for (const u of [-8.1, -5.34, 5.34, 8.1]) window(out, hall, u, 11.57, 1.72, 1.61, level);
  box(out, 'stone', -10.78, 10.78, 0.19, 1.18, -0.22, 7.17, C.stone);
  for (let j = 0; j < (level === 0 ? 0 : 4); j++)
    box(
      out,
      'stone',
      -11.06,
      11.06,
      0.18,
      0.22 + j * 0.22,
      7.19 - j * 0.49,
      7.71 - j * 0.49,
      C.stone,
    );
  box(out, 'plaster', -10.8, 10.8, 7.47, 9.12, -0.15, 6.76, C.plaster);
  pediment(out, -11.21, 11.21, 6.8, 7.08, 9.08, 3.49);
  const columns = [-9.06, -5.47, -1.84, 1.84, 5.47, 9.06];
  for (const u of columns) column(out, xz(P(u, 0, 5.65)), 1.17, 6.42, 0.49, level);
  for (const [lo, hi] of [
    [-29.65, -11.28],
    [11.24, 33.26],
  ]) {
    box(out, 'stone', lo, hi, 7.58, 8.81, -0.075, 0.27, C.ivory);
    box(out, 'stone', lo, hi, 0.79, 1.01, -0.057, 0.197, C.stone);
    const W = facade(xz(P(0, 0, 0.08)), F.along);
    const n = Math.round((hi - lo) / 3.82);
    for (let i = 0; i < n; i++) {
      const x = lo + ((i + 0.5) * (hi - lo)) / n;
      window(out, W, x, 2.12, 2.32, 3.8, level, { shutters: true });
      if (level > 0) box(out, 'stone', x - 1.67, x - 1.43, 1.03, 7.54, -0.048, 0.105, C.ivory);
    }
  }
  const street = facade(xz(P(0, 0, 0.065)), F.along);
  for (const u of [-7.3, -2.44, 2.44, 7.3])
    window(out, street, u, 1.19, 2.68, 4.6, level, { round: true });
}

function courts(out, level) {
  extrude(out, 'base', expandedCourt, G + 0.03, G + 0.46, C.base, { holes: [site.court] });
  extrude(out, 'base', site.garden, G - 0.18, G + 0.055, C.lawn);
  if (level === 0) return;
  for (const [i, a] of site.court.entries()) {
    const b = site.court[(i + 1) % site.court.length];
    const W = wallFace(a, b);
    const n = Math.round(W.length / 3.1);
    for (let j = 0; j < n; j++)
      column(
        out,
        xz(W.P(((j + 0.47) * W.length) / n, 0, 0)),
        0.45,
        6.61,
        0.306,
        level === 1 ? 0 : level,
      );
    fbox(out, 'stone', W, 0, W.length, G + 6.91, G + 7.29, -0.31, 0.29, C.ivory);
  }
  if (level < 2) return;
  for (const [u, d, h, r] of [
    [-4, -59, 1.09, 0.37],
    [3, -60, 1.42, 0.41],
    [-2.5, -49, 1.23, 0.33],
    [3, -46, 1.32, 0.46],
    [0.7, -39.8, 1.75, 0.49],
  ]) {
    const p = xz(P(u, 0, d));
    box(out, 'base', u - r, u + r, 0.05, 0.24, d - r, d + r, C.base);
    lathe(
      out,
      'base',
      p,
      [
        [G + 0.24, r, r],
        [G + 0.49, r * 0.7, r * 0.81],
        [G + h, r * 0.52, r * 0.68],
        [G + h + 0.19, r * 0.22, r * 0.26],
      ],
      7,
      C.deep,
    );
  }
}

function modern(out, level) {
  const lift = site.modernGrade - G;
  volume(out, site.modern, site.foundation - G, 15.35 + lift, C.modern);
  volume(out, site.modernFront, 15.35 + lift, 30.8 + lift, C.modern);
  volume(out, site.modernCrown, 30.8 + lift, 33.92 + lift, C.plaster);
  volume(out, site.linkRear, site.foundation - G, 13.84, C.modern);
  volume(out, site.link, 4.59, 12.25, C.glass, 'glass');
  volume(out, site.link, 12.23, 12.62, C.deep, 'stone');
  for (const d of [-9.3, -22.8])
    box(out, 'stone', 35.11, 35.91, 0.2, 4.81, d - 0.56, d + 0.54, C.deep);
  if (level > 1)
    for (const d of [-6.07, -8.87, -11.67, -14.47, -17.27, -20.07, -22.87, -25.67, -28.14]) {
      box(out, 'stone', 33.423, 33.606, 4.62, 12.22, d - 0.057, d + 0.057, C.deep);
      box(out, 'stone', 42.31, 42.49, 4.62, 12.22, d - 0.057, d + 0.057, C.deep);
    }
  const A = facade(xz(P(0, 0, -0.73)), F.along),
    u = 71.7;
  const band = (slot, a, b, y, h, c, d, color) =>
    box(out, slot, a, b, y + lift, h + lift, c, d, color);
  band('stone', 49.6, 93.59, 0.39, 1.67, -0.82, 0.71, C.base);
  band('stone', 49.65, 93.57, 29.63, 30.04, -0.78, -0.51, C.stone);
  band('stone', 49.68, 93.56, 33.22, 33.81, -0.79, -0.52, C.ivory);
  for (const x of [58.16, 71.64, 85.32]) {
    window(out, A, x, 28.68 + lift, 5.17, 4.42, level, { dark: C.glass });
    if (level > 0)
      for (const j of [-1.29, 1.29])
        band('stone', x + j - 0.061, x + j + 0.061, 28.72, 33.06, -0.739, -0.504, C.ivory);
  }
  window(out, A, u, 14.97 + lift, 22.69, 5.73, level, { dark: C.glass });
  if (level > 0)
    for (let i = -4; i <= 4; i++)
      band('stone', u + i * 2.22 - 0.062, u + i * 2.22 + 0.062, 15.0, 20.59, -0.77, -0.49, C.deep);
  band('stone', u - 14.25, u - 10.81, 1.62, 16.66, -0.78, -0.15, C.stone);
  band('stone', u + 10.81, u + 14.25, 1.62, 16.66, -0.78, -0.15, C.stone);
  pediment(out, u - 9.15, u + 9.15, 0.634, 1.44, 13.64 + lift, 2.67);
  band('plaster', u - 8.02, u + 8.02, 7.84, 8.91, -1.01, 3.28, C.ivory);
  pediment(out, u - 8.38, u + 8.38, 3.34, 4.1, 8.88 + lift, 2.75);
  band('stone', u - 9.14, u + 9.14, 0.18, 1.31, -1.1, 4.94, C.stone);
  for (const x of [-6.72, -4.01, -1.34, 1.34, 4.01, 6.72])
    column(out, xz(P(u + x, 0, 2.71)), 1.29 + lift, 6.61, 0.39, level);
  for (const x of [-17, -11.2, 11.2, 17])
    window(out, A, u + x, 2.73 + lift, 2.94, 3.88, level, { dark: C.glass });
  for (const x of [-4.32, 0, 4.32]) window(out, A, u + x, 1.49 + lift, 2.78, 4.68, level);
}

function statue(out, level) {
  const {
    center: [u, d],
    width,
    depth,
    grade,
  } = site.pool;
  const ground = grade - G;
  box(
    out,
    'base',
    u - width / 2,
    u + width / 2,
    ground - 0.63,
    ground + 0.16,
    d - depth / 2,
    d + depth / 2,
    C.base,
  );
  const [a, b, c, e] = [u - width * 0.5, u + width * 0.5, d - depth * 0.5, d + depth * 0.5];
  quad4(
    out,
    'water',
    P(a + 0.42, ground + 0.169, c + 0.42),
    P(a + 0.42, ground + 0.169, e - 0.42),
    P(b - 0.42, ground + 0.169, e - 0.42),
    P(b - 0.42, ground + 0.169, c + 0.42),
    C.water,
  );
  for (const x of [a, b - 0.34])
    box(out, 'stone', x, x + 0.34, ground + 0.14, ground + 0.32, c, e, C.stone);
  for (const z of [c, e - 0.34])
    box(out, 'stone', a, b, ground + 0.14, ground + 0.32, z, z + 0.34, C.stone);
  for (const [w, y, h] of [
    [2.31, 0.1, 0.31],
    [1.76, 0.31, 0.53],
    [1.49, 0.53, 0.77],
    [0.81, 0.77, 2.24],
    [1.22, 2.24, 2.48],
    [1.45, 2.48, 2.71],
    [1.05, 2.71, 2.83],
  ]) {
    box(out, 'stone', u - w, u + w, ground + y, ground + h, d - w, d + w, C.ivory);
  }
  const y = ground + 2.83;
  const n = level === 0 ? 6 : level === 1 ? 8 : 12;
  const oval = (x, h, z, rx, ry, rz) => {
    const p = xz(P(u + x, 0, d + z));
    const profile =
      level === 0
        ? [
            [-1, 0],
            [0, 1],
            [1, 0],
          ]
        : [
            [-1, 0],
            [-0.62, 0.77],
            [0, 1],
            [0.66, 0.72],
            [1, 0],
          ];
    lathe(
      out,
      'bronze',
      p,
      profile.map(([a, b]) => [G + y + h + a * ry, b * rx, b * rz]),
      n,
      C.bronze,
    );
  };
  oval(0, 1.11, -0.18, 0.52, 0.54, 1.03);
  oval(0, 1.2, 0.65, 0.44, 0.43, 0.47);
  for (const x of [-0.315, 0.315]) {
    for (const z of [-0.66, 0.43])
      box(
        out,
        'bronze',
        u + x - 0.113,
        u + x + 0.113,
        y,
        y + 0.96,
        d + z - 0.135,
        d + z + 0.135,
        C.bronze,
      );
    if (level > 0) oval(x * 0.9, 1.26, 0.66, 0.29, 0.33, 0.133);
  }
  // The elephant faces the street with its trunk curled forward.
  const nodes = [
    [0, 1.24, 0.98],
    [0, 0.96, 1.21],
    [0, 0.6, 1.31],
    [0.02, 0.47, 1.47],
    [0.05, 0.58, 1.61],
  ];
  const r = [0.155, 0.129, 0.1, 0.078, 0.053];
  const loops = nodes.map(([x, h, z], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return P(u + x + r[j] * Math.cos(a), y + h + r[j] * Math.sin(a) * 0.64, d + z);
    }),
  );
  for (const [i, a] of loops.slice(0, -1).entries())
    for (let j = 0; j < n; j++) {
      const b = loops[i + 1],
        k = (j + 1) % n;
      tri(out, 'bronze', a[j], a[k], b[k], C.bronze);
      tri(out, 'bronze', a[j], b[k], b[j], C.bronze);
    }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  historical(out, level);
  courts(out, level);
  modern(out, level);
  statue(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

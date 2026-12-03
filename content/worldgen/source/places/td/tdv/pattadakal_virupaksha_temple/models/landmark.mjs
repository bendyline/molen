import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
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
  sand: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  shade: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  carve: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
};
const sand = ['a48a6c', 'a2866b', 'b09a7a', '987d64', 'ae8e72', '9d866c'].map(rgb);
const tab = ['c4a88a', 'b79877', 'bda185', 'c0a581', 'a88c71'].map(rgb);
const drip = rgb('756451'),
  deep = rgb('554a3e'),
  dark = rgb('413830'),
  sill = rgb('a18c71');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const box = (x0, x1, z0, z1) => [xz(x0, z0), xz(x0, z1), xz(x1, z1), xz(x1, z0)];
const centered = (x, z, w, d) => box(x - w, x + w, z - d, z + d);
const face = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);
const tint = (color, k) => color.map((c) => Math.min(0.99, k * c));
const hash = (a, b) =>
  (((Math.imul(a + 481, 637176223) ^ Math.imul(b + 629, 521583527)) >>> 0) % 2039) / 2038;
const mix = (a, b, t) => a + (b - a) * t;
const slab = (o, s, r, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, r, y0, y1, c, { bottom: true });
const block = (o, s, f, u, v, a, b, d, e, c) =>
  fbox(o, s, f, u, v, a, b, d, e, c, { bottom: true });
const panel = (o, s, f, u, v, a, b, d, c) =>
  quad4(o, s, f.P(u, a, d), f.P(v, a, d), f.P(v, b, d), f.P(u, b, d), c);

const raised = 1.32,
  eave = 5.08;
const hall = box(-3.47, 13.01, -8.8, 9.48);
const sanctuary = box(-17.5, -3.35, -6.4, 6.68);
const hallPortals = [
  { id: 'sanctuary', u: 9.45, half: 1.17, depth: 0, frontY: 0 },
  { id: 'south', u: 8.57, half: 0.96, depth: 4.66, frontY: 4.2, body: site.porches.south },
  { id: 'east', u: 9.48, half: 1.13, depth: 4.83, frontY: 6.54, body: site.porches.east },
  { id: 'north', u: 8.405, half: 1.03, depth: 4.6, frontY: 4.69, body: site.porches.north },
];

function ashlar(out, f, a, b, lo, hi, level, salt) {
  if (level < 2) return;
  const cols = Math.ceil((b - a) / (level === 3 ? 1.07 : 1.72)),
    rows = Math.ceil((hi - lo) / (level === 3 ? 0.34 : 0.61));
  const w = (b - a) / cols,
    h = (hi - lo) / rows;
  for (let j = 0; j < rows; j++) {
    const shift = (j % 2) * 0.42 * w;
    for (let i = 0; i <= cols; i++) {
      const g = hash(i + j * 25, salt),
        p = hash(Math.floor(i / 3), salt + Math.floor(j / 3) + 13);
      if (g > 0.68 && p > 0.38) continue;
      const u = Math.max(a, a + i * w - shift) + 0.024,
        v = Math.min(b, a + (i + 1) * w - shift) - 0.018;
      if (v - u < 0.096) continue;
      const y = lo + (j + 0.053) * h,
        t = lo + (j + 0.941) * h,
        d = 0.012 + 0.021 * g;
      panel(
        out,
        'sand',
        f,
        u,
        v,
        y,
        t,
        d,
        tint(sand[(i + j + salt) % 6], 0.82 + 0.18 * p + 0.12 * g),
      );
    }
  }
}

function pilaster(out, f, u, y, h, w, d, level, color) {
  const bands = [
    [0, 0.065, 1.18, 1.22],
    [0.06, 0.139, 1.03, 1.12],
    [0.135, 0.706, 0.77, 0.84],
    [0.701, 0.783, 0.91, 1.0],
    [0.78, 0.834, 1.14, 1.13],
    [0.83, 0.883, 0.98, 1.02],
    [0.88, 1, 1.24, 1.26],
  ];
  const keep = level <= 1 ? [0, 2, 6] : level === 2 ? [0, 2, 4, 6] : bands.map((_, i) => i);
  for (const [j, k] of keep.entries()) {
    const [lo, hi, s, t] = bands[k],
      end = keep[j + 1] === undefined ? hi : bands[keep[j + 1]][0] + 0.009;
    block(
      out,
      k === 2 ? 'sand' : 'carve',
      f,
      u - w * s,
      u + w * s,
      y + lo * h,
      y + end * h,
      -0.083,
      d * t,
      tint(color, k === 2 ? 0.94 : 1.0),
    );
  }
}
function standingRelief(out, f, u, h, w, level, seed, d) {
  const c = tint(tab[seed % 5], 0.9 + 0.14 * hash(seed, 11));
  const raised = [
    [-0.01, 0, 0.24, 0.02],
    [0.04, 0.13, 0.22, 0.083],
    [-0.03, 0.38, 0.197, 0.093],
    [-0.01, 0.55, 0.156, 0.103],
    [0.035, 0.76, 0.27, 0.115],
    [0.02, 0.87, 0.29, 0.087],
    [-0.03, 0.97, 0.13, 0.062],
    [-0.01, 1.03, 0.09, 0.049],
  ];
  const shape = level === 2 ? [raised[0], raised[2], raised[3], raised[5], raised[7]] : raised;
  let prev;
  for (const [dx, y, hw, q] of shape) {
    const U = u + w * dx,
      Y = h + y * w;
    const pts = [f.P(U - hw * w, Y, d), f.P(U, Y, d + q * w), f.P(U + hw * w, Y, d)];
    if (prev)
      for (let k = 0; k < 2; k++) quad4(out, 'carve', prev[k], prev[k + 1], pts[k + 1], pts[k], c);
    prev = pts;
  }
  const hp = d + 0.047 * w;
  block(
    out,
    'carve',
    f,
    u - 0.08 * w,
    u + 0.087 * w,
    h + 1.016 * w,
    h + 1.198 * w,
    hp - 0.037,
    hp + 0.112 * w,
    c,
  );
  if (level === 3) {
    const bands = [
      [
        [u - 0.158 * w, 0.78],
        [u - 0.218 * w, 0.59],
        [u - 0.04 * w, 0.46],
      ],
      [
        [u + 0.187 * w, 0.77],
        [u + 0.243 * w, 0.58],
        [u + 0.111 * w, 0.49],
      ],
    ];
    for (const [a, b, e] of bands)
      tri(
        out,
        'carve',
        f.P(a[0], h + a[1] * w, d + 0.095),
        f.P(b[0], h + b[1] * w, d + 0.148),
        f.P(e[0], h + e[1] * w, d + 0.095),
        c,
      );
  }
}
function frameNiche(out, f, u, y, w, h, level, seed) {
  const color = tab[seed % 5];
  if (level === 0) return;
  const a = u - w * 0.5,
    b = u + w * 0.5;
  if (level === 1) {
    block(out, 'carve', f, a - 0.16, b + 0.16, y, y + h, -0.022, 0.118, color);
    panel(out, 'shade', f, a + 0.11, b - 0.11, y + 0.15, y + h - 0.28, 0.123, deep);
    return;
  }
  panel(out, 'shade', f, a, b, y + 0.12, y + h - 0.2, 0.046, deep);
  for (const sign of [-1, 1]) {
    const x = u + sign * w * 0.57;
    pilaster(out, f, x, y, h, 0.12, 0.205, level, color);
  }
  block(out, 'carve', f, a - 0.18, b + 0.18, y - 0.075, y + 0.075, -0.035, 0.24, color);
  block(out, 'sand', f, a - 0.22, b + 0.23, y + h - 0.09, y + h + 0.078, -0.033, 0.26, sand[1]);
  const arch = roundArch(w * 0.49, level === 3 ? 8 : 4);
  const outer = roundArch(w * 0.66, level === 3 ? 8 : 4);
  for (let i = 1; i < arch.length; i++) {
    const [p, q] = [arch[i - 1], arch[i]],
      [r, s] = [outer[i], outer[i - 1]],
      Y = y + h + 0.06;
    quad4(
      out,
      'carve',
      f.P(u + p[0], Y + p[1], 0.227),
      f.P(u + q[0], Y + q[1], 0.227),
      f.P(u + r[0], Y + r[1], 0.227),
      f.P(u + s[0], Y + s[1], 0.227),
      tint(color, 0.9 + 0.12 * hash(i, seed)),
    );
  }
  if (level >= 2 && seed % 7 !== 3)
    standingRelief(out, f, u, y + 0.23, h * 0.62, level, seed, 0.073);
}
function lattice(out, f, u, y, w, h, level) {
  if (level === 0) return;
  const c = tab[0];
  block(out, 'carve', f, u - w * 0.58, u + w * 0.58, y - 0.084, y + h + 0.092, -0.01, 0.206, c);
  panel(out, 'shade', f, u - w * 0.46, u + w * 0.46, y + 0.025, y + h - 0.026, 0.209, dark);
  if (level === 1) return;
  const n = 3,
    m = level === 2 ? 4 : 5;
  for (let i = 1; i < n; i++) {
    const U = u - w * 0.46 + (i * 0.92 * w) / n;
    block(out, 'carve', f, U - 0.052, U + 0.052, y, y + h, 0.201, 0.274, c);
  }
  for (let j = 1; j < m; j++) {
    const Y = y + (h * j) / m;
    block(
      out,
      'carve',
      f,
      u - w * 0.465,
      u + w * 0.465,
      Y - 0.052,
      Y + 0.052,
      0.201,
      0.252,
      tint(c, 0.91),
    );
  }
}
function decoration(out, f, a, b, level, seed) {
  if (level === 0) return;
  const n = Math.max(1, Math.round((b - a) / (level === 3 ? 2.35 : 3.1)));
  const w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + (i + 0.5) * w;
    if (w > 1.62) {
      if ((i + seed) % 4 === 1) lattice(out, f, u, 2.29, Math.min(w * 0.53, 1.29), 1.42, level);
      else frameNiche(out, f, u, 1.86, Math.min(w * 0.58, 1.28), 2.04, level, seed + i);
    }
    if (i > 0 && level >= 2 && (level === 3 || i % 2 === 0))
      pilaster(out, f, a + i * w, 1.43, 3.51, 0.19, 0.17, level, sand[(seed + i) % 6]);
  }
}
function frieze(out, f, a, b, y, level, seed) {
  if (level < 2) return;
  const count = Math.max(2, Math.floor((b - a) / 0.61));
  for (let i = 0; i < count; i++) {
    const u = a + ((b - a) * (i + 0.5)) / count;
    const w = ((b - a) / count) * 0.38,
      d = 0.138 + hash(seed, i) * 0.061;
    if (i % 7 === 5) continue;
    const y0 = y + 0.07,
      y1 = y + 0.28;
    const c = tint(tab[(i + seed) % 5], 0.79 + 0.21 * hash(i, seed));
    const outline = [
      f.P(u - w * 1.4, y0, d),
      f.P(u - w * 0.9, y0 + 0.1, d + 0.036),
      f.P(u - w * 0.75, y1, d + 0.12),
      f.P(u + w * 0.31, y1 + 0.032, d + 0.14),
      f.P(u + w * 0.83, y1 - 0.04, d + 0.08),
      f.P(u + w * 0.86, y0 + 0.04, d),
    ];
    fan(out, 'carve', outline.toReversed(), c);
    if (level === 3)
      block(
        out,
        'carve',
        f,
        u - w * 0.63,
        u + w * 0.42,
        y0 - 0.009,
        y0 + 0.07,
        d - 0.017,
        d + 0.084,
        c,
      );
  }
}
function plinth(out, level) {
  slab(out, 'shade', site.outline, -1.71, -0.61, sill);
  const rim = [
    [-17.89, -6.61],
    [-17.95, 6.82],
    [-3.18, 7.0],
    [-3.18, 9.79],
    [13.46, 9.79],
    [13.49, -9.2],
    [-4.23, -9.25],
    [-4.29, -6.65],
  ];
  const profile = [
    [-1.71, 0.17, 1, 'shade', sill],
    [0.15, 0.44, 0.999, 'sand', sand[2]],
    [0.42, 0.66, 0.986, 'sand', sand[3]],
    [0.64, 0.83, 0.996, 'carve', tab[1]],
    [0.807, 1.091, 0.978, 'sand', sand[1]],
    [1.075, 1.32, 0.985, 'carve', tab[4]],
  ];
  const keep = level === 0 ? [0, 2, 5] : level === 1 ? [0, 1, 3, 5] : profile.map((_, i) => i);
  for (const [j, k] of keep.entries()) {
    const [a, b, s, slot, c] = profile[k];
    const y = keep[j + 1] === undefined ? b : profile[keep[j + 1]][0] + 0.021;
    slab(
      out,
      slot,
      rim.map(([x, z]) => xz(x * s, z * s)),
      a,
      y,
      c,
    );
  }
}
function wallCorners(out, ring, level, salt) {
  for (let i = 0; i < 4; i++) {
    const f = face(ring, i);
    const p = hallPortals[i],
      mid = ring === hall ? p.u : 0,
      half = ring === hall ? p.half : 0;
    const y0 = raised - 0.027,
      y1 = eave - 0.023,
      t = 4.27;
    const gaps =
      ring === hall
        ? [
            [0.005, mid - half],
            [mid + half, f.length - 0.005],
          ]
        : [[0.006, f.length - 0.007]];
    for (const [j, [a, b]] of gaps.entries()) {
      if (b - a < 0.18) continue;
      block(out, 'sand', f, a, b, y0, y1, -0.64, 0, sand[(salt + i + j) % 6]);
      ashlar(out, f, a + 0.027, b - 0.023, y0 + 0.031, y1 - 0.091, level, salt + i * 7 + j);
      decoration(out, f, a + 0.17, b - 0.17, level, salt + i + j * 3);
      frieze(out, f, a + 0.12, b - 0.12, 0.875, level, salt + i + j);
    }
    if (ring === hall)
      block(
        out,
        'sand',
        f,
        mid - half - 0.011,
        mid + half + 0.012,
        t,
        y1,
        -0.64,
        0,
        sand[(i + 1) % 6],
      );
    if (level === 0) continue;
    for (const [lo, hi, depth] of [
      [4.6, 4.83, 0.19],
      [4.816, 5.01, 0.27],
      [5.0, 5.147, 0.41],
    ]) {
      block(
        out,
        'carve',
        f,
        0.018,
        f.length - 0.018,
        lo,
        hi - i * 0.009,
        -0.137,
        depth,
        tab[(salt + i) % 5],
      );
    }
  }
}
function porch(out, level, place) {
  const i = hallPortals.indexOf(place),
    f = face(hall, i);
  const { u, depth: d, frontY, body, half } = place;
  const w = frontY * 0.5,
    from = body.floor - site.terrainDatum,
    y0 = raised - 0.02;
  block(out, 'sand', f, u - w + 0.07, u + w - 0.07, from - 0.43, y0, -0.056, d * 0.524, sand[1]);
  for (const [a, b] of [
    [u - w + 0.066, u - half - 0.3],
    [u + half + 0.3, u + w - 0.066],
  ]) {
    block(out, 'sand', f, a, b, from - 0.43, y0, d * 0.5, d - 0.26, sand[2]);
  }
  const n = level === 0 ? 3 : level === 1 ? 5 : 8;
  for (let k = 0; k < n; k++) {
    const q = k / n,
      t = (k + 1) / n,
      toe = d - 0.02 - d * 0.47 * q;
    const y = mix(from + 0.08, raised, t);
    block(
      out,
      k % 3 === 0 ? 'shade' : 'sand',
      f,
      u - half - 0.34 + q * 0.075,
      u + half + 0.34 - q * 0.075,
      from - 0.37,
      y,
      toe - (d * 0.48) / n - 0.12,
      toe,
      tint(sand[(k + i) % 6], 0.81 + 0.15 * hash(k, i)),
    );
  }
  const roofW = w + 0.22,
    backs = level === 0 ? [0.31] : [0.36, d - 0.54];
  for (const D of backs)
    for (const sign of [-1, 1]) {
      const U = u + sign * (w - 0.44),
        col = level === 3 ? 0.319 : 0.3;
      const rings =
        level === 0
          ? [[raised - 0.01, 5.17, 0.33]]
          : level === 1
            ? [
                [raised - 0.01, 4.46, 0.31],
                [4.44, 4.84, 0.428],
              ]
            : [
                [raised - 0.03, 1.62, 0.37],
                [1.6, 1.79, 0.35],
                [1.775, 3.98, 0.268],
                [3.97, 4.24, 0.335],
                [4.22, 4.46, 0.382],
                [4.441, 4.88, 0.451],
              ];
      for (const [j, [a, b, r]] of rings.entries())
        block(
          out,
          j % 2 === 0 ? 'sand' : 'carve',
          f,
          U - r,
          U + r,
          a,
          b,
          D - (col * r) / 0.31,
          D + (col * r) / 0.31,
          tab[(i + j + 2) % 5],
        );
      if (level >= 2) standingRelief(out, f, U, 2.01, 1.37, level, i + 557, D + col + 0.018);
    }
  for (const [a, b, lt, over] of [
    [4.71, 4.93, 0.95, 0.045],
    [4.912, 5.133, 1, 0.13],
    [5.11, 5.29, 1.04, 0.26],
    [5.27, 5.52, 1.0, 0.19],
    [5.503, 5.73, 0.944, 0.066],
  ]) {
    if (level === 0 && a !== 5.11) continue;
    block(out, 'carve', f, u - roofW * lt, u + roofW * lt, a, b, -0.15, d + over, tab[(i + 2) % 5]);
  }
  if (level >= 1)
    for (const sign of [-1, 1]) {
      const x = u + sign * (half + 0.39);
      block(
        out,
        'carve',
        f,
        x - 0.23,
        x + 0.23,
        raised - 0.09,
        raised + 0.36,
        d - 0.48,
        d + 0.014,
        tab[i % 5],
      );
      block(
        out,
        'shade',
        f,
        x - 0.31,
        x + 0.31,
        raised + 0.34,
        raised + 0.45,
        d - 0.51,
        d + 0.071,
        drip,
      );
    }
}
function hallRoof(out, level) {
  for (const [a, b, ring, c] of [
    [4.95, 5.18, box(-3.77, 13.37, -9.02, 9.68), sand[3]],
    [5.159, 5.36, box(-3.92, 13.5, -9.23, 9.86), tab[1]],
    [5.34, 5.61, box(-3.73, 13.26, -8.99, 9.59), tab[4]],
    [5.59, 5.89, box(-3.39, 12.79, -8.34, 9.11), sand[4]],
  ])
    slab(out, b === 5.89 ? 'sand' : 'carve', ring, a, b, c);
  if (level < 2) return;
  const edge = box(-3.42, 12.82, -8.37, 9.12);
  for (let f = 0; f < 4; f++) {
    const wall = face(edge, f),
      n = Math.floor(wall.length / 2.18);
    for (let i = 0; i < n; i++) {
      const u = (wall.length * (i + 0.5)) / n;
      shrine(out, wall, u, 5.73, 0.59, level, f * 9 + i);
    }
  }
}
function shrine(out, f, u, y, w, level, salt) {
  const c = tab[salt % 5];
  if (level === 3) block(out, 'carve', f, u - w, u + w, y, y + 0.19, -0.3, 0.64, tint(c, 0.91));
  block(
    out,
    'sand',
    f,
    u - w * 0.82,
    u + w * 0.82,
    y + (level === 3 ? 0.17 : 0),
    y + 0.62,
    -0.28,
    0.53,
    c,
  );
  block(
    out,
    'carve',
    f,
    u - w * 1.035,
    u + w * 1.035,
    y + 0.605,
    y + 0.805,
    -0.33,
    0.685,
    tint(c, 0.94),
  );
  if (level >= 2)
    block(
      out,
      'carve',
      f,
      u - w * 0.84,
      u + w * 0.84,
      y + 0.79,
      y + 0.96,
      -0.25,
      0.56,
      tint(c, 1.03),
    );
  if (level >= 2) {
    const r = w * 0.46;
    const points = [
      f.P(u - r, y + 0.293, 0.548),
      f.P(u + r, y + 0.293, 0.548),
      ...roundArch(r, level === 3 ? 6 : 3)
        .toReversed()
        .map(([x, h]) => f.P(u + x, y + 0.403 + h * 0.47, 0.548)),
    ];
    fan(out, 'shade', points, deep);
    if (level === 3) {
      block(out, 'carve', f, u - 0.066, u + 0.066, y + 0.412, y + 0.609, 0.545, 0.61, c);
      block(out, 'sand', f, u - w * 0.241, u + w * 0.244, y + 0.941, y + 1.045, 0.037, 0.31, c);
    }
  }
}
const towerX = -10.67;
function vimana(out, level) {
  const storeys = [
    [4.91, 7.18, 6.45, 5.78],
    [7.145, 9.57, 5.23, 4.89],
    [9.54, 11.75, 4.11, 3.88],
    [11.72, 13.51, 2.98, 2.79],
  ];
  for (const [j, [lo, hi, x, z]] of storeys.entries()) {
    const h = hi - lo,
      xr = x - 0.19,
      zr = z - 0.18;
    const bands =
      level === 0
        ? [
            [lo, hi - 0.21, x - 0.26, z - 0.27, 'sand'],
            [hi - 0.23, hi, x + 0.18, z + 0.13, 'carve'],
          ]
        : [
            [lo, lo + 0.24, x, z, 'carve'],
            [lo + 0.221, lo + 0.41, x + 0.11, z + 0.115, 'shade'],
            [lo + 0.391, hi - 0.39, xr, zr, 'sand'],
            [hi - 0.412, hi - 0.226, x + 0.034, z + 0.025, 'carve'],
            [hi - 0.239, hi - 0.08, x + 0.19, z + 0.162, 'carve'],
            [hi - 0.097, hi, x + 0.084, z + 0.082, 'shade'],
          ];
    for (const [i, [a, b, w, d, s]] of bands.entries())
      slab(
        out,
        s,
        centered(towerX, 0, w, d),
        a,
        b,
        tint(sand[(i + j) % 6], 0.84 + 0.18 * hash(i, j + 7)),
      );
    if (level === 0) continue;
    const rim = centered(towerX, 0, xr, zr);
    for (let i = 0; i < 4; i++) {
      const f = face(rim, i);
      const n = level === 1 ? 1 : j === 3 || level === 2 ? 2 : 3;
      for (let k = 0; k < n; k++) {
        const u = (f.length * (k + 0.5)) / n;
        shrine(
          out,
          f,
          u,
          lo + h * 0.28,
          j === 0 ? 1.18 : j === 1 ? 0.96 : 0.78,
          level,
          j * 10 + i * 3 + k,
        );
      }
      if (level >= 2)
        ashlar(out, f, 0.021, f.length - 0.023, lo + 0.459, hi - 0.523, level, j * 5 + i);
    }
  }
  const n = [8, 12, 16, 24][level];
  const dome = [
    [13.44, 2.21, 2.08],
    [13.65, 2.27, 2.09],
    [13.79, 2.38, 2.18],
    [14.01, 2.43, 2.19],
    [14.3, 2.28, 2.03],
    [14.62, 1.92, 1.75],
    [14.86, 1.47, 1.33],
    [14.97, 1.14, 1.02],
  ];
  lathe(
    out,
    'carve',
    xz(towerX, 0),
    level === 0 ? [dome[0], dome[3], dome[6], dome[7]] : dome,
    n,
    tab[0],
    { capBottom: true, rotation: Math.PI / 4 },
  );
  lathe(
    out,
    'sand',
    xz(towerX, 0),
    [
      [14.92, 0.57, 0.57],
      [15.1, 0.66, 0.66],
      [15.22, 0.504, 0.504],
      [15.35, 0.36, 0.34],
      [15.57, 0.211, 0.194],
      [15.81, 0.094, 0.092],
      [15.87, 0, 0],
    ],
    n,
    tab[2],
    { capBottom: true },
  );
  if (level >= 1) {
    const f = wallFace(xz(-3.85, 2.64), xz(-3.85, -2.64)),
      u = f.length / 2;
    block(out, 'sand', f, u - 2.38, u + 2.38, 5.46, 7.18, -2.61, 0.1, sand[0]);
    block(out, 'carve', f, u - 2.48, u + 2.48, 7.143, 7.45, -2.68, 0.32, tab[2]);
    const arch = roundArch(1.74, level === 3 ? 10 : 5)
      .toReversed()
      .map(([x, y]) => f.P(u + x, 7.39 + y * 0.86, 0.279));
    fan(out, 'carve', [f.P(u - 1.77, 7.18, 0.279), f.P(u + 1.77, 7.18, 0.279), ...arch], tab[1]);
    if (level >= 2) frameNiche(out, f, u, 6.14, 1.51, 1.91, level, 34);
  }
}
function build(out, level) {
  plinth(out, level);
  wallCorners(out, sanctuary, level, 2);
  wallCorners(out, hall, level, 6);
  for (const p of hallPortals) if (p.depth > 0) porch(out, level, p);
  hallRoof(out, level);
  vimana(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

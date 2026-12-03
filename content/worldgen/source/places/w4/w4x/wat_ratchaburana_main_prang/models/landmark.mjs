import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  weathered: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
};
const brick = ['8d684f', '98745b', '805e4c', '725641', '9d7557'].map(rgb);
const lime = ['b1a792', 'b9af9b', 'a19783', 'a8a08d', '958d78'].map(rgb);
const shade = rgb('655e4e'),
  moss = rgb('797659');
const interior = rgb('332923');
const { east, south } = site.axes;
const [west, ex, north, sz] = site.base;
const hx = (ex - west) / 2,
  hz = (sz - north) / 2;
const tint = (c, t) => c.map((v) => Math.min(0.99, v * t));
const mix = (a, b, t) => a + (b - a) * t;
const hash = (i, j) =>
  (((Math.imul(i + 197, 1758823927) ^ Math.imul(j + 89, 721474423)) >>> 0) % 8191) / 8190;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const pos = (x, y, z) => {
  const [a, b] = xz(x, z);
  return [a, y, b];
};
const F = (u, v, x, z) => wallFace(xz(u, v), xz(x, z));
const face = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);
const octagon = (a, b, c) =>
  [
    [-a, -b + c],
    [-a, b - c],
    [-a + c, b],
    [a - c, b],
    [a, b - c],
    [a, -b + c],
    [a - c, -b],
    [-a + c, -b],
  ].map((p) => xz(...p));
const rect = (x, z, w, l) =>
  [
    [x - w, z - l],
    [x - w, z + l],
    [x + w, z + l],
    [x + w, z - l],
  ].map((p) => xz(...p));
function slab(out, slot, ring, a, b, c) {
  extrude(withFootprintCaps(out), slot, ring, a, b, c);
}
function trim(out, slot, f, a, b, y, h, d, c) {
  fbox(out, slot, f, a, b, y, y + h, -0.19, d, c);
}

function panels(out, f, a, b, y, h, level, salt, wear) {
  if (level < 2) return;
  const n = Math.max(1, Math.round((b - a) / (level === 3 ? 0.65 : 1.22))),
    rows = Math.max(1, Math.round(h / (level === 3 ? 0.29 : 0.51)));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i <= n; i++) {
      const t = j % 2 === 0 ? 0 : 0.45;
      const u = Math.max(a, mix(a, b, (i - t) / n)) + 0.023,
        v = Math.min(b, mix(a, b, (i + 1 - t) / n)) - 0.025;
      if (v - u < 0.06) continue;
      const q = hash(i + j * 31, salt),
        p = hash(salt + i, Math.floor(j / 3));
      const H = y + (h * (j + 0.04)) / rows,
        T = y + (h * (j + 0.96)) / rows,
        D = 0.012 + 0.043 * q;
      const color =
        q > wear
          ? tint(lime[(i + j + salt) % lime.length], 0.84 + 0.22 * p)
          : tint(brick[(i + j + salt) % brick.length], 0.81 + 0.18 * p);
      quad4(
        out,
        q > wear ? 'plaster' : 'brick',
        f.P(u, H, D),
        f.P(v, H, D),
        f.P(v, T, D),
        f.P(u, T, D),
        color,
      );
    }
}

const portalFloor = 8.58;
function pedestal(out, level) {
  slab(out, 'weathered', site.outline.toReversed(), -1.66, 0.11, tint(brick[2], 0.91));
  const courses = [
    [0.08, 0.74, 0, 0.1],
    [0.7, 1.43, 0.22, 0.22],
    [1.41, 2.02, 0.42, 0.27],
    [1.98, 2.72, 0.33, 0.35],
    [2.67, 3.45, 0.75, 0.52],
    [3.43, 4.28, 1.07, 0.62],
    [4.24, 4.91, 1.33, 0.73],
    [4.87, 5.24, 1.24, 0.74],
    [5.21, 5.87, 1.81, 1.03],
    [5.84, 6.54, 2.05, 1.13],
    [6.51, 7.11, 2.35, 1.25],
    [7.08, 7.66, 2.62, 1.44],
    [7.62, 8.1, 2.84, 1.69],
    [8.06, portalFloor, 3.05, 1.82],
  ];
  const chosen =
    level === 0
      ? [0, 3, 7, 13]
      : level === 1
        ? [0, 2, 4, 6, 8, 10, 12, 13]
        : courses.map((_, i) => i);
  for (const [q, j] of chosen.entries()) {
    const [y, h, o, e] = courses[j],
      c = j % 4 === 2 || j % 4 === 3 ? brick[j % brick.length] : lime[j % lime.length];
    const ring = octagon(hx - o, hz - o, 5.53 - e);
    const t = chosen[q + 1] === undefined ? h : courses[chosen[q + 1]][0] + 0.055;
    slab(
      out,
      j % 4 === 2 || j % 4 === 3 ? 'brick' : 'weathered',
      ring,
      y,
      t,
      tint(c, 0.76 + 0.21 * hash(j, 71)),
    );
    for (let i = 0; i < ring.length; i++) {
      const f = face(ring, i);
      if (i === 4) continue;
      panels(
        out,
        f,
        0.049,
        f.length - 0.049,
        y + 0.023,
        t - y - 0.065,
        level,
        63 + i * 7 + j * 13,
        0.71,
      );
    }
  }
  const f = F(7.13, hz - 2.72, 7.13, -hz + 2.72),
    mid = f.length * 0.5 - site.stairs.offset;
  const run = site.stairs.toe - 7.13,
    n = [3, 9, 20, 34][level],
    ground = site.stairs.floor - site.terrainDatum;
  for (let i = 0; i < n; i++) {
    const q = i / n,
      w = mix(1.58, 2.71, q),
      y = mix(portalFloor + 0.018, ground + 0.07, q);
    const u = run * q - 0.013,
      v = (run * (i + 1)) / n + 0.018;
    fbox(
      out,
      'brick',
      f,
      mid - w,
      mid + w,
      ground - 0.29,
      y,
      u,
      v,
      tint(brick[(i + 3) % brick.length], 0.86 + 0.2 * hash(i, 23)),
    );
    if (level >= 2)
      trim(
        out,
        'weathered',
        f,
        mid - w + 0.03,
        mid + w - 0.03,
        y - 0.041,
        0.043,
        v,
        tint(lime[2], 0.61),
      );
  }
  if (level > 0)
    for (const k of [-1, 1]) {
      const seg = [0, 5, 11, 17][level];
      for (let i = 0; i < seg; i++) {
        const r = i / seg,
          end = (i + 1) / seg,
          z = mid + k * mix(2.8, 2.92, r),
          W = mix(0.74, 0.44, r);
        const y = mix(portalFloor - 0.3, ground + 0.17, r) + 0.17 * hash(i, k + 19);
        fbox(
          out,
          'stone',
          f,
          z - W,
          z + W,
          ground - 0.26,
          y,
          r * run - 0.08,
          end * run + 0.014,
          tint(i % 3 === 0 ? brick[0] : shade, 0.92 + 0.1 * hash(i, k + 1)),
        );
        if (level >= 2)
          fbox(
            out,
            'weathered',
            f,
            z - W + 0.08,
            z + W - 0.07,
            y - 0.092,
            y + 0.089,
            r * run - 0.044,
            end * run - 0.022,
            tint(lime[(i + 2) % lime.length], 0.77),
          );
      }
    }
}

function steppedGable(out, f, u, y, w, H, level, seed) {
  const ridge = [
    [0, 1],
    [0.17, 0.94],
    [0.4, 0.87],
    [0.52, 0.8],
    [0.66, 0.72],
    [0.78, 0.59],
    [0.9, 0.39],
    [1, 0.064],
  ];
  const p = (x, t, d) => f.P(u + x * w, y + t * H, d);
  const N = level === 0 ? [0, 2, 4, 6, 7] : ridge.map((_, i) => i);
  for (let r = 1; r < N.length; r++) {
    const [a, b] = ridge[N[r - 1]],
      [t, W] = ridge[N[r]],
      Z = 0.47 - 0.3 * a;
    const A = p(-b, a - 0.004, Z),
      B = p(b, a - 0.004, Z),
      C = p(W, t, Z),
      D = p(-W, t, Z);
    const E = p(-b, a - 0.004, -0.47),
      G = p(b, a - 0.004, -0.47),
      J = p(W, t, -0.41),
      K = p(-W, t, -0.41);
    const c = tint(lime[(r + seed) % lime.length], 0.92 + 0.08 * hash(r, seed));
    quad4(out, 'plaster', A, B, C, D, c);
    quad4(out, 'plaster', E, A, D, K, tint(c, 0.85));
    quad4(out, 'plaster', B, G, J, C, tint(c, 0.81));
    if (r === N.length - 1) quad4(out, 'plaster', D, C, J, K, tint(c, 0.94));
  }
  if (level < 1) return;
  for (const k of [-1, 1]) {
    const lines = level === 3 ? [0.57, 0.64, 0.72] : [0.65];
    const curve = [
      [1, 0.042],
      [0.8, 0.15],
      [0.69, 0.28],
      [0.58, 0.405],
      [0.48, 0.49],
      [0.38, 0.54],
      [0.34, 0.633],
      [0.19, 0.716],
      [0.008, 0.82],
    ];
    for (const t of lines)
      for (let j = 1; j < curve.length; j++) {
        const [a, b] = curve[j - 1],
          [g, h] = curve[j];
        const depth0 = 0.586 - 0.26 * b,
          depth1 = 0.586 - 0.26 * h;
        const A = p(k * a * t, b + 0.016, depth0),
          B = p(k * g * t, h + 0.016, depth1),
          C = p(k * g * t, h + 0.056, depth1 + 0.025),
          D = p(k * a * t, b + 0.056, depth0 + 0.02);
        const c = tint(lime[(j + seed) % lime.length], 0.78 + 0.21 * hash(seed, j));
        if (k === 1) {
          tri(out, 'plaster', A, C, B, c);
          tri(out, 'plaster', A, D, C, c);
        } else {
          tri(out, 'plaster', A, B, C, c);
          tri(out, 'plaster', A, C, D, c);
        }
      }
  }
  if (level >= 2) {
    const c = lime[(seed + 2) % lime.length];
    const O = p(0, 0.53, 0.482),
      A = p(-0.061, 0.42, 0.477),
      B = p(0.063, 0.42, 0.474),
      C = p(0.089, 0.484, 0.505),
      D = p(-0.084, 0.484, 0.508);
    tri(out, 'plaster', A, B, O, c);
    tri(out, 'plaster', B, C, O, tint(c, 0.86));
    tri(out, 'plaster', A, O, D, tint(c, 0.9));
  }
}

function porch(out, level, i) {
  const isEast = i === 2;
  const v = isEast ? 6.21 : 5.38;
  const f = face(rect(0, 0, v, 5.46), i),
    mid = f.length * 0.5;
  const width = isEast ? 0.91 : 0.95,
    top = isEast ? 12.54 : 12.1;
  const y = portalFloor - 0.026;
  if (!isEast)
    fbox(
      out,
      'stone',
      f,
      mid - width,
      mid + width,
      y + 0.26,
      top + 0.125,
      -0.06,
      0.085,
      tint(shade, 0.78),
    );
  for (const k of [-1, 1]) {
    const u = mid + k * (width + 0.56);
    fbox(
      out,
      'brick',
      f,
      u - 0.51,
      u + 0.51,
      y,
      top + 0.52,
      -1.81,
      0.024,
      tint(brick[(i + 2) % brick.length], 0.88),
    );
    panels(
      out,
      f,
      u - 0.48,
      u + 0.48,
      y + 0.07,
      top - y + 0.27,
      level,
      43 + i * 11 + Number(k === 1),
      0.24,
    );
    fbox(
      out,
      'plaster',
      f,
      u - 0.48,
      u - 0.25,
      y + 0.74,
      top + 0.31,
      -0.081,
      0.382,
      tint(lime[2], 0.92),
    );
    fbox(
      out,
      'plaster',
      f,
      u + 0.17,
      u + 0.48,
      y + 0.09,
      top + 0.28,
      -0.073,
      0.343,
      tint(lime[(i + 2) % lime.length], 0.9),
    );
    for (const [h, hi, wide] of [
      [0.22, 0.29, 0.6],
      [0.57, 0.21, 0.58],
      [2.9, 0.145, 0.49],
      [3.53, 0.16, 0.51],
    ]) {
      if (level === 0 && h > 0.3) continue;
      trim(
        out,
        'weathered',
        f,
        u - wide,
        u + wide,
        y + h,
        hi,
        0.462,
        tint(lime[(i + 1) % lime.length], 0.81 + 0.05 * k),
      );
    }
  }
  fbox(
    out,
    'stone',
    f,
    mid - 2.12,
    mid + 2.15,
    top,
    top + 0.61,
    -1.03,
    0.394,
    tint(lime[2], 0.89),
    { bottom: true },
  );
  if (level > 0)
    trim(
      out,
      'plaster',
      f,
      mid - 2.19,
      mid + 2.19,
      top + 0.48,
      0.235,
      0.659,
      tint(lime[i % lime.length], 0.97),
    );
  steppedGable(
    out,
    f,
    mid,
    top + 0.61,
    isEast ? 2.21 : 1.96,
    isEast ? 4.82 : 4.25,
    level,
    47 + i * 5,
  );
}

function reliefWing(out, f, u, y, k, level, seed) {
  const n = level >= 3 ? 6 : 3;
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1),
      mult = 1 - 0.27 * t;
    const a = f.P(u + k * 0.133, y + 0.96 + t * 0.56, 0.476),
      b = f.P(u + k * (0.84 - 0.27 * t), y + 0.57 + 1.3 * t, 0.272 + 0.085 * t);
    const c = f.P(u + k * (0.82 - 0.27 * t) * mult, y + 0.84 + 1.14 * t, 0.317 + 0.087 * t);
    const d = f.P(u + k * 0.13, y + 1.18 + t * 0.56, 0.522);
    const color = tint(lime[(j + seed) % lime.length], 0.82 + 0.19 * hash(j, seed));
    if (k === 1) {
      tri(out, 'plaster', a, b, c, color);
      tri(out, 'plaster', a, c, d, color);
    } else {
      tri(out, 'plaster', a, c, b, color);
      tri(out, 'plaster', a, d, c, color);
    }
  }
}
function garuda(out, f, u, y, level, seed) {
  const color = tint(lime[seed % lime.length], 0.91);
  const waist = f.P(u, y + 0.39, 0.43),
    left = f.P(u - 0.233, y + 0.83, 0.447),
    right = f.P(u + 0.23, y + 0.82, 0.445),
    center = f.P(u, y + 1.05, 0.678),
    neck = f.P(u, y + 1.57, 0.47);
  for (const [a, b, c] of [
    [waist, right, center],
    [waist, center, left],
    [left, center, neck],
    [center, right, neck],
  ])
    tri(out, 'plaster', a, b, c, color);
  fbox(out, 'plaster', f, u - 0.114, u + 0.11, y + 1.54, y + 1.84, 0.302, 0.555, tint(color, 0.94));
  const beak = f.P(u, y + 1.64, 0.641);
  tri(
    out,
    'plaster',
    f.P(u - 0.094, y + 1.68, 0.513),
    beak,
    f.P(u + 0.09, y + 1.67, 0.515),
    tint(color, 0.86),
  );
  for (const k of [-1, 1]) {
    reliefWing(out, f, u, y, k, level, seed);
    fbox(
      out,
      'plaster',
      f,
      u + k * 0.098 - 0.067,
      u + k * 0.098 + 0.064,
      y + 0.085,
      y + 0.59,
      0.302,
      0.467,
      tint(color, 0.89),
    );
    if (level >= 2) {
      const a = u + k * 1.04;
      fbox(
        out,
        'plaster',
        f,
        a - 0.083,
        a + 0.091,
        y + 0.09,
        y + 1.27,
        0.051,
        0.19,
        tint(color, 0.83),
      );
      fbox(
        out,
        'plaster',
        f,
        a - 0.064,
        a + 0.064,
        y + 1.22,
        y + 1.46,
        0.051,
        0.214,
        tint(color, 0.94),
      );
    }
  }
}

function body(out, level) {
  const ring = octagon(5.12, 5.05, 1.85);
  const y = portalFloor - 0.023,
    top = 17.94;
  for (let i = 0; i < 8; i++) {
    const f = face(ring, i),
      m = f.length * 0.5;
    const frame =
      i === 4
        ? [
            [0.024, m - 1.12],
            [m + 1.12, f.length - 0.019],
          ]
        : [[0.019, f.length - 0.017]];
    for (const [a, b] of frame) {
      fbox(out, 'brick', f, a, b, y, top, -0.84, 0, tint(brick[i % brick.length], 0.94));
      panels(
        out,
        f,
        a + 0.01,
        b - 0.02,
        y + 0.028,
        top - y - 0.072,
        level,
        31 + i * 7,
        0.64 - (i % 2) * 0.19,
      );
    }
    if (i === 4) {
      fbox(out, 'stone', f, m - 1.18, m + 1.18, 13.18, top, -0.97, 0.039, tint(lime[2], 0.86));
      if (level > 0) {
        const inside = F(1.4, -1.41, 1.4, 1.41);
        fbox(
          out,
          'brick',
          inside,
          0.017,
          inside.length - 0.013,
          portalFloor,
          14.11,
          -0.26,
          0.013,
          interior,
        );
      }
    }
    if (level === 0) continue;
    for (const k of [-1, 1]) {
      const x = m + k * (i % 2 === 0 ? m * 0.76 : m * 0.73),
        h = i % 2 === 0 ? 6.42 : 6.77;
      fbox(
        out,
        'plaster',
        f,
        x - 0.195,
        x + 0.195,
        y + 1.17,
        y + 1.17 + h,
        -0.054,
        0.22,
        tint(lime[(i + 2) % lime.length], 0.91),
      );
      trim(
        out,
        'weathered',
        f,
        x - 0.248,
        x + 0.251,
        y + 1.02,
        0.28,
        0.278,
        tint(lime[i % lime.length], 0.81),
      );
      trim(
        out,
        'plaster',
        f,
        x - 0.306,
        x + 0.306,
        y + 7.62,
        0.27,
        0.328,
        tint(lime[(i + 2) % lime.length], 0.96),
      );
    }
    if (i % 2 === 1) {
      fbox(
        out,
        'plaster',
        f,
        m - 1.05,
        m + 1.05,
        12.16,
        14.29,
        -0.049,
        0.159,
        tint(lime[(i + 2) % lime.length], 0.84),
      );
      garuda(out, f, m, 12.21, level, 59 + i);
    }
  }
  for (let i = 0; i < 4; i++) porch(out, level, i);
  slab(out, 'weathered', octagon(5.14, 5.05, 1.83), 17.79, 18.31, tint(lime[1], 0.86));
}

const crownProfile = [
  [18.04, 4.95],
  [18.43, 4.88],
  [18.72, 4.73],
  [19.16, 4.63],
  [20.94, 4.64],
  [21.18, 4.62],
  [21.51, 4.52],
  [23.4, 4.43],
  [23.61, 4.43],
  [23.88, 4.29],
  [25.7, 4.13],
  [26.0, 4.04],
  [26.24, 3.87],
  [27.95, 3.56],
  [28.18, 3.48],
  [28.43, 3.29],
  [29.87, 2.83],
  [30.15, 2.71],
  [30.39, 2.46],
  [31.56, 1.91],
  [31.81, 1.65],
  [32.67, 1.22],
  [33.44, 0.66],
  [34, 0.19],
];
function crown(out, level) {
  const selected =
    level === 0
      ? [0, 4, 7, 10, 13, 16, 19, 22, 23]
      : level === 1
        ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 23]
        : crownProfile.map((_, i) => i);
  const count = [12, 20, 28, 36][level];
  const P = (row, i) => {
    const [y, R] = crownProfile[row],
      a = (2 * Math.PI * i) / count;
    const r =
      R * (1 + 0.055 * Math.cos(a * 8)) +
      (row > 0 && row < 22 ? (hash(i % count, row) - 0.5) * 0.063 : 0);
    return pos(Math.cos(a) * r, y, Math.sin(a) * r);
  };
  for (let k = 1; k < selected.length; k++) {
    const lo = selected[k - 1],
      hi = selected[k];
    for (let i = 0; i < count; i++) {
      const a = P(lo, i + 1),
        b = P(lo, i),
        c = P(hi, i),
        d = P(hi, i + 1);
      const h = hash(i, hi),
        R = (i + Math.floor(hi / 3)) % lime.length;
      const slot = h > 0.136 ? 'plaster' : 'brick';
      const color = tint(slot === 'plaster' ? lime[R] : brick[R], 0.91 + 0.13 * h);
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, tint(color, 0.98));
      if (hi === 23) tri(out, 'plaster', d, c, pos(0, 34.003, 0), color);
    }
  }
  if (level === 0) return;
  const registers = [
    [18.78, 4.58, 2.1],
    [21.35, 4.42, 1.89],
    [23.82, 4.21, 1.77],
    [26.16, 3.81, 1.62],
    [28.45, 3.22, 1.35],
    [30.38, 2.43, 1.06],
    [32.05, 1.49, 0.65],
  ];
  for (const [j, [y, r, h]] of registers.entries()) {
    const n = level === 1 ? 8 : level === 2 ? 16 : 24;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        c = Math.cos(a),
        s = Math.sin(a),
        w = (0.54 - 0.038 * j) * (i % 2 === 0 ? 1 : 0.66);
      const H = h * (0.86 + 0.196 * hash(j, i));
      const R = r * (1 + 0.055 * Math.cos(8 * a));
      const f = F(c * R - s * w, s * R + c * w, c * R + s * w, s * R - c * w);
      const center = f.length * 0.5,
        p = hash(i, j + 31),
        color = tint(p > 0.15 ? lime[(i + j) % lime.length] : brick[(i + j) % brick.length], 0.91);
      const slot = p > 0.15 ? 'plaster' : 'brick';
      trim(out, slot, f, 0.013, f.length - 0.013, y, 0.173, 0.261, color);
      fbox(out, slot, f, 0.047, f.length - 0.047, y + 0.137, y + H * 0.88, -0.5, 0.188, color);
      if (level >= 2) {
        const A = f.P(0.051, y + H * 0.82, 0.17),
          B = f.P(f.length - 0.053, y + H * 0.82, 0.17),
          C = f.P(center, y + H, 0.134);
        tri(out, slot, A, B, C, tint(color, 0.91));
        if (i % 4 === 0 || p > 0.9)
          trim(out, slot, f, 0.045, f.length - 0.045, y + H * 0.71, 0.093, 0.244, tint(color, 0.9));
      }
    }
  }
}

function build(out, level) {
  pedestal(out, level);
  body(out, level);
  crown(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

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
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
};
const stone = ['83786b', '7f7163', '776b5b', '655f51', '74735b'].map(rgb);
const brick = ['9b7b61', 'a5866b', '8f7360', '8a6e57', '9b8470'].map(rgb);
const sand = rgb('9f9482');
const earth = rgb('766d54');
const moss = rgb('737553');
const joint = rgb('61564a');
const tint = (c, d) => c.map((x) => Math.min(0.99, x * d));
const mix = (a, b, f) => a + (b - a) * f;
const rnd = (a, b) =>
  (((Math.imul(a + 137, 691221783) ^ Math.imul(b + 59, 1489576723)) >>> 0) % 8219) / 8218;
const ring = (x, z, w, l) => [
  [x - w, z - l],
  [x - w, z + l],
  [x + w, z + l],
  [x + w, z - l],
];
const edge = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);

function slab(out, slot, x, z, w, l, y, h, c) {
  extrude(withFootprintCaps(out), slot, ring(x, z, w, l), y, y + h, c);
}
function course(out, slot, f, a, b, y, h, depth, c) {
  fbox(out, slot, f, a, b, y, y + h, -depth * 0.49, depth * 0.51, c);
}
function wall(out, slot, f, a, b, y, t, depth, level, seed) {
  const p = slot === 'brick' ? brick : stone;
  fbox(out, slot, f, a, b, y, t, -depth, 0, level < 2 ? p[seed % p.length] : joint);
  if (level < 2) return;
  const n = Math.max(
    1,
    Math.round(
      (b - a) / (slot === 'brick' ? (level === 3 ? 0.54 : 0.88) : level === 3 ? 0.79 : 1.4),
    ),
  );
  const courses = Math.max(
    1,
    Math.round(
      (t - y) / (slot === 'brick' ? (level === 3 ? 0.24 : 0.38) : level === 3 ? 0.53 : 0.91),
    ),
  );
  for (let j = 0; j < courses; j++) {
    const offset = j % 2 === 1 ? 0.48 : 0;
    const bot = mix(y, t, j / courses) + 0.014,
      top = mix(y, t, (j + 1) / courses) - 0.014;
    for (let i = 0; i <= n; i++) {
      const lo = Math.max(a, mix(a, b, (i - offset) / n)) + 0.021,
        hi = Math.min(b, mix(a, b, (i + 1 - offset) / n)) - 0.021;
      if (hi - lo < 0.09 || top - bot < 0.04) continue;
      const roll = rnd(seed + i, j),
        c = tint(p[(seed + i + j * 3) % p.length], 0.87 + roll * 0.27);
      const z = 0.025 + roll * 0.044;
      const bevel = Math.min(0.04, (hi - lo) * 0.14, (top - bot) * 0.16);
      const front = [
        f.P(lo + bevel, bot + bevel, z),
        f.P(hi - bevel, bot + bevel, z),
        f.P(hi - bevel, top - bevel, z),
        f.P(lo + bevel, top - bevel, z),
      ];
      quad4(out, slot, ...front, c);
      if (level === 2) continue;
      const back = [f.P(lo, bot, 0), f.P(hi, bot, 0), f.P(hi, top, 0), f.P(lo, top, 0)];
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4;
        quad4(out, slot, back[k], back[m], front[m], front[k], tint(c, 0.8 + 0.041 * k));
      }
    }
  }
}

const [hx, hz] = site.half;
const deck = 1.24;
const [length, height, width] = site.surveyDimensions;
const [bodyX, bodyZ] = [length / 2 - 0.82, width / 2 - 0.29];
const shell = ring(0, 0, bodyX, bodyZ);
const porch = edge(shell, 2);
const trim = rgb('998a78');
const profile = [
  [-0.64, 0.79, hx, hz],
  [0.14, 0.27, hx - 0.16, hz - 0.17],
  [0.39, 0.26, bodyX + 0.68, bodyZ + 0.53],
  [0.632, 0.175, bodyX + 0.38, bodyZ + 0.33],
  [0.793, 0.181, bodyX + 0.48, bodyZ + 0.45],
  [0.958, 0.175, bodyX + 0.25, bodyZ + 0.23],
  [1.117, 0.123, bodyX + 0.19, bodyZ + 0.166],
];
function foundation(out, level) {
  const chosen = level === 0 ? [0, 2, 6] : level === 1 ? [0, 1, 3, 4, 6] : profile.map((_, i) => i);
  for (const [j, i] of chosen.entries()) {
    const [y, h, w, l] = profile[i];
    const H = chosen[j + 1] === undefined ? y + h : profile[chosen[j + 1]][0] + 0.018;
    slab(
      out,
      i % 3 === 0 ? 'plinth' : 'brick',
      0,
      0,
      w,
      l,
      y,
      H - y,
      tint(stone[i % stone.length], 0.94),
    );
  }
  const m = porch.length * 0.5,
    N = [2, 4, 6, 8][level];
  for (let j = 0; j < N; j++) {
    const y = mix(deck, 0.126, j / N);
    fbox(
      out,
      'plinth',
      porch,
      m - 1.33 + 0.025 * j,
      m + 1.37 - 0.019 * j,
      -0.2,
      y,
      (2.23 * j) / N - 0.014,
      (2.23 * (j + 1)) / N + 0.018,
      tint(stone[j % stone.length], 0.94),
    );
  }
  if (level === 0) return;
  for (const k of [-1, 1]) {
    const t = m + k * 1.52;
    fbox(out, 'plinth', porch, t - 0.188, t + 0.188, -0.18, 0.89, -0.1, 1.48, tint(stone[2], 0.87));
    for (const j of [0.14, 0.43, 0.79])
      fbox(
        out,
        'sandstone',
        porch,
        t - 0.209,
        t + 0.218,
        j,
        j + 0.105,
        -0.15,
        1.49 + 0.04 * rnd(k, 11),
        tint(sand, 0.84),
      );
  }
  if (level < 2) return;
  for (let i = 0; i < 4; i++) {
    const f = edge(ring(0, 0, bodyX + 0.38, bodyZ + 0.33), i),
      mid = f.length * 0.5;
    for (let j = 1; j < Math.floor(f.length / 0.34); j++) {
      const a = j * 0.34,
        r = rnd(i + 17, j);
      if (r < 0.18 || (i === 2 && Math.abs(a - mid) < 1.63)) continue;
      fbox(
        out,
        'sandstone',
        f,
        a - 0.108,
        a + 0.114,
        0.656,
        0.794,
        -0.02,
        0.086,
        tint(r > 0.87 ? moss : stone[(i + j) % stone.length], 0.79 + r * 0.24),
      );
    }
  }
}

function colonette(out, f, x, from, to, level, seed) {
  const n = [4, 6, 8, 12][level],
    y = to - from;
  const c = tint(sand, 0.88);
  const shafts =
    level === 0
      ? [
          [0, 0.26],
          [1, 0.26],
        ]
      : [
          [0, 0.32],
          [0.091, 0.325],
          [0.124, 0.246],
          [0.23, 0.248],
          [0.27, 0.267],
          [0.63, 0.247],
          [0.73, 0.249],
          [0.78, 0.283],
          [0.86, 0.257],
          [0.93, 0.33],
          [1, 0.326],
        ];
  const p = (i, h, r) => {
    const a = (2 * Math.PI * i) / n;
    return f.P(x + Math.cos(a) * r, from + h * y, 0.376 + Math.sin(a) * r);
  };
  for (let j = 1; j < shafts.length; j++) {
    const [a, R] = shafts[j - 1],
      [b, r] = shafts[j];
    for (let i = 0; i < n; i++) {
      const A = p(i + 1, a, R),
        B = p(i, a, R),
        C = p(i, b, r),
        D = p(i + 1, b, r),
        color = tint(c, 0.84 + 0.2 * rnd(i + seed, j));
      tri(out, 'sandstone', A, B, C, color);
      tri(out, 'sandstone', A, C, D, color);
    }
  }
}

function entry(out, f, level, side) {
  const m = f.length * 0.5;
  const real = side === 2,
    upper = real ? 4.83 : 4.54;
  const half = real ? 0.83 : 0.8;
  if (!real)
    fbox(
      out,
      'laterite',
      f,
      m - half,
      m + half,
      deck + 0.07,
      upper + 0.08,
      0.078,
      0.12,
      tint(joint, 0.76),
    );
  for (const k of [-1, 1]) {
    const p = m + k * (half + 0.145);
    fbox(
      out,
      'sandstone',
      f,
      p - 0.149,
      p + 0.149,
      deck - 0.006,
      upper + 0.11,
      -0.21,
      0.257,
      tint(trim, 0.91),
    );
    if (level >= 1 || real)
      colonette(out, f, m + k * (half + 0.55), deck + 0.039, upper - 0.053, level, 61 + side);
  }
  fbox(
    out,
    'sandstone',
    f,
    m - half - 0.52,
    m + half + 0.54,
    upper - 0.039,
    upper + 0.574,
    -0.32,
    0.433,
    trim,
    { bottom: true },
  );
  if (level >= 1) {
    for (const [h, l, d] of [
      [0.017, 0.11, 0.518],
      [0.466, 0.101, 0.58],
      [0.58, 0.105, 0.622],
      [0.718, 0.113, 0.55],
    ]) {
      fbox(
        out,
        'sandstone',
        f,
        m - half - 0.59,
        m + half + 0.59,
        upper + h,
        upper + h + l,
        -0.11,
        d,
        tint(trim, 0.83 + h * 0.09),
      );
    }
  }
  if (level < 2) return;
  const z = 0.449,
    Y = upper + 0.3,
    N = level === 3 ? 14 : 8;
  const width = half * 2 + 0.71;
  for (let i = 0; i < N; i++) {
    const u = m - width * 0.5 + (width * (i + 0.5)) / N,
      v = Y + 0.044 * rnd(i, side);
    const A = f.P(u - 0.093, v, z),
      B = f.P(u, v - 0.08, z + 0.033),
      C = f.P(u + 0.095, v + 0.006, z + 0.02),
      D = f.P(u - 0.019, v + 0.084, z + 0.047);
    tri(out, 'sandstone', A, B, D, tint(trim, 0.83 + 0.17 * rnd(i, 63)));
    tri(out, 'sandstone', B, C, D, tint(trim, 0.8 + 0.13 * rnd(i, 26)));
  }
  if (real) {
    // Surviving central lintel relief reads as the animal head below the central figure.
    const P = (x, y, d) => f.P(m + x, upper + y, d);
    const A = P(-0.19, 0.275, 0.475),
      B = P(0.19, 0.275, 0.475),
      C = P(0.138, 0.442, 0.508),
      D = P(-0.139, 0.442, 0.512);
    tri(out, 'sandstone', A, B, C, tint(trim, 0.82));
    tri(out, 'sandstone', A, C, D, tint(trim, 0.94));
    tri(out, 'sandstone', A, P(0.029, 0.13, 0.516), P(0.085, 0.325, 0.518), tint(trim, 0.86));
  }
}

function relief(out, f, x, y, w, H, level, seed) {
  const low = tint(brick[(seed + 2) % brick.length], 0.81);
  const band = (a, h, b, d, c = low) =>
    course(out, 'brick', f, x - w * a, x + w * a, y + h * H, b * H, d, c);
  band(1, 0, 0.062, 0.39);
  band(0.91, 0.065, 0.06, 0.33);
  band(0.84, 0.14, 0.049, 0.29);
  for (const k of [-1, 1]) {
    const u = x + k * w * 0.67;
    fbox(
      out,
      'brick',
      f,
      u - 0.11 * w,
      u + 0.112 * w,
      y + 0.17 * H,
      y + 0.62 * H,
      -0.042,
      0.154,
      tint(brick[(seed + 1) % brick.length], 0.89),
    );
  }
  const N = level === 1 ? 2 : 5;
  for (let j = 0; j < N; j++) {
    const t = j / N;
    band(
      0.95 - 0.69 * t,
      0.61 + t * 0.35,
      0.356 / N,
      0.268 - 0.083 * t,
      tint(brick[seed % brick.length], 0.86 + t * 0.08),
    );
  }
  if (level < 2) return;
  for (const k of [-1, 1]) {
    const arch = [
      [0.53, 0.389],
      [0.42, 0.49],
      [0.33, 0.548],
      [0.18, 0.631],
      [0.032, 0.66],
    ];
    for (let i = 1; i < arch.length; i++) {
      const [a, b] = arch[i - 1],
        [c, d] = arch[i];
      const A = f.P(x + k * a * w, y + b * H, 0.158),
        B = f.P(x + k * c * w, y + d * H, 0.173),
        C = f.P(x + k * c * w, y + (d - 0.075) * H, 0.2),
        D = f.P(x + k * a * w, y + (b - 0.077) * H, 0.194);
      const shade = tint(brick[(i + seed) % brick.length], 0.84 + rnd(i, seed) * 0.18);
      if (k === 1) {
        tri(out, 'brick', A, C, B, shade);
        tri(out, 'brick', A, D, C, shade);
      } else {
        tri(out, 'brick', A, B, C, shade);
        tri(out, 'brick', A, C, D, shade);
      }
    }
  }
  band(0.61, 0.24, 0.042, 0.22);
  band(0.23, 0.424, 0.09, 0.257);
  if (level < 3) return;
  for (let j = 0; j < 8; j++) {
    const u = x + w * (j - 3.52) * 0.179,
      f0 = 0.04 + 0.08 * rnd(seed, j);
    fbox(
      out,
      'brick',
      f,
      u - 0.048 * w,
      u + 0.05 * w,
      y + 0.141 * H,
      y + 0.172 * H,
      -0.029,
      0.144 + f0,
      tint(brick[(j + seed) % brick.length], 0.83),
    );
  }
}

const topWall = 10.68;
function walls(out, level) {
  for (let i = 0; i < 4; i++) {
    const f = edge(shell, i),
      m = f.length / 2;
    if (i === 2) {
      for (const [j, a, b] of [
        [0, 0.019, m - 0.91],
        [1, m + 0.91, f.length - 0.021],
      ])
        wall(out, 'brick', f, a, b, deck, topWall, 1.81, level, 91 + i + j);
      wall(out, 'brick', f, m - 0.91, m + 0.91, 4.94, topWall, 1.73, level, 39);
    } else wall(out, 'brick', f, 0.017, f.length - 0.021, deck, topWall, 1.71, level, 37 + 5 * i);
    entry(out, f, level, i);
    const levels =
      level === 0
        ? [[9.91, 0.73, 0.668]]
        : [
            [9.84, 0.148, 0.387],
            [10.012, 0.105, 0.57],
            [10.159, 0.24, 0.665],
            [10.448, 0.238, 0.59],
          ];
    for (const [H, h, d] of levels)
      course(
        out,
        'brick',
        f,
        0.011,
        f.length - 0.015,
        H,
        h,
        d,
        tint(stone[i % stone.length], 0.96),
      );
    for (const k of [-1, 1]) {
      const u = k < 0 ? 0.62 : f.length - 0.63;
      if (level > 0) {
        fbox(
          out,
          'brick',
          f,
          u - 0.177,
          u + 0.18,
          deck + 0.023,
          9.93,
          -0.031,
          0.197,
          tint(brick[(i + 1) % brick.length], 0.91),
        );
        fbox(
          out,
          'brick',
          f,
          u - 0.241,
          u + 0.248,
          2.002,
          2.193,
          -0.053,
          0.239,
          tint(stone[i % stone.length], 0.89),
        );
      }
      if (level > 0)
        relief(out, f, m + k * (i % 2 === 0 ? 2.71 : 3.23), 2.59, 0.95, 2.51, level, i + 42);
      if (level >= 2 && i % 2 === 1) relief(out, f, m + k * 1.9, 6.34, 0.58, 1.61, level, 63 + i);
    }
    if (level >= 2) relief(out, f, m, 6.16, 0.97, 2.64, level, 31 + i);
  }
}

const roofShape = [
  [10.49, bodyX + 0.044, bodyZ + 0.034],
  [10.78, bodyX - 0.04, bodyZ - 0.08],
  [11.05, 5.84, 4.35],
  [11.75, 5.6, 4.16],
  [12.39, 5.33, 3.99],
  [12.81, 5.28, 3.92],
  [13.5, 5.08, 3.66],
  [14.45, 4.86, 3.46],
  [14.82, 4.64, 3.26],
  [15.67, 4.49, 3.09],
  [16.36, 4.27, 2.89],
  [16.68, 4.14, 2.76],
  [17.61, 3.92, 2.63],
  [18.47, 3.69, 2.47],
  [19.31, 3.48, 2.25],
  [19.77, 3.31, 2.11],
  [20.77, 3.07, 1.94],
  [21.39, 2.86, 1.79],
  [height - 0.06, 2.54, 1.61],
];
const compass = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];
function roof(out, level) {
  const rings =
    level === 0
      ? [0, 2, 5, 9, 12, 15, 18]
      : level === 1
        ? [0, 1, 2, 4, 6, 8, 10, 11, 13, 14, 16, 18]
        : roofShape.map((_, i) => i);
  const count = [3, 6, 11, 18][level];
  function p(i, j, k, inside = false) {
    const [y, a, b] = roofShape[i],
      t = k / count;
    const v = compass[j],
      w = compass[(j + 1) % 4];
    const face = k === count ? (j + 1) % 4 : j,
      s = k === count ? 0 : k;
    const edgeLoss = i === 0 ? 0 : (rnd(face * 37 + s, i + 12) - 0.49) * (0.11 + (0.19 * i) / 18);
    const erode = i === 18 ? -0.79 + rnd(face * 23 + s, 69) * 0.78 : 0;
    const y0 = y + erode + (i > 2 ? (rnd(face * 33 + s, i + 21) - 0.51) * 0.16 : 0);
    const inner = inside ? 0.68 : 1;
    return [
      mix(v[0], w[0], t) * (a + edgeLoss) * inner - (0.11 * i) / 18,
      y0,
      mix(v[1], w[1], t) * (b + edgeLoss) * inner + (0.14 * i) / 18,
    ];
  }
  for (let l = 1; l < rings.length; l++) {
    const k = rings[l - 1],
      n = rings[l];
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < count; i++) {
        const a = p(k, j, i),
          b = p(k, j, i + 1),
          c = p(n, j, i + 1),
          d = p(n, j, i);
        const rn = rnd(i + j * 29, n);
        const color = tint(
          rn > 0.96 ? moss : brick[(n + j + (i % 2)) % brick.length],
          0.92 + rn * 0.095,
        );
        tri(out, 'brick', a, b, c, color);
        tri(out, 'brick', a, c, d, color);
        if (n === 18 || (level >= 2 && n > 10)) {
          const ea = p(k, j, i, true),
            eb = p(k, j, i + 1, true),
            ec = p(n, j, i + 1, true),
            ed = p(n, j, i, true);
          tri(out, 'brick', eb, ea, ed, tint(color, 0.78));
          tri(out, 'brick', eb, ed, ec, tint(color, 0.76));
          if (n === 18) {
            tri(out, 'brick', d, c, ec, tint(color, 0.89));
            tri(out, 'brick', d, ec, ed, tint(color, 0.93));
          }
        }
      }
  }
  if (level === 0) return;
  for (const [y, a, b, N] of [
    [11.28, 5.78, 4.296, 1],
    [12.66, 5.28, 3.94, 2],
    [14.64, 4.68, 3.3, 3],
    [16.61, 4.14, 2.775, 4],
  ]) {
    const border = ring(-0.04, 0.025, a, b);
    for (let j = 0; j < 4; j++) {
      const f = edge(border, j),
        mid = f.length / 2;
      const n = level === 1 ? 1 : 3;
      for (let i = 0; i < n; i++) {
        const m = n === 1 ? mid : mid + (i - 1) * f.length * 0.294;
        const t = rnd(j + N * 13, i),
          w = 0.64 + t * 0.31;
        const H = y + t * 0.13;
        fbox(
          out,
          'brick',
          f,
          m - w,
          m + w,
          H,
          H + 0.18,
          -0.55,
          0.145,
          tint(brick[(i + N) % brick.length], 0.9),
        );
        fbox(
          out,
          'brick',
          f,
          m - 0.68 * w,
          m + 0.68 * w,
          H + 0.139,
          H + 0.44 + (N === 1 ? 0.1 : 0),
          -0.51,
          0.132,
          tint(brick[(j + N) % brick.length], 0.93),
        );
        if (level >= 2 && t > 0.32)
          fbox(
            out,
            'brick',
            f,
            m - 0.39 * w,
            m + 0.42 * w,
            H + 0.406,
            H + 0.57,
            -0.48,
            0.082,
            tint(stone[(i + j + N) % stone.length], 0.91),
          );
      }
    }
  }
}

function build(out, level) {
  foundation(out, level);
  walls(out, level);
  roof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../chedi-plan.json' with { type: 'json' };

export const surfaces = {
  bell: { slot: 'wall', graph: 'stucco', roughness: 0.97 },
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  blue: { slot: 'trim', graph: 'tile_glazed', roughness: 0.76 },
  gilt: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.64 },
  red: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.88 },
};

const tau = Math.PI * 2;
const angle = -0.10362;
const darkBell = rgb('646367');
const cream = rgb('b9b6ac');
const chalk = rgb('d0c9b8');
const soot = rgb('4f5158');
const baseStone = rgb('817c74');
const navy = rgb('223a61');
const glaze = rgb('4c5b86');
const gold = rgb('e1b654');
const dullGold = rgb('a6813f');
const cinnabar = rgb('993d34');

const tint = (c, k) => c.map((v) => v * k);
const blend = (c, d, k) => c.map((v, i) => v + (d[i] - v) * k);
const mix = (x, y, k) => x + (y - x) * k;
const noise = (i, j = 1) => ((((i * 499 + j * 233 + 137) % 997) + 997) % 997) / 996;
const P = (theta, y, r) => [r * Math.cos(theta), y, r * Math.sin(theta)];
const polar = (i, n) => angle + (i * tau) / n;
const facades = Array.from({ length: 4 }, (_, i) => {
  const a = angle + (i * Math.PI) / 2;
  return facade([0, 0], [Math.cos(a), Math.sin(a)]);
});

function sleeve(out, slot, n, y, r, Y, R, color, row = 0, variation = 0.08) {
  for (let i = 0; i < n; i++) {
    const a = polar(i, n),
      b = polar(i + 1, n);
    const c = tint(color, 1 + variation * (noise(i, row) - 0.5));
    const A = P(a, y, r),
      B = P(a, Y, R),
      C = P(b, Y, R),
      D = P(b, y, r);
    if (R < 0.0001) tri(out, slot, A, B, D, c);
    else quad4(out, slot, A, B, C, D, c);
  }
}

function profile(out, slot, n, sections, color, variation = 0.07) {
  for (let j = 1; j < sections.length; j++) {
    const [y, r] = sections[j - 1],
      [Y, R] = sections[j];
    sleeve(out, slot, n, y, r, Y, R, tint(color, 0.945 + 0.1 * noise(j, 9)), j, variation);
  }
}

function square(out, slot, y, r, Y, R, color) {
  for (const f of facades) {
    quad4(out, slot, f.P(-r, y, r), f.P(r, y, r), f.P(R, Y, R), f.P(-R, Y, R), color);
  }
}

function chediFoot(out, detail) {
  const n = [14, 22, 40, 64][detail];
  const below = [
    [-0.65, plan.footRadius],
    [0.52, plan.footRadius],
    [1.01, 9.71],
    [4.49, 9.71],
  ];
  profile(out, 'stone', n, below, baseStone);
  const bands =
    detail === 0
      ? [
          [4.49, 9.71],
          [5.18, 10.04],
          [7.04, 9.88],
          [7.59, 9.86],
          [8.32, 9.63],
        ]
      : [
          [4.49, 9.71],
          [4.62, 10.03],
          [4.94, 10.04],
          [5.02, 9.86],
          [5.34, 9.86],
          [5.42, 9.95],
          [5.62, 9.96],
          [5.72, 9.75],
          [6.21, 9.55],
          [6.24, 9.98],
          [6.43, 9.98],
          [6.55, 9.79],
          [6.67, 9.69],
          [7.02, 9.63],
          [7.13, 9.97],
          [7.3, 9.98],
          [7.41, 9.75],
          [7.7, 9.72],
          [8.32, 9.63],
        ];
  const district = new Set([0, 2, 3, 5, 7, 8, 10, 12, 15, 16, 18]);
  profile(
    out,
    'bell',
    n,
    bands.filter((_, i) => detail !== 1 || district.has(i)),
    blend(darkBell, cream, 0.23),
    0.1,
  );
  if (detail < 1) return;
  const wreathCount = [0, 24, 60, 76][detail];
  for (let i = 0; i < wreathCount; i++) {
    const a = polar(i, wreathCount),
      w = (tau / wreathCount) * 0.36;
    const lower = P(a, 6.65, 9.73),
      upper = P(a, 7.04, 9.76),
      c = P(a, 6.87, 9.92);
    const left = P(a - w, 6.77, 9.78),
      right = P(a + w, 6.77, 9.78);
    for (const [p, q] of [
      [lower, left],
      [left, upper],
      [upper, right],
      [right, lower],
    ])
      tri(out, 'pale', p, q, c, tint(cream, 0.84 + 0.23 * noise(i)));
  }
  const railCount = [0, 20, 28, 32][detail];
  for (let j = 0; j < railCount; j++) {
    const a = polar(j, railCount),
      s = detail > 1 ? 0.02 : 0.032;
    const below = P(a, 7.6, 9.82),
      above = P(a, 8.02, 9.8);
    const P0 = P(a - s, 7.56, 9.8),
      P1 = P(a + s, 7.56, 9.8);
    const P2 = P(a + s * 0.72, 7.98, 9.8),
      P3 = P(a - s * 0.72, 7.98, 9.8);
    quad4(out, 'red', P0, P3, P2, P1, tint(cinnabar, 0.87 + 0.21 * noise(j)));
    if (detail > 1) {
      const tip = P(a, 8.32 + (j % 4 === 0 ? 0.41 : 0), 9.78);
      tri(
        out,
        'gilt',
        P(a - s * 0.56, 8.0, 9.81),
        tip,
        P(a + s * 0.56, 8.0, 9.81),
        tint(gold, 0.93 + 0.15 * noise(j)),
      );
      tri(out, 'gilt', P(a, 7.9, 9.85), P0, below, dullGold);
      tri(out, 'gilt', P1, above, P(a, 7.84, 9.85), gold);
    }
  }
  sleeve(out, 'red', n, 7.89, 9.84, 7.997, 9.85, cinnabar, 8, 0.16);
  sleeve(out, 'gilt', n, 7.97, 9.862, 8.043, 9.84, dullGold, 9, 0.18);
}

function bellPattern(out, scheme, n, sides, i, j) {
  const [y, r] = scheme[j - 1],
    [Y, R] = scheme[j],
    a = polar(i, sides),
    b = polar(i + 1, sides);
  const p = (u, t) => {
    const left = P(a, mix(y, Y, t), mix(r, R, t) + 0.015),
      right = P(b, mix(y, Y, t), mix(r, R, t) + 0.015);
    return left.map((v, k) => mix(v, right[k], u));
  };
  const patch = (u, t, w, h, seed) => {
    const edge = noise(seed + 12, j) - 0.5;
    const c = blend(darkBell, cream, 0.24 + noise(seed, i) * 0.38);
    const pa = p(u - w * (0.22 + 0.3 * edge), t - 0.44 * h),
      pb = p(u - w * 0.36, t + (0.41 + edge * 0.11) * h),
      pc = p(u + w * 0.52, t + (0.3 + edge * 0.41) * h),
      pd = p(u + w * (0.16 - edge * 0.15), t - (0.32 + edge * 0.15) * h);
    tri(out, 'bell', pa, pb, pc, c);
    tri(out, 'bell', pa, pc, pd, tint(c, 0.92 + 0.12 * noise(seed)));
  };
  for (let k = 0; k < n; k++) {
    const drift = 0.22 * Math.sin(i * 0.39 + j * 0.75) + 0.13 * Math.sin(i * 0.17 - j * 0.81);
    if (noise(i * 13 + j, k * 7) < 0.34 + drift) continue;
    const u = 0.22 + 0.54 * noise(i + k, j),
      t = 0.24 + 0.51 * noise(j * 17 + k, i);
    const w = 0.075 + 0.17 * noise(i * 3 + k, j),
      h = 0.19 + 0.3 * noise(j + k, i + 7);
    patch(u, t, w, h, i * 912 + j * 17 + k * 43);
    if (n > 1 && noise(i, k + j) > 0.39) patch(u + 0.09, t - 0.07, w * 0.43, h * 0.39, i + j + k);
  }
}

function standingBell(out, detail) {
  const n = [14, 24, 56, 88][detail];
  const scheme =
    detail === 0
      ? [
          [8.32, 9.63],
          [11.98, 9.39],
          [14.84, 8.52],
          [16.74, 6.72],
          [17.94, 4.14],
        ]
      : [
          [8.32, 9.63],
          [9.39, 9.6],
          [10.67, 9.51],
          [11.9, 9.39],
          [13.16, 9.18],
          [14.29, 8.88],
          [15.34, 8.28],
          [16.35, 7.3],
          [17.18, 6.04],
          [17.71, 4.85],
          [17.94, 4.14],
        ];
  for (let j = 1; j < scheme.length; j++) {
    const [y, r] = scheme[j - 1],
      [Y, R] = scheme[j];
    for (let i = 0; i < n; i++) {
      const a = polar(i, n),
        b = polar(i + 1, n);
      const vertical =
        (0.52 * Math.sin(a * 14 + j * 0.25) +
          0.38 * Math.cos(a * 29 - j * 0.24) +
          0.1 * Math.sin(a * 47 + j * 0.66)) *
        0.053;
      const mottled = noise(i, j) * 0.048;
      const c = blend(darkBell, cream, 0.057 + 0.069 * noise(i, 13) + mottled + vertical);
      quad4(
        out,
        'bell',
        P(a, y, r),
        P(a, Y, R),
        P(b, Y, R),
        P(b, y, r),
        tint(c, 1 - (j === 1 ? 0.081 : 0)),
      );
      if (detail > 1) bellPattern(out, scheme, detail > 2 ? 2 : 1, n, i, j);
    }
  }
}

function lozenge(out, slot, f, u, y, w, h, d, c, n = 8) {
  const a = f.P(u, y, d + 0.014);
  const T = (i) => f.P(u + w * Math.cos((i * tau) / n), y + h * Math.sin((i * tau) / n), d);
  for (let i = 0; i < n; i++) tri(out, slot, a, T(i), T(i + 1), c);
}
function stem(out, slot, f, a, b, w, d, c) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy);
  const sx = (dy * w) / (2 * n),
    sy = (-dx * w) / (2 * n);
  quad4(
    out,
    slot,
    f.P(a[0] + sx, a[1] + sy, d),
    f.P(b[0] + sx, b[1] + sy, d),
    f.P(b[0] - sx, b[1] - sy, d),
    f.P(a[0] - sx, a[1] - sy, d),
    c,
  );
}
function harmika(out, detail) {
  const continuous = [
    [17.94, 3.74],
    [18.16, 4.32],
    [18.44, 4.4],
    [18.65, 4.09],
    [19.02, 3.85],
    [20.98, 3.85],
    [21.15, 4.12],
    [21.41, 4.45],
    [21.69, 4.46],
    [21.88, 4.61],
    [22.21, 4.62],
  ];
  for (let i = 1; i < continuous.length; i++) {
    const [y, r] = continuous[i - 1],
      [Y, R] = continuous[i];
    square(
      out,
      i === 5 ? 'pale' : 'bell',
      y,
      r,
      Y,
      R,
      i === 5 ? cream : blend(soot, cream, 0.08 + 0.21 * noise(i, 8)),
    );
  }
  square(out, 'pale', 22.21, 4.62, 22.23, 3.17, cream);
  for (const f of facades)
    tri(out, 'pale', [0, 22.23, 0], f.P(-3.17, 22.23, 3.17), f.P(3.17, 22.23, 3.17), cream);
  if (detail === 0) return;
  for (const f of facades) {
    for (let i = -7; i <= 7; i++) {
      lozenge(
        out,
        'blue',
        f,
        i * 0.582,
        22.027,
        0.201,
        0.145,
        4.637,
        i % 2 === 0 ? navy : glaze,
        detail > 1 ? 8 : 4,
      );
      if (detail > 1) {
        lozenge(out, 'pale', f, i * 0.582, 22.027, 0.069, 0.056, 4.66, cream, 8);
        for (const u of [-0.163, 0.163])
          lozenge(out, 'blue', f, i * 0.582 + u, 21.802, 0.065, 0.052, 4.608, glaze, 5);
      }
    }
    for (const u of [-3.43, -2.32, -1.17, 0, 1.17, 2.32, 3.43]) {
      fbox(
        out,
        'pale',
        f,
        u - 0.106,
        u + 0.106,
        19.02,
        20.93,
        3.84,
        4.03,
        tint(chalk, 0.95 + 0.17 * noise(Math.round(u * 211))),
      );
      for (const y of [19.23, 19.57, 20.39, 20.7])
        lozenge(out, 'blue', f, u, y, 0.051, 0.058, 4.044, glaze, 4);
    }
    if (detail > 1) {
      for (const u of [-2.86, -1.73, -0.61, 0.6, 1.72, 2.88]) {
        lozenge(out, 'blue', f, u, 20.22, 0.22, 0.43, 3.868, navy, 12);
        lozenge(out, 'pale', f, u, 20.49, 0.109, 0.175, 3.904, cream, 8);
        stem(out, 'pale', f, [u + 0.018, 20.35], [u - 0.052, 19.86], 0.145, 3.911, chalk);
        stem(out, 'pale', f, [u - 0.047, 19.92], [u - 0.18, 19.72], 0.067, 3.913, cream);
        stem(out, 'pale', f, [u - 0.044, 19.91], [u + 0.099, 19.74], 0.064, 3.915, cream);
        stem(out, 'pale', f, [u, 20.32], [u + 0.171, 20.05], 0.077, 3.916, chalk);
      }
    }
  }
}

function whiteSpire(out, detail) {
  const n = [10, 14, 26, 44][detail];
  const collar =
    detail === 0
      ? [
          [22.22, 3.06],
          [23.34, 2.93],
          [23.91, 3.28],
          [24.21, 3.19],
        ]
      : [
          [22.22, 3.06],
          [22.61, 2.93],
          [23.34, 2.93],
          [23.61, 3.23],
          [23.91, 3.28],
          [24.21, 3.19],
        ];
  profile(out, 'pale', n, collar, cream);
  profile(
    out,
    'red',
    n,
    [
      [23.37, 2.97],
      [23.6, 3.27],
      [23.73, 3.31],
      [23.82, 3.32],
    ],
    cinnabar,
    0.12,
  );
  if (detail > 0) {
    for (let i = 0; i < 12; i++) {
      const a = polar(i, 12),
        s = 0.028;
      quad4(
        out,
        'gilt',
        P(a - s, 22.52, 2.96),
        P(a - s * 0.79, 23.35, 2.981),
        P(a + s * 0.79, 23.35, 2.981),
        P(a + s, 22.52, 2.96),
        dullGold,
      );
      if (detail > 1) {
        tri(
          out,
          'gilt',
          P(a - 0.076, 23.21, 3.023),
          P(a, 23.52, 3.129),
          P(a + 0.076, 23.21, 3.023),
          gold,
        );
        tri(
          out,
          'gilt',
          P(a - 0.069, 22.66, 2.98),
          P(a, 22.88, 2.99),
          P(a + 0.069, 22.66, 2.98),
          gold,
        );
      }
    }
  }
  const count = [8, 16, 52, 52][detail],
    start = 24.21,
    end = 44.09;
  const r = (t) => 1.055 + 2.04 * Math.pow(1 - t, 1.23) + 0.095 * Math.exp(-t * 17);
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count,
      v = mix(t, u, 0.22);
    const tY = mix(start, end, t),
      vY = mix(start, end, v),
      uY = mix(start, end, u);
    const c = blend(cream, soot, 0.105 + 0.32 * noise(i, 20) + 0.04 * Math.cos(i * 0.29));
    sleeve(out, 'pale', n, tY, r(t), vY, r(v) + 0.071, c, i, 0.14);
    sleeve(out, 'pale', n, vY, r(v) + 0.071, uY, r(u), tint(c, 1.03), i, 0.13);
  }
}

function goldFinial(out, detail) {
  const n = [10, 14, 24, 36][detail];
  const sections = [
    [44.09, 1.055],
    [44.22, 1.245],
    [44.45, 1.245],
    [44.69, 1.04],
    [44.91, 1.25],
    [45.27, 1.27],
    [45.58, 1.02],
    [46.42, 0.95],
    [47.21, 0.85],
    [48.08, 0.79],
    [49.1, 0.66],
    [50.36, 0.52],
    [51.87, 0.385],
    [52.99, 0.297],
    [53.69, 0.253],
    [54.23, 0.218],
    [54.51, 0.277],
    [54.71, 0.16],
    [55.08, 0.138],
    [55.36, 0.142],
    [55.58, 0.066],
    [plan.surveyHeight, 0],
  ];
  const keep =
    detail === 0
      ? new Set([0, 2, 5, 7, 10, 13, 17, sections.length - 1])
      : detail === 1
        ? new Set([0, 1, 3, 4, 5, 6, 8, 10, 11, 12, 13, 15, 16, 17, 19, sections.length - 1])
        : null;
  profile(
    out,
    'gilt',
    n,
    sections.filter((_, i) => !keep || keep.has(i)),
    gold,
    0.19,
  );
  if (detail < 2) return;
  for (let j = 0; j < 24; j++) {
    const a = polar(j, 24),
      l = 0.052;
    const M = P(a, 45.04, 1.321),
      A = P(a - l, 44.83, 1.278),
      B = P(a + l, 44.83, 1.278),
      T = P(a, 45.42, 1.189);
    tri(out, 'gilt', A, M, B, dullGold);
    tri(out, 'gilt', A, T, M, tint(gold, 1.05));
    tri(out, 'gilt', M, T, B, gold);
  }
}

function build(out, detail) {
  chediFoot(out, detail);
  standingBell(out, detail);
  harmika(out, detail);
  whiteSpire(out, detail);
  goldFinial(out, detail);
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
export function buildMaster(out) {
  buildCloseup(out);
}

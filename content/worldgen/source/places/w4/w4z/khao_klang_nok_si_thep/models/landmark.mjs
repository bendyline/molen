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
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['trim'];

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  trim: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
};

const red = ['82624a', '77543f', '8a6246', '8e6e4e', '6e533e'].map(rgb);
const sand = ['987751', '9a7a58', '8f7256'].map(rgb);
const brick = ['9d7750', 'aa805c', '956e48', '8b6950', '9a764f'].map(rgb);
const patina = rgb('77714f');
const { east, south } = site.axes;
const [west, eastEdge, north, southEdge] = site.outer;
const xhalf = (eastEdge - west) / 2,
  zhalf = (southEdge - north) / 2;
const firstDeck = 6.39,
  topDeck = 12.96;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const rect = (x, z, w, l) =>
  [
    [x - w, z - l],
    [x - w, z + l],
    [x + w, z + l],
    [x + w, z - l],
  ].map((p) => xz(...p));
const edge = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);
const tint = (p, t) => p.map((v) => Math.min(0.99, v * t));
const mix = (a, b, c) => a + (b - a) * c;
const noise = (i, j) =>
  (((Math.imul(i + 251, 1693977329) ^ Math.imul(j + 59, 905813371)) >>> 0) % 8291) / 8290;
const inset = (s) => rect(0, 0, xhalf - s, zhalf - s);

function slab(out, slot, loop, y, t, c) {
  extrude(withFootprintCaps(out), slot, loop, y, t, c);
}

function base(out, level) {
  slab(out, 'trim', site.outline.toReversed(), -4.56, -0.04, tint(sand[2], 0.89));
  const strata = [
    { from: 0, to: firstDeck, widths: [0.065, 0.36, 2.15, 2.38, 2.63, 2.54], color: red[2] },
    { from: firstDeck, to: topDeck, widths: [4.57, 5.47, 6.68, 7.04, 7.44, 7.55], color: red[1] },
  ];
  for (const { from, to, widths, color } of strata) {
    const terrace = to === firstDeck;
    const picked = level === 0 ? [0, 2, 5] : level === 1 ? [0, 2, 3, 5] : [0, 1, 2, 3, 4, 5];
    const marks = terrace
      ? [0, 0.08, 0.142, 0.84, 0.92, 0.984]
      : [0, 0.047, 0.13, 0.76, 0.9, 0.982];
    for (const [j, i] of picked.entries()) {
      const a = mix(from, to, marks[i]);
      const b = picked[j + 1] === undefined ? to : mix(from, to, marks[picked[j + 1]]) + 0.021;
      const c =
        i === 1 || i === 5
          ? tint(color, 0.83)
          : tint(color, 0.89 + noise(j, 31 + Number(terrace)) * 0.17);
      slab(out, i === 1 ? 'trim' : 'laterite', inset(widths[i]), a - 0.035, b, c);
    }
  }
  if (level === 0) return;
  slab(out, 'trim', inset(7.68), topDeck - 0.019, topDeck + 0.077, tint(sand[1], 0.88));
  slab(out, 'brick', inset(10.25), topDeck + 0.06, topDeck + 0.126, tint(brick[1], 0.91));
}

function facing(out, f, a, b, y, h, level, seed) {
  if (level < 2) return;
  const w = level === 3 ? 0.87 : 1.91,
    l = level === 3 ? 0.296 : 0.61;
  const count = Math.max(1, Math.round((b - a) / w)),
    rows = Math.max(1, Math.round(h / l));
  for (let j = 0; j < rows; j++) {
    const s = j % 2 === 0 ? 0 : 0.44;
    const bot = y + (h * (j + 0.059)) / rows,
      top = y + (h * (j + 0.941)) / rows;
    for (let i = 0; i <= count; i++) {
      const q = noise(i + j * 31, seed);
      if (q < 0.08) continue;
      const x = Math.max(a, mix(a, b, (i - s) / count)) + 0.026,
        t = Math.min(b, mix(a, b, (i + 1 - s) / count)) - 0.021;
      if (t - x < 0.09) continue;
      const m = 0.006 + q * 0.047;
      const c = tint(q > 0.966 ? patina : red[(j * 3 + i + seed) % red.length], 0.87 + q * 0.18);
      quad4(out, 'laterite', f.P(x, bot, m), f.P(t, bot, m), f.P(t, top, m), f.P(x, top, m), c);
    }
  }
}

function mouldedProjection(out, f, u, base, span, upper, level, seed) {
  const h = span * (0.87 + noise(seed, 9) * 0.105);
  const root = 1.68 + noise(seed, 29) * 0.48;
  const t0 = upper ? 1.78 : 1.69;
  const c = red[seed % red.length];
  if (level === 0) {
    fbox(out, 'laterite', f, u - root, u + root, base + 0.043, base + h, -0.43, t0, c);
    return;
  }
  const start = -1.17;
  const runs =
    level === 1
      ? [
          [0, 0.143, 1, t0],
          [0.14, 0.73, 0.89, t0 - 0.17],
          [0.721, 1, 0.77, t0 - 0.37],
        ]
      : level === 2
        ? [
            [0, 0.111, 1.12, t0],
            [0.108, 0.217, 1.02, t0 - 0.13],
            [0.209, 0.29, 0.89, t0 - 0.24],
            [0.284, 0.768, 0.76, t0 - 0.48],
            [0.761, 0.9, 0.94, t0 - 0.24],
            [0.895, 1, 0.64, t0 - 0.53],
          ]
        : [
            [0, 0.063, 1.12, t0],
            [0.059, 0.109, 1.07, t0 - 0.13],
            [0.102, 0.16, 0.96, t0 - 0.29],
            [0.153, 0.216, 1.04, t0 - 0.12],
            [0.209, 0.29, 0.89, t0 - 0.24],
            [0.284, 0.713, 0.76, t0 - 0.48],
            [0.706, 0.78, 0.84, t0 - 0.28],
            [0.775, 0.849, 0.94, t0 - 0.22],
            [0.842, 0.92, 0.78, t0 - 0.32],
            [0.913, 1, 0.59, t0 - 0.62],
          ];
  for (const [i, [lo, hi, r, d]] of runs.entries()) {
    fbox(
      out,
      i % 3 === 1 ? 'trim' : 'laterite',
      f,
      u - root * r,
      u + root * r,
      base + lo * h,
      base + hi * h,
      start,
      d,
      tint(i % 3 === 1 ? sand[(seed + i) % sand.length] : c, 0.81 + noise(seed, i) * 0.24),
    );
  }
  if (level < 2) return;
  const offset = t0 - 0.48;
  for (const k of [-1, 1]) {
    const q = u + k * root * 0.59;
    fbox(
      out,
      'laterite',
      f,
      q - 0.187,
      q + 0.187,
      base + 0.27 * h,
      base + 0.752 * h,
      offset - 0.075,
      offset + 0.117,
      tint(c, 0.91),
    );
    if (level === 3)
      fbox(
        out,
        'trim',
        f,
        q - 0.221,
        q + 0.22,
        base + 0.276 * h,
        base + 0.34 * h,
        offset - 0.071,
        offset + 0.139,
        tint(sand[0], 0.91),
      );
  }
  for (let i = 0; i < (level === 3 ? 7 : 4); i++) {
    const n = level === 3 ? 7 : 4,
      x = u + ((i + 0.53 - n / 2) * root * 1.66) / n;
    fbox(
      out,
      'laterite',
      f,
      x - 0.054,
      x + 0.052,
      base + 0.758 * h,
      base + 0.79 * h,
      offset + 0.09,
      offset + 0.183,
      tint(c, 0.87 + noise(seed, i) * 0.12),
    );
  }
}

function terraces(out, level) {
  for (const [layer, { sideInset, base, top }] of [
    { sideInset: 1.83, base: -0.16, top: 6.38 },
    { sideInset: 6.48, base: 6.39, top: 12.75 },
  ].entries()) {
    const border = inset(sideInset);
    const higher = layer === 1;
    for (let i = 0; i < 4; i++) {
      const f = edge(border, i),
        mid = f.length * 0.5;
      const centers = higher
        ? [0.08, 0.188, 0.33, 0.67, 0.81, 0.915]
        : [0.081, 0.21, 0.349, 0.654, 0.795, 0.92];
      for (const [j, p] of centers.entries()) {
        const x = f.length * p,
          span = (top - base) * (1 - 0.035 * j);
        // Skyline retains the most pronounced projections, leaving the landing and stair clear.
        if (level === 0 && (j === 1 || j === 4)) continue;
        mouldedProjection(
          out,
          f,
          x,
          base,
          span,
          higher,
          level,
          23 + i * 13 + j + (higher ? 19 : 0),
        );
      }
      if (level === 0) continue;
      if (higher) {
        const core = edge(inset(6.68), i),
          M = core.length * 0.5;
        for (const [a, b] of [
          [0.16, M - 3.02],
          [M + 3.02, core.length - 0.16],
        ])
          facing(out, core, a, b, 7.3, 4.05, level, 56 + i);
      } else {
        const core = edge(inset(2.15), i),
          M = core.length * 0.5;
        for (const [a, b] of [
          [0.16, M - 4.39],
          [M + 4.39, core.length - 0.16],
        ])
          facing(out, core, a, b, 1.25, 4.08, level, 34 + i);
      }
      if (level < 2) continue;
      const t = top - 0.23;
      const h = higher ? 0.41 : 0.23;
      const count = level === 3 ? 14 : 8;
      for (let j = 0; j < count; j++) {
        const p = noise(i, j + 27 * layer),
          a = mix(0.43, f.length - 0.37, (j + 0.1) / count),
          r = 0.18 + p * 0.16;
        if (p < 0.36 || Math.abs(a - mid) < 4.15) continue;
        fbox(
          out,
          'laterite',
          f,
          a,
          a + 0.32 + p * 0.6,
          t,
          t + h + r,
          -0.83,
          0.023,
          r > 0.29 ? patina : red[j % red.length],
        );
      }
    }
  }
}

function flight(out, f, c, width, y0, y1, run, level, seed) {
  const steps = [2, 7, 17, 25][level],
    half = width * 0.286;
  const g = y1 - y0;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      e = (i + 1) / steps;
    const a = t * run - 0.052,
      b = e * run + 0.023,
      head = y1 - t * g;
    const sx = 0.089 * t;
    fbox(
      out,
      'trim',
      f,
      c - half + sx,
      c + half - sx,
      y0 - 0.29,
      head,
      a,
      b,
      tint(sand[(i + seed) % sand.length], 0.89 + noise(i, seed) * 0.19),
    );
    if (level === 3) {
      const n = 7;
      for (let j = 1; j < n; j++) {
        const p = c - half + (2 * half * j) / n,
          pad = 0.014 + noise(i, j) * 0.021;
        quad4(
          out,
          'laterite',
          f.P(p - pad, head + 0.003, a + 0.085),
          f.P(p + pad, head + 0.003, a + 0.061),
          f.P(p + pad, head + 0.003, b - 0.038),
          f.P(p - pad, head + 0.003, b - 0.027),
          tint(red[j % red.length], 0.69),
        );
      }
    }
  }
  for (const k of [-1, 1]) {
    const x = c + k * width * 0.401,
      hw = width * 0.095;
    const n = [1, 4, 9, 14][level];
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n;
      const y = y1 - a * g + 0.57 + 0.22 * noise(i + seed, k);
      // Each block ends where the next begins, so that their sides are one wall and not a pile.
      const lo = a * run - 0.041,
        hi = b * run + (i === n - 1 ? 0.029 : -0.041);
      const c0 = red[(seed + i) % red.length];
      fbox(out, 'laterite', f, x - hw, x + hw, y0 - 0.39, y, lo, hi, tint(c0, 0.9));
      if (level >= 2)
        fbox(
          out,
          'trim',
          f,
          x - hw + 0.041,
          x + hw - 0.044,
          y - 0.087,
          y + 0.106 + noise(i + 6, k) * 0.08,
          lo + 0.04,
          b * run - 0.008,
          tint(c0, 0.91),
        );
    }
  }
}

function stairs(out, level) {
  const lowerInset = 2.54;
  const lower = inset(lowerInset),
    upper = inset(7.55);
  for (const [i, f] of site.flights.entries()) {
    const forMid = (F) => F.length / 2 + f.offset * (i < 2 ? 1 : -1);
    const l = edge(lower, i),
      u = edge(upper, i);
    const datum = f.floor - site.terrainDatum;
    flight(
      out,
      l,
      forMid(l),
      f.width,
      datum,
      firstDeck + 0.017,
      f.extension + lowerInset,
      level,
      73 + i * 13,
    );
    flight(
      out,
      u,
      forMid(u),
      f.width * 0.669,
      firstDeck + 0.013,
      topDeck + 0.023,
      4.18,
      level,
      77 + i * 13,
    );
  }
}

const corners = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];
const summit = [
  [13.04, 12.32, 12.75, -0.57, 0.21],
  [13.43, 11.66, 12.03, -0.12, 0.29],
  [14.15, 10.69, 10.99, -0.15, 0.18],
  [14.91, 9.73, 10.15, 0.02, 0.15],
  [15.59, 8.84, 9.22, 0.18, 0.03],
  [16.4, 7.8, 8.17, 0.37, -0.11],
  [17.25, 6.76, 7.04, 0.41, -0.26],
  [18.04, 5.59, 5.87, 0.43, -0.31],
  [18.71, 4.8, 5.08, 0.39, -0.34],
  [19.42, 3.69, 4.22, 0.46, -0.55],
  [19.97, 2.94, 3.33, 0.49, -0.64],
];
function mound(out, level) {
  const tiers =
    level === 0 ? [0, 3, 6, 10] : level === 1 ? [0, 2, 4, 6, 8, 10] : summit.map((_, i) => i);
  const n = [2, 4, 9, 15][level];
  function point(i, j, k, inner = false) {
    const [y, W, L, x, z] = summit[i],
      p = corners[j],
      q = corners[(j + 1) % 4];
    const face = k === n ? (j + 1) % 4 : j,
      column = k === n ? 0 : k,
      a = k / n;
    const r = noise(column + face * 23, i + 70),
      s = inner ? 0.49 : 1;
    const [X, Z] = xz(
      x + mix(p[0], q[0], a) * (W + (r - 0.5) * 0.57) * s,
      z + mix(p[1], q[1], a) * (L + (r - 0.5) * 0.61) * s,
    );
    return [X, y + (r - 0.5) * (0.33 + i * 0.027) - (inner ? 0.19 : 0), Z];
  }
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < n; i++)
      for (let k = 1; k < tiers.length; k++) {
        const m = tiers[k - 1],
          h = tiers[k],
          r = noise(i + 29 * j, k);
        const c = tint(
          r > 0.97 ? patina : brick[(i + j + (k % 2)) % brick.length],
          0.92 + r * 0.11,
        );
        const A = point(m, j, i),
          B = point(m, j, i + 1),
          C = point(h, j, i + 1),
          D = point(h, j, i);
        tri(out, 'brick', A, B, C, c);
        tri(out, 'brick', A, C, D, c);
        if (h === 10) {
          const G = point(h, j, i, true),
            F = point(h, j, i + 1, true);
          tri(out, 'brick', D, C, F, c);
          tri(out, 'brick', D, F, G, tint(c, 0.89));
          const B0 = [F[0] * 0.97, 18.83, F[2] * 0.97],
            B1 = [G[0] * 0.97, 18.83, G[2] * 0.97];
          tri(out, 'brick', G, F, B0, tint(c, 0.77));
          tri(out, 'brick', G, B0, B1, tint(c, 0.79));
        }
      }
  slab(out, 'laterite', rect(0.49, -0.64, 1.53, 1.76), 18.51, 18.84, tint(red[4], 0.9));
}

function terraceFragments(out, level) {
  if (level < 2) return;
  const sides = inset(7.54),
    N = level === 3 ? 39 : 19;
  for (let j = 0; j < 4; j++) {
    const f = edge(sides, j),
      mid = f.length / 2;
    for (let i = 0; i < N; i++) {
      const t = noise(i + 11, j),
        p = (f.length * (i + 0.51)) / N;
      if (t < 0.44 || Math.abs(p - mid) < 3.3) continue;
      const r = 0.38 + 0.43 * t,
        h = topDeck + 0.17 + t * 0.7,
        d = 0.36 + 0.28 * noise(i, j + 17);
      fbox(
        out,
        'laterite',
        f,
        p - r,
        p + r,
        topDeck - 0.055,
        h,
        -d,
        0.087,
        tint(red[(j + i) % red.length], 0.83 + t * 0.22),
      );
      if (t > 0.79 && level === 3)
        fbox(
          out,
          'brick',
          f,
          p - r + 0.13,
          p + r - 0.09,
          h - 0.104,
          h + 0.17,
          -d + 0.043,
          0.045,
          tint(brick[i % brick.length], 0.94),
        );
    }
  }
}

function build(out, level) {
  base(out, level);
  terraces(out, level);
  stairs(out, level);
  mound(out, level);
  terraceFragments(out, level);
}
export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
export const buildMaster = buildCloseup;

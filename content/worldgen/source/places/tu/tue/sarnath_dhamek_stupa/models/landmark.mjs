import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../dhamek-plan.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  weathered: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  redBrick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.99 },
  relief: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.96 },
};

const tau = Math.PI * 2,
  sector = tau / 8,
  radius = 13.8;
const sandstone = rgb('a58b64'),
  carving = rgb('b39a76'),
  amber = rgb('ac8b64');
const sandstoneDark = rgb('88755d'),
  brick = rgb('a66f50'),
  brickShade = rgb('8b583f');
const plinth = rgb('9d8c73'),
  recess = rgb('644b3a'),
  engraving = rgb('786248');
const P = (a, y, r) => [r * Math.cos(a), y, r * Math.sin(a)];
const tint = (c, k) => c.map((v) => v * k);
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const noise = (i, j = 1) => ((((i * 389 + j * 233 + 629) % 997) + 997) % 997) / 996;
const quad4 = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};
const cap = (out, slot, last, heights, radii, c) => {
  const center = [0, heights.reduce((a, b) => a + b, 0) / last, 0];
  for (let i = 0; i < last; i++) {
    const j = (i + 1) % last;
    tri(
      out,
      slot,
      center,
      P((j * tau) / last, heights[j], radii[j]),
      P((i * tau) / last, heights[i], radii[i]),
      c,
    );
  }
};

function sleeve(out, slot, n, y, Y, r, R, c, taper = 0) {
  const mod = (a, h) =>
    taper *
    (0.56 * Math.sin(a * 8 + h * 0.31) +
      0.3 * Math.cos(a * 13 - h * 0.29) +
      0.14 * Math.sin(a * 21));
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const A = P(a, y, r + mod(a, y)),
      B = P(a, Y, R + mod(a, Y));
    const C = P(b, Y, R + mod(b, Y)),
      D = P(b, y, r + mod(b, y));
    quad4(out, slot, A, B, C, D, tint(c, 0.87 + 0.22 * noise(i, Math.floor(y * 137))));
  }
}

const fabricRadius = (y, a, idx) => {
  const near = (a - idx * sector) / sector;
  const v = Math.max(0, 1 - Math.abs(near) * 2.49);
  const plainer = 14.1 - 0.041 * (y - 1.1) - 0.4 * Math.max(0, y - 11.83);
  // The sculpted faces project from weathered infill. The west panel keeps its arched head.
  const west = Math.abs(idx % 8) === 4;
  const top = west ? Math.max(0, Math.min(1, (12.98 - y) / 1.41)) : 1;
  return (
    plainer +
    Math.max(0, Math.min(1, (y - 1.37) * 1.32)) * v * 0.28 * top +
    0.019 * Math.sin(a * 24 + y * 0.85)
  );
};
const shellColor = (i, y, a) => {
  const x = (a - i * sector) / sector;
  const base =
    Math.abs(x) < 0.16
      ? amber
      : mix(sandstone, sandstoneDark, 0.21 + noise(i, Math.floor(y / 0.89)) * 0.17);
  const stain = Math.cos(a * 19 + 0.48 * y) * 0.09 + Math.sin(a * 8 - y * 0.87) * 0.07;
  return tint(base, 0.94 + 0.12 * noise(Math.floor(a * 181), Math.floor(y * 91)) + stain);
};
const onDrum = (i, a, y, offset = 0) => P(a, y, fabricRadius(y, a, i) + offset);
function interval(out, slot, idx, y, Y, x, X, u, U, n, color, offset = 0) {
  for (let j = 0; j < n; j++) {
    const p = j / n,
      q = (j + 1) / n;
    const a = x + (X - x) * p,
      b = x + (X - x) * q,
      A = u + (U - u) * p,
      B = u + (U - u) * q;
    if (Math.abs(b - a) + Math.abs(B - A) < 0.00001) continue;
    const points = [
      onDrum(idx, a, y, offset),
      onDrum(idx, A, Y, offset),
      onDrum(idx, B, Y, offset),
      onDrum(idx, b, y, offset),
    ];
    const c = color ?? shellColor(idx, (y + Y) * 0.5, (a + b) * 0.5);
    if (Math.abs(b - a) < 0.00001) tri(out, slot, points[0], points[1], points[2], c);
    else if (Math.abs(B - A) < 0.00001) tri(out, slot, points[0], points[1], points[3], c);
    else quad4(out, slot, ...points, c);
  }
}

function solidRow(out, i, y, Y, n, slot = 'ashlar', offset = 0) {
  const a = i * sector,
    x = a - sector * 0.5,
    X = a + sector * 0.5;
  interval(out, slot, i, y, Y, x, X, x, X, n, null, offset);
}

function niche(out, i, low, spring, rise, half, n, detail) {
  const a = i * sector,
    x = a - sector * 0.5,
    X = a + sector * 0.5,
    depth = i === 4 ? 0.96 : 0.68;
  const archSteps = [1, 3, 5, 9][detail];
  const y = [
    low,
    spring,
    ...Array.from(
      { length: archSteps },
      (_, j) => spring + rise * Math.sin(((j + 1) * Math.PI) / (2 * archSteps)),
    ),
  ];
  const width = [
    half,
    half,
    ...Array.from(
      { length: archSteps },
      (_, j) => half * Math.cos(((j + 1) * Math.PI) / (2 * archSteps)),
    ),
  ];
  const cavity = (theta, y, back = 0) => onDrum(i, theta, y, back - depth);
  const face = (theta, y) => onDrum(i, theta, y, 0.006);
  const reveal = (p, q) =>
    quad4(out, 'relief', face(...q), cavity(...q), cavity(...p), face(...p), tint(carving, 0.88));
  for (let j = 1; j < y.length; j++) {
    const h = y[j - 1],
      H = y[j],
      w = width[j - 1],
      W = width[j];
    interval(out, 'ashlar', i, h, H, x, a - w, x, a - W, n, null);
    interval(out, 'ashlar', i, h, H, a + w, X, a + W, X, n, null);
    const collar = tint(carving, 0.9 + 0.16 * noise(i, j));
    if (detail > 0) {
      interval(
        out,
        'relief',
        i,
        h,
        H,
        a - w - 0.016,
        a - w,
        a - W - 0.016,
        a - W,
        1,
        collar,
        0.019,
      );
      interval(
        out,
        'relief',
        i,
        h,
        H,
        a + w,
        a + w + 0.016,
        a + W,
        a + W + 0.016,
        1,
        collar,
        0.019,
      );
    }
    reveal([a - w, h], [a - W, H]);
    reveal([a + W, H], [a + w, h]);
    const A = cavity(a - w, h),
      B = cavity(a - W, H),
      C = cavity(a + W, H),
      D = cavity(a + w, h);
    if (W < 0.000001) tri(out, 'redBrick', A, B, D, tint(recess, 0.92));
    else quad4(out, 'redBrick', A, B, C, D, tint(recess, 0.84 + 0.19 * noise(i, j)));
  }
  reveal([a + half, low], [a - half, low]);
}

function stoneDrum(out, detail) {
  const n = [3, 6, 9, 12][detail];
  const stoneHeights =
    detail === 0
      ? [1.32, 3.93, 6.86]
      : detail === 1
        ? [1.32, 2.43, 3.81, 4.18, 5.69, 6.79]
        : [1.32, 1.68, 2.31, 2.76, 3.14, 3.66, 4.12, 4.51, 5.04, 5.56, 6.13, 6.71];
  for (let i = 0; i < 8; i++) {
    const low = 7.08 + (i % 3) * 0.081,
      spring = 8.16 + (i % 2) * 0.11,
      rise = i === 4 ? 1.12 : 0.92,
      half = i === 4 ? 0.083 : 0.066;
    const tiers = [...stoneHeights, low];
    for (let j = 1; j < tiers.length; j++)
      solidRow(out, i, tiers[j - 1], tiers[j], n, j % 4 === 0 ? 'weathered' : 'ashlar');
    niche(out, i, low, spring, rise, half, [1, 3, 5, 7][detail], detail);
    const after = [spring + rise, 9.81, detail === 0 ? 12.87 : 11.34, 12.87];
    for (let j = 1; j < after.length; j++)
      if (after[j] > after[j - 1] + 0.001)
        solidRow(out, i, after[j - 1], after[j], n, j === 1 ? 'weathered' : 'ashlar');
  }
}

const tangent = (i, u, y, d) => onDrum(i, i * sector + u / radius, y, d);
function stamp(out, i, points, d, color) {
  const map = ([u, y]) => tangent(i, u, y, d);
  const [a, b, c] = points;
  if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0)
    points = points.slice().reverse();
  if (points.length === 3) tri(out, 'relief', ...points.map(map), color);
  else quad4(out, 'relief', ...points.map(map), color);
}
function engravingStroke(out, i, a, b, w, d, c) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy);
  if (len < 1e-6) return;
  const n = [(dy * w) / (2 * len), (-dx * w) / (2 * len)],
    p = (s, k) => s.map((v, j) => v + k * n[j]);
  stamp(out, i, [p(a, -1), p(a, 1), p(b, 1), p(b, -1)], d, c);
}
function engravingPath(out, i, points, w, d, c) {
  for (let k = 1; k < points.length; k++)
    engravingStroke(out, i, points[k - 1], points[k], w, d, c);
}

function wornLotus(out, i, u, y, size, detail) {
  const axis = detail > 2 ? 8 : 5;
  const petal = (a, r) => [u + size * r * Math.cos(a), y + size * r * Math.sin(a)];
  for (let k = 0; k < axis; k++) {
    const a = (k * tau) / axis;
    stamp(
      out,
      i,
      [petal(a, 0.1), petal(a - 0.24, 0.64), petal(a, 0.99), petal(a + 0.24, 0.63)],
      0.081,
      tint(carving, 0.94 + 0.1 * noise(k, i)),
    );
    if (detail > 2) engravingStroke(out, i, petal(a, 0.19), petal(a, 0.68), 0.02, 0.086, engraving);
  }
}
function splitMeander(out, i, u, y, reflect, detail) {
  const half = 0.408,
    scale = 0.55;
  const route = [
    [0, 0],
    [0, 0.3],
    [0.48, 0.3],
    [0.48, 0.62],
    [0.22, 0.62],
    [0.22, 0.9],
    [0.72, 0.9],
    [0.72, 0.55],
  ];
  engravingPath(
    out,
    i,
    route.map(([x, h]) => [u + x * half * reflect, y + h * scale]),
    detail > 2 ? 0.038 : 0.053,
    0.059,
    engraving,
  );
  engravingStroke(
    out,
    i,
    [u + 0.1 * reflect, y + 0.061],
    [u + 0.356 * reflect, y + 0.329],
    0.028,
    0.062,
    engraving,
  );
}
function foldedVine(out, i, u, y, orient) {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = (1 - k / 9) * Math.PI * 1.312;
    return [u + orient * (0.53 + 0.017 * k) * Math.cos(a), y + (0.251 + 0.004 * k) * Math.sin(a)];
  });
  engravingPath(out, i, pts, 0.054, 0.071, tint(carving, 1.06));
  engravingPath(
    out,
    i,
    pts.map(([x, h]) => [u + 0.76 * (x - u), y + 0.7 * (h - y)]),
    0.029,
    0.079,
    engraving,
  );
  for (let k = 2; k < 8; k += 2) {
    const [x, h] = pts[k];
    stamp(
      out,
      i,
      [
        [x, h],
        [x + orient * 0.105, h + 0.077],
        [x + orient * 0.17, h + 0.056],
        [x + orient * 0.11, h + 0.022],
      ],
      0.09,
      carving,
    );
  }
}
function carvedCourses(out, detail) {
  if (detail === 0) return;
  // Uneven lengths follow the surviving carved stone panels and the wider lost patches.
  const panels = [
    [-4.82, -1.84, 2.08, 5.18],
    [-4.81, -2.38, 2.36, 5.0],
    [-4.93, -1.76, 2.24, 5.04],
    [-5.0, -1.71, 1.89, 4.82],
    [-5.1, -2.3, 2.28, 5.21],
    [-5.0, -1.79, 0.94, 4.8],
    [-5.02, -1.05, 1.34, 4.7],
    [-4.79, -1.23, 1.57, 5.12],
  ];
  for (let i = 0; i < panels.length; i++) {
    const [l, L, r, R] = panels[i];
    for (const [a, b] of [
      [l, L],
      [r, R],
    ]) {
      const x = i * sector + a / radius,
        X = i * sector + b / radius;
      for (const [y, Y] of [
        [3.92, 4.07],
        [4.37, 4.44],
        [5.54, 5.64],
        [5.94, 6.04],
        [6.27, 6.36],
      ])
        interval(out, 'relief', i, y, Y, x, X, x, X, detail > 1 ? 6 : 3, carving, 0.047);
      if (detail < 2) continue;
      for (let k = 0, u = a + 0.24; u + 0.2 < b; k++, u += detail > 2 ? 0.348 : 0.56) {
        if (noise(i, k + 23) < 0.18) continue;
        for (const y of [4.28, 5.79, 6.17])
          wornLotus(out, i, u, y, 0.115 + noise(k, i) * 0.046, detail);
        if (detail > 2 && k % 3 !== 1) foldedVine(out, i, u + 0.22, 3.65, k % 2 === 0 ? 1 : -1);
      }
      for (let k = 0, u = a + 0.42; u + 0.34 < b; k++, u += 0.69) {
        if (noise(i, k + 73) < 0.16) continue;
        for (const [row, reflect] of [
          [4.47, 1],
          [5.02, -1],
        ])
          splitMeander(out, i, u, row, reflect, detail);
      }
    }
    if (detail > 1 && i !== 4) {
      const x = i * sector - 0.25,
        X = i * sector + 0.26;
      interval(out, 'relief', i, 10.05, 10.18, x, X, x, X, 16, carving, 0.042);
      interval(out, 'relief', i, 10.41, 10.5, x, X, x, X, 16, carving, 0.041);
      for (let k = 0; k < 14; k++)
        if (noise(i + 3, k) > 0.16) wornLotus(out, i, -3.21 + k * 0.481, 10.3, 0.094, detail);
    }
  }
}

function apron(out, detail) {
  const n = [16, 32, 64, 96][detail];
  const rows =
    detail === 0
      ? [
          [-1.92, 15.7],
          [0.12, 15.7],
          [0.58, 14.68],
          [1.07, 14.56],
          [1.32, 14.094],
        ]
      : [
          [-1.92, 15.7],
          [-0.17, 15.7],
          [0.09, 15.59],
          [0.14, 14.86],
          [0.52, 14.86],
          [0.64, 14.47],
          [1.06, 14.47],
          [1.1, 14.26],
          [1.32, 14.086],
        ];
  for (let i = 1; i < rows.length; i++) {
    const [a, r] = rows[i - 1],
      [b, R] = rows[i];
    sleeve(out, 'plinth', n, a, b, r, R, tint(plinth, 0.85 + 0.22 * noise(i)), 0);
  }
}
function brickCore(out, detail) {
  const n = [20, 40, 64, 104][detail];
  sleeve(out, 'ashlar', n, 12.81, 12.92, 13.42, 13.06, sandstone, 0.047);
  const rings =
    detail === 0
      ? [
          [12.87, 13.17],
          [14.1, 11.43],
          [21.7, 11.06],
          [31.09, 10.38],
          [31.52, 9.9],
        ]
      : [
          [12.87, 13.17],
          [13.12, 13.07],
          [13.62, 12.2],
          [14.08, 11.37],
          [14.89, 11.31],
          [16.91, 11.29],
          [17.17, 11.23],
          [20.39, 11.17],
          [21.98, 11.07],
          [22.16, 11.01],
          [24.92, 10.84],
          [27.25, 10.67],
          [29.58, 10.57],
          [30.81, 10.44],
          [31.33, 10.14],
        ];
  for (let i = 1; i < rings.length; i++) {
    const [y, r] = rings[i - 1],
      [Y, R] = rings[i],
      core = i === 1 ? 'ashlar' : 'redBrick';
    sleeve(
      out,
      core,
      n,
      y,
      Y,
      r,
      R,
      core === 'ashlar' ? sandstone : mix(brick, brickShade, 0.12 + 0.34 * noise(i, i * 3)),
      0.112,
    );
  }
  const h = plan.aboveTerraceHeight;
  const crown = new Array(n).fill(0).map((_, i) => h - 0.21 * noise(i, 5) - 0.22 * noise(i, 23));
  crown[Math.floor(n * 0.63)] = h;
  const radii = new Array(n)
    .fill(0)
    .map((_, i) => 10.07 - 0.187 * noise(i, 27) - 0.092 * noise(i, 78));
  const flatTop = new Array(n).fill(h - 0.3);
  const flatRadii = new Array(n).fill(9.52);
  const [y, r] = rings.at(-1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      a = (i * tau) / n,
      b = (j * tau) / n;
    const R = (a, h) =>
      r +
      0.112 *
        (0.56 * Math.sin(a * 8 + h * 0.31) +
          0.3 * Math.cos(a * 13 - h * 0.29) +
          0.14 * Math.sin(a * 21));
    quad4(
      out,
      'redBrick',
      P(a, y, R(a, y)),
      P(a, crown[i], radii[i]),
      P(b, crown[j], radii[j]),
      P(b, y, R(b, y)),
      tint(brick, 0.9 + 0.17 * noise(i, 3)),
    );
    quad4(
      out,
      'redBrick',
      P(a, crown[i], radii[i]),
      P(a, flatTop[i], flatRadii[i]),
      P(b, flatTop[j], flatRadii[j]),
      P(b, crown[j], radii[j]),
      tint(brickShade, 0.9 + 0.12 * noise(i, 7)),
    );
  }
  cap(out, 'redBrick', n, flatTop, flatRadii, tint(brickShade, 0.93));
}

function build(out, detail) {
  apron(out, detail);
  stoneDrum(out, detail);
  brickCore(out, detail);
  carvedCourses(out, detail);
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

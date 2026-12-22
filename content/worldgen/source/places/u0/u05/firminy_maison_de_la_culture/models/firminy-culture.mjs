import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.69 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  paint: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
};
const c = {
  pale: rgb('c7c2af'),
  even: rgb('b7b2a0'),
  board: rgb('a8a592'),
  shift: rgb('bdb9a7'),
  stone: rgb('9e9680'),
  shade: rgb('7b7c6d'),
  roof: rgb('a3a49a'),
  dark: rgb('595b52'),
  lighting: rgb('bdb6a2'),
  glass: rgb('648084'),
  blueGlass: rgb('557078'),
  greenGlass: rgb('708983'),
  metal: rgb('6c756f'),
  red: rgb('9e513e'),
  yellow: rgb('c4a348'),
  green: rgb('527567'),
  blue: rgb('456c7c'),
};
const accents = [c.yellow, c.red, c.blue, c.green];
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addTriangle(slot, ref, p, n, uv, color) {
    out.addTriangle(slot, ref, p.map(W), W(n), uv, color);
  },
  addQuad(slot, ref, p, n, uv, color) {
    out.addQuad(slot, ref, p.map(W), W(n), uv, color);
  },
});
const L = -56.48,
  R = 55.94,
  baseline = -1.6,
  bottom = 2.19,
  eaveEast = 7.61,
  eaveWest = 10.74;
const east = (y) => -4.38 - (y - bottom) * 0.375;
const west = (y) => -0.08 + (y - bottom) * 0.768;
const NE = east(eaveEast),
  NW = west(eaveWest);
const roofY = (t) => eaveEast + (eaveWest - eaveEast) * t - 11.9 * t * (1 - t);
const stock = (x, z) => {
  const samples = site.gradeProfile;
  const p = Math.max(0, Math.min(samples.length - 2, Math.floor((x + 55) / 5)));
  const sample = (row) => {
    const n = row.sections.findIndex(([v]) => v >= z);
    if (n <= 0) return row.sections[n === 0 ? 0 : row.sections.length - 1][1];
    const [[a, h], [b, j]] = row.sections.slice(n - 1, n + 1);
    return h + ((j - h) * (z - a)) / (b - a);
  };
  const t = Math.max(0, Math.min(1, (x - samples[p].x) / 5));
  return sample(samples[p]) * (1 - t) + sample(samples[p + 1]) * t;
};
const isWest = (side) => side === 'west';
const zFace = (side, y) => (isWest(side) ? west(y) : east(y));
const metricUV = [
  [0.17, 0.2],
  [0.83, 0.2],
  [0.83, 0.82],
  [0.17, 0.82],
];
function pitched(out, key, side, a, b, lo, hi, depth, color) {
  const z = (y) => zFace(side, y) + (isWest(side) ? depth : -depth);
  const p = [
    [a, lo, z(lo)],
    [b, lo, z(lo)],
    [b, hi, z(hi)],
    [a, hi, z(hi)],
  ];
  const points = isWest(side) ? p : p.toReversed();
  if (key === 'glass') {
    const n = isWest(side) ? [0, -0.609, 0.793] : [0, -0.351, -0.936];
    out.addQuad(key, 'metric:uv', points, n, metricUV, color);
  } else quad4(out, key, ...points, color);
}
function recess(out, side, a, b, lo, hi, detail, group) {
  const projection = side === 'west' ? -0.58 : -0.43;
  const z = (y, d) => zFace(side, y) + (isWest(side) ? d : -d),
    p = (x, y, d) => [x, y, z(y, d)];
  pitched(out, 'concrete', side, a, b, lo, hi, projection - 0.068, c.shade);
  for (const [i, pts] of [
    [p(a, lo, 0), p(b, lo, 0), p(b, lo, projection), p(a, lo, projection)],
    [p(b, hi, 0), p(a, hi, 0), p(a, hi, projection), p(b, hi, projection)],
    [p(a, hi, 0), p(a, lo, 0), p(a, lo, projection), p(a, hi, projection)],
    [p(b, lo, 0), p(b, hi, 0), p(b, hi, projection), p(b, lo, projection)],
  ].entries())
    quad4(
      out,
      'concrete',
      ...(isWest(side) ? pts : pts.toReversed()),
      i === 0 ? c.lighting : c.board,
    );
  const spacing =
    detail === 0
      ? [1.2, 1.12, 1.38]
      : detail === 1
        ? [0.96, 1.27, 1.4, 1.59]
        : detail === 2
          ? [0.61, 0.36, 0.8, 0.52, 0.69]
          : [0.28, 0.53, 0.39, 0.82, 0.43, 0.32, 0.61, 0.24, 0.57];
  const start = a + 0.08,
    end = b - 0.075,
    d = projection + 0.015;
  for (let i = 0, x = start; x < end - 0.125; i++) {
    const X = Math.min(x + spacing[(i + group) % spacing.length], end);
    const tint = [c.glass, c.blueGlass, c.greenGlass][(i + 2 * group) % 3];
    pitched(out, 'glass', side, x + 0.023, X - 0.026, lo + 0.048, hi - 0.052, d, tint);
    const color = (i + group * (detail + 2)) % 11 === 2 ? accents[(group + i) % 4] : c.pale;
    pitched(out, 'metal', side, x - 0.024, x + 0.031, lo, hi, d + 0.034, color);
    if (detail >= 2 && i % 3 === 1) {
      const y = (lo + hi) * 0.5;
      pitched(out, 'metal', side, x + 0.043, X - 0.022, y, y + 0.025, d + 0.035, c.metal);
    }
    x = X;
  }
  for (const y of [lo + 0.041, hi - 0.054])
    pitched(out, 'metal', side, a + 0.036, b - 0.031, y, y + 0.043, d + 0.042, c.metal);
}
function solid(out, side, a, b, lo, hi, color) {
  pitched(out, 'concrete', side, a, b, lo, hi, 0, color);
}
function bays(out, side, lo, hi, detail, subset) {
  const n = 16,
    step = (R - L) / n;
  for (let i = 0; i < n; i++) {
    const a = L + i * step,
      b = a + step,
      h = 0.31;
    if (subset && !subset.includes(i)) {
      solid(out, side, a, b, lo, hi, i % 7 === 4 ? c.shift : c.even);
    } else {
      solid(out, side, a, a + h, lo, hi, c.pale);
      solid(out, side, b - h, b, lo, hi, c.even);
      recess(out, side, a + h, b - h, lo, hi, detail, i);
    }
  }
}
function eyelets(out, side, lo, hi, detail) {
  const n = detail <= 1 ? 31 : detail === 2 ? 49 : 56;
  const w = (R - L) / n,
    y = lo + (hi - lo) * 0.6;
  if (detail === 0) {
    solid(out, side, L, R, lo, hi, c.pale);
    return;
  }
  solid(out, side, L, R, lo, y - 0.074, c.even);
  solid(out, side, L, R, y + 0.11, hi, c.pale);
  for (let i = 0; i < n; i++) {
    const a = L + i * w,
      b = a + w,
      m = a + w * 0.5;
    solid(out, side, a, m - 0.076, y - 0.074, y + 0.11, c.even);
    solid(out, side, m + 0.075, b, y - 0.074, y + 0.11, c.even);
    pitched(out, 'metal', side, m - 0.075, m + 0.075, y - 0.074, y + 0.11, -0.068, c.dark);
  }
}
function shellWalls(out, detail) {
  solid(out, 'east', L, R, bottom, 2.98, c.pale);
  bays(out, 'east', 2.98, 4.67, detail);
  solid(out, 'east', L, R, 4.67, 5.09, c.even);
  bays(out, 'east', 5.09, 7.06, detail);
  eyelets(out, 'east', 7.06, eaveEast, detail);
  solid(out, 'west', L, R, bottom, 3.06, c.even);
  bays(out, 'west', 3.06, 4.58, detail, [2, 3, 4, 9, 10, 11, 13, 14]);
  solid(out, 'west', L, R, 4.58, 7.3, c.board);
  bays(out, 'west', 7.3, 8.8, detail);
  eyelets(out, 'west', 8.8, eaveWest, detail);
}
function section(out, detail) {
  const n = detail === 0 ? 6 : detail === 1 ? 9 : detail === 2 ? 14 : 20;
  const z = (t) => NE + (NW - NE) * t;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      y = roofY(a),
      Y = roofY(b);
    quad4(
      out,
      'roof',
      [L, y, z(a)],
      [L, Y, z(b)],
      [R, Y, z(b)],
      [R, y, z(a)],
      i === 0 || i === n - 1 ? c.shift : c.roof,
    );
  }
  const top = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [z(t), roofY(t)];
  });
  const gable = [
    [east(bottom), baseline],
    [west(bottom), baseline],
    [west(bottom), bottom],
    ...top.slice().reverse(),
    [east(bottom), bottom],
  ];
  const ids = earcut(gable.flat());
  for (const x of [L, R])
    for (let k = 0; k < ids.length; k += 3) {
      const [a, b, d] = ids.slice(k, k + 3).map((j) => gable[j]);
      const cross = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
      const p = ([z, y]) => [x, y, z];
      if (cross < 0 === (x === R)) tri(out, 'concrete', p(a), p(b), p(d), c.shift);
      else tri(out, 'concrete', p(a), p(d), p(b), c.shift);
    }
  if (detail >= 1) {
    for (const z of [-4.05, -3.41, -2.78, -2.17]) {
      const x = R + 0.027;
      quad4(
        out,
        'metal',
        [x, 2.41, z + 0.11],
        [x, 2.41, z - 0.11],
        [x, 3.37, z - 0.11],
        [x, 3.37, z + 0.11],
        c.dark,
      );
    }
    const depth = R + 0.045;
    const strokes = [
      [
        [-1.53, 4.46],
        [-0.5, 4.8],
        [0.1, 4.47],
        [0.91, 4.53],
      ],
      [
        [-1.93, 3.33],
        [-1.47, 3.96],
        [-0.2, 3.66],
        [0.47, 3.7],
        [1.35, 4.48],
      ],
      [
        [1.45, 3.26],
        [0.94, 3.0],
        [0.57, 2.28],
        [-0.03, 2.18],
      ],
      [
        [-0.42, 3.56],
        [-0.16, 4.22],
        [0.22, 4.0],
        [0.13, 3.29],
      ],
      [
        [-1.29, 2.93],
        [-1.45, 2.44],
        [-0.95, 2.32],
      ],
    ];
    for (const line of strokes)
      for (let i = 1; i < line.length; i++) {
        const [[z, y], [Z, Y]] = line.slice(i - 1, i + 1),
          len = Math.hypot(Z - z, Y - y),
          d = 0.046;
        const dz = (-(Y - y) * d) / len,
          dy = ((Z - z) * d) / len;
        const p = (z, y) => [depth, y, z * 0.65 - 0.85];
        quad4(
          out,
          'paint',
          p(z - dz, y - dy),
          p(z + dz, y + dy),
          p(Z + dz, Y + dy),
          p(Z - dz, Y - dy),
          c.lighting,
        );
      }
  }
}
function foundations(out, detail) {
  const central = wallFace([L, -2.8], [R, -2.8]);
  for (const f of [central, wallFace([R, -4.39], [L, -4.39])]) {
    const face = [
      f.P(0, baseline, 0),
      f.P(f.length, baseline, 0),
      f.P(f.length, bottom, 0),
      f.P(0, bottom, 0),
    ];
    quad4(out, 'stone', ...face, c.shade);
  }
  for (let i = 0; i <= 16; i++) {
    const x = L + 0.29 + ((R - L - 0.58) * i) / 16,
      low = Math.min(stock(x, -4.42), stock(x, 0)) - 0.23;
    abox(out, 'concrete', [x - 0.19, low, -4.56], [x + 0.19, bottom + 0.19, -3.82], c.even);
    abox(out, 'concrete', [x - 0.18, low, -0.26], [x + 0.18, bottom + 0.19, 0.14], c.shift);
  }
  const terraceY = bottom + 0.14;
  for (const [a, b] of [
    [L, -19],
    [-17, 18.2],
    [21.8, R],
  ]) {
    abox(out, 'roof', [a, terraceY - 0.21, -3.12], [b, terraceY, 0.35], c.board);
  }
  if (detail >= 2) {
    abox(
      out,
      'concrete',
      [-48.2, roofY(0.47) - 0.18, 0.17],
      [-47.37, roofY(0.47) + 2.8, 0.89],
      c.pale,
    );
  }
}
function entry(out, detail) {
  const [x0, y0, z0] = site.access.entryStart;
  const x1 = 13.97,
    y1 = 3.08,
    z1 = -11.36,
    half = 1.02;
  const run = (t, d, h) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + h, z0 + (z1 - z0) * t + d];
  // The directly attached bridge's ramp joins stock paving at its lower threshold.
  quad4(
    out,
    'roof',
    run(0, half, 0.038),
    run(1, half, 0.01),
    run(1, -half, 0.01),
    run(0, -half, 0.038),
    c.shift,
  );
  for (const z of [-half, half]) {
    const p = [run(0, z, 0.04), run(1, z, 0), run(1, z, 0.88), run(0, z, 0.88)];
    quad4(out, 'concrete', ...(z === half ? p : p.toReversed()), c.pale);
    quad4(
      out,
      'concrete',
      ...(z !== half ? p : p.toReversed()).map(([a, b, c]) => [a, b, c + Math.sign(z) * 0.147]),
      c.even,
    );
    quad4(
      out,
      'roof',
      run(0, z, 0.88),
      run(1, z, 0.88),
      run(1, z + Math.sign(z) * 0.147, 0.88),
      run(0, z + Math.sign(z) * 0.147, 0.88),
      c.pale,
    );
  }
  const l = 13.87,
    r = 20.91,
    n = -13.91,
    s = -5.54,
    roof = 5.59;
  abox(out, 'roof', [l, 3.08 - 0.2, n], [r, 3.09, s], c.shift);
  abox(out, 'roof', [l, roof - 0.245, n], [r, roof, s], c.shift);
  for (const x of [l, r - 0.29])
    for (const z of [n, s - 0.22]) {
      abox(out, 'concrete', [x, stock(x, z) - 0.17, z], [x + 0.29, roof - 0.14, z + 0.26], c.pale);
    }
  for (const [f, isEntry] of [
    [wallFace([l, n], [l, s]), true],
    [wallFace([r, s], [r, n]), false],
    [wallFace([r, n], [l, n]), false],
  ]) {
    const w = f.length,
      count = detail === 0 ? 3 : detail === 1 ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const a = (i * w) / count,
        b = ((i + 1) * w) / count;
      if (isEntry && a < 4.1 && b > 1.08) continue;
      const p = [
        f.P(a + 0.05, 3.23, 0.01),
        f.P(b - 0.055, 3.23, 0.01),
        f.P(b - 0.055, 5.32, 0.01),
        f.P(a + 0.05, 5.32, 0.01),
      ];
      out.addQuad('glass', 'metric:uv', p, [f.normal[0], 0, f.normal[1]], metricUV, c.glass);
      fbox(out, 'metal', f, a - 0.016, a + 0.021, 3.12, 5.35, -0.04, 0.032, c.metal);
    }
    fbox(out, 'metal', f, 0.05, w - 0.045, 5.3, 5.37, -0.034, 0.02, c.metal);
  }
}
function stairs(out, detail) {
  const [x, grade, z] = site.access.westStepsLanding,
    x0 = x - 1.14,
    x1 = x + 1.14,
    y = 4.13,
    start = 4.93;
  abox(out, 'roof', [x0, y - 0.2, 1.39], [x1, y, start + 0.022], c.pale);
  const n = detail === 0 ? 5 : detail === 1 ? 14 : 28;
  const depth = (z - start) / n;
  for (let i = 0; i < n; i++) {
    const a = start + i * depth,
      b = a + depth,
      hi = y + ((grade + 0.045 - y) * i) / n,
      low = y + ((grade + 0.045 - y) * (i + 1)) / n;
    abox(out, 'roof', [x0, hi - 0.185, a], [x1, hi, b], i % 5 === 2 ? c.even : c.pale);
    if (detail >= 2 && hi - low > 0.187) {
      abox(out, 'concrete', [x0, low - 0.02, b - 0.028], [x1, hi - 0.169, b], c.board);
    }
  }
  abox(out, 'roof', [x0, grade - 0.085, z - 0.03], [25.66, grade + 0.06, z + 1.17], c.pale);
  const foot = grade - 0.24;
  const head = y - 0.24;
  for (const side of [x0, x1]) {
    const sign = side === x0 ? -1 : 1;
    const fascia = [
      [side, head, start],
      [side, foot, z],
      [side, foot - 0.25, z],
      [side, head - 0.25, start],
    ];
    quad4(out, 'concrete', ...(sign < 0 ? fascia.toReversed() : fascia), c.board);
    const edge = side + sign * 0.09;
    quad4(
      out,
      'roof',
      [side, head, start],
      [edge, head, start],
      [edge, foot, z],
      [side, foot, z],
      c.shift,
    );
  }
  for (const [side, zPost] of [
    [x0, 8.07],
    [x1, 10.69],
  ]) {
    const f = (zPost - start) / (z - start),
      h = head + (foot - head) * f - 0.04;
    const gradeAtPost = stock(side, zPost);
    if (h > gradeAtPost + 0.12)
      abox(
        out,
        'concrete',
        [side - 0.24, gradeAtPost - 0.19, zPost - 0.29],
        [side + 0.24, h, zPost + 0.29],
        c.shift,
      );
  }
  for (const s of [x0 - 0.03, x1 + 0.03]) {
    const at = (f, y) => [s, y, start + (z - start) * f];
    const count = detail >= 2 ? 11 : detail === 1 ? 7 : 3;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        h = y + (grade - y) * t;
      abox(
        out,
        'metal',
        [s - 0.032, h, start + (z - start) * t - 0.032],
        [s + 0.028, h + 0.91, start + (z - start) * t + 0.028],
        c.metal,
      );
    }
    quad4(
      out,
      'metal',
      at(0, y + 0.85),
      at(1, grade + 0.85),
      at(1, grade + 0.91),
      at(0, y + 0.91),
      c.metal,
    );
  }
}
const skyline = outward(function skyline(out) {
  const mesh = rotate(out);
  for (const side of ['east', 'west']) {
    const height = isWest(side) ? eaveWest : eaveEast;
    solid(mesh, side, L, R, bottom, height, c.even);
    const lo = isWest(side) ? 7.44 : 5.16,
      hi = isWest(side) ? 8.73 : 6.97;
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = L + ((R - L) * i) / n + 0.43,
        b = L + ((R - L) * (i + 1)) / n - 0.42;
      pitched(mesh, 'glass', side, a, b, lo, hi, 0.008, c.glass);
      pitched(mesh, 'glass', side, a, b, 3.12, 4.59, 0.01, c.glass);
    }
  }
  section(mesh, 0);
  foundations(mesh, 0);
  entry(mesh, 0);
  stairs(mesh, 0);
}, { grade: -2, maxTriangles: 1000 });
function build(out, detail) {
  const mesh = rotate(out);
  shellWalls(mesh, detail);
  section(mesh, detail);
  foundations(mesh, detail);
  entry(mesh, detail);
  stairs(mesh, detail);
}
export const buildSkyline = skyline;
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;

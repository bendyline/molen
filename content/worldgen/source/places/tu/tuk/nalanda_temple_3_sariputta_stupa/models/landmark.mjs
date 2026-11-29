import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
  ground: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  stucco: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
};
const brick = ['8a6551', '906751', '795a49', '86604e', '77594c', '735444'].map(rgb);
const material = ['aba18b', 'a19480', '8d8572', 'b3a28c'].map(rgb);
const weather = rgb('665b49'),
  floor = rgb('867961'),
  moss = rgb('747451'),
  shade = rgb('514437');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xy = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const box = (a, b, c, d) => [xy(a, c), xy(a, d), xy(b, d), xy(b, c)];
const notched = (a, b, c, d, edge) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
    [3.15, c],
    [3.15, edge],
    [-3.18, edge],
    [-3.18, c],
  ].map(([x, z]) => xy(x, z));
const face = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, t) => c.map((v) => Math.min(0.98, t * v));
const val = (a, b) =>
  (((Math.imul(a + 318, 438176137) ^ Math.imul(b + 751, 588341579)) >>> 0) % 4021) / 4020;
const slab = (out, s, r, a, b, c) =>
  extrude(withFootprintCaps(out), s, r, a, b, c, { bottom: true });
const C = (out, slot, p, q, r, s, c) => quad4(out, slot, world(p), world(q), world(r), world(s), c);

function patchwork(out, f, lo, hi, a, b, level, seed, d = 0.0) {
  if (level < 2) return;
  const n = Math.ceil((hi - lo) / (level === 3 ? 0.74 : 1.45)),
    m = Math.ceil((b - a) / (level === 3 ? 0.23 : 0.49));
  const w = (hi - lo) / n,
    h = (b - a) / m;
  for (let j = 0; j < m; j++)
    for (let i = 0; i <= n; i++) {
      const g = val(i + j * 41, seed),
        u = val(Math.floor(i / 3), seed + Math.floor(j / 3) * 13);
      if (g > 0.63 && u > 0.36) continue;
      const skip = (j % 2) * w * 0.45;
      const l = Math.max(lo, lo + i * w - skip) + 0.02,
        r = Math.min(hi, lo + (i + 1) * w - skip) - 0.019;
      if (r - l < 0.075) continue;
      const y = a + (j + 0.083) * h,
        z = a + (j + 0.92) * h;
      const d0 = d + 0.012 + g * 0.024;
      const c = u < 0.19 && j < 3 ? moss : brick[(i + j + seed) % brick.length];
      quad4(
        out,
        'brick',
        f.P(l, y, d0),
        f.P(r, y, d0),
        f.P(r, z, d0),
        f.P(l, z, d0),
        tint(c, 0.79 + 0.25 * u + 0.14 * g),
      );
    }
}
function groundPlinth(out, level) {
  const stages = [
    [-2.49, -0.25, -16.4, 16.6, -14.78, 16.86, 'ground', floor],
    [-0.27, 0.29, -16.24, 16.52, -14.62, 16.71, 'brick', brick[3]],
    [0.25, 0.78, -15.99, 16.35, -14.59, 16.56, 'brick', brick[1]],
    [0.76, 1.16, -15.82, 16.17, -14.54, 16.36, 'brick', brick[2]],
    [1.15, 3.69, -15.6, 15.95, -14.48, 16.12, 'brick', brick[0]],
    [3.68, 3.93, -15.72, 16.02, -14.52, 16.2, 'ground', weather],
    [3.91, 4.22, -15.49, 15.81, -14.4, 15.97, 'brick', brick[2]],
  ];
  const keep = level === 0 ? [0, 4, 5, 6] : level === 1 ? [0, 2, 4, 5, 6] : stages.map((_, i) => i);
  for (const [j, i] of keep.entries()) {
    const [a, b, L, R, N, S, slot, c] = stages[i];
    const t = keep[j + 1] === undefined ? b : stages[keep[j + 1]][0] + 0.025,
      ring = i >= 5 ? notched(L, R, N, S, -11.54) : box(L, R, N, S);
    slab(out, slot, ring, a, t, c);
    if (i !== 4) continue;
    for (let k = 0; k < 4; k++) {
      const f = face(ring, k);
      patchwork(out, f, 0.035, f.length - 0.042, a + 0.031, t - 0.058, level, 28 + k);
    }
  }
}
const profiles = [
  [4.16, -14.26, 14.63, -12.78, 14.99, 1.98],
  [4.5, -14.19, 14.52, -12.52, 14.92, 1.98],
  [5.22, -13.86, 14.17, -12.1, 14.82, 1.98],
  [6.37, -13.54, 13.96, -11.61, 14.54, 1.98],
  [7.28, -13.41, 13.79, -11.04, 14.36, 1.98],
  [8.03, -13.27, 13.59, -10.22, 14.18, 1.98],
  [9.54, -13.05, 13.25, -8.97, 13.93, 1.98],
  [10.72, -12.82, 12.89, -8.06, 13.65, 1.98],
  [11.88, -12.58, 12.43, -6.98, 13.38, 1.98],
  [13.1, -12.3, 12.02, -5.9, 13.05, 1.98],
  [14.0, -12.08, 11.69, -5.4, 12.81, 1.98],
  [14.82, -11.91, 11.58, -5.27, 12.61, 1.98],
];
function masonryRing([y, left, right, north, southZ, cut], level) {
  const chain = [
    [left, north],
    [left, southZ],
    [right, southZ],
    [right, north],
    [3.15, north],
    [3.15, cut],
    [-3.18, cut],
    [-3.18, north],
  ];
  const n = [1, 2, 4, 7][level];
  return chain.flatMap(([x0, z0], i) => {
    const [x1, z1] = chain[(i + 1) % chain.length],
      m = i === 5 ? n - Number(level > 1) : n;
    return Array.from({ length: m }, (_, j) => {
      const t = j / m,
        x = mix(x0, x1, t),
        z = mix(z0, z1, t);
      const g = val(i * 11 + j + 91, 121);
      const erosion =
        Math.max(0, y - 6.8) * (0.031 + 0.017 * g) + (y > 13.9 ? val(j, 27) * 0.084 : 0);
      const shoulder = i >= 3 && i <= 7 ? Math.max(0, y - 5.4) * 0.071 : 0;
      return world([x, y - erosion - shoulder, z]);
    });
  });
}
function wornCourses(out, a, b, c, d, level, seed) {
  if (level < 2) return;
  const dx = b[0] - a[0],
    dz = b[2] - a[2];
  const length = Math.hypot(dx, dz);
  const n = Math.ceil(length / (level === 3 ? 0.53 : 1.03));
  const m = Math.ceil((d[1] - a[1]) / (level === 3 ? 0.24 : 0.52));
  const offset = [-dz / length, 0, dx / length];
  const sample = (u, v, depth) =>
    a.map((x, i) => mix(mix(x, b[i], u), mix(d[i], c[i], u), v) + offset[i] * depth);
  for (let j = 0; j < m; j++) {
    const shift = (j % 2) * 0.47;
    for (let i = 0; i <= n; i++) {
      const g = val(i + j * 29, seed),
        group = val(Math.floor(i / 3), seed + 12);
      if (g > 0.62 && group > 0.38) continue;
      const left = Math.max(0, (i - shift) / n) + 0.018 / length;
      const right = Math.min(1, (i + 1 - shift) / n) - 0.018 / length;
      if (right - left < 0.077 / length) continue;
      const lo = (j + 0.054) / m,
        hi = (j + 0.93) / m;
      const depth = 0.028 + 0.026 * g;
      const color = tint(
        g < 0.105 && group < 0.3 ? weather : brick[(i + j + seed) % 6],
        0.84 + 0.18 * group + 0.1 * g,
      );
      const P = sample(left, lo, depth),
        Q = sample(right, lo, depth);
      const R = sample(right, hi, depth),
        S = sample(left, hi, depth);
      tri(out, 'brick', P, Q, R, color);
      tri(out, 'brick', P, R, S, color);
    }
  }
}
function rearCore(out, level) {
  const keep =
    level === 0 ? [0, 5, 8, 11] : level === 1 ? [0, 2, 4, 6, 8, 10, 11] : profiles.map((_, i) => i);
  let prev;
  for (const k of keep) {
    const ring = masonryRing(profiles[k], level);
    if (prev)
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        const c = tint(brick[2], 0.92 + 0.1 * val(i, 190) + 0.045 * val(i, k + 37));
        tri(out, 'brick', prev[i], prev[j], ring[j], c);
        tri(out, 'brick', prev[i], ring[j], ring[i], c);
        wornCourses(out, prev[i], prev[j], ring[j], ring[i], level, i + k * 19);
      }
    prev = ring;
  }
  const cap = prev.map(([x, , z]) => [x, z]);
  const elevation = ([x, z]) => {
    let j = 0;
    for (let i = 1; i < prev.length; i++)
      if (Math.hypot(prev[i][0] - x, prev[i][2] - z) < Math.hypot(prev[j][0] - x, prev[j][2] - z))
        j = i;
    return prev[j][1];
  };
  const hole = box(-1.78, 1.94, 3.25, 6.53);
  const { addCap } = withFootprintCaps(out);
  const capHeight = (p) =>
    hole.some((q) => q[0] === p[0] && q[1] === p[1]) ? 13.87 : elevation(p);
  if (!addCap('brick', 'palette:#ffffff', cap, [hole], capHeight, [0, 1, 0], (p) => p, brick[3]))
    throw new Error('Temple 3 summit cap did not triangulate');
  for (let i = 0; i < 4; i++) {
    const f = face(hole.toReversed(), i);
    fbox(out, 'brick', f, 0, f.length, 12.34, 13.87, -0.12, 0, shade, { bottom: true });
  }
  slab(out, 'ground', hole, 12.19, 12.36, shade);
  if (level >= 2) {
    slab(out, 'brick', box(-0.83, 1.01, 4.53, 5.9), 12.34, 12.59, brick[2]);
    slab(out, 'stone', box(-0.7, 0.89, 4.66, 5.78), 12.58, 12.67, weather);
  }
}
const flights = [
  {
    z0: site.stairToe.z,
    z1: -15.25,
    y0: site.stairToe.groundElevationMeters - site.terrainDatum,
    y1: 3.76,
    half: 3.04,
    n: [5, 13, 28, 37],
  },
  { z0: -13.18, z1: -6.68, y0: 3.76, y1: 8.61, half: 2.74, n: [5, 12, 22, 25] },
  { z0: -5.34, z1: 1.98, y0: 8.61, y1: 13.28, half: 2.49, n: [5, 12, 22, 25] },
];
function steps(out, level) {
  const f = wallFace(xy(4, -28.95), xy(-4, -28.95));
  for (const [j, flight] of flights.entries()) {
    const { z0, z1, y0, y1, half, n } = flight;
    const count = n[level];
    const depth = (z1 - z0) / count;
    const f0 = wallFace(xy(half + 0.002, z0), xy(-half - 0.002, z0));
    for (let i = 0; i < count; i++) {
      const s = i / count,
        t = (i + 1) / count;
      const H = i === 0 ? y0 + 0.09 : mix(y0, y1, s) + 0.027;
      const inset = level === 3 ? val(i, j + 8) * 0.062 : 0;
      fbox(
        out,
        i % 8 === 0 ? 'ground' : 'brick',
        f0,
        0.017 + inset,
        f0.length - 0.024 - inset,
        y0 - 0.17,
        H,
        -(i + 1) * depth - 0.027,
        -i * depth + 0.036,
        tint(brick[(i + j) % 6], 0.8 + 0.17 * val(i, j + 8)),
        { bottom: true },
      );
      if (level === 3 && i % 4 !== 0) {
        const k = 0.45 + val(i, 37) * 3.14,
          d = -t * (z1 - z0) + depth * 0.18;
        quad4(
          out,
          'stone',
          f0.P(k, H + 0.006, d),
          f0.P(k + 0.49, H + 0.006, d),
          f0.P(k + 0.49, H + 0.006, d - 0.066),
          f0.P(k, H + 0.006, d - 0.066),
          tint(material[i % 4], 0.78),
        );
      }
    }
    const next = flights[j + 1]?.z0 ?? 2.69;
    slab(
      out,
      'ground',
      box(-half - 0.12, half + 0.12, z1 - depth * 0.055, next),
      y0 - 0.09,
      y1,
      floor,
    );
  }
  // The low landing and toe remain aligned to the local terrace.
  fbox(out, 'ground', f, 1.25, 6.76, -2.07, -1.52, -0.22, 0.31, floor, { bottom: true });
}
function riserWall(out, level, sign) {
  const lines = [
    [-27.8, -1.8, -0.49],
    [-22.6, -1.84, 1.31],
    [-17.74, -1.7, 4.07],
    [-14.44, -1.45, 4.59],
    [-11.7, 2.95, 6.57],
    [-9.2, 3.51, 8.12],
    [-6.48, 4.28, 9.15],
    [-3.6, 7.56, 11.84],
    [0.42, 10.06, 13.22],
  ];
  const levels =
    level === 0 ? [0, 2, 4, 6, 8] : level === 1 ? [0, 1, 2, 4, 6, 8] : lines.map((_, i) => i);
  const keep = sign > 0 ? levels : levels.filter((i) => i <= 6);
  const x = sign > 0 ? 3.12 : -3.18,
    ext = sign > 0 ? 7.39 : -5.98;
  for (let j = 1; j < keep.length; j++) {
    const k = keep[j - 1],
      l = keep[j];
    const [a, low, hi] = lines[k],
      [b, low2, hi2] = lines[l];
    const capHeight = (y) => y + (sign > 0 ? 0.85 : 0.19) * Math.max(0.27, 1 - (y - 6) * 0.12);
    const outerHi = capHeight(hi),
      outerHi2 = capHeight(hi2);
    const c = tint(brick[(k + l) % 6], 0.88 + 0.1 * val(k, 88));
    const wall = (points) => C(out, 'brick', ...(sign > 0 ? points : points.toReversed()), c);
    wall([
      [x, low, a],
      [x, low2, b],
      [x, hi2, b],
      [x, hi, a],
    ]);
    wall([
      [ext, low2, b],
      [ext, low, a],
      [ext, outerHi, a],
      [ext, outerHi2, b],
    ]);
    const t = [x, hi, a],
      u = [x, hi2, b],
      v = [ext, outerHi2, b],
      w = [ext, outerHi, a];
    const [A, B, D, E] = sign > 0 ? [t, u, v, w] : [w, v, u, t];
    tri(out, 'brick', world(A), world(B), world(D), c);
    tri(out, 'brick', world(A), world(D), world(E), c);
    if (j === 1)
      wall([
        [ext, low, a],
        [x, low, a],
        [x, hi, a],
        [ext, outerHi, a],
      ]);
    if (j === keep.length - 1)
      wall([
        [x, low2, b],
        [ext, low2, b],
        [ext, outerHi2, b],
        [x, hi2, b],
      ]);
  }
}
function fragmentFigure(out, f, u, y, level, tall) {
  const h = tall ? 0.75 : 0.56,
    w = tall ? 0.38 : 0.3,
    d = 0.105;
  const pts = [
    f.P(u - w, y, d),
    f.P(u + w, y, d),
    ...pointedArch(w, 0.3, level > 2 ? 4 : 2)
      .toReversed()
      .map(([k, v]) => f.P(u + k, y + h + v, d)),
  ];
  fan(out, 'brick', pts, shade);
  fbox(
    out,
    'stone',
    f,
    u - w - 0.095,
    u + w + 0.095,
    y - 0.055,
    y + 0.074,
    d - 0.11,
    d + 0.112,
    weather,
    { bottom: true },
  );
  const c = tint(material[level % 4], 0.89);
  if (level < 2) return;
  const h0 = y + 0.08,
    h1 = y + 0.39,
    h2 = y + 0.67;
  const l = f.P(u - 0.15, h0, d + 0.04),
    r = f.P(u + 0.15, h0, d + 0.04);
  const a = f.P(u - 0.11, h1, d + 0.093),
    b = f.P(u + 0.11, h1, d + 0.093),
    m = f.P(u, h2, d + 0.112);
  quad4(out, 'stucco', l, r, b, a, c);
  tri(out, 'stucco', a, b, m, c);
  if (level === 3) {
    fbox(out, 'stucco', f, u - 0.066, u + 0.068, y + 0.68, y + 0.817, d - 0.009, d + 0.087, c, {
      bottom: true,
    });
    fbox(out, 'stucco', f, u - 0.216, u + 0.216, y + 0.174, y + 0.232, d - 0.023, d + 0.105, c, {
      bottom: true,
    });
  }
}
function cornerShrines(out, level) {
  for (const [j, x] of [-11.52, 11.36].entries()) {
    const z = -13.17 + j * 0.43;
    const list = [
      [3.61, 4.11, 2.15, 2.29, 'brick', brick[1]],
      [4.09, 4.42, 2.01, 2.16, 'stone', material[3]],
      [4.4, 5.44, 1.74, 1.87, 'brick', brick[2]],
      [5.42, 5.72, 1.83, 1.93, 'stone', material[2]],
      [5.7, 5.98, 1.76, 1.84, 'brick', brick[3]],
      [5.95, 6.29, 1.55, 1.7, 'stone', material[1]],
      [6.28, 7.02, 1.48, 1.61, 'brick', brick[4]],
      [7, 7.3, 1.58, 1.71, 'stone', material[2]],
      [7.27, 7.63, 1.53, 1.65, 'brick', brick[0]],
      [7.6, 7.94, 1.29, 1.38, 'ground', weather],
    ];
    const keep =
      level === 0 ? [0, 2, 6, 9] : level === 1 ? [0, 1, 2, 4, 6, 8, 9] : list.map((_, i) => i);
    for (const [k, i] of keep.entries()) {
      const [a, b, w, d, s, c] = list[i],
        y = keep[k + 1] === undefined ? b : list[keep[k + 1]][0] + 0.02;
      const H = a - j * 0.37,
        Y = y - j * 0.37,
        ring = box(x - w, x + w, z - d, z + d);
      slab(out, s, ring, H, Y, c);
      if (level === 0 || (i !== 2 && i !== 6)) continue;
      for (let f = 0; f < 4; f++) {
        const n = face(ring, f),
          mid = n.length * 0.5;
        for (const sign of [-1, 1]) {
          const u = mid + sign * n.length * 0.28;
          fbox(
            out,
            'stone',
            n,
            u - 0.1,
            u + 0.1,
            H + 0.041,
            Y - 0.021,
            -0.11,
            0.15,
            material[(j + f) % 4],
            { bottom: true },
          );
        }
        fragmentFigure(out, n, mid, H + 0.016, level, i === 2);
      }
    }
  }
}
function build(out, level) {
  groundPlinth(out, level);
  rearCore(out, level);
  steps(out, level);
  riserWall(out, level, -1);
  riserWall(out, level, 1);
  cornerShrines(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

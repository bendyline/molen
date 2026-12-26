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
const brick = ['9c6547', 'a4694a', '875941', '955f48', '835944', '7d533d'].map(rgb);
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
function faceNormal(a, b, d) {
  const u = b.map((v, i) => v - a[i]),
    v = d.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n);
  return n.map((c) => c / l);
}
function wornCourses(out, a, b, c, d, level, seed) {
  if (level < 2) return;
  const dx = b[0] - a[0],
    dz = b[2] - a[2];
  const length = Math.hypot(dx, dz);
  const n = Math.ceil(length / (level === 3 ? 0.53 : 1.03));
  const m = Math.ceil(
    Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / (level === 3 ? 0.24 : 0.52),
  );
  const offset = faceNormal(a, b, d);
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
/** One brick face, corners counterclockwise from outside, given as [east, up, south]. */
function brickFace(out, a, b, c, d, level, seed) {
  const [A, B, D, E] = [a, b, c, d].map(world);
  const color = tint(brick[seed % 6], 0.9 + 0.12 * val(seed, 190));
  tri(out, 'brick', A, B, D, color);
  tri(out, 'brick', A, D, E, color);
  if (Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.4 && d[1] - a[1] !== 0)
    wornCourses(out, A, B, D, E, level, seed);
}
/**
 * The great mass, cut from north to south. Every section runs from the foot of the almost upright
 * east side over the crest and down the long west slope: [east, up] in meters. The first section is
 * the broken north end, where `dz` moves its points to the south or north.
 */
const eastToWest = [14.5, 14.1, 12.8, 9.6, 2.2, -6, -14.1];
const sections = [
  { z: -5.2, up: [4.1, 7.4, 16.3, 16.6, 13.1, 9, 4.45], dz: [0, 0, 0, 0, 0.6, -1.2, -3.4] },
  { z: -0.6, up: [4.1, 7.4, 15.8, 16.1, 12.7, 8.8, 4.4] },
  { z: 4.2, up: [4.1, 7.3, 15, 15.3, 12.1, 8.4, 4.35] },
  { z: 8.7, up: [4.1, 7.2, 13.8, 14.1, 11.3, 7.9, 4.3] },
  { z: 11.8, up: [4.1, 7, 12.7, 12.9, 10.2, 7.2, 4.25] },
  { z: 13.5, up: [4.1, 6.4, 8.6, 8.8, 7.4, 5.9, 4.2] },
  { z: 14.9, up: [4.1, 4.12, 4.14, 4.14, 4.14, 4.12, 4.1] },
];
function greatMass(out, level) {
  const rows = level === 0 ? [0, 2, 4, 6] : sections.map((_, i) => i);
  const cols = level === 0 ? [0, 2, 3, 6] : eastToWest.map((_, i) => i);
  const point = (i, j) => {
    const { z, up, dz } = sections[i];
    const rough = level >= 2 && i < 5 && j > 1 && j < 6 ? (val(i, j + 60) - 0.5) * 0.3 : 0;
    return [eastToWest[j], up[j] + rough, z + (dz?.[j] ?? 0)];
  };
  for (let r = 1; r < rows.length; r++)
    for (let c = 1; c < cols.length; c++) {
      const [i, k] = [rows[r - 1], rows[r]],
        [j, l] = [cols[c - 1], cols[c]];
      brickFace(out, point(k, j), point(i, j), point(i, l), point(k, l), level, i * 9 + j);
    }
  for (let c = 1; c < cols.length; c++) {
    const e = point(0, cols[c - 1]),
      w = point(0, cols[c]);
    brickFace(out, [e[0], 3.9, e[2]], [w[0], 3.9, w[2]], w, e, level, 71 + c);
  }
}
/** Broken walls that stand on the terrace: a ring of [east, south, top], seen from above clockwise from the northwest. */
const standing = [
  // The high corner beside the stairs, the top of the whole ruin.
  {
    foot: 4.1,
    batter: 1.05,
    ring: [
      [5.5, -11.8, 13.7],
      [5.5, -8, 14.9],
      [5.6, -4, 15.5],
      [13.9, -4, 16.4],
      [14, -8.2, 17.2],
      [13.9, -11.9, 17],
      [11, -12, 17.3],
      [8.2, -11.9, 15.8],
    ],
  },
  // The lower block between that corner and the main stair.
  {
    foot: 3.7,
    batter: 0.2,
    ring: [
      [3.5, -13.7, 10.6],
      [3.5, -9, 11],
      [3.5, -4.4, 11.9],
      [7.3, -4.4, 12.3],
      [7.3, -13.7, 10.9],
    ],
  },
  // Walls of the open chambers west of the stair.
  {
    foot: 4.1,
    batter: 0.12,
    ring: [
      [-5, -11.2, 7.2],
      [-5, -8, 9.7],
      [-5, -4.6, 12.6],
      [-3.5, -4.6, 13],
      [-3.5, -8, 10.4],
      [-3.5, -11.2, 7.6],
    ],
  },
  {
    foot: 4.1,
    batter: 0.12,
    ring: [
      [-9.9, -11, 5.4],
      [-9.9, -6.4, 8.3],
      [-8.6, -6.4, 8.7],
      [-8.6, -11, 5.7],
    ],
  },
  // Two stumps on the crest.
  {
    foot: 14.4,
    batter: 0.1,
    ring: [
      [8, -4.4, 17.5],
      [8, -3.4, 17.2],
      [10.3, -3.4, 17],
      [10.3, -4.4, 17.9],
    ],
  },
  {
    foot: 13.6,
    batter: 0.08,
    ring: [
      [3.9, -5.6, 14.6],
      [3.9, -4.6, 14.9],
      [5, -4.6, 15.3],
      [5, -5.6, 15],
    ],
  },
];
function standingWalls(out, level) {
  for (const [k, { foot, batter, ring }] of standing.entries()) {
    if (level === 0 && k > 3) continue;
    const cx = ring.reduce((s, [x]) => s + x, 0) / ring.length,
      cz = ring.reduce((s, [, z]) => s + z, 0) / ring.length;
    const low = ring.map(([x, z]) => [
      x + Math.sign(x - cx) * batter,
      foot,
      z + Math.sign(z - cz) * (Math.abs(z - cz) > 1.9 || ring.length < 5 ? batter : 0),
    ]);
    const high = ring.map(([x, z, y]) => [x, y, z]);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      brickFace(out, low[i], low[j], high[j], high[i], level, 120 + k * 11 + i);
    }
    // A sunken middle keeps the broken top from reading as a roof.
    const middle = [cx, ring.reduce((s, [, , y]) => s + y, 0) / ring.length - 0.7, cz];
    for (let i = 0; i < ring.length; i++)
      tri(
        out,
        'brick',
        world(high[i]),
        world(high[(i + 1) % ring.length]),
        world(middle),
        tint(brick[(i + k) % 6], 0.8),
      );
  }
}
/** The dark door at the end of the great stair. */
function upperDoor(out, level) {
  if (level === 0) return;
  const f = wallFace(xy(1.5, -5.55), xy(-1.5, -5.55));
  fbox(out, 'brick', f, 0, 3, 8.5, 11.2, -1.4, 0, brick[1], { bottom: true });
  fbox(out, 'brick', f, 0.75, 2.25, 8.62, 10.6, -0.2, 0.05, shade, { bottom: true });
}
// Open terrain falls to 3.4 m below the model datum at the stair foot; the stair and its flanks go under it.
const stairFooting = -4.1;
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
];
/** The older stair, narrower and lower, beside the main one. */
const olderFlight = { x: 6.15, z0: -26.2, z1: -14.7, y0: -2.3, y1: 3.8, half: 1.28, n: [4, 9, 20, 28] };
function steps(out, level) {
  const f = wallFace(xy(4, -28.95), xy(-4, -28.95));
  for (const [j, flight] of [...flights, olderFlight].entries()) {
    const { x = 0, z0, z1, y0, y1, half, n } = flight;
    const older = j === flights.length;
    const count = n[level];
    const depth = (z1 - z0) / count;
    const f0 = wallFace(xy(x + half + 0.002, z0), xy(x - half - 0.002, z0));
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
        j === 0 || older ? stairFooting : y0 - 0.17,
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
    if (older) continue;
    const next = flights[j + 1]?.z0 ?? -4.4;
    slab(
      out,
      'ground',
      box(-half - 0.12, half + 0.12, z1 - depth * 0.055, next),
      y0 - 0.09,
      y1,
      floor,
    );
  }
  // A low step before the main stair, a hand above the terrain at its foot.
  fbox(out, 'ground', f, 0.9, 7.1, stairFooting, flights[0].y0 + 0.05, -0.22, 1.1, floor, {
    bottom: true,
  });
}
/** Walls beside the stairs: [south, foot, top at the stair]; `rise` lifts the outer edge of the top. */
const flanks = [
  // High and broad on the west side of the main stair.
  {
    x: -3.18,
    ext: -6.7,
    rise: 0.35,
    lines: [
      [-27.8, stairFooting, 0.1],
      [-22.6, stairFooting, 3],
      [-17.74, stairFooting, 6],
      [-14.44, -1.45, 7.1],
      [-11.7, 2.95, 8.3],
      [-9.2, 3.51, 9.3],
      [-6.48, 4.28, 10.7],
    ],
    far: [0, 2, 4, 6],
  },
  // Between the two stairs.
  {
    x: 3.12,
    ext: 4.8,
    rise: 0.25,
    lines: [
      [-27.8, stairFooting, -0.6],
      [-22.6, stairFooting, 1.7],
      [-17.74, stairFooting, 4.2],
      [-13.4, 0.5, 6.4],
    ],
    far: [0, 3],
  },
  // A low edge on the outer side of the older stair.
  {
    x: 7.48,
    ext: 8.05,
    rise: 0.02,
    lines: [
      [-25.6, stairFooting, -1.5],
      [-14.4, stairFooting, 4.35],
    ],
    far: [0, 1],
  },
];
function riserWall(out, level, { x, ext, rise, lines, far }) {
  const keep = level === 0 ? far : lines.map((_, i) => i);
  const sign = Math.sign(ext - x);
  for (let j = 1; j < keep.length; j++) {
    const k = keep[j - 1],
      l = keep[j];
    const [a, low, hi] = lines[k],
      [b, low2, hi2] = lines[l];
    const outerHi = hi + rise,
      outerHi2 = hi2 + rise;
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
  // Both stand on the ground before the east side, at its two corners.
  for (const [j, [x, z]] of [
    [18.1, -9.6],
    [17.8, 14.6],
  ].entries()) {
    const list = [
      [-2.5, -0.1, 3, 3.1, 'ground', floor],
      [-0.12, 1.72, 2.7, 2.8, 'brick', brick[4]],
      [1.7, 2.02, 2.86, 2.96, 'stone', material[2]],
      [2, 3.63, 2.38, 2.5, 'brick', brick[2]],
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
      level === 0
        ? [0, 1, 6, 10, 13]
        : level === 1
          ? [0, 1, 3, 4, 5, 6, 8, 10, 12, 13]
          : list.map((_, i) => i);
    for (const [k, i] of keep.entries()) {
      const [a, b, w, d, s, c] = list[i],
        y = keep[k + 1] === undefined ? b : list[keep[k + 1]][0] + 0.02;
      const H = a - j * 0.37,
        Y = y - j * 0.37,
        ring = box(x - w, x + w, z - d, z + d);
      slab(out, s, ring, H, Y, c);
      if (level === 0 || (i !== 6 && i !== 10)) continue;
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
        fragmentFigure(out, n, mid, H + 0.016, level, i === 6);
      }
    }
  }
}
function build(out, level) {
  groundPlinth(out, level);
  greatMass(out, level);
  standingWalls(out, level);
  upperDoor(out, level);
  steps(out, level);
  for (const flank of flanks) riserWall(out, level, flank);
  cornerShrines(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

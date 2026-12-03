import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  mix,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;

const { block, point, sample } = fitRuinMasonry(site.gradeFrame);
const c = palette({
  pale: 'ddd9c9',
  filed: 'cdc6b7',
  chalk: 'c8c4b6',
  stepped: 'bcb8a9',
  mineral: 'beb3a0',
  honey: 'c4a989',
  muted: 'aca69b',
  shadow: 'a39b88',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function noise(seed, lane) {
  const x = Math.imul(seed + 831, 15485863) ^ Math.imul(lane + 97, 70723);
  return (Math.imul(x ^ (x >>> 13), 2246822519) >>> 0) / 4294967295;
}

function brush(out, role, tint) {
  const color = (tone) => tint.map((v, i) => v * (0.88 + 0.17 * tone[i]));
  return {
    addConvexPolygon: (_role, ...args) =>
      out.addConvexPolygon(role, ...args.slice(0, -1), color(args.at(-1))),
    addQuad: (_role, ...args) => out.addQuad(role, ...args.slice(0, -1), color(args.at(-1))),
    addTriangle: (_role, ...args) =>
      out.addTriangle(role, ...args.slice(0, -1), color(args.at(-1))),
  };
}

const halfX = site.dimensions.width / 2;
const halfZ = site.dimensions.length / 2;
const perimeter = [
  [[-halfX + 0.28, -halfZ + 0.23, 0.24], [-halfX + 0.28, -2.02, 0.25], 0.49],
  [[-halfX + 0.28, -1.91, 0.22], [-halfX + 0.29, 4.91, 0.19], 0.47],
  [[-halfX + 0.29, 5.02, 0.22], [-halfX + 0.28, halfZ - 0.28, 0.14], 0.45],
  [[halfX - 0.28, -halfZ + 0.24, 0.28], [halfX - 0.28, -1.23, 0.24], 0.49],
  [[halfX - 0.28, -1.14, 0.25], [halfX - 0.28, 2.82, 0.19], 0.49],
  [[halfX - 0.28, 3.0, 0.23], [halfX - 0.28, halfZ - 0.24, 0.2], 0.51],
  [[-halfX + 0.31, -halfZ + 0.29, 0.24], [halfX - 0.31, -halfZ + 0.29, 0.28], 0.56],
  [[-halfX + 0.31, halfZ - 0.3, 0.15], [halfX - 0.31, halfZ - 0.3, 0.23], 0.51],
];
const crepis = [
  [[-3.65, -8.2, 0.37], [-3.67, -2.48, 0.32], 0.74],
  [[-3.67, -2.38, 0.32], [-3.67, 3.14, 0.31], 0.68],
  [[3.65, -8.21, 0.4], [3.63, -3.07, 0.37], 0.67],
  [[3.62, -2.86, 0.36], [3.63, 2.76, 0.32], 0.65],
  [[3.58, 3.16, 0.31], [3.6, 8.11, 0.25], 0.62],
  [[-3.68, -8.19, 0.37], [3.64, -8.19, 0.37], 0.72],
  [[-3.65, 8.22, 0.29], [3.62, 8.22, 0.25], 0.62],
];
const enclosure = [
  [[-2.56, -7.14, 0.48], [-2.61, -5.45, 0.4], 0.61],
  [[-2.61, -5.29, 0.34], [-2.77, -2.89, 0.4], 0.73],
  [[-2.76, -2.75, 0.33], [-2.77, -0.83, 0.58], 0.73],
  [[-2.77, 1.49, 0.34], [-2.63, 3.69, 0.24], 0.69],
  [[-2.61, 3.86, 0.25], [-2.59, 5.09, 0.21], 0.58],
  [[2.68, -7.33, 0.39], [2.62, -4.17, 0.34], 0.7],
  [[2.62, -4.02, 0.42], [2.66, -1.66, 0.45], 0.73],
  [[2.63, -1.5, 0.42], [2.64, 0.92, 0.48], 0.75],
  [[2.62, 1.23, 0.56], [2.59, 2.62, 0.37], 0.72],
  [[2.58, 2.88, 0.36], [2.56, 5.15, 0.22], 0.59],
  [[-2.62, -7.36, 0.45], [0.18, -7.31, 0.29], 0.62],
  [[0.45, -7.3, 0.33], [2.62, -7.34, 0.35], 0.66],
  [[-2.56, 5.14, 0.22], [-0.68, 5.17, 0.18], 0.6],
  [[1.59, 5.15, 0.33], [2.04, 5.15, 0.26], 0.63],
  [[2.12, 5.17, 0.28], [2.57, 5.16, 0.31], 0.62],
];

function courses(out, tier, [a, b, depth], role, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    span = Math.hypot(dx, dz),
    angle = Math.atan2(dz, dx);
  const center = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const base = role === 'dressed' ? c.pale : c.mineral,
    accent = role === 'dressed' ? c.filed : c.muted;
  const h = (a[2] + b[2]) / 2;
  block(
    brush(out, role, tint(base, accent, noise(seed, 9))),
    0,
    role,
    {
      ...center(0.5),
      w: span + 0.025,
      d: depth * (tier === 0 ? 1 : 0.73),
      angle,
      low: -0.26,
      high: tier === 0 ? h : h - 0.053,
    },
    seed,
  );
  if (tier === 0) return;
  const n = Math.ceil(span / [6, 2.03, 1.0, 0.78][tier]);
  const edge = (i) => (i === 0 || i === n ? i : i + (noise(seed + i, 4) - 0.5) * 0.39) / n;
  for (let i = 0; i < n; i++) {
    const key = seed * 29 + i * 37,
      left = edge(i),
      right = edge(i + 1),
      t = (left + right) / 2;
    const H = mix(a[2], b[2], t) + (noise(key, 17) - 0.48) * (tier > 1 ? 0.092 : 0.045);
    const tone = tint(base, accent, noise(key, 55));
    block(
      brush(out, role, tone),
      tier > 1 ? 1 : 0,
      role,
      {
        ...center(t),
        w: (right - left) * span - 0.028,
        d: depth * (0.93 + noise(key, 21) * 0.1),
        angle: angle + (noise(key, 30) - 0.5) * 0.028,
        low: -0.18,
        high: H,
        tilt: (noise(key, 6) - 0.5) * 0.06,
      },
      key,
    );
  }
}

function plinth(out, tier) {
  for (const [i, line] of perimeter.entries())
    courses(out, tier, line, i === 0 || i === 7 ? 'exposed' : 'dressed', 79 + i * 41);
  for (const [i, line] of crepis.entries()) courses(out, tier, line, 'dressed', 359 + i * 53);
  for (const [i, line] of enclosure.entries())
    courses(out, tier, line, i % 4 === 1 ? 'exposed' : 'dressed', 616 + i * 43);
}

function bedrock(out, tier, [[x, z, rx, rz, h, yaw], i]) {
  const n = [7, 10, 12, 17][tier],
    seed = 8369 + i * 109;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  const f = (j, radius, offset, h) => {
    const a = (-j / n) * Math.PI * 2,
      t = radius * (0.81 + noise(seed + j, 4) * 0.35);
    const u = Math.cos(a) * rx * t,
      v = Math.sin(a) * rz * t;
    const X = x + u * cos - v * sin + offset[0],
      Z = z + u * sin + v * cos + offset[1];
    return point(X, sample(X, Z) + h, Z);
  };
  const tone = tint(c.mineral, c.honey, 0.28 + 0.31 * noise(seed, 3));
  const foot = Array.from({ length: n }, (_, j) => f(j, 0.98, [0, 0], -0.24));
  const support = Array.from({ length: n }, (_, j) =>
    f(j, 1.02, [0, 0], h * (0.19 + 0.26 * noise(seed + j, 8))),
  );
  const shoulder = Array.from({ length: n }, (_, j) =>
    f(j, 0.78, [0.1, -0.02], h * (0.53 + 0.21 * noise(seed + j, 39))),
  );
  const ridge = Array.from({ length: n }, (_, j) =>
    f(j, 0.53, [0.13, -0.09], h * (0.82 + 0.1 * noise(seed + j, 15))),
  );
  const mesh = tier === 0 ? [foot, shoulder, ridge] : [foot, support, shoulder, ridge];
  const crown =
    tier > 0
      ? Array.from({ length: n }, (_, j) =>
          f(j, 0.22, [0.12, -0.095], h * (0.93 + 0.045 * noise(seed + j, 33))),
        )
      : ridge;
  if (tier > 0) mesh.push(crown);
  const loam = brush(out, 'exposed', tint(c.muted, c.honey, 0.51));
  loft(loam, 'exposed', mesh.slice(0, 2), tone, { cap: false });
  loft(out, 'dressed', mesh.slice(1), tint(tone, c.pale, 0.31), { cap: false });
  const crest = point(x + 0.06, sample(x, z) + h, z - 0.1);
  for (let j = 0; j < n; j++) {
    const p = [crest, crown[j], crown[(j + 1) % n]];
    out.addTriangle(
      'dressed',
      'palette:#ffffff',
      p,
      normalFor(...p),
      p.map(([x, , z]) => [x, z]),
      tint(tone, c.chalk, 0.45 + 0.35 * noise(seed + j, 77)),
    );
  }
}

function looseStone(out, tier) {
  for (const [i, [x, z, h, w, d]] of site.slabs.entries()) {
    const edge = tint(c.filed, c.pale, 0.5 + 0.25 * noise(i + 669, 9));
    block(
      brush(out, 'dressed', edge),
      tier > 1 ? 1 : 0,
      'dressed',
      {
        x,
        z,
        w: d,
        d: w,
        angle: (noise(i + 559, 6) - 0.5) * 0.12,
        tilt: 0.031,
        low: -0.2,
        high: h,
      },
      i + 217,
    );
  }
  if (tier === 0) return;
  const fragments = [
    [-1.95, -3.28, 0.48, 0.36, 0.26],
    [-1.04, -2.8, 0.39, 0.64, 0.48],
    [1.31, -3.05, 0.36, 0.64, 0.34],
    [-2.19, -0.49, 0.34, 0.57, 0.43],
    [0.9, -2.26, 0.23, 0.62, 0.5],
    [2.27, -1.13, 0.31, 0.67, 0.53],
    [1.78, 0.04, 0.51, 0.83, 0.55],
    [-1.92, 0.86, 0.23, 0.75, 0.37],
    [0.51, 1.42, 0.17, 0.66, 0.48],
    [0.39, 2.38, 0.29, 0.64, 0.45],
    [1.15, 2.56, 0.25, 0.79, 0.6],
    [2.1, 3.17, 0.39, 0.71, 0.48],
    [-2.24, 5.65, 0.44, 0.93, 0.69],
    [-1.73, 6.14, 0.25, 0.55, 0.41],
    [2.07, 6.58, 0.24, 0.66, 0.62],
    [2.56, 7.27, 0.37, 0.76, 0.5],
    [0.9, 7.7, 0.2, 0.74, 0.48],
    [-2.92, 7.34, 0.21, 0.88, 0.54],
  ];
  for (const [i, [x, z, h, w, d]] of fragments.entries()) {
    if (tier === 1 && i % 2) continue;
    const s = 824 + i * 37,
      role = i % 3 === 0 ? 'exposed' : 'dressed';
    block(
      brush(out, role, tint(c.muted, c.chalk, noise(s, 27))),
      tier > 1 ? 1 : 0,
      role,
      {
        x,
        z,
        w,
        d,
        angle: (noise(s, 6) - 0.5) * 1.2,
        low: -0.07,
        high: h,
        tilt: (noise(s, 44) - 0.5) * 0.17,
      },
      s,
    );
  }
  const flagstones = [
    [-2.17, -2.37, 1.13, 0.47],
    [-0.89, -1.63, 1.39, 1.18],
    [0.66, -1.52, 1.61, 0.88],
    [-1.58, 0.18, 1.25, 1.07],
    [0.15, 3.91, 1.32, 0.73],
    [1.78, 4.18, 1.01, 0.74],
    [-0.46, 6.87, 1.76, 1.15],
  ];
  for (const [i, [x, z, w, d]] of flagstones.entries()) {
    if (tier === 1 && i % 2) continue;
    const s = 1019 + i * 47;
    block(
      brush(out, 'dressed', tint(c.filed, c.pale, noise(s, 6))),
      tier > 1 ? 1 : 0,
      'dressed',
      {
        x,
        z,
        w,
        d,
        angle: (noise(s, 44) - 0.5) * 0.28,
        low: -0.075,
        high: 0.065 + noise(s, 91) * 0.071,
      },
      s,
    );
  }
}

function build(out, tier) {
  plinth(out, tier);
  for (const [i, data] of site.outcrops.entries()) {
    if (tier === 0 && i > 4) break;
    bedrock(out, tier, [data, i]);
  }
  looseStone(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

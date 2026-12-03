/** Render the current roofless fabric of Temple H and its adjoining east ramp. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  weathered: surface('wall', 'stone_limestone_weathered', 0.97),
};
const c = palette({
  cream: 'c9a980',
  buff: 'c1a07a',
  ochre: 'bf9c76',
  rust: 'b89572',
  base: 'b5a185',
  gray: 'b6a186',
  worn: 'bba285',
});
const warm = [c.ochre, c.buff, c.cream, c.worn, c.buff];
const rough = [c.worn, c.gray, c.base, c.buff, c.ochre, c.rust];
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];

function block(out, slot, x0, y0, z0, x1, y1, z1, tint, seed = 0, wear = 0) {
  const points = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  const radius = Math.min(wear, (x1 - x0) * 0.2, (z1 - z0) * 0.2, (y1 - y0) * 0.38);
  const ring = (y, top) =>
    points.map(([x, z], i) => {
      const chip = (((seed + 13 * i + 4) % 19) / 19) * radius;
      return p(x + (top ? chip : 0), y - (top ? chip * 0.6 : 0), z - (top ? chip * 0.64 : 0));
    });
  loft(out, slot, [ring(y0, false), ring(y1, true)], tint);
}

function strip(out, tier, axis, slot, a, b, cross, width, lower, upper, seed, period = 1.47) {
  const count = Math.max(1, Math.round((b - a) / (period * [8, 3.7, 1.5, 1][tier])));
  let edge = a;
  const colors = slot === 'dressed' ? warm : rough;
  for (let i = 0; i < count; i++) {
    const next =
      i === count - 1
        ? b
        : mix(a, b, (i + 1) / count) + (tier >= 2 ? (((i * 17 + seed) % 9) - 4) * 0.038 : 0);
    const color = colors[(i + seed) % colors.length];
    const gap = tier >= 2 ? 0.024 + ((i * 13 + seed) % 7) * 0.005 : 0.014;
    const wear = tier >= 2 ? 0.03 + ((i * 7 + seed) % 5) * 0.016 : 0;
    const l = cross - width * 0.5,
      h = cross + width * 0.5;
    const corners =
      axis === 'x'
        ? [edge, lower, l, next - gap, upper, h]
        : [l, lower, edge, h, upper, next - gap];
    block(out, slot, ...corners, color, seed + i, wear);
    edge = next;
  }
}

function base(out, tier) {
  block(out, 'weathered', -13.51, -0.63, -5.18, 8.67, 0.07, 5.15, c.base, 2, tier >= 2 ? 0.05 : 0);
  block(out, 'dressed', -13.24, 0.055, -4.88, 8.35, 0.31, 4.88, c.buff, 6, tier >= 2 ? 0.055 : 0);
  block(out, 'dressed', -12.95, 0.29, -4.58, 8.09, 0.61, 4.57, c.cream, 9, tier >= 2 ? 0.05 : 0);
  if (tier >= 1) {
    for (const sign of [-1, 1]) {
      for (const [i, [edge, lo, hi]] of [
        [5.135, -0.24, 0.07],
        [4.86, 0.07, 0.3],
        [4.56, 0.3, 0.6],
      ].entries())
        strip(
          out,
          tier,
          'x',
          i === 0 ? 'weathered' : 'dressed',
          -13.16,
          8.02,
          sign * edge,
          0.105,
          lo,
          hi,
          i + 9,
          1.68,
        );
    }
  }
  for (const [i, [x, w, floor, crest]] of [
    [8.39, 0.7, 0.05, 0.61],
    [8.94, 0.6, -0.01, 0.44],
    [9.53, 0.6, -0.1, 0.28],
    [10.12, 0.55, -0.16, 0.14],
  ].entries())
    strip(out, tier, 'z', 'dressed', -4.47, 4.46, x, w, floor, crest, i + 16, 1.51);
  const patches = [
    [10.37, 11.93, -4.32, -0.51],
    [10.35, 11.79, -0.44, 3.87],
    [11.98, 13.44, -4.23, -1.37],
    [11.89, 13.47, -1.29, 1.04],
    [11.85, 13.36, 1.1, 3.55],
  ];
  for (const [i, [x0, x1, z0, z1]] of patches.entries()) {
    const boundary = [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ];
    const high = (x, z) => 0.132 - (x - 10.38) * 0.056 + (z < 0 ? 0.014 : 0);
    loft(
      out,
      'weathered',
      [boundary.map(([x, z]) => p(x, -0.4, z)), boundary.map(([x, z]) => p(x, high(x, z), z))],
      rough[(i + 3) % rough.length],
    );
  }
}

function wallCourse(out, tier, axis, across, width, zones, seed) {
  const course = 0.485,
    start = 0.58;
  for (const [i, [a, b, count]] of zones.entries()) {
    if (tier === 0) {
      const hi = start + course * count;
      strip(
        out,
        tier,
        axis,
        count === 1 ? 'weathered' : 'dressed',
        a,
        b,
        across,
        width,
        start,
        hi,
        i + seed,
      );
      continue;
    }
    for (let j = 0; j < count; j++) {
      const offset = j % 2 === i % 2 ? 0.016 : 0;
      const y = start + j * course;
      const eroded = j === 0 && ((seed + i) % 4 === 0 || count === 1);
      const capWear = j === count - 1 ? ((i * 7 + seed) % 9) * 0.011 : 0;
      strip(
        out,
        tier,
        axis,
        eroded ? 'weathered' : 'dressed',
        a + offset,
        b - offset,
        across,
        width - 0.012 * (j % 3),
        y,
        y + course - 0.016 - capWear,
        j + i * 7 + seed,
        1.09,
      );
    }
  }
}

function westFront(out, tier) {
  wallCourse(
    out,
    tier,
    'z',
    -12.29,
    1.07,
    [
      [-4.14, -2.51, 9],
      [-2.49, -1.51, 10],
      [-1.49, 0.31, 9],
      [0.33, 1.67, 9],
      [1.69, 3.29, 10],
      [3.31, 4.18, 9],
    ],
    41,
  );
  // Engaged half-shafts survive on the rear wall with a restrained fluted relief.
  for (const [index, z] of [-2.26, 1.93].entries()) {
    const count = [6, 8, 16, 36][tier];
    const profile = [
      [0.63, 0.54],
      [1.04, 0.55],
      [index === 0 ? 4.98 : 5.12, 0.43],
    ];
    if (tier >= 2) profile.splice(2, 0, [1.86, 0.51], [2.96, 0.49], [4.04, 0.455]);
    const ring = (y, r) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count;
        const flute = tier >= 2 && i % 2 !== 0 ? 0.88 : 1;
        return p(-12.55 - Math.sin(angle) * r * 0.86 * flute, y, z - Math.cos(angle) * r * flute);
      });
    const sections = profile.map(([y, r]) => ring(y, r));
    const tint = index === 0 ? c.cream : c.buff;
    loft(out, 'dressed', sections, tint, { cap: false });
    for (const [j, direction] of [
      [0, -1],
      [sections.length - 1, 1],
    ]) {
      const center = p(-12.55, profile[j][0], z);
      for (let i = 0; i < count; i++) {
        const triangle = [center, sections[j][i], sections[j][(i + 1) % count]];
        out.addTriangle(
          'dressed',
          'palette:#ffffff',
          triangle,
          [0, direction, 0],
          triangle.map((v) => [v[0], v[2]]),
          tint,
        );
      }
    }
  }
  wallCourse(
    out,
    tier,
    'x',
    3.93,
    1.03,
    [
      [-11.82, -10.65, 9],
      [-10.64, -9.53, 8],
      [-9.51, -8.75, 7],
      [-8.73, -7.76, 6],
      [-7.76, -6.88, 5],
      [-6.87, -5.88, 4],
      [-5.86, -4.54, 3],
      [-4.52, -3.04, 2],
      [-3.02, -0.94, 1],
    ],
    55,
  );
  wallCourse(
    out,
    tier,
    'x',
    -3.89,
    0.87,
    [
      [-11.85, -10.52, 6],
      [-10.5, -9.42, 4],
      [-9.39, -7.2, 3],
      [-7.17, -5.93, 2],
      [-5.91, -4.05, 1],
    ],
    64,
  );
}

function eastRemains(out, tier) {
  // The higher fragment leaves the court and much of the east approach open to the sky.
  wallCourse(
    out,
    tier,
    'z',
    5.68,
    0.88,
    [
      [-3.92, -3.12, 10],
      [-3.11, -2.51, 10],
      [-2.5, -1.75, 7],
      [-1.73, -0.96, 6],
      [-0.93, -0.29, 3],
    ],
    75,
  );
  wallCourse(
    out,
    tier,
    'x',
    -3.82,
    0.87,
    [
      [2.05, 3.16, 3],
      [3.18, 4.35, 5],
      [4.36, 4.99, 6],
      [5.01, 5.89, 8],
    ],
    83,
  );
  wallCourse(
    out,
    tier,
    'x',
    3.74,
    0.73,
    [
      [2.09, 4.69, 1],
      [4.73, 6.78, 2],
      [6.81, 7.69, 3],
    ],
    85,
  );
  wallCourse(
    out,
    tier,
    'z',
    7.12,
    0.8,
    [
      [1.61, 2.37, 2],
      [2.4, 3.27, 3],
    ],
    97,
  );
  wallCourse(
    out,
    tier,
    'z',
    2.99,
    0.76,
    [
      [-1.93, -0.68, 1],
      [0.64, 1.76, 1],
    ],
    114,
  );
  if (tier >= 2) {
    const fallen = [
      [-7.6, -1.0, 1.15, 0.79, 0.41],
      [-6.1, 1.83, 1.44, 1.1, 0.43],
      [-3.75, -2.41, 1.26, 0.92, 0.39],
      [-2.88, 0.78, 1.01, 0.82, 0.37],
      [-0.76, -2.79, 0.86, 0.78, 0.39],
      [0.72, 2.04, 1.04, 0.74, 0.33],
      [4.51, 0.99, 1.08, 0.83, 0.4],
      [6.14, 2.61, 1.15, 0.67, 0.39],
    ];
    for (const [i, [x, z, a, b, h]] of fallen.entries())
      block(
        out,
        'weathered',
        x - a * 0.5,
        0.59,
        z - b * 0.5,
        x + a * 0.5,
        0.6 + h,
        z + b * 0.5,
        rough[i % rough.length],
        123 + i,
        0.11,
      );
  }
}

function build(out, tier) {
  base(out, tier);
  westFront(out, tier);
  eastRemains(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

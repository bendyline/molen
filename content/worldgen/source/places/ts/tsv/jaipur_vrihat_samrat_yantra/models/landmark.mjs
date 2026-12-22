import { createRequire } from 'node:module';
import {
  abox,
  facade,
  lathe,
  outwardRing,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../sundial-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  sandstone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.78 },
  markings: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.93 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.06 },
};

const lime = [0.81, 0.657, 0.445],
  plaster = [0.781, 0.637, 0.436],
  marble = [0.943, 0.912, 0.836],
  dark = [0.455, 0.351, 0.231];
const sandstone = [0.6, 0.438, 0.307],
  steps = [0.674, 0.504, 0.345],
  iron = [0.199, 0.176, 0.128],
  tick = [0.264, 0.244, 0.203];
const {
  north,
  south,
  height,
  wallWidth,
  bottom,
  grade,
  radius,
  center,
  polarAngle,
  pit,
  pitRimGrade,
  pitFloor,
  wingRange,
  wingGrade,
} = plan;
const [cx, cy, cz] = center,
  half = wallWidth / 2,
  V = [0, Math.cos(polarAngle), Math.sin(polarAngle)],
  G = [0, Math.sin(polarAngle), -Math.cos(polarAngle)];
const yAt = (z) => bottom + (height * (south - z)) / (south - north);
const lerp = (a, b, t) => a + (b - a) * t;
const shade = (c, k) => c.map((v) => v * k);
const variation = (i) => ((i * 37 + 91 * (i % 13) + 17) % 131) / 130;
const box = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });

function faces(out, slot, points, color, reverse = false) {
  const [a, b, c, d] = points;
  if (reverse) {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  } else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}

function topFace(out, slot, ring, y, color) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    let [a, b, c] = indices.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    if ((c[0] - a[0]) * (b[2] - a[2]) < (b[0] - a[0]) * (c[2] - a[2])) [b, c] = [c, b];
    tri(out, slot, a, b, c, color);
  }
}

function lobed(z, w, y, h, steps) {
  const s = 0.58,
    curve = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (Math.PI * i) / steps,
        u = -Math.cos(t),
        v = Math.sin(t);
      return [z + w * u, y + h * (s + (1 - s) * v * (1 - 0.22 * Math.abs(u)))];
    });
  return [[z - w, y], [z + w, y], ...curve.toReversed()];
}

const bays = [
  {
    z: -13.17,
    w: 1.28,
    rows: [
      [-0.35, 4.38],
      [5.15, 4.04],
      [10.43, 3.32],
    ],
  },
  {
    z: -6.82,
    w: 1.24,
    rows: [
      [-0.32, 4.34],
      [4.91, 4.0],
      [9.88, 3.15],
    ],
  },
  {
    z: 0.34,
    w: 1.13,
    rows: [
      [-0.7, 3.91],
      [4.13, 3.39],
    ],
  },
  {
    z: 7.49,
    w: 1.11,
    rows: [
      [-1.02, 3.39],
      [2.89, 2.72],
    ],
  },
  { z: 14.33, w: 0.92, rows: [[-1.42, 2.47]] },
];

function gnomon(out, detail) {
  const t = [2, 4, 7, 12][detail];
  const openings = bays.flatMap(({ z, w, rows }, i) =>
    rows.flatMap(([y, h], j) => {
      if (detail === 0 && j === 0 && i > 1) return [];
      const base = y + grade,
        maxTop = yAt(z + w) - 0.31;
      const height = Math.min(h, maxTop - base);
      return height > 1.12 ? [lobed(z, w, base, height, t)] : [];
    }),
  );
  const wall = [
    [north, bottom],
    [south, bottom + 0.05],
    [south - 0.38, bottom + 0.193],
    [north, yAt(north)],
  ];
  const points = [...wall, ...openings.flat()],
    starts = [];
  for (const opening of openings)
    starts.push(starts.length ? starts.at(-1) + openings[starts.length - 1].length : wall.length);
  const triangles = earcut(points.flat(), starts);
  const side = ([z, y], x) => [x, y, z];
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((k) => points[k]);
    tri(out, 'lime', side(a, -half), side(b, -half), side(c, -half), lime);
    tri(out, 'lime', side(c, half), side(b, half), side(a, half), shade(lime, 0.974));
  }
  for (const [j, ring] of [wall, ...openings].entries())
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      if (j === 0 && i === 2 && detail > 0) {
        const P = (x, [z, y], dy) => [x, y + dy, z];
        faces(
          out,
          'lime',
          [P(-1.265, a, -0.36), P(1.265, a, -0.36), P(1.265, b, -0.36), P(-1.265, b, -0.36)],
          lime,
        );
        for (const s of [-1, 1]) {
          faces(
            out,
            'lime',
            [P(s * half, a, 0), P(s * 1.265, a, 0), P(s * 1.265, b, 0), P(s * half, b, 0)],
            lime,
            s > 0,
          );
          faces(
            out,
            'lime',
            [
              P(s * 1.265, a, -0.36),
              P(s * 1.265, a, 0),
              P(s * 1.265, b, 0),
              P(s * 1.265, b, -0.36),
            ],
            shade(lime, 0.89),
            s < 0,
          );
        }
        continue;
      }
      faces(
        out,
        'lime',
        [side(a, -half), side(a, half), side(b, half), side(b, -half)],
        j === 0 ? lime : shade(lime, 0.82 + 0.16 * variation(i + j)),
        j > 0,
      );
    }
  for (const x of [-half, half - 0.153]) {
    const z0 = north - 0.05,
      z1 = south - 0.38;
    const y0 = yAt(z0) + 0.07,
      y1 = yAt(z1) + 0.07;
    faces(
      out,
      'marble',
      [
        [x, y0, z0],
        [x, y1, z1],
        [x + 0.153, y1, z1],
        [x + 0.153, y0, z0],
      ],
      marble,
      false,
    );
  }
  if (detail > 0) {
    const count = [0, 42, 80, 116][detail];
    for (let i = 0; i < count; i++) {
      const lo = lerp(north + 0.94, south - 0.63, i / count),
        hi = lerp(north + 0.94, south - 0.63, (i + 1) / count);
      const y = yAt(hi) - 0.014;
      box(
        out,
        'sandstone',
        -1.248,
        1.248,
        y - 0.21,
        y,
        lo,
        hi,
        shade(steps, 0.95 + 0.13 * variation(i)),
      );
    }
  }
  if (detail > 1) {
    // These narrow lime washes follow patches visible below the stone survey edges.
    for (let i = 0; i < (detail === 3 ? 28 : 12); i++) {
      const z = lerp(north + 0.85, south - 2.6, (i + 0.43) / (detail === 3 ? 28 : 12)),
        y = yAt(z) - 0.2;
      const width = 0.027 + 0.07 * variation(i),
        len = 0.28 + 0.53 * variation(i + 9);
      for (const s of [-1, 1]) {
        const x = s * (half + 0.002),
          c = shade(plaster, 0.87 + 0.09 * variation(i));
        tri(out, 'lime', [x, y, z - width], [x, y - len, z], [x, y, z + width], c);
      }
    }
  }
}

function excavation(out, detail) {
  topFace(out, 'sandstone', pit, pitFloor, sandstone);
  const ring = outwardRing(pit).toReversed();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      ga = pitRimGrade[pit.indexOf(a)],
      gb = pitRimGrade[pit.indexOf(b)];
    const topA = ga + 0.094,
      topB = gb + 0.094;
    faces(
      out,
      'sandstone',
      [
        [a[0], pitFloor, a[1]],
        [b[0], pitFloor, b[1]],
        [b[0], topB, b[1]],
        [a[0], topA, a[1]],
      ],
      shade(sandstone, 0.87 + 0.17 * variation(i)),
    );
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const z = -16.98,
      x0 = s < 0 ? -12.4 : 2.04,
      x1 = s < 0 ? -2.04 : 12.4;
    const y = Math.max(pitRimGrade[0], pitRimGrade[1]) + 0.02;
    box(out, 'sandstone', x0, x1, y - 0.08, y + 0.058, z - 0.082, z + 0.018, shade(steps, 0.98));
  }
}

const firstAngle = Math.asin((half + 0.06) / radius);
const angleAt = (t) => lerp(firstAngle, Math.PI / 2, t);
const xySection = (s, a, d, dy = 0) => [
  cx + s * radius * Math.sin(a),
  cy - radius * Math.cos(a) * V[1] + d * G[1] + dy,
  cz - radius * Math.cos(a) * V[2] + d * G[2],
];

function scaleSupport(out, s, detail) {
  const n = [6, 18, 32, 64][detail],
    d0 = -1.23,
    d1 = d0 + plan.sundialWidth,
    d2 = d1 + plan.curvedStairWidth;
  const marbleLip = 0.14;
  for (let i = 0; i < n; i++) {
    const a = angleAt(i / n),
      b = angleAt((i + 1) / n);
    const [p, q, r, v] = [
      xySection(s, a, d0),
      xySection(s, b, d0),
      xySection(s, b, d1),
      xySection(s, a, d1),
    ];
    faces(out, 'marble', [p, q, r, v], shade(marble, 0.965 + 0.036 * variation(i)), s === -1);
    const bandPoints = [p, q, xySection(s, b, d0, -marbleLip), xySection(s, a, d0, -marbleLip)];
    faces(out, 'marble', bandPoints, shade(marble, 0.91), s === 1);
    faces(
      out,
      'lime',
      [p, q, [q[0], pitFloor, q[2]], [p[0], pitFloor, p[2]]],
      shade(plaster, 0.94),
      s === 1,
    );
    const startOuter = xySection(s, a, d2, 0.045),
      endOuter = xySection(s, b, d2, 0.045);
    const startInner = xySection(s, a, d1, 0.045),
      endInner = xySection(s, b, d1, 0.045);
    const tread = Math.min(startInner[1], endInner[1]) + 0.094;
    if (detail < 2)
      faces(out, 'sandstone', [startInner, endInner, endOuter, startOuter], steps, s === -1);
    if (detail > 1) {
      const low =
        tread -
        (i === 0
          ? 0.18
          : Math.max(
              0.05,
              tread - Math.min(xySection(s, angleAt((i - 1) / n), d1)[1], startInner[1]),
            ));
      faces(
        out,
        'sandstone',
        [
          [startInner[0], tread, startInner[2]],
          [endInner[0], tread, endInner[2]],
          [endOuter[0], tread, endOuter[2]],
          [startOuter[0], tread, startOuter[2]],
        ],
        shade(steps, 0.94 + 0.15 * variation(i)),
        s === -1,
      );
      faces(
        out,
        'sandstone',
        [
          [startInner[0], low, startInner[2]],
          [startOuter[0], low, startOuter[2]],
          [startOuter[0], tread, startOuter[2]],
          [startInner[0], tread, startInner[2]],
        ],
        shade(steps, 0.88),
        s === 1,
      );
    }
    faces(
      out,
      'lime',
      [
        startOuter,
        endOuter,
        [endOuter[0], pitFloor, endOuter[2]],
        [startOuter[0], pitFloor, startOuter[2]],
      ],
      plaster,
      s === -1,
    );
    const edge = (θ, d) => xySection(s, θ, d, 0.22);
    faces(
      out,
      'lime',
      [edge(a, d2 - 0.14), edge(b, d2 - 0.14), edge(b, d2 + 0.08), edge(a, d2 + 0.08)],
      shade(lime, 1.02),
      s === -1,
    );
  }
  if (detail < 1) return;
  const divisions = detail === 3 ? 288 : detail === 2 ? 142 : 47;
  for (let i = 0; i <= divisions; i++) {
    const p = i / divisions,
      a = angleAt(Math.max(0, p - 0.00065)),
      b = angleAt(Math.min(1, p + 0.00065));
    const width = i % 12 === 0 ? 1.02 : i % 3 === 0 ? 0.51 : 0.24;
    const track = (D) => D - 0.041;
    for (const d of [d0 + 0.04, d1 - width - 0.015]) {
      const point = (θ, d) => xySection(s, θ, track(d), 0.012);
      faces(
        out,
        'markings',
        [point(a, d), point(b, d), point(b, d + width), point(a, d + width)],
        tick,
        s === -1,
      );
    }
  }
}

function sideWing(out, s, detail) {
  const [za, zb] = wingRange,
    y0 = Math.min(...wingGrade[s]) - 0.39,
    roof = grade + 11.45;
  const p = (x, [z, y]) => [s * x, y, z];
  const innerProfile = [
    [za, y0],
    [zb - 0.55, y0],
    [zb - 0.55, grade + 7.34],
    [-3.55, roof - 0.74],
    [-7.8, roof - 0.74],
    [-8.15, roof],
    [za, roof],
  ];
  const outerProfile = [
    [za - 0.12, y0],
    [zb + 2.07, y0],
    [zb + 2.07, grade + 1.02],
    [-1.61, grade + 4.44],
    [-8.43, roof - 0.07],
    [za - 0.12, roof - 0.07],
  ];
  const eyes =
    detail === 0
      ? []
      : [
          [-10.3, 4.88, 0.78, 3.61],
          [-10.1, 1.01, 0.82, 2.68],
          [-5.64, 0.95, 0.81, 2.23],
        ].map(([z, y, w, h]) => lobed(z, w, y + grade, h, detail === 3 ? 12 : 6));
  const wall = (r, holes, inside, outside, withRecess) => {
    const coordinates = [...r, ...holes.flat()],
      index = [];
    let offset = r.length;
    for (const h of holes) {
      index.push(offset);
      offset += h.length;
    }
    const facets = earcut(coordinates.flat(), index);
    const core = earcut(r.flat());
    for (let i = 0; i < facets.length; i += 3) {
      const points = facets.slice(i, i + 3).map((j) => p(outside, coordinates[j]));
      if (s > 0) points.reverse();
      tri(out, 'lime', ...points, shade(lime, 0.987));
    }
    for (let i = 0; i < core.length; i += 3) {
      const points = core.slice(i, i + 3).map((j) => p(inside, r[j]));
      if (s < 0) points.reverse();
      tri(out, 'lime', ...points, plaster);
    }
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      faces(
        out,
        'lime',
        [p(inside, a), p(outside, a), p(outside, b), p(inside, b)],
        shade(lime, 0.92 + 0.13 * variation(i)),
        s < 0,
      );
    }
    if (withRecess)
      for (const h of holes) {
        const back = outside - 0.36;
        for (let i = 0; i < h.length; i++) {
          const a = h[i],
            b = h[(i + 1) % h.length];
          faces(
            out,
            'lime',
            [p(back, a), p(outside, a), p(outside, b), p(back, b)],
            shade(plaster, 0.81 + 0.16 * variation(i)),
            s > 0,
          );
        }
        const facets = earcut(h.flat());
        for (let i = 0; i < facets.length; i += 3) {
          const face = facets.slice(i, i + 3).map((j) => p(back, h[j]));
          if (s > 0) face.reverse();
          tri(out, 'sandstone', ...face, dark);
        }
      }
  };
  wall(innerProfile, [], 15.055, 18.68, false);
  wall(outerProfile, eyes, 18.7, 20.2, detail > 0);
  const x0 = s > 0 ? 18.62 : -20.29,
    x1 = s > 0 ? 20.29 : -18.62;
  box(out, 'lime', x0, x1, roof - 0.07, roof + 0.11, za - 0.16, -8.37, lime);
  if (detail > 1) {
    const F = facade([s * 20.2, 0], [0, -s]);
    const n = detail === 3 ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const d = lerp(za + 0.15, -8.91, (i + 0.5) / n),
        y = roof - 0.14,
        u = -d * s;
      const h = 0.47 + variation(i + 22) * 1.32,
        w = 0.025 + variation(i + 2) * 0.028;
      tri(
        out,
        'lime',
        F.P(u - w, y, 0.011),
        F.P(u, y - h, 0.012),
        F.P(u + w, y, 0.011),
        shade(plaster, 0.78 + variation(i) * 0.14),
      );
    }
  }
}

function crown(out, detail) {
  const y = yAt(north),
    z = north + 0.97;
  box(out, 'sandstone', -1.29, 1.29, y - 0.19, y + 0.09, z - 0.92, z + 0.94, sandstone);
  if (detail === 0) {
    box(out, 'lime', -0.78, 0.78, y + 0.08, y + 1.14, z - 0.57, z + 0.59, lime);
  } else
    for (const x of [-0.86, 0.86])
      for (const d of [-0.63, 0.63]) {
        box(
          out,
          'sandstone',
          x - 0.095,
          x + 0.095,
          y + 0.09,
          y + 1.39,
          z + d - 0.095,
          z + d + 0.095,
          steps,
        );
        if (detail > 1)
          box(
            out,
            'marble',
            x - 0.13,
            x + 0.13,
            y + 1.14,
            y + 1.32,
            z + d - 0.14,
            z + d + 0.14,
            marble,
          );
      }
  box(out, 'sandstone', -1.24, 1.24, y + 1.3, y + 1.54, z - 0.91, z + 0.93, shade(steps, 0.94));
  lathe(
    out,
    'lime',
    [0, z],
    [
      [y + 1.49, 1.07, 1.0],
      [y + 1.68, 1.02, 0.94],
      [y + 1.85, 0.79, 0.72],
      [y + 2.11, 0.56, 0.51],
      [y + 2.25, 0.28, 0.25],
      [y + 2.34, 0, 0],
    ],
    [6, 12, 18, 28][detail],
    shade(lime, 0.99),
  );
  if (detail > 1)
    lathe(
      out,
      'rail',
      [0, z],
      [
        [y + 2.29, 0.043, 0.043],
        [y + 2.57, 0.026, 0.026],
        [y + 2.78, 0, 0],
      ],
      8,
      iron,
    );
}

function perimeterRail(out, detail) {
  if (detail < 1) return;
  const y = grade + 0.075;
  for (const side of [-1, 1]) {
    const start = side < 0 ? -13.0 : 2.1,
      end = side < 0 ? -2.1 : 13.0,
      z = -17.11;
    box(out, 'rail', start, end, y + 0.75, y + 0.787, z - 0.018, z + 0.012, iron);
    for (let u = start + 0.041; u < end; u += detail > 1 ? 1.74 : 3.4)
      box(out, 'rail', u - 0.029, u + 0.029, y - 0.43, y + 0.779, z - 0.028, z + 0.036, iron);
  }
}

function build(out, detail) {
  excavation(out, detail);
  gnomon(out, detail);
  for (const s of [-1, 1]) {
    scaleSupport(out, s, detail);
    sideWing(out, s, detail);
  }
  crown(out, detail);
  perimeterRail(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;

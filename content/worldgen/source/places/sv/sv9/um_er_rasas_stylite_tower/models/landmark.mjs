import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../stylite-plan.json' with { type: 'json' };

export const surfaces = {
  shaft: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  edge: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
};
const [X, Z] = plan.axis;
const place = (x, y, z) => [X[0] * x + Z[0] * z, y, X[1] * x + Z[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rnd = (i, j, k = 0) => ((((i * 413 + j * 197 + k * 719 + 113) % 1061) + 1061) % 1061) / 1060;
const tint = (c, s) => c.map((v) => v * s);
const sunstone = rgb('cdb28a'),
  beige = rgb('c1a981'),
  dark = rgb('7f6f53'),
  mortar = rgb('a18e72'),
  upper = rgb('cab08a');
const profiles = [
  { masonry: 0, relief: 0, scars: 0 },
  { masonry: 1, relief: 1, scars: 0 },
  { masonry: 2, relief: 2, scars: 1 },
  { masonry: 3, relief: 3, scars: 2 },
];
const dimensions = (y) => {
  const t = Math.min(1, Math.max(0, y / 13.5));
  return [1.248 - 0.035 * t, 1.237 - 0.025 * t];
};

/** Tall ashlar walls lean slightly toward the northeast at their weathered crown. */
function P(x, y, z, lean = true) {
  if (!lean) return place(x, y, z);
  const k = Math.min(1, Math.max(0, (y - 5.5) / 8));
  const dx = 0.083 * k,
    dz = -0.071 * k,
    r = k * 0.012;
  return place(x * Math.cos(r) - z * Math.sin(r) + dx, y, x * Math.sin(r) + z * Math.cos(r) + dz);
}

function rectangle(a, b) {
  return [
    [-a, b],
    [a, b],
    [a, -b],
    [-a, -b],
  ];
}
function horizontal(out, material, ring, y, color, up = true, lean = true) {
  const [a, b, c, d] = ring.map(([x, z]) => P(x, y, z, lean));
  if (up) quad4(out, material, a, b, c, d, color);
  else quad4(out, material, d, c, b, a, color);
}
function cage(out, slot, base, top, a0, a1, color, topCap = true) {
  const [lower, upper] = [a0, a1].map(([x, z]) => rectangle(x, z));
  for (let face = 0; face < 4; face++) {
    const j = (face + 1) % 4;
    quad4(
      out,
      slot,
      P(lower[face][0], base, lower[face][1]),
      P(lower[j][0], base, lower[j][1]),
      P(upper[j][0], top, upper[j][1]),
      P(upper[face][0], top, upper[face][1]),
      color,
    );
  }
  if (topCap) horizontal(out, slot, upper, top, color);
}
function foundation(out, cfg) {
  const ring = plan.footing;
  const z = ring.map((p, i) => [p[0], p[1], plan.cornerDatums[i] - plan.datum]);
  const top = 0.17;
  for (const [i, a] of z.entries()) {
    const b = z[(i + 1) % 4];
    quad4(
      out,
      'rubble',
      place(b[0], b[2] - 0.27, b[1]),
      place(a[0], a[2] - 0.27, a[1]),
      place(a[0], top, a[1]),
      place(b[0], top, b[1]),
      tint(beige, 0.88 + rnd(i, 2) * 0.11),
    );
  }
  horizontal(out, 'rubble', ring.slice().reverse(), top, beige, true, false);
  if (cfg.relief) cage(out, 'edge', 0.169, 0.3, [1.36, 1.35], [1.32, 1.29], sunstone);
}

/** Position a face point by normalized distance along the wall in its actual tilted cross section. */
function facePoint(face, u, y, inset = 0) {
  const [a, b] = dimensions(y);
  const ring = rectangle(a, b);
  const [x, z] = lerp(ring[face], ring[(face + 1) % 4], u);
  const n = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ][face];
  return P(x + n[0] * inset, y, z + n[1] * inset);
}
function wallPatch(out, slot, face, u, v, y, Y, depth, color, reverse = false) {
  const points = [
    facePoint(face, u, y, depth),
    facePoint(face, v, y, depth),
    facePoint(face, v, Y, depth),
    facePoint(face, u, Y, depth),
  ];
  quad4(out, slot, ...(reverse ? points.reverse() : points), color);
}
function block(out, face, u, v, y, Y, depth, color, returnEdges) {
  wallPatch(out, 'shaft', face, u, v, y, Y, depth, color);
  if (!returnEdges) return;
  const a = facePoint(face, u, y),
    b = facePoint(face, v, y),
    c = facePoint(face, v, Y),
    d = facePoint(face, u, Y);
  const C = facePoint(face, v, Y, depth),
    D = facePoint(face, u, Y, depth);
  quad4(out, 'shaft', D, C, c, d, tint(color, 1.045));
  if (returnEdges === 1) return;
  const A = facePoint(face, u, y, depth),
    B = facePoint(face, v, y, depth);
  quad4(out, 'shaft', a, A, D, d, tint(color, 0.89));
  quad4(out, 'shaft', B, b, c, C, tint(color, 0.94));
  quad4(out, 'shaft', a, b, B, A, tint(color, 0.8));
}
function shaft(out, cfg) {
  cage(
    out,
    'shaft',
    0.18,
    10.94,
    dimensions(0.18),
    dimensions(10.94),
    cfg.masonry > 1 ? mortar : beige,
    false,
  );
  if (cfg.masonry === 0) return;
  for (let f = 0; f < 4; f++) {
    const rows = cfg.masonry === 1 ? 12 : 33;
    const edges = Array.from(
      { length: rows + 1 },
      (_, i) =>
        mix(0.22, 10.94, i / rows) + (i === 0 || i === rows ? 0 : (rnd(i, f) - 0.5) * 0.098),
    );
    for (let i = 0; i < rows; i++) {
      const low = edges[i] + 0.008,
        high = edges[i + 1] - 0.013;
      if (cfg.masonry === 1) {
        wallPatch(
          out,
          'shaft',
          f,
          0.007,
          0.993,
          low,
          high,
          0.011,
          tint(sunstone, 0.85 + rnd(i, f) * 0.15),
        );
        continue;
      }
      const count = 4 + Math.floor(rnd(i, f, 5) * 3);
      const widths = Array.from({ length: count }, (_, j) => 0.78 + rnd(i, j, f) * 0.56);
      const total = widths.reduce((sum, v) => sum + v, 0);
      let from = 0;
      for (const [j, w] of widths.entries()) {
        const to = from + w / total,
          d = 0.012 + rnd(i, j, f + 3) * 0.021;
        block(
          out,
          f,
          from + 0.003,
          to - 0.003,
          low,
          high,
          d,
          tint(beige, 0.87 + rnd(i, j, f + 19) * 0.25),
          cfg.masonry === 3 ? 2 : 1,
        );
        from = to;
      }
    }
  }
}

function scars(out, cfg) {
  if (!cfg.scars) return;
  const marks = [
    [
      [0.25, 2.14],
      [0.38, 2.63],
      [0.69, 3.04],
      [0.21, 5.88],
      [0.62, 7.27],
      [0.51, 9.44],
    ],
    [
      [0.69, 1.0],
      [0.73, 3.81],
      [0.46, 4.29],
      [0.21, 7.33],
      [0.39, 9.1],
    ],
    [
      [0.3, 1.49],
      [0.55, 3.11],
      [0.62, 4.89],
      [0.74, 8.54],
    ],
    [
      [0.31, 2.74],
      [0.6, 3.12],
      [0.72, 6.22],
      [0.41, 9.09],
    ],
  ];
  for (const [f, events] of marks.entries())
    for (const [i, [u, y]] of events.entries()) {
      const w = 0.009 + rnd(i, f) * 0.011,
        h = 0.025 + rnd(i, f, 4) * 0.031,
        d = 0.046;
      const a = facePoint(f, u - w, y - 0.62 * h, d),
        b = facePoint(f, u + w, y - h, d),
        c = facePoint(f, u + w, y + 0.5 * h, d),
        e = facePoint(f, u - w * 0.5, y + h, d);
      quad4(out, 'edge', a, b, c, e, tint(dark, 0.67 + rnd(i, f) * 0.11));
      if (cfg.scars === 2)
        tri(out, 'edge', c, b, facePoint(f, u + w * 1.55, y - 0.62 * h, d), tint(beige, 0.94));
    }
}

function cornice(out, cfg) {
  const courses =
    cfg.relief === 0
      ? [
          [10.93, 11.18, 1.36, 1.35],
          [11.18, 11.34, 1.4, 1.38],
        ]
      : [
          [10.93, 11.07, 1.27, 1.26],
          [11.07, 11.15, 1.34, 1.33],
          [11.15, 11.28, 1.45, 1.44],
          [11.28, 11.39, 1.43, 1.42],
          [11.39, 11.45, 1.36, 1.36],
        ];
  for (const [i, [a, b, x, z]] of courses.entries())
    cage(
      out,
      'edge',
      a,
      b,
      [x - 0.036, z - 0.036],
      [x, z],
      tint(sunstone, i % 2 ? 0.91 : 1.01),
      i === courses.length - 1,
    );
}

// The south light well and its edge losses are visible against the sky.
const crown = [
  [
    [0, 0.19, 13.5],
    [0.19, 0.39, 13.27],
    [0.39, 0.46, 12.98],
    [0.46, 0.62, 11.86],
    [0.62, 0.7, 12.97],
    [0.7, 0.86, 13.27],
    [0.86, 1, 13.47],
  ],
  [
    [0, 0.24, 13.47],
    [0.24, 0.51, 13.1],
    [0.51, 0.64, 12.82],
    [0.64, 0.84, 13.21],
    [0.84, 1, 13.45],
  ],
  [
    [0, 0.24, 13.45],
    [0.24, 0.46, 13.29],
    [0.46, 0.67, 13.22],
    [0.67, 0.82, 13.1],
    [0.82, 1, 13.48],
  ],
  [
    [0, 0.18, 13.48],
    [0.18, 0.41, 13.37],
    [0.41, 0.63, 13.26],
    [0.63, 0.83, 13.31],
    [0.83, 1, 13.5],
  ],
];
function crownBlock(out, f, u, v, top, cfg) {
  const bottom = 11.425;
  const delta = cfg.relief > 1 ? 0.037 : 0;
  const inner = -0.36;
  wallPatch(out, 'shaft', f, u, v, bottom, top, 0.014, upper);
  wallPatch(out, 'shaft', f, u, v, bottom, top, inner, tint(beige, 0.81), true);
  const A = (t, y, depth) => facePoint(f, t, y, depth);
  quad4(
    out,
    'edge',
    A(u, top, 0.014),
    A(v, top, 0.014),
    A(v, top - delta, inner),
    A(u, top - delta, inner),
    sunstone,
  );
  quad4(
    out,
    'edge',
    A(u, bottom, inner),
    A(u, bottom, 0.014),
    A(u, top, 0.014),
    A(u, top - delta, inner),
    beige,
  );
  quad4(
    out,
    'edge',
    A(v, bottom, 0.014),
    A(v, bottom, inner),
    A(v, top - delta, inner),
    A(v, top, 0.014),
    beige,
  );
  if (cfg.relief < 2) return;
  const n = top > 13.1 ? 5 : 4;
  for (let k = 0; k < n; k++) {
    const y = mix(11.43, top, k / n),
      Y = mix(11.43, top, (k + 1) / n);
    if (Y - y < 0.11) continue;
    const c = mix(u, v, 0.39 + rnd(k, f) * 0.23),
      inset = 0.021 + rnd(k, f, 3) * 0.014;
    for (const [a, b] of [
      [u + 0.002, c - 0.002],
      [c + 0.002, v - 0.002],
    ])
      if (b - a > 0.007)
        block(
          out,
          f,
          a,
          b,
          y + 0.01,
          Y - 0.015,
          inset,
          tint(sunstone, 0.91 + rnd(k, f) * 0.13),
          cfg.relief - 1,
        );
  }
}

function crownRoom(out, cfg) {
  for (const [f, pieces] of crown.entries())
    for (const [a, b, y] of pieces) crownBlock(out, f, a, b, y, cfg);
  for (const [f, segments] of crown.entries()) {
    const ends = [segments[0], segments.at(-1)];
    for (const [a, b, y] of ends) {
      const t = (b - a) * 0.12;
      const points = [
        [a + t, y, 0.065],
        [b - t, y, 0.065],
        [b - t, y, -0.19],
        [a + t, y, -0.19],
      ].map(([u, h, d]) => facePoint(f, u, h, d));
      if (y < 13.48) quad4(out, 'edge', ...points, sunstone);
    }
  }
}
function build(out, cfg) {
  foundation(out, cfg);
  shaft(out, cfg);
  scars(out, cfg);
  cornice(out, cfg);
  crownRoom(out, cfg);
}
export const buildSkyline = (out) => build(out, profiles[0]);
export const buildDistrict = (out) => build(out, profiles[1]);
export const buildStreet = (out) => build(out, profiles[2]);
export const buildCloseup = (out) => build(out, profiles[3]);
export const buildMaster = buildCloseup;

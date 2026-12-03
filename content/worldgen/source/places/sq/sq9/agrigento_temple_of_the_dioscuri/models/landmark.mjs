/** Present-day Temple I at Agrigento. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  carved: surface('trim', 'stone_limestone_raw', 0.91),
  masonry: surface('wall', 'stone_limestone_weathered', 0.99),
};

const stone = palette({
  gold: 'cea870',
  pale: 'd8b57d',
  aged: 'b3976d',
  warm: 'bd985e',
  rust: 'a58861',
  rough: 'ae9b77',
  cream: 'ebe0c4',
});
const [u0, v0] = site.corner;
const stepTop = 1.52;
const shaftTop = 6.8;
const capTop = 7.32;
const point = (u, y, v) => [
  u * site.east[0] + v * site.south[0],
  y,
  u * site.east[1] + v * site.south[1],
];
const color = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const uneven = (seed) => ((seed * 23 + seed * seed * 17 + 139) % 103) / 102;

function block(out, slot, u, y, v, U, Y, V, tint, chip = 0) {
  if (chip <= 0) {
    const ring = (h) =>
      [
        [u, v],
        [u, V],
        [U, V],
        [U, v],
      ].map(([x, z]) => point(x, h, z));
    loft(out, slot, [ring(y), ring(Y)], tint);
    return;
  }
  const k = Math.min(chip, (U - u) * 0.14, (V - v) * 0.14, (Y - y) * 0.18);
  const ring = (h, inset) =>
    [
      [u + inset, v + k],
      [u + inset, V - k],
      [u + k, V - inset],
      [U - k, V - inset],
      [U - inset, V - k],
      [U - inset, v + k],
      [U - k, v + inset],
      [u + k, v + inset],
    ].map(([x, z]) => point(x, h, z));
  loft(out, slot, [ring(y, k * 0.34), ring(Y - k * 0.47, 0), ring(Y, k * 0.35)], tint);
}

function platform(out, tier) {
  const [a, b, c, d] = site.platform;
  let prior = -1.06;
  for (const [j, [inU, inV, top]] of [
    [0, 0, 0.38],
    [0.33, 0.19, 0.81],
    [0.62, 0.31, 1.16],
    [0.88, 0.48, stepTop],
  ].entries()) {
    const x = a + inU,
      X = c - inU,
      z = b + inV,
      Z = d - inU;
    const inset = tier >= 2 ? 0.035 : 0;
    block(
      out,
      'masonry',
      x + inset,
      prior,
      z + inset,
      X - inset,
      top - 0.012,
      Z - inset,
      color(stone.aged, stone.gold, j * 0.22),
    );
    if (tier >= 2) {
      for (const [start, end, edge, side, split] of [
        [x, X, z, -1, 8],
        [x, X, Z, 1, 8],
        [z, Z, x, -2, 5],
        [z, Z, X, 2, 5],
      ]) {
        const gap = tier === 3 ? 0.028 : 0.018;
        const depth = 0.225;
        for (let i = 0; i < split; i++) {
          const length = (end - start) / split;
          const offset = (((j * 11 + i * 13) % 5) - 2) * 0.044;
          const s = i === 0 ? start : start + i * length + offset + gap * 0.5;
          const t =
            i === split - 1
              ? end
              : start + (i + 1) * length + (((j * 11 + (i + 1) * 13) % 5) - 2) * 0.044 - gap * 0.5;
          const y = prior + 0.014;
          const h = top + (tier === 3 ? 0.089 : 0.045) * (uneven(j * 23 + i) - 0.5);
          const tint = color(stone.aged, stone.gold, uneven(j * 17 + i) * 0.67 + 0.13);
          const inward = edge - Math.sign(side) * depth;
          if (Math.abs(side) === 1)
            block(
              out,
              'masonry',
              s,
              y,
              Math.min(edge, inward),
              t,
              h,
              Math.max(edge, inward),
              tint,
              tier === 3 ? 0.041 : 0.012,
            );
          else
            block(
              out,
              'masonry',
              Math.min(edge, inward),
              y,
              s,
              Math.max(edge, inward),
              h,
              t,
              tint,
              tier === 3 ? 0.04 : 0.012,
            );
        }
      }
    }
    prior = top - 0.025;
  }
}

function column(out, tier, [u, v], seed) {
  const count = [8, 20, 40, 60][tier];
  const tint = color(stone.gold, stone.warm, seed === 2 ? 0.51 : 0.14 + 0.13 * seed);
  const radius = [0.579, 0.568, 0.565, 0.555][seed];
  const ring = (p, count, fluted = true) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      const subdivision = count / 20;
      const groove =
        fluted && tier >= 2 && i % subdivision !== 0 ? 1 - (seed === 2 ? 0.045 : 0.078) : 1;
      const r = radius * p[1] * groove;
      const drift = (p[0] - stepTop) * 0.002;
      return point(u + Math.sin(a) * r + drift, p[0], v + Math.cos(a) * r);
    });
  const profile = [
    [stepTop, 1],
    [2.48, 0.987],
    [3.59, 0.952],
    [4.74, 0.903],
    [5.89, 0.843],
    [6.28, 0.827],
    [shaftTop, 0.812],
  ];
  const stucco = (j, i) => {
    const a = (i * 20) / count;
    const phase = (a + seed * 4 + 20) % 20;
    const coat = phase < 7.7 || phase > 15.7;
    if (j === 6 && coat) return seed === 2 ? 0.13 : 0.79 + 0.14 * uneven(i + seed * 22);
    if (j === 5 && coat && (i + seed * 3) % 5 < 3)
      return seed === 2 ? 0.08 : 0.31 + 0.35 * uneven(i + seed * 11);
    if (j === 3 && coat && (i + seed) % 7 === 0) return seed === 2 ? 0.04 : 0.3;
    return 0.055 * uneven(i + seed * 8 + j);
  };
  if (tier === 0) {
    loft(
      out,
      'carved',
      [
        [stepTop, 1],
        [shaftTop, 0.812],
      ].map((p) => ring(p, count)),
      tint,
      { cap: false },
    );
  } else {
    for (let j = 1; j < profile.length; j++) {
      const p = profile[j - 1],
        q = profile[j];
      const below = ring(p, count),
        above = ring(q, count);
      for (let i = 0; i < count; i++) {
        const k = (i + 1) % count;
        const mid = (2 * Math.PI * (i + 0.5)) / count;
        face(
          out,
          'carved',
          [below[i], below[k], above[k], above[i]],
          point(Math.sin(mid), 0, Math.cos(mid)),
          color(tint, stone.cream, stucco(j, i)),
        );
      }
    }
    if (tier >= 2) {
      for (const [y, r] of profile.slice(1, -2)) {
        const bands = [
          [y - 0.014, r * 0.996],
          [y, r * 0.981],
          [y + 0.014, r * 0.997],
        ];
        loft(
          out,
          'carved',
          bands.map((p) => ring(p, count)),
          color(tint, stone.rust, 0.48),
          { cap: false },
        );
      }
    }
  }

  const capitalProfile =
    tier === 0
      ? [
          [shaftTop, 0.81],
          [capTop - 0.103, 1.13],
        ]
      : [
          [shaftTop, 0.808],
          [shaftTop + 0.067, 0.811],
          [shaftTop + 0.13, 0.846],
          [shaftTop + 0.29, 1.02],
          [capTop - 0.148, 1.112],
        ];
  loft(
    out,
    'carved',
    capitalProfile.map((p) => ring(p, tier <= 1 ? count : 32, false)),
    color(tint, stone.pale, 0.43),
    { cap: false },
  );
  const side = radius * 1.17;
  block(
    out,
    'carved',
    u - side,
    capTop - 0.15,
    v - side,
    u + side,
    capTop + 0.012,
    v + side,
    color(stone.gold, stone.pale, 0.44),
    tier >= 2 ? 0.046 : 0,
  );
}

/** L-shaped surviving architrave. Only its west return carries the high raking crown. */
function entablature(out, tier) {
  const western = u0 - 0.74,
    northern = v0 - 0.718;
  const arch = capTop - 0.012;
  const chip = tier < 2 ? 0 : tier === 2 ? 0.033 : 0.077;
  const course = (u, y, v, U, Y, V, tint, adjust = 1) =>
    block(out, 'carved', u0 + u, y, v0 + v, u0 + U, Y, v0 + V, tint, chip * adjust);
  course(-0.74, arch, -0.718, 5.96, 8.13, 0.692, stone.gold);
  course(-0.74, arch, 0.672, 0.718, 8.13, 3.26, stone.gold);
  course(-0.76, 8.11, -0.748, 5.49, 8.237, 0.75, stone.pale, 0.42);
  course(-0.76, 8.11, 0.735, 0.765, 8.237, 3.26, stone.pale, 0.42);
  const rows = [
    [8.23, 8.61, 4.91, 3.03],
    [8.6, 9.035, 4.38, 2.87],
    [9.024, 9.37, 3.84, 2.67],
  ];
  for (const [j, [y, Y, edge, end]] of rows.entries()) {
    const east = j === 2 ? 0.91 : edge;
    course(-0.67, y, -0.648, east, Y, 0.64, color(stone.warm, stone.gold, 0.27 + j * 0.14));
    course(-0.67, y, 0.615, 0.66, Y, end, color(stone.gold, stone.aged, 0.13 + j * 0.12));
    if (tier >= 1) {
      if (j < 2)
        for (const x of [1.24, 2.56, 3.84].filter((x) => x < east - 0.16)) {
          course(
            x,
            y + 0.024,
            -0.674,
            x + (tier === 1 ? 0.19 : 0.113),
            Y - 0.021,
            -0.635,
            stone.aged,
            0.2,
          );
        }
      for (const z of [0.31, 1.51, 2.54].filter((z) => z < end - 0.17)) {
        course(-0.697, y + 0.044, z, -0.638, Y - 0.036, z + 0.13, stone.pale, 0.2);
      }
    }
  }

  // Three irregular, raking molded bands are visible in the photographs.
  const wedge = (y, slope) =>
    [
      [-0.67, 0.0],
      [-0.67, 2.66],
      [0.76, 2.66],
      [0.76, 0.0],
    ].map(([u, v]) => point(u0 + u, y + v * slope, v0 + v));
  loft(out, 'carved', [wedge(9.32, 0), wedge(9.38, 0.35 / 2.55)], stone.warm);
  const rakes = [
    [9.33, 9.53, 0.0, 1.14, -0.94, 2.79],
    [9.49, 9.75, 0.02, 1.29, -1.03, 2.58],
    [9.66, 10.02, 0.17, 1.21, -0.96, 2.44],
  ];
  for (const [j, [y, Y, start, end, left, right]] of rakes.entries()) {
    const lift = (v) => (0.35 * v) / 2.55;
    const sloped = (a, b) => {
      const ring = (h) =>
        [
          [left, a],
          [left, b],
          [end, b],
          [end, a],
        ].map(([u, v]) => point(u0 + u, h + lift(v), v0 + v));
      loft(out, 'carved', [ring(y), ring(Y)], j === 1 ? stone.aged : stone.pale);
    };
    if (tier === 0) {
      sloped(start, right);
      continue;
    }
    for (const [a, b] of [
      [start, 0.94],
      [0.97, 1.83],
      [1.864, right],
    ])
      sloped(a, b);
    if (tier >= 2) {
      for (let i = 0; i < 9 - j; i++) {
        const z = start + (i * (right - start)) / 10;
        const mid = v0 + z;
        block(
          out,
          'carved',
          u0 + left - 0.023,
          y + lift(z) - 0.022,
          mid,
          u0 + left + 0.153,
          y + lift(z) + 0.053,
          mid + 0.113,
          color(stone.rust, stone.gold, 0.3 + uneven(i + j * 11) * 0.49),
          0.009,
        );
      }
    }
  }

  if (tier === 0) return;
  // Irregular surviving stucco traces on the west architrave.
  for (const [i, v, y, w, h] of [
    [0, -0.56, 7.42, 0.65, 0.39],
    [1, 0.1, 7.43, 0.53, 0.45],
    [2, 0.77, 7.49, 0.45, 0.41],
    [3, 1.3, 7.38, 0.49, 0.39],
    [4, 1.85, 7.5, 0.76, 0.36],
    [5, 2.67, 7.38, 0.49, 0.53],
  ]) {
    const x = western - 0.003;
    const points = [
      [v, y + h * 0.18],
      [v + w * 0.24, y],
      [v + w * 0.96, y + h * 0.2],
      [v + w, y + h * 0.69],
      [v + w * 0.69, y + h],
      [v + w * 0.17, y + h * 0.88],
    ];
    face(
      out,
      'carved',
      points.map(([v, y]) => point(x, y, v0 + v)),
      point(-1, 0, 0),
      color(stone.cream, stone.pale, i * 0.037),
    );
  }
  if (tier < 2) return;
  // Small irregular ashlar joints emphasize the broken architrave ends at close range.
  for (const v of [0.47, 1.75, 2.91])
    block(
      out,
      'masonry',
      western - 0.009,
      7.36,
      v0 + v,
      western + 0.012,
      8.09,
      v0 + v + 0.021,
      stone.aged,
    );
  for (const u of [1.18, 2.45, 3.81, 5.11])
    block(
      out,
      'masonry',
      u0 + u,
      7.36,
      northern - 0.009,
      u0 + u + 0.022,
      8.1,
      northern + 0.011,
      stone.aged,
    );
}

function foundations(out, tier) {
  for (const [s, section] of plan.sections.entries()) {
    const pts = section.points;
    const [u, v] = pts[0],
      [U, V] = pts.at(-1);
    const length = Math.hypot(U - u, V - v);
    const axis = [(U - u) / length, (V - v) / length];
    const places = tier === 0 ? [pts[0], pts.at(-1)] : pts;
    const rock = (a, b, width, jitter, tint) => {
      const shift = [(-axis[1] * width) / 2, (axis[0] * width) / 2];
      const breadth = [a, b].map(([x, z], i) =>
        i === 0 ? [x, z] : [x - axis[0] * jitter, z - axis[1] * jitter],
      );
      const points = [
        [0, -1],
        [0, 1],
        [1, 1],
        [1, -1],
      ];
      const ring = (top) =>
        points.map(([i, sign]) =>
          point(
            breadth[i][0] + sign * shift[0],
            (i === 0 ? a[2] : b[2]) + (top ? 0 : -0.42),
            breadth[i][1] + sign * shift[1],
          ),
        );
      loft(out, 'masonry', [ring(false), ring(true)], tint);
    };
    for (let i = 1; i < places.length; i++) {
      const a = places[i - 1],
        b = places[i];
      const tone = uneven(7 * s + 3 * i);
      rock(
        a,
        b,
        section.width * (tier >= 2 ? 0.81 + 0.33 * tone : 1),
        tier >= 2 ? 0.025 + 0.027 * tone : 0,
        color(stone.rough, stone.gold, tone * 0.34),
      );
      if (tier >= 2 && (s * 3 + i) % 4 === 0) {
        const off = section.width * (0.21 + 0.19 * tone);
        const pos = [a[0] + axis[0] * 0.18 - axis[1] * off, a[1] + axis[1] * 0.18 + axis[0] * off];
        block(
          out,
          'masonry',
          pos[0] - 0.18,
          a[2] - 0.23,
          pos[1] - 0.12,
          pos[0] + 0.19,
          a[2] + 0.04 + 0.09 * tone,
          pos[1] + 0.16,
          color(stone.aged, stone.gold, 0.37 * tone),
          tier === 3 ? 0.059 : 0,
        );
      }
    }
  }
}

function build(out, tier) {
  foundations(out, tier);
  platform(out, tier);
  for (const [i, columnAt] of site.columns.entries()) {
    column(out, tier, columnAt, i);
  }
  entablature(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

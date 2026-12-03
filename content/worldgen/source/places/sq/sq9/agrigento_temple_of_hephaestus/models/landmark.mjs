/** Surviving column shafts and bonded Temple G base fragments. */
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
  shaft: surface('trim', 'stone_limestone_raw', 0.94),
  footing: surface('foundation', 'stone_limestone_weathered', 0.98),
};
const colors = palette({
  honey: 'd1aa72',
  ochre: 'bf9661',
  pale: 'd9b781',
  umber: 'a78a62',
  fill: '9c8b70',
  worn: 'b9a580',
  cream: 'd1c19e',
  gray: 'a79a83',
  fresh: 'cdb995',
});
const point = (u, y, v) => [
  u * site.east[0] + v * site.south[0],
  y,
  u * site.east[1] + v * site.south[1],
];
const rand = (n) => ((17 * n * n + 13 * n + 49) % 113) / 112;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function masonry(out, start, end, half, low, high, tone, tier, seed) {
  const [a, b] = start,
    [c, d] = end;
  const span = Math.hypot(c - a, d - b);
  const du = (c - a) / span,
    dv = (d - b) / span;
  const pts = (along, across, y) =>
    point(a + du * along - dv * across, y, b + dv * along + du * across);
  const chip = Math.min(0.1, span * 0.13, half * 0.23) * (0.28 + 0.72 * rand(seed));
  const profile =
    tier < 2
      ? [
          [0, -half],
          [0, half],
          [span, half],
          [span, -half],
        ]
      : [
          [0, -half + chip],
          [0, half - chip],
          [chip, half],
          [span - chip * 0.8, half],
          [span, half - chip * 0.8],
          [span, -half + chip],
          [span - chip, -half],
          [chip, -half],
        ];
  const ring = (h, inset, noise) =>
    profile.map(([u, v], i) => {
      const slope = mix(h[0], h[1], u / span);
      const insetU = u + (u < span * 0.5 ? inset : -inset);
      const insetV = v + (v < 0 ? inset : -inset);
      return pts(insetU, insetV, slope + noise * (rand(seed + i + 2) - 0.5));
    });
  const rings =
    tier < 2
      ? [ring(low, 0, 0), ring(high, 0, 0)]
      : [
          ring(low, chip * 0.25, 0.012),
          ring(
            high.map((y) => y - chip * 0.3),
            0,
            0.034,
          ),
          ring(high, chip * 0.3, 0.044),
        ];
  loft(out, 'footing', rings, tone);
}

function beds(out, tier) {
  for (const [i, { points, width, visibleHeight }] of plan.sections.entries()) {
    const bars = tier === 0 ? [points[0], points.at(-1)] : points;
    for (let j = 1; j < bars.length; j++) {
      const [u, v, y] = bars[j - 1],
        [U, V, Y] = bars[j];
      const seed = i * 19 + j;
      const variance = tier > 1 ? 0.15 * (rand(seed) - 0.5) : 0;
      const tone = blend(
        colors.worn,
        rand(seed) > 0.58 ? colors.cream : colors.gray,
        rand(seed + 4) * 0.67,
      );
      const span = Math.hypot(U - u, V - v);
      const gap = tier < 2 ? 0 : 0.016 + rand(seed + 15) * 0.036;
      const inset = gap / span;
      const b = mix(u, U, inset),
        B = mix(U, u, inset),
        d = mix(v, V, inset),
        D = mix(V, v, inset);
      masonry(
        out,
        [b, d],
        [B, D],
        width * 0.5 * (0.92 + 0.08 * rand(seed + 3)),
        [y - 0.36, Y - 0.36],
        [y + visibleHeight + variance, Y + visibleHeight + variance * 0.76],
        tone,
        tier,
        seed,
      );
    }
  }
}

function steps(out, col, tier, idx) {
  const [u, v] = col.position;
  const { stepRise: r, breadth, depth } = col;
  let bottom = col.grade - site.terrainDatum - 0.36;
  for (let row = 0; row < 4; row++) {
    const progress = row / 3;
    const left = u - mix(breadth * 0.54, 0.78, progress);
    const right = u + mix(breadth * 0.46, 0.78, progress);
    const north = v - mix(depth * (idx === 0 ? 0.54 : 0.32), 0.78, progress);
    const s = v + mix(depth * 0.46, 0.78, progress);
    const y = r * (row - 3);
    const count =
      row === 3 || tier < 1 ? 1 : Math.ceil((right - left) / (tier === 1 ? 1.85 : 1.05));
    const seed = 10 + 25 * idx + 19 * row;
    masonry(
      out,
      [left + 0.04, (north + s) * 0.5],
      [right - 0.04, (north + s) * 0.5],
      (s - north) * 0.5 - 0.055,
      [bottom, bottom],
      [y - 0.037, y - 0.037],
      blend(colors.worn, colors.fill, 0.64),
      tier > 1 ? 2 : tier,
      seed,
    );
    for (let j = 0; j < count; j++) {
      const a = mix(left, right, j / count) + 0.018 * rand(j + seed);
      const b = mix(left, right, (j + 1) / count) - 0.024 * rand(j + seed + 7);
      const tone = blend(
        colors.worn,
        row > 1 ? colors.pale : colors.cream,
        0.26 + 0.56 * rand(j + seed + 12),
      );
      const h =
        j === 0 || j === count - 1 ? -0.145 * rand(j + seed) : 0.105 * (rand(j + seed) - 0.5);
      const z = north + (row === 3 ? 0 : 0.11 * (rand(j + seed + 5) - 0.5));
      const Z = s - (row === 3 ? 0 : 0.135 * rand(j + seed + 6));
      const crown = row === 3 ? 0 : h;
      masonry(
        out,
        [a, (z + Z) * 0.5],
        [b, (z + Z) * 0.5],
        (Z - z) * 0.5,
        [bottom + 0.01, bottom + 0.01],
        [y + crown, y + crown],
        tone,
        tier,
        seed + j,
      );
    }
    bottom = y - 0.015;
  }
  if (tier < 2) return;
  // Retain the ragged remnants of the lower courses around the two plinths.
  for (const side of [-1, 1]) {
    for (let j = 0; j < (idx === 0 ? 5 : 3); j++) {
      const seed = 32 + idx * 31 + j * 11 + side;
      const x = u + side * (breadth * 0.51 + 0.1) + 0.19 * (rand(seed) - 0.5);
      const z =
        v - depth * (idx === 0 ? 0.38 : 0.22) + j * (idx === 0 ? 0.83 : 1) + 0.14 * rand(seed + 4);
      const y = col.grade - site.terrainDatum;
      masonry(
        out,
        [x - 0.27, z],
        [x + 0.34 + 0.31 * rand(seed + 9), z + 0.05],
        0.31 + 0.15 * rand(seed + 2),
        [y - 0.39, y - 0.38],
        [y + 0.18 + 0.33 * rand(seed + 1), y + 0.22 + 0.24 * rand(seed + 2)],
        blend(colors.gray, colors.fresh, 0.27 + rand(seed) * 0.47),
        tier,
        seed,
      );
    }
  }
}

function column(out, col, tier, idx) {
  const [u, v] = col.position;
  const [base, pointCount] = [
    [10, 10],
    [20, 20],
    [20, 60],
    [20, 100],
  ][tier];
  const slices = pointCount / base;
  const step = col.height / 3.93;
  const shape = (y, phase) => {
    const p = Math.max(0, Math.min(1, y / col.height));
    return (
      col.radius *
      (1 - 0.345 * p + 0.043 * Math.sin(Math.PI * p)) *
      (1 + 0.02 * (rand(phase + idx * 77) - 0.5))
    );
  };
  const jagged = (i) => {
    const a = (2 * Math.PI * i) / pointCount;
    const bow = idx === 0 ? 0.19 * Math.cos(a + 0.3) : 0.145 * Math.cos(a + 1.1);
    return bow + 0.13 * (rand(i + idx * 9) - 0.5);
  };
  const flute = (i) => {
    if (tier < 2) return 0;
    const k = i % slices;
    const depth = tier === 2 ? [0, 0.071, 0.066] : [0, 0.01, 0.082, 0.065, 0.008];
    return depth[k];
  };
  const ring = (y, shrink, broken = false) =>
    Array.from({ length: pointCount }, (_, i) => {
      const a = (2 * Math.PI * i) / pointCount;
      const r = shape(y, Math.floor(i / slices)) * (1 - flute(i)) - shrink;
      const sway = idx === 0 ? 0.004 * y : -0.003 * y;
      return point(u + r * Math.sin(a) + sway, y + (broken ? jagged(i) : 0), v + r * Math.cos(a));
    });

  const bands = tier === 0 ? [0, col.height] : [0, step, step * 2, step * 3, col.height];
  let upper;
  for (let j = 1; j < bands.length; j++) {
    const high = bands[j],
      low = bands[j - 1],
      top = j === bands.length - 1;
    const rings =
      tier < 2
        ? [ring(low, 0), ring(high, 0, top)]
        : [
            ring(low, 0.013),
            ring(low + 0.043, 0),
            ring(high - 0.07, 0, top),
            ring(high, 0.014, top),
          ];
    upper = rings.at(-1);
    const stone = blend(
      colors.honey,
      idx === 0 ? colors.umber : colors.pale,
      0.26 + 0.34 * rand(11 + j + idx * 5),
    );
    for (let k = 1; k < rings.length; k++) {
      for (let i = 0; i < pointCount; i++) {
        const next = (i + 1) % pointCount;
        const a = (2 * Math.PI * (i + 0.5)) / pointCount;
        const q = rand(Math.floor(i / slices) + j * 3 + idx * 31);
        const shade =
          tier === 0 ? stone : blend(stone, q > 0.68 ? colors.gray : colors.ochre, q * 0.33);
        face(
          out,
          'shaft',
          [rings[k - 1][i], rings[k - 1][next], rings[k][next], rings[k][i]],
          point(Math.sin(a), 0, Math.cos(a)),
          shade,
        );
      }
    }
  }
  for (let i = 0; i < upper.length; i++) {
    face(
      out,
      'shaft',
      [upper[i], upper[(i + 1) % upper.length], point(u, col.height - 0.11, v)],
      [0, 1, 0],
      blend(colors.ochre, colors.fresh, 0.36 + 0.34 * rand(i + idx * 57)),
    );
  }
}

function build(out, tier) {
  beds(out, tier);
  for (const [idx, col] of plan.columns.entries()) {
    steps(out, col, tier, idx);
    column(out, col, tier, idx);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

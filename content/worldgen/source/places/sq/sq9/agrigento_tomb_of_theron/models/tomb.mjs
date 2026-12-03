/** Present two-storey limestone funerary tower near the southern foot of Akragas. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: surface('wall', 'stone_limestone_raw', 0.96),
  weathered: surface('foundation', 'stone_limestone_weathered', 0.98),
  carved: surface('trim', 'stone_limestone_raw', 0.95),
};
const tone = palette({
  ashlar: 'bca780',
  sun: 'cab795',
  joint: 'a89a80',
  shadow: '847865',
  weathered: 'c1b49b',
  weatheredLight: 'd1c4aa',
  cap: '9d927a',
  capPale: 'baad91',
});
const [c, s] = site.axis;
const { width, depth } = site;
const height = floorSampler(site.terrainGrid);
const world = (x, y, z) => [c * x - s * z, y, s * x + c * z];
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const variation = (id, n) => 0.5 + 0.47 * Math.sin(id * 12.712 + n * 9.173);

function rectangle(cx, cz, w, d, cut, seed) {
  const x = w * 0.5,
    z = d * 0.5;
  const bevel = (i) => cut * (0.65 + 0.73 * variation(seed, i));
  if (cut === 0)
    return [
      [cx - x, cz - z],
      [cx - x, cz + z],
      [cx + x, cz + z],
      [cx + x, cz - z],
    ];
  return [
    [-x + bevel(0), -z],
    [-x, -z + bevel(1)],
    [-x, z - bevel(2)],
    [-x + bevel(3), z],
    [x - bevel(4), z],
    [x, z - bevel(5)],
    [x, -z + bevel(6)],
    [x - bevel(7), -z],
  ].map(([u, v]) => [u + cx, v + cz]);
}

function block(out, slot, foot, y0, y1, seed, tint, inset = 0.01, jog = 0.0) {
  const [cx, cz] = [0, 1].map((axis) => foot.reduce((n, p) => n + p[axis], 0) / foot.length);
  const top = foot.map(([x, z], i) =>
    world(mix(x, cx, inset), y1 + (variation(seed, i + 4) - 0.5) * jog, mix(z, cz, inset)),
  );
  loft(out, slot, [foot.map(([x, z]) => world(x, y0, z)), top], tint);
}

function profile(out, tier, slot, rows, tint, seed, jog = 0.0) {
  const rings = rows.map(([w, d, y, b], r) =>
    rectangle(0, 0, w, d, tier === 0 ? 0 : b, seed).map(([x, z], i) =>
      world(x, typeof y === 'function' ? y(x, z) : y + jog * (variation(seed, i + r * 4) - 0.5), z),
    ),
  );
  loft(out, slot, rings, tint);
}

function base(out, tier) {
  const w = width + 0.67,
    d = depth + 0.6;
  profile(
    out,
    tier,
    'weathered',
    [
      [w, d, (x, z) => height([x, z]) - 0.28, 0.093],
      [w - 0.025, d - 0.022, (x, z) => Math.min(0.344, height([x, z]) + 0.09), 0.093],
      [w - 0.19, d - 0.17, 0.38, 0.093],
    ],
    tone.weathered,
    15,
    0.06,
  );
  if (tier === 0) {
    profile(
      out,
      tier,
      'ashlar',
      [
        [w - 0.17, d - 0.16, 0.35, 0.06],
        [w - 0.19, d - 0.18, 0.61, 0.06],
        [w - 0.43, d - 0.37, 0.62, 0.06],
        [w - 0.45, d - 0.39, 0.86, 0.06],
        [width, depth, 0.88, 0.06],
        [width, depth, 1.08, 0.06],
      ],
      tone.ashlar,
      16,
    );
  } else {
    for (const [idx, [ew, ed, y0, y1]] of [
      [w - 0.17, d - 0.16, 0.32, 0.63],
      [w - 0.39, d - 0.35, 0.616, 0.87],
      [w - 0.48, d - 0.43, 0.85, 1.09],
    ].entries()) {
      walls(out, tier, ew, ed, y0, y1, 11 + idx * 10, true);
    }
  }
}

const beside = (side, u, v) => {
  switch (side) {
    case 0:
      return [u, -v];
    case 1:
      return [v, u];
    case 2:
      return [-u, v];
    default:
      return [-v, -u];
  }
};
const edge = (side, w, d) => (side % 2 === 0 ? [w, d * 0.5] : [d, w * 0.5]);

function wallBlock(out, tier, side, u, v, wide, deep, y0, y1, id, tint, slot) {
  const foot = rectangle(u, v, wide, deep, tier >= 2 ? Math.min(wide, deep) * 0.2 : 0, id)
    .map(([x, z]) => beside(side, x, z))
    .reverse();
  block(out, slot, foot, y0, y1, id, tint, tier >= 2 ? 0.025 : 0, tier >= 2 ? 0.036 : 0);
}

function walls(out, tier, w, d, low, high, seed, footing = false) {
  const lint = footing ? 0.085 : 0.045;
  const count = footing || tier === 0 ? 1 : 5;
  block(
    out,
    'ashlar',
    rectangle(0, 0, w - lint * 2, d - lint * 2, 0, seed),
    low,
    high,
    seed,
    tone.joint,
    0,
  );
  for (let side = 0; side < 4; side++) {
    const [span, outer] = edge(side, w, d);
    for (let r = 0; r < count; r++) {
      const a = mix(low, high, r / count),
        b = mix(low, high, (r + 1) / count);
      const pieces = tier === 0 ? 1 : tier === 1 ? 3 : 4;
      const cuts = [
        0,
        ...Array.from(
          { length: pieces - 1 },
          (_, i) => (i + 1) / pieces + (variation(seed + r * 13 + side * 101, i) - 0.5) * 0.15,
        ),
        1,
      ];
      for (let i = 0; i < pieces; i++) {
        const id = seed + r * 13 + i * 33 + side * 109;
        const [u, v] = [cuts[i], cuts[i + 1]].map((p) => (p - 0.5) * (span - 0.025));
        const toneA = footing ? tone.weathered : tone.ashlar;
        const toneB = footing ? tone.weatheredLight : tone.sun;
        const isFooting = footing && (r + i + side) % 3 !== 1;
        wallBlock(
          out,
          tier,
          side,
          (u + v) * 0.5,
          outer - lint * 0.44,
          v - u - (pieces === 1 ? 0 : 0.015),
          lint * 1.98,
          a + 0.009,
          b - 0.011,
          id,
          shade(toneA, toneB, 0.18 + 0.56 * variation(id, 2)),
          isFooting ? 'weathered' : 'ashlar',
        );
      }
    }
  }
}

function centralWall(out, tier, w, d) {
  block(out, 'ashlar', rectangle(0, 0, w - 0.28, d - 0.28, 0, 45), 4.13, 6.96, 45, tone.joint, 0);
  for (let side = 0; side < 4; side++) {
    const [span, nose] = edge(side, w, d);
    const wing = (span - 1.08) * 0.5;
    const heights = tier === 0 ? [4.19, 6.91] : [4.19, 4.77, 5.32, 5.91, 6.45, 6.91];
    for (let i = 0; i < heights.length - 1; i++) {
      const y0 = heights[i] + 0.012,
        y1 = heights[i + 1] - 0.012;
      for (const sign of [-1, 1]) {
        const id = 53 + i * 11 + sign * 37 + side * 41;
        wallBlock(
          out,
          tier,
          side,
          sign * (0.54 + wing * 0.5),
          nose - 0.112,
          wing - 0.012,
          0.244,
          y0,
          y1,
          id,
          shade(tone.ashlar, tone.sun, 0.27 + 0.43 * variation(id, 1)),
          'ashlar',
        );
      }
    }
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.12,
      1.09,
      0.225,
      4.16,
      4.42,
      245 + side,
      tone.ashlar,
      'ashlar',
    );
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.133,
      1.09,
      0.237,
      6.7,
      6.98,
      249 + side,
      tone.ashlar,
      'ashlar',
    );
    // The recessed panel describes a blind door. The dark lintel strip is a shallow recess.
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.152,
      0.746,
      0.097,
      4.4,
      6.46,
      253 + side,
      tone.joint,
      'ashlar',
    );
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.131,
      0.776,
      0.104,
      6.46,
      6.6,
      257 + side,
      tone.shadow,
      'carved',
    );
    for (const sign of [-1, 1]) {
      wallBlock(
        out,
        tier,
        side,
        sign * 0.444,
        nose - 0.018,
        0.147,
        0.17,
        4.35,
        6.6,
        260 + side + sign,
        tone.sun,
        'carved',
      );
      if (tier > 0)
        wallBlock(
          out,
          tier,
          side,
          sign * 0.364,
          nose - 0.06,
          0.035,
          0.068,
          4.4,
          6.48,
          268 + side + sign,
          tone.ashlar,
          'carved',
        );
    }
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.003,
      1.02,
      0.19,
      6.58,
      6.723,
      270 + side,
      tone.ashlar,
      'carved',
    );
    wallBlock(
      out,
      tier,
      side,
      0,
      nose - 0.025,
      1.02,
      0.14,
      4.33,
      4.44,
      280 + side,
      tone.sun,
      'carved',
    );
  }
}

function columns(out, tier, w, d) {
  const sides = [8, 12, 20, 30][tier];
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const cx = x * (w * 0.5 - 0.088),
        cz = z * (d * 0.5 - 0.091);
      const rows =
        tier === 0
          ? [
              [4.08, 0.31],
              [4.31, 0.23],
              [6.74, 0.204],
              [6.92, 0.3],
            ]
          : [
              [4.075, 0.327],
              [4.18, 0.325],
              [4.21, 0.279],
              [4.27, 0.268],
              [4.31, 0.237],
              [4.41, 0.229],
              [5.09, 0.224],
              [5.73, 0.218],
              [6.52, 0.206],
              [6.68, 0.2],
              [6.705, 0.245],
              [6.82, 0.267],
            ];
      const rings = rows.map(([y, r], j) =>
        Array.from({ length: sides }, (_, i) => {
          const t = (-i * 2 * Math.PI) / sides;
          const carved = tier >= 2 && j >= 5 && j <= 9 ? 0.013 * (i % 3 === 1) : 0;
          const radius = r - carved;
          return world(cx + Math.cos(t) * radius, y, cz + Math.sin(t) * radius);
        }),
      );
      loft(out, 'carved', rings, shade(tone.ashlar, tone.sun, 0.34 + 0.23 * x * z));
      if (tier > 0) {
        block(
          out,
          'carved',
          rectangle(cx, cz, 0.61, 0.57, 0.048, 21 + x * z),
          6.815,
          6.944,
          47,
          tone.sun,
        );
        for (const sign of [-1, 1]) {
          const tx = cx + sign * 0.193;
          const tz = cz + z * 0.238;
          const spiral = tier >= 2 ? 12 : 7;
          const r = 0.107;
          const circle = Array.from({ length: spiral }, (_, i) => {
            const a = (i * 2 * Math.PI) / spiral;
            return [tx - z * Math.sin(a) * r, 6.808 + Math.cos(a) * r];
          });
          // Small worn cushion ends on the exposed corner capital.
          loft(
            out,
            'carved',
            [
              circle.map(([u, y]) => world(u, y, tz - z * 0.045)),
              circle.map(([u, y]) => world(u, y, tz + z * 0.046)),
            ],
            tone.ashlar,
          );
        }
      }
    }
}

function cap(out, tier, w, d) {
  profile(
    out,
    tier,
    'carved',
    [
      [w + 0.39, d + 0.39, 6.904, 0.074],
      [w + 0.4, d + 0.38, 7.05, 0.074],
      [w + 0.46, d + 0.43, 7.11, 0.074],
    ],
    tone.ashlar,
    42,
    0.028,
  );
  profile(
    out,
    tier,
    'weathered',
    [
      [w + 0.47, d + 0.46, 7.105, 0.112],
      [w + 0.49, d + 0.44, 7.38, 0.112],
      [w + 0.36, d + 0.38, 7.42, 0.112],
      [w + 0.34, d + 0.36, 7.567, 0.112],
      [w + 0.27, d + 0.28, 7.63, 0.112],
    ],
    shade(tone.cap, tone.weatheredLight, 0.51),
    48,
    0.106,
  );
  if (tier < 2) return;
  for (let side = 0; side < 4; side++) {
    const [span, nose] = edge(side, w + 0.455, d + 0.445);
    for (let i = 0; i < 5; i++) {
      if ((i + side * 2) % 7 === 3) continue;
      const u = (i - 2) * span * 0.169,
        b = 0.192 + 0.14 * variation(side * 7 + i, 2);
      wallBlock(
        out,
        tier,
        side,
        u,
        nose - 0.049,
        b,
        0.18,
        7.108,
        7.288,
        390 + i + side * 5,
        shade(tone.weathered, tone.weatheredLight, variation(side * 4 + i, 24) * 0.64),
        'weathered',
      );
    }
  }
}

function build(out, tier) {
  base(out, tier);
  walls(out, tier, width, depth, 1.055, 3.51, 8);
  profile(
    out,
    tier,
    'carved',
    [
      [width, depth, 3.489, 0.079],
      [width + 0.18, depth + 0.18, 3.535, 0.079],
      [width + 0.34, depth + 0.33, 3.64, 0.079],
      [width + 0.34, depth + 0.33, 3.763, 0.079],
      [width + 0.12, depth + 0.12, 3.81, 0.079],
      [width + 0.11, depth + 0.11, 3.89, 0.079],
      [width + 0.06, depth + 0.07, 3.985, 0.079],
    ],
    tone.ashlar,
    19,
    0.047,
  );
  const w = width - 0.63,
    d = depth - 0.53;
  profile(
    out,
    tier,
    'carved',
    [
      [w + 0.55, d + 0.54, 3.96, 0.08],
      [w + 0.53, d + 0.51, 4.136, 0.08],
      [w + 0.22, d + 0.23, 4.184, 0.08],
      [w + 0.21, d + 0.21, 4.256, 0.08],
    ],
    tone.sun,
    21,
    0.04,
  );
  centralWall(out, tier, w, d);
  columns(out, tier, w, d);
  cap(out, tier, w, d);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

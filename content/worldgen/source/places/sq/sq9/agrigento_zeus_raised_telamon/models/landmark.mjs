/** Standing outdoor display on the north side of the Olympieion. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: surface('wall', 'stone_limestone_weathered', 0.99),
  repair: surface('trim', 'stone_limestone_raw', 0.92),
  support: surface('trim', 'metal_painted', 0.83),
  pad: surface('wall', 'concrete_plain', 0.96),
};
const color = palette({
  limestone: 'c49e65',
  pale: 'd6b37d',
  rough: 'bba076',
  ochre: 'b89059',
  crown: 'c9aa78',
  warm: 'c9a275',
  fissure: '9c815b',
  mildShadow: 'a48a61',
  steel: '4b4b48',
  graphite: '42423e',
  dark: '373732',
  edge: '49494a',
  base: '575047',
  paving: 'bcb19c',
});
const point = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const tint = (a, b, q) => a.map((v, i) => mix(v, b[i], q));
const tone = (seed) => ((11 * seed * seed + 29 * seed + 107) % 113) / 112;

function box(out, slot, x, y, z, X, Y, Z, shade) {
  const ring = (h) =>
    [
      [x, z],
      [x, Z],
      [X, Z],
      [X, z],
    ].map(([u, v]) => point(u, h, v));
  loft(out, slot, [ring(y), ring(Y)], shade);
}

function podium(out, tier) {
  const [x, z, X, Z] = site.pad;
  const [a, b, c, d] = site.padCornerGrade;
  const ring = (shift, step) =>
    [
      [x + shift, a + step, z + shift],
      [x + shift, d + step, Z - shift],
      [X - shift, c + step, Z - shift],
      [X - shift, b + step, z + shift],
    ].map(([u, y, v]) => point(u, y, v));
  loft(out, 'support', [ring(0.026, -0.26), ring(0.026, 0.11)], color.base);
  loft(out, 'pad', [ring(0.037, 0.1), ring(0.042, 0.17)], color.paving);
  box(out, 'support', -1.9, -0.54, -1.11, 1.9, 0.21, 1.21, color.base);
  box(out, 'pad', -1.91, 0.205, -1.12, 1.91, 0.275, 1.22, color.paving);
  box(out, 'support', -1.385, 0.268, -0.5, 1.385, 11.28, 0.54, color.steel);
  box(out, 'support', -1.49, 10.64, -1.3, 1.49, 12, 0.6, color.graphite);
  if (tier >= 2) {
    for (const y of [2.07, 3.88, 5.7, 7.47, 9.29]) {
      box(out, 'support', -1.384, y, -0.503, 1.384, y + 0.009, -0.499, color.dark);
      box(out, 'support', 1.383, y, -0.5, 1.387, y + 0.009, 0.54, color.dark);
    }
    box(out, 'support', -0.005, 0.297, 0.539, 0.005, 10.63, 0.543, color.edge);
    box(out, 'support', -1.487, 11.977, -1.3, 1.487, 11.994, -1.296, color.edge);
  }
}

function sculpt(out, tier, slot, shade, profile, seed, rough = true) {
  const segments = [7, 10, 16, 22][tier];
  const sections = tier === 0 ? [profile[0], profile.at(-1)] : profile;
  const rings = sections.map(([y, cx, cz, w, d], row) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (2 * Math.PI * i) / segments;
      const s = Math.sin(a),
        c = Math.cos(a);
      const weathering =
        0.63 * Math.sin(3 * a + seed * 0.31 + row * 0.29) +
        0.37 * Math.cos(5 * a + seed * 0.17 - row * 0.46);
      const blemish = rough && tier >= 2 ? weathering * (tier === 3 ? 0.095 : 0.049) : 0;
      const x = cx + s * w * (1 + blemish);
      const z = cz + c * d * (1 + blemish);
      const brokenRim =
        rough && tier >= 2 && (row === 0 || row === sections.length - 1)
          ? 0.028 * Math.sin(2 * a + seed * 0.14) + 0.013 * Math.cos(3 * a + seed * 0.07)
          : 0;
      return point(x, y + brokenRim, z);
    }),
  );
  if (!rough || tier < 2) {
    loft(out, slot, rings, shade);
    return;
  }
  const panel = (a, b, c) => {
    const normal = normalFor(a, b, c);
    const uv = (p) => (Math.abs(normal[1]) > 0.62 ? [p[0], p[2]] : [p[0] - 0.57 * p[2], p[1]]);
    out.addTriangle(slot, 'palette:#ffffff', [a, b, c], normal, [uv(a), uv(b), uv(c)], shade);
  };
  for (let row = 1; row < rings.length; row++) {
    const low = rings[row - 1],
      high = rings[row];
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      panel(low[i], low[j], high[j]);
      panel(low[i], high[j], high[i]);
    }
  }
  for (const top of [false, true]) {
    const ring = top ? rings.at(-1) : rings[0];
    const center = ring[0].map((_, axis) => ring.reduce((sum, p) => sum + p[axis], 0) / segments);
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      if (top) panel(center, ring[i], ring[j]);
      else panel(center, ring[j], ring[i]);
    }
  }
}

function piece(out, tier, p, seed) {
  const [x0, x1, y0, y1, w0, w1, z, depth, repair = false, lean = 0] = p;
  const y = (i) => mix(y0, y1, i);
  const x = (i) => mix(x0, x1, i);
  const w = (i) => mix(w0, w1, i);
  const profiles = [
    [y0, x0, z + 0.037, w0 * 0.84, depth * 0.74],
    [y(0.18), x(0.13), z + lean * 0.15, w(0.18), depth * 0.99],
    [y(0.6), x(0.62), z + lean * 0.6, w(0.6) * 1.04, depth * 1.04],
    [y(0.86), x(0.89), z + lean * 0.86, w(0.86) * 0.97, depth * 0.95],
    [y1, x1, z + lean, w1 * 0.87, depth * 0.76],
  ];
  const base = repair ? color.ochre : color.rough;
  if (tier === 1) profiles.splice(1, 1);
  if (tier === 2) profiles.splice(1, 1);
  sculpt(
    out,
    tier,
    repair ? 'repair' : 'stone',
    tint(base, color.pale, 0.22 + tone(seed) * 0.65),
    profiles,
    seed,
    !repair,
  );
}
const legs = [
  [-0.325, -0.313, 2.47, 3.1, 0.18, 0.185, -0.697, 0.4, true, -0.02],
  [0.337, 0.333, 2.47, 3.12, 0.185, 0.184, -0.716, 0.41, false, -0.02],
  [-0.319, -0.335, 3.15, 3.88, 0.176, 0.209, -0.715, 0.3, false, -0.055],
  [0.337, 0.354, 3.17, 3.88, 0.174, 0.202, -0.727, 0.29, true, -0.047],
  [-0.338, -0.36, 3.95, 4.68, 0.208, 0.238, -0.748, 0.325, false, -0.035],
  [0.354, 0.373, 3.95, 4.69, 0.214, 0.239, -0.743, 0.34, false, -0.045],
  [-0.374, -0.384, 4.75, 5.38, 0.25, 0.27, -0.774, 0.336, false, 0.015],
  [0.372, 0.388, 4.74, 5.4, 0.236, 0.278, -0.765, 0.36, false, -0.027],
  [-0.379, -0.389, 5.45, 6.23, 0.285, 0.329, -0.79, 0.4, false, -0.028],
  [0.385, 0.409, 5.46, 6.28, 0.298, 0.343, -0.759, 0.405, false, -0.06],
  [-0.385, -0.41, 6.29, 7.02, 0.327, 0.371, -0.744, 0.46, true, -0.04],
  [0.4, 0.387, 6.34, 7.05, 0.344, 0.365, -0.76, 0.46, false, -0.045],
  [-0.416, -0.425, 7.07, 7.75, 0.354, 0.354, -0.762, 0.43, true, -0.047],
  [0.354, 0.36, 7.11, 7.79, 0.344, 0.387, -0.749, 0.49, false, -0.022],
];
const torso = [
  [-0.031, -0.054, 7.79, 8.55, 0.721, 0.779, -0.772, 0.46, false, -0.038],
  [-0.41, -0.427, 8.61, 9.26, 0.355, 0.396, -0.783, 0.48, false, 0.014],
  [0.371, 0.414, 8.61, 9.26, 0.385, 0.4, -0.789, 0.49, false, -0.009],
  [-0.808, -0.99, 8.97, 9.68, 0.272, 0.284, -0.73, 0.358, false, -0.02],
  [0.822, 0.952, 8.98, 9.67, 0.271, 0.279, -0.718, 0.34, false, -0.04],
  [-1.003, -1.068, 9.67, 10.21, 0.264, 0.244, -0.737, 0.367, true, -0.035],
  [0.961, 1.029, 9.7, 10.23, 0.252, 0.248, -0.728, 0.352, true, -0.021],
  [-1.053, -1.083, 10.24, 10.66, 0.228, 0.207, -0.741, 0.346, false, -0.025],
  [1.044, 1.076, 10.24, 10.64, 0.244, 0.21, -0.746, 0.35, false, -0.013],
];

function head(out, tier) {
  const profile = [
    [9.14, 0.01, -0.724, 0.24, 0.23],
    [9.31, 0.016, -0.773, 0.309, 0.335],
    [9.48, 0.023, -0.796, 0.365, 0.361],
    [9.66, 0.018, -0.807, 0.375, 0.387],
    [9.87, 0.013, -0.839, 0.388, 0.378],
    [10.1, 0.005, -0.798, 0.411, 0.38],
    [10.3, -0.012, -0.768, 0.347, 0.295],
    [10.44, -0.022, -0.762, 0.219, 0.211],
  ];
  sculpt(out, tier, 'stone', color.crown, profile, 67, true);
  if (tier === 0) return;
  sculpt(
    out,
    tier,
    'stone',
    color.limestone,
    [
      [9.52, 0.025, -1.119, 0.097, 0.104],
      [9.62, 0.031, -1.167, 0.109, 0.132],
      [9.73, 0.019, -1.161, 0.072, 0.151],
      [9.98, 0.015, -1.111, 0.077, 0.104],
    ],
    68,
    false,
  );
  sculpt(
    out,
    tier,
    'stone',
    color.mildShadow,
    [
      [9.405, 0.022, -1.115, 0.09, 0.051],
      [9.46, 0.021, -1.134, 0.153, 0.069],
      [9.509, 0.016, -1.119, 0.128, 0.054],
    ],
    76,
    false,
  );
  for (const sign of [-1, 1]) {
    sculpt(
      out,
      tier,
      'stone',
      color.warm,
      [
        [9.58, sign * 0.368, -0.76, 0.066, 0.1],
        [9.76, sign * 0.396, -0.771, 0.094, 0.113],
        [9.95, sign * 0.352, -0.755, 0.063, 0.08],
      ],
      81 + sign,
      true,
    );
    sculpt(
      out,
      tier,
      'stone',
      color.fissure,
      [
        [9.766, sign * 0.203, -1.139, 0.087, 0.036],
        [9.803, sign * 0.204, -1.15, 0.112, 0.049],
        [9.86, sign * 0.188, -1.129, 0.094, 0.042],
      ],
      96 + sign,
      false,
    );
    sculpt(
      out,
      tier,
      'stone',
      color.pale,
      [
        [9.88, sign * 0.194, -1.128, 0.127, 0.046],
        [9.956, sign * 0.18, -1.133, 0.127, 0.052],
        [10.004, sign * 0.166, -1.117, 0.098, 0.041],
      ],
      92 + sign,
      false,
    );
  }
  if (tier < 2) return;
  for (let i = 0; i < 6; i++) {
    const x = -0.297 + i * 0.12;
    const y = 10.12 + 0.07 * tone(131 + i);
    const forward = -1.05 - 0.056 * (1 - Math.abs(x) * 2.25);
    sculpt(
      out,
      tier,
      'stone',
      tint(color.limestone, color.pale, tone(39 + i) * 0.5),
      [
        [y, x, forward, 0.051, 0.053],
        [y + 0.093, x + 0.013, forward - 0.024, 0.071, 0.07],
        [y + 0.186, x + 0.026, forward + 0.055, 0.056, 0.052],
      ],
      42 + i,
      true,
    );
  }
}

function plates(out, tier) {
  if (tier < 1) return;
  for (const [i, y] of [
    2.435, 3.12, 3.89, 4.69, 5.39, 6.27, 7.055, 7.76, 8.55, 9.25, 10.204,
  ].entries()) {
    const r = i < 4 ? 0.21 : i < 8 ? 0.29 : 0.38;
    const spread = i < 5 ? 0.33 : i < 9 ? 0.4 : 0.61;
    for (const sign of [-1, 1]) {
      const x = sign * spread;
      sculpt(
        out,
        tier,
        'support',
        color.dark,
        [
          [y, x, -0.659, r, 0.28],
          [y + 0.025, x, -0.659, r, 0.28],
        ],
        i,
        false,
      );
    }
  }
}

function build(out, tier) {
  podium(out, tier);
  for (const [i, p] of legs.entries()) piece(out, tier, p, i + 5);
  for (const [i, p] of torso.entries()) piece(out, tier, p, i + 30);
  head(out, tier);
  plates(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

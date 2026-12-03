/** Exposed eastern altar of Temple D, Agrigento. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  treads: surface('trim', 'stone_limestone_raw', 0.93),
  courses: surface('wall', 'stone_limestone_weathered', 0.98),
};
const tone = palette({
  cream: 'cfb28b',
  buff: 'c4aa81',
  sand: 'c2a279',
  coarse: 'a99473',
  honey: 'b59a70',
  gray: 'af9d81',
});
const dressed = [tone.cream, tone.buff, tone.sand, tone.buff];
const weathered = [tone.coarse, tone.honey, tone.gray, tone.honey, tone.sand];
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];

function grade(x, z) {
  const u = x + 7,
    v = z + 17,
    i = Math.floor(u),
    j = Math.floor(v);
  const a = site.grade[j],
    b = site.grade[j + 1];
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j);
}

function stone(out, slot, x, z, w, d, a, b, seed, color, erosion) {
  const chips = Math.min(w * 0.145, d * 0.13, (b - a) * 0.31, erosion);
  const corners = [
    [-0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, -0.5],
  ];
  function ring(y, worn) {
    return corners.map(([u, v], i) => {
      const v0 = ((seed + i * 13 + 1) % 19) / 19,
        v1 = ((seed + i * 5 + 11) % 21) / 21,
        v2 = ((seed + i * 7 + 2) % 17) / 17;
      return p(
        x + u * w + (worn ? v0 * chips : 0),
        y - (worn ? v2 * chips * 0.51 : 0),
        z + v * d - (worn ? v1 * chips : 0),
      );
    });
  }
  loft(out, slot, [ring(a, false), ring(b, true)], color);
}

function run(
  out,
  tier,
  slot,
  x,
  w,
  z0,
  z1,
  height,
  seed,
  { cap, base, depth = 0.38, pace = 1.15 } = {},
) {
  const size = z1 - z0;
  const count = Math.max(1, Math.round(size / (pace * [9.4, 4.2, 1.64, 1][tier])));
  const tints = slot === 'courses' ? weathered : dressed;
  let z = z0;
  for (let i = 0; i < count; i++) {
    const joint = 0.017 + (tier > 1 ? ((i * 7 + seed) % 8) * 0.005 : 0);
    const next =
      i === count - 1
        ? z1
        : z0 + (size / count) * (i + 1) + (tier > 1 ? (((i * 11 + seed) % 7) - 3) * 0.046 : 0);
    const center = (z + next) / 2;
    const y = grade(x, center);
    const high = cap ?? y + height;
    const low = base ?? Math.min(high - 0.15, y - depth);
    const wear = tier >= 2 ? 0.075 + ((i * 13 + seed) % 7) * 0.027 : 0;
    stone(
      out,
      slot,
      x,
      center,
      w,
      next - z - joint,
      low,
      high,
      i + seed,
      tints[(i + seed) % tints.length],
      wear,
    );
    z = next;
  }
}

function steppedFront(out, tier) {
  const bands = [
    [-4.18, 0.61, -13.89, 11.38, 0.14],
    [-3.63, 0.52, -12.82, 12.18, 0.31],
    [-3.07, 0.67, -12.67, 12.03, 0.49],
    [-2.39, 0.74, -13.01, 10.31, 0.67],
    [-1.76, 0.62, -11.98, 8.74, 0.83],
    [-1.17, 0.65, -10.2, 8.16, 0.98],
    [-0.63, 0.61, -9.55, 7.8, 1.14],
  ];
  for (const [i, [x, w, z0, z1, h]] of bands.entries()) {
    const breaks =
      i === 0
        ? [
            [z0, -10.3],
            [-9.77, z1],
          ]
        : i === 4
          ? [
              [z0, -5.25],
              [-4.89, z1],
            ]
          : i === 6
            ? [
                [z0, 4.63],
                [5.38, z1],
              ]
            : [[z0, z1]];
    for (const [a, b] of breaks)
      run(out, tier, i === 0 ? 'courses' : 'treads', x, w, a, b, h, 11 + i, { pace: 1.42 });
  }
  run(out, tier, 'treads', -3.78, 0.86, 11.45, 14.1, 0.29, 5, { pace: 1.22 });
  run(out, tier, 'courses', -4.51, 0.73, 11.07, 13.87, 0.2, 8, { pace: 1.05 });
  run(out, tier, 'treads', -2.8, 1.09, 12.01, 13.72, 0.4, 15, { pace: 1.17 });
  run(out, tier, 'courses', -0.26, 1.03, -12.85, -10.35, 0.62, 19, { pace: 1.25 });
}

function eastSupport(out, tier) {
  for (const [i, [z0, z1]] of [
    [-13.37, -9.01],
    [-8.53, -3.72],
    [-3.31, 4.34],
    [4.63, 9.02],
    [9.23, 13.36],
  ].entries()) {
    const center = (z0 + z1) / 2;
    const g = grade(3.54, center);
    const cap = g + 0.79 + (i % 3) * 0.15;
    run(out, tier, 'courses', 3.48, 1.2, z0, z1, 0, 26 + i, {
      base: g - 0.36,
      cap: tier === 0 ? cap : g + 0.22,
      pace: 1.44,
    });
    if (tier > 0)
      run(out, tier, 'courses', 3.33, 1.16, z0 + 0.03, z1 - 0.11, 0, 37 + i, {
        base: g + 0.19,
        cap,
        pace: 1.54,
      });
    if (i === 0 || i === 3 || i === 4)
      run(out, tier, 'courses', 3.18, 1.06, z0 + 0.38, z1 - 0.42, 0, 43 + i, {
        base: cap - 0.04,
        cap: cap + 0.3,
        pace: 1.61,
      });
  }
  for (const [i, [x, w, z0, z1, h]] of [
    [2.17, 1.29, -13.55, -11.84, 0.8],
    [0.98, 1.06, -13.52, -12.06, 0.49],
    [2.2, 1.25, 11.16, 13.68, 1.03],
    [0.9, 1.31, 11.61, 13.63, 0.72],
    [-0.36, 1.43, 11.91, 13.6, 0.62],
  ].entries())
    run(out, tier, 'courses', x, w, z0, z1, h, 51 + i, { pace: 1.05 });
}

const fragments = [
  [1.26, -10.76, 1.43, 1.04, 0.49],
  [2.05, -7.48, 1.47, 1.46, 0.57],
  [1.35, -4.91, 1.28, 1.27, 0.47],
  [0.44, -2.41, 1.35, 1.53, 0.64],
  [1.59, 0.22, 1.26, 1.47, 0.45],
  [2.11, 4.49, 1.15, 1.07, 0.48],
  [1.32, 8.9, 1.49, 1.78, 0.67],
  [0.34, 9.97, 1.38, 1.53, 0.85],
  [3.84, 13.26, 1.23, 1.53, 0.85],
  [3.74, -12.81, 1.07, 1.48, 0.61],
];

function brokenCrown(out, tier) {
  for (const [i, [x, z, w, d, h]] of fragments.entries()) {
    if (tier === 0 && i % 2 !== 0) continue;
    const y = grade(x, z);
    stone(
      out,
      'courses',
      x,
      z,
      w,
      d,
      y - 0.21,
      y + h,
      i + 76,
      weathered[i % 5],
      tier >= 2 ? 0.19 : 0,
    );
    if (tier === 3 && i % 3 !== 0) {
      const a = x + 0.68,
        b = z + 0.49,
        floor = grade(a, b);
      stone(
        out,
        'courses',
        a,
        b,
        w * 0.52,
        d * 0.57,
        floor - 0.12,
        floor + h * 0.46,
        i + 91,
        weathered[(i + 2) % 5],
        0.17,
      );
    }
  }
}

function build(out, tier) {
  steppedFront(out, tier);
  eastSupport(out, tier);
  brokenCrown(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

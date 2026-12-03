/** Building E, with its open inner court, west propylon remnants and low shrine walls. */
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block, course, drum } = fitRuinMasonry(site);
const lowWalls = [
  {
    from: -11.21,
    to: 10.8,
    at: -8.3,
    width: 0.96,
    high: 0.32,
    seed: 123,
    gaps: [
      [-2.33, -0.84],
      [4.8, 6.12],
    ],
  },
  {
    from: -8.48,
    to: 8.5,
    at: 10.79,
    width: 0.93,
    high: 0.48,
    direction: 'south',
    seed: 148,
    gaps: [[1.65, 3.09]],
  },
  { from: -10.95, to: 10.72, at: 7.93, width: 1.06, high: 0.48, seed: 157, gaps: [[-7.15, -6.06]] },
  { from: -11.05, to: 7.5, at: 5.73, width: 0.92, high: 0.47, seed: 162, gaps: [[-1.16, 0.26]] },
  { from: -8.06, to: -3.58, at: -11.12, width: 0.77, high: 0.27, direction: 'south', seed: 173 },
  { from: 4.18, to: 7.85, at: -11.14, width: 0.88, high: 0.4, direction: 'south', seed: 178 },
  {
    from: -10.85,
    to: 6.23,
    at: -4.65,
    width: 0.73,
    high: 0.28,
    seed: 186,
    gaps: [
      [-7.89, -6.31],
      [0.41, 2.04],
    ],
  },
  {
    from: -4.42,
    to: 5.44,
    at: 7.81,
    width: 0.64,
    high: 0.24,
    direction: 'south',
    seed: 199,
    gaps: [
      [-1.67, -0.79],
      [3.12, 4.36],
    ],
  },
  { from: -8.15, to: -4.42, at: -6.68, width: 0.66, high: 0.43, direction: 'south', seed: 209 },
  { from: -10.69, to: -7.41, at: -6.45, width: 0.57, high: 0.18, role: 'dressed', seed: 228 },
  { from: -5.21, to: 6.99, at: 7.65, width: 0.71, high: 0.27, seed: 239, gaps: [[-1.82, -0.15]] },
];
const remnants = [
  { x: -10.71, z: -4.27, w: 0.63, d: 0.587, high: 1.82, angle: -0.04, tilt: -0.052 },
  { x: -10.76, z: -4.25, w: 1.08, d: 0.97, low: -0.15, high: 0.25, angle: 0.015 },
  { x: 2.45, z: 7.89, w: 1.19, d: 1.2, low: 0.3, high: 0.92, angle: -0.08, tilt: -0.039 },
  { x: 3.63, z: 7.88, w: 1.15, d: 0.91, low: 0.35, high: 0.73, angle: 0.08, tilt: 0.055 },
  { x: -4.49, z: 6.18, w: 0.92, d: 0.61, low: 0.09, high: 0.62, angle: -0.13 },
  { x: -10.35, z: 6.15, w: 0.71, d: 0.63, high: 0.73, angle: -0.39, tilt: 0.08 },
  { x: 8.32, z: -5.37, w: 1.11, d: 0.88, high: 0.61, angle: -0.29, tilt: 0.07 },
  { x: 8.52, z: 4.74, w: 1.22, d: 0.99, high: 0.44, angle: 0.22 },
  { x: 0.32, z: 5.11, w: 0.63, d: 0.73, high: 0.36, angle: -0.19 },
  { x: -9.33, z: -1.81, w: 0.54, d: 0.42, high: 0.17, angle: 0.26 },
  { x: 0.81, z: -3.12, w: 0.59, d: 0.32, high: 0.19, angle: 0.32 },
  { x: 6.72, z: 6.65, w: 0.44, d: 0.45, high: 0.14, angle: -0.34 },
];

function build(out, tier) {
  for (const wall of lowWalls) course(out, tier, wall);
  course(out, tier, {
    from: -3.86,
    to: 5.1,
    at: -10.1,
    width: 0.68,
    high: 0.132,
    direction: 'south',
    role: 'dressed',
    seed: 251,
  });
  for (const [i, fragment] of remnants.slice(0, [5, 8, 12, 12][tier]).entries())
    block(out, tier, i === 1 ? 'dressed' : 'exposed', fragment, 450 + i);
  const drumSites = [
    [-10.85, -1.22, 0.32, 0.45],
    [-11.03, 1.06, 0.37, 0.52],
    [-11.14, 3.23, 0.38, 0.57],
    [-10.98, 5.08, 0.45, 0.65],
    [8.19, -6.38, 0.39, 0.42],
    [7.52, 3.91, 0.24, 0.47],
  ];
  for (const [i, [x, z, r, h]] of drumSites.slice(0, tier < 2 ? 4 : 6).entries())
    drum(out, tier, x, z, r, h, 488 + i, i !== 3);
  const n = tier < 2 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const z = -8.11 + ((i + 0.5) * 1.65) / n;
    block(
      out,
      tier,
      'dressed',
      { x: -8.15, z, w: 2.54, d: 1.65 / n - 0.025, high: 0.095 },
      520 + i,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

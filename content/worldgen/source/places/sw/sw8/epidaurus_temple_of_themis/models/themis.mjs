/** Low, partially buried limestone foundations of the mapped Temple of Themis. */
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block, course } = fitRuinMasonry(site);

const beds = [
  {
    from: -3.49,
    to: 0.67,
    at: 1.94,
    width: 0.64,
    high: 0.11,
    low: -0.16,
    seed: 62,
    role: 'dressed',
  },
  { from: 0.76, to: 2.46, at: 1.91, width: 0.68, high: 0.075, low: -0.13, seed: 97 },
  { from: -0.84, to: 1.25, at: -1.85, width: 0.57, high: 0.125, low: -0.18, seed: 114 },
  {
    from: -0.85,
    to: 1.49,
    at: -3.01,
    width: 0.54,
    high: 0.1,
    low: -0.12,
    direction: 'south',
    seed: 128,
  },
];

const slabs = [
  { role: 'dressed', x: 3.35, z: 0.17, w: 0.63, d: 2.13, low: -0.1, high: 0.21, angle: -0.021 },
  { role: 'dressed', x: 3.07, z: 0.17, w: 0.24, d: 2.02, low: -0.08, high: 0.285, angle: -0.021 },
  { role: 'exposed', x: 0.14, z: -0.72, w: 0.66, d: 1.67, high: 0.16, angle: -0.045 },
  { role: 'exposed', x: -0.43, z: -0.69, w: 0.49, d: 1.55, high: 0.195, angle: 0.012 },
  { role: 'dressed', x: -0.69, z: 0.69, w: 0.91, d: 0.84, high: 0.39, angle: -0.41, tilt: -0.09 },
  { role: 'dressed', x: 1.84, z: 0.14, w: 0.52, d: 0.82, high: 0.28, angle: 0.075 },
  { role: 'exposed', x: -1.85, z: 0.84, w: 0.7, d: 0.89, high: 0.21, angle: -0.38 },
  { role: 'exposed', x: -2.82, z: -0.78, w: 0.47, d: 0.86, high: 0.18, angle: -0.16 },
  { role: 'exposed', x: -2.98, z: -1.62, w: 0.51, d: 0.73, high: 0.25, angle: -0.02 },
  { role: 'exposed', x: -0.85, z: -1.72, w: 0.74, d: 0.6, high: 0.21, angle: 0.027 },
  { role: 'exposed', x: 2.76, z: 1.59, w: 0.46, d: 0.76, high: 0.14, angle: -0.18 },
  { role: 'exposed', x: 2.96, z: 0.99, w: 0.51, d: 0.55, high: 0.18, angle: 0.39 },
];

const fragments = [
  [0.47, 0.58, 0.65, 0.62, 0.1, 0.11],
  [0.88, -0.28, 0.48, 0.54, 0.11, -0.02],
  [1.04, -0.9, 0.62, 0.53, 0.12, 0.07],
  [1.37, -1.47, 0.65, 0.49, 0.19, -0.33],
  [1.9, -1.32, 0.41, 0.31, 0.12, -0.14],
  [2.14, -0.71, 0.45, 0.38, 0.16, 0.23],
  [2.34, 0.81, 0.71, 0.35, 0.11, 0.05],
  [1.93, 1.78, 0.43, 0.64, 0.11, -0.3],
  [2.69, 0.42, 0.3, 0.38, 0.11, -0.28],
  [-1.77, 0.23, 0.45, 0.46, 0.13, -0.38],
  [-1.59, -0.36, 0.5, 0.63, 0.15, 0.09],
  [-1.24, -0.44, 0.42, 0.72, 0.16, -0.16],
  [-2.24, -0.48, 0.45, 0.72, 0.07, -0.09],
  [-2.68, 0.55, 0.43, 0.55, 0.085, 0.34],
  [-3.26, 1.28, 0.38, 0.61, 0.12, -0.18],
  [-3.49, -1.29, 0.44, 0.67, 0.14, -0.35],
  [-3.38, -0.78, 0.38, 0.44, 0.09, 0.21],
  [-0.08, 1.02, 0.41, 0.64, 0.11, -0.04],
  [-0.32, 0.58, 0.33, 0.38, 0.09, 0.13],
  [1.25, 1.22, 0.67, 0.39, 0.13, -0.18],
  [3.39, 1.6, 0.41, 0.62, 0.14, 0.24],
];

function build(out, tier) {
  for (const bed of beds) course(out, tier, bed);
  for (const [i, { role, ...body }] of slabs.slice(0, [6, 9, 12, 12][tier]).entries()) {
    block(out, tier, role, body, 331 + i * 19);
  }
  for (const [i, [x, z, w, d, high, angle]] of fragments.slice(0, [2, 8, 15, 21][tier]).entries()) {
    block(
      out,
      tier,
      i % 5 === 0 ? 'dressed' : 'exposed',
      { x, z, w, d, low: -0.11, high, angle },
      640 + i * 11,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

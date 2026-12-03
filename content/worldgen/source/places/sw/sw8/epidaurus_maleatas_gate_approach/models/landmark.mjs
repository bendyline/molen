/** The low interior stone flight and weathered bed fragments between the court and gate. */
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block } = fitRuinMasonry(site);
const treads = [
  { x: -3.21, z: 0.06, w: 0.68, d: 1.5, high: 0.115, angle: 0.024 },
  { x: -2.48, z: 0.02, w: 0.75, d: 1.76, high: 0.195, angle: -0.017 },
  { x: -1.68, z: 0.04, w: 0.82, d: 1.72, high: 0.204, angle: 0.034 },
  { x: -0.73, z: -0.03, w: 0.91, d: 1.68, high: 0.21, angle: -0.052 },
  { x: 0.32, z: 0.04, w: 0.87, d: 1.72, high: 0.237, angle: 0.03 },
  { x: 1.27, z: -0.04, w: 0.83, d: 1.73, high: 0.27, angle: -0.033 },
  { x: 2.21, z: 0.03, w: 0.93, d: 1.81, high: 0.29, angle: 0.014 },
  { x: 3.19, z: 0.04, w: 0.93, d: 1.8, high: 0.29, angle: -0.038 },
];
const fragments = [
  { x: -3.48, z: 0.92, w: 0.43, d: 0.34, high: 0.17, angle: 0.13 },
  { x: -2.19, z: 1.01, w: 0.56, d: 0.31, high: 0.21, angle: -0.1 },
  { x: -1.0, z: -0.96, w: 0.72, d: 0.37, high: 0.11, angle: -0.03 },
  { x: 0.13, z: 0.97, w: 0.62, d: 0.36, high: 0.19, angle: 0.08 },
  { x: 1.62, z: 0.96, w: 0.44, d: 0.41, high: 0.18, angle: -0.08 },
  { x: 2.59, z: -0.9, w: 0.52, d: 0.43, high: 0.13, angle: 0.06 },
  { x: 3.49, z: -0.94, w: 0.43, d: 0.4, high: 0.19, angle: -0.12 },
];
const wornTreads = new Set([2, 4]);

function build(out, tier) {
  for (const [i, tread] of treads.entries()) {
    const seed = 110 + i * 17;
    const worn = wornTreads.has(i);
    // Two separate blocks maintain the worn joint at close range.
    if (tier >= 2 && i % 3 !== 0) {
      const split = 0.49 + (i % 4) * 0.065;
      const a = tread.d * split,
        b = tread.d - a;
      block(
        out,
        tier,
        'dressed',
        { ...tread, z: tread.z - b * 0.5 - 0.017, d: a - 0.042, tilt: 0.021 },
        seed,
      );
      block(
        out,
        tier,
        worn ? 'exposed' : 'dressed',
        {
          ...tread,
          z: tread.z + a * 0.5 + 0.017,
          d: b - 0.042,
          high: tread.high - 0.035,
          tilt: -0.034,
        },
        seed + 1,
      );
    } else {
      block(out, tier, worn ? 'exposed' : 'dressed', { ...tread, tilt: 0.018 }, seed);
    }
  }
  for (const [i, stone] of fragments.entries()) {
    if (tier === 0 && i % 2 !== 0) continue;
    block(out, tier, 'exposed', { ...stone, low: -0.15, tilt: 0.038 }, 720 + i * 11);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

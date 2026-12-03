/** The surviving podium, exposed cella beds and east ramp of the Temple of Artemis. */
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block, course } = fitRuinMasonry(site);
const beds = [
  { from: -6.5, to: 4.68, at: -4.18, width: 0.87, high: 0.27, seed: 42, gaps: [[-2.94, -1.62]] },
  {
    from: -6.5,
    to: 4.84,
    at: 4.16,
    width: 1.01,
    high: 0.19,
    seed: 15,
    gaps: [
      [-4.79, -3.56],
      [0.14, 0.98],
    ],
  },
  { from: -3.73, to: 3.5, at: -6.52, width: 0.83, high: 0.29, direction: 'south', seed: 53 },
  {
    from: -4.49,
    to: 3.07,
    at: -2.78,
    width: 0.56,
    high: 0.2,
    role: 'dressed',
    seed: 71,
    gaps: [[-1.99, -0.87]],
  },
  {
    from: -5.23,
    to: 2.97,
    at: 2.83,
    width: 0.54,
    high: 0.2,
    role: 'dressed',
    seed: 78,
    gaps: [
      [-4.21, -3.15],
      [0.78, 1.72],
    ],
  },
  { from: -2.46, to: 2.46, at: -3.9, width: 0.6, high: 0.18, direction: 'south', seed: 93 },
  {
    from: -4.18,
    to: 4.13,
    at: 4.89,
    width: 0.6,
    high: 0.2,
    direction: 'south',
    role: 'dressed',
    seed: 137,
  },
  {
    from: -3.18,
    to: 3.11,
    at: 5.46,
    width: 0.52,
    high: 0.12,
    direction: 'south',
    role: 'dressed',
    seed: 139,
  },
];
const fragments = [
  { x: 4.06, z: -3.35, w: 1.03, d: 0.82, high: 0.56, angle: -0.16, tilt: -0.07 },
  { x: -3.95, z: 3.52, w: 1.0, d: 0.78, high: 0.33, angle: 0.21 },
  { x: 6.02, z: 3.85, w: 1.31, d: 1.06, high: 0.3, angle: 0.11, tilt: -0.12 },
  { x: 3.41, z: 3.1, w: 0.66, d: 0.66, high: 0.64, angle: 0.16, tilt: 0.05 },
  { x: -2.62, z: -3.66, w: 0.61, d: 0.68, high: 0.32, angle: -0.23 },
  { x: -5.48, z: 1.46, w: 0.51, d: 0.41, high: 0.21, angle: 0.35 },
  { x: -2.9, z: 0.95, w: 0.38, d: 0.31, high: 0.13, angle: -0.2 },
  { x: 0.76, z: -4.73, w: 0.56, d: 0.42, high: 0.23, angle: 0.27 },
  { x: 5.63, z: -3.45, w: 0.51, d: 0.44, high: 0.19, angle: 0.15 },
];

function build(out, tier) {
  for (const bed of beds) course(out, tier, bed);
  // Preserve the open spaces between the extant broad paving stones and the low east sill.
  const stones = tier === 0 ? 2 : tier === 1 ? 4 : 6;
  for (let i = 0; i < stones; i++) {
    const span = 4.31 / stones;
    block(
      out,
      tier,
      'dressed',
      {
        x: 6.24 + Math.cos(i * 2.28) * 0.17,
        z: -2.18 + (i + 0.5) * span,
        w: 1.02 + 0.13 * Math.sin(i * 2.13),
        d: span - 0.09,
        high: 0.085 + i * 0.008,
        angle: Math.sin(i * 2.4) * 0.045,
        tilt: Math.cos(i * 1.7) * 0.027,
      },
      213 + i,
    );
  }
  const floorCount = tier < 2 ? 2 : 5;
  for (let i = 0; i < floorCount; i++) {
    const z = -1.75 + ((i + 0.5) * 3.4) / floorCount;
    block(
      out,
      tier,
      'dressed',
      {
        x: 1.68 + Math.sin(i * 2.13) * 0.13,
        z,
        w: 2.02 + 0.19 * Math.cos(i * 1.9),
        d: 3.4 / floorCount - 0.08,
        high: 0.09 + ((i * 3) % 4) * 0.015,
        angle: Math.sin(i * 1.97) * 0.037,
        tilt: Math.cos(i * 1.29) * 0.025,
      },
      316 + i,
    );
  }
  fragments.slice(0, [4, 6, 9, 9][tier]).forEach((stone, i) => {
    block(out, tier, 'exposed', stone, 413 + i);
  });
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

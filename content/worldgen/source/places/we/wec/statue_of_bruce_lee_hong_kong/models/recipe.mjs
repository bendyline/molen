// Statue of Bruce Lee (Hong Kong): The bronze Bruce Lee on the Avenue of Stars: a bare-chested martial artist in a wide low stance, one hand reaching out and the other on guard, standing in a shallow square pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_bruce_lee_hong_kong',
  title: 'Statue of Bruce Lee (Hong Kong)',
  anchor: [114.1763948,22.2955503],
  heading: 0,
  description: 'The bronze Bruce Lee on the Avenue of Stars: a bare-chested martial artist in a wide low stance, one hand reaching out and the other on guard, standing in a shallow square pool.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  masses: [],
  tone: { base: '5a5e60', trim: '48524c', glass: '3c6a80' },
  mat: { base: 'stone_granite', trim: 'metal_copper' },
  parts: [
    { t: 'box', at: [0,0,0], size: [2.8,0.32,2.8], color: '55595b', slot: 'base' },
    { t: 'box', at: [0,0.3,0], size: [2.45,0.05,2.45], color: '3c6a80', slot: 'trim' },
    { t: 'box', at: [0,0.32,0], size: [2.1,0.12,0.75], color: '444a48', slot: 'base' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0.44,
      h: 2.15,
      tall: 0.94,
      shapes: [
        { limb: [[0.07,0.48,0,0.078],[0.035,0.5650000000000001,0.005,0.074],[0,0.66,0.01,0.095]], k: 0.03, color: '48524c' },
        { ball: [0,0.6950000000000001,0.01], r: [0.135,0.085,0.072], k: 0.03, color: '48524c' },
        { ball: [0.048,0.7080000000000001,0.052000000000000005], r: [0.052,0.04,0.035], k: 0.01, color: '48524c' },
        { ball: [-0.048,0.7080000000000001,0.052000000000000005], r: [0.052,0.04,0.035], k: 0.01, color: '48524c' },
        { limb: [[0.15,0.7350000000000001,0,0.042],[-0.15,0.7350000000000001,0,0.042]], k: 0.025, color: '48524c' },
        { limb: [[0,0.75,0.01,0.036],[-0.02,0.8,0.02,0.03]], k: 0.012, color: '48524c' },
        { ball: [-0.035,0.87,0.035], r: [0.052,0.068,0.058], k: 0.01, color: '48524c' },
        { ball: [-0.035,0.898,0.021000000000000005], r: [0.064,0.055,0.064], k: 0.008, color: '303835' },
        { ball: [-0.035,0.862,0.091], r: 0.012, k: 0.008, color: '48524c' },
        { ball: [-0.05600000000000001,0.878,0.087], r: 0.008, k: 0.001, color: '303835' },
        { ball: [-0.014000000000000002,0.878,0.087], r: 0.008, k: 0.001, color: '303835' },
        { ball: [-0.035,0.838,0.085], r: [0.017,0.005,0.008], k: 0.001, color: '303835' },
        {
          limb: [[-0.08,0.9,0.07,0.018],[-0.035,0.915,0.082,0.02],[0.009999999999999995,0.898,0.065,0.018]],
          k: 0.006,
          color: '303835'
        },
        {
          limb: [[-0.085,0.89,0.030000000000000002,0.022],[-0.08750000000000001,0.835,0.015000000000000003,0.016]],
          k: 0.006,
          color: '303835'
        },
        {
          limb: [[0.015,0.89,0.030000000000000002,0.022],[0.0175,0.835,0.015000000000000003,0.016]],
          k: 0.006,
          color: '303835'
        },
        { limb: [[0.15,0.7350000000000001,0,0.052],[0.27,0.64,0.05,0.033]], k: 0.012, color: '48524c' },
        { limb: [[0.27,0.64,0.05,0.035],[0.14,0.72,0.17,0.021]], k: 0.008, color: '48524c' },
        { limb: [[0.14,0.72,0.17,0.018],[0.09,0.77,0.18,0.024]], k: 0.006, color: '48524c' },
        { limb: [[-0.15,0.7350000000000001,0,0.052],[-0.27,0.62,0.03,0.033]], k: 0.012, color: '48524c' },
        { limb: [[-0.27,0.62,0.03,0.035],[-0.42,0.6,0.16,0.021]], k: 0.008, color: '48524c' },
        { limb: [[-0.42,0.6,0.16,0.018],[-0.47,0.6,0.2,0.024]], k: 0.006, color: '48524c' },
        { ball: [0.07,0.45,0], r: [0.105,0.075,0.075], k: 0.02, color: '3d4742' },
        { ball: [0.07,0.502,0], r: [0.085,0.022,0.068], color: '303835', k: 0.004 },
        { limb: [[0.115,0.44,0,0.082],[0.3,0.3,0.09,0.064]], k: 0.02, color: '3d4742' },
        {
          limb: [[0.3,0.3,0.09,0.062],[0.28,0.185,0.034999999999999996,0.056],[0.26,0.07,-0.02,0.027]],
          k: 0.012,
          color: '3d4742'
        },
        { limb: [[0.26,0.035,-0.02,0.027],[0.32,0.015,0.08,0.022]], k: 0.008, color: '303835' },
        { limb: [[0.02500000000000001,0.44,0,0.082],[-0.21,0.27,0.03,0.064]], k: 0.02, color: '3d4742' },
        {
          limb: [[-0.21,0.27,0.03,0.062],[-0.315,0.17250000000000001,0.03,0.056],[-0.42,0.075,0.03,0.027]],
          k: 0.012,
          color: '3d4742'
        },
        { limb: [[-0.42,0.039999999999999994,0.03,0.027],[-0.49,0.015,0.11,0.022]], k: 0.008, color: '303835' }
      ],
      detail: 3
    }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

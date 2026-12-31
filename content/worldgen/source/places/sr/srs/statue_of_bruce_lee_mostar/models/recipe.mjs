// Statue of Bruce Lee, Mostar: The life-size Bruce Lee in the city park of Mostar: a bare-chested figure in a ready stance with a nunchaku, on a low stone pedestal. No photograph of the statue was at hand.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_bruce_lee_mostar',
  title: 'Statue of Bruce Lee, Mostar',
  anchor: [17.80439763,43.3428539],
  heading: 0,
  description: 'The life-size Bruce Lee in the city park of Mostar: a bare-chested figure in a ready stance with a nunchaku, on a low stone pedestal. No photograph of the statue was at hand.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  masses: [],
  tone: { base: 'a8a296', trim: '80663a' },
  mat: { base: 'stone_granite', trim: 'metal_copper' },
  parts: [
    { t: 'box', at: [0,0,0], size: [1.6,0.14,1.6], color: '8f897e', slot: 'base' },
    { t: 'box', at: [0,0.14,0], size: [1.05,0.68,1.05], color: 'b4ada0', slot: 'trim' },
    { t: 'box', at: [0,0.82,0], size: [1.18,0.1,1.18], color: 'c0b9ab', slot: 'trim' },
    { t: 'box', at: [0,0.36,0.535], size: [0.58,0.26,0.03], color: '6e5832', slot: 'trim', near: 1 },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0.92,
      h: 1.68,
      tall: 0.975,
      shapes: [
        { limb: [[0,0.51,0,0.078],[0,0.595,0.005,0.074],[0,0.69,0.01,0.095]], k: 0.03, color: '80663a' },
        { ball: [0,0.725,0.01], r: [0.135,0.085,0.072], k: 0.03, color: '80663a' },
        { ball: [0.048,0.738,0.052000000000000005], r: [0.052,0.04,0.035], k: 0.01, color: '80663a' },
        { ball: [-0.048,0.738,0.052000000000000005], r: [0.052,0.04,0.035], k: 0.01, color: '80663a' },
        { limb: [[0.15,0.765,0,0.042],[-0.15,0.765,0,0.042]], k: 0.025, color: '80663a' },
        { limb: [[0,0.78,0.01,0.036],[0,0.83,0.015,0.03]], k: 0.012, color: '80663a' },
        { ball: [0,0.905,0.025], r: [0.052,0.068,0.058], k: 0.01, color: '80663a' },
        { ball: [0,0.933,0.011000000000000001], r: [0.064,0.055,0.064], k: 0.008, color: '3d3424' },
        { ball: [0,0.897,0.081], r: 0.012, k: 0.008, color: '80663a' },
        { ball: [-0.021,0.913,0.077], r: 0.008, k: 0.001, color: '3d3424' },
        { ball: [0.021,0.913,0.077], r: 0.008, k: 0.001, color: '3d3424' },
        { ball: [0,0.873,0.07500000000000001], r: [0.017,0.005,0.008], k: 0.001, color: '3d3424' },
        {
          limb: [[-0.045,0.935,0.060000000000000005,0.018],[0,0.9500000000000001,0.07200000000000001,0.02],[0.045,0.933,0.055,0.018]],
          k: 0.006,
          color: '3d3424'
        },
        {
          limb: [[-0.05,0.925,0.02,0.022],[-0.052500000000000005,0.87,0.005000000000000001,0.016]],
          k: 0.006,
          color: '3d3424'
        },
        { limb: [[0.05,0.925,0.02,0.022],[0.052500000000000005,0.87,0.005000000000000001,0.016]], k: 0.006, color: '3d3424' },
        { limb: [[0.15,0.765,0,0.052],[0.2,0.62,-0.01,0.033]], k: 0.012, color: '80663a' },
        { limb: [[0.2,0.62,-0.01,0.035],[0.17,0.62,0.12,0.021]], k: 0.008, color: '80663a' },
        { limb: [[0.17,0.62,0.12,0.018],[0.14,0.63,0.15,0.024]], k: 0.006, color: '80663a' },
        { limb: [[-0.15,0.765,0,0.052],[-0.21,0.67,0.08,0.033]], k: 0.012, color: '80663a' },
        { limb: [[-0.21,0.67,0.08,0.035],[-0.14,0.73,0.23,0.021]], k: 0.008, color: '80663a' },
        { limb: [[-0.14,0.73,0.23,0.018],[-0.11,0.75,0.26,0.024]], k: 0.006, color: '80663a' },
        { ball: [0,0.48,0], r: [0.105,0.075,0.075], k: 0.02, color: '6e5832' },
        { ball: [0,0.532,0], r: [0.085,0.022,0.068], color: '3d3424', k: 0.004 },
        { limb: [[0.045,0.47,0,0.082],[0.15,0.28,0.07,0.064]], k: 0.02, color: '6e5832' },
        {
          limb: [[0.15,0.28,0.07,0.062],[0.16999999999999998,0.17250000000000001,0.05500000000000001,0.056],[0.19,0.065,0.04,0.027]],
          k: 0.012,
          color: '6e5832'
        },
        { limb: [[0.19,0.03,0.04,0.027],[0.23,0.015,0.13,0.022]], k: 0.008, color: '3d3424' },
        { limb: [[-0.045,0.47,0,0.082],[-0.14,0.28,0.02,0.064]], k: 0.02, color: '6e5832' },
        {
          limb: [[-0.14,0.28,0.02,0.062],[-0.165,0.17250000000000001,-0.025,0.056],[-0.19,0.065,-0.07,0.027]],
          k: 0.012,
          color: '6e5832'
        },
        { limb: [[-0.19,0.03,-0.07,0.027],[-0.25,0.015,0,0.022]], k: 0.008, color: '3d3424' },
        { limb: [[-0.105,0.69,0.27,0.011],[-0.12,0.84,0.25,0.011]], k: 0.002, color: '2f2a20' },
        { limb: [[-0.105,0.69,0.27,0.005],[-0.02,0.62,0.19,0.005],[0.09,0.64,0.14,0.005]], k: 0.002, color: '4a443a' },
        { limb: [[0.09,0.64,0.14,0.011],[0.19,0.66,0.03,0.011]], k: 0.002, color: '2f2a20' }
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

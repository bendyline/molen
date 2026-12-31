// Statue of Shakira: The bronze of Shakira on the Barranquilla riverfront: a golden dancing figure with long curls, both arms raised over her head, in a dark red top and wrapped skirt with a flowing silver hem.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_shakira',
  title: 'Statue of Shakira',
  anchor: [-74.7820292,11.0099751],
  heading: 0,
  description: 'The bronze of Shakira on the Barranquilla riverfront: a golden dancing figure with long curls, both arms raised over her head, in a dark red top and wrapped skirt with a flowing silver hem.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  masses: [],
  tone: { base: '9b958a', trim: 'b08c34' },
  mat: { base: 'stone_granite', trim: 'metal_painted' },
  parts: [
    { t: 'turned', at: [0,0], n: 20, slot: 'base', layers: [[0,1.55],[0.12,1.5]] },
    {
      t: 'sculpt',
      at: [0.3,0],
      y: 0.1,
      h: 6.45,
      tall: 1,
      shapes: [
        { limb: [[-0.055,0.47,0,0.052],[-0.03,0.26,0.012,0.033],[-0.012,0.045,0,0.018]], k: 0.012, color: 'b08c34' },
        { limb: [[0.025,0.47,0.01,0.05],[0.055,0.265,0.05,0.032],[0.045,0.045,0.025,0.018]], k: 0.012, color: 'b08c34' },
        { limb: [[-0.012,0.022,-0.005,0.018],[-0.02,0.013,0.055,0.013]], k: 0.008, color: 'b08c34' },
        { limb: [[0.045,0.022,0.02,0.018],[0.055,0.013,0.08,0.013]], k: 0.008, color: 'b08c34' },
        { ball: [-0.025,0.49,0], r: [0.084,0.058,0.055], k: 0.025, color: 'b08c34' },
        { limb: [[-0.02,0.5,0,0.055],[0.005,0.585,0.006,0.037],[0.008,0.66,0.004,0.052]], k: 0.025, color: 'b08c34' },
        { ball: [0.008,0.69,0], r: [0.068,0.062,0.046], k: 0.02, color: 'b08c34' },
        { ball: [0.036,0.69,0.035], r: 0.028, k: 0.008, color: '7e3f38' },
        { ball: [-0.022,0.69,0.035], r: 0.028, k: 0.008, color: '7e3f38' },
        { limb: [[-0.055,0.675,0.015,0.012],[0.008,0.67,0.047,0.012],[0.068,0.675,0.015,0.012]], k: 0.006, color: '7e3f38' },
        { limb: [[0.008,0.73,0,0.022],[0,0.79,0.008,0.02]], k: 0.012, color: 'b08c34' },
        { ball: [-0.008,0.825,0.022], r: [0.038,0.05,0.042], k: 0.008, color: 'b08c34' },
        { ball: [-0.022,0.833,0.061], r: 0.007, k: 0.001, color: '5c471c' },
        { ball: [0.008,0.833,0.061], r: 0.007, k: 0.001, color: '5c471c' },
        { ball: [-0.007,0.803,0.058], r: [0.014,0.006,0.008], k: 0.001, color: '8a4a34' },
        { ball: [-0.008,0.862,-0.008], r: [0.062,0.035,0.055], k: 0.008, color: '9d8440' },
        { ball: [-0.058,0.845,0], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [-0.07600000000000001,0.805,-0.005], r: 0.033, k: 0.006, color: '9d8440' },
        { ball: [-0.07,0.765,-0.012], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [-0.093,0.735,-0.012], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [-0.07800000000000001,0.695,-0.022], r: 0.027, k: 0.006, color: '9d8440' },
        { ball: [-0.093,0.66,-0.02], r: 0.02, k: 0.006, color: '9d8440' },
        { ball: [0.042,0.845,0], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [0.060000000000000005,0.805,-0.005], r: 0.033, k: 0.006, color: '9d8440' },
        { ball: [0.054,0.765,-0.012], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [0.07700000000000001,0.735,-0.012], r: 0.03, k: 0.006, color: '9d8440' },
        { ball: [0.062000000000000006,0.695,-0.022], r: 0.027, k: 0.006, color: '9d8440' },
        { ball: [0.07700000000000001,0.66,-0.02], r: 0.02, k: 0.006, color: '9d8440' },
        { limb: [[-0.008,0.84,-0.04,0.045],[-0.01,0.73,-0.055,0.058],[-0.02,0.64,-0.05,0.04]], k: 0.02, color: '9d8440' },
        {
          limb: [[0.068,0.718,0,0.026],[0.122,0.85,-0.005,0.018],[0.045,0.965,0.02,0.012],[0.02,1,0.03,0.014]],
          k: 0.008,
          color: 'b08c34'
        },
        {
          limb: [[-0.055,0.722,-0.01,0.026],[-0.095,0.875,-0.035,0.018],[-0.02,0.962,-0.005,0.012],[0.01,0.99,0.015,0.014]],
          k: 0.008,
          color: 'b08c34'
        },
        { ball: [-0.025,0.475,0.004], r: [0.095,0.05,0.068], color: '7e3f38', k: 0.012 },
        { limb: [[0.05,0.49,0.04,0.022],[-0.04,0.42,0.06,0.034],[-0.095,0.34,0.03,0.032]], k: 0.02, color: '7e3f38' },
        { limb: [[-0.085,0.46,-0.01,0.045],[-0.1,0.3,-0.03,0.042],[-0.13,0.19,-0.04,0.03]], k: 0.03, color: '7e3f38' },
        { limb: [[-0.02,0.45,-0.05,0.05],[-0.07,0.28,-0.07,0.042]], k: 0.03, color: '7e3f38' },
        { ball: [-0.14,0.14,-0.04], r: [0.085,0.13,0.04], turn: [0,0,-40], color: 'b4b8be', k: 0.02 },
        { ball: [-0.2,0.055,-0.035], r: [0.15,0.05,0.075], turn: [0,0,-8], color: 'b4b8be', k: 0.03 },
        {
          limb: [[-0.08,0.26,-0.03,0.02],[-0.19,0.16,-0.01,0.018],[-0.28,0.09,0.02,0.016],[-0.35,0.11,0.02,0.009]],
          k: 0.01,
          color: 'd2d5da'
        },
        {
          limb: [[-0.09,0.16,-0.01,0.014],[-0.17,0.05,0.035,0.018],[-0.27,0.022,0.035,0.016],[-0.34,0.035,0.02,0.008]],
          k: 0.01,
          color: 'd2d5da'
        },
        { limb: [[-0.06,0.2,-0.08,0.018],[-0.11,0.05,-0.1,0.022],[-0.22,0.02,-0.09,0.012]], k: 0.012, color: '969aa2' }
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

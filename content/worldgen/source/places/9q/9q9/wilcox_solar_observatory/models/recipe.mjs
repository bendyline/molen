// Wilcox Solar Observatory: Wilcox Solar Observatory: a white tent-like building with steeply sloping walls up to a small silver dome, a dark triangular entrance and a timber deck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wilcox_solar_observatory',
  title: 'Wilcox Solar Observatory',
  anchor: [-122.16775596,37.4093588],
  heading: 13,
  description: 'Wilcox Solar Observatory: a white tent-like building with steeply sloping walls up to a small silver dome, a dark triangular entrance and a timber deck.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e8e2' },
  mat: { wall: 'stucco' },
  masses: [],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e8e2',
      faces: [
        [[3.2,0,8.1],[8.2,0,-4.3],[0.5640000000000001,8.4,-2.8890000000000002],[-0.2859999999999999,8.4,-0.7810000000000001]],
        [[8.2,0,-4.3],[-0.7,0,-2.7],[-0.949,8.4,-2.617],[0.5640000000000001,8.4,-2.8890000000000002]],
        [[-0.7,0,-2.7],[-1.1,0,-8.7],[-1.017,8.4,-3.637],[-0.949,8.4,-2.617]],
        [[-1.1,0,-8.7],[-10,0,-7.1],[-2.5300000000000002,8.4,-3.365],[-1.017,8.4,-3.637]],
        [[-10,0,-7.1],[3.2,0,8.1],[-0.2859999999999999,8.4,-0.7810000000000001],[-2.5300000000000002,8.4,-3.365]],
        [[-0.2859999999999999,8.4,-0.7810000000000001],[0.5640000000000001,8.4,-2.8890000000000002],[-0.949,8.4,-2.617],[-1.017,8.4,-3.637],[-2.5300000000000002,8.4,-3.365]]
      ]
    },
    {
      t: 'turned',
      at: [-1,-2.6],
      layers: [[8.2,1.7],[9,1.7],[9.9,1.35],[10.5,0.7],[10.75,0.05]],
      color: 'c3c8cc',
      slot: 'wall',
      n: 14
    },
    { t: 'box', at: [-1,9.4,-1.6], size: [0.45,1.2,1.4], color: '33363a', slot: 'wall', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e8e2',
      faces: [
        [[0.27,0,6.09],[-1.44,4.6,4.13],[0.3,4.6,2.62],[1.1,0,5.37]],
        [[-3.14,0,2.17],[-1.44,4.6,4.13],[0.3,4.6,2.62],[-2.31,0,1.45]]
      ]
    },
    { t: 'sheet', slot: 'wall', color: '3a2c24', faces: [[[0.23,0,5.59],[-2.66,0,2.27],[-1.21,3.9,3.93]]] },
    {
      t: 'sheet',
      slot: 'wall',
      color: '75584a',
      faces: [[[1.33,0.25,7.02],[-3.91,0.25,0.98],[-6.25,0.25,3.01],[-1.01,0.25,9.05]]]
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

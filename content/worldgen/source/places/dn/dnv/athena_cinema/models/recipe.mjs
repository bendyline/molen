// Athena Cinema: Small-town cinema in tan brick with a red tile cornice roof, a deep pale green marquee topped with the name, and a shop front with its own sign beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'athena_cinema',
  title: 'Athena Cinema',
  anchor: [-82.1008259,39.3284442],
  heading: 93.013,
  description: 'Small-town cinema in tan brick with a red tile cornice roof, a deep pale green marquee topped with the name, and a shop front with its own sign beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b89668', wall2: '8a6a52', trim: 'd8d8c4', roof: '6e6862', base: '6a5c4c', glass: '2f3a40', door: '3a2e28' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0,17,18.3,18.3,0] },
      h: 8.2,
      floors: [4,4.2],
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0,-9.3,18.3,34.4,0] },
      h: 7.6,
      floors: 2,
      face: { bay: 6, w: 1.2, h: 0.4 },
      faces: { "0": 'blank' },
      slot: 'wall2',
      courses: false,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a8503a',
      faces: [[[-9,8.1,26.75],[2.5999999999999996,8.1,26.75],[2.5999999999999996,9.25,25.7],[-9,9.25,25.7]]]
    },
    { t: 'box', at: [-3.2,8.05,26.4], size: [11.6,0.14,0.8], color: 'd8c8a8', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a8503a',
      faces: [[[2.85,8.1,26.75],[9.15,8.1,26.75],[9.15,9.25,25.7],[2.85,9.25,25.7]]]
    },
    { t: 'box', at: [6,8.05,26.4], size: [6.3,0.14,0.8], color: 'd8c8a8', deg: 0 },
    { t: 'box', at: [-3.6,0,26.18], size: [6.4,3.3,0.1], color: '2a2624', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6,0.1,26.27], size: [1.3,2.7,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [-4.4,0.1,26.27], size: [1.3,2.7,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [-2.8,0.1,26.27], size: [1.3,2.7,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [-1.2,0.1,26.27], size: [1.3,2.7,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [-3.4,3.5,27.3], size: [8.4,2.5,2.3], color: 'd2d8c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.4,3.35,27.35], size: [8.8,0.2,2.6], color: '8aa088', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.4,6,27.35], size: [8.8,0.24,2.6], color: '8aa088', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.4,3.85,28.48], size: [7.4,1.8,0.08], color: 'f2f0e4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.279999999999999,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.56,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.84,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.119999999999999,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.3999999999999995,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.6799999999999997,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.959999999999999,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.2399999999999993,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.5199999999999996,5.2,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.92,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.2,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.48,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.76,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.04,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.3200000000000003,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.5999999999999996,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.8799999999999999,4.65,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.5600000000000005,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.840000000000001,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.120000000000001,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.4000000000000004,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.6800000000000006,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.9600000000000009,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.2400000000000002,4.1,28.54], size: [0.5,0.3,0.05], color: '26282a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.4,6.24,27.7], size: [4.6,1,0.5], color: 'd2d8c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.15,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.45,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.7500000000000004,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.0500000000000007,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.3500000000000005,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.6500000000000004,6.42,27.98], size: [0.45,0.65,0.08], color: '3a6a50', deg: 0, slot: 'trim' },
    { t: 'box', at: [-7.6,6.4,26.2], size: [0.9,1.3,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-4.9,6.4,26.2], size: [0.9,1.3,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-2.2,6.4,26.2], size: [0.9,1.3,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [0.6,6.4,26.2], size: [0.9,1.3,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [5.6,3.3,26.3], size: [6,1.3,0.3], color: 'c4ccb8', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.6,3.7,26.48], size: [3.6,0.5,0.08], color: '2e3a34', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.6,0,26.18], size: [5.6,3.1,0.1], color: '3a423a', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.9,0.3,26.27], size: [1.4,2.5,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [5.6,0.3,26.27], size: [1.4,2.5,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.3,0.3,26.27], size: [1.4,2.5,0.1], color: '46565c', deg: 0, slot: 'glass' },
    { t: 'box', at: [5.6,5.3,26.2], size: [1.6,2,0.1], color: 'e4dcc6', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.6,5.45,26.27], size: [1.3,1.7,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [2.8,4.9,26.2], size: [0.6,1.4,0.1], color: '3a444a', deg: 0, slot: 'glass' },
    { t: 'box', at: [8.4,4.9,26.2], size: [0.6,1.4,0.1], color: '3a444a', deg: 0, slot: 'glass' }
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

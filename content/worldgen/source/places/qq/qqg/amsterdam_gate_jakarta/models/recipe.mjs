// The Gate That Outlasted Its Castle: The Amsterdam Gate, the last gate of Batavia Castle, as early photographs show it (it was demolished in the 1950s): a white gateway with a round arch between pilasters and two statue niches, urns along its top, and curved wings pierced by five arches each.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amsterdam_gate_jakarta',
  title: 'The Gate That Outlasted Its Castle',
  anchor: [106.812,-6.1308],
  heading: 0,
  description: 'The Amsterdam Gate, the last gate of Batavia Castle, as early photographs show it (it was demolished in the 1950s): a white gateway with a round arch between pilasters and two statue niches, urns along its top, and curved wings pierced by five arches each.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e4d8', trim: 'f4f0e6', base: '8c877a', door: '6a5a4a' },
  mat: { wall: 'plaster_lime', base: 'stone_granite', trim: 'plaster_lime' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      w: 10.6,
      h: 8,
      thick: 2.4,
      arches: [{"w":3.2,"h":5.4}],
      color: 'e8e4d8',
      cornice: 'classical'
    },
    { t: 'box', at: [0,8,0], size: [11.2,0.4,2.9], color: 'f4f0e6', deg: 0 },
    { t: 'box', at: [0,8.4,0], size: [10,0.8,1.8], color: 'e8e4d8', deg: 0 },
    { t: 'box', at: [-5,0.3,1.3], size: [0.55,7.2,0.25], color: 'f4f0e6', deg: 0 },
    { t: 'box', at: [-2.35,0.3,1.3], size: [0.55,7.2,0.25], color: 'f4f0e6', deg: 0 },
    { t: 'box', at: [2.35,0.3,1.3], size: [0.55,7.2,0.25], color: 'f4f0e6', deg: 0 },
    { t: 'box', at: [5,0.3,1.3], size: [0.55,7.2,0.25], color: 'f4f0e6', deg: 0 },
    { near: 1, t: 'box', at: [-3.7,2.2,1.23], size: [1.6,3.4,0.08], color: '9a968a', deg: 0 },
    { near: 1, t: 'box', at: [-3.7,5.6,1.25], size: [1.2,0.5,0.1], color: '9a968a', deg: 0 },
    { near: 1, t: 'box', at: [-3.7,2.2,1.45], size: [1.8,0.35,0.45], color: 'd2ccbc', deg: 0 },
    { near: 1, t: 'statue', at: [-3.7,1.45], y: 2.55, h: 2.4, pedestal: [0.6,0.3], color: '4a4a48' },
    { near: 1, t: 'box', at: [3.7,2.2,1.23], size: [1.6,3.4,0.08], color: '9a968a', deg: 0 },
    { near: 1, t: 'box', at: [3.7,5.6,1.25], size: [1.2,0.5,0.1], color: '9a968a', deg: 0 },
    { near: 1, t: 'box', at: [3.7,2.2,1.45], size: [1.8,0.35,0.45], color: 'd2ccbc', deg: 0 },
    { near: 1, t: 'statue', at: [3.7,1.45], y: 2.55, h: 2.4, pedestal: [0.6,0.3], color: '4a4a48' },
    {
      t: 'turned',
      at: [-4.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-3.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-2.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [2.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [3.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [4.6,0.3],
      n: 8,
      color: 'd2ccbc',
      layers: [[9.2,0.18],[9.45,0.34],[9.8,0.36],[10.1,0.14],[10.45,0.05]],
      near: 1
    },
    { t: 'box', at: [-7.58,0,1.31], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -17 },
    { t: 'box', at: [-5.28,0,0.61], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -17 },
    { t: 'box', at: [-6.43,3.6,0.96], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: -17 },
    { t: 'box', at: [-6.43,4.8,0.96], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: -17 },
    { t: 'box', at: [-6.43,0,0.96], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: -17, near: 1 },
    { t: 'box', at: [-7.1,3.1,1.17], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -17, near: 2 },
    { t: 'box', at: [-5.76,3.1,0.76], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -17, near: 2 },
    { t: 'box', at: [-10.25,0,2.5], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -24.6 },
    { t: 'box', at: [-8.07,0,1.5], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -24.6 },
    { t: 'box', at: [-9.16,3.6,2], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: -24.6 },
    { t: 'box', at: [-9.16,4.8,2], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: -24.6 },
    { t: 'box', at: [-9.16,0,2], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: -24.6, near: 1 },
    { t: 'box', at: [-9.79,3.1,2.29], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -24.6, near: 2 },
    { t: 'box', at: [-8.52,3.1,1.71], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -24.6, near: 2 },
    { t: 'box', at: [-12.74,0,4.02], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -32.2 },
    { t: 'box', at: [-10.71,0,2.74], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -32.2 },
    { t: 'box', at: [-11.72,3.6,3.38], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: -32.2 },
    { t: 'box', at: [-11.72,4.8,3.38], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: -32.2 },
    { t: 'box', at: [-11.72,0,3.38], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: -32.2, near: 1 },
    { t: 'box', at: [-12.32,3.1,3.76], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -32.2, near: 2 },
    { t: 'box', at: [-11.13,3.1,3.01], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -32.2, near: 2 },
    { t: 'box', at: [-15,0,5.87], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -39.8 },
    { t: 'box', at: [-13.16,0,4.33], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -39.8 },
    { t: 'box', at: [-14.08,3.6,5.1], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: -39.8 },
    { t: 'box', at: [-14.08,4.8,5.1], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: -39.8 },
    { t: 'box', at: [-14.08,0,5.1], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: -39.8, near: 1 },
    { t: 'box', at: [-14.62,3.1,5.55], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -39.8, near: 2 },
    { t: 'box', at: [-13.54,3.1,4.65], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -39.8, near: 2 },
    { t: 'box', at: [-17.01,0,7.99], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -47.4 },
    { t: 'box', at: [-15.38,0,6.23], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: -47.4 },
    { t: 'box', at: [-16.19,3.6,7.11], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: -47.4 },
    { t: 'box', at: [-16.19,4.8,7.11], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: -47.4 },
    { t: 'box', at: [-16.19,0,7.11], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: -47.4, near: 1 },
    { t: 'box', at: [-16.67,3.1,7.62], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -47.4, near: 2 },
    { t: 'box', at: [-15.72,3.1,6.59], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: -47.4, near: 2 },
    { t: 'box', at: [5.28,0,0.61], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 17 },
    { t: 'box', at: [7.58,0,1.31], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 17 },
    { t: 'box', at: [6.43,3.6,0.96], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: 17 },
    { t: 'box', at: [6.43,4.8,0.96], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: 17 },
    { t: 'box', at: [6.43,0,0.96], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: 17, near: 1 },
    { t: 'box', at: [5.76,3.1,0.76], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 17, near: 2 },
    { t: 'box', at: [7.1,3.1,1.17], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 17, near: 2 },
    { t: 'box', at: [8.07,0,1.5], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 24.6 },
    { t: 'box', at: [10.25,0,2.5], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 24.6 },
    { t: 'box', at: [9.16,3.6,2], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: 24.6 },
    { t: 'box', at: [9.16,4.8,2], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: 24.6 },
    { t: 'box', at: [9.16,0,2], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: 24.6, near: 1 },
    { t: 'box', at: [8.52,3.1,1.71], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 24.6, near: 2 },
    { t: 'box', at: [9.79,3.1,2.29], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 24.6, near: 2 },
    { t: 'box', at: [10.71,0,2.74], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 32.2 },
    { t: 'box', at: [12.74,0,4.02], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 32.2 },
    { t: 'box', at: [11.72,3.6,3.38], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: 32.2 },
    { t: 'box', at: [11.72,4.8,3.38], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: 32.2 },
    { t: 'box', at: [11.72,0,3.38], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: 32.2, near: 1 },
    { t: 'box', at: [11.13,3.1,3.01], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 32.2, near: 2 },
    { t: 'box', at: [12.32,3.1,3.76], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 32.2, near: 2 },
    { t: 'box', at: [13.16,0,4.33], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 39.8 },
    { t: 'box', at: [15,0,5.87], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 39.8 },
    { t: 'box', at: [14.08,3.6,5.1], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: 39.8 },
    { t: 'box', at: [14.08,4.8,5.1], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: 39.8 },
    { t: 'box', at: [14.08,0,5.1], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: 39.8, near: 1 },
    { t: 'box', at: [13.54,3.1,4.65], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 39.8, near: 2 },
    { t: 'box', at: [14.62,3.1,5.55], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 39.8, near: 2 },
    { t: 'box', at: [15.38,0,6.23], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 47.4 },
    { t: 'box', at: [17.01,0,7.99], size: [0.62,3.6,0.8], color: 'e8e4d8', deg: 47.4 },
    { t: 'box', at: [16.19,3.6,7.11], size: [3.02,1.2,0.8], color: 'e8e4d8', deg: 47.4 },
    { t: 'box', at: [16.19,4.8,7.11], size: [3.06,0.35,1.15], color: 'd2ccbc', deg: 47.4 },
    { t: 'box', at: [16.19,0,7.11], size: [1.8,0.7,0.55], color: 'd2ccbc', deg: 47.4, near: 1 },
    { t: 'box', at: [15.72,3.1,6.59], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 47.4, near: 2 },
    { t: 'box', at: [16.67,3.1,7.62], size: [0.45,0.5,0.74], color: 'e8e4d8', deg: 47.4, near: 2 },
    { t: 'box', at: [-17.34,0,8.46], size: [1.2,5.6,1.2], color: 'e8e4d8', deg: -52 },
    { t: 'box', at: [17.34,0,8.46], size: [1.2,5.6,1.2], color: 'e8e4d8', deg: 52 }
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

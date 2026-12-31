// Tomb of Minamoto no Yoritomo: The grave of Minamoto no Yoritomo: a small mossy stone pagoda of stacked roofs inside a square stone fence with an open gate, up a few steps under the trees.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomb_of_minamoto_no_yoritomo',
  title: 'Tomb of Minamoto no Yoritomo',
  anchor: [139.56113859,35.32616832],
  heading: 0,
  description: 'The grave of Minamoto no Yoritomo: a small mossy stone pagoda of stacked roofs inside a square stone fence with an open gate, up a few steps under the trees.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-3.1,2.4],[3.1,2.4],[3.1,-2.6],[-3.1,-2.6]] },
      y: 0,
      h: 0.55,
      color: '77746b',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.95,2.25],[2.95,2.25],[2.95,-2.45],[-2.95,-2.45]] },
      y: 0.55,
      h: 0.4,
      color: '86837a',
      slot: 'wall'
    },
    { t: 'box', at: [0,0,2.55], size: [1.9,0.72,0.35], color: '8a877d', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,0,2.9], size: [1.8499999999999999,0.5,0.35], color: '8a877d', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [0,0,3.25],
      size: [1.7999999999999998,0.27999999999999997,0.35],
      color: '8a877d',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [-2.6,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-2.225,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.85,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-2.225,1.3,2], size: [0.75,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [-2.225,2.25,2], size: [0.75,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.85,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.225,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.6,0.95,2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.225,1.3,2], size: [0.75,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [2.225,2.25,2], size: [0.75,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [-2.6,0.95,-2.2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.1272727272727274,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-1.6545454545454548,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-1.1818181818181819,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.7090909090909092,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.23636363636363633,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [0.23636363636363633,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [0.709090909090909,0.95,-2.2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [1.1818181818181817,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [1.6545454545454548,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [2.1272727272727274,0.95,-2.2],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.6,0.95,-2.2], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [0,1.3,-2.2], size: [5.2,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,2.25,-2.2], size: [5.2,0.14,0.1], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [-2.6,0.95,-1.82], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.6,0.95,-1.3900000000000001],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.6,0.95,-0.96], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-2.6,0.95,-0.53], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.6,0.95,-0.09999999999999987],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.6,0.95,0.3300000000000003],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.6,0.95,0.76], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.6,0.95,1.1900000000000002],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.6,0.95,1.6200000000000003],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.6,1.3,-0.09999999999999998],
      size: [3.4400000000000004,0.14,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 90
    },
    {
      t: 'box',
      at: [-2.6,2.25,-0.09999999999999998],
      size: [3.4400000000000004,0.14,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 90
    },
    { t: 'box', at: [2.6,0.95,-1.82], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [2.6,0.95,-1.3900000000000001],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.6,0.95,-0.96], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.6,0.95,-0.53], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [2.6,0.95,-0.09999999999999987],
      size: [0.2,1.55,0.2],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.6,0.95,0.3300000000000003], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.6,0.95,0.76], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.6,0.95,1.1900000000000002], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [2.6,0.95,1.6200000000000003], size: [0.2,1.55,0.2], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [2.6,1.3,-0.09999999999999998],
      size: [3.4400000000000004,0.14,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 90
    },
    {
      t: 'box',
      at: [2.6,2.25,-0.09999999999999998],
      size: [3.4400000000000004,0.14,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 90
    },
    { t: 'box', at: [-1.3,1,1.97], size: [0.98,1.55,0.02], color: '77746b', slot: 'wall', deg: 0 },
    { t: 'box', at: [-1.3,1.1,2.02], size: [1,0.12,0.14], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.3,2.45,2.02], size: [1,0.12,0.14], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.3,1.75,2.02], size: [1,0.09,0.12], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.76,1.22,2.02], size: [0.09,1.23,0.1], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.45,1.22,2.02], size: [0.09,1.23,0.1], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-1.1400000000000001,1.22,2.02],
      size: [0.09,1.23,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.8400000000000001,1.22,2.02],
      size: [0.09,1.23,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-1.3,1.22,1.93], size: [0.96,1.2,0.03], color: '55544c', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.3,1,1.97], size: [0.98,1.55,0.02], color: '77746b', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.3,1.1,2.02], size: [1,0.12,0.14], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.3,2.45,2.02], size: [1,0.12,0.14], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.3,1.75,2.02], size: [1,0.09,0.12], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [0.8400000000000001,1.22,2.02],
      size: [0.09,1.23,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [1.1500000000000001,1.22,2.02],
      size: [0.09,1.23,0.1],
      color: '8d8a80',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [1.46,1.22,2.02], size: [0.09,1.23,0.1], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.76,1.22,2.02], size: [0.09,1.23,0.1], color: '8d8a80', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.3,1.22,1.93], size: [0.96,1.2,0.03], color: '55544c', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.85,0.95,2.02], size: [0.24,1.75,0.24], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [-1.85,2.7,2.02], size: [0.34,0.12,0.34], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-1.85,2.02],
      layers: [[2.79,0.049],[2.8320000000000003,0.10500000000000001],[2.93,0.14],[3.028,0.10500000000000001],[3.0700000000000003,0.028000000000000004]],
      color: '77746b',
      slot: 'trim',
      n: 7,
      near: 1
    },
    { t: 'box', at: [-0.72,0.95,2.02], size: [0.24,1.75,0.24], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [-0.72,2.7,2.02], size: [0.34,0.12,0.34], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-0.72,2.02],
      layers: [[2.79,0.049],[2.8320000000000003,0.10500000000000001],[2.93,0.14],[3.028,0.10500000000000001],[3.0700000000000003,0.028000000000000004]],
      color: '77746b',
      slot: 'trim',
      n: 7,
      near: 1
    },
    { t: 'box', at: [0.72,0.95,2.02], size: [0.24,1.75,0.24], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [0.72,2.7,2.02], size: [0.34,0.12,0.34], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0.72,2.02],
      layers: [[2.79,0.049],[2.8320000000000003,0.10500000000000001],[2.93,0.14],[3.028,0.10500000000000001],[3.0700000000000003,0.028000000000000004]],
      color: '77746b',
      slot: 'trim',
      n: 7,
      near: 1
    },
    { t: 'box', at: [1.85,0.95,2.02], size: [0.24,1.75,0.24], color: '8d8a80', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.85,2.7,2.02], size: [0.34,0.12,0.34], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [1.85,2.02],
      layers: [[2.79,0.049],[2.8320000000000003,0.10500000000000001],[2.93,0.14],[3.028,0.10500000000000001],[3.0700000000000003,0.028000000000000004]],
      color: '77746b',
      slot: 'trim',
      n: 7,
      near: 1
    },
    {
      t: 'prism',
      of: { ring: [[-0.75,0.2],[0.75,0.2],[0.75,-1.3],[-0.75,-1.3]] },
      y: 0.95,
      h: 0.5,
      color: '8d8a80',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-0.55,0],[0.55,0],[0.55,-1.1],[-0.55,-1.1]] },
      y: 1.45,
      h: 0.35,
      color: '77746b',
      slot: 'wall'
    },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[1.8,0.3],[2,0.5],[2.35,0.48],[2.5,0.32]],
      color: '8d8a80',
      slot: 'wall',
      n: 10
    },
    { t: 'prism', of: { circle: [0,-0.55,0.451,4,45] }, y: 2.5, h: 0.3, color: '77746b', slot: 'wall' },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[2.8,0.82],[2.9,0.8528],[3.0599999999999996,0.369]],
      color: '6f7462',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'prism', of: { circle: [0,-0.55,0.40700000000000003,4,45] }, y: 3.02, h: 0.3, color: '77746b', slot: 'wall' },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[3.32,0.74],[3.42,0.7696000000000001],[3.58,0.333]],
      color: '6f7462',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'prism', of: { circle: [0,-0.55,0.36300000000000004,4,45] }, y: 3.54, h: 0.3, color: '77746b', slot: 'wall' },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[3.84,0.66],[3.94,0.6864],[4.1,0.29700000000000004]],
      color: '6f7462',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'prism', of: { circle: [0,-0.55,0.319,4,45] }, y: 4.0600000000000005, h: 0.3, color: '77746b', slot: 'wall' },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[4.36,0.58],[4.46,0.6032],[4.62,0.261]],
      color: '6f7462',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'prism', of: { circle: [0,-0.55,0.29700000000000004,4,45] }, y: 4.58, h: 0.3, color: '77746b', slot: 'wall' },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[4.88,0.54],[4.9799999999999995,0.5616000000000001],[5.14,0.24300000000000002]],
      color: '6f7462',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,-0.55],
      layers: [[5.1,0.14],[5.3,0.1],[5.35,0.2],[5.55,0.08],[5.75,0.14],[5.95,0.02]],
      color: '77746b',
      slot: 'wall',
      n: 8
    },
    { t: 'box', at: [0,0.95,0.62], size: [0.6,0.55,0.35], color: '77746b', slot: 'wall', deg: 0, near: 1 },
    { t: 'rods', color: '4a3c30', near: 0, lines: [[[-2.75,0.95,1.4],[-2.75,4.1,1.4],0.035]] },
    { t: 'box', at: [-2.55,2,1.4], size: [0.34,2,0.03], color: 'd8d6cc', slot: 'wall', deg: 0 },
    { t: 'rods', color: '4a3c30', near: 0, lines: [[[2.75,0.95,1.4],[2.75,4.1,1.4],0.035]] },
    { t: 'box', at: [2.95,2,1.4], size: [0.34,2,0.03], color: 'd8d6cc', slot: 'wall', deg: 0 }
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

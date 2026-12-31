// Carlyle's House: Carlyle's House at 24 Cheyne Row, Chelsea: a narrow Queen Anne terrace house of brown brick with red brick window dressings, three sash windows across the upper floors, a brown panelled door in a stone case, a white portrait tablet to Thomas Carlyle, black area railings and a slate attic behind the parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carlyle_s_house',
  title: 'Carlyle\'s House',
  anchor: [-0.16978335,51.48411644],
  heading: 60.945,
  description: 'Carlyle\'s House at 24 Cheyne Row, Chelsea: a narrow Queen Anne terrace house of brown brick with red brick window dressings, three sash windows across the upper floors, a brown panelled door in a stone case, a white portrait tablet to Thomas Carlyle, black area railings and a slate attic behind the parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[3.38,6.38],[3.41,-4.02],[0.14,-3.5],[0.17,-6.24],[-2.73,-6.37],[-2.62,6.45]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7f6450', roof: '55585d', trim: 'd8d3c6', base: '6d5848', glass: '313a41', door: '4a2e22' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.2,
      floors: 3,
      face: 'blank',
      faces: {
        "1": { style: 'georgian', bay: 3, w: 0.9, h: 0.55, frame: 'e8e5dc' },
        "3": { style: 'georgian', bay: 3, w: 0.9, h: 0.55, frame: 'e8e5dc' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, coping: 'd8d3c6' }
    },
    {
      of: { rect: [0.4,2,5.6,6.6,0] },
      y: 11.2,
      h: 0.15,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'mansard', lower: 0.8, lowerRise: 1.6, upper: 16, over: 0 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '9b4f3c',
      at: [[-2.17,8.25,6.52,0.22,2.2,0.05,-0.48],[-0.93,8.25,6.51,0.22,2.2,0.05,-0.48],[-0.22,8.25,6.5,0.22,2.2,0.05,-0.48],[1.02,8.25,6.49,0.22,2.2,0.05,-0.48],[1.73,8.25,6.48,0.22,2.2,0.05,-0.48],[2.97,8.25,6.47,0.22,2.2,0.05,-0.48],[-2.17,4.7,6.52,0.22,2.8000000000000003,0.05,-0.48],[-0.93,4.7,6.51,0.22,2.8000000000000003,0.05,-0.48],[-0.22,4.7,6.5,0.22,2.8000000000000003,0.05,-0.48],[1.02,4.7,6.49,0.22,2.8000000000000003,0.05,-0.48],[1.73,4.7,6.48,0.22,2.8000000000000003,0.05,-0.48],[2.97,4.7,6.47,0.22,2.8000000000000003,0.05,-0.48],[-2.17,1.2999999999999998,6.52,0.22,2.7,0.05,-0.48],[-0.93,1.2999999999999998,6.51,0.22,2.7,0.05,-0.48],[-0.22,1.2999999999999998,6.5,0.22,2.7,0.05,-0.48],[1.02,1.2999999999999998,6.49,0.22,2.7,0.05,-0.48]],
      near: 1
    },
    {
      t: 'window',
      at: [-1.55,6.49],
      deg: -0.48,
      y: 8.35,
      w: 0.98,
      h: 1.75,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [0.4,6.48],
      deg: -0.48,
      y: 8.35,
      w: 0.98,
      h: 1.75,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [2.35,6.46],
      deg: -0.48,
      y: 8.35,
      w: 0.98,
      h: 1.75,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [-1.55,6.49],
      deg: -0.48,
      y: 4.8,
      w: 0.98,
      h: 2.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [0.4,6.48],
      deg: -0.48,
      y: 4.8,
      w: 0.98,
      h: 2.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [2.35,6.46],
      deg: -0.48,
      y: 4.8,
      w: 0.98,
      h: 2.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [-1.55,6.49],
      deg: -0.48,
      y: 1.4,
      w: 0.98,
      h: 2.25,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [0.4,6.48],
      deg: -0.48,
      y: 1.4,
      w: 0.98,
      h: 2.25,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e5dc',
      trim: '9b4f3c'
    },
    {
      t: 'window',
      at: [-1.55,6.49],
      deg: -0.48,
      y: 0.15,
      w: 0.9,
      h: 0.6,
      head: 'flat',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e5dc',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [0.4,6.48],
      deg: -0.48,
      y: 0.15,
      w: 0.9,
      h: 0.6,
      head: 'flat',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e5dc',
      trim: 'd8d2c4'
    },
    { t: 'box', at: [2.35,0.7,6.52], size: [1.6,3.15,0.1], color: 'd8d3c6', deg: -0.48 },
    { t: 'door', at: [2.35,6.59], deg: -0.48, y: 0.75, w: 1.05, h: 2.5, color: '4a2e22', surround: 'none' },
    { t: 'box', at: [2.35,3.85,6.76], size: [1.85,0.22,0.6], color: 'd8d3c6', deg: -0.48 },
    { t: 'steps', at: [2.36,7.16], deg: -0.48, w: 1.3, n: 4, h: 0.75, out: 0.3, color: 'b8b4a8' },
    { t: 'box', at: [-0.58,3.9,6.52], size: [0.6,0.85,0.07], color: 'e6e2d6', deg: -0.48 },
    { t: 'box', at: [0.4,7.75,6.5], size: [5.96,0.18,0.06], color: '9b4f3c', deg: -0.48 },
    { t: 'box', at: [0.4,10.55,6.55], size: [5.98,0.2,0.16], color: 'd8d3c6', deg: -0.48 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1d1e20',
      at: [[-2.44,0,7.5,0.04,1.15,0.04,-0.48],[-2.25,0,7.5,0.04,1.15,0.04,-0.48],[-2.06,0,7.5,0.04,1.15,0.04,-0.48],[-1.87,0,7.49,0.04,1.15,0.04,-0.48],[-1.68,0,7.49,0.04,1.15,0.04,-0.48],[-1.49,0,7.49,0.04,1.15,0.04,-0.48],[-1.3,0,7.49,0.04,1.15,0.04,-0.48],[-1.11,0,7.49,0.04,1.15,0.04,-0.48],[-0.92,0,7.49,0.04,1.15,0.04,-0.48],[-0.73,0,7.48,0.04,1.15,0.04,-0.48],[-0.54,0,7.48,0.04,1.15,0.04,-0.48],[-0.35,0,7.48,0.04,1.15,0.04,-0.48],[-0.16,0,7.48,0.04,1.15,0.04,-0.48],[0.03,0,7.48,0.04,1.15,0.04,-0.48],[0.22,0,7.48,0.04,1.15,0.04,-0.48],[0.41,0,7.47,0.04,1.15,0.04,-0.48],[0.6,0,7.47,0.04,1.15,0.04,-0.48],[0.79,0,7.47,0.04,1.15,0.04,-0.48],[0.98,0,7.47,0.04,1.15,0.04,-0.48],[1.17,0,7.47,0.04,1.15,0.04,-0.48],[1.36,0,7.47,0.04,1.15,0.04,-0.48]],
      near: 1
    },
    { t: 'rods', color: '1d1e20', lines: [[[-2.44,1.05,7.5],[1.36,1.05,7.47],0.04]], near: 1 },
    { t: 'box', at: [-1,11.85,6.14], size: [0.9,1.15,0.12], color: 'e8e5dc', deg: -0.48 },
    { t: 'box', at: [1.7,11.85,6.11], size: [0.9,1.15,0.12], color: 'e8e5dc', deg: -0.48 },
    { t: 'box', at: [-1,12,6.22], size: [0.7,0.85,0.06], color: '313a41', deg: -0.48, slot: 'glass' },
    { t: 'box', at: [1.7,12,6.19], size: [0.7,0.85,0.06], color: '313a41', deg: -0.48, slot: 'glass' },
    { t: 'chimneys', at: [[-2.25,2,14.6,0.6,1.8,0],[-2.25,-4,14.4,0.6,1.4,0]], color: '8a6e56', pots: false }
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

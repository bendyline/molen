// Scone Abbey: The small Gothic chapel on Moot Hill at Scone Palace, the hill where Scottish kings were made: a pinkish sandstone chapel under a steep slate roof between four octagonal corner turrets with stone spirelets, with a replica of the Stone of Scone on the lawn before its door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scone_abbey',
  title: 'Scone Abbey',
  anchor: [-3.43760053,56.42358609],
  heading: 89,
  description: 'The small Gothic chapel on Moot Hill at Scone Palace, the hill where Scottish kings were made: a pinkish sandstone chapel under a steep slate roof between four octagonal corner turrets with stone spirelets, with a replica of the Stone of Scone on the lawn before its door.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -10.6,
    z: -9.9,
    step: 6,
    nx: 6,
    h: [1.2,1.2,1.1,1.1,1,0.9,0.4,0.4,0.4,0.4,0.3,0.2,-0.3,-0.2,-0.3,-0.3,-0.4,-0.5,-1,-1,-1,-1,-1.1,-1.2,-1.8,-1.8,-1.7,-1.8,-1.8,-1.9,-2.6,-2.5,-2.5,-2.5,-2.5,-2.6,-3.3,-3.3,-3.3,-3.3,-3.3,-3.4]
  }
};

const design = {
  front: 0,
  stack: false,
  tone: { wall: 'b08a72', trim: 'c6ab92', roof: '6f747a', base: '9a8272', glass: '2c343a', door: '453428' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,9.4,7,-23.2] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      faces: {  },
      base: { h: 0.6, out: 0.1 },
      courses: false,
      cornice: 'simple',
      corniceColor: 'c6ab92',
      roof: { type: 'gable', dir: -23.2, pitch: 43, over: 0.12, verge: 'coped', cap: 'c6ab92' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-5.7,-1.37],
      layers: [[-0.5,0.86],[0.7,0.84],[0.72,0.7],[7.3,0.66],[7.32,0.86],[7.6,0.86],[7.62,0.68],[8.3,0.66],[8.32,0.78],[8.5,0.76],[10.6,0.07]],
      color: 'b99a82',
      n: 8
    },
    { t: 'turned', at: [-5.7,-1.37], layers: [[2.7,0.8],[2.9,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[5,0.8],[5.2,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[8.85,0.74],[8.97,0.72]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[9.25,0.6],[9.370000000000001,0.58]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[9.65,0.46],[9.770000000000001,0.44]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[10.05,0.32],[10.170000000000002,0.3]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-5.7,-1.37], layers: [[10.55,0.06],[10.7,0.18],[10.9,0.04]], color: 'c6ab92', n: 6, near: 1 },
    {
      t: 'turned',
      at: [2.94,-5.07],
      layers: [[-0.5,0.86],[0.7,0.84],[0.72,0.7],[7.3,0.66],[7.32,0.86],[7.6,0.86],[7.62,0.68],[8.3,0.66],[8.32,0.78],[8.5,0.76],[10.6,0.07]],
      color: 'b99a82',
      n: 8
    },
    { t: 'turned', at: [2.94,-5.07], layers: [[2.7,0.8],[2.9,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [2.94,-5.07], layers: [[5,0.8],[5.2,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [2.94,-5.07], layers: [[8.85,0.74],[8.97,0.72]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [2.94,-5.07], layers: [[9.25,0.6],[9.370000000000001,0.58]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [2.94,-5.07], layers: [[9.65,0.46],[9.770000000000001,0.44]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [2.94,-5.07], layers: [[10.05,0.32],[10.170000000000002,0.3]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [2.94,-5.07], layers: [[10.55,0.06],[10.7,0.18],[10.9,0.04]], color: 'c6ab92', n: 6, near: 1 },
    {
      t: 'turned',
      at: [5.7,1.37],
      layers: [[-0.5,0.86],[0.7,0.84],[0.72,0.7],[7.3,0.66],[7.32,0.86],[7.6,0.86],[7.62,0.68],[8.3,0.66],[8.32,0.78],[8.5,0.76],[10.6,0.07]],
      color: 'b99a82',
      n: 8
    },
    { t: 'turned', at: [5.7,1.37], layers: [[2.7,0.8],[2.9,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [5.7,1.37], layers: [[5,0.8],[5.2,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [5.7,1.37], layers: [[8.85,0.74],[8.97,0.72]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [5.7,1.37], layers: [[9.25,0.6],[9.370000000000001,0.58]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [5.7,1.37], layers: [[9.65,0.46],[9.770000000000001,0.44]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [5.7,1.37], layers: [[10.05,0.32],[10.170000000000002,0.3]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [5.7,1.37], layers: [[10.55,0.06],[10.7,0.18],[10.9,0.04]], color: 'c6ab92', n: 6, near: 1 },
    {
      t: 'turned',
      at: [-2.94,5.07],
      layers: [[-0.5,0.86],[0.7,0.84],[0.72,0.7],[7.3,0.66],[7.32,0.86],[7.6,0.86],[7.62,0.68],[8.3,0.66],[8.32,0.78],[8.5,0.76],[10.6,0.07]],
      color: 'b99a82',
      n: 8
    },
    { t: 'turned', at: [-2.94,5.07], layers: [[2.7,0.8],[2.9,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [-2.94,5.07], layers: [[5,0.8],[5.2,0.8]], color: 'c6ab92', n: 8, near: 1 },
    { t: 'turned', at: [-2.94,5.07], layers: [[8.85,0.74],[8.97,0.72]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-2.94,5.07], layers: [[9.25,0.6],[9.370000000000001,0.58]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-2.94,5.07], layers: [[9.65,0.46],[9.770000000000001,0.44]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-2.94,5.07], layers: [[10.05,0.32],[10.170000000000002,0.3]], color: 'c6ab92', n: 8, near: 2 },
    { t: 'turned', at: [-2.94,5.07], layers: [[10.55,0.06],[10.7,0.18],[10.9,0.04]], color: 'c6ab92', n: 6, near: 1 },
    { t: 'door', at: [1.39,3.24], deg: -23.2, w: 1.15, h: 2.45, head: 'pointed', surround: 'arch', color: '453428' },
    {
      t: 'window',
      at: [-0.77,4.16],
      deg: -23.2,
      head: 'pointed',
      surround: 'hood',
      lights: [2,3],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 1.9,
      w: 1.15,
      h: 2.5
    },
    {
      t: 'window',
      at: [3.55,2.31],
      deg: -23.2,
      head: 'pointed',
      surround: 'hood',
      lights: [2,3],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 1.9,
      w: 1.15,
      h: 2.5
    },
    {
      t: 'window',
      at: [1.39,3.24],
      deg: -23.2,
      y: 3.75,
      w: 0.7,
      h: 0.85,
      head: 'flat',
      surround: 'hood',
      lights: [2,1],
      trim: 'c6ab92'
    },
    { t: 'box', at: [1.41,2.8,3.29], size: [0.6,0.6,0.14], color: 'c6ab92', deg: -23.2 },
    {
      t: 'window',
      at: [4.34,-1.86],
      deg: -113.2,
      head: 'pointed',
      surround: 'hood',
      lights: [3,4],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 4.1,
      w: 1.7,
      h: 3
    },
    {
      t: 'window',
      at: [-4.34,1.86],
      deg: 66.8,
      head: 'pointed',
      surround: 'hood',
      lights: [3,4],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 4.1,
      w: 1.7,
      h: 3
    },
    {
      t: 'window',
      at: [-3.5,-2.33],
      deg: 156.8,
      head: 'pointed',
      surround: 'hood',
      lights: [2,3],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 1.9,
      w: 1.1,
      h: 2.4
    },
    {
      t: 'window',
      at: [0.73,-4.14],
      deg: 156.8,
      head: 'pointed',
      surround: 'hood',
      lights: [2,3],
      trim: 'c6ab92',
      frame: 'c6ab92',
      y: 1.9,
      w: 1.1,
      h: 2.4
    },
    {
      t: 'rods',
      lines: [[[-4.32,8.3,1.85],[-4.32,9.4,1.85],0.11],[[-4.43,9,1.59],[-4.21,9,2.11],0.09]],
      color: 'c6ab92',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [[[4.32,8.3,-1.85],[4.32,9.4,-1.85],0.11],[[4.21,9,-2.11],[4.43,9,-1.59],0.09]],
      color: 'c6ab92',
      slot: 'trim'
    },
    { t: 'box', at: [8.17,0,14.99], size: [3.2,0.1,2.6], color: '8a857c', deg: -23.2 },
    { t: 'box', at: [7.82,0.08,15.14], size: [0.24,0.5,0.42], color: '827d72', deg: -23.2, slot: 'trim' },
    { t: 'box', at: [8.52,0.08,14.85], size: [0.24,0.5,0.42], color: '827d72', deg: -23.2, slot: 'trim' },
    { t: 'box', at: [8.17,0.57,14.99], size: [1.1,0.34,0.55], color: '7d7a72', deg: -23.2, slot: 'trim' }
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

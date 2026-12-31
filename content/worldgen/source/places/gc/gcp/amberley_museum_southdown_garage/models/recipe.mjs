// Amberley Museum — Southdown Bus Garage: The Southdown bus garage at Amberley Museum in West Sussex: a brick-ended shed with a wide open front, green doors folded back, a white gable with green bargeboards lettered SOUTHDOWN and vintage green and cream buses inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amberley_museum_southdown_garage',
  title: 'Amberley Museum — Southdown Bus Garage',
  anchor: [-0.53633449,50.89964391],
  heading: 66.1,
  description: 'The Southdown bus garage at Amberley Museum in West Sussex: a brick-ended shed with a wide open front, green doors folded back, a white gable with green bargeboards lettered SOUTHDOWN and vintage green and cream buses inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '96583e', roof: '6e716e', base: '77706a', trim: '2f8a4e', glass: '2e3a40', door: '2f8a4e' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.2,"hidden":true}],
  parts: [
    { t: 'box', at: [9.049999999999999,0,0.05], size: [0.3,4.8,17.299999999999997], color: '5c605c' },
    { t: 'box', at: [-0.1,0,-8.45], size: [18.6,4.8,0.3], color: '5c605c' },
    { t: 'box', at: [-0.1,0,8.549999999999999], size: [18.6,4.8,0.3], color: '5c605c' },
    { t: 'prism', of: { rect: [-9,-7.56,0.8,2.2,0] }, h: 4.8, slot: 'wall' },
    { t: 'prism', of: { rect: [-9,7.659999999999999,0.8,2.2,0] }, h: 4.8, slot: 'wall' },
    {
      t: 'sheet',
      color: 'ded9c8',
      faces: [
        [[-9.35,4.4,-8.6],[-9.35,4.4,8.7],[-9.35,4.8,8.7],[-9.35,7.4,0.05],[-9.35,4.8,-8.6]],
        [[-9.35,4.8,-8.6],[-9.35,7.4,0.05],[-9.35,4.8,8.7],[-9.35,4.4,8.7],[-9.35,4.4,-8.6]]
      ]
    },
    {
      t: 'sheet',
      color: '5c605c',
      faces: [[[9.1,4.8,-8.6],[9.1,4.8,8.7],[9.1,7.4,0.05]],[[9.1,7.4,0.05],[9.1,4.8,8.7],[9.1,4.8,-8.6]]]
    },
    {
      t: 'sheet',
      color: '6e716e',
      faces: [
        [[-9.75,4.75,-8.9],[9.549999999999999,4.75,-8.9],[9.549999999999999,7.55,0.05],[-9.75,7.55,0.05]],
        [[-9.75,7.55,0.05],[9.549999999999999,7.55,0.05],[9.549999999999999,4.75,-8.9],[-9.75,4.75,-8.9]],
        [[-9.75,4.75,9],[9.549999999999999,4.75,9],[9.549999999999999,7.55,0.05],[-9.75,7.55,0.05]],
        [[-9.75,7.55,0.05],[9.549999999999999,7.55,0.05],[9.549999999999999,4.75,9],[-9.75,4.75,9]]
      ]
    },
    {
      t: 'rods',
      lines: [[[-9.8,4.75,-8.9],[-9.8,7.55,0.05],0.16],[[-9.8,4.75,9],[-9.8,7.55,0.05],0.16]],
      color: '2f8a4e'
    },
    { t: 'box', at: [-9.42,4.25,0.05], size: [0.16,0.22,12.9], color: '2f8a4e' },
    { t: 'sign', at: [-9.46,0.05], deg: 90, y: 4.9, h: 0.95, text: 'SOUTHDOWN', color: '56605a', w: 10.5, weight: 0.15 },
    { t: 'box', at: [-9.6,6.5,0.05], size: [0.3,0.3,0.35], color: '2f8a4e' },
    { t: 'box', at: [-9.42,0,-6.1], size: [0.14,4.25,1.1], color: '2f8a4e' },
    { t: 'box', at: [-9.51,2.4,-6.1], size: [0.04,1.4,0.8], color: '2e3a40' },
    { t: 'box', at: [-9.42,0,6.2], size: [0.14,4.25,1.1], color: '2f8a4e' },
    { t: 'box', at: [-9.51,2.4,6.2], size: [0.04,1.4,0.8], color: '2e3a40' },
    { t: 'box', at: [-3.4,0.55,-3.4], size: [6.4,1.35,2.2], color: '2e7a46' },
    { t: 'box', at: [-3.4,1.9,-3.4], size: [6.4,0.85,2.15], color: 'e4d9a8' },
    { t: 'box', at: [-3.4,2.75,-3.4], size: [6.5,0.22,2.25], color: 'e4d9a8' },
    { t: 'box', at: [-7.1,0.55,-3.4], size: [1.1,1.05,1.3], color: '26633a' },
    { t: 'box', at: [-7.67,0.6,-3.4], size: [0.06,0.9,0.8], color: '22262a' },
    { t: 'box', at: [-6,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-6,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-4.95,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-4.95,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-3.9,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-3.9,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-2.8499999999999996,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-2.8499999999999996,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-1.7999999999999998,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-1.7999999999999998,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-0.75,2,-4.49], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-0.75,2,-2.3099999999999996], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-6.63,2,-3.4], size: [0.05,0.65,1.8], color: '2c3a40' },
    { t: 'rods', lines: [[[-6.5,0.52,-4.25],[-6.5,0.52,-4.55],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-6.5,0.52,-2.55],[-6.5,0.52,-2.25],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-1.4,0.52,-4.25],[-1.4,0.52,-4.55],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-1.4,0.52,-2.55],[-1.4,0.52,-2.25],0.52]], color: '1c1e20' },
    { t: 'box', at: [-3.8,0.55,3.6], size: [6.4,1.35,2.2], color: '2e7a46' },
    { t: 'box', at: [-3.8,1.9,3.6], size: [6.4,0.85,2.15], color: 'e4d9a8' },
    { t: 'box', at: [-3.8,2.75,3.6], size: [6.5,0.22,2.25], color: '2e7a46' },
    { t: 'box', at: [-3.3,2.97,3.6], size: [5.4,0.9,2.15], color: 'e4d9a8' },
    { t: 'box', at: [-3.3,3.87,3.6], size: [5.5,0.2,2.2], color: '2e7a46' },
    { t: 'box', at: [-7.5,0.55,3.6], size: [1.1,1.05,1.3], color: '26633a' },
    { t: 'box', at: [-8.07,0.6,3.6], size: [0.06,0.9,0.8], color: '22262a' },
    { t: 'box', at: [-6.4,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-6.4,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-5.3500000000000005,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-5.3500000000000005,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-4.300000000000001,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-4.300000000000001,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-3.25,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-3.25,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-2.2,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-2.2,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-1.1500000000000004,2,2.51], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-1.1500000000000004,2,4.69], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-7.029999999999999,2,3.6], size: [0.05,0.65,1.8], color: '2c3a40' },
    { t: 'rods', lines: [[[-6.9,0.52,2.75],[-6.9,0.52,2.45],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-6.9,0.52,4.45],[-6.9,0.52,4.75],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-1.7999999999999998,0.52,2.75],[-1.7999999999999998,0.52,2.45],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-1.7999999999999998,0.52,4.45],[-1.7999999999999998,0.52,4.75],0.52]], color: '1c1e20' },
    { t: 'box', at: [2.6,0.55,0.1], size: [6.4,1.35,2.2], color: '2e7a46' },
    { t: 'box', at: [2.6,1.9,0.1], size: [6.4,0.85,2.15], color: 'e4d9a8' },
    { t: 'box', at: [2.6,2.75,0.1], size: [6.5,0.22,2.25], color: 'e4d9a8' },
    { t: 'box', at: [-1.1,0.55,0.1], size: [1.1,1.05,1.3], color: '26633a' },
    { t: 'box', at: [-1.6700000000000004,0.6,0.1], size: [0.06,0.9,0.8], color: '22262a' },
    { t: 'box', at: [0,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [0,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [1.05,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [1.05,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [2.1,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [2.1,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [3.1500000000000004,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [3.1500000000000004,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [4.2,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [4.2,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [5.25,2,-0.9900000000000001], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [5.25,2,1.1900000000000002], size: [0.8,0.65,0.05], color: '2c3a40' },
    { t: 'box', at: [-0.6299999999999999,2,0.1], size: [0.05,0.65,1.8], color: '2c3a40' },
    { t: 'rods', lines: [[[-0.5,0.52,-0.75],[-0.5,0.52,-1.0499999999999998],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[-0.5,0.52,0.95],[-0.5,0.52,1.25],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[4.6,0.52,-0.75],[4.6,0.52,-1.0499999999999998],0.52]], color: '1c1e20' },
    { t: 'rods', lines: [[[4.6,0.52,0.95],[4.6,0.52,1.25],0.52]], color: '1c1e20' }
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

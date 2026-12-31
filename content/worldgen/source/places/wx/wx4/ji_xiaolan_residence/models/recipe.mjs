// Ji Xiaolan Residence: Former home of the scholar Ji Xiaolan: a grey brick street front with red-framed arched windows and a parapet, the wisteria pergola with the name board before the red door, and tiled courtyard houses behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ji_xiaolan_residence',
  title: 'Ji Xiaolan Residence',
  anchor: [116.38094439,39.88867085],
  heading: -4,
  description: 'Former home of the scholar Ji Xiaolan: a grey brick street front with red-framed arched windows and a parapet, the wisteria pergola with the name board before the red door, and tiled courtyard houses behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f8c86', trim: 'b4b0a8', roof: '5c6062', base: '8a867e', glass: '2e4438', door: 'a8302a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,20,5,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      faces: { "1": 'slits', "3": 'slits' },
      base: { h: 0.5, out: 0.1 },
      courses: false,
      cornice: 'classical',
      corniceColor: 'b4b0a8',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [0,-20,18,6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.5, frame: '8a2a22' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: '6a6c6a',
      roof: { type: 'gable', pitch: 30, over: 0.5, gableColor: '8f8c86' }
    },
    {
      of: { rect: [-7,-10.5,5,12,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.5, frame: '8a2a22' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: '6a6c6a',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 90, gableColor: '8f8c86' }
    },
    {
      of: { rect: [7,-10.5,5,12,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.5, frame: '8a2a22' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: '6a6c6a',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 90, gableColor: '8f8c86' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.4000000000000004,
      y: 1.3,
      w: 2,
      h: 3,
      head: 'round',
      lights: [3,3],
      frame: 'a8302a',
      glass: '2e4438'
    },
    {
      t: 'rods',
      near: 2,
      color: 'b4b0a8',
      lines: [
        [[-6.38,3.3,2.55],[-6.47286697033623,3.7668737874854092,2.55],0.14],
        [[-6.47286697033623,3.7668737874854092,2.55],[-6.737329726952412,4.1626702730475875,2.55],0.14],
        [[-6.737329726952412,4.1626702730475875,2.55],[-7.13312621251459,4.42713302966377,2.55],0.14],
        [[-7.13312621251459,4.42713302966377,2.55],[-7.6,4.52,2.55],0.14],
        [[-7.6,4.52,2.55],[-8.06687378748541,4.42713302966377,2.55],0.14],
        [[-8.06687378748541,4.42713302966377,2.55],[-8.462670273047587,4.1626702730475875,2.55],0.14],
        [[-8.462670273047587,4.1626702730475875,2.55],[-8.727133029663769,3.7668737874854097,2.55],0.14],
        [[-8.727133029663769,3.7668737874854097,2.55],[-8.82,3.3,2.55],0.14]
      ]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.1,
      y: 1.3,
      w: 2,
      h: 3,
      head: 'round',
      lights: [3,3],
      frame: 'a8302a',
      glass: '2e4438'
    },
    {
      t: 'rods',
      near: 2,
      color: 'b4b0a8',
      lines: [
        [[-2.6799999999999997,3.3,2.55],[-2.77286697033623,3.7668737874854092,2.55],0.14],
        [[-2.77286697033623,3.7668737874854092,2.55],[-3.0373297269524118,4.1626702730475875,2.55],0.14],
        [[-3.0373297269524118,4.1626702730475875,2.55],[-3.4331262125145905,4.42713302966377,2.55],0.14],
        [[-3.4331262125145905,4.42713302966377,2.55],[-3.9,4.52,2.55],0.14],
        [[-3.9,4.52,2.55],[-4.366873787485409,4.42713302966377,2.55],0.14],
        [[-4.366873787485409,4.42713302966377,2.55],[-4.762670273047588,4.1626702730475875,2.55],0.14],
        [[-4.762670273047588,4.1626702730475875,2.55],[-5.027133029663769,3.7668737874854097,2.55],0.14],
        [[-5.027133029663769,3.7668737874854097,2.55],[-5.12,3.3,2.55],0.14]
      ]
    },
    { t: 'door', mass: 0, edge: 0, x: 3, w: 1.5, h: 3.2, head: 'round', color: 'a8302a' },
    { t: 'door', mass: 0, edge: 0, x: 12.6, w: 2.2, h: 3.2, color: 'a8302a' },
    { t: 'window', mass: 0, edge: 0, x: 17.4, y: 1.2, w: 1.8, h: 2.8, head: 'round', frame: 'a8302a', glass: '2e4438' },
    { t: 'box', at: [-9.6,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-8.94,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-8.28,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-7.619999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-6.959999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-6.299999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-5.64,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-4.9799999999999995,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-4.319999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-3.6599999999999993,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-2.999999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-2.339999999999999,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-1.6799999999999997,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-1.0199999999999996,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [-0.35999999999999943,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [0.3000000000000007,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [0.9600000000000009,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [1.620000000000001,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [2.280000000000001,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [2.9400000000000013,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [3.6000000000000014,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [4.260000000000002,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [4.920000000000002,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [5.580000000000002,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [6.24,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [6.9,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [7.5600000000000005,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [8.22,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [8.88,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [9.540000000000001,5.55,2.4], size: [0.18,0.6,0.18], color: 'a09c94', deg: 0, near: 2 },
    { t: 'box', at: [0,6.15,2.4], size: [20,0.18,0.35], color: 'b4b0a8', deg: 0 },
    { t: 'box', at: [-10,5.4,2.4], size: [0.5,1.2,0.5], color: 'b4b0a8', deg: 0 },
    { t: 'box', at: [-5.8,5.4,2.4], size: [0.5,1.2,0.5], color: 'b4b0a8', deg: 0 },
    { t: 'box', at: [-1.8,5.4,2.4], size: [0.5,1.2,0.5], color: 'b4b0a8', deg: 0 },
    { t: 'box', at: [9.9,5.4,2.4], size: [0.5,1.2,0.5], color: 'b4b0a8', deg: 0 },
    {
      t: 'sheet',
      color: 'a09c94',
      faces: [[[-9.6,6.3,2.55],[-6,6.3,2.55],[-7.8,7.2,2.55]],[[-6,6.3,2.25],[-9.6,6.3,2.25],[-7.8,7.2,2.25]]]
    },
    { t: 'box', at: [-7.4,0,3.4], size: [1.8,1.3,0.5], color: 'd0ccc0', deg: 0 },
    { t: 'box', at: [-0.6,0,5.6], size: [0.36,4.3,0.36], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-0.6,4.3,4.3], size: [0.22,0.24,3.6], color: '9a8a74', deg: 0 },
    { t: 'box', at: [2.6,0,5.6], size: [0.36,4.3,0.36], color: 'b08a48', deg: 0 },
    { t: 'box', at: [2.6,4.3,4.3], size: [0.22,0.24,3.6], color: '9a8a74', deg: 0 },
    { t: 'box', at: [6.2,0,5.6], size: [0.36,4.3,0.36], color: 'b08a48', deg: 0 },
    { t: 'box', at: [6.2,4.3,4.3], size: [0.22,0.24,3.6], color: '9a8a74', deg: 0 },
    { t: 'box', at: [9.4,0,5.6], size: [0.36,4.3,0.36], color: 'b08a48', deg: 0 },
    { t: 'box', at: [9.4,4.3,4.3], size: [0.22,0.24,3.6], color: '9a8a74', deg: 0 },
    { t: 'box', at: [4.4,4.54,5.6], size: [11,0.24,0.28], color: '9a8a74', deg: 0 },
    { t: 'box', at: [4.4,4.54,4.2], size: [11,0.2,0.2], color: '9a8a74', deg: 0 },
    { t: 'box', at: [4.4,4.54,3], size: [11,0.2,0.2], color: '9a8a74', deg: 0 },
    { t: 'box', at: [4.4,3.5,5.85], size: [3.6,0.8,0.12], color: '4a2418', deg: 0 },
    { t: 'box', at: [4.4,3.72,5.93], size: [2.7,0.36,0.06], color: 'e8e0cc', deg: 0 },
    { t: 'box', at: [-0.8,4.1,5.5], size: [0.26,0.45,0.24], color: 'b59ad0', deg: 0, near: 1 },
    {
      t: 'box',
      at: [2.0999999999999996,3.6999999999999997,5.8],
      size: [0.26,0.8500000000000001,0.24],
      color: '7a5aa8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [5,4.27,6.1], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [7.8999999999999995,3.9,5.5], size: [0.26,0.65,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [0.19999999999999996,3.5,5.8], size: [0.26,1.05,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [3.1000000000000005,4.27,6.1], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [5.999999999999999,4.27,5.5], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [8.9,3.3,5.8], size: [0.26,1.25,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [1.2,3.9,6.1], size: [0.26,0.65,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [4.099999999999999,4.27,5.5], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [7.000000000000001,4.1,5.8], size: [0.26,0.45,0.24], color: '7a5aa8', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-0.7000000000000004,3.6999999999999997,6.1],
      size: [0.26,0.8500000000000001,0.24],
      color: '7a5aa8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.1999999999999984,3.3,5.5], size: [0.26,1.25,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [5.099999999999997,4.27,5.8], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [8.000000000000002,3.5,6.1], size: [0.26,1.05,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [0.3000000000000014,4.1,5.5], size: [0.26,0.45,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [3.2,4.27,5.8], size: [0.26,0.28,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [6.099999999999999,4.27,6.1], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [8.999999999999996,3.9,5.5], size: [0.26,0.65,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [1.3000000000000032,3.5,5.8], size: [0.26,1.05,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [4.200000000000002,4.27,6.1], size: [0.26,0.28,0.24], color: 'b59ad0', deg: 0, near: 1 },
    {
      t: 'box',
      at: [7.1000000000000005,3.6999999999999997,5.5],
      size: [0.26,0.8500000000000001,0.24],
      color: '7a5aa8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-0.6000000000000008,3.3,5.8], size: [0.26,1.25,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [2.300000000000005,3.9,6.1], size: [0.26,0.65,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [5.199999999999997,4.27,5.5], size: [0.26,0.28,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [8.100000000000001,4.1,5.8], size: [0.26,0.45,0.24], color: '7a5aa8', deg: 0, near: 1 },
    {
      t: 'box',
      at: [0.3999999999999939,3.6999999999999997,6.1],
      size: [0.26,0.8500000000000001,0.24],
      color: '7a5aa8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [3.3,4.27,5.5], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [6.2000000000000055,4.27,5.8], size: [0.26,0.28,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [9.099999999999996,3.5,6.1], size: [0.26,1.05,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [1.4000000000000028,4.1,5.5], size: [0.26,0.45,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [4.2999999999999945,4.27,5.8], size: [0.26,0.28,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [7.2,3.3,6.1], size: [0.26,1.25,0.24], color: 'b59ad0', deg: 0, near: 1 },
    { t: 'box', at: [-0.499999999999994,3.9,5.5], size: [0.26,0.65,0.24], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [-0.4,4.78,3.4], size: [0.7,0.3,0.7], color: '7a5aa8', deg: 0, near: 1 },
    { t: 'box', at: [0.35,4.78,4.2], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 31, near: 1 },
    { t: 'box', at: [1.1,4.78,5], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 62, near: 1 },
    { t: 'box', at: [1.85,4.78,3.4], size: [0.7,0.3,0.7], color: '7a5aa8', deg: 93, near: 1 },
    { t: 'box', at: [2.6,4.78,4.2], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 124, near: 1 },
    { t: 'box', at: [3.35,4.78,5], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 155, near: 1 },
    { t: 'box', at: [4.1,4.78,3.4], size: [0.7,0.3,0.7], color: '7a5aa8', deg: 186, near: 1 },
    { t: 'box', at: [4.85,4.78,4.2], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 217, near: 1 },
    { t: 'box', at: [5.6,4.78,5], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 248, near: 1 },
    { t: 'box', at: [6.35,4.78,3.4], size: [0.7,0.3,0.7], color: '7a5aa8', deg: 279, near: 1 },
    { t: 'box', at: [7.1,4.78,4.2], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 310, near: 1 },
    { t: 'box', at: [7.85,4.78,5], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 341, near: 1 },
    { t: 'box', at: [8.6,4.78,3.4], size: [0.7,0.3,0.7], color: '7a5aa8', deg: 372, near: 1 },
    { t: 'box', at: [9.35,4.78,4.2], size: [0.7,0.3,0.7], color: '8a7a5a', deg: 403, near: 1 },
    { t: 'box', at: [1,0,7.4], size: [5,0.9,0.5], color: 'b8b0a0', deg: 0 },
    { t: 'box', at: [9.5,0,7.4], size: [5,0.9,0.5], color: 'b8b0a0', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, x: 12.6, w: 3, h: 0.5, n: 3 }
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

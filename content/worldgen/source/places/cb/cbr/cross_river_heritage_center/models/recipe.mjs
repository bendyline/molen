// Cross River Heritage Center: The Cross River Heritage Center: a low former inn in gray-green shingles with two steep front gables with pale half-timbering, a small dormer between them, a dark red awning with its name over the door and a ramp along the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cross_river_heritage_center',
  title: 'Cross River Heritage Center',
  anchor: [-90.89714987,47.54350366],
  heading: -43,
  description: 'The Cross River Heritage Center: a low former inn in gray-green shingles with two steep front gables with pale half-timbering, a small dormer between them, a dark red awning with its name over the door and a ramp along the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 1.5,
  tone: { wall: '868a79', roof: '595b5c', trim: 'd8d2c2', base: '77736a', glass: '34424a', door: '6e2b2b' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.35,0.3,26,7.6,0] },
      h: 3.5,
      face: 'blank',
      base: { h: 0.4, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, gableColor: '868a79' }
    },
    {
      of: { rect: [-9.6,2.2,7.4,8.2,0] },
      h: 3.55,
      y: 0.001,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.4, gableColor: 'a58c7e' }
    },
    {
      of: { rect: [-1.3,3.6,7.8,11.2,0] },
      h: 3.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 46, over: 0.4, gableColor: 'a58c7e' }
    },
    {
      of: { rect: [7.6,-3.6,9.8,5.6,0] },
      h: 3.3,
      face: { style: 'cottage', bay: 3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'd8d2c2',
      slot: 'paint',
      lines: [
        [[-13.200000000000001,3.72,6.36],[-5.999999999999999,3.72,6.36],0.1],
        [[-11.265,5.495,6.36],[-7.935,5.495,6.36],0.08],
        [[-11.154,3.7,6.36],[-11.154,5.612,6.36],0.08],
        [[-10.34,3.7,6.36],[-10.34,6.470000000000001,6.36],0.08],
        [[-8.86,3.7,6.36],[-8.86,6.470000000000001,6.36],0.08],
        [[-8.046,3.7,6.36],[-8.046,5.612,6.36],0.08],
        [[-12.634,3.75,6.36],[-11.228,5.434000000000001,6.36],0.08],
        [[-13.3,3.6,6.66],[-9.6,7.5,6.66],0.12],
        [[-6.566,3.75,6.36],[-7.9719999999999995,5.434000000000001,6.36],0.08],
        [[-5.8999999999999995,3.6,6.66],[-9.6,7.5,6.66],0.12]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'd8d2c2',
      slot: 'paint',
      lines: [
        [[-5.1000000000000005,3.77,9.26],[2.4999999999999996,3.77,9.26],0.1],
        [[-3.0549999999999997,5.5725,9.26],[0.45499999999999985,5.5725,9.26],0.08],
        [[-2.9379999999999997,3.75,9.26],[-2.9379999999999997,5.691,9.26],0.08],
        [[-2.08,3.75,9.26],[-2.08,6.5600000000000005,9.26],0.08],
        [[-0.52,3.75,9.26],[-0.52,6.5600000000000005,9.26],0.08],
        [[0.33799999999999986,3.75,9.26],[0.33799999999999986,5.691,9.26],0.08],
        [[-4.498,3.8,9.26],[-3.016,5.5120000000000005,9.26],0.08],
        [[-5.2,3.65,9.56],[-1.3,7.6,9.56],0.12],
        [[1.898,3.8,9.26],[0.4159999999999999,5.5120000000000005,9.26],0.08],
        [[2.5999999999999996,3.65,9.56],[-1.3,7.6,9.56],0.12]
      ],
      near: 1
    },
    { t: 'window', at: [-10.15,6.33], deg: 0, y: 3.95, w: 0.9, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-9.05,6.33], deg: 0, y: 3.95, w: 0.9, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-1.85,9.23], deg: 0, y: 4, w: 0.9, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-0.75,9.23], deg: 0, y: 4, w: 0.9, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-10.7,6.33], deg: 0, y: 1.15, w: 1, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-9.6,6.33], deg: 0, y: 1.15, w: 1, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-8.5,6.33], deg: 0, y: 1.15, w: 1, h: 1.35, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-4.1,9.23], deg: 0, y: 0.8, w: 0.95, h: 1.6, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [-3.05,9.23], deg: 0, y: 0.8, w: 0.95, h: 1.6, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [0.45,9.23], deg: 0, y: 0.8, w: 0.95, h: 1.6, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [1.5,9.23], deg: 0, y: 0.8, w: 0.95, h: 1.6, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [4.1,4.13], deg: 0, y: 1.15, w: 0.85, h: 1.3, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [7.9,4.13], deg: 0, y: 1.15, w: 0.85, h: 1.3, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [9,4.13], deg: 0, y: 1.15, w: 0.85, h: 1.3, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'window', at: [10.1,4.13], deg: 0, y: 1.15, w: 0.85, h: 1.3, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    { t: 'door', at: [-1.3,9.23], deg: 0, w: 1.3, h: 2.4, color: '6e2b2b' },
    { t: 'box', at: [-5.6,3.9,3.3], size: [1.6,1.7,1.8], color: '868a79', deg: 0 },
    {
      t: 'sheet',
      faces: [
        [[-6.6,5.5,4.4],[-5.6,6.3,4.4],[-5.6,6.3,1.6],[-6.6,5.5,1.6]],
        [[-5.6,6.3,4.4],[-4.6,5.5,4.4],[-4.6,5.5,1.6],[-5.6,6.3,1.6]]
      ],
      color: '595b5c',
      slot: 'roof'
    },
    {
      t: 'sheet',
      faces: [[[-6.4,5.55,4.21],[-4.8,5.55,4.21],[-5.6,6.22,4.21],[-5.6,6.22,4.21]]],
      color: 'a58c7e',
      slot: 'paint'
    },
    { t: 'window', at: [-5.6,4.23], deg: 0, y: 4.35, w: 1, h: 0.95, head: 'flat', lights: [2,2], color: 'e6e2d4' },
    {
      t: 'sheet',
      faces: [[[-4.9,3.45,9.25],[2.3,3.45,9.25],[2.3,3.05,10.35],[-4.9,3.05,10.35]]],
      color: '7e2f31',
      slot: 'paint'
    },
    { t: 'box', at: [-1.3,2.55,10.35], size: [7.2,0.55,0.08], color: '7e2f31', slot: 'paint', deg: 0 },
    {
      t: 'sign',
      at: [-1.3,10.42],
      deg: 0,
      y: 2.68,
      text: 'CROSS RIVER HERITAGE CENTER',
      h: 0.3,
      w: 6.8,
      color: 'efeae0'
    },
    { t: 'boxes', color: '8b8376', at: [[-1.3,0,10.4,7.6,0.45,2]] },
    {
      t: 'rods',
      color: 'a89c86',
      slot: 'paint',
      near: 1,
      lines: [
        [[-5.1,1.35,11.35],[5.2,1.05,11.35],0.05],
        [[-5.1,0.95,11.35],[5.2,0.6499999999999999,11.35],0.05],
        [[-5.1,0,11.35],[-5.1,1.36,11.35],0.05],
        [[-3.63,0,11.35],[-3.63,1.3170000000000002,11.35],0.05],
        [[-2.1599999999999997,0,11.35],[-2.1599999999999997,1.274,11.35],0.05],
        [[-0.6899999999999995,0,11.35],[-0.6899999999999995,1.231,11.35],0.05],
        [[0.7800000000000002,0,11.35],[0.7800000000000002,1.1880000000000002,11.35],0.05],
        [[2.25,0,11.35],[2.25,1.145,11.35],0.05],
        [[3.7200000000000006,0,11.35],[3.7200000000000006,1.102,11.35],0.05],
        [[5.1899999999999995,0,11.35],[5.1899999999999995,1.0590000000000002,11.35],0.05]
      ]
    },
    { t: 'chimneys', at: [[9.2,0.3,7.6,0.9,0.8,0],[-12,0.3,7.6,0.8,0.8,0]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Hinglaj Mata Temple: Hinglaj Mata Temple, a small cave shrine at the foot of a canyon wall in Hingol National Park: a rock overhang closed by low ochre walls with round openings, a tiled platform with rails, and red and orange pilgrim flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hinglaj_mata_temple',
  title: 'Hinglaj Mata Temple',
  anchor: [65.515437,25.5130445],
  heading: -5.759586531581287,
  description: 'Hinglaj Mata Temple, a small cave shrine at the foot of a canyon wall in Hingol National Park: a rock overhang closed by low ochre walls with round openings, a tiled platform with rails, and red and orange pilgrim flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: 180,
  ground: false,
  tone: {
    wall: 'c9a873',
    wall2: 'd9cdb8',
    trim: 'd8c9a4',
    roof: '8a7a66',
    base: 'b7a07c',
    glass: '2a201b',
    door: '3a2a20',
    gold: 'd9a63a'
  },
  mat: { wall: 'plaster_lime', wall2: 'stucco', trim: 'stone_limestone', roof: 'metal_painted', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-1.2,13,6.4,180] },
      h: 0.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'd8d0c0' }
    },
    {
      of: { rect: [0,3.6,12.4,4,180] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      slot: 'base',
      color: '3a2d25',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '4a3a2e' }
    },
    {
      of: { rect: [8.6,-0.4,5,4.4,180] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 0.9, h: 1.1 },
      base: false,
      roof: { type: 'flat', parapet: 0.3, color: 'b9a98c' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: -4.6,
      thick: 0.45,
      y: 0.9,
      h: 3.1,
      n: 3,
      w: 2.9,
      open: 2.6,
      bay: 4,
      u0: 0.4,
      u1: 12.6,
      color: 'c9a873',
      roof: 0
    },
    {
      t: 'prism',
      of: {
        ring: [[22.5,8.54],[17.29,6.25],[12.99,3.71],[9.69,2.9],[6.99,5.45],[2.4,5.45],[-3,5.45],[-7.18,5.45],[-10.24,2.66],[-13.68,3.56],[-18.12,5.61],[-21.05,9.03],[-20.7,19],[0,20.7],[20.01,18.6]]
      },
      y: 0,
      h: 1.7,
      slot: 'base',
      color: 'b2946c'
    },
    {
      t: 'prism',
      of: {
        ring: [[21.74,9.01],[17.85,7.02],[13.13,4.75],[9.34,4.17],[7.25,6.05],[2.25,6.05],[-2.5,6.05],[-6.71,6.05],[-9.58,3.6],[-14.03,4.22],[-18.11,6.14],[-21.05,10.12],[-19.88,19],[0,20.89],[21.01,18.6]]
      },
      y: 1.64,
      h: 1.36,
      slot: 'base',
      color: '9d7f5a'
    },
    {
      t: 'prism',
      of: {
        ring: [[21.92,8.19],[17.86,5.91],[12.78,4.23],[9.55,3.14],[7.46,5.45],[2.16,5.45],[-2.75,5.45],[-6.62,5.45],[-9.39,3.38],[-13.69,3.58],[-18.33,6.45],[-21.98,8.82],[-21.05,19],[0,20.51],[20.72,18.6]]
      },
      y: 2.94,
      h: 1.6600000000000001,
      slot: 'base',
      color: 'bb9d74'
    },
    {
      t: 'prism',
      of: {
        ring: [[21.99,10.1],[17.05,7.94],[12.89,4.62],[9.73,3.18],[6.96,1.72],[2.67,1.14],[-2.39,1.18],[-6.89,1.48],[-10.2,2.77],[-14.24,4.54],[-18.01,7.28],[-21.63,10.17],[-20.8,19],[0,20.24],[21.05,18.6]]
      },
      y: 4.54,
      h: 1.56,
      slot: 'base',
      color: 'c3a67d'
    },
    {
      t: 'prism',
      of: {
        ring: [[21.53,9.68],[16.81,7.23],[12.56,4.67],[9.2,3.13],[6.76,1.29],[2.64,1.34],[-2.39,0.64],[-7.21,1.51],[-9.38,3.12],[-13.44,4.83],[-17.06,6.88],[-20.7,10.43],[-19.19,18.8],[0,21.01],[19.54,18.6]]
      },
      y: 6.04,
      h: 1.06,
      slot: 'base',
      color: 'a08360'
    },
    {
      t: 'prism',
      of: {
        ring: [[20.44,11.96],[16.73,9.43],[12.21,6.57],[8.61,4.27],[6.1,3.31],[1.82,2.54],[-2.06,3.14],[-6.55,3.11],[-9.02,4.64],[-12.98,7.07],[-16.96,8.5],[-20.07,12.47],[-16.6,18.6],[0,21.05],[18.58,18.6]]
      },
      y: 7.04,
      h: 2.06,
      slot: 'base',
      color: 'c0a279'
    },
    {
      t: 'prism',
      of: {
        ring: [[20.05,12.48],[16.16,9.23],[11.16,6.81],[8.44,4.58],[6.2,2.98],[2.46,2.72],[-2.33,2.66],[-6.01,3.4],[-8.69,4.56],[-12.48,7.25],[-16.35,9.42],[-19.26,12.07],[-16.09,18.4],[0,20.83],[16.36,18.6]]
      },
      y: 9.04,
      h: 1.36,
      slot: 'base',
      color: 'ab8e68'
    },
    {
      t: 'prism',
      of: {
        ring: [[19.18,12.83],[14.74,10.83],[10.82,8.9],[8.3,6.24],[5.53,4.24],[1.57,3.66],[-2.24,4.09],[-6.51,4.6],[-8.91,6.56],[-12.32,8.32],[-15.19,10.53],[-18.88,14.34],[-13.11,18.2],[0,20.42],[15.69,18.6]]
      },
      y: 10.34,
      h: 2.16,
      slot: 'base',
      color: 'c5a981'
    },
    {
      t: 'prism',
      of: {
        ring: [[17.79,13.02],[14.74,10.9],[10.94,9.14],[7.93,6.47],[5.68,5.59],[1.54,3.9],[-2.23,4.94],[-5.46,4.81],[-7.59,6.73],[-11.55,8.91],[-14.39,10.28],[-17.98,14.53],[-11.62,18],[0,19.93],[13.6,18.6]]
      },
      y: 12.44,
      h: 1.1600000000000001,
      slot: 'base',
      color: 'a68a65'
    },
    {
      t: 'prism',
      of: {
        ring: [[17.67,14.93],[13.75,12.04],[10.18,9.51],[7.66,8.41],[5.06,6.37],[1.61,6.03],[-2.15,5.89],[-5.33,6.06],[-8.03,8.44],[-10.9,10.37],[-14.57,12.29],[-17.48,15.26],[-11.22,17.8],[0,20.7],[12.37,18.6]]
      },
      y: 13.54,
      h: 1.6600000000000001,
      slot: 'base',
      color: 'bfa37b'
    },
    { t: 'box', at: [0.2,4.3,3.4], size: [13.6,0.4,5], slot: 'base', color: '4b392e' },
    { t: 'rock', at: [-9.6,-6.2], w: 3.2, d: 2.6, h: 1.8, shape: 'boulder', rough: 0.12, seed: 31, color: 'c9b08a' },
    { t: 'rock', at: [7.8,-7.2], w: 2.6, d: 2.2, h: 1.4, shape: 'boulder', rough: 0.12, seed: 33, color: 'c2a680' },
    { t: 'box', at: [0,0.95,1.1], size: [2.8,2.1,1], slot: 'trim', color: 'e0702a' },
    { t: 'box', at: [0,1.5,1.05], size: [2.2,1.1,1.1], slot: 'trim', color: 'e2b04a' },
    { t: 'box', at: [0,3.05,1.1], size: [3.1,0.35,1.3], slot: 'trim', color: 'c8372b' },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 0.9, color: 'c9c4b8', kind: 'metal' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 4.4, h: 0.9, out: 0.34 },
    { t: 'relief', mass: 0, edge: 0, x: 2, w: 3.4, y: 0.92, h: 0.75, d: -0.1, color: 'c8372b' },
    { t: 'relief', mass: 0, edge: 0, x: 11, w: 3.4, y: 0.92, h: 0.75, d: -0.1, color: 'c8372b' },
    {
      t: 'rods',
      slot: 'trim',
      color: 'b9b2a4',
      lines: [
        [[5.9,0,-4.1],[5.9,8.2,-4.1],0.05],
        [[3.6,0,-4.9],[3.6,6.6,-4.9],0.05],
        [[-3.7,0,-4.9],[-3.7,7,-4.9],0.05],
        [[-6,0,-4.1],[-6,8.6,-4.1],0.05],
        [[-8.2,0,-2.6],[-8.2,7.4,-2.6],0.05],
        [[7.2,0,-3.4],[7.2,7,-3.4],0.05]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c8372b',
      faces: [[[5.9,8.149999999999999,-4.1],[4.4,7.449999999999999,-3.8499999999999996],[5.9,6.799999999999999,-4.1]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e0702a',
      faces: [[[3.6,6.55,-4.9],[2.1,5.85,-4.65],[3.6,5.199999999999999,-4.9]]]
    },
    { t: 'sheet', slot: 'trim', color: 'e0702a', faces: [[[-3.7,6.95,-4.9],[-5.2,6.25,-4.65],[-3.7,5.6,-4.9]]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c8372b',
      faces: [[[-6,8.549999999999999,-4.1],[-7.5,7.85,-3.8499999999999996],[-6,7.199999999999999,-4.1]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e0702a',
      faces: [[[-8.2,7.3500000000000005,-2.6],[-9.7,6.65,-2.35],[-8.2,6,-2.6]]]
    },
    { t: 'sheet', slot: 'trim', color: 'c8372b', faces: [[[7.2,6.95,-3.4],[5.7,6.25,-3.15],[7.2,5.6,-3.4]]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'd9a63a',
      lines: [
        [[-2.7,0,-3.9],[-2.7,4.4,-3.9],0.05],
        [[-2.25,3.2,-3.9],[-3.15,3.2,-3.9],0.05],
        [[-2.25,3.2,-3.9],[-2.2,4.2,-3.9],0.05],
        [[-3.15,3.2,-3.9],[-3.2,4.2,-3.9],0.05]
      ]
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

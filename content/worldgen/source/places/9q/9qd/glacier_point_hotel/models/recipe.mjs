// Glacier Point Hotel: The Glacier Point Hotel of 1917 above Yosemite Valley, burned in 1969: a timber lodge in mottled brown shingles with a tall front gable, three rows of white balconies on wooden braces, steep roofs with small cross gables and the older two-storey Mountain House beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glacier_point_hotel',
  title: 'Glacier Point Hotel',
  anchor: [-119.57311,37.72801],
  heading: -20,
  description: 'The Glacier Point Hotel of 1917 above Yosemite Valley, burned in 1969: a timber lodge in mottled brown shingles with a tall front gable, three rows of white balconies on wooden braces, steep roofs with small cross gables and the older two-storey Mountain House beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.5,
    z: -39.7,
    step: 6,
    nx: 14,
    h: [2.3,1.9,1.5,1,0.3,-0.6,-1.6,-3,-4.6,-6.2,-7.6,-9.1,-9.6,-9.7,2.5,2.2,1.8,1.5,0.9,0.3,-0.6,-1.7,-2.9,-4.3,-5.7,-7,-7.6,-8,2.7,2.4,2.1,1.7,1.2,0.6,0,-0.7,-1.5,-2.5,-3.7,-4.9,-5.6,-6.3,2.5,2.4,2.3,2,1.5,1,0.5,-0.1,-0.8,-1.8,-2.7,-3.5,-4.1,-4.7,2,2,1.9,1.8,1.5,1.2,0.9,0.5,-0.1,-1,-1.9,-2.5,-3.1,-3.5,1.5,1.6,1.6,1.5,1.3,1,0.6,0.3,-0.2,-0.8,-1.4,-1.6,-2,-2.3,0,0.4,0.8,0.9,0.9,0.8,0.4,0,-0.6,-1.2,-1.7,-1.8,-2,-1.6,-1.5,-1,-0.6,-0.5,-0.4,-0.5,-0.6,-0.8,-1.1,-1.6,-1.9,-2,-2.1,-1.4,-3.5,-2.6,-2,-1.9,-1.8,-2,-2.2,-2.4,-2.8,-3.1,-3.1,-2.9,-2.5,-1.1,-6,-5.1,-4.5,-4,-3.7,-3.7,-3.8,-4,-4.4,-4.8,-4.8,-4.7,-4.3,-3.3,-8.5,-7.6,-7,-6.4,-6.1,-6,-6,-6.1,-6.3,-6.5,-6.6,-6.6,-6.3,-5.7,-10.9,-10.1,-9.4,-8.8,-8.4,-8.3,-8.2,-8.3,-8.5,-8.7,-9,-9.1,-9,-8.6,-13.3,-12.5,-11.8,-11.2,-10.9,-10.7,-10.6,-10.6,-10.6,-11,-11.5,-11.9,-12.1,-12.1]
  }
};

const design = {
  deg: -37,
  tone: { wall: '6b5646', trim: 'e4ddcc', roof: '5a5048', base: '7d776c', glass: '2c353a', door: '4a3628' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,0,17,22,-37] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 2.5, w: 1.25, h: 0.6, lights: [2,2], surround: 'flat', trim: 'e4ddcc', frame: 'e4ddcc' },
      base: { h: 0.7, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, over: 1.3, gables: [0,2], verge: 'board' }
    },
    {
      of: { rect: [-15.58,9.24,20,14,-37] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.5, w: 1.25, h: 0.6, lights: [2,2], surround: 'flat', trim: 'e4ddcc', frame: 'e4ddcc' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, over: 0.9, dir: 37, verge: 'board' }
    },
    {
      of: { rect: [12.58,-10.73,17,16,-37] },
      y: 0.02,
      h: 6.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.5, w: 1.25, h: 0.6, lights: [2,2], surround: 'flat', trim: 'e4ddcc', frame: 'e4ddcc' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 1 }
    },
    {
      of: { rect: [-4.57,12.21,4.6,5,-37] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.6, gables: [0,2], verge: 'board' }
    },
    {
      of: { rect: [29.34,-25.87,18,8.5,-37] },
      h: 6,
      floors: 2,
      color: '9a8a74',
      face: { style: 'georgian', bay: 2.4, w: 1, h: 0.6, lights: [2,2], surround: 'flat', trim: 'e4ddcc', frame: 'e4ddcc' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 1, verge: 'board' }
    }
  ],
  parts: [
    { t: 'balcony', mass: 0, edge: 0, y: 3.25, w: 15.4, depth: 1.5, color: 'e4ddcc' },
    { t: 'balcony', mass: 0, edge: 0, y: 6.4, w: 14.4, depth: 1.5, color: 'e4ddcc' },
    { t: 'balcony', mass: 0, edge: 0, y: 9.55, w: 10.6, depth: 1.5, color: 'e4ddcc' },
    {
      t: 'rods',
      color: 'e4ddcc',
      near: 2,
      lines: [
        [[0.9,2.1,13.16],[1.59,3.05,14.08],0.09],
        [[3.2,2.1,11.42],[3.89,3.05,12.34],0.09],
        [[5.5,2.1,9.69],[6.19,3.05,10.61],0.09],
        [[7.8,2.1,7.96],[8.49,3.05,8.88],0.09],
        [[10.1,2.1,6.23],[10.79,3.05,7.14],0.09],
        [[12.4,2.1,4.49],[13.09,3.05,5.41],0.09],
        [[1.3,5.25,12.86],[1.99,6.2,13.78],0.09],
        [[3.44,5.25,11.24],[4.13,6.2,12.16],0.09],
        [[5.58,5.25,9.63],[6.27,6.2,10.55],0.09],
        [[7.72,5.25,8.02],[8.41,6.2,8.94],0.09],
        [[9.86,5.25,6.41],[10.55,6.2,7.32],0.09],
        [[12,5.25,4.79],[12.69,6.2,5.71],0.09],
        [[2.82,8.4,11.71],[3.51,9.350000000000001,12.63],0.09],
        [[4.35,8.4,10.56],[5.04,9.350000000000001,11.48],0.09],
        [[5.88,8.4,9.4],[6.58,9.350000000000001,10.32],0.09],
        [[7.42,8.4,8.25],[8.11,9.350000000000001,9.17],0.09],
        [[8.95,8.4,7.09],[9.64,9.350000000000001,8.01],0.09],
        [[10.48,8.4,5.94],[11.18,9.350000000000001,6.85],0.09]
      ]
    },
    { t: 'window', mass: 0, edge: 0, y: 13.6, w: 1.6, h: 1.3, frame: 'e4ddcc', lights: [3,2] },
    { t: 'window', mass: 0, edge: 0, u: 0.34, y: 9.75, w: 1.3, h: 2, frame: 'e4ddcc', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 9.75, w: 1.3, h: 2, frame: 'e4ddcc', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.66, y: 9.75, w: 1.3, h: 2, frame: 'e4ddcc', lights: [2,3] },
    { t: 'veranda', depth: 2.4, h: 2.9, bay: 3, r: 0.14, order: 'square', color: 'e4ddcc', roof: 0, mass: 1, edges: [0] },
    { t: 'gable', mass: 1, edge: 0, u: 0.28, w: 5.4, rise: 3.6, h: 1.2, out: 0.4, window: true },
    { t: 'gable', mass: 1, edge: 0, u: 0.72, w: 5.4, rise: 3.6, h: 1.2, out: 0.4, window: true },
    { t: 'dormers', mass: 2, edge: 0, n: 3, w: 2.2, h: 1.7, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 2, n: 4, w: 2, h: 1.6, roof: 'gable' },
    { t: 'door', at: [-3.03,14.25], w: 1.8, h: 2.5, color: '4a3628' },
    { t: 'chimneys', at: [[-9.19,4.42,14,2.2,2.2,-37],[5.18,-8.91,13,1.6,1.6,-37]], color: '8b8478' },
    {
      t: 'veranda',
      mass: 4,
      edges: [0],
      depth: 2.2,
      h: 2.9,
      bay: 2.6,
      r: 0.11,
      order: 'square',
      color: 'd8d0bc',
      roof: 0
    },
    {
      t: 'veranda',
      mass: 4,
      edges: [0],
      y: 3,
      depth: 2.2,
      h: 2.7,
      bay: 2.6,
      r: 0.11,
      order: 'square',
      color: 'd8d0bc',
      rail: 1
    },
    {
      t: 'boxes',
      near: 2,
      color: '8a7560',
      at: [[0.57,1.2,13.39,0.9,0.8,0.06,-37],[1.13,4.3,12.97,0.9,0.8,0.06,-37],[0.73,7.6,13.27,0.9,0.8,0.06,-37],[12.63,2,4.3,0.9,0.8,0.06,-37],[12.15,5,4.66,0.9,0.8,0.06,-37],[12.71,8,4.24,0.9,0.8,0.06,-37],[2.65,13,11.83,0.9,0.8,0.06,-37],[10.16,12.6,6.17,0.9,0.8,0.06,-37],[4.81,15.2,10.2,0.9,0.8,0.06,-37],[8.88,15,7.13,0.9,0.8,0.06,-37]]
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

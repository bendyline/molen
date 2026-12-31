// Archaeological Museum of Milos: Neoclassical museum in Plaka on Milos: a cream one-storey house on a raised terrace with a five-arched loggia on white columns, red clay balustrades, rusticated corners and wide white steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_milos',
  title: 'Archaeological Museum of Milos',
  anchor: [24.42362232,36.74384397],
  heading: -43.264,
  description: 'Neoclassical museum in Plaka on Milos: a cream one-storey house on a raised terrace with a five-arched loggia on white columns, red clay balustrades, rusticated corners and wide white steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.48,6.47],[12.06,6.61],[12.15,-7.1],[-11.38,-7.24]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e0d3b4', trim: 'ece5d2', roof: 'b0a794', base: '8d8272', glass: '2f4a5c', door: '3f5c6e' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: 'd7ccb0',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.25,-0.33,4.5,13.76,0] },
      y: 1.5,
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4, w: 1.3, h: 0.55 },
      faces: { "0": 'blank' },
      base: false,
      quoins: 'a08a70',
      cornice: 'classical',
      corniceColor: 'b09b80',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [9.8,-0.3,4.6,13.8,0] },
      y: 1.5,
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4, w: 1.3, h: 0.55 },
      faces: { "0": 'blank' },
      base: false,
      quoins: 'a08a70',
      cornice: 'classical',
      corniceColor: 'b09b80',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [0.25,-1.85,14.5,10.7,0] },
      y: 1.5,
      h: 4.98,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.25,4.95,14.5,2.9,0] },
      y: 5.7,
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'b09b80',
      roof: { type: 'flat', parapet: 0.15 }
    },
    { of: { rect: [0.25,-0.35,14.5,13.7,0] }, y: 1.5, h: 4.2, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 5,
      edges: [0],
      depth: 0,
      thick: 0.4,
      h: 4.2,
      bay: 2.9,
      w: 2.35,
      open: 3.9,
      head: 'round',
      color: 'ece9df',
      roof: 0
    },
    { t: 'box', at: [-6.85,2.3,6.3], size: [2.1,0.14,0.24], color: 'ece9df' },
    { t: 'box', at: [-7.6,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-7.225,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-6.85,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-6.475,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-6.1,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-3.95,2.3,6.3], size: [2.1,0.14,0.24], color: 'ece9df' },
    { t: 'box', at: [-4.7,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-4.325,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-3.95,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-3.575,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [-3.2,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [4.25,2.3,6.3], size: [2.1,0.14,0.24], color: 'ece9df' },
    { t: 'box', at: [3.5,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [3.875,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [4.25,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [4.625,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [5,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [7.15,2.3,6.3], size: [2.1,0.14,0.24], color: 'ece9df' },
    { t: 'box', at: [6.4,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [6.775,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [7.15,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [7.525,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    { t: 'box', at: [7.9,1.5,6.3], size: [0.18,0.8,0.18], color: 'b5603f' },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.20689655172413793,
      y: 0.9,
      w: 1.2,
      h: 2.5,
      head: 'flat',
      surround: 'flat',
      frame: '3f5c6e',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.38620689655172413,
      y: 0.9,
      w: 1.2,
      h: 2.5,
      head: 'flat',
      surround: 'flat',
      frame: '3f5c6e',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.6137931034482759,
      y: 0.9,
      w: 1.2,
      h: 2.5,
      head: 'flat',
      surround: 'flat',
      frame: '3f5c6e',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.7931034482758621,
      y: 0.9,
      w: 1.2,
      h: 2.5,
      head: 'flat',
      surround: 'flat',
      frame: '3f5c6e',
      lights: [2,4]
    },
    { t: 'door', mass: 3, edge: 0, u: 0.5, w: 1.7, h: 3.4, steps: 0 },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 1,
      w: 1.4,
      h: 2.5,
      head: 'flat',
      surround: 'pediment',
      frame: '3f5c6e',
      lights: [2,4],
      trim: 'b09b80'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 1,
      w: 1.4,
      h: 2.5,
      head: 'flat',
      surround: 'pediment',
      frame: '3f5c6e',
      lights: [2,4],
      trim: 'b09b80'
    },
    { t: 'box', at: [0.3,6.67,6.32], size: [23.5,0.1,0.2], color: 'ece5d2' },
    { t: 'box', at: [0.3,7.35,6.32], size: [23.5,0.16,0.28], color: 'ece5d2' },
    { t: 'box', at: [-11.35,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    { t: 'box', at: [-7.05,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    { t: 'box', at: [-2.3,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    { t: 'box', at: [2.8,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    { t: 'box', at: [7.55,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    { t: 'box', at: [11.95,6.65,6.32], size: [0.4,0.9,0.4], color: 'e0d3b4' },
    {
      t: 'boxes',
      color: 'b5603f',
      at: [[-11.1,6.76,6.32,0.18,0.6,0.18,0],[-10.655,6.76,6.32,0.18,0.6,0.18,0],[-10.209999999999999,6.76,6.32,0.18,0.6,0.18,0],[-9.765,6.76,6.32,0.18,0.6,0.18,0],[-9.32,6.76,6.32,0.18,0.6,0.18,0],[-8.875,6.76,6.32,0.18,0.6,0.18,0],[-8.43,6.76,6.32,0.18,0.6,0.18,0],[-7.984999999999999,6.76,6.32,0.18,0.6,0.18,0],[-7.539999999999999,6.76,6.32,0.18,0.6,0.18,0],[-1.754999999999999,6.76,6.32,0.18,0.6,0.18,0],[-1.3099999999999987,6.76,6.32,0.18,0.6,0.18,0],[-0.8650000000000002,6.76,6.32,0.18,0.6,0.18,0],[-0.41999999999999993,6.76,6.32,0.18,0.6,0.18,0],[0.025000000000000355,6.76,6.32,0.18,0.6,0.18,0],[0.47000000000000064,6.76,6.32,0.18,0.6,0.18,0],[0.9150000000000009,6.76,6.32,0.18,0.6,0.18,0],[1.3600000000000012,6.76,6.32,0.18,0.6,0.18,0],[1.8049999999999997,6.76,6.32,0.18,0.6,0.18,0],[2.25,6.76,6.32,0.18,0.6,0.18,0],[8.035000000000002,6.76,6.32,0.18,0.6,0.18,0],[8.480000000000002,6.76,6.32,0.18,0.6,0.18,0],[8.924999999999999,6.76,6.32,0.18,0.6,0.18,0],[9.37,6.76,6.32,0.18,0.6,0.18,0],[9.815,6.76,6.32,0.18,0.6,0.18,0],[10.26,6.76,6.32,0.18,0.6,0.18,0],[10.705,6.76,6.32,0.18,0.6,0.18,0],[11.15,6.76,6.32,0.18,0.6,0.18,0],[11.595,6.76,6.32,0.18,0.6,0.18,0]]
    },
    { t: 'box', at: [-4.7,6.76,6.32], size: [4.3,0.6,0.12], color: 'e0d3b4' },
    { t: 'box', at: [5.15,6.76,6.32], size: [4.3,0.6,0.12], color: 'e0d3b4' },
    { t: 'steps', at: [0.25,8.2], deg: 0, w: 6, h: 1.5, n: 8, out: 0.4 },
    { t: 'box', at: [-7.6,0,7.4], size: [9,1.3,0.8], color: '7b7062' },
    { t: 'box', at: [8.1,0,7.4], size: [9,1.3,0.8], color: '7b7062' },
    { t: 'rods', color: 'd8d8d4', lines: [[[-1.2,4.4,6.7],[-0.5,7,7.8],0.04]] },
    { t: 'box', at: [-0.2,6.3,7.85], size: [1.1,0.7,0.05], color: '3568a8' }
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

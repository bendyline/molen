// Carlisle Cathedral: Carlisle Cathedral: red sandstone, a short stump of nave with its buttressed west wall, gabled transepts, a square battlemented crossing tower and a long pinnacled choir ending in the great east window, under lead grey roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carlisle_cathedral',
  title: 'Carlisle Cathedral',
  anchor: [-2.9385,54.8947359],
  heading: 89,
  description: 'Carlisle Cathedral: red sandstone, a short stump of nave with its buttressed west wall, gabled transepts, a square battlemented crossing tower and a long pinnacled choir ending in the great east window, under lead grey roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9a6a58', trim: 'b08a74', roof: '757c82', base: '845a4c', glass: '2a303a', door: '3a2a22', gold: 'c0983c' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-15,12.6,36,0] },
      h: 19,
      floors: [1.5,1],
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6, sillAt: 0.2, frame: 'b08a74', rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.2, gableColor: '9a6a58', verge: 'coped' }
    },
    {
      of: { rect: [-10,-15.2,7.4,35,0] },
      y: 0.02,
      h: 10.4,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 2.8, h: 0.6, sillAt: 0.24, frame: 'b08a74', lights: [4,3] },
      cornice: 'simple',
      corniceColor: 'b08a74',
      roof: { type: 'shed', down: 180, pitch: 22 }
    },
    {
      of: { rect: [10,-15.2,7.4,35,0] },
      y: 0.02,
      h: 10.4,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 2.8, h: 0.6, sillAt: 0.24, frame: 'b08a74', lights: [4,3] },
      cornice: 'simple',
      corniceColor: 'b08a74',
      roof: { type: 'shed', down: 0, pitch: 22 }
    },
    {
      of: { rect: [-0.3,11.6,37.6,11.6,0] },
      y: 0.04,
      h: 15.5,
      floors: [1,1],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55, frame: 'b08a74' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 41, dir: 0, over: 0.2, gableColor: '9a6a58', verge: 'coped' }
    },
    {
      of: { rect: [-0.2,25,12,15.6,0] },
      y: 0.06,
      h: 15.5,
      floors: [1,1],
      face: { style: 'romanesque', bay: 5, w: 1.3, h: 0.55, frame: 'b08a74' },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.2, gableColor: '9a6a58', verge: 'coped' }
    },
    {
      of: { rect: [-12.8,26.5,13,12.4,0] },
      y: 0.08,
      h: 8.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.4, h: 0.45, frame: 'b08a74' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 22 }
    },
    {
      of: { rect: [8.9,24.6,6.2,14.6,0] },
      y: 0.1,
      h: 8.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.4, h: 0.45, frame: 'b08a74' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 22 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.2,11.6],
      w: 11.4,
      h: 33,
      stages: [2.4,0.6,1],
      belfry: { n: 2, w: 1.8, h: 0.6, head: 'pointed' },
      buttress: true,
      quoins: 'b08a74',
      top: 'crenel',
      color: '9a6a58'
    },
    { t: 'box', at: [-0.2,26.6,11.6], size: [11.75,0.45,11.75], color: 'b08a74' },
    { t: 'box', at: [-0.2,32.4,11.6], size: [11.75,0.45,11.75], color: 'b08a74' },
    { t: 'window', mass: 0, edge: 2, y: 4.2, w: 8, h: 13, head: 'pointed', frame: 'b08a74', lights: [8,6] },
    { t: 'rose', mass: 0, edge: 2, y: 20.6, r: 1.1, petals: 6 },
    { t: 'turned', at: [-6,-33], layers: [[19,0.45],[21,0.45],[21.3,0.6],[24,0.05]], color: 'b08a74', n: 4, near: 1 },
    { t: 'box', at: [-6.6000000000000005,0,-33], size: [1.6,17,1.6], color: '9a6a58' },
    { t: 'turned', at: [6,-33], layers: [[19,0.45],[21,0.45],[21.3,0.6],[24,0.05]], color: 'b08a74', n: 4, near: 1 },
    { t: 'box', at: [6.6000000000000005,0,-33], size: [1.6,17,1.6], color: '9a6a58' },
    { t: 'window', mass: 3, edge: 1, y: 6, w: 4.8, h: 8.4, head: 'pointed', frame: 'b08a74', lights: [5,4] },
    { t: 'door', mass: 3, edge: 1, w: 2.4, h: 3.8, head: 'pointed', surround: 'arch' },
    { t: 'box', at: [18.5,0,6], size: [1.5,16.6,1.5], color: '9a6a58' },
    {
      t: 'turned',
      at: [18.5,6],
      layers: [[16.6,0.45],[18.200000000000003,0.45],[18.44,0.6],[20.6,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    { t: 'box', at: [18.5,0,17.2], size: [1.5,16.6,1.5], color: '9a6a58' },
    {
      t: 'turned',
      at: [18.5,17.2],
      layers: [[16.6,0.45],[18.200000000000003,0.45],[18.44,0.6],[20.6,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    { t: 'window', mass: 4, edge: 0, y: 6.5, w: 3.6, h: 6.6, head: 'round', frame: 'b08a74', lights: [3,4] },
    { t: 'door', mass: 4, edge: 0, w: 2, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'box', at: [-6.2,0,33.2], size: [1.8,13,2], color: '845a4c' },
    { t: 'box', at: [5.8,0,33.2], size: [1.8,13,2], color: '845a4c' },
    { t: 'buttresses', mass: 2, edges: [1], bay: 6, w: 1, d: 1.2, h: 10.6, pinnacle: true },
    { t: 'buttresses', mass: 1, edges: [3], bay: 6, w: 1, d: 1.2, h: 10.6, pinnacle: true },
    {
      t: 'turned',
      at: [6.6,-30],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-30],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-24],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-24],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-18],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-18],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-12],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-12],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-6],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-6],
      layers: [[19,0.45],[19.96,0.45],[20.104,0.6],[21.4,0.05]],
      color: 'b08a74',
      n: 4,
      near: 1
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

// Hastings Fishermen's Museum: The former fishermen church on Rock-a-Nore Road: a buff stone gable with a bellcote and lancet windows, a tall black net shop against it, and a white gabled end with the boat sign to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hastings_fishermen_s_museum',
  title: 'Hastings Fishermen\'s Museum',
  anchor: [0.59524981,50.85604161],
  heading: -90,
  description: 'The former fishermen church on Rock-a-Nore Road: a buff stone gable with a bellcote and lancet windows, a tall black net shop against it, and a white gabled end with the boat sign to the south.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b3a187', wall2: 'ebe8e0', roof: '5f636a', trim: 'ddd3bd', base: '7b7062', glass: '333c44', door: '4a3424' },
  mat: { wall: 'stone_sandstone', wall2: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [7.85,5.1,10.9,10.2,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.05, h: 0.64, sillAt: 0.2 },
      faces: { "1": { style: 'arched', n: 2, w: 0.9 } },
      cornice: 'eaves',
      quoins: 'ddd3bd',
      roof: { type: 'gable', pitch: 34, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-1.4,6.63,7.6,7.25,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.66 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0 }
    },
    {
      of: { ring: [[-8.9,5.2],[-6.4,3.2],[-4.9,3.2],[-4.9,10.3],[-8.9,10.3]] },
      h: 8.2,
      floors: 1,
      slot: 'wall2',
      y: 0.02,
      face: 'blank',
      quoins: 'c4a67c',
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 0, verge: 'coped', gables: [4,2] }
    },
    {
      of: { rect: [-5.5,-7.35,15.8,5.9,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, dir: 0 }
    },
    {
      of: { rect: [5.7,-4.1,6.6,8.2,0] },
      h: 5,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, dir: 90 }
    },
    {
      of: { rect: [11.4,-3.15,4.4,5.7,0] },
      h: 8.6,
      floors: 1,
      color: '2a2826',
      face: 'blank',
      y: 0.02,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, color: '55564a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.5, h: 2.7, head: 'pointed' },
    { t: 'box', at: [13,9.3,5.1], size: [0.7,2,1.5], slot: 'wall' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'ddd3bd',
      faces: [[[13.37,11.3,4.2],[13.37,11.3,6],[13.37,12.4,5.1]],[[12.63,11.3,4.2],[12.63,12.4,5.1],[12.63,11.3,6]]]
    },
    { t: 'box', at: [13.37,9.7,5.1], size: [0.05,1.1,0.6], slot: 'trim', color: '33302c' },
    { t: 'window', mass: 2, edge: 4, u: 0.8, y: 2.6, w: 1.1, h: 3.4, head: 'pointed' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e4a32',
      faces: [
        [[-8.97,5.6,8.1],[-8.97,7.6,7.9],[-8.97,5.6,6.9]],
        [[-8.97,5.6,7.7],[-8.97,7,9.2],[-8.97,5.6,9.3]],
        [[-8.97,5.2,9.6],[-8.97,5.2,6.4],[-8.97,4.8,7],[-8.97,4.8,9.1]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1d1d1f',
      at: [[9.99,0,0.03,0,0.01,0.07,90],[9.99,0,0.02,0,0.01,0.07,90],[9.99,0.01,0.02,0,0,0.07,90],[9.99,0,0.02,0,0,0.07,90],[9.99,0,0.02,0,0,0.07,90],[9.99,0,0.02,0,0.01,0.07,90],[9.99,0,0.01,0,0.01,0.07,90],[9.99,0.01,0.02,0,0,0.07,90],[9.99,0,0.01,0,0,0.07,90],[9.99,0,0.01,0,0,0.07,90],[9.99,0,0.01,0,0.01,0.07,90],[9.99,0,0,0,0.01,0.07,90],[9.99,0.01,0.01,0,0,0.07,90],[9.99,0,0,0,0,0.07,90],[9.99,0,0,0,0,0.07,90],[9.99,0,0,0,0.01,0.07,90],[9.99,0,-0.01,0,0.01,0.07,90],[9.99,0.01,0,0,0,0.07,90],[9.99,0,0,0,0,0.07,90],[9.99,0,-0.01,0,0,0.07,90],[9.99,0,-0.01,0,0.01,0.07,90],[9.99,0,-0.02,0,0.01,0.07,90],[9.99,0.01,-0.01,0,0,0.07,90],[9.99,0,-0.01,0,0,0.07,90],[9.99,0,-0.02,0,0,0.07,90],[9.99,0,-0.02,0,0.01,0.07,90],[9.99,0,-0.03,0,0.01,0.07,90],[9.99,0.01,-0.02,0,0,0.07,90],[9.99,0,-0.02,0,0,0.07,90],[9.99,0,-0.03,0,0,0.07,90]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a4440',
      at: [[-8.96,3.6,9.3,0.05,0.55,0.34,0],[-8.96,3.6,8.74,0.05,0.55,0.34,0],[-8.96,3.6,8.18,0.05,0.55,0.34,0],[-8.96,3.6,7.620000000000001,0.05,0.55,0.34,0],[-8.96,3.6,7.0600000000000005,0.05,0.55,0.34,0],[-8.96,3.6,6.5,0.05,0.55,0.34,0]],
      near: 1
    },
    { t: 'door', mass: 5, edge: 1, w: 1.2, h: 2.4 }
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

// Woodside Store: The Woodside Store: a weathered dark board storefront with a tall main gable, a shingled porch on rough posts, and the lower Hardware and Feed gables beside it, with painted signs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodside_store',
  title: 'Woodside Store',
  anchor: [-122.2771279,37.4304006],
  heading: -0.240063,
  description: 'The Woodside Store: a weathered dark board storefront with a tall main gable, a shingled porch on rough posts, and the lower Hardware and Feed gables beside it, with painted signs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '5e4c3d', trim: '8b7a66', roof: '5a5651', base: '4a4038', glass: '39434a', door: '49382c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,0,11.7,11.2,0] },
      h: 5.2,
      face: 'blank',
      faces: { "0": { style: 'cottage', bay: 3.2, w: 1 }, "1": { style: 'cottage', bay: 3.6, w: 1 } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.5, verge: 'board', gableColor: '5e4c3d' }
    },
    {
      of: { rect: [-8.5,-1.5,5.2,9.4,0] },
      h: 3.6,
      y: 0.02,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, verge: 'board', gableColor: '5e4c3d' }
    },
    {
      of: { rect: [-13.6,-1.5,4.9,7,0] },
      h: 3.4,
      y: 0.02,
      color: '54443a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, verge: 'board', gableColor: '54443a' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-6,3.9,-5.6],[6.4,3.9,-5.6],[6.4,2.9,-8.4],[-6,2.9,-8.4]],
        [[-11.1,3.3,-6.2],[-6.05,3.3,-6.2],[-6.05,2.7,-8.4],[-11.1,2.7,-8.4]],
        [[-16.1,3,-5],[-11.15,3,-5],[-11.15,2.6,-7],[-16.1,2.6,-7]]
      ]
    },
    {
      t: 'rods',
      color: '7a6a58',
      lines: [
        [[-5.8,0,-8.2],[-5.8,2.9,-8.2],0.11],
        [[-2.9,0,-8.2],[-2.9,2.9,-8.2],0.11],
        [[0,0,-8.2],[0,2.9,-8.2],0.11],
        [[2.9,0,-8.2],[2.9,2.9,-8.2],0.11],
        [[6.2,0,-8.2],[6.2,2.9,-8.2],0.11],
        [[-8.6,0,-8.2],[-8.6,2.7,-8.2],0.11],
        [[-10.9,0,-8.2],[-10.9,2.7,-8.2],0.11],
        [[-13.6,0,-6.8],[-13.6,2.6,-6.8],0.11],
        [[-15.9,0,-6.8],[-15.9,2.6,-6.8],0.11]
      ]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 1.4, h: 2.6 },
    { t: 'door', mass: 0, edge: 2, u: 0.84, w: 1.4, h: 2.6 },
    { t: 'window', mass: 0, edge: 2, u: 0.18, y: 0.9, w: 1.3, h: 1.8, lights: [3,4], head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.68, y: 0.9, w: 1.3, h: 1.8, lights: [3,4], head: 'flat' },
    { t: 'door', mass: 1, edge: 2, w: 1.3, h: 2.4 },
    { t: 'door', mass: 2, edge: 2, w: 1.5, h: 2.4 },
    { t: 'box', at: [0,4.05,-5.75], size: [6.4,0.85,0.12], color: 'b96f62' },
    { t: 'box', at: [0,4.3,-5.84], size: [5,0.34,0.04], color: 'ece6d6' },
    { t: 'box', at: [0,4.95,-5.75], size: [3.4,0.55,0.12], color: 'e8e2d2' },
    { t: 'box', at: [-8.5,3.7,-6.35], size: [4,0.7,0.12], color: 'd8b7ab' },
    { t: 'box', at: [-13.6,3.5,-5.15], size: [2.4,0.6,0.12], color: 'd8cfbd' },
    { t: 'box', at: [0,5.75,-5.7], size: [1.5,1.8,0.1], color: 'd9d4c6' },
    { t: 'box', at: [0,5.87,-5.77], size: [1.26,1.56,0.04], slot: 'glass' },
    { t: 'box', at: [0,6.6,-5.81], size: [1.26,0.08,0.04], color: 'd9d4c6' }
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

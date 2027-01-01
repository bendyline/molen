// Edgar Allan Poe Museum (Richmond, Virginia): The Old Stone House, a low fieldstone cottage with a steep shingled roof, three white dormers and a brick end chimney, with the brick house of the museum set back beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edgar_allan_poe_museum_richmond_virginia',
  title: 'Edgar Allan Poe Museum (Richmond, Virginia)',
  anchor: [-77.42603163,37.53209656],
  heading: 36.87,
  description: 'The Old Stone House, a low fieldstone cottage with a steep shingled roof, three white dormers and a brick end chimney, with the brick house of the museum set back beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.53,4.54],[4.86,-3.71],[-5.42,-3.99],[-5.41,4.3]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '96785e', trim: 'e8e4da', roof: '6a6862', base: '7c6654', glass: '2a3238', door: '6a5240', wall2: '8e4a3a' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.55, lights: [3,4], surround: 'flat' },
      faces: { "2": 'blank', "3": 'blank' },
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.3, verge: 'board', gableColor: '96785e' }
    },
    {
      of: { rect: [-6.8,-7,3.6,10,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 2.4, w: 0.9 },
      cornice: 'simple',
      roof: { type: 'mansard', lower: 0.9, lowerRise: 2.2, upper: 15, over: 0.2 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 3, n: 3, w: 1.15, h: 1.35, in: 0.7, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 0, n: 1, w: 1.1, h: 1.3, roof: 'gable' },
    { t: 'door', mass: 0, edge: 3, u: 0.58, w: 1.1, h: 2.2 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.16,
      y: 0.9,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      trim: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.36,
      y: 0.9,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      trim: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.82,
      y: 0.9,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      trim: 'e8e4da'
    },
    { t: 'door', mass: 1, edge: 0, w: 1.1, h: 2.3, hood: 'pediment', steps: 2 },
    { t: 'chimneys', at: [[-4.6,0.1,8.4,1.1,0.8],[4.2,0.1,7.6,0.9,0.7]], color: '8e4a3a' },
    {
      t: 'rods',
      color: '1e1e1e',
      lines: [
        [[-9,1.1,4.6],[-5.6,1.1,4.6],0.05],
        [[-9,0,4.6],[-9,1.3,4.6],0.035],
        [[-8.44,0,4.6],[-8.44,1.3,4.6],0.035],
        [[-7.88,0,4.6],[-7.88,1.3,4.6],0.035],
        [[-7.32,0,4.6],[-7.32,1.3,4.6],0.035],
        [[-6.76,0,4.6],[-6.76,1.3,4.6],0.035],
        [[-6.199999999999999,0,4.6],[-6.199999999999999,1.3,4.6],0.035],
        [[-5.64,0,4.6],[-5.64,1.3,4.6],0.035],
        [[3,0,6.2],[3,1.7,6.2],0.07]
      ]
    },
    { t: 'boxes', at: [[3,1.6,6.2,1,1.4,0.12,0]], color: '1c1c1c', slot: 'trim' },
    {
      t: 'boxes',
      at: [[2.6399999999999997,2.56,6.3,0.27,0.09,0.12,0],[2.55,2.47,6.3,0.09,0.09,0.12,0],[2.73,2.47,6.3,0.09,0.09,0.12,0],[2.6399999999999997,2.3800000000000003,6.3,0.27,0.09,0.12,0],[2.55,2.29,6.3,0.09,0.09,0.12,0],[2.55,2.2,6.3,0.09,0.09,0.12,0],[3,2.56,6.3,0.27,0.09,0.12,0],[2.9099999999999997,2.47,6.3,0.09,0.09,0.12,0],[3.09,2.47,6.3,0.09,0.09,0.12,0],[2.9099999999999997,2.3800000000000003,6.3,0.09,0.09,0.12,0],[3.09,2.3800000000000003,6.3,0.09,0.09,0.12,0],[2.9099999999999997,2.29,6.3,0.09,0.09,0.12,0],[3.09,2.29,6.3,0.09,0.09,0.12,0],[3,2.2,6.3,0.27,0.09,0.12,0],[3.3599999999999994,2.56,6.3,0.27,0.09,0.12,0],[3.2699999999999996,2.47,6.3,0.09,0.09,0.12,0],[3.3149999999999995,2.3800000000000003,6.3,0.18,0.09,0.12,0],[3.2699999999999996,2.29,6.3,0.09,0.09,0.12,0],[3.3599999999999994,2.2,6.3,0.27,0.09,0.12,0]],
      color: 'f0eee8',
      slot: 'trim',
      near: 2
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

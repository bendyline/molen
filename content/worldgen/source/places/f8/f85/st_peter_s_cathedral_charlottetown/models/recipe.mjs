// St. Peter's Cathedral (Charlottetown): St. Peter's Cathedral in Charlottetown: a red brick Victorian Gothic church with a very steep dark slate roof, a square brick tower with a round window at the street corner, and the brownstone All Souls' Chapel beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_s_cathedral_charlottetown',
  title: 'St. Peter\'s Cathedral (Charlottetown)',
  anchor: [-63.13264552,46.23415042],
  heading: 138.17983012,
  description: 'St. Peter\'s Cathedral in Charlottetown: a red brick Victorian Gothic church with a very steep dark slate roof, a square brick tower with a round window at the street corner, and the brownstone All Souls\' Chapel beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a5040', trim: 'c4a48a', roof: '43474c', base: '8a6a58', glass: '2c3238', door: '7a2a24', wall2: '704a3c' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [7.6,5.7,23.2,11.3,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.4, h: 0.72, sillAt: 0.2, lights: [2,3] },
      faces: { "1": 'blank' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 58, over: 0.35, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [6.8,-9.5,16,17.5,0] },
      h: 5,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1, h: 0.6, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.9, out: 0.15 },
      roof: { type: 'gable', pitch: 40, over: 0.35, dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [-7.3,13.1,26,17,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      color: '6c5148',
      face: { style: 'lancet', bay: 4.2, w: 1.2, h: 0.68, sillAt: 0.2, lights: [2,3] },
      base: { h: 1, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.35, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [13.6,11.9,4.6,2.8,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 0.8, h: 0.65, sillAt: 0.2, lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 56, over: 0.3, dir: 90, color: '5d7468' }
    },
    {
      of: { rect: [18.2,10.4,5.2,5.6,0] },
      y: 0,
      h: 21.5,
      floors: [7,6.5,8],
      face: 'blank',
      faces: {
        "0": { style: 'lancet', bay: 2, w: 0.7, h: 0.55, n: 2, rows: { "1": { n: 1 } } },
        "1": { style: 'lancet', bay: 2, w: 0.8, h: 0.55, n: 2, rows: { "0": 'blank', "1": 'blank' } },
        "2": { style: 'lancet', bay: 2, w: 0.7, h: 0.55, n: 2, rows: { "0": 'blank', "1": 'blank' } }
      },
      courses: [2],
      base: { h: 1.2, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, coping: 'c4a48a' }
    }
  ],
  parts: [
    { t: 'rose', mass: 4, edge: 1, y: 9.8, r: 1.35, petals: 8 },
    { t: 'portal', mass: 4, edge: 1, w: 3.4, h: 3.8, d: 0.7, doorW: 1.9, doorH: 3, rise: 2.2, roofColor: '43474c' },
    { t: 'window', mass: 0, edge: 1, u: 0.68, y: 3, w: 2.6, h: 6.4, head: 'pointed' },
    { t: 'buttresses', mass: 4, edges: [0,1,2], n: 2, w: 0.6, d: 0.5, h: 13 },
    { t: 'box', at: [15.85,22.2,7.8500000000000005], size: [0.6,1.2,0.6], color: '9a5040', deg: 0 },
    { t: 'box', at: [20.55,22.2,7.8500000000000005], size: [0.6,1.2,0.6], color: '9a5040', deg: 0 },
    { t: 'box', at: [20.55,22.2,12.95], size: [0.6,1.2,0.6], color: '9a5040', deg: 0 },
    { t: 'box', at: [15.85,22.2,12.95], size: [0.6,1.2,0.6], color: '9a5040', deg: 0 },
    { t: 'buttresses', mass: 0, edges: [0], n: 4, w: 0.7, d: 0.9, h: 6.4 },
    { t: 'finial', at: [19,5.7], y: 16.8, h: 1.5, kind: 'cross' }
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

// Andrew Carnegie Birthplace Museum: Andrew Carnegie’s birthplace in Dunfermline: the small stone weaver’s cottage with a red pantile roof and two dormers, joined to the grey stone memorial hall with crow-stepped gables and an arched porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'andrew_carnegie_birthplace_museum',
  title: 'Andrew Carnegie Birthplace Museum',
  anchor: [-3.46121562,56.06795733],
  heading: -14.036,
  description: 'Andrew Carnegie’s birthplace in Dunfermline: the small stone weaver’s cottage with a red pantile roof and two dormers, joined to the grey stone memorial hall with crow-stepped gables and an arched porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '8f877a',
    wall2: 'a8977a',
    trim: 'b4ab9a',
    base: '6e685e',
    roof: '54585e',
    roof2: '99563e',
    glass: '333c44',
    door: '2a2624'
  },
  mat: { wall: 'stone_ashlar', wall2: 'stone_drywall', roof: 'slate', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[17.8,-5.5],[8.6,-8.5],[6.25,-1.4],[15.45,1.6]] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1, h: 0.55, surround: 'flat', trim: 'd8d0bc', frame: 'f0ede4' },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 18, over: 0.15, slot: 'roof2', color: '99563e', verge: 'coped' },
      gableColor: 'a8977a'
    },
    {
      of: { ring: [[10,1.5],[-8,1.5],[-8,12],[10,12]] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.7, h: 0.55, lights: [3,3], surround: 'flat', trim: 'b4ab9a' },
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped' }
    },
    {
      of: { ring: [[-1,4],[-8.6,4],[-8.6,13.6],[-1,13.6]] },
      h: 7.6,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 3.4, w: 1.7, h: 0.55, lights: [3,3], surround: 'flat', trim: 'b4ab9a' },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped' }
    },
    {
      of: { ring: [[16,-1],[5,-1],[5,6],[16,6]] },
      h: 4.6,
      floors: 1,
      face: { style: 'tudor', bay: 3.4, w: 1.7, h: 0.55, lights: [3,3], surround: 'flat', trim: 'b4ab9a' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'stepped' }
    },
    {
      of: { ring: [[-8,-11.5],[-17,-11.5],[-17,1],[-8,1]] },
      h: 4.8,
      floors: 1,
      face: { style: 'tudor', bay: 3.4, w: 1.7, h: 0.55, lights: [3,3], surround: 'flat', trim: 'b4ab9a' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'stepped' }
    },
    {
      of: { ring: [[-8,-1],[-12,-1],[-12,5],[-8,5]] },
      h: 4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.36, w: 1, h: 2.2, steps: 0, color: '242220' },
    { t: 'door', mass: 0, edge: 0, u: 0.68, w: 1, h: 2.2, steps: 0, color: '8a8a84' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.12,
      y: 0.9,
      w: 1,
      h: 1.5,
      head: 'flat',
      lights: [3,4],
      trim: 'd8d0bc',
      frame: 'f0ede4',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.9,
      y: 0.9,
      w: 1,
      h: 1.5,
      head: 'flat',
      lights: [3,4],
      trim: 'd8d0bc',
      frame: 'f0ede4',
      surround: 'flat'
    },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.1, h: 1.1, in: 0.9, roof: 'gable' },
    { t: 'chimneys', at: [[16,-2.6,8,0.9,0.7,18],[8.6,-5,8,0.9,0.7,18]], pots: 2, color: 'a8977a' },
    { t: 'arcade', mass: 2, edge: 2, depth: 2, h: 4.4, n: 2, w: 2.6, thick: 0.6, roofColor: '6e685e' },
    { t: 'window', mass: 1, edge: 2, u: 0.62, y: 1.4, w: 4, h: 4.6, head: 'flat', lights: [5,4], surround: 'hood' },
    { t: 'wall', path: [[-17,8],[-10,14.4]], thick: 0.6, h: 2, color: '8f877a' }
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

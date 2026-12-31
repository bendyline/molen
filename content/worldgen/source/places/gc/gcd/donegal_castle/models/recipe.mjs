// Donegal Castle: Donegal Castle: a tall grey stone tower house with small corner turrets, pointed gables and a great mullioned bay window, joined to the roofless walls of its manor wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'donegal_castle',
  title: 'Donegal Castle',
  anchor: [-8.1106739,54.655018],
  heading: -52,
  description: 'Donegal Castle: a tall grey stone tower house with small corner turrets, pointed gables and a great mullioned bay window, joined to the roofless walls of its manor wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a29e92', trim: 'c0baa8', roof: '55555a', base: '8c887c', glass: '262b30', door: '3a2c22' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [9,2.6,13.6,17.4,0] },
      h: 14.4,
      floors: [3.8,3.6,3.6,3.4],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.8,
        h: 0.5,
        lights: [3,2],
        surround: 'hood',
        trim: 'c8c2b0',
        head: 'flat',
        glass: '262b30',
        rows: { "0": 'slits' }
      },
      faces: {  },
      base: { h: 1, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.2, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [5.4,-8.6,6,5,0] },
      h: 11,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.6 },
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[2,0.2],[-15.2,-0.3],[-14.7,-8.4],[2,-7.6]],
      h: [8,6.6,7.4,8.6],
      thick: 1,
      ragged: 0.1,
      step: 1.4,
      color: 'a29e92',
      holes: [
        { edge: 0, at: 0.5, n: 4, w: 1.3, h: 1.7, sill: 1.4, head: 'flat' },
        { edge: 0, at: 0.5, n: 4, w: 1.3, h: 1.5, sill: 4.4, head: 'flat' },
        { edge: 2, at: 0.5, n: 4, w: 1.3, h: 1.7, sill: 1.4, head: 'flat' },
        { edge: 2, at: 0.5, n: 4, w: 1.3, h: 1.5, sill: 4.4, head: 'flat' }
      ]
    },
    {
      t: 'sheet',
      faces: [[[-15.4,6.4,-8.4],[-15.4,6.4,-0.3],[-15.4,11,-4.35]],[[-14.5,6.4,-0.3],[-14.5,6.4,-8.4],[-14.5,11,-4.35]]],
      color: 'a29e92',
      slot: 'wall'
    },
    { t: 'boxes', at: [[-14.95,10.4,-4.35,0.9,2,0.9]], color: 'a29e92', slot: 'wall' },
    { t: 'box', at: [15.6,13.6,-5.6], size: [2.4,0.8,2.4], color: '8e8a7e', slot: 'trim' },
    { t: 'box', at: [15.6,14.4,-5.6], size: [3,3.4,3], color: 'a29e92', slot: 'wall' },
    { t: 'box', at: [15.6,17.8,-5.6], size: [3.3,0.35,3.3], color: 'c0baa8', slot: 'trim' },
    { t: 'box', at: [17.12,15.6,-5.6], size: [0.1,1,0.8], color: '262b30', slot: 'glass', near: 1 },
    { t: 'box', at: [15.6,13.6,11.4], size: [2.4,0.8,2.4], color: '8e8a7e', slot: 'trim' },
    { t: 'box', at: [15.6,14.4,11.4], size: [3,3.4,3], color: 'a29e92', slot: 'wall' },
    { t: 'box', at: [15.6,17.8,11.4], size: [3.3,0.35,3.3], color: 'c0baa8', slot: 'trim' },
    { t: 'box', at: [17.12,15.6,11.4], size: [0.1,1,0.8], color: '262b30', slot: 'glass', near: 1 },
    { t: 'bay', mass: 0, edge: 1, x: 8.7, w: 5.6, depth: 1.4, y: 7.2, h: 6, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'gable', mass: 0, edge: 3, x: 3, w: 4, h: 3.4, rise: 0, out: 0.04, window: { w: 0.9, h: 1.1 } },
    { t: 'gable', mass: 0, edge: 3, x: 8.7, w: 4, h: 3.4, rise: 0, out: 0.04, window: { w: 0.9, h: 1.1 } },
    { t: 'gable', mass: 0, edge: 3, x: 14.4, w: 4, h: 3.4, rise: 0, out: 0.04, window: { w: 0.9, h: 1.1 } },
    { t: 'gable', mass: 0, edge: 1, x: 8.7, w: 4, h: 3.4, rise: 0, out: 0.04, window: { w: 0.9, h: 1.1 } }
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

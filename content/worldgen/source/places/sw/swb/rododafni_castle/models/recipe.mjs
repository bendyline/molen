// Rododafni Castle: Unfinished neo-Gothic mansion of the Duchess of Plaisance: two square stone towers flank a cream centre with a pointed arcade, balcony and pointed windows; low tile-roofed arcaded ranges line the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rododafni_castle',
  title: 'Rododafni Castle',
  anchor: [23.87086678,38.04555475],
  heading: 47.72631099,
  description: 'Unfinished neo-Gothic mansion of the Duchess of Plaisance: two square stone towers flank a cream centre with a pointed arcade, balcony and pointed windows; low tile-roofed arcaded ranges line the forecourt.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.2,
    z: -27.4,
    step: 6,
    nx: 15,
    h: [2.5,2.5,2.5,2.6,2.7,2.8,3,3.2,3.5,3.8,4.2,4.7,5.2,5.8,6.4,1.9,1.9,2,2,2.1,2.2,2.3,2.5,2.8,3.2,3.5,3.9,4.5,5,5.6,1.4,1.4,1.4,1.4,1.4,1.5,1.7,1.9,2.2,2.5,2.9,3.3,3.7,4.3,4.9,1,0.9,0.8,0.8,0.8,0.9,1,1.2,1.5,1.8,2.2,2.6,3,3.5,4.1,0.5,0.4,0.3,0.2,0.2,0.3,0.3,0.5,0.7,1.1,1.5,1.9,2.3,2.8,3.2,0,-0.1,-0.2,-0.3,-0.4,-0.4,-0.4,-0.3,0,0.4,0.8,1.2,1.6,2.1,2.5,-0.5,-0.7,-0.8,-0.9,-1.1,-1.1,-1.1,-0.9,-0.7,-0.4,0,0.5,0.9,1.3,1.9,-1.1,-1.3,-1.4,-1.6,-1.7,-1.8,-1.8,-1.6,-1.4,-1.1,-0.7,-0.3,0.1,0.7,1.2,-1.7,-1.9,-2.1,-2.3,-2.5,-2.5,-2.4,-2.4,-2.1,-1.8,-1.4,-1.1,-0.6,-0.1,0.5,-2.2,-2.6,-2.8,-3,-3.1,-3.1,-3.1,-3,-2.8,-2.5,-2.2,-1.7,-1.3,-0.8,-0.2,-2.8,-3.1,-3.4,-3.6,-3.7,-3.7,-3.8,-3.6,-3.4,-3.2,-2.9,-2.4,-2,-1.5,-1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bdb09c', wall2: 'e6dfca', trim: 'cfc5b0', roof: 'a8543a', base: 'a89c88', glass: '2d333a', door: '4a3424' },
  mat: { wall: 'stone_limestone', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-11.2,9.5,8,13,0] },
      h: 16,
      floors: [5.4,5,4],
      face: { style: 'gothic', bay: 4, w: 0.9, h: 0.5, rows: { "0": 'blank' } },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 1 }
    },
    {
      of: { rect: [11.2,9.5,8,13,0] },
      h: 16,
      floors: [5.4,5,4],
      face: { style: 'gothic', bay: 4, w: 0.9, h: 0.5, rows: { "0": 'blank' } },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 1 }
    },
    {
      of: { rect: [0,13.2,14.6,19.6,0] },
      h: 13.4,
      floors: [5.4,5,3],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 2.1,
        w: 1.1,
        h: 0.64,
        rows: { "0": 'blank', "2": { style: 'modern', w: 0.6, h: 0.45, bay: 2.1 } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 0.8 }
    },
    {
      of: { rect: [-23,-13,8.6,20,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 2, h: 0.75, sillAt: 0.02 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.5 }
    },
    {
      of: { rect: [23,-13,10,19,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 2, h: 0.75, sillAt: 0.02 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.5 }
    },
    {
      of: { rect: [-25,6.5,21,8,0] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { rect: [29,-9.5,13,8,0] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      near: 1,
      mass: 2,
      edge: 2,
      depth: 1.4,
      h: 5.2,
      n: 7,
      open: 4.6,
      w: 1.7,
      head: 'pointed',
      color: 'c4b8a3',
      roof: 0
    },
    { t: 'balcony', mass: 2, edge: 2, w: 14.4, depth: 1.4, y: 5.4 },
    {
      t: 'chimneys',
      at: [[-5,9,17.4,0.8,0.8],[0,9,17.4,0.8,0.8],[5,9,17.4,0.8,0.8],[-12,12,19.4,0.8,0.8],[12,12,19.4,0.8,0.8]],
      color: 'a8543a'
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

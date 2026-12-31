// Church of St Fimbarrus, Fowey: Church of St Fimbarrus in Fowey: a granite and slatestone church with a high clerestoried nave between battlemented aisles, a south porch, and a tall west tower in stages with pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_st_fimbarrus_fowey',
  title: 'Church of St Fimbarrus, Fowey',
  anchor: [-4.63573222,50.33535059],
  heading: 90,
  description: 'Church of St Fimbarrus in Fowey: a granite and slatestone church with a high clerestoried nave between battlemented aisles, a south porch, and a tall west tower in stages with pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.1,
    z: -23.2,
    step: 6,
    nx: 7,
    h: [-2,-2.5,-3,-3.1,-3.1,-3,-2.9,-1.1,-1.7,-2.2,-2.3,-2.4,-2.3,-2.2,-0.3,-0.9,-1.5,-1.5,-1.6,-1.6,-1.5,0.6,0,-0.6,-0.8,-0.9,-0.8,-0.7,1.4,0.8,0.2,0,-0.1,0,0,2.1,1.5,0.9,0.8,0.6,0.7,0.8,2.8,2.2,1.7,1.5,1.4,1.5,1.5,3.4,2.9,2.3,2.2,2.1,2.3,2.4,4,3.5,3,2.9,2.9,3,3.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '8e8a82', trim: 'b4ac9c', roof: '4d545c', base: '77726a', glass: '343c44', door: '4a3422' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-4,7.6,30,0] },
      h: 10.6,
      floors: [6,4.6],
      face: { style: 'gothic', bay: 4, w: 1.3, h: 0.6, frame: 'b4ac9c', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2, gableColor: '8e8a82', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,-4.4,7,29,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.64, sillAt: 0.22, frame: 'b4ac9c', trim: 'b4ac9c' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.1, gableColor: '8e8a82' }
    },
    {
      of: { rect: [7.3,-5,7,27.6,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.64, sillAt: 0.22, frame: 'b4ac9c', trim: 'b4ac9c' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.1, gableColor: '8e8a82' }
    },
    {
      of: { rect: [9.2,5.2,4.8,5.6,0] },
      y: 0.02,
      h: 6.2,
      floors: [3.4,2.8],
      face: { style: 'gothic', bay: 4, w: 0.9, h: 0.64, sillAt: 0.22, frame: 'b4ac9c', trim: 'b4ac9c', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: true }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.2,14.6],
      w: 8.2,
      h: 29,
      stages: [1.2,1,1,0.9],
      shrink: 0.98,
      belfry: { n: 2, w: 1, h: 0.62, head: 'pointed' },
      buttress: true,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    { t: 'door', mass: 3, edge: 1, w: 1.8, h: 2.9, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, y: 2, w: 4.6, h: 7.4, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, y: 1.2, w: 3, h: 3.8, head: 'pointed' },
    { t: 'window', mass: 2, edge: 2, y: 1.2, w: 3, h: 3.8, head: 'pointed' }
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

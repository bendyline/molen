// Isle of Raasay Distillery: Isle of Raasay distillery: the stone Victorian Borodale House with steep gables, joined by a bronze-coloured link to the dark metal-clad still house with its tall front windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isle_of_raasay_distillery',
  title: 'Isle of Raasay Distillery',
  anchor: [-6.07382,57.35187492],
  heading: 52,
  description: 'Isle of Raasay distillery: the stone Victorian Borodale House with steep gables, joined by a bronze-coloured link to the dark metal-clad still house with its tall front windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31,
    z: -19.5,
    step: 6,
    nx: 11,
    h: [2.1,2.1,2.2,2.2,2.3,2.4,2.6,2.7,3,3.2,3.4,1.3,1.4,1.4,1.4,1.5,1.6,1.8,2,2.2,2.4,2.6,0.5,0.5,0.6,0.7,0.8,0.9,1,1.2,1.3,1.6,1.8,-0.3,-0.2,-0.1,-0.1,0.1,0.2,0.3,0.4,0.6,0.7,1,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.4,-0.2,0,0.2,-1.8,-1.7,-1.6,-1.6,-1.5,-1.3,-1.2,-1.1,-1,-0.8,-0.6,-2.5,-2.4,-2.4,-2.3,-2.2,-2.1,-2,-1.9,-1.8,-1.6,-1.4]
  }
};

const design = {
  front: 2,
  tone: { wall: 'b39a74', wall2: '45464a', trim: 'd9c9a4', roof: '4e545a', base: '7a6a54', glass: '34444c', door: '3a302a' },
  mat: { wall: 'stone_sandstone', wall2: 'metal_standing_seam', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-16,-4.6],[-26.8,-4.6],[-26.8,7.2],[-16,7.2]] },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4, w: 1 },
      faces: { "2": { style: 'curtain', bay: 2.4, h: 0.82 } },
      roof: { type: 'hip', pitch: 34, over: 0.2, slot: 'wall2', color: '55585e' }
    },
    {
      of: { ring: [[-1,-4.6],[-16,-4.6],[-16,5],[-1,5]] },
      h: 4.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 5, w: 1.1 },
      faces: { "2": { style: 'modern', bay: 4.6, w: 2.1, h: 0.76, sillAt: 0.1, n: 3 } },
      roof: { type: 'hip', pitch: 20, over: 0.4, color: '55585e' }
    },
    {
      of: { ring: [[-2.2,-15.2],[-7.4,-15.2],[-7.4,-4.6],[-2.2,-4.6]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4 },
      roof: { type: 'gable', pitch: 20, dir: 90 }
    },
    {
      of: { ring: [[6,-5],[-1,-5],[-1,7],[6,7]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      color: '9a7a4a',
      face: { style: 'curtain', bay: 2.2, h: 0.66 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[16,-9],[6,-9],[6,6],[16,6]] },
      h: 6.2,
      floors: 2,
      face: { style: 'victorian', bay: 3, w: 1.1, head: 'round' },
      base: { h: 0.4 },
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[13.4,-5],[8,-5],[8,11],[13.4,11]] },
      h: 6.2,
      floors: 2,
      face: { style: 'victorian', bay: 2.2, w: 1, head: 'round' },
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[23,-4],[16,-4],[16,8.6],[23,8.6]] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.2, h: 0.72 },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [-21.4,10.6,1.3], size: [2.8,1.8,2.8], color: '8c9094', deg: 0 },
    { t: 'box', at: [-21.4,12.4,1.3], size: [3.4,0.25,3.4], color: '55585e', deg: 0 },
    { t: 'door', mass: 5, edge: 2, w: 1.3, h: 2.6, head: 'round' },
    { t: 'gable', mass: 4, edge: 2, u: 0.1, w: 2.6, h: 0.4, rise: 2.2, out: 0.3 },
    { t: 'chimneys', at: [[6.6,-1.5,12.6,0.9,1.4],[15.4,-1.5,12.6,0.9,1.4],[10.7,-4.4,11.8,1.4,0.8]], color: 'b39a74' }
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

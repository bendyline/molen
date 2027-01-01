// King Charles's Castle: Roofless granite artillery fort on the headland of Tresco: broken walls with a three sided end toward the sea, a central hall and small square chambers on three sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'king_charles_s_castle',
  title: 'King Charles\'s Castle',
  anchor: [-6.3486498,49.963618],
  heading: -12,
  description: 'Roofless granite artillery fort on the headland of Tresco: broken walls with a three sided end toward the sea, a central hall and small square chambers on three sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -13.6,
    step: 6,
    nx: 7,
    h: [-3.6,-2.3,-0.9,0.5,1.9,3.2,4.6,-3.8,-2.5,-1.1,0.3,1.7,3,4.3,-4,-2.7,-1.3,0.1,1.5,2.8,4.1,-4.2,-2.9,-1.6,-0.2,1.3,2.5,3.8,-4.4,-3.1,-1.7,-0.4,1,2.2,3.5,-4.6,-3.3,-1.9,-0.6,0.7,1.9,3.1]
  }
};

const design = {
  tone: { wall: '8f8a80', trim: 'a19c92', base: '6e6a62' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-9,-5],[0,-5],[0,5],[-9,5],[-12,1.8],[-12,-1.8],[-9,-5]],
      thick: 1.2,
      h: [2.6,2.4,3,2.6,1.6,2,2.6],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80',
      holes: [
        { edge: 3, n: 1, w: 0.9, h: 0.9, sill: 0.9 },
        { edge: 4, n: 1, w: 0.9, h: 0.9, sill: 0.9 },
        { edge: 5, n: 1, w: 0.9, h: 0.9, sill: 0.9 }
      ]
    },
    {
      t: 'wall',
      path: [[0,-5],[6.5,-5],[6.5,5],[0,5]],
      thick: 1.2,
      h: [2.8,3.2,3.4,3],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80',
      holes: [{"edge":1,"n":1,"w":1.8,"h":2,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[2.6,-5],[2.6,-9],[6.8,-9],[6.8,-5]],
      thick: 1.2,
      h: [3,2.6,2.8,3],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80',
      holes: [{"edge":1,"n":1,"w":0.8,"h":0.8,"sill":1.2}]
    },
    {
      t: 'wall',
      path: [[6.5,-2.4],[10.6,-2.4],[10.6,2.4],[6.5,2.4]],
      thick: 1.2,
      h: [3.4,3.2,2.4,2.8],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80',
      holes: [{"edge":1,"n":1,"w":0.9,"h":0.9,"sill":1.2}]
    },
    {
      t: 'wall',
      path: [[2.6,5],[2.6,9],[6.8,9],[6.8,5]],
      thick: 1.2,
      h: [3,2.8,3.6,3],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80',
      holes: [{"edge":1,"n":1,"w":0.8,"h":1,"sill":1.4}]
    },
    {
      t: 'wall',
      path: [[-6,-5],[-6,-2],[-2.2,-2],[-2.2,3.5]],
      thick: 0.7,
      h: [1.2,1,1.1,1],
      ragged: 0.3,
      step: 1.1,
      color: '8f8a80'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9c978c',
      at: [[-4,0,7.6,1.1,0.4,0.8,20],[8.5,0,6,0.9,0.5,0.7,-30],[-13.5,0,-4,0.8,0.35,0.6,45]]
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

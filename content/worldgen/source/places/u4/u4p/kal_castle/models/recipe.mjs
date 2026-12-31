// Kalø Castle: Kalø Castle ruin: a tall broken square tower of weathered red brick with fieldstone, split by a great open gap, above the low brick walls of the castle yard on a grassy headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kal_castle',
  title: 'Kalø Castle',
  anchor: [10.46717633,56.27454398],
  heading: 37.87498365,
  description: 'Kalø Castle ruin: a tall broken square tower of weathered red brick with fieldstone, split by a great open gap, above the low brick walls of the castle yard on a grassy headland.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.6,
    z: -12.6,
    step: 6,
    nx: 11,
    h: [0,0.1,0.3,0.3,0.3,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.1,0.2,0.3,0.5,0.5,0.4,0.2,0,-0.2,-0.3,-0.4,-0.1,0.2,0.4,0.5,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.2,0.1,0.3,0.4,0.5,0.4,0.3,0.2,0,-0.2,-0.3,-0.4,-0.1,0.1,0.3,0.4,0.4,0.3,0.2,0,-0.2,-0.3,-0.7,-0.4,0,0.1,0.2,0.2,0.2,0.1,0,-0.2,-0.3,-1.1,-0.7,-0.4,-0.1,0,0,0,-0.1,-0.2,-0.3,-0.4,-1.4,-1.1,-0.8,-0.5,-0.3,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-1.7,-1.4,-1.1,-0.9,-0.6,-0.5,-0.5,-0.6,-0.6,-0.7,-0.8]
  }
};

const design = {
  tone: { wall: '9a5f45', base: '7a6a5c' },
  mat: { wall: 'brick' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[0.8,5.5],[5,5.6],[5,-5.5],[0.2,-5.5]],
      h: [14.5,16,15,13],
      thick: 2.1,
      ragged: 0.1,
      step: 1.6,
      color: '9a5f45',
      holes: [{"edge":1,"at":5.5,"w":1.1,"h":2,"sill":7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-1.2,-5.5],[-4.7,-5.5],[-4.8,5.5],[-1.6,5.5]],
      h: [11,13,14,10],
      thick: 2.1,
      ragged: 0.12,
      step: 1.6,
      color: 'a56a4c',
      holes: [{"edge":1,"at":5.5,"w":1.3,"h":2.2,"sill":4,"head":"round"}]
    },
    { t: 'wall', path: [[-1.4,-5.4],[0.4,-5.4]], h: [4.5,5], thick: 2, ragged: 0.2, step: 1.8, color: '8a7466' },
    {
      t: 'wall',
      path: [[-5.6,6.4],[5.9,6.5],[5.9,-6.4],[-5.6,-6.4],[-5.6,6.4]],
      h: 2.4,
      thick: 0.7,
      ragged: 0.3,
      step: 1,
      color: '8a7466'
    },
    {
      t: 'wall',
      path: [[-5,-5],[-30,-8],[-42,6],[-36,24],[-14,29],[8,22],[5,6]],
      h: [3.6,2.4,1.8,2.8,2,3,3.6],
      thick: 1.1,
      ragged: 0.3,
      step: 1.4,
      color: 'a56a4c'
    },
    { t: 'wall', path: [[-30,-8],[-27,4],[-33,12]], h: [2,1.6,1], thick: 0.9, ragged: 0.4, step: 1.8, color: '9a5f45' }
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

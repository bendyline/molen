// Selja Abbey: Selja Abbey on Selja island: the tall square gray stone church tower with a low pyramid roof, roofless church and convent walls forming grassy compartments, and a high dry-stone terrace wall below the cliff.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'selja_abbey',
  title: 'Selja Abbey',
  anchor: [5.2972319,62.0515243],
  heading: 21,
  description: 'Selja Abbey on Selja island: the tall square gray stone church tower with a low pyramid roof, roofless church and convent walls forming grassy compartments, and a high dry-stone terrace wall below the cliff.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.4,
    z: -16,
    step: 6,
    nx: 8,
    h: [-2,-1.6,-0.9,0,1,2.2,3.9,5.6,-2.1,-1.7,-1.1,-0.1,0.9,1.9,3.7,5.5,-2.2,-1.7,-1.2,-0.3,0.8,1.8,3.4,5.3,-2.2,-1.7,-1.3,-0.5,0.6,1.7,3.1,5,-2.2,-1.8,-1.3,-0.7,0.5,1.6,2.8,4.6,-2.2,-1.7,-1.1,-0.5,0.4,1.6,2.8,4.3,-1.9,-1.4,-0.9,-0.3,0.4,1.6,2.7,4.1,-1.5,-1.1,-0.6,-0.1,0.6,1.9,3.1,4.3,-1.2,-0.7,0,0.7,1.4,2.4,3.5,4.6]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: { wall: '7b776c', trim: '8d8a80', roof: '4d544f', base: '66635a', glass: '23211e' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'tower',
      at: [-13,-2],
      w: 6.6,
      h: 14,
      stages: [1.6,1],
      shrink: 0.97,
      quoins: false,
      belfry: { n: 1, w: 0.7, h: 0.4, head: 'round' },
      top: 'pyramid',
      topH: 2.6,
      topColor: '4d544f',
      finial: false
    },
    {
      t: 'sheet',
      near: 1,
      color: '23211e',
      faces: [
        [[-9.62,0,-1.3],[-9.62,0,-2.7],[-9.62,1.7,-2.7],[-9.62,2.2,-2.45],[-9.62,2.45,-2],[-9.62,2.2,-1.55],[-9.62,1.7,-1.3]]
      ]
    },
    {
      t: 'wall',
      path: [[-9.4,-5.4],[3,-5.4]],
      h: [3.4,2.2],
      thick: 1,
      ragged: 0.3,
      step: 1.1,
      holes: [{"edge":0,"w":0.9,"h":1.4,"sill":0.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-9.4,1.4],[3,1.4]],
      h: [2.4,2],
      thick: 1,
      ragged: 0.3,
      step: 1.1,
      holes: [{"edge":0,"w":1.3,"h":2,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[3,-5.4],[3,-4],[3,0],[3,1.4]], h: [2.6,3.4,3.4,2.4], thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[3.6,-4],[9,-4],[9,0],[3.6,0]], h: 1.8, thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[-10,2.4],[-10,17],[6,17],[6,2.4]], h: [1.6,2.2,1.4,1.8], thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[-6,5.6],[2,5.6],[2,13.4],[-6,13.4],[-6,5.6]], h: 0.8, thick: 0.8, ragged: 0.3, step: 1.1 },
    {
      t: 'wall',
      path: [[6.6,4],[11,4],[11,15],[6.6,15]],
      h: 2,
      thick: 1,
      ragged: 0.3,
      step: 1.1,
      holes: [{"edge":1,"w":1.3,"h":2,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[-10.6,8],[-15,8],[-15,17],[-10,17]], h: 1.5, thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[-4,17.6],[-4,22],[4,22],[4,17.6]], h: 1.6, thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[-1,2.4],[-1,5]], h: 1.2, thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[6.6,9.4],[11,9.4]], h: 1.4, thick: 1, ragged: 0.3, step: 1.1 },
    { t: 'wall', path: [[14,-12],[14.5,4],[14,22]], h: 3.8, thick: 1.8, ragged: 0.05, step: 3 }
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

// Balmerino Abbey: Balmerino Abbey above the Tay: the vaulted chapter house range with three pointed arches on clustered shafts, a tall roofless two-storey block with square windows and ivy beside it, and low rubble walls of the church and cloister.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balmerino_abbey',
  title: 'Balmerino Abbey',
  anchor: [-3.0412884,56.4098957],
  heading: 84,
  description: 'Balmerino Abbey above the Tay: the vaulted chapter house range with three pointed arches on clustered shafts, a tall roofless two-storey block with square windows and ivy beside it, and low rubble walls of the church and cloister.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.6,
    z: -12.6,
    step: 6,
    nx: 11,
    h: [-1.4,-1.1,-0.8,-0.6,-0.3,-0.2,0,0.2,0.3,0.4,0.5,-1.4,-1.1,-0.8,-0.6,-0.3,-0.2,0,0.2,0.3,0.4,0.5,-1.5,-1.1,-0.8,-0.5,-0.3,-0.1,0,0.2,0.3,0.4,0.5,-1.5,-1.2,-0.9,-0.6,-0.3,-0.2,0,0.2,0.3,0.4,0.5,-1.6,-1.3,-1,-0.7,-0.4,-0.2,-0.1,0.1,0.3,0.4,0.5,-1.8,-1.5,-1.2,-0.8,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,-2,-1.6,-1.3,-1,-0.7,-0.4,-0.2,0,0.2,0.3,0.4,-2.2,-1.8,-1.5,-1.2,-0.9,-0.6,-0.4,-0.2,0,0.2,0.3,-2.3,-2,-1.7,-1.4,-1.1,-0.8,-0.6,-0.3,-0.1,0,0.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '948a7a', trim: 'b0a48e', base: '6e675c' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-18,12.2],[-8.2,12.2]],
      h: [10,10.4],
      thick: 1.1,
      color: 'a2806c',
      ragged: 0.07,
      step: 1,
      holes: [
        { edge: 0, n: 2, bay: 4, sill: 2, w: 1, h: 1.4, head: 'flat' },
        { edge: 0, n: 3, bay: 3, sill: 6.4, w: 1, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.2,12.2],[-8.4,20.4]],
      h: [10.4,9],
      thick: 1.1,
      color: 'a2806c',
      ragged: 0.07,
      step: 1,
      holes: [
        { edge: 0, n: 2, bay: 3.6, sill: 2.4, w: 1, h: 1.4, head: 'flat' },
        { edge: 0, n: 2, bay: 3.6, sill: 6.4, w: 1, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-18,20.6],[-18,12.2]],
      h: [9,10],
      thick: 1.1,
      color: '948a7a',
      ragged: 0.07,
      step: 1,
      holes: [
        { edge: 0, n: 1, bay: 1, sill: 6, w: 1, h: 1.4, head: 'flat' },
        { edge: 0, n: 2, bay: 3.6, sill: 2, w: 1, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.4,20.4],[-18,20.6]],
      h: [8,7],
      thick: 1.1,
      color: '948a7a',
      ragged: 0.2,
      step: 1,
      holes: [{"edge":0,"n":1,"sill":0,"w":3.4,"h":4.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-18.4,24.6],[-10,25.6]],
      h: [5.6,6],
      thick: 0.9,
      color: 'b0a696',
      ragged: 0.07,
      step: 1,
      holes: [{"edge":0,"n":3,"bay":2.7,"sill":0,"w":2.2,"h":4.2,"head":"pointed"}]
    },
    { t: 'column', at: [-18.2,24.15], y: 0, h: 2.5, r: 0.24, color: 'b0a696', order: 'doric' },
    { t: 'column', at: [-15.48,24.48], y: 0, h: 2.5, r: 0.24, color: 'b0a696', order: 'doric' },
    { t: 'column', at: [-12.76,24.81], y: 0, h: 2.5, r: 0.24, color: 'b0a696', order: 'doric' },
    { t: 'column', at: [-10.04,25.14], y: 0, h: 2.5, r: 0.24, color: 'b0a696', order: 'doric' },
    { t: 'wall', path: [[-27,20.8],[-18,20.7]], h: [4.4,5.6], thick: 1.1, color: '948a7a', ragged: 0.2, step: 1 },
    {
      t: 'wall',
      path: [[-27,29],[-27,20.8]],
      h: [3.4,4.8],
      thick: 1.1,
      color: '948a7a',
      ragged: 0.25,
      step: 1,
      holes: [{"edge":0,"n":1,"sill":0,"w":2.6,"h":3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-2.4,30],[-10,29.8],[-18,29],[-27,29]],
      h: [2.4,3.2,3,2.2],
      thick: 1.1,
      color: '948a7a',
      ragged: 0.15,
      step: 1,
      holes: [{"edge":1,"n":2,"bay":3.4,"sill":1.6,"w":0.9,"h":1.6,"head":"pointed"}]
    },
    { t: 'wall', path: [[-1.4,20.2],[-2.4,30]], h: [3,4.6], thick: 1.1, color: '948a7a', ragged: 0.3, step: 1 },
    {
      t: 'wall',
      path: [[-8.4,20.4],[-1.4,20.2]],
      h: [5,3],
      thick: 1.1,
      color: '948a7a',
      ragged: 0.3,
      step: 1,
      holes: [{"edge":0,"n":1,"sill":0,"w":2.4,"h":3,"head":"pointed"}]
    },
    { t: 'wall', path: [[-8,11],[-6,-8],[16,-8]], h: [3,1.6,1.2], thick: 1.2, color: '7c7468', ragged: 0.4 },
    { t: 'wall', path: [[-27,20],[-30,-4],[-8,-6]], h: [2.4,1.2,1.8], thick: 1.1, color: '7c7468', ragged: 0.4 },
    { t: 'wall', path: [[13,-8],[13,-4.6]], h: 3.6, thick: 1.8, color: '948a7a', ragged: 0.4, step: 1 },
    { t: 'ivy', path: [[-8,12.8],[-8.2,19.8]], w: 5.6, h: 8, thick: 0.25, color: '4c5c38', seed: 3 }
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

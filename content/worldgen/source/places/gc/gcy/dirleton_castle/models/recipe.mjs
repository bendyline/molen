// Dirleton Castle: Dirleton Castle in East Lothian: a roofless castle of warm tawny sandstone with a great round donjon and square towers on a rock, a pointed gatehouse recess reached by a timber bridge, and long ruined ranges with gable and chimney stumps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dirleton_castle',
  title: 'Dirleton Castle',
  anchor: [-2.7782192,56.0458808],
  heading: 152,
  description: 'Dirleton Castle in East Lothian: a roofless castle of warm tawny sandstone with a great round donjon and square towers on a rock, a pointed gatehouse recess reached by a timber bridge, and long ruined ranges with gable and chimney stumps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.1,
    z: -41.7,
    step: 6,
    nx: 10,
    h: [-0.6,-0.3,0,0.3,0.5,0.8,1,1.2,1.3,1.4,-0.5,-0.2,0,0.3,0.6,0.8,1,1.2,1.3,1.4,-0.6,-0.3,0,0.3,0.6,0.8,1,1.1,1.3,1.4,-0.6,-0.3,0,0.3,0.6,0.8,1,1.1,1.2,1.3,-0.6,-0.3,-0.1,0.2,0.4,0.7,0.9,1,1,1.1,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,0.9,1,-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.6,0.7,0.8,-0.9,-0.7,-0.4,-0.2,0,0.2,0.3,0.4,0.5,0.6,-1,-0.8,-0.6,-0.4,-0.2,0,0.1,0.2,0.3,0.3,-1.2,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,-1.4,-1.2,-1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.4,-0.2,-1.6,-1.4,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.5,-1.7,-1.6,-1.5,-1.3,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-1.9,-1.8,-1.7,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1]
  }
};

const design = {
  tone: { wall: 'a08a68', base: '8a7050', trim: 'b89a70' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[10,-24.6],[9.41,-22],[7.74,-19.91],[5.34,-18.75],[2.66,-18.75],[0.26,-19.91],[-1.41,-22],[-2,-24.6],[-1.41,-27.2],[0.26,-29.29],[2.66,-30.45],[5.34,-30.45],[7.74,-29.29],[9.41,-27.2],[10,-24.6]],
      h: [17,17.5,16.5,17.1,15.9,16.7,17.5,16.9,16.1,17.3,16.5,17.7,16.9,16.3,17],
      thick: 1.8,
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 9, n: 1, sill: 10, w: 0.9, h: 1.2, head: 'flat' },
        { edge: 11, n: 1, sill: 10, w: 0.9, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, sill: 5, w: 0.8, h: 1, head: 'flat' }
      ]
    },
    { t: 'prism', of: { circle: [4,-24.6,7.6,14,0] }, y: 0, h: 4, inset: 1.2, slot: 'base' },
    {
      t: 'wall',
      path: [[-13,-16.5],[-5.6,-23.4],[2.4,-15.6],[-5,-8.6],[-13,-16.5]],
      h: [15,14,12,13.6,15],
      thick: 1.8,
      ragged: 0.12,
      step: 1.3,
      holes: [
        { edge: 0, n: 2, bay: 3.6, sill: 9, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 3, n: 1, sill: 6, w: 1, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[5.6,-12],[9,-19.4],[17.2,-15.6],[14,-8.4],[5.6,-12]],
      h: [11,12.4,10,9.4,11],
      thick: 1.6,
      ragged: 0.2,
      step: 1.3,
      holes: [{"edge":2,"n":1,"sill":5,"w":1.2,"h":1.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[9,-26.6],[18.8,-25.4],[21.6,-17.5],[17.2,-15.6]],
      h: [10,8.6,9,9.4],
      thick: 1.8,
      ragged: 0.2,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[-1,-23.4],[-4.6,-22]],
      h: 13,
      thick: 1.6,
      ragged: 0.06,
      step: 0.8,
      holes: [{"edge":0,"n":1,"sill":2.2,"w":2.4,"h":7.6,"head":"pointed"}]
    },
    { t: 'box', at: [-2.4,0,-21.6], size: [3.6,2.2,1.2], color: '8a7050', deg: -22 },
    { t: 'box', at: [-7,2,-30], size: [2.4,0.35,15], color: '5a4634', deg: -33 },
    {
      t: 'rods',
      color: '4c3a2a',
      lines: [
        [[-5.6,0,-25.75],[-5.6,3.4,-25.75],0.14],
        [[-3.5999999999999996,0,-27.049999999999997],[-3.5999999999999996,3.4,-27.049999999999997],0.14],
        [[-5.6,0,-25.75],[-3.5999999999999996,2,-27.049999999999997],0.1],
        [[-8.4,0,-29.950000000000003],[-8.4,3.4,-29.950000000000003],0.14],
        [[-6.4,0,-31.25],[-6.4,3.4,-31.25],0.14],
        [[-8.4,0,-29.950000000000003],[-6.4,2,-31.25],0.1],
        [[-11.2,0,-34.15],[-11.2,3.4,-34.15],0.14],
        [[-9.2,0,-35.449999999999996],[-9.2,3.4,-35.449999999999996],0.14],
        [[-11.2,0,-34.15],[-9.2,2,-35.449999999999996],0.1],
        [[-3.6,3.4,-23.4],[-12.2,3.4,-36.4],0.09],
        [[-1.6,3.4,-24.7],[-10.2,3.4,-37.7],0.09]
      ]
    },
    { t: 'box', at: [-12.4,9,-15.8], size: [1.3,9,1.1], color: 'a08a68', deg: 44 },
    { t: 'box', at: [-5.4,9,-22.6], size: [1.3,8.600000000000001,1.1], color: 'a08a68', deg: 44 },
    { t: 'box', at: [-5,9,-9.4], size: [1.3,7.199999999999999,1.1], color: 'a08a68', deg: 44 },
    { t: 'box', at: [2.6,9,-20.2], size: [1.3,8.8,1.1], color: 'a08a68', deg: 44 },
    { t: 'wall', path: [[-20.4,-8],[-20,10],[-20,29],[-5.4,29.6]], h: [9,4.6,3,3], thick: 1.4, ragged: 0.3, step: 1.5 },
    { t: 'wall', path: [[-5.4,29.6],[-5.4,10]], h: [3,4], thick: 1.2, ragged: 0.4 },
    {
      t: 'wall',
      path: [[-5.4,10],[-5.4,-9]],
      h: [10,12],
      thick: 1.3,
      ragged: 0.1,
      step: 1.3,
      holes: [
        { edge: 0, n: 3, bay: 5.4, sill: 6, w: 1.2, h: 1.6, head: 'flat' },
        { edge: 0, n: 3, bay: 5.4, sill: 1.6, w: 1.3, h: 1.7, head: 'round' }
      ]
    },
    { t: 'box', at: [-5.4,6,-6], size: [1.1,9,1.5], color: 'a08a68', deg: 0 },
    { t: 'box', at: [-5.4,6,0.6], size: [1.1,8,1.5], color: 'a08a68', deg: 0 },
    { t: 'box', at: [-5.4,6,9.6], size: [1.1,7.4,1.5], color: 'a08a68', deg: 0 },
    { t: 'box', at: [-20.4,6,-7.4], size: [1.1,6.4,1.5], color: 'a08a68', deg: 0 },
    { t: 'flag', at: [-5,-21], y: 13, h: 7 },
    { t: 'rock', at: [10.5,-27], w: 6.8, d: 5.2, h: 3, shape: 'boulder', seed: 2, rough: 0.1, color: '7d6e52' },
    {
      t: 'rock',
      at: [-2,-30],
      w: 5.1,
      d: 3.9000000000000004,
      h: 2.25,
      shape: 'boulder',
      seed: 4,
      rough: 0.1,
      color: '7d6e52'
    },
    {
      t: 'rock',
      at: [19,-13],
      w: 5.779999999999999,
      d: 4.42,
      h: 2.55,
      shape: 'boulder',
      seed: 6,
      rough: 0.1,
      color: '7d6e52'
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

// Netley Abbey: Netley Abbey: the roofless church and convent of a Cistercian abbey in pale rubble stone, with a tall east gable around the great pointed window, the high south transept, broken aisle walls with lancets and the low ranges round the cloister.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'netley_abbey',
  title: 'Netley Abbey',
  anchor: [-1.35695899,50.87848465],
  heading: 90,
  description: 'Netley Abbey: the roofless church and convent of a Cistercian abbey in pale rubble stone, with a tall east gable around the great pointed window, the high south transept, broken aisle walls with lancets and the low ranges round the cloister.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.6,
    z: -45.4,
    step: 6,
    nx: 14,
    h: [1.2,1,0.7,0.5,0.3,0.1,0,-0.1,-0.1,0,0.1,0.3,0.6,1.1,1.3,1,0.8,0.6,0.4,0.2,0,-0.1,-0.2,-0.2,-0.2,0,0.3,0.7,1.3,1.1,0.9,0.7,0.4,0.2,0,-0.2,-0.3,-0.4,-0.4,-0.2,0,0.3,1.4,1.2,1,0.7,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5,-0.4,-0.2,0.1,1.5,1.3,1,0.7,0.4,0.2,0,-0.2,-0.3,-0.5,-0.6,-0.5,-0.4,-0.1,1.5,1.3,1,0.8,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.5,-0.5,-0.3,1.5,1.3,1,0.8,0.6,0.4,0.1,-0.1,-0.3,-0.5,-0.6,-0.6,-0.5,-0.4,1.5,1.3,1,0.9,0.7,0.4,0.2,0,-0.2,-0.4,-0.5,-0.6,-0.6,-0.5,1.5,1.3,1.1,0.9,0.7,0.5,0.3,0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.6,1.5,1.3,1.1,0.9,0.7,0.6,0.4,0.1,-0.1,-0.3,-0.5,-0.6,-0.6,-0.7,1.5,1.3,1.1,0.9,0.8,0.6,0.4,0.2,0,-0.2,-0.4,-0.5,-0.6,-0.7,1.4,1.2,1.1,0.9,0.8,0.6,0.4,0.3,0.1,-0.2,-0.4,-0.5,-0.6,-0.7,1.4,1.2,1.1,0.9,0.8,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.7,1.4,1.2,1.1,1,0.8,0.7,0.5,0.3,0.1,-0.1,-0.2,-0.4,-0.5,-0.6,1.4,1.2,1.1,1,0.9,0.8,0.6,0.4,0.2,0,-0.1,-0.3,-0.5,-0.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '9e9684', trim: 'b3a992', base: '827a69' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-31,-40],[-27.4,-40],[-16.6,-40],[-13,-40]],
      h: [11,17,17,11],
      thick: 1.5,
      ragged: 0.015,
      step: 6,
      holes: [
        { edge: 1, at: 5.4, w: 8, h: 11.5, sill: 3.2, head: 'pointed' },
        { edge: 0, at: 1.8, w: 1.5, h: 6, sill: 3, head: 'pointed' },
        { edge: 2, at: 1.8, w: 1.5, h: 6, sill: 3, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-26.6,-40],[-22,-40],[-17.4,-40]], h: [0.4,3.2,0.4], thick: 1.5, y: 16.8, ragged: 0.05 },
    {
      t: 'rods',
      color: 'b3a992',
      lines: [
        [[-23.4,3.2,-40],[-23.4,12.4,-40],0.16],
        [[-20.6,3.2,-40],[-20.6,12.4,-40],0.16],
        [[-26,10.6,-40],[-23.4,13.4,-40],0.14],
        [[-23.4,13.4,-40],[-22,10.8,-40],0.14],
        [[-22,10.8,-40],[-20.6,13.4,-40],0.14],
        [[-20.6,13.4,-40],[-18,10.6,-40],0.14]
      ]
    },
    { t: 'box', at: [-31,0,-40.2], size: [2.2,13.5,2.4], color: '8a816f' },
    { t: 'box', at: [-13,0,-40.2], size: [2.2,13.5,2.4], color: '8a816f' },
    {
      t: 'wall',
      path: [[-13,-39.1],[-13,-10.6]],
      h: 12.5,
      thick: 1.2,
      ragged: 0.12,
      step: 1.6,
      holes: [{"edge":0,"n":6,"bay":4.6,"w":1.5,"h":6,"sill":3.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-31,-39.1],[-31,-10]],
      h: [8,4],
      thick: 1.2,
      ragged: 0.4,
      step: 1.6,
      holes: [{"edge":0,"n":5,"bay":5,"w":1.4,"h":4,"sill":2.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-13.3,-10],[-5,-10]],
      h: 15,
      thick: 1.2,
      ragged: 0.12,
      step: 1.6,
      holes: [{"edge":0,"n":2,"bay":3.6,"w":1.2,"h":5,"sill":7.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4.4,-10],[-4.4,-4.3],[-4.4,2]],
      h: [15,19,15],
      thick: 1.2,
      ragged: 0.03,
      step: 3,
      holes: [
        { edge: 0, n: 2, bay: 2.6, w: 1.3, h: 5.6, sill: 7.4, head: 'pointed' },
        { edge: 1, n: 2, bay: 2.6, w: 1.3, h: 5.6, sill: 7.4, head: 'pointed' },
        { edge: 0, n: 1, bay: 3, w: 2.2, h: 3.4, sill: 0, head: 'pointed' },
        { edge: 1, n: 1, bay: 3, w: 1, h: 2, sill: 15.2, head: 'round', at: 0.9 }
      ]
    },
    {
      t: 'wall',
      path: [[-5,2.6],[-13.3,2.6]],
      h: 13.5,
      thick: 1.2,
      ragged: 0.12,
      step: 1.6,
      holes: [{"edge":0,"n":2,"bay":3.6,"w":2.6,"h":7,"sill":0,"head":"pointed"}]
    },
    { t: 'wall', path: [[-31,-9.6],[-38,-9.6],[-38,2.2],[-31,2.2]], h: [5,3,4,3], thick: 1.2, ragged: 0.45, step: 1.6 },
    {
      t: 'wall',
      path: [[-13,3.4],[-13,32]],
      h: 8.5,
      thick: 1.2,
      ragged: 0.16,
      step: 1.6,
      holes: [{"edge":0,"n":6,"bay":4.6,"w":1.7,"h":3.8,"sill":3.4,"head":"pointed"}]
    },
    { t: 'wall', path: [[-31,3],[-31,32]], h: 2.2, thick: 1.2, ragged: 0.5, step: 1.6 },
    {
      t: 'wall',
      path: [[-31,32.7],[-25,32.7],[-19,32.7],[-13,32.7]],
      h: [5,11,11,7],
      thick: 1.2,
      ragged: 0.2,
      step: 1.6,
      holes: [{"edge":1,"at":3,"w":4,"h":6.5,"sill":2.6,"head":"pointed"}]
    },
    { t: 'box', at: [-26.5,0,-6], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-17.5,0,-6], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-26.5,0,2], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-17.5,0,2], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-26.5,0,10], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-17.5,0,10], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-26.5,0,18], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-17.5,0,18], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-26.5,0,26], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    { t: 'box', at: [-17.5,0,26], size: [1.4,0.7,1.4], color: '8a816f', near: 2 },
    {
      t: 'wall',
      path: [[-4.4,3.4],[-4.4,20],[-4.4,30]],
      h: [8,7,6],
      thick: 1.2,
      ragged: 0.12,
      step: 1.6,
      holes: [
        { edge: 0, n: 4, bay: 3.8, w: 1.3, h: 2.8, sill: 0.4, head: 'pointed' },
        { edge: 0, n: 4, bay: 3.8, w: 0.8, h: 1.6, sill: 4.4, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-13,8],[-9,8]], h: 3, thick: 0.8, ragged: 0.4, step: 1.6 },
    {
      t: 'wall',
      path: [[-4.4,30.6],[11,30.6]],
      h: 4,
      thick: 1.2,
      ragged: 0.4,
      step: 1.6,
      holes: [{"edge":0,"n":3,"bay":4,"w":1,"h":2,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[1.5,3.8],[10.2,0.8],[15.5,16.6],[7,19.4],[1.5,3.8]],
      h: [7.5,8.5,6,6.5,7.5],
      thick: 0.9,
      ragged: 0.2,
      step: 1.6,
      holes: [
        { edge: 0, n: 2, bay: 3, w: 1, h: 2.2, sill: 2.4, head: 'round' },
        { edge: 1, n: 3, bay: 4, w: 1.1, h: 2.4, sill: 1.6, head: 'pointed' },
        { edge: 2, n: 1, bay: 3, w: 1.4, h: 2.6, sill: 0, head: 'round' },
        { edge: 3, n: 3, bay: 4, w: 1, h: 2, sill: 2, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[18,-20],[29,-20],[29,-12],[18,-12],[18,-20]],
      h: [8.5,9,7,8,8.5],
      thick: 1,
      ragged: 0.14,
      step: 1.6,
      holes: [
        { edge: 0, n: 2, bay: 4, w: 1.4, h: 3, sill: 1, head: 'round' },
        { edge: 1, n: 1, bay: 3, w: 1, h: 2, sill: 3.5, head: 'round' },
        { edge: 2, n: 2, bay: 4, w: 0.9, h: 1.8, sill: 3, head: 'round' },
        { edge: 3, n: 1, bay: 3, w: 1.2, h: 2.6, sill: 0, head: 'round' }
      ]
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

// Jervaulx Abbey: Jervaulx Abbey: low footings and pier bases of the Cistercian church and cloister on lawns, and the one high piece, the long dormitory wall with its even row of narrow windows ending in a broken gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jervaulx_abbey',
  title: 'Jervaulx Abbey',
  anchor: [-1.7380053,54.2670204],
  heading: -1.396263,
  description: 'Jervaulx Abbey: low footings and pier bases of the Cistercian church and cloister on lawns, and the one high piece, the long dormitory wall with its even row of narrow windows ending in a broken gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -72.9,
    z: -50.1,
    step: 6,
    nx: 20,
    h: [-0.4,0.1,0.5,0.7,0.8,0.7,0.6,0.4,0.1,-0.1,-0.4,-0.6,-0.9,-1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-0.4,0.1,0.5,0.7,0.8,0.8,0.7,0.4,0.2,-0.1,-0.3,-0.5,-0.7,-1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-0.4,0.1,0.6,0.7,0.8,0.8,0.7,0.4,0.2,-0.1,-0.3,-0.4,-0.7,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.5,-0.4,0.2,0.6,0.8,0.9,0.9,0.7,0.5,0.2,0,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.3,-1.4,-1.5,-0.2,0.3,0.7,0.9,0.9,0.9,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-0.1,0.4,0.7,1,1,0.9,0.7,0.6,0.4,0.2,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,-1,-1.1,-1.2,-1.3,0,0.6,0.8,1,1,1,0.8,0.6,0.4,0.3,0,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.2,0.2,0.7,0.9,1,1,0.9,0.8,0.6,0.5,0.3,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-1,-1.1,0.3,0.7,0.9,1,1,0.9,0.7,0.6,0.5,0.4,0.3,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,0.5,0.8,1,1.1,1.1,1,0.8,0.7,0.6,0.5,0.4,0.2,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.8,-1,0.7,0.9,1.1,1.1,1.1,1,0.9,0.8,0.7,0.6,0.5,0.3,0.2,0.1,0,-0.1,-0.3,-0.5,-0.7,-0.8,0.8,1,1.1,1.1,1.1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-0.7,1,1.2,1.3,1.2,1.2,1.1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0,-0.1,-0.2,-0.4,-0.6,1.3,1.4,1.4,1.3,1.2,1.1,1.1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0,-0.2,-0.3,-0.5,1.5,1.6,1.6,1.5,1.4,1.3,1.1,1,1,1,0.9,0.8,0.6,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.5,1.8,1.8,1.7,1.6,1.5,1.4,1.3,1.2,1.1,1.1,1,0.8,0.7,0.5,0.4,0.3,0.1,-0.1,-0.2,-0.4,2.1,2.1,1.9,1.8,1.6,1.5,1.4,1.3,1.2,1.1,1,0.9,0.8,0.7,0.5,0.3,0.2,0,-0.2,-0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '948b7a', trim: 'aea48f', base: '6d675c' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[2,14],[34,14]],
      h: [10.6,10.6],
      thick: 1.5,
      color: '948b7a',
      ragged: 0.02,
      step: 1.1,
      holes: [
        { edge: 0, n: 10, bay: 3, sill: 7, w: 0.95, h: 2.4, head: 'round' },
        { edge: 0, at: 6, n: 1, sill: 0, w: 1.8, h: 3, head: 'round' },
        { edge: 0, at: 17, n: 2, bay: 6, sill: 0.4, w: 2.2, h: 4, head: 'pointed' },
        { edge: 0, at: 28, n: 1, sill: 2, w: 1.2, h: 2, head: 'round' }
      ]
    },
    { t: 'box', at: [8,0,13], size: [1.1,5.6,0.9], color: '948b7a', deg: 0 },
    { t: 'box', at: [14.6,0,13], size: [1.1,5.6,0.9], color: '948b7a', deg: 0 },
    { t: 'box', at: [23,0,13], size: [1.1,5.6,0.9], color: '948b7a', deg: 0 },
    {
      t: 'wall',
      path: [[34,14],[34,17.6],[34,21],[34,24]],
      h: [11,15,9,6],
      thick: 1.6,
      color: '948b7a',
      ragged: 0.1,
      step: 1.1,
      holes: [{"edge":0,"at":1.8,"n":1,"sill":6,"w":1.4,"h":3.4,"head":"pointed"}]
    },
    { t: 'wall', path: [[2,14],[2,24]], h: [11.4,6], thick: 1.5, color: '948b7a', ragged: 0.25, step: 1.1 },
    {
      t: 'wall',
      path: [[4,24],[30,24]],
      h: [4.4,3],
      thick: 1.3,
      color: '948b7a',
      ragged: 0.3,
      step: 1.1,
      near: 1,
      holes: [{"edge":0,"n":5,"bay":5,"sill":0,"w":2,"h":2.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[2,4],[12,4],[12,-6]],
      h: [8,9.4,5],
      thick: 1.3,
      color: '948b7a',
      ragged: 0.2,
      step: 1.1,
      holes: [
        { edge: 0, n: 2, bay: 4, sill: 0, w: 2.2, h: 3.4, head: 'round' },
        { edge: 0, n: 2, bay: 4, sill: 4.8, w: 1, h: 1.8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[2,14],[2,-18],[14,-18],[14,-6]],
      h: [3,1.6,2,1.4],
      thick: 1.1,
      color: '7a7366',
      ragged: 0.35,
      step: 1.4
    },
    { t: 'wall', path: [[-30,-16],[-30,14],[1,14]], h: 1.6, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    {
      t: 'wall',
      path: [[-27,-13],[-27,11],[-3,11],[-3,-13]],
      h: 0.5,
      thick: 0.7,
      color: '7a7366',
      ragged: 0.35,
      step: 1.4,
      closed: true,
      near: 1
    },
    { t: 'wall', path: [[-33.2,-45.55],[-33.2,39.55]], h: 1.8, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-54.8,-45.55],[-54.8,39.55]], h: 1.4, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-33.2,-45.55],[-54.8,-45.55]], h: 3.6, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-33.2,39.55],[-54.8,39.55]], h: 2.2, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-30,-16],[-36,-16]], h: 3, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    {
      t: 'wall',
      path: [[-54.8,-13.35],[-68.3,-13.35],[-68.3,2.75],[-54.8,2.75]],
      h: 1.4,
      thick: 1.1,
      color: '7a7366',
      ragged: 0.35,
      step: 1.4
    },
    { t: 'turned', at: [-39.14,-30], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-30], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,-24.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-24.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,-18.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-18.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,-13.2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-13.2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,-7.6], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-7.6], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,-2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,-2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,3.6], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,3.6], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,9.2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,9.2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,14.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,14.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,20.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,20.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-39.14,26], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-48.86,26], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    {
      t: 'wall',
      path: [[-24,24],[-6,24]],
      h: [5,4],
      thick: 1.3,
      color: '948b7a',
      ragged: 0.3,
      step: 1.1,
      near: 1,
      holes: [{"edge":0,"n":3,"bay":5,"sill":0.8,"w":1.3,"h":2.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-30,14],[-30,30],[-10,30]],
      h: 1.2,
      thick: 1.1,
      color: '7a7366',
      ragged: 0.35,
      step: 1.4,
      near: 1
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

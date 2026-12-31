// Jervaulx Abbey: Jervaulx Abbey: low footings and pier bases of the Cistercian church and cloister on lawns, and the one high piece, the long dormitory wall with its even row of narrow windows ending in a broken gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jervaulx_abbey',
  title: 'Jervaulx Abbey',
  anchor: [-1.7379592,54.2671192],
  heading: 90,
  description: 'Jervaulx Abbey: low footings and pier bases of the Cistercian church and cloister on lawns, and the one high piece, the long dormitory wall with its even row of narrow windows ending in a broken gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -66.6,
    z: -44.5,
    step: 6,
    nx: 19,
    h: [-0.2,0.2,0.4,0.5,0.5,0.4,0.2,0,-0.2,-0.5,-0.7,-0.9,-1.1,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-0.3,0.1,0.4,0.6,0.6,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.7,-1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-0.3,0.1,0.4,0.6,0.7,0.6,0.4,0.2,-0.1,-0.3,-0.5,-0.6,-0.9,-1,-1.2,-1.3,-1.4,-1.4,-1.5,-0.4,0.1,0.4,0.6,0.7,0.7,0.5,0.3,0,-0.2,-0.4,-0.6,-0.7,-0.9,-1.1,-1.2,-1.3,-1.4,-1.4,-0.5,0,0.5,0.7,0.7,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.7,-0.9,-1,-1.1,-1.2,-1.3,-0.5,0,0.5,0.7,0.8,0.7,0.6,0.4,0.2,0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.9,-0.9,-1,-1.1,-0.5,0,0.5,0.7,0.8,0.8,0.7,0.5,0.3,0.2,0,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-0.4,0.1,0.5,0.7,0.8,0.8,0.7,0.6,0.4,0.2,0.1,-0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-0.4,0.1,0.5,0.7,0.8,0.8,0.7,0.6,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.4,0.2,0.6,0.8,0.9,0.9,0.7,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.2,0.2,0.6,0.8,0.9,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.1,0.3,0.7,0.9,1,1,0.9,0.7,0.7,0.6,0.5,0.4,0.3,0.2,0.2,0.1,-0.1,-0.2,-0.3,0.1,0.4,0.7,0.9,1,1,0.9,0.8,0.7,0.7,0.6,0.5,0.4,0.3,0.2,0.2,0.1,-0.1,-0.2,0.3,0.6,0.8,1,1.1,1,1,0.9,0.8,0.7,0.7,0.6,0.5,0.5,0.3,0.2,0.2,0,-0.1,0.4,0.7,1,1.2,1.2,1.1,1.1,1,0.9,0.8,0.8,0.8,0.7,0.6,0.5,0.3,0.2,0.1,0]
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
    { t: 'wall', path: [[-36,-40],[-36,34]], h: 1.8, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-52,-40],[-52,34]], h: 1.4, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-36,-40],[-52,-40]], h: 3.6, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-36,34],[-52,34]], h: 2.2, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-30,-16],[-36,-16]], h: 3, thick: 1.1, color: '7a7366', ragged: 0.35, step: 1.4 },
    {
      t: 'wall',
      path: [[-52,-12],[-62,-12],[-62,2],[-52,2]],
      h: 1.4,
      thick: 1.1,
      color: '7a7366',
      ragged: 0.35,
      step: 1.4
    },
    { t: 'turned', at: [-40.4,-30], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,-30], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-40.4,-24.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,-24.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-40.4,-18.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,-18.8], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    {
      t: 'turned',
      at: [-40.4,-13.200000000000003],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-47.6,-13.200000000000003],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-40.4,-7.600000000000001],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-47.6,-7.600000000000001],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    { t: 'turned', at: [-40.4,-2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,-2], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    {
      t: 'turned',
      at: [-40.4,3.5999999999999943],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-47.6,3.5999999999999943],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-40.4,9.199999999999996],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-47.6,9.199999999999996],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-40.4,14.799999999999997],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]],
      color: '948b7a',
      near: 1
    },
    {
      t: 'turned',
      at: [-47.6,14.799999999999997],
      layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]],
      color: '948b7a',
      near: 1
    },
    { t: 'turned', at: [-40.4,20.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,20.4], layers: [[0,1],[0.4,0.95],[0.5,0.65],[2.1,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-40.4,26], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
    { t: 'turned', at: [-47.6,26], layers: [[0,1],[0.4,0.95],[0.5,0.65],[0.9,0.65]], color: '948b7a', near: 1 },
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

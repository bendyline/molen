// Vale Castle: Vale Castle, Guernsey: a ring of high rough granite curtain wall with a broken notched top, a square gatehouse with a brick-ringed round arch, and low concrete bunkers from the German occupation inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vale_castle_guernsey',
  title: 'Vale Castle',
  anchor: [-2.50906912,49.48512214],
  heading: -4,
  description: 'Vale Castle, Guernsey: a ring of high rough granite curtain wall with a broken notched top, a square gatehouse with a brick-ringed round arch, and low concrete bunkers from the German occupation inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.1,
    z: -30.1,
    step: 6,
    nx: 13,
    h: [-3.7,-3,-2.1,-1.1,-0.2,0.7,0.9,1,0.7,0.2,-0.7,-1.7,-3,-3.8,-2.9,-2,-1,-0.4,0.3,0.7,1,0.9,0.6,-0.3,-1.3,-2.6,-4.2,-3.2,-2.2,-1.2,-0.6,0,0.5,1,1.1,1.1,0.1,-0.9,-2.3,-4.5,-3.5,-2.6,-1.6,-0.7,0,0.6,1.1,1.1,1.1,0.3,-0.5,-1.9,-5.2,-4.2,-3.1,-2,-1,-0.1,0.5,1,1,1,0.5,0,-1.5,-6.1,-5,-3.6,-2.4,-1.4,-0.6,0,0.5,0.8,1,0.5,-0.1,-1.5,-6.8,-5.6,-4.1,-2.8,-1.9,-1,-0.5,0.1,0.6,1,0.5,-0.2,-1.6,-7.4,-6,-4.5,-3.2,-2.2,-1.4,-0.9,-0.4,0.1,0.4,0,-0.6,-1.9,-7.8,-6.3,-4.8,-3.6,-2.6,-1.9,-1.4,-0.9,-0.3,-0.1,-0.6,-1.2,-2.2,-8.2,-6.7,-5.2,-4.1,-3.1,-2.5,-2.2,-1.8,-1.2,-1,-1.2,-1.7,-2.6,-8.5,-7.1,-5.8,-4.6,-3.6,-3.1,-3.1,-2.7,-2.2,-1.8,-1.8,-2.2,-3.1,-8.9,-7.7,-6.6,-5.5,-4.5,-4.1,-4,-3.8,-3.4,-3.2,-3.1,-3.3,-4]
  }
};

const design = {
  tone: { wall: '827e76', base: '6c685f' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[6,24],[20,20],[30,6],[27,-12],[14,-23],[-6,-25],[-24,-17],[-31,-2],[-28,14],[-14,23],[-5,25]],
      h: [6.5,6,7,5.5,6,7.5,6.5,7,6,6.5,6.5],
      thick: 2,
      ragged: 0.34,
      step: 1.3,
      color: '827e76'
    },
    {
      t: 'gate',
      at: [0.5,25.5],
      deg: 0,
      w: 11,
      h: 8,
      thick: 5,
      arches: [{"w":3.4,"h":4.6}],
      color: '8c867b',
      roof: false
    },
    { t: 'box', at: [2.5,2.6,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    { t: 'box', at: [2.4021130325903073,3.218033988749895,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    { t: 'box', at: [2.118033988749895,3.7755705045849464,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    {
      t: 'box',
      at: [1.6755705045849463,4.2180339887498945,28.1],
      size: [0.55,0.6,0.2],
      color: '9c7a62',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [1.118033988749895,4.502113032590307,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    { t: 'box', at: [0.5000000000000001,4.6,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-0.11803398874989468,4.502113032590307,28.1],
      size: [0.55,0.6,0.2],
      color: '9c7a62',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.675570504584946,4.2180339887498945,28.1],
      size: [0.55,0.6,0.2],
      color: '9c7a62',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-1.1180339887498947,3.7755705045849464,28.1],
      size: [0.55,0.6,0.2],
      color: '9c7a62',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-1.402113032590307,3.218033988749895,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    { t: 'box', at: [-1.5,2.6000000000000005,28.1], size: [0.55,0.6,0.2], color: '9c7a62', deg: 0, near: 1 },
    { t: 'box', at: [-3.7,8,25.5], size: [3.6,0.9,5], color: '8c867b', deg: 0 },
    { t: 'box', at: [-1.1,8,25.5], size: [2.2,0.9,5], color: '8c867b', deg: 0 },
    { t: 'box', at: [3.5,8,25.5], size: [3,0.9,5], color: '8c867b', deg: 0 },
    { t: 'box', at: [5.3,8,25.5], size: [2,0.9,5], color: '8c867b', deg: 0 },
    { t: 'box', at: [-12,0,-8], size: [8,3.2,6], color: '9a968c', deg: 18 },
    { t: 'box', at: [-12,3.2,-8], size: [8.6,0.5,6.6], color: 'aaa69c', deg: 18 },
    { t: 'box', at: [9,0,-6], size: [9,2.2,5], color: '9a968c', deg: 0 },
    { t: 'box', at: [9,2.2,-6], size: [10,0.45,6], color: 'aaa69c', deg: 0 },
    { t: 'box', at: [-12.9,0.1,-5], size: [1.5,2.3,0.3], color: '2a2824', deg: 0 }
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

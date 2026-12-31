// Fort IJmuiden: A low hexagonal island fort: brick walls along a dry ditch, grassed earth over the vaulted buildings, a white front with a row of rusty armored casemates and two domed gun turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_ijmuiden',
  title: 'Fort IJmuiden',
  anchor: [4.577142,52.465277],
  heading: 132,
  description: 'A low hexagonal island fort: brick walls along a dry ditch, grassed earth over the vaulted buildings, a white front with a row of rusty armored casemates and two domed gun turrets.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[0.63,32.04],[3.33,29.6],[23.25,8.5],[7.8,-6.23],[-7.64,10.61],[-10.67,11.87],[-22.94,14.83],[-17.4,37.02]]
    }
  ]
};

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '8d6a55',
    wall2: '7a8449',
    trim: 'c9c4b4',
    roof: '707d43',
    roof2: '707d43',
    base: '6e5648',
    metal: '6e5142',
    glass: '26221f',
    door: '3a2a20'
  },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'gravel', roof2: 'gravel' },
  masses: [
    {
      of: { ring: [[-22,-44],[-9,-46],[24,-4],[35,12],[12,38],[-1,51],[-26,41],[-36,30],[-34,14],[-28,-40]] },
      h: 2.2,
      floors: 1,
      face: { style: 'arched', bay: 4.5, w: 0.9, h: 0.55, surround: 'none' },
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: 'part:0',
      h: 6,
      floors: 1,
      y: 0.02,
      face: 'blank',
      base: false,
      slot: 'wall2',
      roof: { type: 'hip', pitch: 24, top: 8.2, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[-24,-52],[-31,-44],[-39,15],[-40,32],[-28,45],[-2,56],[12,42],[39,12],[-8,-49],[-18,-52]],
      closed: true,
      h: 3.2,
      batter: 1,
      walk: 2.2,
      parapet: { t: 0.8, h: 0.5 },
      color: '7c5e4c',
      top: '707d43'
    },
    {
      t: 'prism',
      of: { ring: [[-24,-38],[-10,-42],[8,-18],[-6,-6],[-22,-14]] },
      y: 2.2,
      h: 2.4,
      inset: 2.6,
      slot: 'roof',
      color: '707d43',
      top: '7b8449'
    },
    { t: 'box', at: [-25,2.2,14], size: [2.2,3.6,34], color: 'd8d4c6' },
    { t: 'box', at: [-24.4,5.8,14], size: [3.2,0.8,36], color: '707d43', slot: 'roof' },
    {
      t: 'turned',
      at: [-26.6,-0.5],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-26.6,5.3],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-26.6,11.1],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-26.6,16.9],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-26.6,22.7],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-26.6,28.5],
      layers: [[2.2,2.7],[3.4,2.6],[4.3,1.9],[4.8,0.3]],
      n: 8,
      color: '6e5142',
      slot: 'wall',
      near: 1
    },
    { t: 'turned', at: [-16,-31], layers: [[4.4,6],[5,5.8],[5,4],[6.2,3.3],[7,1.8],[7.2,0.2]], n: 10, color: '6a6862' },
    { t: 'turned', at: [-16,-13], layers: [[4.4,6],[5,5.8],[5,4],[6.2,3.3],[7,1.8],[7.2,0.2]], n: 10, color: '6a6862' },
    { t: 'flag', at: [-23,14], y: 6.6, h: 7, color: 'b83a34' }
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

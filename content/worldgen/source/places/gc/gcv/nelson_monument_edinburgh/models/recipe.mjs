// Nelson Monument, Edinburgh: The Nelson Monument on Calton Hill: a dark stone tower like an upturned telescope in three narrowing crenellated stages over a castellated base house, topped by a mast with the time ball.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nelson_monument_edinburgh',
  title: 'Nelson Monument, Edinburgh',
  anchor: [-3.1825833,55.9543603],
  heading: 0,
  description: 'The Nelson Monument on Calton Hill: a dark stone tower like an upturned telescope in three narrowing crenellated stages over a castellated base house, topped by a mast with the time ball.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-1.5,-8.3],[-1.33,-7.64],[-6.34,-4.46],[-6.84,-4.79],[-8.01,-3.46],[-8.01,-1.12],[-7.51,-1.12],[-6.01,4.57],[-6.34,4.73],[-5.34,6.57],[-3.17,7.41],[-3,7.08],[3.19,7.24],[3.35,7.74],[5.36,7.24],[6.53,5.4],[6.03,5.07],[7.87,0.05],[8.53,0.05],[8.53,-2.12],[7.87,-4.12],[7.2,-3.79],[2.85,-7.47],[3.19,-7.97],[0.84,-8.64]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '6c6255', trim: '857a6a', roof: '55514a', base: '5c544a', glass: '2a2e33', door: '2e241c' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: { style: 'gothic', bay: 3.4, w: 1, h: 0.55 },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [0,0,3.3,16,0] },
      h: 20,
      floors: [5.4,4.9,4.9,4.8],
      face: { style: 'arched', bay: 5, w: 0.7, h: 0.4, surround: 'flat', rows: { "0": 'blank' }, edge: 0.1 },
      cornice: 'corbel',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.55, h: 0.6 } },
      y: 0.02
    },
    {
      of: { circle: [0,0,2.55,16,0] },
      y: 20,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.55, gap: 0.45, h: 0.55 } }
    },
    {
      of: { circle: [0,0,1.9,16,0] },
      y: 25.6,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.45, gap: 0.35, h: 0.5 } }
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [0,7,3.3], size: [0.6,1.5,0.16], deg: 0, slot: 'glass' },
    { t: 'box', near: 1, at: [3.3,7,2.0206672185931328e-16], size: [0.6,1.5,0.16], deg: 90, slot: 'glass' },
    { t: 'box', near: 1, at: [4.0413344371862655e-16,7,-3.3], size: [0.6,1.5,0.16], deg: 180, slot: 'glass' },
    { t: 'box', near: 1, at: [-3.3,7,-6.062001655779398e-16], size: [0.6,1.5,0.16], deg: 270, slot: 'glass' },
    { t: 'box', near: 1, at: [0,11.5,3.3], size: [0.6,1.5,0.16], deg: 0, slot: 'glass' },
    { t: 'box', near: 1, at: [3.3,11.5,2.0206672185931328e-16], size: [0.6,1.5,0.16], deg: 90, slot: 'glass' },
    { t: 'box', near: 1, at: [4.0413344371862655e-16,11.5,-3.3], size: [0.6,1.5,0.16], deg: 180, slot: 'glass' },
    { t: 'box', near: 1, at: [-3.3,11.5,-6.062001655779398e-16], size: [0.6,1.5,0.16], deg: 270, slot: 'glass' },
    { t: 'box', near: 1, at: [0,16,3.3], size: [0.6,1.5,0.16], deg: 0, slot: 'glass' },
    { t: 'box', near: 1, at: [3.3,16,2.0206672185931328e-16], size: [0.6,1.5,0.16], deg: 90, slot: 'glass' },
    { t: 'box', near: 1, at: [4.0413344371862655e-16,16,-3.3], size: [0.6,1.5,0.16], deg: 180, slot: 'glass' },
    { t: 'box', near: 1, at: [-3.3,16,-6.062001655779398e-16], size: [0.6,1.5,0.16], deg: 270, slot: 'glass' },
    { t: 'box', near: 1, at: [0,21.5,2.55], size: [0.6,1.5,0.16], deg: 0, slot: 'glass' },
    { t: 'box', near: 1, at: [2.55,21.5,1.5614246689128752e-16], size: [0.6,1.5,0.16], deg: 90, slot: 'glass' },
    { t: 'box', near: 1, at: [3.1228493378257504e-16,21.5,-2.55], size: [0.6,1.5,0.16], deg: 180, slot: 'glass' },
    { t: 'box', near: 1, at: [-2.55,21.5,-4.684274006738625e-16], size: [0.6,1.5,0.16], deg: 270, slot: 'glass' },
    { t: 'box', near: 1, at: [0,26.6,1.9], size: [0.6,1.5,0.16], deg: 0, slot: 'glass' },
    { t: 'box', near: 1, at: [1.9,26.6,1.1634144591899854e-16], size: [0.6,1.5,0.16], deg: 90, slot: 'glass' },
    { t: 'box', near: 1, at: [2.326828918379971e-16,26.6,-1.9], size: [0.6,1.5,0.16], deg: 180, slot: 'glass' },
    { t: 'box', near: 1, at: [-1.9,26.6,-3.490243377569956e-16], size: [0.6,1.5,0.16], deg: 270, slot: 'glass' },
    {
      t: 'turned',
      at: [0,0],
      n: 10,
      slot: 'trim',
      color: '15161a',
      layers: [[30.6,0.25],[30.9,0.8],[31.5,0.95],[32.1,0.8],[32.4,0.25]]
    },
    { t: 'rods', color: 'e8e6de', lines: [[[0,30,0],[0,38.5,0],0.14],[[-1.7,35.4,0],[1.7,35.4,0],0.08]] },
    { t: 'door', w: 1.6, h: 2.8, head: 'pointed' }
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

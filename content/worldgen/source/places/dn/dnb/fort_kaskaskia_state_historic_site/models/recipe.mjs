// Fort Kaskaskia State Historic Site: Fort Kaskaskia above the Mississippi: the grassed earth banks of a square fort with a pointed bastion at each corner and a gap in two sides, with the site board and steps up the bank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_kaskaskia_state_historic_site',
  title: 'Fort Kaskaskia State Historic Site',
  anchor: [-89.9106,37.9688],
  heading: 23,
  description: 'Fort Kaskaskia above the Mississippi: the grassed earth banks of a square fort with a pointed bastion at each corner and a gap in two sides, with the site board and steps up the bank.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.7,
    z: -57.3,
    step: 6,
    nx: 16,
    h: [0.8,0.8,0.7,0.7,0.6,0.6,0.6,0.4,0.2,0,-0.6,-1.2,-2,-3.1,-4.3,-5.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.3,0.3,-0.2,-0.8,-1.4,-2.6,-3.9,-5.2,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.4,0.4,0.1,-0.5,-1.1,-2.2,-3.5,-4.8,0.4,0.4,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.4,0.4,-0.3,-0.9,-1.7,-3,-4.3,0.4,0.3,0.3,0.3,0.3,0.3,0.4,0.4,0.5,0.4,0.3,-0.1,-0.7,-1.3,-2.4,-3.6,0.2,0.2,0.2,0.1,0.1,0.2,0.2,0.3,0.4,0.4,0.3,0.1,-0.5,-1.1,-1.9,-3,0,0.1,0,-0.1,0,0,0.1,0.2,0.3,0.4,0.3,0.2,-0.3,-0.8,-1.4,-2.2,-0.4,-0.1,-0.2,-0.2,-0.2,-0.1,0.1,0.2,0.3,0.4,0.3,0.2,0,-0.5,-0.8,-1.3,-0.8,-0.4,-0.3,-0.4,-0.4,-0.2,0,0.1,0.2,0.4,0.4,0.3,0.3,-0.1,-0.4,-0.6,-1.3,-0.8,-0.5,-0.5,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,0.4,0.4,0.3,0.1,0.2,-1.9,-1.4,-0.8,-0.7,-0.6,-0.5,-0.2,0,0.2,0.4,0.5,0.5,0.6,0.7,0.7,0.9,-2.5,-2,-1.4,-1,-0.8,-0.6,-0.3,0,0.2,0.4,0.5,0.6,0.7,0.9,1.1,1.4,-3.4,-2.7,-2.1,-1.4,-1.1,-0.8,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,1.1,1.4,1.8,-4.6,-3.6,-2.9,-2,-1.5,-1.2,-0.7,-0.4,0,0.3,0.4,0.6,0.8,1.1,1.5,2.1,-5.9,-4.7,-3.8,-3,-2.2,-1.7,-1.1,-0.6,-0.3,0,0.2,0.4,0.7,1.1,1.6,2.1,-7.3,-6,-5,-4.1,-3.1,-2.4,-1.8,-1.2,-0.9,-0.5,-0.1,0.2,0.5,0.9,1.4,1.9,-8.7,-7.5,-6.2,-5.2,-4.3,-3.5,-2.8,-2.1,-1.5,-1,-0.6,-0.3,0,0.5,1,1.7,-10.2,-9,-7.8,-6.7,-5.7,-4.7,-3.9,-3.1,-2.4,-1.9,-1.4,-0.9,-0.5,0,0.5,1.1,-11.9,-10.7,-9.5,-8.3,-7.2,-6.1,-5.2,-4.5,-3.6,-3,-2.4,-1.7,-1.3,-0.8,-0.3,0.3,-13.8,-12.4,-11.2,-10,-9,-7.9,-6.8,-5.9,-5,-4.1,-3.5,-2.8,-2.2,-1.7,-1.1,-0.5]
  }
};

const design = {
  tone: { wall: '748248', roof2: '748248', trim: 'a9a69c', base: '8d8a80', door: '4a3a2a', glass: '222' },
  mat: { wall: 'gravel', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rampart',
      path: [[-10.8,25.11],[-18.36,22.41],[-24.84,27],[-31.59,25.11],[-29.7,14.31],[-23.76,5.4],[-22.95,-5.94],[-24.3,-17.28],[-29.7,-25.38],[-30.24,-35.1],[-23.76,-34.02],[-19.98,-28.62],[-10.26,-30.24]],
      h: 1.9,
      batter: 0.9,
      walk: 0.8,
      slope: 2.4699999999999998,
      parapet: { t: 1.2, h: 0.35 },
      color: '748248',
      top: '748248',
      closed: false
    },
    {
      t: 'rampart',
      path: [[-4.05,-29.43],[9.45,-28.89],[10.8,-37.26],[31.86,-45.9],[30.24,-38.34],[18.9,-24.84],[17.55,-16.74],[17.55,18.36],[19.44,26.46],[33.48,44.82],[28.35,46.44],[17.28,42.12],[10.8,31.32],[0,27.81]],
      h: 1.9,
      batter: 0.9,
      walk: 0.8,
      slope: 2.4699999999999998,
      parapet: { t: 1.2, h: 0.35 },
      color: '748248',
      top: '748248',
      closed: false
    },
    { t: 'box', at: [23.5,0,-1.1], size: [0.18,2.4,0.18], color: '8a4a34', deg: 0 },
    { t: 'box', at: [23.5,0,1.1], size: [0.18,2.4,0.18], color: '8a4a34', deg: 0 },
    { t: 'box', at: [23.5,0.9,0], size: [0.1,1.4,2.1], color: '6a4a34', deg: 0 },
    { t: 'sign', at: [23.6,0], deg: -90, y: 2, h: 0.14, text: 'SITE OF\nFORT KASKASKIA', color: 'e8d9a8' }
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

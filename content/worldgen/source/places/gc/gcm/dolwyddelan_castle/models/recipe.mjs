// Dolwyddelan Castle: Dolwyddelan Castle: a square dark grey stone keep with a battlemented top and small windows on a rocky knoll, with the jagged ruin of the second tower and low broken walls beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dolwyddelan_castle',
  title: 'Dolwyddelan Castle',
  anchor: [-3.9085725,53.0530645],
  heading: 20,
  description: 'Dolwyddelan Castle: a square dark grey stone keep with a battlemented top and small windows on a rocky knoll, with the jagged ruin of the second tower and low broken walls beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[4.65,7.3],[4.57,-8.14],[-4.43,-7.17],[-3.63,7.63]]}],
  parts: [],
  ground: {
    x: -29.9,
    z: -13.7,
    step: 6,
    nx: 8,
    h: [3.3,2.8,2.3,1.8,1.3,0.6,-0.1,-0.8,3.2,2.7,2.1,1.5,1,0.4,-0.4,-1.1,3,2.4,1.8,1.3,0.7,0.1,-0.7,-1.5,2.7,2.1,1.6,1,0.4,-0.3,-1,-1.8,2.5,1.8,1.2,0.7,0,-0.7,-1.4,-2.2,2.2,1.6,0.9,0.3,-0.4,-1.1,-1.9,-2.6]
  }
};

const design = {
  tone: { wall: '7c786e', base: '615e55', trim: '8f8a7e' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: 3,
      face: { style: 'slits', bay: 5.2, w: 0.7, h: 0.3, rows: { "0": 'blank' } },
      cornice: 'none',
      base: { h: 1, out: 0.35 },
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.9, h: 1.1 } }
    },
    { of: { rect: [6.2,4.4,3.2,5,0] }, y: 0.02, h: 5.4, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.5 } }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.2, y: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 3, y: 6.6, w: 0.9, h: 1.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 3.6, y: 8.4, w: 0.8, h: 1.4, head: 'round' },
    {
      t: 'wall',
      path: [[-25,-4],[-17,-5.5],[-15,3],[-23,4.5]],
      h: [9.5,10.5,7,4],
      thick: 1.7,
      ragged: 0.3,
      step: 1.8,
      closed: true,
      color: '7c786e',
      holes: [
        { edge: 0, w: 1.2, h: 2, sill: 4.4 },
        { edge: 1, w: 1.6, h: 2.8, head: 'pointed' },
        { edge: 2, w: 1, h: 1.4, sill: 2.2 }
      ]
    },
    { t: 'wall', path: [[-16.8,-5.8],[-4.6,-9]], h: [3,1.8], thick: 1.4, ragged: 0.5, step: 1.8, color: '716d63' },
    {
      t: 'wall',
      path: [[-21,6],[-12,10],[-3.8,9]],
      h: [2.4,1.4,2.6],
      thick: 1.3,
      ragged: 0.45,
      step: 1.8,
      color: '716d63'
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

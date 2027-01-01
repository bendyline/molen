// Changhua Railway Hospital: Two-storey Japanese-era clinic with a street arcade on square posts, a row of tall wooden windows under small round vents and a stepped gable parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'changhua_railway_hospital',
  title: 'Changhua Railway Hospital',
  anchor: [120.53873902,24.07968995],
  heading: -85.426,
  description: 'Two-storey Japanese-era clinic with a street arcade on square posts, a row of tall wooden windows under small round vents and a stepped gable parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'dedacb', trim: 'cbc4b0', roof: '84817a', base: 'a8a294', glass: '343c3c', door: '5a3f2c' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-1,-1.9,23.4,12.4,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'shop', bay: 3.2, w: 2.2, frame: '6a4a34' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,25.6,15.8,0] },
      y: 3.9,
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 1.7, w: 0.95, h: 0.6, sillAt: 0.14, frame: '6a4a34', surround: 'none' },
      faces: { "1": { style: 'georgian', bay: 2.6, w: 1.2 } },
      cornice: 'simple',
      corniceColor: '9a5a48',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-12.45,0,7.35,0.6,3.9,0.6,0],[-8.892999999999999,0,7.35,0.6,3.9,0.6,0],[-5.335999999999999,0,7.35,0.6,3.9,0.6,0],[-1.779,0,7.35,0.6,3.9,0.6,0],[1.7780000000000005,0,7.35,0.6,3.9,0.6,0],[5.335000000000001,0,7.35,0.6,3.9,0.6,0],[8.892,0,7.35,0.6,3.9,0.6,0],[12.449000000000002,0,7.35,0.6,3.9,0.6,0],[-12.45,0,2.8,0.6,3.9,0.6,0],[-12.45,0,-2,0.6,3.9,0.6,0]]
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      u: 0.34,
      shape: [[0,1],[0.12,1],[0.12,0.78],[0.36,0.78],[0.36,0.56],[0.62,0.56],[0.62,0.34],[0.86,0.34],[0.86,0.14],[1,0.14]],
      w: 15,
      h: 4.4,
      y: 5.4,
      low: 0.8,
      thick: 0.4,
      out: 0.1,
      holes: [{"x":-1.1,"y":1.2,"w":0.9,"h":1.3},{"x":1.1,"y":1.2,"w":0.9,"h":1.3}]
    },
    { t: 'relief', mass: 1, edge: 0, x: 2, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 3.25, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 4.5, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 5.75, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 7, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 8.25, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 9.5, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 10.75, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 12, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'relief', mass: 1, edge: 0, x: 13.25, y: 3.55, w: 0.7, h: 0.7, d: 0.14, color: '5e2a26' },
    { t: 'rose', mass: 1, edge: 3, u: 0.86, y: 2.9, r: 0.95, petals: 8 }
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

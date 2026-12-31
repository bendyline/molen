// Old Hunstanton Lighthouse: The old lighthouse at Hunstanton: a broad white round tower with a railed iron gallery and a plain white drum where the lantern was, attached to a white two-storey house with a gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_hunstanton_lighthouse',
  title: 'Old Hunstanton Lighthouse',
  anchor: [0.49363191,52.949629],
  heading: 15,
  description: 'The old lighthouse at Hunstanton: a broad white round tower with a railed iron gallery and a plain white drum where the lantern was, attached to a white two-storey house with a gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f3f2ee', trim: 'e8e6de', roof: '565b62', base: '9a8c78', glass: '2f3a42', door: '3a2c28' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [1.9,0.1,5.6,7.4,0] },
      h: 5.8,
      color: 'f3f2ee',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e8e6de' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e8e6de',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, color: '565b62' }
    },
    {
      of: { ring: [[-6.9,-10.5],[4.7,-10.4],[4.7,-3.6],[-6.9,-3.6]] },
      h: 5.8,
      color: 'f3f2ee',
      floors: 2,
      face: { style: 'cottage', bay: 2.9, w: 1.3, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e8e6de' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f3f2ee' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-4.2,0.4],
      h: 13.4,
      r: 3.45,
      top: 2.95,
      color: 'f3f2ee',
      door: false,
      windows: { n: 2, deg: [30,270], from: 6, to: 10.6, w: 0.65, h: 1.1 },
      gallery: { out: 0.65, style: 'corbel', color: '2c3033' },
      lantern: false
    },
    {
      t: 'turned',
      at: [-4.2,0.4],
      n: 24,
      slot: 'trim',
      color: 'f0efea',
      layers: [[13.4,2.65],[17.4,2.6],[17.45,2.8],[18,2.8],[18.2,2.3],[18.25,0.1]]
    },
    { t: 'boxes', slot: 'glass', color: '2f3a42', at: [[-4.2,15.1,3,0.7,1,0.16,0]] },
    { t: 'wall', path: [[-12,7],[8,7]], h: 1, thick: 0.45, color: '9a8c78', slot: 'trim' }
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

// Musmeah Yeshua Synagogue: Yangon's synagogue: a white two-storey hall with an arched window and balustrade, behind a low terracotta shop row that carries a white tablet with a blue Star of David.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'musmeah_yeshua_synagogue',
  title: 'Musmeah Yeshua Synagogue',
  anchor: [96.15384665,16.77424705],
  heading: 90,
  description: 'Yangon\'s synagogue: a white two-storey hall with an arched window and balustrade, behind a low terracotta shop row that carries a white tablet with a blue Star of David.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  gutter: false,
  tone: { wall: 'ebe8de', wall2: 'bd8a68', trim: 'f4f2ea', roof: '8f8c86', base: '8a847a', glass: '3a474f', door: '7d8488' },
  mat: { wall: 'plaster_lime', wall2: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.6,-9.4,15.6,5.4,0] },
      h: 6.4,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'a9785a',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.1,2.8,15,18.4,0] },
      h: 10.4,
      floors: [4.8,5.6],
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.65, lights: [2,4] },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', y: 10.8, h: 1, kind: 'stone' },
    { t: 'front', mass: 1, edge: 2, shape: 'triangle', w: 6, h: 2.4, thick: 0.4, out: 0.05 },
    { t: 'window', mass: 1, edge: 2, w: 2.6, h: 2.9, y: 6.6, head: 'round', surround: 'arch', lights: [4,4] },
    { t: 'box', at: [5.199999999999999,0,-12.14], size: [2.9,2.9,0.1], color: '8b9296', slot: 'door' },
    { t: 'box', at: [1.9,0,-12.14], size: [3.2,2.9,0.1], color: '8b9296', slot: 'door' },
    { t: 'box', at: [-1.6,0,-12.14], size: [3,2.9,0.1], color: '45382e', slot: 'door' },
    { t: 'box', at: [-4.9,0,-12.14], size: [2.4,2.9,0.1], color: '45382e', slot: 'door' },
    { t: 'box', at: [0.6,3.05,-12.65], size: [15.4,0.14,1.2], color: '4e7796', slot: 'trim' },
    { t: 'box', at: [5.8,4.2,-12.14], size: [2.4,1,0.1], color: '4a3b30', slot: 'glass' },
    { t: 'box', at: [3,4.2,-12.14], size: [2,1,0.1], color: '4a3b30', slot: 'glass' },
    { t: 'box', at: [-2.8,4.2,-12.14], size: [1.6,1,0.1], color: '4a3b30', slot: 'glass' },
    { t: 'box', at: [6,3.4,-12.2], size: [3.6,1.5,0.12], color: 'a53a2e', slot: 'trim' },
    { t: 'box', at: [0.2,3.7,-12.18], size: [2.6,1.1,0.1], color: '3f9a9a', slot: 'trim' },
    { t: 'box', at: [0.6,6.6,-12.05], size: [2.8,1.9,0.14], color: 'f4f3ee', slot: 'trim' },
    {
      t: 'sheet',
      one: false,
      faces: [[[1.2,7.25,-12.16],[0,7.25,-12.16],[0.6,8.3,-12.16]]],
      color: '2c5f9e',
      slot: 'trim'
    },
    {
      t: 'sheet',
      one: false,
      faces: [[[1.2,7.95,-12.19],[0,7.95,-12.19],[0.6,6.9,-12.19]]],
      color: '2c5f9e',
      slot: 'trim'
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

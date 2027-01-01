// Monument of Liberty, Istanbul: The Monument of Liberty (Abide-i Hürriyet) in Şişli: a white column in the form of a cannon pointing to the sky on a triangular stepped base, with a bronze trophy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_of_liberty_istanbul',
  title: 'Monument of Liberty, Istanbul',
  anchor: [28.9820714,41.0681658],
  heading: 0,
  description: 'The Monument of Liberty (Abide-i Hürriyet) in Şişli: a white column in the form of a cannon pointing to the sky on a triangular stepped base, with a bronze trophy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcd7ca', trim: 'e7e3d8', base: 'bdb7a9', roof: 'dcd7ca', door: '4a3a2a', metal: '4d4a3c' },
  mat: { wall: 'stone_marble', base: 'stone_limestone', trim: 'stone_marble', roof: 'stone_marble' },
  masses: [
    { of: { circle: [0,0,11.5,3,30] }, h: 0.55, slot: 'base', cornice: 'none', roof: { type: 'flat' } },
    { of: { circle: [0,0,10.4,3,30] }, h: 1.1, slot: 'base', cornice: 'none', roof: { type: 'flat' } },
    { of: { circle: [0,0,9.3,3,30] }, h: 1.65, slot: 'base', cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'prism', of: { circle: [0,0,4.6,3,30] }, y: 1.65, h: 2.7, inset: 0.45, color: 'dcd7ca' },
    { t: 'prism', of: { circle: [0,0,3.7,3,30] }, y: 4.35, h: 0.45, inset: -0.25, color: 'e7e3d8' },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      layers: [[4.8,2.05],[5.2,1.8],[7.3,1.6],[7.6,1.95],[8,1.7],[8.4,1.35]],
      color: 'dcd7ca'
    },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      layers: [[8.4,1.3],[9,1.38],[9.2,1.2],[13.4,0.98],[13.55,1.12],[13.8,0.96],[17.4,0.76],[17.55,0.92],[18,0.96],[18.35,0.86],[18.36,0.4]],
      color: 'cfc9bb'
    },
    {
      t: 'sculpt',
      at: [0,1.35],
      y: 8.3,
      h: 2.4,
      color: '4d4a3c',
      slot: 'bronze',
      shapes: [
        { ball: [0,1.2,0.2], r: [0.45,0.6,0.35] },
        { limb: [[0.1,1.5,0.2,0.3],[0.9,2.1,0.1,0.18],[1.3,2.3,0,0.05]], mirror: true },
        { ball: [0,1.95,0.45], r: 0.24 },
        { limb: [[0.1,0.9,0.3,0.16],[0.8,0.2,0.4,0.1]], mirror: true },
        { box: [0.6,0.9,0], size: [0.9,1.3,0.08], mirror: true, turn: [0.3,0,-0.5] }
      ]
    },
    { t: 'door', at: [0,2.06], deg: 0, y: 1.65, w: 1.1, h: 1.9, head: 'round', surround: 'arch', color: '4a3a2a' }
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

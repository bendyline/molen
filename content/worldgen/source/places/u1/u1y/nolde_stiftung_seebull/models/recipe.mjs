// Nolde Stiftung Seebüll: House and studio that the painter Emil Nolde built from 1927: a plain dark brick block with a strip of windows under its flat roof and a deep entrance recess, and a lower part with pointed bays under half domes of copper.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nolde_stiftung_seebull',
  title: 'Nolde Stiftung Seebüll',
  anchor: [8.77361576,54.88408033],
  heading: -54.462,
  description: 'House and studio that the painter Emil Nolde built from 1927: a plain dark brick block with a strip of windows under its flat roof and a deep entrance recess, and a lower part with pointed bays under half domes of copper.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  deg: 4.57,
  tone: { wall: '7a5347', roof: '55585a', trim: 'e9ebe8', base: '6d4a40', glass: '3e5560', door: '3f66a8', roof2: '7fae93' },
  mat: { wall: 'brick', roof: 'membrane', roof2: 'metal_copper', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: { ring: [[-4.77,3.2],[-0.98,3.51],[-1.11,5.1],[10.1,6],[11.1,-2.6],[-4.1,-4.1]] },
      h: 6.7,
      floors: 2,
      face: { style: 'cottage', bay: 5, w: 1.3, h: 0.4, lights: [2,2] },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "5": 'blank' },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-4.9,4.8],[8.7,5.88],[9.7,-2.74],[-4.1,-4.1]] },
      y: 6.7,
      h: 2.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.14, coping: '3b3d40' }
    },
    {
      of: { ring: [[8.7,5.88],[10.1,6],[11.1,-2.6],[9.7,-2.74]] },
      y: 6.68,
      h: 0.12,
      floors: 1,
      face: 'blank',
      roof: { type: 'shed', down: 5, rise: 1.95, over: 0.02, color: '55585a', trim: '3b3d40' }
    },
    {
      of: { ring: [[-11.6,4],[-4.9,4.8],[-4.1,-4.1],[-10.7,-4.8]] },
      h: 6.7,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.14, coping: '3b3d40' }
    },
    {
      of: { ring: [[-11.6,4],[-8.7,7.2],[-4.9,4.8]] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      base: false,
      roof: {
        type: 'dome',
        at: [-8.25,4.35],
        slot: 'roof2',
        color: '7fae93',
        rise: 1.6,
        over: 0.25,
        trim: '6b9c82',
        finial: false
      }
    },
    {
      of: { ring: [[-4.1,-4.1],[-6.8,-7.6],[-10.7,-4.8]] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 99, n: 2, w: 1, h: 0.36 },
      base: false,
      roof: {
        type: 'dome',
        at: [-7.4,-4.4],
        slot: 'roof2',
        color: '7fae93',
        rise: 1.6,
        over: 0.25,
        trim: '6b9c82',
        finial: false
      }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, x: 8.7, y: 1.05, w: 7.2, h: 0.72, head: 'flat', lights: [12,1], trim: 'e9ebe8' },
    { t: 'window', mass: 1, edge: 0, x: 2.1, y: 1.05, w: 3.1, h: 0.72, head: 'flat', lights: [5,1], trim: 'e9ebe8' },
    { t: 'window', mass: 0, edge: 2, x: 1.9, y: 0.7, w: 1.1, h: 1.3, head: 'flat', lights: [2,2], trim: 'e9ebe8' },
    { t: 'window', mass: 0, edge: 2, x: 8.6, y: 0.7, w: 1.1, h: 1.3, head: 'flat', lights: [2,2], trim: 'e9ebe8' },
    { t: 'window', mass: 0, edge: 0, x: 2.4, y: 4, w: 2.2, h: 1.3, head: 'flat', lights: [4,2], trim: 'e9ebe8' },
    { t: 'door', mass: 0, edge: 0, x: 1.75, w: 1.35, h: 2.35, surround: 'none', lights: [1,1], color: '3f66a8' },
    { t: 'window', mass: 0, edge: 0, x: 3.05, y: 0.15, w: 1.1, h: 2.2, head: 'flat', lights: [1,1], trim: '3f66a8' },
    { t: 'window', mass: 0, edge: 0, x: 0.45, y: 1, w: 0.5, h: 1.2, head: 'flat', lights: [1,2], trim: 'e9ebe8' },
    { t: 'window', mass: 0, edge: 0, x: 0.45, y: 4.1, w: 0.5, h: 1.1, head: 'flat', lights: [1,2], trim: 'e9ebe8' },
    { t: 'window', mass: 3, edge: 0, x: 1, y: 5, w: 1.2, h: 0.6, head: 'flat', lights: [2,1], trim: 'e9ebe8' },
    { t: 'window', mass: 3, edge: 0, x: 5.6, y: 5, w: 1.2, h: 0.6, head: 'flat', lights: [2,1], trim: 'e9ebe8' },
    { t: 'window', mass: 4, edge: 1, x: 0.95, y: 1.2, w: 1.1, h: 1.35, head: 'flat', lights: [2,2], trim: 'e9ebe8' },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 2,
      y: 1.6,
      w: 0.34,
      h: 0.9,
      head: 'flat',
      lights: [1,1],
      trim: '7a5347',
      glass: '55707c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 2.65,
      y: 1.6,
      w: 0.34,
      h: 0.9,
      head: 'flat',
      lights: [1,1],
      trim: '7a5347',
      glass: '55707c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 3.3,
      y: 1.6,
      w: 0.34,
      h: 0.9,
      head: 'flat',
      lights: [1,1],
      trim: '7a5347',
      glass: '55707c'
    },
    { t: 'door', mass: 4, edge: 1, x: 4, w: 0.7, h: 2.2, surround: 'none', lights: [1,2], color: 'd8dcda' },
    { t: 'window', mass: 4, edge: 0, u: 0.45, y: 1.2, w: 1.1, h: 1.35, head: 'flat', lights: [2,2], trim: 'e9ebe8' },
    { t: 'chimneys', at: [[-7.4,1,8.1,1.1,0.8]], pots: 0, color: '7a5347', trim: '5d4138' },
    { t: 'chimneys', at: [[6,-1.5,9.6,1.1,0.8]], pots: 0, color: '7a5347', trim: '5d4138' }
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

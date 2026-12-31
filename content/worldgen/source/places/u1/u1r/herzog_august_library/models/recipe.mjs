// Herzog August Library: The main building of the Herzog August Library in Wolfenbüttel, built in the 1880s in the style of the Italian Renaissance: a long front of pale stone with round-headed windows upstairs and a taller middle block with a great arched window over the portal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'herzog_august_library',
  title: 'Herzog August Library',
  anchor: [10.5302882,52.1643729],
  heading: 0.063498,
  description: 'The main building of the Herzog August Library in Wolfenbüttel, built in the 1880s in the style of the Italian Renaissance: a long front of pale stone with round-headed windows upstairs and a taller middle block with a great arched window over the portal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'cdc7b6', trim: 'dcd7c8', roof: '5d666d', base: 'a69f8e', glass: '3b4750', door: '3a2f28', metal: '4a4d50' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-26.75,8.4],[-26.7,16.4],[27.1,16.2],[27.2,8.4],[25.8,8.4],[25.8,2.4],[-25.7,2.4],[-25.7,8.4]] },
      h: 13.6,
      floors: [1.7,5.1,6.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      pilasters: { bay: 3.6, w: 0.5, d: 0.14, y: 6.9, under: 0.7 },
      roof: { type: 'hip', pitch: 11, top: 1.3, over: 0 }
    },
    {
      of: { ring: [[-6.9,5],[-6.9,19.6],[-5.35,20],[-5.35,22.5],[5.75,22.5],[6.3,19.6],[7.4,19.6],[7.4,5]] },
      h: 17,
      floors: [1.7,5.1,10.2],
      face: 'blank',
      base: { h: 0.45, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [0.09999999999999964,-20.05,14,8.100000000000001,0] },
      h: 15,
      floors: [1.7,5.1,8.2],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 16, over: 0.2 }
    },
    {
      of: { rect: [0.19999999999999996,23.275,7.6,2.5500000000000007,0] },
      h: 1.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'b5ae9e' }
    },
    {
      of: { ring: [[-26.9,-19.1],[-26.9,-11.4],[-25.7,-11.4],[-25.7,-5],[26,-5],[26,-11.4],[27.5,-11.4],[27.5,-19.2]] },
      h: 13.6,
      floors: [1.7,5.1,6.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      pilasters: { bay: 3.6, w: 0.5, d: 0.14, y: 6.9, under: 0.7 },
      roof: { type: 'hip', pitch: 11, top: 1.3, over: 0 }
    },
    {
      of: { rect: [-21.95,-1.25,7.5,8.5,0] },
      h: 13.6,
      floors: [1.7,5.1,6.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 11, top: 1.3, over: 0 }
    },
    {
      of: { rect: [22.2,-1.25,7.399999999999999,8.5,0] },
      h: 13.6,
      floors: [1.7,5.1,6.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 11, top: 1.3, over: 0 }
    },
    {
      of: { rect: [0.10000000000000009,-1.25,14.600000000000001,8.5,0] },
      h: 13.6,
      floors: [1.7,5.1,6.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { w: 1.1, h: 0.4, lights: [2,1], surround: 'none' },
          "2": { head: 'round', w: 1.7, h: 0.6, sillAt: 0.2, surround: 'arch' }
        }
      },
      base: { h: 0.45, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 11, top: 1.3, over: 0 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 3, x: 5.55, w: 5.6, y: 6.9, h: 8.2, d: 0.2, slot: 'wall', color: 'd6d0c0' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5.55,
      y: 7.9,
      w: 3.7,
      h: 6.2,
      head: 'round',
      lights: [4,5],
      surround: 'none',
      d: 0.22,
      trim: 'dcd7c8'
    },
    { t: 'column', at: [-2.3499999999999996,22.95], y: 7.5, h: 5.4, r: 0.3, order: 'ionic' },
    { t: 'column', at: [2.75,22.95], y: 7.5, h: 5.4, r: 0.3, order: 'ionic' },
    { t: 'relief', mass: 1, edge: 3, x: 1.35, w: 1.9, y: 7.5, h: 6.8, d: 0.22, color: 'dcd7c8' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 1.35,
      y: 8.4,
      w: 1.1,
      h: 3.4,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      d: 0.22,
      trim: 'cfc8b7',
      glass: '8f8a7d'
    },
    { t: 'relief', mass: 1, edge: 3, x: 1.35, w: 2.2, y: 12.3, h: 0.35, d: 0.5, color: 'dcd7c8' },
    {
      t: 'statue',
      near: 1,
      at: [-3.9999999999999996,22.95],
      y: 7.7,
      h: 2.6,
      pedestal: [0.6,0.5],
      color: '4a4842',
      stone: 'cdc7b6'
    },
    { t: 'relief', mass: 1, edge: 3, x: 9.75, w: 1.9, y: 7.5, h: 6.8, d: 0.22, color: 'dcd7c8' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 9.75,
      y: 8.4,
      w: 1.1,
      h: 3.4,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      d: 0.22,
      trim: 'cfc8b7',
      glass: '8f8a7d'
    },
    { t: 'relief', mass: 1, edge: 3, x: 9.75, w: 2.2, y: 12.3, h: 0.35, d: 0.5, color: 'dcd7c8' },
    { t: 'statue', near: 1, at: [4.4,22.95], y: 7.7, h: 2.6, pedestal: [0.6,0.5], color: '4a4842', stone: 'cdc7b6' },
    { t: 'relief', mass: 1, edge: 3, x: 5.55, w: 6.4, y: 15.2, h: 0.8, d: 0.3, color: 'dcd7c8' },
    { t: 'balustrade', mass: 1, edges: [3], y: 6.9, d: 0.55, color: 'dcd7c8' },
    { t: 'relief', mass: 1, edge: 3, x: 5.55, w: 11, y: 6.55, h: 0.35, d: 0.75, color: 'dcd7c8' },
    {
      t: 'portal',
      mass: 1,
      edge: 3,
      x: 5.55,
      y: 1.7,
      w: 4.2,
      h: 4.8,
      d: 0.8,
      rise: 0,
      slot: 'trim',
      color: 'dcd7c8',
      doorW: 1.9,
      doorH: 3.7,
      lights: [2,2]
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 1.35,
      y: 2.9,
      w: 1.1,
      h: 2.4,
      head: 'flat',
      lights: [2,2],
      surround: 'none',
      trim: 'dcd7c8'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 9.75,
      y: 2.9,
      w: 1.1,
      h: 2.4,
      head: 'flat',
      lights: [2,2],
      surround: 'none',
      trim: 'dcd7c8'
    },
    { t: 'steps', mass: 3, edge: 0, n: 9, w: 6.6, h: 1.7, out: 0.4, color: 'b5ae9e' },
    { t: 'boxes', slot: 'trim', color: 'c6bfae', at: [[-4.2,0,24.3,0.9,2.2,3],[4.6,0,24.3,0.9,2.2,3]] },
    { t: 'chimneys', at: [[-11,-3,16.2,1.2,1],[12,-3,16.2,1.2,1],[-10.4,6,16.4,1,1]], color: '94503f', pots: 0 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

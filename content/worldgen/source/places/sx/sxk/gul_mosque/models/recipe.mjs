// Gül Mosque: The Gül Mosque in Istanbul, a former Byzantine church: tall brick walls with pale stone bands, three rounded polygonal apses with tiers of arched windows, vaulted cross arms, a broad low dome on a windowed drum with small domes at the corners, and one minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gul_mosque',
  title: 'Gül Mosque',
  anchor: [28.9563824,41.0267616],
  heading: 138,
  description: 'The Gül Mosque in Istanbul, a former Byzantine church: tall brick walls with pale stone bands, three rounded polygonal apses with tiers of arched windows, vaulted cross arms, a broad low dome on a windowed drum with small domes at the corners, and one minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a67d66', trim: 'cfc2ac', roof: '7c6a60', base: '8c8378', glass: '6e6a62', door: '4a3426', gold: 'b09a50' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,2.2,22,22,0] },
      h: 12.5,
      floors: [6,6.5],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.3,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 14 }
    },
    {
      of: { rect: [0,2.2,9.6,22.4,0] },
      y: 12.5,
      h: 2.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.2,
        w: 1.1,
        h: 0.62,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'barrel', dir: 90, rise: 2.2 }
    },
    {
      of: { rect: [0,1,22.4,9.6,0] },
      y: 12.5,
      h: 2.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.2,
        w: 1.1,
        h: 0.62,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'barrel', dir: 0, rise: 2.2 }
    },
    {
      of: { ring: [[-3.9,-8.6],[-3.9,-10.2],[-2.145,-13.125],[2.145,-13.125],[3.9,-10.2],[3.9,-8.6]] },
      h: 13,
      floors: [5.8500000000000005,7.15],
      face: {
        style: 'arched',
        bay: 2.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { ring: [[-10.6,-8.6],[-10.6,-10.2],[-9.25,-12.45],[-5.949999999999999,-12.45],[-4.6,-10.2],[-4.6,-8.6]] },
      h: 10.4,
      floors: [4.680000000000001,5.720000000000001],
      face: {
        style: 'arched',
        bay: 2.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { ring: [[4.6,-8.6],[4.6,-10.2],[5.949999999999999,-12.45],[9.25,-12.45],[10.6,-10.2],[10.6,-8.6]] },
      h: 10.4,
      floors: [4.680000000000001,5.720000000000001],
      face: {
        style: 'arched',
        bay: 2.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        trim: 'cfc2ac',
        glass: '8d897e',
        lights: [3,4]
      },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2,4.4,6.8,9.2], h: 0.3, out: 0.05, color: 'cfc2ac', near: 1 },
    { t: 'bands', mass: 3, ys: [2.2,4.6,7,9.6], h: 0.3, out: 0.06, color: 'cfc2ac', near: 1 },
    { t: 'bands', mass: 4, ys: [2.2,4.6,7], h: 0.3, out: 0.06, color: 'cfc2ac', near: 1 },
    { t: 'bands', mass: 5, ys: [2.2,4.6,7], h: 0.3, out: 0.06, color: 'cfc2ac', near: 1 },
    {
      t: 'dome',
      at: [0,1],
      y: 15.2,
      r: 5.4,
      drum: 3.4,
      rise: 4,
      shape: 'dome',
      n: 12,
      wins: 12,
      ribs: 0,
      dome: '7a7f84',
      roofSlot: 'roof',
      finial: 'crescent',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [-7.9,-5.6],
      y: 12.8,
      r: 2.4,
      drum: 1.6,
      rise: 1.8,
      n: 8,
      wins: 8,
      dome: '7a7f84',
      roofSlot: 'roof',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [7.9,-5.6],
      y: 12.8,
      r: 2.4,
      drum: 1.6,
      rise: 1.8,
      n: 8,
      wins: 8,
      dome: '7a7f84',
      roofSlot: 'roof',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [-7.9,9.8],
      y: 12.8,
      r: 2.4,
      drum: 1.6,
      rise: 1.8,
      n: 8,
      wins: 8,
      dome: '7a7f84',
      roofSlot: 'roof',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [7.9,9.8],
      y: 12.8,
      r: 2.4,
      drum: 1.6,
      rise: 1.8,
      n: 8,
      wins: 8,
      dome: '7a7f84',
      roofSlot: 'roof',
      finialH: 0.8
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4, head: 'round', surround: 'arch' },
    { t: 'minaret', at: [-10.2,12.4], r: 1.3, h: 27, balconies: 1, top: 'cone', topColor: '7a7f84', color: 'c2b49c' }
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

// Istanbul Military Museum: The Harbiye Military Museum in Istanbul, in the long ranges of the former War Academy: three storeys of pale ochre render with tall windows, red tile roofs round several courts, and old cannon and the museum sign in the garden before the north end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_military_museum',
  title: 'Istanbul Military Museum',
  anchor: [28.98820965,41.04790915],
  heading: -71.147,
  description: 'The Harbiye Military Museum in Istanbul, in the long ranges of the former War Academy: three storeys of pale ochre render with tall windows, red tile roofs round several courts, and old cannon and the museum sign in the garden before the north end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 23,
  tone: { wall: 'd4b886', trim: 'e8dfc8', roof: '9c5440', base: 'a89c84', glass: '34424c', door: '4a3a2a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-87.8,-31.8],[87.1,-32],[87.1,-42.1],[-87.8,-42.1]] },
      h: 13,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-89.8,42.8],[89.1,43.4],[89.1,30],[-89.8,30]] },
      h: 13,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-119.6,22],[-116.4,34.5],[-89.6,34.7],[-89.6,-35.7],[-117,-35.7],[-119.6,-21.7]] },
      h: 14.4,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[89.1,34.8],[116.2,34.8],[119.7,21.3],[119.6,-22.7],[116.5,-36.2],[89,-36.2]] },
      h: 14.4,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-72,30.2],[-48,30.2],[-48,-32],[-72,-32]] },
      h: 12.4,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[52,30.2],[71,30.2],[71,-32],[52,-32]] },
      h: 12.4,
      floors: [4.6,4.3,4.1],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-48,-26],[52,-26],[52,-32],[-48,-32]] },
      h: 9.4,
      floors: [4.8,4.4],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 1.5, h: 0.62 } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 18, h: 4.2, thick: 0.6, out: 0.3, color: 'e8dfc8' },
    { t: 'door', mass: 3, edge: 0, w: 3, h: 4, head: 'round' },
    { t: 'box', at: [100,0,-44], size: [2.6,4.4,0.5], color: 'e8e8e4' },
    { t: 'box', near: 1, at: [100,3,-44.3], size: [1.2,1.1,0.08], color: 'b02c30' },
    { t: 'sign', at: [100,-44.34], deg: 180, text: 'ASKERI\nMUZE', h: 0.45, y: 1.4, w: 2.2, color: 'a82428' },
    { t: 'rods', color: '34383a', lines: [[[106.2,1.2,-47],[111.4,2.6,-47],0.32],[[108,0.7,-48],[108,0.7,-46],0.55]] },
    { t: 'box', at: [108,0,-47], size: [3.2,0.5,2.4], color: '8a8478' },
    {
      t: 'rods',
      color: '34383a',
      lines: [[[90.2,1.2,-47],[95.4,2.8000000000000003,-47],0.32],[[92,0.7,-48],[92,0.7,-46],0.55]]
    },
    { t: 'box', at: [92,0,-47], size: [3.2,0.5,2.4], color: '8a8478' },
    { t: 'rods', color: '34383a', lines: [[[111.2,1.2,-44],[116.4,3,-44],0.32],[[113,0.7,-45],[113,0.7,-43],0.55]] },
    { t: 'box', at: [113,0,-44], size: [3.2,0.5,2.4], color: '8a8478' }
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

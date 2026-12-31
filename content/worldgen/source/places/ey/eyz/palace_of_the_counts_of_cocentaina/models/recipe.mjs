// Palace of the Counts of Cocentaina: The Palau Comtal of Cocentaina: a long tan stone front between two tall square towers, the western one with an open arcaded top, with small balconies, arched gateways and low tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_counts_of_cocentaina',
  title: 'Palace of the Counts of Cocentaina',
  anchor: [-0.44111781,38.74332794],
  heading: 8.97262661,
  description: 'The Palau Comtal of Cocentaina: a long tan stone front between two tall square towers, the western one with an open arcaded top, with small balconies, arched gateways and low tile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b7a080', trim: '9a8464', roof: 'a0624a', base: '8d7c62', glass: '2e3236', door: '4a3424' },
  mat: { wall: 'stone_ashlar', roof: 'tile_ceramic', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [2.4,15.2,39.8,13,0] },
      y: 0,
      h: 12,
      floors: [4.2,4.4,3.4],
      face: {
        style: 'classical',
        bay: 6,
        w: 1.4,
        h: 0.5,
        lights: [2,2],
        surround: 'hood',
        trim: '8f7a5c',
        frame: '6a5440',
        rows: { "0": { h: 0.28, w: 0.7, surround: 'none' }, "2": { h: 0.32, w: 0.8, surround: 'none' } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [24,-0.6,11.2,30.4,0] },
      y: 0.01,
      h: 12,
      floors: [4.2,4.4,3.4],
      face: {
        style: 'classical',
        bay: 6,
        w: 1.4,
        h: 0.5,
        lights: [2,2],
        surround: 'hood',
        trim: '8f7a5c',
        frame: '6a5440',
        rows: { "0": { h: 0.28, w: 0.7, surround: 'none' }, "2": { h: 0.32, w: 0.8, surround: 'none' } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [0,-21.7,58,11.8,0] },
      y: 0.02,
      h: 12,
      floors: [4.2,4.4,3.4],
      face: {
        style: 'classical',
        bay: 6,
        w: 1.4,
        h: 0.5,
        lights: [2,2],
        surround: 'hood',
        trim: '8f7a5c',
        frame: '6a5440',
        rows: { "0": { h: 0.28, w: 0.7, surround: 'none' }, "2": { h: 0.32, w: 0.8, surround: 'none' } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-23.4,20.8,11.6,12.2,0] },
      y: 0.05,
      h: 19,
      floors: [4.6,4.6,4.6,5.199999999999999],
      face: {
        style: 'classical',
        n: 1,
        w: 1.1,
        h: 0.36,
        surround: 'flat',
        trim: '9a8464',
        frame: '6a5440',
        rows: { "0": 'blank' }
      },
      base: { h: 0.8 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [26,21.2,8,12,0] },
      y: 0.05,
      h: 20.5,
      floors: [4.6,4.6,4.6,6.699999999999999],
      face: {
        style: 'classical',
        n: 1,
        w: 1.2,
        h: 0.36,
        surround: 'flat',
        trim: '9a8464',
        frame: '6a5440',
        rows: { "0": 'blank' }
      },
      base: { h: 0.8 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-23.4,20.8,10.2,10.8,0] },
      y: 20.3,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1.6, h: 0.75, head: 'round', surround: 'none', frame: '5a4a36', glass: '2a2620' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-28.8,-15.8],[-28.8,14.6]], h: 7, thick: 0.9 },
    { t: 'door', mass: 0, edge: 0, x: 32.5, w: 4, h: 5.2, head: 'round' },
    { t: 'door', mass: 4, edge: 0, w: 2.8, h: 4.4, head: 'round' },
    { t: 'relief', mass: 4, edge: 0, y: 7, w: 2, h: 2.6, d: 0.18, color: '8a7658', slot: 'trim' },
    { t: 'relief', mass: 4, edge: 0, y: 7.3, w: 1.4, h: 1.9, d: 0.24, color: '5c7288', slot: 'trim' },
    { t: 'balcony', mass: 0, edge: 0, x: 9, w: 2.2, depth: 0.6, y: 4.3 },
    { t: 'balcony', mass: 0, edge: 0, x: 14, w: 2.2, depth: 0.6, y: 4.3 },
    { t: 'balcony', mass: 0, edge: 0, x: 22, w: 2.2, depth: 0.6, y: 4.3 }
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

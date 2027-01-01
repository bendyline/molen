// Labuan Museum: Labuan Museum: a yellow two-storey house with dark green windows under red tile roofs, with a tiled roof running round above the ground floor and a gabled porch over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'labuan_museum',
  title: 'Labuan Museum',
  anchor: [115.24534947,5.27692494],
  heading: 17.354,
  description: 'Labuan Museum: a yellow two-storey house with dark green windows under red tile roofs, with a tiled roof running round above the ground floor and a gabled porch over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ffba6c', trim: 'ffcc88', roof: 'b4573a', base: '8a6a58', glass: '2a352e', door: '4a2a20' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-17.5,8.7],[17.4,8.4],[17.2,-9.3],[3.3,-9],[3.5,-13.1],[-11.4,-13.1],[-11.3,-8.8],[-17.5,-8.7]] },
      h: 3.6,
      floors: 1,
      face: {
        bay: 3,
        w: 1.5,
        h: 1.7,
        sillAt: 0.28,
        surround: 'flat',
        lights: [2,2],
        frame: '1f3a2c',
        glass: '26332c',
        trim: 'e8d488',
        head: 'flat'
      },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.9 }
    },
    {
      of: { rect: [0,-0.3,30.4,13,0] },
      y: 3.6,
      h: 3.9,
      floors: 1,
      face: {
        bay: 2.3,
        w: 1.3,
        h: 1.7,
        sillAt: 0.34,
        surround: 'flat',
        lights: [2,2],
        frame: '1f3a2c',
        glass: '26332c',
        trim: 'e8d488',
        head: 'flat'
      },
      cornice: 'none',
      roof: { type: 'hip', pitch: 25, over: 1.3 }
    },
    {
      of: { rect: [0.2,10.9,7.6,4.4,0] },
      y: 3.1,
      h: 0.35,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      slot: 'trim',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 17.7, w: 3.6, h: 2.8, lights: [4,2], color: '4a2a20' },
    { t: 'box', at: [-3.2,0,12.7], size: [0.35,3.1,0.35], color: 'efd98e', slot: 'trim' },
    { t: 'box', at: [-1.3,0,12.7], size: [0.35,3.1,0.35], color: 'efd98e', slot: 'trim' },
    { t: 'box', at: [1.7,0,12.7], size: [0.35,3.1,0.35], color: 'efd98e', slot: 'trim' },
    { t: 'box', at: [3.6,0,12.7], size: [0.35,3.1,0.35], color: 'efd98e', slot: 'trim' },
    { t: 'box', at: [0.2,0,10.9], size: [7.4,0.25,4.2], color: '9a5a44', slot: 'base' },
    { t: 'rods', color: 'd8d8d4', lines: [[[-14,0,14.5],[-14,7,14.5],0.06],[[-12,0,14.6],[-12,7,14.6],0.06]] }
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

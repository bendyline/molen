// Savoy Theatre: The Savoy Theatre by the Strand: a plain Portland stone front of the 1929 rebuilding with a broad silver canopy carrying the name SAVOY.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'savoy_theatre',
  title: 'Savoy Theatre',
  anchor: [-0.1208736,51.5101271],
  heading: 149.036,
  description: 'The Savoy Theatre by the Strand: a plain Portland stone front of the 1929 rebuilding with a broad silver canopy carrying the name SAVOY.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[10.41,7.24],[6.14,-18.52],[-9.06,-20.27],[-9.32,-5.03],[-10.18,11.57],[-9.67,20.11],[10.99,19.28]] }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'cfc8b8', wall2: 'b9a98e', trim: 'e2ddd0', base: '4a4a4c', roof: '7a766e', glass: '2e3840', door: '26282a' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[10.8,8],[-9.8,8],[-9.8,20.3],[10.8,20.3]] },
      h: 22,
      floors: [5.6,3.3,3.3,3.3,3.3,3.2],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.4,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'e2ddd0',
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank' },
      courses: [1,5],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan',
      grow: -0.15,
      h: 17,
      floors: 4,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.2 },
      faces: { "5": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[7,-18],[-7,-18],[-7,-4],[7,-4]] },
      y: 17,
      h: 5,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 2, w: 16, depth: 3.6, y: 4.1, thick: 0.9, color: 'c8ccd0' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a7076',
      at: [[0.5,3.98,23.92,16.2,0.12,0.1],[0.5,4.36,23.94,16.2,0.12,0.1],[0.5,4.74,23.96,16.2,0.12,0.1]]
    },
    { t: 'boxes', slot: 'trim', color: 'd4d8da', at: [[0.5,5,23.1,8.4,2.2,0.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1f4a3a',
      near: 1,
      at: [[-1.964,6.636,23.3,0.857,0.214,0.12,0],[-2.5,6.207,23.3,0.214,0.429,0.12,0],[-2.071,5.993,23.3,0.643,0.214,0.12,0],[-1.643,5.564,23.3,0.214,0.429,0.12,0],[-2.179,5.35,23.3,0.857,0.214,0.12,0],[-0.786,6.636,23.3,0.643,0.214,0.12,0],[-1.214,6.207,23.3,0.214,0.429,0.12,0],[-0.357,6.207,23.3,0.214,0.429,0.12,0],[-0.786,5.993,23.3,1.071,0.214,0.12,0],[-1.214,5.35,23.3,0.214,0.643,0.12,0],[-0.357,5.35,23.3,0.214,0.643,0.12,0],[0.071,5.779,23.3,0.214,1.071,0.12,0],[0.929,5.779,23.3,0.214,1.071,0.12,0],[0.286,5.564,23.3,0.214,0.214,0.12,0],[0.714,5.564,23.3,0.214,0.214,0.12,0],[0.5,5.35,23.3,0.214,0.214,0.12,0],[1.786,6.636,23.3,0.643,0.214,0.12,0],[1.357,5.564,23.3,0.214,1.071,0.12,0],[2.214,5.564,23.3,0.214,1.071,0.12,0],[1.786,5.35,23.3,0.643,0.214,0.12,0],[2.643,6.421,23.3,0.214,0.429,0.12,0],[3.5,6.421,23.3,0.214,0.429,0.12,0],[2.857,6.207,23.3,0.214,0.214,0.12,0],[3.286,6.207,23.3,0.214,0.214,0.12,0],[3.071,5.35,23.3,0.214,0.857,0.12,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'c9a03c', at: [[0.5,7.2,23.1,1.2,1.3,0.3]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2e3840',
      at: [[-5.9,0,20.38,2.5,3.7,0.14],[-2.7,0,20.38,2.5,3.7,0.14],[0.5,0,20.38,2.5,3.7,0.14],[3.700000000000001,0,20.38,2.5,3.7,0.14],[6.9,0,20.38,2.5,3.7,0.14]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '4a4a4c',
      at: [[-7.5,0,20.44,0.5,4.1,0.3],[-4.3,0,20.44,0.5,4.1,0.3],[-1.0999999999999996,0,20.44,0.5,4.1,0.3],[2.1000000000000014,0,20.44,0.5,4.1,0.3],[5.300000000000001,0,20.44,0.5,4.1,0.3],[8.5,0,20.44,0.5,4.1,0.3]]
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

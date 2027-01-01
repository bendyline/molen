// Hong Kong Museum of Medical Sciences: The Hong Kong Museum of Medical Sciences in the old Pathological Institute on Caine Lane: red brick on a stone base, round-arched windows with green frames between white columns, a middle bay under a pediment and iron-railed verandas on the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hong_kong_museum_of_medical_sciences',
  title: 'Hong Kong Museum of Medical Sciences',
  anchor: [114.14860618,22.28343727],
  heading: 42.709,
  description: 'The Hong Kong Museum of Medical Sciences in the old Pathological Institute on Caine Lane: red brick on a stone base, round-arched windows with green frames between white columns, a middle bay under a pediment and iron-railed verandas on the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.24,-6.73],[9.27,-7.51],[-9.11,-7.46],[-9.14,-6.68],[-11.7,-6.58],[-11.82,6.32],[-8.3,6.45],[-8.27,5.68],[-2.6,5.71],[-2.65,6.88],[3.01,6.91],[3.07,5.74],[9.52,5.8],[9.49,6.58],[11.64,6.47],[11.57,-6.63]]
    }
  ],
  parts: []
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: '985a49', trim: 'e6e0d2', roof: '8a5448', base: 'a29a8e', glass: '2e3a38', door: '2f4a3e' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [4.4,4.4,1.8],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.7,
        h: 0.7,
        lights: [3,3],
        surround: 'arch',
        trim: 'e6e0d2',
        frame: '31503f',
        rows: { "2": 'blank' }
      },
      faces: { "1": 'blank' },
      base: { h: 1.2, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      quoins: 'e6e0d2',
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 1,
      depth: 1.8,
      h: 4.2,
      y: 1.2,
      bay: 3.05,
      r: 0.15,
      color: 'e6e0d2',
      rail: 'iron',
      roof: 0
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 1,
      depth: 1.8,
      h: 4.2,
      y: 5.6,
      bay: 3.05,
      r: 0.15,
      open: 0.25,
      color: 'e6e0d2',
      rail: 'iron',
      roofColor: '8a5448',
      rise: 0.6
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.1999999999999993,
      y: 1.4,
      w: 1.8,
      h: 2.9,
      head: 'round',
      lights: [3,3],
      color: 'e6e0d2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.199999999999999,
      y: 1.4,
      w: 1.8,
      h: 2.9,
      head: 'round',
      lights: [3,3],
      color: 'e6e0d2'
    },
    { t: 'window', mass: 0, edge: 1, x: 9.2, y: 1.4, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    { t: 'window', mass: 0, edge: 1, x: 12.2, y: 1.4, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    { t: 'window', mass: 0, edge: 1, x: 15.2, y: 1.4, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.1999999999999993,
      y: 5.8,
      w: 1.8,
      h: 2.9,
      head: 'round',
      lights: [3,3],
      color: 'e6e0d2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.199999999999999,
      y: 5.8,
      w: 1.8,
      h: 2.9,
      head: 'round',
      lights: [3,3],
      color: 'e6e0d2'
    },
    { t: 'window', mass: 0, edge: 1, x: 9.2, y: 5.8, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    { t: 'window', mass: 0, edge: 1, x: 12.2, y: 5.8, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    { t: 'window', mass: 0, edge: 1, x: 15.2, y: 5.8, w: 1.8, h: 2.9, head: 'round', lights: [3,3], color: 'e6e0d2' },
    { t: 'front', mass: 0, edge: 9, shape: 'triangle', w: 6, h: 1.9, thick: 0.5 },
    {
      t: 'rods',
      color: 'e6e0d2',
      lines: [
        [[-2.4,1.2,7.1],[-2.4,9.6,7.1],0.16],
        [[-0.7,1.2,7.1],[-0.7,9.6,7.1],0.16],
        [[1.1,1.2,7.1],[1.1,9.6,7.1],0.16],
        [[2.8000000000000003,1.2,7.1],[2.8000000000000003,9.6,7.1],0.16]
      ]
    },
    { t: 'door', mass: 0, edge: 9, w: 1.8, h: 3, y: 1.2, head: 'round' },
    { t: 'steps', mass: 0, edge: 9, n: 7, w: 3, h: 1.2, out: 1.8 },
    {
      t: 'sign',
      at: [0.2,7.4],
      deg: 0,
      text: 'HONG KONG MUSEUM\nOF MEDICAL SCIENCES',
      h: 0.26,
      y: 4.6,
      color: 'd8b45a',
      board: '1c1c1a',
      w: 4.6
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

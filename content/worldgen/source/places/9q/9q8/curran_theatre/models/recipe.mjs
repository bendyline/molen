// Curran Theatre: The Curran on Geary Street: a pale stone front with tan brick panels, three tall arched windows, a slate mansard, a long dark canopy and a red vertical CURRAN sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'curran_theatre',
  title: 'Curran Theatre',
  anchor: [-122.4106047,37.7867855],
  heading: 171.119,
  description: 'The Curran on Geary Street: a pale stone front with tan brick panels, three tall arched windows, a slate mansard, a long dark canopy and a red vertical CURRAN sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd8ccb0', wall2: 'bb9670', trim: 'e8dfca', base: 'a89c86', roof: '5d6368', glass: '2e383f', door: '2a2420' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[13.1,11],[-14.7,11],[-14.7,20.6],[13.1,20.6]] },
      h: 18,
      floors: [5.2,8.6,4.2],
      face: { style: 'classical', bay: 4, w: 1.4, h: 0.5 },
      faces: { "2": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'mansard', lower: 1.8, lowerRise: 3.6, deck: true, over: 0.3 }
    },
    {
      of: { ring: [[15.9,-20.8],[-15.9,-20.8],[-15.9,11],[15.9,11]] },
      h: 19,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[13,-20.8],[-13,-20.8],[-13,-8],[13,-8]] },
      y: 19,
      h: 5,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, x: 7.1000000000000005, y: 6.3, w: 2.8, h: 6.8, head: 'round' },
    { t: 'window', mass: 0, edge: 2, x: 13.1, y: 6.3, w: 2.8, h: 6.8, head: 'round' },
    { t: 'window', mass: 0, edge: 2, x: 19.099999999999998, y: 6.3, w: 2.8, h: 6.8, head: 'round' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8dfca',
      at: [[-9.9,5.6,20.740000000000002,0.6,8.6,0.35],[-3.8,5.6,20.740000000000002,0.6,8.6,0.35],[2.2,5.6,20.740000000000002,0.6,8.6,0.35],[8.299999999999999,5.6,20.740000000000002,0.6,8.6,0.35]]
    },
    { t: 'boxes', slot: 'wall2', color: 'bb9670', at: [[-11.8,6.2,20.68,3.4,7.2,0.14],[10.2,6.2,20.68,3.4,7.2,0.14]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'bb9670',
      at: [[-10.8,14.8,20.700000000000003,1.5,1.6,0.14],[-5.8,14.8,20.700000000000003,1.5,1.6,0.14],[-0.8,14.8,20.700000000000003,1.5,1.6,0.14],[4.2,14.8,20.700000000000003,1.5,1.6,0.14],[8.2,14.8,20.700000000000003,1.5,1.6,0.14]]
    },
    { t: 'balustrade', mass: 0, edges: [2], y: 18 },
    { t: 'canopy', mass: 0, edge: 2, w: 22, depth: 2.8, y: 4.2, thick: 0.8, color: '26272a' },
    {
      t: 'boxes',
      slot: 'door',
      color: '2a2420',
      at: [[-9.6,0,20.700000000000003,2.4,3.4,0.2],[-6,0,20.700000000000003,2.4,3.4,0.2],[-2.3999999999999995,0,20.700000000000003,2.4,3.4,0.2],[1.200000000000001,0,20.700000000000003,2.4,3.4,0.2],[4.800000000000001,0,20.700000000000003,2.4,3.4,0.2],[8.4,0,20.700000000000003,2.4,3.4,0.2]]
    },
    { t: 'boxes', slot: 'trim', color: 'a5262c', at: [[9.8,7.4,21.8,0.4,12.4,2.2]] },
    { t: 'sign', at: [10.06,21.8], deg: -90, y: 8, h: 1.25, text: 'C\nU\nR\nR\nA\nN', color: 'fbf4e4', weight: 0.17 },
    { t: 'sign', at: [9.54,21.8], deg: 90, y: 8, h: 1.25, text: 'C\nU\nR\nR\nA\nN', color: 'fbf4e4', weight: 0.17 }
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

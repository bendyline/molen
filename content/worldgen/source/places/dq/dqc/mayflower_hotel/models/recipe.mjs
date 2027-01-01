// Mayflower Hotel: Ten-storey buff brick hotel of 1925 with two round-fronted towers toward Connecticut Avenue, a light court between them and a low limestone entrance range with arched windows and canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mayflower_hotel',
  title: 'Mayflower Hotel',
  anchor: [-77.03947297,38.90444164],
  heading: 0.437,
  description: 'Ten-storey buff brick hotel of 1925 with two round-fronted towers toward Connecticut Avenue, a light court between them and a low limestone entrance range with arched windows and canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-66.73,-14.26],[-65.05,-7.99],[-35.31,-7.99],[-35.24,1.77],[-52.2,1.9],[-53.8,5.39],[-54.7,9.12],[-54.67,12.84],[-53.71,16.78],[-47.83,26.03],[3.52,25.87],[2.98,16.35],[67.11,15.63],[67.02,-26.89],[-64.49,-26.13],[-66.79,-21.46],[-67.22,-18.67]]
    }
  ],
  parts: []
};

const design = {
  tone: {
    wall: 'bf9a6c',
    wall2: 'd9d0ba',
    trim: 'e4dcc8',
    roof: '77736c',
    base: 'd3cab4',
    glass: '353d47',
    door: '6a5030',
    gold: 'b9974e'
  },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 35,
      floors: 10,
      face: { style: 'georgian', bay: 3.6, w: 1.4, h: 0.6, surround: 'none', lights: [1,2] },
      base: false,
      courses: [2,8],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { apse: [-63,-17,8.6,180,12,3] },
      h: 37.2,
      y: 0.02,
      floors: 11,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.6, surround: 'none' },
      courses: [2,9],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { apse: [-49,14,10.2,180,12,3] },
      h: 37.2,
      y: 0.02,
      floors: 11,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.6, surround: 'none' },
      courses: [2,9],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-63,-3,14,12,0] },
      h: 8,
      slot: 'wall2',
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 2.3, h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { apse: [-63,-17,9,180,12,3] },
      h: 7.2,
      y: 0.03,
      slot: 'wall2',
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.7 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [-49,14,10.6,180,12,3] },
      h: 7.2,
      y: 0.03,
      slot: 'wall2',
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.7 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 3, edge: 3, u: 0.5, w: 9, depth: 4, y: 3.8, color: '8a7648', posts: 3 },
    { t: 'door', mass: 3, edge: 3, w: 4, h: 3.4, steps: 0, color: '6a5030' },
    { t: 'flag', at: [-70.2,7,-5], h: 7, color: 'b03a34' },
    { t: 'flag', at: [-70.2,7,1], h: 7, color: '2e4a80' },
    { t: 'finial', at: [-63,38.3,-25.2], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-49,38.3,4.199999999999999], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-67.2,38.3,-24.101408311032394], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-54,38.3,5.512951042912501], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-70.27461339178929,38.3,-21.099999999999998], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-57.66025403784439,38.3,9.100000000000001], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-71.4,38.3,-17], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-59,38.3,14], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-70.27461339178929,38.3,-12.900000000000002], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-57.66025403784439,38.3,18.9], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-67.2,38.3,-9.898591688967604], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-54,38.3,22.4870489570875], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-63,38.3,-8.8], h: 1.6, color: 'e4dcc8' },
    { t: 'finial', at: [-49,38.3,23.8], h: 1.6, color: 'e4dcc8' }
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

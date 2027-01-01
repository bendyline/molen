// Barcelona Museum of Contemporary Art: Richard Meier's white museum of 1995 in the Raval district: a long glass front with horizontal louvers, a windowless curved volume at one end, a white panel with a cut-out balcony at the other, and a round drum behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barcelona_museum_of_contemporary_art',
  title: 'Barcelona Museum of Contemporary Art',
  anchor: [2.16676698,41.38309998],
  heading: -33.69,
  description: 'Richard Meier\'s white museum of 1995 in the Raval district: a long glass front with horizontal louvers, a windowless curved volume at one end, a white panel with a cut-out balcony at the other, and a round drum behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -57.7,
    z: -28.1,
    step: 6,
    nx: 21,
    h: [1.8,1.7,1.5,1.2,1,0.7,0.4,0.1,-0.2,-0.4,-0.4,-0.5,-0.5,-0.4,-0.3,-0.2,0.1,0.3,0.6,0.9,1.1,2,1.9,1.7,1.4,1.2,0.9,0.5,0.2,-0.1,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.1,0.2,0.4,0.7,1,1.2,2.2,2,1.9,1.6,1.4,1,0.7,0.3,0,-0.2,-0.3,-0.4,-0.4,-0.4,-0.2,0,0.3,0.6,0.9,1.2,1.3,2.3,2.2,2,1.8,1.5,1.2,0.8,0.4,0.1,-0.1,-0.2,-0.3,-0.3,-0.3,-0.1,0.1,0.4,0.7,1,1.2,1.4,2.5,2.3,2.2,1.9,1.7,1.4,1,0.6,0.3,0,-0.1,-0.2,-0.3,-0.2,0,0.2,0.5,0.8,1.1,1.3,1.5,2.6,2.5,2.3,2.1,1.8,1.5,1.2,0.8,0.4,0.2,0,-0.2,-0.2,0,0.1,0.3,0.6,0.9,1.2,1.4,1.6,2.7,2.6,2.4,2.2,1.9,1.6,1.2,0.9,0.5,0.3,0.1,0,0,0.1,0.2,0.5,0.7,1,1.3,1.5,1.7,2.9,2.7,2.5,2.3,2,1.7,1.3,0.9,0.7,0.4,0.2,0.1,0.1,0.1,0.3,0.5,0.8,1.1,1.4,1.6,1.7,3,2.8,2.6,2.4,2.1,1.7,1.4,1,0.7,0.5,0.3,0.2,0.1,0.2,0.3,0.5,0.8,1.1,1.4,1.6,1.8,3.1,2.9,2.7,2.5,2.1,1.8,1.4,1.1,0.7,0.5,0.3,0.2,0.2,0.2,0.3,0.6,0.9,1.1,1.4,1.7,1.9,3.2,3,2.8,2.5,2.2,1.9,1.5,1.2,0.8,0.5,0.3,0.2,0.2,0.2,0.3,0.6,0.9,1.2,1.5,1.7,1.9]
  }
};

const design = {
  deg: -2.7,
  tone: {
    wall: 'f1f0ea',
    wall2: 'e9e7df',
    trim: 'f3f2ed',
    roof: 'c9cac6',
    base: '55585a',
    glass: '7fa9a1',
    door: '3b4a4a',
    metal: 'e6e7e3'
  },
  mat: { wall: 'metal_painted', wall2: 'stucco', trim: 'metal_painted', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [20.5,-2,54,29.6,-2.7] },
      h: 18.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [13.6,13.4,43.4,7.4,-2.7] },
      h: 15.2,
      floors: [4,3.8,3.8,3.6],
      face: { style: 'curtain', mullion: 1.75, h: 0.93, sillAt: 0.03, glass: '7fa9a1', frame: 'eceeea', edge: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'glass', color: '8fb3ab' }
    },
    {
      of: { rect: [49.8,-1.8,7.4,16.4,-2.7] },
      h: 18.6,
      floors: [4.4,14],
      face: { style: 'ribbon', h: 0.18, mullion: 1.8, glass: '5e7f7d', rows: { "1": null } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-17.8,-6.6,12,32] },
      h: 20,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-53.4,-20.6],[-33.3,-21.6],[-30.3,-23.7],[-34.6,-9.6],[-34.8,-3.3],[-32.5,5],[-29.3,15.5],[-51.8,16.6],[-52.5,5.1]]
      },
      h: 17.4,
      floors: 5,
      face: { style: 'modern', bay: 4.6, w: 1.8, h: 0.42, lights: [1,1], glass: '5e7f7d' },
      faces: { "6": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-22.4,17.4,28.4,7.8,-2.7] },
      y: 4.9,
      h: 13,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: {
        ring: [[41.7,14.1],[39.5,17.4],[39.5,19.1],[40.5,20.3],[42.7,20.7],[44.2,22.5],[45.9,23.1],[47.7,22.4],[50.8,18.6],[51.2,17.2],[50.3,14.1],[49,12.8],[45.1,12.4]]
      },
      y: 4.6,
      h: 12.2,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-22.4,9,24,11,-2.7] },
      h: 16.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [21.6,20.4,54,3.4,-2.7] },
      h: 1.3,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: '55585a',
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: '5e6163' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [1.6,3.4,5.2,7,8.8,10.6,12.4,14.2], out: 0.55, h: 0.12, color: 'eef0ec', near: 1 },
    { t: 'bands', mass: 1, ys: [15], out: 0.7, h: 0.3, color: 'eef0ec', near: 1 },
    {
      t: 'box',
      at: [-4.3234900084638905,15.2,14.247916112773568],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [0.9706263288345518,15.2,13.998251924012463],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [6.264742666132992,15.2,13.748587735251355],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [11.558859003431433,15.2,13.49892354649025],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [16.852975340729873,15.2,13.249259357729144],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [22.147091678028318,15.2,12.999595168968037],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [27.441208015326755,15.2,12.749930980206932],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [32.7353243526252,15.2,12.500266791445826],
      size: [0.28,2.6,7.8],
      deg: -2.7,
      color: 'f1f0ea',
      slot: 'wall'
    },
    { t: 'bands', mass: 0, ys: [1.5,3,4.5,6,7.5,9,10.5,12,13.5,15,16.5], out: 0.035, h: 0.05, color: 'd3d4cf', near: 3 },
    { t: 'bands', mass: 2, ys: [1.5,3,4.5,6,7.5,9,10.5,12,13.5,15,16.5], out: 0.035, h: 0.05, color: 'd3d4cf', near: 3 },
    { t: 'bands', mass: 3, ys: [1.5,3,4.5,6,7.5,9,10.5,12,13.5,15,16.5], out: 0.035, h: 0.05, color: 'd3d4cf', near: 3 },
    { t: 'bands', mass: 7, ys: [1.5,3,4.5,6,7.5,9,10.5,12,13.5,15,16.5], out: 0.035, h: 0.05, color: 'd3d4cf', near: 3 },
    { t: 'fins', mass: 0, edges: [1,2], bay: 1.8, w: 0.05, d: 0.03, color: 'd3d4cf', near: 3 },
    { t: 'column', at: [-33,20.617], h: 5, r: 0.65, color: 'e9e7df' },
    { t: 'column', at: [-25.5,20.2645], h: 5, r: 0.65, color: 'e9e7df' },
    { t: 'column', at: [-18.6,19.9402], h: 5, r: 0.65, color: 'e9e7df' },
    { t: 'column', at: [-12.4,19.6488], h: 5, r: 1.3, color: 'e9e7df' },
    { t: 'relief', mass: 5, edge: 0, x: 11.5, y: 1.5, w: 17.4, h: 3.3, d: 0.04, slot: 'glass', color: '39464a' },
    { t: 'relief', mass: 5, edge: 0, x: 14.2, y: 1, w: 5.6, h: 2.1, d: 1.5, slot: 'wall2', color: 'e9e7df' },
    { t: 'relief', mass: 5, edge: 0, x: 21, y: 6.4, w: 1.1, h: 3.4, d: 0.05, slot: 'glass', color: '39464a' },
    { t: 'relief', mass: 5, edge: 0, x: 3, y: 1.6, w: 0.5, h: 9, d: 0.05, slot: 'glass', color: '39464a' },
    { t: 'relief', mass: 7, edge: 0, x: 11, y: 0.2, w: 16, h: 4.2, d: 0.05, slot: 'glass', color: '33424a' },
    { t: 'turned', at: [45.4,17.6], layers: [[-0.4,2.6],[4.8,2.6]], slot: 'wall2', color: 'dedcd4' },
    { t: 'column', at: [41.4,19], h: 4.8, r: 0.5, color: 'dedcd4' },
    { t: 'relief', mass: 8, edge: 0, x: 32, y: 0.45, w: 21, h: 0.5, d: 0.06, slot: 'trim', color: '8d9092' }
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

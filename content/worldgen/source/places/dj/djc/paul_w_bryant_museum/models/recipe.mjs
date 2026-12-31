// Paul W. Bryant Museum: University of Alabama museum of football history in Tuscaloosa: a pale limestone pavilion with a blue-green hipped metal roof and three tall gridded windows between two low, windowless brick wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paul_w_bryant_museum',
  title: 'Paul W. Bryant Museum',
  anchor: [-87.5396432,33.2066439],
  heading: -0.058991,
  description: 'University of Alabama museum of football history in Tuscaloosa: a pale limestone pavilion with a blue-green hipped metal roof and three tall gridded windows between two low, windowless brick wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: {
    wall: 'e3dccb',
    wall2: '80513f',
    roof: '7fa3a6',
    trim: 'd2c9b5',
    base: '9a8f7f',
    glass: '34444f',
    door: '54626a',
    roof2: '8d8a84'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'brick',
    roof: 'metal_copper',
    roof2: 'membrane',
    trim: 'stone_limestone',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { rect: [0.02499999999999991,-0.25,14.149999999999999,11.8,0] },
      h: 8.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 31, over: 0.55 }
    },
    {
      of: { ring: [[-6.45,-13.4],[-31.4,-13.4],[-31.3,13.9],[-7.1,13.9],[-7,5],[-6.5,-6]] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      cornice: 'band',
      corniceColor: '6f463a',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.4, slot: 'roof2', coping: '6f463a' }
    },
    {
      of: { ring: [[7.05,5],[7.2,13.3],[31.4,13.4],[31.4,-12.9],[6.9,-12.9],[7,-6]] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      cornice: 'band',
      corniceColor: '6f463a',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.4, slot: 'roof2', coping: '6f463a' }
    }
  ],
  parts: [
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 2.7, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 2.7, y: 0.15, w: 2.7, h: 4.75, lights: [4,6], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 7.07, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 7.07, y: 2.55, w: 2.7, h: 2.35, lights: [4,3], trim: 'c9bfa9' },
    { t: 'door', mass: 0, edge: 0, x: 7.07, y: 0.02, w: 2.7, h: 2.35, lights: [4,3], surround: 'none', color: '6d7a82' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 11.45, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 11.45, y: 0.15, w: 2.7, h: 4.75, lights: [4,6], trim: 'c9bfa9' },
    { t: 'relief', mass: 0, edge: 0, x: 7.07, w: 7.4, y: 7.45, h: 0.5, d: 0.05, color: 'b7ad98' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 2.7, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 2.7, y: 0.15, w: 2.7, h: 4.75, lights: [4,6], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 7.07, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 7.07, y: 2.55, w: 2.7, h: 2.35, lights: [4,3], trim: 'c9bfa9' },
    { t: 'door', mass: 0, edge: 2, x: 7.07, y: 0.02, w: 2.7, h: 2.35, lights: [4,3], surround: 'none', color: '6d7a82' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 11.45, y: 5.45, w: 2.7, h: 1.35, lights: [4,2], trim: 'c9bfa9' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, x: 11.45, y: 0.15, w: 2.7, h: 4.75, lights: [4,6], trim: 'c9bfa9' },
    { t: 'relief', mass: 0, edge: 2, x: 7.07, w: 7.4, y: 7.45, h: 0.5, d: 0.05, color: 'b7ad98' },
    { t: 'bands', mass: 0, ys: [5,7.05], h: 0.16, out: 0.07, color: 'cfc5b0' },
    { t: 'bands', mass: 1, edges: [2], ys: [3.9], h: 0.18, out: 0.05, slot: 'wall2', color: '7c4c3d' },
    { t: 'bands', mass: 1, edges: [3], ys: [3.9], h: 0.18, out: 0.05, slot: 'wall2', color: '7c4c3d' },
    { t: 'bands', mass: 2, edges: [1], ys: [3.9], h: 0.18, out: 0.05, slot: 'wall2', color: '7c4c3d' },
    { t: 'bands', mass: 2, edges: [5], ys: [3.9], h: 0.18, out: 0.05, slot: 'wall2', color: '7c4c3d' },
    { t: 'door', mass: 1, edge: 1, u: 0.4, w: 1.8, h: 2.3, surround: 'none', color: '5c4a42' }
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

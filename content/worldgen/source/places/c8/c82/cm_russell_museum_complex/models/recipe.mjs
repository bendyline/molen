// C. M. Russell Museum Complex: The C. M. Russell complex in Great Falls: the artist’s log studio of dark logs with white chinking, a gable front, plank porches on posts and a stone chimney, beside his white frame house, with the low brick galleries behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cm_russell_museum_complex',
  title: 'C. M. Russell Museum Complex',
  anchor: [-111.2861113,47.510228],
  heading: 0,
  description: 'The C. M. Russell complex in Great Falls: the artist’s log studio of dark logs with white chinking, a gable front, plank porches on posts and a stone chimney, beside his white frame house, with the low brick galleries behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-37.82,43.78],[-29.14,43.78],[-29.14,48.22],[-20.88,48.42],[-20.88,34.1],[-7.77,34.1],[-7.77,20.39],[-0.1,20.39],[-0.1,16.96],[11.59,16.96],[11.59,13.53],[19.06,13.53],[19.06,19.58],[25.71,19.58],[25.71,13.33],[37.21,13.33],[37.41,-13.29],[38.62,-13.29],[38.82,-20.55],[22.89,-20.55],[22.89,-26.4],[17.24,-26.4],[17.44,-41.93],[10.99,-41.93],[10.79,-29.63],[-3.73,-29.83],[-3.73,-26.2],[-10.99,-26.4],[-10.99,-22.97],[-37.62,-23.18]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '8a5d48',
    wall2: '4d382c',
    trim: 'c9bca8',
    roof: '56665c',
    roof2: '5b3d36',
    base: '8f8a80',
    glass: '2f3a42',
    door: '4a2f26'
  },
  mat: { wall: 'brick', wall2: 'wood_log', roof: 'metal_standing_seam', roof2: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'modern', bay: 9, w: 2.6, h: 0.5 },
      faces: { "28": 'blank', "29": 'blank' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-22,4,24,36,0] },
      y: 7.4,
      h: 2.6,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [4,31,8.6,14.4,0] },
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "1": { style: 'chalet', n: 2, w: 0.9, h: 0.42 }, "3": { style: 'chalet', n: 2, w: 0.9, h: 0.42 } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, slot: 'roof2', gableColor: '4d382c' }
    },
    {
      of: { rect: [11.3,32.6,6.2,8.6,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'chalet', bay: 3, w: 0.9, h: 0.44 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4, slot: 'roof2', gableColor: '4d382c' }
    },
    {
      of: { rect: [41.4,27.5,11,15.8,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1, h: 0.55, frame: 'f4f1e8' },
      color: 'e6e1d4',
      base: { h: 0.7, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.5, slot: 'roof2', gableColor: 'e6e1d4' }
    }
  ],
  parts: [
    { t: 'bands', mass: 2, ys: [0.55], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 2, ys: [1.1], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 2, ys: [1.65], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 2, ys: [2.2], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 2, ys: [2.75], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 2, ys: [3.3], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 3, ys: [0.55], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 3, ys: [1.1], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 3, ys: [1.65], h: 0.1, out: 0.04, color: 'd9d3c4' },
    { t: 'bands', mass: 3, ys: [2.2], h: 0.1, out: 0.04, color: 'd9d3c4' },
    {
      t: 'veranda',
      mass: 2,
      edge: 0,
      depth: 2.3,
      h: 2.6,
      bay: 4,
      r: 0.14,
      rail: false,
      order: 'square',
      color: '5a4032',
      roofColor: '6e4a42'
    },
    {
      t: 'veranda',
      mass: 3,
      edge: 0,
      depth: 2,
      h: 2.4,
      bay: 3,
      r: 0.13,
      rail: false,
      order: 'square',
      color: '5a4032',
      roofColor: '6e4a42'
    },
    { t: 'door', mass: 2, edge: 0, w: 1.2, h: 2.2 },
    { t: 'door', mass: 3, edge: 0, w: 1.1, h: 2.1, u: 0.4 },
    { t: 'box', at: [4,2.4,23.1], size: [2.2,4.8,1], color: '9a938a' },
    { t: 'box', at: [4,5.6,23.3], size: [1.2,1.8,0.8], color: '9a938a' },
    { t: 'rods', color: '33302e', lines: [[[11.5,3,30.5],[11.5,7.4,30.5],0.18]] },
    { t: 'veranda', mass: 4, edge: 1, depth: 2.2, h: 2.8, bay: 3, r: 0.13, color: 'f4f1e8', roofColor: '5b3d36' }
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

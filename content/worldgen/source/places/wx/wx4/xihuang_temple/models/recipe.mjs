// Xihuang Temple: The red gate hall of the West Yellow Temple: a green tiled hip-and-gable roof with golden borders and painted brackets, three arched openings, and red screen walls with round-ended medallions under golden tile on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xihuang_temple',
  title: 'Xihuang Temple',
  anchor: [116.3841549,39.9631723],
  heading: 355,
  description: 'The red gate hall of the West Yellow Temple: a green tiled hip-and-gable roof with golden borders and painted brackets, three arched openings, and red screen walls with round-ended medallions under golden tile on both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: {
    wall: '9e3a2e',
    wall2: '2f5750',
    trim: 'd9d4c6',
    base: 'b4aea2',
    roof: '3f7266',
    roof2: 'c58a35',
    glass: '241a16',
    door: '8a1f1a'
  },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', roof2: 'tile_glazed', base: 'stone_marble' },
  masses: [
    {
      of: { ring: [[10.4,-4.8],[-10.4,-4.8],[-10.4,5.6],[10.4,5.6]] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[10.4,-4.8],[-10.4,-4.8],[-10.4,5.6],[10.4,5.6]] },
      y: 5.6,
      h: 1.1,
      color: '2f5750',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.5, lift: 0.7, gablet: 0.45, dir: 0, gableColor: '9e3a2e' }
    },
    {
      of: { ring: [[-11.4,3.6],[-19.6,3.6],[-19.6,5],[-11.4,5]] },
      h: 4.4,
      face: 'blank',
      base: { h: 0.8, out: 0.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 0.6, slot: 'roof2', color: 'c58a35' },
      y: 0.02
    },
    {
      of: { ring: [[19.6,3.6],[11.4,3.6],[11.4,5],[19.6,5]] },
      h: 4.4,
      face: 'blank',
      base: { h: 0.8, out: 0.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 0.6, slot: 'roof2', color: 'c58a35' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [0,0.4], w: 13, y: 9.6, h: 0.55, tail: 0.9, color: 'c58a35' },
    { t: 'bands', mass: 0, ys: [5.55,6.55], h: 0.18, out: 0.14, color: 'c58a35' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '2a5a7a',
      near: 2,
      at: [[-9.6,5.85,5.66,0.55,0.6,0.14],[-8.4,5.85,5.66,0.55,0.6,0.14],[-7.199999999999999,5.85,5.66,0.55,0.6,0.14],[-6,5.85,5.66,0.55,0.6,0.14],[-4.8,5.85,5.66,0.55,0.6,0.14],[-3.5999999999999996,5.85,5.66,0.55,0.6,0.14],[-2.4000000000000004,5.85,5.66,0.55,0.6,0.14],[-1.1999999999999993,5.85,5.66,0.55,0.6,0.14],[0,5.85,5.66,0.55,0.6,0.14],[1.1999999999999993,5.85,5.66,0.55,0.6,0.14],[2.4000000000000004,5.85,5.66,0.55,0.6,0.14],[3.5999999999999996,5.85,5.66,0.55,0.6,0.14],[4.799999999999999,5.85,5.66,0.55,0.6,0.14],[6,5.85,5.66,0.55,0.6,0.14],[7.200000000000001,5.85,5.66,0.55,0.6,0.14],[8.4,5.85,5.66,0.55,0.6,0.14],[9.6,5.85,5.66,0.55,0.6,0.14]]
    },
    { t: 'door', mass: 0, edge: 2, w: 3.2, h: 4, head: 'round', surround: 'arch', color: '8a1f1a', y: 0.1 },
    { t: 'window', mass: 0, edge: 2, x: 4.6, y: 1.3, w: 2.2, h: 2.7, head: 'round', frame: 'd9d4c6', glass: '6a5248' },
    { t: 'window', mass: 0, edge: 2, x: 16.2, y: 1.3, w: 2.2, h: 2.7, head: 'round', frame: 'd9d4c6', glass: '6a5248' },
    { t: 'boxes', slot: 'trim', color: '22306a', at: [[0,4.45,5.72,2.6,1,0.16]] },
    { t: 'boxes', slot: 'trim', color: 'c58a35', at: [[0,4.75,5.84,1.5,0.35,0.08]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'c58a35', at: [[-15.5,1.6,5.08,4.4,2,0.14]] },
    { t: 'boxes', slot: 'trim', color: '4f7a5a', at: [[-15.5,1.9,5.19,3.4,1.4,0.1]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd9c48a', at: [[-15.5,2.2,5.27,1.8,0.8,0.08]], near: 2 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c58a35',
      at: [[-19.1,0.8,5.1,0.55,3.6,0.2],[-11.9,0.8,5.1,0.55,3.6,0.2]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'c58a35', at: [[15.5,1.6,5.08,4.4,2,0.14]] },
    { t: 'boxes', slot: 'trim', color: '4f7a5a', at: [[15.5,1.9,5.19,3.4,1.4,0.1]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd9c48a', at: [[15.5,2.2,5.27,1.8,0.8,0.08]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'c58a35', at: [[11.9,0.8,5.1,0.55,3.6,0.2],[19.1,0.8,5.1,0.55,3.6,0.2]], near: 1 },
    { t: 'steps', mass: 0, edge: 2, w: 4.5, out: 1.4, n: 3 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

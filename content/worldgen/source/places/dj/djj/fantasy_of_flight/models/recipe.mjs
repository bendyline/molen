// Fantasy of Flight: Aviation museum at Polk City, Florida: two long pale hangars behind a cream Art Deco entrance building with rounded corners and teal bands.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fantasy_of_flight',
  title: 'Fantasy of Flight',
  anchor: [-81.8074245,28.1670072],
  heading: -0.013299,
  description: 'Aviation museum at Polk City, Florida: two long pale hangars behind a cream Art Deco entrance building with rounded corners and teal bands.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  deg: 0,
  tone: {
    wall: 'e9e2d2',
    wall2: 'd9dcda',
    roof: 'dfe2e0',
    trim: '4f9a9a',
    base: 'b7b1a5',
    glass: '2f4650',
    door: '4b5358',
    metal: 'c5cacb',
    gold: 'c9a23a'
  },
  mat: {
    wall: 'stucco',
    wall2: 'metal_painted',
    roof: 'metal_standing_seam',
    trim: 'metal_painted',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [0.10000000000000142,-18.15,61,59.7,0] },
      h: 9.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 9, maxGable: 70, over: 0.3 }
    },
    {
      of: { rect: [0.05000000000000071,41.800000000000004,61,60.2,0] },
      h: 9.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 9, maxGable: 70, over: 0.3 }
    },
    {
      of: { ring: [[30.65,-47.9],[30.65,-62.3],[-30.2,-62.3],[-30.4,-47.9]] },
      h: 11,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.5, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[9.3,-60],[9.2,-72.3],[-9.5,-72.5],[-12.4,-71.4],[-13.9,-68.5],[-14.1,-60]] },
      h: 14,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-22,-60],[-22,-62.4],[-23.9,-64.7],[-26.8,-65.7],[-29.4,-64.6],[-30.25,-62.3],[-30.25,-60]] },
      h: 8,
      floors: 1,
      face: { style: 'curtain', bay: 1.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'relief', mass: 3, edge: 1, w: 8.6, y: 0, h: 9.4, d: 0.1, slot: 'glass', color: '2f4650' },
    {
      t: 'relief',
      mass: 3,
      edge: 1,
      x: 5.1499999999999995,
      w: 0.35,
      y: 0,
      h: 9.4,
      d: 0.3,
      color: 'e9e2d2',
      slot: 'wall'
    },
    { t: 'relief', mass: 3, edge: 1, x: 7.25, w: 0.35, y: 0, h: 9.4, d: 0.3, color: 'e9e2d2', slot: 'wall' },
    { t: 'relief', mass: 3, edge: 1, x: 9.35, w: 0.35, y: 0, h: 9.4, d: 0.3, color: 'e9e2d2', slot: 'wall' },
    { t: 'relief', mass: 3, edge: 1, x: 11.45, w: 0.35, y: 0, h: 9.4, d: 0.3, color: 'e9e2d2', slot: 'wall' },
    { t: 'relief', mass: 3, edge: 1, x: 13.55, w: 0.35, y: 0, h: 9.4, d: 0.3, color: 'e9e2d2', slot: 'wall' },
    { t: 'canopy', mass: 3, edge: 1, w: 11, depth: 3.4, y: 3.6, thick: 0.5, color: '4f9a9a' },
    { t: 'bands', mass: 2, ys: [3.2,9.4], h: 0.4, out: 0.12, color: '4f9a9a' },
    { t: 'bands', mass: 3, ys: [10.6,11.6,12.6], h: 0.35, out: 0.12, color: '4f9a9a' },
    { t: 'box', at: [-2,0,-73.2], size: [2.4,20,2.2], color: 'e9e2d2', slot: 'wall' },
    { t: 'box', at: [-2,5.4,-74.6], size: [0.7,15.6,0.8], color: '4f9a9a', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, w: 40, y: 0, h: 8, d: 0.12, slot: 'trim', color: 'b4babb' },
    { t: 'relief', mass: 0, edge: 1, x: 14.899999999999999, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 19.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 24.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 29.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 34.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 39.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, x: 44.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 0, edge: 1, w: 41, y: 8, h: 0.5, d: 0.3, slot: 'trim', color: '4f9a9a' },
    { t: 'relief', mass: 1, edge: 1, w: 40, y: 0, h: 8, d: 0.12, slot: 'trim', color: 'b4babb' },
    { t: 'relief', mass: 1, edge: 1, x: 14.899999999999999, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 19.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 24.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 29.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 34.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 39.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, x: 44.9, w: 0.3, y: 0, h: 8, d: 0.22, slot: 'trim', color: '8f9697' },
    { t: 'relief', mass: 1, edge: 1, w: 41, y: 8, h: 0.5, d: 0.3, slot: 'trim', color: '4f9a9a' }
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

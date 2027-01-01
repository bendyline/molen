// Henan Museum: The main hall of the Henan Museum in Zhengzhou (1998): a broad pale stone base carries a tall truncated pyramid with a flaring crown, modeled on the ancient observatory of Dengfeng, and a steep triangular porch marks the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'henan_museum',
  title: 'Henan Museum',
  anchor: [113.66614928,34.78934265],
  heading: 0,
  description: 'The main hall of the Henan Museum in Zhengzhou (1998): a broad pale stone base carries a tall truncated pyramid with a flaring crown, modeled on the ancient observatory of Dengfeng, and a steep triangular porch marks the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e2dfd5',
    wall2: 'c09a68',
    trim: 'efece4',
    roof: 'd6d3c9',
    roof2: 'c9c6bc',
    base: 'c9c3b4',
    glass: '3c4a52',
    door: '4a3324'
  },
  mat: {
    wall: 'stone_granite',
    wall2: 'metal_painted',
    trim: 'stone_granite',
    roof: 'stone_granite',
    roof2: 'membrane',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [0,-10,88,70] },
      h: 13,
      floors: [8,5],
      face: { style: 'modern', bay: 8, w: 1.6, h: 0.55, rows: { "1": { ribbon: true, h: 0.42, sillAt: 0.4 } } },
      base: { h: 1.4, out: 0.3 },
      courses: true,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1, slot: 'roof2' }
    },
    {
      of: { ring: [[-73.3,-50.5],[-43.8,-50.5],[-43.8,12.5],[-73.1,12.5]] },
      h: 8,
      floors: 1,
      face: { style: 'ribbon', bay: 6, h: 0.3 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2' }
    },
    {
      of: { ring: [[43.8,-50.5],[73.6,-50.8],[73.8,12.2],[43.8,12.2]] },
      h: 8,
      floors: 1,
      face: { style: 'ribbon', bay: 6, h: 0.3 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2' }
    },
    {
      of: { rect: [0,33,49,17] },
      h: 2.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0, slot: 'roof2' }
    },
    {
      of: { rect: [0,30.4,19,11.6] },
      y: 2.6,
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, rise: 13.4, over: 1.5, verge: 'board', color: 'e2dfd5', slot: 'roof' }
    },
    {
      of: { rect: [0,-10,13.4,12] },
      y: 36.6,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [0,-10,64,60] },
      y: 13.4,
      h: 23.6,
      inset: 23.6,
      slot: 'wall',
      top: 'd6d3c9',
      rows: [
        { y: 2.6, h: 1.5, w: 3.2, bay: 4.4, edge: 8, color: '55626a' },
        { y: 7, h: 1.5, w: 3.2, bay: 4.4, edge: 8, color: '55626a' },
        { y: 11.4, h: 1.5, w: 3.2, bay: 4.4, edge: 8, color: '55626a' }
      ]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'c09a68',
      faces: [
        [[-12.6,28.12,5.619999999999999],[12.6,28.12,5.619999999999999],[6,36.519999999999996,-2.7800000000000002],[-6,36.519999999999996,-2.7800000000000002]],
        [[-2.4,17.12,16.62],[2.4,17.12,16.62],[2.4,28.12,5.619999999999999],[-2.4,28.12,5.619999999999999]],
        [[-17.62,28.12,-22.6],[-17.62,28.12,2.5999999999999996],[-9.22,36.519999999999996,-4],[-9.22,36.519999999999996,-16]],
        [[-28.62,17.12,-12.4],[-28.62,17.12,-7.6],[-17.62,28.12,-7.6],[-17.62,28.12,-12.4]],
        [[12.6,28.12,-25.619999999999997],[-12.6,28.12,-25.619999999999997],[-6,36.519999999999996,-17.22],[6,36.519999999999996,-17.22]],
        [[2.4,17.12,-36.620000000000005],[-2.4,17.12,-36.620000000000005],[-2.4,28.12,-25.619999999999997],[2.4,28.12,-25.619999999999997]],
        [[17.62,28.12,2.5999999999999996],[17.62,28.12,-22.6],[9.22,36.519999999999996,-16],[9.22,36.519999999999996,-4]],
        [[28.62,17.12,-7.6],[28.62,17.12,-12.4],[17.62,28.12,-12.4],[17.62,28.12,-7.6]]
      ]
    },
    { near: 1, t: 'prism', of: { rect: [0,-10,55.1,51.1] }, y: 18.3, h: 0.5, slot: 'trim', color: 'efece4' },
    {
      near: 1,
      t: 'prism',
      of: { rect: [0,-10,46.3,42.3] },
      y: 22.700000000000003,
      h: 0.5,
      slot: 'trim',
      color: 'efece4'
    },
    { near: 1, t: 'prism', of: { rect: [0,-10,37.5,33.5] }, y: 27.1, h: 0.5, slot: 'trim', color: 'efece4' },
    {
      t: 'prism',
      of: { rect: [0,-10,14,12.6] },
      y: 39.2,
      h: 6.3,
      inset: -2.6,
      slot: 'trim',
      color: 'efece4',
      top: 'd6d3c9'
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '4b5a62',
      faces: [
        [[-5,40.2,-3.0999999999999996],[5,40.2,-3.0999999999999996],[5.9,44.2,-1.4000000000000004],[-5.9,44.2,-1.4000000000000004]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '4b5a62',
      faces: [[[-5,40.2,-16.9],[5,40.2,-16.9],[5.9,44.2,-18.6],[-5.9,44.2,-18.6]]]
    },
    { near: 1, t: 'box', at: [0,40.6,-2], size: [3.2,3.2,1], deg: 0, slot: 'trim', color: 'efece4' },
    { near: 1, t: 'box', at: [0,40.6,-18], size: [3.2,3.2,1], deg: 0, slot: 'trim', color: 'efece4' },
    { t: 'relief', mass: 0, edge: 0, x: 23, w: 28, y: 9.4, h: 1.7, d: 0.06, slot: 'glass', color: '3c4a52' },
    { t: 'relief', mass: 0, edge: 0, x: 65, w: 28, y: 9.4, h: 1.7, d: 0.06, slot: 'glass', color: '3c4a52' },
    { t: 'relief', mass: 0, edge: 2, x: 44, w: 74, y: 9.4, h: 1.7, d: 0.06, slot: 'glass', color: '3c4a52' },
    { t: 'relief', mass: 0, edge: 1, x: 35, w: 52, y: 9.4, h: 1.7, d: 0.06, slot: 'glass', color: '3c4a52' },
    { t: 'relief', mass: 0, edge: 3, x: 35, w: 52, y: 9.4, h: 1.7, d: 0.06, slot: 'glass', color: '3c4a52' },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-41,0,22,7.4,15.4,7.4],[41,0,22,7.4,15.4,7.4],[-41,0,-42,7.4,15.4,7.4],[41,0,-42,7.4,15.4,7.4]]
    },
    { t: 'sheet', slot: 'wall2', color: '7b6a54', faces: [[[-7.8,8.4,36.35],[7.8,8.4,36.35],[0,18.6,36.35]]] },
    { near: 1, t: 'box', at: [0,10.2,36.5], size: [3,2.6,0.3], deg: 0, slot: 'trim', color: '3b3530' },
    { t: 'door', mass: 4, edge: 0, w: 7, h: 4.9, head: 'flat', lights: [4,3], color: '5a3a22' },
    { t: 'prism', of: { rect: [-9.4,33.8,4.2,8] }, y: 2.6, h: 6, inset: 0.5, slot: 'trim', color: 'efece4' },
    { t: 'prism', of: { rect: [9.4,33.8,4.2,8] }, y: 2.6, h: 6, inset: 0.5, slot: 'trim', color: 'efece4' },
    { t: 'box', at: [0,20.4,36.6], size: [1,3.4,1.4], deg: 0, slot: 'trim', color: 'efece4' },
    { t: 'steps', mass: 3, edge: 0, w: 30, n: 14, y: 2.6 }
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

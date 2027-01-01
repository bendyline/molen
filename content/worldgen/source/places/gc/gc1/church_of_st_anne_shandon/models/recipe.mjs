// Church of St Anne, Shandon: Church of St Anne, Shandon: a plain eighteenth-century church with a tall square tower at its west end. Two sides of the tower are white limestone and two are red sandstone, each carries a large black clock with gold numerals, and three small stages with a dome and a gilded salmon stand on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_st_anne_shandon',
  title: 'Church of St Anne, Shandon',
  anchor: [-8.47596552,51.90330189],
  heading: 90,
  description: 'Church of St Anne, Shandon: a plain eighteenth-century church with a tall square tower at its west end. Two sides of the tower are white limestone and two are red sandstone, each carries a large black clock with gold numerals, and three small stages with a dome and a gilded salmon stand on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'd6cebb',
    wall2: 'b3a68f',
    trim: 'ddd6c6',
    base: 'a39a88',
    roof: '5d646c',
    roof2: '4d5552',
    glass: '3c4146',
    door: '3c2f28',
    metal: '232426',
    gold: 'd2a645'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_sandstone',
    trim: 'stone_limestone',
    base: 'stone_ashlar',
    roof: 'slate',
    roof2: 'metal_copper'
  },
  masses: [
    {
      of: { rect: [3,-2.4,14,24,0] },
      h: 9.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.6, w: 1.7, h: 0.56, sillAt: 0.26, head: 'round', lights: [3,5], surround: 'arch' },
      quoins: 'ddd6c6',
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-6.4,-2.7,6.6,9,0] },
      h: 8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.4, h: 0.5, sillAt: 0.28, head: 'round', lights: [3,4], surround: 'arch' },
      quoins: 'ddd6c6',
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [3.1,-16.2,9,4.4,0] },
      h: 7.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 9, w: 2.6, h: 0.6, sillAt: 0.26, head: 'round', lights: [3,5], surround: 'arch' },
      faces: { "1": 'blank', "3": 'blank' },
      quoins: 'ddd6c6',
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [2.7,13.1,9.6,9.6,0] },
      y: 0.02,
      h: 36.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.2 },
      quoins: 'ddd6c6',
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat' }
    },
    { of: { rect: [2.7,13.1,9.88,9.88,0] }, y: 0.02, h: 36, hidden: true },
    {
      of: { rect: [2.7,13.1,6.6,6.6,0] },
      y: 36.6,
      h: 6.5,
      floors: 1,
      face: { bay: 99, n: 1, h: 0.66, sillAt: 0.16, head: 'round', lights: [1,5], surround: 'arch', glass: '54504a', w: 1.9 },
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.7,13.1,4.9,4.9,0] },
      y: 43.2,
      h: 4.2,
      floors: 1,
      face: { bay: 99, n: 1, h: 0.66, sillAt: 0.16, head: 'round', lights: [1,5], surround: 'arch', glass: '54504a', w: 1.5 },
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [2.7,13.1,2.05,8,22.5] },
      y: 47.5,
      h: 2.4,
      floors: 1,
      face: { bay: 99, n: 1, h: 0.66, sillAt: 0.16, head: 'round', lights: [1,5], surround: 'arch', glass: '54504a', w: 0.7 },
      cornice: 'classical',
      corniceScale: 0.4,
      roof: { type: 'dome', rise: 2.3, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a2664f',
      at: [[-2.0999999999999996,1.5,13.1,0.24,33.6,7.9,0],[2.7,9,8.3,7.9,26.1,0.24,0]]
    },
    { t: 'clock', mass: 4, edge: 0, y: 25.6, r: 2.1, face: '1d1e20', rim: 'c79f45', hands: 'e2bf66' },
    { t: 'clock', mass: 4, edge: 1, y: 25.6, r: 2.1, face: '1d1e20', rim: 'c79f45', hands: 'e2bf66' },
    { t: 'clock', mass: 4, edge: 2, y: 25.6, r: 2.1, face: '1d1e20', rim: 'c79f45', hands: 'e2bf66' },
    { t: 'clock', mass: 4, edge: 3, y: 25.6, r: 2.1, face: '1d1e20', rim: 'c79f45', hands: 'e2bf66' },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      y: 28.9,
      w: 2,
      h: 3.9,
      head: 'round',
      lights: [1,6],
      surround: 'arch',
      glass: '54504a'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      y: 28.9,
      w: 2,
      h: 3.9,
      head: 'round',
      lights: [1,6],
      surround: 'arch',
      glass: '54504a'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      y: 28.9,
      w: 2,
      h: 3.9,
      head: 'round',
      lights: [1,6],
      surround: 'arch',
      glass: '54504a'
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      y: 28.9,
      w: 2,
      h: 3.9,
      head: 'round',
      lights: [1,6],
      surround: 'arch',
      glass: '54504a'
    },
    { t: 'window', near: 1, mass: 4, edge: 0, y: 14.5, w: 1.6, h: 3.4, head: 'round', lights: [2,4], surround: 'arch' },
    { t: 'window', near: 1, mass: 4, edge: 1, y: 14.5, w: 1.6, h: 3.4, head: 'round', lights: [2,4], surround: 'arch' },
    { t: 'window', near: 1, mass: 4, edge: 3, y: 14.5, w: 1.6, h: 3.4, head: 'round', lights: [2,4], surround: 'arch' },
    { t: 'bands', mass: 3, edges: 'all', ys: [12.2,21.8] },
    { t: 'door', mass: 3, edge: 0, w: 2.1, h: 4, head: 'round', surround: 'arch', steps: 3 },
    {
      near: 1,
      t: 'turned',
      at: [-1.3999999999999995,9],
      slot: 'trim',
      n: 6,
      layers: [[36.6,0.35],[37.3,0.35],[37.6,0.5],[38.6,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-0.19999999999999973,10.2],
      slot: 'trim',
      n: 6,
      layers: [[43.2,0.24],[43.7,0.24],[43.9,0.36],[44.7,0.04]]
    },
    { near: 1, t: 'turned', at: [6.8,9], slot: 'trim', n: 6, layers: [[36.6,0.35],[37.3,0.35],[37.6,0.5],[38.6,0.05]] },
    {
      near: 2,
      t: 'turned',
      at: [5.6,10.2],
      slot: 'trim',
      n: 6,
      layers: [[43.2,0.24],[43.7,0.24],[43.9,0.36],[44.7,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.8,17.2],
      slot: 'trim',
      n: 6,
      layers: [[36.6,0.35],[37.3,0.35],[37.6,0.5],[38.6,0.05]]
    },
    { near: 2, t: 'turned', at: [5.6,16], slot: 'trim', n: 6, layers: [[43.2,0.24],[43.7,0.24],[43.9,0.36],[44.7,0.04]] },
    {
      near: 1,
      t: 'turned',
      at: [-1.3999999999999995,17.2],
      slot: 'trim',
      n: 6,
      layers: [[36.6,0.35],[37.3,0.35],[37.6,0.5],[38.6,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-0.19999999999999973,16],
      slot: 'trim',
      n: 6,
      layers: [[43.2,0.24],[43.7,0.24],[43.9,0.36],[44.7,0.04]]
    },
    {
      t: 'turned',
      at: [2.7,13.1],
      slot: 'trim',
      color: 'd2a645',
      n: 6,
      layers: [[52,0.12],[52.6,0.1],[52.8,0.32],[53.2,0.32],[53.4,0.07],[54.4,0.05]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd2a645',
      at: [[2.9000000000000004,54.2,13.1,2.3,0.55,0.16,0],[1.5000000000000002,54.05,13.1,0.5,0.85,0.14,0]]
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

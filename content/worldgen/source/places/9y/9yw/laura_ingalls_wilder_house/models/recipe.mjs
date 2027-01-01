// Laura Ingalls Wilder House: Farmhouse of Laura and Almanzo Wilder at Rocky Ridge near Mansfield, Missouri: white boarded walls, a steep gable with a massive fieldstone chimney, a low wing with a screened porch and an open porch at the other side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'laura_ingalls_wilder_house',
  title: 'Laura Ingalls Wilder House',
  anchor: [-92.5651682,37.0996436],
  heading: -0.074363,
  description: 'Farmhouse of Laura and Almanzo Wilder at Rocky Ridge near Mansfield, Missouri: white boarded walls, a steep gable with a massive fieldstone chimney, a low wing with a screened porch and an open porch at the other side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -16.4,
    step: 6,
    nx: 6,
    h: [-0.4,0,0.6,1.2,1.7,2.3,-0.8,-0.4,0.3,1,1.7,2.4,-1.2,-0.8,0,0.7,1.4,2.2,-1.9,-1.6,-0.9,-0.3,0.5,1.4,-2.6,-2.4,-1.8,-1.2,-0.4,0.6,-3.2,-3.1,-2.5,-1.9,-1.2,-0.1,-3.6,-3.6,-3.1,-2.5,-1.8,-0.7]
  }
};

const design = {
  front: 7,
  tone: { wall: 'eeeeea', roof: '84786a', trim: 'f6f5f1', base: '8c8478', glass: '3b4249', door: '3a3b3d', wall2: '9a9184' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'stone_drywall',
    roof: 'shingle_cedar',
    trim: 'wood_painted_lap',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [2.35,6.9,5.1000000000000005,11,0] },
      h: 5.5,
      floors: [2.9,2.6],
      face: { style: 'cottage', bay: 3.2, w: 0.85, h: 0.56, sillAt: 0.28, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      faces: { "0": 'blank' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 42, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-1.2,6.8999999999999995,2.1999999999999997,10.9,0] },
      h: 3.55,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 0.85, h: 0.5, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      faces: { "0": 'blank' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [-6,5.4,7.6000000000000005,6,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.4, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-5.925,9.600000000000001,7.35,2.5999999999999996,0] },
      h: 2.75,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 15, over: 0.3 }
    },
    {
      of: { rect: [-11.649999999999999,5.3,3.9000000000000004,4.6,0] },
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 2.2, w: 0.75, h: 0.5, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.3, verge: 'board' }
    },
    {
      of: { rect: [-2.8,-8,12.4,7.6000000000000005,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.5, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 32, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [0.5,-0.5,5.6,6.2,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.5, lights: [1,2], surround: 'flat', trim: 'dcd9d0' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.35, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall2',
      color: '9a9184',
      faces: [
        [[1,0,13.5],[3.7,0,13.5],[3.7,2.2,13.5],[1,2.2,13.5]],
        [[3.7,0,13.5],[3.7,0,12.3],[3.7,2.2,12.3],[3.7,2.2,13.5]],
        [[1,0,12.3],[1,0,13.5],[1,2.2,13.5],[1,2.2,12.3]],
        [[1,2.2,13.5],[3.7,2.2,13.5],[3.1500000000000004,4.7,13.1],[1.55,4.7,13.1]],
        [[3.7,2.2,13.5],[3.7,2.2,12.3],[3.1500000000000004,4.7,12.3],[3.1500000000000004,4.7,13.1]],
        [[1,2.2,12.3],[1,2.2,13.5],[1.55,4.7,13.1],[1.55,4.7,12.3]],
        [[1.55,4.7,13.15],[3.1500000000000004,4.7,13.15],[3.0700000000000003,9.7,13.1],[1.6300000000000001,9.7,13.1]],
        [[3.1500000000000004,4.7,13.15],[3.1500000000000004,4.7,12.3],[3.0700000000000003,9.7,12.3],[3.0700000000000003,9.7,13.1]],
        [[1.55,4.7,12.3],[1.55,4.7,13.15],[1.6300000000000001,9.7,13.1],[1.6300000000000001,9.7,12.3]],
        [[1.6300000000000001,9.7,13.1],[3.0700000000000003,9.7,13.1],[3.0700000000000003,9.7,12.3],[1.6300000000000001,9.7,12.3]],
        [[1.55,6,12.3],[3.1500000000000004,6,12.3],[3.0700000000000003,9.7,12.3],[1.6300000000000001,9.7,12.3]],
        [[1,-1.5,13.5],[3.7,-1.5,13.5],[3.7,0,13.5],[1,0,13.5]],
        [[3.7,-1.5,13.5],[3.7,-1.5,12.3],[3.7,0,12.3],[3.7,0,13.5]],
        [[1,-1.5,12.3],[1,-1.5,13.5],[1,0,13.5],[1,0,12.3]]
      ]
    },
    { t: 'box', at: [2.35,9.55,12.72], size: [1.75,0.25,1.1], slot: 'wall2', color: 'a59c8e' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 0.62, y: 1.1, w: 0.8, h: 1.45, lights: [1,2], trim: 'dcd9d0' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 0.62, y: 3.75, w: 0.8, h: 1.45, lights: [1,2], trim: 'dcd9d0' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 4.35, y: 1.1, w: 0.8, h: 1.45, lights: [1,2], trim: 'dcd9d0' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 4.35, y: 3.75, w: 0.8, h: 1.45, lights: [1,2], trim: 'dcd9d0' },
    { t: 'dormers', mass: 2, edge: 0, u: [0.62], n: 1, w: 1.8, h: 1.2, in: 0.5, roof: 'gable', rise: 1 },
    { t: 'relief', mass: 3, edge: 0, x: 1.6, w: 2.7, y: 1.25, h: 1.3, d: 0.03, slot: 'glass', color: '4d5359' },
    { t: 'relief', mass: 3, edge: 0, x: 5.7, w: 2.7, y: 1.25, h: 1.3, d: 0.03, slot: 'glass', color: '4d5359' },
    { t: 'door', mass: 3, edge: 0, x: 3.65, y: 0.35, w: 0.95, h: 2.15, lights: [1,2], surround: 'flat', color: '3a3b3d' },
    { t: 'steps', mass: 3, edge: 0, x: 3.65, y: 0, n: 2, w: 1.5, h: 0.35, out: 0.5, color: '8c8478' },
    { t: 'veranda', mass: 0, edge: 1, u: 0.3, h: 2.7, depth: 2.5, y: 0.5, bay: 2.6, color: 'f6f5f1', rail: 1 },
    { t: 'chimneys', at: [[-6,5.4,7.2,0.7,0.7],[-1,-8.1,6.6,0.7,0.7]], color: '9c6a55' }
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

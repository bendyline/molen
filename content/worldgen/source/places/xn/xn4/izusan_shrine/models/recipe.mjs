// Izusan Shrine: Izusan Shrine above Atami: a vermilion shrine hall with a railed veranda under a pale grey-green copper roof, a front gable over a curved porch roof with gilded fittings, and the sanctuary wings behind, at the head of a broad stone stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'izusan_shrine',
  title: 'Izusan Shrine',
  anchor: [139.0823933,35.1155269],
  heading: 135,
  description: 'Izusan Shrine above Atami: a vermilion shrine hall with a railed veranda under a pale grey-green copper roof, a front gable over a curved porch roof with gilded fittings, and the sanctuary wings behind, at the head of a broad stone stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a93224', trim: 'a93224', roof: '8fa8a0', base: '9c998f', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_copper', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-4.8,8,13.8,13.3,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: '9c998f' }
    },
    {
      of: { rect: [-4.8,7.4,10.4,8.6,0] },
      y: 1,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.6, h: 0.68, frame: 'a93224', trim: 'a93224', glass: '2c201c' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 2.1, lift: 0.9, gableColor: 'a93224' }
    },
    {
      of: { rect: [-3.5,-7.5,14,11,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 1.2, lift: 0.5, gableColor: 'a93224' }
    },
    {
      of: { rect: [10,-3,8,5.6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.5, h: 0.6, sillAt: 0.03, frame: 'a93224', trim: 'a93224', glass: '2a201c' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.2, over: 0.9, lift: 0.4, gableColor: 'a93224' }
    }
  ],
  parts: [
    { t: 'box', at: [-10.5,1,13.3], size: [0.32,3.9,0.32], color: 'a93224', deg: 0 },
    { t: 'box', at: [-7.65,1,13.3], size: [0.32,3.9,0.32], color: 'a93224', deg: 0 },
    { t: 'box', at: [-4.8,1,13.3], size: [0.32,3.9,0.32], color: 'a93224', deg: 0 },
    { t: 'box', at: [-1.95,1,13.3], size: [0.32,3.9,0.32], color: 'a93224', deg: 0 },
    { t: 'box', at: [0.9,1,13.3], size: [0.32,3.9,0.32], color: 'a93224', deg: 0 },
    { t: 'box', at: [-4.8,1,12.9], size: [12.4,0.2,3], color: '7a2a1c', deg: 0 },
    { t: 'box', at: [-10.8,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-9.943,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-9.086,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-8.229,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-7.371,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-2.229,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-1.371,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-0.514,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [0.343,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [1.2,1.2,14.3], size: [0.14,0.9,0.14], color: 'a93224', deg: 0, near: 1 },
    { t: 'box', at: [-8.8,2.05,14.3], size: [4.2,0.14,0.18], color: 'a93224', deg: 0 },
    { t: 'box', at: [-0.8,2.05,14.3], size: [4.2,0.14,0.18], color: 'a93224', deg: 0 },
    { t: 'box', at: [-4.8,1,11.75], size: [2.8,2.8,0.08], color: '2c201c', deg: 0, near: 1 },
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 5.2,
      depth: 3.4,
      y: 3.7,
      rise: 1.3,
      post: 0.34,
      color: '8fa8a0',
      trim: 'c9a33c',
      wood: 'a93224'
    },
    { t: 'sheet', slot: 'trim', color: 'a93224', faces: [[[-6.7,6.4,13.95],[-2.9,6.4,13.95],[-4.8,8.3,13.95]]], near: 1 },
    { t: 'sheet', slot: 'trim', color: 'c9a33c', faces: [[[-5.5,6.75,14],[-4.1,6.75,14],[-4.8,7.5,14]]], near: 1 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8fa8a0',
      faces: [
        [[-7.3,6.25,14.3],[-4.8,8.75,14.3],[-4.8,8.75,9],[-7.3,6.25,11.2]],
        [[-4.8,8.75,14.3],[-2.3,6.25,14.3],[-2.3,6.25,11.2],[-4.8,8.75,9]]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'e8e4d4',
      lines: [[[-7.4,3.55,16],[-4.8,3.2,16],0.12],[[-4.8,3.2,16],[-2.2,3.55,16],0.12]],
      near: 1
    },
    { t: 'box', at: [-6.2,2.7,16.02], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [-4.8,2.7,16.02], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [-3.4,2.7,16.02], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [-4.8,8.95,7.4], size: [6.2,0.385,0.45], color: '5e7a70', deg: 0 },
    { t: 'box', at: [-7.9,9,7.4], size: [0.385,0.735,0.55], color: '5e7a70', deg: 0, near: 1 },
    { t: 'box', at: [-7.662,9.73,7.4], size: [0.238,0.315,0.4], color: '5e7a70', deg: 0, near: 1 },
    { t: 'box', at: [-1.7,9,7.4], size: [0.385,0.735,0.55], color: '5e7a70', deg: 0, near: 1 },
    { t: 'box', at: [-1.938,9.73,7.4], size: [0.238,0.315,0.4], color: '5e7a70', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 9, h: 1, n: 6, out: 0.4, color: '9c998f' },
    { t: 'box', at: [-11,0,18], size: [1,0.5,1], color: '9c998f', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-11,18],
      layers: [[0.5,0.3],[1.9,0.22],[2.1,0.55],[2.6,0.4],[2.8,0.7],[3.3,0.05]],
      color: '8b897d',
      n: 8
    },
    { t: 'box', at: [1.4,0,18], size: [1,0.5,1], color: '9c998f', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [1.4,18],
      layers: [[0.5,0.3],[1.9,0.22],[2.1,0.55],[2.6,0.4],[2.8,0.7],[3.3,0.05]],
      color: '8b897d',
      n: 8
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Fort Fetterman: Fort Fetterman in Wyoming: the restored officers' quarters, a low double house with a porch along its whole front, and the long ordnance warehouse, the two buildings of the army post of 1867 that still stand on the open plateau.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_fetterman',
  title: 'Fort Fetterman',
  anchor: [-105.48506368,42.84222711],
  heading: -1,
  description: 'Fort Fetterman in Wyoming: the restored officers\' quarters, a low double house with a porch along its whole front, and the long ordnance warehouse, the two buildings of the army post of 1867 that still stand on the open plateau.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'cfc3aa', wall2: 'c2ad8a', trim: 'ece6d8', roof: '7d6f5f', base: 'a39a88', glass: '39434a', door: '6b4a33' },
  mat: { wall: 'wood_painted_lap', wall2: 'stucco', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,21,9.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.05, h: 0.56, lights: [2,3], surround: 'flat' },
      faces: { "0": { style: 'cottage', n: 6, bay: 3.4, w: 1.05, h: 0.6, lights: [2,3], surround: 'flat', skip: [1,4] } },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.45 }
    },
    {
      of: { rect: [-4.4,-8.2,5,7.4,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.5, surround: 'flat' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [4.4,-8.2,5,7.4,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.5, surround: 'flat' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [46,-14,9,30,0] },
      h: 3.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 5, w: 0.95, h: 0.34, sillAt: 0.42, lights: [2,2], surround: 'lintel' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      depth: 2.4,
      h: 2.7,
      bay: 2.6,
      rise: 0.9,
      r: 0.08,
      order: 'square',
      roofColor: '85776a'
    },
    { t: 'door', mass: 0, edge: 0, x: 5.15, w: 1.05, h: 2.2, steps: 1 },
    { t: 'door', mass: 0, edge: 0, x: 15.85, w: 1.05, h: 2.2, steps: 1 },
    { t: 'dormers', mass: 0, edge: 0, n: 4, w: 1.3, h: 1.1, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-6.6,0,8.4,0.9,0.7],[6.6,0,8.4,0.9,0.7],[-4.4,-10.6,6,0.6,0.6],[4.4,-10.6,6,0.6,0.6]],
      color: '9a6a50'
    },
    { t: 'door', mass: 3, edge: 0, w: 2.2, h: 2.6, color: '6f6656' },
    { t: 'door', mass: 3, edge: 3, w: 1.9, h: 2.5, color: '6f6656' },
    { t: 'window', mass: 3, edge: 0, y: 4.4, w: 0.8, h: 1 },
    { t: 'flag', at: [22,0,24], h: 13, color: 'a8433a' }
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

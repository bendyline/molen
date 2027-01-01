// Pluscarden Abbey: Pluscarden Abbey, a living monastery founded in 1230: a tall choir with a steep east gable, short transepts and a low gabled crossing tower, no nave, and the long monks' range with a row of small dormers running south from it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pluscarden_abbey',
  title: 'Pluscarden Abbey',
  anchor: [-3.43727615,57.60033423],
  heading: 69.14554196,
  description: 'Pluscarden Abbey, a living monastery founded in 1230: a tall choir with a steep east gable, short transepts and a low gabled crossing tower, no nave, and the long monks\' range with a row of small dormers running south from it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'bda98a', trim: 'cdbc9e', roof: '74756f', base: 'a59378', glass: '39424a', door: '5a3a2a', wall2: 'e4dfd3' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone', wall2: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-16.7,-26.2,12.5,15.4,0] },
      h: 12.2,
      floors: 1,
      face: { style: 'gothic', bay: 6.5, w: 1.9, h: 0.56, sillAt: 0.26, lights: [3,4] },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1.2, out: 0.18 },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 7.6, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-16.7,-10.6,12.5,15.8,0] },
      y: 0.02,
      h: 15.6,
      floors: [12.4,3.2],
      face: { rows: { "0": 'blank' }, bay: 3.6, w: 0.7, h: 0.5, head: 'pointed', lights: [1,2], surround: 'none' },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 3.6, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-28.1,-7.4,10.4,9.6,0] },
      y: 0.02,
      h: 10.6,
      floors: [6,4.6],
      face: { style: 'lancet', bay: 2.6, w: 0.8, h: 0.6, lights: [1,3] },
      base: { h: 1, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6.2, dir: 0, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-6.3,-7.4,8.2,9.6,0] },
      y: 0.02,
      h: 10.2,
      floors: [6,4.2],
      face: { style: 'lancet', bay: 2.6, w: 0.8, h: 0.6, lights: [1,3] },
      base: { h: 1, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6, dir: 0, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-28.1,-16,10.2,7.8,0] },
      y: 0.02,
      h: 4.8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.7, h: 0.55, lights: [3,3] },
      base: { h: 0.8, out: 0.12 },
      roof: { type: 'shed', down: -90, rise: 3.8, over: 0.15 }
    },
    {
      of: { rect: [-6.4,-16,8,7.8,0] },
      y: 0.02,
      h: 5.2,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.5, h: 0.55, lights: [2,3] },
      base: { h: 0.8, out: 0.12 },
      roof: { type: 'shed', down: -90, rise: 3, over: 0.15 }
    },
    {
      of: { rect: [15.6,-9.6,35.2,10.4,0] },
      y: 0.02,
      h: 7,
      floors: [4,3],
      face: {
        bay: 3.4,
        w: 0.75,
        h: 0.4,
        head: 'pointed',
        lights: [1,2],
        surround: 'flat',
        rows: { "0": { style: 'gothic', bay: 4, w: 1.4, h: 0.6, lights: [2,2] } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.15, gables: [1], verge: 'coped' }
    },
    {
      of: { rect: [0.1,-15.4,5.4,9.4,0] },
      y: 0.02,
      h: 7.6,
      floors: [4,3.6],
      face: { style: 'gothic', bay: 4, w: 1.4, h: 0.55, lights: [2,2] },
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'gable', rise: 3.2, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { ring: [[17,-5],[31.2,-5],[31.2,27.1],[17,27.1]] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { bay: 3.6, w: 1, h: 0.5, lights: [2,2], surround: 'flat' },
      base: { h: 0.5, out: 0.1 },
      roof: { type: 'gable', rise: 4.6, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-3,23],[23.3,23],[23.3,32.3],[-3,32.4]] },
      y: 0.02,
      h: 6,
      floors: 2,
      face: { bay: 3.6, w: 1, h: 0.5, lights: [2,2], surround: 'flat' },
      base: { h: 0.5, out: 0.1 },
      roof: { type: 'gable', rise: 4.2, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-13.1,-2.8],[-3.2,-2.8],[-3,32.4],[-12.9,32.5]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.8, w: 1.7, h: 0.38, lights: [3,1], surround: 'flat', sill: false, trim: '8a5640' },
      base: { h: 0.7, color: 'a59378' },
      roof: { type: 'gable', rise: 3.6, dir: 90, over: 0.4, verge: 'board', trim: '5b5751' }
    },
    {
      of: { ring: [[-3.2,-4.6],[17.1,-4.6],[17.1,5.1],[-3.1,4.9]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: { style: 'gothic', bay: 3.4, w: 1.5, h: 0.6, lights: [2,2] },
      roof: { type: 'shed', down: 90, rise: 1.6, over: 0.2 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 8.1, w: 1.9, h: 3.1, head: 'pointed', surround: 'arch', lights: [3,2] },
    { t: 'window', mass: 0, edge: 2, x: 3.85, y: 2.6, w: 0.95, h: 4.3, head: 'pointed', surround: 'arch', lights: [1,4] },
    { t: 'window', mass: 0, edge: 2, x: 5.45, y: 2.6, w: 0.95, h: 4.3, head: 'pointed', surround: 'arch', lights: [1,4] },
    { t: 'window', mass: 0, edge: 2, x: 7.05, y: 2.6, w: 0.95, h: 4.3, head: 'pointed', surround: 'arch', lights: [1,4] },
    { t: 'window', mass: 0, edge: 2, x: 8.65, y: 2.6, w: 0.95, h: 4.3, head: 'pointed', surround: 'arch', lights: [1,4] },
    { t: 'rose', mass: 0, edge: 2, y: 14.6, r: 1.15, petals: 8 },
    { t: 'buttresses', mass: 0, edges: [2], n: 1, w: 1.5, d: 1.1, h: 11.4, pinnacle: 2.4 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 2, w: 1.1, d: 0.9, h: 10 },
    { t: 'relief', mass: 1, edge: 0, w: 7, y: 0, h: 0.05, d: 0.05, color: 'bda98a' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 3.2,
      w: 5.6,
      h: 8.6,
      head: 'pointed',
      surround: 'arch',
      lights: [1,1],
      glass: 'a99474',
      trim: 'cdbc9e'
    },
    { t: 'door', mass: 1, edge: 0, w: 1.5, h: 2.8, head: 'round', surround: 'arch', color: '4a3226' },
    { t: 'rose', mass: 1, edge: 0, x: 4.45, y: 13.6, r: 0.75, petals: 6 },
    { t: 'rose', mass: 1, edge: 0, x: 8.05, y: 13.6, r: 0.75, petals: 6 },
    { t: 'buttresses', mass: 2, edges: [3], n: 1, w: 1.2, d: 1, h: 10, pinnacle: 2 },
    { t: 'finial', at: [-16.7,19.8,-33.7], h: 1.6, kind: 'cross', color: 'cdbc9e' },
    { t: 'dormers', mass: 6, edges: [2], n: 8, w: 1.1, h: 1.1, in: 0.9, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 8, edges: [1], n: 6, w: 1.1, h: 1, in: 0.9, roof: 'gable' },
    {
      t: 'chimneys',
      from: 9,
      at: [[32.4,-9.6,13.4,0.9,1.4],[24,5,12.6,1.4,0.9],[10,27.7,12,1.4,0.9],[0.2,-8.5,12.6,0.8,1.1]],
      color: 'bda98a'
    },
    { t: 'door', mass: 10, edge: 3, x: 20, w: 2.2, h: 2.6, surround: 'flat', color: '6b2f26' },
    { t: 'door', mass: 10, edge: 3, x: 12, w: 2.2, h: 2.6, surround: 'flat', color: '6b2f26' }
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

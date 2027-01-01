// St Bees Priory: St Bees Priory: a red sandstone priory church with a steep slate nave roof, a broad square crossing tower with three round headed openings a side, and a Norman west doorway of many round orders.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_bees_priory',
  title: 'St Bees Priory',
  anchor: [-3.5934572,54.4939],
  heading: 67,
  description: 'St Bees Priory: a red sandstone priory church with a steep slate nave roof, a broad square crossing tower with three round headed openings a side, and a Norman west doorway of many round orders.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  ground: false,
  bury: 1,
  tone: { wall: '9b6b58', trim: 'b78a72', roof: '5b5d63', base: '75534a', glass: '2f3a40', door: '4a342a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.4,13.75,9.4,28.5,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 0.7, h: 1.2, sillAt: 0.72 },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 49, over: 0.25, verge: 'coped', gableColor: '9b6b58' }
    },
    {
      of: { rect: [6.9,13.7,5.4,28.4,0] },
      h: 5.6,
      y: 0.02,
      face: { style: 'romanesque', bay: 4, w: 1.1, h: 2.3, sillAt: 0.4, head: 'round', surround: 'arch', trim: 'b78a72' },
      faces: { "3": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 30, over: 0.2 }
    },
    {
      of: { rect: [-5.95,13.7,1.8,28.4,0] },
      h: 5.6,
      y: 0.01,
      face: { style: 'romanesque', bay: 4, w: 0.8, h: 2.3, sillAt: 0.4, head: 'round', surround: 'arch', trim: 'b78a72' },
      faces: { "1": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 40, over: 0.2 }
    },
    {
      of: { rect: [-0.4,-4.9,23.6,8.6,0] },
      h: 9.2,
      y: 0.03,
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 3.6, sillAt: 0.3, head: 'round', surround: 'arch', trim: 'b78a72' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, over: 0.25, gables: [1,3], verge: 'coped', gableColor: '9b6b58' }
    },
    {
      of: { rect: [-0.65,-18.8,10.9,19.4,0] },
      h: 9.4,
      y: 0.04,
      face: { style: 'lancet', bay: 4, w: 1.3, h: 4.6, sillAt: 0.22, head: 'pointed', surround: 'arch', trim: 'b78a72' },
      faces: { "2": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, over: 0.2, verge: 'coped', gableColor: '9b6b58' }
    },
    {
      of: { rect: [-0.65,-4.9,9.6,9.6,0] },
      h: 22.5,
      y: 0.02,
      color: '976756',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.9, coping: 'b78a72' }
    }
  ],
  parts: [
    { t: 'bands', mass: 5, ys: [16.6,22.2], h: 0.3, out: 0.22, color: 'b78a72' },
    { t: 'window', mass: 5, edge: 0, u: 0.27, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 0, u: 0.5, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 0, u: 0.73, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 1, u: 0.27, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 1, u: 0.5, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 1, u: 0.73, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 2, u: 0.27, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 2, u: 0.5, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 2, u: 0.73, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 3, u: 0.27, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 3, u: 0.5, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'window', mass: 5, edge: 3, u: 0.73, y: 17.3, w: 1.15, h: 3.4, head: 'round', lights: [1,2], glass: '2a2624' },
    { t: 'buttresses', mass: 5, edges: [0,1,2,3], n: 2, w: 1, d: 0.3, h: 16.4 },
    {
      t: 'rods',
      lines: [[[-0.65,22.45,-4.9],[-0.65,25.25,-4.9],0.07],[[-1.25,24.55,-4.9],[0.05,24.55,-4.9],0.05]],
      color: '4a4640',
      slot: 'paint'
    },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 2.4, h: 3.9, head: 'round', steps: 1, surround: 'arch', color: '4a342a' },
    {
      t: 'rods',
      lines: [
        [[-1.9,2.7,28.34],[-1.83,3.16,28.34],0.17],
        [[-1.83,3.16,28.34],[-1.61,3.58,28.34],0.17],
        [[-1.61,3.58,28.34],[-1.28,3.91,28.34],0.17],
        [[-1.28,3.91,28.34],[-0.86,4.13,28.34],0.17],
        [[-0.86,4.13,28.34],[-0.4,4.2,28.34],0.17],
        [[-0.4,4.2,28.34],[0.06,4.13,28.34],0.17],
        [[0.06,4.13,28.34],[0.48,3.91,28.34],0.17],
        [[0.48,3.91,28.34],[0.81,3.58,28.34],0.17],
        [[0.81,3.58,28.34],[1.03,3.16,28.34],0.17],
        [[1.03,3.16,28.34],[1.1,2.7,28.34],0.17],
        [[-1.9,0,28.34],[-1.9,2.7,28.34],0.17],
        [[1.1,0,28.34],[1.1,2.7,28.34],0.17]
      ],
      color: 'b78a72',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-2.25,2.7,28.27],[-2.16,3.27,28.27],0.17],
        [[-2.16,3.27,28.27],[-1.9,3.79,28.27],0.17],
        [[-1.9,3.79,28.27],[-1.49,4.2,28.27],0.17],
        [[-1.49,4.2,28.27],[-0.97,4.46,28.27],0.17],
        [[-0.97,4.46,28.27],[-0.4,4.55,28.27],0.17],
        [[-0.4,4.55,28.27],[0.17,4.46,28.27],0.17],
        [[0.17,4.46,28.27],[0.69,4.2,28.27],0.17],
        [[0.69,4.2,28.27],[1.1,3.79,28.27],0.17],
        [[1.1,3.79,28.27],[1.36,3.27,28.27],0.17],
        [[1.36,3.27,28.27],[1.45,2.7,28.27],0.17],
        [[-2.25,0,28.27],[-2.25,2.7,28.27],0.17],
        [[1.4500000000000002,0,28.27],[1.4500000000000002,2.7,28.27],0.17]
      ],
      color: '84574a',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-2.6,2.7,28.2],[-2.49,3.38,28.2],0.17],
        [[-2.49,3.38,28.2],[-2.18,3.99,28.2],0.17],
        [[-2.18,3.99,28.2],[-1.69,4.48,28.2],0.17],
        [[-1.69,4.48,28.2],[-1.08,4.79,28.2],0.17],
        [[-1.08,4.79,28.2],[-0.4,4.9,28.2],0.17],
        [[-0.4,4.9,28.2],[0.28,4.79,28.2],0.17],
        [[0.28,4.79,28.2],[0.89,4.48,28.2],0.17],
        [[0.89,4.48,28.2],[1.38,3.99,28.2],0.17],
        [[1.38,3.99,28.2],[1.69,3.38,28.2],0.17],
        [[1.69,3.38,28.2],[1.8,2.7,28.2],0.17],
        [[-2.6,0,28.2],[-2.6,2.7,28.2],0.17],
        [[1.8000000000000003,0,28.2],[1.8000000000000003,2.7,28.2],0.17]
      ],
      color: 'a9785f',
      slot: 'paint',
      near: 1
    },
    { t: 'window', at: [-2.8,28.05], deg: 0, y: 6.6, w: 1.1, h: 2.6, head: 'round', lights: [1,3], surround: 'arch' },
    { t: 'window', at: [-0.4,28.05], deg: 0, y: 6.6, w: 1.1, h: 3.1, head: 'round', lights: [1,3], surround: 'arch' },
    { t: 'window', at: [2,28.05], deg: 0, y: 6.6, w: 1.1, h: 2.6, head: 'round', lights: [1,3], surround: 'arch' },
    { t: 'boxes', at: [[-4.85,0,28.3,0.9,9.4,0.7],[4.05,0,28.3,0.9,9.4,0.7]], color: '84574a' },
    { t: 'finial', at: [-0.4,27.9], y: 14.8, kind: 'cross', h: 1.3, color: 'b78a72' },
    {
      t: 'window',
      at: [-2.85,-28.55],
      deg: 180,
      y: 2.6,
      w: 1.5,
      h: 6.4,
      head: 'pointed',
      lights: [1,5],
      surround: 'arch'
    },
    {
      t: 'window',
      at: [1.5500000000000003,-28.55],
      deg: 180,
      y: 2.6,
      w: 1.5,
      h: 6.4,
      head: 'pointed',
      lights: [1,5],
      surround: 'arch'
    },
    { t: 'ivy', path: [[-6.2,-28.6],[-3.4,-28.6]], w: 2.6, h: 8.5, color: '3f5a2c', seed: 3 },
    { t: 'buttresses', mass: 1, edges: [1], bay: 4, w: 0.8, d: 0.7, h: 4.8 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

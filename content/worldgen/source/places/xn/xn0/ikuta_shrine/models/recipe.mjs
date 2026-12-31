// Ikuta Shrine: The worship hall of Ikuta Shrine in Kobe: vermilion posts and white walls under broad grey-green copper roofs, with a curved gable over the front steps, lower wings to both sides and the inner sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ikuta_shrine',
  title: 'Ikuta Shrine',
  anchor: [135.1905629,34.6945624],
  heading: 0.316367,
  description: 'The worship hall of Ikuta Shrine in Kobe: vermilion posts and white walls under broad grey-green copper roofs, with a curved gable over the front steps, lower wings to both sides and the inner sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e4d8', trim: 'b8422c', roof: '647d70', base: 'a7a297', glass: '2a221e', door: '4a2a20', gold: 'c9a24a' },
  mat: { wall: 'plaster_lime', roof: 'metal_copper', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,13.6,14,9,0] },
      y: 0.9,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.7 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 34, dir: 0, over: 1.9 }
    },
    {
      of: { rect: [-10,13.4,6,7.4,0] },
      y: 0.9,
      h: 3.2,
      face: { style: 'shoji', bay: 2, w: 1.4, h: 0.6 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, dir: 0, over: 1.2 }
    },
    {
      of: { rect: [10,13.4,6,7.4,0] },
      y: 0.9,
      h: 3.2,
      face: { style: 'shoji', bay: 2, w: 1.4, h: 0.6 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, dir: 0, over: 1.2 }
    },
    {
      of: { rect: [0,1,7,15,0] },
      y: 0.6,
      h: 3.4,
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.8 }
    },
    {
      of: { rect: [0,-13.5,9,9,0] },
      y: 0.9,
      h: 4.6,
      face: { style: 'shoji', bay: 2.2, w: 1.4, h: 0.6 },
      color: 'b8422c',
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 38, dir: 0, over: 1.6 }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,14.2], size: [27,0.9,10.6], color: 'a7a297', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, h: 0.9, w: 9, n: 5, out: 0.5 },
    { t: 'box', at: [0,0,20.6], size: [9,0.45,2.2], color: 'b0aba0', deg: 0 },
    { t: 'box', at: [0,0,22], size: [9.4,0.22,1], color: 'a7a297', deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8422c',
      at: [[-10.6,0.9,18.4,0.36,3.7,0.36,0],[-7.8,0.9,18.4,0.36,3.7,0.36,0],[-5,0.9,18.4,0.36,3.7,0.36,0],[-2.4,0.9,18.4,0.36,3.7,0.36,0],[2.4,0.9,18.4,0.36,3.7,0.36,0],[5,0.9,18.4,0.36,3.7,0.36,0],[7.8,0.9,18.4,0.36,3.7,0.36,0],[10.6,0.9,18.4,0.36,3.7,0.36,0],[0,4.3,18.4,22,0.35,0.3,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '647d70',
      faces: [
        [[-4.8,5.22,19.3],[-4,5.285,19.3],[-4,5.285,14.1],[-4.8,5.22,14.1]],
        [[-4,5.285,19.3],[-3.2,5.666,19.3],[-3.2,5.666,14.1],[-4,5.285,14.1]],
        [[-3.2,5.666,19.3],[-2.4,6.168,19.3],[-2.4,6.168,14.1],[-3.2,5.666,14.1]],
        [[-2.4,6.168,19.3],[-1.6,6.645,19.3],[-1.6,6.645,14.1],[-2.4,6.168,14.1]],
        [[-1.6,6.645,19.3],[-0.8,6.98,19.3],[-0.8,6.98,14.1],[-1.6,6.645,14.1]],
        [[-0.8,6.98,19.3],[0,7.1,19.3],[0,7.1,14.1],[-0.8,6.98,14.1]],
        [[0,7.1,19.3],[0.8,6.98,19.3],[0.8,6.98,14.1],[0,7.1,14.1]],
        [[0.8,6.98,19.3],[1.6,6.645,19.3],[1.6,6.645,14.1],[0.8,6.98,14.1]],
        [[1.6,6.645,19.3],[2.4,6.168,19.3],[2.4,6.168,14.1],[1.6,6.645,14.1]],
        [[2.4,6.168,19.3],[3.2,5.666,19.3],[3.2,5.666,14.1],[2.4,6.168,14.1]],
        [[3.2,5.666,19.3],[4,5.285,19.3],[4,5.285,14.1],[3.2,5.666,14.1]],
        [[4,5.285,19.3],[4.8,5.22,19.3],[4.8,5.22,14.1],[4,5.285,14.1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a2a24',
      faces: [
        [[-4.8,4.77,19.24],[-4,4.835,19.24],[-4,5.235,19.24],[-4.8,5.17,19.24]],
        [[-4,4.835,19.24],[-3.2,5.216,19.24],[-3.2,5.616,19.24],[-4,5.235,19.24]],
        [[-3.2,5.216,19.24],[-2.4,5.718,19.24],[-2.4,6.118,19.24],[-3.2,5.616,19.24]],
        [[-2.4,5.718,19.24],[-1.6,6.195,19.24],[-1.6,6.595,19.24],[-2.4,6.118,19.24]],
        [[-1.6,6.195,19.24],[-0.8,6.53,19.24],[-0.8,6.93,19.24],[-1.6,6.595,19.24]],
        [[-0.8,6.53,19.24],[0,6.65,19.24],[0,7.05,19.24],[-0.8,6.93,19.24]],
        [[0,6.65,19.24],[0.8,6.53,19.24],[0.8,6.93,19.24],[0,7.05,19.24]],
        [[0.8,6.53,19.24],[1.6,6.195,19.24],[1.6,6.595,19.24],[0.8,6.93,19.24]],
        [[1.6,6.195,19.24],[2.4,5.718,19.24],[2.4,6.118,19.24],[1.6,6.595,19.24]],
        [[2.4,5.718,19.24],[3.2,5.216,19.24],[3.2,5.616,19.24],[2.4,6.118,19.24]],
        [[3.2,5.216,19.24],[4,4.835,19.24],[4,5.235,19.24],[3.2,5.616,19.24]],
        [[4,4.835,19.24],[4.8,4.77,19.24],[4.8,5.17,19.24],[4,5.235,19.24]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b8422c',
      faces: [
        [[-4.8,4.65,19],[-4,4.65,19],[-4,5.185,19],[-4.8,5.12,19]],
        [[-4,4.65,19],[-3.2,4.65,19],[-3.2,5.566,19],[-4,5.185,19]],
        [[-3.2,4.65,19],[-2.4,4.65,19],[-2.4,6.068,19],[-3.2,5.566,19]],
        [[-2.4,4.65,19],[-1.6,4.65,19],[-1.6,6.545,19],[-2.4,6.068,19]],
        [[-1.6,4.65,19],[-0.8,4.65,19],[-0.8,6.88,19],[-1.6,6.545,19]],
        [[-0.8,4.65,19],[0,4.65,19],[0,7,19],[-0.8,6.88,19]],
        [[0,4.65,19],[0.8,4.65,19],[0.8,6.88,19],[0,7,19]],
        [[0.8,4.65,19],[1.6,4.65,19],[1.6,6.545,19],[0.8,6.88,19]],
        [[1.6,4.65,19],[2.4,4.65,19],[2.4,6.068,19],[1.6,6.545,19]],
        [[2.4,4.65,19],[3.2,4.65,19],[3.2,5.566,19],[2.4,6.068,19]],
        [[3.2,4.65,19],[4,4.65,19],[4,5.185,19],[3.2,5.566,19]],
        [[4,4.65,19],[4.8,4.65,19],[4.8,5.12,19],[4,5.185,19]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c9a24a',
      faces: [
        [[0.45,5.8,19.1],[0.364,6.065,19.1],[0.139,6.228,19.1],[-0.139,6.228,19.1],[-0.364,6.065,19.1],[-0.45,5.8,19.1],[-0.364,5.535,19.1],[-0.139,5.372,19.1],[0.139,5.372,19.1],[0.364,5.535,19.1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b8422c',
      faces: [
        [[-10.6,1.6,18.55],[-5,1.6,18.55],[-5,1.8,18.55],[-10.6,1.8,18.55]],
        [[5,1.6,18.55],[10.6,1.6,18.55],[10.6,1.8,18.55],[5,1.8,18.55]],
        [[-10.6,1.1,18.55],[-5,1.1,18.55],[-5,1.25,18.55],[-10.6,1.25,18.55]],
        [[5,1.1,18.55],[10.6,1.1,18.55],[10.6,1.25,18.55],[5,1.25,18.55]]
      ]
    },
    {
      t: 'turned',
      at: [-3.4,18.9],
      slot: 'trim',
      color: 'f1ead8',
      n: 8,
      layers: [[2.9,0.15],[3.2,0.42],[3.9,0.42],[4.2,0.15]]
    },
    {
      t: 'turned',
      at: [3.4,18.9],
      slot: 'trim',
      color: 'f1ead8',
      n: 8,
      layers: [[2.9,0.15],[3.2,0.42],[3.9,0.42],[4.2,0.15]]
    },
    { t: 'statue', at: [-6.5,22.5], h: 1.1, pedestal: [1,1.2], color: '6a6e66' },
    { t: 'statue', at: [6.5,22.5], h: 1.1, pedestal: [1,1.2], color: '6a6e66' },
    { t: 'finial', at: [-4.2,9.3,13.6], h: 1, kind: 'ball', color: 'c9a24a' },
    { t: 'finial', at: [4.2,9.3,13.6], h: 1, kind: 'ball', color: 'c9a24a' }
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

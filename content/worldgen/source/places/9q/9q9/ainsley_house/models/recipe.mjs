// Ainsley House: English cottage-style house in warm yellow stucco under a thick brown roof with rolled, thatch-like eaves, tall chimneys, striped awnings and a small upper bay over the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ainsley_house',
  title: 'Ainsley House',
  anchor: [-121.94361046,37.28874492],
  heading: 0,
  description: 'English cottage-style house in warm yellow stucco under a thick brown roof with rolled, thatch-like eaves, tall chimneys, striped awnings and a small upper bay over the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd8ae6c', trim: '8a5f43', roof: '745440', base: 'a88a66', glass: '2f3a3c', door: '5d3a26' },
  mat: { wall: 'stucco', roof: 'thatch', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0.10000000000000009,2.3,15.8,12.6,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 4, w: 1.5, h: 0.5, shutters: { color: '5e4230', kind: 'louvre' } },
      faces: { "0": 'blank' },
      roof: { type: 'hip', pitch: 40, over: 0.7 }
    },
    {
      of: { rect: [0.5,-5.65,5.2,7.300000000000001,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 1.2, shutters: { color: '5e4230', kind: 'louvre' } },
      roof: { type: 'hip', pitch: 40, over: 0.6 }
    },
    {
      of: { rect: [-9,4.4,2.8000000000000007,6.8,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.6, h: 0.55, shutters: { color: '5e4230', kind: 'louvre' } },
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { rect: [9.05,2.1,3.299999999999999,11.8,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.8, h: 0.55, shutters: { color: '5e4230', kind: 'louvre' } },
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.5, gableColor: 'd8ae6c' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'a58565',
      slot: 'roof',
      lines: [
        [[-8.55,5.42,9.3],[8.7,5.42,9.3],0.24],
        [[8.7,5.42,9.3],[8.7,5.42,-4.7],0.24],
        [[-8.55,5.42,9.3],[-8.55,5.42,-4.7],0.24],
        [[-8.55,5.42,-4.7],[8.7,5.42,-4.7],0.24]
      ]
    },
    { t: 'boxes', at: [[-5,3.35,8.64,2.3,1.45,0.06,0]], color: '3f6f64', slot: 'trim' },
    {
      t: 'boxes',
      at: [[-5.5600000000000005,3.45,8.69,1,1.25,0.06,0],[-4.4399999999999995,3.45,8.69,1,1.25,0.06,0]],
      color: '2f3a3c',
      slot: 'glass'
    },
    {
      t: 'boxes',
      at: [[-6.55,3.3,8.66,0.7,1.55,0.08,0],[-3.45,3.3,8.66,0.7,1.55,0.08,0]],
      color: '8a5f43',
      slot: 'trim'
    },
    { t: 'boxes', at: [[-5,0.8,8.64,2.6,1.5,0.06,0]], color: '2f3a3c', slot: 'glass' },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [[[-6.5,2.75,8.68],[-6.071428571428571,2.75,8.68],[-6.071428571428571,2.15,9.5],[-6.5,2.15,9.5]]]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[-6.071428571428571,2.75,8.68],[-5.642857142857143,2.75,8.68],[-5.642857142857143,2.15,9.5],[-6.071428571428571,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [
        [[-5.642857142857143,2.75,8.68],[-5.214285714285714,2.75,8.68],[-5.214285714285714,2.15,9.5],[-5.642857142857143,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[-5.214285714285714,2.75,8.68],[-4.785714285714286,2.75,8.68],[-4.785714285714286,2.15,9.5],[-5.214285714285714,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [
        [[-4.785714285714286,2.75,8.68],[-4.357142857142858,2.75,8.68],[-4.357142857142858,2.15,9.5],[-4.785714285714286,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[-4.357142857142858,2.75,8.68],[-3.9285714285714284,2.75,8.68],[-3.9285714285714284,2.15,9.5],[-4.357142857142858,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [[[-3.9285714285714284,2.75,8.68],[-3.5,2.75,8.68],[-3.5,2.15,9.5],[-3.9285714285714284,2.15,9.5]]]
    },
    { t: 'boxes', at: [[4.9,3.35,8.64,2.3,1.45,0.06,0]], color: '3f6f64', slot: 'trim' },
    {
      t: 'boxes',
      at: [[4.34,3.45,8.69,1,1.25,0.06,0],[5.460000000000001,3.45,8.69,1,1.25,0.06,0]],
      color: '2f3a3c',
      slot: 'glass'
    },
    {
      t: 'boxes',
      at: [[3.3500000000000005,3.3,8.66,0.7,1.55,0.08,0],[6.45,3.3,8.66,0.7,1.55,0.08,0]],
      color: '8a5f43',
      slot: 'trim'
    },
    { t: 'boxes', at: [[4.9,0.8,8.64,2.6,1.5,0.06,0]], color: '2f3a3c', slot: 'glass' },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [
        [[3.4000000000000004,2.75,8.68],[3.8285714285714287,2.75,8.68],[3.8285714285714287,2.15,9.5],[3.4000000000000004,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[3.8285714285714287,2.75,8.68],[4.257142857142857,2.75,8.68],[4.257142857142857,2.15,9.5],[3.8285714285714287,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [
        [[4.257142857142857,2.75,8.68],[4.685714285714286,2.75,8.68],[4.685714285714286,2.15,9.5],[4.257142857142857,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[4.685714285714286,2.75,8.68],[5.114285714285715,2.75,8.68],[5.114285714285715,2.15,9.5],[4.685714285714286,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [
        [[5.114285714285715,2.75,8.68],[5.542857142857143,2.75,8.68],[5.542857142857143,2.15,9.5],[5.114285714285715,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e2d0',
      faces: [
        [[5.542857142857143,2.75,8.68],[5.9714285714285715,2.75,8.68],[5.9714285714285715,2.15,9.5],[5.542857142857143,2.15,9.5]]
      ]
    },
    {
      t: 'sheet',
      color: '5f6f62',
      faces: [[[5.9714285714285715,2.75,8.68],[6.4,2.75,8.68],[6.4,2.15,9.5],[5.9714285714285715,2.15,9.5]]]
    },
    { t: 'bay', mass: 0, edge: 0, x: 8, w: 2.3, depth: 0.8, y: 3, h: 2.3, floors: 1, shape: 'cant', roof: 'flat' },
    { t: 'door', mass: 0, edge: 0, x: 8, w: 1.5, h: 2.3, head: 'round' },
    {
      t: 'sheet',
      color: '745440',
      faces: [
        [[-1.55,2.55,9.7],[1.75,2.55,9.7],[1.1,3.15,8.6],[-0.9,3.15,8.6]],
        [[-1.55,2.55,9.7],[-0.9,3.15,8.6],[-1.55,2.55,8.6]],
        [[1.75,2.55,9.7],[1.75,2.55,8.6],[1.1,3.15,8.6]]
      ]
    },
    {
      t: 'rods',
      color: '5d3a26',
      lines: [
        [[7.55,0,8.05],[7.55,3.5999999999999988,8.05],0.08],
        [[8.6,0,8.05],[8.6,4.8599999999999985,8.05],0.08],
        [[9.6,0,8.05],[9.6,4.740000000000001,8.05],0.08],
        [[10.55,0,8.05],[10.55,3.5999999999999996,8.05],0.08],
        [[7.45,3.2,8.08],[10.65,3.2,8.08],0.09]
      ]
    },
    { t: 'chimneys', at: [[-7.3,1.5,10.6,1,0.9],[8.2,1.5,10.6,1,0.9]], color: 'd8ae6c', pots: 2 }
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

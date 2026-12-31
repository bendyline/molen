// Calexico Carnegie Library: The Calexico Carnegie Library: a symmetrical buff stucco library on a raised basement under a low red tile hipped roof, with two groups of three tall windows either side of a pale stone doorcase with a pediment over wooden double doors, reached by a broad flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calexico_carnegie_library',
  title: 'Calexico Carnegie Library',
  anchor: [-115.49317763,32.66950331],
  heading: -90,
  description: 'The Calexico Carnegie Library: a symmetrical buff stucco library on a raised basement under a low red tile hipped roof, with two groups of three tall windows either side of a pale stone doorcase with a pediment over wooden double doors, reached by a broad flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.91,4.9],[9.44,5.4],[9.69,-5.4],[-9.91,-5.65]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b9a184', trim: 'd6ccb8', roof: '9a5c48', base: 'a89478', glass: '2c343c', door: '7a4a2c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 1,
      face: { style: 'classical', bay: 3.3, w: 1.1, h: 2.1, sillAt: 0.5, surround: 'none' },
      faces: { "2": 'blank' },
      base: { h: 0.45, out: 0.08, color: 'a89478' },
      cornice: 'eaves',
      corniceColor: 'd6ccb8',
      roof: { type: 'hip', pitch: 24, over: 0.65, color: '9a5c48', cap: 'a86a52' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 2.6500000000000004,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.300000000000001,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 5.950000000000001,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 13.65,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 15.3,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 16.950000000000003,
      y: 3.55,
      w: 1.05,
      h: 2.15,
      head: 'flat',
      surround: 'none',
      lights: [2,4],
      frame: '5a4a3c',
      trim: 'd6ccb8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 2.6500000000000004,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.300000000000001,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 5.950000000000001,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 13.65,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 15.3,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 16.950000000000003,
      y: 0.7,
      w: 1.05,
      h: 0.95,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '5a4a3c'
    },
    { t: 'door', mass: 0, edge: 2, x: 9.8, y: 1.45, w: 1.9, h: 2.9, color: '7a4a2c', steps: 0, surround: 'd6ccb8' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 9.8,
      y: 4.55,
      w: 1.9,
      h: 0.75,
      lights: [6,3],
      frame: 'e6e0d0',
      trim: 'd6ccb8',
      surround: 'flat'
    },
    { t: 'box', at: [-1.4500000000000002,1.45,-5.7], size: [0.42,3.95,0.24], color: 'd6ccb8' },
    { t: 'box', at: [1.25,1.45,-5.7], size: [0.42,3.95,0.24], color: 'd6ccb8' },
    { t: 'box', at: [-0.1,5.4,-5.72], size: [3.4,0.35,0.34], color: 'd6ccb8' },
    { t: 'sheet', color: 'd6ccb8', faces: [[[1.75,5.75,-5.9],[-1.95,5.75,-5.9],[-0.1,6.6,-5.9]]] },
    {
      t: 'rods',
      lines: [[[-1.95,5.75,-5.9],[-0.1,6.6,-5.9],0.1],[[1.75,5.75,-5.9],[-0.1,6.6,-5.9],0.1]],
      color: 'd6ccb8'
    },
    { t: 'box', at: [-0.1,0,-6.2], size: [3.4,1.45,1.2], color: 'b4aca0' },
    { t: 'box', at: [-0.1,0,-6.95], size: [2.9,1.26,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-7.2700000000000005], size: [2.9,1.0699999999999998,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-7.59], size: [2.9,0.8799999999999999,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-7.91], size: [2.9,0.69,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-8.23], size: [2.9,0.5,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-8.55], size: [2.9,0.30999999999999983,0.32], color: 'bcb4a6' },
    { t: 'box', at: [-0.1,0,-8.870000000000001], size: [2.9,0.11999999999999988,0.32], color: 'bcb4a6' },
    {
      t: 'rods',
      lines: [
        [[-1.6,2.4,-5.8],[-1.6,2.4,-6.8],0.04],
        [[-1.6,2.4,-6.8],[-1.6,1.1,-9],0.04],
        [[-1.6,1.45,-6.8],[-1.6,2.4,-6.8],0.04],
        [[-1.6,0,-9],[-1.6,1.1,-9],0.04]
      ],
      color: '3a3632'
    },
    {
      t: 'rods',
      lines: [
        [[1.4,2.4,-5.8],[1.4,2.4,-6.8],0.04],
        [[1.4,2.4,-6.8],[1.4,1.1,-9],0.04],
        [[1.4,1.45,-6.8],[1.4,2.4,-6.8],0.04],
        [[1.4,0,-9],[1.4,1.1,-9],0.04]
      ],
      color: '3a3632'
    },
    { t: 'box', at: [-8.4,2.9,-5.72], size: [0.34,0.55,0.3], color: '2a2622', near: 2 },
    { t: 'box', at: [-8.4,3.45,-5.72], size: [0.44,0.12,0.4], color: '2a2622', near: 2 },
    { t: 'box', at: [-2.45,2.9,-5.72], size: [0.34,0.55,0.3], color: '2a2622', near: 2 },
    { t: 'box', at: [-2.45,3.45,-5.72], size: [0.44,0.12,0.4], color: '2a2622', near: 2 },
    { t: 'box', at: [2.25,2.9,-5.72], size: [0.34,0.55,0.3], color: '2a2622', near: 2 },
    { t: 'box', at: [2.25,3.45,-5.72], size: [0.44,0.12,0.4], color: '2a2622', near: 2 },
    { t: 'box', at: [8.2,2.9,-5.72], size: [0.34,0.55,0.3], color: '2a2622', near: 2 },
    { t: 'box', at: [8.2,3.45,-5.72], size: [0.44,0.12,0.4], color: '2a2622', near: 2 },
    { t: 'rods', lines: [[[-4.8,0,-12.5],[-4.8,4.4,-12.5],0.09]], color: '2c2a28' },
    { t: 'box', at: [-4.8,4.4,-12.5], size: [0.5,0.65,0.5], color: '35322c' },
    { t: 'box', at: [-4.8,5.05,-12.5], size: [0.65,0.14,0.65], color: '2c2a28' },
    { t: 'rods', lines: [[[4.6,0,-12.5],[4.6,4.4,-12.5],0.09]], color: '2c2a28' },
    { t: 'box', at: [4.6,4.4,-12.5], size: [0.5,0.65,0.5], color: '35322c' },
    { t: 'box', at: [4.6,5.05,-12.5], size: [0.65,0.14,0.65], color: '2c2a28' },
    {
      t: 'rock',
      at: [-11,-12],
      w: 1.7,
      d: 1,
      h: 2.2,
      shape: [[0,1],[0.6,0.85],[1,0.55]],
      rough: 0.1,
      seed: 3,
      color: '8c8478'
    },
    { t: 'box', at: [-11,0.9,-12.55], size: [0.95,0.8,0.08], color: '4a3c2c' }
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

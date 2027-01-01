// Zhiben Hot Spring: The great resort hotel at Zhiben Hot Spring: a tall pink-brown block with rows of pale balconies on every floor, a massive square stair tower with a column of small windows, steep dark green gables on the roof and green-roofed entrance pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhiben_hot_spring',
  title: 'Zhiben Hot Spring',
  anchor: [121.01864227,22.69226712],
  heading: -7.4959,
  description: 'The great resort hotel at Zhiben Hot Spring: a tall pink-brown block with rows of pale balconies on every floor, a massive square stair tower with a column of small windows, steep dark green gables on the roof and green-roofed entrance pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a4705c', trim: 'd6c2ac', base: '8a5448', roof: '8a7a70', glass: '34404a', door: '4a3028' },
  mat: { wall: 'stucco', roof: 'membrane', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-19,-21.5,42,17,0] },
      h: 34.1,
      floors: 11,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [18.5,-21.5,33,19,0] },
      h: 37.2,
      floors: 12,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [22,-1,26,22,0] },
      h: 34.1,
      floors: 11,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [-25,-2.5,18,21,0] },
      h: 31,
      floors: 10,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [22,20,36,20,0] },
      h: 27.900000000000002,
      floors: 9,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [-3.5,-4.5,25,17,0] },
      h: 18.6,
      floors: 6,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.66, frame: '5a4a44' },
      base: { h: 0.8, color: '8a5448' },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6c2ac' },
      pilasters: { bay: 7.2, w: 0.9, d: 0.35, color: 'c49a80' }
    },
    {
      of: { rect: [0,19,10,10,0] },
      h: 41,
      floors: 13,
      color: 'b08266',
      face: { style: 'modern', n: 1, w: 1.5, h: 0.5 },
      cornice: 'band',
      corniceColor: 'd6c2ac',
      roof: { type: 'flat', parapet: 1, coping: 'd6c2ac' }
    },
    {
      of: { rect: [-30,-21.5,11,12,0] },
      y: 34.1,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 90, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' }
    },
    {
      of: { rect: [-12,-21.5,9,12,0] },
      y: 34.1,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 90, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' },
      near: 1
    },
    {
      of: { rect: [19,-21.5,13,14,0] },
      y: 37.2,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 90, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' }
    },
    {
      of: { rect: [22,-1,14,11,90] },
      y: 34.1,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 180, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' }
    },
    {
      of: { rect: [22,20,12,15,0] },
      y: 27.9,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 90, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' },
      near: 1
    },
    {
      of: { rect: [-25,-2.5,11,12,0] },
      y: 31,
      h: 2.6,
      floors: 1,
      face: { style: 'modern', n: 2, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      corniceColor: '3c6a58',
      roof: { type: 'gable', pitch: 45, over: 1, dir: 90, color: '3c6a58', cap: '2e5244', gableColor: 'c49a80' },
      near: 1
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      edges: [0],
      ys: [3.15,6.25,9.350000000000001,12.450000000000001,15.55,18.650000000000002,21.75,24.85,27.950000000000003,31.05],
      h: 0.9,
      out: 0.8,
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'bands',
      mass: 1,
      edges: [0,1],
      ys: [3.15,6.25,9.350000000000001,12.450000000000001,15.55,18.650000000000002,21.75,24.85,27.950000000000003,31.05,34.15],
      h: 0.9,
      out: 0.8,
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'bands',
      mass: 2,
      edges: [0,1],
      ys: [3.15,6.25,9.350000000000001,12.450000000000001,15.55,18.650000000000002,21.75,24.85,27.950000000000003,31.05],
      h: 0.9,
      out: 0.8,
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'bands',
      mass: 3,
      edges: [0,1],
      ys: [3.15,6.25,9.350000000000001,12.450000000000001,15.55,18.650000000000002,21.75,24.85,27.950000000000003],
      h: 0.9,
      out: 0.8,
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'bands',
      mass: 4,
      edges: [0,1],
      ys: [3.15,6.25,9.350000000000001,12.450000000000001,15.55,18.650000000000002,21.75,24.85],
      h: 0.9,
      out: 0.8,
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-21,0,14,0.5,4.6,0.5],[-21,0,24,0.5,4.6,0.5],[-15,0,14,0.5,4.6,0.5],[-15,0,24,0.5,4.6,0.5],[-9,0,14,0.5,4.6,0.5],[-9,0,24,0.5,4.6,0.5]],
      color: 'd6c2ac',
      near: 1
    },
    {
      t: 'sheet',
      color: '3c6a58',
      near: 1,
      faces: [
        [[-23,4.6,25],[-7,4.6,25],[-9,9.5,19],[-21,9.5,19]],
        [[-21,9.5,19],[-9,9.5,19],[-7,4.6,13],[-23,4.6,13]],
        [[-23,4.6,25],[-21,9.5,19],[-23,4.6,13]],
        [[-7,4.6,13],[-9,9.5,19],[-7,4.6,25]]
      ]
    },
    { t: 'sheet', color: '5a3a6a', near: 1, faces: [[[-22,4.62,25.05],[-8,4.62,25.05],[-15,10.6,24.6]]] },
    { t: 'box', at: [0,26,24.14], size: [1.1,10,0.14], color: '34548a', near: 2 }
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

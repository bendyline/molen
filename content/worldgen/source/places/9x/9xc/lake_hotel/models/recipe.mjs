// Lake Hotel: Lakeside hotel of 1891 in Yellowstone in its Colonial Revival dress of 1904: long yellow clapboard wings under a brown shingle roof with three tall white-columned porticoes toward the water, and a flat-roofed east wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lake_hotel',
  title: 'Lake Hotel',
  anchor: [-110.39986356,44.54985726],
  heading: 10.305,
  description: 'Lakeside hotel of 1891 in Yellowstone in its Colonial Revival dress of 1904: long yellow clapboard wings under a brown shingle roof with three tall white-columned porticoes toward the water, and a flat-roofed east wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -114.6,
    z: -42,
    step: 10,
    nx: 24,
    h: [-1.2,-0.8,-0.3,-0.1,0.1,0.3,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.3,0.2,0.2,0.2,0.1,0,-0.1,-1.3,-0.9,-0.5,-0.2,0.1,0.2,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.2,-1.3,-0.9,-0.6,-0.3,0,0,0.1,0.2,0.2,0.3,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.1,0,-0.1,-0.1,-0.1,-0.3,-0.3,-1.2,-1,-0.7,-0.4,-0.2,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0,-0.2,-0.3,-0.3,-0.3,-0.4,-0.5,-1.2,-1,-0.7,-0.4,-0.3,-0.2,-0.1,0,0,0,0.1,0,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.4,-0.4,-0.5,-0.5,-0.6,-1.3,-1,-0.8,-0.5,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.4,-0.5,-0.6,-0.6,-0.6,-0.7,-1.4,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-0.9,-0.9,-0.9,-1.5,-1.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.6,-0.6,-0.8,-0.8,-0.9,-0.9,-0.8,-0.9,-0.9,-0.8,-1.6,-1.2,-1,-0.9,-0.9,-0.9,-0.7,-0.5,-0.4,-0.6,-0.6,-0.7,-0.8,-0.9,-0.8,-0.7,-0.8,-0.7,-0.7,-0.6,-0.6,-0.7,-0.7,-0.8,-1.9,-1.5,-1.2,-1.1,-1.1,-1.1,-1,-0.8,-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.4,-0.5,-0.5,-0.7,-1.2]
  }
};

const design = {
  front: 25,
  tone: {
    wall: 'dca944',
    trim: 'f4f1ea',
    roof: '8f7c6c',
    roof2: 'a39a8e',
    base: 'a49c8c',
    glass: '3a444c',
    door: '5c4632',
    gold: 'c9a94b'
  },
  mat: { wall: 'wood_painted_lap', trim: 'wood_plain', roof: 'shingle_cedar', roof2: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-36,3.2,102,14.4,-7] },
      h: 11,
      floors: [4,3.5,3.5],
      face: { bay: 3.7, w: 1.25, h: 0.54, lights: [2,2], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 45, dir: -7, over: 0.7, maxGable: 20 }
    },
    {
      of: { rect: [-80.402,15.955,14.7,14.8,-7] },
      y: 9.7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: 'f4f1ea',
      cornice: 'classical',
      corniceColor: 'f4f1ea',
      roof: { type: 'gable', pitch: 46, dir: -97, over: 0.8, maxGable: 20, gableColor: 'dca944' }
    },
    {
      of: { rect: [-33.652,12.22,14.6,18.9,-7] },
      y: 9.7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: 'f4f1ea',
      cornice: 'classical',
      corniceColor: 'f4f1ea',
      roof: { type: 'gable', pitch: 46, dir: -97, over: 0.8, maxGable: 20, gableColor: 'dca944' }
    },
    {
      of: { rect: [7.757,3.945,13.2,12.2,-7] },
      y: 9.7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: 'f4f1ea',
      cornice: 'classical',
      corniceColor: 'f4f1ea',
      roof: { type: 'gable', pitch: 46, dir: -97, over: 0.8, maxGable: 20, gableColor: 'dca944' }
    },
    {
      of: { rect: [-80.475,15.36,14,8.4,-7] },
      h: 9.8,
      floors: [3.9,3,3],
      face: {
        bay: 4.4,
        w: 1.25,
        h: 0.54,
        lights: [2,2],
        surround: 'flat',
        n: 3,
        rows: { "0": { w: 2.8, h: 0.62, lights: [4,2] } }
      },
      base: { h: 0.5 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-33.67,12.072,13.9,11.6,-7] },
      h: 9.8,
      floors: [3.9,3,3],
      face: {
        bay: 4.4,
        w: 1.25,
        h: 0.54,
        lights: [2,2],
        surround: 'flat',
        n: 3,
        rows: { "0": { w: 2.8, h: 0.62, lights: [4,2] } }
      },
      base: { h: 0.5 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.647,3.052,12.5,6.4,-7] },
      h: 9.8,
      floors: [3.9,3,3],
      face: {
        bay: 3.9,
        w: 1.25,
        h: 0.54,
        lights: [2,2],
        surround: 'flat',
        n: 3,
        rows: { "0": { w: 2.4, h: 0.62, lights: [3,2] } }
      },
      base: { h: 0.5 },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[14.6,2.3],[109.6,-0.9],[109.2,-14.9],[16.3,-11],[9,-10.4],[9,0]] },
      h: 13.8,
      floors: 4,
      face: { bay: 3.8, w: 1.25, h: 0.52, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      courses: [3],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', coping: 'f4f1ea' }
    },
    {
      of: { ring: [[28,1.2],[72,-0.3],[71.6,-12.9],[27.6,-11]] },
      y: 13.8,
      h: 1.7,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: {
        ring: [[-67.6,13],[-64.8,31],[-61.8,35.7],[-59.3,37.2],[-53.4,36.5],[-49.3,33],[-51.3,19.5],[-40.1,17.9],[-41,9.8]]
      },
      h: 4.4,
      floors: 1,
      face: { bay: 2.9, w: 2.2, h: 0.6, sillAt: 0.2, lights: [3,2], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3, slot: 'roof2', coping: 'f4f1ea' }
    },
    {
      of: { ring: [[-25,21.6],[-7.2,19.8],[-8.6,7.5],[-26.6,9.6]] },
      y: 3.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: 'f4f1ea',
      cornice: 'classical',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: {
        ring: [[-93.8,-32.5],[-97.2,-31.9],[-95.8,-21.9],[-104.9,-20.7],[-103.7,-11.9],[-106.6,-11.1],[-104.6,4.9],[-107.1,5.4],[-109.5,9.7],[-109,18.7],[-104.6,22.5],[-87.5,19.4],[-85,1.5],[-78.6,0],[-85.5,-36.8],[-94.6,-35.6]]
      },
      h: 5,
      floors: 1,
      face: { bay: 3.6, w: 2, h: 0.52, sillAt: 0.24, lights: [3,2], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3, slot: 'roof2', coping: 'f4f1ea' }
    },
    {
      of: { rect: [-56.6,-7,11,12,-7] },
      h: 8.2,
      floors: [4,4],
      face: { bay: 3.7, w: 1.25, h: 0.54, lights: [2,2], surround: 'flat' },
      roof: { type: 'gable', pitch: 42, dir: -97, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[-86.142,0,23.36,0.85,9.8,0.85,-7],[-81.819,0,22.829,0.85,9.8,0.85,-7],[-77.364,0,22.282,0.85,9.8,0.85,-7],[-73.041,0,21.751,0.85,9.8,0.85,-7]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[-78.348,13.6,23.249],[-78.434,14.04,23.26],[-78.682,14.413,23.29],[-79.052,14.662,23.336],[-79.489,14.75,23.389],[-79.926,14.662,23.443],[-80.296,14.413,23.488],[-80.544,14.04,23.519],[-80.63,13.6,23.529]]
      ]
    },
    {
      near: 3,
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[-83.98,0.1,23.094,4.233333333333333,0.9,0.12,-7],[-79.591,0.1,22.556,4.233333333333333,0.9,0.12,-7],[-75.202,0.1,22.017,4.233333333333333,0.9,0.12,-7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[-39.093,0,21.654,0.85,9.8,0.85,-7],[-34.802,0,21.127,0.85,9.8,0.85,-7],[-30.381,0,20.584,0.85,9.8,0.85,-7],[-26.09,0,20.057,0.85,9.8,0.85,-7]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[-31.348,13.6,21.549],[-31.434,14.04,21.56],[-31.682,14.413,21.59],[-32.052,14.662,21.636],[-32.489,14.75,21.689],[-32.926,14.662,21.743],[-33.296,14.413,21.788],[-33.544,14.04,21.819],[-33.63,13.6,21.829]]
      ]
    },
    {
      near: 3,
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[-36.947,0.1,21.39,4.2,0.9,0.12,-7],[-32.591,0.1,20.856,4.2,0.9,0.12,-7],[-28.236,0.1,20.321,4.2,0.9,0.12,-7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[2.602,0,9.969,0.85,9.8,0.85,-7],[6.434,0,9.498,0.85,9.8,0.85,-7],[10.383,0,9.013,0.85,9.8,0.85,-7],[14.215,0,8.543,0.85,9.8,0.85,-7]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[9.652,13.6,9.949],[9.566,14.04,9.96],[9.318,14.413,9.99],[8.948,14.662,10.036],[8.511,14.75,10.089],[8.074,14.662,10.143],[7.704,14.413,10.188],[7.456,14.04,10.219],[7.37,13.6,10.229]]
      ]
    },
    {
      near: 3,
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[4.518,0.1,9.733,3.733333333333333,0.9,0.12,-7],[8.409,0.1,9.256,3.733333333333333,0.9,0.12,-7],[12.299,0.1,8.778,3.733333333333333,0.9,0.12,-7]]
    },
    { near: 1, t: 'dormers', mass: 0, edges: [0,2], n: 7, w: 2.1, h: 1.7, in: 2.6, roof: 'gable' },
    { t: 'chimneys', color: '8f5a45', at: [[-58.202,2.903,21,1.4,1,-7],[-10.559,-2.946,21,1.4,1,-7]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f4f1ea',
      at: [[-23.6,0,20.5,0.6,3.8,0.6,-7],[-17.6,0,19.9,0.6,3.8,0.6,-7],[-12.4,0,19.4,0.6,3.8,0.6,-7],[-8.4,0,19,0.6,3.8,0.6,-7]]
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

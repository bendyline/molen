// Presbyterian Church in Basking Ridge: Presbyterian Church in Basking Ridge, New Jersey: a red brick Greek Revival church of 1839 with four white Doric columns, a wide pediment with a round window, and a square white belfry under a small gilded dome, with later brick parish wings behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presbyterian_church_in_basking_ridge',
  title: 'Presbyterian Church in Basking Ridge',
  anchor: [-74.5493211,40.7068452],
  heading: 350,
  description: 'Presbyterian Church in Basking Ridge, New Jersey: a red brick Greek Revival church of 1839 with four white Doric columns, a wide pediment with a round window, and a square white belfry under a small gilded dome, with later brick parish wings behind it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13,
    z: -49.7,
    step: 6,
    nx: 11,
    h: [-1.8,-1.9,-1.9,-2.1,-2.3,-2.4,-2.5,-2.7,-2.9,-3.1,-3.4,-1.6,-1.6,-1.6,-1.8,-1.9,-2.1,-2.2,-2.4,-2.6,-2.7,-3,-1.3,-1.3,-1.3,-1.4,-1.6,-1.7,-1.9,-2.1,-2.3,-2.5,-2.8,-1.1,-1,-1,-1.1,-1.3,-1.4,-1.6,-1.8,-2,-2.2,-2.5,-0.9,-0.6,-0.7,-0.8,-1,-1.2,-1.3,-1.6,-1.8,-2,-2.4,-0.7,-0.4,-0.5,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.9,-2.3,-0.5,-0.2,-0.2,-0.3,-0.4,-0.6,-0.9,-1.1,-1.4,-1.8,-2.3,-0.3,-0.1,0,0,-0.2,-0.4,-0.7,-1,-1.3,-1.8,-2.3,-0.1,0,0,0,-0.2,-0.4,-0.6,-0.9,-1.3,-1.8,-2.3,0,0,0,0,-0.2,-0.4,-0.7,-0.9,-1.3,-1.7,-2.2,0.1,0,0,-0.1,-0.3,-0.4,-0.7,-0.9,-1.2,-1.6,-2,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.9,-1.1,-1.4,-1.8,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.6,-0.8,-1,-1.2,-1.5,0.3,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1,-1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c5a44', trim: 'f3f2ec', roof: '5f5d5c', base: 'a59c8f', glass: '3f4950', door: 'a5672f', gold: 'd0a03a' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.85,-0.7,14.5,31.4,0] },
      h: 8.3,
      floors: 1,
      face: { style: 'georgian', bay: 5.4, w: 1.9, h: 0.62, lights: [4,8], surround: 'flat', n: 5, sillAt: 0.16 },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.35, gableColor: 'f3f2ec' }
    },
    {
      of: { ring: [[-8,-16.2],[6.6,-16.2],[6.6,-20.4],[3.3,-23.6],[-3.3,-23.9]] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.2, h: 0.54, lights: [3,4], surround: 'flat' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: { rect: [18.9,-18.7,22.6,13.9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.54, lights: [3,4], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.3, gableColor: 'f3f2ec' }
    },
    {
      of: { rect: [19.5,-32.6,14.2,24.9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.54, lights: [3,4], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.3, gableColor: 'f3f2ec' }
    },
    {
      of: { rect: [32.4,-14.8,11.5,11.4,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.54, lights: [3,4], surround: 'flat' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.3, gableColor: 'f3f2ec' }
    },
    {
      of: { rect: [-0.85,9.6,5,5.2,0] },
      y: 9.6,
      h: 3.3,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      y: 0.95,
      w: 14.3,
      h: 7.45,
      depth: 3.3,
      n: 4,
      cols: 4,
      r: 0.46,
      order: 'doric',
      entab: 1.75,
      ped: 3.6,
      back: 1.5,
      rows: 1,
      steps: 5,
      tympanum: 'f3f2ec',
      roofColor: '5f5d5c',
      stepColor: 'a59c8f'
    },
    { t: 'rose', mass: 0, edge: 0, near: 9, r: 1 },
    { t: 'door', mass: 0, edge: 0, x: 3.9, y: 0.95, w: 1.5, h: 3.2, surround: 'flat', hood: true },
    { t: 'door', mass: 0, edge: 0, x: 10.6, y: 0.95, w: 1.5, h: 3.2, surround: 'flat', hood: true },
    { t: 'window', mass: 0, edge: 0, y: 2.2, w: 1.5, h: 3.9, lights: [4,8] },
    { t: 'turned', at: [-0.85,0], n: 16, slot: 'trim', color: 'f3f2ec', layers: [[0,0.01],[0.01,0.01]], near: 9 },
    {
      t: 'tower',
      at: [-0.85,9.6],
      w: 3.35,
      y: 12.8,
      h: 4.3,
      stages: 1,
      slot: 'trim',
      faces: [null],
      belfry: { n: 1, bay: 99, w: 1.3, h: 0.66, head: 'flat', lights: [1,8], surround: 'flat', sillAt: 0.16 },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'dome',
      at: [-0.85,9.6],
      y: 17.1,
      r: 1.3,
      drum: 0.3,
      rise: 1.25,
      wins: 0,
      ribs: 0,
      slot: 'trim',
      dome: 'd0a03a',
      finial: 'ball',
      finialH: 0.9
    },
    { t: 'finial', at: [-0.85,19.2,9.6], h: 1.9, kind: 'vane', color: '4a4a48' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3f2ec',
      faces: [
        [[-0.23,10.05,18.66],[-0.28,10.29,18.66],[-0.41,10.49,18.66],[-0.61,10.62,18.66],[-0.85,10.67,18.66],[-1.09,10.62,18.66],[-1.29,10.49,18.66],[-1.42,10.29,18.66],[-1.47,10.05,18.66],[-1.42,9.81,18.66],[-1.29,9.61,18.66],[-1.09,9.48,18.66],[-0.85,9.43,18.66],[-0.61,9.48,18.66],[-0.41,9.61,18.66],[-0.28,9.81,18.66]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3f4950',
      faces: [
        [[-0.39,10.05,18.74],[-0.43,10.23,18.74],[-0.52,10.38,18.74],[-0.67,10.47,18.74],[-0.85,10.51,18.74],[-1.03,10.47,18.74],[-1.18,10.38,18.74],[-1.27,10.23,18.74],[-1.31,10.05,18.74],[-1.27,9.87,18.74],[-1.18,9.72,18.74],[-1.03,9.63,18.74],[-0.85,9.59,18.74],[-0.67,9.63,18.74],[-0.52,9.72,18.74],[-0.43,9.87,18.74]]
      ]
    },
    { t: 'portico', mass: 4, edge: 0, w: 5, h: 3.4, depth: 1.8, n: 2, cols: 2, r: 0.16, y: 0.3, order: 'doric', ped: 1 },
    { t: 'door', mass: 4, edge: 0, y: 0.3, w: 1.6, h: 2.4 },
    { t: 'chimneys', at: [[12.6,-18.7,11.4,1.2,0.9]] }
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

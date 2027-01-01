// The Tribunal, Glastonbury: The Tribunal on Glastonbury High Street, a late medieval stone townhouse in the row: a narrow two storey front with a four centred door and carved panels, a band of eight tall stone mullioned lights, a small canted oriel above, two upper windows and a plain parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_tribunal_glastonbury',
  title: 'The Tribunal, Glastonbury',
  anchor: [-2.71713333,51.14766111],
  heading: 56,
  description: 'The Tribunal on Glastonbury High Street, a late medieval stone townhouse in the row: a narrow two storey front with a four centred door and carved panels, a band of eight tall stone mullioned lights, a small canted oriel above, two upper windows and a plain parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  stack: false,
  ground: false,
  tone: {
    wall: 'b3aa93',
    wall2: 'b9b09a',
    trim: 'c4bca6',
    roof: '8a5647',
    roof2: '8a5647',
    base: '8f8773',
    glass: '323a3e',
    door: '2e2a26'
  },
  mat: { wall: 'stone_limestone', wall2: 'stucco', roof: 'tile_flat', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[0.33,4.98],[3.3,-3.1],[-6.09,-6.55],[-9.06,1.53]] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      base: { h: 0.55, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.65, coping: 'c4bca6' }
    },
    {
      of: { ring: [[-1.38,3.82],[1.25,-3.32],[-5.8,-5.9],[-8.42,1.23]] },
      y: 7.6,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: -69.8, pitch: 38, over: 0.15, slot: 'roof', color: '8a5647', verge: 'coped' }
    },
    {
      of: { ring: [[-2.07,11.56],[0.34,5.01],[-9.07,1.55],[-11.47,8.1]] },
      h: 8.6,
      floors: [3.2,2.7,2.7],
      slot: 'wall2',
      color: 'bfae8c',
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.1,
        h: 0.55,
        sillAt: 0.25,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'e6e3da',
        trim: 'd8d2c0'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: -69.8, pitch: 34, over: 0.2, color: '5f5f62' }
    },
    {
      of: {
        ring: [[-2.09,11.57],[-6.4,23.3],[-17.2,19.2],[-14.3,12.6],[-19.4,11.1],[-46.7,5.4],[-45.5,-2.1],[-42.9,-1.6],[-41.9,-7.4],[-11.3,-1.5],[-9.9,-6],[-9.08,1.52],[-11.48,8.12]]
      },
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      color: 'a89f8c',
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.1,
        h: 0.55,
        sillAt: 0.25,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'e6e3da',
        trim: 'd8d2c0'
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.3, color: '6d6a66' }
    }
  ],
  parts: [
    { t: 'door', at: [0.74,3.96], deg: -69.8, w: 1.25, h: 2.45, head: 'tudor', surround: 'arch', color: '2e2a26' },
    { t: 'box', at: [0.77,2.62,3.94], size: [1.85,0.95,0.1], color: 'c4bca6', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [0.7,2.72,4.36], size: [0.74,0.72,0.07], color: '968d78', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [0.99,2.72,3.56], size: [0.72,0.72,0.07], color: '968d78', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [0.76,2.82,4.38], size: [0.3,0.52,0.08], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [1.06,2.92,3.58], size: [0.32,0.34,0.08], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    {
      t: 'window',
      at: [1.18,2.76],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [1.43,2.07],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [1.68,1.38],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [1.93,0.7],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [2.21,-0.06],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [2.47,-0.75],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [2.72,-1.43],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [2.97,-2.12],
      deg: -69.8,
      y: 1.5,
      w: 0.5,
      h: 1.85,
      head: 'tudor',
      surround: 'none',
      lights: [1,4],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    { t: 'box', at: [2.19,1.3,0.27], size: [6.16,0.18,0.26], color: 'c4bca6', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [2.17,3.42,0.26], size: [6.16,0.16,0.22], color: 'c4bca6', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [1.09,1.48,3.11], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [1.34,1.48,2.43], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [1.59,1.48,1.74], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [1.85,1.48,1.06], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [2.13,1.48,0.3], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [2.38,1.48,-0.39], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [2.63,1.48,-1.08], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [2.88,1.48,-1.76], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [3.13,1.48,-2.45], size: [0.17,1.94,0.14], color: 'c4bca6', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'box', at: [1.89,3.72,0.97], size: [8.64,0.2,0.2], color: 'c4bca6', deg: -69.8, slot: 'trim' },
    { t: 'box', at: [1.91,7.28,0.98], size: [8.64,0.22,0.26], color: 'c4bca6', deg: -69.8, slot: 'trim' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3aa93',
      faces: [
        [[1.12,3.92,2.82],[1.86,3.92,2.56],[1.86,7.25,2.56],[1.12,7.25,2.82]],
        [[1.86,3.92,2.56],[2.55,3.92,0.68],[2.55,7.25,0.68],[1.86,7.25,2.56]],
        [[2.55,3.92,0.68],[2.16,3.92,0],[2.16,7.25,0],[2.55,7.25,0.68]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c4bca6',
      faces: [
        [[2.16,7.25,0],[2.55,7.25,0.68],[1.86,7.25,2.56],[1.12,7.25,2.82]],
        [[1.12,3.92,2.82],[1.86,3.92,2.56],[2.55,3.92,0.68],[2.16,3.92,0]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[1.12,3.9499999999999997,2.82],[1.86,3.9499999999999997,2.56],0.07],
        [[1.86,3.9499999999999997,2.56],[2.55,3.9499999999999997,0.68],0.07],
        [[2.55,3.9499999999999997,0.68],[2.16,3.9499999999999997,0],0.07]
      ],
      color: 'c4bca6',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[1.12,5.13,2.82],[1.86,5.13,2.56],0.1],
        [[1.86,5.13,2.56],[2.55,5.13,0.68],0.1],
        [[2.55,5.13,0.68],[2.16,5.13,0],0.1]
      ],
      color: 'c4bca6',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[1.12,7.1499999999999995,2.82],[1.86,7.1499999999999995,2.56],0.12000000000000001],
        [[1.86,7.1499999999999995,2.56],[2.55,7.1499999999999995,0.68],0.12000000000000001],
        [[2.55,7.1499999999999995,0.68],[2.16,7.1499999999999995,0],0.12000000000000001]
      ],
      color: 'c4bca6',
      slot: 'trim'
    },
    {
      t: 'window',
      at: [2.23,1.63],
      deg: -69.85,
      head: 'flat',
      surround: 'none',
      frame: 'c4bca6',
      trim: 'c4bca6',
      y: 5.3,
      w: 1.85,
      h: 1.7,
      lights: [4,3]
    },
    {
      t: 'window',
      at: [1.5,2.72],
      deg: -19.36,
      head: 'flat',
      surround: 'none',
      frame: 'c4bca6',
      trim: 'c4bca6',
      y: 5.3,
      w: 0.55,
      h: 1.7,
      lights: [1,3]
    },
    {
      t: 'window',
      at: [2.38,0.33],
      deg: -119.84,
      head: 'flat',
      surround: 'none',
      frame: 'c4bca6',
      trim: 'c4bca6',
      y: 5.3,
      w: 0.55,
      h: 1.7,
      lights: [1,3]
    },
    { t: 'sheet', slot: 'trim', color: '968d78', faces: [[[1.28,3.92,2.45],[2.04,3.92,0.39],[1.66,3.5,1.42]]] },
    {
      t: 'window',
      at: [0.7,4.05],
      deg: -69.8,
      y: 5.15,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    {
      t: 'window',
      at: [2.72,-1.44],
      deg: -69.8,
      y: 5.15,
      w: 1.15,
      h: 1.6,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'c4bca6',
      trim: 'c4bca6'
    },
    { t: 'box', at: [1.15,0.9,2.91], size: [0.45,0.6,0.08], color: '23262a', deg: -69.8, slot: 'trim', near: 2 },
    { t: 'chimneys', at: [[-4.63,2.52,11.2,0.9,0.7,-69.8],[0.27,-3.57,11.4,0.9,0.7,-69.8]], color: '96503e' }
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

// The Inn at Little Washington: The inn in a converted village garage: a cream-green clapboard house with a white two-storey veranda hung with flags, a dark roof and a small gabled balcony at the top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_inn_at_little_washington',
  title: 'The Inn at Little Washington',
  anchor: [-78.15958081,38.71377393],
  heading: -78.366,
  description: 'The inn in a converted village garage: a cream-green clapboard house with a white two-storey veranda hung with flags, a dark roof and a small gabled balcony at the top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6d4b4', trim: 'f1efe6', roof: '55585e', base: '9a5a48', glass: '33383a', door: '33453a' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [0,2.2,17,11.6,0] },
      h: 7.4,
      floors: [3.9,3.5],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.62,
        trim: 'ecebe4',
        frame: 'ecebe4',
        rows: { "0": { w: 2.2, h: 0.68, lights: [4,3] } }
      },
      cornice: 'classical',
      corniceColor: 'ecebe4',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { rect: [-12.9,1,8.8,13,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 0.95, trim: 'ecebe4', frame: 'ecebe4' },
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      roof: { type: 'gable', pitch: 32, over: 0.35 }
    },
    {
      of: { rect: [12.9,1,8.8,13,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 0.95, trim: 'ecebe4', frame: 'ecebe4' },
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      roof: { type: 'gable', pitch: 32, over: 0.35 }
    },
    {
      of: { rect: [0,-1.3,5,4.4,0] },
      y: 7.9,
      h: 2.9,
      floors: 1,
      face: { style: 'georgian', bay: 1.4, w: 0.8, h: 0.6, trim: 'ecebe4', frame: 'ecebe4' },
      base: false,
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.45 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      at: [[-8.134,0,-6.35,0.22,3.3299999999999996,0.22,0],[-4.8804,0,-6.35,0.22,3.3299999999999996,0.22,0],[-1.6267999999999994,0,-6.35,0.22,3.3299999999999996,0.22,0],[1.6267999999999994,0,-6.35,0.22,3.3299999999999996,0.22,0],[4.880400000000002,0,-6.35,0.22,3.3299999999999996,0.22,0],[8.134000000000004,0,-6.35,0.22,3.3299999999999996,0.22,0],[0,3.3099999999999996,-5.05,16.6,0.24,2.9,0],[-8.134,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[-4.8804,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[-1.6267999999999994,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[1.6267999999999994,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[4.880400000000002,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[8.134000000000004,3.55,-6.35,0.22,3.3299999999999996,0.22,0],[0,6.859999999999999,-5.05,16.6,0.24,2.9,0]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'ecebe4',
      lines: [[[-8.134,4.1,-6.38],[8.134,4.1,-6.38],0.06],[[-8.134,4.55,-6.38],[8.134,4.55,-6.38],0.06]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '55585e',
      faces: [[[-8.3,8,-3.6],[-8.3,7.1,-6.85],[8.3,7.1,-6.85],[8.3,8,-3.6]]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'ecebe4',
      lines: [
        [[-8.2,3.6,-6.4],[-7.049999999999999,4.55,-6.4],0.04],
        [[-8.2,4.55,-6.4],[-7.049999999999999,3.6,-6.4],0.04],
        [[-7.029999999999999,3.6,-6.4],[-5.879999999999999,4.55,-6.4],0.04],
        [[-7.029999999999999,4.55,-6.4],[-5.879999999999999,3.6,-6.4],0.04],
        [[-5.859999999999999,3.6,-6.4],[-4.709999999999999,4.55,-6.4],0.04],
        [[-5.859999999999999,4.55,-6.4],[-4.709999999999999,3.6,-6.4],0.04],
        [[-4.6899999999999995,3.6,-6.4],[-3.5399999999999996,4.55,-6.4],0.04],
        [[-4.6899999999999995,4.55,-6.4],[-3.5399999999999996,3.6,-6.4],0.04],
        [[-3.5199999999999996,3.6,-6.4],[-2.3699999999999997,4.55,-6.4],0.04],
        [[-3.5199999999999996,4.55,-6.4],[-2.3699999999999997,3.6,-6.4],0.04],
        [[-2.3499999999999996,3.6,-6.4],[-1.1999999999999997,4.55,-6.4],0.04],
        [[-2.3499999999999996,4.55,-6.4],[-1.1999999999999997,3.6,-6.4],0.04],
        [[-1.1799999999999997,3.6,-6.4],[-0.029999999999999805,4.55,-6.4],0.04],
        [[-1.1799999999999997,4.55,-6.4],[-0.029999999999999805,3.6,-6.4],0.04],
        [[-0.009999999999999787,3.6,-6.4],[1.1400000000000001,4.55,-6.4],0.04],
        [[-0.009999999999999787,4.55,-6.4],[1.1400000000000001,3.6,-6.4],0.04],
        [[1.1600000000000001,3.6,-6.4],[2.31,4.55,-6.4],0.04],
        [[1.1600000000000001,4.55,-6.4],[2.31,3.6,-6.4],0.04],
        [[2.33,3.6,-6.4],[3.48,4.55,-6.4],0.04],
        [[2.33,4.55,-6.4],[3.48,3.6,-6.4],0.04],
        [[3.5,3.6,-6.4],[4.65,4.55,-6.4],0.04],
        [[3.5,4.55,-6.4],[4.65,3.6,-6.4],0.04],
        [[4.67,3.6,-6.4],[5.82,4.55,-6.4],0.04],
        [[4.67,4.55,-6.4],[5.82,3.6,-6.4],0.04],
        [[5.84,3.6,-6.4],[6.99,4.55,-6.4],0.04],
        [[5.84,4.55,-6.4],[6.99,3.6,-6.4],0.04],
        [[7.01,3.6,-6.4],[8.16,4.55,-6.4],0.04],
        [[7.01,4.55,-6.4],[8.16,3.6,-6.4],0.04]
      ]
    },
    { t: 'balcony', mass: 3, edge: 2, w: 3, depth: 0.7, y: 0.45 },
    { t: 'door', mass: 0, edge: 2, w: 1.3, h: 2.6, steps: 1, hood: 'pediment', color: '33453a' },
    { t: 'boxes', slot: 'trim', color: 'b03038', at: [[-4.6,3,-7.35,0.9,1.25,0.08]] },
    { t: 'boxes', slot: 'trim', color: '2d4f9c', at: [[-1.6,3,-7.35,0.9,1.25,0.08]] },
    { t: 'boxes', slot: 'trim', color: '2d4f9c', at: [[1.6,3,-7.35,0.9,1.25,0.08]] },
    { t: 'boxes', slot: 'trim', color: 'b8343c', at: [[4.4,3,-7.35,0.9,1.25,0.08]] },
    {
      t: 'rods',
      color: 'ecebe4',
      lines: [
        [[-5.05,2.6,-6.45],[-5.05,4.35,-7.35],0.05],
        [[-2.0500000000000003,2.6,-6.45],[-2.0500000000000003,4.35,-7.35],0.05],
        [[1.1500000000000001,2.6,-6.45],[1.1500000000000001,4.35,-7.35],0.05],
        [[3.95,2.6,-6.45],[3.95,4.35,-7.35],0.05]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '4f6b3c',
      at: [[-7.2,0,-7.1,0.75,1.7,0.75],[-5,0,-7.1,0.75,1.7,0.75],[5,0,-7.1,0.75,1.7,0.75],[7.2,0,-7.1,0.75,1.7,0.75]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'a8455c',
      at: [[-5.6,4.62,-6.55,1.5,0.35,0.35],[-2.4,4.62,-6.55,1.5,0.35,0.35],[2.4,4.62,-6.55,1.5,0.35,0.35],[5.6,4.62,-6.55,1.5,0.35,0.35]]
    },
    { t: 'chimneys', at: [[-6.6,4,11.4,0.8,0.8],[6.6,4,11.4,0.8,0.8]] }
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

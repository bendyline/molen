// Drossinis Museum: The Drossinis Museum in Kifisia: a two storey cream-yellow house with a red tile eave, green shutters and a porch of stone piers and arches carrying an iron-railed balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drossinis_museum',
  title: 'Drossinis Museum',
  anchor: [23.81191249,38.07119612],
  heading: -80.538,
  description: 'The Drossinis Museum in Kifisia: a two storey cream-yellow house with a red tile eave, green shutters and a porch of stone piers and arches carrying an iron-railed balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.01,-5.6],[-7.01,5.83],[6.1,5.8],[6.09,-5.65]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6bc82', trim: 'ece7da', roof: 'a0563e', base: 'cbbd9c', glass: '2e3a36', door: '2f5240' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1.05,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        shutters: { color: '2f5a42', kind: 'louvre', w: 0.5 }
      },
      faces: { "0": 'blank' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'eaves',
      corniceColor: '8d4534',
      roof: { type: 'hip', pitch: 22, over: 0.45 }
    },
    { of: { rect: [-8.11,-2.1999999999999997,2.1799999999999997,6.8,0] }, h: 3.5, hidden: true }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.55], h: 0.2, d: 0.05, color: '8d4534' },
    {
      t: 'arcade',
      mass: 1,
      edges: [0,2,3],
      depth: 0,
      thick: 0.45,
      h: 3.5,
      bay: 3.2,
      w: 2.3,
      open: 2.9,
      head: 'round',
      color: 'd5d0c3',
      roof: 0
    },
    {
      t: 'boxes',
      color: 'd5d0c3',
      at: [[-8.11,3.5,-2.2,2.45,0.35,7.05,0],[-9.15,3.85,-5.45,0.5,1.2,0.5,0],[-9.15,3.85,-2.2,0.55,2.4,0.55,0],[-9.15,3.85,1.05,0.5,1.2,0.5,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: '2c2b2b',
      lines: [
        [[-9.2,4.85,-5.3],[-9.2,4.85,-2.45],0.045],
        [[-9.2,4.03,-5.3],[-9.2,4.03,-2.45],0.035],
        [[-9.2,3.85,-5.3],[-9.2,4.93,-5.3],0.022],
        [[-9.2,3.85,-4.983333333333333],[-9.2,4.93,-4.983333333333333],0.022],
        [[-9.2,3.85,-4.666666666666666],[-9.2,4.93,-4.666666666666666],0.022],
        [[-9.2,3.85,-4.35],[-9.2,4.93,-4.35],0.022],
        [[-9.2,3.85,-4.033333333333333],[-9.2,4.93,-4.033333333333333],0.022],
        [[-9.2,3.85,-3.716666666666667],[-9.2,4.93,-3.716666666666667],0.022],
        [[-9.2,3.85,-3.4000000000000004],[-9.2,4.93,-3.4000000000000004],0.022],
        [[-9.2,3.85,-3.0833333333333335],[-9.2,4.93,-3.0833333333333335],0.022],
        [[-9.2,3.85,-2.7666666666666666],[-9.2,4.93,-2.7666666666666666],0.022],
        [[-9.2,3.85,-2.45],[-9.2,4.93,-2.45],0.022]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '2c2b2b',
      lines: [
        [[-9.2,4.85,-1.95],[-9.2,4.85,0.8499999999999999],0.045],
        [[-9.2,4.03,-1.95],[-9.2,4.03,0.8499999999999999],0.035],
        [[-9.2,3.85,-1.95],[-9.2,4.93,-1.95],0.022],
        [[-9.2,3.85,-1.6388888888888888],[-9.2,4.93,-1.6388888888888888],0.022],
        [[-9.2,3.85,-1.3277777777777777],[-9.2,4.93,-1.3277777777777777],0.022],
        [[-9.2,3.85,-1.0166666666666668],[-9.2,4.93,-1.0166666666666668],0.022],
        [[-9.2,3.85,-0.7055555555555555],[-9.2,4.93,-0.7055555555555555],0.022],
        [[-9.2,3.85,-0.3944444444444444],[-9.2,4.93,-0.3944444444444444],0.022],
        [[-9.2,3.85,-0.0833333333333337],[-9.2,4.93,-0.0833333333333337],0.022],
        [[-9.2,3.85,0.22777777777777763],[-9.2,4.93,0.22777777777777763],0.022],
        [[-9.2,3.85,0.538888888888889],[-9.2,4.93,0.538888888888889],0.022],
        [[-9.2,3.85,0.8499999999999999],[-9.2,4.93,0.8499999999999999],0.022]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '2c2b2b',
      lines: [
        [[-9.1,4.85,-5.55],[-7.05,4.85,-5.55],0.045],
        [[-9.1,4.03,-5.55],[-7.05,4.03,-5.55],0.035],
        [[-9.1,3.85,-5.55],[-9.1,4.93,-5.55],0.022],
        [[-8.758333333333333,3.85,-5.55],[-8.758333333333333,4.93,-5.55],0.022],
        [[-8.416666666666666,3.85,-5.55],[-8.416666666666666,4.93,-5.55],0.022],
        [[-8.075,3.85,-5.55],[-8.075,4.93,-5.55],0.022],
        [[-7.733333333333333,3.85,-5.55],[-7.733333333333333,4.93,-5.55],0.022],
        [[-7.391666666666667,3.85,-5.55],[-7.391666666666667,4.93,-5.55],0.022],
        [[-7.05,3.85,-5.55],[-7.05,4.93,-5.55],0.022]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '2c2b2b',
      lines: [
        [[-9.1,4.85,1.15],[-7.05,4.85,1.15],0.045],
        [[-9.1,4.03,1.15],[-7.05,4.03,1.15],0.035],
        [[-9.1,3.85,1.15],[-9.1,4.93,1.15],0.022],
        [[-8.758333333333333,3.85,1.15],[-8.758333333333333,4.93,1.15],0.022],
        [[-8.416666666666666,3.85,1.15],[-8.416666666666666,4.93,1.15],0.022],
        [[-8.075,3.85,1.15],[-8.075,4.93,1.15],0.022],
        [[-7.733333333333333,3.85,1.15],[-7.733333333333333,4.93,1.15],0.022],
        [[-7.391666666666667,3.85,1.15],[-7.391666666666667,4.93,1.15],0.022],
        [[-7.05,3.85,1.15],[-7.05,4.93,1.15],0.022]
      ]
    },
    { t: 'door', head: 'flat', at: [-7.03,-2.3], deg: -90, y: 3.85, w: 1.2, h: 2.5, color: '2f5240', surround: true },
    { t: 'door', head: 'flat', at: [-7.03,-2.3], deg: -90, w: 1.4, h: 2.7, color: '3d2a20' },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,-4.5],
      deg: -90,
      y: 0.95,
      w: 0.95,
      h: 1.9,
      lights: [2,3],
      shutters: { color: '2f5a42', w: 0.42 }
    },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,-0.1],
      deg: -90,
      y: 0.95,
      w: 0.95,
      h: 1.9,
      lights: [2,3],
      shutters: { color: '2f5a42', w: 0.42 }
    },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,-4.6],
      deg: -90,
      y: 4.5,
      w: 0.9,
      h: 1.7,
      lights: [2,3],
      shutters: { color: '2f5a42', w: 0.4 }
    },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,0.05],
      deg: -90,
      y: 4.5,
      w: 0.9,
      h: 1.7,
      lights: [2,3],
      shutters: { color: '2f5a42', w: 0.4 }
    },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,3.5],
      deg: -90,
      y: 0.95,
      w: 1.15,
      h: 1.9,
      surround: 'flat',
      lights: [2,3],
      shutters: '2f5a42'
    },
    {
      t: 'window',
      head: 'flat',
      at: [-7.02,3.5],
      deg: -90,
      y: 4.45,
      w: 1.15,
      h: 1.9,
      surround: 'flat',
      lights: [2,3],
      shutters: '2f5a42'
    },
    { t: 'rods', color: 'dddddd', lines: [[[-9.2,3.9,-2.2],[-10.4,7.4,-2.2],0.04]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6fb5',
      faces: [[[-10.4,7.4,-2.2],[-10.05,6.4,-2.2],[-10.05,6.3,-1],[-10.4,7.3,-1]]]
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

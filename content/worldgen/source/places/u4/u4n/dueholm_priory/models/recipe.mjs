// Dueholm Priory: Dueholm Priory in Nykøbing Mors: a long whitewashed medieval range under a very tall red tile roof, with a row of tall round-headed niches with small windows, a green door up a few steps and square green windows beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dueholm_priory',
  title: 'Dueholm Priory',
  anchor: [8.8528535,56.7945905],
  heading: 0.399854,
  description: 'Dueholm Priory in Nykøbing Mors: a long whitewashed medieval range under a very tall red tile roof, with a row of tall round-headed niches with small windows, a green door up a few steps and square green windows beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-15.97,4.61],[15.97,4.62],[15.98,-4.61],[-15.98,-4.63]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8e6de', trim: 'e8e6de', roof: 'a85a40', base: 'b8b4a8', glass: '2f3a3a', door: '39483a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: [2,4.2],
      face: {
        bay: 3.6,
        w: 1.05,
        h: 1.55,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'none',
        frame: '3f4a3c',
        rows: { "0": { bay: 3.6, w: 0.8, h: 0.55, sillAt: 0.25, head: 'segment' } }
      },
      faces: { "0": 'blank' },
      base: { h: 0.4 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'halfhip', pitch: 50, dir: 0, over: 0.3, gableColor: 'e8e6de' }
    }
  ],
  parts: [
    {
      t: 'window',
      near: 1,
      at: [-14.9,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-15.52,2.2,4.66],[-15.52,4.55,4.66],0.09],
        [[-14.28,2.2,4.66],[-14.28,4.55,4.66],0.09],
        [[-15.52,4.55,4.66],[-15.437,4.86,4.66],0.09],
        [[-15.437,4.86,4.66],[-15.21,5.087,4.66],0.09],
        [[-15.21,5.087,4.66],[-14.9,5.17,4.66],0.09],
        [[-14.9,5.17,4.66],[-14.59,5.087,4.66],0.09],
        [[-14.59,5.087,4.66],[-14.363,4.86,4.66],0.09],
        [[-14.363,4.86,4.66],[-14.28,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-13.28,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-13.9,2.2,4.66],[-13.9,4.55,4.66],0.09],
        [[-12.66,2.2,4.66],[-12.66,4.55,4.66],0.09],
        [[-13.9,4.55,4.66],[-13.817,4.86,4.66],0.09],
        [[-13.817,4.86,4.66],[-13.59,5.087,4.66],0.09],
        [[-13.59,5.087,4.66],[-13.28,5.17,4.66],0.09],
        [[-13.28,5.17,4.66],[-12.97,5.087,4.66],0.09],
        [[-12.97,5.087,4.66],[-12.743,4.86,4.66],0.09],
        [[-12.743,4.86,4.66],[-12.66,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-11.66,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-12.28,2.2,4.66],[-12.28,4.55,4.66],0.09],
        [[-11.04,2.2,4.66],[-11.04,4.55,4.66],0.09],
        [[-12.28,4.55,4.66],[-12.197,4.86,4.66],0.09],
        [[-12.197,4.86,4.66],[-11.97,5.087,4.66],0.09],
        [[-11.97,5.087,4.66],[-11.66,5.17,4.66],0.09],
        [[-11.66,5.17,4.66],[-11.35,5.087,4.66],0.09],
        [[-11.35,5.087,4.66],[-11.123,4.86,4.66],0.09],
        [[-11.123,4.86,4.66],[-11.04,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-10.04,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-10.66,2.2,4.66],[-10.66,4.55,4.66],0.09],
        [[-9.42,2.2,4.66],[-9.42,4.55,4.66],0.09],
        [[-10.66,4.55,4.66],[-10.577,4.86,4.66],0.09],
        [[-10.577,4.86,4.66],[-10.35,5.087,4.66],0.09],
        [[-10.35,5.087,4.66],[-10.04,5.17,4.66],0.09],
        [[-10.04,5.17,4.66],[-9.73,5.087,4.66],0.09],
        [[-9.73,5.087,4.66],[-9.503,4.86,4.66],0.09],
        [[-9.503,4.86,4.66],[-9.42,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-8.42,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-9.04,2.2,4.66],[-9.04,4.55,4.66],0.09],
        [[-7.8,2.2,4.66],[-7.8,4.55,4.66],0.09],
        [[-9.04,4.55,4.66],[-8.957,4.86,4.66],0.09],
        [[-8.957,4.86,4.66],[-8.73,5.087,4.66],0.09],
        [[-8.73,5.087,4.66],[-8.42,5.17,4.66],0.09],
        [[-8.42,5.17,4.66],[-8.11,5.087,4.66],0.09],
        [[-8.11,5.087,4.66],[-7.883,4.86,4.66],0.09],
        [[-7.883,4.86,4.66],[-7.8,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-6.8,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-7.42,2.2,4.66],[-7.42,4.55,4.66],0.09],
        [[-6.18,2.2,4.66],[-6.18,4.55,4.66],0.09],
        [[-7.42,4.55,4.66],[-7.337,4.86,4.66],0.09],
        [[-7.337,4.86,4.66],[-7.11,5.087,4.66],0.09],
        [[-7.11,5.087,4.66],[-6.8,5.17,4.66],0.09],
        [[-6.8,5.17,4.66],[-6.49,5.087,4.66],0.09],
        [[-6.49,5.087,4.66],[-6.263,4.86,4.66],0.09],
        [[-6.263,4.86,4.66],[-6.18,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-5.18,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-5.8,2.2,4.66],[-5.8,4.55,4.66],0.09],
        [[-4.56,2.2,4.66],[-4.56,4.55,4.66],0.09],
        [[-5.8,4.55,4.66],[-5.717,4.86,4.66],0.09],
        [[-5.717,4.86,4.66],[-5.49,5.087,4.66],0.09],
        [[-5.49,5.087,4.66],[-5.18,5.17,4.66],0.09],
        [[-5.18,5.17,4.66],[-4.87,5.087,4.66],0.09],
        [[-4.87,5.087,4.66],[-4.643,4.86,4.66],0.09],
        [[-4.643,4.86,4.66],[-4.56,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-3.56,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-4.18,2.2,4.66],[-4.18,4.55,4.66],0.09],
        [[-2.94,2.2,4.66],[-2.94,4.55,4.66],0.09],
        [[-4.18,4.55,4.66],[-4.097,4.86,4.66],0.09],
        [[-4.097,4.86,4.66],[-3.87,5.087,4.66],0.09],
        [[-3.87,5.087,4.66],[-3.56,5.17,4.66],0.09],
        [[-3.56,5.17,4.66],[-3.25,5.087,4.66],0.09],
        [[-3.25,5.087,4.66],[-3.023,4.86,4.66],0.09],
        [[-3.023,4.86,4.66],[-2.94,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-1.94,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-2.56,2.2,4.66],[-2.56,4.55,4.66],0.09],
        [[-1.32,2.2,4.66],[-1.32,4.55,4.66],0.09],
        [[-2.56,4.55,4.66],[-2.477,4.86,4.66],0.09],
        [[-2.477,4.86,4.66],[-2.25,5.087,4.66],0.09],
        [[-2.25,5.087,4.66],[-1.94,5.17,4.66],0.09],
        [[-1.94,5.17,4.66],[-1.63,5.087,4.66],0.09],
        [[-1.63,5.087,4.66],[-1.403,4.86,4.66],0.09],
        [[-1.403,4.86,4.66],[-1.32,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-0.32,4.66],
      y: 2.9,
      w: 0.5,
      h: 1.3,
      head: 'round',
      surround: 'none',
      lights: [1,2],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'rods',
      near: 1,
      color: 'bdbab0',
      lines: [
        [[-0.94,2.2,4.66],[-0.94,4.55,4.66],0.09],
        [[0.3,2.2,4.66],[0.3,4.55,4.66],0.09],
        [[-0.94,4.55,4.66],[-0.857,4.86,4.66],0.09],
        [[-0.857,4.86,4.66],[-0.63,5.087,4.66],0.09],
        [[-0.63,5.087,4.66],[-0.32,5.17,4.66],0.09],
        [[-0.32,5.17,4.66],[-0.01,5.087,4.66],0.09],
        [[-0.01,5.087,4.66],[0.217,4.86,4.66],0.09],
        [[0.217,4.86,4.66],[0.3,4.55,4.66],0.09]
      ]
    },
    {
      t: 'window',
      near: 1,
      at: [-13.5,4.66],
      y: 0.55,
      w: 0.8,
      h: 0.75,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'window',
      near: 1,
      at: [-10,4.66],
      y: 0.55,
      w: 0.8,
      h: 0.75,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'window',
      near: 1,
      at: [-6.5,4.66],
      y: 0.55,
      w: 0.8,
      h: 0.75,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'window',
      near: 1,
      at: [-3,4.66],
      y: 0.55,
      w: 0.8,
      h: 0.75,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    { t: 'door', mass: 0, edge: 0, x: 17.5, y: 1.5, w: 1.25, h: 2.5, color: '39483a', head: 'flat' },
    { t: 'steps', mass: 0, edge: 0, x: 17.5, n: 7, w: 1.8, h: 1.5, out: 1.6 },
    { t: 'window', at: [3.9,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    { t: 'window', at: [6,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    { t: 'window', at: [8.1,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    { t: 'window', at: [10.2,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    { t: 'window', at: [12.3,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    { t: 'window', at: [14.4,4.66], y: 2.8, w: 1.05, h: 1.55, head: 'flat', lights: [2,3], frame: '3f4a3c', deg: 0 },
    {
      t: 'window',
      near: 1,
      at: [5,4.66],
      y: 0.5,
      w: 0.8,
      h: 0.8,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'window',
      near: 1,
      at: [9.2,4.66],
      y: 0.5,
      w: 0.8,
      h: 0.8,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    {
      t: 'window',
      near: 1,
      at: [13.4,4.66],
      y: 0.5,
      w: 0.8,
      h: 0.8,
      head: 'segment',
      lights: [2,1],
      frame: '3f4a3c',
      deg: 0
    },
    { t: 'chimneys', at: [[5,0,13,0.8,0.8]], color: 'e8e6de' },
    { t: 'wall', path: [[-16.5,10.5],[-1.2,10.5]], h: 1.6, thick: 0.4, color: 'e8e6de', slot: 'wall' },
    { t: 'wall', path: [[4.2,10.5],[16.5,10.5]], h: 1.6, thick: 0.4, color: 'e8e6de', slot: 'wall' },
    {
      t: 'rods',
      near: 1,
      color: '2c2e2c',
      lines: [
        [[-1,0,10.5],[-1,1.45,10.5],0.03],
        [[-0.64,0,10.5],[-0.64,1.45,10.5],0.03],
        [[-0.28,0,10.5],[-0.28,1.45,10.5],0.03],
        [[0.08,0,10.5],[0.08,1.45,10.5],0.03],
        [[0.44,0,10.5],[0.44,1.45,10.5],0.03],
        [[0.8,0,10.5],[0.8,1.45,10.5],0.03],
        [[1.16,0,10.5],[1.16,1.45,10.5],0.03],
        [[1.52,0,10.5],[1.52,1.45,10.5],0.03],
        [[1.88,0,10.5],[1.88,1.45,10.5],0.03],
        [[2.24,0,10.5],[2.24,1.45,10.5],0.03],
        [[2.6,0,10.5],[2.6,1.45,10.5],0.03],
        [[2.96,0,10.5],[2.96,1.45,10.5],0.03],
        [[3.32,0,10.5],[3.32,1.45,10.5],0.03],
        [[3.68,0,10.5],[3.68,1.45,10.5],0.03],
        [[4.04,0,10.5],[4.04,1.45,10.5],0.03],
        [[-1.2,1.3,10.5],[4.2,1.3,10.5],0.04]
      ]
    },
    { t: 'rods', color: 'd8d8d4', near: 1, lines: [[[-7,0,8],[-7,10,8],0.07],[[7,0,8],[7,10,8],0.07]] }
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

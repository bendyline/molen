// Mount Gay Rum: The visitor centre of the Mount Gay rum company beside Spring Garden Highway in Bridgetown: white two-storey buildings with red hipped roofs behind a low white and red wall, and a big red board with the yellow island of Barbados.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_gay_rum',
  title: 'Mount Gay Rum',
  anchor: [-59.6266485,13.1122554],
  heading: 0,
  description: 'The visitor centre of the Mount Gay rum company beside Spring Garden Highway in Bridgetown: white two-storey buildings with red hipped roofs behind a low white and red wall, and a big red board with the yellow island of Barbados.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'e9e8ea',
    wall2: 'e4e1dc',
    trim: 'f1f0ee',
    roof: 'a5353a',
    base: 'd8d5d0',
    glass: '55616e',
    door: '8f2b2e',
    metal: 'a03034'
  },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', base: 'stucco', roof: 'metal_painted', door: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [9.2,-1.6,12,17,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.5,
        h: 0.5,
        lights: [4,3],
        surround: 'flat',
        frame: 'e8ebee',
        shutters: { color: '7f95a5', kind: 'louvre' }
      },
      base: { h: 0.5, out: 0.05 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [-7,-4.6,21,10,0] },
      h: 6.3,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.3, w: 1.4, h: 0.48, lights: [4,3], surround: 'flat', frame: 'e8ebee' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, over: 0.7 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 3, w: 1.5, h: 2.5, hood: true },
    { t: 'door', mass: 1, edge: 0, x: 4, w: 1.3, h: 2.4 },
    { t: 'box', at: [-7.2,0,1.45], size: [0.54,0.32,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-6.68,0,1.45], size: [0.54,0.7,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-6.16,0,1.45], size: [0.54,1.08,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-5.640000000000001,0,1.45], size: [0.54,1.46,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-5.12,0,1.45], size: [0.54,1.8399999999999999,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-4.6,0,1.45], size: [0.54,2.22,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-4.08,0,1.45], size: [0.54,2.6,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-3.56,0,1.45], size: [0.54,2.98,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-3.04,0,1.45], size: [0.54,3.36,1.5], slot: 'wall2', color: 'd8d5d0', near: 2 },
    { t: 'box', at: [-1.2,0,1.45], size: [2.7,3.45,1.5], slot: 'wall2', color: 'd8d5d0', near: 1 },
    {
      t: 'rods',
      color: 'a03034',
      near: 2,
      lines: [
        [[-7.4,1.3,2.2],[-2.6,4.45,2.2],0.05],
        [[-2.6,4.45,2.2],[0.1,4.45,2.2],0.05],
        [[-7.4,0.8,2.2],[-2.6,3.95,2.2],0.035],
        [[-2.6,3.95,2.2],[0.1,3.95,2.2],0.035],
        [[-7.4,0.2,2.2],[-7.4,1.3,2.2],0.035],
        [[-6.6000000000000005,0.72,2.2],[-6.6000000000000005,1.8250000000000002,2.2],0.035],
        [[-5.800000000000001,1.24,2.2],[-5.800000000000001,2.35,2.2],0.035],
        [[-5,1.76,2.2],[-5,2.875,2.2],0.035],
        [[-4.2,2.2800000000000002,2.2],[-4.2,3.4000000000000004,2.2],0.035],
        [[-3.4000000000000004,2.8000000000000003,2.2],[-3.4000000000000004,3.925,2.2],0.035],
        [[-2.5999999999999996,3.3200000000000003,2.2],[-2.5999999999999996,4.45,2.2],0.035],
        [[-1.2,3.4,2.2],[-1.2,4.45,2.2],0.035],
        [[0.1,3.4,2.2],[0.1,4.45,2.2],0.035]
      ]
    },
    { t: 'box', at: [-0.8,2.7,10.4], size: [10.6,5.2,0.34], slot: 'door', color: 'b5262b' },
    {
      t: 'boxes',
      at: [[-4.8,0,10.2,0.28,3,0.28],[-0.8,0,10.2,0.28,3,0.28],[3.2,0,10.2,0.28,3,0.28]],
      slot: 'trim',
      color: '8c8b88'
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6c832',
      faces: [
        [[-3.05,7.45,10.66],[-3.35,6.7,10.66],[-2.35,6.7,10.66],[-2.65,7.4,10.66]],
        [[-3.35,6.7,10.66],[-3.3,5.4,10.66],[-1.6,5.4,10.66],[-2.35,6.7,10.66]],
        [[-3.3,5.4,10.66],[-3.05,4.1,10.66],[-0.55,4.35,10.66],[-1.6,5.4,10.66]],
        [[-3.05,4.1,10.66],[-2.5,3.25,10.66],[-1.5,3.3,10.66],[-0.55,4.35,10.66]]
      ]
    },
    { t: 'box', at: [-1,4.95,10.76], size: [6.8,0.5,0.1], slot: 'door', color: '7d1f22', near: 2 },
    { t: 'box', at: [0.9,4.15,10.62], size: [3,0.32,0.1], slot: 'trim', color: 'e6c832', near: 2 },
    {
      t: 'wall',
      path: [[-18.5,5],[-17.6,11.5],[-13.2,16],[18,16.6]],
      h: 1.75,
      thick: 0.34,
      color: 'ecebe8',
      top: 'ecebe8'
    },
    {
      t: 'wall',
      path: [[-18.5,5],[-17.6,11.5],[-13.2,16],[18,16.6]],
      h: 0.74,
      thick: 0.46,
      slot: 'door',
      color: 'a93339',
      top: 'a93339',
      near: 1
    },
    {
      t: 'wall',
      path: [[-18.5,5],[-17.6,11.5],[-13.2,16],[18,16.6]],
      h: 0.24,
      thick: 0.56,
      slot: 'trim',
      color: 'd9b13a',
      top: 'd9b13a',
      near: 1
    },
    { t: 'box', at: [1.6,0.3,16.55], size: [1.9,1.66,0.56], slot: 'door', color: 'b5262b', near: 1 }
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

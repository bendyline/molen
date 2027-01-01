// Dornoch Cathedral: Dornoch Cathedral: a cross-shaped church of warm brown sandstone with steep slate roofs and lancet windows, and a square crossing tower with a corbelled parapet under a tall slate spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dornoch_cathedral',
  title: 'Dornoch Cathedral',
  anchor: [-4.03002731,57.88041217],
  heading: 71.56505118,
  description: 'Dornoch Cathedral: a cross-shaped church of warm brown sandstone with steep slate roofs and lancet windows, and a square crossing tower with a corbelled parapet under a tall slate spire.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[11.86,-18.65],[0.96,-22.12],[-10.23,18],[-1.09,20.2]] },
    { ring: [[-15.65,-2.89],[13.37,3.94],[15.67,-5.5],[-13.34,-12.32]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a8064', trim: 'ab9478', roof: '4f545c', base: '77675a', glass: '2e3844', door: '3c2a1e' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'part:0',
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.2, h: 0.66, sillAt: 0.28 },
      faces: { "0": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, verge: 'coped', maxGable: 20 }
    },
    {
      of: 'part:1',
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.2, h: 0.66, sillAt: 0.28 },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, verge: 'coped', maxGable: 20 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 4.6, w: 4, h: 6.4, lights: [4,6] },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 3.4, head: 'pointed', hood: true },
    { t: 'window', mass: 0, edge: 0, u: 0.2719298245614035, y: 2.6, w: 1.4, h: 7, lights: [1,6] },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 2.6, w: 1.4, h: 8, lights: [1,6] },
    { t: 'window', mass: 0, edge: 0, u: 0.7280701754385965, y: 2.6, w: 1.4, h: 7, lights: [1,6] },
    { t: 'window', mass: 1, edge: 1, u: 0.2708333333333333, y: 2.2, w: 1.1, h: 6, lights: [1,5] },
    { t: 'window', mass: 1, edge: 1, u: 0.5, y: 2.2, w: 1.1, h: 6.8, lights: [1,5] },
    { t: 'window', mass: 1, edge: 1, u: 0.7291666666666667, y: 2.2, w: 1.1, h: 6, lights: [1,5] },
    { t: 'rose', mass: 1, edge: 1, y: 11, r: 0.8, petals: 6 },
    { t: 'window', mass: 1, edge: 3, u: 0.2708333333333333, y: 2.2, w: 1.1, h: 6, lights: [1,5] },
    { t: 'window', mass: 1, edge: 3, u: 0.5, y: 2.2, w: 1.1, h: 6.8, lights: [1,5] },
    { t: 'window', mass: 1, edge: 3, u: 0.7291666666666667, y: 2.2, w: 1.1, h: 6, lights: [1,5] },
    { t: 'rose', mass: 1, edge: 3, y: 11, r: 0.8, petals: 6 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.4, w: 0.9, d: 0.8, h: 6.6 },
    {
      t: 'tower',
      at: [-0.1,-3.7],
      w: 7.2,
      deg: 13,
      h: 21,
      y: 0.02,
      stages: [3,1.1],
      shrink: 0.97,
      belfry: { n: 1, w: 1, h: 0.56, head: 'round' },
      quoins: true,
      buttress: 0.4,
      top: 'spire',
      topH: 14,
      topColor: '4f545c',
      finial: 'vane',
      crenel: false
    },
    { t: 'boxes', at: [[-0.1,20.7,-3.7,7.9,0.45,7.9,13]], color: 'ab9478' },
    { t: 'clock', at: [0.7,-0.4], deg: 13, y: 24, r: 0.75 },
    { t: 'clock', at: [-3.4,-4.4], deg: -77, y: 24, r: 0.75 }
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

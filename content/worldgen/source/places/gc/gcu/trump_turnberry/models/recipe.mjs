// Trump Turnberry: The Turnberry Hotel of 1906 on its ridge above the golf links: a long white front with a red tiled roof, a row of dormers and tall white chimneys, three gabled bays, bowed sun rooms either side of the red stone entrance, and a flat-roofed glazed ballroom at the north end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trump_turnberry',
  title: 'Trump Turnberry',
  anchor: [-4.82856302,55.31421287],
  heading: -84.806,
  description: 'The Turnberry Hotel of 1906 on its ridge above the golf links: a long white front with a red tiled roof, a row of dormers and tall white chimneys, three gabled bays, bowed sun rooms either side of the red stone entrance, and a flat-roofed glazed ballroom at the north end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-58.58,-2.9],[-58.68,-0.17],[-65.2,-0.6],[-65.65,5.76],[-67.54,5.59],[-68.26,16.41],[-64.48,16.75],[-63.96,9.36],[-55.72,9.8],[-54.8,-2.56]]
    },
    { ring: [[1.75,-33.64],[-2.53,-33.76],[-6.82,-32.17],[-6.93,-29.6],[6.28,-28.76],[6.54,-31.51]] },
    { ring: [[-18.32,-34.88],[-22.62,-35.18],[-27.47,-34.05],[-27.54,-31.14],[-14.33,-30.3],[-14.19,-32.53]] },
    {
      ring: [[46.79,-26.13],[46.91,-30.41],[42.26,-31.01],[37.96,-33.17],[32.82,-33.39],[29.07,-31.51],[24.57,-32.13],[24.29,-27.67]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  bury: 3,
  tone: { wall: 'eef0f0', wall2: '8f4a38', trim: 'f4f5f3', roof: '924b37', base: 'd9d9d2', glass: '4a5c69', door: '3b2f2b' },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', trim: 'plaster_lime', roof: 'tile_flat', base: 'stucco' },
  masses: [
    {
      of: { rect: [-20.2,-22.7,147.2,16.4,3.7] },
      y: -6,
      h: 10.6,
      floors: [1.6,4.6,4.4],
      face: { style: 'georgian', bay: 3.05, w: 1.6, h: 0.58, lights: [2,4], surround: 'flat', rows: { "0": { none: true } } },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 3.7, pitch: 30, over: 0.7, maxGable: 20, verge: 'none' }
    },
    {
      of: { rect: [27,14.4,45,16,3.7] },
      y: -1,
      h: 7.6,
      floors: 2,
      face: { bay: 3.2, w: 1.4, h: 0.56, lights: [2,4], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.6 }
    },
    {
      of: { rect: [10.2,-4,11.5,27,3.7] },
      y: -1,
      h: 6.8,
      floors: 2,
      face: { bay: 3.2, w: 1.4, h: 0.56, lights: [2,4], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 93.7, pitch: 34, over: 0.6 }
    },
    {
      of: { rect: [43,-4,12,27,3.7] },
      y: -1,
      h: 6.8,
      floors: 2,
      face: { bay: 3.2, w: 1.4, h: 0.56, lights: [2,4], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 93.7, pitch: 34, over: 0.6 }
    },
    {
      of: { rect: [-46.4,9.4,11,56,3.7] },
      y: -2,
      h: 7.8,
      floors: 2,
      face: { bay: 3.2, w: 1.4, h: 0.56, lights: [2,4], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', dir: 93.7, pitch: 36, over: 0.6 }
    },
    {
      of: { rect: [-74.8,1.2,14.2,30,3.7] },
      y: -4,
      h: 9.2,
      floors: 2,
      face: { bay: 3.2, w: 1.4, h: 0.56, lights: [2,4], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', dir: 93.7, pitch: 34, over: 0.6 }
    },
    {
      of: 'plan',
      y: -2,
      h: 5,
      floors: 1,
      face: { bay: 3.2, w: 1.6, h: 0.56, surround: 'flat' },
      roof: { type: 'flat', parapet: 0.4, color: 'a9aaa6' }
    },
    {
      of: { ring: [[53.5,-26],[93.4,-23.3],[90.9,11.4],[52,9]] },
      y: -6,
      h: 8.2,
      floors: [1.5,6.7],
      face: { bay: 4.4, w: 3.1, h: 0.74, sillAt: 0.06, lights: [3,4], surround: 'none', rows: { "0": { none: true } } },
      pilasters: { bay: 4.4, w: 0.8, d: 0.3, y: 1.4 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, color: 'b5b6b2' }
    },
    {
      of: 'plan:1',
      y: -6,
      h: 5.2,
      floors: [1.2,4],
      face: {
        style: 'arched',
        bay: 2.05,
        w: 1.7,
        h: 0.74,
        sillAt: 0.1,
        lights: [2,3],
        surround: 'none',
        rows: { "0": { none: true } }
      },
      cornice: 'eaves',
      roof: { type: 'flat', color: '55595d' }
    },
    {
      of: 'plan:2',
      y: -6,
      h: 5.2,
      floors: [1.2,4],
      face: {
        style: 'arched',
        bay: 2.05,
        w: 1.7,
        h: 0.74,
        sillAt: 0.1,
        lights: [2,3],
        surround: 'none',
        rows: { "0": { none: true } }
      },
      cornice: 'eaves',
      roof: { type: 'flat', color: '55595d' }
    },
    {
      of: 'plan:3',
      y: -6,
      h: 5.2,
      floors: [1.2,4],
      face: {
        style: 'arched',
        bay: 2.05,
        w: 1.7,
        h: 0.74,
        sillAt: 0.1,
        lights: [2,3],
        surround: 'none',
        rows: { "0": { none: true } }
      },
      cornice: 'eaves',
      roof: { type: 'flat', color: '55595d' }
    },
    {
      of: { rect: [10.4,-29.4738,7.2,8,3.7] },
      y: -6,
      h: 10.6,
      floors: [1.4,4.7,4.5],
      face: { bay: 9, n: 1, w: 4.8, h: 0.66, sillAt: 0.22, lights: [6,2], surround: 'none', rows: { "0": { none: true } } },
      cornice: 'none',
      roof: { type: 'gable', dir: 93.7, rise: 4.8, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [-31,-32.1855,8,8,3.7] },
      y: -6,
      h: 10.6,
      floors: [1.4,4.7,4.5],
      face: { bay: 9, n: 1, w: 4.8, h: 0.66, sillAt: 0.22, lights: [6,2], surround: 'none', rows: { "0": { none: true } } },
      cornice: 'none',
      roof: { type: 'gable', dir: 93.7, rise: 4.8, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [-78,-35.264,8,8,3.7] },
      y: -6,
      h: 10.6,
      floors: [1.4,4.7,4.5],
      face: { bay: 9, n: 1, w: 4.8, h: 0.66, sillAt: 0.22, lights: [6,2], surround: 'none', rows: { "0": { none: true } } },
      cornice: 'none',
      roof: { type: 'gable', dir: 93.7, rise: 4.8, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [-10.7,-31.3,7.6,7,3.7] },
      y: -6,
      h: 6.3,
      floors: [1.4,4.9],
      slot: 'wall2',
      face: { bay: 3, n: 2, w: 1, h: 0.55, lights: [2,3], surround: 'none', edge: 0.3, rows: { "0": { none: true } } },
      cornice: 'band',
      corniceColor: '8f4a38',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.6,-29.9,6.4,4.2,3.7] },
      y: 0.3,
      h: 4.3,
      floors: 1,
      face: { bay: 2, n: 3, w: 1.4, h: 0.74, sillAt: 0.08, lights: [2,3], surround: 'none' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-10.7,-31.3,7.8,7,3.7] },
      y: 4.25,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'dormers',
      near: 1,
      mass: 0,
      edge: 2,
      w: 2.5,
      h: 1.25,
      in: 1.2,
      roof: 'flat',
      n: 25,
      us: [0.02,0.06,0.1,0.14,0.18,0.22,null,null,0.34,0.38,null,null,0.5,null,null,0.62,0.66,0.7,0.74,0.78,0.82,null,null,0.94,0.98]
    },
    { t: 'dormers', near: 2, mass: 0, edge: 0, w: 2, h: 1.2, in: 1.2, roof: 'flat', n: 18 },
    { t: 'dormers', near: 2, mass: 4, edge: 1, w: 1.8, h: 1.2, in: 1.2, roof: 'flat', bay: 6 },
    { t: 'dormers', near: 2, mass: 4, edge: 3, w: 1.8, h: 1.2, in: 1.2, roof: 'flat', bay: 6 },
    { t: 'dormers', near: 2, mass: 5, edge: 1, w: 1.8, h: 1.2, in: 1.2, roof: 'flat', bay: 6 },
    { t: 'dormers', near: 2, mass: 5, edge: 3, w: 1.8, h: 1.2, in: 1.2, roof: 'flat', bay: 6 },
    { t: 'dormers', near: 2, mass: 1, edge: 0, w: 1.8, h: 1.2, in: 1.2, roof: 'flat', bay: 6 },
    {
      t: 'colonnade',
      near: 2,
      mass: 15,
      edge: 2,
      h: 3.6,
      depth: 1.7,
      inset: 0.5,
      bay: 2,
      r: 0.17,
      beam: 0.35,
      roof: 0,
      rail: 1,
      color: 'f4f5f3'
    },
    { t: 'door', mass: 14, edge: 2, y: 1.5, w: 1.9, h: 3.2, surround: 'flat', color: '3b2f2b' },
    { t: 'steps', mass: 14, edge: 2, n: 8, w: 5, h: 1.5, out: 2, color: '6d5f55' },
    { t: 'dormers', near: 1, mass: 16, edge: 2, n: 1, w: 2, h: 1.9, in: 0.5, roof: 'gable' },
    { t: 'relief', near: 1, mass: 11, edge: 2, y: 5.6, w: 4.6, h: 0.8, d: 0.12, color: '3d4246' },
    { t: 'relief', near: 1, mass: 12, edge: 2, y: 5.6, w: 4.6, h: 0.8, d: 0.12, color: '3d4246' },
    { t: 'relief', near: 1, mass: 13, edge: 2, y: 5.6, w: 4.6, h: 0.8, d: 0.12, color: '3d4246' },
    {
      t: 'chimneys',
      at: [[51,-18.1063,12.4,1.1,2,3.7],[42,-18.6886,12.4,1.1,2,3.7],[31,-19.4003,12.4,1.1,2,3.7],[19,-20.1767,12.4,1.1,2,3.7],[5,-21.0825,12.4,1.1,2,3.7],[-3,-21.600099999999998,12.4,1.1,2,3.7],[-18,-22.5706,12.4,1.1,2,3.7],[-24,-22.9588,12.4,1.1,2,3.7],[-38,-23.8646,12.4,1.1,2,3.7],[-49,-24.5763,12.4,1.1,2,3.7],[-62,-25.4174,12.4,1.1,2,3.7],[-72,-26.0644,12.4,1.1,2,3.7],[-89,-27.164299999999997,12.4,1.1,2,3.7]],
      color: 'eef0f0',
      pots: 1
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

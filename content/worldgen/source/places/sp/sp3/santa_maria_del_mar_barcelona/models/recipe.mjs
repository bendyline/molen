// Santa Maria del Mar, Barcelona: Catalan Gothic church of the 14th century: a broad plain stone front with a large rose window between two slender eight-sided towers with open upper storeys, and flat walls and low roofs behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'santa_maria_del_mar_barcelona',
  title: 'Santa Maria del Mar, Barcelona',
  anchor: [2.1820398,41.3838266],
  heading: 30,
  description: 'Catalan Gothic church of the 14th century: a broad plain stone front with a large rose window between two slender eight-sided towers with open upper storeys, and flat walls and low roofs behind.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.29,-38.2],[-11.82,-38.67],[-13.27,-37.58],[-12.62,-36.92],[-16.49,-31.07],[-17.27,-25.7],[-17.08,40.93],[18.23,40.72],[17.33,-24.46],[15.6,-31.49],[10.6,-37.91],[3.59,-41.1],[-3.64,-41.07],[-3.98,-41.65],[-5.36,-41.37],[-5.22,-40.68]]
    }
  ],
  parts: [
    {
      ring: [[-6.75,40.91],[-7.23,-23.99],[-6.68,-26.64],[-5.11,-28.84],[-2,-30.63],[1.41,-30.54],[4.01,-29.18],[5.76,-26.58],[6.44,-23.61],[8.01,40.93],[13.42,40.91],[12.44,-23.97],[11.31,-29.52],[7.62,-34.12],[2.66,-36.43],[-3.25,-36.38],[-9.02,-33.82],[-12.26,-29.11],[-13.24,-25.44],[-12.47,40.86]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'd2bd9b', trim: 'e0cfb0', roof: 'b08a68', base: 'b59f7d', glass: '3b434b', door: '4c3223' },
  mat: { wall: 'stone_sandstone', trim: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 7.35, w: 2, h: 0.52, sillAt: 0.3 },
      faces: { "6": 'blank' },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:0',
      h: 26,
      floors: [17,9],
      face: { style: 'gothic', bay: 7.35, w: 1.7, h: 0.6, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0.3,9.6,14.4,60,0] },
      h: 31.4,
      floors: [26,5.4],
      face: { style: 'arched', bay: 14.7, w: 2.6, h: 0.5, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 13, over: 0.3 }
    },
    {
      of: { apse: [0.3,-20.2,7.2,-90,8,0.6] },
      h: 31.4,
      floors: [26,5.4],
      face: { style: 'gothic', bay: 4, w: 1.2, h: 0.6, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 13, over: 0.3 }
    },
    {
      of: { rect: [0.5,40,12.6,1.8,0] },
      h: 31.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.5,39.9,26,1.5,0] },
      h: 27,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-14.2,37.6],
      n: 8,
      w: 6.4,
      h: 42.6,
      stages: [17,9.2,5.6,5.4,5.4],
      shrink: 0.965,
      faces: {
        "0": null,
        "1": { style: 'slits', bay: 99, n: 1, w: 0.4, h: 0.2 },
        "2": { style: 'lancet', bay: 99, n: 1, w: 1, h: 0.72, lights: [1,2], glass: '2b2f31' },
        "3": { style: 'lancet', bay: 99, n: 1, w: 1, h: 0.72, lights: [1,2], glass: '2b2f31' }
      },
      belfry: { n: 1, w: 1, h: 0.72, head: 'pointed', lights: [1,2] },
      top: 'flat',
      parapet: 0.9
    },
    {
      t: 'tower',
      at: [15.2,37.6],
      n: 8,
      w: 6.4,
      h: 42.6,
      stages: [17,9.2,5.6,5.4,5.4],
      shrink: 0.965,
      faces: {
        "0": null,
        "1": { style: 'slits', bay: 99, n: 1, w: 0.4, h: 0.2 },
        "2": { style: 'lancet', bay: 99, n: 1, w: 1, h: 0.72, lights: [1,2], glass: '2b2f31' },
        "3": { style: 'lancet', bay: 99, n: 1, w: 1, h: 0.72, lights: [1,2], glass: '2b2f31' }
      },
      belfry: { n: 1, w: 1, h: 0.72, head: 'pointed', lights: [1,2] },
      top: 'flat',
      parapet: 0.9
    },
    { t: 'rose', mass: 4, edge: 0, y: 24, r: 3.9, petals: 16 },
    { t: 'boxes', at: [[-6.1,0,41.1,2,17,2.4,0],[-6.1,17,40.9,1.7,13.4,1.8,0]] },
    { t: 'turned', at: [-6.1,40.9], n: 4, deg: 45, layers: [[30.3,1.35],[30.8,1.35],[30.8,0.75],[33.2,0.7],[36.6,0.04]] },
    { t: 'boxes', at: [[7.1,0,41.1,2,17,2.4,0],[7.1,17,40.9,1.7,13.4,1.8,0]] },
    { t: 'turned', at: [7.1,40.9], n: 4, deg: 45, layers: [[30.3,1.35],[30.8,1.35],[30.8,0.75],[33.2,0.7],[36.6,0.04]] },
    { t: 'window', mass: 5, edge: 0, x: 2.8000000000000007, y: 19.6, w: 1.8, h: 4.6, lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 23.2, y: 19.6, w: 1.8, h: 4.6, lights: [2,3] },
    { t: 'window', mass: 0, edge: 6, x: 6.549999999999999, y: 7.4, w: 2.5, h: 8, lights: [2,5] },
    { t: 'window', mass: 0, edge: 6, x: 28.75, y: 7.4, w: 2.5, h: 8, lights: [2,5] },
    { t: 'window', mass: 0, edge: 6, x: 12.749999999999998, y: 11.6, w: 1.6, h: 3.8, lights: [2,2] },
    { t: 'window', mass: 0, edge: 6, x: 22.549999999999997, y: 11.6, w: 1.6, h: 3.8, lights: [2,2] },
    { t: 'portal', mass: 0, edge: 6, x: 17.65, w: 15.8, h: 10.2, d: 1.3, doorW: 3, doorH: 5.6, color: 'e0cfb0' },
    {
      t: 'portal',
      mass: 0,
      edge: 6,
      x: 17.65,
      w: 8,
      h: 9.8,
      d: 1.9,
      rise: 6.6,
      doorW: 3.6,
      doorH: 8.6,
      head: 'pointed',
      orders: 5,
      color: 'e0cfb0',
      roofColor: 'e0cfb0'
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: '8d7a60',
      faces: [
        [[-6.95,5,42.41],[-5.85,5,42.41],[-5.85,7.6,42.41],[-6.125,8.194,42.41],[-6.4,8.5,42.41],[-6.675,8.194,42.41],[-6.95,7.6,42.41]]
      ]
    },
    { near: 2, t: 'statue', at: [-6.4,42.7], y: 5, h: 2.1, pedestal: [0.6,0], color: 'c0ab8b' },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: '8d7a60',
      faces: [
        [[-5.35,5,42.41],[-4.25,5,42.41],[-4.25,7.6,42.41],[-4.525,8.194,42.41],[-4.8,8.5,42.41],[-5.075,8.194,42.41],[-5.35,7.6,42.41]]
      ]
    },
    { near: 2, t: 'statue', at: [-4.8,42.7], y: 5, h: 2.1, pedestal: [0.6,0], color: 'c0ab8b' },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: '8d7a60',
      faces: [
        [[5.25,5,42.41],[6.35,5,42.41],[6.35,7.6,42.41],[6.075,8.194,42.41],[5.8,8.5,42.41],[5.525,8.194,42.41],[5.25,7.6,42.41]]
      ]
    },
    { near: 2, t: 'statue', at: [5.8,42.7], y: 5, h: 2.1, pedestal: [0.6,0], color: 'c0ab8b' },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: '8d7a60',
      faces: [
        [[6.85,5,42.41],[7.95,5,42.41],[7.95,7.6,42.41],[7.675,8.194,42.41],[7.4,8.5,42.41],[7.125,8.194,42.41],[6.85,7.6,42.41]]
      ]
    },
    { near: 2, t: 'statue', at: [7.4,42.7], y: 5, h: 2.1, pedestal: [0.6,0], color: 'c0ab8b' },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'e0cfb0',
      faces: [
        [[-7.3,4.4,42.45],[8.3,4.4,42.45],[8.3,4.75,42.45],[-7.3,4.75,42.45]],
        [[-7.3,9,42.45],[8.3,9,42.45],[8.3,9.3,42.45],[-7.3,9.3,42.45]]
      ]
    },
    { t: 'finial', at: [0.5,16.1,43], h: 1.8, kind: 'cross', color: 'e0cfb0' }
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

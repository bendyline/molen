// National Museum of the Azulejo: The National Tile Museum in the Madre de Deus convent, Lisbon: the tall white church front with a crested parapet, pinnacles and a carved Manueline portal, the square stone bell tower beside the ochre convent wing, and tile-roofed ranges round the cloister behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_the_azulejo',
  title: 'National Museum of the Azulejo',
  anchor: [-9.11375061,38.72465137],
  heading: -48.691,
  description: 'The National Tile Museum in the Madre de Deus convent, Lisbon: the tall white church front with a crested parapet, pinnacles and a carved Manueline portal, the square stone bell tower beside the ochre convent wing, and tile-roofed ranges round the cloister behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-19.45,3.29],[-21.93,3.3],[-21.73,5.29],[21.82,5.79],[22,-4.6],[-19.4,-5.13]] },
    { ring: [[-19.14,-16.82],[-26.4,-16.97],[-26.88,3.3],[-19.45,3.29]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'eee9da', trim: 'cbbd9e', roof: 'a8654a', base: 'bdb29c', glass: '303c44', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [5,5,4.6],
      face: 'blank',
      base: { h: 1.1, out: 0.12, color: 'bcae92' },
      cornice: 'classical',
      corniceColor: 'cbbd9e',
      roof: { type: 'flat', parapet: 0.7, color: 'a8654a' }
    },
    {
      of: { rect: [-2.2,-35.8,33.2,4.6,0] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "0": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-3,-7.2,32.6,4.4,0] },
      y: 0.02,
      h: 8.43,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "2": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-17.2,-21.6,4,24.1,0] },
      y: 0.02,
      h: 8.46,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "1": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [11.6,-21.3,4.6,23.6,0] },
      y: 0.02,
      h: 8.49,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "3": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 9.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-24.6,-1,6.6,10.4,0] },
      h: 11.8,
      y: 0.02,
      floors: 3,
      color: 'c9b990',
      face: {
        style: 'georgian',
        bay: 3,
        w: 0.9,
        h: 0.45,
        sillAt: 0.45,
        surround: 'flat',
        trim: 'b9ad94',
        frame: '6e675a',
        lights: [2,3]
      },
      base: { h: 1, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.2,0,5.75], size: [6,7.2,0.3], color: 'ddd0b2' },
    { t: 'door', mass: 0, edge: 2, x: 20.5, w: 2.6, h: 4.4, head: 'round' },
    {
      t: 'rods',
      color: 'cdbd98',
      lines: [
        [[-3.9,0,6.1],[-3.9,7.4,6.1],0.18],
        [[-3.2,0,6.1],[-3.2,7.4,6.1],0.18],
        [[0.8,0,6.1],[0.8,7.4,6.1],0.18],
        [[1.5,0,6.1],[1.5,7.4,6.1],0.18],
        [[-3.2,4.4,6.1],[-2.6,6.2,6.1],0.16],
        [[-2.6,6.2,6.1],[-1.2,7.3,6.1],0.16],
        [[-1.2,7.3,6.1],[0.2,6.2,6.1],0.16],
        [[0.2,6.2,6.1],[0.8,4.4,6.1],0.16],
        [[-1.2,7.3,6.1],[-1.2,9,6.1],0.12]
      ]
    },
    { t: 'box', at: [-1.2,7.2,5.9], size: [6.3,0.35,0.5], color: 'd2c3a0' },
    { t: 'finial', at: [-3.9,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [-3.2,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [0.8,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [1.5,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'rods', color: 'b8a67e', lines: [[[-2.5,6.6,5.85],[-2.5,6.6,6.06],0.42]] },
    { t: 'rods', color: 'b8a67e', lines: [[[0.1,6.6,5.85],[0.1,6.6,6.06],0.42]] },
    { t: 'steps', mass: 0, edge: 2, x: 20.5, w: 6, n: 3, h: 0.45, out: 1.4 },
    {
      t: 'tower',
      at: [-18.3,4.4],
      w: 5.4,
      d: 5.4,
      h: 20.5,
      stages: [2.3,1,1.25],
      shrink: 0.92,
      color: 'bcae92',
      belfry: { n: 1, w: 1.3, h: 2.6 },
      quoins: true,
      top: 'dome',
      topH: 2.2,
      topColor: 'b5a88c',
      finial: 'ball',
      pinnacles: true
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 9.2,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 14,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 30,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 35,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 40,
      y: 9.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      color: '8c8270'
    },
    { t: 'window', mass: 0, edge: 2, x: 5, y: 3, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], color: '8c8270' },
    { t: 'window', mass: 0, edge: 2, x: 10, y: 3, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], color: '8c8270' },
    { t: 'window', mass: 0, edge: 2, x: 31, y: 3, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], color: '8c8270' },
    { t: 'window', mass: 0, edge: 2, x: 36, y: 3, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], color: '8c8270' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cbbd9e',
      at: [[-12.6,15.3,5.55,0.45,1.1,0.45],[-9.77,15.3,5.55,0.45,1.1,0.45],[-6.94,15.3,5.55,0.45,1.1,0.45],[-4.11,15.3,5.55,0.45,1.1,0.45],[-1.28,15.3,5.55,0.45,1.1,0.45],[1.55,15.3,5.55,0.45,1.1,0.45],[4.38,15.3,5.55,0.45,1.1,0.45],[7.21,15.3,5.55,0.45,1.1,0.45],[10.04,15.3,5.55,0.45,1.1,0.45],[12.87,15.3,5.55,0.45,1.1,0.45],[15.7,15.3,5.55,0.45,1.1,0.45],[18.53,15.3,5.55,0.45,1.1,0.45],[21.36,15.3,5.55,0.45,1.1,0.45]]
    },
    { t: 'turned', at: [-12.6,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [-9.77,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [-6.94,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [-4.11,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [-1.28,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [1.55,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [4.38,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [7.21,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [10.04,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [12.87,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [15.7,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [18.53,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    { t: 'turned', at: [21.36,5.55], slot: 'trim', color: 'cbbd9e', n: 4, near: 2, layers: [[16.35,0.3],[17.5,0.03]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cbbd9e',
      at: [[-11.19,15.3,5.55,0.9,0.6,0.25],[-8.36,15.3,5.55,0.9,0.6,0.25],[-5.53,15.3,5.55,0.9,0.6,0.25],[-2.7,15.3,5.55,0.9,0.6,0.25],[0.13,15.3,5.55,0.9,0.6,0.25],[2.96,15.3,5.55,0.9,0.6,0.25],[5.79,15.3,5.55,0.9,0.6,0.25],[8.62,15.3,5.55,0.9,0.6,0.25],[11.45,15.3,5.55,0.9,0.6,0.25],[14.28,15.3,5.55,0.9,0.6,0.25],[17.11,15.3,5.55,0.9,0.6,0.25],[19.94,15.3,5.55,0.9,0.6,0.25]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'efebe0',
      at: [[-12.9,0,5.75,1,13.4,0.9],[-3.4,0,5.75,1,13.4,0.9],[9.6,0,5.75,1,13.4,0.9],[21.5,0,5.75,1,13.4,0.9]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cbbd9e',
      at: [[-12.9,13.4,5.75,1.1,0.5,1],[-3.4,13.4,5.75,1.1,0.5,1],[9.6,13.4,5.75,1.1,0.5,1],[21.5,13.4,5.75,1.1,0.5,1]]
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

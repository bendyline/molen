// Francisco Moreno Museum of Patagonia: The museum and library side of the Centro Civico of Bariloche, the civic square of 1940 by Ernesto de Estrada in green stone, cypress logs and slate, with arches that let the streets through, together with the town hall and its clock tower on the next side of the square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'francisco_moreno_museum_of_patagonia',
  title: 'Francisco Moreno Museum of Patagonia',
  anchor: [-71.3095886,-41.13345215],
  heading: -82.405,
  description: 'The museum and library side of the Centro Civico of Bariloche, the civic square of 1940 by Ernesto de Estrada in green stone, cypress logs and slate, with arches that let the streets through, together with the town hall and its clock tower on the next side of the square.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[14.77,-12.05],[14.63,-6.36],[7.56,-6.55],[7.47,-0.41],[-25.28,-1.04],[-25.13,-3.33],[-31.49,-3.39],[-31.7,1.87],[-33.98,1.72],[-34.16,7.18],[-31.88,7.33],[-32.08,12.57],[-25.73,12.63],[-25.79,8.79],[34.04,9.89],[34.15,3.97],[32.53,3.73],[32.97,-11.75]]
    },
    {
      ring: [[-55.48,-30.13],[-47.52,-30.06],[-47.64,-17.34],[-50.13,-17.24],[-50.16,-10.65],[-47.87,-10.51],[-48.03,-6.62],[-35.76,-6.45],[-35.19,-36.25],[-55.45,-36.71]]
    }
  ],
  parts: [],
  ground: {
    x: -60.1,
    z: -52,
    step: 6,
    nx: 18,
    h: [5.2,4.8,4.3,3.7,3.1,2.4,1.1,-0.2,-1.4,-2.6,-3.7,-4.6,-5.4,-5.8,-6.3,-6.8,-7.2,-7.7,4.9,4.4,3.9,3.5,3,2.4,1.2,0,-1.3,-2.5,-3.7,-4.7,-5.7,-6.2,-6.7,-7.1,-7.6,-8,4.8,4.4,3.9,3.4,2.8,2.2,1.1,0.1,-1.1,-2.4,-3.6,-4.7,-5.9,-6.5,-7,-7.4,-7.8,-8.2,4.8,4.4,4,3.4,2.7,1.8,1,0.1,-0.8,-2,-3.1,-4.1,-5.2,-5.9,-6.4,-6.9,-7.5,-8.1,4.8,4.4,3.9,3.3,2.6,1.8,1.2,0.6,-0.2,-1.1,-2.1,-3.2,-4.3,-5.1,-5.8,-6.4,-7.2,-8,4.5,4,3.5,3.1,2.4,1.9,1.4,1,0.5,-0.4,-1.2,-2.2,-3.3,-4.2,-4.9,-5.6,-6.5,-7.4,4.3,3.6,3.2,2.8,2.3,1.9,1.5,1.1,0.7,0,-0.7,-1.5,-2.4,-3.3,-4,-4.7,-5.7,-6.8,4.2,3.6,3.2,2.8,2.4,2,1.5,1.2,0.8,0.3,-0.2,-0.9,-1.6,-2.4,-3.1,-3.9,-5,-6.2,4.2,3.6,3.3,2.9,2.5,2,1.6,1.2,0.8,0.4,0,-0.6,-1.3,-1.9,-2.6,-3.4,-4.4,-5.6,4.1,3.7,3.3,2.9,2.5,2.1,1.6,1.3,0.9,0.5,0,-0.4,-1,-1.4,-2.2,-2.9,-3.9,-5.1,4.2,3.8,3.4,3,2.6,2.1,1.7,1.3,0.9,0.5,0.1,-0.4,-0.8,-1.2,-2,-2.8,-3.7,-4.9,4.3,3.8,3.4,3,2.6,2.2,1.8,1.4,1,0.6,0.1,-0.3,-0.7,-1.2,-1.8,-2.7,-3.6,-4.8,4.3,3.9,3.5,3.1,2.7,2.3,1.8,1.4,1,0.6,0.2,-0.2,-0.7,-1.1,-1.7,-2.4,-3.1,-4.3]
  }
};

const design = {
  front: 3,
  deg: 0,
  tone: {
    wall: '7f8070',
    wall2: 'a8683c',
    trim: '9a5e36',
    roof: '586068',
    base: '71715f',
    glass: '3a4245',
    door: 'a06a38',
    metal: '4a4a48'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'wood_log',
    trim: 'wood_painted_lap',
    roof: 'slate',
    roof2: 'metal_painted',
    base: 'stone_drywall'
  },
  masses: [
    { of: 'plan', y: 0.01, h: 2, hidden: true },
    {
      of: { rect: [23.8,-1.2,18,21.2,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'chalet', bay: 3, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'halfhip', dir: 90, pitch: 43, over: 0.7, maxGable: 30, trim: '9a5e36' }
    },
    {
      of: { rect: [11,1.4,7,16,0] },
      h: 8.2,
      floors: [3.6,4.6],
      face: { style: 'chalet', bay: 2.4, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 52, over: 0.8, maxGable: 20, trim: '9a5e36', gableColor: 'a8683c' }
    },
    {
      of: { rect: [11,-6.7,7.1,1,0] },
      y: 3.6,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'chalet', bay: 2.1, w: 1.3, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [1.4,4.2,12.6,9.8,0] },
      h: 7,
      floors: 2,
      face: { style: 'chalet', bay: 3, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 45, over: 0.7, maxGable: 14, trim: '9a5e36' }
    },
    {
      of: { rect: [-11.2,4.2,9.6,10.6,0] },
      y: 6,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.7, maxGable: 20, trim: '9a5e36' }
    },
    {
      of: { rect: [-20.3,4.2,8.6,10.2,0] },
      y: 6,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.7, maxGable: 20, trim: '9a5e36' }
    },
    {
      of: { rect: [-28.8,4.6,8.4,16,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'chalet', bay: 3, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-28.8,4.6,8.8,16.4,0] },
      y: 3.2,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'chalet', bay: 2.8, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.8, maxGable: 20, trim: '9a5e36', gableColor: 'a8683c' }
    },
    { of: 'plan:1', y: 0.01, h: 2, hidden: true },
    {
      of: { rect: [-41.7,-19.2,12,25.2,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'chalet', bay: 3, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.7, maxGable: 20, trim: '9a5e36' }
    },
    {
      of: { rect: [-51.4,-33.4,8,6.4,0] },
      h: 5,
      floors: 1,
      face: { style: 'chalet', bay: 3, w: 1.25, h: 0.46, lights: [2,2], surround: 'flat', trim: 'a8683c', frame: 'a8683c' },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 45, over: 0.6, maxGable: 20, trim: '9a5e36' }
    },
    {
      of: { rect: [-39.3,-33.2,7.4,7.4,0] },
      h: 19.4,
      floors: [4,4,4,7.4],
      face: { style: 'slits', bay: 6, w: 0.6, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 60, over: 0.6, trim: 'a8683c' }
    },
    {
      of: { rect: [-39.3,-33.2,7.38,7.38,0] },
      y: 18.4,
      h: 1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 90, pitch: 60, over: 0.6, trim: 'a8683c' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      deg: 0,
      at: [[-6.6,-2,4.2,3.4,8.2,9.6],[-15.2,-2,4.2,2.4,8.2,9.6],[-23.3,-2,4.2,3,8.2,9.6],[-14.4,4.7,4.2,18,1.5,9.4]]
    },
    {
      t: 'gate',
      near: 1,
      at: [-15,4.2],
      deg: 0,
      w: 19,
      h: 6.2,
      thick: 10,
      cornice: 'none',
      roof: { type: 'none' },
      arches: [{"u":0.247,"w":4.6,"h":4.5},{"u":0.705,"w":5.8,"h":5}]
    },
    { t: 'dormers', mass: 4, edge: 2, n: 2, w: 1.9, h: 1.2, roof: 'gable', color: 'a8683c' },
    { t: 'dormers', mass: 4, edge: 0, n: 2, w: 1.9, h: 1.2, roof: 'gable', color: 'a8683c' },
    { t: 'dormers', mass: 10, edge: 1, n: 4, w: 1.8, h: 1.1, roof: 'gable', color: 'a8683c' },
    { t: 'door', mass: 2, edge: 2, w: 2, h: 2.9, head: 'round', color: 'b0783e', surround: 'arch' },
    { t: 'door', mass: 10, edge: 1, w: 2, h: 2.9, head: 'round', color: 'b0783e', surround: 'arch' },
    { t: 'clock', mass: 12, edge: 0, y: 19.6, r: 1.05, near: 1 },
    { t: 'clock', mass: 12, edge: 1, y: 19.6, r: 1.05, near: 1 },
    { t: 'clock', mass: 12, edge: 2, y: 19.6, r: 1.05, near: 1 },
    { t: 'clock', mass: 12, edge: 3, y: 19.6, r: 1.05, near: 1 },
    { t: 'balcony', mass: 3, edge: 2, w: 5, depth: 1, y: 0.1, near: 2, color: '9a5e36' },
    { t: 'balcony', mass: 9, edge: 2, w: 6, depth: 1, y: 0.1, near: 2, color: '9a5e36' },
    {
      t: 'chimneys',
      from: 8,
      at: [[6.6,5,14.6,1.2,1.2],[18.6,4,15.2,1.4,1.2],[-25.8,6,12.6,1.2,1.2],[-44,-12,14.6,1.2,1.2]]
    },
    { t: 'boxes', deg: 0, at: [[-10,0,-46,6,0.8,4]], slot: 'base', color: '8a8778' },
    { t: 'boxes', deg: 0, at: [[-10,0,-46,3.6,3.4,1.9]], slot: 'base', color: '8f8c7e' },
    {
      t: 'turned',
      at: [-10,-46],
      n: 8,
      slot: 'roof2',
      color: '3f4542',
      layers: [[3.4,0.5],[4.9,0.55],[5.5,0.6],[6.3,0.32],[6.9,0.16]]
    },
    {
      t: 'rods',
      slot: 'roof2',
      color: '3f4542',
      near: 1,
      lines: [
        [[-11.4,4.9,-46],[-8.9,5,-46],0.42],
        [[-9,5,-46],[-8.2,6.2,-46],0.22],
        [[-11.2,3.4,-46.2],[-11.2,4.8,-46.2],0.12],
        [[-9.1,3.4,-45.8],[-9.1,4.8,-45.8],0.12]
      ]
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

// Oslo Cathedral: Oslo Cathedral, a brick cross-shaped church of 1697 with a massive square west tower. The green copper helm with two open lanterns and the clock faces are what people know.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oslo_cathedral',
  title: 'Oslo Cathedral',
  anchor: [10.7468687,59.912553],
  heading: 112,
  description: 'Oslo Cathedral, a brick cross-shaped church of 1697 with a massive square west tower. The green copper helm with two open lanterns and the clock faces are what people know.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-8.01,29.4],[5.22,30.19],[5.98,16.48],[-7.45,15.61]] },
    { ring: [[6.91,19.18],[9.61,-28.89],[-5.91,-29.73],[-8.61,18.34]] },
    { ring: [[23.21,-10.01],[-21.42,-12.16],[-22.2,3.49],[22.43,5.64]] },
    {
      ring: [[11.7,-16.5],[14.58,-12.99],[19.25,-12.61],[22.99,-15.74],[23.17,-20.49],[20.15,-23.95],[15.4,-24.14],[11.94,-21.12]]
    },
    { ring: [[19.11,-10.14],[19.25,-12.61],[14.58,-12.99],[11.7,-16.5],[11.83,-20.59],[9.21,-20.66],[8.55,-10.71]] },
    { ring: [[-6.62,-17.5],[-12.9,-17.87],[-13.32,-11.72],[-6.9,-11.4]] }
  ],
  ground: {
    x: -26.4,
    z: -33.9,
    step: 6,
    nx: 11,
    h: [-1.3,-1.4,-1.5,-1.6,-1.7,-1.7,-1.8,-1.9,-2,-2.2,-2.3,-1.1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-1.8,-1.8,-1.9,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-1,-1,-1.1,-1.2,-1.2,-0.2,-0.3,-0.4,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-0.9,0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.5,-0.6,0.3,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.2,0.5,0.5,0.5,0.4,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.8,0.7,0.7,0.7,0.7,0.6,0.6,0.6,0.6,0.5,0.5,1,1,1,1,0.9,0.9,0.9,0.9,0.8,0.8,0.8,1.3,1.3,1.3,1.3,1.2,1.2,1.2,1.2,1.1,1.1,1.1,1.5,1.5,1.5,1.5,1.5,1.4,1.4,1.4,1.4,1.4,1.4,1.6,1.6,1.7,1.7,1.7,1.7,1.6,1.6,1.6,1.7,1.7]
  }
};

const design = {
  front: 0,
  deg: 3,
  tone: {
    wall: 'b4805c',
    wall2: 'c9b594',
    trim: 'c3a584',
    roof: '4d4b4a',
    roof2: '86a596',
    base: '9a8f82',
    glass: '2f3a42',
    door: '3f2f25',
    gold: 'c9a24a',
    metal: '4c5a52'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'tile_glazed',
    roof2: 'metal_copper',
    base: 'stone_granite'
  },
  masses: [
    {
      of: 'part:0',
      h: 33,
      floors: [13,12,8],
      face: 'blank',
      base: { h: 1.6, out: 0.25 },
      cornice: 'corbel',
      corniceScale: 1.3,
      corniceColor: 'a87350',
      roof: { type: 'flat' }
    },
    {
      of: 'part:1',
      h: 11.8,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 1.9, h: 0.66, sillAt: 0.2, lights: [2,5] },
      faces: { "1": { style: 'arched', n: 3, bay: 4, w: 1.4, h: 0.66, lights: [2,5] } },
      base: { h: 1.2 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 93, pitch: 45, verge: 'stepped', maxGable: 18 }
    },
    {
      of: 'part:2',
      h: 11.8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, lights: [2,5] },
      base: { h: 1.2 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 3, pitch: 45, verge: 'stepped', maxGable: 18 }
    },
    {
      of: 'part:3',
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 99, w: 1.3, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 38, slot: 'roof2', color: '86a596' }
    },
    { of: 'part:4', h: 5, floors: 1, face: 'blank', cornice: 'eaves', roof: { type: 'flat', parapet: 0.3 } },
    {
      of: 'part:5',
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { circle: [8.7,6.3,3,12] },
      h: 15,
      floors: 3,
      face: { style: 'slits', bay: 99, n: 1 },
      skip: [],
      cornice: 'corbel',
      roof: { type: 'dome', rise: 3, slot: 'roof2', color: '86a596', ribs: '6f8f80', finial: 'spire', finialH: 2 }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 5.6,
      h: 7.6,
      d: 0.7,
      slot: 'wall2',
      color: 'c9b594',
      doorW: 2.6,
      doorH: 5.4,
      head: 'round',
      rise: 2.6,
      roofColor: 'c9b594'
    },
    { t: 'rose', mass: 0, edge: 0, y: 12, r: 1.15, petals: 8, trim: 'c9b594' },
    { t: 'relief', mass: 0, edge: 0, x: 4.1, w: 0.7, y: 7.6, h: 4.6, d: 0.5, slot: 'wall2', color: 'c9b594' },
    { t: 'relief', mass: 0, edge: 0, x: 9.2, w: 0.7, y: 7.6, h: 4.6, d: 0.5, slot: 'wall2', color: 'c9b594' },
    { t: 'clock', mass: 0, edge: 0, y: 29.2, r: 1.75, face: 'f0ead8', rim: '3a4038' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    { t: 'clock', mass: 0, edge: 1, y: 29.2, r: 1.75, face: 'f0ead8', rim: '3a4038' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    { t: 'clock', mass: 0, edge: 3, y: 29.2, r: 1.75, face: 'f0ead8', rim: '3a4038' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.1,
      y: 21,
      w: 1.4,
      h: 3.2,
      head: 'round',
      lights: [1,4],
      glass: '2a2c2c',
      trim: 'a06b49'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.300000000000001,
      y: 4.6,
      w: 1.3,
      h: 6.4,
      head: 'round',
      lights: [2,6],
      trim: 'a06b49'
    },
    { t: 'window', mass: 0, edge: 1, x: 9.5, y: 4.6, w: 1.3, h: 6.4, head: 'round', lights: [2,6], trim: 'a06b49' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.300000000000001,
      y: 4.6,
      w: 1.3,
      h: 6.4,
      head: 'round',
      lights: [2,6],
      trim: 'a06b49'
    },
    { t: 'window', mass: 0, edge: 3, x: 9.5, y: 4.6, w: 1.3, h: 6.4, head: 'round', lights: [2,6], trim: 'a06b49' },
    { t: 'bands', mass: 0, ys: [18.4,26.2], h: 0.35, out: 0.1, color: 'a06b49', slot: 'trim' },
    {
      t: 'turned',
      at: [-1.1,22.9],
      slot: 'roof2',
      color: '86a596',
      n: 8,
      deg: 25.5,
      layers: [[32.9,6.9],[33.6,7.1],[35.4,6.5],[37.4,5.6],[39,4.4],[40.4,3.5],[40.7,3.6],[41,3.6]]
    },
    {
      t: 'tower',
      at: [3.5839142445120076,28.102013778341757],
      y: 33,
      w: 1.5,
      h: 3,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: 'ball',
      finialH: 0.8,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-6.30201377834176,27.58391424451201],
      y: 33,
      w: 1.5,
      h: 3,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: 'ball',
      finialH: 0.8,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-5.783914244512006,17.697986221658237],
      y: 33,
      w: 1.5,
      h: 3,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: 'ball',
      finialH: 0.8,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [4.10201377834176,18.216085755487992],
      y: 33,
      w: 1.5,
      h: 3,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: 'ball',
      finialH: 0.8,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [4.492325394625613,23.193081354960484],
      y: 34.4,
      w: 1.4,
      h: 2.4,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 2.6,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-1.3930813549604855,28.49232539462561],
      y: 34.4,
      w: 1.4,
      h: 2.4,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 2.6,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-6.6923253946256125,22.606918645039514],
      y: 34.4,
      w: 1.4,
      h: 2.4,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 2.6,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-0.806918645039514,17.307674605374388],
      y: 34.4,
      w: 1.4,
      h: 2.4,
      stages: 1,
      belfry: { n: 1, w: 0.6, h: 0.6 },
      slot: 'trim',
      color: '86a596',
      trim: '86a596',
      top: 'pyramid',
      topH: 2.6,
      topSlot: 'roof2',
      topColor: '86a596',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'cupola',
      at: [-1.1,22.9],
      y: 41,
      r: 2.9,
      n: 8,
      columns: 8,
      drum: 5.4,
      rise: 3.2,
      shape: 'bell',
      color: '5f7a6c',
      trim: '86a596',
      dome: '86a596',
      roofSlot: 'roof2',
      finial: false
    },
    {
      t: 'cupola',
      at: [-1.1,22.9],
      y: 49.4,
      r: 1.7,
      n: 8,
      columns: 8,
      drum: 3.6,
      rise: 2,
      shape: 'bell',
      color: '5f7a6c',
      trim: '86a596',
      dome: '86a596',
      roofSlot: 'roof2',
      finial: false
    },
    {
      t: 'turned',
      at: [-1.1,22.9],
      slot: 'roof2',
      color: '86a596',
      n: 8,
      deg: 25.5,
      layers: [[54.4,0.75],[56,0.55],[60,0.08]]
    },
    { t: 'finial', at: [-1.1,59.8,22.9], h: 3.2, kind: 'vane' },
    { t: 'chimneys', at: [[8.4,-27.6,21,1,1]], pots: 0 }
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

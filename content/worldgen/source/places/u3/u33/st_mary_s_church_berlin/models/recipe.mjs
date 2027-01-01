// St. Mary's Church, Berlin: Medieval brick hall church near the television tower: a steep red tile roof, pointed windows between buttresses, and a pale stone west tower with the open Gothic crown and green copper spire that Carl Gotthard Langhans added in 1790.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_berlin',
  title: 'St. Mary\'s Church, Berlin',
  anchor: [13.407228,52.520547],
  heading: 85,
  description: 'Medieval brick hall church near the television tower: a steep red tile roof, pointed windows between buttresses, and a pale stone west tower with the open Gothic crown and green copper spire that Carl Gotthard Langhans added in 1790.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-9.49,-13.25],[2.35,-13.12],[2.46,-33.18],[1.94,-35.6],[1.3,-36.57],[-0.74,-38.2],[-1.8,-38.65],[-4.53,-38.71],[-5.85,-38.29],[-7.82,-36.63],[-8.45,-35.59],[-9.2,-33.29]]
    }
  ]
};

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '9c5c49',
    wall2: 'bfb29d',
    trim: 'bfa287',
    roof: 'a55a45',
    roof2: '86a898',
    base: '8d8579',
    glass: '3a444a',
    door: '5a3a28',
    gold: 'd8ae45'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_limestone',
    trim: 'stone_sandstone',
    roof: 'tile_flat',
    roof2: 'metal_copper',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-3.6,2.6,22.8,50.4,0] },
      h: 16.4,
      floors: 1,
      face: { style: 'gothic', bay: 7.4, w: 2.6, h: 0.72, lights: [3,5], trim: 'b98a70' },
      faces: { "0": 'blank' },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      corniceColor: '8c4a37',
      roof: { type: 'gable', dir: 90, rise: 18, maxGable: 30, over: 0.3, gableColor: '9c5c49' }
    },
    {
      of: 'part:0',
      h: 13.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.2, w: 1.9, h: 0.72, lights: [3,5], trim: 'b98a70' },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      corniceColor: '8c4a37',
      roof: { type: 'hip', rise: 11.6, over: 0.3 }
    },
    {
      of: { rect: [-3.6,34,23.4,12.8,0] },
      h: 17.6,
      floors: [9.6,8],
      slot: 'wall2',
      face: { style: 'lancet', bay: 7.4, w: 1.4, h: 0.5, rows: { "0": 'blank' } },
      base: { h: 1.6, out: 0.3 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.2 }
    },
    {
      of: { rect: [-3.7,33.9,12.6,12.6,0] },
      h: 47.6,
      floors: [17.6,10,10,10],
      slot: 'wall2',
      face: {
        style: 'lancet',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        lights: [2,4],
        rows: { "0": 'blank', "1": { glass: 'a4967f', lights: [1,1] }, "2": { glass: 'a4967f', lights: [1,1] } }
      },
      base: false,
      courses: true,
      quoins: 'a89a84',
      cornice: 'classical',
      corniceColor: 'c7b89d',
      roof: { type: 'flat', parapet: 1, coping: 'c7b89d', color: '7d8a80' }
    },
    {
      of: { rect: [11.6,14.05,8.4,7.3,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 99, w: 2, h: 0.66, lights: [2,3], trim: 'b98a70' },
      cornice: 'simple',
      corniceColor: '8c4a37',
      roof: { type: 'gable', dir: 0, rise: 4.6, over: 0.15, gableColor: '9c5c49' }
    },
    {
      of: { rect: [11.6,6.05,8.4,7.3,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 99, w: 2, h: 0.66, lights: [2,3], trim: 'b98a70' },
      cornice: 'simple',
      corniceColor: '8c4a37',
      roof: { type: 'gable', dir: 0, rise: 4.6, over: 0.15, gableColor: '9c5c49' }
    },
    {
      of: { rect: [11.6,-1.95,8.4,7.3,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 99, w: 2, h: 0.66, lights: [2,3], trim: 'b98a70' },
      cornice: 'simple',
      corniceColor: '8c4a37',
      roof: { type: 'gable', dir: 0, rise: 4.6, over: 0.15, gableColor: '9c5c49' }
    },
    {
      of: { rect: [11.6,-9.95,8.4,7.3,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 99, w: 2, h: 0.66, lights: [2,3], trim: 'b98a70' },
      cornice: 'simple',
      corniceColor: '8c4a37',
      roof: { type: 'gable', dir: 0, rise: 4.6, over: 0.15, gableColor: '9c5c49' }
    },
    {
      of: { rect: [-13.2,-26.5,6,10,0] },
      h: 5,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.2, h: 0.72, lights: [3,5], trim: 'b98a70' },
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [5.6,-26,6,7,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.2, h: 0.72, lights: [3,5], trim: 'b98a70' },
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [3], bay: 7.4, w: 1, d: 1.4, h: 13.4 },
    { t: 'buttresses', mass: 0, edges: [1], bay: 7.4, w: 1, d: 1.4, h: 14.4 },
    { t: 'buttresses', mass: 1, edges: 'all', n: 1, w: 0.9, d: 1.3, h: 11.4 },
    {
      t: 'portal',
      mass: 2,
      edge: 0,
      slot: 'wall2',
      w: 6,
      h: 6.4,
      d: 0.8,
      rise: 3,
      doorW: 2.8,
      doorH: 4.8,
      head: 'pointed'
    },
    { t: 'window', mass: 2, edge: 0, y: 10.6, w: 2.8, h: 6, lights: [3,4] },
    { near: 1, t: 'clock', mass: 3, edge: 0, y: 45.2, r: 1.2 },
    { near: 1, t: 'clock', mass: 3, edge: 1, y: 45.2, r: 1.2 },
    {
      t: 'tower',
      slot: 'wall2',
      color: 'c7b89d',
      at: [-3.7,33.9],
      w: 8.8,
      y: 47.8,
      h: 13.4,
      stages: [2.2,11.2],
      shrink: 0.97,
      faces: { "0": null },
      belfry: { n: 3, w: 1.5, h: 0.74, head: 'pointed', lights: [1,3] },
      cornice: 'classical',
      top: 'flat',
      parapet: 0.9
    },
    {
      t: 'turned',
      slot: 'wall2',
      color: 'c7b89d',
      at: [-9,28.6],
      n: 8,
      layers: [[47.4,1],[53,0.95],[53.1,1.2],[53.6,1.2]]
    },
    { t: 'turned', slot: 'roof2', color: '86a898', at: [-9,28.6], n: 8, layers: [[53.6,1.05],[55,0.5],[59.4,0.04]] },
    {
      t: 'turned',
      near: 1,
      slot: 'roof2',
      color: '86a898',
      at: [-7.5,30.1],
      n: 6,
      layers: [[61,0.6],[63.4,0.55],[67,0.03]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      color: 'c7b89d',
      at: [1.6,28.6],
      n: 8,
      layers: [[47.4,1],[53,0.95],[53.1,1.2],[53.6,1.2]]
    },
    { t: 'turned', slot: 'roof2', color: '86a898', at: [1.6,28.6], n: 8, layers: [[53.6,1.05],[55,0.5],[59.4,0.04]] },
    {
      t: 'turned',
      near: 1,
      slot: 'roof2',
      color: '86a898',
      at: [0.1,30.1],
      n: 6,
      layers: [[61,0.6],[63.4,0.55],[67,0.03]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      color: 'c7b89d',
      at: [1.6,39.2],
      n: 8,
      layers: [[47.4,1],[53,0.95],[53.1,1.2],[53.6,1.2]]
    },
    { t: 'turned', slot: 'roof2', color: '86a898', at: [1.6,39.2], n: 8, layers: [[53.6,1.05],[55,0.5],[59.4,0.04]] },
    {
      t: 'turned',
      near: 1,
      slot: 'roof2',
      color: '86a898',
      at: [0.1,37.7],
      n: 6,
      layers: [[61,0.6],[63.4,0.55],[67,0.03]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      color: 'c7b89d',
      at: [-9,39.2],
      n: 8,
      layers: [[47.4,1],[53,0.95],[53.1,1.2],[53.6,1.2]]
    },
    { t: 'turned', slot: 'roof2', color: '86a898', at: [-9,39.2], n: 8, layers: [[53.6,1.05],[55,0.5],[59.4,0.04]] },
    {
      t: 'turned',
      near: 1,
      slot: 'roof2',
      color: '86a898',
      at: [-7.5,37.7],
      n: 6,
      layers: [[61,0.6],[63.4,0.55],[67,0.03]]
    },
    {
      t: 'tower',
      slot: 'wall2',
      color: 'c7b89d',
      at: [-3.7,33.9],
      n: 8,
      w: 6.2,
      y: 61.2,
      h: 9.6,
      stages: [1.4,8.2],
      shrink: 0.97,
      faces: { "0": null },
      belfry: { n: 1, w: 1.25, h: 0.76, head: 'pointed', lights: [1,2] },
      cornice: 'classical',
      top: 'cone',
      topH: 17,
      topSlot: 'roof2',
      topColor: '86a898',
      over: 0.3,
      finial: 'cross',
      finialH: 3
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-0.4,33.9],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-1.367,36.233],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-3.7,37.2],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-6.033,36.233],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-7,33.9],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-6.033,31.567],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-3.7,30.6],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'roof2',
      color: '86a898',
      at: [-1.367,31.567],
      n: 5,
      layers: [[70.6,0.34],[71.6,0.3],[74,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      slot: 'roof2',
      color: '86a898',
      at: [-3.6,-21.6],
      n: 6,
      layers: [[24,0.5],[27.5,0.45],[31.5,0.03]]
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

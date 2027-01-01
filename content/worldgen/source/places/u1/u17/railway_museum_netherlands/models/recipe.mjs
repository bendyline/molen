// Railway Museum (Netherlands): The Spoorwegmuseum in Utrecht: the pink stucco Maliebaan station with its clock, bunting and red-columned porch, a timber water tower, and behind the tracks the long brick exhibition halls under many gabled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'railway_museum_netherlands',
  title: 'Railway Museum (Netherlands)',
  anchor: [5.13186152,52.08702362],
  heading: -71.565,
  description: 'The Spoorwegmuseum in Utrecht: the pink stucco Maliebaan station with its clock, bunting and red-columned porch, a timber water tower, and behind the tracks the long brick exhibition halls under many gabled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-87.86,-24.02],[-87.75,11.14],[-71.74,28.43],[-34.78,46.47],[-24.98,38.76],[-12.44,39.8],[-11.34,27.45],[5.08,28.55],[20.51,16.25],[35.01,17.4],[87.17,-23.97],[88.1,-37.42],[-22.65,-45.95],[-70.75,-45.78],[-84.39,-45.49]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c99b86', trim: 'eadfce', roof: '5c6068', base: '8a6a5c', glass: '343e46', door: '3a2a26', wall2: '8c5845' },
  mat: { wall: 'stucco', roof: 'slate', wall2: 'brick' },
  masses: [
    {
      of: { rect: [18,-62,10,9,3] },
      h: 13,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.7 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-2,-63,30,8,3] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.3, w: 1.5 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25 }
    },
    {
      of: { rect: [38,-61,30,8,3] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.3, w: 1.5 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25 }
    },
    {
      of: { rect: [82,-59,58,7,3] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: 'plan',
      h: 7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-78,-17,15.199999999999989,50,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [-62,-8,15.199999999999996,68,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [-46,-3,15.200000000000003,78,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [-30,-3.5,15.200000000000003,75,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [-14,-7,15.200000000000001,66,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [2,-9.5,15.2,59,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [18,-11.5,15.200000000000001,51,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [34,-13.5,15.200000000000003,43,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    },
    {
      of: { rect: [50,-14,15.200000000000003,40,0] },
      y: 7,
      h: 0.3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, gableColor: '6e8490' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, w: 8, h: 0.6, rise: 2.4, out: 0.3 },
    { t: 'veranda', mass: 0, edge: 2, depth: 3, h: 5, bay: 2.5, r: 0.18, color: '8c2f28', roofColor: 'eadfce' },
    { t: 'clock', mass: 0, edge: 2, y: 6.9, r: 0.9 },
    { t: 'bands', mass: 0, edges: [2], ys: [5.3], h: 0.9, d: 3.2, color: 'eadfce' },
    { t: 'boxes', color: 'b3332c', at: [[14,4.6,-70.10000000000001,1.9,0.8,0.2]] },
    { t: 'boxes', color: 'f0ece4', at: [[16,4.6,-70,1.9,0.8,0.2]] },
    { t: 'boxes', color: 'b3332c', at: [[18,4.6,-69.9,1.9,0.8,0.2]] },
    { t: 'boxes', color: 'f0ece4', at: [[20,4.6,-69.80000000000001,1.9,0.8,0.2]] },
    { t: 'boxes', color: 'b3332c', at: [[22,4.6,-69.7,1.9,0.8,0.2]] },
    { t: 'finial', at: [18,-62], y: 14, kind: 'ball', h: 1.4 },
    { t: 'flag', at: [14,-62], y: 14, h: 5, color: 'b0302c' },
    {
      t: 'rods',
      color: '5a4030',
      lines: [
        [[-99,0,-55],[-97.65,13,-53.65],0.25],
        [[-93,0,-55],[-94.35,13,-53.65],0.25],
        [[-93,0,-49],[-94.35,13,-50.35],0.25],
        [[-99,0,-49],[-97.65,13,-50.35],0.25]
      ]
    },
    { t: 'turned', at: [-96,-52], n: 8, color: '6e4a34', layers: [[13,3.2],[13.3,3.2]] },
    { t: 'turned', at: [-96,-52], n: 8, color: '7a543c', layers: [[13.3,2.4],[16.5,2.4]] },
    { t: 'turned', at: [-96,-52], n: 8, color: '4a3a30', layers: [[16.5,3],[18.6,0.2]] }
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

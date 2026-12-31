// Biltmore Estate: George Vanderbilt's country house of 1895 in the French Renaissance style: a limestone front with an ornate entrance tower, an octagonal stair tower, a glass-roofed winter garden and steep slate roofs with dormers and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'biltmore_estate',
  title: 'Biltmore Estate',
  anchor: [-82.55308382,35.54079485],
  heading: -68.199,
  description: 'George Vanderbilt\'s country house of 1895 in the French Renaissance style: a limestone front with an ornate entrance tower, an octagonal stair tower, a glass-roofed winter garden and steep slate roofs with dormers and tall chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -60.5,
    z: -31.6,
    step: 8,
    nx: 25,
    h: [-10.9,-10.8,-10.8,-10.9,-10.7,-10.4,-9.6,-8.8,-8.1,-7.5,-7.2,-6.9,-6.7,-6.6,-6.5,-6.1,-5.7,-5.2,-4.7,-4.5,-4.3,-4.8,-5.5,-6.9,-8.4,-9.4,-9.1,-9,-8.7,-8.3,-7.8,-7.3,-6.6,-5.9,-5.4,-5,-4.8,-4.9,-5,-5.1,-4.8,-4.6,-4.2,-3.8,-3.7,-3.7,-4.2,-4.9,-6.2,-7.6,-7.9,-7.4,-6.8,-6.4,-5.8,-5.3,-4.7,-4,-3.3,-2.9,-2.6,-2.8,-3.2,-3.4,-3.6,-3.6,-3.4,-3.3,-3.1,-3,-3.2,-3.5,-4.1,-4.7,-6.1,-6.3,-5.6,-4.8,-4.1,-3.4,-2.8,-2.1,-1.4,-0.9,-0.9,-1.1,-1.2,-1.5,-1.8,-2.2,-2.4,-2.4,-2.4,-2.3,-2.2,-2.3,-2.5,-3,-3.5,-4.6,-4.9,-4,-3.1,-2.2,-1.3,-0.4,-0.2,0,0.1,0.4,0.3,0.1,-0.5,-0.8,-1.1,-1.2,-1.3,-1.5,-1.4,-1.3,-1.3,-1.5,-1.9,-2.3,-3,-3.8,-2.8,-1.7,-0.6,-0.2,0.2,0.4,0.8,1.1,0.9,0.6,0.3,0.1,-0.1,-0.3,-0.6,-0.7,-0.7,-0.6,-0.6,-0.7,-0.9,-1,-1.3,-1.6,-2.7,-1.9,-1.2,-0.5,0.1,0.5,0.7,0.7,0.6,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.3,-0.2,-0.4,-0.5,-0.5,-0.4,-0.4,-0.6,-0.9,-1.3,-2.4,-1.7,-1.1,-0.4,0,0,0.1,0.1,0.2,0.1,0.1,-0.1,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-1.1,-2.1,-1.6,-1.3,-1,-0.7,-0.6,-0.6,-0.5,-0.4,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-0.9,-1,-1.2,-1.3,-1.1,-0.9,-1,-1.3,-2.1,-2.3,-1.8,-1.7,-1.5,-1.2,-1,-0.9,-0.9,-0.8,-0.8,-0.9,-1,-1.1,-1.1,-1.2,-1.4,-1.5,-1.8,-1.9,-2,-2,-2,-2.1,-2.5,-3.1,-2.4,-2,-1.8,-1.7,-1.5,-1.3,-1.2,-1.2,-1.2,-1.2,-1.3,-1.4,-1.4,-1.6,-1.7,-1.9,-2.2,-2.5,-2.7,-2.9,-3.1,-3.1,-3.3,-4.1,-5,-2.4,-2.1,-1.9,-1.8,-1.7,-1.6,-1.5,-1.5,-1.6,-1.6,-1.6,-1.7,-1.8,-1.9,-2.2,-2.5,-2.8,-3.2,-3.6,-3.9,-4.3,-4.6,-5.1,-5.9,-7,-2.3,-2.1,-2,-2,-2,-1.9,-1.8,-1.8,-1.8,-1.8,-1.9,-1.9,-2.1,-2.3,-2.6,-2.9,-3.4,-3.9,-4.4,-4.9,-5.4,-6,-6.7,-7.6,-8.8]
  }
};

const design = {
  deg: -6.6,
  tone: {
    wall: 'cfc5ae',
    trim: 'dcd3be',
    roof: '656c75',
    base: 'b5ab96',
    glass: '37424b',
    door: '4b3526',
    metal: '5b6d66',
    gold: '8a8f86'
  },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-36.55,11.28],[0.31,7.01],[-0.67,-1.43],[18.2,-3.62],[19.18,4.83],[31.1,3.45],[28,-23.37],[-14.22,-18.49],[-13.59,-13.02],[-39.41,-10.04]]
      },
      h: 14.4,
      floors: [6,4.8,3.6],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 56, over: 0.35, trim: 'cfc6b0', top: 16.5 }
    },
    {
      of: { ring: [[-49.48,24.75],[-35.18,23.1],[-39.42,-13.56],[-53.27,-12.36],[-56.08,-8.81],[-55.45,-3.35],[-52.05,0.79]] },
      h: 12.6,
      floors: [6.4,5],
      face: { style: 'classical', bay: 3.9, w: 2, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 57, over: 0.35, trim: 'cfc6b0' }
    },
    {
      of: { rect: [-4.6,12.46,13.6,17.7,-6.6] },
      h: 18.2,
      floors: [6.6,5.8,5.4],
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: true,
      roof: { type: 'hip', pitch: 67, over: 0.35, trim: 'cfc6b0', crest: true }
    },
    {
      of: { rect: [25.86,10.35,12.2,16.5,-6.6] },
      h: 15.4,
      floors: [6,4.8,4.2],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 63, over: 0.35, trim: 'cfc6b0', crest: true }
    },
    {
      of: { rect: [43.44,9.62,22.9,13.5,-6.6] },
      h: 9.6,
      floors: [5.2,4.4],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 54, over: 0.35, trim: 'cfc6b0' }
    },
    {
      of: { rect: [48.12,16.58,9,20,-6.6] },
      h: 10.4,
      floors: [5.6,4.6],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 61, over: 0.35, trim: 'cfc6b0' }
    },
    {
      of: { rect: [36.13,-19.18,18.2,9.4,-6.6] },
      h: 12,
      floors: [5.6,4.4,2],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 57, over: 0.35, trim: 'cfc6b0' }
    },
    {
      of: { rect: [32.5,-10.61,9,8.4,-6.6] },
      h: 9.6,
      floors: [5.2,4.4],
      face: { style: 'classical', bay: 3.9, w: 1.7, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 50, over: 0.35, trim: 'cfc6b0' }
    },
    {
      of: { circle: [-7.53,-18.05,6.9,8,15.9] },
      h: 17.4,
      floors: [6.2,5.2,4.6],
      y: 0.02,
      face: { style: 'classical', bay: 99, w: 1.9, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat', n: 1 },
      cornice: 'classical',
      courses: [1,2],
      roof: { type: 'cone', rise: 12.5, finialH: 2 }
    },
    {
      of: { circle: [18.52,-20.87,6.9,8,15.9] },
      h: 17.4,
      floors: [6.2,5.2,4.6],
      y: 0.02,
      face: { style: 'classical', bay: 99, w: 1.9, h: 0.62, lights: [2,3], stoneBars: true, surround: 'flat', n: 1 },
      cornice: 'classical',
      courses: [1,2],
      roof: { type: 'cone', rise: 12.5, finialH: 2 }
    },
    {
      of: { circle: [-16.74,10.19,6.4,8,15.9] },
      y: 0.02,
      h: 18.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'cone', rise: 9.5, finialH: 2 }
    },
    {
      of: { circle: [9.9,5.5,8,8,15.9] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 3.6, h: 0.76, sillAt: 0.08, lights: [4,4] },
      cornice: 'classical',
      roof: { type: 'cone', rise: 6.2, slot: 'glass', color: '8fa7a6', ribs: 'c9cfc6', finialH: 1.4 }
    },
    {
      of: {
        ring: [[101.4,-5.1],[102.3,4.5],[98,4.9],[101.2,35],[122,32.7],[123.4,45.5],[107.5,47],[107.8,48.8],[74,52.7],[73.6,49.2],[63.9,50.4],[62.7,39.6],[73.8,38.6],[70.6,10.3],[61.4,11.4],[60,-0.6]]
      },
      h: 6.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.9,
        w: 1.4,
        h: 0.5,
        lights: [2,3],
        stoneBars: true,
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.9, w: 1.9 } }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 48, over: 0.35, trim: 'cfc6b0', top: 5.6 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0,4], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1 },
    { t: 'dormers', mass: 0, edges: [8,6], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1 },
    { t: 'dormers', mass: 1, edges: [0], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 2 },
    { t: 'dormers', mass: 1, edges: [2], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 4 },
    { t: 'dormers', mass: 3, edges: [0], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 2 },
    { t: 'dormers', mass: 4, edges: [0], bay: 5.4, w: 2, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 2 },
    { t: 'dormers', mass: 4, edges: [2], bay: 5.4, w: 2, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 4 },
    { t: 'dormers', mass: 5, edges: [0], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 1 },
    { t: 'dormers', mass: 5, edges: [1], bay: 5.4, w: 2, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 2 },
    { t: 'dormers', mass: 6, edges: [2], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 3 },
    { t: 'dormers', mass: 6, edges: [1], bay: 5.4, w: 2.3, h: 3, in: 0.15, rise: 2.5, slot: 'wall', near: 1, n: 1 },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      w: 7.4,
      h: 5.2,
      rise: 4.4,
      out: 0.3,
      window: { w: 3, h: 3.4, y: 1, head: 'round', lights: [3,3] }
    },
    { t: 'gable', mass: 2, edge: 1, w: 4, h: 3.6, rise: 3.4 },
    { t: 'gable', mass: 2, edge: 3, w: 4, h: 3.6, rise: 3.4 },
    { t: 'balustrade', mass: 2, edge: 0, d: 0.1, near: 1 },
    { t: 'buttresses', mass: 2, edges: [0], n: 1, w: 1.5, d: 1.2, h: 18, pinnacle: 6 },
    { t: 'portal', mass: 2, edge: 0, w: 6.6, h: 7.4, d: 1.1, doorW: 3.2, doorH: 5.4, rise: 2.4, near: 1 },
    { t: 'window', mass: 2, edge: 0, y: 8.6, w: 4.4, h: 4.2, head: 'segment', lights: [4,3] },
    { t: 'window', mass: 2, edge: 0, y: 14, w: 4.4, h: 3.2, head: 'flat', lights: [4,2] },
    { t: 'window', mass: 10, edge: 6, y: 2.6, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 5, y: 4.6, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 4, y: 6.6, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 6, y: 9, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 5, y: 11, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 4, y: 13, w: 2.7, h: 3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'arcade', near: 1, mass: 0, edge: 8, depth: 2.6, h: 6, bay: 4.2, w: 3, open: 5, rise: 1.1 },
    { t: 'arcade', near: 1, mass: 0, edge: 6, u0: 10, u1: 26, depth: 2.6, h: 6.2, bay: 4, w: 2.9, open: 5, rise: 1.1 },
    {
      t: 'chimneys',
      color: 'c9bfa8',
      pots: 0,
      at: [[-30.21,-0.13,35.6,3,1.3,-6.6],[-20.28,-1.28,35.6,3,1.3,-6.6],[-6.65,-5.27,35.6,3,1.3,-6.6],[2.27,-10.83,35.6,3,1.3,-6.6],[13.69,-12.15,35.6,3,1.3,-6.6],[25.02,-9.94,35.6,3,1.3,-6.6]]
    },
    {
      t: 'chimneys',
      color: 'c9bfa8',
      pots: 0,
      at: [[-49.29,4.7,27,1.4,2.6,-6.6],[-39.64,10.63,27,1.4,2.6,-6.6],[29.31,9.7,32.5,1.4,2.6,-6.6],[22.36,10.5,32.5,1.4,2.6,-6.6],[38.42,10.15,22.5,1.4,2.6,-6.6],[44.27,-17.6,24,1.4,2.6,-6.6]]
    }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

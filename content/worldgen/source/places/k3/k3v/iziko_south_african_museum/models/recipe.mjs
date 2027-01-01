// Iziko South African Museum: The South African Museum of 1897 at the upper end of the Company's Garden in Cape Town: a cream yellow front with white pilasters and arched windows, a projecting entrance block with three arches, and above it a small attic with three windows, scrolls and a crest; plain later wings lie behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iziko_south_african_museum',
  title: 'Iziko South African Museum',
  anchor: [18.41498508,-33.92888487],
  heading: -49.185,
  description: 'The South African Museum of 1897 at the upper end of the Company\'s Garden in Cape Town: a cream yellow front with white pilasters and arched windows, a projecting entrance block with three arches, and above it a small attic with three windows, scrolls and a crest; plain later wings lie behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.5,
    z: -43.7,
    step: 6,
    nx: 17,
    h: [-1.3,-1,-0.7,-0.6,-0.8,-0.9,-0.7,-0.5,-0.4,-0.4,-0.3,-0.3,-0.5,-1.1,-1.6,-2,-2.5,-1,-0.7,-0.4,-0.3,-0.5,-0.5,-0.4,-0.5,-0.6,-0.6,-0.4,-0.5,-1,-1.5,-2.1,-2.6,-3.1,-0.6,-0.4,-0.2,-0.2,-0.3,-0.4,-0.5,-0.7,-1,-1,-0.8,-0.8,-1.2,-1.8,-2.5,-3.2,-3.7,-0.4,-0.1,0,0,-0.1,-0.4,-0.5,-0.8,-1.3,-1.3,-1.2,-1.2,-1.4,-2.1,-2.9,-3.6,-4.2,-0.1,0.1,0.4,0.4,0.1,-0.1,-0.4,-0.7,-1,-1.3,-1.4,-1.4,-1.8,-2.5,-3.2,-4,-4.2,0.2,0.4,0.6,0.6,0.4,0.1,-0.2,-0.4,-0.8,-1.1,-1.4,-1.6,-2,-2.7,-3.5,-3.8,-4,0.5,0.7,0.8,0.8,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.1,-1.4,-1.9,-2.6,-3.1,-3.5,-3.8,0.6,0.9,1.1,1.1,0.8,0.5,0.3,0,-0.2,-0.5,-0.8,-1.1,-1.6,-2.3,-2.8,-3.3,-3.7,0.7,1,1.5,1.4,1.1,0.8,0.5,0.4,0.1,-0.2,-0.6,-1,-1.6,-2.1,-2.6,-3.2,-3.7,0.6,0.9,1.3,1.6,1.4,1.1,0.9,0.9,0.7,0.3,-0.5,-1.1,-1.6,-2.1,-2.8,-3.4,-3.9,0.4,0.9,1.3,1.5,1.6,1.4,1.3,1.4,1.3,0.4,-0.4,-1.1,-1.7,-2.4,-3.1,-3.8,-4.3,0.5,1,1.4,1.6,1.7,1.6,1.6,1.6,1.1,0.3,-0.5,-1.2,-2,-2.7,-3.5,-4.2,-4.6,0.5,1.1,1.6,1.9,1.9,1.8,1.6,1.2,0.7,0.1,-0.7,-1.5,-2.3,-3.1,-3.8,-4.4,-4.9,0.5,1,1.5,2.2,2.3,1.9,1.3,0.9,0.4,-0.3,-1,-1.8,-2.6,-3.4,-4.1,-4.7,-5.1,0.1,0.8,1.3,2,2.3,1.4,0.9,0.6,0.1,-0.8,-1.5,-2.1,-3,-3.8,-4.6,-5.1,-5.6,-0.6,0.2,0.9,1.1,1,0.7,0.1,-0.3,-0.7,-1.4,-2.1,-2.8,-3.6,-4.5,-5.1,-5.7,-6.2]
  }
};

const design = {
  front: 35,
  bury: 2,
  tone: { wall: 'eadb9d', wall2: 'e4e0d4', trim: 'f5f3ec', roof: '707981', base: 'efece2', glass: '47322c', door: '39424a' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: {
        ring: [[38.6,-28.1],[38.3,-33.4],[36.6,-36.2],[32.6,-39],[29.4,-39.5],[-35.4,-39.5],[-35.3,-35],[-38.3,-35],[-40.1,-32.9],[-40,-9],[-40.3,39.7],[-34.5,34.6],[22.6,37.1],[22.7,30.4],[26.2,30.4],[26.2,-24.9],[38.2,-24.9]]
      },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { bay: 5, w: 1.7, h: 0.45, lights: [2,2], surround: 'none', glass: '4a5358' },
      faces: { "13": 'blank', "14": 'blank', "15": 'blank' },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, color: 'b7b3a8' }
    },
    {
      of: { rect: [32,21.6,10,19,0] },
      h: 10,
      floors: [5,5],
      face: {
        bay: 4.4,
        w: 1.65,
        h: 0.62,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'arch',
        trim: 'f5f3ec',
        rows: {
          "0": { bay: 4.4, w: 2.2, h: 0.46, sillAt: 0.34, head: 'flat', lights: [3,2], surround: 'flat', trim: 'f5f3ec' },
          "1": { bay: 4.4, w: 1.65, h: 0.66, head: 'round', sillAt: 0.14, lights: [2,3], surround: 'arch', trim: 'f5f3ec' }
        }
      },
      base: { h: 1.1, color: 'f5f3ec' },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.1,
      pilasters: { bay: 4.4, w: 0.62, d: 0.16, y: 0.9, caps: true, color: 'f5f3ec', edges: [1] },
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.3, verge: 'none' }
    },
    {
      of: { rect: [32,-10.9,10,25.2,0] },
      h: 10,
      floors: [5,5],
      face: {
        bay: 4.4,
        w: 1.65,
        h: 0.62,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'arch',
        trim: 'f5f3ec',
        rows: {
          "0": { bay: 4.4, w: 2.2, h: 0.46, sillAt: 0.34, head: 'flat', lights: [3,2], surround: 'flat', trim: 'f5f3ec' },
          "1": { bay: 4.4, w: 1.65, h: 0.66, head: 'round', sillAt: 0.14, lights: [2,3], surround: 'arch', trim: 'f5f3ec' }
        }
      },
      base: { h: 1.1, color: 'f5f3ec' },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.1,
      pilasters: { bay: 4.4, w: 0.62, d: 0.16, y: 0.9, caps: true, color: 'f5f3ec', edges: [1] },
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.3, verge: 'none' }
    },
    {
      of: { rect: [35,6.7,11,10.8,0] },
      h: 10.5,
      floors: [5.4,5.1],
      face: 'blank',
      base: { h: 0.9, color: 'f5f3ec' },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      quoins: 'f5f3ec',
      roof: { type: 'hip', pitch: 36, over: 0.1 }
    },
    {
      of: { rect: [38.6,6.7,2,3.8,0] },
      y: 10.5,
      h: 3.1,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'flat', color: 'c9c6bb' }
    },
    {
      of: { rect: [-12,0,32,42,0] },
      h: 9.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, color: 'b7b3a8' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 2.3000000000000003,
      y: 0.35,
      w: 2.1,
      h: 4,
      head: 'round',
      surround: 'arch',
      trim: 'f5f3ec',
      glass: '39424a',
      lights: [2,3]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 2.3000000000000003,
      y: 6.3,
      w: 1.5,
      h: 2.4,
      head: 'flat',
      surround: 'pediment',
      trim: 'f5f3ec',
      lights: [2,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 5.4,
      y: 0.35,
      w: 2.1,
      h: 4,
      head: 'round',
      surround: 'arch',
      trim: 'f5f3ec',
      glass: '39424a',
      lights: [2,3]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 5.4,
      y: 6.3,
      w: 1.5,
      h: 2.4,
      head: 'flat',
      surround: 'pediment',
      trim: 'f5f3ec',
      lights: [2,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 8.5,
      y: 0.35,
      w: 2.1,
      h: 4,
      head: 'round',
      surround: 'arch',
      trim: 'f5f3ec',
      glass: '39424a',
      lights: [2,3]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 8.5,
      y: 6.3,
      w: 1.5,
      h: 2.4,
      head: 'flat',
      surround: 'pediment',
      trim: 'f5f3ec',
      lights: [2,2]
    },
    { t: 'relief', near: 1, mass: 3, edge: 1, x: 0.5500000000000007, y: 0.3, w: 0.7, h: 9.9, d: 0.4, color: 'f5f3ec' },
    { t: 'relief', near: 1, mass: 3, edge: 1, x: 3.8500000000000005, y: 0.3, w: 0.7, h: 9.9, d: 0.3, color: 'f5f3ec' },
    { t: 'relief', near: 1, mass: 3, edge: 1, x: 6.95, y: 0.3, w: 0.7, h: 9.9, d: 0.3, color: 'f5f3ec' },
    { t: 'relief', near: 1, mass: 3, edge: 1, x: 10.25, y: 0.3, w: 0.7, h: 9.9, d: 0.4, color: 'f5f3ec' },
    { t: 'relief', near: 1, mass: 3, edge: 1, y: 4.95, w: 10.8, h: 0.55, d: 0.55, color: 'f5f3ec' },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 0.95,
      y: 0.8,
      w: 0.6,
      h: 1.7,
      head: 'round',
      surround: 'none',
      glass: '39424a',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 1.9,
      y: 0.8,
      w: 0.6,
      h: 1.7,
      head: 'round',
      surround: 'none',
      glass: '39424a',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 2.8499999999999996,
      y: 0.8,
      w: 0.6,
      h: 1.7,
      head: 'round',
      surround: 'none',
      glass: '39424a',
      lights: [1,2]
    },
    {
      t: 'prism',
      slot: 'trim',
      of: { ring: [[39.6,4.800000000000001],[38.8,4.800000000000001],[38.8,3.5],[39.6,3.5]] },
      y: 10.5,
      h: 0.9
    },
    {
      t: 'prism',
      near: 1,
      slot: 'trim',
      of: { ring: [[39.6,4.800000000000001],[38.8,4.800000000000001],[38.8,4.2],[39.6,4.2]] },
      y: 11.38,
      h: 0.8
    },
    {
      t: 'turned',
      near: 1,
      at: [39,4.6],
      slot: 'roof',
      color: '707981',
      n: 6,
      layers: [[13.6,0.3],[14.4,0.12],[16,0.02]]
    },
    { t: 'prism', slot: 'trim', of: { ring: [[39.6,8.6],[38.8,8.6],[38.8,9.9],[39.6,9.9]] }, y: 10.5, h: 0.9 },
    { t: 'prism', near: 1, slot: 'trim', of: { ring: [[39.6,8.6],[38.8,8.6],[38.8,9.2],[39.6,9.2]] }, y: 11.38, h: 0.8 },
    {
      t: 'turned',
      near: 1,
      at: [39,8.8],
      slot: 'roof',
      color: '707981',
      n: 6,
      layers: [[13.6,0.3],[14.4,0.12],[16,0.02]]
    },
    {
      t: 'turned',
      at: [39,6.7],
      slot: 'trim',
      color: 'ece6d2',
      n: 10,
      layers: [[13.7,1.2],[14.2,1.1],[14.5,0.75],[15,0.8],[15.4,0.5],[15.7,0.06]]
    },
    { t: 'steps', mass: 3, edge: 1, w: 10.4, n: 4, h: 0.35, out: 0.8 },
    { t: 'flag', near: 1, at: [42.6,0,14.6], h: 11.5, color: '3c6b46' },
    { t: 'flag', near: 1, at: [42.6,0,-1.4], h: 11.5, color: '3c6b46' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

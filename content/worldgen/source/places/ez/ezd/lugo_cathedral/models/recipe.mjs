// Lugo Cathedral: The cathedral of Lugo in Galicia, built and added to over nine centuries. A tall clock tower stands by the north door, a round Baroque chapel closes the east end, and two lighter towers flank the west front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lugo_cathedral',
  title: 'Lugo Cathedral',
  anchor: [-7.5582509,43.0091731],
  heading: 74,
  description: 'The cathedral of Lugo in Galicia, built and added to over nine centuries. A tall clock tower stands by the north door, a round Baroque chapel closes the east end, and two lighter towers flank the west front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.5,
    z: -62.9,
    step: 6,
    nx: 16,
    h: [5.8,5.6,5.5,5.4,5.4,5.3,5.2,5.1,4.9,4.8,4.7,4.7,4.7,4.7,4.7,4.8,5.4,5.2,5.1,5,4.9,4.8,4.8,4.7,4.5,4.4,4.3,4.3,4.3,4.4,4.4,4.5,4.9,4.8,4.7,4.6,4.5,4.4,4.3,4.2,4.1,3.9,3.9,3.9,3.9,4,4.1,4.3,4.5,4.4,4.2,4.1,4,3.9,3.8,3.7,3.5,3.4,3.4,3.4,3.5,3.6,3.8,4,4,3.9,3.8,3.6,3.5,3.4,3.2,3.1,3,3,3,3,3.1,3.2,3.4,3.6,3.6,3.5,3.3,3.1,3,2.8,2.6,2.6,2.5,2.5,2.5,2.5,2.6,2.8,3,3.2,3.1,3,2.8,2.6,2.4,2.3,2.1,2.1,2,2,2,2.1,2.2,2.4,2.7,2.9,2.6,2.4,2.3,2.1,1.9,1.7,1.6,1.6,1.5,1.6,1.6,1.7,1.9,2.1,2.4,2.6,2,1.8,1.6,1.5,1.3,1.2,1.1,1.1,1.1,1.2,1.2,1.4,1.6,1.8,2.1,2.4,1.4,1.2,1,0.8,0.7,0.6,0.6,0.6,0.7,0.8,1,1.2,1.4,1.7,2,2.2,0.7,0.5,0.3,0.2,0.1,0.1,0.2,0.2,0.4,0.5,0.7,0.9,1.2,1.5,1.8,2.1,0.1,-0.1,-0.2,-0.3,-0.4,-0.3,-0.2,-0.1,0,0.2,0.5,0.7,1,1.4,1.7,1.9,-0.5,-0.7,-0.8,-0.8,-0.9,-0.7,-0.6,-0.5,-0.3,0,0.3,0.5,0.9,1.3,1.6,1.8,-1.2,-1.3,-1.3,-1.4,-1.3,-1.2,-1,-0.8,-0.6,-0.3,0.1,0.4,0.8,1.1,1.4,1.7,-1.8,-1.9,-1.9,-1.9,-1.8,-1.6,-1.4,-1.2,-0.9,-0.5,-0.1,0.3,0.6,0.9,1.2,1.5,-2.4,-2.5,-2.5,-2.5,-2.3,-2.1,-1.8,-1.5,-1.2,-0.8,-0.4,0,0.4,0.8,1.1,1.4,-3.1,-3.1,-3,-3,-2.8,-2.6,-2.3,-1.9,-1.5,-1.1,-0.6,-0.2,0.2,0.6,0.9,1.2,-3.6,-3.6,-3.6,-3.5,-3.4,-3.2,-2.8,-2.4,-1.9,-1.4,-1,-0.5,0,0.4,0.6,0.9]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'bbaa8e',
    wall2: 'c4b498',
    trim: 'cfc0a4',
    roof: '6c6a66',
    roof2: '8f8a7e',
    base: 'a19179',
    glass: '363c3e',
    door: '5a3d2b',
    metal: '4b4d4c',
    gold: '55534e'
  },
  mat: {
    wall: 'stone_granite',
    wall2: 'stone_granite',
    trim: 'stone_granite',
    roof: 'slate',
    roof2: 'gravel',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-7,1.8,37.6,60,0] },
      h: 10.6,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.5, h: 0.5, sillAt: 0.36 },
      base: { h: 1.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 21, over: 0.3 }
    },
    {
      of: { rect: [-7,0,11.4,62,0] },
      h: 17,
      floors: [11.5,5.5],
      face: { style: 'gothic', bay: 6, w: 1.7, h: 0.62, rows: { "0": { none: true } } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-7,-23.4,37.8,10,0] },
      h: 16.4,
      floors: [11.5,4.9],
      face: { style: 'gothic', bay: 5, w: 1.4, h: 0.56, rows: { "0": { none: true } } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, verge: 'coped', over: 0.2 }
    },
    {
      of: {
        ring: [[12,-30],[12,-36],[7.4,-36],[7,-41.4],[3.6,-44.6],[0.4,-48.4],[-14.6,-48.4],[-17.4,-46],[-18.4,-42.8],[-21,-41],[-21.6,-37],[-21.6,-30]]
      },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.4, w: 1.7, h: 0.5, sillAt: 0.3, lights: [2,2] },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.95, thick: 0.3 }
    },
    {
      of: { apse: [-7,-31,9,180,8,5] },
      h: 14.6,
      floors: [9,5.6],
      face: { style: 'gothic', bay: 3.6, w: 2, h: 0.68, lights: [2,2], rows: { "0": { none: true } } },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.95, thick: 0.3 }
    },
    {
      of: { circle: [-7.1,-51.1,7.6,20] },
      h: 12,
      floors: [4,8],
      face: { style: 'classical', bay: 5.9, w: 1.7, h: 0.34, surround: 'flat', rows: { "0": { h: 0.24, w: 1.3 } } },
      faces: {
        "0": 'blank',
        "2": 'blank',
        "3": 'blank',
        "4": 'blank',
        "6": 'blank',
        "7": 'blank',
        "8": 'blank',
        "10": 'blank',
        "11": 'blank',
        "12": 'blank',
        "14": 'blank',
        "15": 'blank',
        "16": 'blank',
        "18": 'blank',
        "19": 'blank'
      },
      base: { h: 1.2, out: 0.25 },
      pilasters: { bay: 2, w: 0.55, d: 0.22, slot: 'wall', color: 'c4b498' },
      cornice: 'classical',
      roof: { type: 'flat', slot: 'roof2', parapet: 1, thick: 0.35 }
    },
    {
      of: { circle: [-7.1,-51.1,5.7,16] },
      y: 12,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2.24, w: 1, h: 0.62 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.8, thick: 0.3 }
    },
    { of: { rect: [-30.2,-23.7,7,10.8,0] }, h: 11.4, floors: 1, hidden: true },
    {
      of: { rect: [-30.2,-23.7,7.2,11,0] },
      y: 10,
      h: 1.5,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [-20.4,-31.4,8.8,8.6,0] },
      h: 26.4,
      floors: [7,6,6,7.4],
      face: {
        style: 'arched',
        bay: 3,
        n: 2,
        w: 1.05,
        h: 0.55,
        rows: { "0": { none: true }, "1": { n: 1, w: 0.5, h: 0.3 }, "2": { none: true } },
        surround: 'arch'
      },
      base: { h: 1.6, out: 0.3 },
      courses: [3],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-20.4,-31.4,8.4,8.2,0] },
      y: 26.4,
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 2, w: 1.45, h: 0.66, sillAt: 0.12, surround: 'arch', glass: '4d5a4c' },
      pilasters: { bay: 3.6, w: 0.6, d: 0.18 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.5 }
    },
    {
      of: { rect: [-20.4,-31.4,6.4,6.2,0] },
      y: 34.8,
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 1.7, n: 3, w: 0.95, h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.9 }
    },
    {
      of: { rect: [-21.5,29,8.4,8.4,0] },
      h: 18,
      floors: [9,9],
      face: { style: 'classical', bay: 9, n: 1, w: 1.6, h: 0.42, surround: 'pediment' },
      base: { h: 1.2 },
      pilasters: { bay: 7, w: 1, d: 0.25 },
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-21.5,29,7.6,7.6,0] },
      y: 18,
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 2.2, h: 0.56, sillAt: 0.2, surround: 'arch' },
      pilasters: { bay: 6, w: 0.8, d: 0.22 },
      cornice: 'classical',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.8 }
    },
    {
      of: { rect: [7.5,29,8.4,8.4,0] },
      h: 18,
      floors: [9,9],
      face: { style: 'classical', bay: 9, n: 1, w: 1.6, h: 0.42, surround: 'pediment' },
      base: { h: 1.2 },
      pilasters: { bay: 7, w: 1, d: 0.25 },
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [7.5,29,7.6,7.6,0] },
      y: 18,
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 2.2, h: 0.56, sillAt: 0.2, surround: 'arch' },
      pilasters: { bay: 6, w: 0.8, d: 0.22 },
      cornice: 'classical',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.8 }
    },
    {
      of: { rect: [-7,32,20.6,2.4,0] },
      h: 17.6,
      floors: [10,7.6],
      face: { style: 'classical', bay: 6.4, n: 3, w: 1.8, h: 0.42, surround: 'pediment', rows: { "0": { none: true } } },
      base: { h: 1.2 },
      pilasters: { bay: 6.4, w: 1.1, d: 0.4 },
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [26.8,23.8,29.6,19.4,0] },
      h: 9.8,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 1.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { ring: [[12,-12],[38,-12.3],[38,14],[42.1,14],[41.8,-18.7],[32,-29],[18.6,-36],[12,-36]] },
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 7,
      edges: [0,2],
      depth: 0,
      thick: 1.1,
      h: 10,
      n: 1,
      w: 4.2,
      open: 7.6,
      head: 'pointed',
      keystone: false
    },
    { t: 'arcade', mass: 7, edge: 3, depth: 0, thick: 1.1, h: 10, n: 1, w: 5.6, open: 8, head: 'pointed' },
    { t: 'boxes', at: [[-34.1,0,-29.6,1.5,10.4,2.6,45],[-34.1,0,-17.8,1.5,10.4,2.6,-45]] },
    { t: 'balustrade', mass: 8, edges: [0,2,3], y: 1.6, d: -0.25, kind: 'stone' },
    { t: 'door', mass: 0, edge: 3, u: 0.12, w: 3, h: 5.4, head: 'round', surround: 'arch' },
    { t: 'clock', mass: 9, edge: 0, y: 24.9, r: 1.05 },
    { t: 'clock', mass: 9, edge: 1, y: 24.9, r: 1.05 },
    { t: 'clock', mass: 9, edge: 2, y: 24.9, r: 1.05 },
    { t: 'clock', mass: 9, edge: 3, y: 24.9, r: 1.05 },
    { t: 'finial', at: [-24.099999999999998,35.2,-35], h: 2.8, kind: 'spire', color: 'cfc0a4' },
    { t: 'finial', at: [-16.7,35.2,-35], h: 2.8, kind: 'spire', color: 'cfc0a4' },
    { t: 'finial', at: [-16.7,35.2,-27.799999999999997], h: 2.8, kind: 'spire', color: 'cfc0a4' },
    { t: 'finial', at: [-24.099999999999998,35.2,-27.799999999999997], h: 2.8, kind: 'spire', color: 'cfc0a4' },
    { t: 'fins', mass: 11, edges: 'all', y: 4.12, h: 0.62, bay: 0.5, w: 0.2, d: 0.07, color: 'e0d3ba' },
    {
      t: 'turned',
      at: [-20.4,-31.4],
      slot: 'trim',
      layers: [[38.8,2.4],[40,1.9],[41.2,1.7],[42.6,0.75],[43.6,0.5],[44.6,0.05]]
    },
    { t: 'finial', at: [-20.4,44.2,-31.4], h: 3.4, kind: 'cross', color: '4b4d4c' },
    { t: 'fins', mass: 11, edges: 'all', y: 4, h: 2.2, bay: 1.6, w: 0.22, d: 0.05, color: 'cfc0a4' },
    { t: 'fins', mass: 5, edges: 'all', y: 12.15, h: 0.62, bay: 0.62, w: 0.2, d: 0.07, color: 'e0d3ba' },
    { t: 'fins', mass: 5, edges: 'all', y: 12, h: 1.9, bay: 2, w: 0.34, d: 0.02, color: 'cfc0a4' },
    { t: 'fins', mass: 6, edges: 'all', y: 3.92, h: 0.62, bay: 0.55, w: 0.2, d: 0.07, color: 'e0d3ba' },
    { t: 'fins', mass: 6, edges: 'all', y: 3.8, h: 1.8, bay: 2.2, w: 0.3, d: 0.02, color: 'cfc0a4' },
    { t: 'buttresses', mass: 6, edges: 'all', n: 1, w: 0.5, d: 1.5, h: 2.6 },
    {
      t: 'dome',
      at: [-7.1,-51.1],
      y: 16.2,
      r: 2.7,
      n: 8,
      drum: 3,
      rise: 2.2,
      shape: 'dome',
      wins: 8,
      finial: 'cross',
      finialH: 2.4,
      color: 'c4b498',
      slot: 'wall2',
      dome: 'a99c86',
      roofSlot: 'wall2'
    },
    { t: 'fins', mass: 4, edges: 'all', y: 14.75, h: 0.62, bay: 0.62, w: 0.2, d: 0.07, color: 'e0d3ba' },
    { t: 'buttresses', mass: 4, edges: 'all', n: 1, w: 0.55, d: 0.7, h: 15, pinnacle: 2.2 },
    { t: 'fins', mass: 3, edges: 'all', y: 8.75, h: 0.62, bay: 0.62, w: 0.2, d: 0.07, color: 'e0d3ba' },
    { t: 'buttresses', mass: 3, edges: 'all', bay: 5, w: 0.7, d: 0.7, h: 8.4, pinnacle: 1.6 },
    { t: 'rose', mass: 2, edge: 3, y: 14.6, r: 1.7 },
    { t: 'rose', mass: 2, edge: 1, y: 14.6, r: 1.7 },
    { t: 'front', mass: 16, edge: 0, shape: 'triangle', w: 17, h: 4, thick: 0.8, finial: 'cross' },
    { t: 'door', mass: 16, edge: 0, w: 3.4, h: 6.4, head: 'round', surround: 'pediment' },
    { t: 'door', mass: 16, edge: 0, x: 3.9, w: 2, h: 4.4, surround: 'pediment' },
    { t: 'door', mass: 16, edge: 0, x: 16.7, w: 2, h: 4.4, surround: 'pediment' },
    { t: 'steps', mass: 16, edge: 0, n: 5, w: 17, h: 0.9 },
    { t: 'fins', mass: 13, edges: 'all', y: 9.72, h: 0.52, bay: 0.6, w: 0.2, d: 0.07, color: 'e0d3ba' },
    {
      t: 'dome',
      at: [-21.5,29],
      y: 27.6,
      r: 2.7,
      n: 8,
      drum: 5.2,
      rise: 3,
      shape: 'baroque',
      wins: 8,
      finial: 'cross',
      finialH: 3.4,
      color: 'c4b498',
      slot: 'wall2',
      dome: 'a99c86',
      roofSlot: 'wall2'
    },
    { t: 'fins', mass: 15, edges: 'all', y: 9.72, h: 0.52, bay: 0.6, w: 0.2, d: 0.07, color: 'e0d3ba' },
    {
      t: 'dome',
      at: [7.5,29],
      y: 27.6,
      r: 2.7,
      n: 8,
      drum: 5.2,
      rise: 3,
      shape: 'baroque',
      wins: 8,
      finial: 'cross',
      finialH: 3.4,
      color: 'c4b498',
      slot: 'wall2',
      dome: 'a99c86',
      roofSlot: 'wall2'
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

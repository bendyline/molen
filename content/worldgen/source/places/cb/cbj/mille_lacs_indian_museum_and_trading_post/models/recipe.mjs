// Mille Lacs Indian Museum and Trading Post: Two buildings by Mille Lacs Lake: the long curving timber museum under a dark standing-seam metal roof on wooden posts, and the white clapboard 1930s trading post with its gabled porch and red gas pumps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mille_lacs_indian_museum_and_trading_post',
  title: 'Mille Lacs Indian Museum and Trading Post',
  anchor: [-93.75542753,46.17660864],
  heading: 10.305,
  description: 'Two buildings by Mille Lacs Lake: the long curving timber museum under a dark standing-seam metal roof on wooden posts, and the white clapboard 1930s trading post with its gabled porch and red gas pumps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.54,28],[-10.43,24.86],[-11.15,22.05],[-12.24,19.51],[-14.74,16.19],[-17.7,13.78],[-14,8.69],[-9.08,3.39],[-3.53,-0.77],[13.91,-10.04],[47.14,-27.22],[-41.51,-27.07],[-43.64,-28.36],[-45.88,-27.95],[-46.99,-27.12],[-47.63,-24.91],[-44.48,-1.73],[-44.87,6.53]]
    }
  ],
  parts: [],
  ground: {
    x: -56.3,
    z: -33.7,
    step: 6,
    nx: 20,
    h: [1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.2,1.1,0.9,0.8,0.7,0.7,0.8,0.9,0.9,0.9,0.9,0.9,1,1,1,1,1,1.1,1.1,1.1,1.1,1,0.8,0.6,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.8,0.8,0.8,0.9,0.9,0.9,0.9,0.8,0.7,0.5,0.3,0.2,0.3,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.6,0.5,0.3,0.2,0,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.2,0,-0.2,0,0,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.2,-0.3,-0.5,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.9,-1.1,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-1.1,-1.2,-1.2,-1.3,-0.5,-0.5,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,-0.8,-0.8,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.4,-1.5,-1.5,-1.6,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-0.9,-0.9,-1,-1,-1.1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-1.8,-1.9,-0.8,-0.8,-0.9,-1,-1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.8,-1.9,-2,-2.1,-2.2,-0.9,-1,-1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.5,-1.1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,-1.5,-1.6,-1.7,-1.8,-1.9,-2,-2,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-1.6,-1.7,-1.8,-1.9,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-2.9,-3,-1.3,-1.4,-1.5,-1.6,-1.7,-1.7,-1.8,-1.8,-1.9,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-3,-3.2,-3.3,-1.5,-1.5,-1.6,-1.7,-1.8,-1.9,-2,-2,-2.1,-2.2,-2.4,-2.5,-2.6,-2.7,-2.8,-2.9,-3.1,-3.3,-3.4,-3.5,-1.6,-1.7,-1.8,-1.9,-2,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-2.9,-3.1,-3.2,-3.4,-3.5,-3.7,-3.8,-1.7,-1.8,-1.9,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-3,-3.1,-3.3,-3.5,-3.7,-3.9,-4,-4.1,-1.8,-1.9,-2,-2.1,-2.2,-2.3,-2.4,-2.6,-2.7,-2.8,-3,-3.1,-3.2,-3.4,-3.6,-3.8,-4,-4.2,-4.3,-4.4]
  }
};

const design = {
  front: 8,
  tone: {
    wall: '8a5f43',
    wall2: 'e8e6de',
    roof: '4a423e',
    roof2: '6f8676',
    trim: '6b4632',
    base: '8f8a80',
    glass: '2e383c',
    door: 'd8d4c8'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'wood_painted_lap',
    roof: 'metal_standing_seam',
    roof2: 'shingle_asphalt',
    trim: 'wood_painted_lap'
  },
  masses: [
    {
      of: 'plan',
      h: 4.8,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 1.6, h: 0.6, sillAt: 0.2, frame: 'd6cdb8' },
      faces: { "10": { style: 'modern', bay: 7, w: 1.2, h: 0.35, sillAt: 0.45 } },
      base: { h: 0.6, out: 0.12 },
      cornice: 'eaves',
      corniceColor: '4a3428',
      roof: { type: 'hip', pitch: 24, over: 1.3, top: 3 }
    },
    {
      of: { ring: [[-37,33.4],[-27,35.4],[-33,61],[-43,58.6]] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.2, w: 1.5, h: 0.62, sillAt: 0.18, frame: 'd8d0bc', glass: '2e383c' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 25, over: 0.8, gableColor: 'e8e6de', color: '9a9e9c', maxGable: 14 }
    },
    {
      of: { ring: [[-50,56.2],[-26,62.6],[-29,72],[-52,65.8]] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.2, w: 1.5, h: 0.62, sillAt: 0.18, frame: 'd8d0bc', glass: '2e383c' },
      roof: { type: 'gable', pitch: 24, over: 0.5, gableColor: 'e8e6de', color: '6f8676', maxGable: 14 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      edges: [5,6,7],
      depth: 2.6,
      h: 4,
      bay: 3.2,
      r: 0.18,
      order: 'square',
      color: '7a5038',
      roofColor: '4a423e'
    },
    { t: 'door', edge: 8, u: 0.15, w: 2.4, h: 2.8, color: 'd8d4c8' },
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      depth: 2.6,
      h: 3.1,
      bay: 3.3,
      r: 0.13,
      order: 'square',
      color: 'e8e6de',
      roofColor: '9a9e9c',
      rail: 0
    },
    { t: 'box', at: [-31.55,3.75,33.1], size: [6.4,0.75,0.25], color: '2c2c34', deg: 191 },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 1.1, h: 2.4, color: 'd8d4c8' },
    { t: 'box', at: [-37.6,0,29.8], size: [0.55,2.1,0.45], color: '8e3430', deg: 0 },
    { t: 'turned', at: [-37.6,29.8], n: 8, color: 'e6e2d8', layers: [[2.1,0.18],[2.3,0.34],[2.7,0.3],[2.85,0.05]] },
    { t: 'box', at: [-36.2,0,30.1], size: [0.55,2.1,0.45], color: '8e3430', deg: 0 },
    { t: 'turned', at: [-36.2,30.1], n: 8, color: 'e6e2d8', layers: [[2.1,0.18],[2.3,0.34],[2.7,0.3],[2.85,0.05]] }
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

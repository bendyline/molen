// Old East: Old East at the University of North Carolina, the oldest state university building in the United States: a long three-storey buff brick hall under a metal gable roof with a row of chimneys and a small square roof lantern, its north end a pedimented front with four giant pilasters and a tall dark central bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_east',
  title: 'Old East',
  anchor: [-79.05081206,35.91235851],
  heading: 65.772,
  description: 'Old East at the University of North Carolina, the oldest state university building in the United States: a long three-storey buff brick hall under a metal gable roof with a row of chimneys and a small square roof lantern, its north end a pedimented front with four giant pilasters and a tall dark central bay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[21.68,6.61],[21.57,-6.7],[-21.82,-6.33],[-21.71,6.97]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'bd9c74', roof: '6b7078', trim: 'ddd5c2', base: '8f6f55', glass: '343d46', door: '4a2f24' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: 3,
      face: { style: 'georgian', bay: 2.75, w: 1.1, h: 0.56, frame: 'ece9e0', surround: 'lintel' },
      faces: { "2": 'blank' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'simple',
      corniceColor: 'ddd5c2',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.55, gableColor: 'bd9c74' }
    }
  ],
  parts: [
    { t: 'box', at: [-21.9,0,-5.8], size: [1,10.1,0.45], color: 'c3a27a', deg: 90 },
    { t: 'box', at: [-21.9,0,-2.7], size: [1,10.1,0.45], color: 'c3a27a', deg: 90 },
    { t: 'box', at: [-21.9,0,3.4], size: [1,10.1,0.45], color: 'c3a27a', deg: 90 },
    { t: 'box', at: [-21.9,0,6.5], size: [1,10.1,0.45], color: 'c3a27a', deg: 90 },
    { t: 'box', at: [-22,10.1,0.35], size: [13.7,0.5,0.65], color: 'ddd5c2', deg: 90 },
    {
      t: 'window',
      at: [-21.72,0.35],
      deg: 90,
      y: 3.6,
      w: 2.2,
      h: 6.1,
      head: 'flat',
      surround: 'lintel',
      lights: [3,8],
      frame: '4a2f24',
      trim: 'ddd5c2'
    },
    { t: 'door', at: [-21.74,0.35], deg: 90, y: 0.4, w: 1.9, h: 2.9, color: '4a2f24' },
    { t: 'box', at: [-0.01,0.38,-7.4], size: [3.55,0.22,1.8], color: 'ddd5c2', deg: 179.47 },
    { t: 'turned', at: [1.58,-8.17], layers: [[0.6,0.17],[3.5,0.14450000000000002]], color: 'ddd5c2', n: 8 },
    { t: 'turned', at: [-1.62,-8.15], layers: [[0.6,0.17],[3.5,0.14450000000000002]], color: 'ddd5c2', n: 8 },
    { t: 'box', at: [-0.01,3.5,-7.4], size: [3.55,0.45,1.8], color: 'ddd5c2', deg: 179.47 },
    { t: 'box', at: [-13.61,0.38,-7.27], size: [3.55,0.22,1.8], color: 'ddd5c2', deg: 179.47 },
    { t: 'turned', at: [-12.01,-8.05], layers: [[0.6,0.17],[3.5,0.14450000000000002]], color: 'ddd5c2', n: 8 },
    { t: 'turned', at: [-15.21,-8.02], layers: [[0.6,0.17],[3.5,0.14450000000000002]], color: 'ddd5c2', n: 8 },
    { t: 'box', at: [-13.61,3.5,-7.27], size: [3.55,0.45,1.8], color: 'ddd5c2', deg: 179.47 },
    { t: 'turned', at: [1.58,-8.19], layers: [[0.6,0.15],[3.5,0.1275]], color: 'ddd5c2', n: 8 },
    { t: 'turned', at: [0.53,-8.18], layers: [[0.6,0.15],[3.5,0.1275]], color: 'ddd5c2', n: 8 },
    { t: 'turned', at: [-0.57,-8.17], layers: [[0.6,0.15],[3.5,0.1275]], color: 'ddd5c2', n: 8 },
    { t: 'turned', at: [-1.62,-8.17], layers: [[0.6,0.15],[3.5,0.1275]], color: 'ddd5c2', n: 8 },
    { t: 'door', at: [0,-6.55], deg: 179.47, y: 0.6, w: 1.3, h: 2.5, color: '4a2f24' },
    { t: 'door', at: [-13.6,-6.42], deg: 179.47, y: 0.6, w: 1.3, h: 2.5, color: '4a2f24' },
    {
      t: 'chimneys',
      at: [[-19,-1.2,15.2,1.1,0.75,0],[-7.5,-1.2,15.2,1.1,0.75,0],[4,-1.2,15.2,1.1,0.75,0],[12.5,-1.2,15.2,1.1,0.75,0],[19.5,-1.2,15.2,1.1,0.75,0]],
      color: 'a0805f',
      pots: false
    },
    { t: 'box', at: [-13.5,13,0.1], size: [2.8,1.7,2.8], color: 'ddd5c2' },
    { t: 'box', at: [-13.5,14.7,0.1], size: [3.3,0.2,3.3], color: 'ddd5c2' },
    { t: 'box', at: [-13.5,13.55,1.54], size: [1.9,0.8,0.06], color: '343d46', slot: 'glass' },
    { t: 'box', at: [-13.5,13.55,-1.34], size: [1.9,0.8,0.06], color: '343d46', slot: 'glass' }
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

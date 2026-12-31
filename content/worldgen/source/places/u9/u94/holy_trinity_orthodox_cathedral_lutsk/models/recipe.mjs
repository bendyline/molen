// Holy Trinity Orthodox Cathedral, Lutsk: Holy Trinity Cathedral in Lutsk, the former Bernardine church: pale yellow walls with white pilasters, a tiered front rising into a square belfry with a small dome, and a dark gilded dome on a drum over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_orthodox_cathedral_lutsk',
  title: 'Holy Trinity Orthodox Cathedral, Lutsk',
  anchor: [25.32608105,50.74612585],
  heading: 59.74356284,
  description: 'Holy Trinity Cathedral in Lutsk, the former Bernardine church: pale yellow walls with white pilasters, a tiered front rising into a square belfry with a small dome, and a dark gilded dome on a drum over the crossing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.2,
    z: -28.6,
    step: 6,
    nx: 8,
    h: [-2.1,-1.9,-1.8,-1.9,-1.7,-1.6,-1.8,-2,-1.9,-1.7,-1.5,-1.5,-1.4,-1.1,-1.3,-1.6,-1.9,-1.4,-1,-1,-1,-0.8,-0.8,-1.1,-1.6,-1.1,-0.8,-0.7,-0.8,-0.6,-0.5,-0.7,-1.3,-0.9,-0.5,-0.4,-0.4,-0.2,-0.1,-0.5,-1.1,-0.7,-0.4,0.1,0,0.1,-0.1,-0.6,-1,-0.8,-0.5,-0.3,0,0.1,0,-0.4,-1.4,-1.2,-0.9,-0.7,-0.4,-0.2,0,-0.2,-1.9,-1.6,-1.4,-1.1,-0.8,-0.6,-0.4,-0.5,-2.4,-2,-1.8,-1.5,-1.3,-1,-0.8,-0.7,-2.8,-2.3,-1.9,-1.9,-1.7,-1.5,-1.2,-0.9,-3,-2.3,-1.9,-1.9,-1.9,-1.9,-1.7,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'eedc9e', trim: 'f4f1e6', roof: '5f7a66', base: 'd9d2c0', glass: '3a4450', door: '6a3c28', gold: 'c9a041' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0.15,10.4,24.8,26.4,0] },
      h: 13,
      floors: 2,
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.4,
        h: 0.55,
        lights: [2,3],
        surround: 'arch',
        frame: 'f4f1e6',
        rows: { "0": { h: 0.45 } }
      },
      faces: { "2": 'blank' },
      pilasters: { bay: 4.2, w: 0.75, d: 0.28, color: 'f4f1e6' },
      courses: [1],
      cornice: 'classical',
      base: { h: 1, out: 0.15 },
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, gables: [] }
    },
    {
      of: { rect: [1.2,-9.2,29.6,13,0] },
      h: 12.6,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.55, lights: [2,3], surround: 'arch', frame: 'f4f1e6' },
      pilasters: { bay: 4.2, w: 0.75, d: 0.28, color: 'f4f1e6' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { apse: [-1.2,-17,7,270,8,0.6] },
      h: 11.5,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.55, lights: [2,3], surround: 'arch', frame: 'f4f1e6' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [0.15,20.6,14,5.6,0] },
      y: 13,
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.5, h: 0.62, lights: [2,3], surround: 'pediment' },
      faces: { "2": 'blank' },
      pilasters: { bay: 3.5, w: 0.6, d: 0.22, color: 'f4f1e6' },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.15,20.6,7.8,5.4,0] },
      y: 20.9,
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 2, h: 0.7, n: 1, glass: '2a2e33', surround: 'arch' },
      pilasters: { bay: 3, w: 0.6, d: 0.22, color: 'f4f1e6' },
      cornice: 'classical',
      roof: { type: 'bell', rise: 3.6, color: 'd8d2bc' }
    },
    {
      of: { circle: [0.15,20.6,2,8,22.5] },
      y: 29.4,
      h: 2.4,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.6 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 2.2, color: '8d7a45' }
    }
  ],
  parts: [
    { t: 'finial', at: [0.15,20.6], y: 33.8, kind: 'cross', h: 2.4, color: 'c9a041' },
    { t: 'wall', path: [[-12.2,23.1],[-9.6,23.1],[-6.9,23.1]], h: [0.6,1.8,5.6], thick: 0.5, y: 13, color: 'eedc9e' },
    { t: 'wall', path: [[7.2,23.1],[9.9,23.1],[12.5,23.1]], h: [5.6,1.8,0.6], thick: 0.5, y: 13, color: 'eedc9e' },
    { t: 'finial', at: [-11.6,23.1], y: 13.9, kind: 'ball', h: 1.6, color: 'f4f1e6' },
    { t: 'finial', at: [11.9,23.1], y: 13.9, kind: 'ball', h: 1.6, color: 'f4f1e6' },
    {
      t: 'dome',
      at: [-0.4,-7.6],
      y: 13.2,
      r: 5.8,
      n: 8,
      drum: 6,
      rise: 5.6,
      wins: 8,
      ribs: 8,
      columns: 8,
      dome: '7d6b42',
      ribColor: 'c9a041',
      lantern: 3,
      lanternR: 1.4,
      finial: 'cross',
      finialH: 2.4
    },
    { t: 'portal', mass: 0, edge: 0, w: 5.4, h: 6.4, d: 0.7, doorW: 2.4, doorH: 4, rise: 1.6, roofColor: 'f4f1e6' },
    { t: 'steps', mass: 0, edge: 0, w: 8, h: 0.9, out: 2.2, n: 5 },
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', w: 6.4, h: 1.9, thick: 0.4, out: 0.1 }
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

// Villa Skeppet: Alvar Aalto villa: a low white brick house with a raised dark timber studio, sloping roof, large windows and balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_skeppet',
  title: 'Villa Skeppet',
  anchor: [23.43733265,59.96978923],
  heading: 77.735,
  description: 'Alvar Aalto villa: a low white brick house with a raised dark timber studio, sloping roof, large windows and balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.4,4.24],[-7.73,4.27],[-7.77,6.56],[-2.58,6.61],[-2.52,4.18],[1.9,4.23],[1.87,6.52],[7.35,6.63],[7.27,4.17],[11.85,4.24],[11.84,-6.31],[-11.37,-6.45]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'ece9e2', wall2: '4a3129', trim: 'f2efe8', base: '6a6660', roof: '3c3a38', glass: '52646e', door: '8a5a34' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 3.1,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 1.8, h: 0.5, sillAt: 0.3 },
      faces: { "2": 'blank', "4": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-1,-6.6],[-11.6,-6.6],[-11.6,6.8],[-1,6.8]] },
      y: 3.14,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 14, down: 0, over: 0.25 }
    },
    {
      of: { ring: [[4,-6.3],[-1,-6.3],[-1,0],[4,0]] },
      y: 3.14,
      h: 0.6,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 14, down: 0, over: 0.2 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'f4f2ec', at: [[-8.6,3.5,6.92,4.6,2.2,0.14],[-3.8,3.5,6.92,4.2,2.2,0.14]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '566a74',
      at: [[-9.7,3.65,7.02,2,1.9,0.06],[-7.5,3.65,7.02,2,1.9,0.06],[-4.8,3.65,7.02,1.8,1.9,0.06],[-2.8,3.65,7.02,1.8,1.9,0.06]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '4a3129',
      at: [[-6.3,2.55,7.9,10.2,1.15,0.22],[-11.3,2.55,7.3,0.22,1.15,1.2],[-1.3,2.55,7.3,0.22,1.15,1.2],[-2,2.25,8.5,5.6,1.25,0.22],[-4.75,2.25,8.2,0.22,1.25,0.6],[0.7,2.25,7.5,0.22,1.25,2]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8d4ca', at: [[-6.3,2.45,7,10.2,0.22,2],[-2,2.2,7.6,5.6,0.22,2]] },
    { t: 'door', mass: 0, edge: 4, u: 0.6, w: 1.1, h: 2.4, steps: 1 },
    { t: 'window', mass: 0, edge: 6, y: 1, w: 3.4, h: 1.3, head: 'flat' },
    { t: 'boxes', slot: 'wall', color: 'ece9e2', at: [[0.6,3.3,-2,1.1,3.6,0.9]] },
    { t: 'rods', color: 'e8e6e0', lines: [[[-11,4.55,8],[-1.5,4.55,8],0.05]] }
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

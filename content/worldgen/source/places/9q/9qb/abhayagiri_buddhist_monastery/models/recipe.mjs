// The Fearless Mountain: The central halls of the Buddhist forest monastery in Redwood Valley, grouped round a planted court: the Reception Hall with gray-green board walls, gray metal roofs, shed dormers and a red-brown timber walk toward the court, its north wing, and the older hall with a brown roof and a pale red porch roof. Built on the mapped outlines; the drive and the paths of the court stay free.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abhayagiri_buddhist_monastery',
  title: 'The Fearless Mountain',
  anchor: [-123.2325004,39.36482445],
  heading: 13,
  description: 'The central halls of the Buddhist forest monastery in Redwood Valley, grouped round a planted court: the Reception Hall with gray-green board walls, gray metal roofs, shed dormers and a red-brown timber walk toward the court, its north wing, and the older hall with a brown roof and a pale red porch roof. Built on the mapped outlines; the drive and the paths of the court stay free.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.8,
    z: -24.9,
    step: 6,
    nx: 12,
    h: [1.6,3.1,4.5,5.7,6.5,7.1,7.3,7.3,7.2,7,6.8,6.9,0.9,2.2,3.4,4.4,4.9,5.2,5.3,5.2,5.1,4.9,4.9,5.1,0.2,1.3,2.3,3.2,3.4,3.4,3.3,3,2.6,2.6,2.8,3.2,-0.4,0.6,1.4,2.1,2.2,1.8,1.3,0.8,0.2,0.1,0.5,1.3,-1.1,0,0.6,1.1,1.2,0.4,-0.4,-0.9,-1.4,-1.5,-0.7,0,-1.7,-0.7,-0.1,0.2,0.4,-0.4,-1.2,-1.8,-2.4,-2.7,-2,-1.2,-2.3,-1.5,-0.8,-0.6,-0.3,-1.1,-2,-2.8,-3.3,-3.6,-2.9,-2,-3.1,-2.2,-1.5,-1.3,-1.2,-1.8,-2.7,-3.3,-3.6,-3.8,-3.4,-2.6,-3.9,-3.2,-2.5,-2.5,-2.4,-2.7,-3.4,-3.9,-4,-4.1,-3.8,-3.3,-5.2,-4.6,-4,-3.8,-3.7,-3.7,-4.2,-4.6,-4.7,-4.8,-4.7,-4.3,-6.5,-5.9,-5.4,-5.2,-5.2,-5.1,-5.4,-5.6,-5.7,-5.7,-5.6,-5.3]
  }
};

const design = {
  front: 1,
  tone: {
    wall: '7d8270',
    wall2: 'b3a588',
    trim: '7a4a3a',
    roof: '74797b',
    roof2: '7d6456',
    base: '8b857a',
    glass: '4c4a3c',
    door: '5b4030'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'stucco',
    trim: 'wood_vertical',
    roof: 'metal_standing_seam',
    roof2: 'shingle_asphalt',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { ring: [[-27,16.2],[-10.5,18.7],[-7.4,-1.1],[-23.6,-4]] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.9, h: 0.5, sillAt: 0.24, lights: [3,2], frame: '3c3a34' },
      faces: { "1": { style: 'cottage', bay: 3.2, w: 2.3, h: 0.62, sillAt: 0.08, lights: [2,2], frame: '3c3a34' } },
      base: { h: 0.4 },
      roof: { type: 'gable', dir: 98.8, pitch: 24, over: 0.8, maxGable: 30 }
    },
    {
      of: { rect: [-12.9,-7.2,18.6,9,61.6] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.7, h: 0.5, sillAt: 0.26, lights: [2,2], frame: '3c3a34' },
      base: { h: 0.4 },
      roof: { type: 'gable', dir: 61.6, pitch: 24, over: 0.7, maxGable: 20 }
    },
    {
      of: { rect: [20.7,-12,14.4,9.2,56.5] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.42, sillAt: 0.36, lights: [1,2], frame: 'e0dccf' },
      base: { h: 0.3 },
      roof: { type: 'gable', dir: 56.5, pitch: 22, over: 0.5, slot: 'roof2' }
    },
    {
      of: { rect: [11.1,13.7,14.4,8,-31.3] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.42, sillAt: 0.36, lights: [1,2], frame: 'e0dccf' },
      base: { h: 0.3 },
      roof: { type: 'gable', dir: -31.3, pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-6.9,23.4],[-0.3,28.3],[1.5,25.7],[4.8,28],[7.9,23.8],[-1.8,16.5]] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.42, sillAt: 0.36, lights: [1,2], frame: 'e0dccf' },
      base: { h: 0.3 },
      roof: { type: 'hip', pitch: 22, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 1,
      depth: 2.5,
      h: 2.7,
      bay: 2.6,
      r: 0.13,
      order: 'square',
      color: '7a4a3a',
      rise: 0.2,
      roofColor: '64493c',
      beam: 0.25
    },
    {
      t: 'veranda',
      mass: 1,
      edge: 2,
      depth: 2,
      h: 2.6,
      bay: 2.6,
      r: 0.13,
      order: 'square',
      color: '7a4a3a',
      rise: 0.2,
      roofColor: '64493c',
      beam: 0.25
    },
    {
      t: 'veranda',
      mass: 2,
      edge: 0,
      depth: 2.4,
      h: 2.5,
      bay: 2.4,
      r: 0.08,
      order: 'square',
      color: '6d5a48',
      rise: 0.55,
      roofColor: 'ab8073',
      beam: 0.18
    },
    { near: 1, t: 'dormers', mass: 0, edge: 1, n: 2, w: 4.6, h: 1.3, roof: 'shed' },
    { near: 1, t: 'dormers', mass: 0, edge: 3, n: 2, w: 4.6, h: 1.3, roof: 'shed' },
    { near: 1, t: 'door', mass: 0, edge: 1, w: 2.2, h: 2.3, lights: [2,3], steps: 0 },
    { near: 1, t: 'door', mass: 2, edge: 0, w: 1.2, h: 2.1, steps: 0 },
    { near: 1, t: 'door', mass: 3, edge: 2, w: 1.1, h: 2.1, steps: 0 },
    { near: 1, t: 'door', mass: 4, edge: 5, w: 1, h: 2.1, steps: 0 }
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

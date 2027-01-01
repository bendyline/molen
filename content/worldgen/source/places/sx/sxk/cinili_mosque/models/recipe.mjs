// Çinili Mosque: Small Ottoman mosque of banded stone and brick: a square prayer hall under one lead dome on an eight-sided drum, a slim stone minaret with one balcony and a low wooden porch round the entrance sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cinili_mosque',
  title: 'Çinili Mosque',
  anchor: [29.02918623,41.0198967],
  heading: 40.23635831,
  description: 'Small Ottoman mosque of banded stone and brick: a square prayer hall under one lead dome on an eight-sided drum, a slim stone minaret with one balcony and a low wooden porch round the entrance sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.4,
    z: -15.3,
    step: 6,
    nx: 6,
    h: [-1,-0.4,0.3,1,1.7,2.5,-1.3,-0.6,0.1,0.8,1.5,2.2,-1.6,-0.9,-0.2,0.6,1.3,2,-2,-1.2,-0.4,0.4,1.1,1.8,-2.3,-1.5,-0.6,0.1,0.9,1.7,-2.5,-1.7,-0.9,0,0.8,1.6,-2.7,-1.9,-1.1,-0.2,0.7,1.5]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'b3a18a',
    trim: 'cfc3ac',
    roof: '7b8289',
    roof2: '7d5c48',
    base: '9a9080',
    glass: '323a3e',
    door: '3b2c22',
    wall2: '9d6e58'
  },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [1.8,0,11.8,12.4,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.6, head: 'pointed' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [1.8,0,5.9,8,22.5] },
      y: 9,
      h: 2,
      face: { style: 'arched', bay: 2.4, w: 0.9, h: 0.65 },
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 4.6, finial: 'spire' }
    },
    {
      of: { rect: [-6.2,0,4.2,20.4,0] },
      h: 3.6,
      face: 'blank',
      faces: { "2": 'blank' },
      base: { h: 0.7, out: 0.2 },
      cornice: 'none',
      slot: 'wall',
      color: '6a5340',
      roof: { type: 'shed', pitch: 16, down: 180, slot: 'roof2', over: 0.9 }
    },
    {
      of: { rect: [1.8,-8.4,11.8,4.2,0] },
      h: 3.6,
      face: 'blank',
      base: { h: 0.7, out: 0.2 },
      cornice: 'none',
      color: '6a5340',
      roof: { type: 'shed', pitch: 16, down: 270, slot: 'roof2', over: 0.7 }
    },
    {
      of: { rect: [1.8,8.4,11.8,4.2,0] },
      h: 3.6,
      face: 'blank',
      base: { h: 0.7, out: 0.2 },
      cornice: 'none',
      color: '6a5340',
      roof: { type: 'shed', pitch: 16, down: 90, slot: 'roof2', over: 0.7 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 2, edges: [3], depth: 1.6, h: 3.2, bay: 2.6, r: 0.13, roof: 16, order: 'square' },
    { t: 'door', mass: 2, edge: 3, w: 1.9, h: 2.7, head: 'pointed' },
    { t: 'steps', mass: 2, edge: 3, w: 6, h: 0.7, n: 4, out: 0.45 },
    { t: 'bands', near: 1, mass: 0, ys: [1,2.2,3.4,5.8,7,8.2], h: 0.14, out: 0.03, color: '9d6e58' },
    { t: 'minaret', at: [-3,7.2], r: 1.05, h: 24, balconies: 1, top: 'cone', topColor: '5f666e', color: 'cfc3ac' }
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

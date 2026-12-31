// Museum of Creation and Earth History: A small museum in Santee near San Diego, in a one-story commercial building with stucco walls, a flat roof behind a parapet and a glazed entrance toward the street. No photograph of the building was available and it is not mapped, so its form is an estimate that keeps the lanes around it free.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_creation_and_earth_history',
  title: 'Museum of Creation and Earth History',
  anchor: [-116.9595723,32.8453],
  heading: 0.3141592653589793,
  description: 'A small museum in Santee near San Diego, in a one-story commercial building with stucco walls, a flat roof behind a parapet and a glazed entrance toward the street. No photograph of the building was available and it is not mapped, so its form is an estimate that keeps the lanes around it free.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.2,
    z: -20.5,
    step: 6,
    nx: 10,
    h: [-1.7,-1.7,-1.6,-1.6,-1.6,-1.5,-1.5,-1.3,-1,-0.6,-1.4,-1.3,-1.3,-1.3,-1.3,-1.4,-1.4,-1.3,-1,-0.5,-0.9,-0.8,-0.7,-0.7,-0.8,-1.1,-1.3,-1.3,-0.9,-0.4,-0.5,-0.2,-0.1,-0.1,-0.3,-0.7,-1,-1,-0.6,-0.3,0,0.2,0.3,0.4,0.2,-0.3,-0.8,-0.6,-0.3,0,0.5,0.6,0.7,0.8,0.4,-0.1,-0.4,-0.3,0,0.3,0.8,0.9,1,1,0.6,0.2,0.1,0.3,0.5,0.8,0.8,0.8,1,1,0.9,0.6,0.7,0.9,1.1,1.3,0.7,0.7,0.7,0.9,0.9,0.9,1.2,1.5,1.7,1.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cbbb9d', wall2: 'b39f7e', trim: 'e2d9c5', roof: 'c9c5bb', base: '94866d', glass: '4d5a60', door: '4a3d33' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [2,2,36,22,-29.3] },
      h: 4.9,
      floors: 1,
      face: { style: 'blank' },
      faces: {
        "0": { style: 'shop', bay: 5.6, w: 3.4, h: 0.46, sillAt: 0.2, lights: [3,1], frame: '6a6157', skip: [2,3] },
        "1": { style: 'shop', bay: 6, w: 2, h: 0.3, sillAt: 0.45, lights: [2,1], frame: '6a6157' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [6.3,9.8,10,8,-29.3] },
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.6, out: 0.06 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 4.2, h: 2.9, lights: [4,2], color: '4d5a60', surround: 'flat', steps: 0 },
    { near: 1, t: 'canopy', mass: 1, edge: 0, w: 9, depth: 2.2, y: 3.4, thick: 0.3, color: 'e2d9c5', posts: 2, r: 0.14 },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'e2d9c5',
      y: 0,
      at: [[-6,5.4,2,2.4,1.2,1.8,-29.3],[8,5.4,-6,2.4,1.2,1.8,-29.3],[-2,5.4,8.4,1.6,0.9,1.6,-29.3]]
    },
    { near: 2, t: 'door', mass: 0, edge: 2, x: 6, w: 3, h: 3, color: '8d8372', steps: 0, lights: [1,4] },
    { near: 2, t: 'door', mass: 0, edge: 2, x: 12, w: 1.1, h: 2.1, color: '8d8372', steps: 0 }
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

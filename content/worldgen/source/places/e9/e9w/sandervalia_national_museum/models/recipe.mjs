// Sandervalia National Museum: The national museum of Guinea in the Sandervalia quarter of Conakry: low cream-walled buildings with broad dark eaves round a gravel yard, where statues from colonial times stand under the trees.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sandervalia_national_museum',
  title: 'Sandervalia National Museum',
  anchor: [-13.709,9.5047],
  heading: 0,
  description: 'The national museum of Guinea in the Sandervalia quarter of Conakry: low cream-walled buildings with broad dark eaves round a gravel yard, where statues from colonial times stand under the trees.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[36.71,-17.25],[-26.02,-29.32],[-28.08,-18.42],[24.34,-8.12],[14.03,50.49],[24.04,52.25],[34.35,-6.35]] },
    { ring: [[-2.46,6.02],[7.55,5.72],[7.26,-5.76],[-2.75,-5.47]] }
  ],
  parts: [],
  ground: {
    x: -48.9,
    z: -34.6,
    step: 6,
    nx: 17,
    h: [1.3,1.5,1.3,1.1,0.9,0.8,0.6,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,1.2,1.5,1.2,0.9,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,1,1.3,1,0.7,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.8,0.9,0.8,0.6,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.5,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.4,0.3,0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0.4,0.4,0.2,-0.1,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,0.3,0.3,0,-0.4,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,0.1,0,-0.4,-0.7,-1,-1,-1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.1,-0.4,-0.7,-1,-1.3,-1.3,-1.3,-1.3,-1.2,-0.9,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.4,-0.7,-1,-1.3,-1.6,-1.6,-1.6,-1.6,-1.4,-1.1,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-1,-1.3,-1.6,-1.9,-1.9,-1.7,-1.6,-1.4,-1.2,-1.1,-1,-1,-1,-1,-1,-1,-1,-1.3,-1.6,-1.9,-2.3,-2.1,-1.9,-1.6,-1.5,-1.4,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.6,-1.9,-2.3,-2.6,-2.3,-2,-1.7,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.5,-1.9,-2.3,-2.6,-2.9,-2.6,-2.3,-2,-1.8,-1.7,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.8,-2.3,-2.6,-2.9,-3.2,-3,-2.6,-2.3,-2.1,-1.9,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6]
  }
};

const design = {
  tone: { wall: 'e6dba8', trim: 'd8cd9c', roof: '76504a', base: 'a07e66', glass: '2f3438', door: '5a4334', metal: '2f6b55' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_painted', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { bay: 5.6, w: 1.1, h: 1.2, sillAt: 0.42, lights: [2,2], surround: 'hood' },
      base: { h: 1.1, out: 0.08 },
      roof: { type: 'hip', pitch: 20, over: 1.1, trim: '6c3a34' }
    },
    {
      of: { ring: [[-3.7,20.6],[18,24.7],[13,50.6],[-8.7,46.2]] },
      h: 5,
      floors: 1,
      face: { bay: 4.4, w: 1.2, h: 1.4, sillAt: 0.4, lights: [2,2], surround: 'hood' },
      base: { h: 1.1, out: 0.08 },
      roof: { type: 'hip', pitch: 19, over: 1.1, trim: '6c3a34' }
    },
    {
      of: 'plan:1',
      h: 4,
      floors: 1,
      face: { bay: 3.3, w: 1.1, h: 1.2, sillAt: 0.42, lights: [2,2], surround: 'hood' },
      base: { h: 1.1, out: 0.08 },
      roof: { type: 'hip', pitch: 24, over: 1, trim: '6c3a34' }
    },
    {
      of: { circle: [-35.2,-12.6,8.4,20,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 99, w: 1.1, h: 1.3, lights: [2,2], surround: 'none', edge: 0.3 },
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'cone', rise: 5.2, over: 1.2, color: '8a6f58', finial: false }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 2.6, color: '5a4334' },
    { t: 'door', mass: 0, edge: 2, u: 0.4, w: 2, h: 2.6, color: '5a4334' },
    { t: 'door', mass: 0, edge: 3, u: 0.45, w: 2, h: 2.6, color: '5a4334' },
    { t: 'door', mass: 2, edge: 3, w: 1.6, h: 2.5, color: '5a4334' },
    { t: 'door', mass: 3, edge: 0, w: 1.7, h: 2.4, color: '5a4334' },
    { t: 'veranda', mass: 0, edge: 3, depth: 2.2, h: 2.9, y: 0.15, bay: 4.4, color: '8a5a4a', roof: 0, rail: 0 },
    { t: 'turned', at: [-14,9], slot: 'trim', color: 'c9bb9a', layers: [[-0.4,3.2],[0.42,3.2]], n: 12 },
    {
      t: 'turned',
      at: [-14,9],
      slot: 'trim',
      color: 'f2f0ea',
      layers: [[0.42,1.28],[1.75,1.28],[1.8,1.2],[2.1,1.2]],
      n: 16
    },
    {
      t: 'turned',
      at: [-14,9],
      slot: 'trim',
      color: '2b5f4c',
      layers: [[2.1,1.05],[3.3,1.02],[3.36,1.2],[3.5,1.2],[3.56,0.62],[3.82,0.55]],
      n: 16
    },
    { t: 'statue', at: [-14,9], y: 3.8, h: 3.1, pedestal: [1,0], color: '2f6b55', deg: 90 }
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

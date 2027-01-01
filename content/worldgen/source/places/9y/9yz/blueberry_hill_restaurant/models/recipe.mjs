// Blueberry Hill (restaurant): Blueberry Hill on the Delmar Loop in St. Louis: a block of low brick shopfronts with large display windows, blue name boards with neon script and a sidewalk patio.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blueberry_hill_restaurant',
  title: 'Blueberry Hill (restaurant)',
  anchor: [-90.30500115,38.65571177],
  heading: 6.911,
  description: 'Blueberry Hill on the Delmar Loop in St. Louis: a block of low brick shopfronts with large display windows, blue name boards with neon script and a sidewalk patio.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ddd3bb', wall2: 'a9745a', trim: 'e9e3d2', roof: '6c665f', base: '4a4644', glass: '2b3a40', door: '2a2624' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-18.1,-1,7.4,31.4,0] },
      h: 8.4,
      floors: [4.4,4],
      face: { style: 'georgian', bay: 2.6, w: 1.1, rows: { "0": { style: 'shop', bay: 3.4, w: 2.8, h: 0.72 } } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-5.35,-5.5,18.1,21.6,0] },
      y: 0.02,
      h: 7.8,
      floors: [4.2,3.6],
      color: 'e2d9c2',
      face: { style: 'modern', bay: 3, w: 1.7, h: 0.55, rows: { "0": { style: 'shop', bay: 3.6, w: 3, h: 0.74 } } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [13,0,18.4,32.4,0] },
      y: 0.02,
      h: 8.8,
      floors: [4.6,4.2],
      color: 'a9745a',
      face: { style: 'victorian', bay: 3, w: 1.2, rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.72 } } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '1f3f8f',
      at: [[13,3.55,16.32,15,1.15,0.18,0],[-18.1,3.45,14.82,6.6,1.1,0.18,0],[-5.35,3.3,5.42,16.5,0.9,0.18,0]]
    },
    { t: 'canopy', mass: 1, edge: 0, w: 14, depth: 1.6, y: 3, thick: 0.15, color: '2c4f8c' },
    { t: 'turned', slot: 'trim', color: '2f5c46', at: [-11,11], n: 8, layers: [[2.2,1.4],[2.8,0.05]] },
    { t: 'turned', slot: 'trim', color: '2f5c46', at: [-6,12], n: 8, layers: [[2.2,1.4],[2.8,0.05]] },
    { t: 'turned', slot: 'trim', color: '2f5c46', at: [-1,11], n: 8, layers: [[2.2,1.4],[2.8,0.05]] },
    {
      t: 'rods',
      color: '33302c',
      near: 2,
      lines: [[[-11,0,11],[-11,2.3,11],0.05],[[-6,0,12],[-6,2.3,12],0.05],[[-1,0,11],[-1,2.3,11],0.05]]
    },
    { t: 'sign', at: [13,16.45], deg: 0, y: 3.7, h: 0.72, text: 'BLUEBERRY HILL', color: '7fe0f4', w: 9 }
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

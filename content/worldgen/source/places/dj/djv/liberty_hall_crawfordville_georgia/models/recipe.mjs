// Liberty Hall (Crawfordville, Georgia): Liberty Hall, Alexander Stephens’s house at Crawfordville: a white two-storey frame house with green shutters, a dark hip roof with white chimneys and a long one-storey porch on white posts across the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liberty_hall_crawfordville_georgia',
  title: 'Liberty Hall (Crawfordville, Georgia)',
  anchor: [-82.89588276,33.55795132],
  heading: -86.186,
  description: 'Liberty Hall, Alexander Stephens’s house at Crawfordville: a white two-storey frame house with green shutters, a dark hip roof with white chimneys and a long one-storey porch on white posts across the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'ddd9cc', trim: 'ece9df', roof: '4a4642', base: '8a7a68', glass: '3a444a', door: '2f4a38' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-5.4,3.6,13.8,14.4,0] },
      h: 7.1,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.35,
        w: 1.05,
        h: 0.6,
        frame: 'f4f2ea',
        surround: 'none',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: { h: 0.8, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.6 }
    },
    {
      of: { rect: [7,3.4,11.6,7,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.05, frame: 'f4f2ea', shutters: { color: '2f5240', kind: 'louvre' } },
      base: { h: 0.6, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [0.3,-6.9,6.8,6.6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.05, frame: 'f4f2ea', shutters: { color: '2f5240', kind: 'louvre' } },
      base: { h: 0.6, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, x: 0.5799999999999998, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 2.0199999999999996, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 2.9400000000000004, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 4.38, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 5.300000000000001, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 6.74, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 7.660000000000001, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 9.100000000000001, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 10.02, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 11.46, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 12.38, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    { t: 'relief', mass: 0, edge: 3, x: 13.820000000000002, w: 0.36, y: 4.45, h: 2, d: 0.1, color: '2f4a38' },
    {
      t: 'veranda',
      mass: 0,
      edge: 3,
      depth: 3,
      h: 3.2,
      bay: 2.8,
      r: 0.12,
      order: 'square',
      rail: true,
      color: 'f4f2ea',
      roofColor: '4a4642'
    },
    { t: 'door', mass: 0, edge: 3, w: 1.5, h: 2.6, y: 0.8 },
    { t: 'chimneys', at: [[-8,3.6,11.2,0.9,1.4,0],[-2.8,3.6,11.2,0.9,1.4,0]], color: 'e4e0d4' },
    {
      t: 'statue',
      at: [-24,3.6],
      deg: -90,
      h: 2.3,
      pedestal: [1.6,4],
      wear: 'coat',
      arms: ["down","bent"],
      color: 'e8e6e0',
      base: 'e0ddd4'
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

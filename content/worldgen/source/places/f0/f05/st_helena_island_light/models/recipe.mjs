// St. Helena Island Light: St. Helena Island Light in the Straits of Mackinac: a white conical tower with a dark gallery and lantern, joined by a short enclosed passage on its west side to the white keeper’s house with a gray-green gabled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_helena_island_light',
  title: 'St. Helena Island Light',
  anchor: [-84.8636578,45.855018],
  heading: 0.5759586531581288,
  description: 'St. Helena Island Light in the Straits of Mackinac: a white conical tower with a dark gallery and lantern, joined by a short enclosed passage on its west side to the white keeper’s house with a gray-green gabled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ebe9e2', trim: 'e8e6de', roof: '6f7a70', base: 'aaa598', glass: '303c45', door: '5a4a3c' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'shingle_asphalt', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-11.91,-7.73,13.6,8,33] },
      h: 5,
      floors: 2,
      color: 'e9e7df',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 37, over: 0.3, color: '6f7a70', dir: 33, maxGable: 20 }
    },
    {
      of: { rect: [-4.36,-2.83,5.2,3.6,33] },
      h: 2.9,
      floors: 1,
      color: 'e9e7df',
      face: { style: 'cottage', bay: 1.8, w: 0.7, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '6f7a70', dir: 33, maxGable: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.2, u: 0.78 },
    {
      t: 'beacon',
      at: [0,0],
      h: 14.6,
      r: 3.65,
      top: 2.1,
      color: 'f0eee7',
      door: false,
      windows: { n: 3, deg: -33, from: 4, to: 12, w: 0.55, h: 0.9 },
      gallery: { out: 0.85, style: 'brackets', color: '202327' },
      lantern: { r: 1.45, h: 2.1, sill: 0.6, n: 10, color: '202327', roof: '202327', top: 'dome', rise: 0.9, vane: true }
    },
    { t: 'chimneys', at: [[-13.84,-8.99,9.2,0.7,0.7,33]], color: '8a4a3c' }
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

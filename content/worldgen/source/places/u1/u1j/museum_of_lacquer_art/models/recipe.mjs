// Museum of Lacquer Art: The Museum of Lacquer Art in Münster: a dark red brick mansion with four giant sandstone columns under a pediment, a broad front stair, and a red tile mansard with oval windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_lacquer_art',
  title: 'Museum of Lacquer Art',
  anchor: [7.63124084,51.95778222],
  heading: 35.538,
  description: 'The Museum of Lacquer Art in Münster: a dark red brick mansion with four giant sandstone columns under a pediment, a broad front stair, and a red tile mansard with oval windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '704238', trim: 'b4a488', roof: '9a5242', base: '8c806e', glass: '30383a', door: 'e0ddd2' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-10,6.2],[11,6.2],[11,-8.8],[-10,-8.8]] },
      h: 9.8,
      floors: [2,4.2,3.6],
      face: { bay: 3.5, w: 1.25, h: 0.7, lights: [2,4], surround: 'flat', trim: 'b4a488', rows: { "0": { h: 0.45 } } },
      base: { h: 0.9 },
      courses: [1],
      quoins: 'b4a488',
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3.4, upper: 24 }
    },
    {
      of: { ring: [[-6.2,10.2],[3.9,10.2],[3.9,4],[-6.2,4]] },
      y: 0.02,
      h: 11.2,
      floors: [2,4.8,4.4],
      face: { bay: 2.5, w: 1.15, h: 0.62, lights: [2,3], surround: 'flat', trim: 'b4a488', rows: { "0": 'blank' } },
      base: { h: 1.8 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 25, gables: [0], gableColor: '704238', over: 0.3 }
    }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 0, w: 9.6, depth: 0.9, y: 1.8, h: 9.2, n: 4, r: 0.42, order: 'doric', ped: 0 },
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3, y: 1.8, surround: 'flat' },
    { t: 'steps', mass: 1, edge: 0, n: 9, w: 7, h: 1.8, out: 3.2 },
    { t: 'dormers', mass: 0, edges: [0,1,2,3], bay: 6, w: 1.1, h: 1.3, in: 0.3, roof: 'round', color: 'e0ddd2' },
    { t: 'chimneys', at: [[-6,-3,16.6,1,0.8],[6,-3,16.6,1,0.8]], color: '704238' }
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

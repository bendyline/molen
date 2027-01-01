// John Fox Jr. House: Rambling dark-stained wooden lodge with silvery metal roofs, tall red brick chimneys, dormers and a long porch on posts over a stone floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'john_fox_jr_house',
  title: 'John Fox Jr. House',
  anchor: [-82.7782996,36.8660669],
  heading: 0.785,
  description: 'Rambling dark-stained wooden lodge with silvery metal roofs, tall red brick chimneys, dormers and a long porch on posts over a stone floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '43342a', trim: '4c3a2e', roof: '9aa2a6', base: '6e675c', glass: '3a4648', door: '3a2a20' },
  mat: { wall: 'wood_painted_shingle', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-1,0,13,7.4,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 2.4, w: 1, h: 0.55, lights: [3,3], surround: 'flat', trim: '5a4636', frame: '8a7a66' },
      base: { h: 0.4 },
      roof: { type: 'gable', over: 0.6, verge: 'board', trim: '3a2c24', gableColor: '43342a', pitch: 40, dir: 0 }
    },
    {
      of: { rect: [7.6,-2.4,6,8,0] },
      h: 4.4,
      floors: [2.6,1.8],
      face: { bay: 2.4, w: 1, h: 0.55, lights: [3,3], surround: 'flat', trim: '5a4636', frame: '8a7a66' },
      base: { h: 0.4 },
      roof: { type: 'gable', over: 0.6, verge: 'board', trim: '3a2c24', gableColor: '43342a', pitch: 42, dir: 90 }
    },
    {
      of: { rect: [-8.6,-3.2,5,6.6,0] },
      h: 3,
      floors: 1,
      face: { bay: 2.4, w: 1, h: 0.55, lights: [3,3], surround: 'flat', trim: '5a4636', frame: '8a7a66' },
      base: { h: 0.4 },
      roof: { type: 'gable', over: 0.6, verge: 'board', trim: '3a2c24', gableColor: '43342a', pitch: 42, dir: 90 }
    },
    {
      of: { rect: [-4.2,1.8,3.2,2.6,0] },
      y: 4.2,
      h: 1.6,
      floors: 1,
      face: { bay: 1.3, w: 0.95, h: 0.75, lights: [3,3], surround: 'flat', trim: '5a4636', frame: '8a7a66' },
      roof: { type: 'shed', pitch: 20, down: 90, over: 0.35 }
    },
    {
      of: { rect: [1.8,1.8,3.2,2.6,0] },
      y: 4.2,
      h: 1.6,
      floors: 1,
      face: { bay: 1.3, w: 0.95, h: 0.75, lights: [3,3], surround: 'flat', trim: '5a4636', frame: '8a7a66' },
      roof: { type: 'shed', pitch: 20, down: 90, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      depth: 2.7,
      h: 2.7,
      bay: 2.6,
      r: 0.09,
      order: 'square',
      color: '4c3a2e',
      roof: 0.7,
      roofColor: '8f979b'
    },
    { t: 'door', mass: 0, edge: 0, y: 0.4, w: 1.2, h: 2.2 },
    { t: 'chimneys', at: [[-7.9,-0.2,9.4,1.5,1],[4.4,0.6,9.8,1.1,1.1],[7.6,2,9,1.5,0.9]], color: '9a4e3c' },
    { t: 'rock', at: [-6,4.5], w: 1.4, d: 1.2, h: 1.1, shape: 'boulder', rough: 0.1, seed: 2, color: '47572f' },
    { t: 'rock', at: [7,3.5], w: 2.4, d: 1.8, h: 1.5, shape: 'boulder', rough: 0.1, seed: 5, color: '47572f' }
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

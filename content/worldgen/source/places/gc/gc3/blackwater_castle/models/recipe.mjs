// Blackwater Castle: Castle Widenham: a tall grey tower house with stepped battlements beside a lower cream rendered range with a crenellated parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blackwater_castle',
  title: 'Blackwater Castle',
  anchor: [-8.46021336,52.17034944],
  heading: 26.56505118,
  description: 'Castle Widenham: a tall grey tower house with stepped battlements beside a lower cream rendered range with a crenellated parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'cfc3a4', wall2: '87857a', trim: '8e8c84', base: '7e7a70', roof: '565a60', glass: '333c44', door: '4a3424' },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { ring: [[27,-6],[-11,-6],[-11,12.9],[27,12.9]] },
      h: 9,
      floors: 2,
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, head: 'flat', surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: { ring: [[-11,-12],[-17.8,-12],[-17.8,8],[-11,8]] },
      h: 10.4,
      floors: 2,
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.6, head: 'flat', surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } },
      slot: 'wall2'
    },
    {
      of: { ring: [[-13.4,-7],[-26.4,-7],[-26.4,7.6],[-13.4,7.6]] },
      h: 24,
      y: 0.02,
      slot: 'wall2',
      base: { h: 1.4, out: 0.35 },
      face: { style: 'slits', bay: 6, w: 0.7, h: 0.3 },
      floors: [5,5,5,4.5,4.5],
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.5, gap: 1.2, h: 1, style: 'square' } }
    },
    {
      of: { ring: [[27,-13.8],[-6,-13.8],[-6,-6],[27,-6]] },
      h: 9,
      floors: 2,
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, head: 'flat', surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: { ring: [[24,-6],[-9,-6],[-9,8],[24,8]] },
      y: 9,
      h: 0.6,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: '87857a',
      at: [[-25.4,25,6.6,2,2.4,2,0],[-14.4,25,6.6,2,2.4,2,0],[-25.4,25,-6,2,2.4,2,0],[-14.4,25,-6,2,2.4,2,0]],
      near: 0
    },
    {
      t: 'boxes',
      at: [[-19.9,9,7.72,1.1,1.6,0.1,0],[-19.9,14,7.72,1.1,1.6,0.1,0],[-19.9,19,7.72,1.1,1.6,0.1,0]],
      near: 0,
      slot: 'glass'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'cfc3a4',
      at: [[-10.6,0,12.95,1.1,11.6,1.1,0],[8,0,12.95,1.1,11.6,1.1,0],[26.6,0,12.95,1.1,11.6,1.1,0]],
      near: 0
    },
    { t: 'door', mass: 0, edge: 2, u: 0.47, w: 2, h: 3.2, head: 'pointed' }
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

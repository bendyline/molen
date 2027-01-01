// Aftermath Clubhouse: A white clapboard clubhouse with broad brown eaves, two projecting square bays with bell-shaped caps, a row of small arches between them, an arched corner porch and a tall brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aftermath_clubhouse',
  title: 'Aftermath Clubhouse',
  anchor: [-122.49097956,48.75766407],
  heading: 45,
  description: 'A white clapboard clubhouse with broad brown eaves, two projecting square bays with bell-shaped caps, a row of small arches between them, an arched corner porch and a tall brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4ded0', trim: 'd8d0bc', roof: '564439', base: '7c6a5a', glass: '2e3437', door: '4a2f24' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-13.7,5.6],[14.1,5.6],[14.1,-6.8],[-13.7,-6.8]] },
      h: 8,
      floors: [1.2,3.6,3.2],
      face: { bay: 2.7, w: 1.1, h: 0.62, lights: [1,2], surround: 'flat', trim: '5a4438', rows: { "0": 'blank' } },
      faces: { "0": { bay: 2.3, w: 1.05, h: 0.62, surround: 'flat', trim: '5a4438', rows: { "0": 'blank', "2": 'blank' } } },
      base: { h: 1.2, color: '7c6a5a' },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 1.3 }
    },
    {
      of: { ring: [[-7.2,7],[-3.2,7],[-3.2,3],[-7.2,3]] },
      h: 8.8,
      y: 0.02,
      floors: [1.2,3.6,4],
      face: { bay: 1.8, w: 1.2, h: 0.58, surround: 'flat', trim: '5a4438', rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      base: { h: 1.2, color: '7c6a5a' },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'bell', rise: 2.3, over: 0.9 }
    },
    {
      of: { ring: [[6,7],[10,7],[10,3],[6,3]] },
      h: 8.8,
      y: 0.02,
      floors: [1.2,3.6,4],
      face: { bay: 1.8, w: 1.2, h: 0.58, surround: 'flat', trim: '5a4438', rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      base: { h: 1.2, color: '7c6a5a' },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'bell', rise: 2.3, over: 0.9 }
    },
    {
      of: { ring: [[-3.2,6.6],[6,6.6],[6,5.6],[-3.2,5.6]] },
      h: 4.8,
      y: 0.02,
      floors: [1.2,3.6],
      face: { bay: 2.2, w: 1.1, h: 0.62, surround: 'flat', trim: '5a4438', rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-12.8,7.8],[-7.4,7.8],[-7.4,5.6],[-12.8,5.6]] },
      h: 1.2,
      y: 0.02,
      floors: 1,
      face: 'blank',
      slot: 'base',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edge: 0,
      depth: 0,
      y: 4.85,
      h: 2.5,
      bay: 1.3,
      w: 1,
      open: 2.1,
      thick: 0.25,
      head: 'round',
      roof: 0
    },
    { t: 'relief', mass: 0, edge: 0, x: 15.1, w: 9, y: 5, h: 2.2, d: 0.05, slot: 'glass', color: '3a3430' },
    {
      t: 'arcade',
      mass: 4,
      edge: 0,
      depth: 0,
      y: 1.2,
      h: 3.4,
      bay: 2.7,
      w: 2.2,
      open: 3,
      thick: 0.35,
      head: 'round',
      roof: 0
    },
    { t: 'box', at: [-10.1,4.6,6.75], size: [5.8,0.5,2.5], slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 3.6, w: 4.6, y: 1.3, h: 3, d: 0.05, slot: 'glass', color: '3a3430' },
    { t: 'steps', mass: 4, edge: 0, n: 6, w: 2.4, h: 1.2, out: 1.9 },
    { t: 'chimneys', at: [[-14.15,1.6,13.6,0.9,1.5]], color: '8e5444' }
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

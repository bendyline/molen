// Kachanivka Palace: Kachanivka Palace: a long cream-white mansion with green roofs, a columned portico, a dark dome on a drum and a round turret at the end of one wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kachanivka',
  title: 'Kachanivka Palace',
  anchor: [32.65523365,50.83672964],
  heading: 80.53767779,
  description: 'Kachanivka Palace: a long cream-white mansion with green roofs, a columned portico, a dark dome on a drum and a round turret at the end of one wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42,
    z: -28.6,
    step: 6,
    nx: 16,
    h: [-2.9,-2.4,-2,-1.8,-1.6,-1.3,-0.9,-0.4,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-2.8,-2.3,-1.9,-1.4,-1.2,-1.1,-0.8,-0.3,0,0,0,0,0,0,0,0,-2.7,-2.3,-2,-1.6,-1.3,-1.1,-0.7,-0.2,0,0,0,0,0,0,0,0,-2.6,-2.2,-2.1,-2.1,-1.6,-1.1,-0.6,-0.1,0,0,0,0,0,0,0,0,-2.6,-2.1,-2.1,-2.1,-1.6,-1.1,-0.6,0,0,0,0,0,0,0,0,0,-2.6,-2.2,-2.1,-2,-1.5,-1,-0.5,0,0,0,0,0,0,0,0,0,-2.8,-2.6,-2.3,-1.9,-1.4,-0.9,-0.5,-0.1,0,0,0,0,0,0,0,0,-3.1,-2.8,-2.3,-1.9,-1.3,-1,-0.8,-0.5,-0.2,0,0,0,0,0,0,0,-3.1,-2.9,-2.6,-2.2,-1.6,-1.3,-1.2,-0.8,-0.2,0,0,0,0,0,0,0,-3.2,-3.1,-3,-2.5,-2,-1.8,-1.7,-1.5,-1.1,-0.7,-0.4,-0.2,-0.2,-0.1,0,0,-3.7,-3.6,-3.5,-3.2,-2.7,-2.5,-2.4,-2.2,-2.1,-1.5,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4]
  }
};

const design = {
  front: 13,
  tone: { wall: 'e8dfc2', trim: 'f3f0e6', roof: '5f7f6a', base: 'b9b2a2', glass: '38434e', door: '5a3c28' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-37,-0.4],[28.4,3],[27.4,18.4],[-37.4,17]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { ring: [[-36,-20.2],[-26.6,-19.6],[-27.7,0],[-37,-0.5]] },
      h: 9.2,
      floors: [4.6,4.6],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.6, surround: 'flat' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { ring: [[28.5,-17.7],[38,-17.1],[36.3,18],[27,17.5]] },
      h: 9.1,
      floors: [4.6,4.5],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.6, surround: 'flat' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { rect: [0,10.6,18,19,0] },
      h: 13,
      y: 0.02,
      floors: [4.6,4.8,3.6],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.58, surround: 'flat', rows: { "2": { h: 0.45 } } },
      base: { h: 1.2, out: 0.15 },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { ring: [[-11.8,16.5],[6.9,17.6],[6.9,24],[-12,22.8]] },
      h: 9.6,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.62, surround: 'flat' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { circle: [33.5,-20.6,3.5,16,11.25] },
      h: 14,
      y: 0.02,
      floors: 3,
      slot: 'trim',
      face: { style: 'classical', bay: 3.6, w: 0.9, h: 0.45, edge: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'portico',
      at: [0,0],
      mass: 3,
      edge: 2,
      w: 16,
      depth: 3.4,
      h: 10.2,
      n: 6,
      r: 0.48,
      order: 'ionic',
      ped: 3,
      y: 1.2
    },
    { t: 'steps', mass: 3, edge: 2, w: 14, n: 7, h: 1.2, out: 4.6 },
    { t: 'door', mass: 3, edge: 2, y: 1.2, w: 2.2, h: 3.8 },
    {
      t: 'dome',
      at: [0,9],
      y: 14.6,
      r: 6.4,
      n: 'round',
      drum: 3.6,
      rise: 5,
      shape: 'round',
      ribs: 16,
      ribColor: '48545a',
      wins: 12,
      dome: '3f4a50',
      lantern: 1.6,
      lanternR: 1.2,
      finial: 'spire',
      finialH: 3
    },
    {
      t: 'dome',
      at: [33.5,-20.6],
      y: 14,
      r: 3.6,
      n: 16,
      drum: 0.6,
      rise: 2.2,
      shape: 'bell',
      wins: 0,
      dome: '5f7f6a',
      roofSlot: 'wall',
      lantern: 0,
      finial: 'spire',
      finialH: 4
    },
    { t: 'chimneys', at: [[-30,8,14.5],[-18,9,14.5],[-9,9,16.5],[14,11,16.5],[22,11,14.5],[-32,-12,14],[33,-8,14]] },
    { t: 'colonnade', mass: 4, edges: [2], depth: 2.4, h: 4.2, bay: 3, r: 0.22, order: 'doric', roof: 0, rise: 0.2 }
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

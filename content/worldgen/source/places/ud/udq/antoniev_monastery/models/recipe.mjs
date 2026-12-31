// Antoniev Monastery: The Cathedral of the Nativity of the Virgin in the Antoniev Monastery, Novgorod: a tall whitewashed cube with blind arches, three dark onion domes on white drums, apses to the east and low galleries under grey metal roofs around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'antoniev_monastery',
  title: 'Antoniev Monastery',
  anchor: [31.28802892,58.54036716],
  heading: 102.99461679,
  description: 'The Cathedral of the Nativity of the Virgin in the Antoniev Monastery, Novgorod: a tall whitewashed cube with blind arches, three dark onion domes on white drums, apses to the east and low galleries under grey metal roofs around it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[16.71,-8.55],[13.81,-15.55],[7.51,-18.59],[0.72,-15.42],[-1.52,-8.5],[-16.18,-8.95],[-16.47,17.5],[16.44,18.06]]
    }
  ],
  parts: [],
  ground: {
    x: -20.9,
    z: -23,
    step: 6,
    nx: 8,
    h: [1.1,1.1,1.1,1.1,1.1,1.1,0.6,0,1.1,1.1,1.1,1.1,1,0.7,0.2,0,1.1,1.1,1.1,1.1,1.1,0.4,0,0,1,0.9,0.7,0.6,0.4,0.2,0,0,0.4,0.2,0.1,0,0,-0.1,-0.3,-0.5,0,0,0,0,0,-0.1,-0.7,-0.9,0,0,0,0,-0.1,-0.4,-0.8,-0.9,0,0,0,0,-0.2,-0.9,-1.1,-1.3,0,-0.1,-0.2,-0.4,-0.6,-1.3,-1.8,-1.9]
  }
};

const design = {
  front: 1,
  tone: { wall: 'e8e6de', trim: 'f2f0e8', roof: '6e7377', roof2: '4c4944', base: 'c9c6bc', glass: '2c3238', door: '43362a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', roof2: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1, h: 0.45, head: 'flat', surround: 'none', sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, top: 2.6, over: 0.4 }
    },
    {
      of: { rect: [0,-1,17.8,17.8,0] },
      h: 13.8,
      floors: [6,7],
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 16, over: 0.5 },
      y: 0.02
    },
    {
      of: { apse: [0,-9.9,3.6,270,16,2] },
      h: 11.2,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.3, sillAt: 0.45 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 1.6 }
    },
    {
      of: { apse: [-5.9,-9.9,2.6,270,16,2] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.3 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 1.3 }
    },
    {
      of: { apse: [5.9,-9.9,2.6,270,16,2] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.3 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 1.3 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: 'all',
      depth: 0,
      thick: 0.28,
      h: 13,
      bay: 4.45,
      w: 3.6,
      open: 12.2,
      head: 'round',
      color: 'e8e6de',
      roof: 0
    },
    { t: 'window', mass: 1, edge: 0, u: 0.125, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, u: 0.375, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, u: 0.625, y: 8.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 1, edge: 0, u: 0.875, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 1, u: 0.125, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 1, u: 0.375, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 1, u: 0.625, y: 8.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 1, edge: 1, u: 0.875, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 2, u: 0.125, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 2, u: 0.375, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 2, u: 0.625, y: 8.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 1, edge: 2, u: 0.875, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 3, u: 0.125, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 3, u: 0.375, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 3, u: 0.625, y: 8.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 1, edge: 3, u: 0.875, y: 8.2, w: 1.1, h: 2, head: 'flat' },
    {
      t: 'dome',
      at: [0.2,-2.6],
      y: 14.6,
      r: 4,
      n: 'round',
      drum: 4.8,
      rise: 7.2,
      shape: 'onion',
      wins: 8,
      color: 'e8e6de',
      dome: '4c4944',
      roofSlot: 'roof2',
      ribs: 0,
      finial: 'cross',
      finialH: 3.2
    },
    {
      t: 'dome',
      at: [5.6,4.4],
      y: 14.4,
      r: 3,
      n: 'round',
      drum: 3.6,
      rise: 5.6,
      shape: 'onion',
      wins: 8,
      color: 'e8e6de',
      dome: '4c4944',
      roofSlot: 'roof2',
      ribs: 0,
      finial: 'cross',
      finialH: 2.4000000000000004
    },
    {
      t: 'dome',
      at: [-5.6,4.8],
      y: 14.4,
      r: 2.4,
      n: 'round',
      drum: 3,
      rise: 4.6,
      shape: 'onion',
      wins: 8,
      color: 'e8e6de',
      dome: '4c4944',
      roofSlot: 'roof2',
      ribs: 0,
      finial: 'cross',
      finialH: 1.92
    },
    { t: 'door', mass: 0, edge: 6, u: 0.5, w: 1.8, h: 2.8, head: 'round', surround: 'arch' }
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

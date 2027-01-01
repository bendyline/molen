// Fireproof Building: The Fireproof Building in Charleston: a pale pink stucco block with a mauve-brown arched basement, four tall columns and a brown pediment at each end, and arched windows along the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fireproof_building',
  title: 'Fireproof Building',
  anchor: [-79.93088907,32.77725023],
  heading: 83.66,
  description: 'The Fireproof Building in Charleston: a pale pink stucco block with a mauve-brown arched basement, four tall columns and a brown pediment at each end, and arched windows along the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9cdbc', trim: '80625a', base: '80605a', roof: '6c5f58', glass: '2c3236', door: '3a2a24' },
  mat: { wall: 'stucco', trim: 'stucco', base: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-9.2,10.7],[8.8,10.7],[8.8,-10.3],[-9.2,-10.3]] },
      h: 3.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.6, w: 1.3, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-9.2,10.7],[8.8,10.7],[8.8,-10.3],[-9.2,-10.3]] },
      y: 3.6,
      h: 9.2,
      floors: [5,4.2],
      face: {
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        surround: 'flat',
        trim: 'cfc2b0',
        rows: { "0": { head: 'round', surround: 'arch', h: 0.72 } }
      },
      base: false,
      cornice: 'classical',
      corniceScale: 1.5,
      corniceColor: '80625a',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.35, gableColor: 'd9cdbc' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 1,
      w: 11.4,
      depth: 3.5,
      y: 3.6,
      h: 9.2,
      n: 4,
      r: 0.48,
      order: 'doric',
      ped: 2.3,
      open: true
    },
    { t: 'door', mass: 1, edge: 1, w: 1.6, h: 3.4, head: 'round', surround: 'arch' },
    {
      t: 'portico',
      mass: 1,
      edge: 3,
      w: 11.4,
      depth: 3.5,
      y: 3.6,
      h: 9.2,
      n: 4,
      r: 0.48,
      order: 'doric',
      ped: 2.3,
      open: true
    },
    { t: 'door', mass: 1, edge: 3, w: 1.6, h: 3.4, head: 'round', surround: 'arch' },
    {
      t: 'gate',
      at: [10.55,0.3],
      deg: 90,
      w: 11.4,
      h: 3.6,
      thick: 3.4,
      color: '80605a',
      trim: '80625a',
      head: 'round',
      arches: [{"u":0.2,"w":2.4,"h":3},{"u":0.5,"w":2.4,"h":3},{"u":0.8,"w":2.4,"h":3}]
    },
    {
      t: 'gate',
      at: [-10.9,0.3],
      deg: -90,
      w: 11.4,
      h: 3.6,
      thick: 3.4,
      color: '80605a',
      trim: '80625a',
      head: 'round',
      arches: [{"u":0.2,"w":2.4,"h":3},{"u":0.5,"w":2.4,"h":3},{"u":0.8,"w":2.4,"h":3}]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '8d7a72',
      at: [[10.6,0,-5.6000000000000005,3,3.5,0.42,0],[10.6,0,-6.0200000000000005,3,3,0.42,0],[10.6,0,-6.44,3,2.5,0.42,0],[10.6,0,-6.86,3,2,0.42,0],[10.6,0,-7.28,3,1.5,0.42,0],[10.6,0,-7.7,3,1,0.42,0],[10.6,0,-8.12,3,0.5,0.42,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '8d7a72',
      at: [[10.6,0,6.2,3,3.5,0.42,0],[10.6,0,6.62,3,3,0.42,0],[10.6,0,7.04,3,2.5,0.42,0],[10.6,0,7.46,3,2,0.42,0],[10.6,0,7.88,3,1.5,0.42,0],[10.6,0,8.3,3,1,0.42,0],[10.6,0,8.72,3,0.5,0.42,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '8d7a72',
      at: [[-10.9,0,-5.6000000000000005,3,3.5,0.42,0],[-10.9,0,-6.0200000000000005,3,3,0.42,0],[-10.9,0,-6.44,3,2.5,0.42,0],[-10.9,0,-6.86,3,2,0.42,0],[-10.9,0,-7.28,3,1.5,0.42,0],[-10.9,0,-7.7,3,1,0.42,0],[-10.9,0,-8.12,3,0.5,0.42,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '8d7a72',
      at: [[-10.9,0,6.2,3,3.5,0.42,0],[-10.9,0,6.62,3,3,0.42,0],[-10.9,0,7.04,3,2.5,0.42,0],[-10.9,0,7.46,3,2,0.42,0],[-10.9,0,7.88,3,1.5,0.42,0],[-10.9,0,8.3,3,1,0.42,0],[-10.9,0,8.72,3,0.5,0.42,0]]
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

// Ravenswood School of Arts: The ochre timber School of Arts of Ravenswood: a false front with a rounded central parapet, maroon uprights, two round-headed windows and a fanlit door above a few steps, and a long gabled hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ravenswood_school_of_arts',
  title: 'Ravenswood School of Arts',
  anchor: [146.89014347,-20.10154481],
  heading: -19.983,
  description: 'The ochre timber School of Arts of Ravenswood: a false front with a rounded central parapet, maroon uprights, two round-headed windows and a fanlit door above a few steps, and a long gabled hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'dcab55', roof: 'a9aeac', trim: '74302c', base: '5c2c28', glass: '2c3840', door: '74302c', wall2: 'c9a466' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', wall2: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,0,26.4,11.6,-1] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'cottage', bay: 3.6, w: 1, h: 0.36 }, "2": { style: 'cottage', bay: 3.6, w: 1, h: 0.36 } },
      slot: 'wall2',
      base: { h: 0.6, out: 0.06, color: '5c2c28' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, gableColor: 'c9a466' }
    },
    {
      of: { rect: [13.3,-0.25,0.5,12.2,-1] },
      h: 6.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 1,
      shape: [[0,1],[0.1,0.98],[0.2,0.9],[0.28,0.76],[0.34,0.52],[0.36,0.36],[0.7,0.36],[0.7,0.56],[0.76,0.56],[0.76,0.32],[1,0.32]],
      h: 3.2,
      thick: 0.35,
      out: 0.02
    },
    { t: 'relief', mass: 1, edge: 1, u: 0.005, w: 0.34, y: 0.6, h: 7.2, d: 0.16, color: '74302c' },
    { t: 'relief', mass: 1, edge: 1, u: 0.32, w: 0.34, y: 0.6, h: 7.6, d: 0.16, color: '74302c' },
    { t: 'relief', mass: 1, edge: 1, u: 0.68, w: 0.34, y: 0.6, h: 7.6, d: 0.16, color: '74302c' },
    { t: 'relief', mass: 1, edge: 1, u: 0.995, w: 0.34, y: 0.6, h: 7.2, d: 0.16, color: '74302c' },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, w: 12.3, y: 5.5, h: 0.24, d: 0.22, color: '74302c' },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.17,
      y: 1.9,
      w: 1.7,
      h: 3,
      head: 'round',
      lights: [2,4],
      frame: 'f1ede0',
      surround: 'arch',
      trim: '74302c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.83,
      y: 1.9,
      w: 1.7,
      h: 3,
      head: 'round',
      lights: [2,4],
      frame: 'f1ede0',
      surround: 'arch',
      trim: '74302c'
    },
    { t: 'door', mass: 1, edge: 1, u: 0.5, y: 0.6, w: 2, h: 2.8, color: 'c9973e' },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.5,
      y: 3.55,
      w: 2,
      h: 1.3,
      head: 'round',
      lights: [4,1],
      frame: 'f1ede0',
      surround: 'arch',
      trim: '74302c'
    },
    { t: 'steps', mass: 1, edge: 1, u: 0.5, n: 3, w: 2.4, h: 0.6, out: 1.2 }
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

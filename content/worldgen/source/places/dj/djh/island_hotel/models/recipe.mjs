// Island Hotel: Two-storey tabby-stucco corner inn of 1859 wrapped on two sides by a deep two-level wooden verandah with white railings, under a red-brown hip roof with a small lookout.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'island_hotel',
  title: 'Island Hotel',
  anchor: [-83.03126385,29.13719235],
  heading: 64.44,
  description: 'Two-storey tabby-stucco corner inn of 1859 wrapped on two sides by a deep two-level wooden verandah with white railings, under a red-brown hip roof with a small lookout.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'ddd3b6', trim: 'eeebe2', roof: '7c4038', base: 'b3aa96', glass: '39434c', door: '4c5a5a' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [1.6,-1.4,22,16.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.66, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.8 }
    },
    {
      of: { rect: [1.6,-1.4,2.6,2.6,0] },
      y: 9,
      h: 2,
      floors: 1,
      face: { style: 'modern', bay: 1, w: 0.7 },
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 0.9 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '59636a',
      at: [[-11.853,0,9.55,0.22,3.0799999999999996,0.22,0],[-8.82725,0,9.55,0.22,3.0799999999999996,0.22,0],[-5.8015,0,9.55,0.22,3.0799999999999996,0.22,0],[-2.7757500000000004,0,9.55,0.22,3.0799999999999996,0.22,0],[0.25,0,9.55,0.22,3.0799999999999996,0.22,0],[3.2757500000000004,0,9.55,0.22,3.0799999999999996,0.22,0],[6.301499999999999,0,9.55,0.22,3.0799999999999996,0.22,0],[9.327249999999998,0,9.55,0.22,3.0799999999999996,0.22,0],[12.353,0,9.55,0.22,3.0799999999999996,0.22,0],[0.25,3.0599999999999996,8.25,24.7,0.24,2.9,0],[-11.853,3.3,9.55,0.22,3.0799999999999996,0.22,0],[-8.82725,3.3,9.55,0.22,3.0799999999999996,0.22,0],[-5.8015,3.3,9.55,0.22,3.0799999999999996,0.22,0],[-2.7757500000000004,3.3,9.55,0.22,3.0799999999999996,0.22,0],[0.25,3.3,9.55,0.22,3.0799999999999996,0.22,0],[3.2757500000000004,3.3,9.55,0.22,3.0799999999999996,0.22,0],[6.301499999999999,3.3,9.55,0.22,3.0799999999999996,0.22,0],[9.327249999999998,3.3,9.55,0.22,3.0799999999999996,0.22,0],[12.353,3.3,9.55,0.22,3.0799999999999996,0.22,0],[0.25,6.359999999999999,8.25,24.7,0.24,2.9,0]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-11.853,3.8499999999999996,9.58],[12.353,3.8499999999999996,9.58],0.06],
        [[-11.853,4.3,9.58],[12.353,4.3,9.58],0.06]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '7c4038',
      faces: [[[-12.1,7.5,6.8],[-12.1,6.6,10.05],[12.6,6.6,10.05],[12.6,7.5,6.8]]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '59636a',
      at: [[-12.15,0,-9.407,0.22,3.0799999999999996,0.22,90],[-12.15,0,-6.254666666666667,0.22,3.0799999999999996,0.22,90],[-12.15,0,-3.102333333333334,0.22,3.0799999999999996,0.22,90],[-12.15,0,0.049999999999998934,0.22,3.0799999999999996,0.22,90],[-12.15,0,3.202333333333332,0.22,3.0799999999999996,0.22,90],[-12.15,0,6.354666666666667,0.22,3.0799999999999996,0.22,90],[-12.15,0,9.506999999999996,0.22,3.0799999999999996,0.22,90],[-10.85,3.0599999999999996,0.049999999999998934,19.299999999999997,0.24,2.9,90],[-12.15,3.3,-9.407,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,-6.254666666666667,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,-3.102333333333334,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,0.049999999999998934,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,3.202333333333332,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,6.354666666666667,0.22,3.0799999999999996,0.22,90],[-12.15,3.3,9.506999999999996,0.22,3.0799999999999996,0.22,90],[-10.85,6.359999999999999,0.049999999999998934,19.299999999999997,0.24,2.9,90]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-12.18,3.8499999999999996,-9.407],[-12.18,3.8499999999999996,9.506999999999996],0.06],
        [[-12.18,4.3,-9.407],[-12.18,4.3,9.506999999999996],0.06]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '7c4038',
      faces: [[[-9.4,7.5,-9.6],[-12.65,6.6,-9.6],[-12.65,6.6,9.699999999999998],[-9.4,7.5,9.7]]]
    },
    { t: 'door', edge: 0, u: 0.5, w: 1.6, h: 2.6, steps: 1 },
    { t: 'flag', at: [-6,6.6,9.8], h: 2.6, color: 'b8433a' },
    { t: 'flag', at: [2,6.6,9.8], h: 2.6, color: '2e4a80' },
    { t: 'boxes', slot: 'trim', at: [[7,3.6,9.85,3,0.9,0.1,0]] }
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

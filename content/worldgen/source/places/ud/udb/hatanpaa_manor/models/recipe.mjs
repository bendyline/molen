// Hatanpää Manor: Hatanpaeae Manor in Tampere: a two-storey Renaissance Revival house with red brick wings, cream stucco dressings and quoins, a projecting cream centre with arched doorways, and slightly raised cream end bays under a low dark roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hatanpaa_manor',
  title: 'Hatanpää Manor',
  anchor: [23.75084241,61.48336444],
  heading: -90,
  description: 'Hatanpaeae Manor in Tampere: a two-storey Renaissance Revival house with red brick wings, cream stucco dressings and quoins, a projecting cream centre with arched doorways, and slightly raised cream end bays under a low dark roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.56,9],[-6.58,8.57],[-6.58,10.71],[8.53,10.28],[8.38,8.43],[20.64,8],[20.21,-7.68],[7.96,-7.25],[7.96,-8.53],[5.82,-8.39],[5.82,-10.53],[-1.31,-10.38],[-1.17,-7.82],[-3.31,-7.82],[-3.31,-6.54],[-20.13,-5.97]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a4604c', wall2: 'e8e0cc', trim: 'ece5d2', roof: '4a4c50', base: '8f8a80', glass: '353f46', door: '4a3628' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 10.2,
      floors: [5,4.6],
      face: {
        style: 'georgian',
        bay: 2.8,
        w: 1.2,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.2, h: 0.62 }, "1": { style: 'classical', w: 1.2, h: 0.64, surround: 'pediment' } }
      },
      base: { h: 1, out: 0.12 },
      courses: [1],
      quoins: 'ece5d2',
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 19, over: 0.5 }
    },
    {
      of: { rect: [1,2.1,14.6,17.6,0] },
      h: 11.8,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 2.8,
        w: 1.3,
        h: 0.64,
        lights: [2,3],
        surround: 'pediment',
        rows: { "0": { style: 'arched', w: 1.4, h: 0.68, surround: 'arch' } }
      },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-17.6,1.4,4.6,15.4,0] },
      h: 11.6,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.1,
        h: 0.6,
        surround: 'pediment',
        rows: { "0": { style: 'arched', w: 1.1, h: 0.62 } }
      },
      y: 0.02,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [18.2,0.2,4.6,15.4,0] },
      h: 11.6,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.1,
        h: 0.6,
        surround: 'pediment',
        rows: { "0": { style: 'arched', w: 1.1, h: 0.62 } }
      },
      y: 0.02,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 1, edge: 0, depth: 2.2, w: 2.1, open: 3.4, h: 4.6, bay: 3, color: 'e8e0cc' },
    { t: 'front', mass: 1, edge: 0, shape: 'raised', w: 4.6, h: 1.9, thick: 0.5, finial: 'ball' },
    { t: 'balustrade', mass: 1, edges: [0], y: 11.8, kind: 'stone' },
    { t: 'chimneys', at: [[-10,0,14,1.2,0.8],[11,0,14,1.2,0.8]] },
    { t: 'steps', mass: 1, edge: 0, w: 9, n: 4, h: 0.7, out: 1.2 }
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

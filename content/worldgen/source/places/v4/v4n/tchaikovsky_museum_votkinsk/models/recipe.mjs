// Tchaikovsky Museum (Votkinsk): The Tchaikovsky family house: pale yellow boarded walls with white trim under dark red metal roofs, a two-storey centre with a pediment gable and balcony facing the garden, and long one-storey wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tchaikovsky_museum_votkinsk',
  title: 'Tchaikovsky Museum (Votkinsk)',
  anchor: [53.96806314,57.05354282],
  heading: -55.923,
  description: 'The Tchaikovsky family house: pale yellow boarded walls with white trim under dark red metal roofs, a two-storey centre with a pediment gable and balcony facing the garden, and long one-storey wings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.8,
    z: -21.8,
    step: 6,
    nx: 10,
    h: [1.1,1.1,0.7,0.2,0,0,-0.2,-0.7,-0.9,-0.9,1.1,1.1,1,0.4,0,0,-0.1,-0.6,-0.9,-0.9,1.1,1.1,0.9,0.3,0,0,-0.3,-0.8,-0.9,-1,1.1,1.1,0.7,0.1,0,0,-0.3,-0.8,-0.9,-0.9,1.1,1.1,0.8,0.2,0,-0.1,-0.5,-0.8,-0.9,-1.1,1.1,1,0.5,0,0,-0.1,-0.6,-0.9,-0.9,-1,1.1,1.1,0.5,0,0,-0.1,-0.6,-0.9,-1,-1.3,1.1,0.8,0.3,0,0,-0.3,-0.9,-0.9,-0.9,-1.4,1.1,0.8,0.2,0,0,-0.3,-0.8,-0.9,-1,-1.4]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e2d08c', trim: 'f4f2ea', roof: '8e4a44', base: 'c8c2b0', glass: '333d44', door: '6a4a34' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [10.45,0.6,19.6,13.4,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3,
        w: 1.1,
        h: 0.56,
        sillAt: 0.24,
        surround: 'flat',
        frame: 'f4f2ea',
        trim: 'f4f2ea',
        lights: [2,3]
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.6, gableColor: 'e2d08c' }
    },
    {
      of: { rect: [0.2,-11.3,40.8,11.8,0] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3,
        w: 1.1,
        h: 0.56,
        sillAt: 0.24,
        surround: 'flat',
        frame: 'f4f2ea',
        trim: 'f4f2ea',
        lights: [2,3]
      },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 27, over: 0.6 }
    },
    {
      of: { rect: [10.45,12.2,19.6,9.6,0] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3,
        w: 1.1,
        h: 0.56,
        sillAt: 0.24,
        surround: 'flat',
        frame: 'f4f2ea',
        trim: 'f4f2ea',
        lights: [2,3]
      },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.1,3.9,0.6], size: [2.4,0.25,9.4], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-2.05,0,-3.3], size: [0.3,3.95,0.3], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-2.05,0,-0.7000000000000001], size: [0.3,3.95,0.3], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-2.05,0,1.9], size: [0.3,3.95,0.3], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-2.05,0,4.5], size: [0.3,3.95,0.3], color: 'f4f2ea', deg: 0 },
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[-2.2,5.1,-4],[-2.2,5.1,5.2],0.08],
        [[-2.2,4.1,-4],[-2.2,5.1,-4],0.05],
        [[-2.2,4.1,-3.49],[-2.2,5.1,-3.49],0.05],
        [[-2.2,4.1,-2.98],[-2.2,5.1,-2.98],0.05],
        [[-2.2,4.1,-2.4699999999999998],[-2.2,5.1,-2.4699999999999998],0.05],
        [[-2.2,4.1,-1.96],[-2.2,5.1,-1.96],0.05],
        [[-2.2,4.1,-1.4500000000000002],[-2.2,5.1,-1.4500000000000002],0.05],
        [[-2.2,4.1,-0.94],[-2.2,5.1,-0.94],0.05],
        [[-2.2,4.1,-0.4299999999999997],[-2.2,5.1,-0.4299999999999997],0.05],
        [[-2.2,4.1,0.08000000000000007],[-2.2,5.1,0.08000000000000007],0.05],
        [[-2.2,4.1,0.5899999999999999],[-2.2,5.1,0.5899999999999999],0.05],
        [[-2.2,4.1,1.0999999999999996],[-2.2,5.1,1.0999999999999996],0.05],
        [[-2.2,4.1,1.6100000000000003],[-2.2,5.1,1.6100000000000003],0.05],
        [[-2.2,4.1,2.12],[-2.2,5.1,2.12],0.05],
        [[-2.2,4.1,2.63],[-2.2,5.1,2.63],0.05],
        [[-2.2,4.1,3.1400000000000006],[-2.2,5.1,3.1400000000000006],0.05],
        [[-2.2,4.1,3.6500000000000004],[-2.2,5.1,3.6500000000000004],0.05],
        [[-2.2,4.1,4.16],[-2.2,5.1,4.16],0.05],
        [[-2.2,4.1,4.67],[-2.2,5.1,4.67],0.05],
        [[-2.2,4.1,5.18],[-2.2,5.1,5.18],0.05]
      ],
      slot: 'trim',
      near: 1
    },
    { t: 'door', mass: 0, edge: 3, w: 1.5, h: 2.6, y: 0.2 },
    { t: 'box', at: [0.55,8.6,0.6], size: [0.12,1.1,1.1], deg: 0, near: 1, slot: 'glass' },
    {
      t: 'veranda',
      mass: 2,
      edge: 2,
      depth: 2,
      h: 3,
      bay: 2.4,
      r: 0.12,
      order: 'square',
      color: 'f4f2ea',
      roofColor: '8e4a44'
    },
    { t: 'chimneys', at: [[6,-3,11.6,0.8,0.8],[14,4,11.6,0.8,0.8],[-12,-11.3,8,0.7,0.7]], color: 'e4ded0' }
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

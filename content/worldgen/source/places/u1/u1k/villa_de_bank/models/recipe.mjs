// Villa de Bank: White plastered nineteenth-century villa with a slate mansard roof, a middle bay that rises a storey higher, tall segment-headed windows and a glazed veranda room on one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_de_bank',
  title: 'Villa de Bank',
  anchor: [6.90891609,52.21728125],
  heading: -4.764,
  description: 'White plastered nineteenth-century villa with a slate mansard roof, a middle bay that rises a storey higher, tall segment-headed windows and a glazed veranda room on one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e2ded2', trim: 'f4f2ea', roof: '474b54', base: '9a948a', glass: '303b44', door: '3c332c' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [2,0,13.6,12.6,0] },
      h: 8,
      floors: [4.1,3.9],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 1.4,
        h: 0.66,
        sillAt: 0.2,
        lights: [2,3],
        head: 'segment',
        surround: 'hood',
        trim: 'f4f2ea',
        frame: 'e8e6dc'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 1.5, lowerRise: 2.7, upper: 16, over: 0.4 }
    },
    {
      of: { rect: [1.9,4,4.8,5.6,0] },
      h: 11,
      floors: [4.1,3.9,3],
      face: {
        style: 'arched',
        bay: 2.1,
        w: 1.1,
        h: 0.66,
        sillAt: 0.2,
        lights: [2,3],
        head: 'segment',
        surround: 'hood',
        trim: 'f4f2ea',
        frame: 'e8e6dc',
        rows: { "2": { h: 0.6, head: 'round' } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 0.8, lowerRise: 1.4, upper: 25, over: 0.35 }
    },
    {
      of: { rect: [-6.8,1.2,4,9,0] },
      h: 4,
      floors: 1,
      face: { bay: 1.3, w: 1.05, h: 0.72, sillAt: 0.18, lights: [2,3], surround: 'none', frame: 'f4f2ea' },
      base: { h: 0.6 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.2, h: 1.4, in: 0.4, roof: 'round', edges: [1,3] },
    { t: 'box', at: [-2.6,8.5,5.85], size: [1.3,1.6,0.9], color: 'f4f2ea', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.55,8.5,5.85], size: [1.3,1.6,0.9], color: 'f4f2ea', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.6,8.75,6.33], size: [0.75,1.05,0.06], color: '303b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [6.55,8.75,6.33], size: [0.75,1.05,0.06], color: '303b44', deg: 0, slot: 'glass' },
    { t: 'door', mass: 1, edge: 0, y: 0.8, w: 1.4, h: 3, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 1, edge: 0, n: 4, w: 2.2, h: 0.8, out: 1.4 },
    { t: 'chimneys', at: [[-2.5,-2,13,0.8,0.7],[6.5,-2,13,0.8,0.7]], color: 'd8d4c8' }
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

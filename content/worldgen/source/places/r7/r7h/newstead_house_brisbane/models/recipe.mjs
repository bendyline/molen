// Newstead House, Brisbane: Newstead House in Brisbane: a pink rendered villa with a long single storey wing wrapped in verandahs and a two storey block with green shutters at one end, under dark hipped roofs with chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'newstead_house_brisbane',
  title: 'Newstead House, Brisbane',
  anchor: [153.04618035,-27.44267067],
  heading: 75.964,
  description: 'Newstead House in Brisbane: a pink rendered villa with a long single storey wing wrapped in verandahs and a two storey block with green shutters at one end, under dark hipped roofs with chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'cf9f8c', trim: 'eee9df', roof: '55504c', base: '8a5448', door: '6a2f2a', glass: '39434c' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [5.6,-0.2,25,10.4,0] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 2.5,
        sillAt: 0.2,
        lights: [3,4],
        surround: 'flat',
        shutters: { color: '46583f', kind: 'louvre', w: 0.45 }
      },
      base: { h: 0.9, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-13.9,-0.6,14,14.4,0] },
      y: 0.02,
      h: 7.4,
      floors: [4,3.4],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.25,
        h: 0.58,
        lights: [3,4],
        surround: 'flat',
        shutters: { color: '46583f', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.55 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [0,1,2],
      depth: 2.5,
      h: 3.9,
      rise: 0.65,
      bay: 2.5,
      r: 0.09,
      rail: true,
      color: '8a5a48',
      roofColor: '5c5853'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3.1, y: 0.9 },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 3.4, h: 0.9, out: 3.4 },
    { t: 'canopy', mass: 1, edge: 0, w: 8.4, depth: 1.1, y: 3.4, color: '4d6a55' },
    { t: 'door', mass: 1, edge: 0, u: 0.38, w: 1.3, h: 2.8, y: 0.6 },
    {
      t: 'chimneys',
      at: [[-1,-0.2,9.2,0.8,1],[7,-0.2,9.2,0.8,1],[15,-0.2,8.8,0.8,1],[-13.9,-3,11.2,0.9,1.1]],
      color: 'a26450',
      slot: 'wall2',
      pots: true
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

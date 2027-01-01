// Four Gates Pagoda: Square pale stone pagoda of 611: an arched door in each side, five stepped courses of eaves, a low stepped stone pyramid and a crown with corner leaves and stacked rings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'four_gates_pagoda',
  title: 'Four Gates Pagoda',
  anchor: [117.1297307,36.4530119],
  heading: 90,
  description: 'Square pale stone pagoda of 611: an arched door in each side, five stepped courses of eaves, a low stepped stone pyramid and a crown with corner leaves and stacked rings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.11,3.53],[4.11,-5.35],[-4.53,-5.35],[-4.53,3.53]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'c8b9a0', trim: 'b4a68e', roof: 'b9ab93', base: '9a9080', glass: '241a14', door: '8a2e24' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 7.45,
      floors: 1,
      color: 'c8b9a0',
      face: 'blank',
      base: { h: 0.45, out: 0.25, color: '9a9080' },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,7.45,-0.9], size: [9.15,0.2,9.15], color: '8f8370' },
    { t: 'box', at: [-0.2,7.65,-0.9], size: [9.55,0.2,9.55], color: 'b4a68e' },
    { t: 'box', at: [-0.2,7.85,-0.9], size: [9.95,0.2,9.95], color: '8f8370' },
    { t: 'box', at: [-0.2,8.05,-0.9], size: [10.35,0.2,10.35], color: 'b4a68e' },
    { t: 'box', at: [-0.2,8.25,-0.9], size: [10.75,0.2,10.75], color: '8f8370' },
    { t: 'box', at: [-0.2,8.45,-0.9], size: [10.45,0.23,10.45], color: 'b9ab93' },
    { t: 'box', at: [-0.2,8.66,-0.9], size: [9.85,0.23,9.85], color: 'a2957f' },
    { t: 'box', at: [-0.2,8.87,-0.9], size: [9.25,0.23,9.25], color: 'b9ab93' },
    { t: 'box', at: [-0.2,9.08,-0.9], size: [8.65,0.23,8.65], color: 'a2957f' },
    { t: 'box', at: [-0.2,9.29,-0.9], size: [8.05,0.23,8.05], color: 'b9ab93' },
    { t: 'box', at: [-0.2,9.5,-0.9], size: [7.45,0.23,7.45], color: 'a2957f' },
    { t: 'box', at: [-0.2,9.71,-0.9], size: [6.85,0.23,6.85], color: 'b9ab93' },
    { t: 'box', at: [-0.2,9.92,-0.9], size: [6.25,0.23,6.25], color: 'a2957f' },
    { t: 'box', at: [-0.2,10.13,-0.9], size: [5.65,0.23,5.65], color: 'b9ab93' },
    { t: 'box', at: [-0.2,10.34,-0.9], size: [5.05,0.23,5.05], color: 'a2957f' },
    { t: 'box', at: [-0.2,10.55,-0.9], size: [4.45,0.23,4.45], color: 'b9ab93' },
    { t: 'box', at: [-0.2,10.76,-0.9], size: [3.85,0.23,3.85], color: 'a2957f' },
    { t: 'box', at: [-0.2,10.97,-0.9], size: [3.25,0.23,3.25], color: 'b9ab93' },
    { t: 'box', at: [-0.2,11.18,-0.9], size: [2.65,0.23,2.65], color: 'a2957f' },
    { t: 'box', at: [-0.2,11.35,-0.9], size: [2.1,0.3,2.1], color: 'c8b9a0' },
    { t: 'box', at: [-0.2,11.65,-0.9], size: [1.55,0.55,1.55], color: 'b4a68e' },
    { t: 'box', at: [-0.2,12.2,-0.9], size: [1.9,0.2,1.9], color: 'c8b9a0' },
    {
      t: 'turned',
      at: [-0.98,-1.6800000000000002],
      layers: [[12.4,0.2],[12.7,0.17],[13.05,0.03]],
      n: 6,
      deg: 0,
      color: 'bfb29a'
    },
    {
      t: 'turned',
      at: [0.5800000000000001,-1.6800000000000002],
      layers: [[12.4,0.2],[12.7,0.17],[13.05,0.03]],
      n: 6,
      deg: 0,
      color: 'bfb29a'
    },
    { t: 'turned', at: [-0.98,-0.12], layers: [[12.4,0.2],[12.7,0.17],[13.05,0.03]], n: 6, deg: 0, color: 'bfb29a' },
    {
      t: 'turned',
      at: [0.5800000000000001,-0.12],
      layers: [[12.4,0.2],[12.7,0.17],[13.05,0.03]],
      n: 6,
      deg: 0,
      color: 'bfb29a'
    },
    {
      t: 'turned',
      at: [-0.2,-0.9],
      layers: [[12.4,0.55],[12.6,0.62],[12.72,0.4],[12.86,0.58],[12.98,0.38],[13.12,0.5],[13.24,0.33],[13.38,0.43],[13.5,0.28],[13.62,0.36],[13.76,0.2],[14,0.22],[14.3,0.03]],
      n: 10,
      deg: 0,
      color: 'bdb098'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.45, h: 2.6, head: 'round', surround: 'arch', color: '8a2e24', y: 0.45 },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 2, h: 0.45, out: 0.3 },
    { t: 'door', mass: 0, edge: 1, w: 1.45, h: 2.6, head: 'round', surround: 'arch', color: '8a2e24', y: 0.45 },
    { t: 'steps', mass: 0, edge: 1, n: 3, w: 2, h: 0.45, out: 0.3 },
    { t: 'door', mass: 0, edge: 2, w: 1.45, h: 2.6, head: 'round', surround: 'arch', color: '8a2e24', y: 0.45 },
    { t: 'steps', mass: 0, edge: 2, n: 3, w: 2, h: 0.45, out: 0.3 },
    { t: 'door', mass: 0, edge: 3, w: 1.45, h: 2.6, head: 'round', surround: 'arch', color: '8a2e24', y: 0.45 },
    { t: 'steps', mass: 0, edge: 3, n: 3, w: 2, h: 0.45, out: 0.3 },
    { t: 'bands', near: 1, mass: 0, ys: [3.1,4.6,6], h: 0.05, out: 0.035, color: 'a89a82' }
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

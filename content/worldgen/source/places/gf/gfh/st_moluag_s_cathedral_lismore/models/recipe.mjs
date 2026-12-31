// St Moluag's Cathedral, Lismore: St Moluag's Cathedral on Lismore: a small white harled church with a dark slate roof, round-headed windows, a low battlemented porch on the east gable and an open bellcote above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_moluag_s_cathedral_lismore',
  title: 'St Moluag\'s Cathedral, Lismore',
  anchor: [-5.48031564,56.53466051],
  heading: 90,
  description: 'St Moluag\'s Cathedral on Lismore: a small white harled church with a dark slate roof, round-headed windows, a low battlemented porch on the east gable and an open bellcote above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.64,8.93],[4.15,-9.18],[-5.24,-8.85],[-4.74,9.26]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'e4e1d8', trim: 'd3d0c6', roof: '404348', base: '8f8a80', glass: '333c46', door: '55272a' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.15, h: 0.55, sillAt: 0.28, lights: [2,4] },
      faces: { "1": 'blank', "3": 'blank' },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', over: 0.25 }
    },
    {
      of: { rect: [-1.7,-9.9,6.2,1.8,-1.4] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.55, gap: 0.45, h: 0.4 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 1.3, h: 2.4, head: 'round' },
    { t: 'door', at: [2.9,-9.1], deg: 181.4, w: 1.2, h: 2.6, head: 'round', color: '6a2830' },
    {
      t: 'window',
      at: [-0.5,-9.12],
      deg: 181.4,
      y: 4.9,
      w: 0.85,
      h: 1.9,
      head: 'round',
      lights: [2,3],
      surround: 'arch'
    },
    {
      t: 'window',
      at: [0.55,-9.12],
      deg: 181.4,
      y: 4.9,
      w: 0.85,
      h: 1.9,
      head: 'round',
      lights: [2,3],
      surround: 'arch'
    },
    { t: 'rose', at: [0,-9.12], deg: 181.4, y: 7.25, r: 0.3, petals: 4 },
    { t: 'buttresses', mass: 0, edges: [0,2], n: 4, w: 0.8, d: 0.55, h: 4.2 },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e4e1d8',
      at: [[-0.55,8.9,-8.6,0.32,1.7,0.8],[0.55,8.9,-8.6,0.32,1.7,0.8],[0,8.7,-8.6,1.5,0.5,0.9],[0,10.6,-8.6,1.55,0.25,0.95]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd3d0c6',
      faces: [
        [[-0.8,10.85,-9.05],[0.8,10.85,-9.05],[0,11.55,-9.05]],
        [[-0.8,10.85,-8.15],[0,11.55,-8.15],[0.8,10.85,-8.15]],
        [[-0.8,10.85,-9.05],[0,11.55,-9.05],[0,11.55,-8.15],[-0.8,10.85,-8.15]],
        [[0.8,10.85,-9.05],[0.8,10.85,-8.15],[0,11.55,-8.15],[0,11.55,-9.05]]
      ]
    },
    { t: 'turned', at: [0,-8.6], slot: 'metal', color: '3a3630', layers: [[9.4,0.34],[9.7,0.27],[10,0.12]] }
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

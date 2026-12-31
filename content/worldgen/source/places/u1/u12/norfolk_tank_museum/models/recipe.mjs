// Norfolk Tank Museum: The Norfolk Tank Museum: a grey corrugated metal shed under a low gable with a large dull green door, with a lozenge-shaped First World War tank replica and a green turreted tank standing in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norfolk_tank_museum',
  title: 'Norfolk Tank Museum',
  anchor: [1.19711974,52.49418113],
  heading: -69.075,
  description: 'The Norfolk Tank Museum: a grey corrugated metal shed under a low gable with a large dull green door, with a lozenge-shaped First World War tank replica and a green turreted tank standing in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-17.96,9.29],[18.24,9.26],[18.25,-9.03],[-18.11,-8.95]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9a9e9e', trim: 'b6baba', base: '807c74', roof: '82888a', glass: '333d44', door: '5c6a48' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'modern', bay: 4, w: 1.2, h: 0.25 }, "3": { style: 'modern', bay: 4, w: 1.2, h: 0.25 } },
      base: { h: 0.4, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 16, dir: 0, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 7, h: 4.4, color: '5c6a48' },
    { t: 'door', mass: 0, edge: 0, u: 0.85, w: 1.2, h: 2.3, color: '5c6a48' },
    { t: 'fins', mass: 0, edge: 0, bay: 1.1, w: 0.12, depth: 0.1, y: 4.6, h: 0.75, color: '82888a' },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-17.3,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-16.18,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-15.06,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-13.94,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-12.82,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-11.7,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-10.58,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-9.46,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-8.34,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-7.22,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-6.1,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[-4.98,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[5.1,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[6.22,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[7.34,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[8.46,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[9.58,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[10.7,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[15.18,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[16.3,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    { t: 'boxes', slot: 'wall', color: '868a8a', at: [[17.42,0.45,9.36,0.14,4.9,0.1,0]], near: 2 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e6248',
      faces: [
        [[-13,0.7,12.3],[-11.6,0,12.3],[-6.8,0,12.3],[-5,1.6,12.3],[-6,2.6,12.3],[-11.6,2,12.3],[-13,1.4,12.3]],
        [[-13,1.4,12.9],[-11.6,2,12.9],[-6,2.6,12.9],[-5,1.6,12.9],[-6.8,0,12.9],[-11.6,0,12.9],[-13,0.7,12.9]],
        [[-13,0.7,12.3],[-11.6,0,12.3],[-11.6,0,12.9],[-13,0.7,12.9]],
        [[-11.6,0,12.3],[-6.8,0,12.3],[-6.8,0,12.9],[-11.6,0,12.9]],
        [[-6.8,0,12.3],[-5,1.6,12.3],[-5,1.6,12.9],[-6.8,0,12.9]],
        [[-5,1.6,12.3],[-6,2.6,12.3],[-6,2.6,12.9],[-5,1.6,12.9]],
        [[-6,2.6,12.3],[-11.6,2,12.3],[-11.6,2,12.9],[-6,2.6,12.9]],
        [[-11.6,2,12.3],[-13,1.4,12.3],[-13,1.4,12.9],[-11.6,2,12.9]],
        [[-13,1.4,12.3],[-13,0.7,12.3],[-13,0.7,12.9],[-13,1.4,12.9]],
        [[-13,0.7,15.1],[-11.6,0,15.1],[-6.8,0,15.1],[-5,1.6,15.1],[-6,2.6,15.1],[-11.6,2,15.1],[-13,1.4,15.1]],
        [[-13,1.4,15.7],[-11.6,2,15.7],[-6,2.6,15.7],[-5,1.6,15.7],[-6.8,0,15.7],[-11.6,0,15.7],[-13,0.7,15.7]],
        [[-13,0.7,15.1],[-11.6,0,15.1],[-11.6,0,15.7],[-13,0.7,15.7]],
        [[-11.6,0,15.1],[-6.8,0,15.1],[-6.8,0,15.7],[-11.6,0,15.7]],
        [[-6.8,0,15.1],[-5,1.6,15.1],[-5,1.6,15.7],[-6.8,0,15.7]],
        [[-5,1.6,15.1],[-6,2.6,15.1],[-6,2.6,15.7],[-5,1.6,15.7]],
        [[-6,2.6,15.1],[-11.6,2,15.1],[-11.6,2,15.7],[-6,2.6,15.7]],
        [[-11.6,2,15.1],[-13,1.4,15.1],[-13,1.4,15.7],[-11.6,2,15.7]],
        [[-13,1.4,15.1],[-13,0.7,15.1],[-13,0.7,15.7],[-13,1.4,15.7]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6e6248',
      at: [[-9,0.9,13.9,4.6,1.4,2.2,0],[-7.6,2.3,13.9,1.6,0.6,1.6,0]],
      near: 1
    },
    { t: 'rods', color: '3a3428', lines: [[[-8.4,1.4,15.4],[-6.4,1.4,16.3],0.14]] },
    { t: 'boxes', slot: 'trim', color: '2e2f2a', at: [[9,0,12.4,6,1,0.7,0],[9,0,15,6,1,0.7,0]] },
    { t: 'boxes', slot: 'trim', color: '56663e', at: [[9,0.7,13.7,6.2,0.9,2.4,0],[8.6,1.6,13.7,2.6,0.9,2,0]] },
    { t: 'rods', color: '56663e', lines: [[[9.8,2.05,13.7],[14,2.15,13.7],0.13]] }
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

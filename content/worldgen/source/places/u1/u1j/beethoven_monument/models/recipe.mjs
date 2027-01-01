// Beethoven Monument: Bronze Beethoven on the Muensterplatz in Bonn: a standing figure in a long cloak with thick hair, a pen in one hand and a book held under the cloak, on a tall dark pedestal with reliefs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beethoven_monument',
  title: 'Beethoven Monument',
  anchor: [7.0991584,50.7343293],
  heading: 0,
  description: 'Bronze Beethoven on the Muensterplatz in Bonn: a standing figure in a long cloak with thick hair, a pen in one hand and a book held under the cloak, on a tall dark pedestal with reliefs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    { t: 'prism', of: { ring: [[-2,2],[2,2],[2,-2],[-2,-2]] }, y: 0, h: 0.25, color: '8f8a80', slot: 'wall' },
    {
      t: 'prism',
      of: { ring: [[-1.55,1.55],[1.55,1.55],[1.55,-1.55],[-1.55,-1.55]] },
      y: 0.25,
      h: 0.3,
      color: '8f8a80',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-1.25,1.25],[1.25,1.25],[1.25,-1.25],[-1.25,-1.25]] },
      y: 0.55,
      h: 0.5,
      color: '39524a',
      slot: 'trim'
    },
    {
      t: 'prism',
      of: { ring: [[-1.08,1.08],[1.08,1.08],[1.08,-1.08],[-1.08,-1.08]] },
      y: 1.05,
      h: 0.22,
      color: '4c665c',
      slot: 'trim'
    },
    {
      t: 'prism',
      of: { ring: [[-0.92,0.92],[0.92,0.92],[0.92,-0.92],[-0.92,-0.92]] },
      y: 1.27,
      h: 2,
      color: '39524a',
      slot: 'trim'
    },
    {
      t: 'prism',
      of: { ring: [[-1.06,1.06],[1.06,1.06],[1.06,-1.06],[-1.06,-1.06]] },
      y: 3.27,
      h: 0.16,
      color: '4c665c',
      slot: 'trim'
    },
    {
      t: 'prism',
      of: { ring: [[-1.18,1.18],[1.18,1.18],[1.18,-1.18],[-1.18,-1.18]] },
      y: 3.43,
      h: 0.18,
      color: '4c665c',
      slot: 'trim'
    },
    {
      t: 'prism',
      of: { ring: [[-0.8,0.8],[0.8,0.8],[0.8,-0.8],[-0.8,-0.8]] },
      y: 3.61,
      h: 0.22,
      color: '39524a',
      slot: 'trim'
    },
    { t: 'box', at: [0,1.5,0.94], size: [1.35,1.55,0.04], color: '42594f', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,1],
      layers: [[2.68,0.049],[2.7220000000000004,0.10500000000000001],[2.8200000000000003,0.14],[2.918,0.10500000000000001],[2.9600000000000004,0.028000000000000004]],
      color: '4c665c',
      slot: 'trim',
      n: 7,
      near: 1
    },
    {
      t: 'rods',
      color: '4c665c',
      near: 1,
      lines: [[[0,2.75,1],[0.05,2.3000000000000003,1],0.1],[[0.05,2.3000000000000003,1],[-0.25,2,1],0.1]]
    },
    { t: 'rods', color: '4c665c', near: 1, lines: [[[-0.5,2.1,1],[0.45,1.9000000000000001,1],0.13]] },
    { t: 'rods', color: '4c665c', near: 2, lines: [[[0.03,2.6,1],[0.45,2.8000000000000003,1],0.05]] },
    { t: 'box', at: [-0.94,1.5,0], size: [0.04,1.55,1.35], color: '5a7469', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [0.94,1.5,0], size: [0.04,1.55,1.35], color: '5a7469', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'statue',
      at: [0,0],
      y: 3.83,
      h: 3.3,
      pedestal: [0,0],
      color: '45605a',
      wear: 'coat',
      hair: 'curls',
      pose: 'walk',
      detail: 3,
      arms: [[[0.19,0.63,0],[0.09,0.64,0.11],[0.045,0.66,0.12]],[[0.18,0.63,0],[0.17,0.52,0.09],[0.15,0.49,0.12]]],
      add: [
        { limb: [[-0.14,0.5,0.125,0.009],[-0.085,0.44,0.17,0.006]], k: 0.002, color: '8a8a72' },
        {
          skirt: [0,-0.06],
          y: [0.17,0.81],
          low: [0.19,0.068],
          top: [0.13,0.045],
          folds: 9,
          depth: 0.14,
          k: 0.02,
          color: '364b45'
        },
        { ball: [0.11,0.79,0], r: [0.075,0.04,0.085], turn: [0,0,-25], color: '364b45', k: 0.02 },
        { limb: [[0.09,0.62,0.085,0.02],[0,0.57,0.08,0.02],[-0.09,0.53,0.05,0.02]], k: 0.012, color: '547068' },
        { limb: [[0.15,0.8,0.02,0.04],[0.17,0.62,0.06,0.038],[0.14,0.42,0.07,0.026]], k: 0.015, color: '364b45' },
        { limb: [[0,0.83,0.05,0.016],[0,0.8,0.07,0.011]], k: 0.004, color: '5d7a70' },
        { ball: [0.06,0.975,-0.015], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [-0.06,0.975,-0.015], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [0.07,0.93,-0.035], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [-0.07,0.93,-0.035], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [0.02,0.99,0.01], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [-0.03,0.98,-0.04], r: 0.03, k: 0.012, color: '364b45' },
        { ball: [0,0.93,-0.06], r: 0.03, k: 0.012, color: '364b45' }
      ]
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

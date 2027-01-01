// McCrady's Tavern and Long Room: McCrady’s Tavern and Long Room in Charleston: an old red brick house on Unity Alley with arched doorways and plank shutters, white sash windows, a hanging iron sign with a lantern and a low slate roof, running back deep from the alley.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mccrady_s_tavern_and_long_room',
  title: 'McCrady\'s Tavern and Long Room',
  anchor: [-79.9274509,32.778188],
  heading: 0.067242,
  description: 'McCrady’s Tavern and Long Room in Charleston: an old red brick house on Unity Alley with arched doorways and plank shutters, white sash windows, a hanging iron sign with a lantern and a low slate roof, running back deep from the alley.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.13,3.25],[-3.63,3.41],[-3.78,13.22],[5.55,12.83],[5.55,-9.56],[-0.99,-9.5],[-0.97,-13.53],[-5.5,-13.57]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a5141', trim: 'e2ded2', roof: '55565a', base: '6e4a3c', glass: '2e383c', door: '4a3a30' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [4.3,4.3],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.55,
        frame: 'e2ded2',
        surround: 'lintel',
        trim: '94604e',
        lights: [3,4],
        shutters: { color: '5e4230', kind: 'board' }
      },
      faces: { "2": 'blank' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'corbel',
      corniceColor: '94604e',
      roof: { type: 'hip', pitch: 26, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-2,13.05],
      y: 5,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      trim: '94604e',
      frame: 'e2ded2',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [0.9,13.05],
      y: 5,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      trim: '94604e',
      frame: 'e2ded2',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [3.8,13.05],
      y: 5,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      trim: '94604e',
      frame: 'e2ded2',
      lights: [3,4]
    },
    { t: 'door', at: [-1.4,13.07], w: 1.5, h: 2.9, head: 'round', surround: 'arch', color: '4a3a30' },
    { t: 'box', at: [-2.55,0,13.15], size: [0.65,2.3,0.08], color: '4a3a30' },
    { t: 'box', at: [-0.25,0,13.15], size: [0.65,2.3,0.08], color: '4a3a30' },
    { t: 'box', at: [2.3,1.2,13.25], size: [1.9,1.35,0.4], color: '6a3a30' },
    { t: 'box', at: [1.7199999999999998,1.32,13.48], size: [0.46,1.1,0.04], color: '2e383c', slot: 'glass' },
    { t: 'box', at: [2.3,1.32,13.48], size: [0.46,1.1,0.04], color: '2e383c', slot: 'glass' },
    { t: 'box', at: [2.88,1.32,13.48], size: [0.46,1.1,0.04], color: '2e383c', slot: 'glass' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8a3a30',
      faces: [[[1.25,2.55,13.700000000000001],[3.35,2.55,13.700000000000001],[3.35,3,13.07],[1.25,3,13.07]]]
    },
    {
      t: 'rods',
      color: '1e1e1c',
      lines: [
        [[0.4,4.6,13.05],[0.4,4.6,14.450000000000001],0.045],
        [[0.4,3.9,13.05],[0.4,4.55,13.950000000000001],0.03],
        [[0.4,4.6,14.3],[0.4,3.75,14.3],0.015]
      ]
    },
    { t: 'box', at: [0.4,3.95,13.850000000000001], size: [0.32,0.45,0.32], color: 'd8b060' },
    { t: 'box', at: [0.4,4.4,13.850000000000001], size: [0.42,0.14,0.42], color: '1e1e1c' },
    { t: 'box', at: [0.4,3.3,14.05], size: [0.08,0.45,1.4], color: 'e8e4d8' },
    { t: 'sign', at: [0.34,14.05], deg: -90, y: 3.44, h: 0.18, text: 'MCCRADY\'S', color: '26221e', w: 1.25, d: 0.03 },
    { t: 'sign', at: [0.46,14.05], deg: 90, y: 3.44, h: 0.18, text: 'MCCRADY\'S', color: '26221e', w: 1.25, d: 0.03 },
    { t: 'chimneys', pots: false, color: '8a5141', at: [[-3,-4,12.2,0.9,0.9,0],[3,4,12,0.9,0.9,0]] }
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

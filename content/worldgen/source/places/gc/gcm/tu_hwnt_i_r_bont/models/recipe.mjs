// Tu Hwnt i'r Bont: Tu Hwnt i'r Bont in Llanrwst: a small stone cottage tearoom by the old bridge, smothered in creeper, with three gabled dormers, white windows and two tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tu_hwnt_i_r_bont',
  title: 'Tu Hwnt i\'r Bont',
  anchor: [-3.79808769,53.1367428],
  heading: 45,
  description: 'Tu Hwnt i\'r Bont in Llanrwst: a small stone cottage tearoom by the old bridge, smothered in creeper, with three gabled dormers, white windows and two tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.23,2.5],[6.22,-2.83],[-6.57,-2.95],[-6.7,2.5]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '59792f', trim: '58762f', roof: '6d8a38', base: '77736a', glass: '2c343a', door: '2a2420' },
  mat: { wall: 'stone_drywall', roof: 'thatch' },
  masses: [
    {
      of: 'plan',
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.08, color: '8a857a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, over: 0.35, gableColor: '59792f' }
    }
  ],
  parts: [
    {
      t: 'dormers',
      edge: 3,
      n: 3,
      w: 2,
      h: 1.5,
      in: 0.15,
      roof: 'gable',
      slot: 'wall',
      face: { style: 'cottage', bay: 1.3, w: 1.05, h: 0.75, frame: 'f2f0e8' }
    },
    { t: 'boxes', slot: 'trim', color: 'f2f0e8', at: [[-3.7,0.95,2.54,1.7,1.15,0.08,0],[3.5,0.95,2.54,1.6,1.3,0.08,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2c343a',
      at: [[-4.08,1.05,2.6,0.66,0.95,0.06,0],[-3.32,1.05,2.6,0.66,0.95,0.06,0],[3.13,1.05,2.6,0.62,1.1,0.06,0],[3.87,1.05,2.6,0.62,1.1,0.06,0]]
    },
    { t: 'boxes', slot: 'door', color: '2a2420', at: [[-0.4,0,2.55,1.2,2.1,0.1,0]] },
    { t: 'chimneys', at: [[-5.9,0,8.4,1.1,1.6,0],[5.9,0,8.4,1.1,1.6,0]], color: '55732c', pots: 0 },
    {
      t: 'rock',
      at: [-5.6,2.7],
      y: 0.2,
      w: 1.5,
      d: 0.6,
      h: 1.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 2,
      color: '4a6c28',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [5.7,2.7],
      y: 0.2,
      w: 1.3,
      d: 0.6,
      h: 2.6,
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      color: '54782c',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [-1.9,2.75],
      y: 0.1,
      w: 1,
      d: 0.6,
      h: 1.4,
      shape: 'boulder',
      rough: 0.1,
      seed: 4,
      color: '6d8a34',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [1.5,2.75],
      y: 0.1,
      w: 1.2,
      d: 0.6,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 5,
      color: '4a6c28',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [-5.9,0],
      y: 8,
      w: 1.6,
      d: 1.9,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 6,
      color: '4a6c28',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [5.9,0],
      y: 8,
      w: 1.6,
      d: 1.9,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 7,
      color: '54782c',
      slot: 'wall',
      near: 1
    },
    { t: 'boxes', slot: 'wall', color: '4d6c2a', at: [[-6.3,0,2.9,1.2,2.6,0.7,0],[6,0,2.75,0.9,1.6,0.4,0]] },
    { t: 'boxes', slot: 'wall', color: '8b877c', at: [[0,0,5.2,14,0.8,0.45,0]] }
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

// Fort Titus: The fortified log house of Colonel Henry Titus near Lecompton in Kansas Territory, taken by free-state men on 16 August 1856: walls of crossed logs with loopholes, a gable of planks, a shake roof and a stone chimney. The house burned that day; its exact spot and size are not known.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_titus',
  title: 'Fort Titus',
  anchor: [-95.394,39.0114],
  heading: 9,
  description: 'The fortified log house of Colonel Henry Titus near Lecompton in Kansas Territory, taken by free-state men on 16 August 1856: walls of crossed logs with loopholes, a gable of planks, a shake roof and a stone chimney. The house burned that day; its exact spot and size are not known.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a7258', wall2: '9a8a72', roof: '7d7466', trim: '6f5c46', base: '8d8474', glass: '2e2a26', door: '5f4a36' },
  mat: { wall: 'wood_log', wall2: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_drywall', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,0,8.6,6,0] },
      h: 3.1,
      face: 'blank',
      base: { h: 0.25, out: 0.06, color: '8d8474' },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.35, gableSlot: 'wall2', gableColor: '9a8a72' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a7258',
      near: 1,
      at: [[-4.25,0.03,0,0.3,0.3,6.72,0],[4.25,0.03,0,0.3,0.3,6.72,0],[0,0.37,-2.95,9.32,0.3,0.3,0],[0,0.37,2.95,9.32,0.3,0.3,0],[-4.25,0.72,0,0.3,0.3,6.72,0],[4.25,0.72,0,0.3,0.3,6.72,0],[0,1.06,-2.95,9.32,0.3,0.3,0],[0,1.06,2.95,9.32,0.3,0.3,0],[-4.25,1.41,0,0.3,0.3,6.72,0],[4.25,1.41,0,0.3,0.3,6.72,0],[0,1.75,-2.95,9.32,0.3,0.3,0],[0,1.75,2.95,9.32,0.3,0.3,0],[-4.25,2.1,0,0.3,0.3,6.72,0],[4.25,2.1,0,0.3,0.3,6.72,0],[0,2.44,-2.95,9.32,0.3,0.3,0],[0,2.44,2.95,9.32,0.3,0.3,0],[-4.25,2.79,0,0.3,0.3,6.72,0],[4.25,2.79,0,0.3,0.3,6.72,0]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'b99d74',
      near: 2,
      at: [[-4.25,0.05,-3.36,0.25,0.25,0.03,0],[-4.25,0.05,3.36,0.25,0.25,0.03,0],[4.25,0.05,-3.36,0.25,0.25,0.03,0],[4.25,0.05,3.36,0.25,0.25,0.03,0],[-4.66,0.39,-2.95,0.03,0.25,0.25,0],[4.66,0.39,-2.95,0.03,0.25,0.25,0],[-4.66,0.39,2.95,0.03,0.25,0.25,0],[4.66,0.39,2.95,0.03,0.25,0.25,0],[-4.25,0.74,-3.36,0.25,0.25,0.03,0],[-4.25,0.74,3.36,0.25,0.25,0.03,0],[4.25,0.74,-3.36,0.25,0.25,0.03,0],[4.25,0.74,3.36,0.25,0.25,0.03,0],[-4.66,1.08,-2.95,0.03,0.25,0.25,0],[4.66,1.08,-2.95,0.03,0.25,0.25,0],[-4.66,1.08,2.95,0.03,0.25,0.25,0],[4.66,1.08,2.95,0.03,0.25,0.25,0],[-4.25,1.43,-3.36,0.25,0.25,0.03,0],[-4.25,1.43,3.36,0.25,0.25,0.03,0],[4.25,1.43,-3.36,0.25,0.25,0.03,0],[4.25,1.43,3.36,0.25,0.25,0.03,0],[-4.66,1.77,-2.95,0.03,0.25,0.25,0],[4.66,1.77,-2.95,0.03,0.25,0.25,0],[-4.66,1.77,2.95,0.03,0.25,0.25,0],[4.66,1.77,2.95,0.03,0.25,0.25,0],[-4.25,2.12,-3.36,0.25,0.25,0.03,0],[-4.25,2.12,3.36,0.25,0.25,0.03,0],[4.25,2.12,-3.36,0.25,0.25,0.03,0],[4.25,2.12,3.36,0.25,0.25,0.03,0],[-4.66,2.46,-2.95,0.03,0.25,0.25,0],[4.66,2.46,-2.95,0.03,0.25,0.25,0],[-4.66,2.46,2.95,0.03,0.25,0.25,0],[4.66,2.46,2.95,0.03,0.25,0.25,0],[-4.25,2.81,-3.36,0.25,0.25,0.03,0],[-4.25,2.81,3.36,0.25,0.25,0.03,0],[4.25,2.81,-3.36,0.25,0.25,0.03,0],[4.25,2.81,3.36,0.25,0.25,0.03,0]]
    },
    { t: 'boxes', slot: 'door', at: [[0.4,0.1,3.06,1.05,2,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      near: 1,
      at: [[-0.2,0.1,3.1,0.16,2.15,0.16,0],[1,0.1,3.1,0.16,2.15,0.16,0],[0.4,2.1,3.1,1.36,0.18,0.16,0]]
    },
    { t: 'boxes', slot: 'glass', bars: false, at: [[-2.4,1.15,3.06,0.8,0.85,0.14,0],[2.9,1.15,3.06,0.8,0.85,0.14,0]] },
    {
      t: 'boxes',
      slot: 'door',
      near: 1,
      at: [[-3.12,1.1,3.12,0.5,0.95,0.07,0],[-1.68,1.1,3.12,0.5,0.95,0.07,0],[2.18,1.1,3.12,0.5,0.95,0.07,0],[3.62,1.1,3.12,0.5,0.95,0.07,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      bars: false,
      near: 2,
      at: [[-3,1.45,-3.06,0.42,0.14,0.18,0],[-1,1.45,-3.06,0.42,0.14,0.18,0],[1,1.45,-3.06,0.42,0.14,0.18,0],[3,1.45,-3.06,0.42,0.14,0.18,0],[-4.359999999999999,1.45,-1.6,0.18,0.14,0.42,0],[-4.359999999999999,1.45,0,0.18,0.14,0.42,0],[-4.359999999999999,1.45,1.6,0.18,0.14,0.42,0]]
    },
    { t: 'boxes', slot: 'glass', bars: false, near: 1, at: [[-4.319999999999999,3.7,0,0.1,0.65,0.6,0]] },
    { t: 'boxes', slot: 'base', color: '8d8474', at: [[4.85,-0.3,0,1,3,1.8,0],[4.75,2.6,0,0.8,4,1.05,0]] },
    { t: 'boxes', slot: 'base', color: '7b7365', near: 1, at: [[4.75,6.5,0,0.95,0.2,1.2,0]] }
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

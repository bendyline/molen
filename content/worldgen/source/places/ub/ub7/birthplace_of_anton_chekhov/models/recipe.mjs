// Birthplace of Anton Chekhov: A very small single-storey whitewashed cottage with a bright green hipped roof, a gabled bay on the front, dark green shutters and a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'birthplace_of_anton_chekhov',
  title: 'Birthplace of Anton Chekhov',
  anchor: [38.93136244,47.20694893],
  heading: -63.435,
  description: 'A very small single-storey whitewashed cottage with a bright green hipped roof, a gabled bay on the front, dark green shutters and a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e9e7df', trim: 'f3f1ea', base: '9a958a', roof: '3c7c68', glass: '2c3438', door: '264a3a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[4.2,-4.9],[-5.6,-4.9],[-5.6,4.8],[4.2,4.8]] },
      h: 3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 31, over: 0.45 }
    },
    {
      of: { ring: [[5.3,-4.3],[3,-4.3],[3,0.1],[5.3,0.1]] },
      h: 3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.35, gableColor: '7a3a30' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 1,
      w: 1,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'f3f1ea',
      shutters: { color: '26402f', kind: 'panel' }
    },
    { t: 'boxes', slot: 'trim', color: '264a3a', at: [[5.36,1.45,-2.88,0.1,1.5,0.46]] },
    { t: 'boxes', slot: 'trim', color: '264a3a', at: [[5.36,1.45,-1.32,0.1,1.5,0.46]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '264a3a',
      at: [[4.28,1.4,0.48,0.1,1.5,0.42],[4.28,1.4,1.92,0.1,1.5,0.42],[4.28,1.4,3.08,0.1,1.5,0.42],[4.28,1.4,4.52,0.1,1.5,0.42]]
    },
    { t: 'boxes', slot: 'trim', color: 'f3f1ea', at: [[4.25,1.4,1.2,0.1,1.5,0.98],[4.25,1.4,3.8,0.1,1.5,0.98]] },
    { t: 'boxes', slot: 'glass', color: '2c3438', at: [[4.31,1.5,1.2,0.06,1.3,0.78],[4.31,1.5,3.8,0.06,1.3,0.78]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f3f1ea',
      near: 2,
      at: [[4.36,1.5,1.2,0.04,1.3,0.08],[4.36,1.5,3.8,0.04,1.3,0.08],[4.36,2.1,1.2,0.04,0.08,0.78],[4.36,2.1,3.8,0.04,0.08,0.78]]
    },
    { t: 'door', mass: 0, edge: 3, u: 0.25, w: 1, h: 2.3, y: 0.1, head: 'flat', surround: 'flat', color: '264a3a' },
    { t: 'canopy', mass: 0, edge: 3, u: 0.25, w: 2, depth: 1, y: 2.6, color: '2f8674' },
    { t: 'dormers', mass: 0, edge: 3, n: 1, w: 0.9, h: 0.9, in: 0.5, roof: 'gable' },
    { t: 'chimneys', at: [[-1.4,0,6.6,0.65,0.65]] },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.3,
      y: 1,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'f3f1ea',
      shutters: { color: '26402f', kind: 'panel' }
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.72,
      y: 1,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'f3f1ea',
      shutters: { color: '26402f', kind: 'panel' }
    },
    { t: 'steps', mass: 0, edge: 3, w: 1.8, out: 0.9, n: 2 }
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

// Oakham Castle and Its Forfeited Horseshoes: The Norman great hall of Oakham Castle: rough brown stone under a very steep stone-slate roof that sweeps down over the aisle, with three small dormers, paired round-headed windows and an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oakham_castle',
  title: 'Oakham Castle and Its Forfeited Horseshoes',
  anchor: [-0.7274309,52.670943],
  heading: 100,
  description: 'The Norman great hall of Oakham Castle: rough brown stone under a very steep stone-slate roof that sweeps down over the aisle, with three small dormers, paired round-headed windows and an arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a88a5c', wall2: 'a88a5c', trim: 'c9ad7c', roof: '7a6c58', base: '8a7450', glass: '2c3034', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,9,24.6,0] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [5.9,0,3.6,23,0] },
      h: 3.7,
      y: 0.02,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.6, h: 0.6, head: 'round', lights: [2,2], trim: 'c9ad7c', frame: 'cfc3a8' },
      faces: { "3": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'shed', down: 0, pitch: 39, over: 0.3 }
    },
    {
      of: { rect: [-5.9,0,3.6,23,0] },
      h: 3.7,
      y: 0.03,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.6, h: 0.6, head: 'round', lights: [2,2], trim: 'c9ad7c', frame: 'cfc3a8' },
      cornice: 'none',
      base: false,
      roof: { type: 'shed', down: 180, pitch: 39, over: 0.3 }
    },
    {
      of: { rect: [6.1,-6.6,2.6,1.9,0] },
      y: 4.2,
      h: 1.5,
      floors: 1,
      face: { style: 'cottage', bay: 1.6, w: 1.2, h: 0.75, trim: 'c9ad7c' },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'none',
      gableColor: 'a88a5c',
      roof: { type: 'gable', pitch: 42, over: 0.2 }
    },
    {
      of: { rect: [6.1,0,2.6,1.9,0] },
      y: 4.2,
      h: 1.5,
      floors: 1,
      face: { style: 'cottage', bay: 1.6, w: 1.2, h: 0.75, trim: 'c9ad7c' },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'none',
      gableColor: 'a88a5c',
      roof: { type: 'gable', pitch: 42, over: 0.2 }
    },
    {
      of: { rect: [6.1,6.6,2.6,1.9,0] },
      y: 4.2,
      h: 1.5,
      floors: 1,
      face: { style: 'cottage', bay: 1.6, w: 1.2, h: 0.75, trim: 'c9ad7c' },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'none',
      gableColor: 'a88a5c',
      roof: { type: 'gable', pitch: 42, over: 0.2 }
    },
    {
      of: { rect: [-15.3,-4,15.2,8,0] },
      h: 3.4,
      y: 0.07,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.6, h: 0.6, head: 'round', lights: [2,2], trim: 'c9ad7c', frame: 'cfc3a8' },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 1.9, h: 3, steps: 0, head: 'round', surround: 'arch', color: '4a3424' },
    { t: 'window', mass: 0, edge: 0, y: 6.9, w: 1.7, h: 2.5, head: 'round' },
    { t: 'window', mass: 0, edge: 2, y: 6.9, w: 1.7, h: 2.5, head: 'round' },
    { t: 'finial', at: [0,12], y: 13.4, h: 1.4 },
    { t: 'finial', at: [0,-12], y: 13.4, h: 1.4 }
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

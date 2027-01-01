// George Stephenson's Birthplace: George Stephenson’s birthplace at Wylam: a long low cottage of whitewashed rubble with a red pantile roof, a brick chimney at each end, small white windows and dark green doors and shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'george_stephenson_s_birthplace',
  title: 'George Stephenson\'s Birthplace',
  anchor: [-1.80495046,54.97934042],
  heading: -35.538,
  description: 'George Stephenson’s birthplace at Wylam: a long low cottage of whitewashed rubble with a red pantile roof, a brick chimney at each end, small white windows and dark green doors and shutters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.54,2.61],[4.31,2.61],[4.25,-2.9],[-4.56,-2.67]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e6e4da', trim: 'd9d6ca', roof: '9a5138', base: 'b9b6aa', glass: '3a444c', door: '23362c' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.25, verge: 'coped', gableColor: 'e6e4da' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.13,
      y: 3.1,
      w: 1,
      h: 1.15,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.45,
      y: 3.1,
      w: 1,
      h: 1.15,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.82,
      y: 3.1,
      w: 1,
      h: 1.15,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.2,
      y: 0.8,
      w: 1,
      h: 1.1,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.74,
      y: 0.8,
      w: 1,
      h: 1.1,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    { t: 'relief', mass: 0, edge: 0, u: 0.29, y: 3.1, w: 0.8, h: 1.1, d: 0.08, color: '23362c' },
    { t: 'door', mass: 0, edge: 0, u: 0.33, w: 1.1, h: 2, steps: 0 },
    { t: 'door', mass: 0, edge: 0, u: 0.62, w: 1.1, h: 2, steps: 0 },
    { t: 'relief', mass: 0, edge: 0, u: 0.11, y: 0.8, w: 0.45, h: 1.1, d: 0.08, color: '23362c' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.22,
      y: 3.1,
      w: 0.9,
      h: 1,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.78,
      y: 3.1,
      w: 0.9,
      h: 1,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.3,
      y: 3.6,
      w: 0.7,
      h: 0.9,
      head: 'flat',
      shutters: { color: '26402f', kind: 'board', w: 0.4 }
    },
    { t: 'chimneys', at: [[-3.9,0,9.2,0.6,0.9],[3.7,0,9.2,0.6,0.9]], color: '8a4a38', pots: 2 }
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

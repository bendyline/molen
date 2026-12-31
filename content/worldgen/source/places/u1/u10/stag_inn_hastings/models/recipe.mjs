// Stag Inn, Hastings: A white-painted inn on a raised pavement in All Saints Street, with a steep red tiled roof, a tall brick chimney, a dormer and a black doorcase reached by steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stag_inn_hastings',
  title: 'Stag Inn, Hastings',
  anchor: [0.59526463,50.85879129],
  heading: 36.87,
  description: 'A white-painted inn on a raised pavement in All Saints Street, with a steep red tiled roof, a tall brick chimney, a dormer and a black doorcase reached by steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: { wall: 'eeece6', roof: '8e4f3c', trim: 'f4f2ec', base: 'e2e0d8', glass: '2c343a', door: '1c1c1e', wall2: '8a5443' },
  mat: { wall: 'stucco', roof: 'tile_flat', wall2: 'brick' },
  masses: [
    {
      of: { rect: [-3.75,0.05,7.4,9.3,0] },
      h: 6.7,
      floors: [3.7,3],
      base: { h: 1.2, out: 0.06 },
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, gableColor: '8e4f3c' }
    },
    {
      of: { rect: [3.65,-0.8,7.4,7.6,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.17,
      y: 4,
      w: 1.1,
      h: 1.55,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.4,
      y: 4,
      w: 1.1,
      h: 1.55,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.63,
      y: 4,
      w: 1.1,
      h: 1.55,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.86,
      y: 4,
      w: 1.1,
      h: 1.55,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.17,
      y: 1.75,
      w: 1.2,
      h: 1.5,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 3,
      u: 0.83,
      y: 1.75,
      w: 1.2,
      h: 1.5,
      lights: [3,4],
      frame: 'f4f2ec',
      surround: 'flat',
      trim: '2a2a2c'
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, y: 1.2, w: 1.5, h: 2.4, hood: true, color: '1c1c1e' },
    { t: 'relief', mass: 0, edge: 3, u: 0.5, w: 2.6, y: 3.65, h: 0.28, d: 0.5, color: '1c1c1e' },
    { t: 'relief', mass: 0, edge: 3, u: 0.36, w: 0.22, y: 1.2, h: 2.45, d: 0.2, color: '1c1c1e' },
    { t: 'relief', mass: 0, edge: 3, u: 0.64, w: 0.22, y: 1.2, h: 2.45, d: 0.2, color: '1c1c1e' },
    { t: 'steps', mass: 0, edge: 3, u: 0.5, n: 6, w: 1.6, h: 1.2, out: 1.6 },
    { t: 'dormers', mass: 0, edge: 3, n: 1, w: 1.3, h: 1.1, in: 1.1, roof: 'gable' },
    { t: 'chimneys', at: [[-3.7,4,12.8,1.5,0.9,0]], slot: 'wall2' },
    { t: 'flag', at: [-6.2,7,-1.2], h: 3.2, color: '2f4a3a' },
    {
      t: 'sign',
      mass: 0,
      edge: 3,
      y: 5.7,
      h: 0.27,
      text: 'SHEPHERD NEAME LTD FAVERSHAM BREWERY',
      color: '2a2a2c',
      w: 7.1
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

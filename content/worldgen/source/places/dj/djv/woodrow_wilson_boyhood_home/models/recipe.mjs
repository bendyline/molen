// Woodrow Wilson Boyhood Home: The Augusta home of Woodrow Wilson’s boyhood: a red brick house five bays wide with dark green shutters, a white columned porch at the raised door, an iron rail along the ground floor windows, a pale metal side gable roof and tall brick end chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodrow_wilson_boyhood_home',
  title: 'Woodrow Wilson Boyhood Home',
  anchor: [-81.96507154,33.47166551],
  heading: -70.346,
  description: 'The Augusta home of Woodrow Wilson’s boyhood: a red brick house five bays wide with dark green shutters, a white columned porch at the raised door, an iron rail along the ground floor windows, a pale metal side gable roof and tall brick end chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '95503f', trim: 'e9e6dc', base: '8a4c3c', roof: '9aa0a4', glass: '2c3438', door: '3a241c' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-7.5,7.1],[7.8,6.9],[7.8,-7.1],[-7.5,-7]] },
      h: 8.4,
      floors: [4.7,3.7],
      face: {
        style: 'georgian',
        bay: 3.5,
        w: 1.1,
        h: 2.1,
        surround: 'lintel',
        trim: 'e9e6dc',
        frame: 'e9e6dc',
        lights: [3,4],
        shutters: { color: '26402f', kind: 'louvre' }
      },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'e9e6dc',
      corniceScale: 1.3,
      roof: { type: 'gable', pitch: 25, over: 0.4, dir: 0, gables: [1,3] }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.118,
      y: 1.75,
      w: 1.15,
      h: 2.5,
      surround: 'lintel',
      trim: 'e9e6dc'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.304,
      y: 1.75,
      w: 1.15,
      h: 2.5,
      surround: 'lintel',
      trim: 'e9e6dc'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.676,
      y: 1.75,
      w: 1.15,
      h: 2.5,
      surround: 'lintel',
      trim: 'e9e6dc'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.863,
      y: 1.75,
      w: 1.15,
      h: 2.5,
      surround: 'lintel',
      trim: 'e9e6dc'
    },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.118, y: 5.35, w: 1.15, h: 2, surround: 'lintel', trim: 'e9e6dc' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.304, y: 5.35, w: 1.15, h: 2, surround: 'lintel', trim: 'e9e6dc' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.49, y: 5.35, w: 1.15, h: 2, surround: 'lintel', trim: 'e9e6dc' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.676, y: 5.35, w: 1.15, h: 2, surround: 'lintel', trim: 'e9e6dc' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.863, y: 5.35, w: 1.15, h: 2, surround: 'lintel', trim: 'e9e6dc' },
    {
      t: 'boxes',
      at: [[-6.45,1.75,7.06,0.52,2.5,0.07],[-4.65,1.75,7.06,0.52,2.5,0.07],[-3.6,1.75,7.06,0.52,2.5,0.07],[-1.8,1.75,7.06,0.52,2.5,0.07],[2.1,1.75,7.06,0.52,2.5,0.07],[3.9,1.75,7.06,0.52,2.5,0.07],[4.95,1.75,7.06,0.52,2.5,0.07],[6.75,1.75,7.06,0.52,2.5,0.07],[-6.45,5.35,7.06,0.52,2,0.07],[-4.65,5.35,7.06,0.52,2,0.07],[-3.6,5.35,7.06,0.52,2,0.07],[-1.8,5.35,7.06,0.52,2,0.07],[-0.75,5.35,7.06,0.52,2,0.07],[1.05,5.35,7.06,0.52,2,0.07],[2.1,5.35,7.06,0.52,2,0.07],[3.9,5.35,7.06,0.52,2,0.07],[4.95,5.35,7.06,0.52,2,0.07],[6.75,5.35,7.06,0.52,2,0.07]],
      color: '2f5a40'
    },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      u: 0.49,
      w: 3.6,
      depth: 1.8,
      h: 3.6,
      n: 4,
      r: 0.17,
      order: 'doric',
      ped: 0,
      y: 1.2
    },
    { t: 'door', mass: 0, edge: 0, u: 0.49, w: 1.4, h: 3, y: 1.2 },
    { t: 'steps', at: [0,9.6], w: 2.8, n: 7, h: 1.2, out: 0.5 },
    { t: 'boxes', at: [[-4.3,1.55,7.7,5,0.12,1.2],[4.45,1.55,7.7,5,0.12,1.2]], color: '23231f' },
    { t: 'boxes', at: [[-4.3,2.55,8.25,5,0.08,0.08],[4.45,2.55,8.25,5,0.08,0.08]], color: '23231f' },
    {
      t: 'boxes',
      at: [[-6.8,1.65,8.25,0.05,0.9,0.05],[-6.3,1.65,8.25,0.05,0.9,0.05],[-5.8,1.65,8.25,0.05,0.9,0.05],[-5.3,1.65,8.25,0.05,0.9,0.05],[-4.8,1.65,8.25,0.05,0.9,0.05],[-4.3,1.65,8.25,0.05,0.9,0.05],[-3.8,1.65,8.25,0.05,0.9,0.05],[-3.3,1.65,8.25,0.05,0.9,0.05],[-2.8,1.65,8.25,0.05,0.9,0.05],[-2.3,1.65,8.25,0.05,0.9,0.05],[-1.85,1.65,8.25,0.05,0.9,0.05],[2,1.65,8.25,0.05,0.9,0.05],[2.45,1.65,8.25,0.05,0.9,0.05],[2.95,1.65,8.25,0.05,0.9,0.05],[3.45,1.65,8.25,0.05,0.9,0.05],[3.95,1.65,8.25,0.05,0.9,0.05],[4.45,1.65,8.25,0.05,0.9,0.05],[4.95,1.65,8.25,0.05,0.9,0.05],[5.45,1.65,8.25,0.05,0.9,0.05],[5.95,1.65,8.25,0.05,0.9,0.05],[6.45,1.65,8.25,0.05,0.9,0.05],[6.95,1.65,8.25,0.05,0.9,0.05]],
      color: '23231f',
      near: 2
    },
    { t: 'chimneys', at: [[-6.9,0,13.6,0.8,1.3,0],[7.2,0,13.6,0.8,1.3,0]], color: '95503f', pots: false }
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

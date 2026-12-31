// Morpeth Clock Tower: Morpeth Clock Tower: a square medieval stone tower standing in the middle of the street, with a clock, round-headed bell openings, a parapet with corner pinnacles and an outside stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morpeth_clock_tower',
  title: 'Morpeth Clock Tower',
  anchor: [-1.6912357,55.167491],
  heading: -81.87,
  description: 'Morpeth Clock Tower: a square medieval stone tower standing in the middle of the street, with a clock, round-headed bell openings, a parapet with corner pinnacles and an outside stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-3.37,-3.07],[-2.94,3.58],[3.89,3.12],[3.43,-3.7]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f7d5e', trim: 'b3a283', roof: '6b665c', base: '7d6d52', glass: '222220', door: '2e2a22' },
  mat: { wall: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 16.6,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.14 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, coping: 'b3a283' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.6,8.7,12.8], h: 0.3, out: 0.12, color: 'a8976f' },
    { t: 'clock', mass: 0, edge: 3, y: 10.9, r: 1 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      y: 13.6,
      w: 0.95,
      h: 1.9,
      head: 'round',
      lights: [1,3],
      glass: '1b1a18',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 13.6,
      w: 0.95,
      h: 1.9,
      head: 'round',
      lights: [1,3],
      glass: '1b1a18',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.6,
      y: 13.6,
      w: 0.95,
      h: 1.9,
      head: 'round',
      lights: [1,3],
      glass: '1b1a18',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 13.6,
      w: 0.95,
      h: 1.9,
      head: 'round',
      lights: [1,3],
      glass: '1b1a18',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 13.6,
      w: 0.95,
      h: 1.9,
      head: 'round',
      lights: [1,3],
      glass: '1b1a18',
      surround: 'arch'
    },
    { t: 'door', mass: 0, edge: 3, w: 1.3, h: 2.6, head: 'round', surround: true },
    { t: 'window', mass: 0, edge: 3, y: 5.6, w: 0.7, h: 1.3, head: 'round', lights: [1,2] },
    { t: 'window', mass: 0, edge: 1, y: 6, w: 0.8, h: 1.2, lights: [2,2] },
    { t: 'window', mass: 0, edge: 2, y: 9.8, w: 0.6, h: 1, lights: [1,2] },
    {
      t: 'turned',
      at: [-3.14,-2.88],
      n: 4,
      color: 'a8976f',
      layers: [[17.45,0.36],[18.3,0.36],[18.45,0.46],[18.6,0.3],[19.6,0.05]]
    },
    {
      t: 'turned',
      at: [-2.68,3.35],
      n: 4,
      color: 'a8976f',
      layers: [[17.45,0.36],[18.3,0.36],[18.45,0.46],[18.6,0.3],[19.6,0.05]]
    },
    {
      t: 'turned',
      at: [3.65,2.88],
      n: 4,
      color: 'a8976f',
      layers: [[17.45,0.36],[18.3,0.36],[18.45,0.46],[18.6,0.3],[19.6,0.05]]
    },
    {
      t: 'turned',
      at: [3.18,-3.44],
      n: 4,
      color: 'a8976f',
      layers: [[17.45,0.36],[18.3,0.36],[18.45,0.46],[18.6,0.3],[19.6,0.05]]
    },
    { t: 'rods', color: 'c8c4bc', lines: [[[0.2,16.6,0],[0.2,22.6,0],0.07]] },
    {
      t: 'boxes',
      color: '8f7d5e',
      at: [[-3.75,0,2.9,1.15,0.32,0.55,-4.2],[-3.76,0,2.35,1.15,0.64,0.55,-4.2],[-3.77,0,1.8,1.15,0.96,0.55,-4.2],[-3.79,0,1.25,1.15,1.28,0.55,-4.2],[-3.8,0,0.7,1.15,1.6,0.55,-4.2],[-3.81,0,0.15,1.15,1.92,0.55,-4.2],[-3.82,0,-0.4,1.15,2.24,0.55,-4.2],[-3.83,0,-0.95,1.15,2.56,0.55,-4.2],[-3.85,0,-1.5,1.15,2.88,0.55,-4.2]]
    },
    { t: 'window', mass: 0, edge: 0, x: 5.4, y: 2.95, w: 0.9, h: 1.7, head: 'round', lights: [1,1], glass: '2e2a22' }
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

// Museo Iloilo: The Museo Iloilo: a low white wedge whose front wall rises from left to right, patched with tan and pale blue tiles, with a dark stone relief of church towers and the name in large dark letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_iloilo',
  title: 'Museo Iloilo',
  anchor: [122.56850714,10.702787],
  heading: -1.736,
  description: 'The Museo Iloilo: a low white wedge whose front wall rises from left to right, patched with tan and pale blue tiles, with a dark stone relief of church towers and the name in large dark letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeebe2', trim: 'eeebe2', roof: 'b9bbb8', base: '8f8a80', glass: '3a444c', door: '3a3430' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-16.3,12.7],[16.2,12.7],[16.2,-11.9],[-16.3,-11.9]] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'ribbon', h: 0.25, sillAt: 0.6 } },
      base: { h: 0.3, out: 0.1 },
      cornice: 'none',
      roof: { type: 'shed', down: 180, rise: 6.6, over: 0.2 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[-14.6,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[-13,2.1,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e6c9a0', near: 1, at: [[-11.4,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[-9.8,3.7,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'c9d6e6', near: 1, at: [[-6.6,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[-5,2.1,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[-3.4,5.3,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[-0.2,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e6c9a0', near: 1, at: [[1.4,4.6,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[3,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[4.6,5.9,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e6c9a0', near: 1, at: [[7.8,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'c9d6e6', near: 1, at: [[9.4,4.6,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[11,0.5,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[12.6,2.1,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'dcae78', near: 1, at: [[14.2,4.2,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'c9d6e6', near: 1, at: [[14.2,7.4,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[6.2,4.6,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b4c8de', near: 1, at: [[-8.2,2.1,12.83,1.5,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e6c9a0', near: 1, at: [[12.6,6.9,12.83,1.5,1.5,0.1,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6d6862',
      at: [[-7,0.4,12.93,3.4,2.2,0.14],[-8,2.6,12.93,1.3,2.4,0.14],[-5.8,2.6,12.93,1,1.2,0.14],[-8,5,12.93,0.8,0.7,0.14],[-8,5.7,12.93,0.3,0.6,0.14],[-5.8,3.8,12.93,0.55,0.6,0.14],[-4.6,0.4,12.959999999999999,1.2,1.5,0.14]]
    },
    { t: 'boxes', slot: 'trim', color: '8d8790', at: [[8.4,5.1,12.93,6.6,2.4,0.12]] },
    { t: 'boxes', slot: 'trim', color: '6f6a74', at: [[6.6,5.5,13.01,1.8,1.1,0.1],[9.4,5.9,13.01,2.6,1.2,0.1]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2a2c',
      near: 1,
      at: [[-1.764,3.943,12.96,0.207,0.207,0.12,0],[-0.935,3.943,12.96,0.207,0.207,0.12,0],[-1.66,3.736,12.96,0.414,0.207,0.12,0],[-1.039,3.736,12.96,0.414,0.207,0.12,0],[-1.764,2.7,12.96,0.207,1.036,0.12,0],[-1.35,3.321,12.96,0.207,0.414,0.12,0],[-0.935,2.7,12.96,0.207,1.036,0.12,0],[-0.5,2.907,12.96,0.207,1.243,0.12,0],[0.328,2.907,12.96,0.207,1.243,0.12,0],[-0.086,2.7,12.96,0.621,0.207,0.12,0],[1.281,3.943,12.96,0.829,0.207,0.12,0],[0.763,3.529,12.96,0.207,0.414,0.12,0],[1.178,3.321,12.96,0.621,0.207,0.12,0],[1.592,2.907,12.96,0.207,0.414,0.12,0],[1.074,2.7,12.96,0.829,0.207,0.12,0],[2.441,3.943,12.96,1.036,0.207,0.12,0],[2.027,3.529,12.96,0.207,0.414,0.12,0],[2.338,3.321,12.96,0.829,0.207,0.12,0],[2.027,2.907,12.96,0.207,0.414,0.12,0],[2.441,2.7,12.96,1.036,0.207,0.12,0],[3.705,3.943,12.96,0.621,0.207,0.12,0],[3.29,2.907,12.96,0.207,1.036,0.12,0],[4.119,2.907,12.96,0.207,1.036,0.12,0],[3.705,2.7,12.96,0.621,0.207,0.12,0],[6.232,3.943,12.96,0.621,0.207,0.12,0],[6.232,2.907,12.96,0.207,1.036,0.12,0],[6.232,2.7,12.96,0.621,0.207,0.12,0],[7.081,2.907,12.96,0.207,1.243,0.12,0],[7.495,2.7,12.96,1.036,0.207,0.12,0],[8.759,3.943,12.96,0.621,0.207,0.12,0],[8.345,2.907,12.96,0.207,1.036,0.12,0],[9.173,2.907,12.96,0.207,1.036,0.12,0],[8.759,2.7,12.96,0.621,0.207,0.12,0],[10.023,3.943,12.96,0.621,0.207,0.12,0],[10.023,2.907,12.96,0.207,1.036,0.12,0],[10.023,2.7,12.96,0.621,0.207,0.12,0],[10.872,2.907,12.96,0.207,1.243,0.12,0],[11.286,2.7,12.96,1.036,0.207,0.12,0],[12.55,3.943,12.96,0.621,0.207,0.12,0],[12.135,2.907,12.96,0.207,1.036,0.12,0],[12.964,2.907,12.96,0.207,1.036,0.12,0],[12.55,2.7,12.96,0.621,0.207,0.12,0]]
    },
    { t: 'door', mass: 0, edge: 3, w: 2.6, h: 2.8 }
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

// Monastery of St. Mary Magdalene: The Church of St Alexander Nevsky, which the convent of St Mary Magdalene serves: cream and red brick cross-shaped church with a green onion dome on an arcaded drum and a west bell tower with a slim spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_st_mary_magdalene',
  title: 'Monastery of St. Mary Magdalene',
  anchor: [25.2870767,54.6658855],
  heading: 0.531839,
  description: 'The Church of St Alexander Nevsky, which the convent of St Mary Magdalene serves: cream and red brick cross-shaped church with a green onion dome on an arcaded drum and a west bell tower with a slim spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd2b07c', trim: 'a9704a', roof: '5f6a66', base: '8d735e', glass: '2f3438', door: '5a3c2a', gold: 'c9a14a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'brick' },
  masses: [
    {
      of: { rect: [1,0,24,8.4,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'a9704a' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'a9704a',
      roof: { type: 'gable', pitch: 32, over: 0.3, dir: 0, gableColor: 'd2b07c' }
    },
    {
      of: { rect: [0.3,0,16.6,31,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'a9704a' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'a9704a',
      roof: { type: 'gable', pitch: 32, over: 0.3, dir: 90, gableColor: 'd2b07c' }
    },
    {
      of: { apse: [11.6,0,3.4,0,8] },
      h: 6.8,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'a9704a' },
      cornice: 'corbel',
      corniceColor: 'a9704a',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { rect: [0.3,0,11.4,11.4,0] },
      h: 13,
      floors: [8.6,4.4],
      face: { style: 'arched', bay: 3.2, w: 1, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'a9704a', rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceColor: 'a9704a',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { rect: [-13.6,0.2,5.8,7,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.8, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'a9704a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.3,0],
      y: 14.2,
      r: 4.4,
      n: 8,
      drum: 5.6,
      rise: 5.6,
      shape: 'onion',
      wins: 8,
      columns: 8,
      dome: '86a88c',
      roofSlot: 'wall',
      lantern: 1.6,
      lanternR: 0.8,
      finial: 'cross',
      finialH: 2
    },
    {
      t: 'tower',
      at: [-9.6,0],
      w: 5,
      h: 17,
      stages: [1.6,1],
      shrink: 0.9,
      belfry: { n: 1, w: 1.8, h: 0.6, head: 'round' },
      cornice: 'corbel',
      top: 'spire',
      topH: 8,
      topColor: '86a88c',
      finial: 'cross',
      y: 0.02
    },
    { t: 'door', mass: 4, edge: 3, w: 2, h: 2.9, head: 'round', hood: 'pediment' },
    { t: 'rose', mass: 1, edge: 0, y: 8.9, r: 0.9, petals: 6 },
    { t: 'rose', mass: 1, edge: 2, y: 8.9, r: 0.9, petals: 6 }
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

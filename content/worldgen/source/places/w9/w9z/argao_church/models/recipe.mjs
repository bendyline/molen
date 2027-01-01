// Argao Church: Argao Church in Cebu: a weathered coral-stone church with a triangular pedimented front, a great arched wooden door and niches, red roofs, and a tall tiered bell tower with a red dome standing apart to its left.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'argao_church',
  title: 'Argao Church',
  anchor: [123.60783528,9.88192501],
  heading: 105.2551187,
  description: 'Argao Church in Cebu: a weathered coral-stone church with a triangular pedimented front, a great arched wooden door and niches, red roofs, and a tall tiered bell tower with a red dome standing apart to its left.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a39d8a', trim: 'bdb6a0', roof: '96483a', base: '847e6e', glass: '35322c', door: '5a3a26', gold: 'c9a640' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0.4,7,17,52,0] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.36, sillAt: 0.45, surround: 'arch' },
      faces: { "0": 'blank' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 31, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [12.3,16,7,32,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.36, sillAt: 0.45, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 2.2 }
    },
    {
      of: { rect: [-11.6,15,7.2,30,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.36, sillAt: 0.45, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, rise: 2.2 }
    },
    {
      of: { rect: [0.8,-29.5,34,11,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.36, sillAt: 0.45, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [-12,30.5,8,6,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.36, sillAt: 0.45, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [0.4,33.6,17.4,1.4,0] },
      h: 12.4,
      floors: [7,5.4],
      face: 'blank',
      courses: [1],
      pilasters: { bay: 4.3, w: 0.8, d: 0.3 },
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 5, edge: 0, shape: 'triangle', h: 6.4, w: 17.4, thick: 1, finial: 'cross', finialH: 1.8 },
    { t: 'door', mass: 5, edge: 0, w: 3.6, h: 5.4, head: 'round', surround: 'arch' },
    { t: 'window', mass: 5, edge: 0, x: 2.299999999999999, y: 2.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 5, edge: 0, x: 15.1, y: 2.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 5, edge: 0, x: 4.3999999999999995, y: 8.2, w: 1.5, h: 2.6, head: 'round' },
    { t: 'window', mass: 5, edge: 0, x: 8.7, y: 8.2, w: 1.5, h: 2.6, head: 'round' },
    { t: 'window', mass: 5, edge: 0, x: 13, y: 8.2, w: 1.5, h: 2.6, head: 'round' },
    { t: 'box', at: [0.4,13.8,34.75], size: [2,2.4,0.2], color: '6f6a5c', deg: 0 },
    {
      t: 'tower',
      at: [-20,30],
      w: 9.4,
      h: 10,
      stages: 1,
      belfry: { n: 1, w: 1.6, h: 0.5, head: 'round' },
      cornice: 'classical',
      quoins: true,
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-20,30],
      n: 8,
      w: 8,
      h: 23,
      stages: [10,7,6],
      shrink: 0.88,
      belfry: { n: 1, w: 1.5, h: 0.62, head: 'round' },
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'dome',
      at: [-20,30],
      y: 23,
      r: 3,
      drum: 1.4,
      rise: 3.2,
      shape: 'bell',
      n: 8,
      wins: 8,
      ribs: 8,
      dome: '96483a',
      roofSlot: 'roof',
      lantern: 1.6,
      lanternR: 0.8,
      finial: 'cross',
      finialH: 1.6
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

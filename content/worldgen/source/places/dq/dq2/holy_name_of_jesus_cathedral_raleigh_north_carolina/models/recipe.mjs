// Holy Name of Jesus Cathedral: Holy Name of Jesus Cathedral in Raleigh: a red brick cross-shaped church with a pale stone entrance front of three arched doors under a round window, a tall brick campanile with a white belfry, and a dark dome on a windowed drum over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_name_of_jesus_cathedral_raleigh_north_carolina',
  title: 'Holy Name of Jesus Cathedral',
  anchor: [-78.67014873,35.77744178],
  heading: 75.06858282,
  description: 'Holy Name of Jesus Cathedral in Raleigh: a red brick cross-shaped church with a pale stone entrance front of three arched doors under a round window, a tall brick campanile with a white belfry, and a dark dome on a windowed drum over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a5604a', wall2: 'd8cdb6', trim: 'd8cdb6', roof: '474447', base: 'b9ae98', glass: '39475a', door: '34261f' },
  mat: { wall: 'brick', wall2: 'stone_limestone', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.2,18,17,64,0] },
      h: 18,
      floors: [10,8],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1.4,
        h: 0.6,
        head: 'round',
        surround: 'arch',
        trim: 'd8cdb6',
        rows: { "0": 'blank' }
      },
      cornice: 'band',
      roof: { type: 'gable', pitch: 27, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [1.2,17,25.6,60,0] },
      h: 9,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.4, h: 0.6, head: 'round', surround: 'arch', trim: 'd8cdb6' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [0.1,-24.5,69,22,0] },
      h: 17,
      floors: [8.5,8.5],
      face: { style: 'romanesque', bay: 4.6, w: 1.4, h: 0.6, head: 'round', surround: 'arch', trim: 'd8cdb6' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 27, over: 0.3, dir: 0, maxGable: 30 }
    },
    {
      of: {
        ring: [[14,-35],[14.1,-41],[11.7,-46.9],[5.5,-50.8],[-0.3,-51.8],[-3.3,-51.8],[-8.1,-48.9],[-11.2,-42.9],[-11.1,-35]]
      },
      h: 15,
      floors: [8,7],
      face: { style: 'romanesque', bay: 4.6, w: 1.4, h: 0.6, head: 'round', surround: 'arch', trim: 'd8cdb6' },
      cornice: 'band',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: { rect: [1.2,47.6,19,8.6,0] },
      h: 21.5,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'gable', pitch: 29, over: 0.4, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [1.2,52.3,13,1,0] },
      h: 13.6,
      floors: [8.2,5.4],
      y: 0.02,
      slot: 'wall2',
      face: { style: 'arched', n: 5, w: 1.15, h: 0.6, surround: 'arch', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.2,-24.5,19.6,19.6,0] },
      h: 23.5,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14 }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, x: 2.9, w: 2.4, h: 6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'door', mass: 5, edge: 0, x: 6.5, w: 2.4, h: 6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'door', mass: 5, edge: 0, x: 10.1, w: 2.4, h: 6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'steps', mass: 5, edge: 0, w: 14, n: 4, h: 0.8, out: 3 },
    { t: 'rose', mass: 4, edge: 0, y: 18.3, r: 2.4, petals: 8 },
    { t: 'box', at: [-7.7,0,52.05], size: [1.2,21.4,0.55], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [10.1,0,52.05], size: [1.2,21.4,0.55], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [-5.7,0,52.05], size: [0.7,21.4,0.55], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [8.1,0,52.05], size: [0.7,21.4,0.55], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [1.2,20.9,52.1], size: [19.6,0.6,0.7], color: 'd8cdb6', deg: 0 },
    { t: 'rose', mass: 2, edge: 1, y: 17.4, r: 2.2, petals: 8 },
    { t: 'rose', mass: 2, edge: 3, y: 17.4, r: 2.2, petals: 8 },
    { t: 'box', at: [34.75,0,-35.1], size: [0.6,17,1.3], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [-34.55,0,-35.1], size: [0.6,17,1.3], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [34.75,0,-13.9], size: [0.6,17,1.3], color: 'd8cdb6', deg: 0 },
    { t: 'box', at: [-34.55,0,-13.9], size: [0.6,17,1.3], color: 'd8cdb6', deg: 0 },
    {
      t: 'dome',
      at: [1.2,-24.5],
      y: 24.6,
      r: 8.4,
      n: 'round',
      drum: 6.4,
      rise: 9.4,
      wins: 16,
      columns: 16,
      ribs: 16,
      color: 'd8cdb6',
      dome: '44403f',
      roofSlot: 'roof',
      lantern: 4.2,
      lanternR: 1.7,
      finial: 'cross',
      finialH: 2.6
    },
    {
      t: 'tower',
      at: [11.2,43.2],
      w: 6.4,
      h: 35,
      stages: [22,13],
      shrink: 0.98,
      belfry: { n: 2, w: 0.9, h: 0.34 },
      cornice: 'classical',
      top: 'flat',
      parapet: 0.8,
      y: 0.02
    },
    {
      t: 'tower',
      at: [11.2,43.2],
      w: 5,
      h: 7,
      stages: 1,
      y: 35.2,
      color: 'd8cdb6',
      slot: 'trim',
      belfry: { n: 1, w: 2, h: 0.72, glass: '1f2224' },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'dome',
      at: [11.2,43.2],
      y: 42.2,
      r: 2.4,
      n: 8,
      drum: 1.2,
      rise: 2.8,
      color: 'd8cdb6',
      dome: '44403f',
      roofSlot: 'roof',
      wins: 0,
      finial: 'cross',
      finialH: 1.8
    }
  ],
  bury: 1.21
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

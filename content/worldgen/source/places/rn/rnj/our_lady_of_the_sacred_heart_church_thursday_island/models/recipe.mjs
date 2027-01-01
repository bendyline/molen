// Our Lady of the Sacred Heart Church, Thursday Island: Our Lady of the Sacred Heart Church on Thursday Island: a cream timber church on a stone terrace, with a gabled front, pointed windows, a hooded door, side verandahs and a square belfry with a white needle spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'our_lady_of_the_sacred_heart_church_thursday_island',
  title: 'Our Lady of the Sacred Heart Church, Thursday Island',
  anchor: [142.21523094,-10.58346525],
  heading: 147.26477373,
  description: 'Our Lady of the Sacred Heart Church on Thursday Island: a cream timber church on a stone terrace, with a gabled front, pointed windows, a hooded door, side verandahs and a square belfry with a white needle spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'eee9d6', trim: 'f6f4ea', roof: 'a9aca8', base: '8c8474', glass: '3c4a58', door: '6a4a34' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1.8,10.4,18.4,0] },
      y: 1.3,
      h: 5.2,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1, h: 0.6, lights: [2,2] },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [5,8.2,6,8,0] },
      y: 1.3,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.9, h: 0.55 },
      base: false,
      roof: { type: 'gable', pitch: 35, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [0,-1.6,18.4,21.4,0] },
      h: 1.3,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4b7b2',
      faces: [[[-5.2,5.1,-10.6],[-8.6,3.9,-10.6],[-8.6,3.9,7.2],[-5.2,5.1,7.2]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f6f4ea',
      at: [[-8.3,1.3,-10.3,0.18,2.65,0.18],[-8.3,1.3,-7.4,0.18,2.65,0.18],[-8.3,1.3,-4.500000000000001,0.18,2.65,0.18],[-8.3,1.3,-1.6000000000000014,0.18,2.65,0.18],[-8.3,1.3,1.299999999999999,0.18,2.65,0.18],[-8.3,1.3,4.199999999999999,0.18,2.65,0.18],[-8.3,1.3,7.099999999999998,0.18,2.65,0.18]]
    },
    { t: 'rods', color: 'f6f4ea', lines: [[[-8.3,2.3,-10.3],[-8.3,2.3,7.1],0.06],[[-8.3,3.8,-10.3],[-8.3,3.8,7.1],0.1]] },
    {
      t: 'window',
      at: [-3.2,-11.03],
      deg: 180,
      y: 2.3,
      w: 1.3,
      h: 2.7,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch'
    },
    { t: 'sheet', slot: 'roof', color: 'b4b7b2', faces: [[[5.2,5.1,-10.6],[8.6,3.9,-10.6],[8.6,3.9,7.2],[5.2,5.1,7.2]]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f6f4ea',
      at: [[8.3,1.3,-10.3,0.18,2.65,0.18],[8.3,1.3,-7.4,0.18,2.65,0.18],[8.3,1.3,-4.500000000000001,0.18,2.65,0.18],[8.3,1.3,-1.6000000000000014,0.18,2.65,0.18],[8.3,1.3,1.299999999999999,0.18,2.65,0.18],[8.3,1.3,4.199999999999999,0.18,2.65,0.18],[8.3,1.3,7.099999999999998,0.18,2.65,0.18]]
    },
    { t: 'rods', color: 'f6f4ea', lines: [[[8.3,2.3,-10.3],[8.3,2.3,7.1],0.06],[[8.3,3.8,-10.3],[8.3,3.8,7.1],0.1]] },
    { t: 'window', at: [3.2,-11.03], deg: 180, y: 2.3, w: 1.3, h: 2.7, head: 'pointed', lights: [2,3], surround: 'arch' },
    { t: 'door', at: [0,-11.03], deg: 180, y: 1.3, w: 2, h: 3, head: 'pointed' },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4b7b2',
      faces: [
        [[-1.9,4.3,-12.6],[0,6.2,-12.6],[0,6.2,-11],[-1.9,4.3,-11]],
        [[1.9,4.3,-12.6],[1.9,4.3,-11],[0,6.2,-11],[0,6.2,-12.6]]
      ]
    },
    { t: 'sheet', slot: 'wall', color: 'eee9d6', faces: [[[-1.7,4.4,-12.45],[0,6.05,-12.45],[1.7,4.4,-12.45]]] },
    {
      t: 'rods',
      color: 'f6f4ea',
      lines: [
        [[-1.9,4.3,-12.65],[0,6.25,-12.65],0.09],
        [[1.9,4.3,-12.65],[0,6.25,-12.65],0.09],
        [[-1.6,1.3,-12.4],[-1.6,4.4,-12.4],0.1],
        [[1.6,1.3,-12.4],[1.6,4.4,-12.4],0.1]
      ]
    },
    { t: 'window', at: [0,-11.03], deg: 180, y: 7, w: 1, h: 1.7, head: 'pointed', lights: [2,2], surround: 'arch' },
    { t: 'steps', at: [0,-12.3], deg: 180, w: 3, n: 6, h: 1.3, out: 2 },
    { t: 'box', at: [0,9,-9.2], size: [2.5,3.4,2.5], slot: 'wall', color: 'eee9d6' },
    { t: 'box', at: [0,12.4,-9.2], size: [3,0.25,3], slot: 'trim', color: 'f6f4ea' },
    { t: 'box', at: [0,12.65,-9.2], size: [1.9,1.5,1.9], slot: 'wall', color: 'eee9d6' },
    { t: 'box', at: [-1.28,10.2,-9.2], size: [0.06,1.5,0.8], slot: 'trim', color: '6d7470' },
    { t: 'box', at: [0,10.2,-10.479999999999999], size: [0.8,1.5,0.06], slot: 'trim', color: '6d7470' },
    { t: 'box', at: [1.28,10.2,-9.2], size: [0.06,1.5,0.8], slot: 'trim', color: '6d7470' },
    { t: 'box', at: [0,10.2,-7.919999999999999], size: [0.8,1.5,0.06], slot: 'trim', color: '6d7470' },
    { t: 'turned', at: [0,-9.2], slot: 'trim', color: 'f6f4ea', layers: [[14.1,1.35],[14.5,1],[19.4,0]] },
    { t: 'finial', at: [0,-9.2], y: 19.2, h: 1.1, kind: 'cross' }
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

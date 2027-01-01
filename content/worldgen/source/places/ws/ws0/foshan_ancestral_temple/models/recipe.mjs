// Foshan Ancestral Temple: The Ancestral Temple of Foshan: a hall with grey brick gables, red walls behind a stone colonnade and a green tiled roof with a crowded ceramic ridge, and before it the Lingying archway with three tiers of upswept roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'foshan_ancestral_temple',
  title: 'Foshan Ancestral Temple',
  anchor: [113.10846812,23.03180456],
  heading: -4.08561678,
  description: 'The Ancestral Temple of Foshan: a hall with grey brick gables, red walls behind a stone colonnade and a green tiled roof with a crowded ceramic ridge, and before it the Lingying archway with three tiers of upswept roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.64,6.76],[7.14,6.65],[7.28,-6.84],[-6.76,-7.02]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8b8f8c', trim: 'b8b2a4', roof: '3f7a62', base: '9a958a', glass: '241410', door: '4a140e', wall2: 'a82e22' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'tile_glazed', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: 'blank',
      color: '8b8f8c',
      faces: {  },
      base: { h: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: '8b8f8c' },
      y: 0.02
    },
    {
      of: { rect: [0,6.85,12,0.3,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      color: 'a82e22',
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, x: 2.2, w: 2, h: 3.4, head: 'round' },
    { t: 'door', mass: 1, edge: 0, x: 6, w: 2.6, h: 4, head: 'round' },
    { t: 'door', mass: 1, edge: 0, x: 9.8, w: 2, h: 3.4, head: 'round' },
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      depth: 2.4,
      h: 4.9,
      n: 5,
      r: 0.2,
      order: 'doric',
      color: 'b8b2a4',
      beamColor: 'b8903a',
      rise: 0.8,
      roofColor: '3f7a62'
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.9,9.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.315],[3.35,0.7],[3.91,0.7],[4.26,0.315]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.9,9.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.315],[3.35,0.7],[3.91,0.7],[4.26,0.315]]
    },
    { t: 'steps', mass: 1, edge: 0, w: 11, n: 5, h: 1, out: 4 },
    { t: 'ridge', at: [0,0], w: 13.4, y: 9.166678146461, h: 1.2, tail: 1.2, deg: 0, color: '3f6f86', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-5.4,10.266678146461,0,0.49500000000000005,0.385,0.33,0],[0.6000000000000003,10.266678146461,0,0.49500000000000005,1.2100000000000002,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-4.2,10.266678146461,0,0.49500000000000005,0.55,0.33,0],[1.7999999999999996,10.266678146461,0,0.49500000000000005,0.385,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-3,10.266678146461,0,0.49500000000000005,0.715,0.33,0],[3,10.266678146461,0,0.49500000000000005,0.55,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-1.8,10.266678146461,0,0.49500000000000005,0.385,0.33,0],[4.199999999999999,10.266678146461,0,0.49500000000000005,0.715,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-0.6000000000000003,10.266678146461,0,0.49500000000000005,0.55,0.33,0],[5.4,10.266678146461,0,0.49500000000000005,0.385,0.33,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a2a20',
      at: [[-5,0,53,0.45,5,0.45],[-2.3,0,53,0.45,6.6,0.45],[2.3,0,53,0.45,6.6,0.45],[5,0,53,0.45,5,0.45]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8b2a4',
      at: [[-5,0,53,0.9,1.1,1.6],[-2.3,0,53,0.9,1.1,1.6],[2.3,0,53,0.9,1.1,1.6],[5,0,53,0.9,1.1,1.6]]
    },
    { t: 'box', at: [0,5,53], size: [5.2,1.7,0.4], color: 'a82e22', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,5.3,53.22], size: [2.8,1,0.06], color: 'd8a83a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.65,4.1,53], size: [2.7,0.9,0.35], color: 'a82e22', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.65,4.1,53], size: [2.7,0.9,0.35], color: 'a82e22', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[-6.2,5.1,54.4],[-2.2,5.1,54.4],[-2.8000000000000003,6.3,53],[-5.6,6.3,53]],
        [[-2.2,5.1,51.6],[-6.2,5.1,51.6],[-5.6,6.3,53],[-2.8000000000000003,6.3,53]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[2.2,5.1,54.4],[6.2,5.1,54.4],[5.6,6.3,53],[2.8000000000000003,6.3,53]],
        [[6.2,5.1,51.6],[2.2,5.1,51.6],[2.8000000000000003,6.3,53],[5.6,6.3,53]]
      ]
    },
    { t: 'ridge', at: [-4.2,53], w: 3, y: 6.2, h: 0.35, tail: 0.7, deg: 0, color: '2f6a52', d: 0.45 },
    { t: 'ridge', at: [4.2,53], w: 3, y: 6.2, h: 0.35, tail: 0.7, deg: 0, color: '2f6a52', d: 0.45 },
    { t: 'box', at: [0,6.7,53], size: [6,0.8,1.1], color: 'a82e22', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[-4,7.3,54.8],[4,7.3,54.8],[2.8,8.6,53],[-2.8,8.6,53]],
        [[4,7.3,51.2],[-4,7.3,51.2],[-2.8,8.6,53],[2.8,8.6,53]],
        [[-4,7.3,51.2],[-4,7.3,54.8],[-2.8,8.6,53]],
        [[4,7.3,54.8],[4,7.3,51.2],[2.8,8.6,53]]
      ]
    },
    { t: 'box', at: [0,8.4,53], size: [3.8,0.9,0.9], color: 'a82e22', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[-2.9,9,54.5],[2.9,9,54.5],[1.9,10.2,53],[-1.9,10.2,53]],
        [[2.9,9,51.5],[-2.9,9,51.5],[-1.9,10.2,53],[1.9,10.2,53]],
        [[-2.9,9,51.5],[-2.9,9,54.5],[-1.9,10.2,53]],
        [[2.9,9,54.5],[2.9,9,51.5],[1.9,10.2,53]]
      ]
    },
    { t: 'ridge', at: [0,53], w: 3.8, y: 10.15, h: 0.5, tail: 1, deg: 0, color: '2f6a52', d: 0.45 },
    { t: 'boxes', near: 1, color: '2e8a70', slot: 'trim', at: [[-1.53,10.6,53,0.45,0.35,0.3,0]] },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[0,10.6,53,0.45,1.1,0.3,0]] },
    { t: 'boxes', near: 1, color: '2f62a8', slot: 'trim', at: [[1.53,10.6,53,0.45,0.6499999999999999,0.3,0]] },
    { t: 'gate', at: [-9.4,53], w: 6.4, h: 4.6, thick: 0.7, arches: [{"x":0,"w":2.2,"h":3.2}], color: '8b8f8c' },
    { t: 'ridge', at: [-9.4,53], w: 6.4, y: 4.6, h: 0.45, tail: 0.7, deg: 0, color: '3f7a62', d: 0.45 },
    { t: 'gate', at: [9.4,53], w: 6.4, h: 4.6, thick: 0.7, arches: [{"x":0,"w":2.2,"h":3.2}], color: '8b8f8c' },
    { t: 'ridge', at: [9.4,53], w: 6.4, y: 4.6, h: 0.45, tail: 0.7, deg: 0, color: '3f7a62', d: 0.45 }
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

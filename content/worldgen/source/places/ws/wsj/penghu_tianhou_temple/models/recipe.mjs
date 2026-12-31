// Penghu Tianhou Temple: Low Minnan temple on a stone terrace: a deep-porched central hall with tall swallowtail ridges, green dragons and a row of red lanterns, between two side bays with red curved gables and arched doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'penghu_tianhou_temple',
  title: 'Penghu Tianhou Temple',
  anchor: [119.564022,23.56471522],
  heading: 6,
  description: 'Low Minnan temple on a stone terrace: a deep-porched central hall with tall swallowtail ridges, green dragons and a row of red lanterns, between two side bays with red curved gables and arched doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: 'b9b2a6',
    wall2: 'a24a3a',
    trim: 'e3dccd',
    base: '9a968d',
    roof: '9a6a5c',
    roof2: '7a8f86',
    glass: '2b2622',
    door: '4a3b33'
  },
  mat: { wall: 'stone_granite', wall2: 'brick', roof: 'tile_ceramic', roof2: 'tile_glazed', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[11,-12],[-11,-12],[-11,3.4],[11,3.4]] },
      h: 1.25,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat', color: 'aaa69c' }
    },
    {
      of: { ring: [[5.6,-12],[-5.6,-12],[-5.6,-0.6],[5.6,-0.6]] },
      y: 1.25,
      h: 4.3,
      floors: 1,
      slot: 'wall',
      color: '6a5a4e',
      face: { style: 'shoji', bay: 2.2, w: 1.5 },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.5 }
    },
    {
      of: { ring: [[-5.6,-12],[-10.6,-12],[-10.6,0.4],[-5.6,0.4]] },
      y: 1.25,
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.2 }
    },
    {
      of: { ring: [[10.6,-12],[5.6,-12],[5.6,0.4],[10.6,0.4]] },
      y: 1.25,
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.2 }
    },
    {
      of: { ring: [[5.9,-0.9],[-5.9,-0.9],[-5.9,2.9],[5.9,2.9]] },
      y: 5.35,
      h: 0.25,
      face: 'blank',
      color: '4a3b33',
      cornice: 'none',
      slot: 'wall',
      roof: { type: 'flared', pitch: 25, lift: 1.1, over: 0.8, dir: 0, slot: 'roof' }
    }
  ],
  parts: [
    { t: 'column', at: [-5.4,2.4], y: 1.25, h: 4.1, r: 0.24, color: 'a7a298' },
    { t: 'column', at: [-2.1,2.4], y: 1.25, h: 4.1, r: 0.24, color: 'a7a298' },
    { t: 'column', at: [2.1,2.4], y: 1.25, h: 4.1, r: 0.24, color: 'a7a298' },
    { t: 'column', at: [5.4,2.4], y: 1.25, h: 4.1, r: 0.24, color: 'a7a298' },
    { t: 'steps', mass: 0, edge: 2, w: 12, out: 2.6, n: 5 },
    { t: 'ridge', at: [0,1], w: 11.4, y: 6.9, h: 0.55, tail: 2.2, color: 'e3dccd' },
    { t: 'ridge', at: [0,-6.3], w: 12, y: 7.9, h: 0.7, tail: 2.4, color: 'e3dccd' },
    { t: 'ridge', at: [0,2.9], w: 11.6, y: 5.6, h: 0.22, tail: 1, color: '7a8f86' },
    {
      t: 'rods',
      color: '3f8f63',
      lines: [
        [[-3.5,7.4,1],[-2.9,8.2,1],0.2],
        [[-2.9,8.2,1],[-2.3000000000000003,7.9,1],0.18],
        [[-2.3000000000000003,7.9,1],[-1.9000000000000001,8.8,1],0.16],
        [[-1.9000000000000001,8.8,1],[-1.5,8.6,1],0.2],
        [[3.5,7.4,1],[2.9,8.2,1],0.2],
        [[2.9,8.2,1],[2.3000000000000003,7.9,1],0.18],
        [[2.3000000000000003,7.9,1],[1.9000000000000001,8.8,1],0.16],
        [[1.9000000000000001,8.8,1],[1.5,8.6,1],0.2]
      ]
    },
    { t: 'turned', at: [0,1], n: 6, color: 'd8b25a', slot: 'trim', layers: [[7.4,0.25],[7.8,0.4],[8.2,0.15],[8.8,0.05]] },
    {
      t: 'turned',
      at: [-3.8,3.3],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[4.25,0.12],[4.4,0.38],[4.75,0.38],[4.9,0.12]]
    },
    {
      t: 'turned',
      at: [-1.3,3.3],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[4.25,0.12],[4.4,0.38],[4.75,0.38],[4.9,0.12]]
    },
    {
      t: 'turned',
      at: [1.3,3.3],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[4.25,0.12],[4.4,0.38],[4.75,0.38],[4.9,0.12]]
    },
    {
      t: 'turned',
      at: [3.8,3.3],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[4.25,0.12],[4.4,0.38],[4.75,0.38],[4.9,0.12]]
    },
    { t: 'boxes', slot: 'trim', color: '8a2a20', near: 2, at: [[-3.8,1.25,2.9,2.6,1,0.12],[3.8,1.25,2.9,2.6,1,0.12]] },
    {
      t: 'front',
      mass: 2,
      edge: 2,
      shape: [[0,1],[0.14,0.98],[0.24,0.8],[0.46,0.7],[0.6,0.42],[0.82,0.34],[0.9,0.12],[1,0.1]],
      h: 2.3,
      thick: 0.45,
      out: 0.08,
      color: 'a24a3a'
    },
    { t: 'door', mass: 2, edge: 2, w: 1.4, h: 2.7, head: 'round', surround: 'flat', color: '241c18' },
    {
      t: 'front',
      mass: 3,
      edge: 2,
      shape: [[0,1],[0.14,0.98],[0.24,0.8],[0.46,0.7],[0.6,0.42],[0.82,0.34],[0.9,0.12],[1,0.1]],
      h: 2.3,
      thick: 0.45,
      out: 0.08,
      color: 'a24a3a'
    },
    { t: 'door', mass: 3, edge: 2, w: 1.4, h: 2.7, head: 'round', surround: 'flat', color: '241c18' },
    { t: 'boxes', slot: 'wall2', color: 'a24a3a', at: [[-9.85,2,0.47,0.9,2.2,0.1],[-6.35,2,0.47,0.9,2.2,0.1]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'e3dccd', at: [[-8.1,4.7,0.47,4.6,0.3,0.14],[-8.1,5.55,0.6,1,0.6,0.1]], near: 1 },
    { t: 'boxes', slot: 'wall2', color: 'a24a3a', at: [[6.35,2,0.47,0.9,2.2,0.1],[9.85,2,0.47,0.9,2.2,0.1]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'e3dccd', at: [[8.1,4.7,0.47,4.6,0.3,0.14],[8.1,5.55,0.6,1,0.6,0.1]], near: 1 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

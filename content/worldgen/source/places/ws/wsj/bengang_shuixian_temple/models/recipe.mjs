// Bengang Shuixian Temple: The Shuixian (Water Immortals) temple of old Bengang: a line of low halls, the front one an open porch with two carved stone dragon columns under a red tile roof whose ridge sweeps up into swallowtails covered with coloured figures.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bengang_shuixian_temple',
  title: 'Bengang Shuixian Temple',
  anchor: [120.3087,23.5618808],
  heading: 101,
  description: 'The Shuixian (Water Immortals) temple of old Bengang: a line of low halls, the front one an open porch with two carved stone dragon columns under a red tile roof whose ridge sweeps up into swallowtails covered with coloured figures.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a4a3a', trim: 'c8c0ae', roof: 'c4573a', base: '9a9488', glass: '221a18', door: '7a1f18', gold: 'd0a84a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.1,13.6,10.3,9.4,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, color: '9a9488' },
      cornice: 'band',
      corniceColor: '3a5a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: '8a4a3a' },
      y: 0.02
    },
    {
      of: { rect: [0.1,2.5,8,9,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.8, h: 0.35, surround: 'flat' },
      base: { h: 0.6, color: '9a9488' },
      cornice: 'band',
      corniceColor: '3a5a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: '8a4a3a' },
      y: 0.02
    },
    {
      of: { rect: [0.1,-11,10.3,16,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.8, h: 0.35, surround: 'flat' },
      base: { h: 0.6, color: '9a9488' },
      cornice: 'band',
      corniceColor: '3a5a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: '8a4a3a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [0.1,0.6,18.35], size: [9.8,3.6,0.1], slot: 'wall', color: '3a241e', deg: 0 },
    { t: 'column', at: [-2.9,19.55], y: 0.5, h: 3.9, r: 0.34, order: 'square', color: 'd6d0c0' },
    { t: 'column', at: [3.1,19.55], y: 0.5, h: 3.9, r: 0.34, order: 'square', color: 'd6d0c0' },
    { t: 'box', at: [-5,0,19.1], size: [1.2,3.9,1.4], slot: 'trim', color: '77736a', deg: 0 },
    { t: 'box', at: [-5,3.9,19.1], size: [1.5,0.45,1.7], slot: 'trim', color: '3a5a98', deg: 0 },
    { t: 'box', at: [5.2,0,19.1], size: [1.2,3.9,1.4], slot: 'trim', color: '77736a', deg: 0 },
    { t: 'box', at: [5.2,3.9,19.1], size: [1.5,0.45,1.7], slot: 'trim', color: '3a5a98', deg: 0 },
    { t: 'box', at: [0.1,4.05,19.55], size: [9,0.55,0.45], slot: 'trim', color: '4a6a58', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3.2, color: '140e0c' },
    { t: 'window', mass: 0, edge: 0, x: 2.2500000000000004, y: 1.4, w: 1.2, h: 1.8, head: 'flat', glass: '3f6a58' },
    { t: 'window', mass: 0, edge: 0, x: 8.05, y: 1.4, w: 1.2, h: 1.8, head: 'flat', glass: '3f6a58' },
    { t: 'ridge', at: [0.1,13.6], w: 9.4, y: 6.594769612623814, h: 0.8, tail: 1.8, color: '2f5a58' },
    { t: 'box', near: 1, at: [-3.6,7.294769612623814,13.6], size: [0.4,0.4,0.3], slot: 'trim', color: '3f8a6a', deg: 0 },
    {
      t: 'box',
      near: 1,
      at: [-2.87,7.294769612623814,13.6],
      size: [0.4,0.74,0.3],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.14,7.294769612623814,13.6],
      size: [0.4,1.08,0.3],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-1.4100000000000001,7.294769612623814,13.6],
      size: [0.4,0.5700000000000001,0.3],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.6800000000000002,7.294769612623814,13.6],
      size: [0.4,0.91,0.3],
      slot: 'trim',
      color: 'e8e0d0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.04999999999999982,7.294769612623814,13.6],
      size: [0.4,0.4,0.3],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.7799999999999998,7.294769612623814,13.6],
      size: [0.4,0.74,0.3],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [1.5099999999999993,7.294769612623814,13.6],
      size: [0.4,1.08,0.3],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.2399999999999998,7.294769612623814,13.6],
      size: [0.4,0.5700000000000001,0.3],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    { t: 'box', near: 1, at: [2.97,7.294769612623814,13.6], size: [0.4,0.91,0.3], slot: 'trim', color: 'e8e0d0', deg: 0 },
    {
      t: 'box',
      near: 1,
      at: [3.6999999999999997,7.294769612623814,13.6],
      size: [0.4,0.4,0.3],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    { t: 'ridge', at: [0.1,2.5], w: 9.4, y: 5.692864522724929, h: 0.8, tail: 1.8, color: '2f5a58' },
    { t: 'ridge', at: [0.1,-11], w: 9.4, y: 8.47620359595543, h: 0.8, tail: 1.8, color: '2f5a58' },
    { t: 'steps', mass: 0, edge: 0, n: 2, w: 10, h: 0.4, out: 1.6 }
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

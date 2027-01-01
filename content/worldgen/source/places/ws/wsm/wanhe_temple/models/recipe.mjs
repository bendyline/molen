// Wanhe Temple: Wanhe Temple in Taichung: a Mazu temple with a wide front under stacked orange-red tile roofs, blue ceramic ridges with upswept swallowtails and dragons, carved stone columns, red doors and lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wanhe_temple',
  title: 'Wanhe Temple',
  anchor: [120.63902248,24.1379414],
  heading: 18,
  description: 'Wanhe Temple in Taichung: a Mazu temple with a wide front under stacked orange-red tile roofs, blue ceramic ridges with upswept swallowtails and dragons, carved stone columns, red doors and lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a85440', trim: 'bdb6a8', roof: 'b5543a', base: '908a80', glass: '2a1810', door: '7a1810' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,8,8,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [-6.2,0,4.4,7.4,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [6.2,0,4.4,7.4,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [-11.4,-0.4,5.2,6.6,0] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [11.4,-0.4,5.2,6.6,0] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [0,-9.5,17,7,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a85440', color: 'b5543a' },
      y: 0.02,
      color: 'a85440'
    },
    {
      of: { rect: [0,-0.3,4.6,3,0] },
      h: 6.7,
      floors: 1,
      face: 'blank',
      color: 'a85440',
      cornice: 'eaves',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.5, color: 'b5543a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3 },
    { t: 'door', mass: 1, edge: 0, w: 1.4, h: 2.6 },
    { t: 'door', mass: 2, edge: 0, w: 1.4, h: 2.6 },
    { t: 'door', mass: 3, edge: 0, w: 1.5, h: 2.5 },
    { t: 'door', mass: 4, edge: 0, w: 1.5, h: 2.5 },
    { t: 'column', at: [-8.4,4.6], h: 3.7, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'column', at: [-4,4.6], h: 3.7, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'column', at: [-1.5,4.6], h: 4.4, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'column', at: [1.5,4.6], h: 4.4, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'column', at: [4,4.6], h: 3.7, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'column', at: [8.4,4.6], h: 3.7, r: 0.2, color: 'bdb6a8', order: 'doric' },
    { t: 'box', at: [-6.2,3.55,4.6], size: [4.8,0.4,0.3], color: '6a2a1c', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,4.25,4.6], size: [8,0.4,0.3], color: '6a2a1c', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.2,3.55,4.6], size: [4.8,0.4,0.3], color: '6a2a1c', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-2.6,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.9,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.9,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.6,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.2,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.2,4.7],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3,0.135],[3.15,0.3],[3.39,0.3],[3.54,0.135]]
    },
    { t: 'box', at: [-2.8,0.6,4.06], size: [1.4,1.9,0.12], color: '4a7a68', slot: 'trim', deg: 0 },
    { t: 'box', at: [2.8,0.6,4.06], size: [1.4,1.9,0.12], color: '4a7a68', slot: 'trim', deg: 0 },
    { t: 'ridge', at: [0,-0.3], w: 4.6, y: 8.05, h: 0.55, tail: 1.5, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'boxes', near: 1, color: '2e8a70', slot: 'trim', at: [[-1.8,8.55,-0.3,0.45,0.35,0.3,0]] },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[-0.6000000000000001,8.55,-0.3,0.45,0.5,0.3,0]] },
    { t: 'boxes', near: 1, color: '2f62a8', slot: 'trim', at: [[0.5999999999999999,8.55,-0.3,0.45,1.1,0.3,0]] },
    { t: 'boxes', near: 1, color: 'b8402c', slot: 'trim', at: [[1.8,8.55,-0.3,0.45,0.35,0.3,0]] },
    { t: 'ridge', at: [0,1.6], w: 8.4, y: 6.380914741234144, h: 0.5, tail: 1.4, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'ridge', at: [-6.2,0], w: 4.8, y: 5.547346135641583, h: 0.5, tail: 1.1, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'ridge', at: [6.2,0], w: 4.8, y: 5.547346135641583, h: 0.5, tail: 1.1, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'boxes', near: 1, color: '2e8a70', slot: 'trim', at: [[-7.82,5.997346135641584,0,0.45,0.35,0.3,0]] },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[-6.2,5.997346135641584,0,0.45,1.1,0.3,0]] },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-4.58,5.997346135641584,0,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'boxes', near: 1, color: '2e8a70', slot: 'trim', at: [[4.58,5.997346135641584,0,0.45,0.35,0.3,0]] },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[6.2,5.997346135641584,0,0.45,1.1,0.3,0]] },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[7.82,5.997346135641584,0,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'ridge', at: [-11.4,-0.4], w: 5, y: 4.969254661518169, h: 0.45, tail: 1, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'ridge', at: [11.4,-0.4], w: 5, y: 4.969254661518169, h: 0.45, tail: 1, deg: 0, color: '2f5f9a', d: 0.45 },
    { t: 'boxes', near: 1, color: '2e8a70', slot: 'trim', at: [[-13.11,5.36925466151817,-0.4,0.45,0.35,0.3,0]] },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[-11.4,5.36925466151817,-0.4,0.45,1.1,0.3,0]] },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-9.690000000000001,5.36925466151817,-0.4,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[9.690000000000001,5.36925466151817,-0.4,0.45,0.35,0.3,0]]
    },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[11.4,5.36925466151817,-0.4,0.45,1.1,0.3,0]] },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[13.11,5.36925466151817,-0.4,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'ridge', at: [0,-9.5], w: 16, y: 6.558300398579876, h: 0.55, tail: 1.6, deg: 0, color: '2f5f9a', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-5.4,7.058300398579876,-9.5,0.45,0.35,0.3,0],[0,7.058300398579876,-9.5,0.45,1.1,0.3,0],[5.4,7.058300398579876,-9.5,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-4.320000000000001,7.058300398579876,-9.5,0.45,0.5,0.3,0],[1.0799999999999998,7.058300398579876,-9.5,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-3.2399999999999998,7.058300398579876,-9.5,0.45,0.6499999999999999,0.3,0],[2.1599999999999997,7.058300398579876,-9.5,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-2.1600000000000006,7.058300398579876,-9.5,0.45,0.35,0.3,0],[3.2400000000000007,7.058300398579876,-9.5,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-1.0799999999999998,7.058300398579876,-9.5,0.45,0.5,0.3,0],[4.320000000000001,7.058300398579876,-9.5,0.45,0.35,0.3,0]]
    }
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

// Bengang Tianhou Temple: Bengang Tianhou Temple in Chiayi: three temple fronts side by side under orange-red tile roofs, the middle one raised with a second tier, ridges crowded with dragons and figures, carved grey stone columns and red doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bengang_tianhou_temple',
  title: 'Bengang Tianhou Temple',
  anchor: [120.3082205,23.56157964],
  heading: 87.06432655,
  description: 'Bengang Tianhou Temple in Chiayi: three temple fronts side by side under orange-red tile roofs, the middle one raised with a second tier, ridges crowded with dragons and figures, carved grey stone columns and red doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ad5f48', trim: '8f9290', roof: 'b0503a', base: '8e8a82', glass: '2a1810', door: '6a1810' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-19.6,13,9,0] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [-12,-19,8.8,8.6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [12,-19,8.8,8.6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [0,-20.4,7.6,5,0] },
      h: 7.8,
      floors: 1,
      face: 'blank',
      color: 'ad5f48',
      cornice: 'eaves',
      roof: { type: 'flared', pitch: 25, over: 1.4, lift: 0.7, color: 'b0503a' },
      y: 0.02
    },
    {
      of: { rect: [0,0,14,9,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [-0.2,19.5,23.5,10,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [-13.3,0,6.4,29,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [12.4,0,6,29,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [0,-10.5,6.5,9,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.7, verge: 'coped', gableColor: 'ad5f48', color: 'b0503a' },
      y: 0.02,
      color: 'ad5f48'
    },
    {
      of: { rect: [-6.3,-19.2,2.6,0.6,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      color: 'ad5f48',
      cornice: 'eaves',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.4 },
    { t: 'door', mass: 1, edge: 2, w: 1.8, h: 2.9 },
    { t: 'door', mass: 2, edge: 2, w: 1.8, h: 2.9 },
    { t: 'door', mass: 1, edge: 2, x: 1.7000000000000002, w: 1, h: 2.3 },
    { t: 'door', mass: 1, edge: 2, x: 7.1000000000000005, w: 1, h: 2.3 },
    { t: 'door', mass: 2, edge: 2, x: 1.7000000000000002, w: 1, h: 2.3 },
    { t: 'door', mass: 2, edge: 2, x: 7.1000000000000005, w: 1, h: 2.3 },
    { t: 'column', at: [-15.4,-24], h: 3.7, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [-9,-24], h: 3.7, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [-5,-25], h: 4.6, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [-1.8,-25], h: 4.6, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [1.8,-25], h: 4.6, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [5,-25], h: 4.6, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [9,-24], h: 3.7, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'column', at: [15.4,-24], h: 3.7, r: 0.25, color: '8f9290', order: 'doric' },
    { t: 'box', at: [0,4.55,-25], size: [11,0.45,0.35], color: '7a2a1c', slot: 'trim', deg: 0 },
    { t: 'box', at: [-12,3.65,-24], size: [7.4,0.4,0.3], color: '7a2a1c', slot: 'trim', deg: 0 },
    { t: 'box', at: [12,3.65,-24], size: [7.4,0.4,0.3], color: '7a2a1c', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-3.5,-24.9],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3.2,0.14850000000000002],[3.365,0.33],[3.6290000000000004,0.33],[3.7940000000000005,0.14850000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-24.9],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3.2,0.14850000000000002],[3.365,0.33],[3.6290000000000004,0.33],[3.7940000000000005,0.14850000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.5,-24.9],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3.2,0.14850000000000002],[3.365,0.33],[3.6290000000000004,0.33],[3.7940000000000005,0.14850000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-12,-24.9],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3.2,0.14850000000000002],[3.365,0.33],[3.6290000000000004,0.33],[3.7940000000000005,0.14850000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12,-24.9],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[3.2,0.14850000000000002],[3.365,0.33],[3.6290000000000004,0.33],[3.7940000000000005,0.14850000000000002]]
    },
    { t: 'steps', mass: 0, edge: 2, w: 10, n: 4, h: 0.6, out: 2.4 },
    { t: 'ridge', at: [0,-20.4], w: 7.6, y: 10, h: 0.7, tail: 2, deg: 0, color: '2f6a8c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-3.15,10.6,-20.4,0.5850000000000001,0.45499999999999996,0.39,0]]
    },
    { t: 'boxes', near: 1, color: 'd8b23c', slot: 'trim', at: [[-1.575,10.6,-20.4,0.5850000000000001,0.65,0.39,0]] },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[0,10.6,-20.4,0.5850000000000001,1.4300000000000002,0.39,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[1.575,10.6,-20.4,0.5850000000000001,0.45499999999999996,0.39,0]]
    },
    { t: 'boxes', near: 1, color: 'e8e0cc', slot: 'trim', at: [[3.15,10.6,-20.4,0.5850000000000001,0.65,0.39,0]] },
    { t: 'ridge', at: [0,-22.4], w: 13, y: 6.9035290838884125, h: 0.55, tail: 2, deg: 0, color: '2f6a8c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-4.95,7.4035290838884125,-22.4,0.45,0.35,0.3,0],[0.5500000000000003,7.4035290838884125,-22.4,0.45,1.1,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-3.85,7.4035290838884125,-22.4,0.45,0.5,0.3,0],[1.6499999999999997,7.4035290838884125,-22.4,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-2.7500000000000004,7.4035290838884125,-22.4,0.45,0.6499999999999999,0.3,0],[2.7500000000000004,7.4035290838884125,-22.4,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-1.6500000000000001,7.4035290838884125,-22.4,0.45,0.35,0.3,0],[3.849999999999999,7.4035290838884125,-22.4,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-0.5500000000000003,7.4035290838884125,-22.4,0.45,0.5,0.3,0],[4.95,7.4035290838884125,-22.4,0.45,0.35,0.3,0]]
    },
    { t: 'ridge', at: [-12,-19], w: 9, y: 6.114483346826705, h: 0.6, tail: 1.7, deg: 0, color: '2f6a8c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-15.6,6.664483346826705,-19,0.49500000000000005,0.385,0.33,0],[-9.6,6.664483346826705,-19,0.49500000000000005,0.715,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-14.4,6.664483346826705,-19,0.49500000000000005,0.55,0.33,0],[-8.4,6.664483346826705,-19,0.49500000000000005,0.385,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-13.2,6.664483346826705,-19,0.49500000000000005,0.715,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-12,6.664483346826705,-19,0.49500000000000005,1.2100000000000002,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-10.8,6.664483346826705,-19,0.49500000000000005,0.55,0.33,0]]
    },
    { t: 'ridge', at: [12,-19], w: 9, y: 6.114483346826705, h: 0.6, tail: 1.7, deg: 0, color: '2f6a8c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[8.4,6.664483346826705,-19,0.49500000000000005,0.385,0.33,0],[14.4,6.664483346826705,-19,0.49500000000000005,0.715,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[9.6,6.664483346826705,-19,0.49500000000000005,0.55,0.33,0],[15.6,6.664483346826705,-19,0.49500000000000005,0.385,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[10.8,6.664483346826705,-19,0.49500000000000005,0.715,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[12,6.664483346826705,-19,0.49500000000000005,1.2100000000000002,0.33,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[13.2,6.664483346826705,-19,0.49500000000000005,0.55,0.33,0]]
    },
    { t: 'ridge', at: [0,0], w: 13, y: 7.003529083888413, h: 0.55, tail: 1.5, deg: 0, color: '2f6a8c', d: 0.45 },
    { t: 'ridge', at: [-0.2,19.5], w: 22, y: 7.82614342654268, h: 0.55, tail: 2, deg: 0, color: '2f6a8c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-8.299999999999999,8.32614342654268,19.5,0.45,0.35,0.3,0],[-2.900000000000001,8.32614342654268,19.5,0.45,0.6499999999999999,0.3,0],[2.499999999999999,8.32614342654268,19.5,0.45,0.5,0.3,0],[7.8999999999999995,8.32614342654268,19.5,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-7.220000000000001,8.32614342654268,19.5,0.45,0.5,0.3,0],[-1.8199999999999996,8.32614342654268,19.5,0.45,0.35,0.3,0],[3.579999999999999,8.32614342654268,19.5,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-6.140000000000001,8.32614342654268,19.5,0.45,0.6499999999999999,0.3,0],[-0.74,8.32614342654268,19.5,0.45,0.5,0.3,0],[4.66,8.32614342654268,19.5,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-5.06,8.32614342654268,19.5,0.45,0.35,0.3,0],[0.3399999999999999,8.32614342654268,19.5,0.45,1.1,0.3,0],[5.74,8.32614342654268,19.5,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-3.9800000000000004,8.32614342654268,19.5,0.45,0.5,0.3,0],[1.4199999999999997,8.32614342654268,19.5,0.45,0.35,0.3,0],[6.82,8.32614342654268,19.5,0.45,0.6499999999999999,0.3,0]]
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

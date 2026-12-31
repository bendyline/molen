// Kun Iam Temple: Kun Iam Temple in Macau: a grey brick main hall with green tiled roof and a ridge crowded with ceramic ornament, a porch on stone columns hung with red lanterns above a broad stone stair, flanked by two side halls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kun_iam_temple',
  title: 'Kun Iam Temple',
  anchor: [113.5502877,22.2043632],
  heading: 42,
  description: 'Kun Iam Temple in Macau: a grey brick main hall with green tiled roof and a ridge crowded with ceramic ornament, a porch on stone columns hung with red lanterns above a broad stone stair, flanked by two side halls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9b9a92', trim: 'c8c2b0', roof: '4f7a68', base: 'aaa496', glass: '221a18', door: '7a1f18', gold: 'd0a84a' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.35,-1.7,12.8,9.6,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, color: 'aaa496' },
      cornice: 'band',
      corniceColor: '3f7a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, verge: 'coped', gableColor: '9b9a92' }
    },
    {
      of: { rect: [-14.3,0.1,11.2,12.8,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, color: 'aaa496' },
      cornice: 'band',
      corniceColor: '3f7a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, verge: 'coped', gableColor: '9b9a92' },
      y: 0.02
    },
    {
      of: { rect: [13.6,-1.4,9,13,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, color: 'aaa496' },
      cornice: 'band',
      corniceColor: '3f7a78',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, verge: 'coped', gableColor: '9b9a92' },
      y: 0.02
    },
    {
      of: { rect: [0.35,4.7,12.8,3.2,0] },
      y: 6.1,
      h: 0.8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '3f7a78',
      roof: { type: 'shed', down: 90, pitch: 16, over: 0.5 }
    },
    {
      of: { rect: [0.35,4.7,12.8,3.2,0] },
      h: 1.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'column', at: [-5.6,5.9], y: 1.6, h: 4.5, r: 0.22, order: 'square', color: 'b8b2a2' },
    { t: 'column', at: [-2.1,5.9], y: 1.6, h: 4.5, r: 0.22, order: 'square', color: 'b8b2a2' },
    { t: 'column', at: [2.8,5.9], y: 1.6, h: 4.5, r: 0.22, order: 'square', color: 'b8b2a2' },
    { t: 'column', at: [6.3,5.9], y: 1.6, h: 4.5, r: 0.22, order: 'square', color: 'b8b2a2' },
    { t: 'box', at: [0.35,1.6,3.16], size: [11.6,4.6,0.1], slot: 'wall', color: '6a5448', deg: 0 },
    { t: 'box', at: [0.35,1.6,3.26], size: [2.4,3.8,0.1], slot: 'trim', color: '140e0c', deg: 0 },
    { t: 'box', at: [-1.25,1.8,3.3], size: [0.55,3.4,0.1], slot: 'trim', color: '8a1e16', deg: 0 },
    { t: 'box', at: [1.9500000000000002,1.8,3.3], size: [0.55,3.4,0.1], slot: 'trim', color: '8a1e16', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-2.55,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.55,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.55,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.55,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.050000000000001,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.050000000000001,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.050000000000001,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.050000000000001,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.25,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.25,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.25,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.25,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.75,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[2.7,0.08],[2.7800000000000002,0.24],[3.04,0.27],[3.2,0.18],[3.2600000000000002,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.75,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[3.42,0.08],[3.5,0.24],[3.76,0.27],[3.92,0.18],[3.98,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.75,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.140000000000001,0.08],[4.220000000000001,0.24],[4.48,0.27],[4.640000000000001,0.18],[4.700000000000001,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.75,5.55],
      n: 6,
      slot: 'trim',
      color: 'c22a1e',
      layers: [[4.86,0.08],[4.94,0.24],[5.2,0.27],[5.36,0.18],[5.42,0.05]]
    },
    { t: 'ridge', at: [0.35,-1.7], w: 11.6, y: 8.945722157573258, h: 0.7, tail: 0.7, color: '6d726c' },
    {
      t: 'box',
      near: 1,
      at: [-4.544117647058824,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.35,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-3.9323529411764704,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-3.3205882352941174,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.99,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.708823529411765,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.51,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.097058823529412,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.83,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-1.4852941176470589,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.35,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.8735294117647062,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.6699999999999999,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.2617647058823531,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.99,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.35,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.51,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.9617647058823531,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.83,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [1.573529411764706,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.35,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.185294117647059,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.7970588235294125,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.99,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [3.4088235294117646,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.51,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [4.020588235294118,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.83,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [4.63235294117647,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.35,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [5.2441176470588236,9.595722157573258,-1.7],
      size: [0.36705882352941177,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    { t: 'ridge', at: [-14.3,0.1], w: 10, y: 8.560962876764345, h: 0.5, tail: 0.4, color: '6d726c' },
    { t: 'ridge', at: [13.6,-1.4], w: 8, y: 8.611915421713787, h: 0.5, tail: 0.4, color: '6d726c' },
    { t: 'box', at: [0.35,6.95,3.6], size: [12.4,0.8,0.3], slot: 'trim', color: '6d726c', deg: 0 },
    {
      t: 'box',
      near: 1,
      at: [-5.239473684210528,7.75,3.6],
      size: [0.3726315789473684,0.35,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-4.61842105263158,7.75,3.6],
      size: [0.3726315789473684,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-3.997368421052632,7.75,3.6],
      size: [0.3726315789473684,0.99,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-3.376315789473684,7.75,3.6],
      size: [0.3726315789473684,0.51,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.7552631578947375,7.75,3.6],
      size: [0.3726315789473684,0.83,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.1342105263157896,7.75,3.6],
      size: [0.3726315789473684,0.35,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-1.513157894736842,7.75,3.6],
      size: [0.3726315789473684,0.6699999999999999,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.8921052631578948,7.75,3.6],
      size: [0.3726315789473684,0.99,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.27105263157894743,7.75,3.6],
      size: [0.3726315789473684,0.51,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.35,7.75,3.6],
      size: [0.3726315789473684,0.83,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.9710526315789481,7.75,3.6],
      size: [0.3726315789473684,0.35,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [1.5921052631578947,7.75,3.6],
      size: [0.3726315789473684,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.2131578947368427,7.75,3.6],
      size: [0.3726315789473684,0.99,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.8342105263157897,7.75,3.6],
      size: [0.3726315789473684,0.51,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [3.4552631578947377,7.75,3.6],
      size: [0.3726315789473684,0.83,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [4.076315789473684,7.75,3.6],
      size: [0.3726315789473684,0.35,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [4.697368421052632,7.75,3.6],
      size: [0.3726315789473684,0.6699999999999999,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [5.318421052631579,7.75,3.6],
      size: [0.3726315789473684,0.99,0.3],
      slot: 'trim',
      color: '8a8d86',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [5.939473684210527,7.75,3.6],
      size: [0.3726315789473684,0.51,0.3],
      slot: 'trim',
      color: 'b8b4a4',
      deg: 0
    },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 3, y: 1.6 },
    { t: 'door', mass: 2, edge: 0, w: 1.7, h: 3, y: 1.6 },
    { t: 'steps', mass: 4, edge: 0, n: 9, w: 5.2, h: 1.6, out: 2.8 },
    {
      t: 'rods',
      color: 'c8c2b0',
      lines: [
        [[-2.85,2.5,6.4],[-2.85,0.9,9.1],0.16],
        [[-2.85,0,9.1],[-2.85,1,9.1],0.18],
        [[-2.85,1.4,6.4],[-2.85,2.6,6.4],0.18]
      ]
    },
    {
      t: 'rods',
      color: 'c8c2b0',
      lines: [[[3.55,2.5,6.4],[3.55,0.9,9.1],0.16],[[3.55,0,9.1],[3.55,1,9.1],0.18],[[3.55,1.4,6.4],[3.55,2.6,6.4],0.18]]
    },
    { t: 'box', at: [-14.3,0,7.6], size: [6,1.4,1.2], slot: 'base', deg: 0 },
    { t: 'box', at: [13.6,0,6.1], size: [6,1.4,1.2], slot: 'base', deg: 0 }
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

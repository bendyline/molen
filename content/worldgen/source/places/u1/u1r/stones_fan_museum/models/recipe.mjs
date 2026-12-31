// Stones Fan Museum: The Stones Fan Museum in Lüchow: a long timber-framed house painted red between black beams, with a steep tiled gable, white windows, a gabled dormer and a large band poster beside the corner door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stones_fan_museum',
  title: 'Stones Fan Museum',
  anchor: [11.15422769,52.96809685],
  heading: 0,
  description: 'The Stones Fan Museum in Lüchow: a long timber-framed house painted red between black beams, with a steep tiled gable, white windows, a gabled dormer and a large band poster beside the corner door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a8464c', trim: '2b2422', roof: '8f5548', base: '4a3432', glass: '2b333b', door: '2a2422' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [12.3,9.174999999999999,14.799999999999999,17.55,0] },
      h: 6.2,
      floors: [3.35,2.85],
      face: 'blank',
      timber: { gap: 1.25, w: 0.2, color: '2b2422', braces: 'ends', gable: true },
      base: { h: 0.3, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 39, dir: 90, over: 0.35, verge: 'board', trim: '2b2422', gableColor: 'a8464c' }
    },
    {
      of: { rect: [11.75,-8.4,11.5,17.599999999999998,0] },
      h: 6,
      floors: [3.2,2.8],
      face: 'blank',
      timber: { gap: 1.25, w: 0.2, color: '2b2422', braces: 'ends', gable: true },
      base: { h: 0.3, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.35, verge: 'board', trim: '2b2422', gableColor: 'a8464c' }
    },
    {
      of: { rect: [-2.175,9.899999999999999,14.15,15.999999999999998,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.45, trim: 'eeebe2', frame: 'eeebe2' },
      timber: { gap: 1.25, w: 0.2, color: '2b2422', braces: 'ends', gable: true },
      base: { h: 0.3, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 15, dir: 0, over: 0.3, verge: 'board', trim: '2b2422', gableColor: 'a8464c' }
    },
    {
      of: { rect: [0.7999999999999998,-3.2,10.4,10.200000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: {
        ring: [[-13.04,2.93],[-9.26,1.85],[-4.3,1.8],[-4.4,-8.22],[-7.64,-16.85],[-13.4,-14.69],[-14.47,-17.57],[-20.05,-15.41]]
      },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 1.3, h: 0.42, trim: 'eeebe2', frame: 'eeebe2' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [16.865000000000002,9.2,5.73,4.100000000000001,0] },
      y: 6.2,
      h: 1.85,
      floors: 1,
      face: 'blank',
      timber: { gap: 1.3, w: 0.2, color: '2b2422', braces: 'ends', gable: true },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, verge: 'board', trim: '2b2422', gableColor: 'a8464c' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 7.4,
      y: 4.35,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.95,
      y: 4.35,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 12.55,
      y: 4.35,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.45,
      y: 4.35,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 16.35,
      y: 4.35,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 3.1,
      y: 4.2,
      w: 1.05,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 5.4,
      y: 4.2,
      w: 1.05,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 9.4,
      y: 4.2,
      w: 1.05,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 11.4,
      y: 4.2,
      w: 1.05,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 13.4,
      y: 4.2,
      w: 1.05,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      x: 2.05,
      y: 0.15,
      w: 1.15,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.6,
      y: 0.7,
      w: 2.5,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 13.1,
      y: 0.7,
      w: 1.25,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.9,
      y: 0.7,
      w: 1.25,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 16.6,
      y: 0.7,
      w: 1.25,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 3.2,
      y: 0.5,
      w: 1.2,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 5.3,
      y: 0.5,
      w: 1.2,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 9.2,
      y: 1.5,
      w: 1,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 11,
      y: 1.5,
      w: 1,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 13,
      y: 1.5,
      w: 1,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 15,
      y: 1.5,
      w: 1,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    { t: 'door', mass: 0, edge: 1, x: 2.65, y: 0.05, w: 2.3, h: 2.2, color: '35302e', lights: [2,1] },
    { t: 'box', at: [19.84,2.34,15.299999999999999], size: [0.1,0.42,2.5], color: 'e6e2d8', deg: 0 },
    { t: 'box', at: [19.9,2.44,15.85], size: [0.04,0.2,1.1], color: 'a83436', deg: 0 },
    { t: 'box', at: [19.8,3.8,14.5], size: [0.16,2.15,3.85], color: 'b7b6ae', deg: 0 },
    { t: 'box', at: [19.87,4.32,14.5], size: [0.08,1.52,3.6], color: '1d1b1f', deg: 0 },
    { t: 'box', at: [19.87,3.9,14.5], size: [0.08,0.4,3.6], color: '8fa79c', deg: 0 },
    {
      t: 'sheet',
      color: '4d4a4e',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.935,4.34,15.229999999999999],[19.935,4.34,16.07],[19.935,5,15.95],[19.935,5.14,15.649999999999999],[19.935,5,15.349999999999998]]
      ]
    },
    {
      t: 'sheet',
      color: '39302d',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.97,5.41,15.961999999999998],[19.97,5.5972,15.920199925980743],[19.97,5.734239911176894,15.806],[19.97,5.7844,15.649999999999999],[19.97,5.734239911176894,15.493999999999998],[19.97,5.5972,15.379800074019254],[19.97,5.41,15.338],[19.97,5.2228,15.379800074019254],[19.97,5.085760088823107,15.493999999999998],[19.97,5.0356000000000005,15.649999999999999],[19.97,5.085760088823107,15.806],[19.97,5.2228,15.920199925980743]]
      ]
    },
    {
      t: 'sheet',
      color: 'b7a496',
      slot: 'trim',
      near: 1,
      faces: [
        [[20.005,5.32,15.861199999999998],[20.005,5.452,15.832904565279271],[20.005,5.548630706599092,15.7556],[20.005,5.5840000000000005,15.649999999999999],[20.005,5.548630706599092,15.544399999999998],[20.005,5.452,15.467095434720726],[20.005,5.32,15.438799999999999],[20.005,5.188000000000001,15.467095434720726],[20.005,5.091369293400908,15.544399999999998],[20.005,5.056,15.649999999999999],[20.005,5.091369293400908,15.7556],[20.005,5.188000000000001,15.832904565279271]]
      ]
    },
    {
      t: 'sheet',
      color: '4d4a4e',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.935,4.34,14.51],[19.935,4.34,15.35],[19.935,4.76,15.23],[19.935,4.8999999999999995,14.93],[19.935,4.76,14.629999999999999]]
      ]
    },
    {
      t: 'sheet',
      color: '39302d',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.97,5.17,15.216],[19.97,5.3416,15.177683265482349],[19.97,5.467219918578819,15.073],[19.97,5.5132,14.93],[19.97,5.467219918578819,14.786999999999999],[19.97,5.3416,14.68231673451765],[19.97,5.17,14.644],[19.97,4.9984,14.68231673451765],[19.97,4.872780081421181,14.786999999999999],[19.97,4.8267999999999995,14.93],[19.97,4.872780081421181,15.073],[19.97,4.9984,15.177683265482349]]
      ]
    },
    {
      t: 'sheet',
      color: '9d8878',
      slot: 'trim',
      near: 1,
      faces: [
        [[20.005,5.08,15.1236],[20.005,5.201,15.097662518172667],[20.005,5.289578147715834,15.0268],[20.005,5.322,14.93],[20.005,5.289578147715834,14.8332],[20.005,5.201,14.762337481827332],[20.005,5.08,14.7364],[20.005,4.959,14.762337481827332],[20.005,4.870421852284166,14.8332],[20.005,4.838,14.93],[20.005,4.870421852284166,15.0268],[20.005,4.959,15.097662518172667]]
      ]
    },
    {
      t: 'sheet',
      color: '4d4a4e',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.935,4.34,13.809999999999999],[19.935,4.34,14.649999999999999],[19.935,4.88,14.53],[19.935,5.02,14.229999999999999],[19.935,4.88,13.929999999999998]]
      ]
    },
    {
      t: 'sheet',
      color: '39302d',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.97,5.29,14.528999999999998],[19.97,5.4694,14.488941595731546],[19.97,5.600729914877856,14.379499999999998],[19.97,5.6488000000000005,14.229999999999999],[19.97,5.600729914877856,14.080499999999999],[19.97,5.4694,13.971058404268451],[19.97,5.29,13.931],[19.97,5.1106,13.971058404268451],[19.97,4.979270085122144,14.080499999999999],[19.97,4.9312,14.229999999999999],[19.97,4.979270085122144,14.379499999999998],[19.97,5.1106,14.488941595731546]]
      ]
    },
    {
      t: 'sheet',
      color: 'b3a092',
      slot: 'trim',
      near: 1,
      faces: [
        [[20.005,5.2,14.4324],[20.005,5.3265,14.40528354172597],[20.005,5.419104427157463,14.331199999999999],[20.005,5.453,14.229999999999999],[20.005,5.419104427157463,14.128799999999998],[20.005,5.3265,14.054716458274028],[20.005,5.2,14.027599999999998],[20.005,5.0735,14.054716458274028],[20.005,4.980895572842537,14.128799999999998],[20.005,4.947,14.229999999999999],[20.005,4.980895572842537,14.331199999999999],[20.005,5.0735,14.40528354172597]]
      ]
    },
    {
      t: 'sheet',
      color: '4d4a4e',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.935,4.34,13.11],[19.935,4.34,13.95],[19.935,4.640000000000001,13.83],[19.935,4.78,13.53],[19.935,4.640000000000001,13.229999999999999]]
      ]
    },
    {
      t: 'sheet',
      color: '39302d',
      slot: 'trim',
      near: 1,
      faces: [
        [[19.97,5.050000000000001,13.815999999999999],[19.97,5.2216000000000005,13.777683265482349],[19.97,5.34721991857882,13.673],[19.97,5.393200000000001,13.53],[19.97,5.34721991857882,13.386999999999999],[19.97,5.2216000000000005,13.28231673451765],[19.97,5.050000000000001,13.244],[19.97,4.878400000000001,13.28231673451765],[19.97,4.752780081421181,13.386999999999999],[19.97,4.7068,13.53],[19.97,4.752780081421181,13.673],[19.97,4.878400000000001,13.777683265482349]]
      ]
    },
    {
      t: 'sheet',
      color: 'a08c7e',
      slot: 'trim',
      near: 1,
      faces: [
        [[20.005,4.960000000000001,13.7236],[20.005,5.081,13.697662518172667],[20.005,5.169578147715835,13.6268],[20.005,5.202000000000001,13.53],[20.005,5.169578147715835,13.4332],[20.005,5.081,13.362337481827332],[20.005,4.960000000000001,13.3364],[20.005,4.839,13.362337481827332],[20.005,4.750421852284167,13.4332],[20.005,4.718000000000001,13.53],[20.005,4.750421852284167,13.6268],[20.005,4.839,13.697662518172667]]
      ]
    },
    {
      t: 'box',
      at: [19.919999999999998,3.99,15.049999999999999],
      size: [0.05,0.08,2.2],
      color: 'eef0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [19.919999999999998,4.13,15.35], size: [0.05,0.08,1.6], color: 'eef0ea', deg: 0, near: 1 },
    { t: 'box', at: [19.82,3.05,9.049999999999999], size: [0.1,0.5,16.6], color: 'c8bea2', deg: 0 },
    { t: 'sign', mass: 0, edge: 1, x: 5.1, y: 3.13, h: 0.34, d: 0.2, w: 6.6, text: 'STONES FAN MUSEUM', color: '9a2a30' },
    { t: 'box', at: [19.88,3.12,8.35], size: [0.06,0.36,0.7], color: '7d5a3c', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,7.35], size: [0.06,0.36,0.7], color: '3c4a5a', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,6.35], size: [0.06,0.36,0.7], color: '9a2a30', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,5.35], size: [0.06,0.36,0.7], color: '55603c', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,4.35], size: [0.06,0.36,0.7], color: '7d5a3c', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,3.3499999999999996], size: [0.06,0.36,0.7], color: '3c4a5a', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,2.3499999999999996], size: [0.06,0.36,0.7], color: '9a2a30', deg: 0, near: 1 },
    { t: 'box', at: [19.88,3.12,1.3499999999999979], size: [0.06,0.36,0.7], color: '55603c', deg: 0, near: 1 },
    { t: 'box', at: [12.1,3.05,18.07], size: [8.6,0.48,0.1], color: 'c8bea2', deg: 0 },
    { t: 'box', at: [8.4,3.12,18.13], size: [0.75,0.34,0.06], color: '7d5a3c', deg: 0, near: 1 },
    { t: 'box', at: [9.450000000000001,3.12,18.13], size: [0.75,0.34,0.06], color: '3c4a5a', deg: 0, near: 1 },
    { t: 'box', at: [10.5,3.12,18.13], size: [0.75,0.34,0.06], color: '9a2a30', deg: 0, near: 1 },
    { t: 'box', at: [11.55,3.12,18.13], size: [0.75,0.34,0.06], color: '55603c', deg: 0, near: 1 },
    { t: 'box', at: [12.600000000000001,3.12,18.13], size: [0.75,0.34,0.06], color: '7d5a3c', deg: 0, near: 1 },
    { t: 'box', at: [13.65,3.12,18.13], size: [0.75,0.34,0.06], color: '3c4a5a', deg: 0, near: 1 },
    { t: 'box', at: [14.700000000000001,3.12,18.13], size: [0.75,0.34,0.06], color: '9a2a30', deg: 0, near: 1 },
    { t: 'box', at: [15.75,3.12,18.13], size: [0.75,0.34,0.06], color: '55603c', deg: 0, near: 1 },
    { t: 'box', at: [19.8,0.85,11.85], size: [0.1,2,1.2], color: 'd3b48c', deg: 0 },
    { t: 'box', at: [19.86,1.1,11.85], size: [0.05,1.4,0.8], color: '8a3434', deg: 0 },
    { t: 'box', at: [19.8,0.95,10.549999999999999], size: [0.1,1.1,0.8], color: 'e9e8e2', deg: 0 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.75,
      y: 4.3,
      w: 1.2,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11.15,
      y: 4.3,
      w: 1.2,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.15,
      y: 4.3,
      w: 1.2,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.55,
      y: 4.3,
      w: 1.2,
      h: 1.45,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      d: 0.04,
      trim: 'eeebe2',
      frame: 'eeebe2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 10.2,
      y: 0.55,
      w: 2.9,
      h: 2.15,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.7,
      y: 0.55,
      w: 1.4,
      h: 2.15,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      d: 0.04,
      trim: '2b2422',
      frame: '2b2422'
    },
    { t: 'door', mass: 0, edge: 0, x: 2, y: 0.05, w: 1.1, h: 2.2, color: '35302e' },
    { t: 'box', at: [19.8,0,18.05], size: [0.28,6.2,0.28], color: '2b2422', deg: 0 }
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

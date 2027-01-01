// Hotel Tammer: Hotel Tammer in Tampere, the 1929 hotel by the rapids: a tall red brick block with a grid of small white-framed windows under a low gabled roof, a tall arched window slot up the east end, a white columned entrance wing on the park side and the white GRAND HOTEL TAMMER sign on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_tammer',
  title: 'Hotel Tammer',
  anchor: [23.76501791,61.50095288],
  heading: -8.973,
  description: 'Hotel Tammer in Tampere, the 1929 hotel by the rapids: a tall red brick block with a grid of small white-framed windows under a low gabled roof, a tall arched window slot up the east end, a white columned entrance wing on the park side and the white GRAND HOTEL TAMMER sign on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a4553f', trim: 'e2ddd0', roof: '6a6c6c', base: '8a7e72', glass: '2c3844', door: '4a3a30' },
  mat: { wall: 'brick', roof: 'metal_painted', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.45000000000000107,-0.40000000000000036,35.7,19.8,0] },
      h: 26,
      floors: [4.6,3.4,3.3,3.3,3.3,3.3,3.2],
      face: {
        style: 'georgian',
        bay: 3.05,
        w: 1.35,
        h: 0.48,
        lights: [2,2],
        surround: 'flat',
        trim: 'e2ddd0',
        frame: 'e2ddd0',
        rows: {
          "0": { style: 'georgian', bay: 3.05, w: 1.2, h: 0.76, lights: [2,4], surround: 'flat', trim: 'e2ddd0', frame: 'e2ddd0' }
        }
      },
      faces: { "1": 'blank' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'e2ddd0',
      base: { h: 0.7, color: '8a7e72' },
      roof: { type: 'gable', pitch: 15, over: 0.4, dir: 0, color: '6a6c6c', gableColor: 'a4553f' }
    },
    {
      of: { rect: [-3.3499999999999996,-12.75,16.5,4.899999999999999,0] },
      h: 22.6,
      floors: [4.6,3.4,3.3,3.3,3.3,3.1],
      face: { style: 'georgian', bay: 3.05, w: 1.35, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e2ddd0', frame: 'e2ddd0' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      corniceColor: 'e2ddd0',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-1.0499999999999998,12.1,16.299999999999997,5.199999999999999,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'arched', bay: 2.7, w: 1.5, h: 0.7, frame: 'e2ddd0', trim: 'e2ddd0' },
      cornice: 'classical',
      corniceColor: 'e2ddd0',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-8.6,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [-6.08,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [-3.5599999999999996,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [-1.0399999999999991,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [1.4800000000000004,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [4,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    {
      t: 'turned',
      at: [6.520000000000001,15.15],
      color: 'e2ddd0',
      near: 1,
      layers: [[0,0.38],[0.6,0.34],[0.7,0.28],[7,0.24],[7.2,0.36]]
    },
    { t: 'box', at: [-1.05,7.2,14.95], size: [16.3,0.9,0.8], color: 'e2ddd0' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 5.4,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 8.7,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 12,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 15.299999999999999,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 18.6,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.2,
      y: 21.9,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 5.4,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 8.7,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 12,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 15.299999999999999,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 18.6,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.3,
      y: 21.9,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 5.4,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 8.7,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 12,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 15.299999999999999,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 18.6,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 14.5,
      y: 21.9,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 5.4,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 8.7,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 12,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 15.299999999999999,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 18.6,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17.6,
      y: 21.9,
      w: 1.25,
      h: 1.6,
      lights: [2,2],
      surround: 'flat',
      frame: 'e2ddd0',
      trim: 'e2ddd0',
      head: 'flat'
    },
    { t: 'window', mass: 0, edge: 1, x: 2.2, y: 0.9, w: 1.3, h: 3, lights: [2,4], frame: 'e2ddd0', head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 5.3, y: 0.9, w: 1.3, h: 3, lights: [2,4], frame: 'e2ddd0', head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 14.5, y: 0.9, w: 1.3, h: 3, lights: [2,4], frame: 'e2ddd0', head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 17.6, y: 0.9, w: 1.3, h: 3, lights: [2,4], frame: 'e2ddd0', head: 'flat' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.9,
      y: 4.8,
      w: 3.4,
      h: 19.6,
      head: 'round',
      surround: 'arch',
      lights: [3,18],
      frame: '7a7e82',
      trim: 'e2ddd0',
      glass: '2c4054'
    },
    { t: 'door', mass: 0, edge: 1, x: 9.9, w: 2.6, h: 3.6, steps: 2, color: '4a3a30', surround: 'e2ddd0', lights: [4,3] },
    { t: 'turned', at: [-15.9,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    {
      t: 'turned',
      at: [-12.65,9.6],
      color: 'e2ddd0',
      near: 1,
      layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]]
    },
    { t: 'turned', at: [-9.4,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    { t: 'turned', at: [-6.15,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    {
      t: 'turned',
      at: [-2.9000000000000004,9.6],
      color: 'e2ddd0',
      near: 1,
      layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]]
    },
    {
      t: 'turned',
      at: [0.34999999999999964,9.6],
      color: 'e2ddd0',
      near: 1,
      layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]]
    },
    {
      t: 'turned',
      at: [3.5999999999999996,9.6],
      color: 'e2ddd0',
      near: 1,
      layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]]
    },
    { t: 'turned', at: [6.85,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    { t: 'turned', at: [10.1,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    { t: 'turned', at: [13.35,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    { t: 'turned', at: [16.6,9.6], color: 'e2ddd0', near: 1, layers: [[24.6,0.1],[24.85,0.42],[25.3,0.42],[25.55,0.1]] },
    {
      t: 'rods',
      lines: [
        [[-11,27,7.6],[-11,30.2,7.6],0.08],
        [[-8.8,27,7.6],[-8.8,30.2,7.6],0.08],
        [[-6.6,27,7.6],[-6.6,30.2,7.6],0.08],
        [[-4.3999999999999995,27,7.6],[-4.3999999999999995,30.2,7.6],0.08],
        [[-2.1999999999999993,27,7.6],[-2.1999999999999993,30.2,7.6],0.08],
        [[0,27,7.6],[0,30.2,7.6],0.08],
        [[2.200000000000001,27,7.6],[2.200000000000001,30.2,7.6],0.08],
        [[4.400000000000002,27,7.6],[4.400000000000002,30.2,7.6],0.08],
        [[6.600000000000001,27,7.6],[6.600000000000001,30.2,7.6],0.08],
        [[8.8,27,7.6],[8.8,30.2,7.6],0.08]
      ],
      color: '50545a'
    },
    { t: 'sign', at: [-1.1,7.7], deg: 0, y: 29.2, h: 1.7, text: 'GRAND HOTEL TAMMER', color: 'e2ddd0', w: 22 },
    { t: 'sign', at: [-1.1,7.7], deg: 0, y: 27.5, h: 1, text: 'RADISSON BLU', color: 'e2ddd0', w: 12, near: 2 },
    { t: 'flag', at: [15.5,-0.35], y: 28.2, h: 6 }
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

// Stornoway Power Station: Three tall white exhaust stacks with black tops in front of flat-roofed gray engine halls, with horizontal tanks, large pipes and a pale pitched shed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stornoway_power_station',
  title: 'Stornoway Power Station',
  anchor: [-6.373577,58.2033697],
  heading: 88.122,
  description: 'Three tall white exhaust stacks with black tops in front of flat-roofed gray engine halls, with horizontal tanks, large pipes and a pale pitched shed.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 15,
  tone: { wall: 'b9bab4', trim: 'd8d8d2', roof: '86898c', base: '77736c', glass: '34404a', door: '4a4d50', wall2: 'a89c8c' },
  mat: { wall: 'concrete_panel', wall2: 'stucco', roof: 'metal_standing_seam' },
  ground: false,
  masses: [
    {
      of: { rect: [22,-6.5,34,19,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 1.6, h: 0.35 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-8.4,-2.5,27.2,11,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 1.6, h: 0.35 },
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-30.5,-2.75,17,17.5,0] },
      h: 6,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 1.2, h: 0.4 },
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-25.5,11.1,21,9.8,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      color: 'c8c4b8',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.2, color: 'd6d8d6' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-7,5.8],
      layers: [[0,1.3],[5,1.3],[5.4,0.95],[19.9,0.88]],
      color: 'e6e6e2',
      slot: 'paint',
      n: 12
    },
    { t: 'turned', at: [-7,5.8], layers: [[19.9,0.98],[21.5,0.98]], color: '222426', slot: 'paint', n: 12 },
    { t: 'turned', at: [-7,5.8], layers: [[0,2.4],[5.6,2.4],[6,1.2]], color: 'b4b8ba', slot: 'paint', n: 10 },
    { t: 'turned', at: [7,5.8], layers: [[0,1.3],[5,1.3],[5.4,0.95],[21.2,0.88]], color: 'e6e6e2', slot: 'paint', n: 12 },
    { t: 'turned', at: [7,5.8], layers: [[21.2,0.98],[22.8,0.98]], color: '222426', slot: 'paint', n: 12 },
    { t: 'turned', at: [7,5.8], layers: [[0,2.4],[5.6,2.4],[6,1.2]], color: 'b4b8ba', slot: 'paint', n: 10 },
    {
      t: 'turned',
      at: [23,5.8],
      layers: [[0,1.3],[5,1.3],[5.4,0.95],[22.9,0.88]],
      color: 'e6e6e2',
      slot: 'paint',
      n: 12
    },
    { t: 'turned', at: [23,5.8], layers: [[22.9,0.98],[24.5,0.98]], color: '222426', slot: 'paint', n: 12 },
    { t: 'turned', at: [23,5.8], layers: [[0,2.4],[5.6,2.4],[6,1.2]], color: 'b4b8ba', slot: 'paint', n: 10 },
    { t: 'rods', lines: [[[10,5.4,7],[10,5.4,12.5],1.25],[[13.2,5.4,7],[13.2,5.4,12.5],1.25]], color: 'dcdedc' },
    {
      t: 'rods',
      lines: [
        [[11,2.4,12],[37,2.4,12],0.75],
        [[15,3.9,10],[37,3.9,10],0.6],
        [[-7,7,5.8],[-7,8.2,1],0.5],
        [[7,7,5.8],[7,8.2,1],0.5],
        [[23,7,5.8],[23,8.2,1],0.5]
      ],
      color: '9fb0bc',
      near: 1
    },
    {
      t: 'boxes',
      at: [[18,0,10,0.4,3.4,0.8],[26,0,10,0.4,3.4,0.8],[34,0,10,0.4,3.4,0.8]],
      color: '77736c',
      slot: 'base',
      near: 1
    },
    {
      t: 'boxes',
      near: 1,
      at: [[11.6,0,9.7,4.6,4.2,3],[14,0,12,0.6,1.8,1],[24,0,12,0.6,1.8,1],[34,0,12,0.6,1.8,1]],
      color: '77736c',
      slot: 'base'
    },
    {
      t: 'boxes',
      at: [[-19,8.38,-5,2,1.1,1.6],[-14.8,8.38,-2,2,1.1,1.6],[-10.6,8.38,1,2,1.1,1.6],[-6.399999999999999,8.38,-5,2,1.1,1.6],[-2.1999999999999993,8.38,-2,2,1.1,1.6],[2,8.38,1,2,1.1,1.6],[6.200000000000003,9.38,-5,2,1.1,1.6],[10.400000000000002,9.38,-2,2,1.1,1.6],[14.600000000000001,9.38,1,2,1.1,1.6],[18.800000000000004,9.38,-5,2,1.1,1.6],[23,9.38,-2,2,1.1,1.6],[27.200000000000003,9.38,1,2,1.1,1.6],[31.400000000000006,9.38,-5,2,1.1,1.6],[35.6,9.38,-2,2,1.1,1.6]],
      color: '8d949b',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[8,9.38,-12],[8,11.3,-12],0.35],
        [[10.6,9.38,-12],[10.6,11.3,-12],0.35],
        [[13.2,9.38,-12],[13.2,11.3,-12],0.35],
        [[15.8,9.38,-12],[15.8,11.3,-12],0.35],
        [[18.4,9.38,-12],[18.4,11.3,-12],0.35],
        [[21,9.38,-12],[21,11.3,-12],0.35],
        [[23.6,9.38,-12],[23.6,11.3,-12],0.35],
        [[26.2,9.38,-12],[26.2,11.3,-12],0.35],
        [[28.8,9.38,-12],[28.8,11.3,-12],0.35],
        [[31.400000000000002,9.38,-12],[31.400000000000002,11.3,-12],0.35],
        [[34,9.38,-12],[34,11.3,-12],0.35],
        [[36.6,9.38,-12],[36.6,11.3,-12],0.35]
      ],
      color: '8d949b',
      near: 1
    },
    { t: 'door', at: [-31,16.04], w: 2.4, h: 2.8, color: '6a6e72' },
    { t: 'door', at: [-23,16.04], w: 2.4, h: 2.8, color: '6a6e72' },
    {
      t: 'boxes',
      at: [[-9,0,13,2.2,1.3,1.8],[-4,0,13.5,1.6,1,1.4],[1,0,12.6,2.4,1.6,1.6]],
      color: '4f7a52',
      slot: 'paint',
      near: 1
    }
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

// Guangxiao Temple: The great hall of Guangxiao Temple in Guangzhou: a broad stone platform, a deep red timber front behind tall columns with white end walls and red lanterns, and two tiers of swept grey-green glazed tile roofs with green ridge ornaments; a small hall stands at each side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guangxiao_temple_guangzhou',
  title: 'Guangxiao Temple',
  anchor: [113.2509902,23.1321539],
  heading: 2,
  description: 'The great hall of Guangxiao Temple in Guangzhou: a broad stone platform, a deep red timber front behind tall columns with white end walls and red lanterns, and two tiers of swept grey-green glazed tile roofs with green ridge ornaments; a small hall stands at each side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7d3428', trim: 'b8b2a4', roof: '66756a', base: 'b4b0a4', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.3,-0.5,40.5,29.5,0] },
      h: 1.1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b4b0a4' }
    },
    {
      of: { rect: [0.3,-1,35,23,0] },
      y: 1.1,
      h: 4.9,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 5, w: 3.7, h: 0.74, sillAt: 0.03, frame: '93402c', trim: '93402c', glass: '2e2420' },
        "2": { style: 'shoji', bay: 5, w: 3.7, h: 0.74, sillAt: 0.03, frame: '93402c', trim: '93402c', glass: '2e2420' }
      },
      cornice: 'none',
      roof: { type: 'flared', rise: 2.6, over: 2.6, lift: 0.9, top: 2.4 }
    },
    {
      of: { rect: [0.3,-1,29,17,0] },
      y: 7.4,
      h: 2.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5, over: 2.6, lift: 1.3, gableColor: '7d3428' }
    },
    {
      of: { rect: [-30.3,-0.7,13,9,0] },
      h: 4,
      floors: 1,
      color: 'e6e1d4',
      face: {
        style: 'shoji',
        bay: 4.333333333333333,
        w: 3.233333333333333,
        h: 0.72,
        sillAt: 0.03,
        frame: '7d3428',
        trim: '7d3428',
        glass: '2e2420'
      },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.8, over: 1.4, lift: 0.7, gableColor: '7d3428' }
    },
    {
      of: { rect: [33.1,3.3,12,14,0] },
      h: 4,
      floors: 1,
      color: 'e6e1d4',
      face: { style: 'shoji', bay: 4, w: 2.9, h: 0.72, sillAt: 0.03, frame: '7d3428', trim: '7d3428', glass: '2e2420' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.8, over: 1.4, lift: 0.7, gableColor: '7d3428' }
    }
  ],
  parts: [
    { t: 'box', at: [-16.9,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [-11.986,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [-7.071,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [-2.157,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [2.757,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [7.671,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [12.586,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [17.5,1.1,11.9], size: [0.55,4.9,0.55], color: '7d3428', deg: 0 },
    { t: 'box', at: [-16,1.1,10.7], size: [2.6,4.2,0.2], color: 'e6e1d4', deg: 0 },
    { t: 'box', at: [16.6,1.1,10.7], size: [2.6,4.2,0.2], color: 'e6e1d4', deg: 0 },
    { t: 'box', at: [0.3,5.38,10.82], size: [35.4,0.62,0.22], color: '4a2a22', deg: 0 },
    { t: 'box', at: [0.3,5.2,10.84], size: [35.4,0.18,0.24], color: '6e5a3a', deg: 0 },
    { t: 'box', at: [-17.1,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-15.708,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-14.316,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-12.924,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-11.532,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-10.14,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-8.748,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-7.356,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-5.964,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-4.572,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-3.18,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-1.788,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-0.396,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [0.996,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [2.388,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [3.78,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [5.172,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [6.564,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [7.956,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [9.348,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [10.74,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [12.132,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [13.524,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [14.916,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [16.308,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [17.7,5.5,11.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [0.3,9.08,7.82], size: [29.4,0.62,0.22], color: '4a2a22', deg: 0 },
    { t: 'box', at: [0.3,8.899999999999999,7.84], size: [29.4,0.18,0.24], color: '6e5a3a', deg: 0 },
    { t: 'box', at: [-14.1,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-12.791,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-11.482,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-10.173,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-8.864,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-7.555,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-6.245,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-4.936,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-3.627,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-2.318,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [-1.009,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [0.3,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [1.609,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [2.918,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [4.227,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [5.536,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [6.845,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [8.155,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [9.464,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [10.773,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [12.082,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [13.391,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    { t: 'box', at: [14.7,9.2,8.04], size: [0.34,0.42,0.3], color: '6e5a3a', deg: 0, near: 2 },
    {
      t: 'turned',
      at: [-9.7,12.7],
      layers: [[4.4,0.12],[4.54,0.34],[4.82,0.38],[5.08,0.3],[5.2,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.7,12.7],
      layers: [[4.4,0.12],[4.54,0.34],[4.82,0.38],[5.08,0.3],[5.2,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [5.3,12.7],
      layers: [[4.4,0.12],[4.54,0.34],[4.82,0.38],[5.08,0.3],[5.2,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [10.3,12.7],
      layers: [[4.4,0.12],[4.54,0.34],[4.82,0.38],[5.08,0.3],[5.2,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    { t: 'box', at: [0.3,7.9,7.65], size: [4.4,1.3,0.2], color: '26201c', deg: 0 },
    { t: 'box', at: [0.3,8.25,7.78], size: [3,0.55,0.06], color: 'c9a33c', deg: 0 },
    { t: 'box', at: [0.3,14.4,-1], size: [19,0.7150000000000001,0.45], color: '4f7a5e', deg: 0 },
    {
      t: 'box',
      at: [-9.2,14.450000000000001,-1],
      size: [0.7150000000000001,1.3650000000000002,0.55],
      color: '4f7a5e',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-8.758,15.72,-1],
      size: [0.44200000000000006,0.5850000000000001,0.4],
      color: '4f7a5e',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.8,14.450000000000001,-1],
      size: [0.7150000000000001,1.3650000000000002,0.55],
      color: '4f7a5e',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.358,15.72,-1],
      size: [0.44200000000000006,0.5850000000000001,0.4],
      color: '4f7a5e',
      deg: 0,
      near: 1
    },
    {
      t: 'turned',
      at: [0.3,-1],
      layers: [[14.55,0.44200000000000006],[15.265,0.5850000000000001],[15.785,0.23399999999999999],[16.240000000000002,0.36400000000000005],[17.150000000000002,0.04]],
      color: '6f8a5a',
      n: 8
    },
    { t: 'steps', mass: 0, edge: 0, w: 12, h: 1.1, n: 6, out: 0.36, color: 'b4b0a4' }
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

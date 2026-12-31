// Temple Street Night Market: Temple Street night market in Yau Ma Tei: two rows of canvas-roofed stalls down the street with goods hung behind the counters, strings of pennants overhead and the red memorial archway with green glazed tile roofs and a black name board at the end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_street_hong_kong',
  title: 'Temple Street Night Market',
  anchor: [114.17029101,22.30767016],
  heading: 13,
  description: 'Temple Street night market in Yau Ma Tei: two rows of canvas-roofed stalls down the street with goods hung behind the counters, strings of pennants overhead and the red memorial archway with green glazed tile roofs and a black name board at the end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a3a30', trim: 'cfc8b8', roof: '3f7a68', base: '8a857c', glass: '2a2c30', door: '3a2a24', gold: 'd0ab4a' },
  mat: { wall: 'wood_painted_lap', trim: 'stone_granite', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [1.5,17,5.2,0.7,0] },
      y: 7.6,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '2f4f48',
      cornice: 'none',
      roof: { type: 'flared', pitch: 36, over: 0.9, lift: 0.55, color: '3f7a68' }
    },
    {
      of: { rect: [-2.5999999999999996,17,2,0.7,0] },
      y: 6.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '2f4f48',
      cornice: 'none',
      roof: { type: 'flared', pitch: 36, over: 0.7, lift: 0.55, color: '3f7a68' }
    },
    {
      of: { rect: [5.6,17,2,0.7,0] },
      y: 6.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '2f4f48',
      cornice: 'none',
      roof: { type: 'flared', pitch: 36, over: 0.7, lift: 0.55, color: '3f7a68' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.3,0,17], size: [0.75,0.8,0.95], color: '9a958a', deg: 0 },
    { t: 'turned', at: [-3.3,17], slot: 'wall', color: '9a3a30', n: 10, layers: [[0.8,0.24],[6.1,0.22]] },
    { t: 'box', at: [-1.4,0,17], size: [0.75,0.8,0.95], color: '9a958a', deg: 0 },
    { t: 'turned', at: [-1.4,17], slot: 'wall', color: '9a3a30', n: 10, layers: [[0.8,0.3],[7.6,0.28]] },
    { t: 'box', at: [4.4,0,17], size: [0.75,0.8,0.95], color: '9a958a', deg: 0 },
    { t: 'turned', at: [4.4,17], slot: 'wall', color: '9a3a30', n: 10, layers: [[0.8,0.3],[7.6,0.28]] },
    { t: 'box', at: [6.3,0,17], size: [0.75,0.8,0.95], color: '9a958a', deg: 0 },
    { t: 'turned', at: [6.3,17], slot: 'wall', color: '9a3a30', n: 10, layers: [[0.8,0.24],[6.1,0.22]] },
    { t: 'box', at: [1.5,5.1,17], size: [6.3,0.45,0.42], color: '9a3a30', deg: 0 },
    { t: 'box', at: [1.5,6.95,17], size: [6,0.55,0.45], color: '9a3a30', deg: 0 },
    { t: 'box', at: [1.5,5.62,17], size: [3,1.25,0.26], color: '1c1a1a', deg: 0 },
    { t: 'box', at: [0.7,5.95,17], size: [0.5,0.6,0.34], color: 'd0ab4a', deg: 0, near: 1 },
    { t: 'box', at: [1.5,5.95,17], size: [0.5,0.6,0.34], color: 'd0ab4a', deg: 0, near: 1 },
    { t: 'box', at: [2.3,5.95,17], size: [0.5,0.6,0.34], color: 'd0ab4a', deg: 0, near: 1 },
    { t: 'box', at: [1.5,4.45,17], size: [5.8,0.55,0.3], color: '8fa6a0', deg: 0 },
    { t: 'box', at: [-2.35,4.75,17], size: [2.4,0.4,0.36], color: '9a3a30', deg: 0 },
    { t: 'box', at: [-2.35,5.35,17], size: [2.3,0.5,0.26], color: '8fa6a0', deg: 0 },
    { t: 'box', at: [5.35,4.75,17], size: [2.4,0.4,0.36], color: '9a3a30', deg: 0 },
    { t: 'box', at: [5.35,5.35,17], size: [2.3,0.5,0.26], color: '8fa6a0', deg: 0 },
    { t: 'ridge', at: [1.5,17], w: 4.6, y: 8.75, h: 0.35, tail: 0.55, color: '2f5a4e' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[0.10000000000000009,2.45,-19.45],[0.10000000000000009,2.45,-16.55],[-2.5,3.05,-16.55],[-2.5,3.05,-19.45]]]
    },
    { t: 'box', at: [-1.2,0,-18], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-18], size: [0.25,2.4,2.6], color: 'e0d8c8', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-18.55], size: [0.9,0.3,1.1], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-17.3], size: [0.9,0.5,0.9], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-19.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-16.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-18.85], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-18], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-17.150000000000002], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a04a3a',
      faces: [[[0.10000000000000009,2.45,-16.2],[0.10000000000000009,2.45,-13.3],[-2.5,3.05,-13.3],[-2.5,3.05,-16.2]]]
    },
    { t: 'box', at: [-1.2,0,-14.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-14.75], size: [0.25,2.4,2.6], color: 'c79a48', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-15.3], size: [0.9,0.3,1.1], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-14.05], size: [0.9,0.5,0.9], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-16.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-13.35], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-15.6], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-14.75], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-13.9], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8d2c4',
      faces: [[[0.10000000000000009,2.45,-12.95],[0.10000000000000009,2.45,-10.05],[-2.5,3.05,-10.05],[-2.5,3.05,-12.95]]]
    },
    { t: 'box', at: [-1.2,0,-11.5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-11.5], size: [0.25,2.4,2.6], color: 'b05a80', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-12.05], size: [0.9,0.3,1.1], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-10.8], size: [0.9,0.5,0.9], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-12.9], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-10.1], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-12.35], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-11.5], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-10.65], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[0.10000000000000009,2.45,-9.7],[0.10000000000000009,2.45,-6.8],[-2.5,3.05,-6.8],[-2.5,3.05,-9.7]]]
    },
    { t: 'box', at: [-1.2,0,-8.25], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-8.25], size: [0.25,2.4,2.6], color: 'e0d8c8', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-8.8], size: [0.9,0.3,1.1], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-7.55], size: [0.9,0.5,0.9], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-9.65], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-6.85], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-9.1], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-8.25], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-7.3999999999999995], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a04a3a',
      faces: [[[0.10000000000000009,2.45,-6.45],[0.10000000000000009,2.45,-3.55],[-2.5,3.05,-3.55],[-2.5,3.05,-6.45]]]
    },
    { t: 'box', at: [-1.2,0,-5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-5], size: [0.25,2.4,2.6], color: 'c79a48', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-5.55], size: [0.9,0.3,1.1], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-4.3], size: [0.9,0.5,0.9], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-6.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-3.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-5.85], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-5], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-4.1499999999999995], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8d2c4',
      faces: [
        [[0.10000000000000009,2.45,-3.2],[0.10000000000000009,2.45,-0.30000000000000004],[-2.5,3.05,-0.30000000000000004],[-2.5,3.05,-3.2]]
      ]
    },
    { t: 'box', at: [-1.2,0,-1.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,-1.75], size: [0.25,2.4,2.6], color: 'b05a80', deg: 0 },
    { t: 'box', at: [-1.2,0.95,-2.3], size: [0.9,0.3,1.1], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,-1.05], size: [0.9,0.5,0.9], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-3.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,-0.3500000000000001], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-2.6], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,-1.75], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,-0.9000000000000001], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[0.10000000000000009,2.45,0.050000000000000044],[0.10000000000000009,2.45,2.95],[-2.5,3.05,2.95],[-2.5,3.05,0.050000000000000044]]
      ]
    },
    { t: 'box', at: [-1.2,0,1.5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,1.5], size: [0.25,2.4,2.6], color: 'e0d8c8', deg: 0 },
    { t: 'box', at: [-1.2,0.95,0.95], size: [0.9,0.3,1.1], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,2.2], size: [0.9,0.5,0.9], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [0,0,0.10000000000000009], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,2.9], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,0.65], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,1.5], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,2.35], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a04a3a',
      faces: [[[0.10000000000000009,2.45,3.3],[0.10000000000000009,2.45,6.2],[-2.5,3.05,6.2],[-2.5,3.05,3.3]]]
    },
    { t: 'box', at: [-1.2,0,4.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,4.75], size: [0.25,2.4,2.6], color: 'c79a48', deg: 0 },
    { t: 'box', at: [-1.2,0.95,4.2], size: [0.9,0.3,1.1], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,5.45], size: [0.9,0.5,0.9], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [0,0,3.35], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,6.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,3.9], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,4.75], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,5.6], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8d2c4',
      faces: [[[0.10000000000000009,2.45,6.55],[0.10000000000000009,2.45,9.45],[-2.5,3.05,9.45],[-2.5,3.05,6.55]]]
    },
    { t: 'box', at: [-1.2,0,8], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,8], size: [0.25,2.4,2.6], color: 'b05a80', deg: 0 },
    { t: 'box', at: [-1.2,0.95,7.45], size: [0.9,0.3,1.1], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,8.7], size: [0.9,0.5,0.9], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [0,0,6.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,9.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,7.15], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,8], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,8.85], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[0.10000000000000009,2.45,9.8],[0.10000000000000009,2.45,12.7],[-2.5,3.05,12.7],[-2.5,3.05,9.8]]]
    },
    { t: 'box', at: [-1.2,0,11.25], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [-2.25,0,11.25], size: [0.25,2.4,2.6], color: 'e0d8c8', deg: 0 },
    { t: 'box', at: [-1.2,0.95,10.7], size: [0.9,0.3,1.1], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,0.95,11.95], size: [0.9,0.5,0.9], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [0,0,9.85], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [0,0,12.65], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,10.4], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.65,11.25], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [-2.08,1.15,12.1], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[2.9000000000000004,2.45,-19.45],[2.9000000000000004,2.45,-16.55],[5.5,3.05,-16.55],[5.5,3.05,-19.45]]]
    },
    { t: 'box', at: [4.2,0,-18], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-18], size: [0.25,2.4,2.6], color: '4a4a52', deg: 0 },
    { t: 'box', at: [4.2,0.95,-18.55], size: [0.9,0.3,1.1], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-17.3], size: [0.9,0.5,0.9], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-19.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,-16.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-18.85], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-18], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-17.150000000000002], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3d7480',
      faces: [[[2.9000000000000004,2.45,-16.2],[2.9000000000000004,2.45,-13.3],[5.5,3.05,-13.3],[5.5,3.05,-16.2]]]
    },
    { t: 'box', at: [4.2,0,-14.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-14.75], size: [0.25,2.4,2.6], color: 'b4544a', deg: 0 },
    { t: 'box', at: [4.2,0.95,-15.3], size: [0.9,0.3,1.1], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-14.05], size: [0.9,0.5,0.9], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-16.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,-13.35], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-15.6], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-14.75], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-13.9], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '35618a',
      faces: [[[2.9000000000000004,2.45,-12.95],[2.9000000000000004,2.45,-10.05],[5.5,3.05,-10.05],[5.5,3.05,-12.95]]]
    },
    { t: 'box', at: [4.2,0,-11.5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-11.5], size: [0.25,2.4,2.6], color: '3a6a9a', deg: 0 },
    { t: 'box', at: [4.2,0.95,-12.05], size: [0.9,0.3,1.1], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-10.8], size: [0.9,0.5,0.9], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-12.9], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,-10.1], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-12.35], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-11.5], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-10.65], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[2.9000000000000004,2.45,-9.7],[2.9000000000000004,2.45,-6.8],[5.5,3.05,-6.8],[5.5,3.05,-9.7]]]
    },
    { t: 'box', at: [4.2,0,-8.25], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-8.25], size: [0.25,2.4,2.6], color: '4a4a52', deg: 0 },
    { t: 'box', at: [4.2,0.95,-8.8], size: [0.9,0.3,1.1], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-7.55], size: [0.9,0.5,0.9], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-9.65], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,-6.85], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-9.1], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-8.25], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-7.3999999999999995], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3d7480',
      faces: [[[2.9000000000000004,2.45,-6.45],[2.9000000000000004,2.45,-3.55],[5.5,3.05,-3.55],[5.5,3.05,-6.45]]]
    },
    { t: 'box', at: [4.2,0,-5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-5], size: [0.25,2.4,2.6], color: 'b4544a', deg: 0 },
    { t: 'box', at: [4.2,0.95,-5.55], size: [0.9,0.3,1.1], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-4.3], size: [0.9,0.5,0.9], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-6.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,-3.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-5.85], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-5], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-4.1499999999999995], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '35618a',
      faces: [
        [[2.9000000000000004,2.45,-3.2],[2.9000000000000004,2.45,-0.30000000000000004],[5.5,3.05,-0.30000000000000004],[5.5,3.05,-3.2]]
      ]
    },
    { t: 'box', at: [4.2,0,-1.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,-1.75], size: [0.25,2.4,2.6], color: '3a6a9a', deg: 0 },
    { t: 'box', at: [4.2,0.95,-2.3], size: [0.9,0.3,1.1], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,-1.05], size: [0.9,0.5,0.9], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,-3.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    {
      t: 'box',
      at: [3.0000000000000004,0,-0.3500000000000001],
      size: [0.08,2.45,0.08],
      color: '8a8a86',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [5.08,1.15,-2.6], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,-1.75], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,-0.9000000000000001], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [
        [[2.9000000000000004,2.45,0.050000000000000044],[2.9000000000000004,2.45,2.95],[5.5,3.05,2.95],[5.5,3.05,0.050000000000000044]]
      ]
    },
    { t: 'box', at: [4.2,0,1.5], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,1.5], size: [0.25,2.4,2.6], color: '4a4a52', deg: 0 },
    { t: 'box', at: [4.2,0.95,0.95], size: [0.9,0.3,1.1], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,2.2], size: [0.9,0.5,0.9], color: 'b4544a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [3.0000000000000004,0,0.10000000000000009],
      size: [0.08,2.45,0.08],
      color: '8a8a86',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [3.0000000000000004,0,2.9], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,0.65], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,1.5], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,2.35], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3d7480',
      faces: [[[2.9000000000000004,2.45,3.3],[2.9000000000000004,2.45,6.2],[5.5,3.05,6.2],[5.5,3.05,3.3]]]
    },
    { t: 'box', at: [4.2,0,4.75], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,4.75], size: [0.25,2.4,2.6], color: 'b4544a', deg: 0 },
    { t: 'box', at: [4.2,0.95,4.2], size: [0.9,0.3,1.1], color: 'b05a80', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,5.45], size: [0.9,0.5,0.9], color: '3a6a9a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,3.35], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,6.15], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,3.9], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,4.75], size: [0.08,0.55,0.65], color: '3a6a9a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,5.6], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '35618a',
      faces: [[[2.9000000000000004,2.45,6.55],[2.9000000000000004,2.45,9.45],[5.5,3.05,9.45],[5.5,3.05,6.55]]]
    },
    { t: 'box', at: [4.2,0,8], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,8], size: [0.25,2.4,2.6], color: '3a6a9a', deg: 0 },
    { t: 'box', at: [4.2,0.95,7.45], size: [0.9,0.3,1.1], color: 'e0d8c8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,8.7], size: [0.9,0.5,0.9], color: '4a4a52', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,6.6], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,9.4], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,7.15], size: [0.08,0.55,0.65], color: 'c79a48', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,8], size: [0.08,0.55,0.65], color: '4a4a52', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,8.85], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7a62',
      faces: [[[2.9000000000000004,2.45,9.8],[2.9000000000000004,2.45,12.7],[5.5,3.05,12.7],[5.5,3.05,9.8]]]
    },
    { t: 'box', at: [4.2,0,11.25], size: [1.1,0.95,2.6], color: '6a5644', deg: 0 },
    { t: 'box', at: [5.25,0,11.25], size: [0.25,2.4,2.6], color: '4a4a52', deg: 0 },
    { t: 'box', at: [4.2,0.95,10.7], size: [0.9,0.3,1.1], color: 'c79a48', deg: 0, near: 1 },
    { t: 'box', at: [4.2,0.95,11.95], size: [0.9,0.5,0.9], color: 'b4544a', deg: 0, near: 1 },
    { t: 'box', at: [3.0000000000000004,0,9.85], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [3.0000000000000004,0,12.65], size: [0.08,2.45,0.08], color: '8a8a86', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,10.4], size: [0.08,0.55,0.65], color: 'b05a80', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.65,11.25], size: [0.08,0.55,0.65], color: 'b4544a', deg: 0, near: 2 },
    { t: 'box', at: [5.08,1.15,12.1], size: [0.08,0.55,0.65], color: 'e0d8c8', deg: 0, near: 2 },
    { t: 'rods', color: '8a8a86', near: 2, lines: [[[-4.5,5.6,-15],[7.5,5.6,-15],0.03]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[-3.7,5.57,-15],[-3.0999999999999996,5.57,-15],[-3.4000000000000004,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[-2.7,5.57,-15],[-2.0999999999999996,5.57,-15],[-2.4000000000000004,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c79a48',
      near: 1,
      faces: [[[-1.7000000000000002,5.57,-15],[-1.0999999999999996,5.57,-15],[-1.4000000000000004,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4a52',
      near: 1,
      faces: [[[-0.7000000000000002,5.57,-15],[-0.09999999999999964,5.57,-15],[-0.40000000000000036,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b05a80',
      near: 1,
      faces: [[[0.2999999999999998,5.57,-15],[0.9000000000000004,5.57,-15],[0.5999999999999996,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4544a',
      near: 1,
      faces: [[[1.2999999999999998,5.57,-15],[1.9000000000000004,5.57,-15],[1.5999999999999996,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[2.3,5.57,-15],[2.9000000000000004,5.57,-15],[2.5999999999999996,4.95,-15]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[3.3,5.57,-15],[3.9000000000000004,5.57,-15],[3.5999999999999996,4.95,-15]]]
    },
    { t: 'sheet', slot: 'roof', color: 'c79a48', near: 1, faces: [[[4.3,5.57,-15],[4.9,5.57,-15],[4.6,4.95,-15]]] },
    { t: 'sheet', slot: 'roof', color: '4a4a52', near: 1, faces: [[[5.3,5.57,-15],[5.9,5.57,-15],[5.6,4.95,-15]]] },
    { t: 'sheet', slot: 'roof', color: 'b05a80', near: 1, faces: [[[6.3,5.57,-15],[6.9,5.57,-15],[6.6,4.95,-15]]] },
    { t: 'rods', color: '8a8a86', near: 2, lines: [[[-4.5,5.6,-7],[7.5,5.6,-7],0.03]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[-3.7,5.57,-7],[-3.0999999999999996,5.57,-7],[-3.4000000000000004,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[-2.7,5.57,-7],[-2.0999999999999996,5.57,-7],[-2.4000000000000004,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c79a48',
      near: 1,
      faces: [[[-1.7000000000000002,5.57,-7],[-1.0999999999999996,5.57,-7],[-1.4000000000000004,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4a52',
      near: 1,
      faces: [[[-0.7000000000000002,5.57,-7],[-0.09999999999999964,5.57,-7],[-0.40000000000000036,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b05a80',
      near: 1,
      faces: [[[0.2999999999999998,5.57,-7],[0.9000000000000004,5.57,-7],[0.5999999999999996,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4544a',
      near: 1,
      faces: [[[1.2999999999999998,5.57,-7],[1.9000000000000004,5.57,-7],[1.5999999999999996,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[2.3,5.57,-7],[2.9000000000000004,5.57,-7],[2.5999999999999996,4.95,-7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[3.3,5.57,-7],[3.9000000000000004,5.57,-7],[3.5999999999999996,4.95,-7]]]
    },
    { t: 'sheet', slot: 'roof', color: 'c79a48', near: 1, faces: [[[4.3,5.57,-7],[4.9,5.57,-7],[4.6,4.95,-7]]] },
    { t: 'sheet', slot: 'roof', color: '4a4a52', near: 1, faces: [[[5.3,5.57,-7],[5.9,5.57,-7],[5.6,4.95,-7]]] },
    { t: 'sheet', slot: 'roof', color: 'b05a80', near: 1, faces: [[[6.3,5.57,-7],[6.9,5.57,-7],[6.6,4.95,-7]]] },
    { t: 'rods', color: '8a8a86', near: 2, lines: [[[-4.5,5.6,1],[7.5,5.6,1],0.03]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[-3.7,5.57,1],[-3.0999999999999996,5.57,1],[-3.4000000000000004,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[-2.7,5.57,1],[-2.0999999999999996,5.57,1],[-2.4000000000000004,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c79a48',
      near: 1,
      faces: [[[-1.7000000000000002,5.57,1],[-1.0999999999999996,5.57,1],[-1.4000000000000004,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4a52',
      near: 1,
      faces: [[[-0.7000000000000002,5.57,1],[-0.09999999999999964,5.57,1],[-0.40000000000000036,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b05a80',
      near: 1,
      faces: [[[0.2999999999999998,5.57,1],[0.9000000000000004,5.57,1],[0.5999999999999996,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4544a',
      near: 1,
      faces: [[[1.2999999999999998,5.57,1],[1.9000000000000004,5.57,1],[1.5999999999999996,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[2.3,5.57,1],[2.9000000000000004,5.57,1],[2.5999999999999996,4.95,1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[3.3,5.57,1],[3.9000000000000004,5.57,1],[3.5999999999999996,4.95,1]]]
    },
    { t: 'sheet', slot: 'roof', color: 'c79a48', near: 1, faces: [[[4.3,5.57,1],[4.9,5.57,1],[4.6,4.95,1]]] },
    { t: 'sheet', slot: 'roof', color: '4a4a52', near: 1, faces: [[[5.3,5.57,1],[5.9,5.57,1],[5.6,4.95,1]]] },
    { t: 'sheet', slot: 'roof', color: 'b05a80', near: 1, faces: [[[6.3,5.57,1],[6.9,5.57,1],[6.6,4.95,1]]] },
    { t: 'rods', color: '8a8a86', near: 2, lines: [[[-4.5,5.6,9],[7.5,5.6,9],0.03]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[-3.7,5.57,9],[-3.0999999999999996,5.57,9],[-3.4000000000000004,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[-2.7,5.57,9],[-2.0999999999999996,5.57,9],[-2.4000000000000004,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c79a48',
      near: 1,
      faces: [[[-1.7000000000000002,5.57,9],[-1.0999999999999996,5.57,9],[-1.4000000000000004,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4a52',
      near: 1,
      faces: [[[-0.7000000000000002,5.57,9],[-0.09999999999999964,5.57,9],[-0.40000000000000036,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b05a80',
      near: 1,
      faces: [[[0.2999999999999998,5.57,9],[0.9000000000000004,5.57,9],[0.5999999999999996,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4544a',
      near: 1,
      faces: [[[1.2999999999999998,5.57,9],[1.9000000000000004,5.57,9],[1.5999999999999996,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'e0d8c8',
      near: 1,
      faces: [[[2.3,5.57,9],[2.9000000000000004,5.57,9],[2.5999999999999996,4.95,9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3a6a9a',
      near: 1,
      faces: [[[3.3,5.57,9],[3.9000000000000004,5.57,9],[3.5999999999999996,4.95,9]]]
    },
    { t: 'sheet', slot: 'roof', color: 'c79a48', near: 1, faces: [[[4.3,5.57,9],[4.9,5.57,9],[4.6,4.95,9]]] },
    { t: 'sheet', slot: 'roof', color: '4a4a52', near: 1, faces: [[[5.3,5.57,9],[5.9,5.57,9],[5.6,4.95,9]]] },
    { t: 'sheet', slot: 'roof', color: 'b05a80', near: 1, faces: [[[6.3,5.57,9],[6.9,5.57,9],[6.6,4.95,9]]] }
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

// Chongshan Temple (Shanxi): The Great Compassion Hall of Chongshan Temple in Taiyuan: a wide seven-bay hall of weathered dark timber with pale lattice windows and red boards, two tiers of grey tiled eaves with dragon-ended ridges, and a tall iron censer in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chongshan_temple_shanxi',
  title: 'Chongshan Temple (Shanxi)',
  anchor: [112.57364017,37.86660373],
  heading: 4.89909245,
  description: 'The Great Compassion Hall of Chongshan Temple in Taiyuan: a wide seven-bay hall of weathered dark timber with pale lattice windows and red boards, two tiers of grey tiled eaves with dragon-ended ridges, and a tall iron censer in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6a3a2c', trim: '4a3a30', roof: '6a706c', base: 'a8a49a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.3,34.6,20.6,0] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'a8a49a' }
    },
    {
      of: { rect: [0,-0.1,30.8,16,0] },
      y: 0.8,
      h: 5,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 4.4, w: 3.3, h: 0.7, sillAt: 0.03, frame: '6a3a2c', trim: '6a3a2c', glass: 'b9b2a2' } },
      cornice: 'none',
      roof: { type: 'flared', rise: 2.2, over: 2.2, lift: 0.8, top: 2 }
    },
    {
      of: { rect: [0,-0.1,27,12.2,0] },
      y: 6.8,
      h: 2.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 2.3, lift: 1.1, gableColor: '8a3a2a' }
    }
  ],
  parts: [
    { t: 'box', at: [-15.2,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [-10.857,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [-6.514,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [-2.171,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [2.171,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [6.514,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [10.857,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [15.2,0.8,8.8], size: [0.45,5,0.45], color: '6a3a2c', deg: 0 },
    { t: 'box', at: [0,0.8,8.05], size: [3.4,4,0.14], color: '1d1512', deg: 0 },
    { t: 'box', at: [-6.6,4.6,9.25], size: [4.2,0.95,0.12], color: '8a3a2a', deg: 0 },
    { t: 'box', at: [0,4.6,9.25], size: [4.2,0.95,0.12], color: '2a2220', deg: 0 },
    { t: 'box', at: [6.6,4.6,9.25], size: [4.2,0.95,0.12], color: '8a3a2a', deg: 0 },
    { t: 'box', at: [0,5.18,8.12], size: [31,0.62,0.22], color: '3f4e48', deg: 0 },
    { t: 'box', at: [0,5,8.14], size: [31,0.18,0.24], color: '7c7254', deg: 0 },
    { t: 'box', at: [-15.2,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-13.878,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-12.557,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-11.235,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-9.913,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-8.591,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-7.27,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-5.948,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-4.626,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-3.304,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-1.983,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-0.661,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [0.661,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [1.983,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [3.304,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [4.626,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [5.948,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [7.27,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [8.591,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [9.913,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [11.235,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [12.557,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [13.878,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [15.2,5.3,8.34], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [0,8.58,6.22], size: [27.2,0.62,0.22], color: '3f4e48', deg: 0 },
    { t: 'box', at: [0,8.399999999999999,6.24], size: [27.2,0.18,0.24], color: '7c7254', deg: 0 },
    { t: 'box', at: [-13.3,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-12.091,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-10.882,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-9.673,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-8.464,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-7.255,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-6.045,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-4.836,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-3.627,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-2.418,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-1.209,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [0,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [1.209,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [2.418,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [3.627,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [4.836,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [6.045,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [7.255,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [8.464,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [9.673,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [10.882,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [12.091,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [13.3,8.7,6.44], size: [0.34,0.42,0.3], color: '7c7254', deg: 0, near: 2 },
    { t: 'box', at: [-13,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-11.143,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-9.286,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-7.429,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-5.571,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-3.714,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [-1.857,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [0,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [1.857,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [3.714,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [5.571,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [7.429,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [9.286,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [11.143,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [13,7.5,6.05], size: [1.3,1.1,0.08], color: 'b9b2a2', deg: 0, near: 2 },
    { t: 'box', at: [0,7.3,6.3], size: [2.2,2,0.2], color: '2a2220', deg: 0, near: 1 },
    { t: 'box', at: [0,7.55,6.44], size: [1.5,1.5,0.06], color: 'b79a48', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-11,9.9],
      layers: [[3.9,0.12],[4.04,0.34],[4.32,0.38],[4.58,0.3],[4.7,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-3,9.9],
      layers: [[3.9,0.12],[4.04,0.34],[4.32,0.38],[4.58,0.3],[4.7,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [3,9.9],
      layers: [[3.9,0.12],[4.04,0.34],[4.32,0.38],[4.58,0.3],[4.7,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [11,9.9],
      layers: [[3.9,0.12],[4.04,0.34],[4.32,0.38],[4.58,0.3],[4.7,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    { t: 'box', at: [0,13.299999999999999,-0.1], size: [17.6,0.66,0.45], color: '4c5a4e', deg: 0 },
    { t: 'box', at: [-8.8,13.35,-0.1], size: [0.66,1.26,0.55], color: '4c5a4e', deg: 0, near: 1 },
    { t: 'box', at: [-8.392,14.53,-0.1], size: [0.40800000000000003,0.54,0.4], color: '4c5a4e', deg: 0, near: 1 },
    { t: 'box', at: [8.8,13.35,-0.1], size: [0.66,1.26,0.55], color: '4c5a4e', deg: 0, near: 1 },
    { t: 'box', at: [8.392,14.53,-0.1], size: [0.40800000000000003,0.54,0.4], color: '4c5a4e', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-0.1],
      layers: [[13.45,0.40800000000000003],[14.11,0.54],[14.59,0.216],[15.01,0.336],[15.85,0.04]],
      color: '6a6a58',
      n: 8,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 8, h: 0.8, n: 5, out: 0.34, color: 'a8a49a' },
    {
      t: 'turned',
      at: [-6,14.3],
      layers: [[0,1.1],[0.6,0.7],[1.2,1.15],[2,1],[2.3,0.45],[2.9,0.6],[3.1,1],[3.4,0.35],[4,0.45],[4.2,0.8],[4.8,0.05]],
      color: '33342f',
      n: 8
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

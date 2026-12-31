// Yueh Hai Ching Temple: Yueh Hai Ching Temple on Phillip Street, Singapore: two low Teochew halls side by side with grey-green tiled roofs crowded with coloured porcelain ridge figures, carved granite fronts, red doors and giant gourd-shaped burners in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yueh_hai_ching_temple',
  title: 'Yueh Hai Ching Temple',
  anchor: [103.84931545,1.2845551],
  heading: 19.29004622,
  description: 'Yueh Hai Ching Temple on Phillip Street, Singapore: two low Teochew halls side by side with grey-green tiled roofs crowded with coloured porcelain ridge figures, carved granite fronts, red doors and giant gourd-shaped burners in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b4b0a4', trim: 'd8d4c8', roof: '5c6e66', base: '8d897e', glass: '2c2420', door: '9a3428', gold: 'c9a040' },
  mat: { wall: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-0.6,-5.45,17,9.8,0] },
      h: 4.3,
      floors: 1,
      face: 'blank',
      faces: { "3": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.7, verge: 'coped' }
    },
    {
      of: { rect: [-0.6,5.45,17,9.8,0] },
      h: 4.3,
      floors: 1,
      face: 'blank',
      faces: { "3": 'blank' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.7, verge: 'coped' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '9a3428',
      faces: [[[7.97,0.5,-4.35],[7.97,0.5,-6.55],[7.97,3.1,-6.55],[7.97,3.1,-4.35]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[7.97,1.1,-1.85],[7.97,1.1,-3.25],[7.97,3,-3.25],[7.97,3,-1.85]],
        [[7.97,1.1,-7.65],[7.97,1.1,-9.05],[7.97,3,-9.05],[7.97,3,-7.65]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c9a040',
      faces: [[[8,3.5,-1.05],[8,3.5,-9.85],[8,4,-9.85],[8,4,-1.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2c2420',
      faces: [[[7.99,3.15,-4.45],[7.99,3.15,-6.45],[7.99,3.45,-6.45],[7.99,3.45,-4.45]]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '8a867c',
      at: [[9.2,0,-1.5500000000000003,0.3,3.9,0.3,0],[9.2,0,-3.95,0.3,3.9,0.3,0],[9.2,0,-6.95,0.3,3.9,0.3,0],[9.2,0,-9.35,0.3,3.9,0.3,0]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '5c6e66',
      faces: [[[7.9,4.6,-10.05],[7.9,4.6,-0.8500000000000005],[9.9,3.9,-0.8500000000000005],[9.9,3.9,-10.05]]]
    },
    { near: 1, t: 'ridge', at: [-0.6,-5.45], deg: 90, w: 9.4, y: 7.25, h: 0.55, tail: 1.3, color: '6a7a70' },
    { near: 1, t: 'box', at: [-0.6,7.75,-9.05], size: [0.35,0.45,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,-8.450000000000001], size: [0.35,0.65,0.3], color: 'b8862e', deg: 0 },
    {
      near: 1,
      t: 'box',
      at: [-0.6,7.99,-7.8500000000000005],
      size: [0.35,0.8500000000000001,0.3],
      color: '3f6a8a',
      deg: 0
    },
    { near: 1, t: 'box', at: [-0.6,7.75,-7.250000000000001], size: [0.35,0.45,0.3], color: 'a8382e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,-6.65], size: [0.35,0.65,0.3], color: 'd8d0bc', deg: 0 },
    {
      near: 1,
      t: 'box',
      at: [-0.6,7.99,-6.050000000000001],
      size: [0.35,0.8500000000000001,0.3],
      color: '3f7a5a',
      deg: 0
    },
    { near: 1, t: 'box', at: [-0.6,7.75,-5.450000000000001], size: [0.35,0.45,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,-4.8500000000000005], size: [0.35,0.65,0.3], color: '3f6a8a', deg: 0 },
    {
      near: 1,
      t: 'box',
      at: [-0.6,7.99,-4.250000000000001],
      size: [0.35,0.8500000000000001,0.3],
      color: 'a8382e',
      deg: 0
    },
    { near: 1, t: 'box', at: [-0.6,7.75,-3.6500000000000012], size: [0.35,0.45,0.3], color: 'd8d0bc', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,-3.0500000000000007], size: [0.35,0.65,0.3], color: '3f7a5a', deg: 0 },
    {
      near: 1,
      t: 'box',
      at: [-0.6,7.99,-2.450000000000001],
      size: [0.35,0.8500000000000001,0.3],
      color: 'b8862e',
      deg: 0
    },
    { near: 1, t: 'box', at: [-0.6,7.75,-1.8500000000000014], size: [0.35,0.45,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'ridge', at: [8.1,-5.45], deg: 90, w: 8.4, y: 4.7, h: 0.3, tail: 0.9, color: '6a7a70' },
    { near: 1, t: 'box', at: [8.1,4.95,-7.85], size: [0.3,0.3,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-7.05], size: [0.3,0.5,0.3], color: 'a8382e', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-6.25], size: [0.3,0.3,0.3], color: 'd8d0bc', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-5.449999999999999], size: [0.3,0.5,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-4.6499999999999995], size: [0.3,0.3,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-3.8499999999999996], size: [0.3,0.5,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,-3.049999999999999], size: [0.3,0.3,0.3], color: 'a8382e', deg: 0 },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '9a3428',
      faces: [[[7.97,0.5,6.55],[7.97,0.5,4.35],[7.97,3.1,4.35],[7.97,3.1,6.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[7.97,1.1,9.05],[7.97,1.1,7.65],[7.97,3,7.65],[7.97,3,9.05]],
        [[7.97,1.1,3.25],[7.97,1.1,1.85],[7.97,3,1.85],[7.97,3,3.25]]
      ]
    },
    { near: 1, t: 'sheet', slot: 'trim', color: 'c9a040', faces: [[[8,3.5,9.85],[8,3.5,1.05],[8,4,1.05],[8,4,9.85]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2c2420',
      faces: [[[7.99,3.15,6.45],[7.99,3.15,4.45],[7.99,3.45,4.45],[7.99,3.45,6.45]]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '8a867c',
      at: [[9.2,0,9.35,0.3,3.9,0.3,0],[9.2,0,6.95,0.3,3.9,0.3,0],[9.2,0,3.95,0.3,3.9,0.3,0],[9.2,0,1.5500000000000003,0.3,3.9,0.3,0]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '5c6e66',
      faces: [[[7.9,4.6,0.8500000000000005],[7.9,4.6,10.05],[9.9,3.9,10.05],[9.9,3.9,0.8500000000000005]]]
    },
    { near: 1, t: 'ridge', at: [-0.6,5.45], deg: 90, w: 9.4, y: 7.25, h: 0.55, tail: 1.3, color: '6a7a70' },
    { near: 1, t: 'box', at: [-0.6,7.75,1.85], size: [0.35,0.45,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,2.45], size: [0.35,0.65,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.99,3.05], size: [0.35,0.8500000000000001,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.75,3.65], size: [0.35,0.45,0.3], color: 'a8382e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,4.25], size: [0.35,0.65,0.3], color: 'd8d0bc', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.99,4.85], size: [0.35,0.8500000000000001,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.75,5.449999999999999], size: [0.35,0.45,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,6.050000000000001], size: [0.35,0.65,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.99,6.65], size: [0.35,0.8500000000000001,0.3], color: 'a8382e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.75,7.25], size: [0.35,0.45,0.3], color: 'd8d0bc', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.87,7.85], size: [0.35,0.65,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.99,8.45], size: [0.35,0.8500000000000001,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [-0.6,7.75,9.049999999999999], size: [0.35,0.45,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'ridge', at: [8.1,5.45], deg: 90, w: 8.4, y: 4.7, h: 0.3, tail: 0.9, color: '6a7a70' },
    { near: 1, t: 'box', at: [8.1,4.95,3.0500000000000003], size: [0.3,0.3,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,3.8500000000000005], size: [0.3,0.5,0.3], color: 'a8382e', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,4.65], size: [0.3,0.3,0.3], color: 'd8d0bc', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,5.450000000000001], size: [0.3,0.5,0.3], color: '3f7a5a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,6.25], size: [0.3,0.3,0.3], color: 'b8862e', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,7.050000000000001], size: [0.3,0.5,0.3], color: '3f6a8a', deg: 0 },
    { near: 1, t: 'box', at: [8.1,4.95,7.850000000000001], size: [0.3,0.3,0.3], color: 'a8382e', deg: 0 },
    {
      t: 'turned',
      at: [11.4,-10.3],
      slot: 'trim',
      color: 'b04a30',
      n: 8,
      layers: [[0,0.8],[0.5,1.15],[1.7,0.9],[2.1,0.45],[2.7,0.8],[3.5,0.45],[4,0.1]]
    },
    {
      t: 'turned',
      at: [11.4,10.3],
      slot: 'trim',
      color: 'b04a30',
      n: 8,
      layers: [[0,0.8],[0.5,1.15],[1.7,0.9],[2.1,0.45],[2.7,0.8],[3.5,0.45],[4,0.1]]
    },
    {
      t: 'turned',
      at: [13,-6],
      slot: 'trim',
      color: '5a5248',
      n: 8,
      layers: [[0,0.5],[0.5,0.3],[0.8,0.75],[1.5,0.7],[1.7,0.2]]
    },
    {
      t: 'turned',
      at: [13,6],
      slot: 'trim',
      color: '5a5248',
      n: 8,
      layers: [[0,0.5],[0.5,0.3],[0.8,0.75],[1.5,0.7],[1.7,0.2]]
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

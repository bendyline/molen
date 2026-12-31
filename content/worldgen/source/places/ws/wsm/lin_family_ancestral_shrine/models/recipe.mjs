// Lin Family Ancestral Shrine: Hokkien clan shrine: a grey stone central porch with columns and a red painted door under tiered orange-red tiled roofs with swallowtail ridges, flanked by pink-red brick wings, with a brick paper furnace in the paved forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lin_family_ancestral_shrine',
  title: 'Lin Family Ancestral Shrine',
  anchor: [120.67744868,24.131546],
  heading: -24.30454927,
  description: 'Hokkien clan shrine: a grey stone central porch with columns and a red painted door under tiered orange-red tiled roofs with swallowtail ridges, flanked by pink-red brick wings, with a brick paper furnace in the paved forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'b46a54', wall2: '77726a', trim: '8a8880', roof: 'a85a3e', base: '8c877e', door: 'b0281e', glass: '2c2624' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'tile_ceramic', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,9.5,14,11,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 1.3 },
      slot: 'wall2'
    },
    {
      of: { rect: [-12.4,9,10.8,10,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped' }
    },
    {
      of: { rect: [12.4,9,10.8,10,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped' }
    },
    {
      of: { rect: [0,-10.5,24,12,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 1, verge: 'coped' }
    },
    {
      of: { rect: [-17,-5.5,6.4,20,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.5, verge: 'coped' }
    },
    {
      of: { rect: [17,-5.5,6.4,20,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a8880',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.5, verge: 'coped' }
    },
    {
      of: { rect: [0,9.5,9,5,0] },
      y: 6.6,
      h: 2.6,
      floors: 1,
      color: 'a0442e',
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '6a3426',
      roof: { type: 'irimoya', pitch: 30, over: 1.4, lift: 1.1, gablet: 0.65 }
    }
  ],
  parts: [
    { t: 'column', at: [-6,16.4], y: 0.5, h: 4.9, r: 0.27, color: '77726a' },
    { t: 'column', at: [-2.2,16.4], y: 0.5, h: 4.9, r: 0.27, color: '77726a' },
    { t: 'column', at: [2.2,16.4], y: 0.5, h: 4.9, r: 0.27, color: '77726a' },
    { t: 'column', at: [6,16.4], y: 0.5, h: 4.9, r: 0.27, color: '77726a' },
    { t: 'box', at: [0,0,15.9], size: [14,0.5,1.8], color: '8c877e', deg: 0 },
    { t: 'box', at: [0,5.4,16.3], size: [13.8,0.55,0.5], color: '5f5a52', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 3.8, color: 'b0281e', y: 0.5 },
    { t: 'box', at: [-4.3,0.9,15.06], size: [1.5,3.4,0.08], color: '2c2624', deg: 0 },
    { t: 'box', at: [-4.3,4.4,15.08], size: [2.4,0.7,0.08], color: '9a8a6a', deg: 0 },
    { t: 'box', at: [4.3,0.9,15.06], size: [1.5,3.4,0.08], color: '2c2624', deg: 0 },
    { t: 'box', at: [4.3,4.4,15.08], size: [2.4,0.7,0.08], color: '9a8a6a', deg: 0 },
    { t: 'box', at: [-15.2,1.3,14.03], size: [2,1.8,0.06], color: 'b7b2a6', deg: 0 },
    { t: 'box', at: [-15.2,1.45,14.08], size: [1.6,1.5,0.05], color: '34302c', deg: 0 },
    { t: 'box', at: [-10,1.3,14.03], size: [2,1.8,0.06], color: 'b7b2a6', deg: 0 },
    { t: 'box', at: [-10,1.45,14.08], size: [1.6,1.5,0.05], color: '34302c', deg: 0 },
    { t: 'box', at: [10,1.3,14.03], size: [2,1.8,0.06], color: 'b7b2a6', deg: 0 },
    { t: 'box', at: [10,1.45,14.08], size: [1.6,1.5,0.05], color: '34302c', deg: 0 },
    { t: 'box', at: [15.2,1.3,14.03], size: [2,1.8,0.06], color: 'b7b2a6', deg: 0 },
    { t: 'box', at: [15.2,1.45,14.08], size: [1.6,1.5,0.05], color: '34302c', deg: 0 },
    { t: 'box', at: [-12.4,0,14.1], size: [10.6,0.9,0.08], color: '8c877e', deg: 0, near: 1 },
    { t: 'ridge', at: [-12.4,9], w: 10.4, y: 7, h: 0.7, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [-12.4,7.7,9], size: [3.6399999999999997,0.45,0.35], color: '7aa08e', deg: 0 },
    { t: 'box', at: [12.4,0,14.1], size: [10.6,0.9,0.08], color: '8c877e', deg: 0, near: 1 },
    { t: 'ridge', at: [12.4,9], w: 10.4, y: 7, h: 0.7, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [12.4,7.7,9], size: [3.6399999999999997,0.45,0.35], color: '7aa08e', deg: 0 },
    { t: 'ridge', at: [0,9.5], w: 9, y: 11, h: 1, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [0,12,9.5], size: [3.15,0.45,0.35], color: '7aa08e', deg: 0 },
    { t: 'ridge', at: [-5.2,9.5], w: 3.2, y: 8.4, h: 0.4, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [-5.2,8.8,9.5], size: [1.1199999999999999,0.45,0.35], color: '7aa08e', deg: 0 },
    { t: 'ridge', at: [5.2,9.5], w: 3.2, y: 8.4, h: 0.4, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [5.2,8.8,9.5], size: [1.1199999999999999,0.45,0.35], color: '7aa08e', deg: 0 },
    { t: 'ridge', at: [0,-10.5], w: 23, y: 9.2, h: 0.9, tail: 2, color: '6f8078', deg: 0 },
    { t: 'box', at: [0,10.1,-10.5], size: [8.049999999999999,0.45,0.35], color: '7aa08e', deg: 0 },
    {
      t: 'turned',
      at: [-2.2,16.9],
      layers: [[3.8,0.12],[3.9499999999999997,0.4],[4.35,0.4],[4.5,0.12]],
      n: 8,
      color: 'b0342c'
    },
    {
      t: 'turned',
      at: [2.2,16.9],
      layers: [[3.8,0.12],[3.9499999999999997,0.4],[4.35,0.4],[4.5,0.12]],
      n: 8,
      color: 'b0342c'
    },
    { t: 'box', at: [-8,0,17.3], size: [3,0.25,1.2], color: 'a29d92', deg: 0 },
    { t: 'box', at: [0,0,17.3], size: [3,0.25,1.2], color: 'a29d92', deg: 0 },
    { t: 'box', at: [8,0,17.3], size: [3,0.25,1.2], color: 'a29d92', deg: 0 },
    { t: 'box', at: [9,0,26], size: [2.6,0.9,2.6], color: '8a4432', deg: 0 },
    { t: 'box', at: [9,0.9,26], size: [1.9,1.9,1.9], color: 'a0462f', deg: 0 },
    { t: 'box', at: [9,2.8,26], size: [2.7,0.3,2.7], color: '8c877e', deg: 0 },
    { t: 'box', at: [9,3.1,26], size: [1.6,1.3,1.6], color: 'a0462f', deg: 0 },
    { t: 'turned', at: [9,26], layers: [[4.4,2],[4.75,1.3],[5.5,0.3],[6.2,0.06]], n: 4, color: '7a5a4a' }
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

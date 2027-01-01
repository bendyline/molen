// Zunsheng Temple: The main hall of Zunsheng Temple below Mount Wutai: a red brick terrace with a central stair, grey walls with three carved ogee arches between red columns hung with yellow couplets, and a broad grey tiled roof with a jar finial on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zunsheng_temple',
  title: 'Zunsheng Temple',
  anchor: [113.3796,38.7874],
  heading: 5,
  description: 'The main hall of Zunsheng Temple below Mount Wutai: a red brick terrace with a central stair, grey walls with three carved ogee arches between red columns hung with yellow couplets, and a broad grey tiled roof with a jar finial on the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a867c', trim: 'b8b2a4', roof: '6b6862', base: 'a9564a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'brick' },
  masses: [
    {
      of: { rect: [0,-1,20,12.4,0] },
      h: 2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a9564a' }
    },
    {
      of: { rect: [0,-2,16.4,8.6,0] },
      y: 2,
      h: 4.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.9, over: 1.7, lift: 0.7, gablet: 0.62, gableColor: '8a867c' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: '6d7466',
      faces: [
        [[-5.3,2.05,2.36],[-1.9,2.05,2.36],[-1.9,4.775,2.36],[-2.155,5.421,2.36],[-2.835,5.829000000000001,2.36],[-3.6,6.135000000000001,2.36],[-4.365,5.829000000000001,2.36],[-5.045,5.421,2.36],[-5.3,4.775,2.36]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1d1614',
      faces: [
        [[-4.8,2.05,2.42],[-2.4,2.05,2.42],[-2.4,4.65,2.42],[-2.58,5.106,2.42],[-3.06,5.394,2.42],[-3.6,5.61,2.42],[-4.14,5.394,2.42],[-4.62,5.106,2.42],[-4.8,4.65,2.42]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6d7466',
      faces: [
        [[-1.7,2.05,2.36],[1.7,2.05,2.36],[1.7,4.775,2.36],[1.445,5.421,2.36],[0.765,5.829000000000001,2.36],[0,6.135000000000001,2.36],[-0.765,5.829000000000001,2.36],[-1.445,5.421,2.36],[-1.7,4.775,2.36]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1d1614',
      faces: [
        [[-1.2,2.05,2.42],[1.2,2.05,2.42],[1.2,4.65,2.42],[1.02,5.106,2.42],[0.54,5.394,2.42],[0,5.61,2.42],[-0.54,5.394,2.42],[-1.02,5.106,2.42],[-1.2,4.65,2.42]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6d7466',
      faces: [
        [[1.9,2.05,2.36],[5.3,2.05,2.36],[5.3,4.775,2.36],[5.045,5.421,2.36],[4.365,5.829000000000001,2.36],[3.6,6.135000000000001,2.36],[2.835,5.829000000000001,2.36],[2.155,5.421,2.36],[1.9,4.775,2.36]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1d1614',
      faces: [
        [[2.4,2.05,2.42],[4.8,2.05,2.42],[4.8,4.65,2.42],[4.62,5.106,2.42],[4.14,5.394,2.42],[3.6,5.61,2.42],[3.06,5.394,2.42],[2.58,5.106,2.42],[2.4,4.65,2.42]]
      ],
      near: 1
    },
    { t: 'box', at: [-6.9,2.6,2.34], size: [1.9,2.2,0.08], color: '5a2f24', deg: 0, near: 1 },
    { t: 'box', at: [-6.9,3,2.4], size: [1.4,1.5,0.06], color: '241a16', deg: 0, near: 1 },
    { t: 'box', at: [6.9,2.6,2.34], size: [1.9,2.2,0.08], color: '5a2f24', deg: 0, near: 1 },
    { t: 'box', at: [6.9,3,2.4], size: [1.4,1.5,0.06], color: '241a16', deg: 0, near: 1 },
    { t: 'box', at: [-8,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [-5.4,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [-1.8,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [1.8,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [5.4,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [8,2,2.6], size: [0.36,4.1,0.36], color: 'a42c24', deg: 0 },
    { t: 'box', at: [-5.4,2.6,2.83], size: [0.3,2.8,0.05], color: 'd8a92c', deg: 0, near: 1 },
    { t: 'box', at: [-1.8,2.6,2.83], size: [0.3,2.8,0.05], color: 'd8a92c', deg: 0, near: 1 },
    { t: 'box', at: [1.8,2.6,2.83], size: [0.3,2.8,0.05], color: 'd8a92c', deg: 0, near: 1 },
    { t: 'box', at: [5.4,2.6,2.83], size: [0.3,2.8,0.05], color: 'd8a92c', deg: 0, near: 1 },
    { t: 'box', at: [0,6.18,2.42], size: [16.6,0.62,0.22], color: '5a6058', deg: 0 },
    { t: 'box', at: [0,6,2.44], size: [16.6,0.18,0.24], color: '968c6a', deg: 0 },
    { t: 'box', at: [-8,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-6.857,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-5.714,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-4.571,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-3.429,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-2.286,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [-1.143,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [0,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [1.143,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [2.286,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [3.429,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [4.571,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [5.714,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [6.857,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [8,6.3,2.64], size: [0.34,0.42,0.3], color: '968c6a', deg: 0, near: 2 },
    { t: 'box', at: [0,10.5,-2], size: [12.2,0.5225,0.45], color: '55534e', deg: 0 },
    { t: 'box', at: [-6.1,10.55,-2], size: [0.5225,0.9974999999999999,0.55], color: '55534e', deg: 0, near: 1 },
    { t: 'box', at: [-5.777,11.505,-2], size: [0.323,0.4275,0.4], color: '55534e', deg: 0, near: 1 },
    { t: 'box', at: [6.1,10.55,-2], size: [0.5225,0.9974999999999999,0.55], color: '55534e', deg: 0, near: 1 },
    { t: 'box', at: [5.777,11.505,-2], size: [0.323,0.4275,0.4], color: '55534e', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-2],
      layers: [[10.65,0.323],[11.1725,0.4275],[11.5525,0.17099999999999999],[11.885,0.266],[12.55,0.04]],
      color: '8a867c',
      n: 8,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 3.6, h: 2, n: 11, out: 0.34, color: 'b8b3a6' },
    { t: 'box', at: [-2,0,6.5], size: [0.45,1.3,3.2], color: 'b8b3a6', deg: 0 },
    { t: 'box', at: [2,0,6.5], size: [0.45,1.3,3.2], color: 'b8b3a6', deg: 0 },
    { t: 'box', at: [-9.3,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-8.525,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-7.75,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-6.975,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-6.2,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-5.425,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-4.65,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-3.875,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-3.1,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [3.1,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [3.875,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [4.65,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [5.425,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [6.2,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [6.975,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [7.75,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [8.525,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [9.3,2,5], size: [0.24,0.9,0.24], color: 'b8b3a6', deg: 0, near: 1 },
    { t: 'box', at: [-6,2.9,5], size: [7.4,0.18,0.28], color: 'b8b3a6', deg: 0 },
    { t: 'box', at: [6,2.9,5], size: [7.4,0.18,0.28], color: 'b8b3a6', deg: 0 },
    {
      t: 'turned',
      at: [0,11],
      layers: [[0,1],[0.5,0.6],[1,1.1],[1.9,1],[2.1,0.5],[2.8,0.55],[3,1],[3.3,0.3],[3.9,0.45],[4.1,0.8],[4.5,0.05]],
      color: '34352f',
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

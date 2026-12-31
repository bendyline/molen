// Puhua Temple: The main hall of Puhua Temple on Mount Wutai: a high stone terrace with a broad flight of steps, a five-bay front of carved and painted timber arches with red columns and lanterns, grey brick ends and a grey tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'puhua_temple',
  title: 'Puhua Temple',
  anchor: [113.5847886,38.9947478],
  heading: -2.409807,
  description: 'The main hall of Puhua Temple on Mount Wutai: a high stone terrace with a broad flight of steps, a five-bay front of carved and painted timber arches with red columns and lanterns, grey brick ends and a grey tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8f8c84', trim: 'b8b2a4', roof: '565a5e', base: 'a39f94', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,16.4,12.6,0] },
      h: 1.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a39f94' }
    },
    {
      of: { rect: [0,-1.2,15,8.6,0] },
      y: 1.8,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 1.6, lift: 0.7, gablet: 0.62, gableColor: '8f8c84' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a6472',
      faces: [
        [[-6.925,1.85,3.16],[-4.075,1.85,3.16],[-4.075,4.3812500000000005,3.16],[-4.289,4.922750000000001,3.16],[-4.859,5.26475,3.16],[-5.5,5.52125,3.16],[-6.141,5.26475,3.16],[-6.711,4.922750000000001,3.16],[-6.925,4.3812500000000005,3.16]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4c2620',
      faces: [
        [[-6.525,1.85,3.22],[-4.475,1.85,3.22],[-4.475,4.281250000000001,3.22],[-4.629,4.670750000000001,3.22],[-5.039,4.91675,3.22],[-5.5,5.101250000000001,3.22],[-5.961,4.91675,3.22],[-6.371,4.670750000000001,3.22],[-6.525,4.281250000000001,3.22]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a6472',
      faces: [
        [[-4.175,1.85,3.16],[-1.325,1.85,3.16],[-1.325,4.3812500000000005,3.16],[-1.539,4.922750000000001,3.16],[-2.109,5.26475,3.16],[-2.75,5.52125,3.16],[-3.391,5.26475,3.16],[-3.961,4.922750000000001,3.16],[-4.175,4.3812500000000005,3.16]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1f1614',
      faces: [
        [[-3.775,1.85,3.22],[-1.725,1.85,3.22],[-1.725,4.281250000000001,3.22],[-1.879,4.670750000000001,3.22],[-2.289,4.91675,3.22],[-2.75,5.101250000000001,3.22],[-3.211,4.91675,3.22],[-3.621,4.670750000000001,3.22],[-3.775,4.281250000000001,3.22]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a6472',
      faces: [
        [[-1.425,1.85,3.16],[1.425,1.85,3.16],[1.425,4.3812500000000005,3.16],[1.211,4.922750000000001,3.16],[0.641,5.26475,3.16],[0,5.52125,3.16],[-0.641,5.26475,3.16],[-1.211,4.922750000000001,3.16],[-1.425,4.3812500000000005,3.16]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1f1614',
      faces: [
        [[-1.025,1.85,3.22],[1.025,1.85,3.22],[1.025,4.281250000000001,3.22],[0.871,4.670750000000001,3.22],[0.461,4.91675,3.22],[0,5.101250000000001,3.22],[-0.461,4.91675,3.22],[-0.871,4.670750000000001,3.22],[-1.025,4.281250000000001,3.22]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a6472',
      faces: [
        [[1.325,1.85,3.16],[4.175,1.85,3.16],[4.175,4.3812500000000005,3.16],[3.961,4.922750000000001,3.16],[3.391,5.26475,3.16],[2.75,5.52125,3.16],[2.109,5.26475,3.16],[1.539,4.922750000000001,3.16],[1.325,4.3812500000000005,3.16]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1f1614',
      faces: [
        [[1.725,1.85,3.22],[3.775,1.85,3.22],[3.775,4.281250000000001,3.22],[3.621,4.670750000000001,3.22],[3.211,4.91675,3.22],[2.75,5.101250000000001,3.22],[2.289,4.91675,3.22],[1.879,4.670750000000001,3.22],[1.725,4.281250000000001,3.22]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3a6472',
      faces: [
        [[4.075,1.85,3.16],[6.925,1.85,3.16],[6.925,4.3812500000000005,3.16],[6.711,4.922750000000001,3.16],[6.141,5.26475,3.16],[5.5,5.52125,3.16],[4.859,5.26475,3.16],[4.289,4.922750000000001,3.16],[4.075,4.3812500000000005,3.16]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4c2620',
      faces: [
        [[4.475,1.85,3.22],[6.525,1.85,3.22],[6.525,4.281250000000001,3.22],[6.371,4.670750000000001,3.22],[5.961,4.91675,3.22],[5.5,5.101250000000001,3.22],[5.039,4.91675,3.22],[4.629,4.670750000000001,3.22],[4.475,4.281250000000001,3.22]]
      ],
      near: 1
    },
    { t: 'box', at: [-6.875,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [-4.125,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [-1.375,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [1.375,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [4.125,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [6.875,1.8,3.4], size: [0.34,3.9,0.34], color: '8a2f25', deg: 0 },
    { t: 'box', at: [-7.2,1.8,3.2], size: [0.9,4.6,0.5], color: '8f8c84', deg: 0 },
    { t: 'box', at: [7.2,1.8,3.2], size: [0.9,4.6,0.5], color: '8f8c84', deg: 0 },
    { t: 'box', at: [0,5.78,3.22], size: [13.9,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [0,5.6000000000000005,3.24], size: [13.9,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-6.65,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.542,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.433,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.325,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.217,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.108,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.108,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.217,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.325,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [4.433,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.542,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [6.65,5.9,3.44], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    {
      t: 'turned',
      at: [-2.75,4],
      layers: [[4.1,0.12],[4.239999999999999,0.34],[4.52,0.38],[4.779999999999999,0.3],[4.8999999999999995,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [2.75,4],
      layers: [[4.1,0.12],[4.239999999999999,0.34],[4.52,0.38],[4.779999999999999,0.3],[4.8999999999999995,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    { t: 'box', at: [0,9.799999999999999,-1.2], size: [11.4,0.55,0.45], color: '4b4f53', deg: 0 },
    { t: 'box', at: [-5.7,9.85,-1.2], size: [0.55,1.05,0.55], color: '4b4f53', deg: 0, near: 1 },
    { t: 'box', at: [-5.36,10.85,-1.2], size: [0.34,0.45,0.4], color: '4b4f53', deg: 0, near: 1 },
    { t: 'box', at: [5.7,9.85,-1.2], size: [0.55,1.05,0.55], color: '4b4f53', deg: 0, near: 1 },
    { t: 'box', at: [5.36,10.85,-1.2], size: [0.34,0.45,0.4], color: '4b4f53', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-1.2],
      layers: [[9.95,0.34],[10.5,0.45],[10.899999999999999,0.18],[11.25,0.28],[11.95,0.04]],
      color: '6b6a5a',
      n: 8,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 8, h: 1.8, n: 10, out: 0.34, color: 'a39f94' },
    { t: 'box', at: [-4.3,0,7.8], size: [0.5,1.1,3], color: 'a39f94', deg: 0 },
    { t: 'box', at: [4.3,0,7.8], size: [0.5,1.1,3], color: 'a39f94', deg: 0 }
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

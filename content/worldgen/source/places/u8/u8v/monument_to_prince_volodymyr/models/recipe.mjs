// Monument to Prince Volodymyr: Monument to Saint Volodymyr above the Dnipro: a dark bronze of the prince holding a tall cross on a grey octagonal pedestal with arched niches and gables, on a stepped base.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_to_prince_volodymyr',
  title: 'Monument to Prince Volodymyr',
  anchor: [30.5270444,50.4561524],
  heading: 0,
  description: 'Monument to Saint Volodymyr above the Dnipro: a dark bronze of the prince holding a tall cross on a grey octagonal pedestal with arched niches and gables, on a stepped base.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: 'a7a59e', trim: '6c6f6b', wall: '8d908c', roof: '6c6f6b' },
  mat: { trim: 'stone_granite', wall: 'stone_granite' },
  parts: [
    { t: 'box', at: [0,0,0], size: [13,0.32,13], color: 'a7a59e', slot: 'trim' },
    { t: 'box', at: [0,0.32,0], size: [11.8,0.32,11.8], color: 'a7a59e', slot: 'trim' },
    { t: 'box', at: [0,0.64,0], size: [10.6,0.32,10.6], color: 'a7a59e', slot: 'trim' },
    { t: 'box', at: [0,0.96,0], size: [9.4,0.32,9.4], color: 'a7a59e', slot: 'trim' },
    { t: 'turned', at: [0,0], layers: [[1.28,4.6],[2.2,4.6],[2.35,4.1],[2.7,4.1]], color: '6c6f6b', slot: 'trim', n: 8 },
    { t: 'turned', at: [0,0], layers: [[2.7,3.75],[9.1,3.55]], color: '8d908c', slot: 'trim', n: 8 },
    { t: 'turned', at: [0,0], layers: [[9.1,3.95],[9.45,3.95],[9.5,3.55]], color: '6c6f6b', slot: 'trim', n: 8 },
    {
      t: 'rods',
      lines: [
        [[-1.15,3.3,3.62],[-1.15,7.3,3.62],0.14],
        [[-1.15,7.3,3.62],[-0.82,8.1,3.62],0.14],
        [[-0.82,8.1,3.62],[0,8.45,3.62],0.14],
        [[0,8.45,3.62],[0.82,8.1,3.62],0.14],
        [[0.82,8.1,3.62],[1.15,7.3,3.62],0.14],
        [[1.15,7.3,3.62],[1.15,3.3,3.62],0.14]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'rods',
      lines: [[[-1.55,9.35,3.75],[0,10.6,3.6],0.2],[[0,10.6,3.6],[1.55,9.35,3.75],0.2]],
      color: '6c6f6b',
      near: 1
    },
    { t: 'sheet', near: 1, slot: 'trim', color: '8d908c', faces: [[[-1.5,9.4,3.6],[1.5,9.4,3.6],[0,10.55,3.45]]] },
    { t: 'box', at: [0,4.4,3.68], size: [1.7,2.6,0.12], color: '575a55', slot: 'trim', near: 1 },
    {
      t: 'rods',
      lines: [
        [[3.62,3.3,1.1500000000000001],[3.62,7.3,1.1500000000000001],0.14],
        [[3.62,7.3,1.1500000000000001],[3.62,8.1,0.8200000000000002],0.14],
        [[3.62,8.1,0.8200000000000002],[3.62,8.45,2.2166107064567093e-16],0.14],
        [[3.62,8.45,2.2166107064567093e-16],[3.62,8.1,-0.8199999999999997],0.14],
        [[3.62,8.1,-0.8199999999999997],[3.62,7.3,-1.1499999999999997],0.14],
        [[3.62,7.3,-1.1499999999999997],[3.62,3.3,-1.1499999999999997],0.14]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[3.75,9.35,1.5500000000000003],[3.6,10.6,2.2043642384652358e-16],0.2],
        [[3.6,10.6,2.2043642384652358e-16],[3.75,9.35,-1.5499999999999998],0.2]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '8d908c',
      faces: [[[3.6,9.4,1.5000000000000002],[3.6,9.4,-1.4999999999999998],[3.45,10.55,2.1125157285291844e-16]]]
    },
    { t: 'box', at: [3.68,4.4,2.25335011043113e-16], size: [0.12,2.6,1.7], color: '74777a', slot: 'trim', near: 1 },
    {
      t: 'rods',
      lines: [
        [[1.1500000000000004,3.3,-3.62],[1.1500000000000004,7.3,-3.62],0.14],
        [[1.1500000000000004,7.3,-3.62],[0.8200000000000004,8.1,-3.62],0.14],
        [[0.8200000000000004,8.1,-3.62],[4.4332214129134187e-16,8.45,-3.62],0.14],
        [[4.4332214129134187e-16,8.45,-3.62],[-0.8199999999999995,8.1,-3.62],0.14],
        [[-0.8199999999999995,8.1,-3.62],[-1.1499999999999995,7.3,-3.62],0.14],
        [[-1.1499999999999995,7.3,-3.62],[-1.1499999999999995,3.3,-3.62],0.14]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[1.5500000000000005,9.35,-3.75],[4.4087284769304716e-16,10.6,-3.6],0.2],
        [[4.4087284769304716e-16,10.6,-3.6],[-1.5499999999999996,9.35,-3.75],0.2]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '8d908c',
      faces: [[[1.5000000000000004,9.4,-3.6],[-1.4999999999999996,9.4,-3.6],[4.225031457058369e-16,10.55,-3.45]]]
    },
    { t: 'box', at: [4.50670022086226e-16,4.4,-3.68], size: [1.7,2.6,0.12], color: '74777a', slot: 'trim', near: 1 },
    {
      t: 'rods',
      lines: [
        [[-3.62,3.3,-1.1500000000000006],[-3.62,7.3,-1.1500000000000006],0.14],
        [[-3.62,7.3,-1.1500000000000006],[-3.62,8.1,-0.8200000000000006],0.14],
        [[-3.62,8.1,-0.8200000000000006],[-3.62,8.45,-6.649832119370128e-16],0.14],
        [[-3.62,8.45,-6.649832119370128e-16],[-3.62,8.1,0.8199999999999993],0.14],
        [[-3.62,8.1,0.8199999999999993],[-3.62,7.3,1.1499999999999992],0.14],
        [[-3.62,7.3,1.1499999999999992],[-3.62,3.3,1.1499999999999992],0.14]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-3.7499999999999996,9.35,-1.5500000000000007],[-3.6,10.6,-6.613092715395707e-16],0.2],
        [[-3.6,10.6,-6.613092715395707e-16],[-3.7500000000000004,9.35,1.5499999999999994],0.2]
      ],
      color: '6c6f6b',
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '8d908c',
      faces: [
        [[-3.5999999999999996,9.4,-1.5000000000000007],[-3.6000000000000005,9.4,1.4999999999999993],[-3.45,10.55,-6.337547185587553e-16]]
      ]
    },
    { t: 'box', at: [-3.68,4.4,-6.76005033129339e-16], size: [0.12,2.6,1.7], color: '74777a', slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[9.45,2.65],[12.4,2.45],[12.6,2.9],[12.9,2.9],[12.95,2.1],[13.5,1.9]],
      color: '8d908c',
      slot: 'trim',
      n: 8
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[13.5,1.45],[13.9,1.55],[14.1,1.15],[15,1.05],[15.2,1.45],[15.6,1.4],[15.7,0.95]],
      color: '6c6f6b',
      slot: 'trim',
      n: 16,
      near: 1
    },
    { t: 'turned', at: [0,0], layers: [[13.5,1.3],[15.7,1]], color: '6c6f6b', slot: 'trim', n: 8 },
    { t: 'turned', at: [1.15,0], layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]], color: '575f55', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [0.8131727983645296,0.8131727983645295],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [7.04171909509728e-17,1.15],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [-0.8131727983645295,0.8131727983645296],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [-1.15,1.408343819019456e-16],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [-0.8131727983645298,-0.8131727983645295],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [-2.112515728529184e-16,-1.15],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [0.8131727983645294,-0.8131727983645298],
      layers: [[14.3,0.04],[14.55,0.26],[14.9,0.05]],
      color: '575f55',
      slot: 'trim',
      near: 2
    },
    {
      t: 'statue',
      at: [0,0],
      y: 15.7,
      h: 4.6,
      pedestal: [0,0],
      deg: 90,
      color: '42554a',
      wear: 'robe',
      cape: true,
      hair: 'long',
      beard: true,
      detail: 3,
      arms: [[[0.18,0.63,0.02],[0.17,0.53,0.12],[0.17,0.5,0.14]],[[0.21,0.72,0.04],[0.24,0.84,0.13],[0.245,0.87,0.15]]],
      add: [
        { limb: [[-0.235,0,0.17,0.012],[-0.255,1.34,0.14,0.012]], k: 0.001, color: '34413a' },
        { limb: [[-0.37,1.21,0.143,0.012],[-0.135,1.21,0.143,0.012]], k: 0.001, color: '34413a' },
        { ball: [0.19,0.49,0.17], r: [0.05,0.04,0.05], k: 0.006, color: '42554a' },
        { ball: [0.19,0.525,0.17], r: 0.022, k: 0.004, color: '42554a' }
      ]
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

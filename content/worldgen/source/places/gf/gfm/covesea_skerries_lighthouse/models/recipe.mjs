// Covesea Skerries Lighthouse: White lighthouse of the 1840s on the Moray coast near Lossiemouth. A tapered round tower about 36 m high with an arcaded corbel and black lantern stands in a half-round court behind a low flat-roofed keepers’ house with tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'covesea_skerries_lighthouse',
  title: 'Covesea Skerries Lighthouse',
  anchor: [-3.3385939,57.7240859],
  heading: 48.013,
  description: 'White lighthouse of the 1840s on the Moray coast near Lossiemouth. A tapered round tower about 36 m high with an arcaded corbel and black lantern stands in a half-round court behind a low flat-roofed keepers’ house with tall chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.13,-7.11],[-13.28,7.35],[-11.13,7.35],[-11.19,12.67],[10.05,12.9],[10.11,7.59],[13.16,7.55],[13.31,-6.68],[5.51,-6.84],[5.55,-8.31],[4.89,-10.2],[3.57,-11.6],[1.95,-12.42],[-0.78,-12.72],[-2.67,-12.06],[-4.18,-10.85],[-5.11,-9.11],[-5.46,-7.28]]
    }
  ],
  parts: [],
  ground: {
    x: -17.5,
    z: -16.8,
    step: 6,
    nx: 7,
    h: [-2.4,-1.8,-1.1,-0.5,0.2,0.7,1.2,-2.3,-1.6,-0.9,-0.2,0.4,1,1.4,-2.1,-1.5,-0.8,-0.1,0.6,1.2,1.6,-1.9,-1.3,-0.6,0.1,0.8,1.4,1.9,-1.8,-1.2,-0.5,0.2,0.9,1.6,2.1,-1.7,-1.1,-0.3,0.4,1.1,1.7,2.3,-1.6,-1,-0.2,0.5,1.2,1.9,2.4]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'f1f0ec',
    wall2: 'eceae4',
    roof: 'a9aaa8',
    trim: 'dddcd6',
    base: 'c9c7c0',
    glass: '39434b',
    door: '5a6a58',
    gold: 'd3a13f',
    metal: '2c2f31'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_painted', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-13.1,-7.1],[-13.3,7.3],[-11.1,7.3],[-11.2,12.7],[10.1,12.9],[10.1,7.6],[13.2,7.5],[13.3,-6.7]] },
      h: 4.1,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.15, h: 0.46, surround: 'flat' },
      base: { h: 0.4 },
      cornice: 'simple',
      corniceColor: 'a9aaa8',
      roof: { type: 'flat', parapet: 0.7, coping: 'a7a9a8', color: '8d9092' }
    },
    {
      of: {
        ring: [[-5.5,-6.6],[-5.5,-7.3],[-5.1,-9.1],[-4.2,-10.8],[-2.7,-12.1],[-0.8,-12.7],[1.9,-12.4],[3.6,-11.6],[4.9,-10.2],[5.5,-8.3],[5.5,-6.4]]
      },
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2, coping: 'a7a9a8', color: 'a9aaa8' }
    },
    { of: { circle: [0,-7.2,3.55] }, y: 29.6, h: 1, hidden: true },
    {
      of: { rect: [-0.6,11.2,7,4.6,0.5] },
      h: 4.9,
      floors: 1,
      face: { style: 'georgian', bay: 2.4, w: 1.1, h: 0.44 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: 'd3a13f', color: '8d9092' }
    },
    { of: { circle: [0,-7.2,3.3,16] }, y: 26.4, h: 2.2, hidden: true },
    { of: 'plan', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,-7.2],
      layers: [[-1,4.1],[1,4.1],[1.1,3.85],[10,3.42],[19,3],[26.2,2.75],[26.3,2.9],[26.6,2.9],[26.7,2.75],[27,2.75],[28.6,3.35],[28.7,3.5],[29.1,3.5]]
    },
    {
      t: 'turned',
      at: [0,-7.2],
      layers: [[29.05,3.56],[29.45,3.56],[29.5,3.62],[29.7,3.62]],
      slot: 'trim',
      color: 'd3a13f'
    },
    { t: 'balustrade', mass: 2, edges: 'all', kind: 1, y: 0, d: -0.12, color: 'e8e6df' },
    { t: 'turned', at: [0,-7.2], layers: [[29.6,2.1],[31,2.1],[31.1,2.2],[31.3,2.2]], color: '2c2f31', slot: 'roof' },
    { t: 'turned', at: [0,-7.2], layers: [[31.099999999999998,2.028],[31.5,2.028]], color: '2c2f31' },
    {
      t: 'turned',
      at: [0,-7.2],
      layers: [[31.48,1.8719999999999999],[33.7,1.8719999999999999]],
      slot: 'glass',
      color: '5b727c'
    },
    {
      t: 'rods',
      color: '2c2f31',
      lines: [
        [[1.95,31.5,-7.2],[1.95,33.7,-7.2],0.05],
        [[1.38,31.5,-5.82],[1.38,33.7,-5.82],0.05],
        [[0,31.5,-5.25],[0,33.7,-5.25],0.05],
        [[-1.38,31.5,-5.82],[-1.38,33.7,-5.82],0.05],
        [[-1.95,31.5,-7.2],[-1.95,33.7,-7.2],0.05],
        [[-1.38,31.5,-8.58],[-1.38,33.7,-8.58],0.05],
        [[0,31.5,-9.15],[0,33.7,-9.15],0.05],
        [[1.38,31.5,-8.58],[1.38,33.7,-8.58],0.05]
      ]
    },
    {
      t: 'turned',
      at: [0,-7.2],
      layers: [[33.68,2.262],[33.88,2.262],[34.555,1.677],[35.220000000000006,0.819],[35.6,0.312],[35.65,0.39],[36,0.351],[36.15,0.04]],
      slot: 'roof',
      color: '2c2f31'
    },
    { t: 'rods', color: '2c2f31', lines: [[[0,35.6,-7.2],[0,37.300000000000004,-7.2],0.04]] },
    {
      t: 'arcade',
      mass: 4,
      edges: 'all',
      depth: 0,
      thick: 0.14,
      y: 0,
      h: 2.15,
      n: 1,
      w: 0.62,
      open: 1.75,
      head: 'pointed',
      roof: 0,
      color: 'f1f0ec'
    },
    { t: 'box', at: [0,9,-3.83], size: [0.6,1.2,0.3], deg: 0, slot: 'glass', color: '39434b' },
    { t: 'box', at: [0,17,-4.21], size: [0.6,1.2,0.3], deg: 0, slot: 'glass', color: '39434b' },
    { t: 'box', at: [0,6,-10.72], size: [0.6,1.2,0.3], deg: 0, slot: 'glass', color: '39434b' },
    { t: 'box', at: [0,14,-10.34], size: [0.6,1.2,0.3], deg: 0, slot: 'glass', color: '39434b' },
    { t: 'box', at: [0,22,-9.96], size: [0.6,1.2,0.3], deg: 0, slot: 'glass', color: '39434b' },
    { t: 'box', at: [3.23,12,-7.2], size: [0.6,1.2,0.3], deg: 90, slot: 'glass', color: '39434b' },
    { t: 'box', at: [-2.95,18,-7.2], size: [0.6,1.2,0.3], deg: 90, slot: 'glass', color: '39434b' },
    {
      t: 'chimneys',
      from: 4,
      pots: 1,
      potColor: 'd3a13f',
      trim: 'dddcd6',
      color: 'f1f0ec',
      at: [[-8.6,8.4,7.4,0.75,0.75],[-7.4,8.4,7.4,0.75,0.75],[-2.4,5.6,7.6,0.75,0.75],[-1.3,5.6,7.6,0.75,0.75],[-0.2,5.6,7.6,0.75,0.75],[0.9,5.6,7.6,0.75,0.75],[7.2,8.4,7.4,0.75,0.75],[8.4,8.4,7.4,0.75,0.75]]
    },
    { t: 'door', mass: 3, edge: 0, w: 1.2, h: 2.4, surround: 'flat' },
    { t: 'bands', mass: 0, ys: [3.72], h: 0.2, out: 0.05, color: 'd3a13f' }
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

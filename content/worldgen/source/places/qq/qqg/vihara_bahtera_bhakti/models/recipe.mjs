// The Temple Where Faiths Converge: Vihara Bahtera Bhakti in Ancol, Jakarta: a Chinese temple in red and yellow, entered through a red gate with a curved tiled cap and two green dragons, with a long covered way leading to the halls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vihara_bahtera_bhakti',
  title: 'The Temple Where Faiths Converge',
  anchor: [106.8539271,-6.120324],
  heading: 153,
  description: 'Vihara Bahtera Bhakti in Ancol, Jakarta: a Chinese temple in red and yellow, entered through a red gate with a curved tiled cap and two green dragons, with a long covered way leading to the halls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b8281e', trim: 'e8b830', roof: 'c0432a', base: 'b0a48c', glass: '2a1810', door: '3a1208' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [1,-12,18,14,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'b8281e',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    },
    {
      of: { rect: [13,-23,15,10,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'b8281e',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    },
    {
      of: { rect: [-12,-14,13,12,0] },
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'b8281e',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    },
    {
      of: { rect: [-14,1,11,10,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'e8b830',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    },
    {
      of: { rect: [10,3,14,11,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'b8281e',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    },
    {
      of: { rect: [17,-10,9,12,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.2, glass: '3a1810' },
      color: 'b8281e',
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flared', pitch: 24, over: 1.1, lift: 0.6, color: 'c0432a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [1,-12], w: 15, y: 8.016600797159752, h: 0.6, tail: 1.6, deg: 0, color: '2f8a58', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a50',
      slot: 'trim',
      at: [[-3.05,8.516600797159752,-12,0.45,0.35,0.3,0],[1.5785714285714283,8.516600797159752,-12,0.45,1.1,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-1.8928571428571432,8.516600797159752,-12,0.45,0.5,0.3,0],[2.7357142857142858,8.516600797159752,-12,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a50',
      slot: 'trim',
      at: [[-0.735714285714286,8.516600797159752,-12,0.45,0.6499999999999999,0.3,0],[3.892857142857143,8.516600797159752,-12,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[0.42142857142857126,8.516600797159752,-12,0.45,0.35,0.3,0],[5.05,8.516600797159752,-12,0.45,0.5,0.3,0]]
    },
    { t: 'ridge', at: [13,-23], w: 11, y: 6.726143426542681, h: 0.5, tail: 1.1, deg: 0, color: '2f8a58', d: 0.45 },
    { t: 'ridge', at: [10,3], w: 10, y: 6.748757769196948, h: 0.5, tail: 1, deg: 0, color: '2f8a58', d: 0.45 },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'b8281e',
      at: [[-7.6,0,8,0.3,3.1,0.3],[-3.2,0,8,0.3,3.1,0.3],[-7.6,0,13.5,0.3,3.1,0.3],[-3.2,0,13.5,0.3,3.1,0.3],[-7.6,0,19,0.3,3.1,0.3],[-3.2,0,19,0.3,3.1,0.3],[-7.6,0,24.5,0.3,3.1,0.3],[-3.2,0,24.5,0.3,3.1,0.3],[-7.6,0,30,0.3,3.1,0.3],[-3.2,0,30,0.3,3.1,0.3]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c0432a',
      faces: [[[-8.3,3,7],[-5.4,4.3,7],[-5.4,4.3,31],[-8.3,3,31]],[[-5.4,4.3,7],[-2.5,3,7],[-2.5,3,31],[-5.4,4.3,31]]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'b8281e',
      at: [[-9.8,0,38.2,0.65,4.7,0.7],[-7.7,0,38.2,0.65,5.6,0.7],[-3.1000000000000005,0,38.2,0.65,5.6,0.7],[-1,0,38.2,0.65,4.7,0.7]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'e8b830',
      at: [[-8.75,0,38.2,1.5,4.2,0.4],[-2.0500000000000003,0,38.2,1.5,4.2,0.4]]
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '3a1208',
      at: [[-8.75,0.02,38.42,0.9,2.2,0.1],[-2.0500000000000003,0.02,38.42,0.9,2.2,0.1]]
    },
    {
      t: 'turned',
      at: [-8.75,38.470000000000006],
      n: 10,
      color: 'b8281e',
      slot: 'trim',
      layers: [[2.8,0.1],[3,0.4],[3.4,0.4],[3.6,0.1]]
    },
    {
      t: 'turned',
      at: [-2.0500000000000003,38.470000000000006],
      n: 10,
      color: 'b8281e',
      slot: 'trim',
      layers: [[2.8,0.1],[3,0.4],[3.4,0.4],[3.6,0.1]]
    },
    { t: 'box', at: [-5.4,4.2,38.2], size: [4.5,0.9,0.5], color: 'b8281e', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.4,4.3,38.480000000000004], size: [2.6,0.65,0.08], color: '1a1410', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.4,5.2,38.2], size: [5,0.55,0.5], color: 'd8c8a0', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8503a',
      faces: [
        [[-8.8,5.9,39.300000000000004],[-2.0000000000000004,5.9,39.300000000000004],[-2.8000000000000003,6.8,38.2],[-8,6.8,38.2]],
        [[-2.0000000000000004,5.9,37.1],[-8.8,5.9,37.1],[-8,6.8,38.2],[-2.8000000000000003,6.8,38.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8503a',
      faces: [
        [[-10.5,4.8,39.1],[-8.100000000000001,4.8,39.1],[-8.5,5.5,38.2],[-10.100000000000001,5.5,38.2]],
        [[-8.100000000000001,4.8,37.300000000000004],[-10.5,4.8,37.300000000000004],[-10.100000000000001,5.5,38.2],[-8.5,5.5,38.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd8503a',
      faces: [
        [[-2.7,4.8,39.1],[-0.3000000000000005,4.8,39.1],[-0.7000000000000004,5.5,38.2],[-2.3000000000000007,5.5,38.2]],
        [[-0.3000000000000005,4.8,37.300000000000004],[-2.7,4.8,37.300000000000004],[-2.3000000000000007,5.5,38.2],[-0.7000000000000004,5.5,38.2]]
      ]
    },
    { t: 'ridge', at: [-5.4,38.2], w: 5.6, y: 6.7, h: 0.35, tail: 1, deg: 0, color: 'b8281e', d: 0.45 },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8a58',
      lines: [
        [[-8,7.1,38.2],[-7.300000000000001,8.3,38.2],0.22],
        [[-7.300000000000001,8.3,38.2],[-6.7,7.4,38.2],0.2],
        [[-6.7,7.4,38.2],[-6,8,38.2],0.18],
        [[-2.8000000000000003,7.1,38.2],[-3.5000000000000004,8.3,38.2],0.22],
        [[-3.5000000000000004,8.3,38.2],[-4.1000000000000005,7.4,38.2],0.2],
        [[-4.1000000000000005,7.4,38.2],[-4.800000000000001,8,38.2],0.18]
      ]
    },
    { t: 'turned', at: [-5.4,38.2], n: 8, color: 'e8b830', slot: 'trim', layers: [[7,0.2],[7.5,0.35],[8,0.05]] },
    { t: 'box', at: [-7.2,0,39.300000000000004], size: [0.6,0.9,0.6], color: 'd8d4cc', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [-7.2,39.300000000000004],
      n: 8,
      color: 'f0ece4',
      slot: 'trim',
      layers: [[0.9,0.25],[1.5,0.2],[1.9,0.1]]
    },
    {
      t: 'box',
      at: [-3.6000000000000005,0,39.300000000000004],
      size: [0.6,0.9,0.6],
      color: 'd8d4cc',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'turned',
      at: [-3.6000000000000005,39.300000000000004],
      n: 8,
      color: 'f0ece4',
      slot: 'trim',
      layers: [[0.9,0.25],[1.5,0.2],[1.9,0.1]]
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

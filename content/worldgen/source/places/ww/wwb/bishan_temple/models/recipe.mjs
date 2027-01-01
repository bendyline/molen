// Bishan Temple: Bishan Temple on Mount Wutai: the ordination-platform hall with a weathered timber front, red brick ends, painted brackets, a blue and gold name board and a grey tiled roof, and before it the tall three-bay painted memorial gateway with tiered little roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bishan_temple',
  title: 'Bishan Temple',
  anchor: [113.6001451,39.022833],
  heading: 333,
  description: 'Bishan Temple on Mount Wutai: the ordination-platform hall with a weathered timber front, red brick ends, painted brackets, a blue and gold name board and a grey tiled roof, and before it the tall three-bay painted memorial gateway with tiered little roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a04a3c', trim: 'b8b2a4', roof: '5f6263', base: 'a8a49a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,20.4,13.4,0] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a8a49a' }
    },
    {
      of: { rect: [0,-0.8,17,9.4,0] },
      y: 1.2,
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3.4, w: 2.7, h: 0.75, sillAt: 0.03, frame: '6e625a', trim: '6e625a', glass: '2a2a24' }
      },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 1.9, lift: 0.9 }
    },
    {
      of: { rect: [0,14.5,5.6,1.3,0] },
      y: 7.6,
      h: 0.55,
      floors: 1,
      face: 'blank',
      color: '33606a',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 1.6, over: 0.85, lift: 0.55, gableColor: '33606a' }
    },
    {
      of: { rect: [-4.9,14.5,3.6,1.3,0] },
      y: 6,
      h: 0.55,
      floors: 1,
      face: 'blank',
      color: '33606a',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 1.2, over: 0.85, lift: 0.55, gableColor: '33606a' }
    },
    {
      of: { rect: [4.9,14.5,3.6,1.3,0] },
      y: 6,
      h: 0.55,
      floors: 1,
      face: 'blank',
      color: '33606a',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 1.2, over: 0.85, lift: 0.55, gableColor: '33606a' }
    }
  ],
  parts: [
    { t: 'box', at: [-8.5,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [-5.1,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [-1.7,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [1.7,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [5.1,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [8.5,1.2,4.05], size: [0.42,4,0.42], color: '6e625a', deg: 0 },
    { t: 'box', at: [-7.6,1.2,4.02], size: [1.9,4,0.22], color: 'a04a3c', deg: 0 },
    { t: 'box', at: [7.6,1.2,4.02], size: [1.9,4,0.22], color: 'a04a3c', deg: 0 },
    { t: 'box', at: [0,5.38,4.02], size: [17.2,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [0,5.2,4.04], size: [17.2,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-8.3,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-7.114,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.929,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.743,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.557,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.371,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.186,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.186,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.371,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.557,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [4.743,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.929,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [7.114,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [8.3,5.5,4.24], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,4.3,4.6], size: [2.6,2,0.14], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [0,4.45,4.7], size: [2.3,1.7,0.08], color: '22457e', deg: 0, near: 1 },
    { t: 'box', at: [-0.5,4.75,4.76], size: [0.6,0.55,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [0.5,4.75,4.76], size: [0.6,0.55,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [-0.5,5.55,4.76], size: [0.6,0.55,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [0.5,5.55,4.76], size: [0.6,0.55,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [0,10.049999999999999,-0.8], size: [11.2,0.55,0.45], color: '55595a', deg: 0 },
    { t: 'box', at: [-5.6,10.1,-0.8], size: [0.55,1.05,0.55], color: '55595a', deg: 0, near: 1 },
    { t: 'box', at: [-5.26,11.1,-0.8], size: [0.34,0.45,0.4], color: '55595a', deg: 0, near: 1 },
    { t: 'box', at: [5.6,10.1,-0.8], size: [0.55,1.05,0.55], color: '55595a', deg: 0, near: 1 },
    { t: 'box', at: [5.26,11.1,-0.8], size: [0.34,0.45,0.4], color: '55595a', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 8, h: 1.2, n: 7, out: 0.34, color: 'a8a49a' },
    { t: 'box', at: [-6.6,0,14.5], size: [0.45,5.3,0.45], color: '8a8a84', deg: 0 },
    { t: 'box', at: [-3,0,14.5], size: [0.45,5.3,0.45], color: '8a8a84', deg: 0 },
    { t: 'box', at: [3,0,14.5], size: [0.45,5.3,0.45], color: '8a8a84', deg: 0 },
    { t: 'box', at: [6.6,0,14.5], size: [0.45,5.3,0.45], color: '8a8a84', deg: 0 },
    { t: 'box', at: [-3,5.3,14.5], size: [0.36,2.3,0.36], color: '33606a', deg: 0, near: 1 },
    { t: 'box', at: [3,5.3,14.5], size: [0.36,2.3,0.36], color: '33606a', deg: 0, near: 1 },
    { t: 'box', at: [-3,0,14.5], size: [0.9,1.1,1.3], color: 'a8a49a', deg: 0, near: 1 },
    { t: 'box', at: [3,0,14.5], size: [0.9,1.1,1.3], color: 'a8a49a', deg: 0, near: 1 },
    { t: 'box', at: [0,5,14.5], size: [5.6,0.55,0.4], color: '33606a', deg: 0 },
    { t: 'box', at: [0,6.9,14.5], size: [5.6,0.7,0.4], color: '33606a', deg: 0 },
    { t: 'box', at: [0,4.55,14.5], size: [5.6,0.3,0.34], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-4.9,4.4,14.5], size: [3.5,0.5,0.36], color: '33606a', deg: 0 },
    { t: 'box', at: [-4.9,5.3,14.5], size: [3.5,0.7,0.4], color: '4c4636', deg: 0 },
    { t: 'box', at: [4.9,4.4,14.5], size: [3.5,0.5,0.36], color: '33606a', deg: 0 },
    { t: 'box', at: [4.9,5.3,14.5], size: [3.5,0.7,0.4], color: '4c4636', deg: 0 },
    { t: 'box', at: [0,5.55,14.52], size: [1.9,1.5,0.44], color: '23427a', deg: 0, near: 1 },
    { t: 'box', at: [0,5.8,14.76], size: [1.2,1,0.04], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [-0.9,5.7,14.5], size: [1.3,1,0.3], color: '7a6a44', deg: 0, near: 1 },
    { t: 'box', at: [0.9,5.7,14.5], size: [1.3,1,0.3], color: '7a6a44', deg: 0, near: 1 },
    { t: 'box', at: [0,9.549999999999999,14.5], size: [4.2,0.33,0.45], color: '45484a', deg: 0 },
    { t: 'box', at: [-2.1,9.6,14.5], size: [0.33,0.63,0.55], color: '45484a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-1.896,10.239999999999998,14.5],
      size: [0.20400000000000001,0.27,0.4],
      color: '45484a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.1,9.6,14.5], size: [0.33,0.63,0.55], color: '45484a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [1.896,10.239999999999998,14.5],
      size: [0.20400000000000001,0.27,0.4],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-4.9,7.449999999999999,14.5],
      size: [2.6,0.24750000000000003,0.45],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-6.2,7.5,14.5],
      size: [0.24750000000000003,0.47250000000000003,0.55],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-6.047,8.004999999999999,14.5],
      size: [0.15300000000000002,0.2025,0.4],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-3.6,7.5,14.5],
      size: [0.24750000000000003,0.47250000000000003,0.55],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-3.753,8.004999999999999,14.5],
      size: [0.15300000000000002,0.2025,0.4],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [4.9,7.449999999999999,14.5],
      size: [2.6,0.24750000000000003,0.45],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [3.6,7.5,14.5],
      size: [0.24750000000000003,0.47250000000000003,0.55],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [3.753,8.004999999999999,14.5],
      size: [0.15300000000000002,0.2025,0.4],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.2,7.5,14.5],
      size: [0.24750000000000003,0.47250000000000003,0.55],
      color: '45484a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.047,8.004999999999999,14.5],
      size: [0.15300000000000002,0.2025,0.4],
      color: '45484a',
      deg: 0,
      near: 1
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

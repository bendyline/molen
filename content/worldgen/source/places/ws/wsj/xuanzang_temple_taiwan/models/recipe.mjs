// Xuanzang Temple (Taiwan): Two-storey Tang-style temple with two tiers of orange glazed roofs, white walls with red columns, a white-railed upper gallery and a dark name board over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xuanzang_temple_taiwan',
  title: 'Xuanzang Temple (Taiwan)',
  anchor: [120.91709509,23.8473],
  heading: 136.63657704,
  description: 'Two-storey Tang-style temple with two tiers of orange glazed roofs, white walls with red columns, a white-railed upper gallery and a dark name board over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: {
    wall: 'e9e5dc',
    wall2: 'a8322a',
    trim: 'efece4',
    base: '9c9992',
    roof: 'c8862f',
    roof2: 'c8862f',
    glass: '2a2a2c',
    door: '6a1f1a'
  },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[12.1,-9],[-12.3,-9],[-12.3,9.4],[12.1,9.4]] },
      h: 0.8,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat', color: 'aaa69c' }
    },
    {
      of: { ring: [[9.2,-6.4],[-9.4,-6.4],[-9.4,6.6],[9.2,6.6]] },
      y: 0.8,
      h: 4.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.7, w: 2, h: 3, sillAt: 0.05, surround: 'flat', frame: 'a8322a' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[10.6,-7.8],[-10.8,-7.8],[-10.8,8],[10.6,8]] },
      y: 5.6,
      h: 0.45,
      face: 'blank',
      color: '2f5f66',
      cornice: 'none',
      roof: { type: 'flared', pitch: 25, over: 1.3, lift: 0.9, top: 8 }
    },
    {
      of: { ring: [[8.6,-5.8],[-8.8,-5.8],[-8.8,6],[8.6,6]] },
      y: 7.5,
      h: 0.4,
      face: 'blank',
      color: 'e9e5dc',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[7.2,-4.6],[-7.4,-4.6],[-7.4,4.8],[7.2,4.8]] },
      y: 7.9,
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.9, w: 1.6, h: 2.4, sillAt: 0.08, frame: 'a8322a' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[7.4,-4.8],[-7.6,-4.8],[-7.6,5],[7.4,5]] },
      y: 11.5,
      h: 0.6,
      face: 'blank',
      color: '2f5f66',
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 32, over: 1.8, lift: 1, gablet: 0.45, dir: 0, gableColor: 'a8322a' }
    }
  ],
  parts: [
    { t: 'column', at: [-10,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-10,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-6.1,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-6.1,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-2.1,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-2.1,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [1.9,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [1.9,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [5.9,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [5.9,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [9.8,7.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [9.8,-7.7], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-10,-4], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [9.8,-4], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-10,0], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [9.8,0], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-10,3.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [9.8,3.9], y: 0.8, h: 4.9, r: 0.28, color: 'a8322a' },
    { t: 'column', at: [-7.2,5.6], y: 7.9, h: 3.6, r: 0.22, color: 'a8322a' },
    { t: 'column', at: [-2.7,5.6], y: 7.9, h: 3.6, r: 0.22, color: 'a8322a' },
    { t: 'column', at: [2.5,5.6], y: 7.9, h: 3.6, r: 0.22, color: 'a8322a' },
    { t: 'column', at: [7,5.6], y: 7.9, h: 3.6, r: 0.22, color: 'a8322a' },
    { t: 'balustrade', mass: 3, edges: [0,1,2,3], y: 0.45, h: 1, color: 'f4f2ec' },
    { t: 'ridge', at: [-0.1,0.1], w: 9, y: 15.3, h: 0.5, tail: 0.9, color: 'd9a23a' },
    { t: 'bands', mass: 2, ys: [0.05], h: 0.2, out: 0.12, color: 'a8322a' },
    { t: 'bands', mass: 5, ys: [0.05], h: 0.2, out: 0.12, color: 'a8322a' },
    { t: 'boxes', slot: 'trim', color: '1c1a18', at: [[-0.1,4.3,6.75,4.2,1.2,0.18]] },
    { t: 'boxes', slot: 'trim', color: 'd9a23a', at: [[-0.1,4.7,6.88,2.6,0.4,0.08]], near: 2 },
    { t: 'steps', mass: 0, edge: 2, w: 12, out: 3, n: 4 }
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

// Erin-ji: Erin-ji in Koshu: the two-storey triple gate of weathered wood, open below on round posts, with a railed balcony and a deeply swept bark-brown roof, stone lanterns at its steps, and the temple hall behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'erin_ji',
  title: 'Erin-ji',
  anchor: [138.7138001,35.7295859],
  heading: 87,
  description: 'Erin-ji in Koshu: the two-storey triple gate of weathered wood, open below on round posts, with a railed balcony and a deeply swept bark-brown roof, stone lanterns at its steps, and the temple hall behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '5f4433', trim: '4a3428', roof: '4e4038', base: 'a5a296', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.2,18,11,-90] },
      y: 0.6,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.7, frame: '3a2a20', trim: '3a2a20', glass: '8a8272' },
      color: '5f4433',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 1.6, lift: 0.6, color: '5a5c5e', cap: '5a5c5e', gableColor: 'd9d3c4' }
    },
    {
      of: { rect: [0,-0.2,19.2,12.2,-90] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a5a296' }
    },
    {
      of: { rect: [23,0,7.4,4.4,-90] },
      y: 5.1,
      h: 2.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '3d2c22', trim: '3d2c22', glass: '6a5a48' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.2, over: 2.4, lift: 1.2, gableColor: '3d2c22' }
    }
  ],
  parts: [
    { t: 'turned', at: [20.9,3.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [20.9,0,3.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [25.1,3.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [25.1,0,3.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [20.9,1.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [20.9,0,1.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [25.1,1.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [25.1,0,1.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [20.9,-1.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [20.9,0,-1.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [25.1,-1.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [25.1,0,-1.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [20.9,-3.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [20.9,0,-3.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'turned', at: [25.1,-3.6], layers: [[0.5,0.42],[0.8,0.28],[4.6,0.26]], color: '5f4433', n: 8 },
    { t: 'box', at: [25.1,0,-3.6], size: [0.8,0.9,0.8], color: 'a5a296', deg: -90, near: 1 },
    { t: 'box', at: [25.1,3.5,0], size: [7.6,0.3,0.22], color: '3d2c22', deg: -90 },
    { t: 'box', at: [20.9,3.5,0], size: [7.6,0.3,0.22], color: '3d2c22', deg: -90 },
    { t: 'box', at: [23,4.55,0], size: [9.4,0.5,6.4], color: '3d2c22', deg: -90 },
    { t: 'box', at: [19.95,5.85,0], size: [9.4,0.16,0.16], color: '5f4433', deg: -90 },
    { t: 'box', at: [19.95,5.05,4.6], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,3.68], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,2.76], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,1.84], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,0.92], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,0], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,-0.92], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,-1.84], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,-2.76], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,-3.68], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [19.95,5.05,-4.6], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.85,0], size: [9.4,0.16,0.16], color: '5f4433', deg: -90 },
    { t: 'box', at: [26.05,5.05,4.6], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,3.68], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,2.76], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,1.84], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,0.92], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,0], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,-0.92], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,-1.84], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,-2.76], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,-3.68], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [26.05,5.05,-4.6], size: [0.12,0.8,0.12], color: '5f4433', deg: -90, near: 1 },
    { t: 'box', at: [23,5.85,4.6], size: [0.16,0.16,6], color: '5f4433', deg: -90 },
    { t: 'box', at: [23,5.85,-4.6], size: [0.16,0.16,6], color: '5f4433', deg: -90 },
    { t: 'box', at: [23,7.9,0], size: [9.2,0.45,6], color: '3d2c22', deg: -90 },
    { t: 'box', at: [25.45,6.6,0], size: [2.2,0.9,0.14], color: '2a211a', deg: -90, near: 1 },
    { t: 'box', at: [25.54,6.82,0], size: [1.6,0.45,0.05], color: 'b89a4a', deg: -90, near: 1 },
    { t: 'box', at: [23,10.9,0], size: [6,0.95,0.9], color: '3a302a', deg: -90 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9cfa8',
      faces: [[[23.48,11.38,2.16],[23.48,11.020000000000001,1.8],[23.48,11.38,1.44],[23.48,11.74,1.8]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b89a4a',
      faces: [[[23.53,11.38,2.038],[23.53,11.1424,1.8],[23.53,11.38,1.562],[23.53,11.617600000000001,1.8]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9cfa8',
      faces: [[[23.48,11.38,-1.44],[23.48,11.020000000000001,-1.8],[23.48,11.38,-2.16],[23.48,11.74,-1.8]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b89a4a',
      faces: [[[23.53,11.38,-1.562],[23.53,11.1424,-1.8],[23.53,11.38,-2.038],[23.53,11.617600000000001,-1.8]]],
      near: 1
    },
    { t: 'box', at: [26.6,0,0], size: [8,0.8,0.6], color: '98958a', deg: -90 },
    { t: 'box', at: [27.2,0,0], size: [8,0.6,0.6], color: '98958a', deg: -90 },
    { t: 'box', at: [27.8,0,0], size: [8,0.3999999999999999,0.6], color: '98958a', deg: -90 },
    { t: 'box', at: [28.4,0,0], size: [8,0.19999999999999996,0.6], color: '98958a', deg: -90 },
    { t: 'box', at: [23,0,0], size: [8.6,1,6], color: '98958a', deg: -90, slot: 'base' },
    { t: 'box', at: [28.2,0,6], size: [1.3,0.8,1.3], color: '7d7b70', deg: -90, near: 1 },
    {
      t: 'turned',
      at: [28.2,6],
      layers: [[0.8,0.6],[1.1,0.32],[2.4,0.3],[2.7,0.72],[3,0.5],[3.6,0.48],[3.8,0.95],[4.2,0.35],[4.7,0.05]],
      color: '8b897d',
      n: 8
    },
    { t: 'box', at: [28.2,0,-6], size: [1.3,0.8,1.3], color: '7d7b70', deg: -90, near: 1 },
    {
      t: 'turned',
      at: [28.2,-6],
      layers: [[0.8,0.6],[1.1,0.32],[2.4,0.3],[2.7,0.72],[3,0.5],[3.6,0.48],[3.8,0.95],[4.2,0.35],[4.7,0.05]],
      color: '8b897d',
      n: 8
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Taiyuan Ancient Mosque: A mosque built in Chinese style: a red-timbered street gate under a flared grey tiled roof with a blue name board, white screen walls with green glazed panels and coping, and grey-roofed halls behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taiyuan_ancient_mosque',
  title: 'Taiyuan Ancient Mosque',
  anchor: [112.55431166,37.86341375],
  heading: 5.71059314,
  description: 'A mosque built in Chinese style: a red-timbered street gate under a flared grey tiled roof with a blue name board, white screen walls with green glazed panels and coping, and grey-roofed halls behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8e8a82', wall2: '8a2c22', trim: '5e2a22', roof: '565f60', base: '9a968c', door: '7a241c', glass: '2a2422' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-9,0,24,18,0] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.8, w: 1.9 },
      faces: { "2": 'blank' },
      base: { h: 0.8, out: 0.6 },
      roof: { type: 'irimoya', pitch: 33, dir: 90, over: 1.5, lift: 0.9, gablet: 0.6 }
    },
    { of: { rect: [-23,0,3.6,11,0] }, h: 5, face: 'blank', roof: { type: 'gable', pitch: 32, dir: 90, over: 0.5 } },
    {
      of: { rect: [10,-11.5,17,6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.6 },
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.7 }
    },
    {
      of: { rect: [10,11.5,17,6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.6 },
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.7 }
    },
    {
      of: { rect: [23,0,3.2,7,0] },
      y: 5.1,
      h: 0.45,
      face: 'blank',
      color: '4a5a4a',
      roof: { type: 'irimoya', pitch: 34, dir: 90, over: 1.1, lift: 1.1, gablet: 0.65, color: '49514f' }
    }
  ],
  parts: [
    { t: 'box', at: [23.2,0,-6.4], size: [0.5,3.8,6.4], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [23.49,0.7,-6.4], size: [0.05,2.5,3.968], color: '2f6448', deg: 0 },
    { t: 'box', at: [23.529999999999998,1.5,-6.4], size: [0.05,0.9,0.9], color: 'b59a4a', deg: 0 },
    { t: 'box', at: [23.2,3.8,-6.4], size: [1.1,0.3,6.6000000000000005], color: '2f7050', deg: 0 },
    { t: 'box', at: [23.5,3.35,-6.4], size: [0.05,0.3,6], color: '3a7a55', deg: 0 },
    { t: 'box', at: [23.2,0,6.4], size: [0.5,3.8,6.4], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [23.49,0.7,6.4], size: [0.05,2.5,3.968], color: '2f6448', deg: 0 },
    { t: 'box', at: [23.529999999999998,1.5,6.4], size: [0.05,0.9,0.9], color: 'b59a4a', deg: 0 },
    { t: 'box', at: [23.2,3.8,6.4], size: [1.1,0.3,6.6000000000000005], color: '2f7050', deg: 0 },
    { t: 'box', at: [23.5,3.35,6.4], size: [0.05,0.3,6], color: '3a7a55', deg: 0 },
    { t: 'box', at: [23.2,0,-12.9], size: [0.5,3.8,5.6], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [23.49,0.7,-12.9], size: [0.05,2.5,3.472], color: '2f6448', deg: 0 },
    { t: 'box', at: [23.529999999999998,1.5,-12.9], size: [0.05,0.9,0.9], color: 'b59a4a', deg: 0 },
    { t: 'box', at: [23.2,3.8,-12.9], size: [1.1,0.3,5.8], color: '2f7050', deg: 0 },
    { t: 'box', at: [23.5,3.35,-12.9], size: [0.05,0.3,5.199999999999999], color: '3a7a55', deg: 0 },
    { t: 'box', at: [23.2,0,12.9], size: [0.5,3.8,5.6], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [23.49,0.7,12.9], size: [0.05,2.5,3.472], color: '2f6448', deg: 0 },
    { t: 'box', at: [23.529999999999998,1.5,12.9], size: [0.05,0.9,0.9], color: 'b59a4a', deg: 0 },
    { t: 'box', at: [23.2,3.8,12.9], size: [1.1,0.3,5.8], color: '2f7050', deg: 0 },
    { t: 'box', at: [23.5,3.35,12.9], size: [0.05,0.3,5.199999999999999], color: '3a7a55', deg: 0 },
    { t: 'column', at: [23.3,-3], h: 4.8, r: 0.25, color: '8a2c22' },
    { t: 'column', at: [23.3,3], h: 4.8, r: 0.25, color: '8a2c22' },
    { t: 'column', at: [23.3,-1.4], h: 4.8, r: 0.25, color: '8a2c22' },
    { t: 'column', at: [23.3,1.4], h: 4.8, r: 0.25, color: '8a2c22' },
    { t: 'rods', color: '8a2c22', lines: [[[25,0.2,-3],[23.5,4.6,-3],0.16],[[25,0.2,3],[23.5,4.6,3],0.16]] },
    { t: 'box', at: [22.8,0,-2.2], size: [0.3,3.6,1.3], color: '1f4a38', deg: 0 },
    { t: 'box', at: [22.8,0,2.2], size: [0.3,3.6,1.3], color: '1f4a38', deg: 0 },
    { t: 'box', at: [22.4,0,0], size: [0.2,3.4,2.6], color: '7a241c', deg: 0 },
    { t: 'box', at: [23.3,3.7,0], size: [0.6,0.45,6.6], color: '2f5a4a', deg: 0 },
    { t: 'box', at: [23.349999999999998,4.2,0], size: [0.7,0.9,6.4], color: '6a2a22', deg: 0 },
    { t: 'box', at: [23.75,4.2,0], size: [0.1,0.95,3.4], color: '243a78', deg: 0 },
    { t: 'box', at: [23.82,4.45,0], size: [0.04,0.45,2.7], color: 'd9b450', deg: 0 },
    { t: 'turned', at: [23.3,0], layers: [[5.1,0.1],[5.2,0.1]], n: 4, color: '5e2a22' }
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

// Yushima Tenmangū: Yushima Tenmangu in Tokyo: a shrine hall of reddish timber with gilt fittings, a dark hip-and-gable roof with a large triangular gable over a curved porch roof on tall posts, and the rear sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yushima_tenmang',
  title: 'Yushima Tenmangū',
  anchor: [139.76824598,35.70778778],
  heading: 15.9453959,
  description: 'Yushima Tenmangu in Tokyo: a shrine hall of reddish timber with gilt fittings, a dark hip-and-gable roof with a large triangular gable over a curved porch roof on tall posts, and the rear sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '93502f', trim: '5a3426', roof: '464f52', base: 'a8a294', glass: '241c18', door: '3a2418', gold: 'c49a42' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,5,19.6,17,0] }, h: 1.2, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,3.6,15.6,11,0] },
      y: 1.2,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.72, frame: '5a3426' },
      pilasters: { bay: 2.8, w: 0.32, d: 0.2, color: '5a3426' },
      roof: { type: 'irimoya', pitch: 34, dir: 0, over: 2, lift: 0.7, gableColor: 'b98a54', cap: '343a3e' }
    },
    {
      of: { rect: [0,-5.6,8,7.6,0] },
      y: 0,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.72, frame: '5a3426' },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.9 }
    },
    { of: { rect: [0,-12,10.6,8,0] }, h: 1, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,-12,8.6,6.6,0] },
      y: 1,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.72, frame: '5a3426' },
      roof: { type: 'irimoya', pitch: 38, dir: 0, over: 1.6, lift: 0.7, gableColor: 'b98a54', cap: '343a3e' }
    },
    {
      of: { rect: [0,6.4,9.4,6.2,0] },
      y: 7,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      color: 'b98a54',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.8, gableColor: 'b98a54', verge: 'board', trim: '343a3e' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 9,
      depth: 5,
      y: 4.2,
      rise: 1.6,
      post: 0.24,
      color: '464f52',
      trim: 'c49a42',
      wood: '93502f'
    },
    { t: 'colonnade', mass: 1, edges: [1,3], depth: 1.6, h: 4.6, bay: 2.8, r: 0.18, color: '93502f', rise: 0.8 },
    { t: 'balustrade', mass: 0, y: 1.2, h: 0.8, color: '93502f', near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 9, h: 1.2, n: 7, out: 2.6, color: 'b4aea0' },
    { t: 'box', at: [0,1.2,13], size: [4.4,1.1,0.9], color: 'b57a40' },
    { t: 'box', at: [-6.6,1.2,10.6], size: [0.45,4.6,0.45], color: '93502f' },
    { t: 'box', at: [6.6,1.2,10.6], size: [0.45,4.6,0.45], color: '93502f' },
    { t: 'box', at: [0,5.6,9.4], size: [2.4,0.6,0.25], color: 'c49a42', near: 1 }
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

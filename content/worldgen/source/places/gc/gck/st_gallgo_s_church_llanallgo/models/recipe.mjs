// St Gallgo's Church, Llanallgo: St Gallgo's Church at Llanallgo on Anglesey: a small cross-shaped church of pale lichened rubble under slate roofs, with a gabled stone bellcote and cross over the west end, gabled transepts and two-light windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_gallgo_s_church_llanallgo',
  title: 'St Gallgo\'s Church, Llanallgo',
  anchor: [-4.25246266,53.34117695],
  heading: 90,
  description: 'St Gallgo\'s Church at Llanallgo on Anglesey: a small cross-shaped church of pale lichened rubble under slate roofs, with a gabled stone bellcote and cross over the west end, gabled transepts and two-light windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '969388', trim: 'bab5a6', roof: '5a5b66', base: '7e7b72', glass: '2c343c', door: '57442f' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.3,2.1,6,13.6,-3.5] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: 86.5, over: 0.2, gableColor: '969388', verge: 'coped' }
    },
    {
      of: { rect: [0.25,-2,14,6.6,-3.5] },
      y: 0.02,
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: -3.5, over: 0.2, gableColor: '969388', verge: 'coped' }
    },
    {
      of: { rect: [-0.2,-7.3,6.4,4.4,-3.5] },
      y: 0.03,
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: 86.5, over: 0.2, gableColor: '969388', verge: 'coped' }
    },
    {
      of: { rect: [-2.1,7.2,2,3,-3.5] },
      y: 0.04,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 28, down: 180, over: 0.2 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, x: 8.940000000000001, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 0, edge: 1, x: 9.66, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 1, edge: 1, x: 2.94, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 1, edge: 1, x: 3.6599999999999997, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 1, edge: 3, x: 2.94, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 1, edge: 3, x: 3.6599999999999997, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 2.64, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 3.36, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 2, edge: 2, x: 2.8400000000000003, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'window', mass: 2, edge: 2, x: 3.56, y: 1.3, w: 0.55, h: 1.6, head: 'round' },
    { t: 'door', mass: 3, edge: 3, w: 1, h: 2, head: 'pointed' },
    { t: 'box', at: [0.9,5.9,8.7], size: [1.15,0.7,0.6799999999999999], color: '969388' },
    { t: 'box', at: [0.4750000000000001,6.5600000000000005,8.7], size: [0.3,1.03,0.6], color: '969388' },
    { t: 'box', at: [1.3250000000000002,6.5600000000000005,8.7], size: [0.3,1.03,0.6], color: '969388' },
    { t: 'box', at: [0.9,7.550000000000001,8.7], size: [1.27,0.28,0.72], color: '969388' },
    {
      t: 'sheet',
      color: '969388',
      faces: [
        [[0.2450000000000001,7.8100000000000005,9.03],[1.555,7.8100000000000005,9.03],[0.9,8.610000000000001,9.03]],
        [[1.555,7.8100000000000005,8.37],[0.2450000000000001,7.8100000000000005,8.37],[0.9,8.610000000000001,8.37]],
        [[0.2450000000000001,7.8100000000000005,8.37],[0.2450000000000001,7.8100000000000005,9.03],[0.9,8.610000000000001,9.03],[0.9,8.610000000000001,8.37]],
        [[1.555,7.8100000000000005,9.03],[1.555,7.8100000000000005,8.37],[0.9,8.610000000000001,8.37],[0.9,8.610000000000001,9.03]]
      ]
    },
    {
      t: 'turned',
      at: [0.9000000000000001,8.7],
      layers: [[6.8500000000000005,0.165],[7.1000000000000005,0.11000000000000001],[7.300000000000001,0.05]],
      color: '3f4038',
      n: 6
    },
    {
      t: 'rods',
      lines: [[[0.9000000000000001,7.28,8.7],[0.9000000000000001,7.6000000000000005,8.7],0.04]],
      color: '3f4038'
    },
    { t: 'finial', at: [0.9,8.7], y: 8.6, kind: 'cross', h: 0.8, color: '5c584e' },
    { t: 'finial', at: [7.1,-2.4], y: 5.6, kind: 'cross', h: 0.7, color: '8a867a' }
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

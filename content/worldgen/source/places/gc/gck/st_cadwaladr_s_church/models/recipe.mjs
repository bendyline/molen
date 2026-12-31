// St Cadwaladr's Church: St Cadwaladr's Church at Llangadwaladr on Anglesey: a small low grey stone church with a nave, a chancel and two gabled side chapels under slate roofs, large traceried windows in the chapel and east gables with small pinnacles, a south porch and a bellcote on the west gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_cadwaladr_s_church',
  title: 'St Cadwaladr\'s Church',
  anchor: [-4.42096,53.19590898],
  heading: 63.43494882,
  description: 'St Cadwaladr\'s Church at Llangadwaladr on Anglesey: a small low grey stone church with a nave, a chancel and two gabled side chapels under slate roofs, large traceried windows in the chapel and east gables with small pinnacles, a south porch and a bellcote on the west gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '8f8b7e', trim: 'b7b1a0', roof: '575a64', base: '7a766c', glass: '30373f', door: '5a4632' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.05,3.6,7.1,14,0] },
      h: 4,
      floors: 1,
      face: { style: 'gothic', bay: 3.8, w: 0.9, h: 0.5, sillAt: 0.3, head: 'pointed', surround: 'hood', trim: 'b7b1a0' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, gableColor: '8f8b7e', verge: 'coped' }
    },
    {
      of: { rect: [0.05,-7.2,16.2,7.6,0] },
      y: 0.02,
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, gableColor: '8f8b7e', verge: 'coped' }
    },
    {
      of: { rect: [0.05,-7.4,7.1,7.6,0] },
      y: 0.03,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, gableColor: '8f8b7e', verge: 'coped' }
    },
    {
      of: { rect: [4.7,5.1,3,3.9,0] },
      y: 0.04,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, gableColor: '8f8b7e', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 1, y: 1.3, w: 3, h: 3.4, head: 'pointed', lights: [4,3], surround: 'hood' },
    { t: 'window', mass: 1, edge: 3, y: 1.3, w: 2.6, h: 3.2, head: 'pointed', lights: [4,3], surround: 'hood' },
    { t: 'window', mass: 2, edge: 2, y: 1.3, w: 3.2, h: 3.8, head: 'pointed', lights: [4,3], surround: 'hood' },
    { t: 'door', mass: 3, edge: 1, w: 1.4, h: 2.2, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 1.6, w: 1.4, h: 2.4, head: 'pointed' },
    { t: 'turned', at: [8.1,-3.6], layers: [[4,0.22],[4.6,0.2],[4.72,0.3],[5.3,0.05]], color: 'b7b1a0', n: 6 },
    { t: 'turned', at: [8.1,-10.8], layers: [[4,0.22],[4.6,0.2],[4.72,0.3],[5.3,0.05]], color: 'b7b1a0', n: 6 },
    { t: 'turned', at: [-8,-3.6], layers: [[4,0.22],[4.6,0.2],[4.72,0.3],[5.3,0.05]], color: 'b7b1a0', n: 6 },
    { t: 'turned', at: [-8,-10.8], layers: [[4,0.22],[4.6,0.2],[4.72,0.3],[5.3,0.05]], color: 'b7b1a0', n: 6 },
    { t: 'box', at: [0.05,6.55,10.3], size: [1.15,0.7,0.6799999999999999], color: '8f8b7e' },
    { t: 'box', at: [-0.37499999999999994,7.21,10.3], size: [0.3,0.98,0.6], color: '8f8b7e' },
    { t: 'box', at: [0.47500000000000014,7.21,10.3], size: [0.3,0.98,0.6], color: '8f8b7e' },
    { t: 'box', at: [0.05,8.15,10.3], size: [1.27,0.28,0.72], color: '8f8b7e' },
    {
      t: 'sheet',
      color: '8f8b7e',
      faces: [
        [[-0.6049999999999999,8.41,10.63],[0.705,8.41,10.63],[0.05,9.01,10.63]],
        [[0.705,8.41,9.97],[-0.6049999999999999,8.41,9.97],[0.05,9.01,9.97]],
        [[-0.6049999999999999,8.41,9.97],[-0.6049999999999999,8.41,10.63],[0.05,9.01,10.63],[0.05,9.01,9.97]],
        [[0.705,8.41,10.63],[0.705,8.41,9.97],[0.05,9.01,9.97],[0.05,9.01,10.63]]
      ]
    },
    {
      t: 'turned',
      at: [0.05000000000000006,10.3],
      layers: [[7.5,0.165],[7.75,0.11000000000000001],[7.949999999999999,0.05]],
      color: '3f4038',
      n: 6
    },
    {
      t: 'rods',
      lines: [[[0.05000000000000006,7.93,10.3],[0.05000000000000006,8.200000000000001,10.3],0.04]],
      color: '3f4038'
    },
    { t: 'finial', at: [0.05,-10.9], y: 7.7, kind: 'cross', h: 0.9, color: '6c6658' }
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

// Walloon Church, Amsterdam: The Walloon Church in Amsterdam, a former convent chapel: a dark brick front with pale stone bands, a tall pointed traceried window in the steep gable, a classical stone doorway with a pediment and a lower gabled aisle with its own tall window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'walloon_church_amsterdam',
  title: 'Walloon Church, Amsterdam',
  anchor: [4.89736013,52.37102263],
  heading: 113.96248897,
  description: 'The Walloon Church in Amsterdam, a former convent chapel: a dark brick front with pale stone bands, a tall pointed traceried window in the steep gable, a classical stone doorway with a pediment and a lower gabled aisle with its own tall window.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-4.13,20.23],[5.92,19.96],[5.34,-19.49],[-4.95,-19.3]] },
    { ring: [[-4.84,-14.57],[-11.61,-14.55],[-10.91,20.24],[-4.38,20.13]] },
    { ring: [[5.46,-14.76],[6.09,19.88],[11.87,19.89],[11.34,-14.97]] },
    {
      ring: [[-4.87,-17.35],[-1.89,-14.68],[2.44,-14.81],[5.34,-17.7],[5.33,-20.88],[2.34,-23.54],[-1.99,-23.41],[-4.87,-20.94]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: '6a4034', trim: 'd8c8a2', roof: '4c5056', base: '6a5c50', glass: '3c464e', door: '26302c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'part:0',
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 2, h: 0.66, sillAt: 0.16, surround: 'hood', frame: 'd8c8a2', trim: 'd8c8a2' },
      faces: { "0": 'blank', "1": 'blank' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, gableColor: '6a4034', verge: 'coped' }
    },
    {
      of: 'part:1',
      h: 8.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 2, h: 0.66, sillAt: 0.16, surround: 'hood', frame: 'd8c8a2', trim: 'd8c8a2' },
      faces: { "0": 'blank' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, gableColor: '6a4034', verge: 'coped' },
      y: 0.02
    },
    {
      of: 'part:2',
      h: 8.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 2, h: 0.66, sillAt: 0.16, surround: 'hood', frame: 'd8c8a2', trim: 'd8c8a2' },
      faces: { "0": 'blank' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, gableColor: '6a4034', verge: 'coped' },
      y: 0.02
    },
    {
      of: 'part:3',
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.5, h: 0.66, sillAt: 0.16, surround: 'hood', frame: 'd8c8a2', trim: 'd8c8a2' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 50 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'glass',
      color: '5a6268',
      faces: [
        [[-2.4,6.6,20.32],[2.4,6.6,20.32],[2.4,13.36,20.32],[1.44,16,20.32],[0,17.2,20.32],[-1.44,16,20.32],[-2.4,13.36,20.32]]
      ]
    },
    {
      t: 'rods',
      color: 'd8c8a2',
      lines: [
        [[-2.4,6.6,20.32],[2.4,6.6,20.32],0.17],
        [[2.4,6.6,20.32],[2.4,13.36,20.32],0.17],
        [[2.4,13.36,20.32],[1.44,16,20.32],0.17],
        [[1.44,16,20.32],[0,17.2,20.32],0.17],
        [[0,17.2,20.32],[-1.44,16,20.32],0.17],
        [[-1.44,16,20.32],[-2.4,13.36,20.32],0.17],
        [[-2.4,13.36,20.32],[-2.4,6.6,20.32],0.17],
        [[-0.7999999999999999,6.6,20.32],[-0.7999999999999999,15.28,20.32],0.08],
        [[0.7999999999999999,6.6,20.32],[0.7999999999999999,15.28,20.32],0.08],
        [[-2.4,8.853333333333333,20.32],[2.4,8.853333333333333,20.32],0.07],
        [[-2.4,11.106666666666666,20.32],[2.4,11.106666666666666,20.32],0.07],
        [[-2.4,13.36,20.32],[2.4,13.36,20.32],0.07]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '5a6268',
      faces: [
        [[7.3,4,20.3],[9.9,4,20.3],[9.9,10.32,20.3],[9.379999999999999,11.75,20.3],[8.6,12.4,20.3],[7.819999999999999,11.75,20.3],[7.3,10.32,20.3]]
      ]
    },
    {
      t: 'rods',
      color: 'd8c8a2',
      lines: [
        [[7.3,4,20.3],[9.9,4,20.3],0.17],
        [[9.9,4,20.3],[9.9,10.32,20.3],0.17],
        [[9.9,10.32,20.3],[9.379999999999999,11.75,20.3],0.17],
        [[9.379999999999999,11.75,20.3],[8.6,12.4,20.3],0.17],
        [[8.6,12.4,20.3],[7.819999999999999,11.75,20.3],0.17],
        [[7.819999999999999,11.75,20.3],[7.3,10.32,20.3],0.17],
        [[7.3,10.32,20.3],[7.3,4,20.3],0.17],
        [[8.166666666666666,4,20.3],[8.166666666666666,11.36,20.3],0.08],
        [[9.033333333333333,4,20.3],[9.033333333333333,11.36,20.3],0.08],
        [[7.3,6.106666666666667,20.3],[9.9,6.106666666666667,20.3],0.07],
        [[7.3,8.213333333333335,20.3],[9.9,8.213333333333335,20.3],0.07],
        [[7.3,10.32,20.3],[9.9,10.32,20.3],0.07]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '5a6268',
      faces: [
        [[-9.9,4,20.3],[-7.3,4,20.3],[-7.3,10.32,20.3],[-7.819999999999999,11.75,20.3],[-8.6,12.4,20.3],[-9.379999999999999,11.75,20.3],[-9.9,10.32,20.3]]
      ]
    },
    {
      t: 'rods',
      color: 'd8c8a2',
      lines: [
        [[-9.9,4,20.3],[-7.3,4,20.3],0.17],
        [[-7.3,4,20.3],[-7.3,10.32,20.3],0.17],
        [[-7.3,10.32,20.3],[-7.819999999999999,11.75,20.3],0.17],
        [[-7.819999999999999,11.75,20.3],[-8.6,12.4,20.3],0.17],
        [[-8.6,12.4,20.3],[-9.379999999999999,11.75,20.3],0.17],
        [[-9.379999999999999,11.75,20.3],[-9.9,10.32,20.3],0.17],
        [[-9.9,10.32,20.3],[-9.9,4,20.3],0.17],
        [[-9.033333333333333,4,20.3],[-9.033333333333333,11.36,20.3],0.08],
        [[-8.166666666666666,4,20.3],[-8.166666666666666,11.36,20.3],0.08],
        [[-9.9,6.106666666666667,20.3],[-7.3,6.106666666666667,20.3],0.07],
        [[-9.9,8.213333333333335,20.3],[-7.3,8.213333333333335,20.3],0.07],
        [[-9.9,10.32,20.3],[-7.3,10.32,20.3],0.07]
      ]
    },
    { t: 'box', at: [-4.2,3.4,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2,3.4,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.2,6,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2,6,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.2,9.4,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2,9.4,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.2,11.6,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2,11.6,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.2,13,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2,13,20.2], size: [2.8,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,14,20.2], size: [1.2,0.28,0.14], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,17.8,20.2], size: [2.6,0.3,0.16], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,19.2,20], size: [1.5,1.3,0.5], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'sheet', slot: 'trim', color: 'd8c8a2', faces: [[[-1.1,20.5,20.26],[1.1,20.5,20.26],[0,21.6,20.26]]] },
    { t: 'box', at: [0,0,23.3], size: [3.9,4.8,0.3], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.6,0,23.55], size: [0.5,4.6,0.3], color: 'e6d8b4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.6,0,23.55], size: [0.5,4.6,0.3], color: 'e6d8b4', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,4.6,23.45], size: [4.4,0.6,0.6], color: 'd8c8a2', slot: 'trim', deg: 0 },
    { t: 'sheet', slot: 'trim', color: 'd8c8a2', faces: [[[-2.2,5.2,23.75],[2.2,5.2,23.75],[0,6.6,23.75]]] },
    { t: 'box', at: [0,0,23.47], size: [1.9,2.8,0.08], color: '26302c', slot: 'door', deg: 0 },
    { t: 'turned', at: [0,23.47], n: 8, deg: 22.5, slot: 'trim', color: 'd8c8a2', layers: [[2.8,0.02],[2.81,0.02]] },
    { t: 'box', at: [0,2.95,23.47], size: [1.7,1.1,0.08], color: '3c464e', slot: 'glass', deg: 0 }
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

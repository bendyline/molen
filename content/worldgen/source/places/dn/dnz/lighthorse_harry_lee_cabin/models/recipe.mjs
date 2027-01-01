// Lighthorse Harry Lee Cabin: A whitewashed timber cabin on a tall stone basement, with a railed porch raised on posts, a shingled gable roof and a stone chimney on the right end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lighthorse_harry_lee_cabin',
  title: 'Lighthorse Harry Lee Cabin',
  anchor: [-78.9236,38.8947],
  heading: -21,
  description: 'A whitewashed timber cabin on a tall stone basement, with a railed porch raised on posts, a shingled gable roof and a stone chimney on the right end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e4ddca', wall2: '8d7d68', trim: 'd8d2c2', roof: '77726c', base: '6e655a', glass: '2e3338', door: '3a2c22' },
  mat: { wall: 'wood_painted_lap', wall2: 'stone_drywall', base: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [
    { of: { rect: [0,-1.2,8.4,5.2,0] }, h: 1.9, slot: 'wall2', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [0,-1.2,8.5,5.3,0] },
      y: 1.9,
      h: 3.9,
      floors: [2.6,1.3],
      base: false,
      face: { style: 'cottage', bay: 2.6, w: 0.8 },
      faces: { "0": 'blank' },
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, u: 0.48, w: 1, h: 2.1, steps: 0 },
    { t: 'window', mass: 1, edge: 0, u: 0.2, y: 0.7, w: 0.9, h: 1.2 },
    { t: 'window', mass: 1, edge: 0, u: 0.76, y: 2.85, w: 0.9, h: 1 },
    { t: 'box', at: [0,1.68,2.5], size: [8.6,0.22,2.2], slot: 'trim' },
    {
      t: 'rods',
      color: 'd8d2c2',
      lines: [
        [[-4.1,0,3.45],[-4.1,4.45,3.45],0.09],
        [[-1.4,0,3.45],[-1.4,4.45,3.45],0.09],
        [[1.4,0,3.45],[1.4,4.45,3.45],0.09],
        [[4.1,0,3.45],[4.1,4.45,3.45],0.09],
        [[-4.2,2.55,3.5],[4.2,2.55,3.5],0.05],
        [[-4.2,2.95,3.5],[4.2,2.95,3.5],0.05],
        [[-6,0,2.9],[-4.3,1.9,2.9],0.06],
        [[-6,0.9,2.9],[-4.3,2.85,2.9],0.05]
      ]
    },
    {
      t: 'sheet',
      color: '77726c',
      faces: [
        [[-4.5,4.75,1.4],[-4.5,4.4,3.85],[4.5,4.4,3.85],[4.5,4.75,1.4]],
        [[-4.5,4.68,1.4],[4.5,4.68,1.4],[4.5,4.33,3.85],[-4.5,4.33,3.85]]
      ]
    },
    { t: 'box', at: [-5.9,0,2.9], size: [0.36,0.34,1], slot: 'trim' },
    { t: 'box', at: [-5.54,0,2.9], size: [0.36,0.72,1], slot: 'trim' },
    { t: 'box', at: [-5.180000000000001,0,2.9], size: [0.36,1.1,1], slot: 'trim' },
    { t: 'box', at: [-4.82,0,2.9], size: [0.36,1.4800000000000002,1], slot: 'trim' },
    { t: 'box', at: [-4.460000000000001,0,2.9], size: [0.36,1.86,1], slot: 'trim' },
    { t: 'boxes', color: '8d7d68', at: [[4.75,0,-1.2,1,8,1.4,0],[4.75,8,-1.2,1.2,0.2,1.6,0]] }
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

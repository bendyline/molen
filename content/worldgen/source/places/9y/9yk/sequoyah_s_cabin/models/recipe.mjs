// Sequoyah's Cabin: Small log cabin with a steep shingle roof, a front porch on rough posts and a stone chimney at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sequoyah_s_cabin',
  title: 'Sequoyah\'s Cabin',
  anchor: [-94.65183916,35.51429726],
  heading: -90,
  description: 'Small log cabin with a steep shingle roof, a front porch on rough posts and a stone chimney at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '6e4f37', trim: '8a7258', base: '8f8272', roof: '8f877b', glass: '2a2a28', door: '4a3424' },
  mat: { wall: 'wood_log', roof: 'shingle_cedar', base: 'stone_drywall' },
  ground: false,
  masses: [
    {
      of: { ring: [[3.6,-2.1],[-3.5,-2.1],[-3.5,2.4],[3.6,2.4]] },
      h: 2.7,
      floors: 1,
      base: { h: 0.3, out: 0.08 },
      cornice: 'none',
      face: 'blank',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', w: 0.95, h: 2, x: 4.2, steps: 1, color: '5a3e2a' },
    { t: 'window', x: 2, y: 0.9, w: 0.8, h: 1, head: 'flat' },
    { t: 'bands', ys: [0.45], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'bands', ys: [0.82], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'bands', ys: [1.19], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'bands', ys: [1.56], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'bands', ys: [1.93], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'bands', ys: [2.3], h: 0.09, out: 0.07, color: 'a89c88', near: 1 },
    { t: 'sheet', slot: 'roof', color: '8f877b', faces: [[[-3.9,2.78,2.62],[4,2.78,2.62],[4,2.2,4.9],[-3.9,2.2,4.9]]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '6a5440',
      lines: [
        [[-3.5,0,4.6],[-3.5,2.22,4.6],0.09],
        [[-1.2,0,4.6],[-1.2,2.22,4.6],0.09],
        [[1.4,0,4.6],[1.4,2.22,4.6],0.09],
        [[3.6,0,4.6],[3.6,2.22,4.6],0.09]
      ]
    },
    { t: 'boxes', slot: 'base', color: '9a8a76', at: [[0,0,3.6,7.6,0.18,2.6]] },
    { t: 'boxes', slot: 'base', color: '9a7a62', at: [[-4.05,0,0.1,1.1,2.8,1.8],[-4,2.8,0.1,0.85,2.9,1]] },
    { t: 'turned', at: [2.9,3.6], slot: 'trim', color: '6a4c34', layers: [[0,0.3],[0.35,0.38],[0.75,0.3]] }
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

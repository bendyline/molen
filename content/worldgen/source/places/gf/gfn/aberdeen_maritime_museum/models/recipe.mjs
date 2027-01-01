// Aberdeen Maritime Museum: Aberdeen Maritime Museum: the grey granite gable of the former Trinity church with a tall triple lancet, side turrets and pinnacles, the blue glass atrium beside it and Provost Ross's old stone house at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aberdeen_maritime_museum',
  title: 'Aberdeen Maritime Museum',
  anchor: [-2.09486479,57.14656513],
  heading: -45,
  description: 'Aberdeen Maritime Museum: the grey granite gable of the former Trinity church with a tall triple lancet, side turrets and pinnacles, the blue glass atrium beside it and Provost Ross\'s old stone house at the far end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[0.33,0.18],[3.18,8.09],[13.72,2.82],[13.26,1.9],[18.87,-1.87],[19.56,-0.96],[23.91,-3.94],[23.23,-5.08],[24.6,-6],[20.59,-12.53],[16.81,-10.13],[16.12,-11.27],[10.74,-7.71],[11.55,-6.23],[9.94,-5.32],[10.17,-4.4]]
    }
  ],
  ground: {
    x: -28.9,
    z: -18.2,
    step: 6,
    nx: 11,
    h: [1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,2,2,2.1,1.2,1.3,1.3,1.3,1.3,1.3,1.3,1.4,1.4,1.4,1.4,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.8,0.8,0.8,0.8,-0.1,-0.1,0,0,0,0,0.1,0.2,0.2,0.2,0.3,-0.8,-0.8,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-1.5,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,-1.1,-1,-2.2,-2.1,-2.1,-2,-2,-1.9,-1.8,-1.8,-1.7,-1.7,-1.6,-2.9,-2.8,-2.8,-2.7,-2.6,-2.6,-2.5,-2.4,-2.4,-2.3,-2.3]
  }
};

const design = {
  tone: { wall: 'a7a29a', trim: 'c4bfb4', roof: '55595f', base: '85817a', glass: '2c4f74', door: '2f6f9e', wall2: '8d8578' },
  mat: { wall: 'stone_granite', wall2: 'stone_drywall', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [-17.5,0.2999999999999998,9,28.6,0] },
      h: 12.5,
      floors: 2,
      face: { style: 'lancet', bay: 4, w: 1.2, h: 0.7 },
      faces: { "0": 'blank' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped', over: 0.35, gableColor: 'a7a29a', maxGable: 20 }
    },
    {
      of: { rect: [-23.3,0.5999999999999996,2.6000000000000014,27.2,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'lancet', bay: 4, w: 0.8 },
      faces: { "0": { style: 'lancet', n: 1, w: 1, h: 0.6, rows: { "0": { style: 'arched', w: 1.4 } } } },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-11.9,0.5999999999999996,2.1999999999999993,27.2,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'lancet', bay: 4, w: 0.8 },
      faces: { "0": { style: 'lancet', n: 1, w: 1, h: 0.6, rows: { "0": { style: 'arched', w: 1.4 } } } },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-5.300000000000001,-2.4000000000000004,11,21.2,0] },
      h: 12.6,
      floors: 4,
      face: { style: 'curtain', bay: 1.9 },
      slot: 'wall2',
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: 'part:0',
      h: 8.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 0.9, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, verge: 'coped', gableColor: '8d8578' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 7.6, w: 1.3, h: 6.4, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 2.85, y: 7.6, w: 1.2, h: 5.2, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 6.15, y: 7.6, w: 1.2, h: 5.2, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 3.7, y: 4.4, w: 1, h: 2.4, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 5.3, y: 4.4, w: 1, h: 2.4, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, x: 2.5, w: 2.1, h: 3.6, head: 'pointed', surround: 'arch', color: '2f6f9e' },
    { t: 'door', mass: 0, edge: 0, x: 6.5, w: 2.1, h: 3.6, head: 'pointed', surround: 'arch', color: '2f6f9e' },
    { t: 'turned', at: [-22,14.6], n: 8, slot: 'trim', layers: [[0,0.55],[14,0.55],[14.2,0.75],[14.6,0.55],[17.4,0.05]] },
    { t: 'turned', at: [-13,14.6], n: 8, slot: 'trim', layers: [[0,0.55],[14,0.55],[14.2,0.75],[14.6,0.55],[17.4,0.05]] },
    { t: 'finial', at: [-17.5,14.6], y: 17.5, h: 1.6, kind: 'cross' },
    { t: 'bands', mass: 3, edge: 0, ys: [3.1,6.2,9.3], h: 0.35, color: 'd8d8d4' },
    { t: 'balustrade', mass: 3, edge: 0, y: 12.6, kind: 'iron' }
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

// Clachaig Inn: Clachaig Inn in Glen Coe: a whitewashed house with two gabled dormers and a gabled porch under a dark slate roof, with dark timber bar buildings beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clachaig_inn',
  title: 'Clachaig Inn',
  anchor: [-5.05667515,56.66443213],
  heading: -38.418,
  description: 'Clachaig Inn in Glen Coe: a whitewashed house with two gabled dormers and a gabled porch under a dark slate roof, with dark timber bar buildings beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-40.05,11.45],[-32.54,24.95],[-8.05,11.5],[-11.43,5.46],[-24.29,12.44],[-28.42,4.97]]}],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6e3da', trim: '45474b', roof: '45484e', base: '55504a', glass: '2b3338', door: '3b2a20' },
  mat: { wall: 'stucco', wall2: 'wood_vertical', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.75,7.6,18.9,7,0] },
      h: 4.1,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.95, lights: [2,2], surround: 'none', rows: { "1": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'none',
      quoins: false,
      roof: { type: 'gable', pitch: 44, gables: [1,3], verge: 'coped', over: 0.25 }
    },
    {
      of: { rect: [1.75,11.7,4.6,1.6,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [3.8,-3.2,36.8,15.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.95, lights: [2,2], surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-18.6,-0.4,8,10.8,0] },
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      color: '4a352a',
      face: { style: 'cottage', bay: 3.4, w: 0.95, lights: [2,2], surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90 }
    },
    {
      of: 'plan',
      h: 3,
      floors: 1,
      slot: 'wall2',
      color: '4a352a',
      face: { style: 'cottage', bay: 3.4, w: 0.95, lights: [2,2], surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, u: 0.21, w: 3.1, h: 3.6, rise: 1.9, out: 0.06, window: false },
    { t: 'gable', mass: 0, edge: 0, u: 0.79, w: 3.1, h: 3.6, rise: 1.9, out: 0.06, window: false },
    { t: 'window', at: [-3.65,11.2], deg: 0, y: 3.5, w: 0.95, h: 1.15, lights: [2,2], surround: 'flat' },
    { t: 'window', at: [7.15,11.2], deg: 0, y: 3.5, w: 0.95, h: 1.15, lights: [2,2], surround: 'flat' },
    { t: 'door', at: [1.75,12.52], deg: 0, w: 1.1, h: 2.2 },
    { t: 'sign', text: 'CLACHAIG INN', at: [1.75,12.56], deg: 0, h: 0.26, y: 2.5, color: '2a2a2a', w: 3.2 },
    { t: 'chimneys', at: [[-7,7.6,9.2,0.7,1.3],[10.5,7.6,9.2,0.7,1.3]] },
    {
      t: 'boxes',
      color: '6a4a2e',
      at: [[-5.4,0,11.9,0.9,0.9,0.7,0],[-4.4,0,11.9,0.9,0.9,0.7,0],[-4.9,0.9,11.9,0.9,0.85,0.7,0]]
    }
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

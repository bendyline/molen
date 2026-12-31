// Longview Farm: Longview Mansion, R. A. Long's 1914 country house: a long white house under a red tile roof, with two gabled bays flanking a two-storey columned porch, an arched dormer over the middle, tall white chimneys and lower wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'longview_farm',
  title: 'Longview Farm',
  anchor: [-94.45208644,38.90070296],
  heading: 1.146,
  description: 'Longview Mansion, R. A. Long\'s 1914 country house: a long white house under a red tile roof, with two gabled bays flanking a two-storey columned porch, an arched dormer over the middle, tall white chimneys and lower wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.32,-8.94],[-14.38,23.37],[0.96,23.3],[1.08,6.1],[8.05,5.96],[8.2,1.78],[1.22,1.68],[1.26,-8.09],[12.65,-8.07],[12.55,-12.95],[17.67,-12.83],[17.62,-15.39],[24.59,-15.29],[24.66,-23.66],[-24.85,-23.83],[-25.01,-8.95]]
    }
  ],
  parts: []
};

const design = {
  front: 13,
  ground: false,
  tone: { wall: 'd6d2c6', trim: '3d342c', roof: '8e4c3c', base: '8a7a68', glass: '37414a', door: '4a3a2c' },
  mat: { wall: 'stucco', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.9, h: 0.58, lights: [4,2], surround: 'flat', trim: '3d342c', frame: 'ece8de' },
      courses: [1],
      cornice: 'simple',
      corniceColor: '3d342c',
      roof: { type: 'hip', pitch: 34, over: 0.8, color: '8e4c3c', cap: '74382c' },
      base: { h: 0.6, color: '8a5a48' }
    },
    {
      of: { rect: [2,-21.9,8,6.300000000000001,0] },
      h: 7.3,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.5,
        h: 0.58,
        lights: [4,2],
        surround: 'flat',
        trim: '3d342c',
        frame: 'ece8de',
        n: 2
      },
      faces: { "0": 'blank' },
      courses: [1],
      corniceColor: '3d342c',
      cornice: 'simple',
      roof: { type: 'gable', rise: 3.1, dir: 90, over: 0.7, color: '8e4c3c', cap: '3d342c', gableColor: 'd6d2c6' },
      y: 0.02
    },
    {
      of: { rect: [-18,-21.9,8,6.300000000000001,0] },
      h: 7.3,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.5,
        h: 0.58,
        lights: [4,2],
        surround: 'flat',
        trim: '3d342c',
        frame: 'ece8de',
        n: 2
      },
      faces: { "0": 'blank' },
      courses: [1],
      corniceColor: '3d342c',
      cornice: 'simple',
      roof: { type: 'gable', rise: 3.1, dir: 90, over: 0.7, color: '8e4c3c', cap: '3d342c', gableColor: 'd6d2c6' },
      y: 0.02
    },
    {
      of: { rect: [-8,-21.45,3.3999999999999995,3.3999999999999986,0] },
      y: 7,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 1.5, dir: 90, over: 0.4, color: '8e4c3c', cap: '3d342c', gableColor: 'd6d2c6' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-8,-23.2],
      deg: 180,
      y: 7.4,
      w: 2.2,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      lights: [3,3],
      frame: 'ece8de',
      trim: 'ece8de'
    },
    { t: 'box', at: [-8,0,-25.1], size: [12,0.45,2.7], color: '8a5a48' },
    { t: 'box', at: [-8,3.5,-25.1], size: [12,0.3,2.7], color: 'ece8de' },
    { t: 'box', at: [-8,6.75,-25.1], size: [12.2,0.35,2.9], color: '3d342c' },
    { t: 'box', at: [-13.7,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-13.149999999999999,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-13.7,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-13.149999999999999,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-10.9,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-10.35,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-10.9,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-10.35,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-5.65,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-5.1000000000000005,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-5.65,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-5.1000000000000005,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-2.85,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-2.3,0.45,-26.25], size: [0.28,3.05,0.28], color: 'ece8de' },
    { t: 'box', at: [-2.85,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    { t: 'box', at: [-2.3,3.8,-26.25], size: [0.28,2.95,0.28], color: 'ece8de' },
    {
      t: 'rods',
      lines: [
        [[-14,4.7,-26.3],[-2,4.7,-26.3],0.045],
        [[-14,3.8,-26.3],[-14,4.7,-26.3],0.045],
        [[-13.6,3.8,-26.3],[-13.6,4.7,-26.3],0.045],
        [[-13.2,3.8,-26.3],[-13.2,4.7,-26.3],0.045],
        [[-12.8,3.8,-26.3],[-12.8,4.7,-26.3],0.045],
        [[-12.4,3.8,-26.3],[-12.4,4.7,-26.3],0.045],
        [[-12,3.8,-26.3],[-12,4.7,-26.3],0.045],
        [[-11.6,3.8,-26.3],[-11.6,4.7,-26.3],0.045],
        [[-11.2,3.8,-26.3],[-11.2,4.7,-26.3],0.045],
        [[-10.8,3.8,-26.3],[-10.8,4.7,-26.3],0.045],
        [[-10.4,3.8,-26.3],[-10.4,4.7,-26.3],0.045],
        [[-10,3.8,-26.3],[-10,4.7,-26.3],0.045],
        [[-9.6,3.8,-26.3],[-9.6,4.7,-26.3],0.045],
        [[-9.2,3.8,-26.3],[-9.2,4.7,-26.3],0.045],
        [[-8.8,3.8,-26.3],[-8.8,4.7,-26.3],0.045],
        [[-8.399999999999999,3.8,-26.3],[-8.399999999999999,4.7,-26.3],0.045],
        [[-8,3.8,-26.3],[-8,4.7,-26.3],0.045],
        [[-7.6,3.8,-26.3],[-7.6,4.7,-26.3],0.045],
        [[-7.199999999999999,3.8,-26.3],[-7.199999999999999,4.7,-26.3],0.045],
        [[-6.8,3.8,-26.3],[-6.8,4.7,-26.3],0.045],
        [[-6.3999999999999995,3.8,-26.3],[-6.3999999999999995,4.7,-26.3],0.045],
        [[-6,3.8,-26.3],[-6,4.7,-26.3],0.045],
        [[-5.6,3.8,-26.3],[-5.6,4.7,-26.3],0.045],
        [[-5.199999999999999,3.8,-26.3],[-5.199999999999999,4.7,-26.3],0.045],
        [[-4.799999999999999,3.8,-26.3],[-4.799999999999999,4.7,-26.3],0.045],
        [[-4.399999999999999,3.8,-26.3],[-4.399999999999999,4.7,-26.3],0.045],
        [[-4,3.8,-26.3],[-4,4.7,-26.3],0.045],
        [[-3.5999999999999996,3.8,-26.3],[-3.5999999999999996,4.7,-26.3],0.045],
        [[-3.1999999999999993,3.8,-26.3],[-3.1999999999999993,4.7,-26.3],0.045],
        [[-2.799999999999999,3.8,-26.3],[-2.799999999999999,4.7,-26.3],0.045],
        [[-2.3999999999999986,3.8,-26.3],[-2.3999999999999986,4.7,-26.3],0.045],
        [[-2,3.8,-26.3],[-2,4.7,-26.3],0.045]
      ],
      color: 'ece8de',
      near: 1
    },
    { t: 'door', mass: 0, edge: 13, x: 32.7, y: 0.45, w: 1.8, h: 2.7, steps: 0, color: '4a3a2c', lights: [2,3] },
    { t: 'steps', at: [-8,-26.65], deg: 180, w: 4, n: 3, h: 0.45, out: 0 },
    {
      t: 'chimneys',
      color: 'd6d2c6',
      at: [[10.5,-17,13.6,1.8,1.2],[-3,-14,12.6,0.9,0.9],[-21.5,-13,12.4,0.9,0.9],[-7,10,12,1,1]]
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

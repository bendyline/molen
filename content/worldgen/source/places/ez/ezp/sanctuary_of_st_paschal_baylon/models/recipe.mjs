// Sanctuary of St. Paschal Baylon: The Sanctuary of St. Paschal Baylon in Vila-real: a pale stone church front with a columned portico and pediment between two tall towers, each narrowing in arched stages to a small dark cap and cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanctuary_of_st_paschal_baylon',
  title: 'Sanctuary of St. Paschal Baylon',
  anchor: [-0.0976364,39.9397898],
  heading: 48,
  description: 'The Sanctuary of St. Paschal Baylon in Vila-real: a pale stone church front with a columned portico and pediment between two tall towers, each narrowing in arched stages to a small dark cap and cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.84,-9.8],[-28.95,3.66],[-24.72,4.09],[-23.26,7.25],[-21.55,8.78],[-19.07,9.79],[-16.81,9.67],[-14.15,7.75],[-14.7,15.89],[-7.84,16.82],[-8.57,21.4],[3.9,21.23],[3.68,17.03],[13.87,16.65],[14.12,27.67],[10.11,28.36],[10.55,33.68],[25.66,34.36],[26.09,14.72],[28.35,14.6],[28.86,-6.82],[26.4,-7.18],[26.27,-31.33],[10.96,-32.79],[10.82,-26.14],[4.79,-26.63],[4.16,-20.12],[-13.56,-21.3],[-13.81,-19.99],[-16.72,-19.83],[-17.01,-15.77],[-20.07,-15.45],[-22.41,-13.86],[-23.95,-12.16],[-24.76,-9.2]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd8c9aa', trim: 'ebe0c6', roof: 'a5654a', base: 'b5a88e', glass: '323a48', door: '4a3020' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-3,3.7,50,20,0] },
      h: 16,
      floors: [8,8],
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.5, rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.4 }
    },
    {
      of: 'plan',
      grow: -0.4,
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.5 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [24.2,3.7,6,12.4,0] },
      h: 18,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4, gableColor: 'd8c9aa' }
    },
    {
      of: { apse: [-27,3.7,8,180,6] },
      h: 13,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 3.5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [24.4,-6],
      w: 6.8,
      h: 27,
      stages: [2.4,1.2,1],
      shrink: 0.98,
      belfry: { n: 1, w: 1, h: 0.5, head: 'round' },
      top: 'flat'
    },
    {
      t: 'tower',
      at: [24.4,-6],
      w: 5.2,
      y: 27,
      h: 8.5,
      belfry: { n: 1, w: 2, h: 0.68, head: 'round' },
      top: 'flat',
      quoins: true
    },
    {
      t: 'tower',
      at: [24.4,-6],
      r: 2.3,
      n: 8,
      y: 35.5,
      h: 6,
      belfry: { n: 1, w: 0.9, h: 0.62, head: 'round' },
      top: 'bell',
      topH: 3,
      topColor: '3f4550',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [24.4,13.4],
      w: 6.8,
      h: 27,
      stages: [2.4,1.2,1],
      shrink: 0.98,
      belfry: { n: 1, w: 1, h: 0.5, head: 'round' },
      top: 'flat'
    },
    {
      t: 'tower',
      at: [24.4,13.4],
      w: 5.2,
      y: 27,
      h: 8.5,
      belfry: { n: 1, w: 2, h: 0.68, head: 'round' },
      top: 'flat',
      quoins: true
    },
    {
      t: 'tower',
      at: [24.4,13.4],
      r: 2.3,
      n: 8,
      y: 35.5,
      h: 6,
      belfry: { n: 1, w: 0.9, h: 0.62, head: 'round' },
      top: 'bell',
      topH: 3,
      topColor: '3f4550',
      finial: 'cross'
    },
    { t: 'portico', mass: 2, edge: 1, w: 12.4, depth: 3.4, h: 13, n: 4, r: 0.55, order: 'corinthian', ped: 3.2 },
    { t: 'door', mass: 2, edge: 1, w: 3, h: 6, head: 'round' },
    { t: 'window', mass: 2, edge: 1, y: 8, w: 2, h: 2.6, head: 'round' },
    { t: 'steps', mass: 2, edge: 1, w: 13, h: 0.6, n: 3, out: 4.4 }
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

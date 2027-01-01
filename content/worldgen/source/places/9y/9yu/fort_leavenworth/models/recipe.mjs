// Fort Leavenworth: Sherman, Grant and Sheridan Halls on the Main Post of Fort Leavenworth: a long cream stone range with gabled pavilions and a tall square clock tower under a green copper dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_leavenworth',
  title: 'Fort Leavenworth',
  anchor: [-94.9209215,39.3559424],
  heading: -0.131927,
  description: 'Sherman, Grant and Sheridan Halls on the Main Post of Fort Leavenworth: a long cream stone range with gabled pavilions and a tall square clock tower under a green copper dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cfc3a2', trim: 'ded5bb', roof: '74767a', base: '9a968a', door: '4a3a2c' },
  mat: { wall: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-41.5,7.6000000000000005,65.80000000000001,18.400000000000002] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [1,3] }
    },
    {
      of: { rect: [42.7,7.500000000000001,65.4,18.200000000000003] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [1,3] }
    },
    {
      of: { rect: [0.75,9.05,18.7,20.5] },
      h: 16,
      floors: [2.6,3.8,3.8,3.4,2.4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,4],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 30, over: 0.5, gables: [0,2] }
    },
    {
      of: { rect: [-57.55,-9.700000000000001,16.5,16.2] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [-25.299999999999997,-9.55,17.2,16.5] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [26.35,-9.65,16.700000000000003,16.900000000000002] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [58.7,-9.55,16,15.9] },
      h: 13.4,
      floors: [2.6,3.6,3.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { h: 0.45, w: 1 } }
      },
      courses: [1,3],
      base: { h: 2.6, out: 0.15, color: '9a968a' },
      cornice: 'classical',
      corniceColor: '8b7f68',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [76.1,7.3999999999999995,1.3999999999999915,13.6] },
      h: 6,
      floors: 2,
      face: 'blank',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.7,5],
      w: 7,
      d: 7,
      h: 33,
      stages: [3,2,1.2,1.2],
      belfry: { n: 2, w: 1.1, h: 2.8 },
      clock: { r: 1.25 },
      top: 'dome',
      topH: 4.6,
      topColor: '4f8a70',
      quoins: false,
      color: 'cfc3a2'
    },
    { t: 'portal', mass: 2, edge: 0, w: 4.4, h: 5.4, d: 0.9, doorW: 2.4, doorH: 3.8, rise: 1 },
    { t: 'steps', mass: 2, edge: 0, w: 7, n: 7, h: 1.6, out: 3 },
    { t: 'window', mass: 2, edge: 0, y: 13.6, w: 2.4, h: 2, head: 'round' },
    { t: 'dormers', mass: 0, edges: [0], bay: 4.4, w: 1, h: 1.2, in: 0.35, roof: 'shed' },
    { t: 'dormers', mass: 1, edges: [0], bay: 4.4, w: 1, h: 1.2, in: 0.35, roof: 'shed' },
    {
      t: 'chimneys',
      at: [[-70,7.5,19.5,1.3,1.3],[-25,7.5,19.5,1.3,1.3],[27,7.5,19.5,1.3,1.3],[71,7.5,19.5,1.3,1.3]],
      color: 'cfc3a2'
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

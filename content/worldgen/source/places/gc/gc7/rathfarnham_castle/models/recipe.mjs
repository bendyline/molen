// Rathfarnham Castle: Rathfarnham Castle: a whitewashed block with four projecting square corner towers topped by urns, a bow on the east side, flat parapets and a pillared door reached by steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rathfarnham_castle',
  title: 'Rathfarnham Castle',
  anchor: [-6.28363906,53.29805408],
  heading: 26.56505118,
  description: 'Rathfarnham Castle: a whitewashed block with four projecting square corner towers topped by urns, a bow on the east side, flat parapets and a pillared door reached by steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'dcdad2', trim: 'bcb9af', roof: '6a6c6e', base: 'a9a59a', glass: '343c44', door: '4a4038' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', base: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-0.45,-1.1,22.1,16.1,0] },
      h: 14.8,
      floors: [3.4,4.2,4,3],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        rows: { "0": { h: 0.45, w: 1 }, "3": { h: 0.45, w: 0.95 } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-11.3,-11.25,6.5,6.9,0] },
      y: 0.02,
      h: 16.4,
      floors: [3.4,4.4,4.3,4.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        rows: { "0": { h: 0.45, w: 1 }, "3": { h: 0.45, w: 0.95 } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [10.65,-11.45,6.5,7.6,0] },
      y: 0.02,
      h: 16.4,
      floors: [3.4,4.4,4.3,4.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        rows: { "0": { h: 0.45, w: 1 }, "3": { h: 0.45, w: 0.95 } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-11.2,10.1,6.8,7.8,0] },
      y: 0.02,
      h: 16.4,
      floors: [3.4,4.4,4.3,4.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        rows: { "0": { h: 0.45, w: 1 }, "3": { h: 0.45, w: 0.95 } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [10.75,9.9,7.3,8.4,0] },
      y: 0.02,
      h: 16.4,
      floors: [3.4,4.4,4.3,4.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        rows: { "0": { h: 0.45, w: 1 }, "3": { h: 0.45, w: 0.95 } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { apse: [10.6,-4.3,3.9,0,6,0.6] },
      h: 14.9,
      floors: [3.4,4.2,4,3],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.05,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'c9c6bc',
        frame: 'e8e6de',
        head: 'round',
        rows: { "0": { h: 0.45, head: 'flat' }, "3": { h: 0.45, head: 'flat' } }
      },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-14.200000000000001,-14.35],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.4,-14.35],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.4,-8.15],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.200000000000001,-8.15],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.75,-14.899999999999999],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.55,-14.899999999999999],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.55,-8],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.75,-8],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.25,6.55],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.149999999999999,6.55],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.149999999999999,13.649999999999999],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.25,13.649999999999999],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.45,6.050000000000001],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14.05,6.050000000000001],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14.05,13.75],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.45,13.75],
      slot: 'trim',
      color: '9c9a92',
      layers: [[17.3,0.3],[17.7,0.2],[18.1,0.45],[18.5,0.4],[18.9,0.08]]
    },
    { t: 'portico', mass: 0, edge: 2, w: 4.4, depth: 1.8, h: 3.6, n: 4, y: 2.2, order: 'doric', ped: 0, color: 'e4e2da' },
    { t: 'door', mass: 0, edge: 2, y: 2.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'steps', mass: 0, edge: 2, n: 10, w: 3.4, h: 2.2, out: 5 },
    { t: 'door', mass: 0, edge: 0, y: 3.4, w: 1.6, h: 3, head: 'round' },
    { t: 'box', at: [-0.45,0,7.85], size: [2.6,3.4,1.8], color: 'b9b5a9', deg: 0 },
    { t: 'box', at: [-2.0500000000000003,0,7.85], size: [0.62,3,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-2.6500000000000004,0,7.85], size: [0.62,2.5999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-3.25,0,7.85], size: [0.62,2.1999999999999997,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-3.85,0,7.85], size: [0.62,1.7999999999999998,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-4.45,0,7.85], size: [0.62,1.4,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-5.05,0,7.85], size: [0.62,0.9999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-5.6499999999999995,0,7.85], size: [0.62,0.5999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [-6.250000000000001,0,7.85], size: [0.62,0.19999999999999973,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [1.1500000000000001,0,7.85], size: [0.62,3,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [1.7500000000000002,0,7.85], size: [0.62,2.5999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [2.3499999999999996,0,7.85], size: [0.62,2.1999999999999997,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [2.9499999999999997,0,7.85], size: [0.62,1.7999999999999998,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [3.55,0,7.85], size: [0.62,1.4,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [4.1499999999999995,0,7.85], size: [0.62,0.9999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [4.749999999999999,0,7.85], size: [0.62,0.5999999999999996,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    { t: 'box', at: [5.3500000000000005,0,7.85], size: [0.62,0.19999999999999973,1.6], color: 'b9b5a9', deg: 0, near: 1 },
    {
      t: 'chimneys',
      at: [[-6,-3,18,2,0.8],[2,-3,18.4,1.4,0.8],[6.5,3,17.8,2.2,0.8],[-6,3,17.6,1.4,0.8]],
      color: '8e5a48'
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

// Mor Ephrem Syriac Orthodox Church: The Mor Ephrem Syriac Orthodox Church in Yesilkoy: a new church of pale pinkish stone whose front is one very tall arch between two square piers under a stepped cornice, with narrow arched side windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mor_ephrem_syriac_orthodox_church',
  title: 'Mor Ephrem Syriac Orthodox Church',
  anchor: [28.82461086,40.95978371],
  heading: 154.65382406,
  description: 'The Mor Ephrem Syriac Orthodox Church in Yesilkoy: a new church of pale pinkish stone whose front is one very tall arch between two square piers under a stepped cornice, with narrow arched side windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.55,19.54],[5.13,19.64],[5.2,13.68],[10.65,13.77],[10.92,7.41],[9,7.25],[9.47,-8.49],[12.91,-8.37],[13.18,-14.23],[10.05,-14.46],[10.05,-19.2],[-11.24,-19.55],[-11.32,-13.6],[-13.23,-13.76],[-13.42,-8.12],[-9.98,-7.98],[-10.41,14.52],[-4.46,14.6]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6c3ae', trim: 'e6d8c4', roof: 'b5a695', base: 'b3a391', glass: '30363e', door: '3f2e26' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: [5,8.5],
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.82, rows: { "0": { head: 'flat', h: 0.4 } } },
      faces: { "0": 'blank', "1": 'blank', "17": 'blank' },
      base: { h: 1, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-3.55,20,2.4,2.4,0] },
      y: 0.02,
      h: 17,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.15 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [4.15,20,2.4,2.4,0] },
      y: 0.02,
      h: 17,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.3,19.4,6,3.4,0] },
      y: 14.2,
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 16, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    { t: 'gate', at: [0.3,20.75], deg: 0, y: 9.4, w: 5.4, h: 4.82, thick: 0.9, arches: [{"w":5,"h":3.8}] },
    { t: 'cable', from: [-2.2,9.4,20.65], to: [2.8,9.4,20.65], sag: -2.6, r: 0.11, color: 'e9dcc8', near: 2 },
    {
      t: 'cable',
      from: [-2.02,9.4,20.349999999999998],
      to: [2.6199999999999997,9.4,20.349999999999998],
      sag: -2.42,
      r: 0.11,
      color: 'e9dcc8',
      near: 2
    },
    {
      t: 'cable',
      from: [-1.8400000000000003,9.4,20.049999999999997],
      to: [2.44,9.4,20.049999999999997],
      sag: -2.24,
      r: 0.11,
      color: 'e9dcc8',
      near: 2
    },
    { t: 'window', at: [0.3,19.6], deg: 0, y: 6.2, w: 4.4, h: 5.2, head: 'round', lights: [5,4] },
    { t: 'door', mass: 0, edge: 0, x: 4.9, w: 2.4, h: 4, head: 'round', surround: true },
    { t: 'box', at: [-3.55,1.6,21.25], size: [1.3,12.6,0.12], color: 'e6d8c4' },
    { t: 'box', at: [-3.55,14.6,21.25], size: [1.5,1.7,0.1], color: 'cdb9a3' },
    { t: 'box', at: [4.15,1.6,21.25], size: [1.3,12.6,0.12], color: 'e6d8c4' },
    { t: 'box', at: [4.15,14.6,21.25], size: [1.5,1.7,0.1], color: 'cdb9a3' },
    { t: 'steps', at: [0.3,21], deg: 0, n: 3, w: 4.6, h: 0.45, out: 1 }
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

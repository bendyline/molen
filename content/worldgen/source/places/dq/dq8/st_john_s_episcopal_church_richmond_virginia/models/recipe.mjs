// St. John's Episcopal Church (Richmond, Virginia): St. John's Church on Church Hill: a white clapboard church in a cross shape with a gray roof, and a slender white tower in front of the gable with a square stage, a smaller clock stage, an octagonal belfry, a cupola and a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_john_s_episcopal_church_richmond_virginia',
  title: 'St. John\'s Episcopal Church (Richmond, Virginia)',
  anchor: [-77.41966602,37.53135059],
  heading: 0,
  description: 'St. John\'s Church on Church Hill: a white clapboard church in a cross shape with a gray roof, and a slender white tower in front of the gable with a square stage, a smaller clock stage, an octagonal belfry, a cupola and a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dfdcd2', trim: 'efede6', roof: '666a70', base: '93655a', glass: '2e3438', door: '4a4038', gold: 'c0983c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: { rect: [0.4,1,14.3,28,0] },
      h: 5.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        sillAt: 0.2,
        frame: 'eceae2',
        trim: '3c4a42',
        surround: 'lintel',
        lights: [3,5],
        shutters: { color: '26402f', kind: 'louvre' }
      },
      faces: { "2": 'blank' },
      cornice: 'eaves',
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'gable', pitch: 31, dir: 90, over: 0.45, gableColor: 'dfdcd2' }
    },
    {
      of: { rect: [-0.2,2.4,18,9.2,0] },
      y: 0.02,
      h: 5.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        sillAt: 0.2,
        frame: 'eceae2',
        trim: '3c4a42',
        surround: 'lintel',
        lights: [3,5],
        shutters: { color: '26402f', kind: 'louvre' }
      },
      cornice: 'eaves',
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'gable', pitch: 31, dir: 0, over: 0.45, gableColor: 'dfdcd2' }
    },
    {
      of: { circle: [0.4,14.2,3.2,8,22.5] },
      y: 0.04,
      h: 5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.9,
        h: 0.62,
        sillAt: 0.2,
        frame: 'eceae2',
        trim: '3c4a42',
        surround: 'lintel',
        lights: [3,5],
        shutters: { color: '26402f', kind: 'louvre' }
      },
      cornice: 'eaves',
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'hip', pitch: 25, over: 0.4 }
    },
    {
      of: { rect: [0.4,-15,4.2,4.2,0] },
      y: 0.06,
      h: 10.2,
      floors: [1,1],
      face: 'blank',
      cornice: 'classical',
      base: { h: 0.6, out: 0.15 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.4,-15,3.2,3.2,0] },
      y: 10.2,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.4,-15,1.45,8,22.5] },
      y: 14.6,
      h: 3.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.1,
        w: 0.55,
        h: 0.7,
        sillAt: 0.14,
        frame: 'efede6',
        glass: '23221e',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 2, w: 1.7, h: 2.9, color: '3c4a42' },
    { t: 'window', mass: 3, edge: 2, y: 5, w: 1.2, h: 2.2, head: 'round', frame: 'efede6' },
    { t: 'rose', mass: 4, edge: 1, y: 1.6, r: 0.6, petals: 8, frame: 'efede6' },
    { t: 'rose', mass: 4, edge: 2, y: 1.6, r: 0.6, petals: 8, frame: 'efede6' },
    { t: 'rose', mass: 4, edge: 3, y: 1.6, r: 0.6, petals: 8, frame: 'efede6' },
    { t: 'clock', mass: 4, edge: 0, y: 1.6, r: 0.7, near: 2 },
    { t: 'window', mass: 0, edge: 2, x: 2.75, y: 1.3, w: 1.4, h: 2.8, frame: 'efede6' },
    { t: 'window', mass: 0, edge: 2, x: 11.55, y: 1.3, w: 1.4, h: 2.8, frame: 'efede6' },
    {
      t: 'cupola',
      at: [0.4,-15],
      y: 18.2,
      r: 0.95,
      drum: 1.2,
      rise: 1.1,
      shape: 'dome',
      dome: 'd8d6ce',
      wins: 6,
      lantern: 0
    },
    { t: 'finial', at: [0.4,-15], y: 20.4, kind: 'cross', h: 1.5, color: '3a3830' },
    { t: 'steps', mass: 3, edge: 2, w: 2.6, h: 0.45, n: 3, out: 0.5 }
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

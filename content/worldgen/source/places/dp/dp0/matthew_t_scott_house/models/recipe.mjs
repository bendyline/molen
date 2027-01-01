// Matthew T. Scott House: The house of the founder of Chenoa, Illinois: a two-storey clapboard front of the 1850s with a broad central gable, a chimney at each end and a porch along the whole front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'matthew_t_scott_house',
  title: 'Matthew T. Scott House',
  anchor: [-88.7180852,40.7472966],
  heading: 0.034588,
  description: 'The house of the founder of Chenoa, Illinois: a two-storey clapboard front of the 1850s with a broad central gable, a chimney at each end and a porch along the whole front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-3.29,6.79],[3.06,6.78],[3.07,-6.8],[-3.04,-6.78]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'ad9482', trim: '937a6a', roof: '8d8f8c', base: '7d7067', glass: '39444a', door: '5f473d', wall2: '80594a' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 6.7,
      floors: [3.6,3.1],
      face: {
        style: 'georgian',
        bay: 2.62,
        n: 5,
        w: 0.95,
        h: 0.62,
        lights: [2,2],
        surround: 'flat',
        trim: '7c5a4b',
        frame: '8f6a58',
        rows: { "0": { sillAt: 0.24, h: 0.6 } }
      },
      faces: {
        "0": {
          style: 'georgian',
          n: 2,
          bay: 3,
          w: 0.9,
          h: 0.55,
          lights: [2,2],
          surround: 'flat',
          trim: '7c5a4b',
          frame: '8f6a58'
        },
        "2": {
          style: 'georgian',
          n: 2,
          bay: 3,
          w: 0.9,
          h: 0.55,
          lights: [2,2],
          surround: 'flat',
          trim: '7c5a4b',
          frame: '8f6a58'
        }
      },
      base: { h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.45, verge: 'board' }
    }
  ],
  parts: [
    { t: 'gable', edge: 1, w: 6.6, h: 0.2, rise: 1.6, out: 0.1, back: 2.9 },
    {
      t: 'window',
      edge: 1,
      y: 7.05,
      w: 1.4,
      h: 0.7,
      head: 'round',
      lights: [4,1],
      surround: 'none',
      d: 0.1,
      trim: '8f6a58'
    },
    { t: 'relief', edge: 1, w: 13.3, y: 0.3, h: 0.25, d: 2.3, color: '7d6457' },
    {
      t: 'arcade',
      edge: 1,
      depth: 2.2,
      y: 0.55,
      h: 2.75,
      open: 2.45,
      bay: 2.55,
      n: 5,
      w: 2.42,
      thick: 0.1,
      head: 'segment',
      color: 'a18876',
      rise: 0.75,
      roofColor: '7f817f'
    },
    { t: 'door', edge: 1, y: 0.55, w: 1.5, h: 2.4, lights: [2,2], trim: '7c5a4b', color: '6d4a3e' },
    { t: 'relief', edge: 1, w: 1.7, y: 4.25, h: 1.8, d: 0.08, slot: 'glass', color: '39444a' },
    { t: 'relief', edge: 1, x: 5.92, w: 0.14, y: 4.2, h: 1.95, d: 0.12, color: '8f6a58' },
    { t: 'relief', edge: 1, x: 6.8, w: 0.14, y: 4.2, h: 1.95, d: 0.12, color: '8f6a58' },
    { t: 'relief', edge: 1, x: 7.68, w: 0.14, y: 4.2, h: 1.95, d: 0.12, color: '8f6a58' },
    { t: 'steps', edge: 1, n: 3, w: 2, h: 0.55, out: 2.4 },
    { t: 'chimneys', slot: 'wall2', at: [[0,6.1,10.7,0.75,0.95],[0,-6.1,10.7,0.75,0.95]], pots: 0 }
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

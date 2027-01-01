// Tyzenhauz Palace: Tyzenhauz Palace in Vilnius Old Town: a three-storey corner block round a courtyard, with a rusticated terracotta ground floor, salmon upper storeys with white window surrounds, an ornamented frieze under a heavy cornice and a tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tyzenhauz_palace',
  title: 'Tyzenhauz Palace',
  anchor: [25.28233278,54.68026955],
  heading: 62.241,
  description: 'Tyzenhauz Palace in Vilnius Old Town: a three-storey corner block round a courtyard, with a rusticated terracotta ground floor, salmon upper storeys with white window surrounds, an ornamented frieze under a heavy cornice and a tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'cf9477', wall2: 'b2683f', trim: 'ece8de', roof: '9c5844', base: '8a6450', glass: '39434d', door: '4c3424' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', wall2: 'stucco' },
  masses: [
    {
      of: { ring: [[-20.37,-16.99],[21.63,-20.44],[13.09,-7.19],[-7.54,-6.53]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.46, lights: [2,3], surround: 'none', frame: 'ece8de' },
      base: { h: 0.5 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-20.37,-16.99],[21.63,-20.44],[13.09,-7.19],[-7.54,-6.53]] },
      y: 4.2,
      h: 7.2,
      floors: [3.8,3.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8de',
        rows: { "0": { style: 'classical', w: 1.3, h: 0.66, surround: 'pediment' } }
      },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { ring: [[21.63,-20.44],[23.26,19.83],[14.1,11.3],[13.09,-7.19]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.46, lights: [2,3], surround: 'none', frame: 'ece8de' },
      base: { h: 0.5 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[21.63,-20.44],[23.26,19.83],[14.1,11.3],[13.09,-7.19]] },
      y: 4.2,
      h: 7.2,
      floors: [3.8,3.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8de',
        rows: { "0": { style: 'classical', w: 1.3, h: 0.66, surround: 'pediment' } }
      },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { ring: [[23.26,19.83],[1.34,19.6],[-22.55,17.56],[-8.42,9.98],[14.1,11.3]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.46, lights: [2,3], surround: 'none', frame: 'ece8de' },
      base: { h: 0.5 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[23.26,19.83],[1.34,19.6],[-22.55,17.56],[-8.42,9.98],[14.1,11.3]] },
      y: 4.2,
      h: 7.2,
      floors: [3.8,3.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8de',
        rows: { "0": { style: 'classical', w: 1.3, h: 0.66, surround: 'pediment' } }
      },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { ring: [[-22.55,17.56],[-20.37,-16.99],[-7.54,-6.53],[-8.42,9.98]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.46, lights: [2,3], surround: 'none', frame: 'ece8de' },
      base: { h: 0.5 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-22.55,17.56],[-20.37,-16.99],[-7.54,-6.53],[-8.42,9.98]] },
      y: 4.2,
      h: 7.2,
      floors: [3.8,3.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8de',
        rows: { "0": { style: 'classical', w: 1.3, h: 0.66, surround: 'pediment' } }
      },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [6.25], h: 0.62, out: 0.05, color: 'ddd6c6' },
    { t: 'bands', mass: 3, ys: [6.25], h: 0.62, out: 0.05, color: 'ddd6c6' },
    { t: 'bands', mass: 5, ys: [6.25], h: 0.62, out: 0.05, color: 'ddd6c6' },
    { t: 'bands', mass: 7, ys: [6.25], h: 0.62, out: 0.05, color: 'ddd6c6' },
    { t: 'door', at: [-21.75,4], deg: 90, w: 2.2, h: 3.2, head: 'round' },
    {
      t: 'chimneys',
      at: [[-14,-12,16,1.1,0.8],[4,-13.5,16,1.1,0.8],[18,0,16,0.8,1.1],[-14.5,6,16,0.8,1.1],[4,15,16,1.1,0.8]]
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

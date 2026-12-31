// Yungaba Immigration Centre: Yungaba at Kangaroo Point, the 1887 immigration depot: a long two storey cream building with gabled end pavilions, two tiers of verandahs between them and two square towers with pyramid roofs behind the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yungaba_immigration_centre',
  title: 'Yungaba Immigration Centre',
  anchor: [153.03647851,-27.46729314],
  heading: -90,
  description: 'Yungaba at Kangaroo Point, the 1887 immigration depot: a long two storey cream building with gabled end pavilions, two tiers of verandahs between them and two square towers with pyramid roofs behind the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.12,-13.4],[-3.71,-13.4],[-3.71,-16.84],[-12.46,-16.84],[-12.72,-11.28],[-26.76,-11.54],[-26.76,-15.25],[-34.71,-15.52],[-34.97,7.53],[-27.03,7.53],[-27.03,3.56],[-12.72,3.82],[-12.98,8.33],[-10.34,8.33],[-10.6,16.54],[12.45,16.8],[12.45,3.56],[27.02,3.82],[27.02,8.59],[34.7,8.86],[34.97,-16.05],[27.28,-16.31],[27.02,-13.13],[12.71,-13.4],[12.71,-16.84],[-2.12,-17.11]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'e6d9b8', trim: 'f2efe6', roof: '8c969c', base: '9a8c7c', door: '4a5a52', glass: '3c474f' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [4.5,4.1],
      face: { style: 'georgian', bay: 3.2, w: 1.25, h: 0.6, lights: [2,3], surround: 'flat' },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.45 }
    },
    {
      of: { rect: [-7.6,-4,5,5,0] },
      y: 0.02,
      h: 14.4,
      floors: [4.5,4.1,2.4,3.4],
      face: { style: 'arched', bay: 1.5, w: 0.75, h: 0.65, n: 3, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } },
      courses: [3],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'pyramid', rise: 2.8, over: 0.5, finial: 'spire' }
    },
    {
      of: { rect: [8.4,-4,5,5,0] },
      y: 0.02,
      h: 14.4,
      floors: [4.5,4.1,2.4,3.4],
      face: { style: 'arched', bay: 1.5, w: 0.75, h: 0.65, n: 3, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } },
      courses: [3],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'pyramid', rise: 2.8, over: 0.5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 14, x: 12.5, w: 11, depth: 2.6, h: 4.5, bay: 3.6, w2: 3, open: 3.7, color: 'e6d9b8' },
    {
      t: 'veranda',
      mass: 0,
      edge: 14,
      x: 12.5,
      w: 11,
      depth: 2.4,
      y: 4.5,
      h: 3.6,
      rise: 0.4,
      open: true,
      bay: 1.9,
      r: 0.08,
      rail: true,
      color: 'f2efe6'
    },
    { t: 'gable', mass: 0, edge: 14, x: 4.2, w: 7.6, rise: 2.5, out: 0.7, window: true },
    { t: 'gable', mass: 0, edge: 14, x: 20.9, w: 7.6, rise: 2.5, out: 0.7, window: true },
    { t: 'door', mass: 0, edge: 14, x: 12.5, w: 1.8, h: 3.2, y: 0.8, head: 'round' },
    { t: 'steps', mass: 0, edge: 14, x: 12.5, n: 5, w: 3.6, h: 0.8, out: 3.4 },
    { t: 'veranda', mass: 0, edges: [10], depth: 2.6, h: 4, rise: 0.35, bay: 2.4, r: 0.08, rail: true, color: 'f2efe6' },
    { t: 'veranda', mass: 0, edges: [16], depth: 2.6, h: 4, rise: 0.35, bay: 2.4, r: 0.08, rail: true, color: 'f2efe6' },
    {
      t: 'veranda',
      mass: 0,
      edges: [10],
      depth: 2.5,
      y: 4.5,
      open: true,
      h: 3.4,
      rise: 0.5,
      bay: 2.4,
      r: 0.08,
      rail: true,
      color: 'f2efe6'
    },
    {
      t: 'veranda',
      mass: 0,
      edges: [16],
      depth: 2.5,
      y: 4.5,
      open: true,
      h: 3.4,
      rise: 0.5,
      bay: 2.4,
      r: 0.08,
      rail: true,
      color: 'f2efe6'
    },
    { t: 'gable', mass: 0, edge: 7, w: 9, rise: 2.6, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 19, w: 9, rise: 2.6, out: 0.5, window: true },
    {
      t: 'chimneys',
      at: [[-20,-4,12.5,0.9,1.2],[21,-4,12.5,0.9,1.2],[-31,-4,12,0.9,1.2],[31,-4,12,0.9,1.2]],
      color: 'd5cfbe',
      slot: 'wall2'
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

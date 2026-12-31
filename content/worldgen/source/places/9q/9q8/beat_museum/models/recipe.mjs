// Beat Museum: The Beat Museum on Broadway in North Beach: a cream four-storey building with rounded bay windows over a brown stone storefront with a long bright red signboard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beat_museum',
  title: 'Beat Museum',
  anchor: [-122.40617312,37.79824203],
  heading: 80.538,
  description: 'The Beat Museum on Broadway in North Beach: a cream four-storey building with rounded bay windows over a brown stone storefront with a long bright red signboard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.35,9.3],[21.51,-7.42],[-12.7,-7.39],[-12.47,-8.78],[-20.11,-8.86],[-20.03,-5.02],[-21.19,-5.21],[-21.19,9.14]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'e3cb96', trim: 'f0e4c6', roof: '6a6560', base: '7a5a4a', glass: '2e383e', door: '26262a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [4.6,3.4,3.3,3.3],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'flat',
        trim: 'f0e4c6',
        rows: { "0": 'blank' }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'bay', edge: 0, u: 0.2, y: 4.8, w: 3, depth: 0.9, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 0, u: 0.5, y: 4.8, w: 3, depth: 0.9, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 0, u: 0.8, y: 4.8, w: 3, depth: 0.9, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 7, u: 0.12, y: 4.8, w: 2.8, depth: 0.8, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 7, u: 0.32, y: 4.8, w: 2.8, depth: 0.8, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 7, u: 0.68, y: 4.8, w: 2.8, depth: 0.8, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', edge: 7, u: 0.88, y: 4.8, w: 2.8, depth: 0.8, h: 9.6, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'relief', edge: 0, w: 16.4, y: 0, h: 3.3, d: 0.1, color: '262426' },
    { t: 'relief', edge: 0, u: 0.02, w: 0.7, y: 0, h: 3.4, d: 0.34, color: '8a5a48' },
    { t: 'relief', edge: 0, u: 0.34, w: 0.7, y: 0, h: 3.4, d: 0.34, color: '8a5a48' },
    { t: 'relief', edge: 0, u: 0.66, w: 0.7, y: 0, h: 3.4, d: 0.34, color: '8a5a48' },
    { t: 'relief', edge: 0, u: 0.98, w: 0.7, y: 0, h: 3.4, d: 0.34, color: '8a5a48' },
    { t: 'relief', edge: 0, w: 16.7, y: 3.3, h: 1.35, d: 0.5, color: 'b83034' },
    { t: 'relief', edge: 0, u: 0.2, w: 3.6, y: 4.05, h: 0.4, d: 0.62, color: 'f4f2ec' },
    { t: 'relief', edge: 0, u: 0.2, w: 2.6, y: 3.55, h: 0.35, d: 0.62, color: 'f4f2ec' },
    { t: 'relief', edge: 0, u: 0.8, w: 3.6, y: 4.05, h: 0.4, d: 0.62, color: 'f4f2ec' },
    { t: 'relief', edge: 0, u: 0.8, w: 2.6, y: 3.55, h: 0.35, d: 0.62, color: 'f4f2ec' },
    { t: 'relief', edge: 0, u: 0.94, w: 1.9, y: 2.4, h: 1.8, d: 0.7, color: 'e8c832' }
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

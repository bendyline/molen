// Negros Museum: Museum in the former provincial agriculture building in Bacolod: a white two-storey block whose front has six tall Corinthian columns on a high platform under a plain raised parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'negros_museum',
  title: 'Negros Museum',
  anchor: [122.9503691,10.6751645],
  heading: -0.385512,
  description: 'Museum in the former provincial agriculture building in Bacolod: a white two-storey block whose front has six tall Corinthian columns on a high platform under a plain raised parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: 'e8ebee', roof: 'a7a9a8', trim: 'f1f3f4', base: 'd9dcdd', glass: '46545c', door: '6a4f3a', metal: 'e8e8e6' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stucco' },
  masses: [
    {
      of: {
        ring: [[-13.6,-20.3],[0,-20.4],[0.1,-12.2],[-13.6,-12.4],[-13.7,-2.5],[-7,-2.4],[-7,5.3],[-13.8,5.3],[-13.8,19.4],[-7.6,19.4],[-7.6,23.5],[-12.7,23.4],[-12.8,32.6],[6.9,32.5],[6.8,25.3],[8.6,25.2],[8.4,16.1],[5,16.2],[4.9,1],[8.3,0.9],[8.3,-6.1],[13.8,-5.8],[14,-29.6],[-13.7,-29.8]]
      },
      h: 12.2,
      floors: [6.9,5.3],
      face: { style: 'georgian', bay: 4.4, w: 1.6, h: 0.5, lights: [4,4], surround: 'none' },
      faces: { "7": 'blank', "11": 'blank' },
      base: { h: 1.8, out: 0.12 },
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[-17.6,5.35],[-17.6,19.35],[-5.4,19.35],[-5.4,5.35]] },
      y: 12.25,
      h: 2.3,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 7,
      w: 13.4,
      depth: 3.7,
      y: 1.8,
      steps: 10,
      h: 10.45,
      cols: 6,
      r: 0.52,
      order: 'corinthian',
      ped: 0,
      entab: 1.45
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.27,
      y: 5.4,
      w: 1.7,
      h: 4.4,
      head: 'flat',
      surround: 'none',
      lights: [4,6],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.5,
      y: 5.4,
      w: 1.7,
      h: 4.4,
      head: 'flat',
      surround: 'none',
      lights: [4,6],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.73,
      y: 5.4,
      w: 1.7,
      h: 4.4,
      head: 'flat',
      surround: 'none',
      lights: [4,6],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.08,
      y: 2.9,
      w: 1.3,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,3],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.08,
      y: 7.7,
      w: 1.3,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,3],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.92,
      y: 2.9,
      w: 1.3,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,3],
      trim: 'dfe3e5'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      u: 0.92,
      y: 7.7,
      w: 1.3,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,3],
      trim: 'dfe3e5'
    },
    { t: 'door', mass: 0, edge: 7, u: 0.5, y: 1.8, w: 2.2, h: 3.1, surround: 'flat' },
    { t: 'window', mass: 0, edge: 11, u: 0.5, y: 7.2, w: 2, h: 3.6, head: 'round', lights: [4,5], trim: 'f1f3f4' },
    { t: 'balcony', mass: 0, edge: 11, u: 0.5, y: 7, w: 4.2, depth: 1.1, rail: 'e8e8e6' },
    { t: 'window', mass: 0, edge: 11, u: 0.5, y: 2.5, w: 3.2, h: 2.8, head: 'flat', lights: [6,3], trim: 'dfe3e5' }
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

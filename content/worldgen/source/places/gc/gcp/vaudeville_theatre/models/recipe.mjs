// Vaudeville Theatre: Narrow white stucco theatre front on the Strand with arched first-floor windows and a blue canopy with the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vaudeville_theatre',
  title: 'Vaudeville Theatre',
  anchor: [-0.1225688,51.5105034],
  heading: 323.13,
  description: 'Narrow white stucco theatre front on the Strand with arched first-floor windows and a blue canopy with the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'ece8de', trim: 'f6f3ea', base: '9a968c', roof: '5c5c5a', glass: '333d47', door: '222a48' },
  mat: { wall: 'stucco', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[2.5,22],[-6.1,22],[-6.1,34.3],[2.5,34.3]] },
      h: 19.4,
      floors: [4.6,4.4,3.6,3.4,3.4],
      base: { h: 0.3 },
      courses: [1,2,4],
      cornice: 'classical',
      face: 'blank',
      faces: {
        "2": {
          style: 'georgian',
          n: 4,
          w: 1.15,
          h: 0.66,
          surround: 'hood',
          rows: { "0": 'blank', "1": { style: 'arched', n: 4, w: 1.35, h: 0.76, surround: 'arch' }, "3": { surround: 'flat' } }
        }
      },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[2.5,22],[2.5,17.4],[5.8,17.6],[5.6,-27],[-3.8,-27],[-4.1,-0.8],[-6.2,-0.7],[-6.1,22]] },
      h: 14,
      color: '9c7a58',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[5.6,-34.6],[-3.75,-34.6],[-3.75,-27],[5.6,-27]] },
      h: 14.4,
      floors: [4.6,9.8],
      color: 'a8875c',
      base: { h: 0.4 },
      face: 'blank',
      faces: { "0": { style: 'georgian', n: 3, w: 1.3, h: 0.45, rows: { "0": 'blank' } } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 2, w: 8.6, depth: 1.7, y: 3.5, thick: 1.1, color: '1c2c66' },
    { t: 'boxes', slot: 'glass', color: '2a2420', at: [[-1.8,0,34.4,6.4,3.2,0.12]] },
    { t: 'boxes', slot: 'trim', color: '2c3a70', at: [[-5.7,0,34.45,0.6,3.5,0.35],[2.1,0,34.45,0.6,3.5,0.35]] },
    { t: 'boxes', slot: 'trim', color: '1a2036', at: [[-2.8,8.2,34.75,3.6,3.2,0.25]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd8d4c8', at: [[-1.8,19.55,34.55,6,0.9,0.14]] },
    { t: 'window', mass: 2, edge: 0, y: 6, w: 3.4, h: 6, head: 'round', lights: [4,5], trim: 'eae4d2', surround: 'arch' },
    { t: 'sign', at: [-1.88,36.15], deg: 0, y: 3.76, h: 0.55, text: 'VAUDEVILLE', color: 'f4ecd0', w: 5.8 },
    { t: 'sign', at: [-1.85,34.68], deg: 0, y: 19.75, h: 0.5, text: 'VAUDEVILLE THEATRE', color: '5a5648', w: 5.6 }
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

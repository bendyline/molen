// Ballaja Barracks: The Ballaja Barracks in Old San Juan: a huge square block in ochre stucco with white trim and three storeys of windows outside, and three tiers of white-pillared arches round the court inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballaja_barracks',
  title: 'Ballaja Barracks',
  anchor: [-66.11977694,18.46780202],
  heading: -10.954,
  description: 'The Ballaja Barracks in Old San Juan: a huge square block in ochre stucco with white trim and three storeys of windows outside, and three tiers of white-pillared arches round the court inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.23,42.16],[47.69,42.07],[47.83,-42.13],[-47.36,-42.1]],
      holes: [[[-25.69,-21.45],[-24.98,21.09],[29.11,20.3],[28.4,-22.24]]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c99a68', trim: 'eee6d6', base: '8d877c', roof: '9a8270', glass: '2c3032', door: '3a2a1e', wall2: 'b9745a' },
  mat: { wall: 'stucco', trim: 'plaster_lime', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [5.2,4.8,4.5],
      face: { bay: 4.4, w: 1.4, h: 0.56, surround: 'flat', trim: 'eee6d6' },
      courtFace: {
        style: 'arched',
        bay: 4.3,
        w: 3.1,
        h: 0.84,
        sillAt: 0.03,
        lights: [1,1],
        surround: 'arch',
        glass: '3a3230',
        trim: 'eee6d6'
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.1, coping: 'eee6d6' }
    },
    {
      of: { ring: [[-48.4,10],[-45,10],[-45,-10],[-48.4,-10]] },
      y: 0.02,
      h: 16.2,
      floors: [5.2,4.8,4.5],
      face: { bay: 4, w: 1.5, h: 0.6, surround: 'lintel', rows: { "1": { head: 'round', surround: 'arch' } } },
      pilasters: { bay: 4, w: 0.7, d: 0.25, color: 'eee6d6' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 3.4, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'balcony', mass: 1, edge: 3, y: 5.2, w: 9, depth: 1 },
    { t: 'balcony', mass: 1, edge: 3, y: 10, w: 9, depth: 1 },
    { t: 'flag', at: [-46,0], y: 17.4, h: 6, color: 'b9b4ac' }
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

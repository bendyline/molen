// Museum of Philippine Economic History: The Ynchausti building, a bahay na bato on the corner of J. M. Basa and Ortiz streets: a red brick ground floor with white-framed grilled arches, a projecting dark wooden upper floor with paired windows and a wide low roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_philippine_economic_history',
  title: 'Museum of Philippine Economic History',
  anchor: [122.57254385,10.69324367],
  heading: 37.875,
  description: 'The Ynchausti building, a bahay na bato on the corner of J. M. Basa and Ortiz streets: a red brick ground floor with white-framed grilled arches, a projecting dark wooden upper floor with paired windows and a wide low roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '9a4a38', wall2: '5c4030', trim: 'f0ece2', roof: '5a4438', base: '7c3a2e', glass: '2c2a27', door: '2a2220' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: {
        ring: [[13.8,18.5],[18.3,14.7],[21.3,-17.8],[4.8,-17.5],[4.8,-11.2],[-1.5,-11.2],[-1.8,-18.3],[-18,-18.1],[-17.4,-7.3],[-21,-7.2],[-19.9,17.7]]
      },
      h: 4.4,
      floors: 1,
      face: {
        bay: 4.1,
        w: 2.4,
        h: 2.5,
        sillAt: 0.24,
        head: 'segment',
        surround: 'arch',
        lights: [5,4],
        frame: '2a2422',
        trim: 'f0ece2',
        glass: '23211f'
      },
      base: { h: 1.1, out: 0.08 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: {
        ring: [[13.8,18.5],[18.3,14.7],[21.3,-17.8],[4.8,-17.5],[4.8,-11.2],[-1.5,-11.2],[-1.8,-18.3],[-18,-18.1],[-17.4,-7.3],[-21,-7.2],[-19.9,17.7]]
      },
      grow: 0.7,
      y: 4.4,
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: {
        bay: 3.6,
        w: 2.2,
        h: 2.3,
        sillAt: 0.3,
        head: 'round',
        surround: 'flat',
        lights: [6,5],
        frame: '3a2a20',
        trim: '4a3226',
        glass: '8a8474'
      },
      cornice: 'simple',
      corniceColor: '3f2c22',
      pilasters: { bay: 3.6, w: 0.28, d: 0.14, color: '46301f', caps: false },
      roof: { type: 'hip', pitch: 20, over: 1.1 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0.1,1.1], h: 0.24, d: 0.12, color: '3f2c22' },
    { t: 'bands', mass: 0, ys: [4.15], h: 0.3, d: 0.1, color: '8c8880' },
    { t: 'fins', mass: 0, edge: 0, bay: 4.1, w: 0.18, d: 0.7, y: 3.7, h: 0.7, color: '2e2420' },
    { t: 'fins', mass: 0, edge: 1, bay: 4.1, w: 0.18, d: 0.7, y: 3.7, h: 0.7, color: '2e2420' },
    { t: 'fins', mass: 0, edge: 10, bay: 4.1, w: 0.18, d: 0.7, y: 3.7, h: 0.7, color: '2e2420' }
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

// Sakıp Sabancı Museum: The Atlı Köşk of the Sakıp Sabancı Museum on the Bosphorus at Emirgan: a white neoclassical mansion of two tall storeys on a raised basement, with shuttered windows, a strong cornice and a terrace balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sak_p_sabanc_museum',
  title: 'Sakıp Sabancı Museum',
  anchor: [29.05561929,41.10602935],
  heading: -74.055,
  description: 'The Atlı Köşk of the Sakıp Sabancı Museum on the Bosphorus at Emirgan: a white neoclassical mansion of two tall storeys on a raised basement, with shuttered windows, a strong cornice and a terrace balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[2.05,-9.48],[2.09,-11.83],[-5.27,-11.37],[-5.05,-9.79],[-11.2,-9.21],[-10.3,4.58],[-11.45,4.67],[-11.04,10.17],[-3.7,9.71],[-3.51,12],[12.07,10.82],[11.45,3.75],[10.06,2.97],[9.14,-10.1]]
    }
  ],
  parts: []
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'ece8dc', trim: 'f6f3ea', base: 'c4beb0', roof: '8a867e', glass: '56646a', door: '4a5654' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [5,4.6],
      base: { h: 1.8, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      quoins: true,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.4,
        h: 0.66,
        surround: 'lintel',
        trim: 'f6f3ea',
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[7,-6],[-6,-6],[-6,7],[7,7]] },
      y: 11.4,
      h: 1.6,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16, over: 0.4 }
    }
  ],
  parts: [
    { t: 'portico', edge: 9, u: 0.5, w: 7, depth: 1.6, y: 0, h: 5.4, n: 4, r: 0.28, order: 'doric', ped: 0, rows: 1 },
    { t: 'balustrade', edges: [9], y: 6.5 },
    { t: 'window', edge: 9, u: 0.5, y: 6.8, w: 5.6, h: 3.6, head: 'flat', lights: [5,3], surround: 'flat' },
    { t: 'door', edge: 9, u: 0.5, w: 2.6, h: 3.6, head: 'flat', steps: 4 },
    { t: 'wall', path: [[-13,13.6],[13.5,14.4]], thick: 0.35, h: 1.2, color: 'e4e0d4' },
    { t: 'chimneys', at: [[-8,-4,13.6,0.9,0.7],[7,-4,13.6,0.9,0.7]], pots: 0 }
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

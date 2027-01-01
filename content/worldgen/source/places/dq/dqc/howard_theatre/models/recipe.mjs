// Howard Theatre: Cream theatre front with a curving parapet and statue, an arched entrance, a blade sign reading HOWARD and red brick sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'howard_theatre',
  title: 'Howard Theatre',
  anchor: [-77.021093,38.9153107],
  heading: 0,
  description: 'Cream theatre front with a curving parapet and statue, an arched entrance, a blade sign reading HOWARD and red brick sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e0d2ae', trim: 'f4eedc', base: 'b4a688', roof: '6a6660', glass: '2c3c4a', door: '8a6a30' },
  mat: { wall: 'stucco', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[12.35,-14.8],[-12.35,-14.8],[-12.35,-11],[12.35,-11]] },
      h: 14.6,
      floors: [5,3.4,3.4,2.8],
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      face: { style: 'georgian', n: 7, w: 1.15, h: 0.55, surround: 'flat', rows: { "3": { h: 0.4 } } },
      faces: { "2": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[12.3,-11],[-12.3,-11],[-12.3,14.2],[12.3,14.2]] },
      h: 13.4,
      floors: 3,
      color: '96503c',
      face: { style: 'georgian', bay: 4.4, w: 1, h: 0.5, rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.2,1],[0.22,0.8],[0.3,0.55],[0.4,0.45],[0.74,0.45],[0.76,0.75],[0.84,0.75],[0.86,0.35],[1,0.35]],
      h: 3.4,
      thick: 0.6
    },
    { t: 'portal', mass: 0, edge: 0, w: 7.6, h: 6.8, d: 0.8, doorW: 4, doorH: 3.8, color: 'f4eedc' },
    { t: 'front', mass: 0, edge: 0, shape: 'arch', w: 7.6, h: 1.7, y: 6.8, out: 0.8, thick: 0.8, color: 'f4eedc' },
    { t: 'column', at: [-3,-15.9], y: 0, h: 4.6, r: 0.28, color: 'f8f4ea' },
    { t: 'column', at: [3,-15.9], y: 0, h: 4.6, r: 0.28, color: 'f8f4ea' },
    { t: 'window', mass: 0, edge: 0, y: 8.3, w: 3.6, h: 2.8, head: 'round' },
    { t: 'boxes', slot: 'trim', color: '2e2c28', at: [[0,4.55,-15.72,4.2,1.3,0.14]] },
    { t: 'boxes', slot: 'trim', color: '1a2238', at: [[11.4,4.6,-15.5,1.5,9.9,0.3]] },
    { t: 'boxes', slot: 'trim', color: 'f4eedc', at: [[0,17.4,-15,1.5,2,0.6]] },
    { t: 'statue', at: [0,-15], y: 19.3, h: 1.8, color: '7a8a90' },
    { t: 'flag', at: [-9,-14.4], y: 14.6, h: 4.4, color: 'e8e8ee' },
    { t: 'flag', at: [-3.4,-14.4], y: 14.6, h: 4.4, color: 'b22234' },
    { t: 'flag', at: [3.4,-14.4], y: 14.6, h: 4.4, color: 'e8e8ee' },
    { t: 'flag', at: [9,-14.4], y: 14.6, h: 4.4, color: 'b22234' },
    { t: 'sign', at: [0,-15.86], deg: 180, y: 4.78, h: 0.3, text: 'HOWARD\nTHEATRE', color: 'f0e4b8', w: 3.8 },
    { t: 'sign', at: [11.4,-15.72], deg: 180, y: 4.85, h: 1.1, text: 'H\nO\nW\nA\nR\nD', color: 'f4f2e8', weight: 0.18 }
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

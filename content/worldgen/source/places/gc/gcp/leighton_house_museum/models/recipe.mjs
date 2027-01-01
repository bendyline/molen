// Leighton House Museum: Leighton House in Holland Park: a red brick studio house with a deep bracketed cornice and stone doorcase, the Arab Hall with its small dome at the west and a brown brick studio wing with a glass roof light at the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leighton_house_museum',
  title: 'Leighton House Museum',
  anchor: [-0.20311841,51.49861071],
  heading: -29.745,
  description: 'Leighton House in Holland Park: a red brick studio house with a deep bracketed cornice and stone doorcase, the Arab Hall with its small dome at the west and a brown brick studio wing with a glass roof light at the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a04c36', trim: 'd8c9a6', roof: '55534f', base: '8a4634', glass: '2f3b44', door: '26282a', wall2: '7d5a44' },
  mat: { wall: 'brick', roof: 'slate', wall2: 'brick' },
  masses: [
    {
      of: { rect: [-2.5999999999999996,4.7,16,11.4,0] },
      h: 13,
      floors: [4.6,4.4,4],
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.66, surround: 'flat', rows: { "2": { h: 0.5 } } },
      courses: [1,2],
      cornice: 'eaves',
      dentils: true,
      corniceScale: 1.6,
      corniceColor: 'd8c9a6',
      roof: { type: 'hip', pitch: 20, over: 0.8 }
    },
    {
      of: { rect: [11.600000000000001,4.300000000000001,10.000000000000002,9,0] },
      h: 11.4,
      floors: [4.6,6.8],
      slot: 'wall2',
      face: { style: 'mill', bay: 2.4, w: 1.6, rows: { "1": 'blank' } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [2,-5.1,22,8.2,0] },
      h: 11,
      floors: 3,
      face: 'georgian',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-13.8,0.7000000000000002,6.4,13.4,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'islamic', bay: 3, w: 0.8, rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.6, gap: 0.5, h: 0.8, style: 'pointed' } },
      y: 0.04
    },
    {
      of: { rect: [6,2,1.1999999999999993,4,0] },
      h: 9,
      face: 'blank',
      slot: 'trim',
      roof: { type: 'flat' },
      cornice: 'none',
      y: 0.06
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, u: 0.73, w: 3, h: 4.2, d: 0.5, doorW: 1.6, doorH: 3, rise: 0.5 },
    { t: 'dome', at: [-13.8,1], y: 7.6, r: 2.6, drum: 1.6, rise: 2.4, n: 12, shape: 'pointed', dome: '6f7470', wins: 8 },
    { t: 'boxes', slot: 'glass', at: [[11.6,11.5,6.5,9,2,2.4]] },
    { t: 'boxes', slot: 'trim', at: [[11.6,13.5,6.5,9.4,0.3,2.8]] },
    { t: 'chimneys', at: [[-9.6,3,16.4,0.9,1.6],[4.4,3,16.4,0.9,1.6]], pots: 3 },
    { t: 'wall', path: [[-17,12.4],[2,12.4]], h: 1.3, thick: 0.35, color: '8a4634' },
    { t: 'wall', path: [[5.5,12.4],[16.6,12.4]], h: 1.3, thick: 0.35, color: '6e4a3a' }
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

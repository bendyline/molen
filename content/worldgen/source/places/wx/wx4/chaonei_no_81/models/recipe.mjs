// Chaonei No. 81: A ruinous brick mansion with grey stone quoins, a diamond-slate mansard with arched dormers and a columned porch carrying a balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chaonei_no_81',
  title: 'Chaonei No. 81',
  anchor: [116.42299414,39.92359432],
  heading: 0,
  description: 'A ruinous brick mansion with grey stone quoins, a diamond-slate mansard with arched dormers and a columned porch carrying a balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.67,3.75],[9.11,3.75],[9.11,-3.12],[-9.67,-3.12]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a47159', trim: 'a9a195', roof: '56657a', base: '8d877d', glass: '2e3236', door: '2c2622' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      grow: 0.7,
      h: 9,
      floors: [1.1,4.1,3.8],
      face: { bay: 3.4, w: 1.15, h: 0.66, surround: 'flat', trim: 'a9a195', rows: { "0": 'blank' } },
      base: { h: 1.1, out: 0.15 },
      courses: [1,2],
      quoins: 'a9a195',
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.3, lowerRise: 3, upper: 18 }
    },
    {
      of: { ring: [[4.6,4.9],[10.4,4.9],[10.4,-3.8],[4.6,-3.8]] },
      h: 9.2,
      y: 0.02,
      floors: [1.1,4.1,3.8],
      face: { bay: 2.8, w: 1.2, h: 0.68, surround: 'flat', trim: 'a9a195', rows: { "0": 'blank' } },
      quoins: 'a9a195',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.2, lowerRise: 3.2, upper: 18 }
    },
    {
      of: { apse: [10.4,-1,2.3,0,6,0.4] },
      h: 5.2,
      y: 0.02,
      floors: [1.1,4.1],
      color: '968d80',
      face: { bay: 1.8, w: 0.9, h: 0.66, rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0,2], bay: 3.5, w: 1.4, h: 1.7, in: 0.3, roof: 'round', color: 'a9a195' },
    { t: 'dormers', mass: 1, edges: [0,1,2], n: 1, w: 1.4, h: 1.7, in: 0.3, roof: 'round', color: 'a9a195' },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 3.6,
      depth: 1.8,
      y: 1.1,
      h: 3.9,
      n: 2,
      r: 0.24,
      order: 'ionic',
      ped: 0,
      rail: 0
    },
    { t: 'balcony', mass: 0, edge: 0, w: 3.8, depth: 1.8, y: 5.2, color: 'a9a195' },
    { t: 'door', mass: 0, edge: 0, w: 1.6, h: 2.9, y: 1.1, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 3, h: 1.1, out: 1.6 },
    { t: 'rose', mass: 0, edge: 0, u: 0.2, y: 7.3, r: 0.55, petals: 4 },
    { t: 'chimneys', at: [[-6,-1.5,14.2,1,0.8],[2.5,-1.5,14.2,1,0.8]], color: '9a6b58' }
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

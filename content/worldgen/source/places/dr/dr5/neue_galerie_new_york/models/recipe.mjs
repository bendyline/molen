// Neue Galerie New York: The Neue Galerie in the William Starr Miller House on Fifth Avenue: a rusticated limestone base, red brick upper floors with stone quoins and tall windows, and a slate mansard with dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'neue_galerie_new_york',
  title: 'Neue Galerie New York',
  anchor: [-73.96024008,40.78122411],
  heading: 30.256,
  description: 'The Neue Galerie in the William Starr Miller House on Fifth Avenue: a rusticated limestone base, red brick upper floors with stone quoins and tall windows, and a slate mansard with dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[15.45,6.72],[15.24,-7.55],[-7.02,-7.13],[-7.03,-5.81],[-15.14,-5.79],[-14.8,7.36]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd8d0c0', wall2: '93503f', trim: 'e4ddce', base: 'b4ac9e', roof: '56606c', glass: '2f3942', door: '17191b' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.6,3.8],
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      face: { style: 'georgian', bay: 3.7, w: 1.6, h: 0.64, surround: 'flat', rows: { "1": { h: 0.55 } } },
      faces: { "5": 'blank' },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 8.4,
      h: 8.8,
      floors: [5,3.8],
      slot: 'wall2',
      base: false,
      quoins: 'e4ddce',
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.55,
        h: 0.72,
        sillAt: 0.12,
        surround: 'pediment',
        trim: 'e4ddce',
        rows: { "1": { h: 0.66, surround: 'flat' } }
      },
      faces: { "5": 'blank' },
      roof: { type: 'mansard', lower: 2, lowerRise: 4, upper: 14, color: '56606c' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.3], h: 0.09, out: 0.07, color: 'c4bcac', near: 2 },
    { t: 'bands', mass: 0, ys: [2], h: 0.09, out: 0.07, color: 'c4bcac', near: 2 },
    { t: 'bands', mass: 0, ys: [2.7], h: 0.09, out: 0.07, color: 'c4bcac', near: 2 },
    { t: 'bands', mass: 0, ys: [3.4], h: 0.09, out: 0.07, color: 'c4bcac', near: 2 },
    { t: 'bands', mass: 0, ys: [4.1], h: 0.09, out: 0.07, color: 'c4bcac', near: 2 },
    { t: 'portal', mass: 0, edge: 4, w: 4, h: 6, d: 0.4, doorW: 2.4, doorH: 4.8, rise: 0.6, color: 'cfc6b4' },
    { t: 'dormers', mass: 1, edge: 4, n: 3, w: 1.6, h: 2, in: 0.4, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 1, n: 5, w: 1.6, h: 2, in: 0.4, roof: 'gable' },
    { t: 'balcony', mass: 1, edge: 1, u: 0.2, w: 2.6, depth: 0.5, y: 0.4, rail: '1c1e20' },
    { t: 'balcony', mass: 1, edge: 1, u: 0.5, w: 2.6, depth: 0.5, y: 0.4, rail: '1c1e20' },
    { t: 'balcony', mass: 1, edge: 1, u: 0.8, w: 2.6, depth: 0.5, y: 0.4, rail: '1c1e20' },
    { t: 'balcony', mass: 1, edge: 4, w: 4, depth: 0.7, y: 0.4, rail: '1c1e20' },
    { t: 'chimneys', at: [[10,-3,25,2,0.9],[-4,2,25,2,0.9],[-12,0,25,1.6,0.9]], pots: 3, color: '93503f' }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

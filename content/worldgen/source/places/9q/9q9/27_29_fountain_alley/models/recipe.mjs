// 27-29 Fountain Alley: Narrow brick shop building on Fountain Alley in San Jose, three storeys high. Salmon-colored piers and moldings frame a cream front with two tall windows on each upper floor above a shop with three windows and a recessed doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: '27_29_fountain_alley',
  title: '27-29 Fountain Alley',
  anchor: [-121.889615,37.33633],
  heading: -30,
  description: 'Narrow brick shop building on Fountain Alley in San Jose, three storeys high. Salmon-colored piers and moldings frame a cream front with two tall windows on each upper floor above a shop with three windows and a recessed doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'e2d6bd',
    wall2: 'c98d6e',
    roof: '8c8a84',
    trim: 'ece2cc',
    base: 'cfc3aa',
    glass: '34423f',
    door: '4a4038',
    metal: '26282a'
  },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-20.45,25.05],[-13.19,24.85],[-13.45,7.71],[-20.78,7.59]] },
      h: 12.3,
      floors: [4.7,3.9,3.7],
      face: 'blank',
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.7, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2,
      y: 5.45,
      w: 1.9,
      h: 2.35,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: 'ece2cc'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2,
      y: 9.3,
      w: 1.9,
      h: 2.35,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: 'ece2cc'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.25,
      y: 5.45,
      w: 1.9,
      h: 2.35,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: 'ece2cc'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.25,
      y: 9.3,
      w: 1.9,
      h: 2.35,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: 'ece2cc'
    },
    { t: 'relief', mass: 0, edge: 0, x: 2, w: 2.5, y: 5.2, h: 0.2, d: 0.26, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, x: 2, w: 2.5, y: 9.05, h: 0.2, d: 0.26, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, x: 5.25, w: 2.5, y: 5.2, h: 0.2, d: 0.26, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, x: 5.25, w: 2.5, y: 9.05, h: 0.2, d: 0.26, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, x: 0.36, w: 0.62, y: 4.75, h: 7, d: 0.17, slot: 'wall2', color: 'c98d6e' },
    { t: 'relief', mass: 0, edge: 0, x: 6.9, w: 0.62, y: 4.75, h: 7, d: 0.17, slot: 'wall2', color: 'c98d6e' },
    { t: 'relief', mass: 0, edge: 0, x: 3.63, w: 0.42, y: 4.75, h: 7, d: 0.17, slot: 'wall2', color: 'c98d6e' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 4.3, h: 0.42, d: 0.24, color: 'cf9a7c' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 4.72, h: 0.16, d: 0.33, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 8.35, h: 0.3, d: 0.23, color: 'cf9a7c' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 11.75, h: 0.42, d: 0.3, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 12.17, h: 0.18, d: 0.5, color: 'cf9a7c' },
    { t: 'relief', mass: 0, edge: 0, w: 7.3, y: 12.35, h: 0.22, d: 0.66, color: 'ece2cc' },
    { t: 'relief', mass: 0, edge: 0, w: 6.9, y: 11.95, h: 0.2, d: 0.4, color: 'ece2cc' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.1,
      y: 1,
      w: 1.05,
      h: 2.6,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      trim: '26282a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.5,
      y: 1,
      w: 1.05,
      h: 2.6,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      trim: '26282a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.9,
      y: 1,
      w: 1.05,
      h: 2.6,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      trim: '26282a'
    },
    { t: 'door', mass: 0, edge: 0, x: 5.95, w: 1.25, h: 2.9, surround: 'flat', trim: 'ece2cc', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 0, x: 3.9, w: 3.4, y: 3.75, h: 0.5, d: 0.3, color: 'd8752f' },
    { t: 'relief', mass: 0, edge: 0, x: 3.9, w: 3.6, y: 3.68, h: 0.64, d: 0.22, color: 'f1ece0' },
    {
      t: 'rods',
      color: '26282a',
      lines: [[[-14.9,4.1,25],[-14.9,4.6,25.9],0.05],[[-14.9,4.6,25.9],[-14.9,5.1,25.9],0.07]]
    },
    { t: 'turned', at: [-14.9,25.9], slot: 'glass', color: 'e9ecec', layers: [[5.1,0.16],[5.5,0.24],[5.7,0.06]] }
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

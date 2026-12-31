// Paramount Theatre (Oakland, California): High gilded Art Deco end, two tall patterned panels framing a vertical blade sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paramount_theatre_oakland_california',
  title: 'Paramount Theatre (Oakland, California)',
  anchor: [-122.2685039,37.8098558],
  heading: 282.804,
  description: 'High gilded Art Deco end, two tall patterned panels framing a vertical blade sign.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-17.47,10.32],[-24.98,40.08],[-10.35,43.77],[-2.47,15.62],[12.31,14.68],[15.4,-14.33],[15.81,-23.14],[15.34,-30.53],[18.15,-43.74],[-16.94,-43.75],[-20.5,-29.64],[-16.4,-28.64],[-23.24,-8.69],[-26.69,8.05]]
    },
    {
      ring: [[28.25,13.47],[28.41,0.37],[22.81,0.19],[20.78,-1.29],[15.87,-1.62],[16.39,-4.64],[18.05,-4.78],[18.24,-13.53],[15.4,-14.33],[12.61,13.88]]
    },
    { ring: [[19.6,-23.51],[19.34,-29.98],[27.47,-30.38],[27.81,-43.76],[18.15,-43.74],[15.34,-30.53],[15.81,-23.14]] },
    { ring: [[-16.4,-28.64],[-20.5,-29.64],[-26.16,-8.76],[-23.24,-8.69]] }
  ]
};

const design = {
  front: 8,
  tone: { wall: 'b98a5e', trim: 'd8b483', roof: '77736a', base: '4b3a30', glass: '2d3338', gold: 'd9a441', wall2: 'c49a55' },
  mat: { wall: 'brick', wall2: 'tile_ceramic', roof: 'membrane', trim: 'tile_ceramic' },
  masses: [
    { of: 'part:0', h: 27, floors: 1, face: 'blank', cornice: 'band', roof: { type: 'flat', parapet: 1.2 } },
    {
      of: { ring: [[-24.98,40.08],[-10.35,43.77],[-8.4,36.6],[-23.1,32.9]] },
      h: 33.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-16.6,-43.4],[15.6,-43.4],[14.2,-20],[-21.6,-20]] },
      y: 27.6,
      h: 6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.8 }
    },
    { of: 'part:1', h: 5.4, floors: 1, face: 'shop', roof: { type: 'flat', parapet: 0.8 } },
    { of: 'part:2', h: 5.4, floors: 1, face: 'shop', roof: { type: 'flat', parapet: 0.8 } },
    { of: 'part:3', h: 5.4, floors: 1, face: 'shop', roof: { type: 'flat', parapet: 0.8 } }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 4.7, y: 7, h: 24.6, d: 0.16, color: '8c5a34', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 3.9, y: 7.8, h: 23, d: 0.24, color: 'd0a050' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 1.5, y: 8.6, h: 17, d: 0.4, color: '9c4634' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 1.1, y: 25.8, h: 2.2, d: 0.5, color: 'e6c48c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 3, y: 21.6, h: 0.6, d: 0.42, color: '3f6f66' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 3, y: 14.6, h: 0.6, d: 0.42, color: '3f6f66' },
    { t: 'relief', mass: 1, edge: 0, x: 2.95, w: 3.4, y: 9, h: 0.8, d: 0.42, color: '3f6f66' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 12.149999999999999,
      w: 4.7,
      y: 7,
      h: 24.6,
      d: 0.16,
      color: '8c5a34',
      slot: 'trim'
    },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 3.9, y: 7.8, h: 23, d: 0.24, color: 'd0a050' },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 1.5, y: 8.6, h: 17, d: 0.4, color: '9c4634' },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 1.1, y: 25.8, h: 2.2, d: 0.5, color: 'e6c48c' },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 3, y: 21.6, h: 0.6, d: 0.42, color: '3f6f66' },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 3, y: 14.6, h: 0.6, d: 0.42, color: '3f6f66' },
    { t: 'relief', mass: 1, edge: 0, x: 12.149999999999999, w: 3.4, y: 9, h: 0.8, d: 0.42, color: '3f6f66' },
    { t: 'relief', mass: 1, edge: 0, w: 1.5, y: 6.4, h: 27.6, d: 2.6, color: '7a2f28' },
    { t: 'relief', mass: 1, edge: 0, w: 1.7, y: 6.2, h: 28, d: 2.2, color: 'd9a441' },
    { t: 'canopy', mass: 1, edge: 0, w: 14.4, depth: 4.6, y: 4.2, thick: 1.5, color: 'd9a441' },
    { t: 'relief', mass: 1, edge: 0, w: 12.8, y: 0.1, h: 3.9, d: 0.2, slot: 'glass', color: '2d3338' }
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

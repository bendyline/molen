// Archaeological Museum of Argos: Archaeological museum in Argos: a tall pale block with a flat top, flag pole, pilaster strips, a band of dark upper windows and a deep double door, with lower wings behind and beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_argos',
  title: 'Archaeological Museum of Argos',
  anchor: [22.72693162,37.63441042],
  heading: 26.565,
  description: 'Archaeological museum in Argos: a tall pale block with a flat top, flag pole, pilaster strips, a band of dark upper windows and a deep double door, with lower wings behind and beside it.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[3.09,2.61],[6.37,2.82],[6.05,13.29],[17.05,13.61],[17.69,-13.15],[6.37,-13.57],[6.16,-4.48],[7.75,-4.48],[7.75,-1.3],[3.2,-1.41]]
    },
    { ring: [[-21.44,-10.5],[-21.65,-1.94],[7.75,-1.3],[7.75,-4.48],[6.16,-4.48],[6.15,-9.76]] },
    { ring: [[17.37,-6.38],[21.18,-6.17],[21.39,-8.92],[17.58,-9.13]] }
  ]
};

const design = {
  front: 3,
  tone: { wall: 'd8cdb4', trim: 'e2d9c4', roof: '8d877b', base: 'b5ac98', glass: '2d2c27', door: '2e2a22' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  ground: false,
  masses: [
    {
      of: 'part:0',
      h: 9.2,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.7, h: 0.5, surround: 'flat', frame: '3a382f' },
      faces: { "2": 'blank' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:1',
      h: 5.2,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 1.6, h: 0.5, frame: '3a382f' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    { of: 'part:2', h: 3.4, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.2 } }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 2, u: 0.035, y: 0.7, w: 0.55, h: 7.55, d: 0.2, color: 'e2d9c4' },
    { t: 'relief', mass: 0, edge: 2, u: 0.31, y: 0.7, w: 0.55, h: 7.55, d: 0.2, color: 'e2d9c4' },
    { t: 'relief', mass: 0, edge: 2, u: 0.69, y: 0.7, w: 0.55, h: 7.55, d: 0.2, color: 'e2d9c4' },
    { t: 'relief', mass: 0, edge: 2, u: 0.965, y: 0.7, w: 0.55, h: 7.55, d: 0.2, color: 'e2d9c4' },
    { t: 'relief', mass: 0, edge: 2, u: 0.5, y: 8.25, w: 11, h: 0.35, d: 0.42, color: 'c9bea6' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.17,
      y: 6.4,
      w: 2.1,
      h: 1.55,
      head: 'flat',
      surround: 'none',
      lights: [4,3],
      frame: '3a382f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.5,
      y: 6.4,
      w: 3.6,
      h: 1.55,
      head: 'flat',
      surround: 'none',
      lights: [7,3],
      frame: '3a382f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.83,
      y: 6.4,
      w: 2.1,
      h: 1.55,
      head: 'flat',
      surround: 'none',
      lights: [4,3],
      frame: '3a382f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.17,
      y: 1.8,
      w: 2.1,
      h: 3,
      head: 'flat',
      surround: 'none',
      lights: [4,3],
      frame: '3a382f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.83,
      y: 1.8,
      w: 2.1,
      h: 3,
      head: 'flat',
      surround: 'none',
      lights: [4,3],
      frame: '3a382f'
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, y: 0.7, w: 3.4, h: 2.9, steps: 4, surround: 'flat' },
    { t: 'canopy', mass: 0, edge: 2, u: 0.5, y: 3.95, w: 4, depth: 0.6, thick: 0.2, color: 'cfc5ad' },
    { t: 'relief', mass: 0, edge: 2, u: 0.5, y: 5.45, w: 2.6, h: 0.4, d: 0.06, color: '8b8270' },
    { t: 'rose', mass: 0, edge: 2, u: 0.5, y: 4.75, r: 0.36, petals: 6 },
    { t: 'rods', color: '8f8f8c', lines: [[[11.6,9.2,12.4],[11.6,13.4,12.4],0.06]] },
    { t: 'box', at: [12.05,12.2,12.4], size: [0.8,1.1,0.05], color: '2f5f9e' }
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

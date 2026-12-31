// YWCA Building (Oakland, California): Julia Morgan’s 1915 Oakland YWCA: cream walls over a two-storey tan brick base, five tall arched windows on the street front under a heavy cornice, and a set-back top floor behind a railed terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ywca_building_oakland_california',
  title: 'YWCA Building (Oakland, California)',
  anchor: [-122.26839348,37.80471761],
  heading: 27.181,
  description: 'Julia Morgan’s 1915 Oakland YWCA: cream walls over a two-storey tan brick base, five tall arched windows on the street front under a heavy cornice, and a set-back top floor behind a railed terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[21.01,17.65],[20.52,-17.89],[-5.53,-17.51],[-5.5,-14.87],[-20.8,-14.71],[-20.34,18.2]]}],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ded4bb', trim: 'c6b89c', roof: '77736a', base: '9d8c74', glass: '34404a', door: '2e2a24' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      slot: 'base',
      face: { bay: 3.1, w: 1.3, h: 0.6, lights: [2,2], surround: 'none', frame: '3f4a44' },
      base: { h: 0.7, out: 0.12 },
      courses: [],
      cornice: 'band',
      corniceColor: 'b7a98e',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 6.6,
      h: 10,
      floors: [5.6,4.4],
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.58, lights: [2,2], surround: 'flat', trim: 'c9bea6', frame: '3f4a44' },
      faces: {
        "0": {
          style: 'georgian',
          bay: 3.1,
          w: 1.25,
          h: 0.58,
          lights: [2,2],
          surround: 'flat',
          trim: 'c9bea6',
          frame: '3f4a44',
          rows: { "0": 'blank', "1": { bay: 3.1, w: 1.1 } }
        },
        "1": 'blank',
        "2": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      corniceColor: 'b9ab90',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.6,
      y: 16.6,
      h: 3.6,
      floors: 1,
      face: { bay: 2.6, w: 1.2, h: 0.6, surround: 'none', frame: '3f4a44' },
      base: false,
      cornice: 'simple',
      corniceColor: 'b9ab90',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.18,
      y: 0.5,
      w: 2.7,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      trim: 'a8987a',
      frame: '3f5248',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.34,
      y: 0.5,
      w: 2.7,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      trim: 'a8987a',
      frame: '3f5248',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.5,
      y: 0.5,
      w: 2.7,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      trim: 'a8987a',
      frame: '3f5248',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.66,
      y: 0.5,
      w: 2.7,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      trim: 'a8987a',
      frame: '3f5248',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.82,
      y: 0.5,
      w: 2.7,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      trim: 'a8987a',
      frame: '3f5248',
      lights: [3,5]
    },
    { t: 'balustrade', mass: 1, edges: [0,4,5], y: 10, h: 1.1, color: '4a5450' },
    { t: 'door', mass: 0, edge: 0, u: 0.62, w: 2.6, h: 3.8 },
    { t: 'rods', near: 2, color: '6a6d70', lines: [[[-8,20,-6],[-8,27,-6],0.12],[[-6,20,-6],[-6,26,-6],0.12]] }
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

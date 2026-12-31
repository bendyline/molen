// Wisbech & Fenland Museum: The Wisbech and Fenland Museum beside Saint Peter and Saint Paul, one of the early purpose-built museums (1840s): a plain two-storey block of pale brick with tall upper windows, a pedimented door, a parapet, low slate roof and a lower side wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wisbech_fenland_museum',
  title: 'Wisbech & Fenland Museum',
  anchor: [0.1613467,52.66418516],
  heading: -64.134,
  description: 'The Wisbech and Fenland Museum beside Saint Peter and Saint Paul, one of the early purpose-built museums (1840s): a plain two-storey block of pale brick with tall upper windows, a pedimented door, a parapet, low slate roof and a lower side wing.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-0.66,3.25],[-0.44,-1.68],[4.5,-1.46],[4.69,-10.21],[-18.31,-10.33],[-18.39,9.44],[4.12,10.6],[4.29,3.48]]
    },
    { ring: [[4.46,-4.87],[18.39,-4.37],[18.62,-10.12],[4.69,-10.21]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c2ae8c', trim: 'ddd6c4', roof: '555c62', base: 'a69c88', glass: '313e46', door: '3f4f48', wall2: '8f8374' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'part:0',
      h: 9.2,
      floors: [4.2,5],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.35,
        h: 0.55,
        lights: [3,4],
        surround: 'lintel',
        trim: 'ddd6c4',
        frame: 'eeebe2',
        rows: { "1": { head: 'round', h: 0.66, surround: 'arch' } }
      },
      faces: { "3": 'blank' },
      base: { h: 0.7, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: 'part:1',
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1, h: 0.55, lights: [2,3], surround: 'lintel', frame: 'eeebe2' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, w: 3.4, h: 3.9, d: 0.6, doorW: 1.6, doorH: 2.8, rise: 1, color: 'ddd6c4' },
    { t: 'chimneys', at: [[-14,-6,13.2,1.8,0.8],[-2,-6,13.2,1.8,0.8]], color: '8d6a58' }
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

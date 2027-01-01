// Alchevsky Mansion: An ochre Italianate mansion with white pilasters and cornices, a balustraded bay toward the street, a two-tier white porch on the courtyard and a small pink chapel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alchevsky_mansion_kharkiv',
  title: 'Alchevsky Mansion',
  anchor: [36.2399599,49.9991448],
  heading: 14,
  description: 'An ochre Italianate mansion with white pilasters and cornices, a balustraded bay toward the street, a two-tier white porch on the courtyard and a small pink chapel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.83,3.47],[-14.79,21.86],[9.36,21.97],[9.37,6.14],[22.23,6.1],[22.33,-0.65],[29.26,-0.6],[29.4,-16.66],[-33.16,-16.88],[-33.22,3.51]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: {
    wall: 'e4ae62',
    trim: 'f2ede0',
    roof: '77807c',
    base: '7c4a40',
    glass: '34424e',
    door: '3a2a22',
    wall2: 'e3a58e',
    gold: 'd9a83a'
  },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', wall2: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: { bay: 3.3, w: 1.4, h: 0.6, surround: 'hood', rows: { "0": { surround: 'flat' } } },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-2.7,23.4,13,3.4,0] },
      y: 0.02,
      h: 4.9,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.5, h: 0.7, surround: 'arch' },
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-18,14.5,2.5,8,22.5] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 0.6, h: 0.45 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 2.2, color: '6b737a', finial: 'cross' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'stone', y: 4.9, h: 1 },
    { t: 'column', at: [-8.6,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'column', at: [-6.24,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'column', at: [-3.88,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'column', at: [-1.5199999999999996,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'column', at: [0.8399999999999999,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'column', at: [3.1999999999999993,25.45], h: 4.9, r: 0.24, order: 'ionic' },
    { t: 'relief', mass: 0, edge: 1, w: 8, y: 8.9, h: 1.6, d: 0.35, color: 'f2ede0', slot: 'trim' },
    {
      t: 'portico',
      mass: 0,
      edge: 9,
      u: 0.55,
      w: 7,
      depth: 3,
      h: 4.2,
      n: 4,
      r: 0.3,
      order: 'square',
      ped: 0,
      y: 0.9,
      rail: true
    },
    {
      t: 'portico',
      mass: 0,
      edge: 9,
      u: 0.55,
      w: 7,
      depth: 2.9,
      h: 3.4,
      n: 4,
      r: 0.22,
      order: 'square',
      ped: 0,
      y: 5.4,
      rail: true,
      open: true
    },
    { t: 'steps', mass: 0, edge: 9, u: 0.55, n: 5, w: 5, h: 0.9, out: 4.6 },
    { t: 'door', mass: 0, edge: 9, u: 0.55, y: 0.9, w: 1.6, h: 2.8 },
    { t: 'door', mass: 2, edge: 0, w: 1, h: 2.2, head: 'round' },
    { t: 'chimneys', at: [[-24,-6,12.6,1,0.8],[-6,-10,13.4,1,0.8],[14,-9,13.4,1,0.8]] }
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

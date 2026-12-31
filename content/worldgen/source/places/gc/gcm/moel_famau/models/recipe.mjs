// Moel Famau: The base of the Jubilee Tower on the summit of Moel Famau, begun in 1810 for the jubilee of King George III: a square block of rough stone with sloping sides and corner bastions, left after the obelisk above it fell.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moel_famau',
  title: 'Moel Famau',
  anchor: [-3.2559912,53.1544609],
  heading: 0.397723,
  description: 'The base of the Jubilee Tower on the summit of Moel Famau, begun in 1810 for the jubilee of King George III: a square block of rough stone with sloping sides and corner bastions, left after the obelisk above it fell.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  bury: 2.5,
  tone: { wall: '8f8575', trim: '9c9282', roof: '8a8071', base: '857b6c', glass: '4a453d', door: '4a453d' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,13,13,0] },
      h: 0.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '857b6c' }
    },
    {
      of: { rect: [0,0,7.4,7.4,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, color: '8a8071' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8f8575',
      layers: [[0.9,8.1],[4.6,7.3],[4.6,6.2],[4.75,6.2]]
    },
    {
      t: 'turned',
      at: [-4.55,-4.55],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '877c6c',
      layers: [[0.9,2.45],[5.3,1.95],[5.3,2.1],[5.6,2.1]]
    },
    {
      t: 'turned',
      at: [4.55,-4.55],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '877c6c',
      layers: [[0.9,2.45],[5.3,1.95],[5.3,2.1],[5.6,2.1]]
    },
    {
      t: 'turned',
      at: [4.55,4.55],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '877c6c',
      layers: [[0.9,2.45],[5.3,1.95],[5.3,2.1],[5.6,2.1]]
    },
    {
      t: 'turned',
      at: [-4.55,4.55],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '877c6c',
      layers: [[0.9,2.45],[5.3,1.95],[5.3,2.1],[5.6,2.1]]
    },
    { t: 'box', at: [-1.05,0.9,5.55], size: [0.5,2.9,1.1], deg: 0, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [1.05,0.9,5.55], size: [0.5,2.9,1.1], deg: 0, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [0,3.8,5.55], size: [3,0.55,1.2], deg: 0, color: 'a39988', slot: 'trim' },
    { t: 'box', at: [0,0.9,5.5], size: [1.62,2.92,0.7], deg: 0, color: '4a453d', slot: 'trim' },
    { t: 'box', at: [-5.55,0.9,-1.05], size: [0.5,2.9,1.1], deg: 90, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [-5.55,0.9,1.05], size: [0.5,2.9,1.1], deg: 90, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [-5.55,3.8,0], size: [3,0.55,1.2], deg: 90, color: 'a39988', slot: 'trim' },
    { t: 'box', at: [-5.5,0.9,0], size: [1.62,2.92,0.7], deg: 90, color: '4a453d', slot: 'trim' },
    { t: 'box', at: [1.05,0.9,-5.55], size: [0.5,2.9,1.1], deg: 180, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [-1.05,0.9,-5.55], size: [0.5,2.9,1.1], deg: 180, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [0,3.8,-5.55], size: [3,0.55,1.2], deg: 180, color: 'a39988', slot: 'trim' },
    { t: 'box', at: [0,0.9,-5.5], size: [1.62,2.92,0.7], deg: 180, color: '4a453d', slot: 'trim' },
    { t: 'box', at: [5.55,0.9,1.05], size: [0.5,2.9,1.1], deg: 270, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [5.55,0.9,-1.05], size: [0.5,2.9,1.1], deg: 270, color: '9c9282', slot: 'trim' },
    { t: 'box', at: [5.55,3.8,0], size: [3,0.55,1.2], deg: 270, color: 'a39988', slot: 'trim' },
    { t: 'box', at: [5.5,0.9,0], size: [1.62,2.92,0.7], deg: 270, color: '4a453d', slot: 'trim' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9c9282',
      at: [[8.8,0,0,0.4,0.15,2.4],[8.42,0,0,0.4,0.3,2.4],[8.040000000000001,0,0,0.4,0.44999999999999996,2.4],[7.66,0,0,0.4,0.6,2.4],[7.28,0,0,0.4,0.75,2.4],[6.9,0,0,0.4,0.8999999999999999,2.4]]
    },
    { t: 'turned', at: [0,0], slot: 'trim', color: 'a39988', n: 8, layers: [[5.6,0.9],[6.5,0.8],[6.5,1.1],[6.7,1.1]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

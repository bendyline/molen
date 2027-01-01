// Kamenny Monastery: The restored bell tower of the Spaso-Kamenny monastery: tiered pink and white octagons with open bell arches, a small top drum and a black onion dome with gold stars, beside a small wooden chapel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kamenny_monastery',
  title: 'Kamenny Monastery',
  anchor: [39.57287413,59.60760788],
  heading: 108.43494882,
  description: 'The restored bell tower of the Spaso-Kamenny monastery: tiered pink and white octagons with open bell arches, a small top drum and a black onion dome with gold stars, beside a small wooden chapel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'd9a396', trim: 'eee9e0', roof: '2e3430', base: 'b8afa2', glass: '2a2a30', door: '4a3226' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: { circle: [0,0,6,8,22.5] },
      y: 0,
      h: 10,
      floors: 1,
      color: 'd9a396',
      cornice: 'classical',
      corniceColor: 'eee9e0',
      quoins: 'eee9e0',
      face: { style: 'arched', n: 1, w: 1.3, h: 0.45, sillAt: 0.18, surround: 'arch', trim: 'f0ebe2', glass: '26221e' },
      base: { h: 1, out: 0.3 },
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [0,0,4.7,8,22.5] },
      y: 10,
      h: 8,
      floors: 1,
      color: 'd9a396',
      cornice: 'classical',
      corniceColor: 'eee9e0',
      quoins: 'eee9e0',
      face: { style: 'arched', n: 1, w: 2.1, h: 0.68, sillAt: 0.18, surround: 'arch', trim: 'f0ebe2', glass: '26221e' },
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { circle: [0,0,2.9,8,22.5] },
      y: 18,
      h: 5,
      floors: 1,
      color: 'd9a396',
      cornice: 'classical',
      corniceColor: 'eee9e0',
      quoins: 'eee9e0',
      face: { style: 'arched', n: 1, w: 1, h: 0.55, sillAt: 0.18, surround: 'arch', trim: 'f0ebe2', glass: '26221e' },
      roof: { type: 'bell', rise: 1.6, over: 0.3 }
    },
    {
      of: { circle: [0,0,1.4,8,22.5] },
      y: 24.2,
      h: 2.2,
      floors: 1,
      color: 'd9a396',
      cornice: 'classical',
      corniceColor: 'eee9e0',
      quoins: 'eee9e0',
      face: 'blank',
      roof: { type: 'none' }
    },
    { of: { circle: [10.5,4,1.9,8] }, h: 0.2, hidden: true },
    {
      of: { rect: [10.5,4,4.2,5.4,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      color: '6a5240',
      face: { style: 'cottage', bay: 2.4 },
      roof: { type: 'gable', pitch: 42, over: 0.35, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 16,
      color: '23241f',
      layers: [[26.4,1.5],[26.9,2.25],[27.8,2.45],[28.7,2],[29.5,1],[30.2,0.35],[30.8,0.12]]
    },
    { t: 'box', at: [2.43,27.55,0], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [1.7182694782833108,28.05,1.7182694782833103], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [1.4879458609640342e-16,27.55,2.43], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [-1.7182694782833103,28.05,1.7182694782833108], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [-2.43,27.55,2.9758917219280684e-16], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [-1.718269478283311,28.05,-1.7182694782833103], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [-4.463837582892103e-16,27.55,-2.43], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'box', at: [1.7182694782833101,28.05,-1.718269478283311], size: [0.28,0.28,0.28], color: 'd8b040', deg: 0 },
    { t: 'finial', at: [0,0], y: 30.8, kind: 'cross', h: 2, color: 'd8b040' },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [[[4.45,18.1,-1.5],[4.45,19.6,0],[4.45,18.1,1.5]],[[4.45,18.1,1.5],[4.45,19.6,0],[4.45,18.1,-1.5]]]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[4.207285348059958,18.1,2.085965004500315],[3.146625176280137,19.6,3.1466251762801365],[2.0859650045003155,18.1,4.207285348059958]],
        [[2.0859650045003155,18.1,4.207285348059958],[3.146625176280137,19.6,3.1466251762801365],[4.207285348059958,18.1,2.085965004500315]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[1.5000000000000002,18.1,4.45],[2.724839128102861e-16,19.6,4.45],[-1.4999999999999998,18.1,4.45]],
        [[-1.4999999999999998,18.1,4.45],[2.724839128102861e-16,19.6,4.45],[1.5000000000000002,18.1,4.45]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[-2.085965004500315,18.1,4.207285348059958],[-3.1466251762801365,19.6,3.146625176280137],[-4.207285348059958,18.1,2.0859650045003155]],
        [[-4.207285348059958,18.1,2.0859650045003155],[-3.1466251762801365,19.6,3.146625176280137],[-2.085965004500315,18.1,4.207285348059958]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[-4.45,18.1,1.5000000000000004],[-4.45,19.6,5.449678256205722e-16],[-4.45,18.1,-1.4999999999999996]],
        [[-4.45,18.1,-1.4999999999999996],[-4.45,19.6,5.449678256205722e-16],[-4.45,18.1,1.5000000000000004]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[-4.207285348059958,18.1,-2.085965004500315],[-3.1466251762801374,19.6,-3.1466251762801365],[-2.0859650045003164,18.1,-4.207285348059958]],
        [[-2.0859650045003164,18.1,-4.207285348059958],[-3.1466251762801374,19.6,-3.1466251762801365],[-4.207285348059958,18.1,-2.085965004500315]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[-1.5000000000000009,18.1,-4.45],[-8.174517384308582e-16,19.6,-4.45],[1.4999999999999991,18.1,-4.45]],
        [[1.4999999999999991,18.1,-4.45],[-8.174517384308582e-16,19.6,-4.45],[-1.5000000000000009,18.1,-4.45]]
      ]
    },
    {
      t: 'sheet',
      color: 'eee9e0',
      faces: [
        [[2.0859650045003146,18.1,-4.207285348059958],[3.146625176280136,19.6,-3.1466251762801374],[4.2072853480599575,18.1,-2.0859650045003164]],
        [[4.2072853480599575,18.1,-2.0859650045003164],[3.146625176280136,19.6,-3.1466251762801374],[2.0859650045003146,18.1,-4.207285348059958]]
      ]
    },
    { t: 'door', mass: 0, edge: 1, w: 1.6, h: 2.8, head: 'round' },
    {
      t: 'turned',
      at: [10.5,2.4],
      n: 10,
      color: '3a3e40',
      layers: [[5.2,0.35],[6.4,0.35],[6.8,0.75],[7.4,0.6],[8,0.08]]
    },
    { t: 'finial', at: [10.5,2.4], y: 8, kind: 'cross', h: 0.9 }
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

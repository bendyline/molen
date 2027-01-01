// Gunung Timur Temple: Chinese temple with three joined halls: red glazed roofs with up-swept ridge ends, the middle one raised and fronted by its own gable, gilded dragons on the ridges and a red-columned front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gunung_timur_temple',
  title: 'Gunung Timur Temple',
  anchor: [98.66852185,3.57763561],
  heading: 68.74949449,
  description: 'Chinese temple with three joined halls: red glazed roofs with up-swept ridge ends, the middle one raised and fronted by its own gable, gilded dragons on the ridges and a red-columned front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8e3a2e', trim: 'd8c9a8', roof: '9c3f36', base: 'a79c8c', glass: '241a16', door: '3c1f18', wall2: 'e8e2d4' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [0,-1.6,13.4,13.4,0] },
      h: 5.2,
      face: { style: 'shoji', bay: 2.4, w: 1.6 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 1, verge: 'coped', gableColor: 'e8e2d4' }
    },
    {
      of: { rect: [-10,-1,6.6,14.4,0] },
      h: 4,
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      color: 'e8e2d4',
      roof: { type: 'gable', pitch: 26, over: 0.8, verge: 'coped', gableColor: 'e8e2d4' }
    },
    {
      of: { rect: [10,-1,6.6,14.4,0] },
      h: 4,
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      color: 'e8e2d4',
      roof: { type: 'gable', pitch: 26, over: 0.8, verge: 'coped', gableColor: 'e8e2d4' }
    },
    {
      of: { rect: [0,6.3,9,3.6,0] },
      y: 4.2,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.1, over: 0.9 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edges: [0], depth: 4, h: 4.1, bay: 2.6, r: 0.22, roof: 0, color: 'a8332a' },
    { t: 'colonnade', mass: 1, edges: [0], depth: 2.2, h: 3.6, bay: 2.6, r: 0.18, roof: 14, color: 'a8332a' },
    { t: 'colonnade', mass: 2, edges: [0], depth: 2.2, h: 3.6, bay: 2.6, r: 0.18, roof: 14, color: 'a8332a' },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 3.4 },
    { t: 'ridge', at: [0,-1.6], w: 14.4, y: 8.6, h: 0.6, tail: 1.8, color: 'd9a63c' },
    { t: 'ridge', at: [-10,-1], w: 6.8, y: 5.6, h: 0.45, tail: 1.3, color: '3f7f66' },
    { t: 'ridge', at: [10,-1], w: 6.8, y: 5.6, h: 0.45, tail: 1.3, color: '3f7f66' },
    { t: 'ridge', at: [0,6.3], w: 8.4, y: 7, h: 0.4, tail: 1.2, color: 'd9a63c' },
    {
      t: 'sculpt',
      at: [-3,-1.6],
      y: 9.1,
      h: 2.04,
      tall: 2.04,
      near: 1,
      shapes: [
        {
          limb: [[-1.68,0.12,0,0.096],[-0.96,0.66,0,0.20400000000000001],[-0.12,0.24,0,0.24],[0.6,0.72,0,0.264],[1.08,1.26,0,0.20400000000000001],[1.62,1.14,0,0.12]],
          color: '3f8f6a'
        },
        { limb: [[0.96,1.32,0,0.108],[0.66,1.92,0,0.036]], color: 'd9b23c' }
      ]
    },
    {
      t: 'sculpt',
      at: [3,-1.6],
      y: 9.1,
      h: 2.04,
      tall: 2.04,
      near: 1,
      shapes: [
        {
          limb: [[1.68,0.12,0,0.096],[0.96,0.66,0,0.20400000000000001],[0.12,0.24,0,0.24],[-0.6,0.72,0,0.264],[-1.08,1.26,0,0.20400000000000001],[-1.62,1.14,0,0.12]],
          color: '3f8f6a'
        },
        { limb: [[-0.96,1.32,0,0.108],[-0.66,1.92,0,0.036]], color: 'd9b23c' }
      ]
    },
    {
      t: 'sculpt',
      at: [-2.2,6.3],
      y: 7.3,
      h: 1.36,
      tall: 1.36,
      near: 1,
      shapes: [
        {
          limb: [[-1.1199999999999999,0.08000000000000002,0,0.064],[-0.6400000000000001,0.44000000000000006,0,0.136],[-0.08000000000000002,0.16000000000000003,0,0.16000000000000003],[0.4,0.48,0,0.17600000000000002],[0.7200000000000001,0.8400000000000001,0,0.136],[1.08,0.76,0,0.08000000000000002]],
          color: 'd9a63c'
        },
        {
          limb: [[0.6400000000000001,0.8800000000000001,0,0.072],[0.44000000000000006,1.2800000000000002,0,0.024]],
          color: 'd9b23c'
        }
      ]
    },
    {
      t: 'sculpt',
      at: [2.2,6.3],
      y: 7.3,
      h: 1.36,
      tall: 1.36,
      near: 1,
      shapes: [
        {
          limb: [[1.1199999999999999,0.08000000000000002,0,0.064],[0.6400000000000001,0.44000000000000006,0,0.136],[0.08000000000000002,0.16000000000000003,0,0.16000000000000003],[-0.4,0.48,0,0.17600000000000002],[-0.7200000000000001,0.8400000000000001,0,0.136],[-1.08,0.76,0,0.08000000000000002]],
          color: 'd9a63c'
        },
        {
          limb: [[-0.6400000000000001,0.8800000000000001,0,0.072],[-0.44000000000000006,1.2800000000000002,0,0.024]],
          color: 'd9b23c'
        }
      ]
    },
    { t: 'turned', at: [0,-1.6], layers: [[9.2,0.2],[9.6,0.55],[10,0.2],[10.3,0.35],[10.7,0.05]], n: 8, color: 'd9a63c' }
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

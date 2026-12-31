// Stax Museum of American Soul Music: The rebuilt Stax studio on McLemore Avenue: a cinema front with a curved brick parapet, red STAX letters over a white and blue marquee, and the Satellite Record Shop beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stax_museum_of_american_soul_music',
  title: 'Stax Museum of American Soul Music',
  anchor: [-90.03119784,35.11577606],
  heading: 1.736,
  description: 'The rebuilt Stax studio on McLemore Avenue: a cinema front with a curved brick parapet, red STAX letters over a white and blue marquee, and the Satellite Record Shop beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9664a', wall2: 'c09468', trim: 'e8ddc6', roof: '57545a', base: '6a4434', glass: '24303a', door: '3a2c24' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0,1,50,30.3,0] },
      h: 8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [3,-16,16,3,0] },
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-16.2,12.4,3.4,0] },
      h: 4.6,
      floors: 1,
      y: 0.03,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [18,-15.4,13,1.8,0] },
      h: 6.5,
      floors: 1,
      y: 0.04,
      face: { style: 'modern', bay: 3, w: 2, h: 0.5 },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 2,
      shape: [[0,1],[0.18,1],[0.24,0.86],[0.34,0.62],[0.5,0.56],[0.54,0.34],[0.7,0.32],[0.74,0.14],[1,0.12]],
      h: 4.4,
      thick: 0.6
    },
    { t: 'window', mass: 1, edge: 2, y: 9.5, w: 1.2, h: 1.6, head: 'round' },
    { t: 'box', at: [3,3.75,-19.5], size: [11.4,0.5,4], color: 'e8ddc6', slot: 'trim' },
    { t: 'box', at: [3,4.3,-20.9], size: [10.6,2.5,1.2], color: '2c4f9e', slot: 'trim' },
    { t: 'box', at: [3,4.6,-21.53], size: [9.6,1.9,0.08], color: 'f4f1e8', slot: 'trim' },
    { t: 'box', at: [3,5.83,-21.62], size: [6.6,0.3,0.06], color: 'b02a22', slot: 'trim' },
    { t: 'box', at: [3,5.3,-21.62], size: [3.4,0.3,0.06], color: 'b02a22', slot: 'trim' },
    { t: 'box', at: [3,4.77,-21.62], size: [8.4,0.3,0.06], color: 'b02a22', slot: 'trim' },
    { t: 'box', at: [-1.9,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-1.9,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-1.35,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-1.35,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.8,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.8,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.25,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.25,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [0.3,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [0.3,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [0.85,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [0.85,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [1.4,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [1.4,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [1.95,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [1.95,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [2.5,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [2.5,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [3.05,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [3.05,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [4.15,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [4.15,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [4.7,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [4.7,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [5.8,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [5.8,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [6.35,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [6.35,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [6.9,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [6.9,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [7.45,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [7.45,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [8,4.25,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    { t: 'box', at: [8,6.65,-21.62], size: [0.2,0.2,0.08], color: 'ffe9a8', slot: 'trim', near: 2 },
    {
      t: 'rods',
      color: 'c8241e',
      lines: [
        [[6.3,8.95,-21.1],[8.1,8.95,-21.1],0.22],
        [[8.1,8.95,-21.1],[8.1,7.95,-21.1],0.22],
        [[8.1,7.95,-21.1],[6.3,7.95,-21.1],0.22],
        [[6.3,7.95,-21.1],[6.3,6.95,-21.1],0.22],
        [[6.3,6.95,-21.1],[8.1,6.95,-21.1],0.22],
        [[5.6,8.95,-21.1],[3.8,8.95,-21.1],0.22],
        [[4.7,8.95,-21.1],[4.7,6.95,-21.1],0.22],
        [[3.1,6.95,-21.1],[2.2,8.95,-21.1],0.22],
        [[2.2,8.95,-21.1],[1.3,6.95,-21.1],0.22],
        [[2.704,7.75,-21.1],[1.696,7.75,-21.1],0.22],
        [[0.6,6.95,-21.1],[-1.2,8.95,-21.1],0.22],
        [[0.6,8.95,-21.1],[-1.2,6.95,-21.1],0.22]
      ]
    },
    { t: 'box', at: [9,0,-17.62], size: [4,3.9,0.2], color: '2f5fae', slot: 'trim' },
    { t: 'box', at: [3,0,-17.65], size: [7.6,3.2,0.16], color: '2a2624', slot: 'glass' },
    { t: 'box', at: [3,0,-19], size: [2.2,2,1.6], color: 'd8d4c4', slot: 'trim' },
    { t: 'box', at: [-11.5,3.1,-18.05], size: [11.6,1.3,0.2], color: '4e2c24', slot: 'trim' },
    { t: 'box', at: [-11.5,3.475,-18.17], size: [7,0.55,0.06], color: 'e8e2d2', slot: 'trim' },
    { t: 'box', at: [-11.5,0.3,-17.98], size: [10.6,2.6,0.12], color: '2a3138', slot: 'glass' },
    { t: 'box', at: [-11.5,0,-18.08], size: [1.6,2.9,0.1], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-16.8,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-14.4,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-12.6,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-10.4,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-8.6,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    { t: 'box', at: [-6.2,0.25,-18.08], size: [0.14,2.7,0.08], color: 'e8e6de', slot: 'trim' },
    {
      t: 'sheet',
      faces: [[[-17.9,6.3,-17.95],[-5.1,6.3,-17.95],[-5.1,4.5,-19.3],[-17.9,4.5,-19.3]]],
      color: '4a464c',
      slot: 'roof'
    },
    { t: 'chimneys', at: [[-17,-15,9.6,1,1],[12,-12,11,1,1]], color: '9a5a44' }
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

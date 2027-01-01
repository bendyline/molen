// Hensley Settlement: A homestead of the Hensley Settlement: a weathered log cabin with a split-shingle gable roof, a big fieldstone chimney on one end and a porch, a small log shed and split-rail and picket fences.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hensley_settlement',
  title: 'Hensley Settlement',
  anchor: [-83.5287724,36.671177],
  heading: -0.520864,
  description: 'A homestead of the Hensley Settlement: a weathered log cabin with a split-shingle gable roof, a big fieldstone chimney on one end and a porch, a small log shed and split-rail and picket fences.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[4.56,4.84],[4.55,-4.81],[-4.57,-4.83],[-4.55,4.83]]}],
  parts: [],
  ground: {
    x: -18.1,
    z: -14.1,
    step: 6,
    nx: 8,
    h: [3.8,3,2.1,1.7,1.8,2,2.6,3.5,2.8,2,1.4,1,1,1.4,2.1,3.2,2.1,1.2,0.7,0.3,0.2,1.1,2.1,3,1.3,0.4,-0.2,0.1,0.4,1.1,2,2.9,0.6,0.1,-0.1,0.2,0.6,1.2,2.2,3.4,0.3,0.1,0,0.2,0.9,1.9,3,4.1,0.1,-0.1,0,0.8,1.8,2.8,3.8,4.9]
  }
};

const design = {
  front: 2,
  tone: { wall: '8a7a66', trim: '6e5c4a', roof: '8d857a', base: '77706a', glass: '2a2622', door: '4a3a2a' },
  mat: { wall: 'wood_log', roof: 'shingle_cedar', base: 'stone_drywall', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      grow: -0.8,
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.08 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.55, gableColor: '7a6a58' }
    },
    {
      of: { rect: [12,-7,4,4.6,0] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.55], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [0.8500000000000001], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [1.15], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [1.45], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [1.75], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [2.05], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [2.3499999999999996], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'bands', mass: 0, ys: [2.6500000000000004], h: 0.06, d: 0.04, color: 'c2b8a4' },
    { t: 'box', at: [-4.55,0,0], size: [1.1,3,2.2], color: '8a7a66', deg: 0 },
    { t: 'box', at: [-4.75,0,0], size: [1.2,3.1,2.3], color: '8c8275', deg: 0 },
    { t: 'box', at: [-4.6,3.1,0], size: [0.85,2.9,1.2], color: '8c8275', deg: 0 },
    { t: 'box', at: [-4.6,6,0], size: [1,0.2,1.35], color: '6e665c', deg: 0 },
    { t: 'door', edge: 2, u: 0.32, w: 1, h: 2, color: '4a3a2a' },
    { t: 'window', edge: 2, u: 0.72, y: 1, w: 0.8, h: 0.8 },
    { t: 'door', mass: 1, edge: 2, w: 1, h: 1.8 },
    { t: 'box', at: [0,2.35,4.8], size: [7.6,0.12,2], color: '7d756a', deg: 0 },
    { t: 'box', at: [-3.5,0,5.6], size: [0.18,2.4,0.18], color: '6e5c4a', deg: 0 },
    { t: 'box', at: [0,0,5.6], size: [0.18,2.4,0.18], color: '6e5c4a', deg: 0 },
    { t: 'box', at: [3.5,0,5.6], size: [0.18,2.4,0.18], color: '6e5c4a', deg: 0 },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[-14,0.35,11],[-11.4,0.47,11.8],0.08],
        [[-14,0.7,11],[-11.4,0.82,11.8],0.08],
        [[-14,1.05,11],[-11.4,1.17,11.8],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[-11.4,0.35,11.8],[-8.8,0.47,11],0.08],
        [[-11.4,0.7,11.8],[-8.8,0.82,11],0.08],
        [[-11.4,1.05,11.8],[-8.8,1.17,11],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[-8.8,0.35,11],[-6.200000000000001,0.47,11.8],0.08],
        [[-8.8,0.7,11],[-6.200000000000001,0.82,11.8],0.08],
        [[-8.8,1.05,11],[-6.200000000000001,1.17,11.8],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[-6.199999999999999,0.35,11.8],[-3.599999999999999,0.47,11],0.08],
        [[-6.199999999999999,0.7,11.8],[-3.599999999999999,0.82,11],0.08],
        [[-6.199999999999999,1.05,11.8],[-3.599999999999999,1.17,11],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[-3.5999999999999996,0.35,11],[-0.9999999999999996,0.47,11.8],0.08],
        [[-3.5999999999999996,0.7,11],[-0.9999999999999996,0.82,11.8],0.08],
        [[-3.5999999999999996,1.05,11],[-0.9999999999999996,1.17,11.8],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [[[-1,0.35,11.8],[1.6,0.47,11],0.08],[[-1,0.7,11.8],[1.6,0.82,11],0.08],[[-1,1.05,11.8],[1.6,1.17,11],0.08]]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[1.6000000000000014,0.35,11],[4.200000000000001,0.47,11.8],0.08],
        [[1.6000000000000014,0.7,11],[4.200000000000001,0.82,11.8],0.08],
        [[1.6000000000000014,1.05,11],[4.200000000000001,1.17,11.8],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[4.199999999999999,0.35,11.8],[6.799999999999999,0.47,11],0.08],
        [[4.199999999999999,0.7,11.8],[6.799999999999999,0.82,11],0.08],
        [[4.199999999999999,1.05,11.8],[6.799999999999999,1.17,11],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[6.800000000000001,0.35,11],[9.4,0.47,11.8],0.08],
        [[6.800000000000001,0.7,11],[9.4,0.82,11.8],0.08],
        [[6.800000000000001,1.05,11],[9.4,1.17,11.8],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[9.400000000000002,0.35,11.8],[12.000000000000002,0.47,11],0.08],
        [[9.400000000000002,0.7,11.8],[12.000000000000002,0.82,11],0.08],
        [[9.400000000000002,1.05,11.8],[12.000000000000002,1.17,11],0.08]
      ]
    },
    {
      t: 'rods',
      color: '7a6e60',
      lines: [
        [[12,0.35,11],[14.6,0.47,11.8],0.08],
        [[12,0.7,11],[14.6,0.82,11.8],0.08],
        [[12,1.05,11],[14.6,1.17,11.8],0.08]
      ]
    },
    { t: 'box', at: [-14,0,-10], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-9.3], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-8.6], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-7.9], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-7.2], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-6.5], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-5.800000000000001], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-5.1000000000000005], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-4.4], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-3.7], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-3], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-2.3000000000000007], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-1.6000000000000014], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-0.9000000000000004], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,-0.20000000000000107], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,0.5], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,1.1999999999999993], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,1.8999999999999986], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,2.5999999999999996], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,3.299999999999999], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,4], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,4.699999999999999], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,5.399999999999999], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,6.099999999999998], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,6.799999999999997], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,7.5], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,8.2], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,8.899999999999999], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,9.599999999999998], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'box', at: [-14,0,10.299999999999997], size: [0.12,1.15,0.3], color: '8a8072', deg: 0 },
    { t: 'rods', color: '6e665a', lines: [[[-14,0.8,-10],[-14,0.8,10.5],0.06]] }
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

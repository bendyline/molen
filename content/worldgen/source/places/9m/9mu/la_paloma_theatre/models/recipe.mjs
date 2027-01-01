// La Paloma Theatre: The 1928 La Paloma cinema on Coast Highway in Encinitas: cream stucco with red tile caps, a taller middle bay with a little balcony and a brown upright LA PALOMA sign, and a white letter-board marquee over the pavement.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_paloma_theatre',
  title: 'La Paloma Theatre',
  anchor: [-117.2935767,33.0462832],
  heading: 82.648,
  description: 'The 1928 La Paloma cinema on Coast Highway in Encinitas: cream stucco with red tile caps, a taller middle bay with a little balcony and a brown upright LA PALOMA sign, and a white letter-board marquee over the pavement.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[15.37,15.62],[15.58,-15.38],[-15.18,-15.57],[-15.4,15.45]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'ddd6c6', trim: 'e4ded0', roof: '8d857a', base: 'b7ab98', glass: '2c353a', door: '4a3228' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-1.5,9.3,12.6,12.3,0] },
      h: 10,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: 'a0563e',
      faces: [
        [[-15.5,6.9,16.25],[-7.85,6.9,16.25],[-7.85,7.7,15.05],[-15.5,7.7,15.05]],
        [[4.85,6.9,16.25],[15.6,6.9,16.25],[15.6,7.7,15.05],[4.85,7.7,15.05]],
        [[-8.2,10.3,16.25],[5.2,10.3,16.25],[5.2,11.3,14.950000000000001],[-8.2,11.3,14.950000000000001]]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7f3f30',
      lines: [
        [[-8,10.37,16.27],[-8,11.36,15],0.09],
        [[-7.5,10.37,16.27],[-7.5,11.36,15],0.09],
        [[-7,10.37,16.27],[-7,11.36,15],0.09],
        [[-6.5,10.37,16.27],[-6.5,11.36,15],0.09],
        [[-6,10.37,16.27],[-6,11.36,15],0.09],
        [[-5.5,10.37,16.27],[-5.5,11.36,15],0.09],
        [[-5,10.37,16.27],[-5,11.36,15],0.09],
        [[-4.5,10.37,16.27],[-4.5,11.36,15],0.09],
        [[-4,10.37,16.27],[-4,11.36,15],0.09],
        [[-3.5,10.37,16.27],[-3.5,11.36,15],0.09],
        [[-3,10.37,16.27],[-3,11.36,15],0.09],
        [[-2.5,10.37,16.27],[-2.5,11.36,15],0.09],
        [[-2,10.37,16.27],[-2,11.36,15],0.09],
        [[-1.5,10.37,16.27],[-1.5,11.36,15],0.09],
        [[-1,10.37,16.27],[-1,11.36,15],0.09],
        [[-0.5,10.37,16.27],[-0.5,11.36,15],0.09],
        [[0,10.37,16.27],[0,11.36,15],0.09],
        [[0.5,10.37,16.27],[0.5,11.36,15],0.09],
        [[1,10.37,16.27],[1,11.36,15],0.09],
        [[1.5,10.37,16.27],[1.5,11.36,15],0.09],
        [[2,10.37,16.27],[2,11.36,15],0.09],
        [[2.5,10.37,16.27],[2.5,11.36,15],0.09],
        [[3,10.37,16.27],[3,11.36,15],0.09],
        [[3.5,10.37,16.27],[3.5,11.36,15],0.09],
        [[4,10.37,16.27],[4,11.36,15],0.09],
        [[4.5,10.37,16.27],[4.5,11.36,15],0.09],
        [[5,10.37,16.27],[5,11.36,15],0.09]
      ]
    },
    { t: 'bands', mass: 0, ys: [5.7], h: 0.2, out: 0.12, edges: [3,0], color: 'cfc6b2' },
    { t: 'box', at: [-1.5,0,15.58], size: [6.6,3.5,0.08], color: '5a4a40' },
    { t: 'door', at: [-3.2,15.65], w: 1.5, h: 2.8, color: '6e4232' },
    { t: 'door', at: [0.19999999999999996,15.65], w: 1.5, h: 2.8, color: '6e4232' },
    { t: 'window', at: [-1.5,15.65], y: 0.8, w: 1.1, h: 2, head: 'flat' },
    { t: 'box', at: [-1.5,3.6,17.150000000000002], size: [8.6,2.1,3.1], color: 'ece9df' },
    { t: 'boxes', color: '8d4a3a', at: [[-1.5,3.5,17.17,8.85,0.14,3.25,0],[-1.5,5.7,17.17,8.85,0.14,3.25,0]] },
    { t: 'sign', at: [-1.5,18.72], y: 4.55, h: 0.72, text: 'LA PALOMA', color: 'b03a32', w: 7.8, d: 0.05 },
    { t: 'sign', at: [-1.5,18.72], y: 3.9, h: 0.42, text: 'LAPALOMATHEATRE.COM', color: '222222', w: 7.8, d: 0.05 },
    { t: 'box', at: [-4.4,6,17.05], size: [0.5,7.4,1.9], color: '54372a' },
    { t: 'box', at: [-4.4,13.4,17.05], size: [0.62,0.8,2.4], color: '6b4634' },
    { t: 'box', at: [-4.4,14.2,17.05], size: [0.55,0.45,1.2], color: '6b4634' },
    {
      t: 'sign',
      at: [-4.130000000000001,17.41],
      deg: -90,
      y: 12.55,
      h: 0.8,
      text: 'L',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,16.69],
      deg: -90,
      y: 12.55,
      h: 0.8,
      text: 'A',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,17.05],
      deg: -90,
      y: 11.5,
      h: 0.8,
      text: 'P',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,17.05],
      deg: -90,
      y: 10.48,
      h: 0.8,
      text: 'A',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,17.05],
      deg: -90,
      y: 9.46,
      h: 0.8,
      text: 'L',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,17.05],
      deg: -90,
      y: 8.44,
      h: 0.8,
      text: 'O',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    {
      t: 'sign',
      at: [-4.130000000000001,17.05],
      deg: -90,
      y: 7.42,
      h: 0.8,
      text: 'M',
      color: 'eee2b8',
      d: 0.05,
      near: 2
    },
    { t: 'sign', at: [-4.130000000000001,17.05], deg: -90, y: 6.4, h: 0.8, text: 'A', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,16.69], deg: 90, y: 12.55, h: 0.8, text: 'L', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.41], deg: 90, y: 12.55, h: 0.8, text: 'A', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 11.5, h: 0.8, text: 'P', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 10.48, h: 0.8, text: 'A', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 9.46, h: 0.8, text: 'L', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 8.44, h: 0.8, text: 'O', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 7.42, h: 0.8, text: 'M', color: 'eee2b8', d: 0.05, near: 2 },
    { t: 'sign', at: [-4.67,17.05], deg: 90, y: 6.4, h: 0.8, text: 'A', color: 'eee2b8', d: 0.05, near: 2 },
    {
      t: 'rods',
      color: 'd8d8d0',
      lines: [[[-4.4,7,15.55],[-4.4,7.6,16.150000000000002],0.07],[[-4.4,12.6,15.55],[-4.4,12,16.150000000000002],0.07]]
    },
    { t: 'box', at: [-0.9,6.55,16.1], size: [3,0.35,1.1], color: 'ddd6c6' },
    {
      t: 'rods',
      near: 1,
      color: '3a302a',
      lines: [
        [[-2.4,7.9,16.630000000000003],[0.6000000000000001,7.9,16.630000000000003],0.05],
        [[-2.4,6.9,16.630000000000003],[-2.4,7.9,16.630000000000003],0.03],
        [[-2.1,6.9,16.630000000000003],[-2.1,7.9,16.630000000000003],0.03],
        [[-1.7999999999999998,6.9,16.630000000000003],[-1.7999999999999998,7.9,16.630000000000003],0.03],
        [[-1.5,6.9,16.630000000000003],[-1.5,7.9,16.630000000000003],0.03],
        [[-1.2,6.9,16.630000000000003],[-1.2,7.9,16.630000000000003],0.03],
        [[-0.8999999999999999,6.9,16.630000000000003],[-0.8999999999999999,7.9,16.630000000000003],0.03],
        [[-0.6000000000000001,6.9,16.630000000000003],[-0.6000000000000001,7.9,16.630000000000003],0.03],
        [[-0.2999999999999998,6.9,16.630000000000003],[-0.2999999999999998,7.9,16.630000000000003],0.03],
        [[0,6.9,16.630000000000003],[0,7.9,16.630000000000003],0.03],
        [[0.2999999999999998,6.9,16.630000000000003],[0.2999999999999998,7.9,16.630000000000003],0.03],
        [[0.6000000000000001,6.9,16.630000000000003],[0.6000000000000001,7.9,16.630000000000003],0.03]
      ]
    },
    {
      t: 'window',
      at: [-0.9,15.55],
      y: 6.95,
      w: 1.4,
      h: 2.1,
      head: 'round',
      surround: 'arch',
      trim: 'c9bfa8',
      frame: '9a5a45'
    },
    {
      t: 'window',
      at: [5.9,15.55],
      y: 1.2,
      w: 1.9,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      trim: '9a5a45',
      frame: '9a5a45',
      lights: [1,3]
    },
    {
      t: 'window',
      at: [8.6,15.55],
      y: 1.2,
      w: 1.9,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      trim: '9a5a45',
      frame: '9a5a45',
      lights: [1,3]
    },
    {
      t: 'window',
      at: [12.6,15.55],
      y: 1.2,
      w: 1.9,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      trim: '9a5a45',
      frame: '9a5a45',
      lights: [1,3]
    },
    {
      t: 'window',
      at: [-11.6,15.55],
      y: 0.9,
      w: 3,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      trim: '9a5a45',
      frame: '9a5a45',
      lights: [1,3]
    },
    {
      t: 'window',
      at: [-7,15.55],
      y: 0.9,
      w: 2.2,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      trim: '9a5a45',
      frame: '9a5a45',
      lights: [1,3]
    },
    { t: 'canopy', mass: 0, edge: 3, u: 0.18, y: 3.7, w: 7, depth: 1.2, color: '3b7d9a' }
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

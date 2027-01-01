// St. Peter Chaldean Catholic Cathedral (El Cajon, California): St Peter Chaldean Catholic Cathedral in El Cajon: two square patterned brick towers with blue bands, blue crosses and stepped merlons, framing a white front with a great blue pointed arch over a blue entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_chaldean_catholic_cathedral_el_cajon_california',
  title: 'St. Peter Chaldean Catholic Cathedral (El Cajon, California)',
  anchor: [-116.92424567,32.75391466],
  heading: 0,
  description: 'St Peter Chaldean Catholic Cathedral in El Cajon: two square patterned brick towers with blue bands, blue crosses and stepped merlons, framing a white front with a great blue pointed arch over a blue entrance canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd9d5ca', wall2: 'b07058', trim: 'e6e2d8', roof: '8d8a84', base: 'a89e8c', glass: '232c48', door: '2c2420' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-0.75,-1,17.4,34,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.2, h: 0.55, head: 'pointed' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 6, over: 0.4, dir: 90 }
    },
    {
      of: { rect: [-0.8,16.9,11.8,1.8,0] },
      h: 9.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-9.35,15.8,5.3,5.4,0] },
      h: 12.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      courses: false,
      cornice: 'band',
      corniceColor: '2d4a80',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [7.75,15.8,5.3,5.4,0] },
      h: 12.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      courses: false,
      cornice: 'band',
      corniceColor: '2d4a80',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-9.35,7.6,18.55], size: [0.42,3.2,0.12], color: '2d4a80', deg: 0 },
    { t: 'box', at: [-9.35,9.5,18.55], size: [1.7,0.42,0.14], color: '2d4a80', deg: 0 },
    { t: 'box', at: [-10.95,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [-9.9,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [-8.799999999999999,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [-7.75,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [-12,0,18.5], size: [0.3,12.2,0.3], color: '2d4a80', deg: 0 },
    { t: 'box', at: [-6.699999999999999,0,18.5], size: [0.3,12.2,0.3], color: '2d4a80', deg: 0 },
    { t: 'box', at: [-9.35,11.6,18.55], size: [5.4,0.45,0.14], color: '2d4a80', deg: 0 },
    { t: 'box', at: [-9.35,6.9,18.53], size: [5.4,0.2,0.1], color: 'e6e2d8', deg: 0 },
    {
      t: 'box',
      at: [-11.621428571428572,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.864285714285714,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.107142857142858,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-9.35,12.6,18.3], size: [0.41642857142857154,0.5,0.45], color: 'b07058', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.592857142857142,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-7.8357142857142845,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-7.078571428571428,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.621428571428572,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.864285714285714,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.107142857142858,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-9.35,12.6,13.3], size: [0.41642857142857154,0.5,0.45], color: 'b07058', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.592857142857142,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-7.8357142857142845,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-7.078571428571428,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [7.75,7.6,18.55], size: [0.42,3.2,0.12], color: '2d4a80', deg: 0 },
    { t: 'box', at: [7.75,9.5,18.55], size: [1.7,0.42,0.14], color: '2d4a80', deg: 0 },
    { t: 'box', at: [6.15,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [7.2,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [8.3,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [9.35,0.8,18.54], size: [0.2,5.8,0.1], color: '4a3a44', deg: 0 },
    { t: 'box', at: [5.1,0,18.5], size: [0.3,12.2,0.3], color: '2d4a80', deg: 0 },
    { t: 'box', at: [10.4,0,18.5], size: [0.3,12.2,0.3], color: '2d4a80', deg: 0 },
    { t: 'box', at: [7.75,11.6,18.55], size: [5.4,0.45,0.14], color: '2d4a80', deg: 0 },
    { t: 'box', at: [7.75,6.9,18.53], size: [5.4,0.2,0.1], color: 'e6e2d8', deg: 0 },
    {
      t: 'box',
      at: [5.478571428571429,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.235714285714286,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.992857142857143,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [7.75,12.6,18.3], size: [0.41642857142857154,0.5,0.45], color: 'b07058', deg: 0, near: 1 },
    {
      t: 'box',
      at: [8.507142857142856,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.264285714285716,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [10.021428571428572,12.6,18.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [5.478571428571429,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.235714285714286,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [6.992857142857143,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [7.75,12.6,13.3], size: [0.41642857142857154,0.5,0.45], color: 'b07058', deg: 0, near: 1 },
    {
      t: 'box',
      at: [8.507142857142856,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.264285714285716,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [10.021428571428572,12.6,13.3],
      size: [0.41642857142857154,0.5,0.45],
      color: 'b07058',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-0.8,8.8,17.9], size: [11.8,0.4,0.2], color: '2d4a80', deg: 0 },
    {
      t: 'box',
      at: [-6.306666666666667,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-5.52,9.45,17.7], size: [0.43266666666666675,0.5,0.45], color: 'e6e2d8', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-4.733333333333333,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-3.9466666666666668,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-3.16,9.45,17.7], size: [0.43266666666666675,0.5,0.45], color: 'e6e2d8', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.373333333333333,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-1.586666666666667,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.7999999999999998,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.013333333333332753,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [0.7733333333333334,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [1.5599999999999996,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [2.3466666666666685,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [3.1333333333333337,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [3.920000000000001,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [4.706666666666668,9.45,17.7],
      size: [0.43266666666666675,0.5,0.45],
      color: 'e6e2d8',
      deg: 0,
      near: 1
    },
    {
      t: 'sheet',
      color: '2d4a80',
      faces: [
        [[-4.8,3.4,17.9],[3.2,3.4,17.9],[3.2,4.6,17.9],[2.4799999999999995,6.0159659498881854,17.9],[1.5199999999999998,6.994409443955989,17.9],[0.3999999999999999,7.886583280132851,17.9],[-0.8,8.7,17.9],[-2,7.886583280132851,17.9],[-3.12,6.994409443955989,17.9],[-4.08,6.0159659498881854,17.9],[-4.8,4.6,17.9]]
      ],
      slot: 'trim'
    },
    { t: 'canopy', mass: 1, edge: 0, w: 11.6, depth: 1.7, y: 3.4, thick: 1.2, color: '2d4a80' },
    { t: 'door', mass: 1, edge: 0, w: 3.2, h: 3.1, head: 'pointed' },
    { t: 'window', mass: 1, edge: 0, x: 1.9000000000000004, y: 0.9, w: 1.2, h: 2.2, head: 'pointed' },
    { t: 'window', mass: 1, edge: 0, x: 9.9, y: 0.9, w: 1.2, h: 2.2, head: 'pointed' },
    { t: 'column', at: [-3.8,19.5], h: 3.4, r: 0.1, color: 'e6e2d8' },
    { t: 'column', at: [2.2,19.5], h: 3.4, r: 0.1, color: 'e6e2d8' },
    { t: 'statue', at: [-0.8,17], y: 9.6, h: 1.4, pedestal: [0.4,0.4], color: 'e6e2d8' },
    { t: 'steps', mass: 1, edge: 0, n: 3, w: 18, h: 0.45, out: 2.6, color: 'c9a84e' }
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

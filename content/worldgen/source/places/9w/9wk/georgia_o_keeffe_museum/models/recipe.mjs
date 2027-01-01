// Georgia O'Keeffe Museum: The Georgia O’Keeffe Museum in Santa Fe: low, soft-edged adobe walls with flat stepped parapets round a brick entrance court, a few deep wood-framed windows, a timber doorway and a banner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'georgia_o_keeffe_museum',
  title: 'Georgia O\'Keeffe Museum',
  anchor: [-105.94115191,35.68918281],
  heading: 10.305,
  description: 'The Georgia O’Keeffe Museum in Santa Fe: low, soft-edged adobe walls with flat stepped parapets round a brick entrance court, a few deep wood-framed windows, a timber doorway and a banner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.09,17.28],[-11.92,15.52],[-3.46,15.96],[-2.92,9.45],[-11.81,9.34],[-11.1,-4.35],[-0.44,-4.07],[1.77,13.53],[7.2,13.53],[7.02,12.58],[10.4,12.21],[10.67,16.35],[17.89,16.76],[17.86,16.6],[18.61,16.63],[18.28,13.49],[22.27,13.75],[20.25,-4.13],[7.43,-2.78],[4.35,-17.01],[-22.2,-13.91],[-22.24,-3.3],[-21.01,-3.29],[-21.75,17.07]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 11,
  tone: { wall: 'b39a7a', trim: 'a88f70', roof: '8a7c6a', base: '9a8268', glass: '2a2f33', door: '4f321f' },
  mat: { wall: 'earth_adobe', roof: 'gravel', base: 'earth_adobe' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { rect: [13,3.5,13.6,14,0] },
      y: 0.02,
      h: 6.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { rect: [-9,-10.4,22,11,0] },
      y: 0.02,
      h: 5.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, coping: true }
    },
    {
      of: { rect: [14.5,3,7,8,0] },
      y: 7.1,
      h: 0.9,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: true }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 11,
      u: 0.5,
      y: 0.9,
      w: 2.4,
      h: 3,
      head: 'flat',
      frame: '6a452c',
      lights: [4,5],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 16,
      u: 0.2,
      y: 1,
      w: 1.9,
      h: 2.4,
      head: 'flat',
      frame: '6a452c',
      lights: [3,4],
      surround: 'lintel'
    },
    {
      t: 'window',
      mass: 0,
      edge: 16,
      u: 0.65,
      y: 1,
      w: 1.9,
      h: 2.4,
      head: 'flat',
      frame: '6a452c',
      lights: [3,4],
      surround: 'lintel'
    },
    { t: 'window', mass: 1, edge: 1, u: 0.4, y: 4.6, w: 3.4, h: 0.9, head: 'flat', frame: '6a452c', lights: [5,1] },
    { t: 'door', mass: 0, edge: 7, u: 0.5, w: 2.2, h: 3, color: '4f321f', lights: [2,3] },
    { t: 'canopy', mass: 0, edge: 7, w: 3.6, depth: 1.2, y: 3.3, color: '5a3a26' },
    { t: 'relief', mass: 0, edge: 23, u: 0.5, w: 2.4, y: 1.2, h: 3, d: 0.14, color: 'eeeae0' },
    { t: 'relief', mass: 0, edge: 23, u: 0.5, w: 1.6, y: 2.2, h: 1.4, d: 0.2, color: 'c9743a' },
    {
      t: 'rods',
      color: '33261e',
      lines: [
        [[-3,0,15.9],[-3,2.8,15.9],0.03],
        [[-2.6,0,15.9],[-2.6,2.8,15.9],0.03],
        [[-2.2,0,15.9],[-2.2,2.8,15.9],0.03],
        [[-1.7999999999999998,0,15.9],[-1.7999999999999998,2.8,15.9],0.03],
        [[-1.4,0,15.9],[-1.4,2.8,15.9],0.03],
        [[-1,0,15.9],[-1,2.8,15.9],0.03],
        [[-0.5999999999999996,0,15.9],[-0.5999999999999996,2.8,15.9],0.03],
        [[-0.19999999999999973,0,15.9],[-0.19999999999999973,2.8,15.9],0.03],
        [[0.20000000000000018,0,15.9],[0.20000000000000018,2.8,15.9],0.03],
        [[0.6000000000000001,0,15.9],[0.6000000000000001,2.8,15.9],0.03],
        [[1,0,15.9],[1,2.8,15.9],0.03],
        [[1.4000000000000004,0,15.9],[1.4000000000000004,2.8,15.9],0.03],
        [[-3.2,2.6,15.9],[1.6,2.6,15.9],0.05],
        [[-3.2,0.3,15.9],[1.6,0.3,15.9],0.05]
      ]
    },
    { t: 'box', at: [-0.6,0.06,10.5], size: [4.4,0.08,10], color: '8c5240' },
    {
      t: 'rods',
      color: '5a3a26',
      lines: [
        [[18.6,3.6,12],[23,3.6,12],0.1],
        [[18.601000000000003,3.6,9.8],[23,3.6,9.8],0.1],
        [[18.602,3.6,7.6],[23,3.6,7.6],0.1],
        [[18.603,3.6,5.3999999999999995],[23,3.6,5.3999999999999995],0.1],
        [[18.604000000000003,3.6,3.1999999999999993],[23,3.6,3.1999999999999993],0.1],
        [[18.605,3.6,1],[23,3.6,1],0.1],
        [[18.606,3.6,-1.200000000000001],[23,3.6,-1.200000000000001],0.1]
      ]
    }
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

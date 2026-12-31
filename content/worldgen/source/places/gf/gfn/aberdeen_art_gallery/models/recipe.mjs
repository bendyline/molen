// Aberdeen Art Gallery: Aberdeen Art Gallery on Schoolhill: a long front of pale pink granite on a darker rusticated base, tall windows each under a round medallion, a pedimented centre with four columns over an arched door, and the copper-brown ribbed roof storey added behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aberdeen_art_gallery',
  title: 'Aberdeen Art Gallery',
  anchor: [-2.10272961,57.14815047],
  heading: -18.435,
  description: 'Aberdeen Art Gallery on Schoolhill: a long front of pale pink granite on a darker rusticated base, tall windows each under a round medallion, a pedimented centre with four columns over an arched door, and the copper-brown ribbed roof storey added behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-35.69,9.95],[-30.77,14.16],[-29.38,12.56],[-27.03,12.66],[-23.29,13.74],[-21.96,14.35],[-19.96,16.05],[-17.45,19.27],[-16.12,23.98],[-17.56,25.73],[-12.12,28.9],[35.87,28.85],[35.77,-10.79],[-3.16,-10.79],[-2.91,-28.98],[-19.4,-29.18],[-19.35,-23.19],[-23.59,-23.23],[-23.76,-28.41],[-35.68,-28.46]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 10,
  tone: { wall: 'c6b7a8', trim: 'd6cbbd', roof: '6d6a68', base: 'ab877a', glass: '2e3c46', door: '3a2c26' },
  mat: { wall: 'stone_granite', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [5.8,5.6],
      face: { style: 'classical', bay: 4.6, w: 1.6, h: 0.5, lights: [2,2] },
      faces: { "10": 'blank' },
      base: { h: 2, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[-33,9],[-18,15],[-12,25.4],[32.6,25.4],[32.6,-7.6],[-6.4,-7.6],[-6.4,-26],[-32.6,-26]] },
      y: 11.4,
      h: 6.2,
      floors: 1,
      face: 'blank',
      color: '6f4c41',
      base: false,
      cornice: 'band',
      corniceColor: '584038',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 2.6999999999999993,
      y: 2.8,
      w: 1.9,
      h: 3.5,
      lights: [2,3],
      head: 'flat',
      color: 'd9d3c6'
    },
    { t: 'window', mass: 0, edge: 10, x: 6.1, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    { t: 'window', mass: 0, edge: 10, x: 9.5, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    { t: 'window', mass: 0, edge: 10, x: 12.9, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    { t: 'window', mass: 0, edge: 10, x: 16.3, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 31.700000000000003,
      y: 2.8,
      w: 1.9,
      h: 3.5,
      lights: [2,3],
      head: 'flat',
      color: 'd9d3c6'
    },
    { t: 'window', mass: 0, edge: 10, x: 35.1, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    { t: 'window', mass: 0, edge: 10, x: 38.5, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    { t: 'window', mass: 0, edge: 10, x: 41.9, y: 2.8, w: 1.9, h: 3.5, lights: [2,3], head: 'flat', color: 'd9d3c6' },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 45.300000000000004,
      y: 2.8,
      w: 1.9,
      h: 3.5,
      lights: [2,3],
      head: 'flat',
      color: 'd9d3c6'
    },
    {
      t: 'boxes',
      near: 1,
      color: 'ded4c6',
      at: [[-9.4,6.55,29,2.5,0.28,0.24],[-9.4,2.5,29,2.3,0.22,0.22],[-6,6.55,29,2.5,0.28,0.24],[-6,2.5,29,2.3,0.22,0.22],[-2.6,6.55,29,2.5,0.28,0.24],[-2.6,2.5,29,2.3,0.22,0.22],[0.8,6.55,29,2.5,0.28,0.24],[0.8,2.5,29,2.3,0.22,0.22],[4.2,6.55,29,2.5,0.28,0.24],[4.2,2.5,29,2.3,0.22,0.22],[19.6,6.55,29,2.5,0.28,0.24],[19.6,2.5,29,2.3,0.22,0.22],[23,6.55,29,2.5,0.28,0.24],[23,2.5,29,2.3,0.22,0.22],[26.4,6.55,29,2.5,0.28,0.24],[26.4,2.5,29,2.3,0.22,0.22],[29.8,6.55,29,2.5,0.28,0.24],[29.8,2.5,29,2.3,0.22,0.22],[33.2,6.55,29,2.5,0.28,0.24],[33.2,2.5,29,2.3,0.22,0.22]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'e2dacd',
      lines: [
        [[-9.4,8,28.9],[-9.4,8,29.06],0.66],
        [[-6,8,28.9],[-6,8,29.06],0.66],
        [[-2.6,8,28.9],[-2.6,8,29.06],0.66],
        [[0.8,8,28.9],[0.8,8,29.06],0.66],
        [[4.2,8,28.9],[4.2,8,29.06],0.66],
        [[19.6,8,28.9],[19.6,8,29.06],0.66],
        [[23,8,28.9],[23,8,29.06],0.66],
        [[26.4,8,28.9],[26.4,8,29.06],0.66],
        [[29.8,8,28.9],[29.8,8,29.06],0.66],
        [[33.2,8,28.9],[33.2,8,29.06],0.66]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '9d8a7e',
      lines: [
        [[-9.4,8,29.04],[-9.4,8,29.12],0.38],
        [[-6,8,29.04],[-6,8,29.12],0.38],
        [[-2.6,8,29.04],[-2.6,8,29.12],0.38],
        [[0.8,8,29.04],[0.8,8,29.12],0.38],
        [[4.2,8,29.04],[4.2,8,29.12],0.38],
        [[19.6,8,29.04],[19.6,8,29.12],0.38],
        [[23,8,29.04],[23,8,29.12],0.38],
        [[26.4,8,29.04],[26.4,8,29.12],0.38],
        [[29.8,8,29.04],[29.8,8,29.12],0.38],
        [[33.2,8,29.04],[33.2,8,29.12],0.38]
      ]
    },
    { t: 'box', at: [11.9,2,29.05], size: [10.8,9.4,0.3], color: 'cdbfb0' },
    { t: 'box', at: [8.6,6.7,29.23], size: [2.2,3.5,0.1], color: '2e3c46', slot: 'glass', near: 1 },
    { t: 'box', at: [8.6,2.7,29.23], size: [2,3,0.1], color: '2e3c46', slot: 'glass', near: 1 },
    { t: 'box', at: [11.9,6.7,29.23], size: [2.2,3.5,0.1], color: '2e3c46', slot: 'glass', near: 1 },
    { t: 'box', at: [15.2,6.7,29.23], size: [2.2,3.5,0.1], color: '2e3c46', slot: 'glass', near: 1 },
    { t: 'box', at: [15.2,2.7,29.23], size: [2,3,0.1], color: '2e3c46', slot: 'glass', near: 1 },
    {
      t: 'rods',
      near: 1,
      color: 'e0d8ca',
      lines: [
        [[6.9,6.2,29.45],[6.9,10.9,29.45],0.28],
        [[10.25,6.2,29.45],[10.25,10.9,29.45],0.28],
        [[13.55,6.2,29.45],[13.55,10.9,29.45],0.28],
        [[16.9,6.2,29.45],[16.9,10.9,29.45],0.28]
      ]
    },
    { t: 'box', at: [11.9,5.7,29.25], size: [11.4,0.5,0.7], color: 'e0d8ca' },
    { t: 'box', at: [11.9,10.9,29.25], size: [11.6,0.7,0.8], color: 'e0d8ca' },
    { t: 'sheet', color: 'cdbfb0', faces: [[[6.3,11.6,29.4],[17.5,11.6,29.4],[11.9,14.3,29.4]]] },
    {
      t: 'rods',
      color: 'e6dfd2',
      lines: [[[6.1,11.7,29.5],[11.9,14.45,29.5],0.22],[[11.9,14.45,29.5],[17.7,11.7,29.5],0.22]]
    },
    { t: 'door', mass: 0, edge: 10, x: 24, w: 2.4, h: 4.2, head: 'round', y: 0.3 },
    { t: 'box', at: [11.9,4.75,29.24], size: [2.7,0.85,0.1], color: '6f8a7c', near: 2 },
    { t: 'steps', mass: 0, edge: 10, x: 24, w: 5, n: 2, h: 0.3, out: 1.2 },
    {
      t: 'boxes',
      near: 1,
      color: '8a6253',
      at: [[-11.3,11.5,25.5,0.28,6,0.2],[-10.38,11.5,25.5,0.28,6,0.2],[-9.46,11.5,25.5,0.28,6,0.2],[-8.540000000000001,11.5,25.5,0.28,6,0.2],[-7.620000000000001,11.5,25.5,0.28,6,0.2],[-6.7,11.5,25.5,0.28,6,0.2],[-5.78,11.5,25.5,0.28,6,0.2],[-4.86,11.5,25.5,0.28,6,0.2],[-3.9400000000000004,11.5,25.5,0.28,6,0.2],[-3.0199999999999996,11.5,25.5,0.28,6,0.2],[-2.0999999999999996,11.5,25.5,0.28,6,0.2],[-1.1799999999999997,11.5,25.5,0.28,6,0.2],[-0.2599999999999998,11.5,25.5,0.28,6,0.2],[0.6600000000000001,11.5,25.5,0.28,6,0.2],[1.58,11.5,25.5,0.28,6,0.2],[2.5,11.5,25.5,0.28,6,0.2],[3.42,11.5,25.5,0.28,6,0.2],[4.34,11.5,25.5,0.28,6,0.2],[5.260000000000002,11.5,25.5,0.28,6,0.2],[24.580000000000002,11.5,25.5,0.28,6,0.2],[25.500000000000004,11.5,25.5,0.28,6,0.2],[26.419999999999998,11.5,25.5,0.28,6,0.2],[27.34,11.5,25.5,0.28,6,0.2],[28.26,11.5,25.5,0.28,6,0.2],[29.180000000000003,11.5,25.5,0.28,6,0.2],[30.099999999999998,11.5,25.5,0.28,6,0.2],[31.02,11.5,25.5,0.28,6,0.2],[31.94,11.5,25.5,0.28,6,0.2]]
    },
    { t: 'box', at: [15,13.2,25.52], size: [17.6,3,0.12], color: '5a7890', slot: 'glass' },
    {
      t: 'boxes',
      near: 2,
      color: '8a6253',
      at: [[7,13.1,25.66,0.18,3.2,0.12],[8.6,13.1,25.66,0.18,3.2,0.12],[10.2,13.1,25.66,0.18,3.2,0.12],[11.8,13.1,25.66,0.18,3.2,0.12],[13.4,13.1,25.66,0.18,3.2,0.12],[15,13.1,25.66,0.18,3.2,0.12],[16.6,13.1,25.66,0.18,3.2,0.12],[18.200000000000003,13.1,25.66,0.18,3.2,0.12],[19.8,13.1,25.66,0.18,3.2,0.12],[21.4,13.1,25.66,0.18,3.2,0.12],[23,13.1,25.66,0.18,3.2,0.12]]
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

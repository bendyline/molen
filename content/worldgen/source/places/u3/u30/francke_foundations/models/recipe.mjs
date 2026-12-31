// Francke Foundations: The Historic Orphanage of the Francke Foundations on Franckeplatz in Halle: a long pale-grey building of 1700 with rows of dark-framed windows, a red mansard roof with dormers and a roof platform, a pediment with a blue field and golden sun, and a double outside stair of red sandstone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'francke_foundations',
  title: 'Francke Foundations',
  anchor: [11.97094632,51.47805827],
  heading: 84.428,
  description: 'The Historic Orphanage of the Francke Foundations on Franckeplatz in Halle: a long pale-grey building of 1700 with rows of dark-framed windows, a red mansard roof with dormers and a roof platform, a pediment with a blue field and golden sun, and a double outside stair of red sandstone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.36,-4.94],[4.37,-8.87],[-3.87,-8.74],[-3.67,-4.98],[-7.96,-5.03],[-7.99,-8.58],[-20.54,-8.3],[-20.39,9.27],[20.79,8.62],[20.64,-5.22]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'cfccc2', trim: 'e2ded2', roof: '96503e', base: 'b4aea0', glass: '39444c', door: '33463a', wall2: '7e4a40' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 16.4,
      floors: [2.7,3.7,3.5,3.3,3.2],
      face: {
        bay: 3.15,
        w: 1.3,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e4d8',
        rows: { "0": { h: 0.45, w: 1.1, surround: 'none' } }
      },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2.2, lowerRise: 3.8, upper: 24, deck: false, over: 0.45 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 7, shape: 'triangle', w: 14, h: 3.6, thick: 0.5, out: 0.5, color: 'd8d4c8' },
    { t: 'sheet', color: '35568a', faces: [[[-5,16.8,9.95],[5.4,16.8,9.78],[0.2,19.1,9.87]]] },
    {
      t: 'sheet',
      color: 'd2a63c',
      faces: [
        [[-0.7,17.3,10.02],[1.1,17.3,10],[0.2,18.6,10.01]],
        [[-3.8,17.2,10.05],[-0.9,17.5,10.02],[-1.4,18,10.02]],
        [[1.3,17.5,9.99],[4.2,17.2,9.95],[1.8,18,9.98]]
      ]
    },
    { t: 'dormers', mass: 0, edges: [7,6,8], bay: 6.2, w: 1.3, h: 1.4, in: 0.5, roof: 'hip' },
    { t: 'box', at: [0.2,21.2,0.4], size: [8,0.35,3.4], color: 'b8b2a4' },
    {
      t: 'rods',
      near: 1,
      color: 'e4e0d4',
      lines: [
        [[-3.8,22.5,-1.3],[4.2,22.5,-1.3],0.09],
        [[-3.8,21.5,-1.3],[-3.8,22.5,-1.3],0.06],
        [[-2.8,21.5,-1.3],[-2.8,22.5,-1.3],0.06],
        [[-1.7999999999999998,21.5,-1.3],[-1.7999999999999998,22.5,-1.3],0.06],
        [[-0.7999999999999998,21.5,-1.3],[-0.7999999999999998,22.5,-1.3],0.06],
        [[0.20000000000000018,21.5,-1.3],[0.20000000000000018,22.5,-1.3],0.06],
        [[1.2000000000000002,21.5,-1.3],[1.2000000000000002,22.5,-1.3],0.06],
        [[2.2,21.5,-1.3],[2.2,22.5,-1.3],0.06],
        [[3.2,21.5,-1.3],[3.2,22.5,-1.3],0.06],
        [[4.2,21.5,-1.3],[4.2,22.5,-1.3],0.06],
        [[-3.8,22.5,2.1],[4.2,22.5,2.1],0.09],
        [[-3.8,21.5,2.1],[-3.8,22.5,2.1],0.06],
        [[-2.8,21.5,2.1],[-2.8,22.5,2.1],0.06],
        [[-1.7999999999999998,21.5,2.1],[-1.7999999999999998,22.5,2.1],0.06],
        [[-0.7999999999999998,21.5,2.1],[-0.7999999999999998,22.5,2.1],0.06],
        [[0.20000000000000018,21.5,2.1],[0.20000000000000018,22.5,2.1],0.06],
        [[1.2000000000000002,21.5,2.1],[1.2000000000000002,22.5,2.1],0.06],
        [[2.2,21.5,2.1],[2.2,22.5,2.1],0.06],
        [[3.2,21.5,2.1],[3.2,22.5,2.1],0.06],
        [[4.2,21.5,2.1],[4.2,22.5,2.1],0.06]
      ]
    },
    {
      t: 'boxes',
      color: '8a5246',
      at: [[-9.4,0,10.6,0.72,0.5,2.3],[-8.700000000000001,0,10.593,0.72,1,2.3],[-8,0,10.586,0.72,1.5,2.3],[-7.300000000000001,0,10.578999999999999,0.72,2,2.3],[-6.6000000000000005,0,10.572,0.72,2.5,2.3],[-5.9,0,10.565,0.72,3,2.3],[-5.200000000000001,0,10.558,0.72,3.5,2.3],[-4.500000000000001,0,10.551,0.72,4,2.3],[-3.8000000000000007,0,10.544,0.72,4.5,2.3],[9.8,0,10.3,0.72,0.5,2.3],[9.100000000000001,0,10.307,0.72,1,2.3],[8.4,0,10.314,0.72,1.5,2.3],[7.700000000000001,0,10.321000000000002,0.72,2,2.3],[7.000000000000001,0,10.328000000000001,0.72,2.5,2.3],[6.300000000000001,0,10.335,0.72,3,2.3],[5.600000000000001,0,10.342,0.72,3.5,2.3],[4.900000000000001,0,10.349,0.72,4,2.3],[4.200000000000001,0,10.356,0.72,4.5,2.3],[0.2,0,10.55,6.8,4.5,2.6]]
    },
    { t: 'box', near: 1, at: [0.2,0,11.88], size: [1.7,2.6,0.12], color: '2c2a26' },
    {
      t: 'rods',
      near: 2,
      color: '3c3430',
      lines: [
        [[-9.6,1.4,11.7],[-3.2,5.6,11.7],0.07],
        [[10,1.4,11.4],[3.6,5.6,11.4],0.07],
        [[-3.2,5.6,11.85],[3.6,5.6,11.85],0.07]
      ]
    },
    { t: 'door', mass: 0, edge: 7, y: 4.5, w: 1.9, h: 3.1, head: 'round', hood: true },
    { t: 'door', mass: 0, edge: 7, x: 5.600000000000001, w: 1.6, h: 2.5, head: 'round' },
    { t: 'door', mass: 0, edge: 7, x: 35.6, w: 1.6, h: 2.5, head: 'round' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-14,0.5,22.4,1.1,0.8],[-6,0.5,22.4,1.1,0.8],[8,0.3,22.4,1.1,0.8],[15,0.2,22.4,1.1,0.8]],
      color: '8c8478'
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

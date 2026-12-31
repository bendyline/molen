// Eilean Glas Lighthouse: Eilean Glas Lighthouse on Scalpay: a round tower in broad red and white bands with a buff lantern under a black dome, standing in a group of flat-roofed white buildings with many chimneys, among them the engine house, the keepers' houses, five red air tanks and the round base of the fog horn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eilean_glas_lighthouse',
  title: 'Eilean Glas Lighthouse',
  anchor: [-6.6419839,57.8568678],
  heading: 74.055,
  description: 'Eilean Glas Lighthouse on Scalpay: a round tower in broad red and white bands with a buff lantern under a black dome, standing in a group of flat-roofed white buildings with many chimneys, among them the engine house, the keepers\' houses, five red air tanks and the round base of the fog horn.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-9.67,-2.29],[-10.6,-11.8],[-33.37,-9.54],[-32.46,-0.04]] },
    { ring: [[-5.9,20.94],[-6.66,11.46],[-32.91,13.72],[-32.15,23.18]] },
    {
      ring: [[15.83,7.32],[16.88,7.12],[18.39,5.9],[18.8,5.03],[18.67,3.17],[18.08,2.35],[16.57,1.25],[15.57,1.3],[13.89,1.97],[14.76,7.01]]
    }
  ],
  parts: [
    {
      ring: [[-5.29,-4.33],[-3.57,-5.16],[-1.69,-4.79],[7.26,-4.87],[7.23,1.56],[1.76,1.65],[1.58,2.25],[-1.69,2.15],[-1.71,2.8],[-7.88,3.02],[-7.61,9.55],[7.37,9.2],[9.44,8.3],[10.13,7.01],[10.59,4.83],[10.36,3.94],[9.35,2.83],[10.33,-6.97],[9.37,-8.24],[0.54,-7.96],[-0.51,-8.91],[-2.95,-9.61],[-5.53,-8.69],[-10.28,-8.24],[-9.67,-2.29],[-6.22,-2.79]]
    },
    {
      ring: [[7.19,2.87],[5.59,3.24],[4.55,4.59],[4.42,6.2],[4.86,6.99],[6.32,8.23],[8.18,8.11],[9.53,6.84],[9.79,5.93],[9.74,4.92],[9.31,4.14],[8.16,2.98]]
    }
  ]
};

const design = {
  front: 20,
  tone: { wall: 'f1efe9', trim: 'e7e3d8', roof: '9b9a96', base: 'cfcabd', glass: '3a444a', door: '6b3a30', metal: '3a3a3c' },
  mat: { wall: 'stucco', trim: 'stone_sandstone', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'part:0',
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.34, sillAt: 0.34, lights: [2,2], surround: 'flat', trim: '8d6a4a' },
      base: { h: 0.4, color: 'd9d5cb' },
      quoins: '8d6a4a',
      cornice: 'simple',
      corniceColor: '8d6a4a',
      roof: { type: 'flat', parapet: 0.6, coping: '8d6a4a' }
    },
    {
      of: { ring: [[-4.4,2.9],[-1.7,2.8],[-1.7,2.1],[1.6,2.3],[1.8,1.6],[7.2,1.6],[7.3,-4.9],[-1.7,-4.8]] },
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.42, lights: [2,2], surround: 'flat', trim: '8d6a4a' },
      quoins: '8d6a4a',
      cornice: 'simple',
      corniceColor: '8d6a4a',
      roof: { type: 'flat', parapet: 0.6, coping: '8d6a4a' }
    },
    {
      of: 'plan',
      h: 4.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.05, h: 0.4, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '8d6a4a' },
      base: { h: 0.4, color: 'd9d5cb' },
      quoins: '8d6a4a',
      cornice: 'simple',
      corniceColor: '8d6a4a',
      roof: { type: 'flat', parapet: 0.6, coping: '8d6a4a' }
    },
    {
      of: 'plan:1',
      h: 4.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.05, h: 0.4, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '8d6a4a' },
      base: { h: 0.4, color: 'd9d5cb' },
      quoins: '8d6a4a',
      cornice: 'simple',
      corniceColor: '8d6a4a',
      roof: { type: 'flat', parapet: 0.6, coping: '8d6a4a' }
    },
    {
      of: 'part:1',
      h: 6.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'plan:2',
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    { of: { circle: [-3,-2.1,2.72,16] }, y: 23, h: 0.4, hidden: true }
  ],
  parts: [
    { t: 'turned', at: [-3,-2.1], color: '9a2f2a', slot: 'wall', layers: [[-0.5,3.05],[8.8,2.77]] },
    { t: 'turned', at: [-3,-2.1], color: 'f1efe9', slot: 'wall', layers: [[8.8,2.77],[13.4,2.63]] },
    { t: 'turned', at: [-3,-2.1], color: '9a2f2a', slot: 'wall', layers: [[13.4,2.63],[17.7,2.5]] },
    { t: 'turned', at: [-3,-2.1], color: 'f1efe9', slot: 'wall', layers: [[17.7,2.5],[21.6,2.37]] },
    { t: 'turned', at: [-3,-2.1], color: '9a2f2a', layers: [[21.6,2.37],[22.3,2.49],[22.9,2.85],[23.3,2.9],[23.35,2]] },
    { t: 'turned', at: [-3,-2.1], color: 'd8b98a', layers: [[23.3,1.95],[25.1,1.95],[25.15,2.1],[25.35,2.1]] },
    { t: 'turned', at: [-3,-2.1], color: '56656c', slot: 'glass', layers: [[25.3,1.72],[27.2,1.72]] },
    {
      t: 'rods',
      color: 'd8b98a',
      lines: [
        [[-1.22,25.3,-2.1],[-1.22,27.2,-2.1],0.07],
        [[-1.56,25.3,-1.05],[-1.56,27.2,-1.05],0.07],
        [[-2.45,25.3,-0.41],[-2.45,27.2,-0.41],0.07],
        [[-3.55,25.3,-0.41],[-3.55,27.2,-0.41],0.07],
        [[-4.44,25.3,-1.05],[-4.44,27.2,-1.05],0.07],
        [[-4.78,25.3,-2.1],[-4.78,27.2,-2.1],0.07],
        [[-4.44,25.3,-3.15],[-4.44,27.2,-3.15],0.07],
        [[-3.55,25.3,-3.79],[-3.55,27.2,-3.79],0.07],
        [[-2.45,25.3,-3.79],[-2.45,27.2,-3.79],0.07],
        [[-1.56,25.3,-3.15],[-1.56,27.2,-3.15],0.07]
      ],
      near: 1
    },
    {
      t: 'turned',
      at: [-3,-2.1],
      color: '2f3033',
      slot: 'roof',
      layers: [[27.15,2],[27.4,1.95],[28.1,1.62],[28.7,1.05],[29,0.42],[29.5,0.34],[29.8,0.05]]
    },
    { t: 'rods', near: 1, color: '2f3033', lines: [[[-3,29.7,-2.1],[-3,31,-2.1],0.05]] },
    { t: 'balustrade', mass: 6, edges: 'all', y: 0.3, d: -0.12, kind: 'rail', color: '8d2c28' },
    {
      t: 'boxes',
      color: 'd9d5cb',
      at: [[-3.98,3,0.59,0.62,2.2,0.3,20],[-5.69,3,-3.08,0.62,2.2,0.3,110],[-2.02,3,-4.79,0.62,2.2,0.3,200],[-3.91,10.3,0.39,0.62,1.2,0.3,20],[-5.49,10.3,-3.01,0.62,1.2,0.3,110],[-2.09,10.3,-4.59,0.62,1.2,0.3,200],[-3.86,15,0.25,0.62,1.1,0.3,20],[-5.35,15,-2.96,0.62,1.1,0.3,110],[-2.14,15,-4.45,0.62,1.1,0.3,200],[-3.81,19.3,0.13,0.62,0.9,0.3,20],[-5.23,19.3,-2.91,0.62,0.9,0.3,110],[-2.19,19.3,-4.33,0.62,0.9,0.3,200]],
      near: 1
    },
    {
      t: 'boxes',
      color: '39434a',
      slot: 'glass',
      at: [[-4.01,3.15,0.67,0.4,1.9,0.3,20],[-5.77,3.15,-3.11,0.4,1.9,0.3,110],[-1.99,3.15,-4.87,0.4,1.9,0.3,200],[-3.94,10.45,0.46,0.4,0.9,0.3,20],[-5.56,10.45,-3.04,0.4,0.9,0.3,110],[-2.06,10.45,-4.66,0.4,0.9,0.3,200],[-3.89,15.15,0.32,0.4,0.8,0.3,20],[-5.42,15.15,-2.99,0.4,0.8,0.3,110],[-2.11,15.15,-4.52,0.4,0.8,0.3,200],[-3.83,19.4,0.2,0.4,0.7,0.3,20],[-5.3,19.4,-2.93,0.4,0.7,0.3,110],[-2.17,19.4,-4.4,0.4,0.7,0.3,200]],
      near: 1
    },
    {
      t: 'chimneys',
      at: [[-31,-8.4,7.6,1.5,0.75,-5],[-26.6,-8.6,7.6,1.5,0.75,-5],[-20.4,-8,7.6,1.5,0.75,-5],[-12.8,-9.6,7.6,1.5,0.75,-5],[-31,-2,7.6,1.5,0.75,-5],[-24.6,-3,7.6,1.5,0.75,-5],[-18,-3.4,7.6,1.5,0.75,-5],[-12.4,-4.2,7.6,1.5,0.75,-5],[-30.4,15.2,7.6,1.5,0.75,-5],[-24,14.8,7.6,1.5,0.75,-5],[-15.4,14,7.6,1.5,0.75,-5],[-9,13.6,7.6,1.5,0.75,-5],[-30,21.4,7.6,1.5,0.75,-5],[-22,20.8,7.6,1.5,0.75,-5],[-14,20,7.6,1.5,0.75,-5],[-8.2,19.6,7.6,1.5,0.75,-5],[6.2,-3.8,9.8,1.6,0.8,0],[0.8,1.2,9.6,1.4,0.8,0]],
      color: 'd8d2c4',
      pots: true
    },
    {
      t: 'boxes',
      color: '8f8b83',
      at: [[1.6,0,11.5,0.9,0.7,0.5,0],[1.6,0,13.7,0.9,0.7,0.5,0],[3.7,0,11.5,0.9,0.7,0.5,0],[3.7,0,13.7,0.9,0.7,0.5,0],[5.8,0,11.5,0.9,0.7,0.5,0],[5.8,0,13.7,0.9,0.7,0.5,0],[7.9,0,11.5,0.9,0.7,0.5,0],[7.9,0,13.7,0.9,0.7,0.5,0],[10,0,11.5,0.9,0.7,0.5,0],[10,0,13.7,0.9,0.7,0.5,0]],
      near: 1
    },
    {
      t: 'rods',
      color: 'a3322b',
      lines: [
        [[1.6,1.45,10.6],[1.6,1.45,14.6],0.82],
        [[3.7,1.45,10.6],[3.7,1.45,14.6],0.82],
        [[5.8,1.45,10.6],[5.8,1.45,14.6],0.82],
        [[7.9,1.45,10.6],[7.9,1.45,14.6],0.82],
        [[10,1.45,10.6],[10,1.45,14.6],0.82]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'a3322b',
      lines: [[[16.4,4.9,4.2],[16.4,6,4.2],0.4],[[16.4,6,4.2],[19.4,6.1,3.7],0.34],[[19.3,6.1,3.7],[19.9,6.1,3.6],0.6]]
    },
    { t: 'door', mass: 0, edge: 20, w: 1.1, h: 2.2, color: '5f2f28' },
    { t: 'door', mass: 2, edge: 3, w: 1.1, h: 2.3, color: '5f2f28' },
    { t: 'door', mass: 3, edge: 1, w: 1.1, h: 2.3, color: '5f2f28' }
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

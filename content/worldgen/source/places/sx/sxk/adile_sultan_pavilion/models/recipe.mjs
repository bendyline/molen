// Adile Sultan Pavilion: The Adile Sultan Kasri in Uskudar: a white two-storey late Ottoman palace on a raised basement, with rows of arched windows framed in carved stone, a red mansard roof with dormers and a double stair up to the central door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adile_sultan_pavilion',
  title: 'Adile Sultan Pavilion',
  anchor: [29.041955,41.0136174],
  heading: -54.462,
  description: 'The Adile Sultan Kasri in Uskudar: a white two-storey late Ottoman palace on a raised basement, with rows of arched windows framed in carved stone, a red mansard roof with dormers and a double stair up to the central door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.02,14.63],[-9.55,11.64],[-6.5,11.67],[-6.31,19.29],[-2.75,19.24],[-2.85,15.98],[2.96,15.99],[2.89,19.37],[6.58,19.5],[6.5,13.19],[8.12,13.14],[8.12,17.01],[16.69,16.98],[16.61,2.92],[20.32,1.92],[19.89,-8],[17.42,-8.73],[17.63,-17.74],[11.82,-17.74],[11.94,-13.68],[-8.01,-14.1],[-7.8,-19.24],[-15.69,-19.42],[-15.86,-9.6],[-20.68,-9.76],[-20.87,2.01],[-17.81,2.03],[-18.09,14.42]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd8d4c8', trim: 'e6e2d8', base: 'b4ab98', roof: '7e4a38', glass: '2e3438', door: '6a4630' },
  mat: { wall: 'stone_limestone', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [2.6,4.8,4.6],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.25,
        h: 0.7,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'e6e2d8',
        frame: '7a5a44',
        glass: '2e3438',
        rows: { "0": { style: 'modern', bay: 2.9, w: 1.1, h: 0.5, sillAt: 0.3, lights: [2,1] } }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      quoins: 'e6e2d8',
      pilasters: { bay: 5.8, w: 0.45, d: 0.18, y: 2.6, color: 'e6e2d8' },
      base: { h: 0.7, out: 0.12 },
      roof: { type: 'mansard', lower: 1.5, lowerRise: 2.8, upper: 12, over: 0.1 }
    }
  ],
  parts: [
    { t: 'dormers', near: 1, mass: 0, edges: 'all', bay: 3.6, w: 1.2, h: 1.6, in: 0.35, roof: 'round', color: 'e6e2d8' },
    { t: 'box', at: [0,0,19.55], size: [7.4,2.6,0.7], color: 'b4ab98', near: 1 },
    { t: 'door', at: [0,19.62], y: 2.7, w: 2, h: 3.6, head: 'round', lights: [2,3], color: '6a4630', surround: 'arch' },
    { t: 'window', at: [-2.4,19.55], y: 3.2, w: 1.2, h: 3, head: 'round', frame: '7a5a44' },
    { t: 'window', at: [2.4,19.55], y: 3.2, w: 1.2, h: 3, head: 'round', frame: '7a5a44' },
    { t: 'window', at: [-2.4,19.55], y: 8, w: 1.2, h: 3, head: 'round', frame: '7a5a44' },
    { t: 'window', at: [0,19.55], y: 8, w: 1.2, h: 3, head: 'round', frame: '7a5a44' },
    { t: 'window', at: [2.4,19.55], y: 8, w: 1.2, h: 3, head: 'round', frame: '7a5a44' },
    { t: 'box', at: [-3.6,2.6,19.55], size: [0.42,9.2,0.35], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-1.25,2.6,19.55], size: [0.42,9.2,0.35], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [1.25,2.6,19.55], size: [0.42,9.2,0.35], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [3.6,2.6,19.55], size: [0.42,9.2,0.35], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [0,0,21.3], size: [4,2.7,3], color: 'b4ab98', near: 1 },
    { t: 'box', at: [-6.7,0,21.3], size: [0.62,0.3,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [6.7,0,21.3], size: [0.62,0.3,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-6.15,0,21.3], size: [0.62,0.6,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [6.15,0,21.3], size: [0.62,0.6,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-5.6,0,21.3], size: [0.62,0.8999999999999999,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [5.6,0,21.3], size: [0.62,0.8999999999999999,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-5.05,0,21.3], size: [0.62,1.2,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [5.05,0,21.3], size: [0.62,1.2,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-4.5,0,21.3], size: [0.62,1.5,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [4.5,0,21.3], size: [0.62,1.5,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-3.95,0,21.3], size: [0.62,1.8,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [3.95,0,21.3], size: [0.62,1.8,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-3.4,0,21.3], size: [0.62,2.0999999999999996,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [3.4,0,21.3], size: [0.62,2.0999999999999996,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-2.8499999999999996,0,21.3], size: [0.62,2.4,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [2.8499999999999996,0,21.3], size: [0.62,2.4,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-2.3,0,21.3], size: [0.62,2.6999999999999997,3], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [2.3,0,21.3], size: [0.62,2.6999999999999997,3], color: 'e6e2d8', near: 1 },
    {
      t: 'rods',
      color: 'e6e2d8',
      lines: [
        [[-7,1.3,22.7],[-2,3.7,22.7],0.14],
        [[-2,3.7,22.7],[0,3.7,22.7],0.14],
        [[-7,0,22.7],[-7,1.3,22.7],0.2],
        [[-2,2.6,22.7],[-2,3.7,22.7],0.2],
        [[7,1.3,22.7],[2,3.7,22.7],0.14],
        [[2,3.7,22.7],[0,3.7,22.7],0.14],
        [[7,0,22.7],[7,1.3,22.7],0.2],
        [[2,2.6,22.7],[2,3.7,22.7],0.2]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'e6e2d8',
      lines: [
        [[-6.6,0.2,22.7],[-6.6,1.45,22.7],0.07],
        [[-6.05,0.5,22.7],[-6.05,1.72,22.7],0.07],
        [[-5.5,0.8,22.7],[-5.5,1.99,22.7],0.07],
        [[-4.949999999999999,1.0999999999999999,22.7],[-4.949999999999999,2.26,22.7],0.07],
        [[-4.3999999999999995,1.4,22.7],[-4.3999999999999995,2.5300000000000002,22.7],0.07],
        [[-3.8499999999999996,1.7,22.7],[-3.8499999999999996,2.8,22.7],0.07],
        [[-3.2999999999999994,1.9999999999999998,22.7],[-3.2999999999999994,3.0700000000000003,22.7],0.07],
        [[-2.749999999999999,2.3000000000000003,22.7],[-2.749999999999999,3.34,22.7],0.07],
        [[-2.1999999999999993,2.6,22.7],[-2.1999999999999993,3.6100000000000003,22.7],0.07],
        [[6.6,0.2,22.7],[6.6,1.45,22.7],0.07],
        [[6.05,0.5,22.7],[6.05,1.72,22.7],0.07],
        [[5.5,0.8,22.7],[5.5,1.99,22.7],0.07],
        [[4.949999999999999,1.0999999999999999,22.7],[4.949999999999999,2.26,22.7],0.07],
        [[4.3999999999999995,1.4,22.7],[4.3999999999999995,2.5300000000000002,22.7],0.07],
        [[3.8499999999999996,1.7,22.7],[3.8499999999999996,2.8,22.7],0.07],
        [[3.2999999999999994,1.9999999999999998,22.7],[3.2999999999999994,3.0700000000000003,22.7],0.07],
        [[2.749999999999999,2.3000000000000003,22.7],[2.749999999999999,3.34,22.7],0.07],
        [[2.1999999999999993,2.6,22.7],[2.1999999999999993,3.6100000000000003,22.7],0.07]
      ],
      near: 1
    },
    { t: 'chimneys', near: 1, at: [[-13,-6,17.5,0.9,0.9],[-13,6,17.5,0.9,0.9],[12,-6,17.5,0.9,0.9],[12,6,17.5,0.9,0.9]] }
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

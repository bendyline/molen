// Adile Sultan Palace: Cream Ottoman palace with a marble-based ground storey, two tall window storeys and a central bay with three arched windows above a four-column porch reached by a high stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adile_sultan_palace',
  title: 'Adile Sultan Palace',
  anchor: [29.05812627,41.07214407],
  heading: 30.96375653,
  description: 'Cream Ottoman palace with a marble-based ground storey, two tall window storeys and a central bay with three arched windows above a four-column porch reached by a high stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[38.61,2.98],[42.99,3.25],[42.94,-9.07],[37.88,-9.19],[37.81,-16.75],[31.67,-16.48],[31.66,-13.86],[16.65,-13.51],[16.73,-16.44],[8.47,-16.21],[8.62,-14.2],[3.18,-14.08],[3.14,-15.9],[-7.63,-15.48],[-7.59,-13.66],[-13.54,-13.51],[-13.5,-15.63],[-21.26,-15.45],[-21.14,-12.62],[-33.84,-12.35],[-33.84,-14.98],[-40.48,-14.66],[-40.52,-3.36],[-43.15,-3.36],[-42.95,4.41],[-40.33,4.41],[-40.25,14.6],[-33.5,14.48],[-33.53,12.67],[-20.53,12.47],[-20.64,16.22],[-12.45,16.29],[-12.57,13.48],[-6.82,13.43],[-6.79,16.56],[3.41,16.49],[3.41,13.86],[9.67,13.78],[9.66,16.41],[17.04,16.45],[17,13.32],[32.13,13.16],[32.21,15.49],[38.77,15.48]]
    }
  ],
  parts: []
};

const design = {
  front: 34,
  ground: false,
  tone: { wall: 'e8d2a8', trim: 'f1ead8', roof: '9a8a7c', base: 'd9cdb2', glass: '343c46', door: '5a4636' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [4,5,5],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.2,
        h: 0.68,
        head: 'flat',
        surround: 'flat',
        rows: { "0": { style: 'modern', w: 1.1, h: 0.45 } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      quoins: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 12, top: 1.4, over: 0.4 }
    },
    {
      of: { rect: [-1.7,14.6,10.6,4.6,0] },
      h: 16.6,
      floors: [4,5,5.4,2.2],
      face: 'blank',
      faces: { "0": { style: 'arched', n: 3, w: 1.8, h: 0.75, rows: { "0": 'blank', "1": 'blank', "3": 'blank' } } },
      courses: [2,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 0, w: 9, depth: 2.6, y: 4, h: 4.8, n: 4, r: 0.26, order: 'ionic', ped: 0, rail: 1 },
    { t: 'door', mass: 1, edge: 0, y: 4, w: 2, h: 3.4 },
    { t: 'steps', mass: 1, edge: 0, n: 16, w: 4, h: 4, out: 4.6 },
    {
      t: 'rods',
      color: '33363a',
      lines: [
        [[-3.9000000000000004,5.1,19.9],[-9.7,1.3,19.9],0.12],
        [[-3.9000000000000004,4.1,19.9],[-9.7,0.3,19.9],0.25],
        [[0.5000000000000002,5.1,19.9],[6.3,1.3,19.9],0.12],
        [[0.5000000000000002,4.1,19.9],[6.3,0.3,19.9],0.25]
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

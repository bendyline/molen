// Harry S. Truman Presidential Library and Museum: The Truman Library and Museum in Independence: a long, low ring of pale limestone round a courtyard, entered up wide steps through a tall rectangular stone frame on slim square piers with banners in the end bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'harry_s_truman_presidential_library_and_museum',
  title: 'Harry S. Truman Presidential Library and Museum',
  anchor: [-94.42122401,39.10342505],
  heading: 2.291,
  description: 'The Truman Library and Museum in Independence: a long, low ring of pale limestone round a courtyard, entered up wide steps through a tall rectangular stone frame on slim square piers with banners in the end bays.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.23,-51.75],[6.11,-48.96],[-31.71,-49.3],[-31.58,-46.06],[-45.71,-45.96],[-45.99,-29.49],[-52.25,-29.7],[-52.66,0.93],[-37.62,28.85],[-36.49,28.34],[-35.23,30.61],[-30.62,35.76],[-28.24,37.29],[-29.98,40.14],[-14.31,49.25],[-12.57,46.63],[-9.7,48.61],[-2.21,50.39],[-2.15,51.78],[23.34,51.22],[23.34,45.65],[27.75,45.72],[27.69,38.52],[34.42,38.48],[34.65,9.49],[48.1,9.65],[48.33,-2.18],[52.74,-2.13],[52.77,-12.8],[45.59,-12.74],[45.73,-20.63],[39.75,-25.26],[40.06,-34.78],[35.74,-38.55],[35.94,-51.08]],
      holes: [
        [[-32.86,-2.88],[-20.36,20.04],[-16.05,23.12],[-15.61,22.63],[-15.46,20.54],[-13.49,17.45],[-9.12,16.58],[-4.36,19.87],[-2.55,24.66],[-4.28,27.51],[-6.32,28.76],[-1.34,31.57],[8.62,31.41],[8.58,30.25],[8.11,30.03],[8.06,28.88],[12.14,26.63],[16.16,22.75],[18.55,18.71],[19.81,15.42],[19.96,13.33],[20.66,13.3],[20.59,11.68],[18.97,11.51],[19.75,-32.35],[-7.84,-32.4],[-7.88,-27.53],[-15.07,-27.71],[-15.23,-25.84],[-25.9,-25.89],[-26.02,-23.33],[-30.89,-23.13],[-31.02,-8.98],[-32.87,-8.9]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 18,
  tone: { wall: 'c4bba6', trim: 'd2cab6', roof: '8b877e', base: 'aaa391', glass: '2c3943', door: '2c3236' },
  mat: { wall: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 },
        "6": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 },
        "7": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 },
        "23": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 },
        "29": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 },
        "34": { style: 'modern', bay: 6, w: 1.6, h: 0.42, sillAt: 0.3, edge: 2 }
      },
      courtFace: { style: 'curtain' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { rect: [10.6,54.6,24,5.4,0] },
      y: 0.02,
      h: 2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'steps', mass: 1, edge: 0, w: 20, n: 11, h: 2, out: 0.42 },
    { t: 'box', at: [0.40000000000000036,2,55.2], size: [2.2,7.4,3.4], color: 'c9c0ab' },
    { t: 'box', at: [20.799999999999997,2,55.2], size: [2.2,7.4,3.4], color: 'c9c0ab' },
    { t: 'box', at: [5.199999999999999,2,56.2], size: [0.75,7.4,0.75], color: 'd2cab6' },
    { t: 'box', at: [8.799999999999999,2,56.2], size: [0.75,7.4,0.75], color: 'd2cab6' },
    { t: 'box', at: [12.4,2,56.2], size: [0.75,7.4,0.75], color: 'd2cab6' },
    { t: 'box', at: [16,2,56.2], size: [0.75,7.4,0.75], color: 'd2cab6' },
    { t: 'box', at: [10.6,9.4,54.5], size: [23,1.3,5.6], color: 'cfc6b1' },
    { t: 'window', edge: 18, x: 9.1, y: 2.05, w: 3.1, h: 5.6, head: 'flat', frame: '40474c', lights: [3,4] },
    { t: 'window', edge: 18, x: 12.7, y: 2.05, w: 3.1, h: 5.6, head: 'flat', frame: '40474c', lights: [3,4] },
    { t: 'window', edge: 18, x: 16.3, y: 2.05, w: 3.1, h: 5.6, head: 'flat', frame: '40474c', lights: [3,4] },
    { t: 'box', at: [3.3,3.6,53.1], size: [2.4,5.2,0.14], color: '31436b' },
    { t: 'box', at: [3.3,6.9,53.2], size: [1.5,1.3,0.1], color: 'd9d2bd' },
    { t: 'box', at: [3.3,4.4,53.2], size: [1.8,0.5,0.1], color: 'e4dfd0' },
    { t: 'box', at: [17.9,3.6,53.1], size: [2.4,5.2,0.14], color: '31436b' },
    { t: 'box', at: [17.9,6.9,53.2], size: [1.5,1.3,0.1], color: 'd9d2bd' },
    { t: 'box', at: [17.9,4.4,53.2], size: [1.8,0.5,0.1], color: 'e4dfd0' },
    { t: 'rods', color: '8d9092', lines: [[[4.6,3,57.4],[4.6,1,62],0.05],[[4.6,2,57.4],[4.6,3,57.4],0.05]] },
    { t: 'rods', color: '8d9092', lines: [[[10.6,3,57.4],[10.6,1,62],0.05],[[10.6,2,57.4],[10.6,3,57.4],0.05]] },
    { t: 'rods', color: '8d9092', lines: [[[16.6,3,57.4],[16.6,1,62],0.05],[[16.6,2,57.4],[16.6,3,57.4],0.05]] },
    { t: 'box', at: [-3.4000000000000004,0,57], size: [5.4,1.1,2], color: 'b9b19e' },
    { t: 'box', at: [24.6,0,57], size: [5.4,1.1,2], color: 'b9b19e' }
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

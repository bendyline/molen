// Campo Bahia: A group of two-storey painted houses with clay tile roofs behind the beach of Santo André, set round a pool. They were built as the base of the German team for the 2014 World Cup and are a hotel now.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'campo_bahia',
  title: 'Campo Bahia',
  anchor: [-39.0110618,-16.2435633],
  heading: -0.527984,
  description: 'A group of two-storey painted houses with clay tile roofs behind the beach of Santo André, set round a pool. They were built as the base of the German team for the 2014 World Cup and are a hotel now.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[7.91,2.19],[8.02,-2.19],[-7.91,-2.18],[-8.02,2.19]] },
    {
      ring: [[14.76,-7.12],[14.85,-21.76],[11.26,-21.66],[11.26,-17.68],[3.54,-17.82],[3.79,-21.95],[-1.23,-22.01],[-1.28,-20.98],[-5.91,-20.95],[-5.93,-7.32]]
    },
    {
      ring: [[-22.98,15.23],[-26.96,11.24],[-21.04,5.47],[-27.78,-1.54],[-23.06,-5.97],[-32.43,-15.76],[-43.28,-4.79],[-39.3,-0.8],[-45.72,5.26],[-38.72,12.13],[-41.75,14.89],[-32.14,24.55]]
    },
    {
      ring: [[14.16,41.36],[14.15,27.09],[10.66,26.81],[10.66,30.8],[3.08,30.89],[3.18,26.52],[-1.83,26.46],[-1.89,27.49],[-6.51,27.53],[-6.53,41.14]]
    },
    {
      ring: [[14.15,-28.66],[14.13,-42.91],[10.79,-42.95],[10.64,-39.22],[3.07,-39.12],[3.17,-43.49],[-2.08,-43.41],[-1.76,-42.28],[-6.52,-42.49],[-6.4,-28.62]]
    },
    {
      ring: [[-14.53,-31.17],[-24.89,-36.42],[-23.98,-38.28],[-29.16,-40.9],[-35.11,-29.47],[-20.25,-22.2],[-19.69,-23.52],[-18.77,-23.07]]
    },
    {
      ring: [[-12.68,45.4],[-13.08,29.37],[-22.17,29.69],[-22.19,31.36],[-27.7,31.59],[-27.66,36.22],[-28.94,36.29],[-28.32,45.89]]
    },
    {
      ring: [[17.59,62.59],[17.57,48.33],[14.22,48.29],[14.08,52.02],[6.51,52.13],[6.61,47.75],[1.74,47.94],[1.68,48.97],[-2.94,49.01],[-2.96,62.63]]
    },
    {
      ring: [[-40.6,40.77],[-41.75,38.79],[-37.89,36.87],[-43.24,27.71],[-46.46,29.59],[-52.24,19.69],[-66.5,27.67],[-61.15,36.83],[-59.41,35.82],[-52.48,47.71]]
    },
    {
      ring: [[-11.96,62.56],[-12.16,51.4],[-18.95,51.71],[-19.18,50.19],[-28.67,50.41],[-28.83,51.83],[-35.52,51.75],[-35.32,62.91]]
    },
    { ring: [[-58.88,4.31],[-58.86,6.62],[-52.42,6.85],[-52.5,-10.36],[-65.34,-10.18],[-65.41,4.47]] },
    { ring: [[-52.42,6.85],[-58.86,6.62],[-58.88,4.31],[-65.41,4.47],[-65.61,15.54],[-52.63,15.6]] },
    {
      ring: [[-51.38,-28.93],[-48.85,-27.43],[-43.98,-35.58],[-54.38,-41.46],[-58.29,-34.52],[-61.22,-36.14],[-68.72,-22.81],[-63.11,-19.44],[-62.3,-20.91],[-57.61,-18]]
    }
  ],
  parts: [],
  ground: {
    x: -74.7,
    z: -48.6,
    step: 6,
    nx: 18,
    h: [-0.9,-0.8,-0.6,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.2,-1.3,-1.5,-1.8,-1.9,-1.9,-1.9,-1,-0.9,-0.8,-0.8,-0.9,-1,-1,-1,-1,-1,-1,-1,-1.1,-1.4,-1.6,-1.9,-1.9,-1.9,-1,-1,-0.9,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.9,-1,-1.2,-1.5,-1.7,-1.9,-1.9,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.7,-0.6,-0.7,-0.8,-1.1,-1.3,-1.6,-1.8,-1.9,-1,-1,-1,-1,-1,-1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.4,-0.6,-0.9,-1.2,-1.4,-1.7,-1.9,-1,-1,-1,-1,-1,-0.9,-0.7,-0.4,-0.3,-0.1,0.1,-0.1,-0.4,-0.7,-1,-1.3,-1.5,-1.8,-1,-1,-1,-1,-1,-0.8,-0.6,-0.2,0,0.2,0.2,0.1,-0.2,-0.5,-0.8,-1.1,-1.4,-1.6,-1,-1,-1,-1,-1,-0.8,-0.5,-0.1,0.3,0.4,0.3,0.2,-0.1,-0.4,-0.7,-1,-1.2,-1.5,-1,-1,-1,-1,-1,-0.9,-0.5,0,0.4,0.6,0.5,0.4,0.1,-0.2,-0.5,-0.8,-1.1,-1.3,-1,-1,-1,-1,-0.9,-0.7,-0.3,0.1,0.5,1,0.8,0.5,0.3,0,-0.3,-0.6,-0.9,-1.2,-1,-1,-1,-0.9,-0.8,-0.5,-0.2,0.2,0.6,0.9,0.9,0.7,0.4,0.2,-0.2,-0.6,-0.8,-1,-1,-1,-1,-1,-0.8,-0.5,-0.1,0.3,0.6,0.9,1,0.8,0.5,0.1,-0.3,-0.6,-0.8,-1,-0.9,-1,-1,-1,-0.9,-0.4,0,0.5,0.8,0.9,1,0.8,0.4,0,-0.5,-0.8,-0.9,-1.1,-0.7,-1,-1,-0.9,-0.7,-0.3,0.1,0.6,0.9,0.9,0.8,0.6,0.3,-0.1,-0.6,-1,-1.2,-1.3,-0.5,-0.9,-0.9,-0.8,-0.5,-0.2,0.3,0.6,0.7,0.7,0.5,0.4,0.2,-0.2,-0.7,-1.1,-1.5,-1.6,-0.5,-0.8,-1,-0.8,-0.5,-0.1,0.1,0.2,0.3,0.4,0.3,0.1,-0.1,-0.4,-0.8,-1.2,-1.7,-1.9,-0.5,-0.8,-0.9,-0.8,-0.6,-0.4,-0.4,-0.3,-0.2,0,0,-0.2,-0.4,-0.5,-0.9,-1.4,-1.9,-2.4,-0.7,-0.9,-0.9,-1,-0.8,-0.7,-0.7,-0.8,-0.6,-0.4,-0.4,-0.5,-0.7,-0.8,-1.1,-1.7,-2.3,-2.9,-0.9,-0.8,-0.8,-0.9,-0.9,-0.9,-1,-1,-0.8,-0.7,-0.7,-0.8,-1,-1.3,-1.6,-2.1,-2.7,-3.3,-0.5,-0.5,-0.5,-0.7,-0.9,-1,-1,-1,-1,-0.9,-0.9,-1.2,-1.5,-1.9,-2.2,-2.5,-3.1,-3.6,-0.2,-0.1,-0.2,-0.4,-0.7,-1,-1,-1,-1,-1,-1.3,-1.6,-2.1,-2.4,-2.7,-3,-3.5,-4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'efe8d8', trim: 'f6f2e8', roof: 'b0603f', base: 'b9ad98', glass: '3b4a50', door: '6a4a30' },
  mat: { wall: 'stucco', trim: 'wood_painted_lap', roof: 'tile_ceramic', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 3.2,
      floors: 1,
      face: { style: 'shop', bay: 3.6, w: 2.8 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.9 }
    },
    {
      of: 'plan:1',
      h: 6.2,
      floors: 2,
      color: 'd98f5a',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:2',
      h: 6.2,
      floors: 2,
      color: 'efe4cc',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:3',
      h: 6.2,
      floors: 2,
      color: 'e6bd5e',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:4',
      h: 6.2,
      floors: 2,
      color: '7fa7ae',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:5',
      h: 6.2,
      floors: 2,
      color: 'c86f52',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:6',
      h: 6.2,
      floors: 2,
      color: '9fb27a',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:7',
      h: 6.2,
      floors: 2,
      color: 'e2dccb',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:8',
      h: 6.2,
      floors: 2,
      color: 'd9a878',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:9',
      h: 6.2,
      floors: 2,
      color: 'c98f8a',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:10',
      h: 6.2,
      floors: 2,
      color: 'dcc27c',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:11',
      h: 6.2,
      floors: 2,
      color: '8fa9b8',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    },
    {
      of: 'plan:12',
      h: 6.2,
      floors: 2,
      color: 'c97f58',
      face: { style: 'chalet', bay: 3.6, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,2], frame: 'f3efe4' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.9 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      depth: 2.4,
      h: 5.1,
      bay: 3.4,
      r: 0.14,
      color: '8a6242',
      rise: 0.5,
      roofColor: 'b0603f'
    },
    { t: 'balcony', mass: 1, edge: 0, w: 14.2, depth: 2.1, y: 3.05, color: '9a7450', rail: '8a6242' },
    {
      t: 'colonnade',
      mass: 3,
      edge: 0,
      depth: 2.4,
      h: 5.1,
      bay: 3.4,
      r: 0.14,
      color: '8a6242',
      rise: 0.5,
      roofColor: 'b0603f'
    },
    { t: 'balcony', mass: 3, edge: 0, w: 13.8, depth: 2.1, y: 3.05, color: '9a7450', rail: '8a6242' },
    {
      t: 'colonnade',
      mass: 4,
      edge: 0,
      depth: 2.4,
      h: 5.1,
      bay: 3.4,
      r: 0.14,
      color: '8a6242',
      rise: 0.5,
      roofColor: 'b0603f'
    },
    { t: 'balcony', mass: 4, edge: 0, w: 13.7, depth: 2.1, y: 3.05, color: '9a7450', rail: '8a6242' },
    {
      t: 'colonnade',
      mass: 7,
      edge: 0,
      depth: 2.4,
      h: 5.1,
      bay: 3.4,
      r: 0.14,
      color: '8a6242',
      rise: 0.5,
      roofColor: 'b0603f'
    },
    { t: 'balcony', mass: 7, edge: 0, w: 13.8, depth: 2.1, y: 3.05, color: '9a7450', rail: '8a6242' }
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

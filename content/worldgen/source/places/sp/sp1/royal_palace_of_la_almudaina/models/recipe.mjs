// Royal Palace of La Almudaina: The Almudaina palace in Palma: long honey-coloured ranges with battlements round courtyards, square crenellated towers, the two-tier arcaded loggia facing the sea and the slender Angel Tower behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_palace_of_la_almudaina',
  title: 'Royal Palace of La Almudaina',
  anchor: [2.64714225,39.56797998],
  heading: -66.80140949,
  description: 'The Almudaina palace in Palma: long honey-coloured ranges with battlements round courtyards, square crenellated towers, the two-tier arcaded loggia facing the sea and the slender Angel Tower behind it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-63.56,5.17],[-61.32,5.71],[-62.29,16.89],[-63.6,42.49],[-56.18,42.82],[-56.28,40.85],[-26.42,41.58],[-25.9,43.36],[-21.43,42.7],[-21.37,39.92],[8.52,40.13],[8.76,43.03],[13.29,43.1],[13.18,39.88],[50.41,41.46],[52.25,39.92],[53.92,27.44],[64.01,-37.23],[59.08,-42.89],[58.02,-42.44],[57.21,-42.59],[32.97,-40.72],[19.7,-34.27],[4.83,-32.16],[4.77,-29.39],[-10.58,-27.81],[-10.73,-30.5],[-14.69,-29.8],[-14.72,-27.54],[-29.65,-27.9],[-29.71,-30.38],[-36,-30.44],[-36.24,-28.08],[-56.61,-30.62]],
      holes: [
        [[-24.9,-13.91],[-26.03,-5.42],[-8.59,-3.87],[-7.77,-14.24]],
        [[19.49,-28.93],[17.86,-11.7],[14.56,-11.79],[11.21,22.45],[17.49,22.51],[17.22,27.14],[22.19,27.01],[50.32,27.23],[58.18,-29.23],[51.91,-35.07],[30.83,-32.28],[22.99,-28.93]],
        [[-41.35,4.4],[-42.34,9.09],[-45.64,9.01],[-47.03,29.13],[-5.95,30.31],[-4.3,9.07],[-33.37,5.5],[-39.23,5.25]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -67.9,
    z: -46.9,
    step: 6,
    nx: 24,
    h: [-4.2,-3.9,-3.6,-3.2,-2.9,-2.6,-2.4,-2.1,-1.9,-1.7,-1.5,-1.3,-1.1,-0.8,-0.5,-0.1,0.3,0.7,1.2,1.7,2.3,2.9,3.5,4.1,-4.3,-4,-3.7,-3.3,-3,-2.7,-2.4,-2.2,-1.9,-1.7,-1.5,-1.2,-1,-0.7,-0.3,0.1,0.6,1.1,1.7,2.2,2.8,3.5,4.2,4.8,-4.5,-4.1,-3.8,-3.5,-3.1,-2.8,-2.6,-2.3,-2,-1.7,-1.4,-1.2,-0.9,-0.5,-0.1,0.3,0.9,1.4,2,2.7,3.4,4,4.5,5.1,-4.6,-4.3,-4,-3.6,-3.3,-3,-2.7,-2.4,-2.1,-1.7,-1.5,-1.1,-0.8,-0.4,0.1,0.5,1.1,1.7,2.4,3,3.6,4.2,4.8,5.4,-4.9,-4.6,-4.2,-3.8,-3.4,-3.1,-2.8,-2.4,-2.1,-1.8,-1.5,-1.1,-0.6,-0.2,0.2,0.7,1.3,2,2.6,3.2,3.8,4.4,5,5.5,-5.2,-4.8,-4.4,-4,-3.6,-3.3,-2.9,-2.6,-2.1,-1.7,-1.4,-0.9,-0.5,-0.1,0.5,1,1.6,2.2,2.8,3.4,4,4.6,5.2,5.7,-5.4,-5,-4.6,-4.2,-3.8,-3.5,-3,-2.5,-2,-1.6,-1.2,-0.8,-0.3,0.3,0.8,1.4,2,2.5,3.1,3.6,4.2,4.8,5.3,5.9,-5.4,-5.1,-4.7,-4.3,-3.9,-3.4,-2.9,-2.5,-2,-1.5,-1,-0.5,0.1,0.6,1.2,1.8,2.3,2.9,3.4,3.8,4.4,5,5.6,6.2,-5.4,-5.2,-4.8,-4.3,-3.8,-3.4,-2.9,-2.3,-1.7,-1.1,-0.6,-0.1,0.4,1,1.6,2.1,2.7,3.2,3.7,4.1,4.7,5.3,5.9,6.5,-5.3,-5.2,-4.8,-4.3,-3.8,-3.2,-2.6,-2,-1.4,-0.7,-0.2,0.3,0.8,1.4,1.9,2.5,3.1,3.6,4.2,4.7,5.2,5.8,6.3,6.9,-5.2,-5.1,-4.8,-4.2,-3.6,-3,-2.3,-1.6,-1,-0.4,0.2,0.7,1.2,1.7,2.3,2.9,3.5,4.1,4.6,5.1,5.7,6.2,6.7,7.2,-5.1,-4.8,-4.6,-4,-3.4,-2.8,-2.1,-1.3,-0.7,-0.1,0.6,1.1,1.6,2.1,2.7,3.3,3.9,4.5,5.1,5.7,6.2,6.7,7.2,7.7,-4.8,-4.5,-4.3,-3.8,-3.2,-2.5,-1.8,-1,-0.3,0.3,0.9,1.5,2,2.6,3.2,3.7,4.4,5,5.7,6.3,6.8,7.3,7.7,8.1,-4.6,-4.2,-4,-3.6,-3,-2.2,-1.5,-0.8,0,0.7,1.3,2,2.5,3,3.6,4.4,5.1,5.7,6.3,6.9,7.4,7.9,8.3,8.7,-4.4,-4,-3.7,-3.3,-2.7,-2,-1.1,-0.3,0.4,1.2,1.8,2.4,3,3.7,4.4,5.1,5.8,6.5,7,7.6,8.1,8.5,8.8,9.2,-4.4,-3.8,-3.4,-3,-2.4,-1.5,-0.7,0.1,0.9,1.6,2.3,3,3.7,4.4,5.1,5.8,6.5,7.2,7.8,8.3,8.8,9.2,9.5,9.8,-4.3,-3.7,-3.1,-2.6,-1.9,-1.1,-0.2,0.6,1.4,2.1,2.9,3.6,4.3,5.1,5.8,6.5,7.2,7.9,8.6,9.1,9.5,9.9,10.2,10.5]
  }
};

const design = {
  tone: { wall: 'c9a671', trim: 'dcc092', roof: 'b39a74', base: 'ab8c5e', glass: '3a2e22', door: '4a3420', wall2: 'bd9862' },
  mat: { wall: 'stone_sandstone', roof: 'gravel', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: 3,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.46, surround: 'flat', rows: { "0": { style: 'slits', bay: 6, w: 0.6 } } },
      courtFace: { style: 'arched', bay: 3.4, w: 2.2, h: 0.66 },
      base: { h: 2.4, out: 0.5 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 1.1 } }
    },
    {
      of: { rect: [-55,23.5,14,24,0] },
      h: 21,
      floors: [8,6,7],
      face: { style: 'arched', bay: 3, w: 2.1, h: 0.7, surround: 'hood', rows: { "0": { style: 'arched', w: 1, h: 0.3 } } },
      faces: { "1": 'blank' },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-56,37,13,10.5,0] },
      h: 26,
      floors: 5,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-55.5,9,13.5,9,0] },
      h: 25,
      floors: 5,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-48,22,6,6,0] },
      h: 35,
      floors: 6,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-32,-24.5,9,8,0] },
      h: 22,
      floors: 4,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [9,-28,10,8,0] },
      h: 20,
      floors: 4,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [58,-37,9,9,0] },
      h: 21,
      floors: 4,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-25,37,10,8,0] },
      h: 19,
      floors: 4,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [-10,2,20,12,0] },
      h: 19,
      floors: 3,
      face: { style: 'gothic', bay: 4, w: 1.5 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22, color: 'a5603f' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-48,22], n: 4, deg: 45, slot: 'trim', layers: [[35,3],[36.2,3],[40,0.15]] },
    { t: 'statue', at: [-48,22], y: 39.6, h: 3.2, color: '6a5a3a', pedestal: [0.8,0.5] },
    {
      t: 'arcade',
      mass: 1,
      edge: 3,
      depth: 1.6,
      h: 7,
      bay: 4.8,
      w: 3.8,
      head: 'round',
      color: 'd8bc8c',
      roofColor: 'b39a74'
    },
    { t: 'box', at: [-62,25,42], size: [1.6,3,1.6], slot: 'trim' },
    { t: 'box', at: [-62,25,32], size: [1.6,3,1.6], slot: 'trim' },
    { t: 'box', at: [-62,25,13], size: [1.6,3,1.6], slot: 'trim' },
    { t: 'box', at: [-62,25,4.5], size: [1.6,3,1.6], slot: 'trim' }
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

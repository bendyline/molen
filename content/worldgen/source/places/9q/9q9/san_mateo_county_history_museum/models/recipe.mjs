// San Mateo County History Museum: The old San Mateo County Courthouse in Redwood City, now the history museum: a gray-buff stone front with a tall Corinthian colonnade over broad steps, arched upper windows, a balustraded parapet and a great ribbed metal dome with a lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_mateo_county_history_museum',
  title: 'San Mateo County History Museum',
  anchor: [-122.22968053,37.48707152],
  heading: -3.18,
  description: 'The old San Mateo County Courthouse in Redwood City, now the history museum: a gray-buff stone front with a tall Corinthian colonnade over broad steps, arched upper windows, a balustraded parapet and a great ribbed metal dome with a lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.65,-5.62],[-23.7,-5.56],[-23.58,17.93],[-14.57,17.96],[-14.53,21.52],[-9.31,21.58],[-9.27,25.13],[9.01,24.97],[8.95,21.64],[14.19,21.46],[14.16,17.65],[23.17,17.68],[23.06,-5.81],[24.26,-5.98],[24.01,-18.58],[12.85,-18.49],[12.7,-24.42],[-13.65,-24.22],[-13.72,-18.54],[-24.65,-18.44]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: '9d937b', trim: 'b9ae93', roof: '6a665e', base: '8a816c', glass: '2f3e4c', door: '6a3a24' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [5.6,7],
      face: {
        style: 'georgian',
        bay: 4.2,
        w: 1.9,
        h: 0.6,
        lights: [3,3],
        surround: 'lintel',
        rows: { "1": { style: 'arched', bay: 4.2, w: 2, h: 0.66, surround: 'arch' } }
      },
      base: { h: 1.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-0.2,18,19,14,0] },
      y: 12.6,
      h: 2.4,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [0,1,7.4,8,22.5] },
      y: 12.6,
      h: 4.6,
      face: { style: 'arched', n: 1, w: 1.6, h: 0.6 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [2,4,8,10,1,11], y: 13, h: 1.2, color: 'b9ae93' },
    { t: 'balustrade', mass: 1, edges: [0,1,3], y: 2.7, h: 1, color: 'b9ae93' },
    {
      t: 'dome',
      at: [0,1],
      y: 17.2,
      r: 6.3,
      drum: 0.8,
      rise: 7.2,
      shape: 'dome',
      n: 16,
      ribs: 16,
      dome: '7a807c',
      columns: false,
      lantern: true
    },
    {
      t: 'portico',
      mass: 0,
      edge: 6,
      w: 17.4,
      depth: 3.2,
      h: 11.2,
      y: 1.4,
      n: 6,
      r: 0.55,
      order: 'corinthian',
      ped: 0,
      color: 'b9ae93'
    },
    { t: 'door', mass: 0, edge: 6, w: 2.4, h: 4, y: 1.4, hood: 'pediment' },
    { t: 'steps', mass: 0, edge: 6, w: 13, n: 9, h: 1.4, out: 0.5 },
    { t: 'relief', mass: 0, edge: 6, x: 5.6, w: 1.8, y: 2.8, h: 4.2, d: 0.2, color: '8e2f2a' },
    { t: 'relief', mass: 0, edge: 6, x: 12.7, w: 1.8, y: 2.8, h: 4.2, d: 0.2, color: '8e2f2a' },
    { t: 'flag', at: [-13,27], h: 17 },
    { t: 'flag', at: [13,27], h: 17 }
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

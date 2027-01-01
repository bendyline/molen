// World Museum: The World Museum on William Brown Street in Liverpool: a long sandstone palace front whose great Corinthian portico and pediment stand high above a broad flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'world_museum',
  title: 'World Museum',
  anchor: [-2.98174955,53.40999551],
  heading: 0,
  description: 'The World Museum on William Brown Street in Liverpool: a long sandstone palace front whose great Corinthian portico and pediment stand high above a broad flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.6,23.67],[-35.1,24.56],[-35.1,21.89],[-8.93,22.78],[-9.11,25.98],[0.14,26.52],[0.14,23.49],[4.24,23.67],[4.06,25.98],[13.67,26.34],[13.67,24.2],[29.33,25.09],[29.33,24.2],[46.77,25.27],[50.33,-21.18],[16.52,-22.43],[16.34,-26.16],[6.02,-26.52],[5.84,-23.49],[-7.15,-24.21],[-7.15,-21.54],[-32.6,-22.6],[-32.78,-24.56],[-42.75,-25.1],[-42.75,-22.6],[-45.24,-22.96],[-49.16,-11.39],[-50.4,-5.16],[-50.76,1.25],[-50.4,6.41],[-47.56,18.87],[-47.56,21],[-45.42,21.18]],
      holes: [
        [[-35.63,-11.39],[-37.05,-9.26],[-37.94,8.01],[-37.23,9.61],[-30.11,10.14],[-29.76,4.98],[-25.13,5.34],[-24.42,-4.27],[-30.11,-4.63],[-29.76,-11.04]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b39d7a', trim: 'd2c09c', roof: '66676a', base: '917d5e', glass: '333c44', door: '6a2a22' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [5,4.6,4.4,3],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.5,
        h: 0.62,
        rows: { "0": { surround: 'none', head: 'round' }, "3": { h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.6, out: 0.2 },
      courses: [1,3],
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 4.2, w: 0.8, d: 0.3, y: 5, under: 1, edges: [0,2,10,12] },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [2.3000000000000007,17.5,23,19,0] },
      h: 20,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { rect: [2.3,29.25,23.4,8.5,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 21,
      depth: 4.6,
      h: 11.4,
      n: 6,
      order: 'corinthian',
      ped: 3.4,
      y: 4.4,
      open: 0.3
    },
    { t: 'boxes', slot: 'base', at: [[2.3,0,42.4,19,0.44,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,41.449999999999996,19,0.88,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,40.5,19,1.32,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,39.55,19,1.76,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,38.6,19,2.2,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,37.65,19,2.64,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,36.7,19,3.08,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,35.75,19,3.52,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,34.8,19,3.96,0.95]] },
    { t: 'boxes', slot: 'base', at: [[2.3,0,33.85,19,4.4,0.95]] },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 5, y: 4.4, steps: 0 },
    { t: 'window', mass: 1, edge: 0, x: 3.1999999999999993, y: 6, w: 1.5, h: 3.2 },
    { t: 'window', mass: 1, edge: 0, x: 6.6, y: 6, w: 1.5, h: 3.2 },
    { t: 'window', mass: 1, edge: 0, x: 16.4, y: 6, w: 1.5, h: 3.2 },
    { t: 'window', mass: 1, edge: 0, x: 19.799999999999997, y: 6, w: 1.5, h: 3.2 },
    { t: 'boxes', color: '8f8a80', at: [[2,18,0,18,2.6,12]] }
  ],
  bury: 1.36
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

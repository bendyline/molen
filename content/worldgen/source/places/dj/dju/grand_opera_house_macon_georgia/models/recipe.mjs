// Grand Opera House (Macon, Georgia): Grand Opera House in Macon, a tall office front of buff brick with paired windows between slim piers, a heavy bracketed cornice and a lit marquee over the pavement of Mulberry Street; the auditorium lies behind it. The mapped block also contains the county courthouse on the corner, which is modeled plainly beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_opera_house_macon_georgia',
  title: 'Grand Opera House (Macon, Georgia)',
  anchor: [-83.6281067,32.8386544],
  heading: -0.616149,
  description: 'Grand Opera House in Macon, a tall office front of buff brick with paired windows between slim piers, a heavy bracketed cornice and a lit marquee over the pavement of Mulberry Street; the auditorium lies behind it. The mapped block also contains the county courthouse on the corner, which is modeled plainly beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41.6,
    z: -36.9,
    step: 6,
    nx: 17,
    h: [-1.7,-1.8,-2,-2.1,-2,-1.8,-1.8,-1.5,-1.2,-1,-0.6,-0.2,0.2,0.5,0.7,0.9,1,-1.5,-1.7,-1.8,-1.9,-1.8,-1.7,-1.6,-1.5,-1.2,-1,-0.8,-0.3,0.1,0.4,0.7,0.9,1,-1.3,-1.4,-1.5,-1.6,-1.7,-1.6,-1.4,-1.3,-1.1,-0.9,-0.6,-0.3,0.1,0.4,0.7,0.9,1.1,-1.1,-1.2,-1.3,-1.3,-1.3,-1.3,-1.2,-1.1,-0.9,-0.6,-0.4,-0.1,0.2,0.5,0.8,1,1.1,-0.8,-0.9,-0.9,-1,-1,-1,-0.9,-0.8,-0.6,-0.4,-0.1,0.2,0.4,0.7,0.9,1.2,1.2,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.4,-0.2,0,0.2,0.4,0.7,0.9,1.1,1.3,1.3,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,0,0.1,0.3,0.5,0.7,1,1.1,1.3,1.4,1.5,-0.2,-0.1,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.6,0.8,1.1,1.2,1.3,1.4,1.5,1.6,0,0.1,0.2,0.3,0.3,0.5,0.5,0.6,0.8,0.9,1.1,1.2,1.4,1.5,1.6,1.7,1.6,0.3,0.4,0.4,0.5,0.6,0.7,0.8,0.9,1.1,1.2,1.3,1.4,1.6,1.7,1.7,1.7,1.7,0.5,0.6,0.7,0.7,0.8,0.9,1.1,1.2,1.3,1.3,1.5,1.6,1.7,1.7,1.7,1.7,1.7,0.8,0.9,0.9,0.9,1,1.2,1.2,1.3,1.4,1.5,1.6,1.7,1.7,1.8,1.8,1.8,1.8,1.1,1,1,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.7,1.7,1.8,1.8,1.8,1.8,1.8,1.2,1.2,1.2,1.2,1.3,1.4,1.4,1.5,1.6,1.6,1.7,1.8,1.8,1.9,1.9,1.9,1.9]
  }
};

const design = {
  front: 11,
  tone: {
    wall: 'bd9c7e',
    wall2: '8d6b5c',
    trim: 'cbb194',
    roof: '8d8a84',
    base: '5a4a42',
    glass: '3a464b',
    door: '3a2622',
    metal: '7a2f2c',
    gold: 'e2d6b8'
  },
  mat: {
    wall: 'brick',
    wall2: 'brick',
    trim: 'stone_sandstone',
    roof: 'membrane',
    base: 'stone_granite',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [-16.85,24.4,40.3,16.8,0] },
      h: 29,
      floors: [5.6,4.4,3.7,3.7,3.7,3.7,4.2],
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.56, lights: [1,2], surround: 'flat', glass: '3a464b', frame: '3f3a34' },
      faces: {
        "0": {
          style: 'georgian',
          n: 12,
          w: 1.75,
          h: 0.6,
          lights: [1,2],
          surround: 'flat',
          glass: '3a464b',
          frame: '3f3a34',
          rows: { "0": { style: 'shop', bay: 5, w: 4, h: 0.72, glass: '2d3436', frame: '5a3a32' } }
        }
      },
      base: { h: 0.5, out: 0.1 },
      courses: [1,2,6],
      pilasters: { edges: [0], bay: 6.6, w: 1.3, d: 0.4, y: 5.8 },
      cornice: 'corbel',
      corniceScale: 1.9,
      dentils: true,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-16.85,-0.6,40.2,33.2,0] },
      h: 18.4,
      floors: 4,
      face: { style: 'mill', bay: 6, w: 1.1, h: 0.4, lights: [2,2], surround: 'none', glass: '3a464b', frame: '3f3a34' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, gables: [1,3], over: 0.2 }
    },
    {
      of: { rect: [-16.85,-24.7,40.1,15,0] },
      h: 22.4,
      floors: 5,
      face: 'blank',
      base: { h: 0.6, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[3.35,27.6],[43.8,27.6],[43.8,11.9],[47.4,11.8],[47.5,-12],[40.7,-12],[40.8,-27.5],[31.6,-27.4],[31.7,-32.1],[3.35,-32.2]]
      },
      h: 16.6,
      floors: [5,4.2,4,3.4],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.35,
        h: 0.58,
        lights: [3,4],
        surround: 'lintel',
        glass: '3a464b',
        frame: 'd8d2c4'
      },
      base: { h: 4.6, out: 0.12, color: 'c9bda6' },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', color: '232325', at: [[-16.85,4.5,34.6,24,1.7,3.6,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: '8f2f2b',
      at: [[-16.85,6.2,34.6,24.4,0.45,4,0],[-16.85,4.15,34.6,24.4,0.35,4,0]]
    },
    { t: 'boxes', near: 1, slot: 'door', color: 'efe6cc', at: [[-16.85,4.85,36.44,21,0.95,0.1,0]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'door',
      color: '1f5a58',
      faces: [
        [[-12.85,8.5,36.1],[-13.25,9.32,36.1],[-14.36,9.99,36.1],[-15.96,10.35,36.1],[-17.74,10.35,36.1],[-19.34,9.99,36.1],[-20.45,9.32,36.1],[-20.85,8.5,36.1],[-20.45,7.68,36.1],[-19.34,7.01,36.1],[-17.74,6.65,36.1],[-15.96,6.65,36.1],[-14.36,7.01,36.1],[-13.25,7.68,36.1]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'door',
      color: 'd9c9a0',
      faces: [
        [[-13.45,8.5,36.16],[-13.79,9.11,36.16],[-14.73,9.59,36.16],[-16.09,9.86,36.16],[-17.61,9.86,36.16],[-18.97,9.59,36.16],[-19.91,9.11,36.16],[-20.25,8.5,36.16],[-19.91,7.89,36.16],[-18.97,7.41,36.16],[-17.61,7.14,36.16],[-16.09,7.14,36.16],[-14.73,7.41,36.16],[-13.79,7.89,36.16]]
      ]
    },
    { t: 'colonnade', near: 1, mass: 3, edge: 4, n: 6, depth: 2.2, h: 14.6, r: 0.55, order: 'corinthian', roof: 0 },
    { t: 'boxes', near: 1, slot: 'roof', at: [[-26,29.4,20,5,2.6,4,0],[-6,24.2,-25,6,2,4,0],[24,16.8,4,9,2.4,7,0]] }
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

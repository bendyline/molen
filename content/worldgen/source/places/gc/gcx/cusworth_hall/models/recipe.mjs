// Cusworth Hall: Cusworth Hall near Doncaster: a tall Georgian block of warm sandstone with a pedimented centre, a Venetian window above a double stair, and low service wings around the entrance court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cusworth_hall',
  title: 'Cusworth Hall',
  anchor: [-1.17722904,53.52905217],
  heading: -33.69,
  description: 'Cusworth Hall near Doncaster: a tall Georgian block of warm sandstone with a pedimented centre, a Venetian window above a double stair, and low service wings around the entrance court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.5,
    z: -29.4,
    step: 6,
    nx: 13,
    h: [1.2,1,0.8,0.7,0.5,0.4,0.3,0.2,0,-0.2,-0.4,-0.7,-1,1.1,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0.1,-0.2,-0.4,-0.7,-1,1.1,0.9,0.7,0.5,0.5,0.4,0.3,0.1,0,-0.2,-0.5,-0.8,-1.1,1,0.8,0.7,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.5,-0.8,-1.1,0.9,0.8,0.6,0.4,0.3,0.2,0.1,0,-0.2,-0.4,-0.6,-0.9,-1.2,0.8,0.7,0.5,0.3,0.1,0.1,0,-0.1,-0.3,-0.5,-0.7,-1,-1.4,0.7,0.5,0.3,0.2,0,-0.1,-0.3,-0.3,-0.5,-0.7,-1,-1.3,-1.6,0.6,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.8,-1.1,-1.3,-1.6,-2,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.8,-1,-1.2,-1.5,-1.7,-2,-2.4,0.1,-0.2,-0.4,-0.6,-0.8,-1,-1.3,-1.5,-1.7,-1.9,-2.3,-2.7,-3,-0.2,-0.5,-0.7,-1,-1.2,-1.5,-1.8,-2.1,-2.3,-2.6,-3,-3.3,-3.7]
  }
};

const design = {
  front: 2,
  tone: { wall: 'c3aa82', trim: 'dccaa4', roof: '6b665e', base: '9d8a69', glass: '39434a', door: 'e8e2d0', metal: '2c2c2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.5,10.3,30.4,20.6,0] },
      h: 15,
      floors: [3.4,4.6,4.2,2.8],
      face: {
        style: 'georgian',
        bay: 4.2,
        w: 1.3,
        h: 0.66,
        rows: { "0": { h: 0.45, surround: 'none' }, "3": { h: 0.5, surround: 'flat' } }
      },
      courses: [1,3],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: { rect: [-19.05,-12,8.9,26,0] },
      h: 6.6,
      floors: 2,
      face: 'georgian',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { rect: [24.3,-12,8.600000000000001,26,0] },
      h: 6.6,
      floors: 2,
      face: 'georgian',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { rect: [-22.2,8.25,15.200000000000001,22.5,0] },
      h: 7.4,
      floors: [3,4.4],
      face: { style: 'arched', bay: 4, w: 1.4, rows: { "0": { head: 'flat', h: 0.45 } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [21.6,10.25,12.000000000000002,18.5,0] },
      h: 7.4,
      floors: [3,4.4],
      face: { style: 'arched', bay: 4, w: 1.4, rows: { "0": { head: 'flat', h: 0.45 } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, w: 11, h: 0.3, rise: 3, out: 0.5 },
    { t: 'gable', mass: 0, edge: 0, w: 11, h: 0.3, rise: 3, out: 0.5 },
    { t: 'relief', mass: 0, edge: 2, u: 0.5, y: 3.4, w: 11.4, h: 11, d: 0.2, color: 'c9b189' },
    { t: 'boxes', slot: 'trim', at: [[-4.9,3.4,-0.45,0.8,11.2,0.4]] },
    { t: 'boxes', slot: 'trim', at: [[-1.4,3.4,-0.45,0.8,11.2,0.4]] },
    { t: 'boxes', slot: 'trim', at: [[2.4,3.4,-0.45,0.8,11.2,0.4]] },
    { t: 'boxes', slot: 'trim', at: [[5.9,3.4,-0.45,0.8,11.2,0.4]] },
    { t: 'window', mass: 0, edge: 2, y: 8.6, w: 2.4, h: 3.2, head: 'round', d: 0.3 },
    { t: 'boxes', slot: 'glass', at: [[-3.1,4.6,-0.25,1.3,2.4,0.14]] },
    { t: 'boxes', slot: 'glass', at: [[-3.1,8.9,-0.25,1.3,2.4,0.14]] },
    { t: 'boxes', slot: 'glass', at: [[-3.1,12.7,-0.25,1.3,1.3,0.14]] },
    { t: 'boxes', slot: 'glass', at: [[4.1,4.6,-0.25,1.3,2.4,0.14]] },
    { t: 'boxes', slot: 'glass', at: [[4.1,8.9,-0.25,1.3,2.4,0.14]] },
    { t: 'boxes', slot: 'glass', at: [[4.1,12.7,-0.25,1.3,1.3,0.14]] },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 3, y: 3.2, head: 'round' },
    {
      t: 'sheet',
      color: 'a89474',
      faces: [
        [[-7.1,0.4,-3],[-6.35,0.4,-3],[-6.35,0.4,-0.3],[-7.1,0.4,-0.3]],
        [[-6.35,0.8,-3],[-5.6,0.8,-3],[-5.6,0.8,-0.3],[-6.35,0.8,-0.3]],
        [[-5.6,1.2000000000000002,-3],[-4.85,1.2000000000000002,-3],[-4.85,1.2000000000000002,-0.3],[-5.6,1.2000000000000002,-0.3]],
        [[-4.85,1.6,-3],[-4.1,1.6,-3],[-4.1,1.6,-0.3],[-4.85,1.6,-0.3]],
        [[-4.1,2,-3],[-3.3499999999999996,2,-3],[-3.3499999999999996,2,-0.3],[-4.1,2,-0.3]],
        [[-3.3499999999999996,2.4000000000000004,-3],[-2.5999999999999996,2.4000000000000004,-3],[-2.5999999999999996,2.4000000000000004,-0.3],[-3.3499999999999996,2.4000000000000004,-0.3]],
        [[-2.5999999999999996,2.8000000000000003,-3],[-1.8499999999999996,2.8000000000000003,-3],[-1.8499999999999996,2.8000000000000003,-0.3],[-2.5999999999999996,2.8000000000000003,-0.3]],
        [[-1.8499999999999996,3.2,-3],[-1.0999999999999996,3.2,-3],[-1.0999999999999996,3.2,-0.3],[-1.8499999999999996,3.2,-0.3]],
        [[8.1,0.4,-3],[7.35,0.4,-3],[7.35,0.4,-0.3],[8.1,0.4,-0.3]],
        [[7.35,0.8,-3],[6.6,0.8,-3],[6.6,0.8,-0.3],[7.35,0.8,-0.3]],
        [[6.6,1.2000000000000002,-3],[5.85,1.2000000000000002,-3],[5.85,1.2000000000000002,-0.3],[6.6,1.2000000000000002,-0.3]],
        [[5.85,1.6,-3],[5.1,1.6,-3],[5.1,1.6,-0.3],[5.85,1.6,-0.3]],
        [[5.1,2,-3],[4.35,2,-3],[4.35,2,-0.3],[5.1,2,-0.3]],
        [[4.35,2.4000000000000004,-3],[3.5999999999999996,2.4000000000000004,-3],[3.5999999999999996,2.4000000000000004,-0.3],[4.35,2.4000000000000004,-0.3]],
        [[3.5999999999999996,2.8000000000000003,-3],[2.8499999999999996,2.8000000000000003,-3],[2.8499999999999996,2.8000000000000003,-0.3],[3.5999999999999996,2.8000000000000003,-0.3]],
        [[2.8499999999999996,3.2,-3],[2.0999999999999996,3.2,-3],[2.0999999999999996,3.2,-0.3],[2.8499999999999996,3.2,-0.3]]
      ]
    },
    { t: 'boxes', color: 'a89474', at: [[0.5,0,-1.7,3.2,3.2,2.8]] },
    { t: 'rods', color: '222222', lines: [[[-7.1,1.3,-3],[-1.1,4.5,-3],0.06],[[8.1,1.3,-3],[2.1,4.5,-3],0.06]] },
    { t: 'chimneys', at: [[-10,10,19,2,0.9],[11,10,19,2,0.9],[-4,4,18.4,1.6,0.8],[5,16,18.4,1.6,0.8]] },
    { t: 'gable', mass: 3, edge: 0, w: 7, h: 0.2, rise: 2, out: 0.3 }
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

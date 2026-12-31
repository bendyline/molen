// Roche's Point Lighthouse: White stone lighthouse at the mouth of Cork Harbour. A short tapered round tower about 15 m high carries a railed gallery and glazed lantern, with low slate-roofed keepers’ houses built against it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'roche_s_point_lighthouse',
  title: 'Roche\'s Point Lighthouse',
  anchor: [-8.2546,51.793],
  heading: 0,
  description: 'White stone lighthouse at the mouth of Cork Harbour. A short tapered round tower about 15 m high carries a railed gallery and glazed lantern, with low slate-roofed keepers’ houses built against it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.38,-6.84],[-12.94,-5.54],[-12.94,-4.43],[-14.23,-4.07],[-13.86,-2.59],[-12.75,-0.93],[-11.46,-0.19],[-10.72,-1.66],[-9.06,-1.48],[-7.95,-1.85],[-6.48,-3.14],[-5.74,1.47],[-2.23,0.74],[-2.6,-1.11],[-0.93,-1.48],[1.1,7.01],[4.61,6.09],[1.1,-8.5],[-6.48,-6.47],[-7.21,-7.39],[-8.32,-8.13],[-10.54,-8.13]]
    },
    {
      ring: [[4.61,6.09],[11.99,4.24],[11.44,1.84],[6.45,3.14],[6.08,2.03],[10.15,0.92],[8.85,-4.07],[12.92,-4.99],[11.44,-10.9],[1.1,-8.5]]
    }
  ],
  parts: [
    { ring: [[2.57,-2.4],[3.87,2.58],[10.15,0.92],[8.85,-4.07]] },
    { ring: [[4.61,6.09],[11.99,4.24],[11.44,1.84],[4.05,3.69]] },
    { ring: [[-6.11,-0.56],[-5.74,1.47],[-2.23,0.74],[-2.6,-1.11]] }
  ],
  ground: {
    x: -18.6,
    z: -15.2,
    step: 6,
    nx: 7,
    h: [-3.1,-2.9,-2.6,-2.3,-2,-1.7,-1.4,-3.4,-3.2,-3.1,-1.6,0,0.6,1,-3.9,-3.8,-3.7,-0.5,3.4,4.4,4.9,-4.1,-4,-4,-1.3,1.9,2.7,3.1,-4,-4,-4,-3.3,-2.4,-2.2,-2,-4,-4,-4,-3.9,-3.8,-3.7,-3.7]
  }
};

const design = {
  tone: { wall: 'f1efe8', wall2: 'eceae2', roof: '666d73', trim: 'dcdad2', base: '9b9a95', glass: '41525c', door: '8a2f2a' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'slate', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [2.9,-5.75,18.7,6,-14.5] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, h: 0.46 },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.25, dir: -14.5 }
    },
    {
      of: { rect: [1.95,1.9,3.5,9.2,-14.5] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, h: 0.46 },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.25, dir: 75.5 }
    },
    {
      of: 'part:0',
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, h: 0.46 },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'part:1',
      grow: -0.05,
      h: 2.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.2 }
    },
    {
      of: 'part:2',
      grow: -0.05,
      h: 2.5,
      floors: 1,
      face: { style: 'cottage', bay: 3, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[-12.6,-5.2],[-14.2,-4.1],[-12.7,-0.9],[-11.5,-0.2],[-10.4,-1.7]] },
      h: 2.7,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.2 }
    },
    { of: { circle: [-9.5,-4.8,2.95] }, y: 11.2, h: 0.3, hidden: true },
    { of: 'plan', h: 1, hidden: true },
    { of: 'plan:1', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'turned',
      at: [-9.5,-4.8],
      layers: [[-1,3.5],[0.7,3.5],[0.75,3.3],[10.4,2.45],[10.6,2.45],[10.75,2.6],[11,3],[11.2,3],[11.25,2.9]]
    },
    { t: 'balustrade', mass: 6, edges: 'all', kind: 1, color: 'e4e2da', y: 0, d: -0.12 },
    { t: 'turned', at: [-9.5,-4.8], layers: [[11.1,1.612],[12,1.612]], color: 'f2f1ec' },
    { t: 'turned', at: [-9.5,-4.8], layers: [[11.98,1.488],[14.1,1.488]], slot: 'glass', color: '5b727c' },
    {
      t: 'rods',
      color: 'd8d8d2',
      lines: [
        [[-7.95,12,-4.8],[-7.95,14.1,-4.8],0.05],
        [[-8.4,12,-3.7],[-8.4,14.1,-3.7],0.05],
        [[-9.5,12,-3.25],[-9.5,14.1,-3.25],0.05],
        [[-10.6,12,-3.7],[-10.6,14.1,-3.7],0.05],
        [[-11.05,12,-4.8],[-11.05,14.1,-4.8],0.05],
        [[-10.6,12,-5.9],[-10.6,14.1,-5.9],0.05],
        [[-9.5,12,-6.35],[-9.5,14.1,-6.35],0.05],
        [[-8.4,12,-5.9],[-8.4,14.1,-5.9],0.05]
      ]
    },
    {
      t: 'turned',
      at: [-9.5,-4.8],
      layers: [[14.08,1.7979999999999998],[14.28,1.7979999999999998],[14.594999999999999,1.333],[14.98,0.651],[15.2,0.24800000000000003],[15.25,0.31000000000000005],[15.6,0.27899999999999997],[15.75,0.04]],
      slot: 'roof',
      color: 'd8d8d2'
    },
    { t: 'rods', color: 'd8d8d2', lines: [[[-9.5,15.2,-4.8],[-9.5,16.9,-4.8],0.04]] },
    { t: 'box', at: [-9.5,3.4,-7.74], size: [0.7,1.3,0.34], deg: 0, slot: 'glass', color: '3b4a54' },
    { t: 'box', at: [-9.5,7,-7.43], size: [0.7,1.3,0.34], deg: 0, slot: 'glass', color: '3b4a54' },
    { t: 'box', at: [-11.91,5.2,-3.41], size: [0.7,1.3,0.34], deg: 60, slot: 'glass', color: '3b4a54' },
    { t: 'box', at: [-7.26,7.4,-3.5], size: [0.7,1.3,0.34], deg: -60, slot: 'glass', color: '3b4a54' },
    {
      t: 'chimneys',
      from: 3,
      at: [[-4.6,-3.75,6.9,1.2,0.7],[3.6,-5.9,7,1.4,0.7],[11.4,-7.9,6.9,1.2,0.7],[2.4,4,6.2,0.7,1]],
      color: 'e6e4dc'
    },
    { t: 'door', mass: 0, edge: 2, w: 1, h: 2.1, surround: 'flat' }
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

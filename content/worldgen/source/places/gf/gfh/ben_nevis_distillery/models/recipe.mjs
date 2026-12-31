// Ben Nevis Distillery: Ben Nevis Distillery at Lochybridge, Fort William: whitewashed two-storey ranges with slate roofs, a broad gable carrying the name, door hoods on the front and a tall brick chimney behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ben_nevis_distillery',
  title: 'Ben Nevis Distillery',
  anchor: [-5.0739412,56.8348806],
  heading: -56.31,
  description: 'Ben Nevis Distillery at Lochybridge, Fort William: whitewashed two-storey ranges with slate roofs, a broad gable carrying the name, door hoods on the front and a tall brick chimney behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53,
    z: -24.6,
    step: 6,
    nx: 19,
    h: [0.6,0.4,0.3,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,0.7,0.5,0.4,0.2,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,0.9,0.6,0.5,0.3,0.2,0,0,-0.1,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,0,1,0.8,0.6,0.4,0.3,0.2,0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0,0,0,1.2,0.9,0.7,0.6,0.5,0.4,0.2,0.1,0,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.1,1.3,1.1,0.9,0.8,0.6,0.5,0.3,0.2,0.1,0.1,0.1,0.1,0,0,0,0,0.1,0.1,0.2,1.4,1.3,1.1,1,0.8,0.6,0.5,0.4,0.3,0.2,0.2,0.2,0.2,0.1,0.1,0.1,0.2,0.2,0.3,1.6,1.4,1.3,1.1,1,0.9,0.7,0.5,0.5,0.4,0.4,0.3,0.3,0.3,0.2,0.2,0.2,0.3,0.3,1.8,1.6,1.4,1.3,1.2,1.1,0.9,0.8,0.7,0.7,0.6,0.5,0.4,0.4,0.3,0.3,0.4,0.4,0.4,2,1.8,1.7,1.5,1.5,1.3,1.1,1,0.9,0.8,0.7,0.6,0.5,0.5,0.5,0.5,0.5,0.6,0.6]
  }
};

const design = {
  tone: { wall: 'e5e2da', trim: 'd8d5cc', roof: '50565f', wall2: '8a5240', base: '777570', glass: '333e45', door: '9a2a26' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [27.25,-8.95,19.099999999999998,22.9,0] },
      h: 8,
      floors: [3.6,3.4],
      face: { bay: 2.8, w: 1.1, h: 0.48, lights: [2,3], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, dir: 90, over: 0.25 }
    },
    {
      of: { rect: [-26.1,-2.6,45.2,19.8,0] },
      h: 6.2,
      floors: 2,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0 }
    },
    {
      of: { rect: [16.75,11.25,64.5,17.5,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 4, w: 1.1, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 31, dir: 0, color: '6a747e' }
    },
    {
      of: { rect: [42.95,-0.9999999999999998,12.300000000000004,7.199999999999999,0] },
      h: 5.6,
      y: 0.02,
      floors: 2,
      face: { bay: 3, w: 1.1, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, dir: 0 }
    },
    {
      of: { rect: [7.5,-1.7,11,8.6,0] },
      h: 5.6,
      y: 0.02,
      floors: 2,
      face: { bay: 3, w: 1.1, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'sign',
      at: [27.25,-20.47],
      deg: 180,
      y: 7.3,
      h: 0.62,
      w: 13,
      text: 'THE\nBEN NEVIS DISTILLERY\nAND\nVISITOR CENTRE',
      color: '33343a'
    },
    { t: 'door', at: [7.5,-6.05], deg: 180, w: 1.6, h: 2.5 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '50565f',
      faces: [[[5.6,2.85,-7.65],[9.4,2.85,-7.65],[8.9,3.9,-6.069999999999999],[6.1,3.9,-6.069999999999999]]]
    },
    { t: 'rods', color: '7a2622', lines: [[[5.9,0,-7.5],[5.9,2.9,-7.5],0.1],[[9.1,0,-7.5],[9.1,2.9,-7.5],0.1]] },
    { t: 'door', at: [-9,-12.55], deg: 180, w: 1.6, h: 2.5 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '50565f',
      faces: [[[-10.9,2.85,-14.15],[-7.1,2.85,-14.15],[-7.6,3.9,-12.57],[-10.4,3.9,-12.57]]]
    },
    { t: 'rods', color: '7a2622', lines: [[[-10.6,0,-14],[-10.6,2.9,-14],0.1],[[-7.4,0,-14],[-7.4,2.9,-14],0.1]] },
    { t: 'door', at: [-30,-12.55], deg: 180, w: 1.6, h: 2.5 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '50565f',
      faces: [[[-31.9,2.85,-14.15],[-28.1,2.85,-14.15],[-28.6,3.9,-12.57],[-31.4,3.9,-12.57]]]
    },
    { t: 'rods', color: '7a2622', lines: [[[-31.6,0,-14],[-31.6,2.9,-14],0.1],[[-28.4,0,-14],[-28.4,2.9,-14],0.1]] },
    {
      t: 'prism',
      of: { rect: [16.2,6,3.5999999999999996,3.5999999999999996,0] },
      h: 25,
      inset: 0.45,
      slot: 'wall2',
      top: 'wall2'
    },
    { t: 'box', at: [16.2,24.9,6], size: [3.3,0.8,3.3], color: '3a302c' },
    { t: 'prism', of: { rect: [2.5,11.3,5,5,0] }, h: 17, inset: 0.3, slot: 'roof', top: 'roof' },
    { t: 'box', at: [2.5,17,11.3], size: [5.2,0.5,5.2], color: '2c2f33' },
    {
      t: 'boxes',
      color: '6a4a30',
      at: [[-46,0,-15.2,1.9,1.1,1.1,0],[-43.4,0,-15.2,1.9,1.1,1.1,0],[-40.8,0,-15.2,1.9,1.1,1.1,0],[-38.2,0,-15.2,1.9,1.1,1.1,0],[-35.6,0,-15.2,1.9,1.1,1.1,0],[-33,0,-15.2,1.9,1.1,1.1,0],[-30.4,0,-15.2,1.9,1.1,1.1,0],[-27.8,0,-15.2,1.9,1.1,1.1,0],[-25.2,0,-15.2,1.9,1.1,1.1,0],[-22.599999999999998,0,-15.2,1.9,1.1,1.1,0],[-20,0,-15.2,1.9,1.1,1.1,0],[-17.4,0,-15.2,1.9,1.1,1.1,0],[-14.799999999999997,0,-15.2,1.9,1.1,1.1,0],[-12.199999999999996,0,-15.2,1.9,1.1,1.1,0],[-9.600000000000001,0,-15.2,1.9,1.1,1.1,0],[-7,0,-15.2,1.9,1.1,1.1,0]]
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

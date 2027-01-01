// Isle of Harris Distillery: The Isle of Harris Distillery at Tarbert: white rendered gabled houses with steep slate roofs, a tall gable to the harbour edged with a band of glass and lettered with the name, a copper-red clad bay toward the road and two steel silos in the yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isle_of_harris_distillery',
  title: 'Isle of Harris Distillery',
  anchor: [-6.80378,57.8978061],
  heading: -0.30963,
  description: 'The Isle of Harris Distillery at Tarbert: white rendered gabled houses with steep slate roofs, a tall gable to the harbour edged with a band of glass and lettered with the name, a copper-red clad bay toward the road and two steel silos in the yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  ground: false,
  tone: {
    wall: 'e6e4de',
    wall2: '7b4337',
    trim: '2e3238',
    roof: '474d55',
    roof2: '7b4337',
    base: '8a8a86',
    glass: '2b3b46',
    door: '3a3430'
  },
  mat: { wall: 'stucco', wall2: 'metal_painted', roof: 'slate', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [9.100000000000001,-2.4749999999999996,21,14.25,0] },
      h: 7,
      floors: 2,
      face: { bay: 3.4, w: 0.9, h: 0.45, lights: [1,2], surround: 'none' },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.15 }
    },
    {
      of: { rect: [-11.600000000000001,-1.35,20.5,12.100000000000001,0] },
      h: 6.2,
      floors: 2,
      face: { bay: 3.4, w: 0.9, h: 0.45, lights: [1,2], surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15 }
    },
    {
      of: { rect: [-4.325,8.525,21.65,7.75,0] },
      h: 3.6,
      y: 0.02,
      floors: 1,
      face: { bay: 4, w: 1.2, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 18, dir: 0 }
    },
    {
      of: { rect: [-7.1,-4.825,3.8,7.65,0] },
      h: 7.6,
      y: 0.02,
      floors: 2,
      slot: 'wall2',
      face: { bay: 3, w: 0.9, h: 0.5, surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, slot: 'roof2', gableColor: '7b4337' }
    },
    {
      of: { rect: [-3.3000000000000003,-4.8,3.7,7.6,0] },
      h: 7.6,
      y: 0.02,
      floors: 2,
      slot: 'wall2',
      face: { bay: 3, w: 0.9, h: 0.5, surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, slot: 'roof2', gableColor: '7b4337' }
    },
    {
      of: { rect: [20.674999999999997,-2.8,2.0500000000000007,7.800000000000001,0] },
      h: 6.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'glass',
      color: '24394a',
      faces: [
        [[19.75,0,-9.45],[19.75,0,-8.1],[19.75,7,-8.1],[19.75,7,-9.45]],
        [[19.75,0,3.15],[19.75,0,4.5],[19.75,7,4.5],[19.75,7,3.15]],
        [[19.75,7,-9.45],[19.75,7,-8.1],[19.75,12.3,-2.5],[19.75,13.6,-2.5]],
        [[19.75,7,3.15],[19.75,7,4.5],[19.75,13.6,-2.5],[19.75,12.3,-2.5]]
      ]
    },
    {
      t: 'rods',
      color: '2e3238',
      lines: [
        [[19.82,7,-8.1],[19.82,12.3,-2.5],0.12],
        [[19.82,12.3,-2.5],[19.82,7,3.15],0.12],
        [[19.82,0,-8.1],[19.82,7,-8.1],0.12],
        [[19.82,0,3.15],[19.82,7,3.15],0.12],
        [[19.8,2,-9.45],[19.8,2,-8.1],0.05],
        [[19.8,2,3.15],[19.8,2,4.5],0.05],
        [[19.8,4,-9.45],[19.8,4,-8.1],0.05],
        [[19.8,4,3.15],[19.8,4,4.5],0.05],
        [[19.8,6,-9.45],[19.8,6,-8.1],0.05],
        [[19.8,6,3.15],[19.8,6,4.5],0.05]
      ]
    },
    { t: 'sign', at: [21.74,-2.8], deg: -90, y: 3.6, h: 0.55, text: 'ISLE OF HARRIS\nDISTILLERY', color: '2b2d30' },
    { t: 'window', at: [21.73,-2.8], deg: -90, y: 5.6, w: 0.7, h: 1.6, head: 'pointed' },
    { t: 'door', at: [-5.1,-8.75], deg: 180, w: 2.2, h: 2.6 },
    {
      t: 'turned',
      at: [8.6,7.3],
      slot: 'trim',
      color: 'b8bcbd',
      n: 14,
      layers: [[0,1.5],[8.4,1.5],[9.200000000000001,0.2]]
    },
    { t: 'turned', at: [8.6,10.4], slot: 'trim', color: 'b8bcbd', n: 14, layers: [[0,1.5],[7.6,1.5],[8.4,0.2]] },
    { t: 'boxes', color: '3a3f46', at: [[-12,11.3,-1.35,2,2.2,1.4,0],[4,12.9,-2.5,1.2,1.8,1.2,0]] }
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

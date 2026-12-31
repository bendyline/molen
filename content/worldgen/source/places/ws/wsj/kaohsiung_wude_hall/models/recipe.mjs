// Kaohsiung Wude Hall: Kaohsiung Wude Hall: a red brick martial arts hall with pale stone piers and a dark Japanese roof on a rubble stone terrace, a curved porch gable on white columns and a railed timber deck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaohsiung_wude_hall',
  title: 'Kaohsiung Wude Hall',
  anchor: [120.27239839,22.62462028],
  heading: 31.759,
  description: 'Kaohsiung Wude Hall: a red brick martial arts hall with pale stone piers and a dark Japanese roof on a rubble stone terrace, a curved porch gable on white columns and a railed timber deck.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-3.49,5.43],[-3.36,8.27],[3.45,8.26],[3.31,5.43],[12.72,5.44],[12.95,-8.31],[-12.43,-8.49],[-12.67,5.28]] }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b85c46', trim: 'd8cdb4', roof: '47413d', base: '9a958a', glass: '30353a', door: '5a3a28' },
  mat: { wall: 'brick', roof: 'tile_flat', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 2.6,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'd8cdb4',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: 'plan',
      y: 2.6,
      h: 5.6,
      floors: 1,
      face: { style: 'victorian', bay: 2.6, w: 1.3, h: 0.6, sillAt: 0.22, head: 'flat', frame: '5a3a28', trim: 'd8cdb4' },
      base: { h: 0.6, out: 0.12, color: 'd8cdb4' },
      cornice: 'eaves',
      pilasters: { bay: 5.2, w: 0.55, d: 0.2, color: 'd8cdb4' },
      roof: { type: 'irimoya', pitch: 30, over: 1.2, gablet: 0.42, gableColor: '8a4a38' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '47413d',
      faces: [
        [[-4.3,7.189,6],[-4.3,7.189,11.6],[-3.7624999999999997,7.0643125,11.6],[-3.7624999999999997,7.0643125,6]],
        [[-3.7624999999999997,7.0643125,6],[-3.7624999999999997,7.0643125,11.6],[-3.2249999999999996,7.00525,11.6],[-3.2249999999999996,7.00525,6]],
        [[-3.2249999999999996,7.00525,6],[-3.2249999999999996,7.00525,11.6],[-2.6875,7,11.6],[-2.6875,7,6]],
        [[-2.6875,7,6],[-2.6875,7,11.6],[-2.15,7.0344309724276775,11.6],[-2.15,7.0344309724276775,6]],
        [[-2.15,7.0344309724276775,6],[-2.15,7.0344309724276775,11.6],[-1.6124999999999998,7.390455305162742,11.6],[-1.6124999999999998,7.390455305162742,6]],
        [[-1.6124999999999998,7.390455305162742,6],[-1.6124999999999998,7.390455305162742,11.6],[-1.075,7.970967612532292,11.6],[-1.075,7.970967612532292,6]],
        [[-1.075,7.970967612532292,6],[-1.075,7.970967612532292,11.6],[-0.5375,8.492387138201119,11.6],[-0.5375,8.492387138201119,6]],
        [[-0.5375,8.492387138201119,6],[-0.5375,8.492387138201119,11.6],[0,8.7,11.6],[0,8.7,6]],
        [[0,8.7,6],[0,8.7,11.6],[0.5375,8.492387138201119,11.6],[0.5375,8.492387138201119,6]],
        [[0.5375,8.492387138201119,6],[0.5375,8.492387138201119,11.6],[1.075,7.970967612532292,11.6],[1.075,7.970967612532292,6]],
        [[1.075,7.970967612532292,6],[1.075,7.970967612532292,11.6],[1.6124999999999998,7.390455305162742,11.6],[1.6124999999999998,7.390455305162742,6]],
        [[1.6124999999999998,7.390455305162742,6],[1.6124999999999998,7.390455305162742,11.6],[2.15,7.0344309724276775,11.6],[2.15,7.0344309724276775,6]],
        [[2.15,7.0344309724276775,6],[2.15,7.0344309724276775,11.6],[2.6875,7,11.6],[2.6875,7,6]],
        [[2.6875,7,6],[2.6875,7,11.6],[3.2249999999999996,7.00525,11.6],[3.2249999999999996,7.00525,6]],
        [[3.2249999999999996,7.00525,6],[3.2249999999999996,7.00525,11.6],[3.7624999999999997,7.0643125,11.6],[3.7624999999999997,7.0643125,6]],
        [[3.7624999999999997,7.0643125,6],[3.7624999999999997,7.0643125,11.6],[4.3,7.189,11.6],[4.3,7.189,6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '6a4a36',
      faces: [[[-2.3,7,11],[2.3,7,11],[1.4,7.9,11],[0,8.5,11],[-1.4,7.9,11]]]
    },
    {
      t: 'turned',
      at: [-2.8,10.9],
      layers: [[2.9,0.34],[3.5,0.34],[3.6,0.2],[6.9,0.17],[7.05,0.3]],
      color: 'e8e4da',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.9,10.9],
      layers: [[2.9,0.34],[3.5,0.34],[3.6,0.2],[6.9,0.17],[7.05,0.3]],
      color: 'e8e4da',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [1.9,10.9],
      layers: [[2.9,0.34],[3.5,0.34],[3.6,0.2],[6.9,0.17],[7.05,0.3]],
      color: 'e8e4da',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [2.8,10.9],
      layers: [[2.9,0.34],[3.5,0.34],[3.6,0.2],[6.9,0.17],[7.05,0.3]],
      color: 'e8e4da',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'box', at: [0,6.95,10.9], size: [7,0.35,0.4], color: '5a3a28', slot: 'wall', deg: 0 },
    { t: 'door', mass: 1, edge: 1, w: 2.6, h: 3.1, color: '5a3a28' },
    { t: 'box', at: [0,2.6,10], size: [21,0.3,4.4], color: '8b6e52', slot: 'wall', deg: 0 },
    { t: 'box', at: [-10,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-7,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-4,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [4,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [7,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [10,0,11.9], size: [0.3,2.6,0.3], color: '6c4f39', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'rods',
      lines: [
        [[-10.4,3.95,12.1],[10.4,3.95,12.1],0.09],
        [[-10.4,3.4,12.1],[10.4,3.4,12.1],0.05],
        [[-10.4,2.9,12.1],[-10.4,3.95,12.1],0.07],
        [[-8.32,2.9,12.1],[-8.32,3.95,12.1],0.07],
        [[-6.24,2.9,12.1],[-6.24,3.95,12.1],0.07],
        [[-4.16,2.9,12.1],[-4.16,3.95,12.1],0.07],
        [[-2.08,2.9,12.1],[-2.08,3.95,12.1],0.07],
        [[0,2.9,12.1],[0,3.95,12.1],0.07],
        [[2.08,2.9,12.1],[2.08,3.95,12.1],0.07],
        [[4.16,2.9,12.1],[4.16,3.95,12.1],0.07],
        [[6.24,2.9,12.1],[6.24,3.95,12.1],0.07],
        [[8.319999999999999,2.9,12.1],[8.319999999999999,3.95,12.1],0.07],
        [[10.4,2.9,12.1],[10.4,3.95,12.1],0.07]
      ],
      color: 'b59a7a'
    },
    { t: 'box', at: [13.2,0,13.5], size: [2.4,0.2,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,13.05], size: [2.4,0.4,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,12.6], size: [2.4,0.6000000000000001,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,12.15], size: [2.4,0.8,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,11.7], size: [2.4,1,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,11.25], size: [2.4,1.2000000000000002,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,10.8], size: [2.4,1.4000000000000001,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,10.35], size: [2.4,1.6,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,9.9], size: [2.4,1.8,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,9.45], size: [2.4,2,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,9], size: [2.4,2.2,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,8.55], size: [2.4,2.4000000000000004,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [13.2,0,8.1], size: [2.4,2.6,0.45], color: 'b3ada0', slot: 'trim', deg: 0, near: 1 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

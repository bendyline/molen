// The House of Joss: The small Chinese temple and club house of the gold rush town: one storey of gray weathered boards behind a stepped false front, with a shingled porch roof over the whole width, green panels beside the door and a white name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'auburn_joss_house',
  title: 'The House of Joss',
  anchor: [-121.0781457,38.8947214],
  heading: 1.771509,
  description: 'The small Chinese temple and club house of the gold rush town: one storey of gray weathered boards behind a stepped false front, with a shingled porch roof over the whole width, green panels beside the door and a white name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 2.4,
  tone: { wall: 'a2937b', wall2: 'a2937b', trim: '857663', roof: '8a7c6b', base: '7d6e5a', glass: '39434a', door: '4a3328' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_painted_lap',
    trim: 'wood_vertical',
    roof: 'shingle_cedar',
    base: 'wood_vertical'
  },
  masses: [
    {
      of: { rect: [0,-5.4,8.6,12.6,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 0.42, sillAt: 0.28, lights: [1,2], surround: 'flat', trim: '8d7f6a' },
      faces: { "0": 'blank' },
      base: { h: 0.35, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.3, verge: 'board', gables: [0,2] }
    },
    {
      of: { rect: [0,2.1,9,2.1,0] },
      h: 0.42,
      floors: 1,
      slot: 'base',
      color: '9a8b74',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '9a8b74', slot: 'base' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      y: 3.1,
      h: 2.75,
      w: 8.7,
      out: 0.1,
      thick: 0.22,
      low: 1.2,
      shape: [[0,1],[0.4,1],[0.4,0.5],[1,0.5],[1,0]],
      trim: '6f6353'
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6f6353',
      at: [[0,5.86,1.05,3.9,0.14,0.62],[-3.06,4.5,1.05,2.8,0.13,0.56],[3.06,4.5,1.05,2.8,0.13,0.56]]
    },
    { t: 'boxes', slot: 'trim', color: 'efece0', at: [[0.1,4.35,1.1,3.3,0.86,0.1]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '3f7a5a',
      at: [[0.1,4.88,1.17,2.9,0.13,0.03],[0.1,4.55,1.17,1.7,0.13,0.03]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '4d4438', at: [[0.1,5.3,1.06,0.7,0.34,0.06]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8a7c6b',
      faces: [
        [[-4.95,2.72,3.5],[4.95,2.72,3.5],[4.35,4.16,1],[-4.35,4.16,1]],
        [[-4.95,2.72,3.5],[-4.35,4.16,1],[-4.35,2.95,1]],
        [[4.95,2.72,3.5],[4.35,4.16,1],[4.35,2.95,1]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6d5f4d',
      at: [[0,2.56,3.2,9.5,0.16,0.14],[-4.3,0,3.05,0.16,2.6,0.16],[0.95,0,3.05,0.16,2.6,0.16],[4.3,0,3.05,0.16,2.6,0.16]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '6d5f4d',
      at: [[4.3,1.25,2.1,0.08,0.1,1.9],[4.3,0.85,2.1,0.06,0.08,1.9],[3.3,0.82,1.35,1.5,0.08,0.4],[-4.3,1.25,2.1,0.08,0.1,1.9]]
    },
    { t: 'boxes', slot: 'trim', color: '4a3328', at: [[-0.12,0.42,0.96,1,2.15,0.1]] },
    { t: 'boxes', slot: 'trim', color: '33694e', at: [[-1.06,0.5,0.97,0.48,2.1,0.1],[0.72,0.5,0.97,0.42,2.1,0.1]] },
    { t: 'boxes', slot: 'glass', color: '3b454b', at: [[-2.75,1.05,0.97,0.86,1.5,0.08],[2.75,1.05,0.97,0.86,1.5,0.08]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'b1a48c',
      at: [[-2.75,2.55,0.99,1.14,0.13,0.1],[-2.75,0.92,1,1.14,0.12,0.13],[-3.25,1.04,0.99,0.12,1.51,0.1],[-2.25,1.04,0.99,0.12,1.51,0.1],[2.75,2.55,0.99,1.14,0.13,0.1],[2.75,0.92,1,1.14,0.12,0.13],[2.25,1.04,0.99,0.12,1.51,0.1],[3.25,1.04,0.99,0.12,1.51,0.1]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'b1a48c',
      at: [[-2.75,1.78,1.02,0.88,0.06,0.05],[2.75,1.78,1.02,0.88,0.06,0.05]]
    },
    { t: 'turned', at: [-4.62,-0.4], n: 8, slot: 'trim', color: '9c5b3a', layers: [[0,0.16],[5,0.16],[5.02,0.01]] },
    { t: 'boxes', slot: 'base', color: '6d5f4d', at: [[-2.3,0,3.75,1.9,0.55,0.5]] },
    {
      near: 1,
      t: 'rock',
      at: [-4.75,-1.4],
      w: 0.9,
      d: 4.6,
      h: 3.4,
      y: -0.6,
      rough: 0.1,
      seed: 3,
      color: '5c7a3a',
      shape: [[0,1.1],[0.35,1],[0.75,0.85],[1,0.5]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

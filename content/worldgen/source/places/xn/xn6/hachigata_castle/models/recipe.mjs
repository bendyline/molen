// Hachigata Castle: The reconstructed gate of Hachigata Castle: a timber gate under a shingled roof between earthen plaster walls, behind low grassed banks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hachigata_castle',
  title: 'Hachigata Castle',
  anchor: [139.1956831,36.1097782],
  heading: 337,
  description: 'The reconstructed gate of Hachigata Castle: a timber gate under a shingled roof between earthen plaster walls, behind low grassed banks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.6,
    z: -6.4,
    step: 6,
    nx: 9,
    h: [-4.6,-4.3,-3.8,-3,-1.7,-0.2,1,2,3,-1.9,-1.7,-1.4,-0.8,0.1,1.3,2.4,3.6,4.3,0.5,0.6,0.8,1.1,1.6,2.6,3.8,4.9,5.2,2.8,2.8,2.9,3.1,3.4,4.2,5.2,6.1,6.1]
  }
};

const design = {
  front: 2,
  tone: { wall: '9a8264', trim: '6a5442', base: '77756c', roof: '57534c', roof2: '6c7a44', glass: '2a2a28', door: '6a5442' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar', roof2: 'gravel' },
  masses: [
    {
      of: { ring: [[-2.4,-0.35],[-13,-0.35],[-13,0.35],[-2.4,0.35]] },
      h: 2.5,
      face: 'blank',
      base: { h: 0.5, out: 0.08, color: '77756c' },
      color: '9a8264',
      roof: { type: 'gable', pitch: 28, over: 0.35, color: '55504a' }
    },
    {
      of: { ring: [[13,-0.35],[2.4,-0.35],[2.4,0.35],[13,0.35]] },
      h: 2.5,
      face: 'blank',
      base: { h: 0.5, out: 0.08, color: '77756c' },
      color: '9a8264',
      roof: { type: 'gable', pitch: 28, over: 0.35, color: '55504a' }
    },
    {
      of: { ring: [[-13,-2],[-17,-2],[-17,2],[-13,2]] },
      h: 3,
      face: { style: 'slits', bay: 2 },
      color: '9a8264',
      y: 0.02,
      roof: { type: 'hip', pitch: 30, over: 0.4, color: '55504a' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a5442',
      near: 0,
      at: [[-2.05,0,0,0.4,3.5,0.45,0],[2.05,0,0,0.4,3.5,0.45,0],[-2.05,0,-1.6,0.3,3.1,0.3,0],[2.05,0,-1.6,0.3,3.1,0.3,0],[0,3.3,0,5,0.35,0.4,0]]
    },
    { t: 'boxes', slot: 'trim', color: '7a604a', at: [[-1,0,-0.9,0.1,2.9,1.7,-25],[1,0,-0.9,0.1,2.9,1.7,25]], near: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      near: 0,
      faces: [
        [[-3.3,3.7,1.5],[3.3,3.7,1.5],[3.1,4.7,-0.4],[-3.1,4.7,-0.4]],
        [[-3.1,4.7,-0.4],[3.1,4.7,-0.4],[3.3,3.7,-2.4],[-3.3,3.7,-2.4]],
        [[-3.3,3.55,1.5],[-3.1,4.55,-0.4],[3.1,4.55,-0.4],[3.3,3.55,1.5]],
        [[-3.1,4.55,-0.4],[-3.3,3.55,-2.4],[3.3,3.55,-2.4],[3.1,4.55,-0.4]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '45403a', at: [[0,4.62,-0.4,6.5,0.22,0.35,0]], near: 0 },
    { t: 'boxes', slot: 'trim', color: '7c7a70', at: [[0,0,3.4,4.2,0.1,0.45,0]] },
    { t: 'boxes', slot: 'trim', color: '8a887e', at: [[0,0,2.8499999999999996,4.2,0.12000000000000001,0.45,0]] },
    { t: 'boxes', slot: 'trim', color: '7c7a70', at: [[0,0,2.3,4.2,0.14,0.45,0]] },
    { t: 'boxes', slot: 'trim', color: '8a887e', at: [[0,0,1.7499999999999998,4.2,0.16,0.45,0]] },
    { t: 'boxes', slot: 'trim', color: '7c7a70', at: [[0,0,1.1999999999999997,4.2,0.18,0.45,0]] },
    {
      t: 'prism',
      of: { ring: [[-3.2,1.5],[-18,1.5],[-18,4.6],[-3.2,4.6]] },
      h: 1.4,
      inset: 1,
      slot: 'wall',
      color: '66703c',
      top: '6c7a44'
    },
    {
      t: 'prism',
      of: { ring: [[18,1.5],[3.2,1.5],[3.2,4.6],[18,4.6]] },
      h: 1.4,
      inset: 1,
      slot: 'wall',
      color: '66703c',
      top: '6c7a44'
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

// Sulitjelma Church: White boarded church with a west tower ending in four small gables and a green eight-sided spire, lean-to bays beside the tower and a grey roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sulitjelma_church',
  title: 'Sulitjelma Church',
  anchor: [16.05775194,67.13563167],
  heading: 110.55604522,
  description: 'White boarded church with a west tower ending in four small gables and a green eight-sided spire, lean-to bays beside the tower and a grey roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.1,
    z: -18.1,
    step: 6,
    nx: 5,
    h: [0.3,-0.4,-1.1,-1.9,-2.9,0.6,0,-0.7,-1.6,-2.6,1,0.3,-0.4,-1.2,-2.4,1.4,0.7,-0.1,-0.9,-2.1,1.7,1,0.2,-0.7,-1.7,2.1,1.3,0.5,-0.5,-1.4,2.4,1.6,0.7,-0.2,-1.2,2.6,1.8,1,0,-1.1]
  }
};

const design = {
  front: 15,
  tone: { wall: 'ecebe5', trim: 'f2f1ec', roof: '595b5c', base: '74706a', glass: '2f3942', door: '7a3f28' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.1,-2.3,13.1,22.2,0] },
      h: 5.4,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.05,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,4],
        surround: 'flat',
        trim: 'e2e1da',
        frame: 'f4f3ee'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [-0.45,11.1,11.1,4.8,0] },
      h: 4.3,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 0.8,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,4],
        surround: 'flat',
        trim: 'e2e1da',
        frame: 'f4f3ee'
      },
      base: { h: 0.55, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.35, verge: 'board' },
      y: 0.02
    },
    { of: { rect: [-0.1,-13.55,7.1,0.7,0] }, h: 4, face: 'blank', roof: { type: 'gable', pitch: 36, dir: 90 }, y: 0.03 },
    {
      of: { rect: [-0.55,11.7,5.2,4.7,0] },
      h: 14.6,
      floors: [6.4,4.4,3.8],
      face: { style: 'arched', bay: 6, w: 0.9, h: 0.58, surround: 'flat', trim: 'e2e1da', rows: { "0": 'blank' } },
      base: { h: 0.55, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'none' },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-0.55,11.7],
      n: 8,
      deg: 22.5,
      layers: [[14.5,3.3],[16.4,2.25],[27,0.06]],
      slot: 'roof2',
      color: '4f7560'
    },
    {
      t: 'sheet',
      faces: [[[-3.1500000000000004,14.6,14.12],[2.05,14.6,14.12],[-0.55,17.6,14.12]]],
      color: 'ecebe5',
      slot: 'wall'
    },
    {
      t: 'sheet',
      faces: [
        [[-3.2199999999999998,14.6,9.35],[-3.2199999999999998,14.6,14.049999999999999],[-3.2199999999999998,17.6,11.7]]
      ],
      color: 'ecebe5',
      slot: 'wall'
    },
    {
      t: 'sheet',
      faces: [[[2.12,14.6,9.35],[2.12,14.6,14.049999999999999],[2.12,17.6,11.7]]],
      color: 'ecebe5',
      slot: 'wall'
    },
    {
      t: 'sheet',
      faces: [[[-3.1500000000000004,14.6,9.28],[2.05,14.6,9.28],[-0.55,17.6,9.28]]],
      color: 'ecebe5',
      slot: 'wall'
    },
    { t: 'rods', slot: 'paint', color: '4f7560', lines: [[[-3.3,14.6,14.2],[-0.55,17.85,14.2],0.14]] },
    { t: 'rods', slot: 'paint', color: '4f7560', lines: [[[2.2,14.6,14.2],[-0.55,17.85,14.2],0.14]] },
    { t: 'finial', at: [-0.55,11.7], y: 26.8, kind: 'cross', h: 1.2 },
    { t: 'door', mass: 3, edge: 0, w: 1.5, h: 2.6, y: 0.55, surround: 'flat' },
    { t: 'canopy', mass: 3, edge: 0, w: 2.2, depth: 0.9, y: 3.6, color: '595b5c' },
    { t: 'sheet', faces: [[[-1.7,4.2,15],[0.6,4.2,15],[-0.55,5.2,15]]], color: 'f2f1ec', slot: 'trim' },
    { t: 'steps', mass: 3, edge: 0, w: 2.4, n: 3, h: 0.55, out: 0.9 }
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

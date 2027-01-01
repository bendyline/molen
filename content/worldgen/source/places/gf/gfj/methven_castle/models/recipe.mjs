// Methven Castle: Methven Castle: a tall block of pale harled rubble of four storeys and an attic, with a round tower at each corner under a small slate cap, crow-stepped wall-head gables and tall chimneys above a steep slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'methven_castle',
  title: 'Methven Castle',
  anchor: [-3.55493827,56.41681688],
  heading: -12.99461679,
  description: 'Methven Castle: a tall block of pale harled rubble of four storeys and an attic, with a round tower at each corner under a small slate cap, crow-stepped wall-head gables and tall chimneys above a steep slate roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.6,
    z: -14,
    step: 6,
    nx: 7,
    h: [0.5,0.6,0.7,0.7,0.8,0.8,0.9,0.4,0.4,0.4,0.5,0.5,0.6,0.6,0.1,0.1,0.1,0.2,0.2,0.2,0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.8,-0.9,-0.9,-0.9,-0.8,-0.8,-0.8,-1.5,-1.5,-1.5,-1.5,-1.4,-1.4,-1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cbc5b4', trim: 'a9a18f', base: 'a29b8a', roof: '545a61', glass: '2a3238', door: '3e2e26' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0.1,-0.4,17.6,14.2,3] },
      h: 13.6,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 0.95, h: 0.5, surround: 'flat', trim: 'a79f8e', frame: 'e4e0d4', lights: [2,3] },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, verge: 'stepped', gableColor: 'cbc5b4' }
    },
    {
      of: { rect: [-1.55,3.7,7.8,6.4,3] },
      h: 14.9,
      y: 0.02,
      floors: 4,
      face: { style: 'georgian', bay: 2.6, w: 0.95, h: 0.5, surround: 'flat', trim: 'a79f8e', frame: 'e4e0d4', lights: [2,3] },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.1, verge: 'stepped', gableColor: 'cbc5b4' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8.9,-7.3],
      w: 4.8,
      h: 15.6,
      n: 'round',
      stages: [1,1,1,1],
      shrink: 1,
      belfry: false,
      slits: true,
      top: 'bell',
      topH: 2.7,
      topColor: '545a61',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [9.3,-6.7],
      w: 4.8,
      h: 15.6,
      n: 'round',
      stages: [1,1,1,1],
      shrink: 1,
      belfry: false,
      slits: true,
      top: 'bell',
      topH: 2.7,
      topColor: '545a61',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-8.4,6.6],
      w: 4.8,
      h: 15.6,
      n: 'round',
      stages: [1,1,1,1],
      shrink: 1,
      belfry: false,
      slits: true,
      top: 'bell',
      topH: 2.7,
      topColor: '545a61',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.8,7.1],
      w: 4.8,
      h: 15.6,
      n: 'round',
      stages: [1,1,1,1],
      shrink: 1,
      belfry: false,
      slits: true,
      top: 'bell',
      topH: 2.7,
      topColor: '545a61',
      finial: 'ball'
    },
    { t: 'window', mass: 1, edge: 0, y: 15.3, w: 0.8, h: 1.1, head: 'flat', lights: [2,2] },
    { t: 'door', mass: 0, edge: 0, x: 13.6, w: 1.3, h: 2.4, head: 'round', surround: true },
    {
      t: 'chimneys',
      slot: 'wall',
      color: 'cbc5b4',
      at: [[-1.4,6.2,21.6,1.8,1,3],[-7.2,-0.9,21.4,1.1,2.2,3],[7.4,-0.1,21.4,1.1,2.2,3]]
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

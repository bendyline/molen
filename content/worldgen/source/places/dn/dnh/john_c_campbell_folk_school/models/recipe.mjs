// John C. Campbell Folk School: Main house of the folk school at Brasstown, North Carolina, with the craft shop in its south wing: brown board walls under steep red metal roofs with many cross gables and a porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'john_c_campbell_folk_school',
  title: 'John C. Campbell Folk School',
  anchor: [-83.9628558,35.0390689],
  heading: 0.531542,
  description: 'Main house of the folk school at Brasstown, North Carolina, with the craft shop in its south wing: brown board walls under steep red metal roofs with many cross gables and a porch.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.9,
    z: -22.9,
    step: 6,
    nx: 7,
    h: [4.1,3.3,2.6,1.9,1.3,0.5,-0.1,3.5,2.9,2.1,1.4,0.8,0.2,-0.3,2.8,2.2,1.6,0.9,0.2,-0.2,-0.7,2,1.5,1,0.4,-0.2,-0.6,-1,1.3,0.9,0.4,-0.2,-0.5,-0.9,-1.3,0.8,0.4,-0.2,-0.5,-0.7,-1,-1.2,0.4,0.1,-0.3,-0.5,-0.8,-1,-0.9,0.3,0,0,-0.1,-0.4,-0.6,-0.6,0.6,0.4,0.4,0.3,0.2,0.1,0]
  }
};

const design = {
  front: 10,
  tone: {
    wall: '8a5534',
    wall2: '9a8468',
    roof: 'b23440',
    trim: '5e3a26',
    base: 'c9c0a8',
    glass: '33413a',
    door: '3b5a41',
    metal: '4a332a'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'stone_drywall',
    roof: 'metal_standing_seam',
    trim: 'wood_painted_lap',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [3.4999999999999996,-2.4000000000000004,17.4,22.8,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.5, h: 0.42, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: '3b5a41' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, maxGable: 20, over: 0.8, trim: '5e3a26' }
    },
    {
      of: { rect: [1.0999999999999996,11.125,23.8,7.25,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.5, h: 0.46, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: '3b5a41' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 30, over: 0.8, trim: '5e3a26' }
    },
    {
      of: { rect: [-6.5,0.6000000000000001,9,6.8,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.5, h: 0.46, sillAt: 0.28, surround: 'flat', trim: '3b5a41' },
      faces: { "3": 'blank' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.8, trim: '5e3a26' }
    },
    {
      of: { rect: [-8.25,-7.925,8.5,4.549999999999999,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.2, h: 0.46, surround: 'flat', trim: '3b5a41' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.6, trim: '5e3a26' }
    },
    {
      of: { rect: [-8.100000000000001,-14,5.4,9,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.2, h: 0.46, surround: 'flat', trim: '3b5a41' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.6, trim: '5e3a26' }
    },
    {
      of: { rect: [2.0999999999999996,-13.4,9,6.800000000000001,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.4, h: 0.46, surround: 'flat', trim: '3b5a41' },
      base: { h: 0.5, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.6, trim: '5e3a26' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 2,
      edge: 3,
      w: 4.4,
      depth: 0.5,
      y: 0.3,
      h: 3,
      shape: 'box',
      floors: 1,
      face: { style: 'cottage', bay: 1.4, w: 1.15, h: 0.5, sillAt: 0.4, surround: 'none' },
      roof: { type: 'shed', pitch: 24, over: 0.3 }
    },
    { t: 'window', mass: 2, edge: 3, y: 4.3, w: 1.6, h: 1.2, trim: '3b5a41', head: 'flat', lights: [2,1] },
    { t: 'window', mass: 1, edge: 3, y: 4.1, w: 1.5, h: 1.1, trim: '3b5a41', head: 'flat', lights: [2,1] },
    { t: 'window', mass: 1, edge: 1, y: 4.1, w: 1.5, h: 1.1, trim: '3b5a41', head: 'flat', lights: [2,1] },
    { t: 'veranda', mass: 0, edge: 1, h: 2.9, depth: 2.4, y: 0.3, bay: 3.2, color: '5e3a26', rail: 1 },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.8, h: 2.3, y: 0.35, surround: 'flat', lights: [2,2] },
    { t: 'door', mass: 1, edge: 0, u: 0.8, w: 1.7, h: 2.3, surround: 'flat', steps: 2, lights: [2,2] },
    { t: 'chimneys', at: [[3.6,7.6,11.4,1.5,1]], color: '9a8468', slot: 'wall2' }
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

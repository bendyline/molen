// Fort Mountain (Murray County, Georgia): The stone fire tower on the summit of Fort Mountain, built by the Civilian Conservation Corps in the 1930s: a square tower of local rubble with a wooden lookout room under a shingled hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_mountain_murray_county_georgia',
  title: 'Fort Mountain (Murray County, Georgia)',
  anchor: [-84.7092657,34.7828889],
  heading: 0,
  description: 'The stone fire tower on the summit of Fort Mountain, built by the Civilian Conservation Corps in the 1930s: a square tower of local rubble with a wooden lookout room under a shingled hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 1.8,
  tone: { wall: 'a08d74', wall2: '7a5c42', trim: '8f7c64', roof: '5f5347', base: '917e67', glass: '2f3436', door: '5a4030' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'wood_vertical',
    trim: 'stone_sandstone',
    base: 'stone_drywall',
    roof: 'shingle_cedar',
    door: 'wood_plain'
  },
  masses: [
    {
      of: { rect: [0,0,7.1,7.1,0] },
      h: 1.1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.2,6.2,0] },
      h: 8.7,
      floors: [3.2,2.8,2.7],
      face: { style: 'cottage', bay: 7, n: 1, w: 0.95, h: 0.42, lights: [1,1], surround: 'lintel' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.7,6.7,0] },
      y: 8.7,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6,6,0] },
      y: 9.2,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 1.5, w: 1.1, h: 0.46, sillAt: 0.42, lights: [2,2], frame: '6a4c36' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.15, h: 2.15, y: 0.35, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 1.9, h: 0.5, out: 0.5, color: '917e67' },
    { t: 'relief', mass: 1, edge: 0, x: 3.1, w: 0.7, y: 2.75, h: 0.6, d: 0.1, color: 'b7a083', near: 2 },
    {
      t: 'rock',
      at: [4.9,1.4],
      w: 1.52,
      d: 1.2000000000000002,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      color: '8f8070',
      near: 1
    },
    {
      t: 'rock',
      at: [-4.7,-1.9],
      w: 1.3299999999999998,
      d: 1.0499999999999998,
      h: 0.7,
      shape: 'boulder',
      rough: 0.1,
      seed: 5,
      color: '8f8070',
      near: 1
    },
    {
      t: 'rock',
      at: [2.3,5.2],
      w: 1.14,
      d: 0.8999999999999999,
      h: 0.6,
      shape: 'boulder',
      rough: 0.1,
      seed: 9,
      color: '8f8070',
      near: 1
    },
    {
      t: 'rock',
      at: [-5.3,3.2],
      w: 1.71,
      d: 1.35,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 12,
      color: '8f8070',
      near: 1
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

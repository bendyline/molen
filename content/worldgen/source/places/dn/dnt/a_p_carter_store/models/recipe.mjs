// A. P. Carter Store: A. P. Carter Store, now the Carter Family Museum in Maces Spring, Virginia: a small white frame store with two steep dark-shingled front gables, a recessed porch between them and a blue-gray metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_p_carter_store',
  title: 'A. P. Carter Store',
  anchor: [-82.4129178,36.6683907],
  heading: 0,
  description: 'A. P. Carter Store, now the Carter Family Museum in Maces Spring, Virginia: a small white frame store with two steep dark-shingled front gables, a recessed porch between them and a blue-gray metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: -26.6,
  tone: { wall: 'eeeae0', wall2: '4a443d', trim: 'f1eee6', roof: '8ea3b3', base: '9b958a', glass: '4b565c', door: 'e9e5da' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_painted_shingle',
    trim: 'wood_painted_lap',
    roof: 'metal_standing_seam',
    base: 'concrete_plain',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: { rect: [-0.45,-0.89,12.8,7.4,-26.6] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.95, h: 1.7, lights: [2,2], surround: 'flat' },
      faces: { "0": 'blank' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 32, dir: -26.6, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [-4.02,2.24,3.6,9.2,-26.6] },
      y: 0.02,
      h: 3.5,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          bay: 99,
          n: 2,
          w: 0.95,
          h: 2.1,
          sillAt: 0.22,
          edge: 0.35,
          lights: [2,4],
          surround: 'flat',
          frame: 'f4f2ea',
          glass: '5b666c'
        }
      },
      base: { h: 0.6 },
      roof: { type: 'gable', rise: 2.75, dir: 63.4, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [4.2,-1.88,3.6,9.2,-26.6] },
      y: 0.02,
      h: 3.5,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          bay: 99,
          n: 2,
          w: 0.95,
          h: 2.1,
          sillAt: 0.22,
          edge: 0.35,
          lights: [2,4],
          surround: 'flat',
          frame: 'f4f2ea',
          glass: '5b666c'
        }
      },
      base: { h: 0.6 },
      roof: { type: 'gable', rise: 2.75, dir: 63.4, over: 0.35, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      w: 3.3,
      h: 2.5,
      y: 3.62,
      shape: [[0,1],[1,0]],
      thick: 0.12,
      out: 0.08,
      slot: 'wall2',
      color: '4a443d',
      trim: 'd9d6cc',
      low: 0
    },
    { t: 'box', at: [-1.91,4.3,6.47], size: [0.6,0.85,0.12], slot: 'trim', color: 'eeeae0' },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      w: 3.3,
      h: 2.5,
      y: 3.62,
      shape: [[0,1],[1,0]],
      thick: 0.12,
      out: 0.08,
      slot: 'wall2',
      color: '4a443d',
      trim: 'd9d6cc',
      low: 0
    },
    { t: 'box', at: [6.32,4.3,2.35], size: [0.6,0.85,0.12], slot: 'trim', color: 'eeeae0' },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 1.95,
      y: 0.6,
      h: 2.35,
      n: 1,
      inset: 3.75,
      r: 0.1,
      beam: 0.28,
      order: 'square',
      color: 'eeeae0',
      rise: 0.27,
      roofColor: '8ea3b3'
    },
    { t: 'relief', mass: 0, edge: 0, w: 4.6, y: 2.94, h: 0.34, d: 1.99, color: '4b3a2f' },
    { t: 'door', mass: 0, edge: 0, y: 0.6, w: 1.7, h: 2.1, surround: 'flat', lights: [2,2], color: 'e9e5da' },
    { t: 'relief', mass: 0, edge: 0, x: 4.6, w: 0.7, y: 1.6, h: 0.6, d: 0.05, color: '8a6a48' },
    { t: 'relief', mass: 0, edge: 0, x: 8.2, w: 0.7, y: 1.6, h: 0.6, d: 0.05, color: '8a6a48' },
    {
      t: 'boxes',
      slot: 'base',
      deg: -26.6,
      at: [[2.1,0,4.2,1.9,0.6,0.38],[2.26,0,4.52,1.9,0.45,0.38],[2.42,0,4.83,1.9,0.3,0.38],[2.57,0,5.14,1.9,0.15,0.38]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e2dfd6',
      lines: [[[1.26,1.45,4.63],[1.79,0.95,5.7],0.03],[[2.95,1.45,3.78],[3.49,0.95,4.85],0.03]]
    },
    { t: 'chimneys', from: 4.4, at: [[-0.45,-0.89,6.5,0.6,0.6]], color: '8c5b47', pots: 0 }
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

// Amis House (Rogersville, Tennessee): Amis House near Rogersville, Tennessee: a two-storey fieldstone house with a two-storey porch along the front, the upper one faced with white clapboard below a row of openings, under a white metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amis_house_rogersville_tennessee',
  title: 'Amis House (Rogersville, Tennessee)',
  anchor: [-82.955833,36.419444],
  heading: 0,
  description: 'Amis House near Rogersville, Tennessee: a two-storey fieldstone house with a two-storey porch along the front, the upper one faced with white clapboard below a row of openings, under a white metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a39a88', roof: 'd4d6d4', trim: 'e8e7e0', base: '7d7668', glass: '2f373d', door: 'd8d6cc' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-1.2,16,7.6,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 4, w: 0.95, h: 0.45, frame: 'e8e7e0' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0.1,16.3,10.2,0] },
      y: 5.55,
      h: 0.22,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'trim',
      color: 'e8e7e0',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.35, gableColor: 'e8e7e0' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-6.55,2.6],
      deg: 0,
      y: 0.95,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-3.95,2.6],
      deg: 0,
      y: 0.95,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [3.95,2.6],
      deg: 0,
      y: 0.95,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [6.55,2.6],
      deg: 0,
      y: 0.95,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    { t: 'door', at: [0.4,2.65], deg: 0, y: 0.25, w: 1.2, h: 2.25, color: 'dcd9d0' },
    {
      t: 'window',
      at: [-6.55,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-3.95,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-1.35,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [1.3,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [3.95,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [6.55,2.6],
      deg: 0,
      y: 3.85,
      w: 1.05,
      h: 1.25,
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    { t: 'box', at: [0,0.08,3.8], size: [16.05,0.22,2.4], color: '8d8678', deg: 0 },
    { t: 'turned', at: [-7.85,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [-5.25,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [-2.65,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [-0.05,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [2.65,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [5.25,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'turned', at: [7.85,4.86], layers: [[0.3,0.13],[2.85,0.1105]], color: 'e8e7e0', n: 8 },
    { t: 'box', at: [0,2.85,3.8], size: [16.05,0.32,2.4], color: 'e8e7e0', deg: 0 },
    { t: 'box', at: [0,3.07,4.92], size: [16,1.1,0.14], color: 'e8e7e0', deg: 0 },
    { t: 'box', at: [-8,3.07,3.8], size: [0.14,1.1,2.4], color: 'e8e7e0' },
    { t: 'box', at: [8,3.07,3.8], size: [0.14,1.1,2.4], color: 'e8e7e0' },
    { t: 'box', at: [0,2.95,3.8], size: [16.2,0.2,2.45], color: 'e8e7e0' },
    { t: 'turned', at: [-7.85,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [-5.25,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [-2.65,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [-0.05,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [2.65,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [5.25,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'turned', at: [7.85,4.86], layers: [[4.1,0.1],[5.6,0.1]], color: 'e8e7e0', n: 4 },
    { t: 'chimneys', at: [[-7.6,-1.2,9,0.9,1.1,0]], color: '8d8474', pots: false },
    { t: 'flag', at: [-8.6,5.6], y: 0, h: 6 }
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

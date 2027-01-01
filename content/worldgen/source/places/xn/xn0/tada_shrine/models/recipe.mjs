// Tada Shrine: Tada Shrine in Kawanishi: a dark timber hall on a railed veranda under a deep, curving reddish-brown bark roof whose porch reaches out over the stair, with white lanterns and a stone fence in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tada_shrine',
  title: 'Tada Shrine',
  anchor: [135.4027206,34.8612329],
  heading: 353,
  description: 'Tada Shrine in Kawanishi: a dark timber hall on a railed veranda under a deep, curving reddish-brown bark roof whose porch reaches out over the stair, with white lanterns and a stone fence in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6a4432', trim: '3e2a20', roof: '8a5a44', base: '9a968c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.8,17.2,13.6,0] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [0,-1.2,13.2,8.8,0] },
      y: 1.7,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.8, h: 0.72, frame: '3e2a20', trim: '3e2a20', glass: '5a4636' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5, over: 2.6, lift: 0.9, gableColor: '6a4432' }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.5,-1], size: [16,0.24,11.8], color: '3e2a20', deg: 0 },
    { t: 'box', at: [-7.7,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-7.7,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-5.775,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-5.775,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-3.85,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-3.85,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-1.925,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-1.925,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [0,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [0,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [1.925,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [1.925,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [3.85,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [3.85,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [5.775,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [5.775,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [7.7,0.6,4.7], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [7.7,0.6,-6.6], size: [0.24,0.9,0.24], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-7.9,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-6.771,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-5.643,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-4.514,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-3.386,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [3.386,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [4.514,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [5.643,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [6.771,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [7.9,1.74,4.8], size: [0.14,0.85,0.14], color: '6a4432', deg: 0, near: 1 },
    { t: 'box', at: [-5.4,2.55,4.8], size: [5,0.14,0.18], color: '6a4432', deg: 0 },
    { t: 'box', at: [-5.4,2.15,4.8], size: [5,0.1,0.12], color: '6a4432', deg: 0 },
    { t: 'box', at: [5.4,2.55,4.8], size: [5,0.14,0.18], color: '6a4432', deg: 0 },
    { t: 'box', at: [5.4,2.15,4.8], size: [5,0.1,0.12], color: '6a4432', deg: 0 },
    { t: 'box', at: [-6.7,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [-4.02,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [-1.34,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [1.34,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [4.02,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [6.7,1.7,4.6], size: [0.3,3.9,0.3], color: '6a4432', deg: 0 },
    { t: 'box', at: [0,4.9799999999999995,3.22], size: [13.2,0.62,0.22], color: '3e2a20', deg: 0 },
    { t: 'box', at: [0,4.8,3.24], size: [13.2,0.18,0.24], color: '8a6e54', deg: 0 },
    { t: 'box', at: [-6.3,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [-5.04,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [-3.78,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [-2.52,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [-1.26,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [0,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [1.26,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [2.52,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [3.78,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [5.04,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    { t: 'box', at: [6.3,5.1,3.44], size: [0.34,0.42,0.3], color: '8a6e54', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8a5a44',
      faces: [[[-4.4,5.75,5],[4.4,5.75,5],[4.9,4.55,8.8],[-4.9,4.55,8.8]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3e2a20',
      faces: [[[-4.9,4.55,8.8],[4.9,4.55,8.8],[4.9,4.25,8.78],[-4.9,4.25,8.78]]],
      near: 1
    },
    { t: 'box', at: [-3.4,0.6,8.1], size: [0.34,3.9,0.34], color: '6a4432', deg: 0 },
    { t: 'box', at: [3.4,0.6,8.1], size: [0.34,3.9,0.34], color: '6a4432', deg: 0 },
    { t: 'box', at: [0,4.05,8.1], size: [7.6,0.34,0.28], color: '3e2a20', deg: 0 },
    { t: 'box', at: [0,1.7,3.22], size: [3.4,3,0.08], color: '201612', deg: 0 },
    { t: 'box', at: [-0.9,2.8,3.32], size: [0.8,1.1,0.04], color: 'b02a26', deg: 0, near: 1 },
    { t: 'box', at: [0,2.8,3.32], size: [0.8,1.1,0.04], color: 'b02a26', deg: 0, near: 1 },
    { t: 'box', at: [0.9,2.8,3.32], size: [0.8,1.1,0.04], color: 'b02a26', deg: 0, near: 1 },
    { t: 'turned', at: [-4.4,5.2], layers: [[3,0.18],[3.2,0.34],[3.8,0.34],[4,0.18]], color: 'e8e4d8', n: 8, near: 1 },
    { t: 'turned', at: [4.4,5.2], layers: [[3,0.18],[3.2,0.34],[3.8,0.34],[4,0.18]], color: 'e8e4d8', n: 8, near: 1 },
    { t: 'box', at: [0,10.5,-1.2], size: [8.4,0.5,0.7], color: '4a342a', deg: 0 },
    { t: 'box', at: [-4.2,10.6,-1.2], size: [0.5,0.95,0.8], color: 'c9c2b0', deg: 0, near: 1 },
    { t: 'box', at: [4.2,10.6,-1.2], size: [0.5,0.95,0.8], color: 'c9c2b0', deg: 0, near: 1 },
    { t: 'box', at: [0,0,6], size: [4.6,1.6,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,6.42], size: [4.6,1.2000000000000002,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,6.84], size: [4.6,0.8,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,7.26], size: [4.6,0.3999999999999999,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [-8,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-7.273,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-6.545,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-5.818,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-5.091,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-4.364,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-3.636,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [3.636,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [4.364,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [5.091,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [5.818,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [6.545,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [7.273,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [8,0,9.4], size: [0.34,1.2,0.34], color: '9a968c', deg: 0, near: 1 },
    { t: 'box', at: [-5.5,0.8,9.4], size: [5,0.16,0.14], color: '9a968c', deg: 0 },
    { t: 'box', at: [5.5,0.8,9.4], size: [5,0.16,0.14], color: '9a968c', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

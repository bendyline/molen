// Kannonshō-ji: Kannonsho-ji on Mount Kinugasa: the main hall of pale new timber with a railed veranda and stair under a tall, deeply swept dark hip-and-gable roof, and beside it a white-and-timber office with a humped porch roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kannonsh_ji',
  title: 'Kannonshō-ji',
  anchor: [136.16024504,35.14525731],
  heading: 45,
  description: 'Kannonsho-ji on Mount Kinugasa: the main hall of pale new timber with a railed veranda and stair under a tall, deeply swept dark hip-and-gable roof, and beside it a white-and-timber office with a humped porch roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a37a55', trim: '5a4232', roof: '4a4e55', base: '9a978e', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,21.4,17.2,0] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: '9a978e' }
    },
    {
      of: { rect: [0,-1.4,17,11.4,0] },
      y: 1.5,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.72, frame: '5a4232', trim: '5a4232', glass: '8a6e50' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6, over: 3, lift: 1.3, gableColor: 'a37a55' }
    },
    {
      of: { rect: [-17.2,-1,9,13.5,0] },
      h: 3.8,
      floors: 1,
      color: 'e0dccf',
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.55, sillAt: 0.03, frame: '5a4232', trim: '5a4232', glass: '4a3a2c' },
      cornice: 'none',
      timber: { gap: 2.2, color: '5a4232' },
      roof: { type: 'irimoya', rise: 3, over: 1.2, lift: 0.4, dir: 90, gableColor: 'e0dccf' }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.3,-0.2], size: [20,0.24,15.6], color: '5a4232', deg: 0 },
    { t: 'box', at: [-9.7,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [-7.76,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [-5.82,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [-3.88,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [-1.94,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [0,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [1.94,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [3.88,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [5.82,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [7.76,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [9.7,0.5,7.3], size: [0.28,0.8,0.28], color: '5a4232', deg: 0, near: 1 },
    { t: 'box', at: [-9.8,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-8.575,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-7.35,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-6.125,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-4.9,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-3.675,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [3.675,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [4.9,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [6.125,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [7.35,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [8.575,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [9.8,1.54,7.4], size: [0.14,0.85,0.14], color: 'a37a55', deg: 0, near: 1 },
    { t: 'box', at: [-6.2,2.35,7.4], size: [7.2,0.14,0.18], color: 'a37a55', deg: 0 },
    { t: 'box', at: [-6.2,1.95,7.4], size: [7.2,0.1,0.12], color: 'a37a55', deg: 0 },
    { t: 'box', at: [6.2,2.35,7.4], size: [7.2,0.14,0.18], color: 'a37a55', deg: 0 },
    { t: 'box', at: [6.2,1.95,7.4], size: [7.2,0.1,0.12], color: 'a37a55', deg: 0 },
    { t: 'box', at: [-8.7,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [-5.8,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [-2.9,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [0,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [2.9,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [5.8,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [8.7,1.5,6.4], size: [0.34,4.3,0.34], color: 'a37a55', deg: 0 },
    { t: 'box', at: [0,5.2,6.4], size: [17.6,0.35,0.3], color: '5a4232', deg: 0 },
    { t: 'box', at: [0,5.28,4.52], size: [17,0.62,0.22], color: '5a4232', deg: 0 },
    { t: 'box', at: [0,5.1000000000000005,4.54], size: [17,0.18,0.24], color: 'b08a62', deg: 0 },
    { t: 'box', at: [-8.2,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [-6.833,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [-5.467,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [-4.1,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [-2.733,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [-1.367,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [0,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [1.367,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [2.733,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [4.1,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [5.467,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [6.833,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [8.2,5.4,4.74], size: [0.34,0.42,0.3], color: 'b08a62', deg: 0, near: 2 },
    { t: 'box', at: [0,4.3,6.75], size: [2.4,0.95,0.12], color: '2a2018', deg: 0, near: 1 },
    { t: 'box', at: [0,4.55,6.84], size: [1.6,0.45,0.04], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [0,11.85,-1.4], size: [9,0.49500000000000005,0.45], color: '33363c', deg: 0 },
    {
      t: 'box',
      at: [-4.5,11.9,-1.4],
      size: [0.49500000000000005,0.9450000000000001,0.55],
      color: '33363c',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-4.194,12.81,-1.4], size: [0.30600000000000005,0.405,0.4], color: '33363c', deg: 0, near: 1 },
    {
      t: 'box',
      at: [4.5,11.9,-1.4],
      size: [0.49500000000000005,0.9450000000000001,0.55],
      color: '33363c',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [4.194,12.81,-1.4], size: [0.30600000000000005,0.405,0.4], color: '33363c', deg: 0, near: 1 },
    { t: 'box', at: [0,0,8], size: [5,1.5,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,8.36], size: [5,1.2,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,8.72], size: [5,0.9,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,9.08], size: [5,0.6000000000000001,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,9.44], size: [5,0.30000000000000004,0.36], color: '9a948a', deg: 0 },
    {
      t: 'karahafu',
      mass: 2,
      edge: 0,
      w: 4.4,
      depth: 2,
      y: 3.2,
      rise: 1,
      post: 0.24,
      color: '4a4e55',
      trim: '5a4232',
      wood: '5a4232'
    },
    {
      t: 'turned',
      at: [-4.4,10.5],
      layers: [[0,0.45],[0.3,0.2],[1.5,0.18],[1.7,0.45],[2.1,0.4],[2.3,0.6],[2.8,0.05]],
      color: 'a8a498',
      n: 8
    }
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

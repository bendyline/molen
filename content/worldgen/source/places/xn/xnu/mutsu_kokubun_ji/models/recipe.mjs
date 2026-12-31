// Mutsu Kokubun-ji: The Yakushi hall of Mutsu Kokubun-ji in Sendai: a square hall of dark timber with white panels on a railed veranda, under a very tall, steep grey tiled hip-and-gable roof with swept eaves, approached by a central stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mutsu_kokubun_ji',
  title: 'Mutsu Kokubun-ji',
  anchor: [140.9028353,38.2512954],
  heading: 0.037089,
  description: 'The Yakushi hall of Mutsu Kokubun-ji in Sendai: a square hall of dark timber with white panels on a railed veranda, under a very tall, steep grey tiled hip-and-gable roof with swept eaves, approached by a central stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '4a362a', trim: '4a362a', roof: '585d63', base: '9a968c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-1.2,20.4,20.4,0] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [0,-1.6,14.6,14.6,0] },
      y: 1.7,
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.9, w: 2.1, h: 0.7, frame: '4a362a', trim: '4a362a', glass: 'd6d0c0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 8, over: 3, lift: 1.2, gablet: 0.55, gableColor: '4a362a' }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.5,-1.6], size: [18,0.24,18], color: '4a362a', deg: 0 },
    { t: 'box', at: [-8.7,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [-6.525,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [-4.35,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [-2.175,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [0,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [2.175,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [4.35,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [6.525,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [8.7,0.6,7.2], size: [0.28,0.9,0.28], color: '4a362a', deg: 0, near: 1 },
    { t: 'box', at: [-8.9,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-7.788,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-6.675,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-5.563,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-4.45,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-3.338,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [3.338,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [4.45,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [5.563,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [6.675,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [7.787,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [8.9,1.74,7.25], size: [0.14,0.85,0.14], color: '6a5040', deg: 0, near: 1 },
    { t: 'box', at: [-5.8,2.55,7.25], size: [6.4,0.14,0.18], color: '6a5040', deg: 0 },
    { t: 'box', at: [5.8,2.55,7.25], size: [6.4,0.14,0.18], color: '6a5040', deg: 0 },
    { t: 'box', at: [-7.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [-4.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [-1.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [1.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [4.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [7.5,1.7,6.9], size: [0.36,4,0.36], color: '4a362a', deg: 0 },
    { t: 'box', at: [0,5.28,5.87], size: [14.8,0.62,0.22], color: '4a362a', deg: 0 },
    { t: 'box', at: [0,5.1000000000000005,5.89], size: [14.8,0.18,0.24], color: '7a6250', deg: 0 },
    { t: 'box', at: [-7.1,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [-5.809,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [-4.518,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [-3.227,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [-1.936,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [-0.645,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [0.645,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [1.936,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [3.227,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [4.518,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [5.809,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    { t: 'box', at: [7.1,5.4,6.09], size: [0.34,0.42,0.3], color: '7a6250', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '585d63',
      faces: [[[-3.8,6.05,7.4],[3.8,6.05,7.4],[4.2,4.9,10.8],[-4.2,4.9,10.8]]],
      near: 1
    },
    { t: 'box', at: [-3,0.6,10.1], size: [0.34,4.4,0.34], color: '4a362a', deg: 0 },
    { t: 'box', at: [3,0.6,10.1], size: [0.34,4.4,0.34], color: '4a362a', deg: 0 },
    { t: 'box', at: [0,4.6,10.1], size: [6.8,0.34,0.28], color: '4a362a', deg: 0 },
    { t: 'box', at: [0,1.7,5.75], size: [3,3,0.08], color: '1c1410', deg: 0 },
    {
      t: 'rods',
      color: 'd8cfae',
      lines: [[[-3,4.4,10.3],[0,4.05,10.3],0.09],[[0,4.05,10.3],[3,4.4,10.3],0.09]],
      near: 1
    },
    { t: 'box', at: [0,13.75,-1.6], size: [7.4,0.66,0.45], color: '3e4248', deg: 0 },
    { t: 'box', at: [-3.7,13.8,-1.6], size: [0.66,1.26,0.55], color: '3e4248', deg: 0, near: 1 },
    { t: 'box', at: [-3.292,14.98,-1.6], size: [0.40800000000000003,0.54,0.4], color: '3e4248', deg: 0, near: 1 },
    { t: 'box', at: [3.7,13.8,-1.6], size: [0.66,1.26,0.55], color: '3e4248', deg: 0, near: 1 },
    { t: 'box', at: [3.292,14.98,-1.6], size: [0.40800000000000003,0.54,0.4], color: '3e4248', deg: 0, near: 1 },
    { t: 'box', at: [0,0,8.2], size: [4.2,1.6,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,8.62], size: [4.2,1.2000000000000002,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,9.04], size: [4.2,0.8,0.42], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,9.46], size: [4.2,0.3999999999999999,0.42], color: '9a948a', deg: 0 },
    {
      t: 'turned',
      at: [0,14.8],
      layers: [[0,0.8],[0.3,0.45],[1.1,0.75],[1.7,0.6],[1.9,0.9],[2.5,0.05]],
      color: '55584f',
      n: 8
    },
    {
      t: 'turned',
      at: [-9.5,11.8],
      layers: [[0,0.7],[0.6,0.3],[2.2,0.28],[2.4,0.75],[2.9,0.5],[3.1,0.85],[3.8,0.05]],
      color: '8a877c',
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

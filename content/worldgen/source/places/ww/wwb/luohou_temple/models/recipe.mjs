// Luohou Temple: The Hall of the Heavenly Kings of Luohou Temple on Mount Wutai: a red wall over a grey stone dado, an arched door between two round-headed windows in pale stone rings, diamond plaques, a blue name board, yellow hangings and painted brackets under a grey tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'luohou_temple',
  title: 'Luohou Temple',
  anchor: [113.59096397,39.00928844],
  heading: -2.48955292,
  description: 'The Hall of the Heavenly Kings of Luohou Temple on Mount Wutai: a red wall over a grey stone dado, an arched door between two round-headed windows in pale stone rings, diamond plaques, a blue name board, yellow hangings and painted brackets under a grey tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ae3128', trim: 'b8b2a4', roof: '5a5d5f', base: '8e908c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.2,-0.3,22.2,13.2,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.4, over: 1.5, lift: 0.8, gableColor: 'ae3128' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,0,-0.3], size: [22.45,2.1,13.45], color: '8e908c', deg: 0, slot: 'base' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfcabd',
      faces: [
        [[-2,0.1,6.5],[1.6,0.1,6.5],[1.6,2.75,6.5],[1.463,3.4388301782571618,6.5],[1.073,4.022792206135786,6.5],[0.489,4.412983158520316,6.5],[-0.2,4.55,6.5],[-0.889,4.412983158520316,6.5],[-1.473,4.022792206135786,6.5],[-1.863,3.4388301782571618,6.5],[-2,2.75,6.5]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1c1310',
      faces: [
        [[-1.45,0.1,6.56],[1.05,0.1,6.56],[1.05,2.75,6.56],[0.955,3.2283542904563625,6.56],[0.684,3.6338834764831844,6.56],[0.278,3.9048494156391085,6.56],[-0.2,4,6.56],[-0.678,3.9048494156391085,6.56],[-1.084,3.6338834764831844,6.56],[-1.355,3.2283542904563625,6.56],[-1.45,2.75,6.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfcabd',
      faces: [
        [[-8.73,2.1,6.5],[-5.47,2.1,6.5],[-5.47,3.05,6.5],[-5.594,3.6737739947550963,6.5],[-5.947,4.202584053334072,6.5],[-6.476,4.555923637993397,6.5],[-7.1,4.68,6.5],[-7.724,4.555923637993397,6.5],[-8.253,4.202584053334072,6.5],[-8.606,3.6737739947550963,6.5],[-8.73,3.05,6.5]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '9a8f78',
      faces: [
        [[-8.25,2.1,6.56],[-5.95,2.1,6.56],[-5.95,3.0500000000000003,6.56],[-6.038,3.4900859472198533,6.56],[-6.287,3.8631727983645296,6.56],[-6.66,4.11246146238798,6.56],[-7.1,4.2,6.56],[-7.54,4.11246146238798,6.56],[-7.913,3.8631727983645296,6.56],[-8.162,3.4900859472198538,6.56],[-8.25,3.0500000000000003,6.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfcabd',
      faces: [
        [[5.07,2.1,6.5],[8.33,2.1,6.5],[8.33,3.05,6.5],[8.206,3.6737739947550963,6.5],[7.853,4.202584053334072,6.5],[7.324,4.555923637993397,6.5],[6.7,4.68,6.5],[6.076,4.555923637993397,6.5],[5.547,4.202584053334072,6.5],[5.194,3.6737739947550963,6.5],[5.07,3.05,6.5]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '9a8f78',
      faces: [
        [[5.55,2.1,6.56],[7.85,2.1,6.56],[7.85,3.0500000000000003,6.56],[7.762,3.4900859472198533,6.56],[7.513,3.8631727983645296,6.56],[7.14,4.11246146238798,6.56],[6.7,4.2,6.56],[6.26,4.11246146238798,6.56],[5.887,3.8631727983645296,6.56],[5.638,3.4900859472198538,6.56],[5.55,3.0500000000000003,6.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2b28',
      faces: [[[-4.75,3.3,6.5],[-3.9,2.4499999999999997,6.5],[-3.05,3.3,6.5],[-3.9,4.1499999999999995,6.5]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e3a2a',
      faces: [[[-4.461,3.3,6.55],[-3.9,2.739,6.55],[-3.339,3.3,6.55],[-3.9,3.8609999999999998,6.55]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2b28',
      faces: [[[2.65,3.3,6.5],[3.5,2.4499999999999997,6.5],[4.35,3.3,6.5],[3.5,4.1499999999999995,6.5]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e3a2a',
      faces: [[[2.939,3.3,6.55],[3.5,2.739,6.55],[4.061,3.3,6.55],[3.5,3.8609999999999998,6.55]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2b28',
      faces: [[[-10.75,3.3,6.5],[-9.9,2.4499999999999997,6.5],[-9.05,3.3,6.5],[-9.9,4.1499999999999995,6.5]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e3a2a',
      faces: [[[-10.461,3.3,6.55],[-9.9,2.739,6.55],[-9.339,3.3,6.55],[-9.9,3.8609999999999998,6.55]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2b28',
      faces: [[[8.65,3.3,6.5],[9.5,2.4499999999999997,6.5],[10.35,3.3,6.5],[9.5,4.1499999999999995,6.5]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e3a2a',
      faces: [[[8.939,3.3,6.55],[9.5,2.739,6.55],[10.061,3.3,6.55],[9.5,3.8609999999999998,6.55]]],
      near: 1
    },
    { t: 'box', at: [-0.2,4.3,6.77], size: [1.9,2,0.14], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [-0.2,4.45,6.86], size: [1.6,1.7,0.08], color: '24437e', deg: 0, near: 1 },
    { t: 'box', at: [-0.2,5.5649999999999995,6.92], size: [0.6,0.36,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [-0.2,5.1,6.92], size: [0.6,0.36,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [-0.2,4.635,6.92], size: [0.6,0.36,0.04], color: 'd9b348', deg: 0, near: 2 },
    { t: 'box', at: [-0.2,4.85,6.44], size: [22.1,0.28,0.16], color: 'dfaa2c', deg: 0 },
    { t: 'box', at: [-0.2,5.13,6.46], size: [22.1,0.2,0.2], color: '24437e', deg: 0 },
    { t: 'box', at: [-11,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-10.169,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-9.338,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-8.508,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-7.677,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-6.846,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-6.015,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-5.185,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-4.354,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-3.523,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-2.692,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-1.862,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-1.031,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-0.2,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [0.631,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [1.462,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [2.292,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [3.123,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [3.954,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [4.785,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [5.615,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [6.446,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [7.277,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [8.108,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [8.938,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [9.769,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [10.6,4.63,6.46], size: [0.56,0.22,0.1], color: 'dfaa2c', deg: 0, near: 2 },
    { t: 'box', at: [-0.2,5.38,6.39], size: [22.3,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [-0.2,5.2,6.41], size: [22.3,0.18,0.24], color: '9aa06c', deg: 0 },
    { t: 'box', at: [-11.05,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-10.107,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-9.163,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-8.22,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-7.276,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-6.333,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-5.389,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-4.446,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-3.502,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-2.559,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-1.615,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [-0.672,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [0.272,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [1.215,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [2.159,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [3.102,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [4.046,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [4.989,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [5.933,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [6.876,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [7.82,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [8.763,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [9.707,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    { t: 'box', at: [10.65,5.5,6.61], size: [0.34,0.42,0.3], color: '9aa06c', deg: 0, near: 2 },
    {
      t: 'turned',
      at: [-2.5,7.22],
      layers: [[4,0.12],[4.14,0.34],[4.42,0.38],[4.68,0.3],[4.8,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [2.1,7.22],
      layers: [[4,0.12],[4.14,0.34],[4.42,0.38],[4.68,0.3],[4.8,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-0.2,10.2,-0.3], size: [14.6,0.55,0.45], color: '4a4d4f', deg: 0 },
    { t: 'box', at: [-7.5,10.25,-0.3], size: [0.55,1.05,0.55], color: '4a4d4f', deg: 0, near: 1 },
    { t: 'box', at: [-7.16,11.25,-0.3], size: [0.34,0.45,0.4], color: '4a4d4f', deg: 0, near: 1 },
    { t: 'box', at: [7.1,10.25,-0.3], size: [0.55,1.05,0.55], color: '4a4d4f', deg: 0, near: 1 },
    { t: 'box', at: [6.76,11.25,-0.3], size: [0.34,0.45,0.4], color: '4a4d4f', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-0.2,-0.3],
      layers: [[10.35,0.34],[10.9,0.45],[11.299999999999999,0.18],[11.65,0.28],[12.35,0.04]],
      color: '8a7a48',
      n: 8,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 3.6, h: 0.5, n: 3, out: 0.4, color: '8e908c' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// White Cloud Temple: The White Cloud Temple in Beijing, head temple of Quanzhen Taoism: a gate with three arched openings in pale stone, grey tiled halls on one axis with red timber fronts, side ranges round the courts, two white stone pillars and a small censer pavilion before the first hall, and a tiered octagonal stone pagoda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'white_cloud_temple',
  title: 'White Cloud Temple',
  anchor: [116.3377658,39.8993132],
  heading: 0,
  description: 'The White Cloud Temple in Beijing, head temple of Quanzhen Taoism: a gate with three arched openings in pale stone, grey tiled halls on one axis with red timber fronts, side ranges round the courts, two white stone pillars and a small censer pavilion before the first hall, and a tiered octagonal stone pagoda.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9d9a92', trim: 'b8b2a4', roof: '686c6e', base: '9c988d', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,26,15,7,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 1.1, lift: 0.7, gableColor: '9d9a92' },
      color: '9a382c',
      base: { h: 0.6, out: 0.2 }
    },
    {
      of: { rect: [0,-1,16,9,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.8, over: 1.1, lift: 0.7, gableColor: '9d9a92' }
    },
    {
      of: { rect: [0,-23,24,11,0] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 1.1, lift: 0.7, gableColor: '9d9a92' },
      color: '9a382c',
      faces: { "0": { style: 'shoji', bay: 4, w: 3, h: 0.7, sillAt: 0.03, frame: '6a2018', trim: '6a2018', glass: '2e2420' } }
    },
    {
      of: { rect: [-19,1,6.4,36,0] },
      h: 4,
      floors: 1,
      color: '9a382c',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.6, frame: '6a2018', glass: '2e2420' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.8, dir: 90, gableColor: '9d9a92' }
    },
    {
      of: { rect: [19,1,6.4,36,0] },
      h: 4,
      floors: 1,
      color: '9a382c',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.6, frame: '6a2018', glass: '2e2420' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.8, dir: 90, gableColor: '9d9a92' }
    },
    {
      of: { rect: [-14.5,26,9,5.4,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2, over: 1.1, lift: 0.7, gableColor: '9d9a92' }
    },
    {
      of: { rect: [14.5,26,9,5.4,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2, over: 1.1, lift: 0.7, gableColor: '9d9a92' }
    },
    {
      of: { rect: [-18,-24,8,8,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.6, over: 1.1, lift: 0.7, gableColor: '9d9a92' }
    },
    {
      of: { rect: [18,-24,8,8,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.6, over: 1.1, lift: 0.7, gableColor: '9d9a92' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[-6.25,0.1,29.56],[-2.95,0.1,29.56],[-2.95,2.35,29.56],[-3.076,2.981427663402398,29.56],[-3.433,3.5167261889578034,29.56],[-3.969,3.874401228643623,29.56],[-4.6,4,29.56],[-5.231,3.874401228643623,29.56],[-5.767,3.5167261889578034,29.56],[-6.124,2.9814276634023984,29.56],[-6.25,2.35,29.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '241a18',
      faces: [
        [[-5.55,0.1,29.62],[-3.65,0.1,29.62],[-3.65,2.3500000000000005,29.62],[-3.722,2.7135492607468357,29.62],[-3.928,3.0217514421272207,29.62],[-4.236,3.227685555885723,29.62],[-4.6,3.3000000000000007,29.62],[-4.964,3.227685555885723,29.62],[-5.272,3.0217514421272207,29.62],[-5.478,2.713549260746836,29.62],[-5.55,2.3500000000000005,29.62]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[-1.9,0.1,29.56],[1.9,0.1,29.56],[1.9,2.7999999999999994,29.56],[1.755,3.52709852149367,29.56],[1.344,4.143502884254439,29.56],[0.727,4.555371111771445,29.56],[0,4.699999999999999,29.56],[-0.727,4.555371111771445,29.56],[-1.344,4.14350288425444,29.56],[-1.755,3.52709852149367,29.56],[-1.9,2.8,29.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '241a18',
      faces: [
        [[-1.2,0.1,29.62],[1.2,0.1,29.62],[1.2,2.8,29.62],[1.109,3.2592201188381074,29.62],[0.849,3.648528137423857,29.62],[0.459,3.908655439013544,29.62],[0,4,29.62],[-0.459,3.908655439013544,29.62],[-0.849,3.648528137423857,29.62],[-1.109,3.259220118838108,29.62],[-1.2,2.8,29.62]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[2.95,0.1,29.56],[6.25,0.1,29.56],[6.25,2.35,29.56],[6.124,2.981427663402398,29.56],[5.767,3.5167261889578034,29.56],[5.231,3.874401228643623,29.56],[4.6,4,29.56],[3.969,3.874401228643623,29.56],[3.433,3.5167261889578034,29.56],[3.076,2.9814276634023984,29.56],[2.95,2.35,29.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '241a18',
      faces: [
        [[3.65,0.1,29.62],[5.55,0.1,29.62],[5.55,2.3500000000000005,29.62],[5.478,2.7135492607468357,29.62],[5.272,3.0217514421272207,29.62],[4.964,3.227685555885723,29.62],[4.6,3.3000000000000007,29.62],[4.236,3.227685555885723,29.62],[3.928,3.0217514421272207,29.62],[3.722,2.713549260746836,29.62],[3.65,2.3500000000000005,29.62]]
      ],
      near: 1
    },
    { t: 'box', at: [0,4.9799999999999995,29.62], size: [15.2,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [0,4.8,29.64], size: [15.2,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-7.3,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-6.177,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.054,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.931,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.808,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.685,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.562,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0.562,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.685,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.808,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.931,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.054,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [6.177,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [7.3,5.1,29.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,8.45,26], size: [11,0.55,0.45], color: '4e5254', deg: 0 },
    { t: 'box', at: [-5.5,8.5,26], size: [0.55,1.05,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [-5.16,9.5,26], size: [0.34,0.45,0.4], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [5.5,8.5,26], size: [0.55,1.05,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [5.16,9.5,26], size: [0.34,0.45,0.4], color: '4e5254', deg: 0, near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[-5.95,1.4,3.58],[-3.65,1.4,3.58],[-3.65,3.15,3.58],[-3.738,3.590085947219853,3.58],[-3.987,3.9631727983645293,3.58],[-4.36,4.21246146238798,3.58],[-4.8,4.3,3.58],[-5.24,4.21246146238798,3.58],[-5.613,3.9631727983645293,3.58],[-5.862,3.5900859472198534,3.58],[-5.95,3.15,3.58]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8c2a20',
      faces: [
        [[-5.65,1.4,3.64],[-3.95,1.4,3.64],[-3.95,3.15,3.64],[-4.015,3.475280917510326,3.64],[-4.199,3.7510407640085655,3.64],[-4.475,3.9352976026345936,3.64],[-4.8,4,3.64],[-5.125,3.9352976026345936,3.64],[-5.401,3.7510407640085655,3.64],[-5.585,3.475280917510326,3.64],[-5.65,3.15,3.64]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[3.65,1.4,3.58],[5.95,1.4,3.58],[5.95,3.15,3.58],[5.862,3.590085947219853,3.58],[5.613,3.9631727983645293,3.58],[5.24,4.21246146238798,3.58],[4.8,4.3,3.58],[4.36,4.21246146238798,3.58],[3.987,3.9631727983645293,3.58],[3.738,3.5900859472198534,3.58],[3.65,3.15,3.58]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8c2a20',
      faces: [
        [[3.95,1.4,3.64],[5.65,1.4,3.64],[5.65,3.15,3.64],[5.585,3.475280917510326,3.64],[5.401,3.7510407640085655,3.64],[5.125,3.9352976026345936,3.64],[4.8,4,3.64],[4.475,3.9352976026345936,3.64],[4.199,3.7510407640085655,3.64],[4.015,3.475280917510326,3.64],[3.95,3.15,3.64]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d4c8',
      faces: [
        [[-1.6,0.1,3.58],[1.6,0.1,3.58],[1.6,2.6999999999999997,3.58],[1.478,3.3122934917841436,3.58],[1.131,3.8313708498984758,3.58],[0.612,4.178207252018058,3.58],[0,4.3,3.58],[-0.612,4.178207252018058,3.58],[-1.131,3.8313708498984758,3.58],[-1.478,3.3122934917841436,3.58],[-1.6,2.6999999999999997,3.58]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2a1a16',
      faces: [
        [[-1.2,0.1,3.64],[1.2,0.1,3.64],[1.2,2.7,3.64],[1.109,3.1592201188381077,3.64],[0.849,3.5485281374238573,3.64],[0.459,3.8086554390135445,3.64],[0,3.9000000000000004,3.64],[-0.459,3.8086554390135445,3.64],[-0.849,3.5485281374238573,3.64],[-1.109,3.159220118838108,3.64],[-1.2,2.7,3.64]]
      ],
      near: 1
    },
    { t: 'box', at: [0,4.78,3.62], size: [16.2,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [0,4.6000000000000005,3.64], size: [16.2,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-7.8,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-6.686,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.571,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.457,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.343,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.229,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.114,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.114,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.229,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.343,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [4.457,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.571,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [6.686,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [7.8,4.9,3.84], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,9,-1], size: [11.2,0.55,0.45], color: '4e5254', deg: 0 },
    { t: 'box', at: [-5.6,9.05,-1], size: [0.55,1.05,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [-5.26,10.05,-1], size: [0.34,0.45,0.4], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [5.6,9.05,-1], size: [0.55,1.05,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [5.26,10.05,-1], size: [0.34,0.45,0.4], color: '4e5254', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-1],
      layers: [[9.15,0.34],[9.700000000000001,0.45],[10.1,0.18],[10.450000000000001,0.28],[11.15,0.04]],
      color: '6a6c66',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-11.8,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [-7.08,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [-2.36,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [2.36,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [7.08,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [11.8,0,-17.2], size: [0.45,5.6,0.45], color: '9a382c', deg: 0 },
    { t: 'box', at: [0,5.78,-17.38], size: [24.2,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [0,5.6000000000000005,-17.36], size: [24.2,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-11.8,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-10.676,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-9.552,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-8.429,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-7.305,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-6.181,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.057,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.933,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.81,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.686,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.562,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0.562,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.686,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.81,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.933,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.057,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [6.181,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [7.305,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [8.429,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [9.552,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [10.676,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [11.8,5.9,-17.16], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0,10.799999999999999,-23], size: [18,0.66,0.45], color: '4e5254', deg: 0 },
    { t: 'box', at: [-9,10.85,-23], size: [0.66,1.26,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [-8.592,12.03,-23], size: [0.40800000000000003,0.54,0.4], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [9,10.85,-23], size: [0.66,1.26,0.55], color: '4e5254', deg: 0, near: 1 },
    { t: 'box', at: [8.592,12.03,-23], size: [0.40800000000000003,0.54,0.4], color: '4e5254', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-23],
      layers: [[10.95,0.40800000000000003],[11.61,0.54],[12.09,0.216],[12.51,0.336],[13.35,0.04]],
      color: '6a6c66',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-6.2,0,8], size: [1.6,0.8,1.6], color: 'b5b0a3', deg: 0, near: 1 },
    { t: 'box', at: [-6.2,0.8,8], size: [1.05,4.6,0.8], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-6.2,5.4,8], size: [1.35,1,1.05], color: 'c8c3b5', deg: 0, near: 1 },
    { t: 'box', at: [6.2,0,8], size: [1.6,0.8,1.6], color: 'b5b0a3', deg: 0, near: 1 },
    { t: 'box', at: [6.2,0.8,8], size: [1.05,4.6,0.8], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [6.2,5.4,8], size: [1.35,1,1.05], color: 'c8c3b5', deg: 0, near: 1 },
    { t: 'box', at: [-1.8,0,7], size: [0.24,3.2,0.24], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [1.8,0,7], size: [0.24,3.2,0.24], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [-1.8,0,9.4], size: [0.24,3.2,0.24], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [1.8,0,9.4], size: [0.24,3.2,0.24], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [0,3.1,8.2], size: [4.2,0.45,2.9], color: '4a3a2c', deg: 0 },
    {
      t: 'turned',
      at: [0,8.2],
      layers: [[3.5,3],[4.1,1.9],[4.9,0.9],[5.2,0.05]],
      color: '55594f',
      n: 4,
      deg: 45,
      near: 1
    },
    {
      t: 'turned',
      at: [0,8.2],
      layers: [[0,0.7],[0.5,0.5],[0.9,0.95],[1.8,0.9],[2.1,0.2]],
      color: '6e5a32',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,-10],
      layers: [[0,2.2],[1.2,2.2],[1.4,1.5],[4.4,1.45],[4.6,2.5],[5.1,1.7],[5.4,1.3],[6.4,1.3],[6.6,2.2],[7.1,1.4],[7.4,1.1],[8.3,1.1],[8.5,1.9],[9,1],[9.8,0.35],[10.6,0.5],[11.2,0.05]],
      color: 'bdb6a2',
      n: 8
    }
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

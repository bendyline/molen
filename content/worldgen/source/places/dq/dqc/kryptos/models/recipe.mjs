// Kryptos: Kryptos, Jim Sanborn's sculpture at the CIA: an S-shaped copper screen, gone green, cut through with rows of letters, standing between a petrified tree trunk and stone slabs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kryptos',
  title: 'Kryptos',
  anchor: [-77.1457531,38.95226102],
  heading: 21,
  description: 'Kryptos, Jim Sanborn\'s sculpture at the CIA: an S-shaped copper screen, gone green, cut through with rows of letters, standing between a petrified tree trunk and stone slabs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d8578', base: '8d7f70', trim: '4a6f66', roof: '4a6f66', glass: '1f2b30' },
  mat: { wall: 'stone_sandstone', base: 'stone_granite', roof: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-2.7,0],[-2.25,-0.38],[-1.8,-0.65],[-1.35,-0.75],[-0.9,-0.65],[-0.45,-0.38],[0,0],[0.45,0.38],[0.9,0.65],[1.35,0.75],[1.8,0.65],[2.25,0.38],[2.7,0]],
      y: 0,
      h: 2.5,
      thick: 0.11,
      color: '45695f'
    },
    {
      t: 'sign',
      text: 'KRY\nRYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE',
      at: [-2.43,-0.13],
      deg: -40.18,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'KRY\nRYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE',
      at: [-2.52,-0.25],
      deg: 139.82,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'PTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH',
      at: [-1.99,-0.45],
      deg: -30.96,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'PTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH',
      at: [-2.06,-0.58],
      deg: 149.04,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'SAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL',
      at: [-1.56,-0.62],
      deg: -12.53,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'SAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL',
      at: [-1.59,-0.78],
      deg: 167.47,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'CDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL\nJLM\nLMN\nMNQ',
      at: [-1.14,-0.62],
      deg: 12.53,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'CDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL\nJLM\nLMN\nMNQ',
      at: [-1.11,-0.78],
      deg: -167.47,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'FGH\nGHI\nHIJ\nIJL\nJLM\nLMN\nMNQ\nNQU\nQUV\nUVW',
      at: [-0.72,-0.44],
      deg: 30.96,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'FGH\nGHI\nHIJ\nIJL\nJLM\nLMN\nMNQ\nNQU\nQUV\nUVW',
      at: [-0.63,-0.59],
      deg: -149.04,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'IJL\nJLM\nLMN\nMNQ\nNQU\nQUV\nUVW\nVWX\nWXZ\nXZK',
      at: [-0.29,-0.12],
      deg: 40.18,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'IJL\nJLM\nLMN\nMNQ\nNQU\nQUV\nUVW\nVWX\nWXZ\nXZK',
      at: [-0.16,-0.26],
      deg: -139.82,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'MNQ\nNQU\nQUV\nUVW\nVWX\nWXZ\nXZK\nZKR\nKRY\nRYP',
      at: [0.16,0.27],
      deg: 40.18,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'MNQ\nNQU\nQUV\nUVW\nVWX\nWXZ\nXZK\nZKR\nKRY\nRYP',
      at: [0.29,0.11],
      deg: -139.82,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'UVW\nVWX\nWXZ\nXZK\nZKR\nKRY\nRYP\nYPT\nPTO\nTOS',
      at: [0.62,0.6],
      deg: 30.96,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'UVW\nVWX\nWXZ\nXZK\nZKR\nKRY\nRYP\nYPT\nPTO\nTOS',
      at: [0.73,0.43],
      deg: -149.04,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'XZK\nZKR\nKRY\nRYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC',
      at: [1.1,0.81],
      deg: 12.53,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'XZK\nZKR\nKRY\nRYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC',
      at: [1.15,0.59],
      deg: -167.47,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'RYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF',
      at: [1.6,0.81],
      deg: -12.53,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'RYP\nYPT\nPTO\nTOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF',
      at: [1.55,0.59],
      deg: 167.47,
      h: 0.13,
      y: 0.42,
      w: 0.4,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'TOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI',
      at: [2.09,0.62],
      deg: -30.96,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'TOS\nOSA\nSAB\nABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI',
      at: [1.96,0.41],
      deg: 149.04,
      h: 0.13,
      y: 0.42,
      w: 0.46,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'ABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL\nJLM',
      at: [2.55,0.28],
      deg: -40.18,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'sign',
      text: 'ABC\nBCD\nCDE\nDEF\nEFG\nFGH\nGHI\nHIJ\nIJL\nJLM',
      at: [2.4,0.1],
      deg: 139.82,
      h: 0.13,
      y: 0.42,
      w: 0.53,
      color: '8fb3a5',
      weight: 0.16,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.95,0],
      n: 9,
      color: '7a4e38',
      slot: 'base',
      layers: [[0,0.36],[0.6,0.3],[1.9,0.27],[2.8,0.22],[3.05,0.14]]
    },
    { t: 'rods', color: '35544c', lines: [[[-2.7,0.1,0],[-2.7,2.54,0],0.05],[[2.7,0.1,0],[2.7,2.54,0],0.07]] },
    {
      t: 'rock',
      at: [-1.2,1.55],
      w: 2.2,
      d: 0.7,
      deg: 6,
      h: 0.45,
      shape: 'boulder',
      color: '8a5142',
      seed: 3,
      rough: 0.1
    },
    { t: 'rock', at: [-2.6,0.55], w: 0.9, d: 0.8, h: 0.4, shape: 'boulder', color: '8c8a7c', seed: 7, rough: 0.1 },
    { t: 'box', at: [1.5,0,-1.75], size: [2.4,0.42,0.7], slot: 'base', color: '8a5142', deg: -8 },
    { t: 'turned', at: [1.6,1.2], n: 20, color: '2c3a3e', slot: 'base', layers: [[0,1.05],[0.07,1.05]] }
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

// Kiriyama Castle: The ridge-top remains of Kiriyama castle: low grassed earth banks, a dark memorial stone on a stepped base and a slim stone post marking the site among the trees.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kiriyama_castle',
  title: 'Kiriyama Castle',
  anchor: [136.2895683,34.5233022],
  heading: 39,
  description: 'The ridge-top remains of Kiriyama castle: low grassed earth banks, a dark memorial stone on a stepped base and a slim stone post marking the site among the trees.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f6a60', trim: '8d887c', base: '807a52' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-7,-6],
      w: 13,
      d: 8,
      h: 2.1,
      shape: [[0,1],[0.35,0.9],[0.7,0.68],[1,0.22]],
      rough: 0.08,
      seed: 3,
      color: '807a52'
    },
    {
      t: 'rock',
      at: [5,-8],
      w: 17,
      d: 9,
      h: 2.8,
      shape: [[0,1],[0.35,0.9],[0.7,0.68],[1,0.22]],
      rough: 0.08,
      seed: 8,
      color: '79764e'
    },
    {
      t: 'rock',
      at: [12,-2],
      w: 8,
      d: 11,
      h: 1.4,
      shape: [[0,1],[0.35,0.9],[0.7,0.68],[1,0.22]],
      rough: 0.08,
      seed: 5,
      color: '857a54'
    },
    { t: 'box', at: [4.6,0,2], size: [2.3,0.35,1.5], slot: 'trim', color: '8d887c' },
    { t: 'box', at: [4.6,0.35,1.8], size: [1.8,0.3,1], slot: 'trim', color: '7f7a70' },
    { t: 'box', at: [4.25,0.65,1.7], size: [0.82,1.55,0.24], slot: 'wall', color: '55534d', deg: -6 },
    { t: 'box', at: [5.2,0.65,1.75], size: [0.55,1.1,0.22], slot: 'wall', color: '5d5a53', deg: 5 },
    { t: 'box', at: [-1.2,0,0.2], size: [0.45599999999999996,0.16,0.45599999999999996], slot: 'trim', color: '8b877d' },
    { t: 'box', at: [-1.2,0.16,0.2], size: [0.24,1.45,0.2064], slot: 'trim', color: '807b6c' },
    {
      t: 'turned',
      at: [-1.2,0.2],
      layers: [[1.6099999999999999,0.144],[1.6531999999999998,0.02]],
      color: '807b6c',
      slot: 'trim'
    },
    { t: 'boxes', slot: 'trim', color: 'e8e4d8', at: [[2,0,-3.2,0.09,1,0.09,0],[2,0.72,-3.14,0.3,0.4,0.03,0]] },
    {
      t: 'rock',
      at: [-3.4,1.8],
      w: 0.8,
      d: 0.6000000000000001,
      h: 0.24,
      shape: 'boulder',
      rough: 0.1,
      seed: 11,
      color: '6d675a'
    },
    {
      t: 'rock',
      at: [1,3],
      w: 0.6,
      d: 0.44999999999999996,
      h: 0.18,
      shape: 'boulder',
      rough: 0.1,
      seed: 12,
      color: '6d675a'
    },
    { t: 'rock', at: [7,3.4], w: 1, d: 0.75, h: 0.3, shape: 'boulder', rough: 0.1, seed: 13, color: '6d675a' }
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

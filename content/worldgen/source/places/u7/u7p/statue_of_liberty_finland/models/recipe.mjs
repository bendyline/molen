// Statue of Liberty (Finland): Vaasa's Statue of Liberty of 1938: a dark granite pylon on broad steps with a pale stone lion on its front, crowned by a bronze soldier raising his arm beside a kneeling comrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_liberty_finland',
  title: 'Statue of Liberty (Finland)',
  anchor: [21.61555556,63.09618463],
  heading: 0,
  description: 'Vaasa\'s Statue of Liberty of 1938: a dark granite pylon on broad steps with a pale stone lion on its front, crowned by a bronze soldier raising his arm beside a kneeling comrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-5.4,4.9],[5.4,4.9],[5.4,-4.9],[-5.4,-4.9]] },
      y: 0,
      h: 0.3,
      color: '9a7268',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-4.4,3.9],[4.4,3.9],[4.4,-3.9],[-4.4,-3.9]] },
      y: 0.3,
      h: 0.45,
      color: '46474b',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-3.5,3.1],[3.5,3.1],[3.5,-3.1],[-3.5,-3.1]] },
      y: 0.75,
      h: 0.45,
      color: '55565a',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.7,2.35],[2.7,2.35],[2.7,-2.35],[-2.7,-2.35]] },
      y: 1.2,
      h: 0.45,
      color: '46474b',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2,1.55],[2,1.55],[2,-1.55],[-2,-1.55]] },
      y: 1.65,
      h: 5.6,
      color: '55565a',
      slot: 'wall',
      inset: 0.16
    },
    {
      t: 'prism',
      of: { ring: [[-2,1.55],[2,1.55],[2,-1.55],[-2,-1.55]] },
      y: 7.25,
      h: 0.45,
      color: '46474b',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-1.55,1.15],[1.55,1.15],[1.55,-1.15],[-1.55,-1.15]] },
      y: 7.7,
      h: 0.6,
      color: '55565a',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-1.15,2.4],[1.15,2.4],[1.15,1.3],[-1.15,1.3]] },
      y: 1.65,
      h: 2,
      color: '46474b',
      slot: 'wall'
    },
    {
      t: 'box',
      at: [-1.8720999999999999,3.4,-0.5],
      size: [0.1,2.4,0.75],
      color: '30423b',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-1.8720999999999999,3.4,0.5], size: [0.1,2.4,0.75], color: '30423b', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.8720999999999999,3.4,-0.5], size: [0.1,2.4,0.75], color: '30423b', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.8720999999999999,3.4,0.5], size: [0.1,2.4,0.75], color: '30423b', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-0.8,3.4,-1.5], size: [0.9,2.4,0.1], color: '30423b', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [0.8,3.4,-1.5], size: [0.9,2.4,0.1], color: '30423b', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-0.4285,8.3,0.36150000000000004],
      size: [0.28925,0.15575000000000003,0.5785],
      color: '30423b',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [0.6395000000000001,8.3,0.05],
      size: [0.28925,0.15575000000000003,0.5785],
      color: '30423b',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [0.9550000000000001,8.358,-0.569],
      size: [0.1885,0.1015,0.377],
      color: '30423b',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [1.477,8.3,0.30099999999999993],
      size: [0.1885,0.1015,0.377],
      color: '30423b',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'statue',
      at: [-0.1,1.92],
      y: 3.65,
      h: 1.75,
      pedestal: [0,0],
      kind: 'lion',
      pose: 'lie',
      color: 'a6a8a8',
      deg: -90,
      detail: 2
    },
    {
      t: 'statue',
      at: [-0.2,0.15],
      y: 8.3,
      h: 3.9,
      pedestal: [0,0],
      color: '3c5248',
      wear: 'coat',
      hair: 'short',
      pose: 'walk',
      detail: 3,
      arms: [[[0.18,0.63,0],[0.17,0.51,0.07],[0.16,0.48,0.09]],[[0.17,0.92,0.02],[0.17,1.07,0.05],[0.17,1.12,0.06]]],
      hold: [null,"wreath"],
      add: [
        { skirt: [0,-0.07], y: [0.2,0.78], low: [0.17,0.05], top: [0.11,0.04], folds: 7, depth: 0.14, color: '30423b' },
        { limb: [[0.17,0.5,0.09,0.015],[0.2,0.02,0.1,0.02]], k: 0.006, color: '30423b' }
      ]
    },
    {
      t: 'statue',
      at: [0.95,-0.6],
      y: 8.3,
      h: 3.1,
      pedestal: [0,0],
      color: '3c5248',
      wear: 'coat',
      pose: 'kneel',
      deg: -35,
      detail: 2,
      arms: ["chest","down"]
    }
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

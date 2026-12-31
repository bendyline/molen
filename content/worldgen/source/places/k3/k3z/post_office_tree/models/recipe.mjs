// Post Office Tree: The Post Office Tree at Mossel Bay: an old milkwood with low twisting limbs, and beside it the stone post box shaped like a boot on a stone plinth, with a red letter slot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'post_office_tree',
  title: 'Post Office Tree',
  anchor: [22.14144859,-34.18044898],
  heading: 0,
  description: 'The Post Office Tree at Mossel Bay: an old milkwood with low twisting limbs, and beside it the stone post box shaped like a boot on a stone plinth, with a red letter slot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b4966c', trim: 'c9ab7c', base: '8a7a5e' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall' },
  masses: [],
  parts: [
    { t: 'box', at: [0,0,4], size: [2.3,1.15,1.3], color: 'bb9a6e', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,1.15,4], size: [2.55,0.18,1.5], color: 'cdae80', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'b4966c',
      faces: [
        [[-1.25,1.33,4.45],[1,1.33,4.45],[1,2.05,4.45],[-0.3,2.05,4.45],[-1.25,1.62,4.45]],
        [[-1.25,1.62,3.55],[-0.3,2.05,3.55],[1,2.05,3.55],[1,1.33,3.55],[-1.25,1.33,3.55]],
        [[-1.25,1.33,3.55],[1,1.33,3.55],[1,1.33,4.45],[-1.25,1.33,4.45]],
        [[1,1.33,3.55],[1,2.05,3.55],[1,2.05,4.45],[1,1.33,4.45]],
        [[1,2.05,3.55],[-0.3,2.05,3.55],[-0.3,2.05,4.45],[1,2.05,4.45]],
        [[-0.3,2.05,3.55],[-1.25,1.62,3.55],[-1.25,1.62,4.45],[-0.3,2.05,4.45]],
        [[-1.25,1.62,3.55],[-1.25,1.33,3.55],[-1.25,1.33,4.45],[-1.25,1.62,4.45]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'b4966c',
      faces: [
        [[0.12,2.05,4.45],[1,2.05,4.45],[1.12,3.05,4.45],[0.2,3.05,4.45]],
        [[0.2,3.05,3.55],[1.12,3.05,3.55],[1,2.05,3.55],[0.12,2.05,3.55]],
        [[0.12,2.05,3.55],[1,2.05,3.55],[1,2.05,4.45],[0.12,2.05,4.45]],
        [[1,2.05,3.55],[1.12,3.05,3.55],[1.12,3.05,4.45],[1,2.05,4.45]],
        [[1.12,3.05,3.55],[0.2,3.05,3.55],[0.2,3.05,4.45],[1.12,3.05,4.45]],
        [[0.2,3.05,3.55],[0.12,2.05,3.55],[0.12,2.05,4.45],[0.2,3.05,4.45]]
      ]
    },
    { t: 'box', at: [0.55,2.55,4.48], size: [0.5,0.24,0.05], color: 'b8302a', slot: 'wall', deg: 0 },
    { t: 'box', at: [0.55,1.95,4.48], size: [0.48,0.5,0.05], color: '26262a', slot: 'wall', deg: 0 },
    { t: 'box', at: [2.4,0.45,4], size: [1.6,0.14,0.6], color: 'a83c2c', slot: 'wall', deg: 0 },
    { t: 'box', at: [2.4,0.75,3.68], size: [1.6,0.5,0.1], color: 'a83c2c', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.75,0,4], size: [0.12,0.45,0.55], color: '7c2c22', slot: 'wall', deg: 0 },
    { t: 'box', at: [3.05,0,4], size: [0.12,0.45,0.55], color: '7c2c22', slot: 'wall', deg: 0 },
    { t: 'rods', lines: [[[-2,0,-1],[-4,2.6,0],0.55]], color: '6b6152' },
    { t: 'rods', lines: [[[-4,2.6,0],[-7,4,1],0.35]], color: '6b6152' },
    { t: 'rods', lines: [[[-4,2.6,0],[-4.6,5.4,-2],0.3]], color: '6b6152' },
    { t: 'rods', lines: [[[-1.5,0,-1.5],[-0.6,3.4,-2],0.6]], color: '6b6152' },
    { t: 'rods', lines: [[[-0.6,3.4,-2],[1.6,5.6,-3],0.35]], color: '6b6152' },
    { t: 'rods', lines: [[[-0.6,3.4,-2],[-2,6,-3],0.3]], color: '6b6152' },
    { t: 'rods', lines: [[[-1,0,-1],[2,1.9,-0.6],0.5]], color: '6b6152' },
    { t: 'rods', lines: [[[2,1.9,-0.6],[5.4,3.4,-1.4],0.35]], color: '6b6152' },
    { t: 'rods', lines: [[[5.4,3.4,-1.4],[6.6,5,-2],0.22]], color: '6b6152' },
    {
      t: 'rock',
      at: [-6,0],
      w: 6,
      d: 4.800000000000001,
      h: 4.2,
      color: '46592f',
      shape: 'boulder',
      rough: 0.12,
      seed: 7,
      slot: 'wall',
      y: 2.3
    },
    {
      t: 'rock',
      at: [-3,-3],
      w: 7,
      d: 5.6000000000000005,
      h: 3.6,
      color: '526534',
      shape: 'boulder',
      rough: 0.12,
      seed: 8,
      slot: 'wall',
      y: 3.0999999999999996
    },
    {
      t: 'rock',
      at: [1.5,-3],
      w: 6.5,
      d: 5.2,
      h: 4,
      color: '3d4e2a',
      shape: 'boulder',
      rough: 0.12,
      seed: 9,
      slot: 'wall',
      y: 3.5
    },
    {
      t: 'rock',
      at: [5,-2],
      w: 5.5,
      d: 4.4,
      h: 3.4,
      color: '46592f',
      shape: 'boulder',
      rough: 0.12,
      seed: 10,
      slot: 'wall',
      y: 2.5
    },
    {
      t: 'rock',
      at: [-1,-5],
      w: 6,
      d: 4.800000000000001,
      h: 3,
      color: '526534',
      shape: 'boulder',
      rough: 0.12,
      seed: 11,
      slot: 'wall',
      y: 2.7
    },
    {
      t: 'rock',
      at: [-4,1],
      w: 4.5,
      d: 3.6,
      h: 2.4,
      color: '3d4e2a',
      shape: 'boulder',
      rough: 0.12,
      seed: 12,
      slot: 'wall',
      y: 3.9000000000000004
    },
    {
      t: 'rock',
      at: [2,-1],
      w: 4.5,
      d: 3.6,
      h: 2.6,
      color: '46592f',
      shape: 'boulder',
      rough: 0.12,
      seed: 13,
      slot: 'wall',
      y: 4.1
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

// Statue of Louis Riel: Louis Riel at the Manitoba Legislative Grounds: a dark bronze standing figure in a long open frock coat with a rolled document raised in the left hand, on a round rough-stone drum lettered RIEL inside a ring of paving.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_louis_riel',
  title: 'Statue of Louis Riel',
  anchor: [-97.145944,49.882783],
  heading: -19,
  description: 'Louis Riel at the Manitoba Legislative Grounds: a dark bronze standing figure in a long open frock coat with a rolled document raised in the left hand, on a round rough-stone drum lettered RIEL inside a ring of paving.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '3a423e', trim: '464e48', base: 'cfc4a8', roof: 'cfc4a8' },
  mat: { wall: 'metal_painted', base: 'stone_limestone', trim: 'metal_painted' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,3.4],[0.16,3.4],[0.16,3.1],[0.06,3.1],[0.06,0.2]],
      color: 'a39c8c',
      near: 0,
      slot: 'base',
      n: 24
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,1.2],[0.18,1.24],[1.66,1.2],[1.72,1.3],[1.9,1.28]],
      color: 'cfc4a8',
      near: 0,
      slot: 'base',
      n: 16
    },
    { t: 'turned', at: [0,0], layers: [[0.62,1.245],[0.68,1.245]], color: 'b4a98e', near: 1, slot: 'base', n: 24 },
    { t: 'turned', at: [0,0], layers: [[1.18,1.232],[1.24,1.232]], color: 'b4a98e', near: 1, slot: 'base', n: 24 },
    { t: 'box', at: [0,0.7,1.22], size: [1.55,0.72,0.09], color: 'd8cfb6', deg: 0, slot: 'base' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1c1c1c',
      near: 1,
      at: [[-0.721,1.229,1.29,0.286,0.071,0.04,0],[-0.829,1.086,1.29,0.071,0.143,0.04,0],[-0.543,1.086,1.29,0.071,0.143,0.04,0],[-0.721,1.014,1.29,0.286,0.071,0.04,0],[-0.829,0.8,1.29,0.071,0.214,0.04,0],[-0.686,0.943,1.29,0.071,0.071,0.04,0],[-0.614,0.871,1.29,0.071,0.071,0.04,0],[-0.543,0.8,1.29,0.071,0.071,0.04,0],[-0.229,1.229,1.29,0.357,0.071,0.04,0],[-0.229,0.871,1.29,0.071,0.357,0.04,0],[-0.229,0.8,1.29,0.357,0.071,0.04,0],[0.229,1.229,1.29,0.357,0.071,0.04,0],[0.086,1.086,1.29,0.071,0.143,0.04,0],[0.193,1.014,1.29,0.286,0.071,0.04,0],[0.086,0.871,1.29,0.071,0.143,0.04,0],[0.229,0.8,1.29,0.357,0.071,0.04,0],[0.543,0.871,1.29,0.071,0.429,0.04,0],[0.686,0.8,1.29,0.357,0.071,0.04,0]]
    },
    { t: 'box', at: [0,1.9,0.05], size: [1.1,0.1,0.9], color: '38423e', slot: 'wall' },
    {
      t: 'statue',
      at: [0,0],
      y: 2,
      h: 3.4,
      pedestal: [0,0],
      color: '38423e',
      wear: 'coat',
      hair: 'curls',
      pose: 'walk',
      detail: 3,
      arms: [[[0.19,0.69,0.05],[0.22,0.79,0.17],[0.22,0.83,0.19]],[[0.17,0.63,-0.01],[0.09,0.62,0.11],[0.05,0.63,0.12]]],
      add: [
        { limb: [[0.22,0.75,0.2,0.022],[0.22,0.975,0.215,0.022]], k: 0.004 },
        { ball: [0,0.912,0.052], r: [0.028,0.012,0.016], k: 0.006 }
      ]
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

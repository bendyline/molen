// Statue of Leif Erikson (Seattle): Bronze of Leif Erikson with a long sword on a rough granite block, inside a ring of standing stones at Shilshole Bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_leif_erikson_seattle',
  title: 'Statue of Leif Erikson (Seattle)',
  anchor: [-122.40595278,47.67984935],
  heading: 94,
  description: 'Bronze of Leif Erikson with a long sword on a rough granite block, inside a ring of standing stones at Shilshole Bay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'stone_granite' },
  parts: [
    {
      t: 'sculpt',
      at: [0,0],
      y: 0,
      h: 2.05,
      tall: 2.05,
      color: 'aeaca4',
      detail: 1.6,
      slot: 'base',
      shapes: [
        { box: [0,0.95,0], size: [2.2,1.9,1.9], round: 0.12 },
        { box: [0,0.3,0], size: [2.5,0.6,2.2], round: 0.15, k: 0.12 },
        { ball: [1.13,0.3,0], r: 0.16, k: 0.08 },
        { ball: [-0.8332548985616073,0.41,0.661953916940128], r: 0.16, k: 0.08, cut: true },
        { ball: [0.09887385128657442,0.52,-0.9762413166591238], r: 0.16, k: 0.08 },
        { ball: [0.6874369854214484,0.63,0.7777945065721696], r: 0.16, k: 0.08, cut: true },
        { ball: [-1.1126972770473633,0.74,-0.17084024559852004], r: 0.16, k: 0.08 },
        { ball: [0.953554973367716,0.8500000000000001,-0.5258414596404263], r: 0.16, k: 0.08, cut: true },
        { ball: [-0.29359361252154215,0.96,0.9463446210182924], r: 0.16, k: 0.08 },
        { ball: [-0.5205668037748397,1.07,-0.8698156929098745], r: 0.16, k: 0.08, cut: true },
        { ball: [1.061318991767464,1.18,0.33644863024349747], r: 0.16, k: 0.08 },
        { ball: [-1.0446531056529558,1.29,0.3736254818218446], r: 0.16, k: 0.08, cut: true },
        { ball: [0.47932227829080654,1.4000000000000001,-0.8874667947664913], r: 0.16, k: 0.08 },
        { ball: [0.33775463419185286,1.51,0.935199392602843], r: 0.16, k: 0.08, cut: true },
        { ball: [-0.977438567586815,1.62,-0.4917535150001596], r: 0.16, k: 0.08 },
        { ball: [1.1037594799404549,1.73,-0.20996748948996993], r: 0.16, k: 0.08, cut: true },
        { ball: [0,1.9,0], r: [0.85,0.14,0.7], k: 0.1 }
      ]
    },
    { t: 'box', at: [0,1.2,0.99], size: [0.95,0.32,0.04], color: 'd6d4cc', slot: 'trim' },
    {
      t: 'statue',
      at: [0,0],
      y: 2,
      h: 3.85,
      pedestal: [0,0],
      wear: 'none',
      color: '3d4438',
      hair: 'long',
      beard: true,
      detail: 3,
      arms: [
        [[0.205,0.68,-0.01],[0.09,0.62,0.09],[0.045,0.63,0.1]],
        [[0.21,0.66,0.03],[0.265,0.55,0.1],[0.275,0.515,0.12]]
      ],
      add: [
        { skirt: [0,0], y: [0.31,0.62], low: [0.15,0.105], top: [0.088,0.068], folds: 9, depth: 0.08 },
        { limb: [[-0.085,0.585,0.03,0.022],[0,0.575,0.07,0.022],[0.085,0.585,0.03,0.022]], k: 0.006 },
        { limb: [[-0.29,0.56,0.125,0.014],[-0.215,0.015,0.185,0.011]], k: 0.004 },
        { limb: [[-0.32,0.5,0.122,0.012],[-0.235,0.485,0.13,0.012]], k: 0.004 },
        { limb: [[0.11,0.56,0.06,0.022],[0.17,0.14,0,0.015]], k: 0.008 },
        { skirt: [0,-0.07], y: [0.3,0.8], low: [0.13,0.04], top: [0.1,0.035], folds: 7, depth: 0.1 }
      ]
    },
    {
      t: 'rock',
      at: [0,5],
      w: 0.72,
      d: 0.46,
      deg: 0,
      h: 1.45,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 3,
      color: '7a705f',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [2.5236865670592654,4.200119773440351],
      w: 0.78,
      d: 0.46,
      deg: 31,
      h: 1.93,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 4,
      color: '8d7a61',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [4.414737964294634,2.347357813929454],
      w: 0.84,
      d: 0.46,
      deg: 62,
      h: 1.6099999999999999,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 5,
      color: '7a705f',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [4.781734550840379,-0.41834756518875954],
      w: 0.72,
      d: 0.46,
      deg: 95,
      h: 2.09,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 6,
      color: '8d7a61',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [3.94005376803361,-3.0783073766282913],
      w: 0.78,
      d: 0.46,
      deg: 128,
      h: 1.77,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 7,
      color: '7a705f',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [1.5141832724372428,-4.660176929846252],
      w: 0.84,
      d: 0.46,
      deg: 162,
      h: 1.45,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 8,
      color: '8d7a61',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-1.514183272437244,-4.660176929846252],
      w: 0.72,
      d: 0.46,
      deg: 198,
      h: 1.93,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 9,
      color: '7a705f',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-3.9400537680336107,-3.0783073766282905],
      w: 0.78,
      d: 0.46,
      deg: 232,
      h: 1.6099999999999999,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 10,
      color: '8d7a61',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-4.781734550840379,-0.4183475651887596],
      w: 0.84,
      d: 0.46,
      deg: 265,
      h: 2.09,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 11,
      color: '7a705f',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-4.414737964294636,2.347357813929452],
      w: 0.72,
      d: 0.46,
      deg: 298,
      h: 1.77,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 12,
      color: '8d7a61',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-2.523686567059267,4.20011977344035],
      w: 0.78,
      d: 0.46,
      deg: 329,
      h: 1.45,
      shape: [[0,0.9],[0.45,1],[0.85,0.82],[1,0.45]],
      rough: 0.09,
      seed: 13,
      color: '7a705f',
      slot: 'base'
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

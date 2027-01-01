// Astoria Victory Monument: A bronze soldier holding a rifle high, on a white drum above a white stucco wall with a tablet, curved wings and globe lamps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'astoria_victory_monument',
  title: 'Astoria Victory Monument',
  anchor: [-123.847931,46.189657],
  heading: -34,
  description: 'A bronze soldier holding a rifle high, on a white drum above a white stucco wall with a tablet, curved wings and globe lamps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'stone_limestone' },
  parts: [
    { t: 'box', at: [0,0,0.45], size: [2.55,2.45,0.5], color: 'e2dfd4', slot: 'trim' },
    { t: 'turned', at: [0,0.45], layers: [[2.45,0.9],[2.62,0.74],[2.74,0.4]], color: 'e2dfd4', slot: 'trim', n: 8 },
    { t: 'box', at: [0,1,0.715], size: [0.92,1.05,0.05], color: '4e6a5c', slot: 'trim' },
    { t: 'box', at: [0,2.05,0.715], size: [0.66,0.14,0.05], color: '4e6a5c', slot: 'trim' },
    { t: 'box', at: [-0.55,0.9,0.715], size: [0.05,1.3,0.03], color: '2f5f9a', slot: 'trim', near: 1 },
    { t: 'box', at: [0.55,0.9,0.715], size: [0.05,1.3,0.03], color: '2f5f9a', slot: 'trim', near: 1 },
    { t: 'box', at: [0,2.24,0.72], size: [1.5,0.2,0.05], color: '1f2a44', slot: 'trim' },
    { t: 'box', at: [0,2.3,0.75], size: [1,0.08,0.015], color: 'dfe3ea', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [0,0.85],
      layers: [[0.62,0.18],[0.82,0.55],[0.92,0.55]],
      color: 'c9c4b6',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [0,0.85], layers: [[0.92,0.5],[1.04,0.36]], color: '5f7a45', slot: 'trim', n: 6, near: 2 },
    {
      t: 'turned',
      at: [0,-0.45],
      layers: [[0,1.45],[2.35,1.4],[2.35,1.6],[2.5,1.6]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 8,
      deg: 22.5
    },
    { t: 'turned', at: [0,-0.45], layers: [[2.5,1.55],[3,0.72]], color: '7d8288', slot: 'trim', n: 8, deg: 22.5 },
    {
      t: 'turned',
      at: [0,-0.45],
      layers: [[3,0.68],[3.12,0.6],[3.72,0.56],[3.8,0.66],[3.94,0.66]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 10
    },
    { t: 'box', at: [-0.6,1.5,0.96], size: [0.5,0.45,0.04], color: '6b7276', slot: 'trim', near: 2 },
    { t: 'box', at: [0.6,1.5,0.96], size: [0.5,0.45,0.04], color: '6b7276', slot: 'trim', near: 2 },
    {
      t: 'statue',
      at: [0,-0.45],
      y: 3.94,
      h: 2.3,
      pedestal: [0,0],
      wear: 'suit',
      hat: 'brim',
      color: '3a372b',
      pose: 'walk',
      detail: 3,
      deg: 0,
      arms: [[[0.2,0.66,-0.03],[0.24,0.53,0.04],[0.25,0.49,0.06]],[[0.21,0.89,0.03],[0.22,1.02,0.08],[0.22,1.06,0.09]]],
      add: [
        { limb: [[-0.14,0.9,0.1,0.022],[-0.2,1.02,0.095,0.027],[-0.27,1.17,0.09,0.015]], k: 0.008 },
        { limb: [[-0.27,1.17,0.09,0.012],[-0.36,1.38,0.08,0.008]], k: 0.004 },
        { box: [0,0.69,-0.1], size: [0.16,0.19,0.09], round: 0.025, k: 0.02 }
      ]
    },
    { t: 'box', at: [1.5,0,0.45], size: [0.42,2.35,0.42], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [1.5,2.35,0.45], size: [0.52,0.14,0.52], color: 'cfccc2', slot: 'trim' },
    { t: 'box', at: [1.95,0,0.45], size: [0.31,1.7,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [2.25,0,0.45], size: [0.31,1.38,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [2.55,0,0.45], size: [0.31,1.14,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [2.85,0,0.45], size: [0.31,0.98,0.26], color: 'e2dfd4', slot: 'trim' },
    {
      t: 'turned',
      at: [3.15,0.45],
      layers: [[0,0.3],[0.45,0.28],[0.45,0.18],[1.9500000000000002,0.15],[2.1,0.22]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 6
    },
    { t: 'turned', at: [3.15,0.45], layers: [[0.55,0.2],[0.75,0.2]], color: '4d565c', slot: 'trim', n: 6, near: 1 },
    {
      t: 'turned',
      at: [3.15,0.45],
      layers: [[2.1,0.1],[2.24,0.2],[2.44,0.19],[2.56,0.06],[2.6500000000000004,0.02]],
      color: 'e9eef0',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [3.6,-0.9],
      layers: [[0,0.3],[0.45,0.28],[0.45,0.18],[1.75,0.15],[1.9,0.22]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 6
    },
    { t: 'turned', at: [3.6,-0.9], layers: [[0.55,0.2],[0.75,0.2]], color: '4d565c', slot: 'trim', n: 6, near: 1 },
    {
      t: 'turned',
      at: [3.6,-0.9],
      layers: [[1.9,0.1],[2.04,0.2],[2.2399999999999998,0.19],[2.36,0.06],[2.45,0.02]],
      color: 'e9eef0',
      slot: 'trim',
      n: 6
    },
    { t: 'box', at: [1.5,0,1.15], size: [0.42,0.55,0.42], color: 'e2dfd4', slot: 'trim' },
    {
      t: 'turned',
      at: [1.5,1.15],
      layers: [[0.55,0.2],[0.72,0.28],[0.85,0.12]],
      color: '9a3b30',
      slot: 'trim',
      n: 8,
      near: 2
    },
    { t: 'box', at: [-1.5,0,0.45], size: [0.42,2.35,0.42], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [-1.5,2.35,0.45], size: [0.52,0.14,0.52], color: 'cfccc2', slot: 'trim' },
    { t: 'box', at: [-1.95,0,0.45], size: [0.31,1.7,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [-2.25,0,0.45], size: [0.31,1.38,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [-2.55,0,0.45], size: [0.31,1.14,0.26], color: 'e2dfd4', slot: 'trim' },
    { t: 'box', at: [-2.85,0,0.45], size: [0.31,0.98,0.26], color: 'e2dfd4', slot: 'trim' },
    {
      t: 'turned',
      at: [-3.15,0.45],
      layers: [[0,0.3],[0.45,0.28],[0.45,0.18],[1.9500000000000002,0.15],[2.1,0.22]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 6
    },
    { t: 'turned', at: [-3.15,0.45], layers: [[0.55,0.2],[0.75,0.2]], color: '4d565c', slot: 'trim', n: 6, near: 1 },
    {
      t: 'turned',
      at: [-3.15,0.45],
      layers: [[2.1,0.1],[2.24,0.2],[2.44,0.19],[2.56,0.06],[2.6500000000000004,0.02]],
      color: 'e9eef0',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.6,-0.9],
      layers: [[0,0.3],[0.45,0.28],[0.45,0.18],[1.75,0.15],[1.9,0.22]],
      color: 'e2dfd4',
      slot: 'trim',
      n: 6
    },
    { t: 'turned', at: [-3.6,-0.9], layers: [[0.55,0.2],[0.75,0.2]], color: '4d565c', slot: 'trim', n: 6, near: 1 },
    {
      t: 'turned',
      at: [-3.6,-0.9],
      layers: [[1.9,0.1],[2.04,0.2],[2.2399999999999998,0.19],[2.36,0.06],[2.45,0.02]],
      color: 'e9eef0',
      slot: 'trim',
      n: 6
    },
    { t: 'box', at: [-1.5,0,1.15], size: [0.42,0.55,0.42], color: 'e2dfd4', slot: 'trim' },
    {
      t: 'turned',
      at: [-1.5,1.15],
      layers: [[0.55,0.2],[0.72,0.28],[0.85,0.12]],
      color: '9a3b30',
      slot: 'trim',
      n: 8,
      near: 2
    },
    { t: 'rods', lines: [[[2.3,0,1.75],[2.3,7.6,1.75],0.045]], color: 'd9dcdd' },
    { t: 'box', at: [3.05,6.731999999999999,1.75], size: [1.4,0.868,0.03], color: 'a83a42', slot: 'trim' },
    { t: 'box', at: [3.05,7.351999999999999,1.75], size: [1.4,0.124,0.05], color: 'ecebe6', slot: 'trim', near: 1 },
    { t: 'box', at: [3.05,7.103999999999999,1.75], size: [1.4,0.124,0.05], color: 'ecebe6', slot: 'trim', near: 1 },
    { t: 'box', at: [3.05,6.856,1.75], size: [1.4,0.124,0.05], color: 'ecebe6', slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [2.6579999999999995,7.103999999999999,1.75],
      size: [0.616,0.496,0.07],
      color: '2c3a66',
      slot: 'trim',
      near: 1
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

// Our Lady of the Isles: A tall pale granite Madonna, crowned, with the child high on her right shoulder, looking west over South Uist.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'our_lady_of_the_isles',
  title: 'Our Lady of the Isles',
  anchor: [-7.36065341,57.34271203],
  heading: 90,
  description: 'A tall pale granite Madonna, crowned, with the child high on her right shoulder, looking west over South Uist.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_drywall', trim: 'stone_granite' },
  parts: [
    { t: 'box', at: [0,0,0], size: [2.2,0.22,2], color: 'b7b4aa', slot: 'trim' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0.2,
      h: 8.85,
      tall: 8.85,
      color: 'c9c6bc',
      detail: 3,
      shapes: [
        { skirt: [0,0], y: [0,4.6], low: [0.82,0.68], top: [0.52,0.45] },
        { limb: [[0,4.4,0,0.5],[0,5.4,0,0.53],[0,6.25,-0.02,0.66]], k: 0.15 },
        { ball: [0,6.35,-0.05], r: [0.76,0.52,0.5], k: 0.2 },
        { limb: [[0.62,6.35,0,0.23],[0.52,5.55,0.2,0.18],[-0.12,5.9,0.55,0.13]], k: 0.05 },
        { limb: [[-0.62,6.4,0,0.23],[-0.72,5.75,0.15,0.17],[-0.42,6.15,0.5,0.12]], k: 0.05 },
        { limb: [[0.16,6.6,0,0.25],[0.18,7.1,0.05,0.22]], k: 0.08 },
        { ball: [0.18,7.32,0.13], r: [0.27,0.36,0.3], k: 0.03 },
        { limb: [[0.18,7.5,-0.03,0.34],[0.14,6.95,-0.2,0.36],[0.05,6.5,-0.2,0.42]], k: 0.1 },
        { limb: [[0.18,7.3,0.42,0.045],[0.18,7.45,0.4,0.03]], k: 0.03 },
        { ball: [0.07,7.42,0.43], r: [0.07,0.035,0.06], cut: true, k: 0.03 },
        { ball: [0.29,7.42,0.43], r: [0.07,0.035,0.06], cut: true, k: 0.03 },
        { skirt: [0.18,0.04], y: [7.62,7.92], low: [0.27,0.27], top: [0.33,0.33], folds: 8, depth: 0.14, k: 0.01 },
        { limb: [[-0.42,6.25,0.3,0.24],[-0.46,7,0.22,0.27],[-0.46,7.95,0.12,0.23]], k: 0.03 },
        { ball: [-0.44,8.42,0.14], r: [0.25,0.31,0.26], k: 0.04 },
        { limb: [[-0.64,7.85,0.15,0.12],[-0.74,7.45,0.34,0.09],[-0.56,7.95,0.46,0.07],[-0.52,8.2,0.48,0.075]], k: 0.015 },
        { limb: [[-0.25,7.8,0.15,0.11],[-0.1,7.35,0.35,0.08],[-0.3,7.25,0.48,0.07]], k: 0.015 },
        { ball: [-0.44,8.53,0.08], r: [0.29,0.24,0.27], k: 0.02 },
        { limb: [[-0.44,8.42,0.39,0.035],[-0.44,8.34,0.42,0.045]], k: 0.02 },
        { ball: [-0.53,8.44,0.39], r: [0.05,0.03,0.05], cut: true, k: 0.02 },
        { ball: [-0.35,8.44,0.39], r: [0.05,0.03,0.05], cut: true, k: 0.02 },
        { limb: [[0.18,7.86,0.33999999999999997,0.06],[0.18,8.06,0.38,0.035]], k: 0.01 },
        {
          limb: [[0.46531351890853795,7.86,0.132715672504854,0.06],[0.5033553214296764,8.06,0.1450777621721679,0.035]],
          k: 0.01
        },
        {
          limb: [[0.35635356520220984,7.86,-0.20269202714648438,0.06],[0.3798673738958378,8.06,-0.23505096409934897,0.035]],
          k: 0.01
        },
        {
          limb: [[0.0036914104004719672,7.86,-0.2027247025612045,0.06],[-0.01981640154613179,8.06,-0.2350879962360318,0.035]],
          k: 0.01
        },
        {
          limb: [[-0.1053306948895601,7.86,0.13266280026979949,0.06],[-0.1433747875415015,8.06,0.14501784030577275,0.035]],
          k: 0.01
        },
        {
          skirt: [0,0],
          y: [1.45,1.55],
          low: [0.7657499999999999,0.6475],
          top: [0.7657499999999999,0.6475],
          color: 'a8a59c',
          k: 0
        },
        { skirt: [0,0], y: [2.95,3.0500000000000003], low: [0.66825,0.5725], top: [0.66825,0.5725], color: 'a8a59c', k: 0 },
        {
          skirt: [0,0],
          y: [4.45,4.55],
          low: [0.57075,0.49749999999999994],
          top: [0.57075,0.49749999999999994],
          color: 'a8a59c',
          k: 0
        }
      ]
    },
    { t: 'wall', path: [[-3.6,2.6],[-3.2,-3],[3.3,-3.1],[3.7,2.4]], thick: 0.45, h: 0.55, color: '8c8880', slot: 'base' }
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

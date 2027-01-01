// Peachoid: The Peachoid at Gaffney, South Carolina: a water tank shaped and painted like a ripe peach, shaded from yellow to red, with a cleft down one side, a stem and a large green leaf, on a single steel column.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peachoid',
  title: 'Peachoid',
  anchor: [-81.6859212,35.0953137],
  heading: 45,
  description: 'The Peachoid at Gaffney, South Carolina: a water tank shaped and painted like a ripe peach, shaded from yellow to red, with a cleft down one side, a stem and a large green leaf, on a single steel column.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e2842f', trim: 'd9d2bd', base: '9a968c' },
  mat: { wall: 'metal_painted', trim: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'trim',
      color: 'cfc6ae',
      layers: [[0,3.7],[0.7,3.3],[3.5,2.35],[7,2],[16.5,1.95],[19.2,2.7],[20.8,3.9]]
    },
    {
      t: 'sculpt',
      at: [0,0],
      y: 19.5,
      h: 21.4,
      color: 'e2842f',
      slot: 'wall',
      detail: 7,
      shapes: [
        { ball: [-1.3,10.7,0], r: [9.9,10.2,10.4], color: 'e2842f', k: 1.2 },
        { ball: [1.3,10.7,0], r: [9.9,10.2,10.4], color: 'e2842f', k: 1.2 },
        { ball: [0.75,10.25,0.6], r: [9.85,10,10.25], color: 'e18c38', k: 0.5 },
        { ball: [1.15,10,0.95], r: [9.7,9.85,10.1], color: 'e3943b', k: 0.5 },
        { ball: [1.55,9.75,1.3], r: [9.5,9.65,9.9], color: 'e59c3f', k: 0.5 },
        { ball: [2,9.5,1.7], r: [9.25,9.4,9.65], color: 'e7a444', k: 0.5 },
        { ball: [2.5,9.2,2.1], r: [8.9,9.05,9.35], color: 'e9ac4a', k: 0.5 },
        { ball: [3.05,8.899999999999999,2.6], r: [8.45,8.6,8.9], color: 'ebb452', k: 0.5 },
        { ball: [-1.55,11,0.2], r: [9.75,10.05,10.35], color: 'dc7a34', k: 0.5 },
        { ball: [-1.75,11.2,0.25], r: [9.65,9.95,10.25], color: 'd87032', k: 0.5 },
        { ball: [-1.95,11.399999999999999,0.3], r: [9.52,9.85,10.15], color: 'd36630', k: 0.5 },
        { ball: [-2.2,11.6,0.35], r: [9.35,9.72,10], color: 'cd5c2f', k: 0.5 },
        { ball: [-2.5,11.799999999999999,0.35], r: [9.12,9.55,9.8], color: 'c6522e', k: 0.5 },
        { ball: [-2.85,12,0.3], r: [8.83,9.33,9.55], color: 'be482e', k: 0.5 },
        { ball: [-3.25,12.2,0.2], r: [8.48,9.08,9.25], color: 'b53f2e', k: 0.5 },
        { ball: [1.6,11.6,-1], r: [9.5,9.65,9.85], color: 'dc7a34', k: 0.5 },
        { ball: [1.75,11.899999999999999,-1.35], r: [9.3,9.45,9.65], color: 'd46a31', k: 0.5 },
        { ball: [1.95,12.2,-1.7], r: [9.05,9.22,9.4], color: 'cb5a2f', k: 0.5 },
        { ball: [2.2,12.5,-2.1], r: [8.7,8.92,9.1], color: 'c14b2e', k: 0.5 },
        {
          limb: [[0,1.3036243689388414,5.500000000000001,0.25],[0,4.47669566559115,9.01067248717891,1.05]],
          cut: true,
          k: 0.9
        },
        {
          limb: [[0,4.47669566559115,9.01067248717891,1.05],[0,8.815917272313806,10.832885283134289,1.05]],
          cut: true,
          k: 0.9
        },
        {
          limb: [[0,8.815917272313806,10.832885283134289,1.05],[0,13.50818663936235,10.62518408917975,1.05]],
          cut: true,
          k: 0.9
        },
        {
          limb: [[0,13.50818663936235,10.62518408917975,1.05],[0,17.67424556509895,8.426488874308758,1.05]],
          cut: true,
          k: 0.9
        },
        {
          limb: [[0,17.67424556509895,8.426488874308758,1.05],[0,20.53343948934765,4.648800879147694,1.05]],
          cut: true,
          k: 0.9
        },
        {
          limb: [[0,20.53343948934765,4.648800879147694,1.05],[0,21.52356994531909,0.76732121118538,1.05]],
          cut: true,
          k: 0.9
        },
        { ball: [0,21.5,0], r: [2,1.3,2], cut: true, k: 1.2 },
        { ball: [0,0.55,0], r: [2,0.9,2], color: '2f7a52', k: 0.4 }
      ]
    },
    { t: 'rods', lines: [[[0,39,0],[0.3,41.2,0],0.55],[[0.3,41.2,0],[0.9,42.3,0],0.45]], color: '6a4a2a' },
    {
      t: 'sheet',
      color: '5d8a34',
      slot: 'wall2',
      faces: [
        [[0.6,40.4,0],[3,41.6,0.5],[3,41.52,2.6],[0.6,40.67,0.15]],
        [[3,41.6,0.5],[5.6,41.5,0.9],[5.6,41.31,3.6],[3,41.52,2.6]],
        [[5.6,41.5,0.9],[8,40.2,1.3],[8,40.09,3.6],[5.6,41.31,3.6]],
        [[8,40.2,1.3],[10.2,38.2,1.6],[10.2,38.25,3],[8,40.09,3.6]],
        [[10.2,38.2,1.6],[11.6,36,1.8],[11.6,36.29,1.85],[10.2,38.25,3]]
      ]
    },
    {
      t: 'sheet',
      color: '4c772b',
      slot: 'wall2',
      faces: [
        [[0.6,40.4,0],[3,41.6,0.5],[3,41.52,-1.6],[0.6,40.67,-0.15]],
        [[3,41.6,0.5],[5.6,41.5,0.9],[5.6,41.31,-1.8],[3,41.52,-1.6]],
        [[5.6,41.5,0.9],[8,40.2,1.3],[8,40.09,-1],[5.6,41.31,-1.8]],
        [[8,40.2,1.3],[10.2,38.2,1.6],[10.2,38.25,0.2],[8,40.09,-1]],
        [[10.2,38.2,1.6],[11.6,36,1.8],[11.6,36.29,1.75],[10.2,38.25,0.2]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[0.6,40.45,0],[3,41.66,0.5],0.09],
        [[3,41.66,0.5],[5.6,41.56,0.9],0.08],
        [[5.6,41.56,0.9],[8,40.26,1.3],0.06]
      ],
      color: '7a9a44',
      near: 2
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

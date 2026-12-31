// Maison de la Magie (Blois): The Maison de la Magie facing the château at Blois: a square-cut mansion of white stone and patterned red brick, five bays wide, with long iron balconies, a steep slate roof with round dormers, tall brick chimneys and golden dragon heads reaching out of its windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maison_de_la_magie_blois',
  title: 'Maison de la Magie (Blois)',
  anchor: [1.33311767,47.58643888],
  heading: 53.973,
  description: 'The Maison de la Magie facing the château at Blois: a square-cut mansion of white stone and patterned red brick, five bays wide, with long iron balconies, a steep slate roof with round dormers, tall brick chimneys and golden dragon heads reaching out of its windows.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [{"ring":[[12.97,6.51],[13.01,-6.89],[9.83,-6.97],[9.79,6.44]]}] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'dcd3c0', trim: 'e8e1d0', roof: '535a66', base: 'c9bfaa', glass: '2f3840', door: '6a2e28' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.65,-0.1,22.8,13.8,0] },
      h: 13.6,
      floors: [5,4.5,4.1],
      face: { style: 'georgian', bay: 4.4, w: 1.45, h: 0.7, sillAt: 0.1, lights: [2,4], surround: 'flat', frame: '6a3a2e' },
      faces: {
        "0": {
          style: 'georgian',
          n: 5,
          w: 1.45,
          h: 0.7,
          sillAt: 0.07,
          lights: [2,4],
          surround: 'flat',
          frame: '6a3a2e',
          edge: 0.9,
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.8, out: 0.1 },
      courses: true,
      quoins: 'e8e1d0',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 48, over: 0.3 }
    },
    {
      of: 'part:0',
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.4, h: 0.7, frame: '6a3a2e' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { near: 1, t: 'box', at: [-12.2,2.6,6.86], size: [0.8,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-12.2,7,6.86], size: [0.8,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-12.2,11.299999999999999,6.86], size: [0.8,3.2,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-7.8999999999999995,2.6,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-7.8999999999999995,7,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-7.8999999999999995,11.299999999999999,6.86], size: [1.5,3.2,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-3.6999999999999993,2.6,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-3.6999999999999993,7,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [-3.6999999999999993,11.299999999999999,6.86], size: [1.5,3.2,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [0.5000000000000018,2.6,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [0.5000000000000018,7,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [0.5000000000000018,11.299999999999999,6.86], size: [1.5,3.2,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [4.700000000000001,2.6,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [4.700000000000001,7,6.86], size: [1.5,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [4.700000000000001,11.299999999999999,6.86], size: [1.5,3.2,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [8.95,2.6,6.86], size: [0.8,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [8.95,7,6.86], size: [0.8,3.4,0.1], color: 'a8705c' },
    { near: 1, t: 'box', at: [8.95,11.299999999999999,6.86], size: [0.8,3.2,0.1], color: 'a8705c' },
    { t: 'door', mass: 0, edge: 0, x: 2.5999999999999996, w: 1.5, h: 3.5, y: 0.5, head: 'flat', color: '6a2e28' },
    { t: 'door', mass: 0, edge: 0, x: 6.75, w: 1.5, h: 3.5, y: 0.5, head: 'flat', color: '6a2e28' },
    { t: 'door', mass: 0, edge: 0, x: 10.9, w: 1.5, h: 3.5, y: 0.5, head: 'flat', color: '6a2e28' },
    { t: 'door', mass: 0, edge: 0, x: 15.05, w: 1.5, h: 3.5, y: 0.5, head: 'flat', color: '6a2e28' },
    { t: 'door', mass: 0, edge: 0, x: 19.2, w: 1.5, h: 3.5, y: 0.5, head: 'flat', color: '6a2e28' },
    { t: 'balcony', mass: 0, edge: 0, w: 21.8, depth: 0.9, y: 5.05, color: '4a4a4c' },
    { t: 'balcony', mass: 0, edge: 0, x: 2.5999999999999996, w: 2, depth: 0.5, y: 9.55, color: '4a4a4c' },
    { t: 'balcony', mass: 0, edge: 0, x: 6.75, w: 2, depth: 0.5, y: 9.55, color: '4a4a4c' },
    { t: 'balcony', mass: 0, edge: 0, x: 10.9, w: 2, depth: 0.5, y: 9.55, color: '4a4a4c' },
    { t: 'balcony', mass: 0, edge: 0, x: 15.05, w: 2, depth: 0.5, y: 9.55, color: '4a4a4c' },
    { t: 'balcony', mass: 0, edge: 0, x: 19.2, w: 2, depth: 0.5, y: 9.55, color: '4a4a4c' },
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.6, h: 2, in: 0.5, roof: 'round', color: 'ddd5c2', near: 1 },
    { t: 'front', mass: 0, edge: 0, x: 10.9, y: 13.6, w: 2.6, h: 3.6, thick: 0.5, shape: 'arch', finial: 'ball' },
    { t: 'box', at: [-2.1,15.2,7.06], size: [1.2,1.7,0.1], slot: 'glass' },
    {
      t: 'chimneys',
      at: [[-8.2,1.5,21,1.2,1.4],[-2.1,-1.5,21.6,1.2,1.4],[3.2,1.5,21.4,1.2,1.4]],
      pots: true,
      color: '9c4c38'
    },
    {
      t: 'sculpt',
      at: [-10.4,6.9],
      y: 11.2,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'sculpt',
      at: [-2.1,6.9],
      y: 11.4,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'sculpt',
      at: [6.2,6.9],
      y: 11.2,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'sculpt',
      at: [-6.25,6.9],
      y: 6.8,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'sculpt',
      at: [2.05,6.9],
      y: 6.8,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'sculpt',
      at: [-10.4,6.9],
      y: 6.6,
      h: 2.3,
      tall: 1.65,
      color: 'b7923c',
      shapes: [
        { limb: [[0,-0.2,0,0.34],[0,0.1,0.8,0.3],[0,0.7,1.3,0.24],[0,0.75,1.8,0.2]] },
        { ball: [0,0.72,2.05], r: [0.3,0.28,0.46] },
        { limb: [[0,0.62,2.2,0.18],[0,0.42,2.75,0.08]] },
        { limb: [[0.14,0.9,1.9,0.09],[0.34,1.45,1.55,0.02]] },
        { limb: [[-0.14,0.9,1.9,0.09],[-0.34,1.45,1.55,0.02]] }
      ],
      near: 1
    },
    {
      t: 'statue',
      at: [3.4,13],
      y: 0,
      h: 2.2,
      pedestal: [1.9,1.5],
      stone: 'ddd6c4',
      color: 'e6e1d4',
      pose: 'stand',
      wear: 'coat',
      arms: ["hip","out"]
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

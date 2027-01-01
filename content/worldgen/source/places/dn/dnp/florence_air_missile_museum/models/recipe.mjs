// Florence Air & Missile Museum: The Florence Air & Missile Museum as it was before it closed in 1997: retired aircraft standing on the grass in front of a plain metal hall, among them a Constellation, an RB-57A, a T-33, two helicopters and a missile.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'florence_air_missile_museum',
  title: 'Florence Air & Missile Museum',
  anchor: [-79.728,34.1968],
  heading: -1,
  description: 'The Florence Air & Missile Museum as it was before it closed in 1997: retired aircraft standing on the grass in front of a plain metal hall, among them a Constellation, an RB-57A, a T-33, two helicopters and a missile.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '93a0aa', roof: 'a5a9a8', trim: 'cfd2d0', base: '9b9a93', glass: '4b5a66' },
  mat: { wall: 'metal_painted', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0,-4,32,15] },
      h: 4.2,
      face: { style: 'modern', bay: 5.2, w: 1.7, h: 1.1, sillAt: 0.34, head: 'flat', lights: [2,1] },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 11, dir: 0, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 2.2, lights: [2,1] },
    { t: 'canopy', mass: 0, edge: 0, w: 4.4, depth: 2, y: 2.7 },
    {
      t: 'sign',
      mass: 0,
      edge: 0,
      u: 0.5,
      y: 3.05,
      text: 'AIR & MISSILE MUSEUM',
      h: 0.5,
      w: 11,
      color: 'f0efe8',
      board: '2f4a78'
    },
    {
      t: 'sculpt',
      at: [-16,20],
      deg: 24,
      y: 0,
      h: 3.5,
      color: 'b7bcc0',
      slot: 'paint',
      detail: 1.2,
      shapes: [
        { limb: [[0,1.75,5.6,0.12],[0,1.72,4.6,0.42],[0,1.75,3,0.58],[0,1.72,0.4,0.68],[0,1.72,-2.4,0.6],[0,1.8,-5.2,0.36]] },
        { limb: [[0.62,1.55,1.9,0.3],[0.6,1.6,-0.8,0.26]], mirror: true, k: 0.12 },
        { ball: [0,2.32,2.1], r: [0.38,0.4,1.75], color: '3c4a55', k: 0.02 },
        { box: [0,1.42,0.3], size: [11.2,0.2,2.1], round: 0.084, k: 0.05 },
        {
          limb: [[5.75,1.42,2.4,0.08],[5.75,1.42,1.4,0.34],[5.75,1.42,-0.9,0.34],[5.75,1.42,-2,0.06]],
          mirror: true,
          color: 'd8a52c',
          k: 0.02
        },
        { box: [0,2.85,-4.6], size: [0.16,1.5,1.5], round: 0.0672, k: 0.05 },
        { box: [0,2.15,-4.8], size: [4.2,0.13,1], round: 0.0546, k: 0.05 },
        { limb: [[1.1,1.4,-0.2,0.07],[1.1,0.36,-0.2,0.07]], k: 0.01, mirror: true },
        { limb: [[1.01,0.36,-0.2,0.36],[1.1900000000000002,0.36,-0.2,0.36]], k: 0.01, color: '2e2f31', mirror: true },
        { limb: [[0,1.4,4,0.07],[0,0.27,4,0.07]], k: 0.01, mirror: false },
        { limb: [[-0.09,0.27,4,0.27],[0.09,0.27,4,0.27]], k: 0.01, color: '2e2f31', mirror: false }
      ]
    },
    {
      t: 'sculpt',
      at: [12,22],
      deg: -18,
      y: 0,
      h: 4.9,
      color: '39465c',
      slot: 'paint',
      detail: 1.5,
      shapes: [
        { limb: [[0,2.1,9.6,0.2],[0,2.1,8.2,0.72],[0,2.1,5,0.95],[0,2.1,-2,0.92],[0,2.3,-9,0.34]] },
        { ball: [0,2.95,6], r: [0.55,0.45,1.2], color: '3c4a55', k: 0.02 },
        { box: [0,2.15,1.1], size: [19.4,0.3,4.4], round: 0.126, k: 0.05 },
        { limb: [[3.6,2.05,5,0.42],[3.6,2.05,3.4,0.62],[3.6,2.05,-1.4,0.55],[3.6,2.1,-2.8,0.38]], mirror: true, k: 0.1 },
        { box: [0,3.75,-7.9], size: [0.2,2.3,2.1], round: 0.084, k: 0.05 },
        { box: [0,2.6,-8], size: [8.2,0.18,1.7], round: 0.0756, k: 0.05 },
        { limb: [[2.4,2,0.6,0.07],[2.4,0.55,0.6,0.07]], k: 0.01, mirror: true },
        { limb: [[2.31,0.55,0.6,0.55],[2.4899999999999998,0.55,0.6,0.55]], k: 0.01, color: '2e2f31', mirror: true },
        { limb: [[0,1.6,6.6,0.07],[0,0.36,6.6,0.07]], k: 0.01, mirror: false },
        { limb: [[-0.09,0.36,6.6,0.36],[0.09,0.36,6.6,0.36]], k: 0.01, color: '2e2f31', mirror: false }
      ]
    },
    {
      t: 'sculpt',
      at: [0,46],
      deg: 90,
      y: 0,
      h: 7.6,
      color: 'dfe1de',
      slot: 'paint',
      detail: 2.4,
      shapes: [
        {
          limb: [[0,3.1,17.4,0.22],[0,3.2,15.4,1.05],[0,3.5,11,1.62],[0,3.6,2,1.72],[0,3.5,-6,1.5],[0,3.9,-12,0.95],[0,4.4,-16.4,0.3]]
        },
        { ball: [0,4.35,14], r: [0.95,0.55,0.8], color: '3c4a55', k: 0.03 },
        { limb: [[0,5.2,2.6,0.9],[0,6.1,1.6,0.95],[0,6.1,-0.4,0.8]], k: 0.2 },
        { ball: [0,1.9,0.4], r: [1.6,0.75,2.4], color: '9ea3a5', k: 0.06 },
        { box: [0,2.7,1.4], size: [37,0.42,4.2], round: 0.17639999999999997, k: 0.05, color: '9ea3a5' },
        {
          limb: [[5,2.75,4.9,0.55],[5,2.75,3.6,0.72],[5,2.75,0.4,0.55],[5,2.8,-1.8,0.16]],
          mirror: true,
          k: 0.06,
          color: '9ea3a5'
        },
        {
          limb: [[9.6,2.75,4.9,0.55],[9.6,2.75,3.6,0.72],[9.6,2.75,0.4,0.55],[9.6,2.8,-1.8,0.16]],
          mirror: true,
          k: 0.06,
          color: '9ea3a5'
        },
        { box: [5,2.75,5.35], size: [0.26,4.4,0.12], round: 0.05039999999999999, k: 0.05, color: '2f3135', mirror: true },
        { box: [9.6,2.75,5.35], size: [0.26,4.4,0.12], round: 0.05039999999999999, k: 0.05, color: '2f3135', mirror: true },
        { box: [0,4.55,-14.6], size: [15,0.24,2.2], round: 0.10079999999999999, k: 0.05 },
        { ball: [0,4.95,-14.9], r: [0.16,1.75,1.35], mirror: false, k: 0.03 },
        { ball: [7.2,4.95,-14.9], r: [0.16,1.75,1.35], mirror: true, k: 0.03 },
        { limb: [[5,2.6,0.8,0.07],[5,0.62,0.8,0.07]], k: 0.01, mirror: true },
        { limb: [[4.91,0.62,0.8,0.62],[5.09,0.62,0.8,0.62]], k: 0.01, color: '2e2f31', mirror: true },
        { limb: [[0,2.2,12.6,0.07],[0,0.42,12.6,0.07]], k: 0.01, mirror: false },
        { limb: [[-0.09,0.42,12.6,0.42],[0.09,0.42,12.6,0.42]], k: 0.01, color: '2e2f31', mirror: false }
      ]
    },
    {
      t: 'sculpt',
      at: [32,22],
      deg: -32,
      y: 0,
      h: 4.6,
      color: '6f5f38',
      slot: 'paint',
      detail: 1.3,
      shapes: [
        { limb: [[0,1.9,6.9,0.45],[0,1.85,5.6,0.95],[0,1.75,2.4,1.02],[0,2,-1.6,0.92],[0,2.75,-4.8,0.72],[0,3.35,-6.9,0.5]] },
        { ball: [0,2.35,6.3], r: [0.8,0.6,0.7], color: '3c4a55', k: 0.03 },
        { limb: [[0,2.7,4.6,0.55],[0,3.55,4.5,0.22]], k: 0.1 },
        { limb: [[0,3.6,-6.6,0.5],[0,4.35,-6.6,0.22]], k: 0.1 },
        { box: [2,3.1,-6.6], size: [0.14,1.7,1.2], round: 0.058800000000000005, k: 0.05, mirror: true },
        { box: [0,3,-6.5], size: [4.1,0.12,0.9], round: 0.05039999999999999, k: 0.05 },
        { box: [0,3.68,4.5], size: [0.42,0.07,12.6], round: 0.029400000000000003, k: 0.05, color: '3b3a36' },
        { box: [0,4.5,-6.6], size: [12.6,0.07,0.42], round: 0.029400000000000003, k: 0.05, color: '3b3a36' },
        { limb: [[0.6,1.5,-1,0.09],[1.75,1.15,-1.2,0.07]], mirror: true, k: 0.02 },
        { limb: [[1.75,1.3,-1.2,0.07],[1.75,0.42,-1.2,0.07]], k: 0.01, mirror: true },
        { limb: [[1.66,0.42,-1.2,0.42],[1.84,0.42,-1.2,0.42]], k: 0.01, color: '2e2f31', mirror: true },
        { limb: [[0,1.1,4.9,0.07],[0,0.36,4.9,0.07]], k: 0.01, mirror: false },
        { limb: [[-0.09,0.36,4.9,0.36],[0.09,0.36,4.9,0.36]], k: 0.01, color: '2e2f31', mirror: false }
      ]
    },
    {
      t: 'sculpt',
      at: [-36,24],
      deg: 40,
      y: 0,
      h: 4.9,
      color: '5c5848',
      slot: 'paint',
      detail: 1.3,
      shapes: [
        { limb: [[0,1.5,4.6,0.7],[0,1.65,3.2,1.15],[0,1.75,0,1.12],[0,2,-3,0.72],[0,2.4,-8,0.32]] },
        { ball: [0,3.05,2.8], r: [0.82,0.8,1.1], color: '3c4a55', k: 0.04 },
        { limb: [[0,3,0.8,0.8],[0,3.7,0.2,0.45],[0,4.45,0.1,0.16]], k: 0.15 },
        { limb: [[0,2.4,-7.8,0.3],[0,4.1,-8.9,0.14]], k: 0.08 },
        { box: [0,4.62,0.1], size: [0.42,0.08,16.4], round: 0.0336, k: 0.05, color: '3b3a36' },
        { box: [0,4.62,0.1], size: [16.4,0.08,0.42], round: 0.0336, k: 0.05, color: '3b3a36' },
        { box: [0.28,4,-8.9], size: [0.07,2.8,0.2], round: 0.029400000000000003, k: 0.05, color: '3b3a36' },
        { limb: [[0.7,1.5,2,0.09],[1.7,1.15,2,0.07]], mirror: true, k: 0.02 },
        { limb: [[1.7,1.3,2,0.07],[1.7,0.42,2,0.07]], k: 0.01, mirror: true },
        { limb: [[1.6099999999999999,0.42,2,0.42],[1.79,0.42,2,0.42]], k: 0.01, color: '2e2f31', mirror: true },
        { limb: [[0,1.6,-6.6,0.07],[0,0.24,-6.6,0.07]], k: 0.01, mirror: false },
        { limb: [[-0.09,0.24,-6.6,0.24],[0.09,0.24,-6.6,0.24]], k: 0.01, color: '2e2f31', mirror: false }
      ]
    },
    {
      t: 'turned',
      slot: 'paint',
      color: 'e4e3dc',
      at: [22,6],
      n: 14,
      layers: [[0.9,0.42],[9.6,0.42],[11.2,0.26],[12.4,0.03]]
    },
    {
      t: 'boxes',
      slot: 'paint',
      color: 'b23b30',
      at: [[22,1,6,2.1,1.5,0.07,45],[22,1,6,2.1,1.5,0.07,-45],[22,6.6,6,1.5,0.8,0.06,45],[22,6.6,6,1.5,0.8,0.06,-45]]
    },
    { t: 'boxes', slot: 'base', color: '8b8d8c', at: [[22,0,6,2.4,0.3,2.4,0],[22,0.3,6,0.7,0.6,0.7,0]] }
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

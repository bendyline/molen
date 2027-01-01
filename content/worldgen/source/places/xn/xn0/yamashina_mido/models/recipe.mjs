// Yamashina Mido: All that shows of the Yamashina Honganji temple fortress here: the tall inscribed stone post and the roofed history board by the street, with a length of the grassy, wooded earth rampart behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yamashina_mido',
  title: 'Yamashina Mido',
  anchor: [135.8122522,34.98442164],
  heading: 2,
  description: 'All that shows of the Yamashina Honganji temple fortress here: the tall inscribed stone post and the roofed history board by the street, with a length of the grassy, wooded earth rampart behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8a49a', base: '6b7446', roof: '45474a' },
  mat: { wall: 'stone_granite', base: 'stone_sandstone_raw', roof: 'metal_painted' },
  masses: [],
  parts: [
    { t: 'box', at: [-1.5,0,0], size: [0.75,0.2,0.75], color: '8f8b80' },
    { t: 'box', at: [-1.5,0.2,0], size: [0.42,2.45,0.42], color: 'bab6aa' },
    {
      t: 'boxes',
      color: '3c3a36',
      at: [[-1.5,2.3,0.225,0.2,0.16,0.02,0],[-1.5,2.0599999999999996,0.225,0.16,0.16,0.02,0],[-1.5,1.8199999999999998,0.225,0.2,0.16,0.02,0],[-1.5,1.5799999999999998,0.225,0.16,0.16,0.02,0],[-1.5,1.3399999999999999,0.225,0.2,0.16,0.02,0],[-1.5,1.0999999999999999,0.225,0.16,0.16,0.02,0],[-1.5,0.8599999999999999,0.225,0.2,0.16,0.02,0],[-1.5,0.6199999999999999,0.225,0.16,0.16,0.02,0]]
    },
    {
      t: 'boxes',
      color: '4a3b2e',
      at: [[-0.6,0,-0.1,0.14,2.5,0.14,0],[1.7,0,-0.1,0.14,2.5,0.14,0],[0.55,0.95,-0.1,2.3,1.4,0.08,0]]
    },
    { t: 'box', at: [0.55,1.05,-0.02], size: [2.05,1.18,0.05], color: 'e2e0d6' },
    { t: 'boxes', color: 'a65a3c', near: 2, at: [[1.05,1.3,0.02,0.5,0.45,0.02,0],[1.2,1.7,0.02,0.22,0.35,0.02,0]] },
    {
      t: 'boxes',
      color: '55585a',
      near: 2,
      at: [[0.05,1.2,0.02,0.9,0.04,0.02,0],[0.05,1.3399999999999999,0.02,0.9,0.04,0.02,0],[0.05,1.48,0.02,0.9,0.04,0.02,0],[0.05,1.62,0.02,0.9,0.04,0.02,0],[0.05,1.76,0.02,0.9,0.04,0.02,0],[0.05,1.9,0.02,0.9,0.04,0.02,0],[0.05,2.04,0.02,0.9,0.04,0.02,0]]
    },
    { t: 'box', at: [0.55,2.45,-0.05], size: [2.8,0.16,0.8], color: '45474a' },
    {
      t: 'sculpt',
      at: [0.6,-1],
      y: 0,
      h: 1.3,
      color: '45603a',
      detail: 0.6,
      shapes: [
        { ball: [-1.1,0.55,0], r: [0.7,0.65,0.5] },
        { ball: [0,0.6,-0.1], r: [0.8,0.7,0.55] },
        { ball: [1.1,0.5,0], r: [0.7,0.55,0.5] }
      ]
    },
    {
      t: 'rock',
      at: [8,-10],
      w: 13,
      d: 8,
      h: 3.2,
      shape: [[0,1],[0.35,0.84],[0.7,0.58],[1,0.26]],
      rough: 0.09,
      seed: 3,
      color: '56663a',
      top: '526b39'
    },
    {
      t: 'rock',
      at: [16.5,-11],
      w: 14,
      d: 9,
      h: 3.9,
      shape: [[0,1],[0.35,0.84],[0.7,0.58],[1,0.26]],
      rough: 0.09,
      seed: 8,
      color: '56663a',
      top: '526b39'
    },
    {
      t: 'rock',
      at: [25.5,-10],
      w: 12,
      d: 8,
      h: 3,
      shape: [[0,1],[0.35,0.84],[0.7,0.58],[1,0.26]],
      rough: 0.09,
      seed: 5,
      color: '56663a',
      top: '526b39'
    },
    {
      t: 'sculpt',
      at: [16.5,-11],
      y: 2.2,
      h: 4.6,
      color: '3f5a32',
      shapes: [
        { ball: [-13,0.77,-2.0999999999999996], r: [1.1,0.935,1.1] },
        { ball: [-11.78,1.5279999999999998,0.7], r: [1.54,1.309,1.54] },
        { ball: [-10.56,2.286,-1.4], r: [1.98,1.683,1.98] },
        { ball: [-9.34,2.274,1.4], r: [1.32,1.122,1.32] },
        { ball: [-8.120000000000001,1.232,-0.7], r: [1.7600000000000002,1.4960000000000002,1.7600000000000002] },
        { ball: [-6.9,1.22,2.0999999999999996], r: [1.1,0.935,1.1] },
        { ball: [-5.68,1.9779999999999998,0], r: [1.54,1.309,1.54] },
        { ball: [-4.460000000000001,2.7359999999999998,-2.0999999999999996], r: [1.98,1.683,1.98] },
        { ball: [-3.24,0.9239999999999999,0.7], r: [1.32,1.122,1.32] },
        { ball: [-2.0199999999999996,1.682,-1.4], r: [1.7600000000000002,1.4960000000000002,1.7600000000000002] },
        { ball: [-0.8000000000000007,1.67,1.4], r: [1.1,0.935,1.1] },
        { ball: [0.41999999999999993,2.428,-0.7], r: [1.54,1.309,1.54] },
        { ball: [1.6400000000000006,1.386,2.0999999999999996], r: [1.98,1.683,1.98] },
        { ball: [2.8599999999999994,1.3739999999999999,0], r: [1.32,1.122,1.32] },
        {
          ball: [4.079999999999998,2.132,-2.0999999999999996],
          r: [1.7600000000000002,1.4960000000000002,1.7600000000000002]
        },
        { ball: [5.300000000000001,2.12,0.7], r: [1.1,0.935,1.1] },
        { ball: [6.52,1.0779999999999998,-1.4], r: [1.54,1.309,1.54] },
        { ball: [7.739999999999998,1.8359999999999999,1.4], r: [1.98,1.683,1.98] },
        { ball: [8.96,1.8239999999999998,-0.7], r: [1.32,1.122,1.32] },
        { ball: [10.18,2.582,2.0999999999999996], r: [1.7600000000000002,1.4960000000000002,1.7600000000000002] },
        { ball: [11.399999999999999,0.77,0], r: [1.1,0.935,1.1] },
        { ball: [12.620000000000001,1.5279999999999998,-2.0999999999999996], r: [1.54,1.309,1.54] }
      ]
    }
  ],
  bury: 1.17
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

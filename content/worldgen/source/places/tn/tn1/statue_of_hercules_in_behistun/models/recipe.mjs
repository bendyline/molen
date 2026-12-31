// Statue of Hercules in Behistun: The rock carving of Herakles at Behistun: a bearded man lies on a ledge about four meters up a cliff of pale limestone, propped on one elbow with a bowl in his hand; a knotted club stands behind his feet and a tablet with a small gable is cut into the rock behind him.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_hercules_in_behistun',
  title: 'Statue of Hercules in Behistun',
  anchor: [47.4366149,34.3902558],
  heading: 0,
  description: 'The rock carving of Herakles at Behistun: a bearded man lies on a ledge about four meters up a cliff of pale limestone, propped on one elbow with a bowl in his hand; a knotted club stands behind his feet and a tablet with a small gable is cut into the rock behind him.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b59c77', trim: 'cdb995', base: 'b59c77', roof: 'bda57f' },
  mat: { base: 'stone_limestone_raw', wall: 'stone_limestone_raw', trim: 'stone_limestone_raw' },
  masses: [],
  parts: [
    {
      t: 'crag',
      ring: [[-3.7,0.55],[-2.2,1.05],[-0.4,0.85],[1.3,1.05],[2.35,0.5],[2.6,-1.2],[1.6,-3.2],[-1.5,-3.8],[-4.2,-2.6]],
      h: 3.96,
      shape: [1.12,1.06,1,0.98,0.95,0.9],
      rough: 0.2,
      beds: 0.25,
      bed: 1.5,
      seed: 5,
      detail: 0.36,
      color: 'b59c77',
      stain: '94805f'
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 1,
      tall: 1,
      y: 3.65,
      shapes: [
        { box: [-0.1,0.13,0], size: [2.2,0.26,1], round: 0.1 },
        { ball: [0.75,0.2,0.2], r: [0.35,0.14,0.32], k: 0.1 },
        { ball: [-0.9,0.1,0.3], r: [0.45,0.16,0.3], k: 0.1 }
      ],
      color: 'bda57f',
      slot: 'base',
      detail: 0.16
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 1,
      tall: 1,
      y: 3.88,
      shapes: [
        { box: [-0.35,0.42,-0.84], size: [2.3,1.1,0.9], round: 0.12 },
        { ball: [-0.6,1,-0.85], r: [0.95,0.5,0.5], k: 0.1, turn: [0,0,-14] },
        { ball: [0.75,0.42,-0.62], r: [0.36,0.42,0.4], k: 0.05 },
        { ball: [-1.2,0.3,-0.35], r: [0.25,0.62,0.3], k: 0.12, turn: [0,0,-12] },
        { ball: [0.88,0.12,-0.2], r: [0.24,0.26,0.4], k: 0.05 },
        { ball: [-0.29,0.42,-0.36], r: [0.1,0.17,0.06], cut: true, k: 0.03 },
        { limb: [[-0.58,0.52,-0.37,0.03],[-0.5,0.32,-0.36,0.045],[-0.32,0.2,-0.36,0.04]], k: 0.03 }
      ],
      color: 'bda57f',
      slot: 'base',
      detail: 0.6
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'bda57f',
      at: [[0.12,3.9,-0.37,0.54,0.55,0.14],[0.12,4.45,-0.35,0.64,0.035,0.18]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bda57f',
      faces: [
        [[-0.19,4.484999999999999,-0.275],[0.43,4.484999999999999,-0.275],[0.12,4.59,-0.275]],
        [[-0.19,4.484999999999999,-0.275],[0.12,4.59,-0.275],[0.12,4.59,-0.6],[-0.19,4.484999999999999,-0.6]],
        [[0.12,4.59,-0.275],[0.43,4.484999999999999,-0.275],[0.43,4.484999999999999,-0.6],[0.12,4.59,-0.6]]
      ]
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 1,
      tall: 1,
      y: 3.9,
      shapes: [
        { limb: [[-0.1,0.19,0.01,0.145],[0.06,0.24,0.03,0.13],[0.22,0.32,0.03,0.16],[0.32,0.34,0.02,0.16]] },
        { limb: [[0.08,0.37,-0.02,0.08],[0.3,0.41,0,0.095],[0.51,0.36,0.02,0.092]] },
        { limb: [[0.3,0.42,0.02,0.075],[0.31,0.52,0.05,0.062]] },
        { ball: [0.2,0.38,0.13], r: [0.085,0.06,0.05], k: 0.02 },
        { ball: [0.36,0.38,0.13], r: [0.08,0.06,0.05], k: 0.02 },
        { limb: [[0.09,0.37,-0.01,0.068],[-0.09,0.32,-0.07,0.06],[-0.25,0.29,0.05,0.048]], k: 0.012 },
        { ball: [-0.31,0.275,0.085], r: [0.065,0.032,0.045], k: 0.01 },
        { limb: [[0.52,0.34,0.03,0.084],[0.6,0.12,0.13,0.07],[0.43,0.2,0.25,0.054]], k: 0.012 },
        { ball: [0.35,0.25,0.265], r: [0.05,0.05,0.045], k: 0.01 },
        { ball: [0.33,0.315,0.262], r: [0.075,0.035,0.065], k: 0.004 },
        { limb: [[-0.1,0.22,-0.02,0.14],[-0.38,0.18,0,0.105],[-0.6,0.07,0.02,0.06]], k: 0.015 },
        { limb: [[-0.6,0.05,0.02,0.045],[-0.72,0.045,0.12,0.035]], k: 0.01 },
        { limb: [[0.03,0.1,0.09,0.115],[-0.35,0.075,0.18,0.082],[-0.5,0.045,0.1,0.05]], k: 0.008 }
      ],
      color: 'cdb995',
      slot: 'trim',
      detail: 1.15
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 1,
      tall: 1,
      y: 3.9,
      shapes: [
        { limb: [[0.3,0.44,0.02,0.07],[0.31,0.52,0.05,0.062]] },
        { ball: [0.31,0.6,0.06], r: [0.082,0.1,0.095], k: 0.01 },
        { ball: [0.31,0.525,0.1], r: [0.07,0.062,0.07], k: 0.012 },
        { ball: [0.31,0.632,0.045], r: [0.092,0.085,0.098], k: 0.002 },
        { limb: [[0.262,0.622,0.142,0.012],[0.31,0.627,0.155,0.012],[0.358,0.622,0.142,0.012]], k: 0.006 },
        { ball: [0.28,0.601,0.163], r: [0.018,0.012,0.014], cut: true, k: 0.006 },
        { ball: [0.34,0.601,0.163], r: [0.018,0.012,0.014], cut: true, k: 0.006 },
        { limb: [[0.31,0.617,0.155,0.01],[0.31,0.572,0.172,0.015]], k: 0.005 },
        { limb: [[0.285,0.543,0.166,0.008],[0.31,0.546,0.172,0.009],[0.335,0.543,0.166,0.008]], k: 0.003 },
        { ball: [0.217,0.59,0.05], r: [0.014,0.032,0.022], k: 0.004 },
        { ball: [0.403,0.59,0.05], r: [0.014,0.032,0.022], k: 0.004 }
      ],
      color: 'cdb995',
      slot: 'trim',
      detail: 0.6
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 1,
      tall: 1,
      y: 3.9,
      shapes: [
        { box: [-0.08,0.02,0.06], size: [1.36,0.07,0.5], round: 0.03, k: 0.01 },
        { ball: [0.56,0.05,0.22], r: [0.1,0.06,0.07], k: 0.02 },
        { limb: [[-0.7,0.03,-0.12,0.1],[-0.715,0.2,-0.13,0.078],[-0.74,0.44,-0.14,0.045]], k: 0.01 },
        { ball: [-0.65,0.1,-0.07], r: 0.026, k: 0.012 },
        { ball: [-0.74,0.16,-0.07], r: 0.026, k: 0.012 },
        { ball: [-0.67,0.22,-0.07], r: 0.026, k: 0.012 },
        { ball: [-0.76,0.28,-0.07], r: 0.026, k: 0.012 },
        { ball: [-0.69,0.33,-0.07], r: 0.026, k: 0.012 },
        { ball: [-0.75,0.38,-0.07], r: 0.026, k: 0.012 }
      ],
      color: 'cdb995',
      slot: 'trim',
      detail: 0.35
    },
    {
      t: 'crag',
      ring: [[-4.4,0.4],[-3,0.95],[-1.7,0.55],[-1.05,-0.15],[-0.9,-1.2],[-1.4,-3.2],[-4.6,-2.7]],
      h: 7.2,
      shape: [1.1,1.06,1.03,1,0.98,0.9,0.7,0.42],
      lean: [0.35,-1.1],
      rough: 0.25,
      beds: 0.25,
      bed: 1.2,
      seed: 11,
      detail: 0.32,
      color: 'b59c77',
      stain: '94805f'
    },
    {
      t: 'crag',
      ring: [[-2,-0.85],[1.3,-0.8],[1.9,-2],[0.9,-3.2],[-2.2,-3.5]],
      h: 6.4,
      shape: [1.02,1.02,1.02,1,0.96,0.8,0.45],
      lean: [-0.8,-0.7],
      rough: 0.25,
      beds: 0.2,
      bed: 1,
      seed: 3,
      detail: 0.22,
      color: 'b59c77',
      stain: '94805f'
    },
    {
      t: 'crag',
      ring: [[1.15,0.45],[2.2,0.35],[2.8,-1.2],[1.7,-2.4],[0.95,-0.9]],
      h: 5.1,
      shape: [1.08,1.04,1,1,0.92,0.6],
      lean: [-0.1,-0.4],
      rough: 0.25,
      seed: 8,
      detail: 0.2,
      color: 'b59c77',
      stain: '94805f'
    },
    {
      t: 'crag',
      at: [-1.2,2.3],
      w: 1.8,
      d: 0.9,
      deg: 8,
      h: 0.55,
      shape: [1,1,0.94],
      rough: 0.15,
      seed: 20,
      detail: 0.05,
      near: 1,
      color: 'bda57f'
    },
    {
      t: 'crag',
      at: [0.5,2.6],
      w: 1.7,
      d: 0.8,
      deg: -6,
      h: 0.5,
      shape: [1,1,0.94],
      rough: 0.15,
      seed: 21,
      detail: 0.05,
      near: 1,
      color: 'bda57f'
    },
    {
      t: 'crag',
      at: [-0.9,3.3],
      w: 2.2,
      d: 0.9,
      deg: 4,
      h: 0.35,
      shape: [1,1,0.94],
      rough: 0.15,
      seed: 22,
      detail: 0.05,
      near: 1,
      color: 'bda57f'
    },
    {
      t: 'crag',
      at: [1.9,2],
      w: 1.3,
      d: 0.9,
      deg: 20,
      h: 0.8,
      shape: [1,1,0.85,0.5],
      rough: 0.15,
      seed: 23,
      detail: 0.05,
      near: 1,
      color: 'bda57f'
    },
    {
      t: 'crag',
      at: [-2.9,2],
      w: 1.3,
      d: 1.1,
      deg: 30,
      h: 1,
      shape: [1,1,0.85,0.5],
      rough: 0.15,
      seed: 24,
      detail: 0.05,
      near: 1,
      color: 'bda57f'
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

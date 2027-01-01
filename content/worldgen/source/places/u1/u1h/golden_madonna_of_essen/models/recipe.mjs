// Golden Madonna of Essen: The Golden Madonna of Essen Minster, a gilded wooden figure of about 980 and 74 cm high: the seated Virgin with large enamel eyes holds an orb, the child with a book on her lap, on a stone plinth.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'golden_madonna_of_essen',
  title: 'Golden Madonna of Essen',
  anchor: [7.0136111,51.4558333],
  heading: 0,
  description: 'The Golden Madonna of Essen Minster, a gilded wooden figure of about 980 and 74 cm high: the seated Virgin with large enamel eyes holds an orb, the child with a book on her lap, on a stone plinth.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: '4a463f', trim: '5a554c', wall: '5a554c', roof: '4a463f' },
  mat: { trim: 'stone_granite' },
  parts: [
    { t: 'box', at: [0,0,0], size: [0.82,0.1,0.72], color: '4a463f', slot: 'trim' },
    { t: 'box', at: [0,0.1,0], size: [0.66,0.96,0.56], color: '625c52', slot: 'trim' },
    { t: 'box', at: [0,1.06,0], size: [0.86,0.1,0.74], color: '34312d', slot: 'trim' },
    { t: 'sign', at: [0,0.29], y: 0.68, text: 'ALLES\nWAS ER', h: 0.075, color: 'cfc8b8', w: 0.56 },
    { t: 'box', at: [0,1.16,0], size: [0.5,0.05,0.42], color: '24221f', slot: 'trim' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 1.21,
      h: 0.74,
      tall: 0.97,
      shapes: [
        { box: [0,0.03,0.02], size: [0.44,0.06,0.34], k: 0.006, round: 0.008, color: 'a87a26' },
        { box: [0,0.21,-0.08], size: [0.36,0.34,0.18], k: 0.01, round: 0.008, color: 'a87a26' },
        { limb: [[-0.09,0.4,-0.06,0.085],[-0.1,0.4,0.12,0.06]], k: 0.04, color: 'c99a32', mirror: true },
        {
          skirt: [0,0.07],
          y: [0.07,0.42],
          low: [0.17,0.115],
          top: [0.165,0.11],
          folds: 13,
          depth: 0.09,
          k: 0.025,
          color: 'c99a32'
        },
        { ball: [0.06,0.07,0.19], r: [0.045,0.025,0.05], k: 0.01, color: 'a87a26', mirror: true },
        { limb: [[0,0.42,-0.06,0.11],[0,0.58,-0.07,0.1],[0.005,0.68,-0.06,0.075]], k: 0.035, color: 'c99a32' },
        { limb: [[-0.11,0.69,-0.065,0.048],[0.11,0.69,-0.065,0.048]], k: 0.04, color: 'c99a32' },
        { limb: [[0,0.72,-0.05,0.036],[0.01,0.77,-0.035,0.033]], k: 0.01, color: 'd9ac45' },
        { ball: [0.018,0.842,-0.018], r: [0.07,0.092,0.072], k: 0.008, color: 'd9ac45', turn: [8,8,-9] },
        { ball: [0.01,0.87,-0.042], r: [0.088,0.09,0.075], k: 0.008, color: 'a87a26' },
        { limb: [[-0.065,0.85,-0.04,0.032],[-0.09,0.74,-0.06,0.035],[-0.12,0.66,-0.06,0.028]], k: 0.01, color: 'a87a26' },
        { limb: [[0.085,0.85,-0.045,0.028],[0.1,0.75,-0.07,0.03]], k: 0.01, color: 'a87a26' },
        { ball: [-0.01,0.852,0.052], r: 0.014, k: 0.001, color: 'e8e4d8' },
        { ball: [0.047,0.845,0.047], r: 0.014, k: 0.001, color: 'e8e4d8' },
        { ball: [-0.009,0.852,0.064], r: 0.007, k: 0.001, color: '3a3050' },
        { ball: [0.046,0.845,0.059], r: 0.007, k: 0.001, color: '3a3050' },
        { limb: [[-0.125,0.68,-0.05,0.042],[-0.17,0.53,0,0.036],[-0.075,0.6,0.09,0.022]], k: 0.012, color: 'c99a32' },
        { ball: [-0.055,0.615,0.1], r: 0.022, k: 0.006, color: 'd9ac45' },
        { ball: [-0.045,0.65,0.108], r: 0.033, k: 0.004, color: 'd9ac45' },
        { limb: [[0.125,0.68,-0.05,0.042],[0.19,0.54,0.02,0.036],[0.16,0.54,0.13,0.022]], k: 0.012, color: 'c99a32' },
        { limb: [[0.11,0.48,0.06,0.055],[0.11,0.59,0.07,0.048]], k: 0.012, color: 'd9ac45' },
        { ball: [0.1,0.665,0.08], r: [0.046,0.055,0.048], k: 0.006, color: 'd9ac45' },
        { ball: [0.1,0.7,0.072], r: [0.052,0.035,0.05], k: 0.006, color: 'a87a26' },
        { limb: [[0.1,0.47,0.08,0.035],[-0.01,0.48,0.15,0.028],[-0.04,0.39,0.17,0.018]], k: 0.01, color: 'd9ac45' },
        { box: [0.055,0.55,0.15], size: [0.075,0.09,0.028], k: 0.004, round: 0.008, color: 'a87a26', turn: [-15,-10,12] }
      ],
      color: 'c99a32',
      detail: 3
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

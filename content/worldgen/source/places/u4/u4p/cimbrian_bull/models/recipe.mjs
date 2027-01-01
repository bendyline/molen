// Cimbrian Bull: Bronze bull of 1937 in Aalborg, green with patina: a charging bull with a high shoulder hump, lowered head and raised tail on a tall block of dressed granite.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cimbrian_bull',
  title: 'Cimbrian Bull',
  anchor: [9.91638,57.0496731],
  heading: -5,
  description: 'Bronze bull of 1937 in Aalborg, green with patina: a charging bull with a high shoulder hump, lowered head and raised tail on a tall block of dressed granite.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5f9a84', trim: '8d8a83', base: '85827b', roof: '5f9a84' },
  mat: { wall: 'metal_copper', base: 'stone_granite', trim: 'stone_granite' },
  ground: false,
  masses: [],
  parts: [
    { t: 'boxes', slot: 'base', at: [[0,0,0,4.8,0.3,2.9,0],[0,0.3,0,4.3,0.2,2.4,0]] },
    { t: 'boxes', slot: 'trim', at: [[0,0.5,0,3.4,2.5,1.7,0],[0,3,0,3.5,0.18,1.8,0]] },
    {
      t: 'rods',
      near: 2,
      color: '6c6a64',
      lines: [
        [[-1.72,1.12,0.86],[1.72,1.12,0.86],0.015],
        [[-1.72,1.12,-0.86],[1.72,1.12,-0.86],0.015],
        [[-1.72,1.75,0.86],[1.72,1.75,0.86],0.015],
        [[-1.72,1.75,-0.86],[1.72,1.75,-0.86],0.015],
        [[-1.72,2.37,0.86],[1.72,2.37,0.86],0.015],
        [[-1.72,2.37,-0.86],[1.72,2.37,-0.86],0.015]
      ]
    },
    {
      t: 'sculpt',
      at: [0.1,0],
      y: 3.18,
      h: 2.05,
      tall: 2.05,
      shapes: [
        { ball: [0,1.22,0.35], r: [0.46,0.55,0.55], k: 0.1 },
        { ball: [0,1.6,0.3], r: [0.3,0.34,0.45], k: 0.18 },
        { limb: [[0,1.3,0.2,0.42],[0,1.22,-0.45,0.33],[0,1.3,-0.85,0.36]], k: 0.12 },
        { ball: [0.2,1.32,-0.88], r: [0.24,0.32,0.34], k: 0.08, mirror: true },
        { limb: [[0,1.45,0.62,0.36],[0,1.08,1.05,0.25],[0,0.82,1.28,0.2]], k: 0.1 },
        { ball: [0,0.8,1.34], r: [0.2,0.22,0.22], k: 0.05 },
        { limb: [[0,0.78,1.42,0.16],[0,0.48,1.5,0.1]], k: 0.06 },
        { limb: [[0,1,0.9,0.12],[0,0.6,0.95,0.06]], k: 0.08 },
        {
          limb: [[0.14,0.94,1.3,0.065],[0.36,0.97,1.36,0.047],[0.43,1.11,1.48,0.02]],
          k: 0.012,
          color: 'a9b7a4',
          mirror: true
        },
        { limb: [[0.17,0.86,1.22,0.05],[0.33,0.83,1.17,0.02]], k: 0.012, mirror: true },
        { ball: [0.1,0.83,1.5], r: 0.035, k: 0.01, color: '4a7f6b', mirror: true },
        { ball: [0.055,0.44,1.57], r: 0.03, k: 0.006, color: '35594c', mirror: true },
        { limb: [[0.3,1.05,0.55,0.19],[0.38,0.6,0.78,0.095],[0.38,0.14,0.82,0.075],[0.39,0.05,0.9,0.09]], k: 0.05 },
        { limb: [[-0.28,1.05,0.4,0.19],[-0.33,0.6,0.4,0.095],[-0.34,0.14,0.5,0.075],[-0.35,0.05,0.58,0.09]], k: 0.05 },
        {
          limb: [[0.27,1.2,-0.85,0.22],[0.34,0.72,-0.68,0.11],[0.34,0.5,-0.98,0.072],[0.34,0.1,-1,0.065],[0.34,0.05,-0.92,0.085]],
          k: 0.04
        },
        {
          limb: [[-0.27,1.2,-0.85,0.22],[-0.34,0.72,-0.85,0.11],[-0.34,0.5,-1.18,0.072],[-0.34,0.1,-1.28,0.065],[-0.34,0.05,-1.2,0.085]],
          k: 0.04
        },
        {
          limb: [[0,1.55,-1.1,0.07],[0,1.9,-1.35,0.05],[0,1.82,-1.62,0.04],[0,1.4,-1.68,0.035],[0,1.18,-1.66,0.07],[0,1.05,-1.62,0.02]],
          k: 0.02
        }
      ],
      deg: 90,
      color: '5f9c84',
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

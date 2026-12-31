// Garibaldi Monument in Taganrog: Memorial to Garibaldi at Taganrog harbor: a tall white slab cut like a flying flag, with a bearded portrait bust on a white block over a dark name plate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'garibaldi_monument_in_taganrog',
  title: 'Garibaldi Monument in Taganrog',
  anchor: [38.949444,47.208056],
  heading: 0,
  description: 'Memorial to Garibaldi at Taganrog harbor: a tall white slab cut like a flying flag, with a bearded portrait bust on a white block over a dark name plate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: 'a9a296', trim: 'd9d8d2', wall: 'd9d8d2', roof: 'd9d8d2' },
  mat: { trim: 'plaster_lime', wall: 'plaster_lime' },
  parts: [
    { t: 'box', at: [0,0,0], size: [3.4,0.14,2.2], color: '9d968a', slot: 'trim' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c3c3bc',
      faces: [
        [[-1.25,0,-0.08],[-0.55,0,-0.08],[-0.55,4.8,-0.08],[-1.3,5.55,-0.08]],
        [[-1.3,5.55,-0.42],[-0.55,4.8,-0.42],[-0.55,0,-0.42],[-1.25,0,-0.42]],
        [[-0.55,0,-0.08],[0.2,0,-0.08],[0.2,4.35,-0.08],[-0.55,4.8,-0.08]],
        [[-0.55,4.8,-0.42],[0.2,4.35,-0.42],[0.2,0,-0.42],[-0.55,0,-0.42]],
        [[0.2,0,-0.08],[0.95,0,-0.08],[0.95,4.05,-0.08],[0.2,4.35,-0.08]],
        [[0.2,4.35,-0.42],[0.95,4.05,-0.42],[0.95,0,-0.42],[0.2,0,-0.42]],
        [[0.95,0,-0.08],[1.15,0,-0.08],[1.15,3.9,-0.08],[0.95,4.05,-0.08]],
        [[0.95,4.05,-0.42],[1.15,3.9,-0.42],[1.15,0,-0.42],[0.95,0,-0.42]],
        [[1.15,2.6,-0.08],[1.5,3.7,-0.08],[1.15,3.9,-0.08]],
        [[1.15,3.9,-0.42],[1.5,3.7,-0.42],[1.15,2.6,-0.42]],
        [[-1.25,0,-0.42],[1.15,0,-0.42],[1.15,0,-0.08],[-1.25,0,-0.08]],
        [[1.15,0,-0.42],[1.15,2.6,-0.42],[1.15,2.6,-0.08],[1.15,0,-0.08]],
        [[1.15,2.6,-0.42],[1.5,3.7,-0.42],[1.5,3.7,-0.08],[1.15,2.6,-0.08]],
        [[1.5,3.7,-0.42],[1.15,3.9,-0.42],[1.15,3.9,-0.08],[1.5,3.7,-0.08]],
        [[1.15,3.9,-0.42],[0.95,4.05,-0.42],[0.95,4.05,-0.08],[1.15,3.9,-0.08]],
        [[0.95,4.05,-0.42],[0.2,4.35,-0.42],[0.2,4.35,-0.08],[0.95,4.05,-0.08]],
        [[0.2,4.35,-0.42],[-0.55,4.8,-0.42],[-0.55,4.8,-0.08],[0.2,4.35,-0.08]],
        [[-0.55,4.8,-0.42],[-1.3,5.55,-0.42],[-1.3,5.55,-0.08],[-0.55,4.8,-0.08]],
        [[-1.3,5.55,-0.42],[-1.25,0,-0.42],[-1.25,0,-0.08],[-1.3,5.55,-0.08]]
      ]
    },
    { t: 'box', at: [-0.2,0.14,0.14], size: [1.5,3,0.44], color: 'd9d8d2', slot: 'trim' },
    { t: 'box', at: [-0.2,2.62,0.38], size: [1.5,0.44,0.05], color: '4a2a26', slot: 'trim' },
    { t: 'sign', at: [-0.2,0.44], y: 2.72, text: 'GARIBALDI', h: 0.19, color: 'c59a7a', w: 1.3 },
    {
      t: 'sculpt',
      at: [-0.16,0.22],
      y: 3.14,
      h: 1.5,
      tall: 0.9,
      shapes: [
        { skirt: [0,0], y: [0.02,0.34], low: [0.4,0.15], top: [0.34,0.13], folds: 5, depth: 0.07, k: 0.03 },
        { limb: [[-0.26,0.34,0,0.11],[0.26,0.34,0,0.11]], k: 0.09 },
        { limb: [[0,0.36,0,0.09],[0,0.55,0.04,0.085]], k: 0.04 },
        { ball: [0,0.66,0.06], r: [0.135,0.17,0.14], k: 0.02 },
        { ball: [0,0.55,0.15], r: [0.11,0.11,0.08], k: 0.02 },
        { limb: [[-0.07,0.625,0.2,0.025],[0,0.645,0.215,0.028],[0.07,0.625,0.2,0.025]], k: 0.008 },
        { limb: [[0,0.71,0.19,0.022],[0,0.665,0.225,0.028]], k: 0.008 },
        { ball: [0.052,0.71,0.175], r: 0.024, k: 0.002, cut: true, mirror: true },
        { limb: [[0.105,0.76,0.03,0.05],[0.135,0.66,0.02,0.055],[0.14,0.57,0.03,0.035]], k: 0.02, mirror: true },
        { ball: [0,0.79,0.035], r: [0.125,0.075,0.125], k: 0.04 },
        { limb: [[-0.3,0.3,0.07,0.04],[0.02,0.18,0.14,0.045],[0.27,0.33,0.07,0.035]], k: 0.015 }
      ],
      color: 'd4d2ca',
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

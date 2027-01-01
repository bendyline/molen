// Sounion Kouros: The Sounion Kouros, a marble youth about three meters tall of around 600 BC: nude, rigidly upright with the left foot forward, braided long hair and the left arm broken off.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sounion_kouros',
  title: 'Sounion Kouros',
  anchor: [24.024757,37.650012],
  heading: 0,
  description: 'The Sounion Kouros, a marble youth about three meters tall of around 600 BC: nude, rigidly upright with the left foot forward, braided long hair and the left arm broken off.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: 'b4a896', trim: 'b4a896', wall: 'b4a896', roof: 'b4a896' },
  mat: { trim: 'stone_marble', wall: 'stone_marble' },
  parts: [
    { t: 'box', at: [0,0,0], size: [1.4,0.5,1.3], color: '8c8478', slot: 'trim' },
    { t: 'box', at: [0,0.5,0.05], size: [1,0.24,1.05], color: 'b4a896', slot: 'trim' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0.74,
      h: 3.05,
      tall: 0.995,
      shapes: [
        {
          limb: [[0.045,0.51,0.01,0.052],[0.066,0.29,0.075,0.036],[0.07,0.27,0.08,0.038],[0.072,0.17,0.085,0.038],[0.076,0.035,0.11,0.022]],
          k: 0.012
        },
        {
          limb: [[-0.045,0.51,0,0.052],[-0.064,0.29,-0.01,0.036],[-0.065,0.27,-0.012,0.038],[-0.067,0.17,-0.025,0.038],[-0.07,0.035,-0.045,0.022]],
          k: 0.012
        },
        { ball: [0.078,0.018,0.14], r: [0.035,0.018,0.075], k: 0.012 },
        { ball: [-0.072,0.018,-0.02], r: [0.035,0.018,0.075], k: 0.012 },
        { ball: [0,0.525,0], r: [0.082,0.06,0.062], k: 0.035 },
        { limb: [[0,0.55,0.005,0.066],[0,0.63,0.008,0.068],[0,0.73,0.005,0.096]], k: 0.05 },
        { ball: [0.047,0.745,0.052], r: [0.062,0.042,0.038], k: 0.02, mirror: true },
        { limb: [[-0.13,0.785,0,0.042],[0.13,0.785,0,0.042]], k: 0.045 },
        { limb: [[-0.145,0.775,0,0.036],[-0.162,0.625,-0.005,0.028],[-0.15,0.49,0.015,0.02]], k: 0.008 },
        { ball: [-0.145,0.465,0.02], r: [0.022,0.03,0.024], k: 0.006 },
        { limb: [[0.145,0.775,0,0.037],[0.158,0.69,-0.002,0.031]], k: 0.008 },
        { limb: [[0,0.79,0,0.042],[0,0.855,0.005,0.038]], k: 0.015 },
        { ball: [0,0.91,0.012], r: [0.056,0.068,0.06], k: 0.012 },
        { limb: [[0,0.925,0.07,0.007],[0,0.9,0.08,0.011]], k: 0.006 },
        { ball: [0.022,0.92,0.062], r: 0.009, k: 0.002, cut: true, mirror: true },
        { ball: [0,0.935,-0.008], r: [0.064,0.058,0.064], k: 0.006, color: 'bfa487' },
        {
          limb: [[-0.048,0.935,-0.045,0.017],[-0.072,0.86,-0.05,0.018],[-0.087,0.795,-0.042,0.016]],
          k: 0.006,
          color: 'bfa487'
        },
        {
          limb: [[-0.024,0.935,-0.045,0.017],[-0.036,0.86,-0.05,0.018],[-0.0435,0.795,-0.042,0.016]],
          k: 0.006,
          color: 'bfa487'
        },
        { limb: [[0,0.935,-0.045,0.017],[0,0.86,-0.05,0.018],[0,0.795,-0.042,0.016]], k: 0.006, color: 'bfa487' },
        {
          limb: [[0.024,0.935,-0.045,0.017],[0.036,0.86,-0.05,0.018],[0.0435,0.795,-0.042,0.016]],
          k: 0.006,
          color: 'bfa487'
        },
        { limb: [[0.048,0.935,-0.045,0.017],[0.072,0.86,-0.05,0.018],[0.087,0.795,-0.042,0.016]], k: 0.006, color: 'bfa487' },
        {
          limb: [[0.058,0.925,0.005,0.016],[0.07,0.855,0,0.018],[0.085,0.795,0.015,0.016]],
          k: 0.005,
          color: 'bfa487',
          mirror: true
        }
      ],
      color: 'd2b89a',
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

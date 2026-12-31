// Nine Standards Rigg: The Nine Standards, a row of nine drystone cairns up to four meters high along the crest of the fell above Kirkby Stephen, each stacked by hand to its own shape.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nine_standards_rigg',
  title: 'Nine Standards Rigg',
  anchor: [-2.2716,54.4541],
  heading: 0,
  description: 'The Nine Standards, a row of nine drystone cairns up to four meters high along the crest of the fell above Kirkby Stephen, each stacked by hand to its own shape.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.1,
    z: -37.2,
    step: 6,
    nx: 4,
    h: [-4.6,-4.5,-4.3,-4.5,-3.8,-3.7,-3.6,-3.8,-3.1,-3,-2.9,-3.1,-2.4,-2.3,-2.3,-2.4,-1.7,-1.6,-1.5,-1.7,-1,-0.9,-0.8,-1,-0.3,-0.2,-0.1,-0.3,0.4,0.5,0.5,0.3,1,1.1,1.2,1,1.6,1.7,1.8,1.6,2.2,2.3,2.4,2.2,2.8,2.9,2.9,2.8,3.4,3.5,3.5,3.4,3.9,4,4.1,3.9]
  }
};

const design = {
  front: 0,
  bury: 2.5,
  tone: { wall: '8c8a83', base: '8c8a83', wall2: '7f7d76', trim: '8c8a83', roof: '8c8a83' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', wall2: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-3.2,34],
      w: 3,
      d: 3.1500000000000004,
      h: 4.2,
      deg: 0,
      seed: 20,
      rough: 0.085,
      color: '8f8d86',
      shape: [[0,1],[0.12,0.99],[0.16,0.94],[0.34,0.9],[0.38,0.84],[0.56,0.79],[0.6,0.72],[0.77,0.64],[0.81,0.55],[0.93,0.43],[1,0.26]]
    },
    {
      t: 'rock',
      at: [-4.4,25.5],
      w: 2.4,
      d: 2.256,
      h: 3.3,
      deg: 37,
      seed: 21,
      rough: 0.085,
      color: '85837c',
      shape: [[0,1],[0.2,0.99],[0.24,0.95],[0.42,0.92],[0.47,0.7],[0.63,0.68],[0.67,0.63],[0.86,0.58],[0.9,0.5],[1,0.34]]
    },
    {
      t: 'rock',
      at: [-5.2,13.5],
      w: 3,
      d: 3.1500000000000004,
      h: 2.9,
      deg: 74,
      seed: 22,
      rough: 0.085,
      color: '8b8881',
      shape: [[0,1],[0.22,0.99],[0.26,0.95],[0.48,0.9],[0.52,0.83],[0.7,0.74],[0.74,0.67],[0.88,0.55],[1,0.34]]
    },
    {
      t: 'rock',
      at: [-4.9,7.5],
      w: 2.5,
      d: 2.3499999999999996,
      h: 2.9,
      deg: 111,
      seed: 23,
      rough: 0.085,
      color: '8f8d86',
      shape: [[0,1],[0.12,0.99],[0.16,0.94],[0.34,0.9],[0.38,0.84],[0.56,0.79],[0.6,0.72],[0.77,0.64],[0.81,0.55],[0.93,0.43],[1,0.26]]
    },
    {
      t: 'rock',
      at: [-5.6,-1],
      w: 2.9,
      d: 3.045,
      h: 3.6,
      deg: 148,
      seed: 24,
      rough: 0.085,
      color: '85837c',
      shape: [[0,1],[0.2,0.99],[0.24,0.95],[0.42,0.92],[0.47,0.7],[0.63,0.68],[0.67,0.63],[0.86,0.58],[0.9,0.5],[1,0.34]]
    },
    {
      t: 'rock',
      at: [-4.8,-9.5],
      w: 2.1,
      d: 1.974,
      h: 2.5,
      deg: 185,
      seed: 25,
      rough: 0.085,
      color: '8b8881',
      shape: [[0,1],[0.12,0.99],[0.16,0.94],[0.34,0.9],[0.38,0.84],[0.56,0.79],[0.6,0.72],[0.77,0.64],[0.81,0.55],[0.93,0.43],[1,0.26]]
    },
    {
      t: 'rock',
      at: [-4.2,-16.5],
      w: 2.4,
      d: 2.52,
      h: 2.7,
      deg: 222,
      seed: 26,
      rough: 0.085,
      color: '8f8d86',
      shape: [[0,1],[0.22,0.99],[0.26,0.95],[0.48,0.9],[0.52,0.83],[0.7,0.74],[0.74,0.67],[0.88,0.55],[1,0.34]]
    },
    {
      t: 'rock',
      at: [-5.1,-23.5],
      w: 1.9,
      d: 1.7859999999999998,
      h: 2.3,
      deg: 259,
      seed: 27,
      rough: 0.085,
      color: '85837c',
      shape: [[0,1],[0.12,0.99],[0.16,0.94],[0.34,0.9],[0.38,0.84],[0.56,0.79],[0.6,0.72],[0.77,0.64],[0.81,0.55],[0.93,0.43],[1,0.26]]
    },
    {
      t: 'rock',
      at: [-4.3,-32],
      w: 2.5,
      d: 2.625,
      h: 3,
      deg: 296,
      seed: 28,
      rough: 0.085,
      color: '8b8881',
      shape: [[0,1],[0.2,0.99],[0.24,0.95],[0.42,0.92],[0.47,0.7],[0.63,0.68],[0.67,0.63],[0.86,0.58],[0.9,0.5],[1,0.34]]
    },
    {
      t: 'wall',
      slot: 'wall2',
      color: '7f7d76',
      path: [[-5.4,21.6],[-5.6,17.4]],
      thick: 0.8,
      h: [1.15,0.9],
      ragged: 0.25,
      step: 0.6
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

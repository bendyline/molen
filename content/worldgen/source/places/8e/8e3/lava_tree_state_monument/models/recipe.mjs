// Lava Tree State Monument: Black lava casts of trees left by a lava flow, standing among rubble.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lava_tree_state_monument',
  title: 'Lava Tree State Monument',
  anchor: [-154.90122546,19.48283168],
  heading: 0,
  description: 'Black lava casts of trees left by a lava flow, standing among rubble.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { base: '56514a' },
  mat: { base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-6,1],
      w: 3,
      d: 2.55,
      deg: 40,
      h: 1.196,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 10,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-6,1],
      w: 1.9500000000000002,
      d: 1.5750000000000002,
      deg: 53,
      h: 4.6,
      lean: [0.2,0],
      color: '56514a',
      rough: 0.11,
      seed: 1,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [-2.4,-1.2],
      w: 2.4,
      d: 2.04,
      deg: 80,
      h: 1.4040000000000001,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 11,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-2.4,-1.2],
      w: 1.56,
      d: 1.26,
      deg: 106,
      h: 5.4,
      lean: [-0.15,0.1],
      color: '6c685c',
      rough: 0.11,
      seed: 2,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [2.2,1.6],
      w: 3.8,
      d: 3.23,
      deg: 120,
      h: 0.884,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 12,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [2.2,1.6],
      w: 2.4699999999999998,
      d: 1.9949999999999999,
      deg: 159,
      h: 3.4,
      lean: [0.25,0],
      color: '56514a',
      rough: 0.11,
      seed: 3,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [6.6,-2.8],
      w: 3.4,
      d: 2.8899999999999997,
      deg: 160,
      h: 1.014,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 13,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [6.6,-2.8],
      w: 2.21,
      d: 1.785,
      deg: 212,
      h: 3.9,
      lean: [-0.2,0],
      color: '6c685c',
      rough: 0.11,
      seed: 4,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [-9.5,-4.5],
      w: 2.2,
      d: 1.87,
      deg: 200,
      h: 0.728,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 14,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-9.5,-4.5],
      w: 1.4300000000000002,
      d: 1.1550000000000002,
      deg: 265,
      h: 2.8,
      lean: [0,0],
      color: '56514a',
      rough: 0.11,
      seed: 5,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [1.5,-7],
      w: 2,
      d: 1.7,
      deg: 240,
      h: 0.858,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 15,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [1.5,-7],
      w: 1.3,
      d: 1.05,
      deg: 318,
      h: 3.3,
      lean: [0.1,0],
      color: '56514a',
      rough: 0.11,
      seed: 6,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [9.5,3.6],
      w: 4,
      d: 3.4,
      deg: 280,
      h: 0.598,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 16,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [9.5,3.6],
      w: 2.6,
      d: 2.1,
      deg: 371,
      h: 2.3,
      lean: [0,0],
      color: '6c685c',
      rough: 0.11,
      seed: 7,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [-2,6],
      w: 1.8,
      d: 1.53,
      deg: 320,
      h: 0.494,
      shape: 'crag',
      color: '48433d',
      rough: 0.12,
      seed: 17,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-2,6],
      w: 1.1700000000000002,
      d: 0.9450000000000001,
      deg: 424,
      h: 1.9,
      lean: [0,0],
      color: '56514a',
      rough: 0.11,
      seed: 8,
      slot: 'base',
      shape: [[0,1.45],[0.1,1.08],[0.22,0.82],[0.36,0.86],[0.48,0.66],[0.62,0.74],[0.74,0.58],[0.87,0.7],[0.95,0.56],[1,0.3]]
    },
    {
      t: 'rock',
      at: [-5,3],
      w: 3.4,
      d: 2.04,
      deg: 0,
      h: 0.96,
      shape: 'boulder',
      color: '5e5a50',
      rough: 0.12,
      seed: 20,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-1.5,1],
      w: 4.2,
      d: 2.52,
      deg: 37,
      h: 1.08,
      shape: 'crag',
      color: '4c4640',
      rough: 0.12,
      seed: 21,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [3,2.5],
      w: 3,
      d: 1.7999999999999998,
      deg: 74,
      h: 0.84,
      shape: 'boulder',
      color: '4c4640',
      rough: 0.12,
      seed: 22,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [6,-2],
      w: 3.6,
      d: 2.16,
      deg: 111,
      h: 1.2,
      shape: 'crag',
      color: '5e5a50',
      rough: 0.12,
      seed: 23,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-8,-3],
      w: 2.8,
      d: 1.68,
      deg: 148,
      h: 0.96,
      shape: 'boulder',
      color: '4c4640',
      rough: 0.12,
      seed: 24,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [1,-5],
      w: 2.6,
      d: 1.56,
      deg: 185,
      h: 0.72,
      shape: 'crag',
      color: '4c4640',
      rough: 0.12,
      seed: 25,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [9,3],
      w: 2.2,
      d: 1.32,
      deg: 222,
      h: 0.84,
      shape: 'boulder',
      color: '5e5a50',
      rough: 0.12,
      seed: 26,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-3,-7],
      w: 2.4,
      d: 1.44,
      deg: 259,
      h: 0.84,
      shape: 'crag',
      color: '4c4640',
      rough: 0.12,
      seed: 27,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-11,2],
      w: 2,
      d: 1.2,
      deg: 296,
      h: 0.6,
      shape: 'boulder',
      color: '4c4640',
      rough: 0.12,
      seed: 28,
      slot: 'base'
    },
    {
      t: 'rock',
      at: [4,7],
      w: 2.2,
      d: 1.32,
      deg: 333,
      h: 0.6,
      shape: 'crag',
      color: '5e5a50',
      rough: 0.12,
      seed: 29,
      slot: 'base'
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

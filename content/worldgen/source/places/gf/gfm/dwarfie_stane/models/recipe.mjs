// Dwarfie Stane: The Dwarfie Stane on Hoy: one long flat topped block of grey sandstone lying in the heather, with a squared doorway cut into its west side and the closing stone lying before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dwarfie_stane',
  title: 'Dwarfie Stane',
  anchor: [-3.31430974,58.88443949],
  heading: 90,
  description: 'The Dwarfie Stane on Hoy: one long flat topped block of grey sandstone lying in the heather, with a squared doorway cut into its west side and the closing stone lying before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c8778', trim: 'a29d8e', roof: 'a29d8e', base: '6e6a5c' },
  mat: { wall: 'stone_sandstone', base: 'stone_sandstone', roof: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: '8c8778',
      faces: [
        [[-4.3,0,-1.9],[-4.1,1.55,-1.65],[-1,2,-1.85],[-1,0,-2.1]],
        [[-1,0,-2.1],[-1,2,-1.85],[3.6,2.45,-1.55],[3.9,0,-1.8]],
        [[3.9,0,-1.8],[3.6,2.45,-1.55],[4,2.55,0.2],[4.3,0,0.2]],
        [[4.3,0,0.2],[4,2.55,0.2],[3.6,2.4,1.6],[3.9,0,1.85]],
        [[3.9,0,1.85],[3.6,2.4,1.6],[0.9,2.15,1.75],[0.9,0,2]],
        [[0.9,0,2],[0.9,2.15,1.75],[-2.5,1.85,1.6],[-2.6,0,1.85]],
        [[-2.6,0,1.85],[-2.5,1.85,1.6],[-4,1.5,1.05],[-4.2,0,1.2]],
        [[-4.2,0,1.2],[-4,1.5,1.05],[-4.1,1.55,-1.65],[-4.3,0,-1.9]]
      ],
      near: 0
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a29d8e',
      faces: [
        [[0,2.35,0],[-1,2,-1.85],[-4.1,1.55,-1.65]],
        [[0,2.35,0],[3.6,2.45,-1.55],[-1,2,-1.85]],
        [[0,2.35,0],[4,2.55,0.2],[3.6,2.45,-1.55]],
        [[0,2.35,0],[3.6,2.4,1.6],[4,2.55,0.2]],
        [[0,2.35,0],[0.9,2.15,1.75],[3.6,2.4,1.6]],
        [[0,2.35,0],[-2.5,1.85,1.6],[0.9,2.15,1.75]],
        [[0,2.35,0],[-4,1.5,1.05],[-2.5,1.85,1.6]],
        [[0,2.35,0],[-4.1,1.55,-1.65],[-4,1.5,1.05]]
      ],
      near: 0
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '1e1a15',
      faces: [[[-0.75,0.55,1.99],[0.35,0.55,2.08],[0.35,1.62,1.95],[-0.75,1.62,1.86]]],
      near: 0
    },
    {
      t: 'rods',
      color: '6e6a5c',
      near: 1,
      lines: [
        [[-0.83,0.5,2.05],[-0.83,1.7,1.9],0.07],
        [[-0.83,1.7,1.9],[0.43,1.7,2],0.07],
        [[0.43,1.7,2],[0.43,0.5,2.14],0.07]
      ]
    },
    {
      t: 'rods',
      color: '6e6a5c',
      near: 1,
      lines: [[[0.6,1.5,1.95],[2.2,1.75,1.98],0.045],[[2.2,1.75,1.98],[3.95,1.72,1.86],0.045]]
    },
    {
      t: 'rods',
      color: '6e6a5c',
      near: 1,
      lines: [[[-3.7,0.8,1.6],[-2.6,0.95,1.9],0.04],[[-2.6,0.95,1.9],[-1.2,1,2],0.04]]
    },
    {
      t: 'rods',
      color: '6e6a5c',
      near: 2,
      lines: [[[0.7,0.75,2.03],[2.4,0.95,1.98],0.035],[[2.4,0.95,1.98],[3.9,0.9,1.9],0.035]]
    },
    {
      t: 'prism',
      of: { ring: [[-2.5,3.9],[-0.7,4.15],[-0.55,3],[-2.35,2.8]] },
      h: 0.85,
      inset: 0.18,
      color: '989384',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-4.6,1.8],
      w: 1.08,
      d: 0.81,
      h: 0.45,
      color: '6e6a5c',
      seed: 3,
      shape: 'boulder',
      rough: 0.1,
      slot: 'base',
      near: 2
    },
    {
      t: 'rock',
      at: [4.7,-0.8],
      w: 0.84,
      d: 0.63,
      h: 0.35,
      color: '6e6a5c',
      seed: 4,
      shape: 'boulder',
      rough: 0.1,
      slot: 'base',
      near: 2
    },
    {
      t: 'rock',
      at: [1.8,2.7],
      w: 0.528,
      d: 0.396,
      h: 0.22,
      color: '6e6a5c',
      seed: 5,
      shape: 'boulder',
      rough: 0.1,
      slot: 'base',
      near: 2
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

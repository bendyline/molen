// Tung Lung Fort: The excavated fort on Tung Lung Chau: a thick rubble wall round low foundations of barrack rooms, partly under a teal latticed shelter roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tung_lung_fort',
  title: 'Tung Lung Fort',
  anchor: [114.29681558,22.25508085],
  heading: -8,
  description: 'The excavated fort on Tung Lung Chau: a thick rubble wall round low foundations of barrack rooms, partly under a teal latticed shelter roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20,
    z: -18,
    step: 6,
    nx: 8,
    h: [2.1,2.2,2.3,2.4,1.7,0.8,-0.1,-1.5,1.4,1.5,1.6,1.7,1,0.2,-0.6,-2,0.8,0.9,1,0.9,0.3,-0.4,-1.2,-2.5,0.4,0.3,0.3,0.2,-0.4,-1,-1.7,-3,0,-0.1,-0.3,-0.6,-1.1,-1.7,-2.5,-3.5,-0.4,-0.7,-0.9,-1.3,-1.9,-2.5,-3.2,-4,-1.2,-1.5,-1.8,-2.2,-2.7,-3.2,-3.8,-4.4,-2,-2.5,-2.9,-3.2,-3.6,-4,-4.5,-5]
  }
};

const design = {
  tone: { wall: '807e70', trim: 'b09a6c', base: '6e6c60' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-15,-13],[15,-13],[15,13],[3,13]],
      h: [3,3.2,2.4,2],
      thick: 2,
      color: '807e70',
      ragged: 0.2,
      step: 1
    },
    { t: 'wall', path: [[-3,13],[-15,13],[-15,-13]], h: [2,2.6,3], thick: 2, color: '807e70', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[-12,-8],[12,-8]], h: 1, thick: 0.7, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[-12,-1],[12,-1]], h: 0.9, thick: 0.7, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[-4,-7.5],[-4,-1.5]], h: 0.9, thick: 0.6, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[5,-7.5],[5,-1.5]], h: 0.8, thick: 0.6, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[-7,-0.5],[-7,8]], h: 0.8, thick: 0.6, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[4,-0.5],[4,8]], h: 0.9, thick: 0.6, color: 'b09a6c', ragged: 0.2, step: 1 },
    { t: 'wall', path: [[-12,8.4],[10,8.4]], h: 0.8, thick: 0.6, color: 'b09a6c', ragged: 0.2, step: 1 },
    {
      t: 'rods',
      color: '3c5a5c',
      near: 0,
      lines: [
        [[-13,0,-11],[-13,4.4,-11],0.12],
        [[-13,0,-3.5],[-13,4.4,-3.5],0.12],
        [[-13,0,4],[-13,4.4,4],0.12],
        [[-6,0,-11],[-6,4.4,-11],0.12],
        [[-6,0,-3.5],[-6,4.4,-3.5],0.12],
        [[-6,0,4],[-6,4.4,4],0.12],
        [[1,0,-11],[1,4.4,-11],0.12],
        [[1,0,-3.5],[1,4.4,-3.5],0.12],
        [[1,0,4],[1,4.4,4],0.12],
        [[8,0,-11],[8,4.4,-11],0.12],
        [[8,0,-3.5],[8,4.4,-3.5],0.12],
        [[8,0,4],[8,4.4,4],0.12]
      ]
    },
    {
      t: 'rods',
      color: '3c5a5c',
      near: 1,
      lines: [
        [[-13,4.4,-11.5],[-13,4.4,4.5],0.09],
        [[-9.5,4.4,-11.5],[-9.5,4.4,4.5],0.09],
        [[-6,4.4,-11.5],[-6,4.4,4.5],0.09],
        [[-2.5,4.4,-11.5],[-2.5,4.4,4.5],0.09],
        [[1,4.4,-11.5],[1,4.4,4.5],0.09],
        [[4.5,4.4,-11.5],[4.5,4.4,4.5],0.09],
        [[8,4.4,-11.5],[8,4.4,4.5],0.09],
        [[-13,4.4,-11.5],[8,4.4,-11.5],0.09],
        [[-13,4.4,-7.5],[8,4.4,-7.5],0.09],
        [[-13,4.4,-3.5],[8,4.4,-3.5],0.09],
        [[-13,4.4,0.5],[8,4.4,0.5],0.09],
        [[-13,4.4,4.5],[8,4.4,4.5],0.09]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a9a9c',
      at: [[-11.25,4.46,-9.5,3.4,0.05,3.6,0],[-11.25,4.46,-1.5,3.4,0.05,3.6,0],[-4.25,4.46,-9.5,3.4,0.05,3.6,0],[-4.25,4.46,-1.5,3.4,0.05,3.6,0],[2.75,4.46,-9.5,3.4,0.05,3.6,0],[2.75,4.46,-1.5,3.4,0.05,3.6,0]],
      near: 0
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7a3c2c',
      at: [[0,0,15.6,2,0.2,0.42,0],[0,0,15.18,2,0.4,0.42,0],[0,0,14.76,2,0.6000000000000001,0.42,0],[0,0,14.34,2,0.8,0.42,0],[0,0,13.92,2,1,0.42,0],[0,0,13.5,2,1.2,0.42,0],[0,0,13.08,2,1.4000000000000001,0.42,0]],
      near: 0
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

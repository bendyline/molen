// Great Plains Dinosaur Museum: The Great Plains Dinosaur Museum in Malta, Montana: a dark gray-green metal hall under one long sloping roof, two white corrugated fin walls standing above it on the west side, and a corner entrance with hanging name boards, stairs and a ramp.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_plains_dinosaur_museum',
  title: 'Great Plains Dinosaur Museum',
  anchor: [-107.8678706,48.3606164],
  heading: -0.104831,
  description: 'The Great Plains Dinosaur Museum in Malta, Montana: a dark gray-green metal hall under one long sloping roof, two white corrugated fin walls standing above it on the west side, and a corner entrance with hanging name boards, stairs and a ramp.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '414c4c',
    wall2: 'dcdcd6',
    roof: '4a545b',
    trim: '8b7c70',
    base: 'b9b2a4',
    glass: '5a6a70',
    door: '39423f',
    metal: 'c9ccc8'
  },
  mat: {
    wall: 'metal_painted',
    wall2: 'metal_painted',
    roof: 'metal_standing_seam',
    trim: 'metal_painted',
    base: 'concrete_plain',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: { ring: [[-5.6,9.9],[5.6,9.9],[5.6,-11.9],[-5.6,-11.9]] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.06, color: 'b9b2a4' },
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 15, over: 0.25 }
    },
    {
      of: { ring: [[-8.3,10.2],[-5.6,10.2],[-5.6,4.9],[-8.3,4.9]] },
      h: 8.9,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.6, out: 0.04, color: 'b9b2a4' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1, color: 'c9c9c3' }
    },
    {
      of: { ring: [[-8.3,-7.8],[-5.6,-7.8],[-5.6,-12.2],[-8.3,-12.2]] },
      h: 8.9,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.6, out: 0.04, color: 'b9b2a4' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1, color: 'c9c9c3' }
    },
    {
      of: { ring: [[-8,4.9],[-5.6,4.9],[-5.6,-7.8],[-8,-7.8]] },
      h: 6,
      face: 'blank',
      base: { h: 0.6, out: 0.04, color: 'b9b2a4' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1, color: '5c6872' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'c4c4be',
      near: 2,
      at: [[-8.2,0.6,10.23,0.1,8.3,0.06,0],[-8.01,0.6,10.23,0.1,8.3,0.06,0],[-7.82,0.6,10.23,0.1,8.3,0.06,0],[-7.63,0.6,10.23,0.1,8.3,0.06,0],[-7.43,0.6,10.23,0.1,8.3,0.06,0],[-7.24,0.6,10.23,0.1,8.3,0.06,0],[-7.05,0.6,10.23,0.1,8.3,0.06,0],[-6.85,0.6,10.23,0.1,8.3,0.06,0],[-6.66,0.6,10.23,0.1,8.3,0.06,0],[-6.47,0.6,10.23,0.1,8.3,0.06,0],[-6.27,0.6,10.23,0.1,8.3,0.06,0],[-6.08,0.6,10.23,0.1,8.3,0.06,0],[-5.89,0.6,10.23,0.1,8.3,0.06,0],[-5.7,0.6,10.23,0.1,8.3,0.06,0],[-8.2,0.6,-12.23,0.1,8.3,0.06,0],[-8.01,0.6,-12.23,0.1,8.3,0.06,0],[-7.82,0.6,-12.23,0.1,8.3,0.06,0],[-7.63,0.6,-12.23,0.1,8.3,0.06,0],[-7.43,0.6,-12.23,0.1,8.3,0.06,0],[-7.24,0.6,-12.23,0.1,8.3,0.06,0],[-7.05,0.6,-12.23,0.1,8.3,0.06,0],[-6.85,0.6,-12.23,0.1,8.3,0.06,0],[-6.66,0.6,-12.23,0.1,8.3,0.06,0],[-6.47,0.6,-12.23,0.1,8.3,0.06,0],[-6.27,0.6,-12.23,0.1,8.3,0.06,0],[-6.08,0.6,-12.23,0.1,8.3,0.06,0],[-5.89,0.6,-12.23,0.1,8.3,0.06,0],[-5.7,0.6,-12.23,0.1,8.3,0.06,0]]
    },
    { t: 'boxes', slot: 'glass', color: '4b585c', at: [[2.2,0.9,9.95,1.1,2.9,0.08,0],[4.4,0.9,9.95,1.6,2.5,0.1,0]] },
    {
      t: 'rods',
      slot: 'wall2',
      color: 'e6e6e0',
      near: 1,
      lines: [
        [[1.65,0.9,10.02],[1.65,3.8,10.02],0.04],
        [[2.2,0.9,10.02],[2.2,3.8,10.02],0.04],
        [[2.75,0.9,10.02],[2.75,3.8,10.02],0.04],
        [[1.65,0.9,10.02],[2.75,0.9,10.02],0.04],
        [[1.65,1.6,10.02],[2.75,1.6,10.02],0.04],
        [[1.65,2.35,10.02],[2.75,2.35,10.02],0.04],
        [[1.65,3.1,10.02],[2.75,3.1,10.02],0.04],
        [[1.65,3.8,10.02],[2.75,3.8,10.02],0.04],
        [[3.6,0.9,10.04],[3.6,3.4,10.04],0.05],
        [[5.2,0.9,10.04],[5.2,3.4,10.04],0.05],
        [[3.6,3.4,10.04],[5.2,3.4,10.04],0.05]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8b7c70',
      at: [[3.2,3.95,11,6.6,0.5,0.14,0],[6.6,3.95,9,0.14,0.5,4.1,0],[3.2,4.15,10.5,6.6,0.1,1.1,0],[6.1,4.15,9,1.1,0.1,4,0]]
    },
    { t: 'sign', at: [3.2,11.08], y: 4.08, h: 0.26, w: 6, text: 'GREAT PLAINS DINOSAUR MUSEUM', color: 'e8c9b0' },
    {
      t: 'sign',
      at: [6.68,9],
      deg: -90,
      y: 4.08,
      h: 0.22,
      w: 3.8,
      text: 'GREAT PLAINS DINOSAUR MUSEUM',
      color: 'e8c9b0'
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'd8dad6',
      near: 2,
      lines: [
        [[0.4,5.1,9.95],[0.4,4.4,11],0.03],
        [[2.6,5.1,9.95],[2.6,4.4,11],0.03],
        [[4.8,5.1,9.95],[4.8,4.4,11],0.03],
        [[5.65,5.1,7.4],[6.6,4.4,7.4],0.03]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'eceae4',
      near: 2,
      at: [[0.4,4.95,9.98,0.4,0.4,0.05,0],[2.6,4.95,9.98,0.4,0.4,0.05,0],[4.8,4.95,9.98,0.4,0.4,0.05,0],[5.68,4.95,7.4,0.05,0.4,0.4,0]]
    },
    { t: 'boxes', slot: 'base', color: 'b9b2a4', at: [[4.6,0,11,4.2,0.88,2.2,0],[7,0,8.9,2.7,0.88,2,0]] },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c6c0b3',
      at: [[4.6,0,12.25,2.4,0.74,0.32,0],[4.6,0,12.57,2.4,0.59,0.32,0],[4.6,0,12.89,2.4,0.44,0.32,0],[4.6,0,13.21,2.4,0.29,0.32,0],[4.6,0,13.53,2.4,0.14,0.32,0]]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'b5ad9f',
      faces: [
        [[6.1,0.86,7.9],[7.6,0.86,7.9],[7.6,0.05,-6.5],[6.1,0.05,-6.5]],
        [[7.6,0.86,7.9],[7.6,0,7.9],[7.6,0,-6.5],[7.6,0.05,-6.5]]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'c9ccc8',
      near: 1,
      lines: [
        [[7.6,1.21,7.9],[7.6,0.39999999999999997,-6.5],0.03],
        [[8.3,1.23,9.9],[8.3,1.23,7.9],0.03],
        [[3.4,1.23,12.1],[3.4,0.35,13.8],0.03],
        [[5.8,1.23,12.1],[5.8,0.35,13.8],0.03],
        [[2.5,1.23,12.05],[3.4,1.23,12.05],0.03],
        [[5.8,1.23,12.05],[6.7,1.23,12.05],0.03],
        [[7.6,1.51,7.9],[7.6,0.7000000000000001,-6.5],0.03],
        [[8.3,1.53,9.9],[8.3,1.53,7.9],0.03],
        [[3.4,1.53,12.1],[3.4,0.65,13.8],0.03],
        [[5.8,1.53,12.1],[5.8,0.65,13.8],0.03],
        [[2.5,1.53,12.05],[3.4,1.53,12.05],0.03],
        [[5.8,1.53,12.05],[6.7,1.53,12.05],0.03],
        [[7.6,1.81,7.9],[7.6,1,-6.5],0.03],
        [[8.3,1.83,9.9],[8.3,1.83,7.9],0.03],
        [[3.4,1.83,12.1],[3.4,0.95,13.8],0.03],
        [[5.8,1.83,12.1],[5.8,0.95,13.8],0.03],
        [[2.5,1.83,12.05],[3.4,1.83,12.05],0.03],
        [[5.8,1.83,12.05],[6.7,1.83,12.05],0.03],
        [[7.6,0,7.9],[7.6,1.81,7.9],0.035],
        [[7.6,0,5.9],[7.6,1.7,5.9],0.035],
        [[7.6,0,3.9000000000000004],[7.6,1.59,3.9000000000000004],0.035],
        [[7.6,0,1.9000000000000004],[7.6,1.47,1.9000000000000004],0.035],
        [[7.6,0,-0.09999999999999964],[7.6,1.36,-0.09999999999999964],0.035],
        [[7.6,0,-2.0999999999999996],[7.6,1.25,-2.0999999999999996],0.035],
        [[7.6,0,-4.1],[7.6,1.14,-4.1],0.035],
        [[7.6,0,-6.1],[7.6,1.03,-6.1],0.035]
      ]
    },
    { t: 'boxes', slot: 'metal', color: '9b958a', at: [[-2.6,7.6,-9.8,2.6,1.9,2,0]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'd2cfc4',
      near: 2,
      at: [[5.68,2.6,6,0.12,0.22,0.3,0],[5.68,2.6,2.4,0.12,0.22,0.3,0],[5.68,2.6,-1.2,0.12,0.22,0.3,0],[5.68,2.6,-4.8,0.12,0.22,0.3,0],[5.68,2.6,-8.4,0.12,0.22,0.3,0]]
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

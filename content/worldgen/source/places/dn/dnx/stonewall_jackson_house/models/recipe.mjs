// Stonewall Jackson House: The Stonewall Jackson House in Lexington, Virginia: a red-brick town house with green shutters, end chimneys and a red metal gable roof, a raised wooden porch with a latticed stair on the street, and a rubble-stone rear wing with a two-tier porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stonewall_jackson_house',
  title: 'Stonewall Jackson House',
  anchor: [-79.44140427,37.78483825],
  heading: -48.366,
  description: 'The Stonewall Jackson House in Lexington, Virginia: a red-brick town house with green shutters, end chimneys and a red metal gable roof, a raised wooden porch with a latticed stair on the street, and a rubble-stone rear wing with a two-tier porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a4a36', trim: 'e8e2d0', roof: '8a4238', base: '9a9484', glass: '2a343c', door: '3f5a40', wall2: 'b0a896' },
  mat: {
    wall: 'brick',
    wall2: 'stone_drywall',
    roof: 'metal_standing_seam',
    trim: 'wood_painted_lap',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [-3.55,-0.25,9.5,11.7,0] },
      h: 8.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', bay: 4, w: 1, h: 0.2, shutters: { color: '2f5240', kind: 'louvre' } }, "1": 'blank' },
      base: { h: 2, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.35, gableColor: '9a4a36' },
      y: 0.02
    },
    {
      of: { rect: [4.9,-0.25,7.4,11.5,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 0.9, lights: [2,3], frame: 'e8e2d0' },
      slot: 'wall2',
      base: { h: 1.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.35, gableColor: 'b0a896' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 3, x: 2.2499999999999996, y: 5.6, w: 1.15, h: 1.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 5.85, y: 5.6, w: 1.15, h: 1.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 9.45, y: 5.6, w: 1.15, h: 1.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 2.2499999999999996, y: 2.6, w: 1.15, h: 1.9, head: 'flat' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3f5a40',
      at: [[-8.370000000000001,5.6,-4.7700000000000005,0.1,1.9,0.55],[-8.370000000000001,5.6,-2.93,0.1,1.9,0.55],[-8.370000000000001,5.6,-1.17,0.1,1.9,0.55],[-8.370000000000001,5.6,0.67,0.1,1.9,0.55],[-8.370000000000001,5.6,2.43,0.1,1.9,0.55],[-8.370000000000001,5.6,4.2700000000000005,0.1,1.9,0.55],[-8.370000000000001,2.6,-4.7700000000000005,0.1,1.9,0.55],[-8.370000000000001,2.6,-2.93,0.1,1.9,0.55]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8e2d0', at: [[-8.38,2.2,-0.25,0.14,2.9,1.4],[-8.38,2.2,3.35,0.14,2.9,1.4]] },
    { t: 'boxes', slot: 'door', color: '3f5a40', at: [[-8.48,2.2,-0.25,0.1,2.35,1.05],[-8.48,2.2,3.35,0.1,2.35,1.05]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9bd92',
      at: [[-9.350000000000001,1.95,1.55,2,0.25,6.4],[-10.3,2.2,-1.55,0.1,1,0.1],[-10.3,2.2,0,0.1,1,0.1],[-10.3,2.2,1.5,0.1,1,0.1],[-10.3,2.2,3.1,0.1,1,0.1],[-10.3,2.2,4.6,0.1,1,0.1],[-10.3,3.15,1.55,0.12,0.1,6.4],[-9.3,3.15,4.72,2,0.1,0.12],[-9.8,0,-1.8,1,1.95,0.42],[-9.8,0,-2.22,1,1.71,0.42],[-9.8,0,-2.64,1,1.47,0.42],[-9.8,0,-3.06,1,1.23,0.42],[-9.8,0,-3.48,1,0.99,0.42],[-9.8,0,-3.9000000000000004,1,0.75,0.42],[-9.8,0,-4.32,1,0.51,0.42],[-9.8,0,-4.74,1,0.27,0.42]]
    },
    { t: 'boxes', slot: 'trim', color: 'b5a878', at: [[-10.25,0,1.55,0.1,1.95,6.4],[-9.3,0,4.72,1.9,1.95,0.1]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'c9bd92',
      lines: [
        [[-10.34,0.05,-1.4],[-10.34,1.9,-0.5999999999999999],0.03],
        [[-10.34,0.05,-0.7799999999999999],[-10.34,1.9,0.02000000000000013],0.03],
        [[-10.34,0.05,-0.15999999999999992],[-10.34,1.9,0.6400000000000001],0.03],
        [[-10.34,0.05,0.45999999999999996],[-10.34,1.9,1.26],0.03],
        [[-10.34,0.05,1.08],[-10.34,1.9,1.8800000000000001],0.03],
        [[-10.34,0.05,1.7000000000000002],[-10.34,1.9,2.5],0.03],
        [[-10.34,0.05,2.32],[-10.34,1.9,3.12],0.03],
        [[-10.34,0.05,2.94],[-10.34,1.9,3.74],0.03],
        [[-10.34,0.05,3.56],[-10.34,1.9,4.36],0.03],
        [[-10.34,0.05,4.18],[-10.34,1.9,4.9799999999999995],0.03]
      ]
    },
    { t: 'chimneys', at: [[-3.6,-5.5,12.8,1.2,0.65,0],[-3.6,5,12.8,1.2,0.65,0],[7.6,4.6,10.4,0.7,0.7,0]] },
    { t: 'colonnade', mass: 1, edge: 1, depth: 2, h: 2.9, y: 0.6, bay: 2.6, r: 0.09, color: 'e8e2d0', roof: 0, rail: 1 },
    {
      t: 'colonnade',
      mass: 1,
      edge: 1,
      depth: 2,
      h: 2.6,
      y: 3.9,
      bay: 2.6,
      r: 0.09,
      color: 'e8e2d0',
      roofColor: '8a4238',
      rise: 0.5,
      rail: 1,
      open: 0.2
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

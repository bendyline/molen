// Gennadius Library: White marble library with a long row of Ionic columns between solid end piers before a deep red wall, a broad stair, and low colonnaded wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gennadius_library',
  title: 'Gennadius Library',
  anchor: [23.74815109,37.98025874],
  heading: -16.39,
  description: 'White marble library with a long row of Ionic columns between solid end piers before a deep red wall, a broad stair, and low colonnaded wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dedbd2', wall2: '8a3438', trim: 'e8e5dc', roof: 'a8745c', base: 'c8c4ba', glass: '2c3236', door: '33261e' },
  mat: { wall: 'stone_marble', wall2: 'stucco', roof: 'tile_ceramic', trim: 'stone_marble', base: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.09999999999999964,-1.6499999999999995,24.2,14.1,0] },
      h: 9.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.2 },
      roof: { type: 'hip', pitch: 13, over: 0 }
    },
    {
      of: { rect: [-10.65,7.1000000000000005,3.3000000000000007,3.4000000000000004,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.65,7.1000000000000005,3.3000000000000007,3.4000000000000004,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.04999999999999982,7.25,25.299999999999997,4.1000000000000005,0] },
      y: 8.6,
      h: 2,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [0,7.3,18,3.799999999999999,0] },
      h: 1.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-16.549999999999997,-5.45,8.7,6.700000000000001,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'classical', bay: 2.8, w: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { rect: [16.85,-5.25,8.9,6.699999999999999,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'classical', bay: 2.8, w: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { rect: [-18.450000000000003,7,12.3,3.1999999999999993,0] },
      y: 4.6,
      h: 1.2,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [18.450000000000003,7.15,12.3,3.5,0] },
      y: 4.6,
      h: 1.2,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'column', at: [-7.7,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [-5.5,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [-3.3,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [-1.0999999999999996,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [1.1000000000000005,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [3.3,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [5.500000000000001,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [7.700000000000002,8.4], y: 1.6, h: 7, r: 0.42, order: 'ionic' },
    { t: 'column', at: [-23.6,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [-20.9,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [-18.2,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [-15.5,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [15.3,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [18,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [20.7,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'column', at: [23.4,7.9], y: 0, h: 4.6, r: 0.26, order: 'ionic' },
    { t: 'door', mass: 0, edge: 0, y: 1.6, w: 2, h: 3.8, hood: 'pediment' },
    {
      t: 'boxes',
      at: [[0,0,13.1,13,0.2,0.6,0],[0,0.2,12.6,12.7,0.2,0.6,0],[0,0.4,12.1,12.4,0.2,0.6,0],[0,0.6000000000000001,11.6,12.1,0.2,0.6,0],[0,0.8,11.1,11.8,0.2,0.6,0],[0,1,10.6,11.5,0.2,0.6,0],[0,1.2000000000000002,10.1,11.2,0.2,0.6,0],[0,1.4000000000000001,9.6,10.9,0.2,0.6,0]],
      color: 'c8c4ba',
      slot: 'base'
    },
    { t: 'statue', at: [-11.6,8.4], y: 10.9, h: 1, pedestal: [0.5,0.4], color: 'd8d4ca' },
    { t: 'statue', at: [11.6,8.4], y: 10.9, h: 1, pedestal: [0.5,0.4], color: 'd8d4ca' }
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

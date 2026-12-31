// Hirota Shrine: Hirota Shrine in Nishinomiya: a long, low worship hall of dark timber on a rough stone base with grey-green copper roofs, a central gable toward the steps with crossed ridge timbers and logs, and the taller sanctuary with the same crossed timbers behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hirota_shrine',
  title: 'Hirota Shrine',
  anchor: [135.33999803,34.75294023],
  heading: 66.03751103,
  description: 'Hirota Shrine in Nishinomiya: a long, low worship hall of dark timber on a rough stone base with grey-green copper roofs, a central gable toward the steps with crossed ridge timbers and logs, and the taller sanctuary with the same crossed timbers behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6e4a32', trim: 'd8d0bd', roof: '7fa595', base: '9a9284', glass: '2a211c', door: '3a2c24', gold: 'c9a24a' },
  mat: { wall: 'wood_vertical', trim: 'wood_painted_lap', roof: 'metal_copper', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [18,0.5,13.6,39,0] },
      h: 1.3,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17.6,-12.8,8.4,12.4,0] },
      y: 1.3,
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.74, sillAt: 0.04, frame: '5c3f2c', glass: '2a211c' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 1.4, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [17.6,13.8,8.4,12.4,0] },
      y: 1.3,
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.74, sillAt: 0.04, frame: '5c3f2c', glass: '2a211c' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 1.4, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [18,0.5,10.4,14.2,0] },
      y: 1.3,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.74, sillAt: 0.04, frame: '5c3f2c', glass: '2a211c' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 31, over: 1.6, verge: 'board', dir: 0 }
    },
    {
      of: { rect: [-0.5,0,12,10.5,0] },
      h: 1.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.2,0,8.6,8,0] },
      y: 1.6,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.6, sillAt: 0.04, frame: '5c3f2c', glass: '2a211c' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 1.3, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [6.2,0,6.6,5,0] },
      y: 1.3,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2.1, h: 0.74, sillAt: 0.04, frame: '5c3f2c', glass: '2a211c' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.6, verge: 'board', dir: 0 }
    }
  ],
  parts: [
    { t: 'steps', mass: 0, edge: 1, w: 9, h: 1.3, n: 7, out: 2.6 },
    {
      t: 'rods',
      color: 'd4cbb4',
      lines: [
        [[23.9,7.949999999999999,-0.7],[23.9,10.049999999999999,1.5],0.13],
        [[23.9,7.949999999999999,1.7],[23.9,10.049999999999999,-0.5],0.13]
      ]
    },
    {
      t: 'rods',
      color: 'd4cbb4',
      lines: [
        [[12.1,7.949999999999999,-0.7],[12.1,10.049999999999999,1.5],0.13],
        [[12.1,7.949999999999999,1.7],[12.1,10.049999999999999,-0.5],0.13]
      ]
    },
    { t: 'box', at: [14,8.45,0.5], size: [0.35,0.35,1.5], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [16,8.45,0.5], size: [0.35,0.35,1.5], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [18,8.45,0.5], size: [0.35,0.35,1.5], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [20,8.45,0.5], size: [0.35,0.35,1.5], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [22,8.45,0.5], size: [0.35,0.35,1.5], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [18,8.15,0.5], size: [13.4,0.35,0.5], color: '57756a', deg: 0 },
    {
      t: 'rods',
      color: 'd4cbb4',
      lines: [[[-2.4,8.5,-4.9],[-0.19999999999999996,10.6,-4.9],0.13],[[0,8.5,-4.9],[-2.2,10.6,-4.9],0.13]]
    },
    {
      t: 'rods',
      color: 'd4cbb4',
      lines: [[[-2.4,8.5,4.9],[-0.19999999999999996,10.6,4.9],0.13],[[0,8.5,4.9],[-2.2,10.6,4.9],0.13]]
    },
    { t: 'box', at: [-1.2,9.2,-2.6], size: [1.5,0.35,0.35], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,9.2,-1.3], size: [1.5,0.35,0.35], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,9.2,0], size: [1.5,0.35,0.35], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,9.2,1.3], size: [1.5,0.35,0.35], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,9.2,2.6], size: [1.5,0.35,0.35], color: 'd8d0bd', deg: 0, near: 1 },
    { t: 'box', at: [-1.2,8.9,0], size: [0.55,0.35,10.4], color: '57756a', deg: 0 },
    { t: 'turned', at: [22.3,-14.6], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[1.3,0.38],[1.98,0.38]] },
    { t: 'turned', at: [22.3,-14.6], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[2.05,0.38],[2.73,0.38]] },
    { t: 'turned', at: [22.3,-13.7], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[1.3,0.38],[1.98,0.38]] },
    { t: 'turned', at: [22.3,-13.7], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[2.05,0.38],[2.73,0.38]] },
    { t: 'turned', at: [22.3,-12.8], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[1.3,0.38],[1.98,0.38]] },
    { t: 'turned', at: [22.3,-12.8], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[2.05,0.38],[2.73,0.38]] },
    { t: 'turned', at: [22.3,-11.9], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[1.3,0.38],[1.98,0.38]] },
    { t: 'turned', at: [22.3,-11.9], slot: 'wall2', color: 'ddd8cc', n: 8, layers: [[2.05,0.38],[2.73,0.38]] }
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

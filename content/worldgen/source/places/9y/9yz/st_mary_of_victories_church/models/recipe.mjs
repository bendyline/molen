// St. Mary of Victories Church: St. Mary of Victories in St. Louis: a brick classical church with a temple front of full-height brick pilasters under a white pediment and dentil cornice, a tall white doorway, and tall round-headed windows along the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_of_victories_church',
  title: 'St. Mary of Victories Church',
  anchor: [-90.190395,38.6179841],
  heading: 121,
  description: 'St. Mary of Victories in St. Louis: a brick classical church with a temple front of full-height brick pilasters under a white pediment and dentil cornice, a tall white doorway, and tall round-headed windows along the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  ground: false,
  tone: { wall: '8c5148', trim: 'd9d0c0', roof: '5d5750', base: '8d8378', glass: '3c4650', door: '3f2d24' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [2.55,1.6,15.2,33,0] },
      h: 10.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.9, h: 0.66, sillAt: 0.2, lights: [2,5], surround: 'arch', trim: '8c5148' },
      pilasters: { bay: 4.6, w: 0.8, d: 0.22, color: '8c5148', edges: [1,3] },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'gable', pitch: 22, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [-0.7,-17.8,27.6,7.8,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.66, sillAt: 0.2, lights: [2,5], surround: 'arch', trim: '8c5148' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [2.1,-8,23.8,13,0] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.9, h: 0.66, sillAt: 0.2, lights: [2,5], surround: 'arch', trim: '8c5148' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 20, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [2.7,19.4,17.3,5.2,0] },
      h: 12,
      floors: 1,
      y: 0.02,
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 4.6, w: 1.2, h: 0.66, sillAt: 0.2, lights: [2,5], surround: 'arch', trim: '8c5148', n: 1 },
        "3": { style: 'arched', bay: 4.6, w: 1.2, h: 0.66, sillAt: 0.2, lights: [2,5], surround: 'arch', trim: '8c5148', n: 1 }
      },
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'gable', pitch: 17, over: 0.6, dir: 90 }
    },
    {
      of: { rect: [2.7,22.1,6.4,0.5,0] },
      h: 10.4,
      floors: 1,
      y: 0.02,
      color: 'd9d0c0',
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.7,15.4,8.4,3,0] },
      y: 12,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [12.2,-14.4,3.4,3.4,0] },
      h: 14,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.6, gap: 0.45, h: 0.5 } }
    }
  ],
  parts: [
    { t: 'box', at: [-5.499999999999999,0,22.1], size: [1,11.9,0.5], color: '95584e', deg: 0 },
    { t: 'box', at: [-1.7000000000000002,0,22.1], size: [1,11.9,0.5], color: '95584e', deg: 0 },
    { t: 'box', at: [7.1000000000000005,0,22.1], size: [1,11.9,0.5], color: '95584e', deg: 0 },
    { t: 'box', at: [10.899999999999999,0,22.1], size: [1,11.9,0.5], color: '95584e', deg: 0 },
    { t: 'box', at: [-5.499999999999999,11.2,22.2], size: [1.3,0.5,0.7], color: 'd9d0c0', deg: 0 },
    { t: 'box', at: [-5.499999999999999,0,22.2], size: [1.3,0.8,0.7], color: '8d8378', deg: 0 },
    { t: 'box', at: [-1.7000000000000002,11.2,22.2], size: [1.3,0.5,0.7], color: 'd9d0c0', deg: 0 },
    { t: 'box', at: [-1.7000000000000002,0,22.2], size: [1.3,0.8,0.7], color: '8d8378', deg: 0 },
    { t: 'box', at: [7.1000000000000005,11.2,22.2], size: [1.3,0.5,0.7], color: 'd9d0c0', deg: 0 },
    { t: 'box', at: [7.1000000000000005,0,22.2], size: [1.3,0.8,0.7], color: '8d8378', deg: 0 },
    { t: 'box', at: [10.899999999999999,11.2,22.2], size: [1.3,0.5,0.7], color: 'd9d0c0', deg: 0 },
    { t: 'box', at: [10.899999999999999,0,22.2], size: [1.3,0.8,0.7], color: '8d8378', deg: 0 },
    { t: 'door', mass: 4, edge: 0, w: 2.6, h: 4.4, head: 'flat', hood: 'pediment', steps: 3 },
    { t: 'window', mass: 4, edge: 0, y: 6, w: 2.2, h: 3, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'rods', color: 'e6e2d8', lines: [[[2.7,16.7,16.7],[2.7,18.6,16.7],0.11],[[2.1,18,16.7],[3.3,18,16.7],0.11]] }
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

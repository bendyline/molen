// Zuiderkerk (Enkhuizen): The Zuiderkerk of Enkhuizen: a brick hall church with two long steep slate roofs and rounded choir ends, and its tall tower with a square brick shaft, two white-trimmed eight-sided lantern stages, a ribbed blue-grey cap and a small crowning lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zuiderkerk_enkhuizen',
  title: 'Zuiderkerk (Enkhuizen)',
  anchor: [5.29297,52.7038296],
  heading: 88,
  description: 'The Zuiderkerk of Enkhuizen: a brick hall church with two long steep slate roofs and rounded choir ends, and its tall tower with a square brick shaft, two white-trimmed eight-sided lantern stages, a ribbed blue-grey cap and a small crowning lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a5540', trim: 'ddd8ca', roof: '4c5668', base: '7c6a5e', glass: '2e2826', door: '3f3228', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[3.2,22],[13.1,22],[13.1,-25],[10.2,-29.6],[6.4,-29.8],[3.2,-26]] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.4, h: 0.68, sillAt: 0.18, trim: 'ddd8ca' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 57, over: 0.25 }
    },
    {
      of: { ring: [[-7.2,22],[3.14,22],[3.14,-26],[0,-29.9],[-3.2,-30],[-7.2,-24]] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.4, h: 0.68, sillAt: 0.18, trim: 'ddd8ca' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 57, over: 0.25 }
    },
    {
      of: { rect: [-11,-6,8,12,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.4, h: 0.68, sillAt: 0.18, trim: 'ddd8ca' },
      roof: { type: 'gable', rise: 5.4, over: 0.35, verge: 'coped', dir: 0, gableColor: '9a5540' }
    },
    {
      of: { rect: [8.2,26,9.6,9.6,0] },
      h: 30,
      y: 0.02,
      floors: [12,9,9],
      face: { style: 'gothic', bay: 4, w: 1.3, h: 0.55, trim: 'ddd8ca' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'ddd8ca',
      roof: { type: 'flat', parapet: 0.8, coping: 'ddd8ca' }
    },
    {
      of: { circle: [8.2,26,4,8,22.5] },
      y: 30,
      h: 12,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1.5, h: 0.74, n: 1, edge: 0.2, trim: 'ddd8ca', glass: '222628' },
      color: '9c8f80',
      cornice: 'classical',
      corniceColor: 'ddd8ca',
      base: false,
      roof: { type: 'bell', rise: 7, over: 0.6 }
    },
    {
      of: { circle: [8.2,26,2.1,8,22.5] },
      y: 48,
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.8, h: 0.7, n: 1, edge: 0.15, trim: 'ddd8ca', glass: '222628' },
      color: 'ddd8ca',
      cornice: 'classical',
      corniceColor: 'ddd8ca',
      base: false,
      roof: { type: 'onion', rise: 5.4, over: 0.35 }
    }
  ],
  parts: [
    { t: 'box', at: [3.8,30.6,21.6], size: [0.765,1.8,0.765], color: 'ddd8ca', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [3.8,21.6],
      layers: [[32.4,0.5625],[32.800000000000004,0.4275],[34.6,0.02]],
      color: '4c5668',
      n: 4,
      near: 1
    },
    { t: 'box', at: [3.8,30.6,30.4], size: [0.765,1.8,0.765], color: 'ddd8ca', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [3.8,30.4],
      layers: [[32.4,0.5625],[32.800000000000004,0.4275],[34.6,0.02]],
      color: '4c5668',
      n: 4,
      near: 1
    },
    { t: 'box', at: [12.6,30.6,21.6], size: [0.765,1.8,0.765], color: 'ddd8ca', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [12.6,21.6],
      layers: [[32.4,0.5625],[32.800000000000004,0.4275],[34.6,0.02]],
      color: '4c5668',
      n: 4,
      near: 1
    },
    { t: 'box', at: [12.6,30.6,30.4], size: [0.765,1.8,0.765], color: 'ddd8ca', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [12.6,30.4],
      layers: [[32.4,0.5625],[32.800000000000004,0.4275],[34.6,0.02]],
      color: '4c5668',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [8.2,26], layers: [[59.6,0.5],[62,0.45],[62.6,0.9],[63.6,0.6],[67,0.05]], color: '4c5668', n: 8 },
    { t: 'box', at: [8.2,66.8,26], size: [0.14,2.6,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'box', at: [8.2,68.41199999999999,26], size: [1.4300000000000002,0.14,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'clock', at: [8.2,30.86], y: 25.6, r: 1.6, deg: 0 },
    { t: 'clock', at: [13.06,26], y: 25.6, r: 1.6, deg: -90 },
    { t: 'clock', at: [8.2,21.14], y: 25.6, r: 1.6, deg: 180 },
    { t: 'clock', at: [3.34,26], y: 25.6, r: 1.6, deg: -270 },
    { t: 'buttresses', mass: 0, edges: [1], bay: 6.4, w: 0.8, d: 0.9, h: 7.4 },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 4.4, head: 'pointed' }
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

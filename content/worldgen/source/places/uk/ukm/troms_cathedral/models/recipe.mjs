// Tromsø Cathedral: Tromsø Cathedral, a yellow wooden Gothic Revival church with brown-grey trim and pointed windows, its tower over the entrance ending in a slender green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'troms_cathedral',
  title: 'Tromsø Cathedral',
  anchor: [18.95677589,69.64874551],
  heading: 105.9453959,
  description: 'Tromsø Cathedral, a yellow wooden Gothic Revival church with brown-grey trim and pointed windows, its tower over the entrance ending in a slender green spire.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-6.03,-14.55],[-2.44,-11.05],[2.6,-11.18],[6.11,-14.78],[6.06,-19.84],[2.37,-23.32],[-2.67,-23.18],[-6.18,-19.59]]
    },
    { ring: [[-11.71,-20.05],[-11.71,-14.01],[-5.66,-14.01],[-5.79,-20.12]] }
  ]
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'd6ab58', trim: '6e675a', roof: '55595c', base: '8d8a82', glass: '39444c', door: '5a4a38' },
  mat: { wall: 'wood_vertical', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.2,1.4,16.4,31.6,0] },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 2.6, w: 1.1, h: 0.66, trim: '6e675a', frame: 'e6e0d0', glass: '39444c', surround: 'arch' },
      base: { h: 0.8, color: '8d8a82' },
      quoins: '6e675a',
      pilasters: { bay: 2.6, w: 0.22, d: 0.14, color: '6e675a' },
      cornice: 'eaves',
      corniceColor: '6e675a',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, verge: 'board', gableColor: 'd6ab58' }
    },
    {
      of: { rect: [0,1,23.6,9.4,0] },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 2.6, w: 1.1, h: 0.66, trim: '6e675a', frame: 'e6e0d0', glass: '39444c', surround: 'arch' },
      base: { h: 0.8, color: '8d8a82' },
      quoins: '6e675a',
      pilasters: { bay: 2.6, w: 0.22, d: 0.14, color: '6e675a' },
      cornice: 'eaves',
      corniceColor: '6e675a',
      y: 0.02,
      roof: { type: 'gable', pitch: 45, over: 0.5, verge: 'board', gableColor: 'd6ab58' }
    },
    {
      of: 'part:0',
      h: 7,
      floors: 1,
      face: { style: 'lancet', bay: 2.6, w: 1.1, h: 0.66, trim: '6e675a', frame: 'e6e0d0', glass: '39444c', surround: 'arch' },
      base: { h: 0.8, color: '8d8a82' },
      quoins: '6e675a',
      pilasters: { bay: 2.6, w: 0.22, d: 0.14, color: '6e675a' },
      cornice: 'eaves',
      corniceColor: '6e675a',
      roof: { type: 'hip', pitch: 38, over: 0.4 }
    },
    {
      of: 'part:1',
      h: 4,
      floors: 1,
      face: { style: 'lancet', bay: 2.6, w: 1.1, h: 0.66, trim: '6e675a', frame: 'e6e0d0', glass: '39444c', surround: 'arch' },
      base: { h: 0.8, color: '8d8a82' },
      quoins: '6e675a',
      pilasters: { bay: 2.6, w: 0.22, d: 0.14, color: '6e675a' },
      cornice: 'eaves',
      corniceColor: '6e675a',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.45,19.8],
      w: 5.6,
      h: 22,
      stages: [9,8,5],
      shrink: 0.93,
      faces: { "1": { style: 'lancet', bay: 1.7, w: 0.8, h: 0.75, trim: '6e675a' } },
      belfry: false,
      cornice: 'band',
      top: 'none',
      clock: { r: 0.9, at: 0.86 },
      quoins: '6e675a'
    },
    { t: 'box', at: [0.45,22,22.3], size: [3,0.5,0.7], slot: 'roof', color: '55595c', deg: 0 },
    { t: 'box', at: [2.95,22,19.8], size: [3,0.5,0.7], slot: 'roof', color: '55595c', deg: 90 },
    { t: 'box', at: [0.45000000000000034,22,17.3], size: [3,0.5,0.7], slot: 'roof', color: '55595c', deg: 180 },
    { t: 'box', at: [-2.05,22,19.8], size: [3,0.5,0.7], slot: 'roof', color: '55595c', deg: 270 },
    {
      t: 'tower',
      at: [0.45,19.8],
      y: 22,
      w: 3.8,
      n: 8,
      h: 7,
      stages: 1,
      belfry: { n: 1, w: 0.8, h: 0.66, head: 'pointed' },
      cornice: 'band',
      top: 'spire',
      topH: 12,
      topColor: '4f8a72',
      finial: 'vane'
    },
    {
      t: 'turned',
      at: [-1.8499999999999999,17.5],
      layers: [[21,0.3],[23.2,0.28],[24.6,0.03]],
      color: '6e675a',
      slot: 'trim',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [2.75,17.5],
      layers: [[21,0.3],[23.2,0.28],[24.6,0.03]],
      color: '6e675a',
      slot: 'trim',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.8499999999999999,22.1],
      layers: [[21,0.3],[23.2,0.28],[24.6,0.03]],
      color: '6e675a',
      slot: 'trim',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [2.75,22.1],
      layers: [[21,0.3],[23.2,0.28],[24.6,0.03]],
      color: '6e675a',
      slot: 'trim',
      n: 4,
      near: 1
    },
    {
      t: 'portal',
      at: [0.45,19.8],
      mass: 0,
      edge: 0,
      x: 7.95,
      w: 5,
      h: 4.6,
      d: 7.4,
      doorW: 2.2,
      doorH: 3.4,
      head: 'pointed',
      rise: 2.6,
      roofColor: '55595c'
    },
    { t: 'window', mass: 0, edge: 0, x: 3, y: 6, w: 1.2, h: 2.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 13.4, y: 6, w: 1.2, h: 2.6, head: 'pointed' },
    { t: 'steps', mass: 0, edge: 0, x: 7.95, n: 4, w: 5, h: 0.6, out: 8.8 }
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

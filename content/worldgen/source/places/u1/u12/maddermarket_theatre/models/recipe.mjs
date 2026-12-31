// Maddermarket Theatre: Maddermarket Theatre in Norwich: a long red brick hall with a pantile roof behind a small forecourt, which has a black and white timbered front with a gable, a white wing with round-headed windows, and a modern white foyer with a slanting roof on St John's Alley.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maddermarket_theatre',
  title: 'Maddermarket Theatre',
  anchor: [1.2925027,52.6302743],
  heading: 5.356,
  description: 'Maddermarket Theatre in Norwich: a long red brick hall with a pantile roof behind a small forecourt, which has a black and white timbered front with a gable, a white wing with round-headed windows, and a modern white foyer with a slanting roof on St John\'s Alley.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a65a44', wall2: 'efece4', trim: 'e8e4d8', roof: '9c6148', base: '8c8278', glass: '3b444a', door: '26262a' },
  mat: {
    wall: 'brick',
    wall2: 'stucco',
    trim: 'wood_painted_lap',
    roof: 'tile_ceramic',
    base: 'brick',
    door: 'wood_vertical'
  },
  masses: [
    {
      of: { ring: [[-14.7,13.8],[-3.9,13.3],[-3.9,-17.9],[-14.2,-18.1]] },
      h: 6,
      floors: 2,
      face: { style: 'victorian', bay: 4.4, w: 1, h: 0.36, surround: 'none', lights: [2,3] },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 31, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-3,-3.6,2.2,8.6,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'shed', down: 0, rise: 0.6, over: 0.25, trim: '26262a' }
    },
    {
      of: { rect: [-3.2,-5.1,2.6,5.3,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'gable', rise: 2.9, dir: 0, over: 0.35, verge: 'board', trim: '26262a', gables: [1,3] }
    },
    {
      of: { ring: [[-2,-17.8],[12,-17.6],[11.5,-7.2],[-1.9,-7.9]] },
      y: 0.02,
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 1.7, h: 0.62, lights: [4,5], surround: 'none', frame: 'f1eee6' },
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 1, over: 0.3 }
    },
    {
      of: { ring: [[-3.9,0.7],[1,0.5],[0.9,-0.6],[6.4,-0.9],[6.5,12.4],[-3.9,12.9]] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.35, color: '77746d' }
    },
    {
      of: { ring: [[6.3,12.4],[11.9,12.1],[12,3.3],[11.8,2],[6.4,2.3]] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'shed', down: 180, rise: 2.3, over: 0.12, trim: '6b6a68', color: '8b8d8f' }
    },
    {
      of: { ring: [[11.8,10.9],[12.5,11],[14.3,3],[11.9,3.3]] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.2, color: '77746d' }
    },
    {
      of: { ring: [[-11.3,13.7],[-11,18.9],[-1.6,18.2],[-1.9,12.9]] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2 },
      base: false,
      roof: { type: 'gable', pitch: 28, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'door',
      color: '26262a',
      at: [[-1.86,0.05,-7.6,0.12,3.1,0.17,0],[-1.86,0.05,-7.15,0.12,3.1,0.17,0],[-1.86,0.05,-6.7,0.12,3.1,0.17,0],[-1.86,0.05,-3.5,0.12,3.1,0.17,0],[-1.86,0.05,-3.05,0.12,3.1,0.17,0],[-1.86,0.05,-2.6,0.12,3.1,0.17,0],[-1.86,2.15,-2.05,0.12,1,0.17,0],[-1.86,2.15,-1.5,0.12,1,0.17,0],[-1.86,2.15,-0.95,0.12,1,0.17,0],[-1.86,2.15,-0.4,0.12,1,0.17,0],[-1.86,2.15,0.15,0.12,1,0.17,0],[-1.86,2.15,0.6,0.12,1,0.17,0],[-1.86,0.05,-2.05,0.12,2.2,0.17,0],[-1.86,0.05,0.6,0.12,2.2,0.17,0],[-1.86,2.1,-0.75,0.13,0.18,2.8,0],[-1.86,3.02,-0.75,0.13,0.16,2.8,0],[-1.84,3.05,-5.1,0.14,0.2,5.3,0]]
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '26262a',
      at: [[-1.86,3.2,-7,0.12,0.5675000000000001,0.17,0],[-1.86,3.2,-6.5,0.12,1.1125,0.17,0],[-1.86,3.2,-6.05,0.12,1.603,0.17,0],[-1.86,3.2,-4.1499999999999995,0.12,1.603,0.17,0],[-1.86,3.2,-3.6999999999999997,0.12,1.1125,0.17,0],[-1.86,3.2,-3.1999999999999997,0.12,0.5675000000000001,0.17,0]]
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '26262a',
      at: [[-1.84,0.05,-5.1,0.14,2.45,1.75,0],[-1.84,0.05,-0.75,0.14,2.1,2,0]]
    },
    { t: 'boxes', slot: 'glass', color: '4a5257', at: [[-1.84,2.6,-5.1,0.14,0.55,1.6,0]] },
    { t: 'boxes', slot: 'trim', color: 'b32d38', at: [[-1.82,4.1,-5.1,0.14,0.62,1,0]] },
    { t: 'steps', mass: 4, edge: 1, x: 1.6, n: 7, w: 3, h: 1.15, out: 0.3 },
    { t: 'canopy', mass: 4, edge: 0, x: 3, w: 4.4, depth: 1.3, y: 3.1, thick: 0.95, color: '9a2f39' },
    { t: 'relief', mass: 4, edge: 0, x: 3, w: 3.6, y: 1.15, h: 1.9, d: 0.05, slot: 'glass', color: '3b444a' },
    { t: 'relief', mass: 5, edge: 0, x: 4.5, w: 1.9, y: 3, h: 2.6, d: 0.1, color: '1f1f22' },
    { t: 'relief', mass: 5, edge: 0, x: 1.9, w: 3, y: 0.3, h: 3.7, d: 0.06, slot: 'glass', color: '4a575f' },
    { t: 'relief', mass: 5, edge: 0, x: 4.5, w: 1.3, y: 1.2, h: 1.4, d: 0.08, color: 'c9c6bd' },
    {
      t: 'rods',
      slot: 'trim',
      color: '2a2c2e',
      lines: [
        [[6.75,0.3,12.5275],[6.75,4.1,12.5275],0.05],
        [[7.699999999999999,0.3,12.48],[7.699999999999999,4.1,12.48],0.05],
        [[8.7,0.3,12.430000000000001],[8.7,4.1,12.430000000000001],0.05],
        [[9.6,0.3,12.385000000000002],[9.6,4.1,12.385000000000002],0.05]
      ]
    },
    { t: 'relief', mass: 6, edge: 1, x: 4.4, w: 0.6, y: 0.4, h: 2.6, d: 0.05, slot: 'glass', color: '3b444a' },
    {
      t: 'turned',
      at: [3.2,-4.2],
      slot: 'base',
      color: 'b7ac98',
      layers: [[0,0.85],[0.18,0.85],[0.2,0.35],[0.9,0.22],[1.05,0.3],[1.35,0.6],[1.6,0.65],[1.62,0.5]]
    },
    { t: 'chimneys', from: 5, at: [[-3.4,-16.2,10.6,1.1,0.8],[-9,13.4,11,1.1,0.8]], color: '9c5745' },
    { t: 'sign', at: [10.85,12.34], deg: -3, y: 3.9, h: 0.46, text: 'MADDER\nMARKET', color: 'd8454e', w: 1.7 },
    { t: 'sign', at: [10.85,12.34], deg: -3, y: 3.35, h: 0.3, text: 'THEATRE', color: 'f2f0ea', w: 1.7 },
    { t: 'sign', at: [-1.7,-5.1], deg: -90, y: 4.15, h: 0.13, text: 'MADDER\nMARKET\nTHEATRE', color: 'f2f0ea', w: 0.86 },
    {
      t: 'sign',
      at: [-0.9,14.14],
      deg: -2.7,
      y: 3.32,
      h: 0.22,
      text: 'DRAMA - COMEDY - MUSIC\nEDUCATION - VOLUNTEERS',
      color: 'f2f0ea',
      w: 4.1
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

// Japanese Folk Crafts Museum: The Japan Folk Crafts Museum in Komaba: two gabled wings of white plaster over gray Oya stone walls set with white grilles, dark tile roofs with deep eaves, a recessed centre with a timber entrance and a stone gate wall in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'japanese_folk_crafts_museum',
  title: 'Japanese Folk Crafts Museum',
  anchor: [139.67927723,35.66081088],
  heading: 0,
  description: 'The Japan Folk Crafts Museum in Komaba: two gabled wings of white plaster over gray Oya stone walls set with white grilles, dark tile roofs with deep eaves, a recessed centre with a timber entrance and a stone gate wall in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'e6e3da', wall2: '9a968c', trim: '33302d', roof: '44484e', base: '8a867c', glass: '2e2b28', door: '35261d' },
  mat: { wall: 'plaster_lime', wall2: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-9.4,5.2,10.2,13.6,0] },
      h: 3.2,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.3, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.4,5.2,10.2,13.6,0] },
      y: 3.2,
      h: 3.1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: '33302d',
      roof: { type: 'halfhip', pitch: 29, dir: 90, over: 0.9, gableColor: 'e6e3da' }
    },
    {
      of: { rect: [10.7,5.2,10.8,13.6,0] },
      h: 3.2,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.3, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.7,5.2,10.8,13.6,0] },
      y: 3.2,
      h: 3.1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: '33302d',
      roof: { type: 'halfhip', pitch: 29, dir: 90, over: 0.9, gableColor: 'e6e3da' }
    },
    {
      of: { rect: [1,-0.3,10.8,10.6,0] },
      y: 0.02,
      h: 3.2,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1,-0.3,10.8,10.6,0] },
      y: 3.2,
      h: 3,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: '33302d',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7 }
    },
    {
      of: { rect: [0.3,-8.6,31,9.6,0] },
      y: 0.02,
      h: 5.8,
      floors: 2,
      face: { style: 'shoji', bay: 3.4, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'eaves',
      corniceColor: '33302d',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, w: 10.8, depth: 0.9, y: 3.15 },
    { t: 'canopy', mass: 2, edge: 0, w: 10.8, depth: 0.9, y: 3.15 },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 0.7,
      w: 4.6,
      h: 1.5,
      head: 'flat',
      lights: [14,1],
      frame: 'efede4',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      y: 0.7,
      w: 4.6,
      h: 1.5,
      head: 'flat',
      lights: [14,1],
      frame: 'efede4',
      surround: 'flat'
    },
    { t: 'relief', mass: 0, edge: 0, x: 1.1999999999999997, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 0, edge: 0, x: 1.9999999999999996, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 0, edge: 0, x: 8.2, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 0, edge: 0, x: 9, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 2, edge: 0, x: 1.5000000000000004, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 2, edge: 0, x: 2.3000000000000003, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 2, edge: 0, x: 8.5, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'relief', mass: 2, edge: 0, x: 9.3, w: 0.12, y: 0.35, h: 2.6, d: 0.08, color: 'efede4' },
    { t: 'bands', mass: 0, edges: [0,1,3], ys: [0.9], h: 0.1, out: 0.05, color: 'efede4' },
    { t: 'bands', mass: 0, edges: [0,1,3], ys: [2.2], h: 0.1, out: 0.05, color: 'efede4' },
    { t: 'bands', mass: 2, edges: [0,1,3], ys: [0.9], h: 0.1, out: 0.05, color: 'efede4' },
    { t: 'bands', mass: 2, edges: [0,1,3], ys: [2.2], h: 0.1, out: 0.05, color: 'efede4' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 0.9,
      w: 2.2,
      h: 1.6,
      head: 'flat',
      lights: [8,1],
      frame: 'efede4',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 0.9,
      w: 2.2,
      h: 1.6,
      head: 'flat',
      lights: [8,1],
      frame: 'efede4',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      y: 0.6,
      w: 6.4,
      h: 1.5,
      head: 'flat',
      lights: [20,1],
      frame: 'efede4',
      surround: 'flat'
    },
    { t: 'canopy', mass: 4, edge: 0, w: 10.6, depth: 2.2, y: 3 },
    { t: 'door', mass: 4, edge: 0, w: 4.2, h: 2.7, lights: [6,1], color: '35261d' },
    { t: 'box', at: [1,1.85,5.2], size: [2.3,1.5,0.08], color: 'c9c2ae' },
    { t: 'box', at: [-9.6,0.7,13.2], size: [10.4,1.4,0.6], color: '97938a' },
    { t: 'box', at: [10,0.7,13.2], size: [11.6,1.4,0.6], color: '97938a' },
    { t: 'box', at: [-3.6,1.15,13.2], size: [0.8,2.3,0.8], color: 'aaa69c' },
    { t: 'box', at: [-3.6,2.42,13.2], size: [1.05,0.24,1.05], color: '97938a' },
    { t: 'box', at: [3.8,1.15,13.2], size: [0.8,2.3,0.8], color: 'aaa69c' },
    { t: 'box', at: [3.8,2.42,13.2], size: [1.05,0.24,1.05], color: '97938a' }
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

// Merchant Adventurers' Hall: The Merchant Adventurers’ Hall in York: a long medieval guild hall with close-set black timber framing over a brick and stone undercroft, twin steep tiled roofs ending in two gables, and a low brick chapel with a large traceried window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'merchant_adventurers_hall',
  title: 'Merchant Adventurers\' Hall',
  anchor: [-1.07870701,53.95790022],
  heading: 51.34,
  description: 'The Merchant Adventurers’ Hall in York: a long medieval guild hall with close-set black timber framing over a brick and stone undercroft, twin steep tiled roofs ending in two gables, and a low brick chapel with a large traceried window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e3ddcd', wall2: '93604c', trim: 'cabfa6', roof: '72503f', base: 'a89c85', glass: '3a444a', door: '33261f' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.7,3,29,6.4,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.7,9.4,29,6.4,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.4, w: 0.8, h: 0.42, sillAt: 0.4, frame: 'cabfa6', surround: 'hood' },
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.7,3,29.4,6.5,0] },
      y: 3,
      h: 3.4,
      floors: 1,
      timber: { gap: 0.55, w: 0.17, color: '2c2723', braces: 'ends' },
      face: { style: 'tudor', bay: 3.6, w: 1.3, h: 0.55, sillAt: 0.28, head: 'flat', lights: [4,3], frame: '4a3c30' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.3, maxGable: 18, gableColor: 'e3ddcd' }
    },
    {
      of: { rect: [-4.7,9.5,29.4,6.6,0] },
      y: 3.02,
      h: 3.4,
      floors: 1,
      timber: { gap: 0.55, w: 0.17, color: '2c2723', braces: 'ends' },
      face: { style: 'tudor', bay: 3.6, w: 1.3, h: 0.6, sillAt: 0.24, head: 'flat', lights: [4,3], frame: '4a3c30' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.3, maxGable: 18, gableColor: 'e3ddcd' }
    },
    {
      of: { rect: [14.9,8.6,10.2,8.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.28, surround: 'hood', lights: [3,2], frame: 'cabfa6' },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 1.9, out: 0.08, color: 'b0a48c' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.15, verge: 'coped', gableColor: '93604c' }
    },
    {
      of: { rect: [-16.6,-3.4,4.8,7.2,0] },
      y: 0.02,
      h: 5.2,
      floors: 2,
      face: { style: 'tudor', bay: 2.4, w: 1, h: 0.45 },
      timber: { gap: 0.55, w: 0.17, color: '2c2723', braces: 'ends', from: 1 },
      base: { h: 0.7, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, gableColor: 'e3ddcd' }
    },
    {
      of: { rect: [-10,-3.4,8.4,7.2,0] },
      h: 4.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 2.8, w: 1, h: 0.45 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25, gableColor: '93604c' }
    },
    {
      of: { rect: [1.8,-6.6,8.8,10.8,0] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.1, h: 0.45 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    }
  ],
  parts: [
    { t: 'window', mass: 4, edge: 1, y: 1.2, w: 4.6, h: 3.4, head: 'segment', lights: [6,2], color: 'cabfa6' },
    { t: 'door', mass: 4, edge: 0, u: 0.2, w: 1.2, h: 2.2, head: 'pointed' },
    { t: 'door', mass: 1, edge: 0, u: 0.18, w: 1.3, h: 2.3, head: 'round', surround: 'arch' },
    { t: 'buttresses', mass: 1, edges: [0], n: 6, w: 0.6, d: 0.45, h: 2.4 },
    { t: 'chimneys', at: [[-2,5.2,11.4,1.2,0.9],[-17,-4,10,0.9,0.9]], color: '93503e' }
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

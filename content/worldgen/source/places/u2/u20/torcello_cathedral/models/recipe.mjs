// Torcello Cathedral: The cathedral of Santa Maria Assunta on Torcello: a plain brick basilica with a high nave, lean-to aisles under terracotta tiles, apses, a low tiled portico across the front and a separate square bell tower behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'torcello_cathedral',
  title: 'Torcello Cathedral',
  anchor: [12.4193384,45.4983258],
  heading: 117,
  description: 'The cathedral of Santa Maria Assunta on Torcello: a plain brick basilica with a high nave, lean-to aisles under terracotta tiles, apses, a low tiled portico across the front and a separate square bell tower behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.3,
    z: -41.9,
    step: 6,
    nx: 8,
    h: [-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.6,-0.6,-0.7,-0.7,-0.6,-0.5,-0.5,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.3,-0.3,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.1,-0.5,-0.5,-0.4,-0.2,0,0.1,0.2,0.3,-0.5,-0.4,-0.3,-0.1,0.1,0.3,0.4,0.5,-0.5,-0.4,-0.2,0,0.2,0.4,0.6,0.7,-0.6,-0.4,-0.3,0,0.3,0.5,0.7,0.8,-0.6,-0.5,-0.3,-0.1,0.2,0.5,0.7,0.9,-0.7,-0.5,-0.3,-0.1,0.2,0.5,0.8,0.9,-0.8,-0.6,-0.4,-0.2,0.1,0.5,0.7,0.9,-0.8,-0.7,-0.5,-0.3,0,0.3,0.6,0.8,-0.9,-0.8,-0.6,-0.4,-0.1,0.1,0.4,0.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a98468', trim: 'd5c7ab', roof: 'ad684a', base: '8c6e58', glass: '343a3c', door: '54392a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.4,1.8,12.6,39.4,0] },
      h: 15,
      floors: [9,6],
      face: { style: 'romanesque', bay: 4, w: 1.1, h: 0.62, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 23, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-10.25,1.8,7.1,39.4,0] },
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 1, h: 0.4 },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 19 }
    },
    {
      of: { rect: [9.6,1.8,7.4,39.4,0] },
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 1, h: 0.4 },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 19 }
    },
    {
      of: { apse: [-0.4,-17.8,4.6,-90,7] },
      h: 10.5,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'cone', rise: 2.6 }
    },
    {
      of: { apse: [-9.8,-17.8,2.6,-90,5] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'cone', rise: 1.4 }
    },
    {
      of: { apse: [9.6,-17.8,2.6,-90,5] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'cone', rise: 1.4 }
    },
    {
      of: { rect: [10.9,-33.4,8.8,8.4,0] },
      y: 0.02,
      h: 34,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.9,-33.4,8.4,8,0] },
      y: 34,
      h: 7.4,
      floors: 1,
      face: { style: 'arched', n: 4, bay: 1.6, edge: 0.3, w: 1, h: 0.66, glass: '15100e' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.45 }
    },
    { of: { rect: [-0.3,24.6,27.6,6,0] }, h: 3.6, hidden: true }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 12.6, h: 2.8, thick: 0.4 },
    { t: 'relief', mass: 0, edge: 0, x: 0.2999999999999998, w: 0.5, y: 4.6, h: 10, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 0, edge: 0, x: 3.3, w: 0.5, y: 4.6, h: 10, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 0, edge: 0, x: 6.3, w: 0.5, y: 4.6, h: 10, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 0, edge: 0, x: 9.3, w: 0.5, y: 4.6, h: 10, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 0, edge: 0, x: 12.3, w: 0.5, y: 4.6, h: 10, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 1, edge: 0, x: 0.1499999999999999, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 1, edge: 0, x: 3.55, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 1, edge: 0, x: 6.949999999999999, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 2, edge: 0, x: 0.30000000000000027, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 2, edge: 0, x: 3.7, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'relief', mass: 2, edge: 0, x: 7.1, w: 0.5, y: 4.6, h: 3, d: 0.28, color: 'b08a6e' },
    { t: 'window', mass: 0, edge: 0, x: 4.8, w: 1, y: 7.6, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 7.8, w: 1, y: 7.6, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, w: 0.9, y: 12.4, h: 0.9, head: 'round' },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4 },
    { t: 'finial', at: [-0.4,21.4], y: 17.7, kind: 'cross', h: 1.4 },
    { t: 'relief', mass: 6, edge: 0, x: 1.6, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 0, x: 4.2, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 0, x: 6.800000000000001, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 1, x: 1.6, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 1, x: 4.2, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 1, x: 6.800000000000001, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 2, x: 1.6, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 2, x: 4.2, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 2, x: 6.800000000000001, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 3, x: 1.6, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 3, x: 4.2, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 3, x: 6.800000000000001, w: 0.7, y: 3, h: 29, d: 0.3, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 0, w: 8.4, y: 31, h: 1.4, d: 0.34, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 1, w: 8.4, y: 31, h: 1.4, d: 0.34, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 2, w: 8.4, y: 31, h: 1.4, d: 0.34, color: 'b08a6e' },
    { t: 'relief', mass: 6, edge: 3, w: 8.4, y: 31, h: 1.4, d: 0.34, color: 'b08a6e' },
    { t: 'colonnade', mass: 8, edge: 0, depth: 0, h: 3.5, bay: 3, r: 0.24, order: 'doric', roof: 0, color: 'd5c7ab' },
    { t: 'sheet', slot: 'roof', faces: [[[-14.3,3.6,28],[13.7,3.6,28],[13.7,5.8,21.4],[-14.3,5.8,21.4]]] },
    { t: 'box', at: [-0.3,3.3,27.5], size: [27.8,0.4,0.6], slot: 'trim' }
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

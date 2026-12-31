// Vic Cathedral: Vic Cathedral: a neoclassical sandstone front with three red doors, a columned central porch with a statue niche and a round window under a shaped gable, a tall slim Romanesque bell tower, an eight-sided tiled crossing roof and a rounded apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vic_cathedral',
  title: 'Vic Cathedral',
  anchor: [2.2555676,41.9281274],
  heading: 93,
  description: 'Vic Cathedral: a neoclassical sandstone front with three red doors, a columned central porch with a statue niche and a round window under a shaped gable, a tall slim Romanesque bell tower, an eight-sided tiled crossing roof and a rounded apse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c6a87e', trim: 'd6c4a0', roof: 'ab6e50', base: 'a98e6a', glass: '343c4a', door: '8c2f26' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.7,17.5,42,39,0] },
      h: 16,
      floors: [8,8],
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'classical',
      pilasters: { bay: 10.4, w: 1, d: 0.25 },
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { rect: [-0.7,16.8,20,40,0] },
      y: 16,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.4, gableColor: 'c6a87e' }
    },
    {
      of: { rect: [1,-12,44,15,0] },
      h: 19,
      floors: 1,
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.24, sillAt: 0.6 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4, gableColor: 'c6a87e' }
    },
    {
      of: { circle: [1,-12.5,9.6,8,22.5] },
      h: 25,
      floors: 1,
      face: 'blank',
      color: 'b59273',
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 7.5, over: 0.6 }
    },
    {
      of: { apse: [0.5,-27,15,-90,8] },
      h: 19,
      floors: [12,7],
      face: { style: 'arched', bay: 6, w: 1.8, h: 1.9, sillAt: 0.45, rows: { "0": 'blank' } },
      color: 'c09a74',
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 5 }
    },
    {
      of: { rect: [38,-8,30,9,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5 },
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [37,24,30,9,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5 },
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [48.5,8,7,24,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5 },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-24,-28,12,20,0] },
      h: 9,
      floors: [4.5,4.5],
      face: { style: 'arched', bay: 6.5, w: 1.6, h: 0.3, sillAt: 0.5 },
      roof: { type: 'hip', pitch: 18 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.1,0.98],[0.42,0.62],[0.47,0.62],[0.52,0.3],[0.97,0.18],[1,0.14]],
      h: 9.5,
      thick: 0.8,
      finial: 'cross'
    },
    { t: 'rose', mass: 0, edge: 0, y: 16.4, r: 2.3, petals: 8 },
    { t: 'portico', mass: 0, edge: 0, w: 9, depth: 1.4, h: 8.6, n: 4, r: 0.45, order: 'corinthian', ped: 0 },
    { t: 'box', at: [-0.7,9.4,37.6], size: [4.4,3.8,0.9], color: 'd6c4a0' },
    { t: 'statue', at: [-0.7,38.4], y: 9.6, h: 2.6, pedestal: [0,0], wear: 'robe', beard: true, color: 'e2dccb' },
    { t: 'sheet', faces: [[[-3.3,13.2,38.15],[1.9,13.2,38.15],[-0.7,14.8,38.15]]], color: 'd6c4a0' },
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 6, color: '8c2f26' },
    { t: 'door', mass: 0, edge: 0, x: 8, w: 2.6, h: 4.8, hood: 'pediment', color: '8c2f26' },
    { t: 'door', mass: 0, edge: 0, x: 34, w: 2.6, h: 4.8, hood: 'pediment', color: '8c2f26' },
    { t: 'window', mass: 0, edge: 0, x: 8, y: 10, w: 1.8, h: 3, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 34, y: 10, w: 1.8, h: 3, head: 'flat' },
    {
      t: 'tower',
      at: [-25,-10],
      w: 8.4,
      h: 44,
      stages: [2.2,1,1,1,1],
      belfry: { n: 3, w: 1.1, h: 0.62, head: 'round' },
      top: 'flat',
      crenel: true
    },
    { t: 'tower', at: [1,-12.5], r: 1.4, n: 8, y: 31.6, h: 2.6, belfry: false, top: 'pyramid', topH: 2, finial: 'cross' }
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

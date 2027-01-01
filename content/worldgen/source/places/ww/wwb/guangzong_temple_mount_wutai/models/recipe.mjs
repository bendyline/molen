// Guangzong Temple (Mount Wutai): Guangzong Temple on Mount Wutai: a two-storey grey brick hall with red woodwork, blue and gold painted bands and flying tiled roofs with golden ridge ends, behind a tall white stupa in a marble railing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guangzong_temple_mount_wutai',
  title: 'Guangzong Temple (Mount Wutai)',
  anchor: [113.58951074,39.01153033],
  heading: -2.72631099,
  description: 'Guangzong Temple on Mount Wutai: a two-storey grey brick hall with red woodwork, blue and gold painted bands and flying tiled roofs with golden ridge ends, behind a tall white stupa in a marble railing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-10.55,6.61],[10.57,6.91],[10.96,-6.08],[-10.16,-6.39]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '7f8388', trim: 'd49b32', roof: '55595c', base: 'b9b3a6', glass: '2a1c1a', door: '6e2420', wall2: '8e2f2a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite', trim: 'wood_painted_lap', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.6, trim: '8e2f2a' },
      base: { h: 0.9 },
      cornice: 'band',
      corniceColor: '2d5f86',
      roof: { type: 'hip', pitch: 20, over: 1.1, color: 'a9742c' }
    },
    {
      of: { rect: [0,-0.6,18,8.6,0] },
      y: 5.2,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4 },
      base: false,
      cornice: 'band',
      corniceColor: '2d5f86',
      corniceScale: 1.6,
      roof: { type: 'flared', pitch: 28, over: 1.3, lift: 1, dir: 0, color: '55595c' }
    }
  ],
  parts: [
    { t: 'ridge', at: [0,-0.6], deg: 0, w: 11, y: 11.6, h: 0.5, tail: 1.4, color: 'c08a2c' },
    { t: 'turned', at: [0,-0.6], n: 8, slot: 'trim', layers: [[11.9,0.5],[12.6,0.7],[13,0.35],[13.5,0.5],[14.3,0.05]] },
    { t: 'box', at: [0,7.7,3.85], size: [3.6,1.1,0.16], color: '1f3f8a', slot: 'trim' },
    { t: 'box', at: [0,8,3.98], size: [2.4,0.45,0.06], color: 'd49b32', slot: 'trim' },
    { t: 'box', at: [0,5.6,4.1], size: [18.4,0.14,0.14], color: '8e2f2a', slot: 'trim' },
    { t: 'box', near: 1, at: [-9,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [-7,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [-5,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [-3,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [-1,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [1,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [3,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [5,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [7,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'box', near: 1, at: [9,4.6,7.6], size: [0.3,0.55,0.3], color: 'c9261e', slot: 'trim' },
    { t: 'column', at: [-6,7.4], h: 4.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-2,7.4], h: 4.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [2,7.4], h: 4.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [6,7.4], h: 4.6, r: 0.2, order: 'doric' },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, color: '3a120e' },
    { t: 'box', at: [0,0,12], size: [7,0.6,6.4], slot: 'base' },
    {
      t: 'turned',
      at: [0,12],
      n: 4,
      slot: 'trim',
      color: 'f2f0e8',
      layers: [[0.6,2.4],[1.3,2.4],[1.35,1.9],[2.2,1.9],[2.25,1.5],[2.8,1.5]]
    },
    {
      t: 'turned',
      at: [0,12],
      n: 12,
      slot: 'trim',
      color: 'f2f0e8',
      layers: [[2.8,1],[3.3,1.15],[4.8,1.4],[5.5,1.1],[5.8,0.55],[6.3,0.5],[6.4,0.75],[8.4,0.22],[8.6,0.6],[8.9,0.6],[9,0.1]]
    },
    { t: 'finial', at: [0,9,12], h: 1.1, kind: 'spire' },
    { t: 'box', at: [0,3.4,13.4], size: [1,1.4,0.16], color: 'd49b32', slot: 'trim' },
    { t: 'box', near: 2, at: [-3.4,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-3.4,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-2.4299999999999997,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-2.4299999999999997,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-1.46,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-1.46,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [-0.48999999999999977,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [0.48,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [1.4499999999999997,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [1.4499999999999997,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [2.4200000000000004,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [2.4200000000000004,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [3.39,0.6,9.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 2, at: [3.39,0.6,15.1], size: [0.2,1.1,0.2], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 1, at: [0,1.35,9.1], size: [6.8,0.16,0.14], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 1, at: [-2.3,1.35,15.1], size: [2.3,0.16,0.14], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 1, at: [2.3,1.35,15.1], size: [2.3,0.16,0.14], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 1, at: [-3.4,1.35,12.1], size: [0.14,0.16,6], color: 'f2f0e8', slot: 'trim' },
    { t: 'box', near: 1, at: [3.4,1.35,12.1], size: [0.14,0.16,6], color: 'f2f0e8', slot: 'trim' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

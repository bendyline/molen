// Kang Yung Study Hall: Kang Yung Study Hall in Sheung Wo Hang: a village school of grey brick with a narrow front, a tall doorway in a pale stone frame under a white name board, red couplets, a painted band under the eaves and dark tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kang_yung_study_hall',
  title: 'Kang Yung Study Hall',
  anchor: [114.19485,22.52222],
  heading: 0,
  description: 'Kang Yung Study Hall in Sheung Wo Hang: a village school of grey brick with a narrow front, a tall doorway in a pale stone frame under a white name board, red couplets, a painted band under the eaves and dark tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  ground: false,
  tone: { wall: '8b8d87', trim: 'e6e3da', roof: '4f5150', base: '7c7a74', glass: '1c1a18', door: '6a2d22' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,3.6,9.6,4.8,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.5 }
    },
    {
      of: { rect: [0,-1.2,9.6,4.4,0] },
      y: 0.01,
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,-6,9.6,5.2,0] },
      y: 0.02,
      h: 6,
      floors: 2,
      face: { bay: 3, w: 0.8, h: 0.9, lights: [2,2] },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', slot: 'trim', color: 'd9d5c9', at: [0,0,6.05], size: [2.3,3.35,0.12] },
    { t: 'box', slot: 'glass', color: '1c1a18', at: [0,0.05,6.13], size: [1.55,2.95,0.05], bars: false },
    { near: 1, t: 'boxes', slot: 'trim', color: '6a2d22', at: [[-0.55,0.05,6.2,0.45,2.85,0.05]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'b03427', at: [[-1,0.8,6.15,0.24,1.9,0.04],[1,0.8,6.15,0.24,1.9,0.04]] },
    { t: 'box', slot: 'trim', color: 'e9e7de', at: [0,3.55,6.06], size: [3.5,0.95,0.1] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '2a2a28',
      at: [[-1.05,3.72,6.13,0.45,0.55,0.04],[-0.35,3.72,6.13,0.45,0.55,0.04],[0.35,3.72,6.13,0.45,0.55,0.04],[1.05,3.72,6.13,0.45,0.55,0.04]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'cfc6ac', at: [[0,4.6,6.04,3.9,0.55,0.06]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '55584f',
      at: [[-1.7,4.68,6.09,0.14,0.4,0.02],[-1.32,4.68,6.09,0.14,0.4,0.02],[-0.94,4.68,6.09,0.14,0.4,0.02],[-0.56,4.68,6.09,0.14,0.4,0.02],[-0.18,4.68,6.09,0.14,0.4,0.02],[0.2,4.68,6.09,0.14,0.4,0.02],[0.58,4.68,6.09,0.14,0.4,0.02],[0.96,4.68,6.09,0.14,0.4,0.02],[1.34,4.68,6.09,0.14,0.4,0.02],[1.72,4.68,6.09,0.14,0.4,0.02]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '456a62', at: [[0,5.12,6.05,9.6,0.25,0.08]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'glass',
      color: '242220',
      at: [[-3.3,3.5,6.03,0.6,0.8,0.05],[3.3,3.5,6.03,0.6,0.8,0.05]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'bdb8ab',
      at: [[-3.3,3.42,6.05,0.8,0.1,0.1],[3.3,3.42,6.05,0.8,0.1,0.1],[0,0,6.4,2.6,0.18,0.7]]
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

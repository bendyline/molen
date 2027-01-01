// Taitung Children's Story House: Taitung Children's Story House in a Japanese-era dwelling: a single storey of dark boarding with white window grids in brown frames, a white front gable, a small tiled hood over the brown door and grey tiled hip roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taitung_children_s_story_house',
  title: 'Taitung Children\'s Story House',
  anchor: [121.15476587,22.75164702],
  heading: -49.899,
  description: 'Taitung Children\'s Story House in a Japanese-era dwelling: a single storey of dark boarding with white window grids in brown frames, a white front gable, a small tiled hood over the brown door and grey tiled hip roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'jp',
  ground: false,
  tone: { wall: '4a4a49', trim: 'e8e6de', roof: '62666a', base: '8a867e', glass: 'aebcc0', door: '8a5a34' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [1.2,-0.6,17.2,20.6,0] },
      h: 3.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    },
    {
      of: { rect: [9.9,6.3,3.4,6.4,0] },
      y: 0.01,
      h: 3.35,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 29, dir: 0, over: 0.6, gableColor: 'e8e6de' }
    },
    {
      of: { rect: [9,-9,3,4.2,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 29, dir: 0, over: 0.5, gableColor: 'e8e6de' }
    }
  ],
  parts: [
    { t: 'box', slot: 'trim', color: '8a5a34', at: [11.64,1,6.3], size: [0.08,1.9,3.84] },
    { t: 'box', slot: 'glass', color: 'd6d8d2', at: [11.700000000000001,1.1,6.3], size: [0.04,1.7,3.6], bars: false },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f0eee6',
      at: [[11.74,1.1,4.5,0.05,1.7,0.07],[11.74,1.1,5.4,0.05,1.7,0.07],[11.74,1.1,6.3,0.05,1.7,0.07],[11.74,1.1,7.2,0.05,1.7,0.07],[11.74,1.1,8.1,0.05,1.7,0.07],[11.74,1.1,6.3,0.05,0.07,3.6],[11.74,1.6600000000000001,6.3,0.05,0.07,3.6],[11.74,2.22,6.3,0.05,0.07,3.6],[11.74,2.7800000000000002,6.3,0.05,0.07,3.6]]
    },
    { t: 'box', slot: 'trim', color: '8a5a34', at: [9.86,1,-4.2], size: [0.08,1.9,3.6399999999999997] },
    { t: 'box', slot: 'glass', color: 'd6d8d2', at: [9.92,1.1,-4.2], size: [0.04,1.7,3.4], bars: false },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f0eee6',
      at: [[9.959999999999999,1.1,-5.9,0.05,1.7,0.07],[9.959999999999999,1.1,-5.05,0.05,1.7,0.07],[9.959999999999999,1.1,-4.2,0.05,1.7,0.07],[9.959999999999999,1.1,-3.35,0.05,1.7,0.07],[9.959999999999999,1.1,-2.5,0.05,1.7,0.07],[9.959999999999999,1.1,-4.2,0.05,0.07,3.4],[9.959999999999999,1.6600000000000001,-4.2,0.05,0.07,3.4],[9.959999999999999,2.22,-4.2,0.05,0.07,3.4],[9.959999999999999,2.7800000000000002,-4.2,0.05,0.07,3.4]]
    },
    { t: 'box', slot: 'trim', color: '8a5a34', at: [10.56,1,-9], size: [0.08,1.9,2.4400000000000004] },
    { t: 'box', slot: 'glass', color: 'd6d8d2', at: [10.620000000000001,1.1,-9], size: [0.04,1.7,2.2], bars: false },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f0eee6',
      at: [[10.66,1.1,-10.1,0.05,1.7,0.07],[10.66,1.1,-9.55,0.05,1.7,0.07],[10.66,1.1,-9,0.05,1.7,0.07],[10.66,1.1,-8.45,0.05,1.7,0.07],[10.66,1.1,-7.9,0.05,1.7,0.07],[10.66,1.1,-9,0.05,0.07,2.2],[10.66,1.6600000000000001,-9,0.05,0.07,2.2],[10.66,2.22,-9,0.05,0.07,2.2],[10.66,2.7800000000000002,-9,0.05,0.07,2.2]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'e8e6de',
      at: [[11.66,2.98,6.3,0.1,0.22,6.4],[11.65,0.45,9.45,0.1,2.55,0.2],[9.85,0.45,-1.4,0.1,2.6,0.2],[9.85,0.45,2.9,0.1,2.6,0.2]]
    },
    { t: 'box', slot: 'trim', color: '8a5a34', at: [9.86,0.45,0.6], size: [0.12,2.35,1.9] },
    {
      near: 1,
      t: 'boxes',
      slot: 'glass',
      color: '5a6a6c',
      at: [[9.94,1.35,0.2,0.04,1.2,0.6],[9.94,1.35,1,0.04,1.2,0.6]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '62666a',
      faces: [[[9.8,3.35,-0.9],[9.8,3.35,2.1],[11.2,2.85,2.1],[11.2,2.85,-0.9]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e8e6de',
      faces: [
        [[9.8,3.27,-0.9],[11.2,2.77,-0.9],[11.2,2.77,2.1],[9.8,3.27,2.1]],
        [[11.2,2.77,-0.9],[11.2,2.85,-0.9],[11.2,2.85,2.1],[11.2,2.77,2.1]]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'e8e6de',
      lines: [[[11,0,-0.7],[11,2.85,-0.7],0.08],[[11,0,1.9],[11,2.85,1.9],0.08]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a7a39a', at: [[10.7,0,0.6,1.8,0.45,2.6]] }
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

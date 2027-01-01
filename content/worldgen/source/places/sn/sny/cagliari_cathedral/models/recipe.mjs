// Cagliari Cathedral: Cagliari Cathedral: a pale stone Pisan Romanesque front with tiers of small arcades and three doors with mosaic lunettes, a square bell tower at its left, ochre walls behind and a tiled octagonal dome with a lantern over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cagliari_cathedral',
  title: 'Cagliari Cathedral',
  anchor: [9.11698206,39.21875514],
  heading: 93.57633437,
  description: 'Cagliari Cathedral: a pale stone Pisan Romanesque front with tiers of small arcades and three doors with mosaic lunettes, a square bell tower at its left, ochre walls behind and a tiled octagonal dome with a lantern over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'c0966c',
    wall2: 'd3c6aa',
    trim: 'ded3b8',
    roof: 'a4674c',
    base: 'a8906e',
    glass: '333a48',
    door: '4c3424',
    gold: 'c0983c'
  },
  mat: { wall: 'stucco', wall2: 'stone_marble', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [4.6,6,12.4,27,0] },
      h: 19,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.3, sillAt: 0.5, frame: 'ded3b8' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, gableColor: 'c0966c' }
    },
    {
      of: { rect: [-4.5,8,5.8,23,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.3, sillAt: 0.5, frame: 'ded3b8' },
      roof: { type: 'shed', down: 180, pitch: 18 }
    },
    {
      of: { rect: [13.6,8,5.6,23,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.3, sillAt: 0.5, frame: 'ded3b8' },
      roof: { type: 'shed', down: 0, pitch: 18 }
    },
    {
      of: { rect: [0.1,-3.2,38.4,11.4,0] },
      h: 17,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.3, sillAt: 0.5, frame: 'ded3b8' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4, gableColor: 'c0966c' }
    },
    {
      of: { rect: [5,-14,21,11,0] },
      h: 16,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.3, sillAt: 0.5, frame: 'ded3b8' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [-12.4,-14,13.4,9.6,0] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.2, h: 0.5 },
      roof: { type: 'hip', pitch: 20 }
    },
    { of: { rect: [17.6,-12,3.4,12,0] }, h: 12, floors: 2, face: 'blank', roof: { type: 'hip', pitch: 20 } },
    {
      of: { rect: [4.6,20.1,24,1.5,0] },
      h: 15.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'ded3b8',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.6,20.1,14.4,1.46,0] },
      y: 15.6,
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'ded3b8',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.15, gableColor: 'd3c6aa', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 7,
      edge: 0,
      depth: 0.34,
      thick: 0.28,
      color: 'd3c6aa',
      y: 0.1,
      h: 7.6,
      bay: 4.75,
      w: 3.4,
      open: 6.2
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 0,
      depth: 0.34,
      thick: 0.28,
      color: 'd3c6aa',
      y: 8.2,
      h: 3.4,
      bay: 1.7,
      w: 1.15,
      open: 2.7
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 0,
      depth: 0.34,
      thick: 0.28,
      color: 'd3c6aa',
      y: 12,
      h: 3.4,
      bay: 1.7,
      w: 1.15,
      open: 2.7
    },
    {
      t: 'arcade',
      mass: 8,
      edge: 0,
      depth: 0.34,
      thick: 0.28,
      color: 'd3c6aa',
      y: 0.6,
      h: 3.4,
      bay: 1.55,
      w: 1.05,
      open: 2.7
    },
    { t: 'bands', mass: 7, edges: [0], ys: [7.8,11.75], h: 0.35, out: 0.25, color: 'ded3b8' },
    { t: 'door', mass: 7, edge: 0, x: 7.25, w: 2, h: 3.6, color: '4c3424' },
    { t: 'box', at: [-0.15000000000000036,3.95,20.87], size: [1.6,1.2,0.08], color: 'a98638', near: 1 },
    { t: 'box', at: [-0.15000000000000036,4.1,20.92], size: [0.6,0.95,0.06], color: '394a78', near: 2 },
    { t: 'door', mass: 7, edge: 0, x: 12, w: 2.6, h: 4.6, color: '4c3424' },
    { t: 'box', at: [4.6,4.949999999999999,20.87], size: [2.08,1.2,0.08], color: 'a98638', near: 1 },
    { t: 'box', at: [4.6,5.1,20.92], size: [0.78,0.95,0.06], color: '394a78', near: 2 },
    { t: 'door', mass: 7, edge: 0, x: 16.75, w: 2, h: 3.6, color: '4c3424' },
    { t: 'box', at: [9.35,3.95,20.87], size: [1.6,1.2,0.08], color: 'a98638', near: 1 },
    { t: 'box', at: [9.35,4.1,20.92], size: [0.6,0.95,0.06], color: '394a78', near: 2 },
    { t: 'finial', at: [4.6,20.1], y: 22.6, kind: 'cross', h: 1.4 },
    {
      t: 'tower',
      at: [-10.2,17.2],
      w: 5.6,
      h: 27,
      stages: [2.2,1,1],
      belfry: { n: 2, w: 1.1, h: 0.66, head: 'round' },
      top: 'pyramid',
      topH: 2.4,
      topColor: 'a4674c'
    },
    {
      t: 'dome',
      at: [4.6,-3.2],
      y: 19,
      r: 6.2,
      n: 8,
      drum: 8,
      wins: 8,
      rise: 6.8,
      ribs: 8,
      shape: 'dome',
      dome: '94705a',
      lantern: 4,
      lanternR: 1.3,
      finial: 'cross',
      finialH: 1.6
    },
    { t: 'steps', mass: 7, edge: 0, w: 18, h: 0.6, n: 4, out: 1.6 }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

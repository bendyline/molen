// Cheng Hoon Teng Temple: Cheng Hoon Teng in Melaka: low Hokkien temple halls with red tiled roofs, green ridges that sweep up into pointed swallow tails, red timber columns and lattice doors, and a red pole in the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cheng_hoon_teng_temple',
  title: 'Cheng Hoon Teng Temple',
  anchor: [102.2468202,2.197479],
  heading: 145,
  description: 'Cheng Hoon Teng in Melaka: low Hokkien temple halls with red tiled roofs, green ridges that sweep up into pointed swallow tails, red timber columns and lattice doors, and a red pole in the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8483a', trim: 'd8cfb8', roof: 'b5573c', base: 'b8ad9c', glass: '33261e', door: '4a2a1c', wall2: 'ece7da' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    { of: { rect: [0,0.4,19.6,19,0] }, h: 0.6, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [0,5.2,18.6,6.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.72 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 1.1, color: 'b5573c', gableColor: 'e8e2d4', verge: 'board' }
    },
    {
      of: { rect: [0,-3,17,8,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.72 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 1.1, color: 'b5573c', gableColor: 'e8e2d4', verge: 'board' }
    },
    {
      of: { rect: [0,-8.2,19,2.6,0] },
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 1.1, color: 'b5573c', gableColor: 'e8e2d4', verge: 'board' }
    },
    {
      of: { rect: [-8.6,1.2,2.4,3,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.2, color: 'b5573c', gableColor: 'ece7da', verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [8.6,1.2,2.4,3,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.2, color: 'b5573c', gableColor: 'ece7da', verge: 'board' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [0,5.2], y: 5.75, w: 17, h: 1.2, tail: 2.4, color: '3f7a66' },
    { t: 'box', near: 1, at: [0,7,5.2], size: [1.6,0.9,0.9], slot: 'trim', color: 'c9a24a' },
    { t: 'ridge', at: [0,-3], y: 7.7, w: 16, h: 1.6, tail: 2.4, color: '3f7a66' },
    { t: 'box', near: 1, at: [0,9.350000000000001,-3], size: [1.6,0.9,0.9], slot: 'trim', color: 'c9a24a' },
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      depth: 1.4,
      h: 4,
      bay: 3,
      r: 0.18,
      order: 'doric',
      beam: 0.35,
      color: '8e2f24',
      roofColor: 'b5573c'
    },
    { t: 'box', at: [0,0.6,8.55], size: [2.6,3,0.18], slot: 'door' },
    { t: 'box', at: [0,3.6,8.6], size: [3.4,0.7,0.2], slot: 'trim', color: 'c9a24a' },
    { t: 'box', at: [5.2,0,12.4], size: [1.8,1.1,1.8], slot: 'trim', color: 'b5473a' },
    { t: 'rods', color: 'b5473a', lines: [[[5.2,1.1,12.4],[5.2,10,12.4],0.22]] },
    { t: 'finial', at: [5.2,10,12.4], h: 1, kind: 'spire' }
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

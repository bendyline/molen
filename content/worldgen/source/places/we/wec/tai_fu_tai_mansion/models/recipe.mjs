// Tai Fu Tai Mansion: Tai Fu Tai Mansion, the 1865 residence of the scholar-gentry Man family in San Tin: a gray brick front hall with a recessed doorway under a red name board, friezes under the eaves and a ridge with curling ends, between lower side wings and round a courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tai_fu_tai_mansion',
  title: 'Tai Fu Tai Mansion',
  anchor: [114.076412,22.4996569],
  heading: -0.172295,
  description: 'Tai Fu Tai Mansion, the 1865 residence of the scholar-gentry Man family in San Tin: a gray brick front hall with a recessed doorway under a red name board, friezes under the eaves and a ridge with curling ends, between lower side wings and round a courtyard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: 'a6a6a0',
    wall2: 'b7aa98',
    trim: 'd9d3c6',
    roof: '4f4b47',
    base: 'cdbda9',
    glass: '2c2a28',
    door: '2a2522',
    gold: 'd2a63f'
  },
  mat: { wall: 'brick', wall2: 'stone_granite', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [1.75,5.4,10.9,5.8,0] },
      h: 5.5,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 1.15, gables: [1,3], trim: '5a4a3a' }
    },
    {
      of: { rect: [1.75,-6.1,10.9,7.6,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, gables: [1,3], trim: '5a4a3a' }
    },
    {
      of: { rect: [-2.1,0.1,3.2,4.9,0] },
      h: 4.9,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, trim: '5a4a3a' }
    },
    {
      of: { rect: [5.6,0.1,3.2,4.9,0] },
      h: 4.9,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, trim: '5a4a3a' }
    },
    {
      of: { rect: [-1.75,8.8,3.9,0.96,0] },
      y: 0.02,
      h: 4.75,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.05 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.25,8.8,3.9,0.96,0] },
      y: 0.02,
      h: 4.75,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.05 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.5,8.3,7.5,7.8,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'flat', parapet: 0.5, color: '6b665f' }
    },
    {
      of: { rect: [-7.6,5.6,5.6,3.6,0] },
      y: 3.5,
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-7.5,1.1,7.5,6.4,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 0.8, h: 0.22, sillAt: 0.6 },
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-7.5,-6,7.5,7.6,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 0.8, h: 0.22, sillAt: 0.6 },
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [9.45,5.8,4.5,6.6,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'cottage', bay: 4, w: 0.8, h: 0.22, sillAt: 0.6 } },
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, gables: [1,3], verge: 'coped' }
    },
    {
      of: { rect: [9.45,-0.5,4.5,5.8,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'cottage', bay: 4, w: 0.8, h: 0.22, sillAt: 0.6 } },
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, gables: [1,3], verge: 'coped' }
    },
    {
      of: { rect: [9.45,-6.7,4.5,6.4,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'cottage', bay: 4, w: 0.8, h: 0.22, sillAt: 0.6 } },
      base: { h: 0.6, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, gables: [1,3], verge: 'coped' }
    }
  ],
  parts: [
    { t: 'ridge', at: [1.75,5.4], w: 10.9, y: 6.75, h: 0.75, d: 0.4, tail: 1.15, color: '4c5654' },
    { t: 'box', at: [1.75,6.72,5.4], size: [9.3,0.62,0.46], slot: 'trim', color: '4c5654' },
    { t: 'box', at: [1.75,6.95,5.4], size: [7.6,0.3,0.56], slot: 'trim', color: 'c9c3b4' },
    { t: 'box', at: [1.75,7.62,-6.1], size: [9.3,0.62,0.46], slot: 'trim', color: '4c5654' },
    { t: 'ridge', at: [1.75,-6.1], w: 10.9, y: 7.7, h: 0.7, d: 0.4, tail: 1.1, color: '4c5654' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      y: 0.02,
      w: 3,
      h: 3.9,
      d: 0.25,
      doorW: 1.55,
      doorH: 2.9,
      slot: 'base',
      color: 'cdbda9',
      head: 'flat',
      surround: 'flat',
      steps: 0
    },
    { t: 'relief', mass: 0, edge: 0, w: 2, y: 4.02, h: 0.85, d: 0.34, color: 'c23a2c' },
    { t: 'relief', mass: 0, edge: 0, w: 1.5, y: 4.25, h: 0.38, d: 0.38, color: 'e0b75c' },
    { t: 'relief', mass: 4, edge: 0, w: 3.7, y: 3.55, h: 1.05, d: 0.06, color: 'e2ddd0' },
    { t: 'relief', mass: 4, edge: 0, w: 3.3, y: 3.68, h: 0.42, d: 0.1, color: '3f4a48' },
    { t: 'relief', mass: 4, edge: 0, w: 3.6, y: 4.24, h: 0.24, d: 0.1, color: '5a4436' },
    { t: 'relief', mass: 5, edge: 0, w: 3.7, y: 3.55, h: 1.05, d: 0.06, color: 'e2ddd0' },
    { t: 'relief', mass: 5, edge: 0, w: 3.3, y: 3.68, h: 0.42, d: 0.1, color: '3f4a48' },
    { t: 'relief', mass: 5, edge: 0, w: 3.6, y: 4.24, h: 0.24, d: 0.1, color: '5a4436' },
    { t: 'door', mass: 6, edge: 0, x: 5.9, w: 1.2, h: 2.3, surround: 'flat', color: '3a2f28' },
    { t: 'door', mass: 10, edge: 0, x: 1.7, w: 1.1, h: 2.3, surround: 'flat', color: '3a2f28' },
    { t: 'relief', mass: 0, edge: 2, w: 10.6, y: 4.5, h: 0.5, d: 0.05, color: '3f4a48' },
    { t: 'door', mass: 1, edge: 0, w: 4.2, h: 4.2, surround: 'flat', color: '3a2f28' },
    { t: 'relief', mass: 2, edge: 1, w: 4.4, y: 3.6, h: 0.7, d: 0.08, color: '6b3a2e' },
    { t: 'relief', mass: 3, edge: 3, w: 4.4, y: 3.6, h: 0.7, d: 0.08, color: '6b3a2e' }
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

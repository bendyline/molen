// Fulham Palace: Fulham Palace, home of the Bishops of London: Tudor courtyard ranges of dark red brick under steep tile roofs with a clock-turreted porch tower and a fountain, and a later stock-brick east wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fulham_palace',
  title: 'Fulham Palace',
  anchor: [-0.21568477,51.47050999],
  heading: 30.379,
  description: 'Fulham Palace, home of the Bishops of London: Tudor courtyard ranges of dark red brick under steep tile roofs with a clock-turreted porch tower and a fountain, and a later stock-brick east wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-1.83,32.89],[15.69,32.97],[15.84,24.04],[-1.83,24.06]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c503c', trim: 'd9d0bc', roof: '7d4a39', base: '6e4a3a', glass: '323c44', door: '3a2a22', wall2: 'a98b63' },
  mat: { wall: 'brick', roof: 'tile_ceramic', wall2: 'brick' },
  masses: [
    {
      of: { ring: [[-39.3,16.5],[-29.6,-21.5],[-24.2,-19.8],[-33.4,17.8]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'coped' }
    },
    {
      of: { ring: [[-28,-22.6],[2,-23.4],[1.5,-10.2],[-25.6,-14.2]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[-35,16.8],[-30.4,7.8],[1,16.2],[-8.6,24.8]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'coped' },
      y: 0.04
    },
    {
      of: { rect: [5.2,-3.2,9.6,37.6,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.8, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [24.15,-21.2,28.7,8.399999999999999,0] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: 'georgian',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { rect: [24.15,2.4,28.7,10.399999999999999,0] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: 'georgian',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { rect: [32.3,-9.9,12.600000000000001,14.2,0] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: 'georgian',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, verge: 'coped' }
    },
    {
      of: { rect: [-1.9,1,5.3999999999999995,6,0] },
      h: 12,
      floors: 3,
      face: 'blank',
      faces: { "3": { style: 'tudor', bay: 3, w: 2, rows: { "0": 'blank' } } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: true },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 8, edge: 3, w: 2.6, h: 3.2, head: 'pointed', steps: 0 },
    {
      t: 'cupola',
      at: [-2,1],
      y: 12.8,
      r: 1.3,
      drum: 2.2,
      rise: 1.1,
      n: 8,
      shape: 'ogee',
      dome: '5f6d72',
      lantern: false
    },
    { t: 'clock', mass: 8, edge: 3, y: 10.6, r: 0.8 },
    { t: 'finial', at: [-2,1], y: 17, kind: 'vane', h: 1.8 },
    {
      t: 'chimneys',
      at: [[-32,-8,13,1,1.4],[-35,6,13,1,1.4],[-14,-19,13,1.4,1],[-18,16,13,1.4,1],[5,-15,15,1,1.4],[5,8,15,1,1.4]],
      pots: 2
    },
    { t: 'dormers', mass: 3, edge: 3, n: 3, w: 1.8, h: 1.5, roof: 'gable' },
    { t: 'turned', at: [-15,0], n: 12, color: 'b9a78a', layers: [[0,3.4],[0.9,3.4]] },
    { t: 'turned', at: [-15,0], n: 12, color: '4c6a72', layers: [[0.9,2.8],[1,2.8]] }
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

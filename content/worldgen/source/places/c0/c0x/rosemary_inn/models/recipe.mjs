// Rosemary Inn: Rosemary Inn, the rustic lakeshore resort of the 1910s on Lake Crescent: low lodge wings faced in weathered cedar shingles with white trimmed windows, shake roofs with white gables and a porch on posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rosemary_inn',
  title: 'Rosemary Inn',
  anchor: [-123.794069,48.05949063],
  heading: 0,
  description: 'Rosemary Inn, the rustic lakeshore resort of the 1910s on Lake Crescent: low lodge wings faced in weathered cedar shingles with white trimmed windows, shake roofs with white gables and a porch on posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7d6a58', trim: 'd8d4c6', roof: '4a4a44', base: '5a4e40', glass: '2e3636', door: '5c4a3a' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-3.0999999999999996,-10.1,27.8,9,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 2.9, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'd8d4c6', frame: 'd8d4c6' },
      cornice: 'eaves',
      corniceColor: 'd8d4c6',
      base: { h: 0.45, color: '5a4e40' },
      roof: { type: 'gable', pitch: 30, over: 0.8, color: '4a4a44', cap: '3a3a34', gableColor: 'd8d4c6', verge: 'board', dir: 0 }
    },
    {
      of: { rect: [1.9000000000000004,-4.5,17.8,2.1999999999999997,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'd8d4c6', frame: 'd8d4c6' },
      cornice: 'eaves',
      corniceColor: 'd8d4c6',
      base: { h: 0.45, color: '5a4e40' },
      roof: { type: 'shed', pitch: 14, down: 90, color: '4a4a44' },
      y: 0.02
    },
    {
      of: { rect: [10.200000000000001,-1.7,13.200000000000001,3.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'd8d4c6', frame: 'd8d4c6' },
      cornice: 'eaves',
      corniceColor: 'd8d4c6',
      base: { h: 0.45, color: '5a4e40' },
      roof: { type: 'gable', pitch: 30, over: 0.8, color: '4a4a44', cap: '3a3a34', gableColor: 'd8d4c6', verge: 'board', dir: 0 },
      y: 0.04
    },
    {
      of: { rect: [7.15,7.4,8.7,15.2,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'd8d4c6', frame: 'd8d4c6' },
      cornice: 'eaves',
      corniceColor: 'd8d4c6',
      base: { h: 0.45, color: '5a4e40' },
      roof: {
        type: 'gable',
        pitch: 34,
        over: 0.8,
        color: '4a4a44',
        cap: '3a3a34',
        gableColor: 'd8d4c6',
        verge: 'board',
        dir: 90
      }
    }
  ],
  parts: [
    { t: 'box', at: [-2.3,0.15,0], size: [9.4,0.3,6.8], color: '6a5844' },
    { t: 'box', at: [-6.6,0.45,3], size: [0.2,2.5,0.2], color: 'd8d4c6' },
    { t: 'box', at: [-4.3,0.45,3], size: [0.2,2.5,0.2], color: 'd8d4c6' },
    { t: 'box', at: [-2,0.45,3], size: [0.2,2.5,0.2], color: 'd8d4c6' },
    { t: 'box', at: [0.2999999999999998,0.45,3], size: [0.2,2.5,0.2], color: 'd8d4c6' },
    { t: 'box', at: [2.5999999999999996,0.45,3], size: [0.2,2.5,0.2], color: 'd8d4c6' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4a44',
      faces: [[[-7.2,3.05,3.5],[2.8,3.05,3.5],[2.8,3.75,-3.4],[-7.2,3.75,-3.4]]]
    },
    { t: 'box', at: [-2.2,2.85,3.3], size: [10,0.2,0.18], color: 'd8d4c6' },
    {
      t: 'rods',
      lines: [
        [[-6.6,1.35,3],[-0.1,1.35,3],0.05],
        [[-6.6,0.45,3],[-6.6,1.35,3],0.05],
        [[-6.01,0.45,3],[-6.01,1.35,3],0.05],
        [[-5.42,0.45,3],[-5.42,1.35,3],0.05],
        [[-4.83,0.45,3],[-4.83,1.35,3],0.05],
        [[-4.24,0.45,3],[-4.24,1.35,3],0.05],
        [[-3.65,0.45,3],[-3.65,1.35,3],0.05],
        [[-3.0599999999999996,0.45,3],[-3.0599999999999996,1.35,3],0.05],
        [[-2.4699999999999998,0.45,3],[-2.4699999999999998,1.35,3],0.05],
        [[-1.88,0.45,3],[-1.88,1.35,3],0.05],
        [[-1.29,0.45,3],[-1.29,1.35,3],0.05],
        [[-0.7000000000000002,0.45,3],[-0.7000000000000002,1.35,3],0.05],
        [[-0.11000000000000032,0.45,3],[-0.11000000000000032,1.35,3],0.05]
      ],
      color: 'd8d4c6',
      near: 1
    },
    { t: 'door', at: [1.2,-3.33], deg: 0, w: 1.2, h: 2.4, steps: 1, color: '5c4a3a', surround: 'd8d4c6', lights: [2,3] },
    { t: 'steps', at: [1.2,3.4], w: 2.2, n: 2, h: 0.45, out: 0 },
    { t: 'window', at: [7.1,15.06], deg: 0, y: 4.2, w: 1.4, h: 0.9, lights: [3,2], frame: 'd8d4c6', head: 'flat' },
    { t: 'chimneys', color: '8a7e70', at: [[-8,-10.1,9.2,1.1,1.1],[7.2,5,7.6,0.9,0.9]] }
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

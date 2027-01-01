// Westfries Museum: The Westfries Museum in the Statencollege on the Roode Steen in Hoorn: a tall, narrow grey stone facade of 1632 with columns, stacked cornices, yellow and blue shutters and a stepped gable crowned with lions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westfries_museum',
  title: 'Westfries Museum',
  anchor: [5.05879941,52.63918079],
  heading: -24.228,
  description: 'The Westfries Museum in the Statencollege on the Roode Steen in Hoorn: a tall, narrow grey stone facade of 1632 with columns, stacked cornices, yellow and blue shutters and a stepped gable crowned with lions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8e4a36', wall2: 'b4b0a4', trim: 'd8d2c2', base: '6e6a62', roof: '555a62', glass: '2e3a44', door: '2a2622' },
  mat: { wall: 'brick', wall2: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { ring: [[10.6,-8.7],[-14.2,-8.7],[-14.2,0.1],[12,0.1]] },
      h: 11.5,
      floors: [4.6,3.8,3.1],
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.66, shutters: { color: 'd9b23a', kind: 'board' } },
      faces: { "0": { style: 'georgian', bay: 3.6, w: 1.1, h: 0.6, shutters: { color: 'd9b23a', kind: 'board' } }, "3": 'blank' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.15, gables: [1,3], verge: 'coped' }
    },
    {
      of: { ring: [[13.4,6],[-14.2,6],[-14.2,14],[13.4,14]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.64, shutters: { color: 'd9b23a', kind: 'board' } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped' }
    },
    {
      of: { ring: [[0.6,0.1],[-12.8,0.1],[-12.8,6],[0.6,6]] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3, shutters: { color: 'd9b23a', kind: 'board' } },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[9.6,-13],[-14.3,-13],[-14.3,-8.7],[9.6,-8.7]] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3, shutters: { color: 'd9b23a', kind: 'board' } },
      roof: { type: 'gable', pitch: 40, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 3,
      shape: [[0,1],[0.1,0.97],[0.16,0.83],[0.34,0.83],[0.34,0.66],[0.44,0.56],[0.58,0.52],[0.58,0.36],[0.7,0.28],[0.8,0.24],[0.8,0.07],[1,0.05],[1,0]],
      h: 9.4,
      thick: 0.6,
      out: 0.14,
      finial: 'ball',
      color: 'b4b0a4'
    },
    { t: 'canopy', mass: 0, edge: 3, w: 9.2, depth: 0.45, y: 4.55, color: 'd8d2c2' },
    { t: 'canopy', mass: 0, edge: 3, w: 9.2, depth: 0.45, y: 8.35, color: 'd8d2c2' },
    { t: 'canopy', mass: 0, edge: 3, w: 9.3, depth: 0.45, y: 11.45, color: 'd8d2c2' },
    { t: 'canopy', mass: 0, edge: 3, w: 6.4, depth: 0.45, y: 13.8, color: 'd8d2c2' },
    { t: 'canopy', mass: 0, edge: 3, w: 3.8, depth: 0.45, y: 16.2, color: 'd8d2c2' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.1781609195402299,
      y: 5.1,
      w: 1.7,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.5,
      y: 5.1,
      w: 1.7,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.8218390804597702,
      y: 5.1,
      w: 1.7,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.1781609195402299,
      y: 8.9,
      w: 1.7,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.5,
      y: 8.9,
      w: 1.7,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.8218390804597702,
      y: 8.9,
      w: 1.7,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'd8d2c2'
    },
    { t: 'window', mass: 0, edge: 3, y: 12.1, w: 1.6, h: 1.5, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 3, w: 1.8, h: 3.4, head: 'round', steps: 2 },
    { t: 'chimneys', at: [[-4,-3,18,1,0.8],[8,10,13,1,0.8]] }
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

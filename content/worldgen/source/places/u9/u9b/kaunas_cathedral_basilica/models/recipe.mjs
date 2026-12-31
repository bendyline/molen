// Kaunas Cathedral Basilica: Kaunas Cathedral Basilica of Saints Peter and Paul: a very large red brick Gothic basilica with buttressed sides, red tiled roofs, a gabled west front with white blind panels and one square tower with white-framed openings and a low red cap at its corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaunas_cathedral_basilica',
  title: 'Kaunas Cathedral Basilica',
  anchor: [23.8890156,54.8972156],
  heading: 111,
  description: 'Kaunas Cathedral Basilica of Saints Peter and Paul: a very large red brick Gothic basilica with buttressed sides, red tiled roofs, a gabled west front with white blind panels and one square tower with white-framed openings and a low red cap at its corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '94503c', trim: 'e2dccd', roof: 'a04c3a', base: '7a4a3c', glass: '333c4a', door: '8a6a4a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.3,2.2,17,71,0] },
      h: 24,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 7.4,
        w: 1.6,
        h: 0.2,
        sillAt: 0.76,
        lights: [2,4],
        frame: 'e2dccd',
        surround: 'arch',
        trim: 'e2dccd'
      },
      cornice: 'corbel',
      corniceColor: 'e2dccd',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '94503c', verge: 'coped' }
    },
    {
      of: { rect: [-13,2.2,8.8,71,0] },
      h: 16.5,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 7.4,
        w: 2.4,
        h: 0.7,
        sillAt: 0.18,
        lights: [2,4],
        frame: 'e2dccd',
        surround: 'arch',
        trim: 'e2dccd'
      },
      cornice: 'corbel',
      corniceColor: 'e2dccd',
      roof: { type: 'shed', down: 180, pitch: 34 }
    },
    {
      of: { rect: [12.4,-4.2,8.8,60,0] },
      h: 16.5,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 7.4,
        w: 2.4,
        h: 0.7,
        sillAt: 0.18,
        lights: [2,4],
        frame: 'e2dccd',
        surround: 'arch',
        trim: 'e2dccd'
      },
      cornice: 'corbel',
      corniceColor: 'e2dccd',
      roof: { type: 'shed', down: 0, pitch: 34 }
    },
    {
      of: { rect: [-3.4,38.6,24,1.8,0] },
      h: 23,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: 'e2dccd',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.15, gableColor: '94503c', verge: 'coped' }
    },
    {
      of: { ring: [[-8.4,-33.2],[-8.4,-35.8],[-4.2,-40.1],[3.2,-40.1],[7.4,-35.8],[7.4,-33.2]] },
      h: 22,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.18,
        lights: [2,4],
        frame: 'e2dccd',
        surround: 'arch',
        trim: 'e2dccd'
      },
      cornice: 'corbel',
      corniceColor: 'e2dccd',
      roof: { type: 'hip', pitch: 44 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 1, edges: [3], bay: 7.4, w: 1.4, d: 1.6, h: 16, pinnacle: 0 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 7.4, w: 1.4, d: 1.6, h: 16, pinnacle: 0 },
    {
      t: 'tower',
      at: [11.4,33.8],
      w: 10.4,
      h: 41,
      y: 0,
      stages: [2.2,1,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.7, h: 0.66, head: 'round' },
      top: 'pyramid',
      topH: 6,
      topColor: 'a04c3a'
    },
    { t: 'bands', mass: 3, edges: [0], ys: [15.5,22.6], h: 0.5, out: 0.3, color: 'e2dccd' },
    {
      t: 'tower',
      at: [11.4,33.8],
      r: 1,
      n: 8,
      y: 45,
      h: 2.6,
      color: '94503c',
      belfry: false,
      top: 'spire',
      topH: 5,
      topColor: 'a04c3a',
      finial: 'cross'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 4.4,
      y: 17,
      w: 1.7,
      h: 4,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 8.2,
      y: 17,
      w: 1.7,
      h: 4,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 12,
      y: 17,
      w: 1.7,
      h: 5,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 15.8,
      y: 17,
      w: 1.7,
      h: 4,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 19.6,
      y: 17,
      w: 1.7,
      h: 4,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 9.4,
      y: 24.5,
      w: 1.3,
      h: 3.6,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 12,
      y: 24.5,
      w: 1.3,
      h: 5,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 14.6,
      y: 24.5,
      w: 1.3,
      h: 3.6,
      head: 'pointed',
      glass: 'd8d2c2',
      frame: 'e2dccd',
      lights: [1,1]
    },
    { t: 'window', mass: 3, edge: 0, x: 12, y: 8.6, w: 3.6, h: 6.4, head: 'pointed', lights: [3,4], frame: 'e2dccd' },
    { t: 'box', at: [-3.4,5.4,39.6], size: [5.6,2.4,0.2], color: 'e2dccd' },
    { t: 'door', mass: 3, edge: 0, x: 12, w: 4, h: 6, head: 'pointed', color: '8a6a4a' },
    { t: 'finial', at: [-3.4,38.6], y: 33.8, kind: 'cross', h: 2 }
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

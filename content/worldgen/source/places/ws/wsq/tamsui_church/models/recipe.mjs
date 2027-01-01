// Tamsui Church: Red brick Gothic church of 1932 style: a square tower with pointed windows and a small pyramid roof left of a steep gable, and a long white stair up to the pointed door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tamsui_church',
  title: 'Tamsui Church',
  anchor: [121.43850201,25.17201071],
  heading: 26.56505118,
  description: 'Red brick Gothic church of 1932 style: a square tower with pointed windows and a small pyramid roof left of a steep gable, and a long white stair up to the pointed door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a94c36', trim: 'e4ddcd', roof: '5a5c5e', base: '8a8478', glass: '34445a', door: '5a2e20' },
  mat: { wall: 'brick', trim: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[-6.2,10.2],[7.2,10.2],[7.1,-11.2],[-6.2,-11.2]] },
      h: 9.6,
      floors: [3,6.6],
      face: {
        style: 'lancet',
        bay: 3.9,
        w: 1.45,
        h: 0.66,
        sillAt: 0.14,
        surround: 'hood',
        trim: 'e4ddcd',
        rows: { "0": { style: 'arched', w: 1, h: 0.5, sillAt: 0.25 } }
      },
      faces: { "0": 'blank' },
      base: { h: 0.5, color: '8a8478' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8a3a2a',
      pilasters: { bay: 3.9, w: 0.55, d: 0.3 },
      roof: { type: 'gable', dir: 90, pitch: 35, over: 0.3, verge: 'coped', color: '5a5c5e', gableColor: 'a94c36' }
    },
    {
      of: { rect: [-4.95,9.15,4.4,4.6,0] },
      y: 0.02,
      h: 15.6,
      floors: [3,4.6,3.6,4.4],
      face: 'blank',
      base: { h: 0.5, color: '8a8478' },
      courses: [1,3],
      cornice: 'corbel',
      corniceColor: 'e4ddcd',
      pilasters: { bay: 4.4, w: 0.55, d: 0.22 },
      roof: { type: 'pyramid', rise: 3, over: 0.15, color: '8a6a58' }
    },
    {
      of: { rect: [1,11.35,4,2.4,0] },
      y: 0.02,
      h: 8,
      floors: [3,5],
      face: 'blank',
      base: { h: 0.5, color: '8a8478' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e4ddcd',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 90, pitch: 22, over: 0.25, verge: 'coped', color: '8a4a3a', gableColor: 'a94c36' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 3.6, w: 1.5, h: 3.4, head: 'pointed', lights: [2,3], surround: 'hood' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 8.1,
      x: 1.6500000000000001,
      w: 0.75,
      h: 2.4,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 11.9,
      x: 1.6500000000000001,
      w: 0.75,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    { t: 'window', mass: 1, edge: 0, y: 8.1, x: 2.75, w: 0.75, h: 2.4, head: 'pointed', lights: [1,2], surround: 'hood' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 11.9,
      x: 2.75,
      w: 0.75,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    { t: 'window', mass: 1, edge: 3, y: 3.6, w: 1.5, h: 3.4, head: 'pointed', lights: [2,3], surround: 'hood' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 8.1,
      x: 1.7499999999999998,
      w: 0.75,
      h: 2.4,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 11.9,
      x: 1.7499999999999998,
      w: 0.75,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 8.1,
      x: 2.8499999999999996,
      w: 0.75,
      h: 2.4,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 11.9,
      x: 2.8499999999999996,
      w: 0.75,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      surround: 'hood'
    },
    { t: 'window', mass: 1, edge: 0, y: 0.5, w: 1.1, h: 2, head: 'round', surround: 'arch' },
    {
      t: 'turned',
      at: [-7.1,6.9],
      layers: [[15.4,0.32],[16.6,0.3],[16.7,0.42],[17.7,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    {
      t: 'turned',
      at: [-2.8000000000000003,6.9],
      layers: [[15.4,0.32],[16.6,0.3],[16.7,0.42],[17.7,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    {
      t: 'turned',
      at: [-7.1,11.4],
      layers: [[15.4,0.32],[16.6,0.3],[16.7,0.42],[17.7,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    {
      t: 'turned',
      at: [-2.8000000000000003,11.4],
      layers: [[15.4,0.32],[16.6,0.3],[16.7,0.42],[17.7,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    { t: 'finial', at: [-4.95,9.15], y: 18.6, h: 1.1, kind: 'spire' },
    { t: 'door', mass: 2, edge: 0, w: 2, h: 3.3, y: 3, head: 'pointed', surround: 'arch', color: '5a2e20' },
    { t: 'relief', mass: 2, edge: 0, w: 3.2, h: 0.55, y: 6.7, d: 0.14, color: 'e4ddcd' },
    { t: 'box', at: [1,0,12.7], size: [2.8,3,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,12.99], size: [2.8,2.824,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,13.28], size: [2.8,2.647,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,13.57], size: [2.8,2.471,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,13.86], size: [2.8,2.294,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,14.15], size: [2.8,2.118,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,14.44], size: [2.8,1.941,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,14.73], size: [2.8,1.765,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,15.02], size: [2.8,1.588,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,15.31], size: [2.8,1.412,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,15.6], size: [2.8,1.235,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,15.89], size: [2.8,1.059,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,16.18], size: [2.8,0.882,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,16.47], size: [2.8,0.706,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,16.76], size: [2.8,0.529,0.29], color: 'cbc6ba' },
    { t: 'box', at: [1,0,17.05], size: [2.8,0.353,0.29], color: 'd8d4ca' },
    { t: 'box', at: [1,0,17.34], size: [2.8,0.176,0.29], color: 'cbc6ba' },
    { t: 'window', mass: 0, edge: 0, x: 5.7, y: 9, w: 0.8, h: 1.8, head: 'pointed', lights: [1,2], surround: 'hood' },
    { t: 'window', mass: 0, edge: 0, x: 7.2, y: 9, w: 0.8, h: 2.3, head: 'pointed', lights: [1,2], surround: 'hood' },
    { t: 'window', mass: 0, edge: 0, x: 8.7, y: 9, w: 0.8, h: 1.8, head: 'pointed', lights: [1,2], surround: 'hood' },
    { t: 'rose', mass: 0, edge: 0, x: 7.2, y: 12, r: 0.55, petals: 6 },
    { t: 'window', mass: 0, edge: 0, x: 10.8, y: 4.2, w: 1.05, h: 3.2, head: 'pointed', lights: [2,3], surround: 'hood' },
    { t: 'window', mass: 0, edge: 0, x: 12.4, y: 4.2, w: 1.05, h: 3.2, head: 'pointed', lights: [2,3], surround: 'hood' },
    { t: 'window', mass: 0, edge: 0, x: 10.9, y: 1, w: 0.9, h: 1.5, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 12.5, y: 1, w: 0.9, h: 1.5, head: 'round' },
    { t: 'finial', at: [0.5,10.2], y: 14.4, h: 1, kind: 'cross' },
    {
      t: 'turned',
      at: [-2.6,10.25],
      layers: [[9.2,0.3],[10.4,0.28],[10.5,0.38],[11.6,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    {
      t: 'turned',
      at: [7,10.25],
      layers: [[9.2,0.3],[10.4,0.28],[10.5,0.38],[11.6,0.03]],
      n: 4,
      deg: 45,
      color: 'e4ddcd'
    },
    {
      t: 'rods',
      color: 'ece8dc',
      lines: [
        [[-0.6499999999999999,4.05,12.7],[-0.6499999999999999,1.2,17.4],0.14],
        [[-0.6499999999999999,0,17.4],[-0.6499999999999999,1.3,17.4],0.22],
        [[-0.6499999999999999,2.836,13.021],[-0.6499999999999999,3.836,13.021],0.08],
        [[-0.6499999999999999,2.407,13.664],[-0.6499999999999999,3.407,13.664],0.08],
        [[-0.6499999999999999,1.979,14.307],[-0.6499999999999999,2.979,14.307],0.08],
        [[-0.6499999999999999,1.55,14.95],[-0.6499999999999999,2.55,14.95],0.08],
        [[-0.6499999999999999,1.121,15.593],[-0.6499999999999999,2.121,15.593],0.08],
        [[-0.6499999999999999,0.693,16.236],[-0.6499999999999999,1.693,16.236],0.08],
        [[-0.6499999999999999,0.264,16.879],[-0.6499999999999999,1.264,16.879],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'ece8dc',
      lines: [
        [[2.65,4.05,12.7],[2.65,1.2,17.4],0.14],
        [[2.65,0,17.4],[2.65,1.3,17.4],0.22],
        [[2.65,2.836,13.021],[2.65,3.836,13.021],0.08],
        [[2.65,2.407,13.664],[2.65,3.407,13.664],0.08],
        [[2.65,1.979,14.307],[2.65,2.979,14.307],0.08],
        [[2.65,1.55,14.95],[2.65,2.55,14.95],0.08],
        [[2.65,1.121,15.593],[2.65,2.121,15.593],0.08],
        [[2.65,0.693,16.236],[2.65,1.693,16.236],0.08],
        [[2.65,0.264,16.879],[2.65,1.264,16.879],0.08]
      ]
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

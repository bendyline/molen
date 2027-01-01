// Tainan Confucian Temple: Great Accomplishment Hall of the Tainan Confucian Temple: a red hall under two sweeping orange tile roofs with swallowtail ridges, inside a court of red-walled side corridors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tainan_confucian_temple',
  title: 'Tainan Confucian Temple',
  anchor: [120.2040878,22.9905066],
  heading: 0,
  description: 'Great Accomplishment Hall of the Tainan Confucian Temple: a red hall under two sweeping orange tile roofs with swallowtail ridges, inside a court of red-walled side corridors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a93d2a', wall2: 'bb4a33', trim: 'e8e0d0', roof: 'b4603a', base: 'a59d8e', glass: '3a2420', door: '6e2418' },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.2,-5,16,19,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.2,-5.6,11,12.6,0] },
      y: 1,
      h: 6,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.72, glass: '3a2018', frame: '7a2a1c' },
      faces: { "1": 'blank', "3": 'blank' },
      roof: { type: 'flared', rise: 2.6, top: 2, over: 2.6, lift: 0.9, trim: 'e8e0d0' },
      cornice: 'none'
    },
    {
      of: { rect: [0.2,-5.6,9.4,9.4,0] },
      y: 7.6,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.3, h: 0.6, glass: '3a2018', frame: 'e0c070' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 2.4, lift: 1.1, gablet: 0.5, trim: 'e8e0d0', gableColor: 'a93d2a', dir: 0 }
    },
    {
      of: { rect: [-15.6,3.5,8,49,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'shoji', bay: 4.2, w: 1.4, h: 0.66, frame: '7a2a1c' },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [15.9,3.5,7.6,49,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'shoji', bay: 4.2, w: 1.4, h: 0.66, frame: '7a2a1c' },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [0.2,-21.6,22,8,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, frame: '7a2a1c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.9 }
    },
    {
      of: { rect: [0.2,29.6,17,7,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 1.8, h: 0.7, frame: '7a2a1c' },
      cornice: 'none',
      roof: { type: 'flared', rise: 2.6, over: 1.2, lift: 0.6, trim: 'e8e0d0' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      near: 2,
      mass: 1,
      edges: [0,1,2,3],
      y: 0,
      h: 5,
      depth: 1.7,
      bay: 2.2,
      r: 0.22,
      color: 'a93d2a',
      roof: 0
    },
    { t: 'ridge', at: [0.2,-5.6], y: 13.5, w: 9.6, h: 1.3, tail: 1.8, color: 'e8e0d0', deg: 0 },
    {
      t: 'turned',
      at: [0.2,-5.6],
      layers: [[13.9,0.55],[14.4,0.55],[14.5,0.3],[14.9,0.42],[15.1,0.2],[15.6,0.3],[15.75,0.1],[16.6,0.06]],
      color: 'd8d2c0',
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '5f9a78',
      lines: [
        [[-2.92,14,-5.6],[-2.2,14.9,-5.6],0.22],
        [[-2.2,14.9,-5.6],[-1.24,14.2,-5.6],0.2],
        [[-1.24,14.2,-5.6],[-0.76,15.1,-5.6],0.18]
      ]
    },
    {
      t: 'rods',
      color: '5f9a78',
      lines: [
        [[3.32,14,-5.6],[2.6,14.9,-5.6],0.22],
        [[2.6,14.9,-5.6],[1.64,14.2,-5.6],0.2],
        [[1.64,14.2,-5.6],[1.16,15.1,-5.6],0.18]
      ]
    },
    { t: 'box', at: [-5.6,1,3.6], size: [2.6,1.7,1], color: 'b94430', slot: 'wall2' },
    { t: 'box', at: [6,1,3.6], size: [2.6,1.7,1], color: 'b94430', slot: 'wall2' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 4.6, h: 1, out: 1.8 },
    { t: 'box', at: [0.2,1.01,2.6], size: [2.6,0.1,3.6], color: 'cfc8b8', slot: 'trim' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

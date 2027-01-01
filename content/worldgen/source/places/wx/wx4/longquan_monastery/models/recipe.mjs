// Longquan Monastery: Longquan Monastery at the foot of the hills north-west of Beijing: the small old gate hall with faded red walls, one arched doorway and a grey tile roof between two low side gates, with small halls beside it, below a large grey brick building with red windows and tiled gable roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'longquan_monastery',
  title: 'Longquan Monastery',
  anchor: [116.08465437,40.10245762],
  heading: -37.0928373,
  description: 'Longquan Monastery at the foot of the hills north-west of Beijing: the small old gate hall with faded red walls, one arched doorway and a grey tile roof between two low side gates, with small halls beside it, below a large grey brick building with red windows and tiled gable roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.7,
    z: -27.5,
    step: 6,
    nx: 13,
    h: [6,5,3.7,2.7,2.1,1.6,1,0.4,-0.1,-0.9,-2.1,-3.3,-4.5,5.5,4.5,3.4,2.8,2.2,1.7,1.1,0.5,-0.1,-1.3,-2.5,-3.8,-4.8,5.1,4.1,3.4,2.8,2.3,1.5,0.9,0.4,-0.5,-1.7,-3,-4.2,-5.3,4.9,4,3.2,2.5,1.9,1.3,0.6,-0.2,-1.1,-2.1,-3.3,-4.6,-5.8,4.7,3.7,2.8,2.1,1.5,0.8,0.1,-0.9,-1.8,-2.8,-3.8,-5,-6.3,4.5,3.6,2.6,1.7,1,0.3,-0.7,-1.6,-2.6,-3.6,-4.6,-5.6,-6.9,4.3,3.4,2.3,1.3,0.5,-0.4,-1.4,-2.3,-3.3,-4.3,-5.3,-6.5,-7.8,4.1,3.1,1.8,0.7,-0.2,-1.1,-2.1,-3.1,-4.1,-5.1,-6.2,-7.5,-8.8,4,2.9,1.6,0.2,-0.9,-1.9,-2.8,-3.8,-4.8,-5.8,-7.1,-8.4,-9.7,3.8,2.8,1.5,0,-1.4,-2.6,-3.6,-4.6,-5.6,-6.6,-7.8,-9.1,-10.3,3.6,2.7,1.2,-0.4,-1.9,-3.1,-4.3,-5.3,-6.2,-7.2,-8.3,-9.4,-10.5,3.5,2.2,0.7,-0.9,-2.3,-3.5,-4.8,-5.8,-6.7,-7.6,-8.5,-9.5,-10.5]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: { wall: '9b9a94', wall2: 'a8503f', trim: 'cbc7bd', roof: '8b8c88', base: 'c2bcae', glass: '4a3a34', door: '3f2b26' },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'stone_granite', roof: 'tile_flat', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-18.2,7.1,13.6,6.2,1.2] },
      h: 3.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.35, out: 0.5 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '4f6f78',
      roof: { type: 'gable', dir: 1.2, pitch: 35, over: 0.8, verge: 'coped', crest: true }
    },
    {
      of: { rect: [1.1,24.4,11.2,6.6,-3.8] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.6, w: 1.9, h: 0.66, sillAt: 0.1, lights: [4,4], frame: 'a63a30', glass: '4a3a34', n: 3 }
      },
      base: { h: 0.4, out: 0.4 },
      cornice: 'corbel',
      corniceScale: 0.7,
      corniceColor: '5a6a5c',
      roof: { type: 'gable', dir: -3.8, pitch: 33, over: 0.7, verge: 'coped', crest: true }
    },
    {
      of: { rect: [-15.9,26.6,9,7.2,-8.4] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.6, w: 1.9, h: 0.66, sillAt: 0.1, lights: [4,4], frame: 'a63a30', glass: '4a3a34', n: 3 }
      },
      base: { h: 0.4, out: 0.4 },
      cornice: 'corbel',
      corniceScale: 0.7,
      corniceColor: '5a6a5c',
      roof: { type: 'gable', dir: -8.4, pitch: 33, over: 0.7, verge: 'coped', crest: true }
    },
    {
      of: { rect: [-1.2,-17.6,51,10,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'shoji',
        bay: 3.6,
        w: 2.6,
        h: 0.56,
        sillAt: 0.26,
        lights: [4,2],
        frame: 'a63a30',
        glass: '5a5c5a',
        rows: {
          "0": { style: 'arched', bay: 3.6, w: 1.5, h: 0.62, sillAt: 0.02, lights: [2,2], frame: 'a63a30', glass: '6d2a24' }
        }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b5a4c',
      roof: { type: 'gable', dir: 0, pitch: 32, over: 0.8, verge: 'coped' }
    },
    {
      of: { rect: [-7.4,-6.4,38.6,11.4,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'shoji',
        bay: 3.6,
        w: 2.6,
        h: 0.56,
        sillAt: 0.26,
        lights: [4,2],
        frame: 'a63a30',
        glass: '5a5c5a',
        rows: {
          "0": { style: 'arched', bay: 3.6, w: 1.5, h: 0.62, sillAt: 0.02, lights: [2,2], frame: 'a63a30', glass: '6d2a24' }
        }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b5a4c',
      roof: { type: 'gable', dir: 0, pitch: 28, over: 0.8, verge: 'coped' }
    },
    {
      of: { rect: [18.4,-1.4,11.8,22,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'shoji',
        bay: 3.6,
        w: 2.6,
        h: 0.56,
        sillAt: 0.26,
        lights: [4,2],
        frame: 'a63a30',
        glass: '5a5c5a',
        rows: {
          "0": { style: 'arched', bay: 3.6, w: 1.5, h: 0.62, sillAt: 0.02, lights: [2,2], frame: 'a63a30', glass: '6d2a24' }
        }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b5a4c',
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.8, verge: 'coped' }
    },
    {
      of: { rect: [19.1,15.6,15.4,12.8,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'shoji',
        bay: 3.6,
        w: 2.6,
        h: 0.56,
        sillAt: 0.26,
        lights: [4,2],
        frame: 'a63a30',
        glass: '5a5c5a',
        rows: {
          "0": { style: 'arched', bay: 3.6, w: 1.5, h: 0.62, sillAt: 0.02, lights: [2,2], frame: 'a63a30', glass: '6d2a24' }
        }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b5a4c',
      roof: { type: 'irimoya', rise: 5, over: 1.4, lift: 0.6, gablet: 0.55 }
    },
    {
      of: { rect: [-27.4,7.4,4.2,1.5,1.2] },
      y: 2.55,
      h: 0.4,
      floors: 1,
      slot: 'wall2',
      color: '7d3a30',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 1.2, pitch: 34, over: 0.5 }
    },
    {
      of: { rect: [-9,6.8,4.2,1.5,1.2] },
      y: 2.55,
      h: 0.4,
      floors: 1,
      slot: 'wall2',
      color: '7d3a30',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 1.2, pitch: 34, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 0,
      y: 0.35,
      w: 1.7,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'd8d3c8',
      color: '2b2422'
    },
    { t: 'door', mass: 0, edge: 2, y: 0.35, w: 1.7, h: 2.5, head: 'round', surround: 'arch', color: '2b2422' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.6,
      y: 1.5,
      w: 1.1,
      h: 1.2,
      head: 'segment',
      lights: [4,4],
      frame: '5a2a24',
      surround: 'flat',
      trim: '8d8a82'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11,
      y: 1.5,
      w: 1.1,
      h: 1.2,
      head: 'segment',
      lights: [4,4],
      frame: '5a2a24',
      surround: 'flat',
      trim: '8d8a82'
    },
    { t: 'relief', mass: 0, edge: 0, w: 1.7, y: 3.05, h: 0.55, d: 0.16, color: '2f4f86' },
    { t: 'steps', mass: 0, edge: 0, n: 2, w: 2.8, h: 0.3, out: 0.5 },
    {
      t: 'ridge',
      at: [-18.2,7.1],
      deg: 1.2,
      w: 13.8,
      y: 5.65,
      h: 0.45,
      d: 0.3,
      tail: 0.6,
      color: '7a7b77',
      slot: 'roof',
      near: 1
    },
    { t: 'boxes', color: '8b8a84', at: [[-29,0,7.4,0.5,2.7,1.6,1.2],[-25.8,0,7.4,0.5,2.7,1.6,1.2]] },
    { t: 'boxes', color: '8b8a84', at: [[-10.6,0,6.8,0.5,2.7,1.6,1.2],[-7.4,0,6.8,0.5,2.7,1.6,1.2]] },
    { t: 'statue', at: [-20.2,11.8], h: 1.1, pedestal: [0.7,0.8], color: 'bdb8ac' },
    { t: 'statue', at: [-16.2,11.8], h: 1.1, pedestal: [0.7,0.8], color: 'bdb8ac' },
    { t: 'chimneys', at: [[-18,-17.6,15.4,0.9,0.7]], near: 9 }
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

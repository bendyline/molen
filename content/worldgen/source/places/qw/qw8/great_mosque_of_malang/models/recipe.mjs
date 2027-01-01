// Where Teak Meets Minaret: White and pale green mosque facing the town square: a tall arched gate front, two slender eight-sided minarets with balconies, a patterned green onion dome between them and small domed turrets along the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_mosque_of_malang',
  title: 'Where Teak Meets Minaret',
  anchor: [112.62971548,-7.98243756],
  heading: 15.06848816,
  description: 'White and pale green mosque facing the town square: a tall arched gate front, two slender eight-sided minarets with balconies, a patterned green onion dome between them and small domed turrets along the front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.6,9.09],[-32.29,18.19],[31.82,17.46],[32.16,8.49],[21.69,8.24],[21.95,-1.01],[26.26,-0.94],[26.42,-11.7],[21.54,-11.62],[21.57,-18.36],[-17.01,-17.16],[-32.23,-17.96]]
    }
  ],
  parts: [],
  ground: {
    x: -36.6,
    z: -22.4,
    step: 6,
    nx: 14,
    h: [-3.2,-3,-2.9,-2.8,-2.2,-1.6,-0.9,-0.4,0,0.4,0.8,1.1,1.5,2,-2.9,-2.8,-2.7,-2.6,-2,-1.3,-0.7,-0.2,0.2,0.6,1,1.4,1.8,2.2,-2.9,-2.7,-2.4,-2.1,-1.5,-1,-0.4,0.1,0.4,0.8,1.2,1.6,2,2.4,-3,-2.6,-2.2,-1.7,-1.1,-0.6,-0.1,0.3,0.7,1,1.4,1.8,2.2,2.6,-3,-2.7,-2.1,-1.5,-0.9,-0.5,0,0.5,0.9,1.3,1.7,2,2.4,2.8,-3,-2.6,-2,-1.5,-1,-0.5,0,0.6,1.1,1.5,1.9,2.2,2.4,2.6,-2.8,-2.4,-1.9,-1.5,-1,-0.6,0,0.6,1,1.2,1.5,1.8,2,2.3,-2.5,-2.1,-1.7,-1.4,-1.1,-0.9,-0.4,0,0.3,0.6,0.9,1.3,1.6,1.9,-2.3,-2,-1.7,-1.5,-1.4,-1.3,-0.9,-0.6,-0.4,-0.1,0.3,0.8,1.2,1.4]
  }
};

const design = {
  front: 6,
  tone: {
    wall: 'e9e7de',
    trim: '7f9d86',
    roof: '8a5546',
    roof2: '9a9c96',
    base: 'b9b6aa',
    glass: '3c5148',
    door: '2f4a3c',
    wall2: 'd7ddd0'
  },
  mat: { wall: 'stucco', roof: 'tile_ceramic', roof2: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [4.6,4],
      face: { style: 'islamic', bay: 3.4, w: 1.9, head: 'pointed' },
      base: { h: 0.6, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 },
      slot: 'wall'
    },
    {
      of: { rect: [24.6,-5.6,4.4,13,0] },
      h: 15.6,
      face: 'blank',
      faces: { "1": { style: 'arched', bay: 2.2, w: 0.9, h: 0.3, sillAt: 0.62 } },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 },
      y: 0.02
    },
    {
      of: { rect: [-16,-1,22,22,0] },
      y: 8.6,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 1.2, top: 13 }
    },
    {
      of: { rect: [-16,-1,8,8,0] },
      y: 12.6,
      h: 1.6,
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 4, over: 1.2 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 1, y: 0.2, w: 6.4, h: 11, head: 'pointed', glass: '2c3c34', frame: '7f9d86' },
    { t: 'front', mass: 1, edge: 1, shape: 'triangle', h: 3, w: 7, thick: 0.6, finial: 'spire' },
    { t: 'relief', mass: 1, edge: 1, y: 12, w: 7, h: 1.6, d: 0.12, color: '8a8a4c' },
    { t: 'minaret', at: [21,-15.6], r: 1.75, h: 33, balconies: 2, top: 'onion', topColor: '4f6b56', color: 'dfe2d4' },
    { t: 'turned', near: 1, at: [21,-15.6], layers: [[10,1.8],[13.2,1.8]], n: 8, color: '93ab94' },
    { t: 'turned', near: 1, at: [21,-15.6], layers: [[19.5,1.8],[22.1,1.8]], n: 8, color: '93ab94' },
    { t: 'turned', near: 1, at: [21,-15.6], layers: [[28,1.8],[30,1.8]], n: 8, color: '93ab94' },
    { t: 'bands', near: 1, mass: 1, ys: [15], h: 0.3, out: 0.2, color: '7f9d86', edges: [1] },
    { t: 'minaret', at: [21,4.4], r: 1.75, h: 33, balconies: 2, top: 'onion', topColor: '4f6b56', color: 'dfe2d4' },
    { t: 'turned', near: 1, at: [21,4.4], layers: [[10,1.8],[13.2,1.8]], n: 8, color: '93ab94' },
    { t: 'turned', near: 1, at: [21,4.4], layers: [[19.5,1.8],[22.1,1.8]], n: 8, color: '93ab94' },
    { t: 'turned', near: 1, at: [21,4.4], layers: [[28,1.8],[30,1.8]], n: 8, color: '93ab94' },
    { t: 'bands', near: 1, mass: 1, ys: [15], h: 0.3, out: 0.2, color: '7f9d86', edges: [1] },
    { t: 'turned', at: [25.5,0.2], layers: [[0,0.75],[18,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [25.5,0.2],
      y: 18,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    { t: 'turned', at: [25.5,-11.4], layers: [[0,0.75],[18,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [25.5,-11.4],
      y: 18,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    { t: 'turned', at: [31.2,16.6], layers: [[0,0.75],[12,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [31.2,16.6],
      y: 12,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    { t: 'turned', at: [31.3,9.6], layers: [[0,0.75],[12,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [31.3,9.6],
      y: 12,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    { t: 'turned', at: [-31.4,17.2], layers: [[0,0.75],[12,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [-31.4,17.2],
      y: 12,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    { t: 'turned', at: [-31.3,-17], layers: [[0,0.75],[12,0.65]], n: 8, near: 1, color: 'e9e7de' },
    {
      t: 'dome',
      near: 1,
      at: [-31.3,-17],
      y: 12,
      r: 0.95,
      rise: 1.4,
      shape: 'onion',
      dome: '4f6b56',
      drum: 0.5,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [13,-5.6],
      y: 8.6,
      r: 6.2,
      drum: 8.6,
      rise: 7.6,
      shape: 'onion',
      n: 16,
      ribs: 8,
      dome: '93ab94',
      wins: 12,
      finial: 'crescent'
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

// Yuriev Monastery: Novgorod monastery: the tall white twelfth-century cathedral of St George with three domes, the slender tiered bell tower, the blue-domed church and white ranges with red roofs round the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yuriev_monastery',
  title: 'Yuriev Monastery',
  anchor: [31.284791,58.486838],
  heading: 100,
  description: 'Novgorod monastery: the tall white twelfth-century cathedral of St George with three domes, the slender tiered bell tower, the blue-domed church and white ranges with red roofs round the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-7.88,5.27],[-12.63,5.31],[-12.68,14.03],[11.79,14.32],[12.22,-12.86],[-7.64,-13.15]]}],
  parts: [],
  ground: {
    x: -129.2,
    z: -81,
    step: 8,
    nx: 24,
    h: [-5.8,-5,-4.2,-3.4,-2.8,-2.8,-2.8,-3.5,-3.9,-4.1,-4.8,-4.8,-5.4,-5.9,-6,-6.9,-7,-7.4,-7.7,-7.6,-7.8,-8.2,-8.2,-8.2,-5.5,-4.9,-4.3,-3.6,-2.8,-2.8,-2.8,-3.3,-3.9,-3.9,-4.7,-4.8,-5.3,-5.9,-5.9,-6.3,-6.6,-7,-7,-6.9,-7.4,-7.5,-7.5,-7.9,-5,-4.6,-4.2,-3.7,-2.9,-2.8,-2.8,-3.2,-3.9,-3.9,-4.5,-4.8,-5.1,-5.8,-5.7,-5.5,-5.9,-6.3,-6.2,-6,-6.5,-6.7,-6.8,-7.4,-5.2,-4.5,-4.1,-3.9,-3,-2.8,-2.8,-3,-3.9,-4.1,-4.6,-4.8,-4.9,-5,-4.9,-4.8,-4.8,-5.1,-5.3,-5.2,-5.1,-5.2,-5.8,-6.5,-5.3,-4.8,-4.7,-4,-3.4,-3.1,-3,-3.7,-3.9,-4.5,-4.8,-4.8,-4.8,-4.8,-4.8,-4.5,-3.9,-3.7,-4,-4.2,-4.3,-4.2,-4.8,-5.5,-5.7,-5.5,-4.9,-4.1,-3.9,-3.7,-3.4,-3.9,-3.9,-4.4,-4.8,-4.8,-4.6,-4.4,-4.3,-4.1,-3.9,-3.1,-2.7,-2.9,-3.2,-3.3,-3.4,-3.8,-5.9,-5.8,-5,-4.3,-3.9,-3.8,-3.7,-3.8,-3.9,-4,-4.2,-4.8,-4.2,-3.8,-3.5,-3.4,-2.8,-2.2,-2,-1.9,-1.8,-2.1,-2.2,-2.7,-5.9,-5.6,-4.7,-4.1,-3.7,-3,-2.8,-3.4,-3.6,-3.4,-3.3,-4,-4,-3.5,-2.7,-2.6,-1.8,-1.3,-1.2,-1,-0.9,-0.8,-1.1,-1.9,-5.9,-5,-4.1,-3.5,-3.2,-2.3,-2.1,-2.4,-2.8,-2.7,-2.8,-3.2,-3.2,-2.9,-2,-1.9,-1.1,-0.6,-0.4,-0.3,-0.2,0,-0.2,-1.1,-5.3,-4.4,-3.5,-2.8,-2.6,-1.7,-1.3,-1.5,-2,-1.9,-2.4,-2.6,-2.4,-2.3,-2,-1.3,-0.5,0.1,0.3,0.5,0.3,0.1,-0.1,-0.8,-5.1,-4.4,-3.6,-2.8,-2,-1,-0.5,-0.6,-1.2,-1.1,-1.5,-1.8,-1.7,-1.5,-1.4,-0.7,-0.1,0.2,1,1.1,0.6,0.1,0,-0.7,-5,-4,-3.1,-2.2,-1.3,-0.4,0.1,0,-0.4,-0.7,-1,-1,-0.9,-0.9,-0.7,-0.3,0.1,0.1,0.9,1.1,0.7,0,-0.3,-1.1,-4.3,-3.4,-2.5,-1.6,-0.6,0,0.1,0.2,0.3,0,-0.5,-0.9,-0.9,-0.9,-0.4,0.1,0.1,0.1,0.3,0.3,0.1,0,-0.7,-1.4,-3.7,-2.8,-2.1,-1,-0.2,0.2,0.9,1,1.1,0.7,0,-0.4,-0.3,-0.2,0,0.1,0.1,0.1,0.1,0.1,0,-0.6,-0.8,-1.4,-3.8,-2.9,-2.2,-0.9,0.1,0.5,1.1,1.1,1.1,0.9,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.4,-1.2,-1.7,-2.1,-3.4,-2.5,-1.5,-0.6,0.2,0.9,1,1.1,0.9,0.3,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-1,-1.1,-1.6,-2.1,-2.6,-3,-2.2,-1.5,-0.6,0.1,0.1,0.6,0.9,0.6,0.1,-0.4,-0.7,-0.8,-0.9,-0.9,-1.1,-1.4,-1.5,-1.7,-1.8,-2,-2.1,-2.4,-2.8,-3.1,-2.4,-1.7,-1.3,-0.6,-0.2,0.1,0,-0.1,-0.2,-0.7,-0.9,-0.9,-0.9,-0.9,-1.5,-1.9,-1.9,-1.9,-1.9,-2.3,-2.8,-2.8,-2.8,-3.3,-2.5,-2,-1.9,-1.5,-0.9,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.4,-1.6,-1.7,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.8,-2.8,-2.8,-3.7,-3.4,-2.7,-2.1,-2,-1.6,-1.4,-1.5,-1.7,-1.3,-0.9,-1.1,-1.9,-1.9,-1.9,-2.1,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-4.2,-3.8,-3,-2.7,-2.4,-2,-2.2,-2.3,-2.4,-2.2,-1.7,-1.9,-2,-2.1,-2.3,-2.5,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-4.7,-4.3,-3.6,-3.5,-3.3,-2.8,-2.9,-3,-3,-2.7,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.7,-2.6,-2.5,-4.8,-4.8,-4.4,-4.3,-4.2,-3.6,-3.7,-3.9,-3.6,-3.1,-3.3,-3,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.3,-2,-1.9,-1.9,-5.8,-5.1,-4.9,-5,-4.8,-4.4,-4.5,-4.3,-3.9,-3.9,-3.9,-3.3,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.5,-2.1,-1.9,-1.9,-1.9,-6.6,-6.1,-5.7,-5.8,-5.1,-5.1,-5.1,-4.7,-4.5,-4,-3.9,-3.5,-3.1,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.1,-1.9,-1.9,-1.9,-1.9]
  }
};

const design = {
  tone: { wall: 'eeebe2', trim: 'f4f1ea', roof: '94463a', base: 'd8d4c8', glass: '2b3036', door: '4a3428', metal: 'b4bac0' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [7,6,6],
      face: { style: 'arched', bay: 4.6, w: 0.9, h: 0.55, rows: { "0": 'slits' } },
      pilasters: { bay: 8, w: 1.1, d: 0.35 },
      base: { h: 1 },
      roof: { type: 'hip', pitch: 16, over: 0.3, color: 'b4bac0' }
    },
    {
      of: { rect: [-116.846,31.265,12.5,12.5,113] },
      y: 0,
      h: 13,
      floors: 1,
      y2: 0,
      face: { style: 'arched', bay: 4.167, n: 3, w: 2.083, h: 0.68, glass: '26221e', surround: 'arch' },
      pilasters: { bay: 4.167, w: 0.7, d: 0.25 },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-116.846,31.265,10.4,10.4,113] },
      y: 13,
      h: 10.5,
      floors: 1,
      y2: 0,
      face: { style: 'arched', bay: 3.467, n: 3, w: 1.733, h: 0.68, glass: '26221e', surround: 'arch' },
      pilasters: { bay: 3.467, w: 0.7, d: 0.25 },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-116.846,31.265,8.4,8.4,113] },
      y: 23.5,
      h: 9,
      floors: 1,
      y2: 0,
      face: { style: 'arched', bay: 8.4, n: 1, w: 4.2, h: 0.68, glass: '26221e', surround: 'arch' },
      pilasters: { bay: 2.8, w: 0.7, d: 0.25 },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-116.846,31.265,3.6,8,22.5] },
      y: 32.5,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.7, glass: '26221e' },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-107.366,91.941],[-106.692,81.363],[8.689,88.435],[8.015,99.012]] },
      h: 6.5,
      floors: 2,
      face: { bay: 4, w: 1, h: 0.45, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[-45.966,-40.128],[-49.985,-53.127],[25.673,-76.114],[29.477,-63.178]] },
      h: 6.5,
      floors: 2,
      face: { bay: 4, w: 1, h: 0.45, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[-113.738,92.658],[-124.432,91.904],[-121.285,45.248],[-110.493,45.986]] },
      h: 6.5,
      floors: 2,
      face: { bay: 4, w: 1, h: 0.45, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[-108.746,18.464],[-118.518,17.75],[-114.159,-46.787],[-104.305,-46.189]] },
      h: 6.5,
      floors: 2,
      face: { bay: 4, w: 1, h: 0.45, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-106.407,-56.379,24,18,113] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, color: 'b4bac0' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [1.344,-1.111],
      y: 22,
      r: 4.3,
      n: 'round',
      drum: 4.6,
      rise: 6.4,
      shape: 'onion',
      wins: 8,
      dome: 'b4bac0',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 0
    },
    {
      t: 'dome',
      at: [7.738,9.893],
      y: 21,
      r: 3.1,
      n: 'round',
      drum: 4,
      rise: 4.8,
      shape: 'onion',
      wins: 8,
      dome: 'b4bac0',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 0
    },
    {
      t: 'dome',
      at: [-8.914,9.823],
      y: 21,
      r: 3.1,
      n: 'round',
      drum: 4,
      rise: 4.8,
      shape: 'onion',
      wins: 8,
      dome: 'b4bac0',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 0
    },
    { t: 'front', mass: 0, edge: 2, u: 0.17, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 2, u: 0.5, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 2, u: 0.83, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 3, u: 0.17, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 3, u: 0.5, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 3, u: 0.83, w: 7.4, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 4, u: 0.17, w: 6, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 4, u: 0.5, w: 6, h: 3.2, shape: 'arch', thick: 0.45 },
    { t: 'front', mass: 0, edge: 4, u: 0.83, w: 6, h: 3.2, shape: 'arch', thick: 0.45 },
    {
      t: 'dome',
      at: [-116.846,31.265],
      y: 39.5,
      r: 3.3,
      n: 8,
      drum: 2,
      rise: 4.6,
      wins: 4,
      shape: 'onion',
      dome: '6a6258',
      roofSlot: 'trim',
      color: 'f2f0e8',
      lantern: 2.4,
      lanternR: 0.9,
      finial: 'spire',
      finialH: 3
    },
    {
      t: 'dome',
      at: [-106.407,-56.379],
      y: 12.5,
      r: 3,
      n: 'round',
      drum: 2.6,
      rise: 4.6,
      shape: 'onion',
      wins: 8,
      dome: '2f4f8c',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 1
    },
    {
      t: 'dome',
      at: [-109.13,-48.791],
      y: 11.5,
      r: 1.9,
      n: 'round',
      drum: 2,
      rise: 3.2,
      shape: 'onion',
      wins: 8,
      dome: '2f4f8c',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 1
    },
    {
      t: 'dome',
      at: [-111.561,-62.578],
      y: 11.5,
      r: 1.9,
      n: 'round',
      drum: 2,
      rise: 3.2,
      shape: 'onion',
      wins: 8,
      dome: '2f4f8c',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 1
    },
    {
      t: 'dome',
      at: [-99.282,-50.527],
      y: 11.5,
      r: 1.9,
      n: 'round',
      drum: 2,
      rise: 3.2,
      shape: 'onion',
      wins: 8,
      dome: '2f4f8c',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 1
    },
    {
      t: 'dome',
      at: [-101.713,-64.315],
      y: 11.5,
      r: 1.9,
      n: 'round',
      drum: 2,
      rise: 3.2,
      shape: 'onion',
      wins: 8,
      dome: '2f4f8c',
      roofSlot: 'trim',
      color: 'f2f0e8',
      finial: 'cross',
      finialH: 2,
      near: 1
    },
    {
      t: 'wall',
      path: [[29.494,-63.08],[49.474,-18.878],[47.206,37.37],[35.324,85.16],[8.015,99.012]],
      h: 5,
      thick: 1,
      color: 'ece9e0',
      near: 1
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

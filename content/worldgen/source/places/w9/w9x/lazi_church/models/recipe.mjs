// Lazi Church: San Isidro Labrador Church in Lazi: a long cross-shaped church of weathered coral stone with a broad triangular gable front with pilasters and an arched door, and an eight-sided belfry with a small dome beside the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lazi_church',
  title: 'Lazi Church',
  anchor: [123.6337998,9.1278831],
  heading: 229,
  description: 'San Isidro Labrador Church in Lazi: a long cross-shaped church of weathered coral stone with a broad triangular gable front with pilasters and an arched door, and an eight-sided belfry with a small dome beside the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a8b72', trim: 'b09f82', roof: '8c5340', base: '6e6252', glass: '322c26', door: '4a3222' },
  mat: { wall: 'stone_limestone', roof: 'metal_painted', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.4,0.6,19,85.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 1.8, h: 0.45, sillAt: 0.4, surround: 'arch' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.4, maxGable: 24, gableColor: '9a8b72', verge: 'coped' }
    },
    {
      of: { rect: [0.2,21.4,35.4,14.8,0] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 1.8, h: 0.45, sillAt: 0.4, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.4, gableColor: '9a8b72' },
      y: 0.02
    },
    {
      of: { rect: [-17,36,5.4,6.4,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: { circle: [11.2,-39.4,4.7,8,22.5] },
      h: 15,
      floors: [8,7],
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.32, surround: 'arch', rows: { "0": 'blank' } },
      base: { h: 1.8, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [11.2,-39.4,3.8,8,22.5] },
      y: 15,
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.4, h: 0.72, surround: 'arch', glass: '241e1a', n: 1 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [11.2,-39.4,2.8,8,22.5] },
      y: 20.2,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.9, h: 0.66, surround: 'arch', glass: '241e1a', n: 1 },
      cornice: 'classical',
      color: 'b09f82',
      roof: { type: 'dome', rise: 2.6, color: '8a7a66', finial: 'cross' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[1,0.04]],
      w: 19.2,
      h: 7,
      thick: 0.8,
      out: 0.12,
      color: '9a8b72',
      finial: 'cross'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 0.5999999999999996,
      w: 0.9,
      y: 1.4,
      h: 9.4,
      d: 0.3,
      color: 'b09f82',
      slot: 'trim'
    },
    { t: 'relief', mass: 0, edge: 2, x: 4.9, w: 0.9, y: 1.4, h: 9.4, d: 0.3, color: 'b09f82', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 14.1, w: 0.9, y: 1.4, h: 9.4, d: 0.3, color: 'b09f82', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 18.4, w: 0.9, y: 1.4, h: 9.4, d: 0.3, color: 'b09f82', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, y: 10.6, w: 19, h: 0.55, d: 0.45, color: 'b09f82', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 2, y: 6.3, w: 9.2, h: 0.4, d: 0.4, color: 'b09f82', slot: 'trim' },
    { t: 'portal', mass: 0, edge: 2, w: 4.6, h: 5.6, d: 0.7, rise: 0.5, doorW: 2.6, doorH: 4.2, roofColor: 'b09f82' },
    { t: 'window', mass: 0, edge: 2, y: 7.6, w: 1.4, h: 1.8, head: 'round' },
    { t: 'rose', mass: 0, edge: 2, y: 13.6, r: 0.8, petals: 6 }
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

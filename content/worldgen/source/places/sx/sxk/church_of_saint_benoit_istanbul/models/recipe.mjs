// Church of Saint Benoit, Istanbul: Saint Benoit in Galata: a square bell tower with a battlemented top and paired arched openings, an arcaded loggia in red plaster beside walls of banded stone and brick, and a small dome on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_benoit_istanbul',
  title: 'Church of Saint Benoit, Istanbul',
  anchor: [28.97677774,41.02507671],
  heading: 47.1210964,
  description: 'Saint Benoit in Galata: a square bell tower with a battlemented top and paired arched openings, an arcaded loggia in red plaster beside walls of banded stone and brick, and a small dome on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.86,9.69],[10.13,5.02],[8.93,-5.93],[8.95,-9.59],[-9.71,-9.7],[-9.64,9.42]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a58e72', wall2: 'ad7260', trim: 'd9cdb6', roof: '8a5d49', base: '8d8272', glass: '333a42', door: '4a3022' },
  mat: { wall: 'stone_ashlar', wall2: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [4.5,4,3.5],
      face: { style: 'arched', bay: 4, w: 1.1, h: 0.62, rows: { "0": 'blank' } },
      faces: { "1": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [8.5,3.4,4,11.6,0] },
      y: 0.02,
      h: 13,
      floors: [4.6,4.4,4],
      slot: 'wall2',
      face: 'blank',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'shed', down: 0, pitch: 12, over: 0.3 }
    },
    {
      of: { rect: [2.2,6,5,5,0] },
      y: 0.03,
      h: 20.5,
      floors: [5,5,5,5.5],
      face: { style: 'slits', bay: 4, rows: { "3": 'blank' } },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.55, h: 0.75 } }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 1,
      roof: 0,
      y: 4.7,
      h: 4.2,
      bay: 3.7,
      w: 2.7,
      open: 3.6,
      thick: 0.4,
      color: 'd9cdb6'
    },
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 1,
      roof: 0,
      y: 9.2,
      h: 3.7,
      bay: 3.7,
      w: 2.5,
      open: 3.1,
      thick: 0.4,
      color: 'd9cdb6'
    },
    { t: 'window', mass: 1, edge: 1, x: 2.0999999999999996, y: 5.2, w: 2, h: 2.9, head: 'round', glass: '2a2522' },
    { t: 'window', mass: 1, edge: 1, x: 2.0999999999999996, y: 9.6, w: 1.8, h: 2.5, head: 'round', glass: '2a2522' },
    { t: 'window', mass: 1, edge: 1, x: 5.8, y: 5.2, w: 2, h: 2.9, head: 'round', glass: '2a2522' },
    { t: 'window', mass: 1, edge: 1, x: 5.8, y: 9.6, w: 1.8, h: 2.5, head: 'round', glass: '2a2522' },
    { t: 'window', mass: 1, edge: 1, x: 9.5, y: 5.2, w: 2, h: 2.9, head: 'round', glass: '2a2522' },
    { t: 'window', mass: 1, edge: 1, x: 9.5, y: 9.6, w: 1.8, h: 2.5, head: 'round', glass: '2a2522' },
    { t: 'door', mass: 1, edge: 1, w: 2.4, h: 3.6, head: 'round' },
    { t: 'box', at: [11.05,4.3,3.4], size: [1.15,0.3,11.5], color: 'd9cdb6' },
    { t: 'box', at: [11.05,8.75,3.4], size: [1.15,0.3,11.5], color: 'd9cdb6' },
    { t: 'window', mass: 2, edge: 0, x: 1.78, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 0, x: 3.2199999999999998, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 1, x: 1.78, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 1, x: 3.2199999999999998, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 2, x: 1.78, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 2, x: 3.2199999999999998, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 3, x: 1.78, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'window', mass: 2, edge: 3, x: 3.2199999999999998, y: 16, w: 1.05, h: 3.3, head: 'round', glass: '1d1b19' },
    { t: 'bands', mass: 0, edges: [1], ys: [1.2,2.4,3.6,5.6,6.8,8,9.2,10.4], h: 0.3, d: 0.04, color: '8e5a44', near: 1 },
    { t: 'relief', mass: 0, edge: 1, u: 0.82, w: 4.6, y: 4, h: 5.6, d: 0.08, color: '8a6450' },
    { t: 'window', mass: 0, edge: 1, u: 0.82, y: 5, w: 1.5, h: 2.6, head: 'round' },
    {
      t: 'dome',
      at: [5.6,-5.2],
      y: 13.2,
      r: 2,
      n: 8,
      drum: 2.2,
      rise: 1.7,
      wins: 8,
      dome: '75797c',
      lantern: 0.8,
      finial: 'cross'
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

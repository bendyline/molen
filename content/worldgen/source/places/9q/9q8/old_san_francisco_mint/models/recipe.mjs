// Old San Francisco Mint: The Old San Francisco Mint of 1874 by Alfred B. Mullett, called the Granite Lady: a Greek Revival block of sandstone on a granite basement, with a portico of six fluted columns above a wide stair on Fifth Street, taller corner blocks, and two brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_san_francisco_mint',
  title: 'Old San Francisco Mint',
  anchor: [-122.40723643,37.78272612],
  heading: 45,
  description: 'The Old San Francisco Mint of 1874 by Alfred B. Mullett, called the Granite Lady: a Greek Revival block of sandstone on a granite basement, with a portico of six fluted columns above a wide stair on Fifth Street, taller corner blocks, and two brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 18,
  ground: false,
  tone: { wall: 'b9ad98', trim: 'c8bda8', roof: '8a857b', base: 'a39a88', glass: '3f474c', door: '4b3a2c' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-30.5,23.9],[30,23.9],[30,-21.6],[-30.5,-21.3]], holes: [[[-9,9.6],[9.5,9.6],[9.5,-8.4],[-9,-8.4]]] },
      h: 14.5,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      courtFace: {
        style: 'classical',
        bay: 4.6,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.1, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8', edges: [1,3] },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 1,
      roof: { type: 'flat', parapet: 0.7, color: '8a857b', coping: 'c8bda8' }
    },
    {
      of: { ring: [[-34.2,-13],[-21,-13],[-21,-26.5],[-34.2,-26.3]] },
      h: 15.6,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.4, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8' },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: 1,
      roof: { type: 'hip', pitch: 9, over: 0.1, top: 0.9, color: '8a857b' }
    },
    {
      of: { ring: [[21.6,-13.6],[33.1,-13.5],[33.1,-24.8],[21.6,-24.7]] },
      h: 15.6,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.4, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8' },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: 1,
      roof: { type: 'hip', pitch: 9, over: 0.1, top: 0.9, color: '8a857b' }
    },
    {
      of: { ring: [[-32.7,23.9],[-21.6,23.9],[-21.6,12.5],[-32.7,12.6]] },
      h: 15.6,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.4, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8' },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: 1,
      roof: { type: 'hip', pitch: 9, over: 0.1, top: 0.9, color: '8a857b' }
    },
    {
      of: { ring: [[22.6,23.9],[34.4,23.9],[34.4,13.6],[22.6,13.6]] },
      h: 15.6,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.4, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8' },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: 1,
      roof: { type: 'hip', pitch: 9, over: 0.1, top: 0.9, color: '8a857b' }
    },
    {
      of: { rect: [-0.3,25.6,18.9,6.4,0] },
      h: 15.2,
      floors: [3.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.45,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c8bda8',
        glass: '3f474c',
        frame: '6c675c',
        rows: { "0": { w: 1.4, h: 0.42 } }
      },
      pilasters: { bay: 4.1, w: 0.95, d: 0.24, y: 3.7, under: 1.5, color: 'c8bda8' },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 1,
      roof: { type: 'gable', dir: 90, pitch: 17, over: 0.3 }
    },
    {
      of: { rect: [0.85,-24.9,20.1,7.8,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'classical',
          bay: 4,
          w: 1.45,
          h: 0.6,
          lights: [2,2],
          surround: 'none',
          sill: true,
          trim: 'c8bda8',
          glass: '3f474c',
          frame: '6c675c',
          rows: { "0": { w: 1.4, h: 0.42 } }
        },
        "3": {
          style: 'classical',
          bay: 4,
          w: 1.45,
          h: 0.6,
          lights: [2,2],
          surround: 'none',
          sill: true,
          trim: 'c8bda8',
          glass: '3f474c',
          frame: '6c675c',
          rows: { "0": { w: 1.4, h: 0.42 } }
        }
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.85,-24.6,19.9,8.4,0] },
      y: 13.2,
      h: 2.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: 1,
      roof: { type: 'gable', dir: 90, rise: 3.9, over: 0.4, verge: 'coped', gables: [0,2] }
    }
  ],
  parts: [
    { t: 'column', at: [-8.1,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { t: 'column', at: [-4.52,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { t: 'column', at: [-0.94,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { t: 'column', at: [2.64,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { t: 'column', at: [6.22,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { t: 'column', at: [9.8,-27.9], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { near: 1, t: 'column', at: [-8.1,-23.6], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    { near: 1, t: 'column', at: [9.799999999999999,-23.6], y: 3.7, h: 9.5, r: 0.72, order: 'doric', color: 'c8bda8' },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4b3a2c',
      faces: [[[5.38,3.8,-21.85],[3.48,3.8,-21.85],[3.48,8.2,-21.85],[5.38,8.2,-21.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4b3a2c',
      faces: [[[1.8,3.8,-21.85],[-0.1,3.8,-21.85],[-0.1,8.2,-21.85],[1.8,8.2,-21.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4b3a2c',
      faces: [[[-1.78,3.8,-21.85],[-3.68,3.8,-21.85],[-3.68,8.2,-21.85],[-1.78,8.2,-21.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f474c',
      faces: [[[5.23,9.4,-21.85],[3.63,9.4,-21.85],[3.63,12,-21.85],[5.23,12,-21.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f474c',
      faces: [[[1.65,9.4,-21.85],[0.05,9.4,-21.85],[0.05,12,-21.85],[1.65,12,-21.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f474c',
      faces: [[[-1.93,9.4,-21.85],[-3.53,9.4,-21.85],[-3.53,12,-21.85],[-1.93,12,-21.85]]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'b3a894',
      at: [[0.85,0,-29.24,15,3.36,0.58,0],[0.85,0,-29.82,15,3.02,0.58,0],[0.85,0,-30.4,15,2.68,0.58,0],[0.85,0,-30.98,15,2.34,0.58,0],[0.85,0,-31.56,15,2,0.58,0],[0.85,0,-32.14,15,1.66,0.58,0],[0.85,0,-32.72,15,1.32,0.58,0],[0.85,0,-33.3,15,0.98,0.58,0],[0.85,0,-33.88,15,0.64,0.58,0],[0.85,0,-34.46,15,0.3,0.58,0]]
    },
    { t: 'boxes', slot: 'wall', at: [[-7.6,0,-31.2,1.8,3.7,5.4,0],[9.3,0,-31.2,1.8,3.7,5.4,0]] },
    { near: 1, t: 'boxes', slot: 'trim', at: [[-7.6,3.7,-31.2,2.1,0.3,5.7,0],[9.3,3.7,-31.2,2.1,0.3,5.7,0]] },
    { t: 'boxes', slot: 'wall', color: '8f4a38', at: [[-13.6,13.5,14.2,2.6,9.6,2.6,0],[14.6,13.5,14.2,2.6,9.6,2.6,0]] },
    { near: 1, t: 'boxes', slot: 'trim', at: [[-13.6,22.6,14.2,3,0.9,3,0],[14.6,22.6,14.2,3,0.9,3,0]] },
    { near: 1, t: 'flag', at: [0.85,18.6,-20], h: 8, color: 'b23a3a' }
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

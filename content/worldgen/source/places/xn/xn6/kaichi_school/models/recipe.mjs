// Kaichi School: Two-storey school of 1876 that blends Western and Japanese forms: white plaster walls with painted grey corner stones, a tiled hip roof, an octagonal turret and a porch with a carved, wave-shaped gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaichi_school',
  title: 'Kaichi School',
  anchor: [137.96824423,36.24304138],
  heading: 0,
  description: 'Two-storey school of 1876 that blends Western and Japanese forms: white plaster walls with painted grey corner stones, a tiled hip roof, an octagonal turret and a porch with a carved, wave-shaped gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'f2f0ea', trim: '7f8f9b', roof: '4c4f55', base: '71808d', glass: 'efe3cf', door: '6b4a36', gold: '8b9196' },
  mat: { wall: 'plaster_lime', trim: 'stucco', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-18.3,6.7],[18.3,6.3],[18.1,-8.5],[-18.5,-8.1]] },
      h: 7.4,
      floors: 2,
      face: {
        bay: 2.95,
        w: 1.15,
        h: 1.55,
        sillAt: 0.42,
        lights: [2,3],
        surround: 'flat',
        frame: '8a5a48',
        trim: '8d8a86',
        sill: false
      },
      base: { h: 1.15, out: 0.1 },
      quoins: true,
      courses: true,
      cornice: 'eaves',
      corniceColor: '5b5f66',
      roof: { type: 'hip', pitch: 25, over: 0.95 }
    },
    { of: { rect: [-0.05,-0.8,4.3,4.3,0] }, y: 7.4, h: 0.6, hidden: true },
    { of: { rect: [1.65,7.7,5.1,3.2,-0.6] }, h: 6.6, hidden: true }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.6,-0.9],
      n: 8,
      w: 4.7,
      y: 8.6,
      h: 6.1,
      stages: [2.7,2.7],
      shrink: 0.86,
      color: 'e9ebea',
      face: { bay: 99, w: 0.7, h: 0.35, lights: [1,2], surround: 'none' },
      belfry: { n: 1, w: 0.85, h: 0.62, edge: 0.2, glass: '4a4038' },
      trim: '8fa0ab',
      top: 'kicked',
      topH: 1.7,
      topColor: '3f4348',
      over: 0.55,
      finial: false
    },
    { t: 'rods', color: '5c6268', lines: [[[0.6,16.2,-0.9],[0.6,20,-0.9],0.07]] },
    {
      near: 1,
      t: 'rods',
      color: '5c6268',
      lines: [[[-0.4,17.9,-0.9],[1.6,17.9,-0.9],0.05],[[0.6,17.9,-1.9],[0.6,17.9,0.1],0.05]]
    },
    {
      t: 'cupola',
      at: [0.6,-0.9],
      y: 11.25,
      r: 2.75,
      n: 8,
      drum: 0.16,
      rise: 0.02,
      wins: 0,
      color: '8fa0ab',
      dome: '8fa0ab',
      finial: false
    },
    {
      t: 'boxes',
      slot: 'roof',
      color: '3d4045',
      at: [[-0.1,10.6,-0.9,17.6,0.72,0.42,-0.6],[-9,10.6,-0.8,0.7,1.15,0.8],[8.8,10.6,-1,0.7,1.15,0.8]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '9aa0a5', at: [[-0.1,10.85,-0.9,17.4,0.22,0.5,-0.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7f8f9b',
      at: [[-0.55,0,9.1,0.3,3.5,0.3],[3.85,0,9.05,0.3,3.5,0.3],[-0.55,4,9.1,0.24,2.4,0.24],[3.85,4,9.05,0.24,2.4,0.24]]
    },
    { t: 'boxes', slot: 'trim', color: '8c9aa4', at: [[1.65,3.5,7.75,5.3,0.45,3.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '86aecb',
      at: [[1.65,4,9.35,5.1,0.95,0.16],[-0.85,4,7.9,0.16,0.95,2.9],[4.15,4,7.9,0.16,0.95,2.9]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'f4f4f0',
      at: [[0.2,4.25,9.4,1.1,0.35,0.16],[1.75,4.45,9.4,1.2,0.35,0.16],[3.2,4.2,9.4,1.1,0.35,0.16],[1.65,3,9.2,3.4,0.42,0.12]]
    },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      y: 6.1,
      h: 1.75,
      w: 5.6,
      thick: 3.3,
      out: 0.25,
      color: 'eef0ec',
      trim: '6d8d86',
      shape: [[0,1],[0.16,0.97],[0.32,0.82],[0.46,0.58],[0.62,0.36],[0.8,0.26],[1,0.3]]
    },
    { t: 'relief', mass: 2, edge: 0, y: 6.45, w: 2, h: 0.55, d: 0.33, color: '4d5b57', near: 2 },
    { t: 'door', mass: 0, edge: 0, x: 19.9, w: 2.1, h: 2.7, lights: [2,4] },
    { t: 'door', mass: 0, edge: 0, x: 19.9, y: 3.95, w: 1.7, h: 2.1, head: 'round' },
    { t: 'boxes', slot: 'base', at: [[1.65,0,7.9,5.6,0.25,3.4]] }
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

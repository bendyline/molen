// Konosuke Matsushita Museum: The Konosuke Matsushita Museum in Kadoma, in the rebuilt 1930s company head office: a long white single-storey building with a red-brown tiled hip roof, a brick band, round porthole windows on one side and a small white tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'konosuke_matsushita_museum',
  title: 'Konosuke Matsushita Museum',
  anchor: [135.57370606,34.73813806],
  heading: 0,
  description: 'The Konosuke Matsushita Museum in Kadoma, in the rebuilt 1930s company head office: a long white single-storey building with a red-brown tiled hip roof, a brick band, round porthole windows on one side and a small white tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-27.27,13.41],[28.43,13.16],[28.19,-12.85],[-27.76,-13.09]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e5dc', trim: 'f4f2ec', roof: '8a4c40', base: '9c968a', glass: '323c44', door: '3a2c24', wall2: '9a6a58' },
  mat: { wall: 'stucco', roof: 'tile_flat', wall2: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.66, lights: [2,3], surround: 'flat', trim: 'f4f2ec', frame: 'f4f2ec' },
      faces: { "3": { style: 'blank' } },
      base: { h: 0.9, out: 0.12 },
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      roof: { type: 'hip', pitch: 17, over: 0.8 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, w: 54.6, y: 5.45, h: 0.35, d: 0.08, color: '9a6a58' },
    { t: 'relief', mass: 0, edge: 1, w: 25, y: 5.45, h: 0.35, d: 0.08, color: '9a6a58' },
    { t: 'relief', mass: 0, edge: 2, w: 54.8, y: 5.45, h: 0.35, d: 0.08, color: '9a6a58' },
    { t: 'relief', mass: 0, edge: 3, w: 25.4, y: 5.45, h: 0.35, d: 0.08, color: '9a6a58' },
    { t: 'rose', mass: 0, edge: 3, u: 0.1, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.24, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.38, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.52, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.66, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.8, y: 3.2, r: 0.75, petals: 4 },
    { t: 'rose', mass: 0, edge: 3, u: 0.92, y: 3.2, r: 0.75, petals: 4 },
    { t: 'window', mass: 0, edge: 0, u: 0.29, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.345, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.4, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.455, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.51, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.565, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.62, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.675, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.73, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.785, y: 1.5, w: 1.6, h: 3.1, head: 'flat', lights: [2,3] },
    { t: 'portico', mass: 0, edge: 0, u: 0.17, w: 8, depth: 2.4, h: 4.4, n: 2, r: 0.32, order: 'square', ped: 0 },
    { t: 'door', mass: 0, edge: 0, u: 0.17, w: 3.4, h: 3.6, y: 0.6, color: '3a2c24' },
    { t: 'steps', mass: 0, edge: 0, u: 0.17, n: 4, w: 6, h: 0.6, out: 3.6 },
    { t: 'tower', at: [-21,-7], w: 4.6, h: 10.6, stages: [2,1], shrink: 0.9, belfry: false, top: 'flat' },
    {
      t: 'tower',
      at: [-21,-7],
      w: 2.4,
      h: 13.4,
      stages: [1],
      belfry: { n: 1, w: 1, h: 0.3 },
      top: 'pyramid',
      topH: 1.2,
      topColor: 'f4f2ec'
    },
    { t: 'rods', color: 'c8ccd0', lines: [[[-21,14,-7],[-21,21,-7],0.09]] }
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

// La Haye Sainte: La Haye Sainte on the field of Waterloo: a walled Belgian farmyard beside the main road, whitewashed over a black tarred foot, with a square gate tower, a tall slate-roofed farmhouse and long red-tiled barns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_haye_sainte',
  title: 'La Haye Sainte',
  anchor: [4.41192482,50.67798967],
  heading: 86.186,
  description: 'La Haye Sainte on the field of Waterloo: a walled Belgian farmyard beside the main road, whitewashed over a black tarred foot, with a square gate tower, a tall slate-roofed farmhouse and long red-tiled barns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6e2d8', trim: 'a49c8c', roof: 'a8553c', roof2: '4c5058', base: '35363a', glass: '262c30', door: '2f4f48' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', roof2: 'slate', trim: 'stone_limestone', base: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-25.15,-13.4,11.7,22.8,0] },
      h: 5.3,
      floors: 2,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'coped', over: 0.25, slot: 'roof2', color: '4c5058' }
    },
    {
      of: { rect: [-25.05,10.7,11.5,28.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 41, dir: 90, verge: 'coped', over: 0.3, color: 'a8553c' }
    },
    {
      of: { rect: [-1.5,20.8,36.2,8.8,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.3, color: 'a8553c' }
    },
    {
      of: { rect: [23.4,6.25,14.4,33.9,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', over: 0.3, color: 'a8553c' }
    },
    {
      of: { rect: [-8.6,-21.85,7.2,6.1,0] },
      y: 0.02,
      h: 7.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 43, over: 0.35, slot: 'roof2', color: '4c5058' }
    },
    {
      of: { rect: [10.25,-23.25,13.3,2.9,0] },
      y: 0.02,
      h: 3,
      face: 'blank',
      base: { h: 0.75, out: 0.05, color: '35363a' },
      cornice: 'none',
      roof: { type: 'shed', rise: 1, down: 270, color: 'a8553c' }
    }
  ],
  parts: [
    {
      t: 'door',
      at: [-8.6,-24.95],
      deg: 180,
      w: 3.3,
      h: 4.3,
      head: 'round',
      color: '2f4f48',
      surround: 'arch',
      trim: 'b5ad9c'
    },
    {
      t: 'door',
      at: [-8.6,-18.75],
      deg: 0,
      w: 3.3,
      h: 4.3,
      head: 'round',
      color: '2f4f48',
      surround: 'arch',
      trim: 'b5ad9c'
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '33302b',
      near: 2,
      at: [[-6.6,5.7,-24.93,0.22,0.6,0.1,0],[-10.6,5.7,-24.93,0.22,0.6,0.1,0]]
    },
    { t: 'wall', path: [[-19.3,-24.4],[-12.2,-24.4]], h: 3.2, thick: 0.55, color: 'ddd8cb' },
    { t: 'wall', path: [[-19.3,-24.4],[-12.2,-24.4]], h: 0.7, thick: 0.63, color: '35363a', near: 1 },
    {
      t: 'wall',
      path: [[-19.3,-24.4],[-12.2,-24.4]],
      y: 3.18,
      h: 0.24,
      thick: 0.95,
      color: 'a8553c',
      slot: 'roof',
      near: 1
    },
    { t: 'wall', path: [[-5,-24.4],[3.6,-24.4]], h: 3.2, thick: 0.55, color: 'ddd8cb' },
    { t: 'wall', path: [[-5,-24.4],[3.6,-24.4]], h: 0.7, thick: 0.63, color: '35363a', near: 1 },
    { t: 'wall', path: [[-5,-24.4],[3.6,-24.4]], y: 3.18, h: 0.24, thick: 0.95, color: 'a8553c', slot: 'roof', near: 1 },
    { t: 'wall', path: [[16.9,-24.4],[30.3,-24.4],[30.3,-10.7]], h: 3.2, thick: 0.55, color: 'ddd8cb' },
    { t: 'wall', path: [[16.9,-24.4],[30.3,-24.4],[30.3,-10.7]], h: 0.7, thick: 0.63, color: '35363a', near: 1 },
    {
      t: 'wall',
      path: [[16.9,-24.4],[30.3,-24.4],[30.3,-10.7]],
      y: 3.18,
      h: 0.24,
      thick: 0.95,
      color: 'a8553c',
      slot: 'roof',
      near: 1
    },
    { t: 'boxes', slot: 'door', color: '2f3a38', near: 1, at: [[-18.4,0,-24.72,1.1,2.2,0.12,0]] },
    {
      t: 'window',
      at: [-22.45,-24.8],
      deg: 180,
      y: 5.8,
      w: 0.75,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-26.349999999999998,-24.8],
      deg: 180,
      y: 4.3,
      w: 0.95,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-28.849999999999998,-24.8],
      deg: 180,
      y: 4.9,
      w: 0.6,
      h: 1.05,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'base',
      color: '4a4844',
      faces: [[[-25.95,3.15,-24.86],[-25.4,2.35,-24.86],[-25.95,1.55,-24.86],[-26.5,2.35,-24.86]]]
    },
    { t: 'boxes', slot: 'trim', color: '5a4a3c', near: 2, at: [[-26.349999999999998,6.55,-25.35,0.2,0.2,1.3,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3a3a3c',
      near: 2,
      at: [[-28.15,3.6,-24.84,0.06,0.7,0.06,0],[-22.75,3.6,-24.84,0.06,0.7,0.06,0],[-24.549999999999997,7.6,-24.84,0.06,0.7,0.06,0]]
    },
    { t: 'door', at: [-19.28,-9.4], deg: -90, w: 1.35, h: 2.3, color: '6b5c4a', surround: 'flat', trim: 'a49c8c' },
    {
      t: 'window',
      at: [-19.28,-9.4],
      deg: -90,
      y: 2.65,
      w: 1.2,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-19.28,-21.4],
      deg: -90,
      y: 1.3,
      w: 1.25,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-19.28,-18.6],
      deg: -90,
      y: 1.3,
      w: 1.25,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-19.28,-15.4],
      deg: -90,
      y: 1.3,
      w: 1.25,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-19.28,-5.6],
      deg: -90,
      y: 1.3,
      w: 1.25,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '33302b',
      near: 2,
      at: [[-19.27,4.55,-23.2,0.08,0.24,0.24,0],[-19.27,4.55,-20.8,0.08,0.24,0.24,0],[-19.27,4.55,-18.4,0.08,0.24,0.24,0],[-19.27,4.55,-16,0.08,0.24,0.24,0],[-19.27,4.55,-13.6,0.08,0.24,0.24,0],[-19.27,4.55,-11.2,0.08,0.24,0.24,0],[-19.27,4.55,-8.8,0.08,0.24,0.24,0],[-19.27,4.55,-6.4,0.08,0.24,0.24,0],[-19.27,4.55,-4,0.08,0.24,0.24,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3a3a3c',
      near: 3,
      at: [[-19.26,3.5,-22.6,0.06,0.75,0.06,0],[-19.26,3.5,-18.7,0.06,0.75,0.06,0],[-19.26,3.5,-14.8,0.06,0.75,0.06,0],[-19.26,3.5,-10.9,0.06,0.75,0.06,0],[-19.26,3.5,-7,0.06,0.75,0.06,0],[-19.26,3.5,-3.1,0.06,0.75,0.06,0]]
    },
    {
      t: 'dormers',
      mass: 0,
      edge: 1,
      n: 4,
      w: 1,
      h: 1.05,
      roof: 'shed',
      color: '4c5058',
      wall: '4c5058',
      trim: '6a6e74'
    },
    {
      t: 'window',
      at: [-31.02,-20],
      deg: 90,
      y: 1.5,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-31.02,-11],
      deg: 90,
      y: 1.5,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-31.02,-4],
      deg: 90,
      y: 1.5,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-30.82,2],
      deg: 90,
      y: 1.6,
      w: 0.7,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-30.82,9],
      deg: 90,
      y: 1.6,
      w: 0.7,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-30.82,17],
      deg: 90,
      y: 1.6,
      w: 0.7,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'door',
      at: [-2,16.38],
      deg: 180,
      w: 3.2,
      h: 3.6,
      head: 'segment',
      color: '4a3a2a',
      surround: 'arch',
      trim: '9a6a55'
    },
    { t: 'door', at: [-15,16.38], deg: 180, w: 1.2, h: 2.2, color: '2f4f48' },
    { t: 'door', at: [-9,16.38], deg: 180, w: 1.2, h: 2.2, color: '2f4f48' },
    { t: 'door', at: [6,16.38], deg: 180, w: 1.2, h: 2.2, color: '2f4f48' },
    { t: 'door', at: [12,16.38], deg: 180, w: 1.2, h: 2.2, color: '2f4f48' },
    { t: 'door', at: [16.18,-2], deg: 90, w: 1.6, h: 2.4, color: '2f4f48' },
    { t: 'door', at: [16.18,6], deg: 90, w: 1.6, h: 2.4, color: '2f4f48' },
    { t: 'door', at: [16.18,14], deg: 90, w: 1.6, h: 2.4, color: '2f4f48' },
    {
      t: 'door',
      at: [-19.3,8],
      deg: -90,
      w: 3,
      h: 3.4,
      head: 'segment',
      color: '4a3a2a',
      surround: 'arch',
      trim: '9a6a55'
    },
    {
      t: 'window',
      at: [-14,25.22],
      deg: 0,
      y: 2.5,
      w: 0.5,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [-6,25.22],
      deg: 0,
      y: 2.5,
      w: 0.5,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [2,25.22],
      deg: 0,
      y: 2.5,
      w: 0.5,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'window',
      at: [10,25.22],
      deg: 0,
      y: 2.5,
      w: 0.5,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: 'd8d4c8',
      trim: 'a49c8c'
    },
    {
      t: 'chimneys',
      at: [[-25.15,-24,12.9,1.5,0.75],[-25.15,-10.5,12.7,1.3,0.75],[-25.15,-2.7,12.7,1.3,0.75]],
      pots: 0,
      color: 'a5958a'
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

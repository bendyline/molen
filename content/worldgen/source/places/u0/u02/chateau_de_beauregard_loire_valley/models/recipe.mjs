// Château de Beauregard, Loire Valley: Château de Beauregard near Blois: a long pale stone front with an arcade of round arches in the middle, taller end pavilions under steep slate roofs, stone dormers and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_de_beauregard_loire_valley',
  title: 'Château de Beauregard, Loire Valley',
  anchor: [1.38418476,47.53700095],
  heading: 53.13010235,
  description: 'Château de Beauregard near Blois: a long pale stone front with an arcade of round arches in the middle, taller end pavilions under steep slate roofs, stone dormers and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6cdb8', trim: 'e6dfcc', roof: '454b57', base: 'a89f8c', glass: '343e48', door: '4a3a2c' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,7.1,26,13.6,0] },
      h: 9.6,
      floors: [4.8,4.8],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.58, lights: [2,4], surround: 'flat', trim: 'ece5d2', frame: 'e8e4d8' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 52, over: 0.35 },
      faces: {
        "0": {
          style: 'classical',
          bay: 3.6,
          w: 1.5,
          h: 0.58,
          lights: [2,4],
          surround: 'flat',
          trim: 'ece5d2',
          frame: 'e8e4d8',
          rows: { "0": 'blank' }
        }
      }
    },
    {
      of: { rect: [-18.8,6.4,12,16,0] },
      h: 10.6,
      floors: [5.2,5.4],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.58, lights: [2,4], surround: 'flat', trim: 'ece5d2', frame: 'e8e4d8' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 63, over: 0.35, top: 8.4 },
      y: 0.02
    },
    {
      of: { rect: [18.8,7,12,14.6,0] },
      h: 10.4,
      floors: [5.1,5.3],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.58, lights: [2,4], surround: 'flat', trim: 'ece5d2', frame: 'e8e4d8' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 58, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [19.8,-6.4,9.8,15.4,0] },
      h: 9.6,
      floors: [4.8,4.8],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.58, lights: [2,4], surround: 'flat', trim: 'ece5d2', frame: 'e8e4d8' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 52, over: 0.35 },
      y: 0.01
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 0.9,
      u0: 1,
      u1: 25,
      n: 7,
      w: 2.6,
      h: 4.6,
      open: 3.9,
      head: 'round',
      thick: 0.6,
      roof: 0
    },
    { t: 'relief', mass: 0, edge: 0, x: 3.06, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 6.37, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 9.69, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 13, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 16.31, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 19.63, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 22.94, y: 0, w: 2.7, h: 3.95, d: 0.12, color: '383a3c', slot: 'trim' },
    { t: 'box', at: [0,4.6,14.4], size: [24,0.25,1.1], color: 'e6dfcc', deg: 0 },
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.5, h: 2.3, in: 0, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 0, n: 2, w: 1.5, h: 2.3, in: 0, roof: 'gable' },
    { t: 'dormers', mass: 2, edge: 0, n: 2, w: 1.5, h: 2.3, in: 0, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 2, n: 5, w: 1.2, h: 1.5, in: 0.2, roof: 'gable' },
    {
      t: 'turned',
      at: [-21,3],
      slot: 'trim',
      color: 'cfc6b0',
      layers: [[10,1.1],[21.4,1],[21.6,1.35],[22.2,1.35],[22.4,0.95],[23.6,0.95],[23.8,1.15],[24.2,0.7]]
    },
    { t: 'chimneys', at: [[23.4,6,21.6,1.2,2]], color: '9a6a52' },
    {
      t: 'chimneys',
      at: [[-12.6,7,18,1.4,0.8],[12.6,7,18,1.4,0.8],[-6,7.1,17.4,0.8,0.8],[19.8,-9,16.6,0.9,1.4]],
      color: 'cdc3ac'
    },
    { t: 'finial', at: [-4,7.1], y: 17.8, h: 1.6, kind: 'spire', color: '3c4048' },
    { t: 'finial', at: [4,7.1], y: 17.8, h: 1.6, kind: 'spire', color: '3c4048' }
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

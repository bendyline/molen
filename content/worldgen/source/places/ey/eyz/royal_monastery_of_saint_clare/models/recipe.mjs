// Royal Monastery of Saint Clare: The Royal Monastery of Santa Clara la Real in Murcia: low ochre ranges with tiled roofs round a cloister, a tall brick-and-ochre lookout block with rows of square latticed openings, and a small curved gable over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_monastery_of_saint_clare',
  title: 'Royal Monastery of Saint Clare',
  anchor: [-1.13037586,37.98810753],
  heading: 90.90938045,
  description: 'The Royal Monastery of Santa Clara la Real in Murcia: low ochre ranges with tiled roofs round a cloister, a tall brick-and-ochre lookout block with rows of square latticed openings, and a small curved gable over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'cfae80', trim: 'e0b458', roof: 'a2603f', base: 'b0a088', glass: '2a2a2a', door: '4a2e1c', wall2: 'b5774e' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [23.2,22,13,24,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 0.36, surround: 'flat' },
      color: 'cfae80',
      base: { h: 1, out: 0.08, color: 'b8a68a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'cfae80' },
      y: 0.02
    },
    {
      of: { rect: [22,-1.5,15.4,22,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 0.36, surround: 'flat' },
      color: 'cfae80',
      base: { h: 1, out: 0.08, color: 'b8a68a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'cfae80' },
      y: 0.02
    },
    {
      of: { rect: [-23.2,7.8,19.8,51,0] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 0.36, surround: 'flat' },
      color: 'cfae80',
      base: { h: 1, out: 0.08, color: 'b8a68a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'cfae80' },
      y: 0.02,
      faces: {  }
    },
    {
      of: { rect: [-3.4,28.5,39.6,11,0] },
      h: 8.6,
      floors: 3,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 0.36, surround: 'flat' },
      color: 'cfae80',
      base: { h: 1, out: 0.08, color: 'b8a68a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4, gableColor: 'cfae80' },
      y: 0.02
    },
    {
      of: { rect: [-3.4,-23,58,19,0] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 0.36, surround: 'flat' },
      color: 'cfae80',
      base: { h: 1, out: 0.08, color: 'b8a68a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4, gableColor: 'cfae80' },
      y: 0.02
    },
    {
      of: { rect: [24.6,-0.5,9,15,0] },
      h: 21,
      floors: [8,3.2,3.2,3.2,3.4],
      color: 'dcc9a4',
      face: {
        style: 'modern',
        bay: 2.9,
        w: 1.9,
        h: 0.66,
        lights: [3,3],
        surround: 'flat',
        trim: 'e0b458',
        frame: '8a5a30',
        rows: { "0": 'blank' }
      },
      courses: [1,2,3,4],
      corniceColor: 'e0b458',
      cornice: 'classical',
      pilasters: { bay: 2.9, w: 0.45, d: 0.18, color: 'b5774e', y: 8 },
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [24.6,-6,9.2,4,0] },
      y: 21,
      h: 3.6,
      floors: 1,
      color: 'dcc9a4',
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.6 },
      cornice: 'classical',
      corniceColor: 'e0b458',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [24.6,5,9.2,4,0] },
      y: 21,
      h: 3.6,
      floors: 1,
      color: 'dcc9a4',
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.6 },
      cornice: 'classical',
      corniceColor: 'e0b458',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [31.6,13,3.4,8,0] },
      h: 6.4,
      floors: 1,
      color: 'dcc9a4',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 8,
      edge: 1,
      shape: [[0,1],[0.35,0.96],[0.5,0.6],[0.75,0.45],[1,0.05]],
      h: 2.8,
      w: 7,
      thick: 0.4,
      out: 0.05,
      color: 'dcc9a4',
      finial: 'cross',
      finialH: 1
    },
    { t: 'door', mass: 8, edge: 1, w: 2.2, h: 3.4 },
    { t: 'window', mass: 8, edge: 1, y: 4, w: 0.9, h: 1.7, head: 'round' },
    { t: 'rose', mass: 5, edge: 1, y: 22.6, r: 1, petals: 8 },
    { t: 'box', at: [29.15,21,-0.5], size: [0.25,3.2,3.4], color: 'dcc9a4', slot: 'trim', deg: 0 }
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

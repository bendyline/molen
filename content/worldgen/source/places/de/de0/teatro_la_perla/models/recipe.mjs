// Teatro La Perla: Teatro La Perla in Ponce: a pale yellow neoclassical theatre with six tall white Corinthian columns across a recessed porch over red steps, a flat entablature with a stepped attic, window bays at each side and a higher stage house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_la_perla',
  title: 'Teatro La Perla',
  anchor: [-66.6117961,18.0121641],
  heading: 0,
  description: 'Teatro La Perla in Ponce: a pale yellow neoclassical theatre with six tall white Corinthian columns across a recessed porch over red steps, a flat entablature with a stepped attic, window bays at each side and a higher stage house behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 15,
  tone: { wall: 'dcbd6e', trim: 'e6e0d0', roof: '8c867a', base: 'b4aa94', glass: '3a342e', door: '6a4a34' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-17.75,20.2,9.5,12.399999999999999,0] },
      h: 12.6,
      floors: [5.6,7],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        lights: [2,4],
        frame: '6a6258',
        trim: 'e6e0d0',
        rows: { "0": { h: 0.5 } }
      },
      faces: { "2": 'blank' },
      base: { h: 1.1, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [18.7,20.45,9.399999999999999,12.899999999999999,0] },
      y: 0.02,
      h: 12.6,
      floors: [5.6,7],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        lights: [2,4],
        frame: '6a6258',
        trim: 'e6e0d0',
        rows: { "0": { h: 0.5 } }
      },
      faces: { "2": 'blank' },
      base: { h: 1.1, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0.5,18.7,27,9.399999999999999,0] },
      y: 0.04,
      h: 12.6,
      floors: [5.6,7],
      face: 'blank',
      faces: { "0": { style: 'classical', bay: 4.4, w: 1.7, h: 0.65, n: 5, frame: '6a4a34' } },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0.5499999999999989,6.15,45.7,15.7,0] },
      y: 0.06,
      h: 12,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.62, lights: [2,4], frame: '6a6258', trim: 'e6e0d0' },
      faces: { "0": 'blank' },
      base: { h: 1.1, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [1.6500000000000004,-14.15,25.3,24.900000000000002,0] },
      y: 0.08,
      h: 16.5,
      floors: 3,
      face: { style: 'georgian', bay: 6, w: 1.1, h: 0.45 },
      faces: { "0": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-10.6,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.6,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.3,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.3,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.299999999999999,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.299999999999999,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.6,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.6,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    {
      t: 'turned',
      near: 1,
      at: [10.9,25.9],
      color: 'e6e0d0',
      layers: [[1.4,0.75],[1.94,0.66],[2,0.6],[9.600000000000001,0.51]]
    },
    {
      t: 'turned',
      near: 1,
      at: [10.9,25.9],
      color: 'd3bd86',
      layers: [[9.600000000000001,0.51],[10.440000000000001,0.81],[10.8,0.87]]
    },
    { t: 'box', at: [0.5,10.8,24.799999999999997], size: [27,1.5,3.4], color: 'e6e0d0' },
    { t: 'box', at: [0.5,12.3,24.9], size: [28,0.55,4], color: 'e6e0d0' },
    { t: 'box', at: [0.5,12.85,24.599999999999998], size: [24,1.3,1], color: 'dcbd6e' },
    { t: 'box', at: [0.5,14.15,24.599999999999998], size: [9,0.8,0.9], color: 'dcbd6e' },
    { t: 'box', at: [0.5,12.8,25.099999999999998], size: [27.4,0.2,0.5], color: 'e6e0d0' },
    { t: 'box', at: [0.5,0,25], size: [27.2,1.4,3.2], color: 'a86a54' },
    { t: 'box', at: [0.5,0,26.849999999999998], size: [27.2,1.12,0.45], color: 'a86a54' },
    { t: 'box', at: [0.5,0,27.299999999999997], size: [27.2,0.8400000000000001,0.45], color: 'a86a54' },
    { t: 'box', at: [0.5,0,27.749999999999996], size: [27.2,0.56,0.45], color: 'a86a54' },
    { t: 'box', at: [0.5,0,28.2], size: [27.2,0.28,0.45], color: 'a86a54' },
    { t: 'door', mass: 2, edge: 0, x: 4.9, y: 1.4, w: 1.8, h: 3.8, color: '6a4a34' },
    { t: 'door', mass: 2, edge: 0, x: 9.2, y: 1.4, w: 1.8, h: 3.8, color: '6a4a34' },
    { t: 'door', mass: 2, edge: 0, x: 13.5, y: 1.4, w: 1.8, h: 3.8, color: '6a4a34' },
    { t: 'door', mass: 2, edge: 0, x: 17.8, y: 1.4, w: 1.8, h: 3.8, color: '6a4a34' },
    { t: 'door', mass: 2, edge: 0, x: 22.1, y: 1.4, w: 1.8, h: 3.8, color: '6a4a34' },
    { t: 'sign', at: [0.5,26.54], y: 11.2, h: 0.7, text: 'TEATRO LA PERLA', color: '6a5434' },
    { t: 'turned', at: [9,29.599999999999998], color: '7d8288', layers: [[0,0.28],[8,0.4],[24,0.05]] },
    { t: 'turned', at: [9,29.599999999999998], color: '4a4e54', layers: [[7.2,0.1],[7.6,0.7],[8,0.75],[8.6,0.1]] }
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

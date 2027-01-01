// Waldomore: Waldomore, Waldo Goff's 1842 Greek Revival brick mansion in Clarksburg: a white two-storey house with green shutters under a dark hip roof, fronted by a portico of four giant white columns and a pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waldomore',
  title: 'Waldomore',
  anchor: [-80.34020672,39.28144512],
  heading: -81.027,
  description: 'Waldomore, Waldo Goff\'s 1842 Greek Revival brick mansion in Clarksburg: a white two-storey house with green shutters under a dark hip roof, fronted by a portico of four giant white columns and a pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'dedbd0', trim: 'e8e5da', roof: '4c4f52', base: '9a9488', glass: '2f3a40', door: '7a3428' },
  mat: { wall: 'brick', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [1.6500000000000004,-0.10000000000000053,19.3,18.6,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.35,
        h: 0.6,
        lights: [3,4],
        surround: 'lintel',
        trim: 'e8e5da',
        frame: 'e8e5da',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      faces: { "3": 'blank' },
      courses: false,
      cornice: 'classical',
      corniceColor: 'e8e5da',
      base: { h: 0.9, color: '9a9488' },
      roof: { type: 'hip', pitch: 27, over: 0.6, color: '4c4f52', cap: '3c3f42' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 1.9,
      y: 1.35,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 1.9,
      y: 4.8,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.8,
      y: 1.35,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.8,
      y: 4.8,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.7,
      y: 1.35,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.7,
      y: 4.8,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.6,
      y: 1.35,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.6,
      y: 4.8,
      w: 1.35,
      h: 2.15,
      lights: [3,4],
      surround: 'lintel',
      frame: 'e8e5da',
      trim: 'e8e5da',
      head: 'flat'
    },
    { t: 'window', mass: 0, edge: 3, x: 7, y: 4.8, w: 1.2, h: 2.15, lights: [3,4], frame: 'e8e5da', head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 11.6, y: 4.8, w: 1.2, h: 2.15, lights: [3,4], frame: 'e8e5da', head: 'flat' },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 0.8799999999999999,
      y: 1.35,
      w: 0.55,
      h: 2.15,
      d: 0.08,
      color: '2f4438',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 3, x: 2.92, y: 1.35, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 0.8799999999999999, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 2.92, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 3.78, y: 1.35, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 5.82, y: 1.35, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 3.78, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 5.82, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 12.68, y: 1.35, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 14.719999999999999,
      y: 1.35,
      w: 0.55,
      h: 2.15,
      d: 0.08,
      color: '2f4438',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 3, x: 12.68, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 14.719999999999999, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 15.580000000000002,
      y: 1.35,
      w: 0.55,
      h: 2.15,
      d: 0.08,
      color: '2f4438',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 3, x: 17.62, y: 1.35, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 15.580000000000002, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 17.62, y: 4.8, w: 0.55, h: 2.15, d: 0.08, color: '2f4438', near: 1 },
    {
      t: 'door',
      mass: 0,
      edge: 3,
      x: 9.3,
      y: 0.9,
      w: 1.5,
      h: 2.7,
      steps: 0,
      color: '7a3428',
      hood: 'pediment',
      surround: 'e8e5da',
      lights: [2,3]
    },
    { t: 'window', mass: 0, edge: 3, x: 9.3, y: 4.8, w: 2.2, h: 2.15, lights: [4,4], frame: 'e8e5da', head: 'flat' },
    { t: 'box', at: [-9.9,0,-0.1], size: [3.8,0.9,8.4], color: '9a9488' },
    { t: 'steps', at: [-11.8,-0.1], deg: 90, w: 2.8, n: 5, h: 0.9, out: 0 },
    {
      t: 'turned',
      at: [-11.35,-3.6],
      color: 'e8e5da',
      layers: [[0.9,0.5],[1.15,0.46],[1.25,0.4],[7,0.32],[7.2,0.46],[7.45,0.48]]
    },
    {
      t: 'turned',
      at: [-11.35,-1.35],
      color: 'e8e5da',
      layers: [[0.9,0.5],[1.15,0.46],[1.25,0.4],[7,0.32],[7.2,0.46],[7.45,0.48]]
    },
    {
      t: 'turned',
      at: [-11.35,1.15],
      color: 'e8e5da',
      layers: [[0.9,0.5],[1.15,0.46],[1.25,0.4],[7,0.32],[7.2,0.46],[7.45,0.48]]
    },
    {
      t: 'turned',
      at: [-11.35,3.4],
      color: 'e8e5da',
      layers: [[0.9,0.5],[1.15,0.46],[1.25,0.4],[7,0.32],[7.2,0.46],[7.45,0.48]]
    },
    { t: 'box', at: [-9.85,7.45,-0.1], size: [3.9,0.75,8.4], color: 'e8e5da' },
    { t: 'sheet', slot: 'trim', color: 'e8e5da', faces: [[[-11.8,8.2,-4.3],[-11.8,8.2,4.1],[-11.8,10.4,-0.1]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4c4f52',
      faces: [
        [[-12.1,8.2,-4.65],[-12.1,10.62,-0.1],[-6.5,10.62,-0.1],[-6.5,8.2,-4.65]],
        [[-12.1,10.62,-0.1],[-12.1,8.2,4.45],[-6.5,8.2,4.45],[-6.5,10.62,-0.1]]
      ]
    },
    {
      t: 'rods',
      lines: [[[-11.95,8.25,-4.5],[-11.95,10.5,-0.1],0.2],[[-11.95,10.5,-0.1],[-11.95,8.25,4.3],0.2]],
      color: 'e8e5da'
    },
    { t: 'box', at: [-11.86,8.75,-0.1], size: [0.1,0.75,0.75], color: '7a7a72' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4c4f52',
      faces: [
        [[-6.9,9.95,-8],[-6.9,10.5,-7],[-4.8,10.5,-7],[-4.8,9.95,-8]],
        [[-6.9,10.5,-7],[-6.9,9.95,-6],[-4.8,9.95,-6],[-4.8,10.5,-7]]
      ]
    },
    { t: 'box', at: [-6,8.55,-7], size: [1.6,1.4,1.6], color: 'e8e5da' },
    { t: 'box', at: [-6.82,8.75,-7], size: [0.06,0.9,0.9], color: '2f3a40', slot: 'glass' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4c4f52',
      faces: [
        [[-6.9,9.95,5.6],[-6.9,10.5,6.6],[-4.8,10.5,6.6],[-4.8,9.95,5.6]],
        [[-6.9,10.5,6.6],[-6.9,9.95,7.6],[-4.8,9.95,7.6],[-4.8,10.5,6.6]]
      ]
    },
    { t: 'box', at: [-6,8.55,6.6], size: [1.6,1.4,1.6], color: 'e8e5da' },
    { t: 'box', at: [-6.82,8.75,6.6], size: [0.06,0.9,0.9], color: '2f3a40', slot: 'glass' },
    { t: 'chimneys', color: 'd4d0c4', at: [[1,-8.2,12.4,1,0.7],[1,8,12.4,1,0.7],[8,-8.2,11.6,1,0.7],[8,8,11.6,1,0.7]] }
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

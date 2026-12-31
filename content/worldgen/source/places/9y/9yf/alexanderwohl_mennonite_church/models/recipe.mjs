// Alexanderwohl Mennonite Church: Alexanderwohl Mennonite Church near Goessel: a broad white clapboard church of two storeys under a low hip roof, four tall columns under a pediment with the name, and a white octagonal bell cupola with a dark bell-shaped cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alexanderwohl_mennonite_church',
  title: 'Alexanderwohl Mennonite Church',
  anchor: [-97.3342055,38.2619566],
  heading: -3.141592653589793,
  description: 'Alexanderwohl Mennonite Church near Goessel: a broad white clapboard church of two storeys under a low hip roof, four tall columns under a pediment with the name, and a white octagonal bell cupola with a dark bell-shaped cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e9e9e4', trim: 'f7f7f3', roof: '8a847a', base: 'b7ab98', glass: '39434d', door: '5a3a28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,0,22.4,13.6,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        frame: 'f6f6f2',
        glass: '39434d',
        edge: 0.8
      },
      base: { h: 0.8, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    },
    {
      of: { rect: [0,7.9,13.6,2.4,0] },
      y: 7.5,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      cornice: 'classical',
      roof: { type: 'gable', rise: 3, dir: 90, over: 0.3, gables: [0,2], gableColor: 'f2f2ee' }
    },
    {
      of: { rect: [4.6,-12.4,10.4,12.4,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        frame: 'f6f6f2',
        glass: '39434d',
        edge: 0.8
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 29, over: 0.4 }
    },
    {
      of: { rect: [13.8,-14,9,8.6,0] },
      h: 5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        frame: 'f6f6f2',
        glass: '39434d',
        edge: 0.8
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 29, over: 0.4 }
    },
    {
      of: { rect: [0,4.4,3.8,3.8,0] },
      y: 9.4,
      h: 2.8,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [0,4.4,1.7,8,22.5] },
      y: 15.3,
      h: 0.5,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      cornice: 'classical',
      roof: { type: 'bell', rise: 2.2, color: '4a4a4e', over: 0.2 }
    }
  ],
  parts: [
    { t: 'column', at: [-6,8.4], y: 0.5, h: 7.1, r: 0.32, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [-3.7,8.4], y: 0.5, h: 7.1, r: 0.32, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [3.7,8.4], y: 0.5, h: 7.1, r: 0.32, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [6,8.4], y: 0.5, h: 7.1, r: 0.32, color: 'f7f7f3', order: 'doric' },
    { t: 'box', at: [0,0,8.2], size: [13.6,0.5,2.4], color: 'b7ab98', deg: 0 },
    { t: 'column', at: [1.34,4.95], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [0.55,5.74], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [-0.55,5.74], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [-1.34,4.95], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [-1.34,3.85], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [-0.55,3.06], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [0.55,3.06], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'column', at: [1.34,3.85], y: 12.4, h: 3, r: 0.17, color: 'f7f7f3', order: 'doric' },
    { t: 'turned', at: [0,4.4], layers: [[13,0.2],[13.2,0.55],[14.1,0.45],[14.4,0.08]], color: '3d3a36' },
    { t: 'finial', at: [0,4.4], y: 18, kind: 'ball', h: 1.2, color: '4a4a4e' },
    { t: 'box', at: [0,8.95,9.28], size: [6.2,0.34,0.1], color: '2e2c2c', deg: 0 },
    { t: 'box', at: [0,8.5,9.28], size: [5.2,0.28,0.1], color: '2e2c2c', deg: 0 },
    { t: 'door', mass: 0, edge: 0, x: 9.6, w: 1.2, h: 2.6 },
    { t: 'door', mass: 0, edge: 0, x: 12.8, w: 1.2, h: 2.6 }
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

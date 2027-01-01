// Ammersoyen Castle: Ammersoyen Castle at Ammerzoden: a square moated castle of red-brown brick round a courtyard, with a stout round tower on each corner, conical slate roofs and spires, steep slate roofs with dormers and chimneys, and red-and-white shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ammersoyen_castle',
  title: 'Ammersoyen Castle',
  anchor: [5.22940643,51.75153674],
  heading: 0,
  description: 'Ammersoyen Castle at Ammerzoden: a square moated castle of red-brown brick round a courtyard, with a stout round tower on each corner, conical slate roofs and spires, steep slate roofs with dormers and chimneys, and red-and-white shutters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '9e6249', trim: 'd5ccb8', roof: '4e535c', base: '7e503e', glass: '2e383e', door: '4a3226', wall2: '9e6249' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [0,8.6,28.8,11.2,0] },
      y: 0,
      h: 12.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4.8,
        w: 1.1,
        h: 0.48,
        lights: [2,3],
        frame: 'e8e2d4',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.15, gableColor: '9e6249' }
    },
    {
      of: { rect: [0,-10.6,28.8,5.6,0] },
      y: 0.02,
      h: 12.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4.8,
        w: 1.1,
        h: 0.48,
        lights: [2,3],
        frame: 'e8e2d4',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 58, dir: 0, over: 0.15, gableColor: '9e6249' }
    },
    {
      of: { rect: [-10.8,-2.4,7.2,11.6,0] },
      y: 0.02,
      h: 12.35,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.1,
        h: 0.48,
        lights: [2,3],
        frame: 'e8e2d4',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.15 }
    },
    {
      of: { rect: [10.8,-2.4,7.2,11.6,0] },
      y: 0.02,
      h: 12.35,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.1,
        h: 0.48,
        lights: [2,3],
        frame: 'e8e2d4',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.15 }
    },
    {
      of: { rect: [0.55,-15.2,6.8,4.8,0] },
      y: 0.02,
      h: 14,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1, h: 0.45, frame: 'e8e2d4', shutters: { color: 'a8322c', kind: 'board' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 90, over: 0.2, verge: 'stepped', gableColor: '9e6249' }
    },
    {
      of: { circle: [-14.6,-13.8,4.8,12,0] },
      y: 0.02,
      h: 17,
      floors: 4,
      face: {
        style: 'georgian',
        n: 1,
        w: 0.8,
        h: 0.36,
        edge: 0.02,
        frame: 'd8d0bc',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'bell', rise: 9, over: 0.4, finial: 'spire', finialH: 2.4 }
    },
    {
      of: { circle: [14.3,-13,4.9,12,0] },
      y: 0.02,
      h: 15.5,
      floors: 4,
      face: {
        style: 'georgian',
        n: 1,
        w: 0.8,
        h: 0.36,
        edge: 0.02,
        frame: 'd8d0bc',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8, over: 0.4, finial: 'spire', finialH: 2.4 }
    },
    {
      of: { circle: [-12.8,12.8,4.9,12,0] },
      y: 0.02,
      h: 16,
      floors: 4,
      face: {
        style: 'georgian',
        n: 1,
        w: 0.8,
        h: 0.36,
        edge: 0.02,
        frame: 'd8d0bc',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.5, over: 0.4, finial: 'spire', finialH: 2.4 }
    },
    {
      of: { circle: [12.8,12.5,4.6,12,0] },
      y: 0.02,
      h: 14,
      floors: 4,
      face: {
        style: 'georgian',
        n: 1,
        w: 0.8,
        h: 0.36,
        edge: 0.02,
        frame: 'd8d0bc',
        shutters: { color: 'a8322c', kind: 'board' }
      },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 6.5, over: 0.4, finial: 'spire', finialH: 2.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 2, w: 2.2, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'dormers', mass: 0, edge: 0, n: 6, w: 1.1, h: 1.2, in: 0.8, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, edge: 2, n: 4, w: 1.1, h: 1.2, in: 0.5, roof: 'gable', near: 1 },
    { t: 'box', at: [-9.95,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-8.05,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-9.95,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-8.05,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-5.15,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-3.25,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-5.15,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [-3.25,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [3.25,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [5.15,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [3.25,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [5.15,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [8.05,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [9.95,5.2,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [8.05,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'box', at: [9.95,9,14.28], size: [0.55,1.5,0.08], color: 'a8362c' },
    { t: 'chimneys', at: [[-6,8.6,22.5,1.4,1],[6,8.6,22.5,1.4,1],[-11,-3,21,1,1.4],[11,-1,21,1,1.4]], color: '8a5340' }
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

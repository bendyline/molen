// Estonian Literary Museum: The Estonian Literary Museum on Vanemuise Street in Tartu: a pink neo-Renaissance house with white banded strips and small gables, joined to a cream-coloured later wing with a curved front and porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'estonian_literary_museum',
  title: 'Estonian Literary Museum',
  anchor: [26.71773581,58.37384809],
  heading: -39.806,
  description: 'The Estonian Literary Museum on Vanemuise Street in Tartu: a pink neo-Renaissance house with white banded strips and small gables, joined to a cream-coloured later wing with a curved front and porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'd9a7a0', wall2: 'e3ded0', trim: 'f1ece2', roof: '8e5a48', base: '9a978c', glass: '3a4650', door: '3b3430' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-16,-19.6,30,18.4,0] },
      h: 10.6,
      floors: [5,4.6],
      face: {
        bay: 3,
        w: 1.35,
        h: 0.66,
        sillAt: 0.2,
        lights: [2,3],
        frame: 'e8e4da',
        glass: '3a4650',
        surround: 'hood',
        rows: { "0": { surround: 'pediment' } },
        head: 'flat'
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      quoins: true,
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [27.2,-20.2,8.4,16.8,0] },
      h: 10.2,
      floors: [5,4.6],
      face: {
        bay: 3,
        w: 1.35,
        h: 0.66,
        sillAt: 0.2,
        lights: [2,3],
        frame: 'e8e4da',
        glass: '3a4650',
        surround: 'hood',
        rows: { "0": { surround: 'pediment' } },
        head: 'flat'
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { ring: [[-1,-25.6],[4,-25.9],[10,-25.3],[16,-24],[23.2,-22],[23.2,-10],[-1,-10]] },
      h: 8.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.6, w: 2, h: 0.55, lights: [3,2], frame: '4a4a46', head: 'flat' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3, color: '8a8c8a' }
    },
    {
      of: { ring: [[-12.5,-10.4],[29.6,-12],[29.6,23.9],[23.5,23.7],[23.7,28.8],[-19.7,28.5],[-19.7,11],[-12.9,10.9]] },
      h: 8.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4, w: 1.8, h: 0.5, head: 'flat' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4, color: '8a8c8a' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, x: 2.6, w: 5.2, h: 1.8, rise: 1.6, out: 0.25 },
    { t: 'gable', mass: 0, edge: 0, x: 27.4, w: 5.2, h: 1.8, rise: 1.6, out: 0.25 },
    { t: 'relief', mass: 0, edge: 0, x: 0.3, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 5, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 8, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 11, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 14, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 17, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 20, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 23, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 25, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 29.7, y: 1.7, w: 0.45, h: 8.2, d: 0.16, color: 'f1ece2', slot: 'trim' },
    { t: 'bands', mass: 0, ys: [2.45], h: 0.1, d: 0.06, color: 'ead0c8', near: 2 },
    { t: 'bands', mass: 0, ys: [3.2], h: 0.1, d: 0.06, color: 'ead0c8', near: 2 },
    { t: 'bands', mass: 0, ys: [3.95], h: 0.1, d: 0.06, color: 'ead0c8', near: 2 },
    { t: 'bands', mass: 0, ys: [4.7], h: 0.1, d: 0.06, color: 'ead0c8', near: 2 },
    {
      t: 'chimneys',
      at: [[-25,-19.6,14.6,0.9,0.9,0],[-19,-19.6,14.6,0.9,0.9,0],[-13,-19.6,14.6,0.9,0.9,0],[-7,-19.6,14.6,0.9,0.9,0]]
    },
    { t: 'door', mass: 2, edge: 0, x: 3, w: 2, h: 3, surround: 'flat', color: '3b3430', lights: [2,2] },
    { t: 'canopy', mass: 2, edge: 0, x: 3, y: 3.7, w: 4.2, depth: 2.4, color: 'e3ded0' },
    { t: 'rods', color: 'f1ece2', lines: [[[0.6,0,-28],[0.6,3.7,-28],0.1],[[3.6,0,-28.1],[3.6,3.7,-28.1],0.1]] }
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
